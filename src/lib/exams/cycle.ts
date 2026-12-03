/** The admission cycle OurMocks prepares students for. Used in headings, titles and metadata. */
export const EXAM_CYCLE = 2027;

export type CycleExamSlug = "cuet-ug" | "iiser-iat" | "niser-nest" | "comedk";

const CYCLE_TITLES: Record<CycleExamSlug, string> = {
  "cuet-ug": `CUET UG ${EXAM_CYCLE}`,
  "iiser-iat": `IISER IAT ${EXAM_CYCLE}`,
  "niser-nest": `NISER NEST ${EXAM_CYCLE}`,
  comedk: `COMEDK UGET ${EXAM_CYCLE}`,
};

/** "CUET UG 2027", "IISER IAT 2027", "NISER NEST 2027", "COMEDK UGET 2027". */
export function examTitle(slug: CycleExamSlug): string {
  return CYCLE_TITLES[slug];
}
