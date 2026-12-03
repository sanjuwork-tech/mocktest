import { z } from "zod";
import { currentStudent, rateLimit } from "@/server/auth";
import { apiError, ApiError, json, readJson, requireOrigin } from "@/server/http";
import { normalizeEmail, tokenHash } from "@/server/security";
import { requireDb } from "@/db/client";
import { toolSubmissionsTable } from "@/db/schema";
import { SUBMISSION_LIMITS } from "@/lib/predictors/submissions";
import { normalizeIndianMobile } from "@/lib/phone";

export const runtime = "nodejs";

const value = z.union([z.string().trim().max(SUBMISSION_LIMITS.maxStringLength), z.number().finite(), z.boolean(), z.null()]);

const submissionSchema = z
  .object({
    tool: z.string().regex(/^[a-z0-9][a-z0-9-]{2,59}$/, "Unknown tool."),
    inputs: z
      .record(z.string().regex(/^[A-Za-z0-9_]{1,40}$/), value)
      .refine((o) => Object.keys(o).length <= SUBMISSION_LIMITS.maxKeys, "Too many inputs.")
      .refine((o) => Buffer.byteLength(JSON.stringify(o)) <= SUBMISSION_LIMITS.maxInputBytes, "Inputs are too large."),
    email: z.email("Please enter a valid email address.").max(254).optional(),
    /** Asked once before a predictor shows results; kept only with consent to be contacted. */
    name: z.string().trim().min(2, "Please enter your name.").max(80).optional(),
    phone: z
      .string()
      .trim()
      .max(20)
      .transform((v, ctx) => {
        const phone = normalizeIndianMobile(v);
        if (!phone) {
          ctx.addIssue({ code: "custom", message: "Enter a 10-digit Indian mobile number." });
          return z.NEVER;
        }
        return phone;
      })
      .optional(),
    contactConsent: z.literal(true).optional(),
    consentBasis: z.enum(["adult", "guardian"]).optional(),
  })
  .strict()
  .refine((s) => !s.email || s.consentBasis, { message: "Please confirm you are 18 or older, or that a parent or guardian agrees." })
  .refine((s) => !s.name === !s.phone, { message: "Please enter both your name and mobile number." })
  .refine((s) => !s.phone || (s.consentBasis && s.contactConsent), {
    message: "Please confirm your age and agree that we may contact you on this number.",
  });

/**
 * POST /api/tools/submissions — record a predictor tool's inputs (no IP stored).
 * A name, mobile or email is kept only with a consent basis; signed-in students are linked by user id.
 */
export async function POST(request: Request) {
  try {
    requireOrigin(request);
    const parsed = submissionSchema.safeParse(await readJson(request, 4096));
    if (!parsed.success) throw new ApiError(400, parsed.error.issues[0]?.message ?? "Invalid request.");

    // Per-client limit keyed by a hash of the forwarded IP, so raw addresses are never stored.
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    await rateLimit("tools:" + tokenHash(ip), 60, 60 * 60);

    const { tool, inputs, email, name, phone, consentBasis } = parsed.data;
    const consented = Boolean(consentBasis && (email || phone));
    const student = await currentStudent();
    await requireDb()
      .insert(toolSubmissionsTable)
      .values({
        tool,
        inputs,
        userId: student?.userId ?? null,
        ...(consented ? { consentBasis, consentedAt: new Date() } : {}),
        ...(consented && email ? { email: normalizeEmail(email) } : {}),
        ...(consented && phone ? { name, phone } : {}),
      });
    return json({ ok: true }, 201);
  } catch (e) {
    return apiError(e);
  }
}
