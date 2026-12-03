import type { ExamDiagramsConfig } from "./types";
import { EXAMS } from "@/lib/exams/catalog";

/**
 * CUET UG paper cap: 5 in the 2026 bulletin (src/data/exams.ts, pattern "Papers you can take").
 * Read from the exam catalog (src/lib/exams/catalog.ts), the one place to change it for 2027.
 */
export const CUET_PAPER_CAP = EXAMS["cuet-ug"].maxSubjects ?? 5;

// Facts below come from src/data/exams.ts (CUET UG entry), src/lib/blueprints/definitions.ts
// (cuetBlueprint: 50 questions, 60 minutes, 250 marks, +5/−1/0), src/data/colleges.ts
// (DU CSAS, BHU registration) and src/data/syllabus.ts (paper names). Nothing else.
export const cuetUgDiagrams: ExamDiagramsConfig = {
  status: "2026 official pattern · 2027 not announced yet",
  rule: { questions: 50, minutes: 60, correct: 5, wrong: -1, unanswered: 0 },

  paperList: {
    title: "Build your CUET paper list",
    intro:
      "CUET offers 37 papers in three groups. You fill a list of up to five from any mix of them. Every paper is a separate test with the same rules.",
    cap: CUET_PAPER_CAP,
    groups: [
      { id: "lang", tag: "LANG", name: "Languages", count: "13 papers", detail: "Language papers such as English" },
      { id: "domain", tag: "DOMAIN", name: "Domain subjects", count: "23 papers", detail: "Subjects such as Physics, Chemistry, Mathematics, Economics, History" },
      { id: "gat", tag: "GAT", name: "General Aptitude Test", count: "1 paper", detail: "One general paper, counted in the same cap" },
    ],
    example: {
      who: "Example: a B.Sc. Physics aspirant",
      papers: [
        { name: "English", group: "lang" },
        { name: "Physics", group: "domain" },
        { name: "Chemistry", group: "domain" },
        { name: "Mathematics", group: "domain" },
        { name: "General Aptitude Test", group: "gat" },
      ],
      caveat:
        "An illustration of how five slots get filled, not any university's rule. Pick the papers your target course lists.",
    },
    notes: [
      "Each paper is scored on its own; papers held in several shifts are normalised into NTA percentile-based scores. Each university decides which of your paper scores it uses.",
      "The 2026 bulletin lets you choose papers irrespective of your Class 12 subjects, but a university can still require specific subjects for a course.",
      "News reports after a 13 October 2026 meeting describe proposals for 2027, including a four-subject cap. None of these is confirmed by NTA, so the cap may change.",
    ],
  },

  admissionFlow: {
    title: "How a university decides what you need",
    intro:
      "CUET does not tell you which papers to take. The university does, course by course. Follow these steps for every course you want.",
    steps: [
      { actor: "you", title: "Choose the course", detail: "Start with the degree you want, e.g. a B.Sc. or a B.Com." },
      { actor: "university", title: "Read its eligibility for that course", detail: "Each university publishes course-wise eligibility. Look at the university you want, for that exact course." },
      { actor: "university", title: "It names the CUET papers it accepts", detail: "The list can include a language, specific domain subjects and/or the General Aptitude Test." },
      { actor: "you", title: "Pick those papers in your CUET form", detail: `Up to ${CUET_PAPER_CAP} papers in 2026. Targeting several courses? Choose papers that cover all of them.` },
      { actor: "nta", title: "Take CUET and get your scores", detail: "NTA conducts the test. Multi-shift papers are normalised into percentile-based scores." },
      { actor: "you", title: "Apply through the university's own process", detail: "e.g. DU's Common Seat Allocation System (CSAS) for course and college preferences, or BHU's own UG registration and merit lists." },
      { actor: "university", title: "Seat offer", detail: "Made by the university. A scorecard alone is not a seat offer." },
    ],
    sideCheck: {
      afterStep: 2,
      title: "Also in the eligibility",
      detail: "Universities set their own age, marks and Class 12 subject requirements. Taking CUET does not make you eligible for every course.",
    },
    notes: ["This shows the method only. Read each university's own course list for its actual paper mapping."],
  },

  marking: {
    title: "Marks at a glance",
    intro: "Every paper: 50 compulsory questions, 5 marks each, so 250 is the maximum.",
    example: { right: 40, wrong: 6, blank: 4 },
    notes: ["A wrong answer takes 1 mark away; leaving a question blank costs nothing."],
  },
};
