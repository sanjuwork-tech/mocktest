import { z } from "zod";
import { EXAMS, EXAM_SLUGS, SUBJECT_IDS, type ExamSlug, type SubjectId } from "./exams/catalog.ts";
import { STATES } from "./predictors/jee.ts";
import { normalizeIndianMobile } from "./phone.ts";

/**
 * What a student tells us at sign-up, beyond name and email: the exams they're preparing for, their CUET
 * subjects, a phone number and their state. Shared by the form (instant feedback) and the API (the real check).
 */

/** The CUET paper cap comes from the exam catalog, so a 2027 rule change is one edit. */
export const MAX_CUET_SUBJECTS = EXAMS["cuet-ug"].maxSubjects ?? 5;
export const PROFILE_STATES = STATES;

/** Splits "Psychology, Sanskrit" into clean, de-duplicated paper names (the form's "Other" box). */
export function parseOtherSubjects(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,;\n]/)) {
    const name = part.replace(/\s+/g, " ").trim();
    if (name && !seen.has(name.toLowerCase())) {
      seen.add(name.toLowerCase());
      out.push(name);
    }
  }
  return out;
}

export { normalizeIndianMobile };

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
    /** CUET papers we don't offer yet, typed under "Other". */
    cuetOtherSubjects: z
      .array(
        z
          .string()
          .trim()
          .min(2, "Each other subject needs at least 2 letters.")
          .max(40, "Keep each other subject under 40 characters.")
          .regex(/^[\p{L}][\p{L}\p{M} .&()'-]*$/u, "Use letters only for other subjects, separated by commas."),
      )
      .max(MAX_CUET_SUBJECTS, `Choose up to ${MAX_CUET_SUBJECTS} CUET subjects.`)
      .default([])
      .transform((list) => parseOtherSubjects(list.join(","))),
  })
  .superRefine((value, ctx) => {
    if (!value.exams.includes("cuet-ug")) return;
    const total = value.cuetSubjects.length + value.cuetOtherSubjects.length;
    if (total === 0) {
      ctx.addIssue({ code: "custom", path: ["cuetSubjects"], message: "Choose your CUET subjects (up to " + MAX_CUET_SUBJECTS + ")." });
    } else if (total > MAX_CUET_SUBJECTS) {
      ctx.addIssue({ code: "custom", path: ["cuetOtherSubjects"], message: `CUET allows up to ${MAX_CUET_SUBJECTS} subjects in total, including other subjects.` });
    }
  })
  // CUET subjects only mean something when CUET is chosen.
  .transform((value) => {
    const cuet = value.exams.includes("cuet-ug");
    return { ...value, cuetSubjects: cuet ? value.cuetSubjects : [], cuetOtherSubjects: cuet ? value.cuetOtherSubjects : [] };
  });

export type StudentProfile = {
  phone: string;
  state: string;
  exams: ExamSlug[];
  cuetSubjects: SubjectId[];
  cuetOtherSubjects: string[];
};
export type ProfileInput = z.input<typeof profileSchema>;
