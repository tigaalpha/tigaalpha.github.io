#!/usr/bin/env node
/* blog-translation-insert.mjs <lang> [limit]  — insert checked translation files into public.blog_posts in SMALL batches (<= 25 rows per request).
   Needs the service-role key in the environment (SUPABASE_SERVICE_ROLE_KEY — a GitHub secret in the workflow, never in the repo): anon / authenticated cannot write blog_posts (RLS: top admin only).
   Only files that pass `blog-translation-check.mjs <lang> --ok` are sent; nothing else is. Rows: lang, slug (= the English slug), title, excerpt, body, category + cover_url + created_at of the English row,
   published = true, live_only = true (served live, like every queue translation; the static builder writes no page). ON CONFLICT (lang, slug) DO NOTHING: re-running is safe and never overwrites.
   Writes data/blog-translation/inserted-<lang>.json (slugs sent) and progress.md numbers. Reads nothing from the database except the answer of the insert itself (Prefer: return=minimal + count). */
import { toStaticCovers } from "./blog-cover-urls.mjs";
import { blogWriteTarget } from "./blog-sources.mjs";
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), D = path.join(ROOT, "data/blog-translation");
const lang = process.argv[2], limit = Math.max(1, Math.min(25, Number(process.argv[3]) || 25));
const OLD_URL = fs.readFileSync(path.join(ROOT, "supabase-client.ts"), "utf8").match(/SUPABASE_URL\s*=\s*"([^"]+)"/)[1];
/* Target (scripts/blog-sources.mjs): default = the old project with SUPABASE_SERVICE_ROLE_KEY, as always. BLOG_WRITE_TARGET=new = the new blog project (tiga-blog) with BLOG2_SUPABASE_URL + BLOG2_SUPABASE_SERVICE_ROLE_KEY;
   if those are missing the run STOPS (exit 2): it never falls back to the old project and never sends one project's key to the other. */
let URL_ = OLD_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
/* Owner 2026-12-13: nothing new goes into the second project any more (it will be merged back into the old one). A run that still has BLOG_WRITE_TARGET=new
   STOPS (exit 2) instead of writing there, and does not silently switch to the old project either: unset the repository variable BLOG_WRITE_TARGET to write to the old project. */
if (blogWriteTarget() === "new") {
  console.error("BLOG_WRITE_TARGET=new: the second blog project takes no new rows any more (owner 2026-12-13). Unset the repository variable BLOG_WRITE_TARGET to insert into the main project.");
  process.exit(2);
}
if (!/^[a-z]{2}$/.test(lang || "") || !KEY) { console.error("usage: SUPABASE_SERVICE_ROLE_KEY=... blog-translation-insert.mjs <lang> [limit<=25]   (BLOG_WRITE_TARGET=new + BLOG2_SUPABASE_URL + BLOG2_SUPABASE_SERVICE_ROLE_KEY for the new project; optional BLOG_TRANSLATION_SLUGS=slug,slug)"); process.exit(2); }
const doneFile = path.join(D, `inserted-${lang}.json`), done = new Set(fs.existsSync(doneFile) ? JSON.parse(fs.readFileSync(doneFile, "utf8")) : []);
/* Optional BLOG_TRANSLATION_SLUGS (comma or whitespace): only these source slugs are checked and sent. The workflow "slugs" input sets it. Empty = the usual next passing files, still capped by limit. When set, the checker runs on those files only, so a failing neighbour in the same language folder cannot block the batch. */
const onlySlugs = String(process.env.BLOG_TRANSLATION_SLUGS || "").split(/[\s,]+/).filter(Boolean);
const checkJs = path.join(ROOT, "scripts/blog-translation-check.mjs");
const passing = (lang, only) => {
  if (!only.length) return execFileSync("node", [checkJs, lang, "--ok"], { encoding: "utf8" }).split("\n").filter(Boolean);
  const out = [];
  for (const slug of only) {
    try {
      const printed = execFileSync("node", [checkJs, lang, slug, "--ok"], { encoding: "utf8" }).split("\n").filter(Boolean);
      if (printed.includes(slug)) out.push(slug);
    } catch (e) {
      const printed = String(e.stdout || "").split("\n").filter(Boolean);
      if (printed.includes(slug)) out.push(slug);
      else console.error("check rejected " + slug);
    }
  }
  return out;
};
const ok = passing(lang, onlySlugs).filter((s) => !done.has(s)).slice(0, Math.min(25, limit));
const ix = JSON.parse(fs.readFileSync(path.join(ROOT, "data/blog-snapshot/index.json"), "utf8")), en = new Map(ix.filter((r) => r.lang === "en").map((r) => [r.slug, r])), byLS = new Map(ix.map((r) => [r.lang + "/" + r.slug, r]));   // byLS: the source row of a translation whose source is not English (source_lang + source_slug in the file)
const rows = ok.map((slug) => { const t = JSON.parse(fs.readFileSync(path.join(D, lang, slug + ".json"), "utf8")), e = t.source_lang && t.source_lang !== "en" ? byLS.get(t.source_lang + "/" + t.source_slug) : en.get(t.source_slug || slug); if (!e) throw new Error("no English row in the snapshot for " + (t.source_slug || slug));
  return { lang, slug: lang === "th" || lang === "en" ? slug : slug + "-" + lang, title: t.title, excerpt: t.excerpt, body: toStaticCovers(t.body), category: e.category, cover_url: toStaticCovers(e.cover_url), created_at: e.created_at, published: true, live_only: true }; });
if (!rows.length) { console.log("nothing to insert"); process.exit(0); }
const r = await fetch(`${URL_}/rest/v1/blog_posts?on_conflict=lang,slug`, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=representation" }, body: JSON.stringify(rows) });
if (!r.ok) { console.error("HTTP", r.status, (await r.text()).slice(0, 300)); process.exit(1); }
const got = await r.json(); const inserted = new Set(got.map((x) => x.slug));   // ignore-duplicates: a row that already existed is simply absent from the answer
for (const s of ok) done.add(s);
fs.writeFileSync(doneFile, JSON.stringify([...done].sort(), null, 1));
console.log(`sent ${rows.length}, inserted ${inserted.size}, already existed ${rows.length - inserted.size}`);
