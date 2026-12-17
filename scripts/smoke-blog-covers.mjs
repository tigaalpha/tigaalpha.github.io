#!/usr/bin/env node
/* Covers retarget + responsive markup. No database.
   node scripts/smoke-blog-covers.mjs */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toStaticCovers } from "./blog-cover-urls.mjs";
import { articleHtml } from "./build-blog-pages.mjs";
import { ALIASES, COVERS } from "../blog-cover-img-data.mjs";
import { altForLang } from "../blog-cover-img.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "public/blog-covers");
let fail = 0, n = 0;
const ok = (name, cond) => { n++; if (!cond) { fail++; console.log("FAIL", name); } };

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "data/blog-cover-migration/manifest.json"), "utf8"));
const withCovers = manifest.images.filter(im => Array.isArray(im.covers_objects) && im.covers_objects.length);
ok("23 content-addressed names are on the manifest", withCovers.length === 23 && Object.keys(ALIASES).length === 23);
ok("covers/ names are not listed as duplicates the dedupe script would delete", manifest.images.every(im => !(im.duplicate_objects || []).some(o => String(o).startsWith("covers/"))));

let rewritten = 0;
for (const im of withCovers) {
  const name = im.covers_objects[0];
  const file = path.basename(im.repo_file);
  const url = `https://gsaqgbracxnucdmtmcxz.supabase.co/storage/v1/object/public/blog-images/${name}`;
  const out = toStaticCovers(url);
  if (out === "https://www.tigaalpha.com/blog-covers/" + file && ALIASES[name] === file) rewritten++;
  ok("master file still has its name", fs.existsSync(path.join(DIR, file)) && /^[0-9a-f]{32}\.webp$/.test(file));
}
ok("all 23 storage URLs rewrite to the matching master", rewritten === 23);
ok("an unknown storage name is left alone", toStaticCovers("https://gsaqgbracxnucdmtmcxz.supabase.co/storage/v1/object/public/blog-images/covers/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.webp").includes("/blog-images/covers/"));

const sample = withCovers[0];
const sampleFile = path.basename(sample.repo_file);
const storage = `https://gsaqgbracxnucdmtmcxz.supabase.co/storage/v1/object/public/blog-images/${sample.covers_objects[0]}`;
const post = (extra) => ({ lang: "th", slug: "sample-cover", title: "ชื่อบทความ", excerpt: "e", body: `ย่อหน้า\n\n![มือบนเปียโน](${storage})\n`, category: "tips", published: true, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z", cover_url: storage, ...extra });
const asServed = (p) => ({ ...p, cover_url: toStaticCovers(p.cover_url), body: toStaticCovers(p.body) });
const html = articleHtml(asServed(post({ cover_alt: null })), { th: post({}) });
ok("missing cover alt is the Thai title", html.includes('alt="ชื่อบทความ"'));
ok("body alt in Thai is kept", html.includes('alt="มือบนเปียโน"'));
ok("no blog-images storage URL remains", !html.includes("/blog-images/"));
ok("src is the master on /blog-covers/", html.includes(`src="https://www.tigaalpha.com/blog-covers/${sampleFile}"`));
const meta = COVERS[sampleFile];
ok("srcset lists the variant files and the sizes", meta.widths.every(w => html.includes(`/blog-covers/${sampleFile.replace(".webp", `-${w}w.webp`)} ${w}w`)) && html.includes('sizes="(max-width: 720px) calc(100vw - 36px), 684px"'));
ok("width and height are the master pixels", html.includes(`width="${meta.w}"`) && html.includes(`height="${meta.h}"`));
for (const w of meta.widths) ok("variant file exists " + w, fs.existsSync(path.join(DIR, sampleFile.replace(".webp", `-${w}w.webp`))));

const kept = articleHtml(post({ lang: "ja", cover_alt: "鍵盤の写真", title: "題" }), { ja: post({ lang: "ja" }) });
ok("an alt already in the page language is kept", kept.includes('alt="鍵盤の写真"'));
const filled = articleHtml(post({ lang: "en", cover_alt: null, title: "Pesante" }), { en: post({ lang: "en" }) });
ok("a missing English cover alt is the title", filled.includes('alt="Pesante"'));
ok("English text is not replaced", altForLang("A pale grand piano", "en", "Title") === "A pale grand piano");
ok("Thai alt on an English page becomes the fallback", altForLang("เปียโน", "en", "Title") === "Title");
ok("kanji with no kana on a Japanese page is kept", altForLang("冷色钢琴", "ja", "題") === "冷色钢琴");

const normal = articleHtml({ lang: "en", slug: "already-local", title: "Already local", excerpt: "e", body: `![Upright piano](https://www.tigaalpha.com/blog-covers/${sampleFile})\n`, category: "tips", published: true, created_at: "2026-11-11T00:00:00Z", updated_at: "2026-11-11T00:00:00Z", cover_url: `https://www.tigaalpha.com/blog-covers/${sampleFile}`, cover_alt: "An upright piano" }, { en: { slug: "already-local" } });
ok("a picture that already points at /blog-covers/ gains srcset", normal.includes("srcset=") && normal.includes('alt="An upright piano"') && normal.includes(`width="${meta.w}"`));

const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
const headers = vercel.headers;
const sw = headers.find(h => h.source === "/sw.js");
const catchAll = headers.findIndex(h => h.source.includes("(?!sw"));
const covers = headers.findIndex(h => h.source === "/blog-covers/(.*)");
ok("sw.js stays no-cache", sw && sw.headers.some(h => h.key === "Cache-Control" && h.value === "no-cache, no-store, must-revalidate"));
ok("blog-covers immutable rule is after the catch-all", covers > catchAll && covers > 0 && headers[covers].headers.some(h => h.key === "Cache-Control" && h.value === "public, max-age=31536000, immutable"));

let variants = 0, badDim = 0;
for (const [file, c] of Object.entries(COVERS)) {
  for (const w of c.widths) {
    variants++;
    if (!fs.existsSync(path.join(DIR, file.replace(/\.webp$/, `-${w}w.webp`)))) badDim++;
    if (w > c.w) badDim++;
  }
  if (c.w === c.h && c.widths.includes(1200)) badDim++;
  if (c.w === 1200 && Math.abs(c.h / c.w - 768 / 1408) > 0.01) badDim++;
}
ok("103 variant files, none wider than its master, squares have no 1200, landscapes keep 1408:768", variants === 103 && badDim === 0);

console.log(fail ? fail + " FAIL / " + n : "ALL PASS " + n);
process.exit(fail ? 1 : 0);
