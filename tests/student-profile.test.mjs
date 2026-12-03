import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MAX_CUET_SUBJECTS, normalizeIndianMobile, parseOtherSubjects, profileSchema } from "../src/lib/student-profile.ts";

const base = { phone: "98765 43210", state: "Karnataka", exams: ["comedk"], cuetSubjects: [] };

describe("student profile", () => {
  it("accepts common Indian mobile formats and rejects others", () => {
    for (const raw of ["9876543210", "98765 43210", "+91 98765 43210", "+919876543210", "09876543210", "919876543210"])
      assert.equal(normalizeIndianMobile(raw), "9876543210", raw);
    for (const raw of ["12345", "5876543210", "98765432101", "abcdefghij", ""]) assert.equal(normalizeIndianMobile(raw), null, raw);
  });

  it("stores the normalised phone and orders exams consistently", () => {
    const r = profileSchema.parse({ ...base, exams: ["comedk", "cuet-ug"], cuetSubjects: ["physics", "english"] });
    assert.equal(r.phone, "9876543210");
    assert.deepEqual(r.exams, ["cuet-ug", "comedk"]);
  });

  it("requires CUET subjects only when CUET is chosen, capped by the catalog", () => {
    assert.equal(profileSchema.safeParse({ ...base, exams: ["cuet-ug"] }).success, false);
    const many = ["english", "physics", "chemistry", "mathematics", "biology", "economics"].slice(0, MAX_CUET_SUBJECTS + 1);
    assert.equal(profileSchema.safeParse({ ...base, exams: ["cuet-ug"], cuetSubjects: many }).success, false);
    // Subjects sent without CUET are dropped, not stored.
    assert.deepEqual(profileSchema.parse({ ...base, cuetSubjects: ["physics"] }).cuetSubjects, []);
  });

  it("rejects unknown exams, states and empty exam lists", () => {
    assert.equal(profileSchema.safeParse({ ...base, exams: [] }).success, false);
    assert.equal(profileSchema.safeParse({ ...base, exams: ["jee-main"] }).success, false);
    assert.equal(profileSchema.safeParse({ ...base, state: "Atlantis" }).success, false);
  });

  it("accepts other CUET subjects, counts them toward the cap and drops them without CUET", () => {
    assert.deepEqual(parseOtherSubjects(" Psychology,  sanskrit ; psychology,,"), ["Psychology", "sanskrit"]);
    const ok = profileSchema.parse({ ...base, exams: ["cuet-ug"], cuetOtherSubjects: ["Psychology"] });
    assert.deepEqual(ok.cuetOtherSubjects, ["Psychology"]);
    assert.deepEqual(ok.cuetSubjects, []);
    const four = ["english", "physics", "chemistry", "mathematics"].slice(0, MAX_CUET_SUBJECTS - 1);
    assert.equal(profileSchema.safeParse({ ...base, exams: ["cuet-ug"], cuetSubjects: four, cuetOtherSubjects: ["Psychology"] }).success, true);
    assert.equal(
      profileSchema.safeParse({ ...base, exams: ["cuet-ug"], cuetSubjects: four, cuetOtherSubjects: ["Psychology", "Sanskrit"] }).success,
      false,
    );
    assert.equal(profileSchema.safeParse({ ...base, exams: ["cuet-ug"], cuetOtherSubjects: ["<script>"] }).success, false);
    assert.deepEqual(profileSchema.parse({ ...base, cuetOtherSubjects: ["Psychology"] }).cuetOtherSubjects, []);
  });
});
