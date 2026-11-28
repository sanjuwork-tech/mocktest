/**
 * Marks one candidate can score:
 * - every compulsory section, or only the best N when the exam counts the best sections (NEST: best 3 of 4);
 * - plus the largest optional section (NTA papers such as CUET Mathematics: Section A plus B1 or B2).
 */
export function attemptableMarks(
  sections: { id: string; rules?: unknown }[],
  assignments: { sectionId: string; marks: number }[],
  bestSections?: number | null,
) {
  const compulsory: number[] = [];
  let bestOptional = 0;
  for (const sec of sections) {
    const marks = assignments.filter((a) => a.sectionId === sec.id).reduce((sum, a) => sum + a.marks, 0);
    if ((sec.rules as { optional?: boolean } | null)?.optional) bestOptional = Math.max(bestOptional, marks);
    else compulsory.push(marks);
  }
  const counted =
    bestSections && bestSections < compulsory.length
      ? [...compulsory].sort((a, b) => b - a).slice(0, bestSections)
      : compulsory;
  return counted.reduce((sum, m) => sum + m, 0) + bestOptional;
}

/** The best-sections rule stored on a test's rules, if any. */
export function bestSectionsOf(rules: unknown): number | null {
  return (rules as { scoringPolicy?: { bestSections?: number } } | null)?.scoringPolicy?.bestSections ?? null;
}
