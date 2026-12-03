import { z } from "zod";
import { and, eq, inArray } from "drizzle-orm";
import { rateLimit, requireStudent } from "@/server/auth";
import { apiError, ApiError, json, readJson, requireOrigin } from "@/server/http";
import { normalizeEmail } from "@/server/security";
import { requireDb } from "@/db/client";
import { waitlistTable } from "@/db/schema";
import { isGuestEmail } from "@/lib/guest";

export const runtime = "nodejs";

const EXAMS = ["cuet-ug", "iiser-iat", "niser-nest", "comedk"] as const;
const bodySchema = z.object({
  exam: z.enum(EXAMS, { message: "Choose an exam." }),
  source: z.enum(["result", "dashboard"]).optional(),
});

/**
 * One-tap "notify me when enrolment opens" for a signed-in student.
 * The email always comes from the session, never from the request, so nobody can sign up someone else.
 * Guest accounts have no real email and use the public waitlist form instead.
 */
async function signedInEmail() {
  const student = await requireStudent();
  if (isGuestEmail(student.email)) throw new ApiError(403, "Guest accounts have no email. Use the form on the series page.");
  return { userId: student.userId, email: normalizeEmail(student.email) };
}

/** GET /api/student/notify: the exams this student has asked to hear about. */
export async function GET() {
  try {
    const { email } = await signedInEmail();
    const rows = await requireDb()
      .select({ interest: waitlistTable.interest })
      .from(waitlistTable)
      .where(and(eq(waitlistTable.email, email), inArray(waitlistTable.interest, [...EXAMS])));
    return json({ exams: rows.map((r) => r.interest) });
  } catch (e) {
    return apiError(e);
  }
}

/** POST /api/student/notify { exam }: add the student's account email to that exam's waitlist. */
export async function POST(request: Request) {
  try {
    requireOrigin(request);
    const { userId, email } = await signedInEmail();
    const parsed = bodySchema.safeParse(await readJson(request, 1024));
    if (!parsed.success) throw new ApiError(400, parsed.error.issues[0]?.message ?? "Invalid request.");
    await rateLimit("notify:" + userId, 20, 60 * 60);

    await requireDb()
      .insert(waitlistTable)
      .values({ email, interest: parsed.data.exam, source: `student-${parsed.data.source ?? "result"}` })
      .onConflictDoNothing();
    return json({ success: true, message: "Done. We'll email you when enrolment opens." });
  } catch (e) {
    return apiError(e);
  }
}
