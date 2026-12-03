import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { attemptSectionIds, scoreAttempt } from "../src/server/scoring.ts";
import { checkPaper, paperTitle } from "../src/server/test-papers.ts";
import { testPaperSchema } from "../src/lib/question-bank-schema.ts";
import {
  blueprintFor,
  COMEDK_2026_BLUEPRINT,
  IISER_IAT_2026_BLUEPRINT,
  NEST_2026_BLUEPRINT,
} from "../src/lib/blueprints/definitions.ts";
import { EXAMS, SUBJECT_IDS } from "../src/lib/exams/catalog.ts";
import { hashPassword, safeEqual } from "../src/server/security.ts";
import { toBlocks } from "../scripts/build-test-papers.mjs";

const para = (text) => [{ type: "paragraph", runs: [{ type: "text", text }] }];

function question(id, subject, correct = "a") {
  return {
    externalId: id,
    type: "single_choice",
    subject,
    topics: ["Topic"],
    difficulty: "moderate",
    stem: para(`Question ${id}`),
    options: ["a", "b", "c", "d"].map((o) => ({ id: o, content: para(o) })),
    answer: { correctOptionId: correct },
    explanation: para("Because."),
    source: { kind: "original", reference: "test" },
  };
}

function paper(overrides = {}, questions) {
  return testPaperSchema.parse({
    schemaVersion: "1.0",
    bundleType: "test_paper",
    exam: "cuet-ug",
    subject: "physics",
    testNumber: 2,
    language: "en",
    questions: questions ?? Array.from({ length: 50 }, (_, i) => question(`p-q${i + 1}`, "physics")),
    ...overrides,
  });
}

/** Builds scoring input: one section per entry, `n` questions each, marks/penalty as given. */
function sections(spec) {
  const out = { sections: [], assignments: [], answers: new Map() };
  spec.forEach(({ n, marks, penalty, answers }, s) => {
    out.sections.push({ id: `s${s}`, subject: `subject-${s}`, position: s });
    for (let i = 0; i < n; i++) {
      const id = `s${s}-q${i}`;
      out.assignments.push({ id, sectionId: `s${s}`, marks, penalty, topics: [`t${s}`], correctOptionId: "a" });
      if (answers[i] !== undefined) out.answers.set(id, answers[i]);
    }
  });
  return out;
}

describe("Phase 1: official scoring", () => {
  it("CUET: +5 correct, −1 wrong, 0 unanswered or cleared", () => {
    const input = sections([{ n: 50, marks: 5, penalty: 1, answers: ["a", "a", "b", null, ""] }]);
    const { score, maxScore, breakdown } = scoreAttempt(input);
    assert.equal(score, 2 * 5 - 1);
    assert.equal(maxScore, 250);
    assert.deepEqual(
      { correct: breakdown.sections[0].correct, wrong: breakdown.sections[0].wrong, unanswered: breakdown.sections[0].unanswered },
      { correct: 2, wrong: 1, unanswered: 47 },
    );
  });

  it("COMEDK has no negative marking", () => {
    const input = sections(COMEDK_2026_BLUEPRINT.sections.map((s) => ({ n: s.questionCount, marks: 1, penalty: 0, answers: ["b", "b", "a"] })));
    const { score, maxScore } = scoreAttempt(input);
    assert.equal(score, 3);
    assert.equal(maxScore, 180);
  });

  it("NEST counts only the best three sections", () => {
    const answers = [
      Array(20).fill("a"), // 60
      Array(10).fill("a"), // 30
      ["a", "b", "b", "b", "b"], // 3 − 4 = −1
      Array(15).fill("a"), // 45
    ];
    const input = sections(answers.map((a) => ({ n: 20, marks: 3, penalty: 1, answers: a })));
    const { score, maxScore, breakdown } = scoreAttempt({ ...input, bestSections: 3 });
    assert.equal(score, 60 + 45 + 30);
    assert.equal(maxScore, 180);
    assert.deepEqual(breakdown.sections.map((s) => s.counted), [true, true, false, true]);
  });

  it("topic tallies add up to the question count", () => {
    const { breakdown } = scoreAttempt(sections([{ n: 10, marks: 4, penalty: 1, answers: ["a", "b"] }]));
    const t = breakdown.topics.t0;
    assert.equal(t.correct + t.wrong + t.unanswered, t.total);
    assert.equal(t.total, 10);
  });
});

describe("Phase 1: test paper validation", () => {
  it("accepts a CUET paper that matches the official pattern", () => {
    const { blueprint, issues } = checkPaper(paper());
    assert.deepEqual(issues, []);
    assert.equal(blueprint.totalMarks, 250);
    assert.equal(paperTitle(paper()), "CUET Physics — Test 2");
  });

  it("rejects a paper with the wrong number of questions", () => {
    const short = paper({}, Array.from({ length: 49 }, (_, i) => question(`q${i}`, "physics")));
    const { blueprint, issues } = checkPaper(short);
    assert.equal(blueprint, undefined);
    assert.match(issues[0].message, /needs 50 questions; the paper has 49/);
  });

  it("rejects a CUET paper without a subject and an IAT paper with one", () => {
    assert.ok(checkPaper(paper({ subject: undefined })).issues.some((i) => i.path === "subject"));
    assert.ok(checkPaper(paper({ exam: "iiser-iat" })).issues.some((i) => i.path === "subject"));
  });

  it("rejects a table left as pipe text in a question", () => {
    const qs = Array.from({ length: 50 }, (_, i) => question(`p-${i}`, "physics"));
    qs[3] = { ...qs[3], stem: [...para("Study the table."), ...para("| Year | CBR |")] };
    qs[5] = { ...qs[5], explanation: para("| x | y |") };
    const paths = checkPaper(paper({ exam: "iiser-iat", subject: undefined }, qs)).issues.map((i) => i.path);
    assert.ok(paths.includes("questions[3].stem"));
    assert.ok(paths.includes("questions[5].explanation"));
  });

  it("does not mistake absolute values like |r|<1 for a table", () => {
    const qs = Array.from({ length: 50 }, (_, i) => question(`p-${i}`, "physics"));
    qs[0] = { ...qs[0], stem: para("|r|<1") };
    assert.deepEqual(checkPaper(paper({}, qs)).issues, []);
  });

  it("rejects duplicate IDs, unknown answers and off-pattern subjects", () => {
    const qs = Array.from({ length: 50 }, (_, i) => question(`q${i}`, "physics"));
    qs[1] = question("q0", "physics");
    qs[2] = question("q2", "physics", "z");
    qs[3] = question("q3", "chemistry");
    const messages = checkPaper(paper({}, qs)).issues.map((i) => i.message).join(" | ");
    assert.match(messages, /Duplicate question ID/);
    assert.match(messages, /Correct option "z"/);
    assert.match(messages, /"chemistry" is not a section/);
  });

  it("validates a full IAT paper section by section", () => {
    const qs = IISER_IAT_2026_BLUEPRINT.sections.flatMap((s) =>
      Array.from({ length: s.questionCount }, (_, i) => question(`${s.subject}-${i}`, s.subject)),
    );
    const { blueprint, issues } = checkPaper(paper({ exam: "iiser-iat", subject: undefined, testNumber: 25 }, qs));
    assert.deepEqual(issues, []);
    assert.equal(blueprint.id, "iiser-iat-2026");
  });

  it("rejects test numbers beyond the planned series", () => {
    assert.ok(checkPaper(paper({ testNumber: 16 })).issues.some((i) => i.path === "testNumber"));
  });
});

describe("NTA optional sections (CUET Accountancy, Mathematics, Computer Science)", () => {
  const sectioned = (subject, counts) =>
    Object.entries(counts).flatMap(([section, n]) =>
      Array.from({ length: n }, (_, i) => ({ ...question(`${subject}-${section}-${i}`.toLowerCase(), subject), section })),
    );
  const maths = (counts = { A: 15, B1: 35, B2: 35 }, overrides = {}) =>
    paper({ subject: "mathematics", ...overrides }, sectioned("mathematics", counts));

  it("blueprints describe Section A plus one optional section: 50 questions, 250 marks", () => {
    for (const [subject, a, b] of [["mathematics", 15, 35], ["computer-science", 15, 35], ["accountancy", 40, 10]]) {
      const bp = blueprintFor("cuet-ug", subject);
      assert.deepEqual(bp.sections.map((s) => [s.id, s.questionCount, s.optional]), [["A", a, false], ["B1", b, true], ["B2", b, true]]);
      assert.equal(bp.totalQuestions, a + b);
      assert.equal(bp.totalMarks, 250);
    }
    assert.deepEqual(blueprintFor("cuet-ug", "physics").sections.map((s) => s.optional), [false]);
  });

  it("accepts a full A/B1/B2 paper", () => {
    assert.deepEqual(checkPaper(maths()).issues, []);
  });

  it("rejects wrong section sizes, unknown and missing sections", () => {
    assert.ok(checkPaper(maths({ A: 15, B1: 34, B2: 35 })).issues.some((i) => /B1 — Mathematics needs 35/.test(i.message)));
    const bad = maths();
    bad.questions[0] = { ...bad.questions[0], section: "C" };
    delete bad.questions[1].section;
    const paths = checkPaper(bad).issues.map((i) => i.path);
    assert.ok(paths.includes("questions[0].section") && paths.includes("questions[1].section"));
  });

  it("rejects section ids on a paper without optional sections", () => {
    const qs = Array.from({ length: 50 }, (_, i) => ({ ...question(`p-${i}`, "physics"), section: "A" }));
    assert.ok(checkPaper(paper({}, qs)).issues.some((i) => i.path === "questions[0].section"));
  });

  it("every CUET subject plans 15 tests, Accountancy included (its 16th paper stays unpublished)", () => {
    const acc = (n) => paper({ subject: "accountancy", testNumber: n }, sectioned("accountancy", { A: 40, B1: 10, B2: 10 }));
    assert.deepEqual(checkPaper(acc(15)).issues, []);
    assert.ok(checkPaper(acc(16)).issues.some((i) => i.path === "testNumber"));
    assert.ok(checkPaper(maths(undefined, { testNumber: 16 })).issues.some((i) => i.path === "testNumber"));
  });

  it("an attempt covers only the sections fixed at start, and scores out of 250", () => {
    assert.deepEqual([...attemptSectionIds({ sections: [{ id: "a" }, { id: "b2" }], assignments: [] })], ["a", "b2"]);
    assert.equal(attemptSectionIds(null), undefined);
    const { maxScore } = scoreAttempt(sections([{ n: 15, marks: 5, penalty: 1, answers: [] }, { n: 35, marks: 5, penalty: 1, answers: [] }]));
    assert.equal(maxScore, 250);
  });
});

describe("Phase 1: catalog and blueprints", () => {
  it("every CUET subject has a 50-question, 60-minute, +5/−1 paper", () => {
    for (const subject of EXAMS["cuet-ug"].subjects) {
      const b = blueprintFor("cuet-ug", subject);
      assert.equal(b.totalQuestions, 50, subject);
      assert.equal(b.durationMinutes, 60, subject);
      assert.equal(b.sections[0].marksPerQuestion, 5, subject);
      assert.equal(b.sections[0].penaltyPerQuestion, 1, subject);
    }
    assert.equal(blueprintFor("cuet-ug", null), undefined);
  });

  it("plans 15 tests per CUET subject and 25 for each other exam", () => {
    assert.equal(EXAMS["cuet-ug"].plannedTests, 15);
    for (const exam of ["iiser-iat", "niser-nest", "comedk"]) assert.equal(EXAMS[exam].plannedTests, 25);
    assert.equal(SUBJECT_IDS.length, 13);
  });

  it("NEST is three hours, as in the official brochure", () => {
    assert.equal(NEST_2026_BLUEPRINT.durationMinutes, 180);
  });
});

describe("Phase 1: conversion and security helpers", () => {
  it("splits $…$ math into explicit math runs", () => {
    const [block] = toBlocks("Area is $\\pi r^2$ units");
    assert.deepEqual(block.runs.map((r) => r.type), ["text", "math", "text"]);
    assert.equal(block.runs[1].latex, "\\pi r^2");
  });

  it("students may use 8-character passwords; staff still need 12", async () => {
    await assert.doesNotReject(hashPassword("abcdefgh", 8));
    await assert.rejects(hashPassword("abcdefgh"), /between 12 and 128/);
  });

  it("safeEqual compares without throwing on different lengths", () => {
    assert.equal(safeEqual("secret", "secret"), true);
    assert.equal(safeEqual("secret", "secret!"), false);
  });
});

describe("Score calculator", async () => {
  const { calculateScore, sectionsFor } = await import("../src/lib/score-calculator.ts");
  const fill = (exam, subjects, answers) =>
    sectionsFor(exam, subjects).map((s, i) => ({ ...s, correct: answers[i][0], wrong: answers[i][1] }));

  it("CUET: +5/−1 per paper, summed across papers", () => {
    const r = calculateScore("cuet-ug", fill("cuet-ug", ["physics", "english"], [[40, 5], [30, 10]]));
    assert.equal(r.total, 195 + 140);
    assert.equal(r.max, 500);
    assert.equal(r.lostToNegatives, 15);
  });

  it("NEST: best three sections out of 180", () => {
    const r = calculateScore("niser-nest", fill("niser-nest", [], [[20, 0], [10, 0], [1, 4], [15, 0]]));
    assert.equal(r.total, 60 + 45 + 30);
    assert.equal(r.max, 180);
    assert.deepEqual(r.sections.map((s) => s.counted), [true, true, false, true]);
  });

  it("COMEDK: one mark each, no negatives", () => {
    const r = calculateScore("comedk", fill("comedk", [], [[50, 10], [40, 20], [55, 5]]));
    assert.equal(r.total, 145);
    assert.equal(r.lostToNegatives, 0);
  });

  it("flags impossible entries", () => {
    const r = calculateScore("iiser-iat", fill("iiser-iat", [], [[10, 6], [0, 0], [0, 0], [0, 0]]));
    assert.equal(r.hasError, true);
  });
});

describe("Publishing marks with NTA optional sections", async () => {
  const { attemptableMarks } = await import("../src/lib/attempt-marks.ts");
  const assign = (sectionId, n) => Array.from({ length: n }, () => ({ sectionId, marks: 5 }));
  it("counts Section A plus one optional section, not all three", () => {
    const sections = [
      { id: "a", rules: { optional: false } },
      { id: "b1", rules: { optional: true } },
      { id: "b2", rules: { optional: true } },
    ];
    assert.equal(attemptableMarks(sections, [...assign("a", 15), ...assign("b1", 35), ...assign("b2", 35)]), 250);
  });
  it("adds every section of a normal paper", () => {
    const sections = ["p", "c", "m", "b"].map((id) => ({ id, rules: {} }));
    assert.equal(attemptableMarks(sections, sections.flatMap((s) => assign(s.id, 15))), 300);
  });
});

describe("Publishing marks with a best-sections rule (NEST)", async () => {
  const { attemptableMarks, bestSectionsOf } = await import("../src/lib/attempt-marks.ts");
  it("counts the best 3 of 4 sections: 180, not 240", () => {
    const sections = ["b", "c", "m", "p"].map((id) => ({ id, rules: {} }));
    const assignments = sections.flatMap((s) => Array.from({ length: 20 }, () => ({ sectionId: s.id, marks: 3 })));
    assert.equal(attemptableMarks(sections, assignments, bestSectionsOf({ scoringPolicy: { bestSections: 3 } })), 180);
    assert.equal(attemptableMarks(sections, assignments, bestSectionsOf({})), 240);
  });
});
