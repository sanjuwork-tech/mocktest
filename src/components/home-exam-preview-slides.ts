export type PaletteState = "answered" | "unanswered" | "marked" | "current" | "unseen";

export type PreviewSlide = {
  slug: "cuet-ug" | "iiser-iat" | "niser-nest" | "comedk";
  exam: string;
  subject: string;
  timer: string;
  current: number;
  total: number;
  marking: string;
  stem: string;
  options: [string, string, string, string];
  picked: number;
  palette: PaletteState[];
};

const A = "answered";
const U = "unanswered";
const M = "marked";
const C = "current";
const N = "unseen";

// Totals, durations and marking come from src/lib/blueprints/definitions.ts (2026 blueprints).
// Palette: 20 sample cells; the real papers are longer, the counter shows the true total.
export const PREVIEW_SLIDES: PreviewSlide[] = [
  {
    slug: "cuet-ug", exam: "CUET UG", subject: "Physics", timer: "58:12", current: 14, total: 50, marking: "+5 / −1",
    stem: "A body of mass 2 kg moves at 3 m/s. Its kinetic energy is",
    options: ["3 J", "6 J", "9 J", "12 J"], picked: 2,
    palette: [A, A, U, A, A, A, M, A, U, A, A, A, A, C, N, N, N, N, N, N],
  },
  {
    slug: "iiser-iat", exam: "IISER IAT", subject: "Biology", timer: "2:51:40", current: 9, total: 60, marking: "+4 / −1",
    stem: "Which cell organelle is the main site of ATP production?",
    options: ["Ribosome", "Mitochondrion", "Golgi body", "Lysosome"], picked: 1,
    palette: [A, A, A, U, A, M, A, A, C, N, N, N, N, N, N, N, N, N, N, N],
  },
  {
    slug: "niser-nest", exam: "NISER NEST", subject: "Mathematics", timer: "2:44:05", current: 17, total: 80, marking: "+3 / −1",
    stem: "What is the sum of the roots of x² − 5x + 6 = 0?",
    options: ["2", "3", "5", "6"], picked: 2,
    palette: [A, A, A, A, U, A, A, M, A, A, A, U, A, A, A, A, C, N, N, N],
  },
  {
    slug: "comedk", exam: "COMEDK UGET", subject: "Chemistry", timer: "2:31:18", current: 20, total: 180, marking: "+1 / 0",
    stem: "What is the pH of pure water at 25 °C?",
    options: ["0", "1", "7", "14"], picked: 2,
    palette: [A, A, A, A, A, U, A, A, A, A, M, A, A, A, A, A, A, A, A, C],
  },
];
