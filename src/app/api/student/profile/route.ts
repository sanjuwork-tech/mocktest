import { z } from "zod";
import { rateLimit, requireStudent } from "@/server/auth";
import { apiError, ApiError, json, readJson, requireOrigin } from "@/server/http";
import { requireDb } from "@/db/client";
import { auditLogTable } from "@/db/schema";
import { isGuestEmail } from "@/lib/guest";
import { profileSchema } from "@/lib/student-profile";
import { consentRecord, signupConsentSchema } from "@/app/privacy/legal";
import { getProfile, hasConsentRecord, saveProfile } from "@/server/student-profile";

export const runtime = "nodejs";

const bodySchema = z.object({ profile: profileSchema, consent: signupConsentSchema.optional() });

async function signedInStudent() {
  const student = await requireStudent();
  // Guests are anonymous by design; they give these details when they create an account.
  if (isGuestEmail(student.email)) throw new ApiError(403, "Create an account to save your details.");
  return student;
}

/** GET /api/student/profile: the saved profile (or null) and whether consent still has to be given. */
export async function GET() {
  try {
    const student = await signedInStudent();
    const [profile, consented] = await Promise.all([getProfile(student.userId), hasConsentRecord(student.userId)]);
    return json({ name: student.name, email: student.email, profile, needsConsent: !consented });
  } catch (e) {
    return apiError(e);
  }
}

/** PUT /api/student/profile { profile, consent? }: save the profile; consent is required once for Google accounts. */
export async function PUT(request: Request) {
  try {
    requireOrigin(request);
    const student = await signedInStudent();
    const parsed = bodySchema.safeParse(await readJson(request, 8192));
    if (!parsed.success) throw new ApiError(400, parsed.error.issues[0]?.message ?? "Please check your details.");
    await rateLimit("profile:" + student.userId, 20, 60 * 60);

    const needsConsent = !(await hasConsentRecord(student.userId));
    if (needsConsent && !parsed.data.consent) throw new ApiError(400, "Please tell us your age and agree to the Terms to continue.");
    let consent: ReturnType<typeof consentRecord> | null = null;
    if (needsConsent && parsed.data.consent) {
      try {
        consent = consentRecord(parsed.data.consent, student.email);
      } catch (e) {
        throw new ApiError(400, e instanceof Error ? e.message : "Invalid consent details.");
      }
    }

    const db = requireDb();
    await db.transaction(async (tx) => {
      if (consent) {
        await tx.insert(auditLogTable).values({
          actorId: student.userId,
          action: "student.consent_recorded",
          entityType: "user",
          entityId: student.userId,
          details: { consent },
        });
      }
      await saveProfile(tx, student.userId, parsed.data.profile);
    });
    return json({ ok: true, profile: parsed.data.profile });
  } catch (e) {
    return apiError(e);
  }
}
