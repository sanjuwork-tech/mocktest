import type { ExamKey } from "@/data/catalog";
import { AdmissionFlowDiagram } from "./admission-flow-diagram";
import { cuetUgDiagrams } from "./cuet-ug";
import { MarkingDiagram } from "./marking-diagram";
import { PaperListDiagram } from "./paper-list-diagram";
import type { ExamDiagramsConfig } from "./types";
import "./exam-diagrams.css";

/** Exams with diagrams. Add IAT/NEST/COMEDK configs here when they are written. */
const DIAGRAMS: Partial<Record<ExamKey, ExamDiagramsConfig>> = {
  "cuet-ug": cuetUgDiagrams,
};

/** Under the pattern table: how the papers/marks work. */
export function PatternDiagrams({ slug }: { slug: ExamKey }) {
  const d = DIAGRAMS[slug];
  if (!d) return null;
  return (
    <>
      {d.paperList && (
        <PaperListDiagram id={`${slug}-paper-list`} status={d.status} rule={d.rule} config={d.paperList} />
      )}
      {d.marking && <MarkingDiagram id={`${slug}-marks`} status={d.status} rule={d.rule} config={d.marking} />}
    </>
  );
}

/** Next to "Where … can take you": how a university's course rules decide your papers. */
export function AdmissionDiagram({ slug }: { slug: ExamKey }) {
  const d = DIAGRAMS[slug];
  if (!d?.admissionFlow) return null;
  return <AdmissionFlowDiagram id={`${slug}-admission-flow`} status={d.status} config={d.admissionFlow} />;
}
