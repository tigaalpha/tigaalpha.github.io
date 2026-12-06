#!/usr/bin/env node
/* blog-images-dedupe.mjs [max]  — delete the DUPLICATE objects of the Supabase bucket blog-images (owner 2026-12-06: storage over the free 1 GB).
   Only names listed under duplicate_objects in data/blog-cover-migration/manifest.json are sent; the 43 canonical_object files stay in the bucket.
   Every picture is already in public/blog-covers (byte-identical, md5 = eTag) and every blog_posts row points there. Uses the Storage API
   (DELETE /storage/v1/object/blog-images, 500 names a request) with SUPABASE_SERVICE_ROLE_KEY from the environment (a GitHub secret; never printed). Stops at the first error. */
import fs from "node:fs";
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY, max = Math.max(1, Number(process.argv[2]) || 1e9);
if (!KEY) { console.error("SUPABASE_SERVICE_ROLE_KEY missing"); process.exit(2); }
const URL_ = fs.readFileSync(new URL("../supabase-client.ts", import.meta.url), "utf8").match(/SUPABASE_URL\s*=\s*"([^"]+)"/)[1];
const m = JSON.parse(fs.readFileSync(new URL("../data/blog-cover-migration/manifest.json", import.meta.url), "utf8"));
const keep = new Set(m.images.map((i) => i.canonical_object.replace(/^blog-images\//, "")));
const dups = m.images.flatMap((i) => i.duplicate_objects).filter((n) => !keep.has(n)).slice(0, max);
console.log(`duplicates to delete: ${dups.length} (keeping ${keep.size} canonical files)`);
let deleted = 0;
for (let i = 0; i < dups.length; i += 500) {
  const chunk = dups.slice(i, i + 500);
  const r = await fetch(`${URL_}/storage/v1/object/blog-images`, { method: "DELETE", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: chunk }) });
  const t = await r.text();
  if (!r.ok) { console.error(`HTTP ${r.status} after ${deleted} deleted: ${t.slice(0, 300)}`); process.exit(1); }
  let n = 0; try { n = JSON.parse(t).length; } catch {}
  deleted += n; console.log(`batch ${i / 500 + 1}: sent ${chunk.length}, deleted ${n} (total ${deleted})`);
}
console.log(`done: ${deleted} objects deleted`);
