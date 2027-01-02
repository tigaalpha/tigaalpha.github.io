// One static, crawlable page per song in th / en / zh, a song index per language, sitemap.xml and robots.txt
// (users report 2026-10-02, platform rec #9: "1,067 songs are 1,067 pages people can search for, but the app is one
// page"). The pages carry no JavaScript: Google reads text, and the button inside is an ordinary link into the app
// (/?song=<id>) — the deep link that opens that song's ready screen.
//
//   node scripts/build-song-pages.mjs            writes songs/, sitemap.xml, robots.txt
//   SITE_URL=https://example.com node scripts/build-song-pages.mjs     for the day the site moves to its own domain
//
// Run by `npm run build`. The output is committed with the other build artifacts on main.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { blogSitemapIndexEntries } from "./blog-paths.mjs";
import { renderThaiSongPractice } from "./thai-song-practice.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = (process.env.SITE_URL || "https://www.tigaalpha.com").replace(/\/+$/, "");
const { build } = await import(pathToFileURL(path.join(ROOT, "node_modules/esbuild/lib/main.js")).href);
const r = await build({ entryPoints: [path.join(ROOT, "songs-data.ts")], bundle: true, format: "esm", write: false, platform: "node", logLevel: "silent" });
const tmp = path.join(ROOT, "node_modules/.cache", "songs-pages.mjs");
fs.mkdirSync(path.dirname(tmp), { recursive: true });
fs.writeFileSync(tmp, r.outputFiles[0].text);
const { SONGS, SONG_GENRES, SONG_TIMESIG, SONG_ERAS, CLASSICAL_IDS } = await import(pathToFileURL(tmp).href + "?t=" + Date.now());

const LANGS = ["th", "en", "zh"];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const GENRE = {
  kids: { th: "เพลงเด็ก", en: "Children's songs", zh: "儿歌" }, folk: { th: "เพลงพื้นบ้าน", en: "Folk songs", zh: "民谣" },
  gospel: { th: "กอสเปล", en: "Gospel", zh: "福音歌曲" }, jazz: { th: "แจ๊ส", en: "Jazz", zh: "爵士" },
  soul: { th: "โซล", en: "Soul", zh: "灵魂乐" }, neosoul: { th: "นีโอโซล", en: "Neo-soul", zh: "新灵魂乐" },
  carol: { th: "เพลงคริสต์มาส", en: "Carols", zh: "圣诞歌曲" }, cn: { th: "เพลงจีน", en: "Chinese songs", zh: "中文歌曲" },
  other: { th: "เพลงทั่วไป", en: "Songs", zh: "歌曲" },
};
for (const e of SONG_ERAS) GENRE[e.code] = { th: e.th, en: e.en, zh: e.zh };

const notesOf = (s) => (s.seq || []).filter(x => x[0] !== "R").map(x => x[0]);
const lengthSec = (s) => { const beats = (s.seq || []).reduce((a, x) => a + (Number(x[1]) || 0), 0); return s.bpm ? Math.round(beats * 60 / s.bpm) : 0; };
const MIDI = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return 0; const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]]; return (Number(m[3]) + 1) * 12 + base + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
const composerOf = (s) => { const m = /\(([^)]+)\)\s*$/.exec(s.en || ""); return m ? m[1] : ""; };

const songs = SONGS.filter(s => s && !s.custom && !s.drill && s.id && s.seq && s.seq.length >= 6);

const TXT = {
  th: {
    brand: "TIGA ครูเปียโน AI", home: "หน้าแรก", all: "เพลงทั้งหมด", play: "▶ ลองฝึกเพลงนี้",
    title: (n) => `${n} — เล่นตามบนเปียโนออนไลน์ | TIGA`,
    desc: (n, lv, sec, notes) => notes ? `เล่น ${n} บนเปียโนออนไลน์ ระดับ ${lv} ความยาวประมาณ ${sec} วินาที โน้ตเริ่มต้น ${notes} ทดลองฝึกในเบราว์เซอร์กับ TIGA ได้` : `เล่น ${n} บนเปียโนออนไลน์ ระดับ ${lv} ความยาวประมาณ ${sec} วินาที ทดลองฝึกในเบราว์เซอร์กับ TIGA ได้`,
    facts: "ข้อมูลเพลง", level: "ระดับ", len: "ความยาว", secs: "วินาที", tempo: "จังหวะ", meter: "ห้อง", range: "ช่วงเสียง", era: "ประเภท", composer: "ผู้ประพันธ์/ที่มา", first: "โน้ตเริ่มต้น",
    how: "เล่นตามอย่างไร", howText: "กดปุ่มด้านบน TIGA จะเปิดเพลงนี้ให้เล่นตามบนคีย์บอร์ดหน้าจอ แบบโน้ตตกลงมาให้กดตามจังหวะ หรือแบบโน้ตเพลงบนบรรทัดห้าเส้น ใช้เปียโนจริงผ่านไมค์ได้ด้วย ได้ดาวตามความแม่นยำ ไม่ต้องอ่านโน้ตก็เล่นได้",
    preview: "ทดลองเล่นได้ก่อนสมัครภายในจำนวนครั้งที่เหลือของผู้ใช้ทั่วไป เมื่อใช้ครบ ระบบจะเชิญให้เข้าสู่ระบบ", arrangement: "ข้อมูลระดับ ความยาว จังหวะ และช่วงเสียงเป็นของแบบฝึกใน TIGA ไม่ใช่เกรดสอบหรือรายละเอียดฉบับเต็มของเพลง", categories: "เลือกหมวดเพลง",
    more: "เพลงในหมวดเดียวกัน", index: "เพลงทั้งหมดใน TIGA", indexLead: (n) => `${n} เพลงให้เล่นตามบนเปียโนออนไลน์ แบ่งตามหมวดและระดับ เลือกเพลงเพื่อทดลองฝึก`,
  },
  en: {
    brand: "TIGA ALPHA piano teacher", home: "Home", all: "All songs", play: "▶ Try practising this song",
    title: (n) => `${n} — play along on an online piano | TIGA`,
    desc: (n, lv, sec, notes) => notes ? `Play ${n} on an online piano — level ${lv}, about ${sec} seconds, opening notes ${notes}. Try practising with TIGA in your browser.` : `Play ${n} on an online piano — level ${lv}, about ${sec} seconds. Try practising with TIGA in your browser.`,
    facts: "About this song", level: "Level", len: "Length", secs: "seconds", tempo: "Tempo", meter: "Time signature", range: "Range", era: "Category", composer: "Composer / source", first: "Opening notes",
    how: "How to play along", howText: "Tap the button above and TIGA opens this song for you on an on-screen keyboard — falling notes you play in time, or the notes on a staff. A real piano works through the microphone too. You earn stars for accuracy, and you do not need to read music.",
    preview: "You can try activities without an account while your guest preview lasts. When it runs out, the app will invite you to sign in.", arrangement: "Level, duration, tempo and range describe the TIGA practice arrangement, not a formal exam grade or the complete original composition.", categories: "Choose a song category",
    more: "More in this category", index: "All songs on TIGA", indexLead: (n) => `${n} songs to play along to on an online piano, by category and level. Choose a song to try practising.`,
  },
  zh: {
    brand: "TIGA ALPHA 钢琴老师", home: "首页", all: "全部曲目", play: "▶ 试弹这首曲目",
    title: (n) => `${n} — 在线钢琴跟弹 | TIGA`,
    desc: (n, lv, sec, notes) => notes ? `在线钢琴弹奏 ${n}：难度 ${lv}，约 ${sec} 秒，起始音符 ${notes}。可在浏览器中使用 TIGA 试练。` : `在线钢琴弹奏 ${n}：难度 ${lv}，约 ${sec} 秒。可在浏览器中使用 TIGA 试练。`,
    facts: "曲目信息", level: "难度", len: "时长", secs: "秒", tempo: "速度", meter: "拍号", range: "音域", era: "类别", composer: "作者 / 来源", first: "起始音符",
    how: "怎么跟弹", howText: "点上面的按钮，TIGA 会在屏幕键盘上打开这首歌——掉落的音符跟着节奏弹，或看五线谱弹。也可以用真钢琴通过麦克风弹。按准确率得星，不会识谱也能弹。",
    preview: "访客免费试练次数尚未用完时，无需账号即可体验。次数用完后，应用会邀请您登录。", arrangement: "这里的难度、时长、速度和音域是 TIGA 练习版本的数据，并非正式考级等级或完整原曲的资料。", categories: "选择曲目类别",
    more: "同类曲目", index: "TIGA 全部曲目", indexLead: (n) => `${n} 首可在线钢琴跟弹的曲目，按类别和难度分类。选择曲目即可试练。`,
  },
};

const CSS = `:root{--bg:#faf9f5;--tx:#1f1e1c;--mut:#6b6860;--acc:#d97757;--ln:#e6e2d8;--card:#fff}@media(prefers-color-scheme:dark){:root{--bg:#141413;--tx:#f1efe8;--mut:#a9a597;--ln:#2e2d2a;--card:#1d1c1a}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Thai","Noto Sans SC",sans-serif}
main{max-width:720px;margin:0 auto;padding:18px 16px 56px}nav{font-size:14px;color:var(--mut);margin-bottom:14px}nav a{color:var(--mut)}
h1{font-size:26px;line-height:1.3;margin:6px 0 10px;text-wrap:balance}h2{font-size:18px;margin:26px 0 8px}
.cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:15px 18px;border-radius:14px;background:var(--acc);color:#fff;font-weight:700;font-size:17px;text-decoration:none;margin:14px 0}
dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 16px;margin:0;padding:14px 16px;border:1px solid var(--ln);border-radius:14px;background:var(--card)}dt{color:var(--mut)}dd{margin:0;font-variant-numeric:tabular-nums}
ul{padding-left:20px}li{margin:3px 0}a{color:var(--acc)}.sub{color:var(--mut);margin:0 0 6px}`;

const URLS = [];
/* A page's file and URL is the song's id with its accents folded away ("gymnopedié" → "gymnopedie"): a sitemap wants plain ASCII in a
   URL. The id itself goes to the app untouched (?song=<id>). Two ids that fold to the same name get a number, in the order of SONGS. */
const SLUGS = new Map(), TAKEN = new Set();
const slugOf = (id) => {
  if (SLUGS.has(id)) return SLUGS.get(id);
  const base = String(id).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9_-]+/g, "_") || "song";
  let slug = base, n = 2;
  while (TAKEN.has(slug)) slug = base + "-" + n++;
  TAKEN.add(slug); SLUGS.set(id, slug);
  return slug;
};
for (const s of songs) slugOf(s.id);
const pageUrl = (lang, id) => `${SITE}/songs/${lang}/${slugOf(id)}.html`;
const idxUrl = (lang) => `${SITE}/songs/${lang}/`;

const htmlLang = (l) => (l === "zh" ? "zh-Hans" : l === "x-default" ? "x-default" : l);
function head(lang, title, desc, canonical, alts, ld) {
  const alt = alts.map(([l, u]) => `<link rel="alternate" hreflang="${htmlLang(l)}" href="${u}">`).join("\n");
  return `<!doctype html>
<html lang="${htmlLang(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
${alt}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/tiga-studio-share-202701.png">
<link rel="icon" type="image/png" sizes="48x48" href="/tiga-studio-icon-48-202701.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/tiga-studio-share-202701.png">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="/songs/page.css">
<script src="/ga.js" defer></script>
</head>
`;
}

fs.rmSync(path.join(ROOT, "songs"), { recursive: true, force: true });
fs.mkdirSync(path.join(ROOT, "songs"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "songs", "page.css"), CSS + "\n");   // one shared stylesheet: the browser fetches it once for 3,000 pages
let pages = 0;
const byGenre = {};
for (const s of songs) { const g = SONG_GENRES[s.id] || "other"; (byGenre[g] = byGenre[g] || []).push(s); }

for (const lang of LANGS) {
  const T = TXT[lang];
  fs.mkdirSync(path.join(ROOT, "songs", lang), { recursive: true });
  for (const s of songs) {
    const name = s[lang] || s.en;
    const notes = notesOf(s);
    // a classical piece is shown in the key the app plays it in (an excerpt, often transposed to fit the keyboard) — its note
    // names are not the score's, so they are left off its page rather than printed as if they were
    const classical = CLASSICAL_IDS.has(s.id);
    const open = classical ? "" : notes.slice(0, 8).join(" ");
    const sec = lengthSec(s);
    const midi = notes.map(MIDI).filter(Boolean);
    const lo = notes[midi.indexOf(Math.min(...midi))], hi = notes[midi.indexOf(Math.max(...midi))];
    const g = SONG_GENRES[s.id] || "other";
    const gl = (GENRE[g] || GENRE.other)[lang];
    const comp = composerOf(s);
    const canon = pageUrl(lang, s.id);
    const alts = LANGS.map(l => [l, pageUrl(l, s.id)]).concat([["x-default", pageUrl("en", s.id)]]);
    const same = (byGenre[g] || []).filter(x => x.id !== s.id && Math.abs((x.diff || 1) - (s.diff || 1)) <= 1).slice(0, 8);
    const ld = {
      "@context": "https://schema.org", "@type": "WebPage", name: T.title(name), description: T.desc(name, s.diff, sec, open), inLanguage: lang, url: canon,
      breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: T.home, item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: T.all, item: idxUrl(lang) },
        { "@type": "ListItem", position: 3, name, item: canon } ] },
    };
    const html = head(lang, T.title(name), T.desc(name, s.diff, sec, open), canon, alts, ld) + `<body><main>
<nav><a href="${SITE}/">${esc(T.home)}</a> › <a href="${idxUrl(lang)}">${esc(T.all)}</a> › <a href="${idxUrl(lang)}#genre-${esc(g)}">${esc(gl)}</a></nav>
<h1>${esc(name)}</h1>
<p class="sub">${esc(T.brand)}</p>
<a class="cta" href="${SITE}/?song=${encodeURIComponent(s.id)}&amp;utm_source=songpage&amp;utm_medium=organic&amp;utm_campaign=${lang}">${esc(T.play)}</a>
<p class="sub">${esc(T.preview)}</p>
<h2>${esc(T.facts)}</h2>
<p class="sub">${esc(T.arrangement)}</p>
<dl>
<dt>${esc(T.level)}</dt><dd>${s.diff || 1}</dd>
<dt>${esc(T.len)}</dt><dd>${sec} ${esc(T.secs)}</dd>
<dt>${esc(T.tempo)}</dt><dd>${s.bpm || ""} BPM</dd>
<dt>${esc(T.meter)}</dt><dd>${esc(SONG_TIMESIG[s.id] || "4/4")}</dd>
${classical ? "" : `<dt>${esc(T.range)}</dt><dd>${esc(lo || "")} – ${esc(hi || "")}</dd>\n`}<dt>${esc(T.era)}</dt><dd>${esc(gl)}</dd>${comp ? `\n<dt>${esc(T.composer)}</dt><dd>${esc(comp)}</dd>` : ""}${classical ? "" : `\n<dt>${esc(T.first)}</dt><dd>${esc(open)}</dd>`}
</dl>
<h2>${esc(T.how)}</h2>
<p>${esc(T.howText)}</p>${renderThaiSongPractice(lang, slugOf(s.id), SITE)}
${same.length ? `<h2>${esc(T.more)}</h2>\n<ul>\n${same.map(x => `<li><a href="${pageUrl(lang, x.id)}">${esc(x[lang] || x.en)}</a></li>`).join("\n")}\n</ul>` : ""}
</main></body></html>
`;
    fs.writeFileSync(path.join(ROOT, "songs", lang, slugOf(s.id) + ".html"), html);
    URLS.push([canon, alts]);
    pages++;
  }
  // the index of this language: every song under its category, so a crawler can reach every page in two hops
  const order = [...SONG_ERAS.map(e => e.code), "kids", "folk", "gospel", "jazz", "soul", "neosoul", "carol", "cn", "other"].filter(c => byGenre[c]);
  const canon = idxUrl(lang);
  const alts = LANGS.map(l => [l, idxUrl(l)]).concat([["x-default", idxUrl("en")]]);
  const ld = { "@context": "https://schema.org", "@type": "CollectionPage", name: T.index, inLanguage: lang, url: canon };
  const body = order.map(c => `<h2 id="genre-${esc(c)}">${esc((GENRE[c] || GENRE.other)[lang])} (${byGenre[c].length})</h2>\n<ul>\n${byGenre[c].map(x => `<li><a href="${pageUrl(lang, x.id)}">${esc(x[lang] || x.en)}</a></li>`).join("\n")}\n</ul>`).join("\n");
  fs.writeFileSync(path.join(ROOT, "songs", lang, "index.html"), head(lang, `${T.index} | TIGA`, T.indexLead(songs.length), canon, alts, ld) + `<body><main>
<nav><a href="${SITE}/">${esc(T.home)}</a> › ${esc(T.all)}</nav>
<h1>${esc(T.index)}</h1>
<p class="sub">${esc(T.indexLead(songs.length))}</p>
<p class="sub">${esc(T.preview)}</p>
<nav aria-label="${esc(T.categories)}"><ul>${order.map(c => `<li><a href="#genre-${esc(c)}">${esc((GENRE[c] || GENRE.other)[lang])} (${byGenre[c].length})</a></li>`).join("")}</ul></nav>
${body}
</main></body></html>
`);
  URLS.push([canon, alts]);
}

// sitemap.xml — home, the ten landing pages (hreflang + lastmod; the set is the one in scripts/landing-locales.mjs and landing/index.template.html), privacy, then every song page
const LANDING = [["th", `${SITE}/landing/`], ["en", `${SITE}/landing-en/`], ["zh", `${SITE}/landing-zh/`], ["ja", `${SITE}/landing-ja/`], ["ko", `${SITE}/landing-ko/`], ["ru", `${SITE}/landing-ru/`], ["hi", `${SITE}/landing-hi/`], ["es", `${SITE}/landing-es/`], ["fr", `${SITE}/landing-fr/`], ["ar", `${SITE}/landing-ar/`], ["de", `${SITE}/landing-de/`]];
const HREFLANG = { th: "th", en: "en", zh: "zh-Hans", ja: "ja", ko: "ko", ru: "ru", hi: "hi", es: "es", fr: "fr", ar: "ar", de: "de" };
const landingAlts = LANDING.map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${HREFLANG[l] || l}" href="${h}"/>`).join("")
  + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/landing-en/"/>`;
const lastmod = new Date().toISOString().slice(0, 10);
// Page-level lastmod is optional; record only verified, substantive page changes.
// Update this map when changing a page's content, structured data, or links. Never use the build timestamp for pages.
const PAGE_LASTMOD = new Map([
  ["/", "2026-12-31"],
  ["/about/", "2026-12-31"],
  ["/landing-ko/", "2026-12-31"],
  ["/compare/simply-piano/", "2027-01-01"],
  ["/compare/flowkey/", "2027-01-01"],
  ["/faq/", "2027-01-01"],
  ["/faq/en/", "2027-01-01"],
  ["/faq/zh/", "2027-01-01"],
  ["/learn-piano-online/", "2027-01-01"],
  ["/learn-piano-online/en/", "2027-01-01"],
  ["/learn-piano-online/zh/", "2027-01-01"],
  ["/piano-course-online/", "2027-01-01"],
  ["/piano-course-online/en/", "2027-01-01"],
  ["/piano-course-online/zh/", "2027-01-01"],
  ["/piano-teaching-online/", "2027-01-01"],
  ["/piano-teaching-online/en/", "2027-01-01"],
  ["/piano-teaching-online/zh/", "2027-01-01"],
]);
const pageLastmod = href => {
  const day = PAGE_LASTMOD.get(new URL(href).pathname);
  return day ? `<lastmod>${day}</lastmod>` : "";
};
const pagesXml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
pagesXml.push(`<url><loc>${SITE}/</loc>${pageLastmod(SITE + "/")}</url>`);
for (const [, href] of LANDING) pagesXml.push(`<url><loc>${href}</loc>${pageLastmod(href)}${landingAlts}</url>`);
pagesXml.push(`<url><loc>${SITE}/privacy-policy.html</loc></url>`);
pagesXml.push(`<url><loc>${SITE}/about/</loc>${pageLastmod(SITE + "/about/")}</url>`);
// Comparison + FAQ pages: static HTML in public/compare/** and public/faq/** (vite copies public/ to the site root).
// Thai at /<page>/, English at /<page>/en/, Simplified Chinese at /<page>/zh/; x-default = English. lastmod = the content date.
const GUIDES = ["compare/simply-piano", "compare/flowkey", "faq"];
for (const g of GUIDES) {
  const set = [["th", `${SITE}/${g}/`], ["en", `${SITE}/${g}/en/`], ["zh-Hans", `${SITE}/${g}/zh/`]];
  const alts = set.map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join("")
    + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/${g}/en/"/>`;
  for (const [, href] of set) pagesXml.push(`<url><loc>${href}</loc>${pageLastmod(href)}${alts}</url>`);
}
// SEO landings (2026-12-10): Thai at /<slug>/, English at /<slug>/en/, Chinese at /<slug>/zh/.
// x-default is the Thai page (these keywords are Thai-first). The older guides above keep English as x-default.
const SEO_LANDINGS = ["learn-piano-online", "piano-course-online", "piano-teaching-online"];
for (const g of SEO_LANDINGS) {
  const set = [["th", `${SITE}/${g}/`], ["en", `${SITE}/${g}/en/`], ["zh-Hans", `${SITE}/${g}/zh/`]];
  const alts = set.map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join("")
    + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/${g}/"/>`;
  for (const [, href] of set) pagesXml.push(`<url><loc>${href}</loc>${pageLastmod(href)}${alts}</url>`);
}
pagesXml.push("</urlset>");
const songsXml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
for (const [u, alts] of URLS) songsXml.push(`<url><loc>${u}</loc>${alts.map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${htmlLang(l)}" href="${h}"/>`).join("")}</url>`);
songsXml.push("</urlset>");
fs.writeFileSync(path.join(ROOT, "sitemap-pages.xml"), pagesXml.join("\n") + "\n");
fs.writeFileSync(path.join(ROOT, "sitemap-songs.xml"), songsXml.join("\n") + "\n");
const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<sitemap><loc>${SITE}/sitemap-pages.xml</loc><lastmod>${lastmod}</lastmod></sitemap>\n<sitemap><loc>${SITE}/sitemap-songs.xml</loc><lastmod>${lastmod}</lastmod></sitemap>\n${blogSitemapIndexEntries(SITE, lastmod).join("\n")}\n</sitemapindex>\n`;   // the blog: the ten sitemap-blog-<lang>.xml, listed directly (a sitemap index may not list another index; /sitemap-blog.xml is a 301 to this file, vercel.json; see blog-paths.mjs)
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), indexXml);
// One group: * plus the named crawlers share Allow: / and the existing /updates/ block.
// A bot-only group would replace these rules, so the names stay in this record.
const BOTS = ["*", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended", "Bingbot", "Applebot", "meta-externalagent"];
fs.writeFileSync(path.join(ROOT, "robots.txt"), `${BOTS.map(b => `User-agent: ${b}`).join("\n")}\nAllow: /\nDisallow: /updates/\n\nSitemap: ${SITE}/sitemap.xml\n`);   // the one index names every sitemap, the ten blog files included (a second Sitemap: line for the blog would only repeat it)
console.log(`build-song-pages: ${songs.length} songs x 3 languages = ${pages} pages + 3 indexes, sitemap.xml (${URLS.length + 6 + (GUIDES.length + SEO_LANDINGS.length) * 3} urls), robots.txt  (${SITE})`);
