import { z } from "zod";
import { EXAMS, EXAM_SLUGS, SUBJECT_IDS, type ExamSlug, type SubjectId } from "./exams/catalog.ts";
import { STATES } from "./predictors/jee.ts";

/**
 * What a student tells us at sign-up, beyond name and email: the exams they're preparing for, their CUET
 * subjects, a phone number and their state. Shared by the form (instant feedback) and the API (the real check).
 */

/** The CUET paper cap comes from the exam catalog, so a 2027 rule change is one edit. */
export const MAX_CUET_SUBJECTS = EXAMS["cuet-ug"].maxSubjects ?? 5;
export const PROFILE_STATES = STATES;

/** Accepts "98765 43210", "+91 9876543210" or "09876543210"; returns the 10-digit mobile number. */
export function normalizeIndianMobile(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, "").replace(/^(\+91|0091|91(?=\d{10}$)|0(?=\d{10}$))/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export const profileSchema = z
  .object({
    phone: z.string().trim().max(20).transform((v, ctx) => {
      const phone = normalizeIndianMobile(v);
      if (!phone) {
        ctx.addIssue({ code: "custom", message: "Enter a 10-digit Indian mobile number." });
        return z.NEVER;
      }
      return phone;
    }),
    state: z.enum(STATES, { message: "Choose your state." }),
    exams: z
      .array(z.enum(EXAM_SLUGS))
      .min(1, "Choose at least one exam you're preparing for.")
      .max(EXAM_SLUGS.length)
      .transform((list) => EXAM_SLUGS.filter((slug) => list.includes(slug))),
    cuetSubjects: z
      .array(z.enum(SUBJECT_IDS))
      .max(MAX_CUET_SUBJECTS, `Choose up to ${MAX_CUET_SUBJECTS} CUET subjects.`)
      .default([])
      .transform((list) => SUBJECT_IDS.filter((id) => list.includes(id))),
  })
  .superRefine((value, ctx) => {
    if (value.exams.includes("cuet-ug") && value.cuetSubjects.length === 0) {
      ctx.addIssue({ code: "custom", path: ["cuetSubjects"], message: "Choose your CUET subjects (up to " + MAX_CUET_SUBJECTS + ")." });
    }
  })
  // CUET subjects only mean something when CUET is chosen.
  .transform((value) => ({ ...value, cuetSubjects: value.exams.includes("cuet-ug") ? value.cuetSubjects : [] }));

export type StudentProfile = { phone: string; state: string; exams: ExamSlug[]; cuetSubjects: SubjectId[] };
export type ProfileInput = z.input<typeof profileSchema>;
