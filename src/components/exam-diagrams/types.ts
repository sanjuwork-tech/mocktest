/** Data contracts for the exam-guide diagrams. One config per exam; any visual may be omitted. */

export type MarkingRule = {
  questions: number;
  minutes: number;
  correct: number;
  wrong: number;
  unanswered: number;
};

export type PaperGroup = {
  id: string;
  /** Short tag printed on every chip, so the group never depends on colour alone. */
  tag: string;
  name: string;
  /** e.g. "13 papers" */
  count: string;
  detail: string;
};

export type PaperListConfig = {
  title: string;
  intro: string;
  /** Maximum papers a candidate may take. Read from one constant in the exam's data file. */
  cap: number;
  groups: PaperGroup[];
  example: {
    who: string;
    papers: { name: string; group: string }[];
    caveat: string;
  };
  notes: string[];
};

export type FlowActor = "you" | "university" | "nta";

export type FlowStep = {
  actor: FlowActor;
  title: string;
  detail: string;
};

export type AdmissionFlowConfig = {
  title: string;
  intro: string;
  steps: FlowStep[];
  /** A side check that applies alongside the main path (e.g. Class 12 subject rules). */
  sideCheck?: { afterStep: number; title: string; detail: string };
  notes: string[];
};

export type MarkingConfig = {
  title: string;
  intro: string;
  example: { right: number; wrong: number; blank: number };
  notes: string[];
};

export type ExamDiagramsConfig = {
  /** Status line shown on every diagram, e.g. "2026 official pattern · 2027 not announced yet". */
  status: string;
  rule: MarkingRule;
  paperList?: PaperListConfig;
  admissionFlow?: AdmissionFlowConfig;
  marking?: MarkingConfig;
};
