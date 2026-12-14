/* Picture attributes for /blog-covers masters and their -480w / -800w / -1200w files.
   Shared by the static HTML builder and the in-app article view. No filesystem, no network. */
import { ALIASES, COVERS } from "./blog-cover-img-data.mjs";

export const BLOG_COVER_BASE = "https://www.tigaalpha.com/blog-covers/";
/* The article column is 720px with 18px of padding on each side (scripts/build-blog-pages.mjs). */
export const BLOG_IMG_SIZES = "(max-width: 720px) calc(100vw - 36px), 684px";

const STORAGE_RE = /\/blog-images\/(covers\/[0-9a-f]{64}\.webp)/;
const FILE_RE = /\/blog-covers\/([0-9a-f]{32}\.webp)(?:[?#].*)?$/;

export function rewriteBlogImageUrl(url) {
  if (typeof url !== "string" || !url) return url;
  const m = STORAGE_RE.exec(url);
  if (m && ALIASES[m[1]]) return BLOG_COVER_BASE + ALIASES[m[1]];
  return url;
}

/* src stays the master filename. srcset points at the variant files, plus the master when no variant has its width (square masters are 1024, so 1200 is not generated). */
export function coverPicture(url) {
  const rewritten = rewriteBlogImageUrl(url);
  const m = FILE_RE.exec(rewritten);
  if (!m || !COVERS[m[1]]) return null;
  const meta = COVERS[m[1]];
  const file = m[1];
  const src = BLOG_COVER_BASE + file;
  const seen = new Set();
  const parts = [];
  for (const w of meta.widths || []) {
    if (seen.has(w)) continue;
    seen.add(w);
    parts.push({ w, url: BLOG_COVER_BASE + file.replace(/\.webp$/, `-${w}w.webp`) });
  }
  if (!seen.has(meta.w)) parts.push({ w: meta.w, url: src });
  parts.sort((a, b) => a.w - b.w);
  return { src, width: meta.w, height: meta.h, sizes: BLOG_IMG_SIZES, srcset: parts.map(p => `${p.url} ${p.w}w`).join(", ") };
}

export function blogImgHtml(src, alt, { lazy = true } = {}) {
  const pic = coverPicture(src);
  const lazyAttr = lazy ? ` loading="lazy"` : "";
  if (!pic) return `<img src="${src}" alt="${alt}"${lazyAttr}>`;
  return `<img src="${pic.src}" srcset="${pic.srcset}" sizes="${pic.sizes}" width="${pic.width}" height="${pic.height}" alt="${alt}"${lazyAttr}>`;
}

const SCRIPTS = [
  ["th", /[\u0E00-\u0E7F]/],
  ["ko", /[\uAC00-\uD7AF]/],
  ["hi", /[\u0900-\u097F]/],
  ["ar", /[\u0600-\u06FF]/],
  ["ru", /[\u0400-\u04FF]/],
  ["ja", /[\u3040-\u30FF\u31F0-\u31FF]/],
];
const LATIN = new Set(["en", "es", "fr", "de"]);
function scriptOf(s) {
  for (const [k, re] of SCRIPTS) if (re.test(s)) return k;
  if (/[\u4E00-\u9FFF]/.test(s)) return "zh";
  if (/[A-Za-z\u00C0-\u024F]/.test(s)) return "latin";
  return "other";
}
/* Keep an alt that is already in the page's language. An empty alt, or one in another script, becomes `fallback`
   when fallback is passed (including ""). Omit fallback to leave a wrong-language alt untouched.
   Japanese may be kanji with no kana; that is kept. Latin alts are kept for en / es / fr / de (the stored alts
   are already in those languages; this check does not try to tell those four apart). */
export function altForLang(alt, lang, fallback) {
  const a = String(alt || "").trim();
  const fb = String(fallback ?? "").trim();
  if (!a) return fb;
  if (!lang) return a;
  const g = scriptOf(a);
  const ok = g === lang || (LATIN.has(lang) && g === "latin") || (lang === "ja" && g === "zh") || (lang === "zh" && g === "zh");
  if (ok) return a;
  return fallback == null ? a : fb;
}
