/* blog-cover-urls.mjs — blog pictures are served from the site, not from Supabase Storage (owner 2026-12-06, storage quota fix).
   The 7,670 objects of the Supabase bucket blog-images were 43 pictures uploaded again and again; the 43 now live in public/blog-covers/<md5>.webp
   (deployed at https://www.tigaalpha.com/blog-covers/<md5>.webp) and data/blog-cover-migration/manifest.json lists every old object name per picture.
   toStaticCovers(text) rewrites any https://<any project>.supabase.co/storage/v1/object/public/blog-images/<name> whose <name> is in the manifest to the
   site URL, so a row copied from an old source (the snapshot, a translation file) never points readers back at Supabase. Unknown names are left as they are.
   covers_objects (2026-12-14) are the content-addressed names covers/<sha256>.webp. They are not duplicate_objects: the dedupe script must not delete them.
   The sha256 stored on each image is the storage identity from before the in-place recompress, so the rewrite keeps working after the repo bytes change.
   The host is matched loosely on purpose: articles may come from more than one Supabase project. */
import fs from "node:fs";
const MANIFEST = new URL("../data/blog-cover-migration/manifest.json", import.meta.url);
export const BLOG_COVER_BASE = "https://www.tigaalpha.com/blog-covers/";
let map = null;
export function coverMap() {
  if (map) return map;
  map = new Map();
  try {
    const m = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    for (const im of m.images || []) {
      const file = im.repo_file.split("/").pop();
      map.set(im.canonical_object.replace(/^blog-images\//, ""), file);
      for (const o of im.duplicate_objects || []) map.set(o, file);
      for (const o of im.covers_objects || []) if (typeof o === "string" && o) map.set(o, file);
    }
  } catch { /* no manifest: nothing is rewritten */ }
  return map;
}
const RE = /https?:\/\/[A-Za-z0-9.-]+\/storage\/v1\/object\/public\/blog-images\/([A-Za-z0-9_./-]+?\.(?:webp|png|jpe?g|gif))/g;
export function toStaticCovers(text) {
  if (typeof text !== "string" || !text.includes("/blog-images/")) return text;
  const m = coverMap();
  return text.replace(RE, (all, name) => (m.has(name) ? BLOG_COVER_BASE + m.get(name) : all));
}
// node scripts/blog-cover-urls.mjs <file|dir>...  rewrites the files in place and prints how many URLs changed
if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  let files = 0, urls = 0;
  const walk = (p) => { const st = fs.statSync(p); if (st.isDirectory()) { for (const f of fs.readdirSync(p)) walk(p + "/" + f); return; }
    const s = fs.readFileSync(p, "utf8"); if (!s.includes("/blog-images/")) return; const t = toStaticCovers(s);
    if (t !== s) { urls += (s.match(RE) || []).length - (t.match(RE) || []).length; files++; fs.writeFileSync(p, t); } };
  for (const a of process.argv.slice(2)) walk(a);
  console.log(`blog-cover-urls: ${urls} URLs in ${files} files moved to ${BLOG_COVER_BASE}`);
}
