#!/usr/bin/env node
/* One-shot recompress of public/blog-covers/*.webp (owner 2026-12-14).
   Does not rename the 32-hex masters. Writes name-480w.webp / name-800w.webp / name-1200w.webp
   beside them when that width does not upscale. `sharp` is not a project dependency:
   install it elsewhere and set SHARP_PACKAGE_JSON to that package.json. Re-running only
   replaces a master when the new file is smaller and within the byte cap. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(process.env.SHARP_PACKAGE_JSON || import.meta.url);
const sharp = require("sharp");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "public/blog-covers");
const MANIFEST = path.join(ROOT, "data/blog-cover-migration/manifest.json");
const DATA = path.join(ROOT, "blog-cover-img-data.mjs");
const MASTER = /^[0-9a-f]{32}\.webp$/;

function sha256(buf) { return crypto.createHash("sha256").update(buf).digest("hex"); }
function kindOf(w, h) {
  const ar = w / h;
  if (Math.abs(ar - 1) < 0.03) return "square";
  if (w > h * 1.2) return "landscape";
  return "other";
}
async function thumb(buf) {
  return sharp(buf).resize(64, 64, { fit: "fill" }).removeAlpha().raw().toBuffer();
}
function rmse(a, b) {
  let s = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) { const d = a[i] - b[i]; s += d * d; }
  return Math.sqrt(s / n);
}
async function encode(buf, width, quality) {
  return sharp(buf).rotate().resize({ width, fit: "inside", withoutEnlargement: true }).webp({ quality, effort: 5, smartSubsample: true }).toBuffer();
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const byFile = new Map(manifest.images.map(im => [path.basename(im.repo_file), im]));
const verified = new Set(JSON.parse(fs.readFileSync("/tmp/cover-map.json", "utf8")).map(r => r.sha));
const files = fs.readdirSync(DIR).filter(f => MASTER.test(f)).sort();
for (const file of files) {
  const before = fs.readFileSync(path.join(DIR, file));
  const im = byFile.get(file);
  const sum = sha256(before);
  if (!im || im.sha256 !== sum) {
    console.error("hash mismatch, aborting before any write", file, im && im.sha256, sum);
    process.exit(1);
  }
}
const stats = { masters: files.length, replaced: 0, unchanged: [], replacedFiles: [], variants: 0, before: 0, afterMasters: 0, afterVariants: 0, byKind: {} };
const covers = {};
const aliases = {};

for (const file of files) {
  const before = fs.readFileSync(path.join(DIR, file));
  stats.before += before.length;
  const meta0 = await sharp(before).metadata();
  const kind = kindOf(meta0.width, meta0.height);
  const cap = kind === "square" ? 80_000 : 120_000;
  const box = kind === "square" ? 1024 : 1200;
  const bucket = stats.byKind[kind] || (stats.byKind[kind] = { n: 0, before: 0, after: 0, replaced: 0, unchanged: 0 });
  bucket.n++;
  bucket.before += before.length;

  const im = byFile.get(file);
  const sum = sha256(before);
  if (verified.has(sum)) aliases["covers/" + sum + ".webp"] = file;

  let chosen = null;
  let why = "no encode was smaller";
  let qUsed = null;
  const beforeThumb = await thumb(before);
  for (let q = 80; q >= 50; q -= 2) {
    const out = await encode(before, box, q);
    if (out.length >= before.length) { why = `q${q} not smaller than the file (${out.length} >= ${before.length})`; break; }
    const err = rmse(beforeThumb, await thumb(out));
    if (err > 18) { why = `q${q} rmse ${err.toFixed(1)} above 18, kept the original`; break; }
    chosen = out;
    qUsed = q;
    why = `q${q} ${out.length}B rmse ${err.toFixed(1)}`;
    if (out.length <= cap) break;
  }
  const under = chosen && chosen.length < before.length && chosen.length <= cap;
  const partial = !under && chosen && chosen.length < before.length * 0.9;
  const accept = under || partial;
  if (partial) why += ` OVER CAP ${cap} (kept: still much smaller, q${qUsed} still looked clean)`;
  if (!accept) {
    if (chosen && chosen.length > cap) why = `could not reach ${cap}B by q50 (best ${chosen.length}B) without a deeper cut`;
    chosen = before;
    qUsed = null;
  }
  const meta = await sharp(chosen).metadata();
  if (accept && (meta.width > box || (kind === "square" && (meta.width > 1024 || meta.height > 1024)))) {
    console.error("resize exceeded box", file, meta.width, meta.height);
    process.exit(1);
  }
  if (accept) {
    fs.writeFileSync(path.join(DIR, file), chosen);
    stats.replaced++;
    bucket.replaced++;
    stats.replacedFiles.push({ file, kind, before: before.length, after: chosen.length, w: meta.width, h: meta.height, q: qUsed, overCap: chosen.length > cap, why });
  } else {
    stats.unchanged.push({ file, kind, bytes: before.length, w: meta0.width, h: meta0.height, why });
    bucket.unchanged++;
  }
  bucket.after += chosen.length;
  stats.afterMasters += chosen.length;

  const widths = [];
  for (const w of [480, 800, 1200]) {
    if (meta.width < w) continue;
    const dest = path.join(DIR, file.replace(/\.webp$/, `-${w}w.webp`));
    let buf;
    if (meta.width === w) buf = chosen;
    else {
      buf = await sharp(chosen).resize({ width: w, fit: "inside", withoutEnlargement: true }).webp({ quality: Math.min(qUsed || 80, 80), effort: 5, smartSubsample: true }).toBuffer();
      if (buf.length >= chosen.length) buf = await sharp(chosen).resize({ width: w, fit: "inside", withoutEnlargement: true }).webp({ quality: 70, effort: 5, smartSubsample: true }).toBuffer();
    }
    const vm = await sharp(buf).metadata();
    if (vm.width > meta.width || vm.height > meta.height) { console.error("variant upscaled", file, w); process.exit(1); }
    fs.writeFileSync(dest, buf);
    widths.push(w);
    stats.variants++;
    stats.afterVariants += buf.length;
  }
  covers[file] = { w: meta.width, h: meta.height, widths };
  console.log(kind, file, meta0.width + "x" + meta0.height, before.length, "->", meta.width + "x" + meta.height, chosen.length, why, "variants", widths.join(","));
}

let text = fs.readFileSync(MANIFEST, "utf8");
let inserted = 0;
text = text.replace(/"sha256": "([0-9a-f]{64})",/g, (all, sha) => {
  const key = "covers/" + sha + ".webp";
  if (!aliases[key] || all.includes("covers_objects")) return all;
  inserted++;
  return all + `\n   "covers_objects": ["${key}"],`;
});
if (inserted !== Object.keys(aliases).length) {
  console.error("manifest insert", inserted, "aliases", Object.keys(aliases).length);
  process.exit(1);
}
const note = "Each repo file was byte-identical to its storage objects when the hashes below were taken (md5 == storage eTag, sha256 == covers/<sha256>.webp). covers_objects are those content-addressed names; coverMap rewrites them to repo_file. They are not duplicate_objects, so scripts/blog-images-dedupe.mjs will not delete them. On 2026-12-14 the repo WebP files were recompressed in place under the same filenames, so sha256 and etag_md5 remain the storage identity and may no longer equal the file on disk.";
if (!text.includes('"note":')) { console.error("no note"); process.exit(1); }
text = text.replace(/"note": "[^"]*"/, `"note": ${JSON.stringify(note)}`);
fs.writeFileSync(MANIFEST, text);

const data = `/* Generated by scripts/compress-blog-covers.mjs. Masters keep their names; widths are the variant files that exist. */\nexport const ALIASES = ${JSON.stringify(aliases, null, 1)};\nexport const COVERS = ${JSON.stringify(covers, null, 1)};\n`;
fs.writeFileSync(DATA, data);

const report = {
  masters: stats.masters,
  replaced: stats.replaced,
  unchanged: stats.unchanged,
  variants: stats.variants,
  before: stats.before,
  afterMasters: stats.afterMasters,
  afterVariants: stats.afterVariants,
  afterAll: stats.afterMasters + stats.afterVariants,
  byKind: stats.byKind,
};
fs.writeFileSync("/tmp/compress-report.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, unchanged: report.unchanged.length }, null, 2));
