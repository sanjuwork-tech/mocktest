import assert from "node:assert/strict";
import test from "node:test";
import { assetIdFor, externalIdFor, stripOption, toBlocks } from "../scripts/import-mock-questions.mjs";

test("inline \\( \\) maths becomes a math run", () => {
  const [p] = toBlocks("Find \\(x^2\\) now");
  assert.deepEqual(p.runs.map((r) => r.type), ["text", "math", "text"]);
  assert.equal(p.runs[1].latex, "x^2");
});

test("display \\[ \\] maths becomes a display_math block", () => {
  const blocks = toBlocks("Given:\n\\[E=mc^2\\]\nDone");
  assert.deepEqual(blocks.map((b) => b.type), ["paragraph", "display_math", "paragraph"]);
  assert.equal(blocks[1].latex, "E=mc^2");
});

test("a literal $ stays text, and newlines make paragraphs", () => {
  const blocks = toBlocks("Costs $5 and $10\nSecond line");
  assert.equal(blocks.length, 2);
  assert.deepEqual(blocks[0].runs, [{ type: "text", text: "Costs $5 and $10" }]);
});

test("option prefixes are stripped and ids are normalised", () => {
  assert.equal(stripOption("B) Some answer"), "Some answer");
  assert.equal(externalIdFor("CUET27_PHY.T01 Q01"), "cuet27-phy-t01-q01");
});

test("asset ids are 24 lowercase hex characters", () => {
  assert.match(assetIdFor(Buffer.from("image")), /^[a-f0-9]{24}$/);
});

test("a Markdown pipe table becomes a captioned table block", () => {
  const blocks = toBlocks("Study the table.\n\nBirth rate of Country X\n\n| Year | CBR |\n|---|---|\n| 1900 | 40 |\n| 1930 | \\(39\\) |\n\nQuestion: Which year?");
    const table = blocks.find((b) => b.type === "table");
    assert.equal(table.caption, "Birth rate of Country X");
    assert.equal(table.headers.length, 2);
    assert.equal(table.rows.length, 2);
    assert.equal(table.rows[1][1][0].type, "math");
    assert.ok(!blocks.some((b) => b.type === "paragraph" && b.runs.some((r) => r.text?.startsWith("|"))));
});

test("the repo path works with or without --comedk, in any order", async () => {
  const { parseArgs } = await import("../scripts/import-mock-questions.mjs");
  assert.deepEqual(parseArgs(["/repo"]), { repo: "/repo", comedkRepo: undefined });
  assert.deepEqual(parseArgs(["/repo", "--comedk", "/c"]), { repo: "/repo", comedkRepo: "/c" });
  assert.deepEqual(parseArgs(["--comedk", "/c", "/repo"]), { repo: "/repo", comedkRepo: "/c" });
  assert.throws(() => parseArgs(["/repo", "--comedk"]), /Usage/);
});

test("figure references keep their subfolders and cannot leave the images folder", async () => {
  const path = await import("node:path");
  const { figurePath } = await import("../scripts/import-mock-questions.mjs");
  const dir = path.resolve("/r/COMEDK/images");
  assert.equal(figurePath(dir, "Q12.png"), path.join(dir, "Q12.png"));
  assert.equal(figurePath(dir, "COMEDK/images/T04/Q12.png"), path.join(dir, "T04", "Q12.png"));
  assert.equal(figurePath(dir, "images/T03/Q12.png"), path.join(dir, "T03", "Q12.png"));
  assert.equal(figurePath(dir, "../../secrets.png"), null);
  assert.equal(figurePath(null, "Q1.png"), null);
});

test("a missing figure holds back a later paper, but fails the run for the free Test 1", async () => {
  const { convertPaper, MissingFigure } = await import("../scripts/import-mock-questions.mjs");
  const run = (n) => {
    const ctx = { papers: [], failures: [], held: [], ids: new Set(), assets: new Map(), pending: new Map() };
    const convert = () => {
      ctx.pending.set("figure-of-held-paper", Buffer.from("png"));
      throw new MissingFigure("q1: Q01.png");
    };
    convertPaper(ctx, { exam: "niser-nest", n, name: `NEST TEST ${n}.json`, file: "unused", questions: [{}], convert });
    return ctx;
  };
  const later = run(2);
  assert.equal(later.held.length, 1);
  assert.equal(later.failures.length, 0);
  assert.equal(later.assets.size, 0, "figures of a held paper are not written");
  const first = run(1);
  assert.equal(first.held.length, 0);
  assert.match(first.failures[0], /Test 1 is free and cannot be held back/);
});
