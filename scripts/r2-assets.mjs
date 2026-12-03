#!/usr/bin/env node
/**
 * Question images live in data/assets/<id>.png (gitignored: the repository is public and some figures belong to
 * paid tests). In production /api/assets/<id> redirects to ASSET_PUBLIC_BASE_URL, so the files must be in R2.
 *
 *   One-time: npx wrangler login   (opens Cloudflare in the browser)
 *   Upload:   node scripts/r2-assets.mjs upload --bucket ourmocks-assets
 *   Verify:   node scripts/r2-assets.mjs verify --base https://assets.ourmocks.com
 *
 * Upload is safe to re-run (objects are overwritten with identical bytes). Verify sends a HEAD request for every
 * file and lists any that are missing; run it before setting ASSET_PUBLIC_BASE_URL in the host's environment.
 */
import { spawn } from "node:child_process";
import { readdir } from "node:fs/promises";
import path from "node:path";

const [mode, ...rest] = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 && rest[i + 1] ? rest[i + 1] : fallback;
};
const dir = path.join(process.cwd(), "data", "assets");
const files = (await readdir(dir)).filter((f) => /^[a-f0-9]{24}\.png$/.test(f)).sort();
if (!files.length) {
  console.error(`No images found in ${dir}.`);
  process.exit(1);
}

async function pool(items, size, fn) {
  let next = 0;
  const failed = [];
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const item = items[next++];
        if (!(await fn(item))) failed.push(item);
      }
    }),
  );
  return failed;
}

const put = (bucket, file) =>
  new Promise((resolve) => {
    const child = spawn(
      "npx",
      ["--yes", "wrangler", "r2", "object", "put", `${bucket}/${file}`, "--file", path.join(dir, file), "--content-type", "image/png", "--cache-control", "public, max-age=31536000, immutable", "--remote"],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    let err = "";
    child.stderr.on("data", (d) => (err += d));
    child.on("close", (code) => {
      if (code !== 0) console.error(`✗ ${file}: ${err.trim().split("\n").at(-1)}`);
      resolve(code === 0);
    });
  });

if (mode === "upload") {
  const bucket = flag("bucket", "ourmocks-assets");
  console.log(`Uploading ${files.length} images to R2 bucket "${bucket}"…`);
  let done = 0;
  const failed = await pool(files, 4, async (f) => {
    const ok = await put(bucket, f);
    if (++done % 25 === 0) console.log(`  ${done}/${files.length}`);
    return ok;
  });
  console.log(failed.length ? `${failed.length} failed; re-run to retry.` : `All ${files.length} uploaded.`);
  process.exit(failed.length ? 1 : 0);
} else if (mode === "verify") {
  const base = flag("base", process.env.ASSET_PUBLIC_BASE_URL)?.replace(/\/+$/, "");
  if (!base) {
    console.error("Pass --base https://<public R2 URL> (or set ASSET_PUBLIC_BASE_URL).");
    process.exit(1);
  }
  const missing = await pool(files, 8, async (f) => {
    const res = await fetch(`${base}/${f}`, { method: "HEAD" }).catch(() => null);
    return Boolean(res?.ok);
  });
  console.log(missing.length ? `${missing.length} of ${files.length} missing:\n${missing.join("\n")}` : `All ${files.length} images reachable at ${base}.`);
  process.exit(missing.length ? 1 : 0);
} else {
  console.log("Usage: node scripts/r2-assets.mjs upload --bucket <name> | verify --base <public URL>");
  process.exit(1);
}
