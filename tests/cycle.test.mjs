import test from "node:test";
import assert from "node:assert/strict";
import { EXAM_CYCLE, examTitle } from "../src/lib/exams/cycle.ts";

test("exam titles carry the 2027 cycle", () => {
  assert.equal(EXAM_CYCLE, 2027);
  assert.equal(examTitle("cuet-ug"), "CUET UG 2027");
  assert.equal(examTitle("iiser-iat"), "IISER IAT 2027");
  assert.equal(examTitle("niser-nest"), "NISER NEST 2027");
  assert.equal(examTitle("comedk"), "COMEDK UGET 2027");
});
