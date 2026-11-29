// Converts the OurMocks question repository (Avenger2007/Mock-Questions) into test-paper JSON files
// for `npm run db:import-papers`. The repository is read as data only; none of its scripts are run.
//
//   node scripts/import-mock-questions.mjs <path-to-cloned-repo>
//
//   node scripts/import-mock-questions.mjs <repo> --comedk <checkout>   → COMEDK from another checkout
//                                                                         (e.g. its comedk-foundation branch)
//
// Output: data/test-papers/<exam>/[<subject>/]test-NN.json for CUET UG, IAT, NEST and COMEDK, and figures
// copied to data/assets/<assetId>.png (data/ is not committed).
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { testPaperSchema } from "../src/lib/question-bank-schema.ts";
import { plannedTestsFor } from "../src/lib/exams/catalog.ts";
import { checkPaper } from "../src/server/test-papers.ts";

const OUT = path.join("data", "test-papers");
const ASSETS = path.join("data", "assets");
const OPTION_IDS = ["a", "b", "c", "d"];
const DIFFICULTY = { easy: "easy", medium: "moderate", moderate: "moderate", hard: "hard" };
const CUET_FOLDERS = {
  Accountancy: "accountancy",
  "Biological Science": "biology",
  Chemistry: "chemistry",
  "Computer Science": "computer-science",
  Economics: "economics",
  English: "english",
  "General Test": "general-test",
  Geography: "geography",
  History: "history",
  "Mass Media": "mass-media",
  Mathematics: "mathematics",
  Physics: "physics",
  "Political Science": "political-science",
};
const SECTIONS = { B: "biology", C: "chemistry", M: "mathematics", P: "physics" };
// Single multi-section papers: exam slug, source folder, file name for test n, figure folder.
const SECTIONED_EXAMS = [
  { exam: "iiser-iat", folder: "IISER", file: (n) => (n === 1 ? "IAT TEST 1.json" : `IAT NEW TEST ${n}.json`), images: "IISER/images" },
  { exam: "niser-nest", folder: "NISER", file: (n) => `NEST TEST ${n}.json`, images: "NISER/images" },
  { exam: "comedk", folder: "COMEDK", file: (n) => `COMEDK UGET TEST ${n}.json`, images: "COMEDK/images" },
];

/** Splits text into text / inline-math (\( … \)) / display-math (\[ … \]) tokens. A bare "$" is plain text. */
export function tokenize(input) {
  const text = String(input ?? "");
  const tokens = [];
  const re = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) tokens.push({ kind: "text", value: text.slice(last, m.index) });
    const inline = m[1] !== undefined;
    const latex = (inline ? m[1] : m[2]).replace(/\s+/g, " ").trim();
    if (latex) tokens.push({ kind: inline ? "inline" : "display", value: latex });
    last = m.index + m[0].length;
  }
  if (last < text.length) tokens.push({ kind: "text", value: text.slice(last) });
  return tokens;
}

const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_RULE = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const cells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
const cellRuns = (text) => {
  const runs = tokenize(text).map((t) => (t.kind === "text" ? { type: "text", text: t.value } : { type: "math", latex: t.value, spokenText: t.value }));
  return runs.length ? runs : [{ type: "text", text: "—" }];
};

/** Converts source text to schema blocks; Markdown pipe tables become table blocks, the rest goes through textBlocks. */
export function toBlocks(input) {
  const lines = String(input ?? "").split(/\r?\n/);
  const blocks = [];
  let text = [];
  for (let i = 0; i < lines.length; i++) {
    if (!(TABLE_ROW.test(lines[i]) && TABLE_RULE.test(lines[i + 1] ?? ""))) {
      text.push(lines[i]);
      continue;
    }
    // A short title line right above the table becomes its caption.
    while (text.length && !text[text.length - 1].trim()) text.pop();
    const title = text[text.length - 1]?.trim() ?? "";
    const caption = title && !/[.:?]$/.test(title) ? (text.pop(), title) : "Table";
    if (text.join("").trim()) blocks.push(...textBlocks(text.join("\n")));
    text = [];
    const headers = cells(lines[i]).map(cellRuns);
    const rows = [];
    for (i += 2; i < lines.length && TABLE_ROW.test(lines[i]); i++) rows.push(cells(lines[i]).map(cellRuns));
    i--;
    blocks.push({ type: "table", caption, headers, rows });
  }
  if (text.join("").trim() || !blocks.length) blocks.push(...textBlocks(text.join("\n")));
  return blocks;
}

/** Converts plain source text to schema blocks: newlines become paragraphs, \[ \] becomes display_math. */
function textBlocks(input) {
  const blocks = [];
  let runs = [];
  const flush = () => {
    const first = runs[0];
    if (first?.type === "text") first.text = first.text.replace(/^\s+/, "");
    const lastRun = runs[runs.length - 1];
    if (lastRun?.type === "text") lastRun.text = lastRun.text.replace(/\s+$/, "");
    const clean = runs.filter((r) => r.type === "math" || r.text.length > 0);
    if (clean.length) blocks.push({ type: "paragraph", runs: clean });
    runs = [];
  };
  for (const t of tokenize(input)) {
    if (t.kind === "text") {
      t.value.split(/\r?\n/).forEach((line, i) => {
        if (i > 0) flush();
        if (line) runs.push({ type: "text", text: line });
      });
    } else if (t.kind === "inline") {
      runs.push({ type: "math", latex: t.value, spokenText: t.value });
    } else {
      flush();
      blocks.push({ type: "display_math", latex: t.value, spokenText: t.value });
    }
  }
  flush();
  if (!blocks.length) blocks.push({ type: "paragraph", runs: [{ type: "text", text: "—" }] });
  return blocks;
}

/** A figure the question needs has not been drawn yet: the paper is held back, the rest still convert. */
export class MissingFigure extends Error {}

/**
 * A reference may be a bare file name or carry a path such as "COMEDK/images/T04/Q12.png". Everything up to and
 * including "images/" is dropped and the rest, subfolders included, is resolved inside the exam's images folder.
 */
export function figurePath(imageDir, reference) {
  if (!imageDir) return null;
  const rel = String(reference).replace(/\\/g, "/").replace(/^(?:.*\/)?images\//, "");
  const file = path.resolve(imageDir, rel);
  return file.startsWith(path.resolve(imageDir) + path.sep) ? file : null;
}

export function stripOption(option) {
  return String(option ?? "").replace(/^\s*[A-D]\)\s*/, "");
}

export function assetIdFor(bytes) {
  return crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 24);
}

export function externalIdFor(id) {
  return String(id).toLowerCase().replace(/[^a-z0-9-]/g, "-");
}

function convertQuestion(q, subject, sourceFile, ctx) {
  const externalId = externalIdFor(q.id);
  if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error(`${externalId}: expected 4 options`);
  const correct = OPTION_IDS["ABCD".indexOf(String(q.correct_option ?? "").trim().toUpperCase())];
  if (!correct) throw new Error(`${externalId}: invalid correct_option`);
  const difficulty = DIFFICULTY[q.difficulty];
  if (!difficulty) throw new Error(`${externalId}: unknown difficulty ${q.difficulty}`);

  const all = [q.question, ...q.options, q.explanation].join("\n");
  if (all.includes("$")) {
    for (const m of all.matchAll(/\$[^$]*\$/g))
      if (/[\\^_{}]/.test(m[0])) ctx.dollarMaths.push(`${externalId}: ${m[0].slice(0, 60)}`);
  }
  if ((all.match(/\\\(/g) || []).length !== (all.match(/\\\)/g) || []).length)
    ctx.unbalanced.push(externalId);

  const stem = toBlocks(q.question);
  if (q.image_reference) {
    const file = figurePath(ctx.imageDir, q.image_reference);
    if (!file || !fs.existsSync(file)) throw new MissingFigure(`${externalId}: ${q.image_reference}`);
    const bytes = fs.readFileSync(file);
    const assetId = assetIdFor(bytes);
    // Kept with the paper and written only if the paper itself is written.
    ctx.pending.set(assetId, bytes);
    stem.push({ type: "image", assetId, alt: String(q.image_alt || "Diagram for this question").slice(0, 2000) });
  }
  return {
    externalId,
    type: "single_choice",
    subject,
    topics: [q.topic, q.sub_topic].map((t) => String(t ?? "").trim().slice(0, 100)).filter(Boolean),
    difficulty,
    stem,
    options: q.options.map((o, i) => ({ id: OPTION_IDS[i], content: toBlocks(stripOption(o)) })),
    answer: { correctOptionId: correct },
    explanation: toBlocks(q.explanation || "Solution to be added."),
    source: {
      kind: "original",
      reference: `OurMocks question repository (Avenger2007/Mock-Questions), ${sourceFile}`,
    },
  };
}

function writePaper(paper, file, ctx) {
  const parsed = testPaperSchema.safeParse(paper);
  if (!parsed.success) {
    ctx.failures.push(`${file}: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
    return false;
  }
  const { blueprint, issues } = checkPaper(parsed.data);
  if (!blueprint || issues.length) {
    ctx.failures.push(`${file}: ${issues.slice(0, 3).map((i) => `${i.path} ${i.message}`).join("; ")}`);
    return false;
  }
  for (const q of parsed.data.questions) {
    if (ctx.ids.has(q.externalId)) ctx.failures.push(`${file}: duplicate externalId ${q.externalId}`);
    ctx.ids.add(q.externalId);
  }
  ctx.papers.push({ file, data: parsed.data });
  return true;
}

/**
 * Converts one source paper. A paper with an undrawn figure is held back and listed, except Test 1: that is the
 * free paper a live exam promises, so a missing Test 1 figure fails the whole run and nothing is written.
 */
export function convertPaper(ctx, { exam, subject, n, name, file, questions, convert }) {
  ctx.pending = new Map();
  const missing = [];
  const converted = questions.map((q) => {
    try {
      return convert(q);
    } catch (error) {
      if (!(error instanceof MissingFigure)) throw error;
      missing.push(error.message);
      return null;
    }
  });
  if (missing.length) {
    const line = `${name}: ${missing.join(", ")}`;
    if (n === 1) ctx.failures.push(`${line} (Test 1 is free and cannot be held back)`);
    else ctx.held.push(line);
    return;
  }
  const paper = { schemaVersion: "1.0", bundleType: "test_paper", exam, ...(subject ? { subject } : {}), testNumber: n, free: n === 1, language: "en", questions: converted };
  if (writePaper(paper, file, ctx)) for (const [id, bytes] of ctx.pending) ctx.assets.set(id, bytes);
}

export function convertAll(repo, { comedkRepo = repo } = {}) {
  const ctx = { papers: [], failures: [], dollarMaths: [], unbalanced: [], ids: new Set(), assets: new Map(), pending: new Map(), imageDir: null, held: [] };
  ctx.imageDir = path.join(repo, "CUET", "images");
  for (const [folder, subject] of Object.entries(CUET_FOLDERS)) {
    const dir = path.join(repo, "CUET", folder);
    for (const name of fs.readdirSync(dir).filter((n) => /TEST \d+\.json$/.test(n))) {
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
      const n = Number(data.test_number);
      if (!(n >= 1 && n <= plannedTestsFor("cuet-ug", subject))) continue;
      // Papers with NTA optional sections (A + B1/B2) keep each question's section id.
      const sectioned = Array.isArray(data.optional_sections) && data.optional_sections.length > 0;
      convertPaper(ctx, {
        exam: "cuet-ug", subject, n, name,
        file: path.join(OUT, "cuet-ug", subject, `test-${String(n).padStart(2, "0")}.json`),
        questions: data.questions,
        convert: (q) => ({ ...convertQuestion(q, subject, name, ctx), ...(sectioned ? { section: q.section } : {}) }),
      });
    }
  }
  for (const spec of SECTIONED_EXAMS) {
    const root = spec.exam === "comedk" ? comedkRepo : repo;
    const dir = path.join(root, spec.folder);
    ctx.imageDir = path.join(root, spec.images);
    for (let n = 1; n <= plannedTestsFor(spec.exam); n++) {
      const name = spec.file(n);
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
      if (Number(data.test_number) !== n) throw new Error(`${name}: test_number ${data.test_number}`);
      convertPaper(ctx, {
        exam: spec.exam, n, name,
        file: path.join(OUT, spec.exam, `test-${String(n).padStart(2, "0")}.json`),
        questions: data.questions,
        convert: (q) => {
          const subject = SECTIONS[q.section];
          if (!subject) throw new Error(`${q.id}: unknown section ${q.section}`);
          return convertQuestion(q, subject, name, ctx);
        },
      });
    }
  }
  ctx.imageDir = null;
  return ctx;
}

/** `<repo> [--comedk <checkout>]`, in either order. */
export function parseArgs(args) {
  const flag = args.indexOf("--comedk");
  const comedkRepo = flag >= 0 ? args[flag + 1] : undefined;
  const repo = args.find((a, i) => !a.startsWith("--") && !(flag >= 0 && i === flag + 1));
  if (!repo || (flag >= 0 && !comedkRepo)) throw new Error("Usage: node scripts/import-mock-questions.mjs <repo path> [--comedk <checkout>]");
  return { repo, comedkRepo };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { repo, comedkRepo } = parseArgs(process.argv.slice(2));
  const ctx = convertAll(repo, { comedkRepo });
  if (ctx.failures.length) {
    console.error(`${ctx.failures.length} validation failures; nothing written:`);
    for (const f of ctx.failures.slice(0, 30)) console.error("  " + f);
    process.exit(1);
  }
  for (const exam of ["cuet-ug", ...SECTIONED_EXAMS.map((e) => e.exam)]) fs.rmSync(path.join(OUT, exam), { recursive: true, force: true });
  for (const { file, data } of ctx.papers) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  }
  fs.mkdirSync(ASSETS, { recursive: true });
  for (const [id, bytes] of ctx.assets) fs.writeFileSync(path.join(ASSETS, `${id}.png`), bytes);
  const byExam = Object.groupBy(ctx.papers, (p) => p.data.exam);
  const bytes = [...ctx.assets.values()].reduce((a, b) => a + b.length, 0);
  console.log(`Wrote ${Object.entries(byExam).map(([e, ps]) => `${ps.length} ${e}`).join(", ")} papers; ${ctx.ids.size} questions; ${ctx.assets.size} unique images (${(bytes / 1048576).toFixed(1)} MB).`);
  console.log(`Held back until their figures exist: ${ctx.held.length}`);
  for (const h of ctx.held) console.log("  " + h);
  console.log(`$-as-maths candidates: ${ctx.dollarMaths.length}`);
  for (const d of ctx.dollarMaths.slice(0, 40)) console.log("  " + d);
  console.log(`Unbalanced \\( \\): ${ctx.unbalanced.length} ${ctx.unbalanced.slice(0, 10).join(" ")}`);
}
