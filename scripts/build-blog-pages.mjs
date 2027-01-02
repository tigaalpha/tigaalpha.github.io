// Static, crawlable blog: one HTML page per published article (th / en / zh / ja / ko / ru / hi / es / fr / ar / de), an index per language, and the article URLs appended to sitemap.xml.
// Reads public.blog_posts through the public REST API with the anon key (RLS only returns published rows). Fails soft: no table / no network = no blog pages, build continues.
// Japanese, Korean and Russian (owner 2026-11-11), then Hindi, Spanish, French and Arabic (owner 2026-11-13) are ALSO read from committed source files, blog-src/<lang>/<slug>.json (see readStaticPosts):
// the table does not allow those languages until supabase-blog-ja-ko-ru-migration.sql / supabase-blog-hi-es-fr-ar-migration.sql are applied, so the articles must be able to ship without them.
// A database row wins over a source file with the same (lang, slug). A language whose blog-src folder is missing or empty is simply skipped. Arabic is right-to-left: its pages carry dir="rtl".
// A row flagged live_only = true (the translation queue, owner 2026-11-17) is NOT written here at all: it is served from the database by scripts/blog-live.mjs (see isLiveOnly and the filter right after mergeStatic in writeBlog),
// and it is not even downloaded: the build asks the database for the rows that are not flagged (fetchBuildRows).
// Run by `npm run build` after build-song-pages.mjs (it appends to that script's sitemap.xml). SITE_URL overrides the domain.
import { toStaticCovers } from "./blog-cover-urls.mjs";
import { altForLang, blogImgHtml, rewriteBlogImageUrl } from "../blog-cover-img.mjs";
const siteCovers = (p) => (p && (typeof p.cover_url === "string" || typeof p.body === "string") ? { ...p, cover_url: toStaticCovers(p.cover_url), body: toStaticCovers(p.body) } : p);
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { BLOG_LANGS, STATIC_BLOG_LANGS as STATIC_LANGS, baseSlug, totalFromContentRange, isFictionalSlug, NOINDEX_FOLLOW_META, TH_BLOG_CATEGORIES, thaiCategoryRows } from "./blog-paths.mjs";
import { blog2Config, mergeBlogRows } from "./blog-sources.mjs";
import { ctaTail, patchArticle, faqLd, CTA_CSS, BOT_SRC } from "./blog-gate.mjs";
import { ctaHref } from "./blog-cta-map.mjs";
import { patchTeacherVideo, stripTeacherVideo } from "./blog-teacher-videos.mjs";
import { patchGeoThBridge, stripGeoThBridge } from "./blog-geo-th-bridge.mjs";
import { renderThaiPracticeDiscovery, stripThaiPracticeDiscovery, patchThaiPracticeDiscovery } from "./blog-th-practice-discovery.mjs";
import { articleMeta, articleTitle, indexMeta, patchArticleMeta } from "./blog-meta-20261231.mjs";
import { patchThaiIntent, stripThaiIntent, renderThaiIntentHub } from "./blog-th-intent.mjs";
export { STATIC_LANGS };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = (process.env.SITE_URL || "https://www.tigaalpha.com").replace(/\/+$/, "");
const OUT = path.resolve(process.env.BLOG_OUT || path.join(ROOT, "blog"));   // BLOG_OUT / BLOG_FIXTURE exist for scripts/smoke-blog-gate.mjs (no network, no repo files touched)
const src = fs.readFileSync(path.join(ROOT, "supabase-client.ts"), "utf8");
const URL_ = (/SUPABASE_URL = "([^"]+)"/.exec(src) || [])[1], KEY = (/SUPABASE_ANON_KEY = "([^"]+)"/.exec(src) || [])[1];
const BLOG2 = blog2Config(process.env, URL_);   // the second (new) blog project, or null: see scripts/blog-sources.mjs. Null = nothing below changes.
// Importing this file (the on-demand page does) must not fetch or delete blog/. Only `node scripts/build-blog-pages.mjs` writes pages.
const IS_MAIN = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeUrl = (u) => /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : "";
const LG = { th: { name: "บล็อก", sub: "บทความเรื่องการเรียนเปียโนและดนตรี", cta: "เริ่มเรียนฟรีที่ TIGA ALPHA", back: "ทุกบทความ", loc: "th_TH", html: "th" }, en: { name: "Blog", sub: "Articles on learning piano and music", cta: "Start learning free on TIGA ALPHA", back: "All articles", loc: "en_US", html: "en" }, zh: { name: "博客", sub: "钢琴与音乐学习文章", cta: "在 TIGA ALPHA 免费开始学习", back: "全部文章", loc: "zh_CN", html: "zh-Hans" },
  ja: { name: "ブログ", sub: "ピアノと音楽の学習に役立つ記事", cta: "TIGA ALPHAで無料で始めよう", back: "すべての記事", loc: "ja_JP", html: "ja" },
  ko: { name: "블로그", sub: "피아노와 음악 학습에 관한 글", cta: "TIGA ALPHA에서 무료로 시작하기", back: "모든 글", loc: "ko_KR", html: "ko" },
  ru: { name: "Блог", sub: "Статьи об обучении игре на фортепиано и музыке", cta: "Начните учиться бесплатно в TIGA ALPHA", back: "Все статьи", loc: "ru_RU", html: "ru" },
  hi: { name: "ब्लॉग", sub: "पियानो और संगीत सीखने पर लेख", cta: "TIGA ALPHA पर मुफ़्त में शुरू करें", back: "सभी लेख", loc: "hi_IN", html: "hi" },
  es: { name: "Blog", sub: "Artículos para aprender piano y música", cta: "Empieza gratis en TIGA ALPHA", back: "Todos los artículos", loc: "es_ES", html: "es" },
  fr: { name: "Blog", sub: "Articles pour apprendre le piano et la musique", cta: "Commencez gratuitement sur TIGA ALPHA", back: "Tous les articles", loc: "fr_FR", html: "fr" },
  ar: { name: "المدونة", sub: "مقالات عن تعلّم البيانو والموسيقى", cta: "ابدأ التعلّم مجانًا على TIGA ALPHA", back: "كل المقالات", loc: "ar_AR", html: "ar" },
  de: { name: "Blog", sub: "Artikel zum Klavierlernen und zur Musik", cta: "Starte kostenlos mit TIGA ALPHA", back: "Alle Artikel", loc: "de_DE", html: "de" } };
// Right-to-left languages (keep in step with LANG_META in lang-extra.ts: this file is plain node and imports no TypeScript). Their pages get dir="rtl", a font stack of their own and a few direction rules.
const RTL_LANGS = new Set(["ar"]);
export const dirOf = (lang) => (RTL_LANGS.has(lang) ? "rtl" : "ltr");
// Languages whose articles ship as committed files under blog-src/ and whose index and feed are therefore BUILT as real files (see writeBlog). th / en / zh keep the database-rendered index.
// The index pages of hi / es / fr / ar are only listed as hreflang alternates once that language has an article (see INDEX_LANGS below), so no alternate ever points at a 404.
// (STATIC_LANGS is STATIC_BLOG_LANGS of blog-paths.mjs, imported above: one list, so the page generator and the live function cannot disagree)
const STATIC_CATS = ["tips", "theory", "songs", "news", "story"], STATIC_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/, STATIC_DATE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const SRC_DIR = path.resolve(process.env.BLOG_SRC || path.join(ROOT, "blog-src"));   // BLOG_SRC lets the tests point at a temp folder
// blog-src/<lang>/<slug>.json = { lang, slug, category, title, excerpt, body, created_at, published } -> a published post of that language. A malformed file is skipped with a warning (never fails the build).
// The slug is the SAME as the English article's slug: that is how the translations find each other for hreflang. The result is newest first, ties by slug.
export function readStaticPosts(dir = SRC_DIR) {
  const out = [], seen = new Set();
  for (const lang of STATIC_LANGS) {
    const d = path.join(dir, lang);
    let files = [];
    try { files = fs.readdirSync(d).filter(f => f.endsWith(".json")).sort(); } catch (e) { continue; }
    for (const f of files) {
      const where = `${path.basename(dir)}/${lang}/${f}`;
      let j;
      try { j = JSON.parse(fs.readFileSync(path.join(d, f), "utf8")); } catch (e) { console.warn(`build-blog-pages: skipping ${where} (not valid JSON: ${e && e.message})`); continue; }
      const bad = !j || typeof j !== "object" ? "not an object"
        : j.lang !== lang ? `lang is "${j.lang}", the folder says "${lang}"`
        : typeof j.slug !== "string" || !STATIC_SLUG.test(j.slug) ? "slug is missing or not a plain a-z0-9- slug"
        : j.slug + ".json" !== f ? `slug "${j.slug}" does not match the file name`
        : typeof j.title !== "string" || !j.title.trim() ? "title is empty"
        : typeof j.body !== "string" || !j.body.trim() ? "body is empty"
        : typeof j.created_at !== "string" || !STATIC_DATE.test(j.created_at) || isNaN(new Date(j.created_at)) ? "created_at is missing or not an ISO date"
        : j.updated_at != null && (typeof j.updated_at !== "string" || !STATIC_DATE.test(j.updated_at) || isNaN(new Date(j.updated_at))) ? "updated_at is not an ISO date"
        : j.published === false ? "published is false (draft)" : "";
      if (bad) { if (j && j.published === false) continue; console.warn(`build-blog-pages: skipping ${where} (${bad})`); continue; }
      const key = lang + "/" + j.slug; if (seen.has(key)) continue; seen.add(key);
      out.push({ id: "static:" + key, lang, slug: j.slug, category: STATIC_CATS.includes(j.category) ? j.category : "tips", title: j.title.trim(), excerpt: typeof j.excerpt === "string" ? j.excerpt.trim() : "", body: j.body, cover_url: typeof j.cover_url === "string" && j.cover_url ? j.cover_url : null, published: true, created_at: j.created_at, updated_at: j.updated_at || j.created_at });
    }
  }
  return out.sort((a, b) => (new Date(b.created_at) - new Date(a.created_at)) || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
}
// database rows first (they win), then the source files that no row covers
export function mergeStatic(dbPosts, staticPosts) {
  const have = new Set((dbPosts || []).map(p => p.lang + "/" + p.slug));
  return (dbPosts || []).concat((staticPosts || []).filter(p => !have.has(p.lang + "/" + p.slug)));
}
// live_only (supabase-blog-translation-queue-migration.sql, owner 2026-11-17): a row with this flag is served from the database by the on-demand function (scripts/blog-live.mjs) and gets NO static file anywhere,
// because ~11,000 translated articles written as files would add ~340 MB to blog/, the git repo, the Vercel deployment and the OTA zip. Only a real `true` counts: a row from blog-src/ has no such field,
// and false / null / a database without the column all mean "static, exactly as before".
export const isLiveOnly = (p) => !!p && p.live_only === true;
function inline(s, lang, fallback) {
  const pre = String(s || "").replace(/!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)/g, (_, a, u) => `![${altForLang(a, lang, fallback).replace(/[\[\]]/g, "")}](${u})`);
  return esc(pre).replace(/!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)/g, (_, a, u) => blogImgHtml(u, a, { lazy: true }))
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" rel="noopener">${t}</a>`).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
export const hideBlogImgTokens = (text) => String(text || "").replace(/[ \t]*\{\{IMG:[^}]+\}\}[ \t]*/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
function body(text, lang, fallback) {
  const out = []; let ul = [], ol = [];
  const fl = () => { if (ul.length) { out.push("<ul>" + ul.map(x => "<li>" + inline(x, lang, fallback) + "</li>").join("") + "</ul>"); ul = []; } if (ol.length) { out.push("<ol>" + ol.map(x => "<li>" + inline(x, lang, fallback) + "</li>").join("") + "</ol>"); ol = []; } };
  for (const ln of hideBlogImgTokens(text).replace(/\r/g, "").split("\n")) {
    if (/^\s*[-*] /.test(ln)) { if (ol.length) fl(); ul.push(ln.replace(/^\s*[-*] /, "")); continue; }
    if (/^\s*\d+[.)] /.test(ln)) { if (ul.length) fl(); ol.push(ln.replace(/^\s*\d+[.)] /, "")); continue; } fl();
    if (/^### /.test(ln)) out.push("<h3>" + inline(ln.slice(4), lang, fallback) + "</h3>"); else if (/^## /.test(ln)) out.push("<h2>" + inline(ln.slice(3), lang, fallback) + "</h2>"); else if (/^# /.test(ln)) out.push("<h2>" + inline(ln.slice(2), lang, fallback) + "</h2>"); else if (ln.trim()) out.push("<p>" + inline(ln, lang, fallback) + "</p>");
  } fl(); return out.join("\n");
}
const FONT_STACK = `system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Thai","Noto Sans SC",sans-serif`;
// Japanese and Korean pages name their own faces BEFORE "Noto Sans SC": a Chinese face listed first would draw kanji in Chinese glyph shapes on a machine that has it. th / en / zh / ru keep the stack byte for byte.
// Hindi names the Devanagari faces the same way (Noto Sans Devanagari on Android / ChromeOS, Nirmala UI on Windows, Mangal as the older Windows face). Arabic has a stack of its own (FONT_FULL):
// Naskh first for body text, then Noto Sans Arabic, Tahoma (on every Windows) and the system faces.
const FONT_LANG = { ja: `"Hiragino Sans","Yu Gothic","Noto Sans JP"`, ko: `"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR"`, hi: `"Noto Sans Devanagari","Nirmala UI","Mangal"` };
const FONT_FULL = { ar: `"Noto Naskh Arabic","Noto Sans Arabic",Tahoma,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif` };
const fontFor = (lang) => FONT_FULL[lang] ? FONT_FULL[lang] : FONT_LANG[lang] ? FONT_STACK.replace(`"Noto Sans SC"`, FONT_LANG[lang] + `,"Noto Sans SC"`) : FONT_STACK;
const forLang = (css, lang) => (FONT_FULL[lang] || FONT_LANG[lang]) ? css.split(FONT_STACK).join(fontFor(lang)) : css;
const CSS = `body{margin:0;background:#faf6f1;color:#2a211b;font:17px/1.75 ${FONT_STACK}}main{max-width:720px;margin:0 auto;padding:24px 18px 60px}header.top{border-bottom:1px solid #eadfd4;background:#fff}header.top div{max-width:720px;margin:0 auto;padding:12px 18px;display:flex;justify-content:space-between;align-items:center}header.top a{color:#d97757;font-weight:800;text-decoration:none;letter-spacing:.05em}h1{font-size:30px;line-height:1.3;margin:.3em 0}h2{font-size:23px;margin:1.6em 0 .4em}h3{font-size:19px;margin:1.4em 0 .3em}img{max-width:100%;border-radius:12px}a{color:#c2552d}.meta{color:#7a6a5e;font-size:14px}.card{display:block;background:#fff;border:1px solid #eadfd4;border-radius:14px;padding:14px 16px;margin:0 0 12px;text-decoration:none;color:inherit}.card b{font-size:18px}.card span{display:block;color:#6b5d52;font-size:15px;margin-top:4px}.cta{display:inline-block;background:#d97757;color:#fff!important;padding:12px 22px;border-radius:10px;font-weight:800;text-decoration:none;margin-top:28px}`;
/* Right-to-left rules (only written into a page whose language is RTL; every other page is byte for byte what it was). The base CSS has no physical left/right property, so what is left is
   reading rhythm (Arabic needs a taller line), lists and quotes by logical property, and letter-spacing: it would break the joined Arabic letters, so only the Latin brand name keeps it. */
const RTL_CSS = `[dir=rtl] body{line-height:1.85}[dir=rtl] h1{line-height:1.5}[dir=rtl] h2,[dir=rtl] h3{line-height:1.6}[dir=rtl] .card b,[dir=rtl] .card span{line-height:1.7}[dir=rtl] header.top a:not(:first-child){letter-spacing:0}[dir=rtl] ul,[dir=rtl] ol{padding-inline-start:1.6em;padding-inline-end:0}[dir=rtl] blockquote{margin-inline:0;padding-inline-start:14px;padding-inline-end:0;border-inline-start:3px solid #eadfd4;border-inline-end:0}[dir=rtl] .meta,[dir=rtl] .card,[dir=rtl] .rel,[dir=rtl] .pager{text-align:start}[dir=rtl] time{direction:ltr;unicode-bidi:isolate}`;
/* The date is an ISO string ("2026-11-17"): after Arabic text the bidi rules would turn its hyphens into right-to-left neutrals and show the three numbers in reverse order ("17-11-2026"),
   so the date is its own left-to-right island (the reader counter does the same, see viewsCss). Hindi has no direction rule, but Devanagari carries marks above and below the line (head-stroke, matras)
   and wants a taller line in the headings and cards than the Latin and CJK pages, and no letter-spacing on the blog name in the header (it pulls a letter from its matra). */
const HI_CSS = `h1{line-height:1.5}h2,h3{line-height:1.55}.card b,.card span{line-height:1.7}header.top a:not(:first-child){letter-spacing:0}`;
const rtlCss = (lang) => (dirOf(lang) === "rtl" ? RTL_CSS : "");
const langCss = (lang) => rtlCss(lang) + (lang === "hi" ? HI_CSS : "");
const dirAttr = (lang) => (dirOf(lang) === "rtl" ? ` dir="rtl"` : "");
const arrowBack = (lang) => (dirOf(lang) === "rtl" ? "→" : "←");
const head = (lang, title, desc, canon, extra, ld) => `<!doctype html>
<html lang="${LG[lang].html}"${dirAttr(lang)}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
${extra}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:url" content="${canon}"><meta property="og:image" content="${SITE}/tiga-studio-share-202701.png"><meta property="og:locale" content="${LG[lang].loc}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/tiga-studio-share-202701.png"><link rel="icon" type="image/png" sizes="48x48" href="/tiga-studio-icon-48-202701.png" />
<link rel="alternate" type="application/rss+xml" title="${esc(LG[lang].name)}" href="${SITE}/blog/${lang}/feed.xml">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script><style>${forLang(CSS, lang)}${CTA_CSS}.rel{margin-top:28px}.rel a{display:block;margin:6px 0}.pager{display:flex;gap:16px;margin:18px 0}${langCss(lang)}</style><script src="/ga.js" defer></script></head>
`;

/* Retained static pages may have been built before the brand refresh.
   Restrict the change to head metadata; never rewrite article-body links. */
function refreshDefaultBrandHead(html) {
  return html.replace(/<head>[\s\S]*?<\/head>/i, head => head
    .replaceAll("/og-card.png", "/tiga-studio-share-202701.png")
    .replace(/<link\s+rel="icon"\s+(?:href="\/icon\.svg"\s+type="image\/svg\+xml"|type="image\/svg\+xml"\s+href="\/icon\.svg")\s*\/?>/g,
      '<link rel="icon" type="image/png" sizes="48x48" href="/tiga-studio-icon-48-202701.png">'));
}
const topbar = (lang) => `<header class="top"><div><a href="${SITE}/">TIGA ALPHA</a><a href="${SITE}/blog/${lang}/" style="font-weight:600">${LG[lang].name}</a></div></header>`;
const KW = { th: "สอนเปียโน, เรียนเปียโน, คอร์สเรียนเปียโน, เล่นเปียโน, เล่นดนตรี, สอนดนตรี, คอร์สเปียโน, เรียนเปียโนออนไลน์, เรียนดนตรี, แอปพลิเคชันสอนเปียโนออนไลน์, สอนเปียโนด้วยเอไอ, แอปสอนเปียโน, แอปสอนเปียโนออนไลน์, แอปสอนเปียโน AI, คอร์สเรียนเปียโนออนไลน์ AI", en: "piano teaching, learn piano, piano learning course, play piano, play music, music teaching, piano course, learn piano online, learn music, online piano teaching application, piano teaching with AI, piano teaching app, online piano lessons app, AI piano teaching app, AI online piano course", zh: "钢琴教学, 学钢琴, 钢琴学习课程, 弹钢琴, 演奏音乐, 音乐教学, 钢琴课程, 在线学钢琴, 学音乐, 在线钢琴教学应用, 用AI教钢琴, 钢琴教学App, 在线钢琴教学App, AI钢琴教学App, AI在线钢琴课程",
  ja: "ピアノ指導, ピアノを習う, ピアノ学習コース, ピアノを弾く, 音楽を演奏する, 音楽指導, ピアノレッスン, オンラインでピアノを習う, 音楽を学ぶ, オンラインピアノ指導アプリ, AIでピアノを教える, ピアノ学習アプリ, オンラインピアノレッスンアプリ, AIピアノ学習アプリ, AIオンラインピアノコース",
  ko: "피아노 교육, 피아노 배우기, 피아노 학습 과정, 피아노 연주, 음악 연주, 음악 교육, 피아노 강좌, 온라인 피아노 배우기, 음악 배우기, 온라인 피아노 교육 앱, AI 피아노 교육, 피아노 학습 앱, 온라인 피아노 레슨 앱, AI 피아노 학습 앱, AI 온라인 피아노 강좌",
  ru: "обучение игре на фортепиано, учиться играть на фортепиано, курс фортепиано, играть на пианино, играть музыку, обучение музыке, уроки фортепиано, уроки фортепиано онлайн, изучать музыку, приложение для обучения фортепиано, обучение фортепиано с ИИ, приложение для уроков фортепиано, онлайн-уроки фортепиано, ИИ-приложение для фортепиано, онлайн-курс фортепиано с ИИ",
  hi: "पियानो सिखाना, पियानो सीखें, पियानो सीखने का कोर्स, पियानो बजाना, संगीत बजाना, संगीत सिखाना, पियानो कोर्स, ऑनलाइन पियानो सीखें, संगीत सीखें, ऑनलाइन पियानो सिखाने वाला ऐप, AI से पियानो सिखाना, पियानो सिखाने वाला ऐप, ऑनलाइन पियानो लेसन ऐप, AI पियानो ऐप, AI ऑनलाइन पियानो कोर्स",
  es: "enseñanza de piano, aprender piano, curso de piano, tocar el piano, tocar música, enseñanza de música, clases de piano, aprender piano online, aprender música, aplicación para aprender piano online, aprender piano con IA, app para aprender piano, app de clases de piano online, app de piano con IA, curso de piano online con IA",
  fr: "enseignement du piano, apprendre le piano, cours de piano, jouer du piano, jouer de la musique, enseignement de la musique, formation au piano, apprendre le piano en ligne, apprendre la musique, application d'apprentissage du piano en ligne, apprendre le piano avec l'IA, appli pour apprendre le piano, appli de cours de piano en ligne, appli de piano avec IA, cours de piano en ligne avec IA",
  ar: "تعليم البيانو, تعلّم البيانو, دورة تعلّم البيانو, عزف البيانو, عزف الموسيقى, تعليم الموسيقى, دورة بيانو, تعلّم البيانو أونلاين, تعلّم الموسيقى, تطبيق تعليم البيانو أونلاين, تعليم البيانو بالذكاء الاصطناعي, تطبيق تعليم البيانو, تطبيق دروس بيانو أونلاين, تطبيق بيانو بالذكاء الاصطناعي, دورة بيانو أونلاين بالذكاء الاصطناعي",
  de: "Klavierunterricht, Klavier lernen, Klavierkurs, Klavier spielen, Musik machen, Musikunterricht, Klavierstunden, Klavier online lernen, Musik lernen, Online-Klavier-Lernapp, Klavier lernen mit KI, Klavier-Lernapp, App für Online-Klavierstunden, KI-Klavier-App, Online-Klavierkurs mit KI" };
const ORG = { "@type": "Organization", "@id": SITE + "/#org", name: "TIGA ALPHA", url: SITE + "/", logo: { "@type": "ImageObject", url: SITE + "/tiga-studio-share-202701.png" }, founder: { "@id": SITE + "/#teacher-aum" } };
const AUM = { th: "ครูอั้ม", en: "Teacher Aum", zh: "Aum 老师", ja: "アウム先生", ko: "아움 선생님", ru: "Учитель Aum", hi: "टीचर Aum", es: "Profe Aum", fr: "Prof Aum", ar: "المعلّم Aum", de: "Aum" };
// The index pages are listed as hreflang alternates (in each index and in the static sitemap) only for languages that HAVE one: th / en / zh are rendered on demand and always exist; a source-file language
// (STATIC_LANGS) counts once it has an article. writeBlog() sets the list from what it found, so an empty blog-src/<lang>/ folder never leaves an alternate that points at a 404. The on-demand page (blog-live.mjs)
// does not call it and lists every language, as before.
let INDEX_LANGS = null;
export const setIndexLangs = (list) => { INDEX_LANGS = list ? new Set(list) : null; };
// de (2026-11-20) has no committed article and its rows are live_only, so neither the build nor the live function can say cheaply that it has one: the German index is an hreflang alternate of no OTHER index page
// (the pages that exist today stay byte for byte as they were) and lists itself on its own index. When German articles are live, move "de" out of LATE_LANGS (or into setIndexLangs) in one line.
const LATE_LANGS = ["de"];
const GATED_LANGS = BLOG_LANGS.filter(l => !["th", "en", "zh"].includes(l));
const indexLangs = (self) => Object.keys(LG).filter(l => (INDEX_LANGS ? (!GATED_LANGS.includes(l) || INDEX_LANGS.has(l)) : (!LATE_LANGS.includes(l) || l === self)));
const indexAlts = (self) => indexLangs(self).map(l => `<link rel="alternate" hreflang="${LG[l].html}" href="${SITE}/blog/${l}/">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}/blog/en/">\n`;
const indexSm = () => indexLangs().map(l => [LG[l].html, `${SITE}/blog/${l}/`]).concat([["x-default", `${SITE}/blog/en/`]]);
const CATN = { tips: { th: "เทคนิคการฝึก", en: "Practice tips", zh: "练习技巧", ja: "練習のコツ", ko: "연습 팁", ru: "Советы по занятиям", hi: "अभ्यास के टिप्स", es: "Consejos de práctica", fr: "Conseils de pratique", ar: "نصائح للتدريب", de: "Übetipps" }, theory: { th: "ทฤษฎีดนตรี", en: "Music theory", zh: "乐理", ja: "音楽理論", ko: "음악 이론", ru: "Теория музыки", hi: "संगीत सिद्धांत", es: "Teoría musical", fr: "Théorie musicale", ar: "نظرية الموسيقى", de: "Musiktheorie" }, songs: { th: "เพลงและเพลงฝึก", en: "Songs", zh: "曲目", ja: "曲と練習曲", ko: "곡과 연습곡", ru: "Песни и пьесы", hi: "गाने और अभ्यास के टुकड़े", es: "Canciones y piezas", fr: "Morceaux et pièces", ar: "أغانٍ وقطع للتدريب", de: "Lieder und Übungsstücke" }, news: { th: "ข่าวและประกาศ", en: "News", zh: "新闻公告", ja: "お知らせ", ko: "소식과 공지", ru: "Новости", hi: "समाचार और घोषणाएँ", es: "Noticias", fr: "Actualités", ar: "الأخبار والإعلانات", de: "News" }, story: { th: "เรื่องราว", en: "Stories", zh: "故事", ja: "ストーリー", ko: "이야기", ru: "Истории", hi: "कहानियाँ", es: "Historias", fr: "Histoires", ar: "قصص", de: "Geschichten" } };
/* ── the preview gate (owner 2026-11-21) ── the cut, the unlock card and its words live in scripts/blog-gate.mjs
   Readers without an account see the first 30% of an article; the other 70% waits behind an inline unlock card (log in or sign up free with Google or e-mail, "free, no credit card"). It replaces the 3-second
   pop-up wall (marker tg-gate:v7, owner 2026-11-16) and every earlier timer wall (history: docs/agents-history.md and git). blog-gate.mjs cuts the article (gateTail) and writes the card; this file calls it
   (articleHtml for a page being rendered, patchArticle for a page kept from an earlier build) and writes the reader script at the end of the page (gateHtml: view / read / gate / click counts, lifting the gate
   when a session appears). The card is a plain link into the app, because the app's login card (Google, e-mail link, password) is the one place accounts are made: "Google" goes to /?go=google (App.tsx starts the
   Google sign-in at once), "sign up" and "log in" open that card on its own tab (?wall=signup | ?wall=login, app-shell.tsx); every link carries utm_source=blog&utm_campaign=<article> so the admin funnel can say
   how many members this channel brings. Members, crawlers and browsers without JavaScript see the whole article (the full text is in the HTML: a gate, not cloaking); the JSON-LD says isAccessibleForFree false with
   cssSelector .tg-locked only on a page that really has a locked part. */
const songPageExists = (l, w) => fs.existsSync(path.join(ROOT, "songs", l, w + ".html"));
const gateBase = (lang, slug) => ctaHref(lang, slug, songPageExists);   // the "try this lesson" link of an article (scripts/blog-cta-map.mjs)
const J = (v) => JSON.stringify(v).replace(/</g, "\\u003c");   // JSON inside an inline <script>: never let a slug close it
const VIEWS_CSS = `.tg-views{color:#7a6a5e;white-space:nowrap}.tg-cv{display:block;margin-top:6px;color:#8a7a6e;font-size:13px}`;
// In a right-to-left page the badge is its own bidi island: the number keeps its digits in order and the Arabic unit does not pull the "·" and the eye to the wrong side of the date.
const viewsCss = (lang) => VIEWS_CSS + (dirOf(lang) === "rtl" ? `[dir=rtl] .tg-views,[dir=rtl] .tg-cv{unicode-bidi:isolate}` : "");
// hi follows the app (BlogPage.tsx shows "व्यूज़" for the same count). th / zh / ja / ko / ru are the units the in-app blog already uses.
const VIEWS_LBL = { th: "ยอดวิว", en: "views", zh: "次浏览", ja: "回閲覧", ko: "회 조회", ru: "просмотров", hi: "व्यूज़", es: "visualizaciones", fr: "vues", ar: "مشاهدة", de: "Aufrufe" };
// The unit changes with the number in es / fr / de (one view is singular: "1 visualización", "1 vue", "1 Aufruf") and in Arabic (1, 2, 3-10 and 11+ each take their own form). The count is always >= 1 when it is shown.
// UNIT_JS is the JavaScript expression the page scripts append to the number (n is the number there); every other language keeps `LBL`, so those pages are byte for byte what they were.
const VIEWS_ONE = { es: "visualización", fr: "vue", de: "Aufruf" };
const UNIT_JS = (lang) => lang === "ar" ? `(n===1?LBL:n===2?${J("مشاهدتان")}:n<=10?${J("مشاهدات")}:LBL)` : VIEWS_ONE[lang] ? `(n===1?${J(VIEWS_ONE[lang])}:LBL)` : "LBL";
// (Arabic asks for Latin digits through the -u-nu-latn extension: a bare "ar" prints Arabic-Indic digits in some engines.) The number sits straight against the unit in Japanese ("1,234回閲覧") and Korean ("1,234회 조회"); the others have a space. LOC_JS is the locale expression the page scripts format the number with (th / en / zh keep their old text).
const VIEWS_SEP = (lang) => lang === "ja" || lang === "ko" ? "" : " ";
const LOC_JS = (lang) => ["th", "en", "zh"].includes(lang) ? `LANG==="th"?"th-TH":LANG==="zh"?"zh-CN":"en-US"` : J(({ ja: "ja-JP", ko: "ko-KR", ru: "ru-RU", hi: "hi-IN", es: "es-ES", fr: "fr-FR", ar: "ar-u-nu-latn", de: "de-DE" })[lang] || "en-US");
/* The reader script of an article page (owner 2026-11-07): one shared reading clock does three jobs. (1) It counts the visit and shows the number of readers beside the date
   ("👁 1,234 views"): public.blog_hit() (supabase-blog-views-migration.sql) counts one view per device per article per day and returns the all-time number. (2) After 3 seconds of
   reading it records a "read". (3) Since 2026-11-21 it also serves the preview gate (scripts/blog-gate.mjs): it lifts the class tg-gated from <html> when a session appears in this browser
   (the reader logged in, even in another tab, or came back through the back / forward cache), records `gate` when half of the unlock card is on screen and `click` (keepalive) when one of its
   links is tapped, and remembers the article (tg_blog_return) so the app can bring the reader back after the log-in. Until 2026-11-21 it opened the 3-second pop-up wall instead.
   Every call fails soft: before the migration is applied the page shows no number and nothing else changes. Crawlers are not counted. A page kept from an earlier build is re-patched
   between the two markers, so the committed pages follow the generator. The test door: with localStorage.tg_test_hook = "1" the page reads ?read_ms=<ms> instead of 3000. */
const GATE_MARK = "<!--tg-gate:v10-->", GATE_END = "<!--/tg-gate-->";
function gateHtml(lang, slug) {
  const js = `(function(){var D=document,W=window,LS=null,SS=null,H=D.documentElement,MS=3000,READ=0,SENT=0,API=${J(URL_)},KEY=${J(KEY)},LANG=${J(lang)},SLUG=${J(slug)},VID="",BOT=false,OFF=false,LBL=${J(VIEWS_LBL[lang] || VIEWS_LBL.en)},badge=null;
try{LS=W.localStorage}catch(e){}try{SS=W.sessionStorage}catch(e){}
try{BOT=/${BOT_SRC}/i.test(navigator.userAgent||"")}catch(e){}
try{if(LS&&LS.getItem("tg_test_hook")==="1"){var q=/[?&]read_ms=(\\d+)/.exec(location.search);if(q){MS=+q[1]}}}catch(e){}
try{OFF=!!(SS&&SS.getItem("tg_blog_rpc_off"))}catch(e){}
function rnd(){var s="",c="abcdefghijklmnopqrstuvwxyz0123456789",n=20,j;try{var a=new Uint8Array(n);W.crypto.getRandomValues(a);for(j=0;j<n;j++)s+=c.charAt(a[j]%36)}catch(e){s="";for(j=0;j<n;j++)s+=c.charAt(Math.floor(Math.random()*36))}return s}
function okId(v){return /^[A-Za-z0-9_-]{8,64}$/.test(v||"")}
try{VID=(LS&&LS.getItem("tg_blog_vid"))||""}catch(e){}
if(!okId(VID)){try{VID=(SS&&SS.getItem("tg_blog_vid"))||""}catch(e){}}
if(!okId(VID)){VID=rnd();try{LS&&LS.setItem("tg_blog_vid",VID)}catch(e){try{SS&&SS.setItem("tg_blog_vid",VID)}catch(e2){}}}
function ev(n,p){try{if(W.gtag)W.gtag("event",n,p)}catch(e){}}
function rpc(name,body,cb,ka){if(BOT||OFF)return;var o={method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify(body)};if(ka)o.keepalive=true;try{W.fetch(API+"/rest/v1/rpc/"+name,o).then(function(r){if(r.status===404){OFF=true;try{SS&&SS.setItem("tg_blog_rpc_off","1")}catch(e){}}return r.ok?r.json():null}).then(function(j){if(cb)cb(j)},function(){})}catch(e){}}
function hit(kind,cb,ka){rpc("blog_hit",{p_lang:LANG,p_slug:SLUG,p_vid:VID,p_kind:kind},cb,ka)}
function badgeEl(){if(badge)return badge;var t=D.querySelector("article time");if(!t||!t.parentNode)return null;badge=D.createElement("span");badge.className="tg-views";badge.setAttribute("data-nosnippet","");badge.hidden=true;t.parentNode.appendChild(badge);return badge}
function show(n){if(typeof n!=="number"||!(n>=1))return;var b=badgeEl();if(!b)return;var s;try{s=n.toLocaleString(${LOC_JS(lang)})}catch(e){s=String(n)}b.textContent=" \\u00b7 \\ud83d\\udc41 "+s+${J(VIEWS_SEP(lang))}+${UNIT_JS(lang)};b.hidden=false}
/* the view is counted once the page is really in front of the reader: not while it is only prerendered, not in a tab that was opened in the background and never looked at */
var VIEWED=0;function view(){if(VIEWED)return;if(D.prerendering||D.hidden)return;VIEWED=1;hit("view",show);if(!BOT)ev("article_view",{article_id:LANG+"."+SLUG,lang:LANG})}
if(D.prerendering)D.addEventListener("prerenderingchange",view);D.addEventListener("visibilitychange",function(){last=Date.now();view()});view();
/* the reading clock: a gap of more than 1.5 s between two 250 ms ticks means the page was frozen or throttled (another app, a locked phone), and that time is not reading */
var last=Date.now();setInterval(function(){var n=Date.now(),d=n-last;last=n;if(D.hidden||d>1500||d<0)return;READ+=d;if(!SENT&&READ>=MS){SENT=1;hit("read");ev("blog_read",{slug:SLUG,seconds:Math.round(READ/1000)})}},250);
})();`;
  return `${GATE_MARK}<style>${viewsCss(lang)}</style><script>${js}</script>${GATE_END}`;
}
/* The JSON-LD of a page kept from an earlier build: the gate fields (isAccessibleForFree / hasPart / cssSelector) are removed, and the FAQPage node is set from the FAQ that is visible in the article (or removed
   when there is none). The first ld+json script is the one that holds the BlogPosting graph. */
const LD_RE = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
function setLd(html, faq) {
  const m = LD_RE.exec(html);
  if (!m) return html;
  let j; try { j = JSON.parse(m[1]); } catch (e) { return html; }
  const g = Array.isArray(j["@graph"]) ? j["@graph"] : null;
  if (!g) return html;
  for (const n of g) if (n && n["@type"] === "BlogPosting") { delete n.isAccessibleForFree; delete n.hasPart; }
  const rest = g.filter((n) => !(n && n["@type"] === "FAQPage"));
  const at = rest.findIndex((n) => n && n["@type"] === "BreadcrumbList");
  if (faq) rest.splice(at < 0 ? rest.length : at, 0, faq);
  j["@graph"] = rest;
  return html.slice(0, m.index) + `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>` + html.slice(m.index + m[0].length);
}
/* The article lists show the same number on every card (one call per list). Patched into kept pages like the gate. */
const IDX_MARK = "<!--tg-idx:v1-->", IDX_END = "<!--/tg-idx-->";
function idxHtml(lang) {
  const js = `(function(){var W=window,D=document,API=${J(URL_)},KEY=${J(KEY)},LANG=${J(lang)},LBL=${J(VIEWS_LBL[lang] || VIEWS_LBL.en)};try{if(/${BOT_SRC}/i.test(navigator.userAgent||""))return}catch(e){}
var cards=D.querySelectorAll("a.card");if(!cards.length)return;
try{W.fetch(API+"/rest/v1/rpc/blog_view_counts",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify({p_lang:LANG})}).then(function(r){return r.ok?r.json():null}).then(function(rows){if(!rows||!rows.length)return;var m={},i;for(i=0;i<rows.length;i++)m[rows[i].slug]=rows[i].views;for(i=0;i<cards.length;i++){var h=cards[i].getAttribute("href")||"",s;try{s=decodeURIComponent(h.replace(/^.*\\/blog\\/[a-z]+\\//,"").replace(/\\.html$/,""))}catch(e){continue}var n=m[s];if(typeof n==="number"&&n>=1){var sp=D.createElement("span");sp.className="tg-cv";sp.setAttribute("data-nosnippet","");var t;try{t=n.toLocaleString(${LOC_JS(lang)})}catch(e){t=String(n)}sp.textContent="\\ud83d\\udc41 "+t+${J(VIEWS_SEP(lang))}+${UNIT_JS(lang)};cards[i].appendChild(sp)}}},function(){})}catch(e){}})();`;
  return `${IDX_MARK}<style>${viewsCss(lang)}</style><script>${js}</script>${IDX_END}`;
}
// strip a gate / list-script block written by any earlier version of this generator (v1 pages carry no markers)
const OLD_GATE = /<!--tg-gate:v\d+-->[\s\S]*?<!--\/tg-gate-->|<style>#tg-gate\{[\s\S]*?<\/style><div id="tg-gate"[\s\S]*?<\/div><\/div><script>[\s\S]*?<\/script>/g;
const OLD_IDX = /<!--tg-idx:v\d+-->[\s\S]*?<!--\/tg-idx-->/g;
const lastBody = /<\/body>(?![\s\S]*<\/body>)/;
// A page kept from an earlier build (th / en / zh while the database is not reachable) cannot be rendered again, so it does not know about a translation written after it: its hreflang cluster
// gets the missing alternates, in the order of LG and in front of x-default (where a rendered page would have them), or Google ignores the new pages' links back (hreflang must be reciprocal).
// Nothing already in the cluster is changed or removed (the x-default of a kept page stays), a page with no cluster is left alone, and a second run adds nothing.
const ALT_RUN = /(?:<link rel="alternate" hreflang="[^"]*" href="[^"]*">)+\n/;
export function addAlternates(html, slug, set) {
  const m = set && ALT_RUN.exec(html);
  if (!m) return html;
  const have = new Set([...m[0].matchAll(/hreflang="([^"]*)"/g)].map(x => x[1]));
  const add = Object.keys(LG).filter(l => set[l] && !have.has(LG[l].html)).map(l => `<link rel="alternate" hreflang="${LG[l].html}" href="${SITE}/blog/${l}/${encodeURIComponent(set[l].slug || slug)}.html">`).join("");
  if (!add) return html;
  const run = m[0].includes('<link rel="alternate" hreflang="x-default"') ? m[0].replace('<link rel="alternate" hreflang="x-default"', () => add + '<link rel="alternate" hreflang="x-default"') : m[0].replace(/\n$/, () => add + "\n");
  return html.slice(0, m.index) + run + html.slice(m.index + m[0].length);
}
// One article page. `set` is the same slug in every language that exists ({ th, en, zh }). Used by the static build and by the on-demand page, so both emit the same raw HTML.
function plainText(md) {
  return hideBlogImgTokens(md).replace(/```[\s\S]*?```/g, " ").replace(/[#>*_\[\]()!`-]/g, " ").replace(/\s+/g, " ").trim();
}
export function relatedPosts(posts, p, n = 5) {
  const same = (posts || []).filter(x => x && x.lang === p.lang && x.slug && x.slug !== p.slug && x.published !== false);
  const cat = same.filter(x => p.category && x.category === p.category);
  const rest = same.filter(x => !p.category || x.category !== p.category);
  return [...cat, ...rest].slice(0, Math.min(6, Math.max(3, n))).slice(0, n);
}
const REL = { th: "บทความที่เกี่ยวข้อง", en: "Related articles", zh: "相关文章", ja: "関連記事", ko: "관련 글", ru: "Похожие статьи", hi: "संबंधित लेख", es: "Artículos relacionados", fr: "Articles similaires", ar: "مقالات ذات صلة", de: "Ähnliche Artikel" };
function relatedHtml(lang, items) {
  const list = (items || []).slice(0, 6);
  if (list.length < 3) return "";
  return `<nav class="rel" aria-label="${esc(REL[lang])}"><h2>${esc(REL[lang])}</h2>${list.map(x => `<a href="${SITE}/blog/${lang}/${encodeURIComponent(x.slug)}.html">${esc(x.title)}</a>`).join("")}</nav>`;
}
// A small curated set of Thai articles links to the relevant evergreen learning guides.
const TH_GUIDES = {
  learn: ["learn-piano-online", "เรียนเปียโนออนไลน์"],
  course: ["piano-course-online", "คอร์สเรียนเปียโนออนไลน์"],
  teach: ["piano-teaching-online", "สอนเปียโนออนไลน์"],
};
const TH_ARTICLE_GUIDES = {
  "learn-piano-online-first-30-days": "learn",
  "choose-piano-teacher-questions": "teach",
  "what-is-tiga-alpha": "course",
  "best-piano-app-comparison": "course",
  "tiga-alpha-start-piano-at-fifty": "learn",
  "practice-15-minutes-5-methods": "learn",
  "tiga-alpha-free-trial-subscription-music-apps": "course",
  "tiga-alpha-online-trial-lesson-before-visiting-studio": "course",
  "tiga-alpha-teacher-and-ai-homework-split": "teach",
  "tiga-alpha-touchscreen-piano-apps-how-far-practice": "teach",
};
// Carefully selected companion articles: actual published Thai articles, not generated recommendations.
const TH_COMPANION_ARTICLES = {
  "tiga-alpha-start-piano-at-fifty": ["practice-15-minutes-5-methods", "ฝึกเปียโนวันละ 15 นาทีให้เก่งขึ้นจริง: 5 วิธีที่ใช้ได้ผล"],
  "practice-15-minutes-5-methods": ["tiga-alpha-start-piano-at-fifty", "เริ่มเรียนเปียโนตอนอายุห้าสิบ: วางแผนซ้อมให้เข้ากับชีวิตจริง"],
  "tiga-alpha-teacher-and-ai-homework-split": ["tiga-alpha-touchscreen-piano-apps-how-far-practice", "คีย์บอร์ดบนแท็บเล็ต แอปเปียโนบนจอสัมผัสใช้ฝึกได้แค่ไหน"],
  "tiga-alpha-touchscreen-piano-apps-how-far-practice": ["tiga-alpha-teacher-and-ai-homework-split", "ครูเปียโนกับผู้ช่วย AI: แบ่งงานการบ้านระหว่างคนกับเครื่อง"],
};
const guideLink = ([path, label]) => `<a href="${SITE}/${path}/">${label}</a>`;
const GUIDE_MARK = "<!--tg-learning-guide:v1-->", GUIDE_END = "<!--/tg-learning-guide-->";
const guideArticle = (lang, slug) => {
  const key = lang === "th" && TH_ARTICLE_GUIDES[slug];
  if (!key) return "";
  const companion = TH_COMPANION_ARTICLES[slug];
  const next = companion ? `<p>บทความแนะนำให้อ่านต่อ: <a href="${SITE}/blog/th/${esc(companion[0])}.html">${esc(companion[1])}</a></p>` : "";
  return `${GUIDE_MARK}<p>อ่านเพิ่มเติมจาก TIGA ALPHA: ${guideLink(TH_GUIDES[key])}</p>${next}${GUIDE_END}`;
};
const guideIndex = lang => lang === "th" ? `<nav aria-label="คู่มือการเรียนเปียโน" class="meta" style="margin:0 0 18px"><strong>คู่มือการเรียนเปียโน:</strong> ${Object.values(TH_GUIDES).map(guideLink).join(" · ")}</nav>` : "";
// Kept article HTML must receive the same link as freshly rendered HTML.
export function patchLearningGuide(html, lang, slug) {
  const guide = guideArticle(lang, slug);
  if (!guide) return html;
  const clean = html.replace(/<!--tg-learning-guide:v\d+-->[\s\S]*?<!--\/tg-learning-guide-->/g, "");
  return clean.replace(/<\/article>(?![\s\S]*<\/article>)/, () => guide + "</article>");
}
// Publication is verified by the site; individual authorship/review is not recorded for every post.
const PUBLISHER_LABEL = {
  th: "เผยแพร่โดย", en: "Published by", zh: "发布方", ja: "発行元", ko: "게시자",
  ru: "Опубликовано", hi: "प्रकाशक", es: "Publicado por", fr: "Publié par", ar: "الناشر", de: "Veröffentlicht von",
};
const PUBLISHER_MARK = "<!--tg-article-publisher:v1-->", PUBLISHER_END = "<!--/tg-article-publisher-->";
function articlePublisher(lang) {
  return `${PUBLISHER_MARK}<p class="meta">${PUBLISHER_LABEL[lang] || PUBLISHER_LABEL.en} <a href="${SITE}/about/">TIGA ALPHA</a></p>${PUBLISHER_END}`;
}
// For offline-kept pages update only this site's generated BlogPosting attribution.
export function patchArticlePublisher(html, lang) {
  let clean = html.replace(/<!--tg-article-publisher:v\d+-->[\s\S]*?<!--\/tg-article-publisher-->/g, "");
  if (!/<article>[\s\S]*?<\/article>/.test(clean)) return html;
  clean = clean.replace(/(<article>[\s\S]*?<\/h1>)/, m => m + articlePublisher(lang));
  return clean.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, open, raw, close) => {
    try {
      const ld = JSON.parse(raw);
      const graph = Array.isArray(ld["@graph"]) ? ld["@graph"] : [ld];
      let changed = false;
      for (const node of graph) {
        if (node["@type"] === "BlogPosting" && node.author?.["@id"] === SITE + "/#teacher-aum" && node.publisher?.["@id"] === SITE + "/#org") {
          delete node.author;
          changed = true;
        }
      }
      return changed ? open + JSON.stringify(ld).replace(/</g, "\\u003c") + close : all;
    } catch { return all; }
  });
}
export function articleHtml(p, set, related = []) {
  const L = LG[p.lang], canon = `${SITE}/blog/${p.lang}/${encodeURIComponent(p.slug)}.html`;
  const sl = (l) => (set[l] && set[l].slug) || p.slug;   // a translation may live under <slug>-<lang>: each alternate points at its own slug
  const alts = Object.keys(set).map(l => `<link rel="alternate" hreflang="${LG[l].html}" href="${SITE}/blog/${l}/${encodeURIComponent(sl(l))}.html">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}/blog/${set.en ? "en" : p.lang}/${encodeURIComponent(set.en ? sl("en") : p.slug)}.html">\n`;
  const desc = articleMeta(p.lang, p.slug, p.excerpt || plainText(p.body).slice(0, 155));
  const articleBody = plainText(p.body).slice(0, 8000);
  const words = ["zh", "ja", "ko"].includes(p.lang) ? articleBody.replace(/\s/g, "").length : articleBody.split(/\s+/).filter(Boolean).length;   // no spaces between words in Chinese / Japanese, so characters are counted (Korean the same way, by the owner's rule)
  // the preview gate: the body is cut at about 30% (blog-gate.mjs); the other blocks, the related list and the call-to-action sit inside .tg-locked
  const g = ctaTail(body(p.body, p.lang, p.title) + relatedHtml(p.lang, related) + `<p><a class="cta" href="${SITE}/">${L.cta}</a></p>`, { lang: p.lang, href: gateBase(p.lang, p.slug) });
  const faq = faqLd(body(p.body, p.lang, p.title));
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "BlogPosting", "@id": canon + "#article", headline: articleTitle(p.lang, p.slug, p.title), keywords: KW[p.lang], isPartOf: { "@id": `${SITE}/blog/${p.lang}/#blog` }, about: { "@id": SITE + "/#app" }, articleSection: (CATN[p.category || "tips"] || {})[p.lang] || undefined, description: desc, articleBody, wordCount: words, inLanguage: L.html, datePublished: p.created_at, dateModified: p.updated_at || p.created_at, mainEntityOfPage: { "@type": "WebPage", "@id": canon }, url: canon, image: { "@type": "ImageObject", url: safeUrl(rewriteBlogImageUrl(p.cover_url || "")) || `${SITE}/tiga-studio-share-202701.png` }, publisher: { "@id": SITE + "/#org" } },
    { "@type": "Person", "@id": SITE + "/#teacher-aum", name: AUM[p.lang], url: SITE + "/about/#teacher-aum", jobTitle: "Founder & CEO, TIGA ALPHA", worksFor: { "@id": SITE + "/#org" }, },
    ...(faq ? [faq] : []), { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "TIGA ALPHA", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: L.name, item: `${SITE}/blog/${p.lang}/` }, { "@type": "ListItem", position: 3, name: p.title, item: canon }] }, ORG] };
  const d = new Date(p.created_at).toISOString().slice(0, 10);
  const coverAlt = altForLang(p.cover_alt, p.lang, p.title);
  const html = patchGeoThBridge(patchTeacherVideo(head(p.lang, `${articleTitle(p.lang, p.slug, p.title)} | TIGA ALPHA`, desc, canon, (isFictionalSlug(p.slug) ? NOINDEX_FOLLOW_META + "\n" : "") + alts, ld) + `<body>${topbar(p.lang)}<main><article><p class="meta"><a href="${SITE}/blog/${p.lang}/">${arrowBack(p.lang)} ${L.back}</a></p><h1>${esc(p.title)}</h1>${articlePublisher(p.lang)}<p class="meta">${esc(CATN[p.category || "tips"] ? CATN[p.category || "tips"][p.lang] : "")} · <time datetime="${d}">${d}</time></p>${safeUrl(p.cover_url || "") ? blogImgHtml(safeUrl(p.cover_url), esc(coverAlt), { lazy: false }) : ""}${g.html}${guideArticle(p.lang, p.slug)}${renderThaiPracticeDiscovery(p.lang, p.slug, SITE)}</article></main>${gateHtml(p.lang, p.slug)}</body></html>\n`, p.lang, p.slug), p.lang, p.slug, SITE);
  return patchThaiIntent(html, p.lang, p.slug, SITE);
}
export const INDEX_PAGE = 48;
const MORE = { th: "หน้าถัดไป", en: "Next page", zh: "下一页", ja: "次のページ", ko: "다음 페이지", ru: "Следующая страница", hi: "अगला पृष्ठ", es: "Página siguiente", fr: "Page suivante", ar: "الصفحة التالية", de: "Nächste Seite" };
const PREV = { th: "หน้าก่อน", en: "Previous page", zh: "上一页", ja: "前のページ", ko: "이전 페이지", ru: "Предыдущая страница", hi: "पिछला पृष्ठ", es: "Página anterior", fr: "Page précédente", ar: "الصفحة السابقة", de: "Vorherige Seite" };
const TH_CATEGORY_DESC = {
  tips: "รวมบทความเกี่ยวกับวิธีฝึกเปียโน การวางแผนซ้อม และเทคนิคพัฒนาทักษะสำหรับผู้เรียน",
  theory: "รวมบทความทฤษฎีดนตรีสำหรับผู้เรียนเปียโน เช่น โน้ต จังหวะ สเกล และคอร์ด",
  songs: "รวมบทความเกี่ยวกับเพลง บทเพลงฝึก และแนวทางทำความเข้าใจเพลงบนเปียโน",
  news: "รวมบทความเกี่ยวกับเทคโนโลยีดนตรี เครื่องมือเรียนเปียโน และข่าวสารการเรียนการสอน",
  story: "รวมเรื่องเล่า ประสบการณ์ และกรณีศึกษาที่เกี่ยวข้องกับการเรียนและการสอนดนตรี",
};
const thaiCategoryLabel = cat => cat === "news" ? "เทคโนโลยีดนตรีและข่าวสาร" : cat === "story" ? "เรื่องเล่าและกรณีศึกษา" : CATN[cat].th;
const thaiCategoryBase = cat => `${SITE}/blog/th/category/${cat}`;
const pageUrl = (base, n) => n === 1 ? base : `${base.replace(/\/$/, "")}/page/${n}`;
export function thaiCategories(rows) {
  return TH_BLOG_CATEGORIES.filter(cat => thaiCategoryRows(rows, cat).length > 0);
}
function thaiCategoryNav(categories, active) {
  const chips = [["", "บทความทั้งหมด"], ...categories.map(cat => [cat, thaiCategoryLabel(cat)])];
  return `<nav aria-label="หมวดหมู่บทความ" style="display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 20px">${chips.map(([cat, label]) => `<a href="${cat ? thaiCategoryBase(cat) : SITE + "/blog/th/"}"${(active || "") === cat ? ' aria-current="page"' : ''} style="padding:6px 10px;border:1px solid #eadfd4;border-radius:8px;background:#fff">${esc(label)}</a>`).join("")}</nav>`;
}
// Give readers and crawlers shortcuts to older groups, without linking every page on every page.
const PAGE_NAV_LABEL = {"th":"เลือกหน้าบทความ","en":"Choose article page","zh":"选择文章页","ja":"記事ページを選択","ko":"글 페이지 선택","ru":"Выбрать страницу статей","hi":"लेखों का पृष्ठ चुनें","es":"Elegir página de artículos","fr":"Choisir une page d’articles","ar":"اختر صفحة المقالات","de":"Artikelseite auswählen"};
export function articlePageLinks(lang, base, p, pages) {
  if (pages < 2) return "";
  const numbers = new Set([1, pages, p, p - 2, p - 1, p + 1, p + 2]);
  const step = Math.max(10, Math.ceil(pages / 10 / 5) * 5);
  for (let n = step; n < pages; n += step) numbers.add(n);
  return `<nav aria-label="${esc(PAGE_NAV_LABEL[lang] || PAGE_NAV_LABEL.en)}" style="display:flex;flex-wrap:wrap;gap:12px;margin:18px 0">${[...numbers].filter(n => n >= 1 && n <= pages).sort((a,b)=>a-b).map(n => n === p ? `<strong aria-current="page">${n}</strong>` : `<a href="${pageUrl(base,n)}">${n}</a>`).join("")}</nav>`;
}
export function indexHtml(lang, list, page = 1, opts = {}) {
  const L = LG[lang];
  const rows = (list || []).filter(p => p && p.lang === lang && p.slug);
  const pages = Math.max(1, Math.ceil(rows.length / INDEX_PAGE));
  const p = Math.min(Math.max(1, page || 1), pages);
  const slice = rows.slice((p - 1) * INDEX_PAGE, p * INDEX_PAGE);
  const category = lang === "th" && TH_BLOG_CATEGORIES.includes(opts.category) ? opts.category : null;
  const articleBase = `${SITE}/blog/${lang}/`;
  const base = category ? thaiCategoryBase(category) : articleBase;
  const name = category ? thaiCategoryLabel(category) : L.name;
  const description = category ? TH_CATEGORY_DESC[category] : L.sub;
  const metaDescription = !category && p === 1 ? indexMeta(lang, description) : description;
  const canon = pageUrl(base, p);
  const prev = p === 1 ? "" : pageUrl(base, p - 1);
  const next = p < pages ? pageUrl(base, p + 1) : "";

  const links = `${prev ? `<link rel="prev" href="${prev}">` : ""}${next ? `<link rel="next" href="${next}">` : ""}`;
  const ld = { "@context": "https://schema.org", "@type": "Blog", "@id": base + "#blog", name: "TIGA ALPHA " + name, inLanguage: L.html, url: base, publisher: ORG, blogPost: slice.map(x => ({ "@type": "BlogPosting", headline: x.title, url: `${articleBase}${encodeURIComponent(x.slug)}.html`, datePublished: x.created_at })) };
  const pager = `<nav class="pager">${prev ? `<a href="${prev}">${esc(PREV[lang])}</a>` : ""}${next ? `<a href="${next}">${esc(MORE[lang])}</a>` : ""}</nav>`;
  return head(lang, `${name}${category && p > 1 ? " — หน้า " + p : ""} | TIGA ALPHA`, metaDescription, canon, (category || p > 1 ? "" : indexAlts(lang)) + links, ld) + `<body>${topbar(lang)}<main><h1>${name}</h1><p class="meta">${description}</p>${lang === "th" ? thaiCategoryNav(opts.categories || thaiCategories(rows), category) : ""}${category ? "" : guideIndex(lang)}${renderThaiIntentHub(lang, p, category, SITE)}${slice.map(x => `<a class="card" href="${SITE}/blog/${lang}/${encodeURIComponent(x.slug)}.html"><b>${esc(x.title)}</b>${x.excerpt ? `<span>${esc(x.excerpt)}</span>` : ""}<span style="font-size:13px;color:#a39486">${esc((CATN[x.category || "tips"] || {})[lang] || "")}</span></a>`).join("")}${pager}${articlePageLinks(lang, base, p, pages)}</main>${idxHtml(lang)}</body></html>\n`;
}
export function feedXml(lang, list) {
  const rows = (list || []).filter(p => p && p.lang === lang && p.slug).slice(0, 40);
  const L = LG[lang];
  const items = rows.map(p => {
    const link = `${SITE}/blog/${lang}/${encodeURIComponent(p.slug)}.html`;
    const when = new Date(p.updated_at || p.created_at || Date.now()).toUTCString();
    return `<item><title>${esc(p.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${when}</pubDate><description>${esc(p.excerpt || p.title)}</description></item>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>TIGA ALPHA ${esc(L.name)}</title><link>${SITE}/blog/${lang}/</link><description>${esc(L.sub)}</description><language>${L.html}</language>${items}</channel></rss>\n`;
}
// The sitemap file for the languages that ship as source files. sitemap.xml is an index whose blog entries (the ten sitemap-blog-<lang>.xml, see blogSitemapIndexEntries in blog-paths.mjs) are rendered from the database on request, and the
// database may not hold all these articles, so retain this independently available file. Its exact URL set is emitted for the live sitemap to avoid duplicate listings.
function staticSitemapXml(posts, bySlug, groupKey) {
  const day = (p) => String(p.updated_at || p.created_at || "").slice(0, 10);
  const xl = (l, h) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`;
  const lines = [];
  for (const p of posts) {
    if (!STATIC_LANGS.includes(p.lang) || isFictionalSlug(p.slug)) continue;   // invented articles are noindex and stay out of every sitemap
    const set = bySlug[groupKey(p)] || { [p.lang]: p }, href = (l) => `${SITE}/blog/${l}/${encodeURIComponent((set[l] && set[l].slug) || p.slug)}.html`;
    lines.push(`<url><loc>${href(p.lang)}</loc><lastmod>${new Date(day(p)).toISOString().slice(0, 10)}</lastmod>${Object.keys(set).map(l => xl(LG[l].html, href(l))).join("")}${xl("x-default", href(set.en ? "en" : p.lang))}</url>`);
  }
  for (const lang of STATIC_LANGS) {
    const rows = posts.filter(p => p.lang === lang);
    if (!rows.length) continue;
    lines.push(`<url><loc>${SITE}/blog/${lang}/</loc><lastmod>${rows.map(day).sort().pop()}</lastmod>${indexSm().map(([l, h]) => xl(l, h)).join("")}</url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${lines.join("\n")}\n</urlset>\n`;
}
const newestFirst = (a, b) => (new Date(b.created_at) - new Date(a.created_at)) || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0);
// Index, further pages and feed of a language that ships as source files, written as REAL files into blog/ (what GitHub Pages serves, and what the tests read).
// th / en / zh delete their index.html so the on-demand function lists the database. ja / ko / ru / hi / es / fr / ar keep a file here for the same reason ja / ko / ru always did (a checkout with no function still has a list),
// but scripts/copy-seo-to-dist.mjs removes index.html, feed.xml and page/ from dist/ only. On tigaalpha.com those URLs hit scripts/blog-live.mjs, which merges api/blog-live-catalog.json with
// published rows, so an article saved in the admin after this build is on the index and in the feed without another build. The article HTML files stay, so a database row with the same slug does not replace the file until the next build.
function writeStaticIndex(lang, list) {
  const rows = list.slice().sort(newestFirst), dir = path.join(OUT, lang), pages = Math.max(1, Math.ceil(rows.length / INDEX_PAGE));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), indexHtml(lang, rows, 1));
  fs.rmSync(path.join(dir, "page"), { recursive: true, force: true });   // pagination left by an earlier build
  for (let n = 2; n <= pages; n++) { fs.mkdirSync(path.join(dir, "page", String(n)), { recursive: true }); fs.writeFileSync(path.join(dir, "page", String(n), "index.html"), indexHtml(lang, rows, n)); }
  fs.writeFileSync(path.join(dir, "feed.xml"), feedXml(lang, rows));
}
/* What `npm run build` reads from the database: the published rows that become files. Used by writeBlog; exported so that the tests can run it against a fake fetch.
   - live_only rows are NOT downloaded (&live_only=eq.false; the column is NOT NULL, so that is every row that is not flagged). They are served live and written nowhere, and with the translation queue they are ~85% of the table;
     downloading them with select=* (about 8.7 KB a row, the body included) multiplied the Supabase egress of every build run by about 7 (57 runs a day, 4-5 per push) only to throw them away. A database without the column
     answers 400: the read is repeated without the filter, as before. (A server that ignores the filter changes nothing but the download: writeBlog still takes the flagged rows out by their flag.)
   - A blog-src file is shadowed by a database row of the same (lang, slug), flagged or not (mergeStatic). With the flagged rows not downloaded, the few files that could be shadowed are looked up by name (select=lang,slug,
     a request per 50 names) and come back as stub rows { live_only: true } that the merge and the catalog treat exactly like the real rows.
   - The read must be COMPLETE or it is not used: the caller deletes blog/ and rewrites it from these rows, so a read that stopped early would delete the pages of every row it never saw (the old loop gave up after 40 pages = 20,000 rows
     and still called that a success). `complete` is false when the page guard (BUILD_MAX_PAGES = 200 pages of 500 = 100,000 rows, was 40) ran out with rows left, or when fewer rows came back than the total PostgREST announced
     ("Prefer: count=exact", Content-Range); the caller then keeps the existing pages, as it does for a failed request, and the build log names the reason (`incomplete read: ... page guard`). The step between pages is the number
     of rows the last answer held, so a server that caps a page below `page` is followed, not skipped over. */
export const BUILD_PAGE = 500, BUILD_MAX_PAGES = 200;
export async function fetchBuildRows(o = {}) {
  const { url, key, statics = [], fetchImpl = fetch, page = BUILD_PAGE, maxPages = BUILD_MAX_PAGES, timeoutMs = 20000, log = console.log, cacheDir = null, cacheMaxAgeH = 24, now = Date.now } = o;
  const get = (query, count) => fetchImpl(`${url}/rest/v1/blog_posts?${query}`, { headers: { apikey: key, Authorization: "Bearer " + key, ...(count ? { Prefer: "count=exact" } : {}) }, signal: AbortSignal.timeout(timeoutMs) });
  const readAll = async (filter, select = "*") => {
    const rows = []; let total = null;
    for (let n = 0; n < maxPages; n++) {
      const r = await get(`select=${select}&published=eq.true${filter}&order=created_at.desc,id.asc&limit=${page}&offset=${rows.length}`, n === 0);
      if (!r.ok) return { status: r.status, why: `no posts (${r.status})` };
      const data = await r.json();
      if (!Array.isArray(data)) return { why: "no posts (the answer is not a list)" };
      if (n === 0) total = totalFromContentRange(r);
      for (const p of data) rows.push(p);
      if (total != null ? rows.length >= total : data.length < page) return { rows, total };
      if (!data.length) return { why: `incomplete read: ${rows.length} of ${total} rows (an empty page before the total)` };
    }
    return { why: `incomplete read: ${rows.length}${total != null ? " of " + total : ""} rows after ${maxPages} pages, more are left (the page guard; raise BUILD_MAX_PAGES if the table really is this big)` };
  };
  /* BUILD CACHE (owner 2026-12-06, Supabase egress over the free quota): with cacheDir set (writeBlog sets it; the tests do not) the full rows of the last read are kept in
     <cacheDir>/rows-<hash of url>.json (node_modules/.cache survives between Vercel builds; the GitHub workflows that build restore it with actions/cache). A build then reads only
     id,updated_at of the same rows (~80 bytes a row instead of ~8.7 KB) and downloads select=* just for the rows that are new or whose updated_at changed (the admin sets updated_at on
     every save), 40 ids a request. Same rows, same order (the id list comes from the same ordered query), so the pages are the same. A row edited WITHOUT touching updated_at (a bulk
     SQL fix) is caught by the full read that runs when the cache is older than cacheMaxAgeH hours (BLOG_CACHE_MAX_AGE_H, default 24), when it is missing, or with BLOG_NO_CACHE=1.
     The file is per database URL, so a second Supabase project gets its own cache. Any error in the cached path falls back to the plain read below. */
  async function readCached() {
    let fsm, pathm, crypto; try { fsm = await import("node:fs"); pathm = await import("node:path"); crypto = await import("node:crypto"); } catch { return null; }
    const file = pathm.join(cacheDir, "rows-" + crypto.createHash("sha1").update(String(url)).digest("hex").slice(0, 12) + ".json");
    const save = (c) => { try { fsm.mkdirSync(cacheDir, { recursive: true }); fsm.writeFileSync(file + ".tmp", JSON.stringify(c)); fsm.renameSync(file + ".tmp", file); } catch (e) { log("build-blog-pages: cache not saved (" + (e && e.message) + ")"); } };
    let c = null; try { c = JSON.parse(fsm.readFileSync(file, "utf8")); } catch {}
    const fresh = c && c.v === 1 && c.url === url && Array.isArray(c.rows) && now() - Date.parse(c.full_at) < cacheMaxAgeH * 3600e3;
    if (!fresh) {
      const full = await readAll("&live_only=eq.false");
      if (full.rows) { save({ v: 1, url, full_at: new Date(now()).toISOString(), rows: full.rows }); log(`build-blog-pages: full read, ${full.rows.length} rows cached${c ? " (cache older than " + cacheMaxAgeH + " h)" : ""}`); }
      return full;
    }
    const meta = await readAll("&live_only=eq.false", "id,updated_at");
    if (!meta.rows) return meta.status === 400 ? meta : null;
    const old = new Map(c.rows.map((p) => [p.id, p])), fresh2 = new Map();
    const need = meta.rows.filter((m) => { const p = old.get(m.id); return !p || p.updated_at !== m.updated_at; }).map((m) => m.id);
    for (let i = 0; i < need.length; i += 40) {
      const r = await get(`select=*&published=eq.true&live_only=eq.false&id=in.(${need.slice(i, i + 40).join(",")})`, false);
      if (!r.ok) return { status: r.status === 400 ? 0 : r.status, why: `changed rows not read (${r.status})` };
      const data = await r.json();
      if (!Array.isArray(data)) return { why: "changed rows not read (the answer is not a list)" };
      for (const p of data) fresh2.set(p.id, p);
    }
    const rows = meta.rows.map((m) => fresh2.get(m.id) || (old.has(m.id) && old.get(m.id).updated_at === m.updated_at ? old.get(m.id) : null)).filter(Boolean);
    save({ v: 1, url, full_at: c.full_at, rows });
    log(`build-blog-pages: cache: ${rows.length - fresh2.size} rows reused, ${fresh2.size} new or changed rows downloaded (full read every ${cacheMaxAgeH} h, last ${c.full_at})`);
    return { rows, total: meta.total };
  }
  let filtered = true, res = cacheDir ? await readCached() : null;
  if (!res) res = await readAll("&live_only=eq.false");
  if (res.status === 400) { log("build-blog-pages: this database has no live_only column (400): reading every published row"); filtered = false; res = await readAll(""); }
  if (!res.rows) return { complete: false, rows: [], why: res.why };
  const stubs = [];
  if (filtered && statics.length) {
    const have = new Set(res.rows.map(p => p.lang + "/" + p.slug)), plain = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const open = statics.filter(p => plain.test(p.slug) && /^[a-z]{2,3}$/.test(p.lang) && !have.has(p.lang + "/" + p.slug));
    const want = new Set(open.map(p => p.lang + "/" + p.slug)), slugs = [...new Set(open.map(p => p.slug))], langs = [...new Set(open.map(p => p.lang))];
    for (let i = 0; i < slugs.length; i += 50) {
      const r = await get(`select=lang,slug&published=eq.true&live_only=is.true&lang=in.(${langs.join(",")})&slug=in.(${slugs.slice(i, i + 50).join(",")})&limit=1000`, false);
      if (!r.ok) return { complete: false, rows: [], why: `shadow lookup failed (${r.status})` };
      const data = await r.json();
      if (!Array.isArray(data)) return { complete: false, rows: [], why: "shadow lookup failed (the answer is not a list)" };
      for (const p of data) if (p && want.delete(p.lang + "/" + p.slug)) stubs.push({ id: "shadow:" + p.lang + "/" + p.slug, lang: p.lang, slug: p.slug, published: true, live_only: true });
    }
  }
  return { complete: true, rows: res.rows.concat(stubs), read: res.rows.length, filtered, ignored: filtered ? res.rows.filter(isLiveOnly).length : 0, shadowed: stubs.length, total: res.total };
}
async function writeBlog() {
// The source files (ja / ko / ru / hi / es / fr / ar) are read whether or not the database answered: they are committed, so a build with no network (this sandbox) still emits those pages, indexes and feeds.
// (Read first: the database read below looks up the ones a flagged row may shadow.)
const statics = readStaticPosts();
let dbPosts = [];
let fetched = false, dbRead = null;
if (process.env.BLOG_OFFLINE) console.log("build-blog-pages: offline (BLOG_OFFLINE), keeping the pages in " + OUT);
else if (process.env.BLOG_FIXTURE) { dbPosts = JSON.parse(fs.readFileSync(process.env.BLOG_FIXTURE, "utf8")); fetched = true; }
else try {
  // page through the API (the old single request was capped at 500 rows, so past 500 published rows the oldest articles would have been deleted from the deploy); see fetchBuildRows for what is asked and when the read counts as complete
  const r = await fetchBuildRows({ url: URL_, key: KEY, statics, cacheDir: process.env.BLOG_NO_CACHE ? null : path.resolve(process.env.BLOG_BUILD_CACHE || path.join(ROOT, "node_modules/.cache/tiga-blog-build")), cacheMaxAgeH: Number(process.env.BLOG_CACHE_MAX_AGE_H) || 24 });
  if (r.complete) { dbPosts = r.rows; fetched = true; dbRead = r; } else console.log("build-blog-pages: " + r.why);
  // The new project (only when configured) is read the same complete-or-not-at-all way and merged after the old rows: the old project wins on the same (lang, slug). Its failure never costs an old page.
  if (fetched && BLOG2) {
    try {
      const n = await fetchBuildRows({ url: BLOG2.url, key: BLOG2.key, cacheDir: process.env.BLOG_NO_CACHE ? null : path.resolve(process.env.BLOG_BUILD_CACHE || path.join(ROOT, "node_modules/.cache/tiga-blog-build")), cacheMaxAgeH: Number(process.env.BLOG_CACHE_MAX_AGE_H) || 24 });   // same cache folder, its own file per project URL
      if (n.complete) { dbPosts = mergeBlogRows(dbPosts, n.rows); console.log(`build-blog-pages: second project read, ${n.rows.length} rows merged (old project wins on the same lang + slug)`); }
      else console.log("build-blog-pages: second project not used: " + n.why);
    } catch (e) { console.log("build-blog-pages: second project skipped (" + (e && e.message) + ")"); }
  }
} catch (e) { console.log("build-blog-pages: skipped (" + (e && e.message) + ")"); }
// The live_only rows are taken out ONCE, here, right after the merge (a database row still wins over a blog-src file of the same (lang, slug), flagged or not), so everything below that reads `posts` sees static rows only:
// the article pages, the index pages and feeds of the source-file languages, blog/sitemap-static.xml, the sitemap.xml appends, the hreflang sets (bySlug) and the related lists. With no flagged row `posts` is the merged list itself.
const merged = mergeStatic(dbPosts, statics).map(siteCovers);   // pictures from the site, never from Supabase Storage (scripts/blog-cover-urls.mjs)
const liveOnly = merged.filter(isLiveOnly);
const posts = liveOnly.length ? merged.filter(p => !isLiveOnly(p)) : merged;
if (dbRead && dbRead.filtered && dbRead.ignored) console.log(`build-blog-pages: ${dbRead.read} rows read, ${dbRead.ignored} of them live-only (the database did not apply live_only=eq.false: they are downloaded and dropped here)`);
else if (dbRead && dbRead.filtered) console.log(`build-blog-pages: ${dbRead.read} static rows read, live-only rows not downloaded${dbRead.shadowed ? ` (${dbRead.shadowed} blog-src file(s) are shadowed by one)` : ""}`);
else if (liveOnly.length) console.log(`build-blog-pages: ${liveOnly.length} live-only rows served from the database (no static file)`);
setIndexLangs(GATED_LANGS.filter(l => posts.some(p => p.lang === l)));
if (fetched) fs.rmSync(OUT, { recursive: true, force: true });
else console.log("build-blog-pages: fetch failed, leaving the existing blog pages in place");
const slugSet = new Set(posts.map(p => p.slug));
const groupKey = (p) => { const b = baseSlug(p.slug, p.lang); return b !== p.slug && slugSet.has(b) ? b : p.slug; };
const urls = [], bySlug = {}, emitted = new Set(), emittedIndex = new Set();
// <slug>-<lang> is the translation of <slug> (th keeps the English slug); the group key is the English slug, but only when that base exists as an article, so no URL changes and no false cluster appears
for (const p of posts) { const k = groupKey(p); (bySlug[k] = bySlug[k] || {})[p.lang] = p; }
if (!fetched) {
  // Offline, the th / en / zh page of the same article is on disk but not in `posts`; it still counts as a language of the article, or the x-default and the alternates of a source-file page (ja / ko / ru / hi / es / fr / ar) would be wrong; the kept th / en / zh page itself is given the alternates it lacks (addAlternates).
  for (const p of posts) { const k = groupKey(p); for (const l of Object.keys(LG)) { if (STATIC_LANGS.includes(l) || bySlug[k][l]) continue; const sl = l === "en" || l === "th" ? k : k + "-" + l; for (const cand of [k, sl]) if (fs.existsSync(path.join(OUT, l, cand + ".html"))) { bySlug[k][l] = { lang: l, slug: cand, published: true }; break; } } }
}
for (const p of posts) {
  if (!LG[p.lang] || !p.slug) continue;
  const canon = `${SITE}/blog/${p.lang}/${encodeURIComponent(p.slug)}.html`, set = bySlug[groupKey(p)];
  const d = new Date(p.created_at).toISOString().slice(0, 10);
  fs.mkdirSync(path.join(OUT, p.lang), { recursive: true });
  fs.writeFileSync(path.join(OUT, p.lang, p.slug + ".html"), articleHtml(p, set, relatedPosts(posts, p)));
  emitted.add(p.lang + "/" + p.slug);
  if (!isFictionalSlug(p.slug)) urls.push([canon, Object.keys(set).map(l => [LG[l].html, `${SITE}/blog/${l}/${encodeURIComponent(set[l].slug || p.slug)}.html`]), d]);   // a noindex (fictional) page is written but not listed
}
for (const lang of Object.keys(LG)) {
  const list = posts.filter(p => p.lang === lang && p.slug);
  if (!list.length) continue;
  const newest = list.map(p => String(p.updated_at || p.created_at || "").slice(0, 10)).filter(Boolean).sort().pop() || null;
  if (STATIC_LANGS.includes(lang)) { writeStaticIndex(lang, list); emittedIndex.add(lang); urls.push([`${SITE}/blog/${lang}/`, indexSm(), newest]); continue; }
  // The language index is rendered from the database when it is requested, so a
  // file baked at build time cannot omit posts that were published afterwards.
  const indexFile = path.join(OUT, lang, "index.html");
  if (fs.existsSync(indexFile)) fs.rmSync(indexFile);
  urls.push([`${SITE}/blog/${lang}/`, indexSm(), newest]);
}
const kept = {};
if (!fetched) {
  for (const lang of Object.keys(LG)) {
    const dir = path.join(OUT, lang);
    if (!fs.existsSync(dir)) continue;
    if (!emittedIndex.has(lang) && fs.existsSync(path.join(dir, "index.html"))) urls.push([`${SITE}/blog/${lang}/`, indexSm(), new Date().toISOString().slice(0, 10)]);
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".html") || f === "index.html") continue;
      if (emitted.has(lang + "/" + f.slice(0, -5))) continue;   // written a moment ago from a source file: already current
      if (!isFictionalSlug(f.slice(0, -5))) urls.push([`${SITE}/blog/${lang}/${encodeURIComponent(f.slice(0, -5))}.html`, [], null]);
      // the pages kept from an earlier build are brought up to the current reader script (gate after 5 s, view count) in place
      const fp = path.join(dir, f), h0 = fs.readFileSync(fp, "utf8");
      if (h0.includes("</body>")) {
        let h1 = h0.replace(OLD_GATE, "").replace(lastBody, () => gateHtml(lang, f.slice(0, -5)) + "</body>");
        const pa = patchArticle(stripThaiIntent(stripThaiPracticeDiscovery(stripGeoThBridge(stripTeacherVideo(h1)))), { lang, href: gateBase(lang, f.slice(0, -5)) });   // the "try this lesson" blocks, in place (idempotent: the old cut and any earlier block are removed first)
        const za = pa.html.indexOf("<article>"), zz = pa.html.lastIndexOf("</article>");
        h1 = setLd(pa.html, za >= 0 && zz > za ? faqLd(pa.html.slice(za, zz)) : null); kept[pa.state] = (kept[pa.state] || 0) + 1;
        if (pa.state === "skipped") console.log("build-blog-pages: could not patch " + lang + "/" + f + " (" + pa.why + ")");
        h1 = addAlternates(h1, f.slice(0, -5), bySlug[baseSlug(f.slice(0, -5), lang)] || bySlug[f.slice(0, -5)]);   // a translation added after this page was rendered: link to it (and it links back, see the pages written from blog-src)
        if (isFictionalSlug(f.slice(0, -5)) && !h1.includes(NOINDEX_FOLLOW_META)) h1 = h1.replace(/(<link rel="canonical"[^>]*>)/, (m) => m + "\n" + NOINDEX_FOLLOW_META);   // a kept page of an invented article gets the noindex tag in place (idempotent)
        h1 = patchLearningGuide(h1, lang, f.slice(0, -5));
        h1 = patchArticlePublisher(h1, lang);
        h1 = patchTeacherVideo(h1, lang, f.slice(0, -5));
        h1 = patchGeoThBridge(h1, lang, f.slice(0, -5), SITE);
        h1 = patchThaiPracticeDiscovery(h1, lang, f.slice(0, -5), SITE);
        h1 = patchArticleMeta(h1, lang, f.slice(0, -5));
        h1 = patchThaiIntent(h1, lang, f.slice(0, -5), SITE);
        h1 = refreshDefaultBrandHead(h1);
        if (h1 !== h0) fs.writeFileSync(fp, h1);
      }
    }
    // the list page of this language: same view numbers on its cards
    const ip = path.join(dir, "index.html");
    if (!emittedIndex.has(lang) && fs.existsSync(ip)) { const i0 = fs.readFileSync(ip, "utf8"); const i1 = refreshDefaultBrandHead(i0.replace(OLD_IDX, "").replace(lastBody, () => idxHtml(lang) + "</body>")); if (i1 !== i0) fs.writeFileSync(ip, i1); }
  }
}
if (!fetched) console.log("build-blog-pages: kept pages " + JSON.stringify(kept));
const staticPosts = posts.filter(p => STATIC_LANGS.includes(p.lang));
if (staticPosts.length) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "sitemap-static.xml"), staticSitemapXml(posts, bySlug, groupKey)); }
const sm = path.join(ROOT, "sitemap.xml");
let indexedStaticUrls = [];
if (urls.length && fs.existsSync(sm) && !process.env.BLOG_OUT && !process.env.BLOG_OFFLINE && !fs.readFileSync(sm, "utf8").includes("<sitemapindex")) {   // an offline patch run only knows the pages on disk (no dates, no alternates): it must not rewrite the sitemap. A sitemap index points at the ten sitemap-blog-<lang>.xml instead of copying each post.
  const add = urls.map(([u, alts, d]) => `<url><loc>${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}${alts.map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join("")}</url>`).join("\n");
  // blog entries already in the file (a second run without build-song-pages.mjs in front of it) are dropped first, so the append never duplicates them
  fs.writeFileSync(sm, fs.readFileSync(sm, "utf8").replace(/<url><loc>[^<]*\/blog\/[^<]*<\/loc>[\s\S]*?<\/url>\n?/g, "").replace("</urlset>", add + "\n</urlset>"));
} else if (staticPosts.length && fs.existsSync(sm) && !process.env.BLOG_OUT && !process.env.BLOG_OFFLINE) {
  // A sitemap INDEX (what build-song-pages.mjs writes) gets one more entry for the file above. Written again on every run, never twice.
  const t0 = fs.readFileSync(sm, "utf8");
  if (t0.includes("<sitemapindex")) {
    const last = staticPosts.map(p => String(p.updated_at || p.created_at || "").slice(0, 10)).sort().pop();
    const entry = `<sitemap><loc>${SITE}/blog/sitemap-static.xml</loc><lastmod>${last}</lastmod></sitemap>`;
    const t1 = t0.replace(/<sitemap><loc>[^<]*\/blog\/sitemap-static\.xml<\/loc>[\s\S]*?<\/sitemap>\n?/g, "").replace("</sitemapindex>", entry + "\n</sitemapindex>");
    if (t1 !== t0) fs.writeFileSync(sm, t1);
    // Exclude only exact URLs in a static sitemap actually advertised by this deployment.
    indexedStaticUrls = [...fs.readFileSync(path.join(OUT, "sitemap-static.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  }
}
console.log(`build-blog-pages: ${posts.length} posts (${statics.length} from blog-src), ${urls.length} urls  (${SITE})`);
// Titles of the committed source-file articles (ja / ko / ru / hi / es / fr / ar), for the on-demand index / feed / sitemap. Bodies stay in the HTML files.
// Written only by a real build (BLOG_OUT is the test door): Vercel bundles api/blog-live-catalog.json into the function.
if (!process.env.BLOG_OUT) {
  // the catalog names the blog-src files that got a page: one shadowed by a live-only database row (the row wins, and it has no file) is not listed
  const shadowed = new Set(liveOnly.map(p => p.lang + "/" + p.slug));
  const cat = liveCatalogRows(shadowed.size ? statics.filter(p => !shadowed.has(p.lang + "/" + p.slug)) : statics);
  fs.mkdirSync(path.join(ROOT, "api"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "api/blog-live-catalog.json"), JSON.stringify(cat));
  fs.writeFileSync(path.join(ROOT, "api/blog-sitemap-static-urls.json"), JSON.stringify(indexedStaticUrls));
  console.log(`build-blog-pages: live catalog ${cat.length} static rows`);
}
}
export function liveCatalogRows(posts) {
  return (posts || []).filter(p => STATIC_LANGS.includes(p.lang) && p && p.slug && p.published !== false && !isLiveOnly(p)).map(p => ({
    lang: p.lang, slug: p.slug, title: p.title || "", excerpt: typeof p.excerpt === "string" ? p.excerpt : "",
    category: p.category || "tips", published: true, created_at: p.created_at, updated_at: p.updated_at || p.created_at,
  }));
}
if (IS_MAIN) await writeBlog();
