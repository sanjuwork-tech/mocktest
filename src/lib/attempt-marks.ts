/**
 * Marks one candidate can score: every compulsory section, plus the largest optional section
 * (NTA papers such as CUET Mathematics have Section A plus a choice of B1 or B2).
 */
export function attemptableMarks(
  sections: { id: string; rules?: unknown }[],
  assignments: { sectionId: string; marks: number }[],
) {
  let compulsory = 0;
  let bestOptional = 0;
  for (const sec of sections) {
    const marks = assignments.filter((a) => a.sectionId === sec.id).reduce((sum, a) => sum + a.marks, 0);
    if ((sec.rules as { optional?: boolean } | null)?.optional) bestOptional = Math.max(bestOptional, marks);
    else compulsory += marks;
  }
  return compulsory + bestOptional;
}
