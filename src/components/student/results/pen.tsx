import type { Outcome } from "@/lib/analysis";

// Hand-marked strokes, as a teacher marks a paper. Each keeps the shared outcome colours
// (right blue, wrong red, blank grey) and differs by shape too, so colour is never the only cue.
const STROKES: Record<Outcome, string> = {
  correct: "M3.5 12.6c1.7 1.1 3.3 2.6 4.7 4.7C10.9 12.1 14.4 8.1 20.4 4.8",
  wrong: "M5.6 5.8c4.2 3.6 8.1 7.7 12.1 12.4M18.2 5.4c-4.4 3.9-8.2 7.9-12.3 12.9",
  blank: "M6 12.4c3.9-.5 8-.6 12 .1",
  "not-reached": "M11.4 12h1.2",
};

export function PenMark({ outcome, size = 22 }: { outcome: Outcome; size?: number }) {
  return (
    <svg className={`rx-pen-mark rx-pen-${outcome}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={STROKES[outcome]} />
    </svg>
  );
}

/** The teacher's circle round the score. Drawn open, so it reads as a pen stroke, not a badge. */
export function PenCircle() {
  return (
    <svg className="rx-pen-circle" viewBox="0 0 220 110" preserveAspectRatio="none" aria-hidden="true">
      <path d="M160 13C118 1 48 6 20 33C-6 58 26 99 102 102C172 105 214 78 203 44C195 18 152 7 108 10" />
    </svg>
  );
}
