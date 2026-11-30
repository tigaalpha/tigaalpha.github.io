#!/usr/bin/env node
/* smoke-blog-gate.mjs — the blog's "try this lesson now" blocks (D3, owner 2026-11-30). They replace the 30% preview gate of 2026-11-21: every reader and every crawler gets 100% of the article in the HTML,
   nothing is hidden or locked, nothing asks for an account before the text. Rules under test: no gate markup or JSON-LD gate fields on any page, no ?go=google link in a blog article; the CTA block appears once at the old
   cut and once at the end, in every language, as a plain <a> with utm_source=blog&utm_medium=seo&utm_campaign=<slug>&lg=<lang>&aid=<lang.slug>; its target is the topic-matched lesson (?song=<id>), else the app;
   FAQPage JSON-LD is built from the visible FAQ; a page kept from an earlier build (old gate) is brought to the same state in place and a second run changes nothing; the reader count still works.
   No network and no repo files touched: scripts/build-blog-pages.mjs runs with BLOG_FIXTURE / BLOG_OUT / SITE_URL into a temp folder, served locally and driven in Chromium.
     node scripts/smoke-blog-gate.mjs */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import { execSync, execFileSync } from "node:child_process"; import { pathToFileURL, fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "blog-gate-")); const out = path.join(tmp, "blog");
const G = await import(pathToFileURL(path.join(ROOT, "scripts/blog-gate.mjs")).href);
// th / en / zh are database rows in production; the page code is the same for ja / ko / ru / hi / es / fr / ar, which ship as source files, so the same fixture rows give their pages here (the generator writes their index itself).
// All eleven languages have a row, so every page carries the full hreflang cluster of eleven. de (2026-11-20) has no source file and no feed here: its pages come from rows like th / en / zh, so it joins the page checks but not the feed check.
const LANGS = ["th", "en", "zh", "ja", "ko", "ru", "hi", "es", "fr", "ar", "de"], NEWL = ["hi", "es", "fr", "ar"], PAGEL = [...NEWL, "de"];
const TITLES = { th: "ท่านั่งเล่นเปียโน", en: "Piano posture", zh: "钢琴坐姿", ja: "ピアノの姿勢と座り方", ko: "피아노 자세와 앉는 법", ru: "Посадка за фортепиано", hi: "पियानो बजाते समय बैठने का सही तरीका", es: "Postura correcta al sentarse al piano", fr: "La bonne posture au piano", ar: "وضعية الجلوس الصحيحة: 15 دقيقة في TIGA ALPHA", de: "Die richtige Haltung am Klavier" };
const para = (w, n) => (w + " ").repeat(n).trim() + ".";
// an article with headings, paragraphs and two lists: about 3,400 characters
const BODY = ["# Heading one", para("alpha", 60), para("bravo", 80), "## Heading two", para("charlie", 70), "- item one", "- item two", para("delta", 90), "### Heading three", para("echo", 100), para("foxtrot", 60), "1. one", "2. two", para("golf", 80)].join("\n");
const SHORT = ["# Short", para("tiny", 10), para("small", 10)].join("\n");
const BIGFIRST = [para("huge", 900), para("tail", 20), para("tail2", 20)].join("\n");
const mk = (lang, slug, title, body) => ({ id: slug + "-" + lang, lang, slug, category: "tips", title, excerpt: "x", body, cover_url: null, published: true, created_at: "2026-10-01T00:00:00Z", updated_at: "2026-10-01T00:00:00Z" });
const FAQBODY = [BODY, "## FAQ", "**Q: How long?**", "A: Ten minutes a day.", "**Q: Do I need a teacher?**", "A: No, but it helps."].join("\n");
const posts = [...LANGS.map((lang) => mk(lang, "piano-posture", TITLES[lang], BODY)), mk("en", "short-note", "A short note", SHORT), mk("en", "big-first", "One big block", BIGFIRST), mk("en", "twinkle-faq", "Twinkle with FAQ", FAQBODY)];
fs.writeFileSync(path.join(tmp, "posts.json"), JSON.stringify(posts));
const server = http.createServer((q, s) => { let f = path.join(tmp, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); if (!fs.existsSync(f)) { s.writeHead(404); return s.end("nf"); } s.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : "text/plain" }); s.end(fs.readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const ORIGIN = "http://127.0.0.1:" + server.address().port;
const gen = (env) => execFileSync("node", [path.join(ROOT, "scripts/build-blog-pages.mjs")], { env: { ...process.env, BLOG_SRC: path.join(tmp, "no-static-sources"), ...env }, stdio: "pipe" });
gen({ BLOG_FIXTURE: path.join(tmp, "posts.json"), BLOG_OUT: out, SITE_URL: ORIGIN });
// Since 43e18595a the generator no longer bakes the th / en / zh index pages (the on-demand function renders them from the database), so this test writes them the same way the function does.
{ process.env.SITE_URL = ORIGIN; const { indexHtml } = await import(pathToFileURL(path.join(ROOT, "scripts/build-blog-pages.mjs")).href + "?idx=" + Date.now());
  for (const lang of ["th", "en", "zh"]) fs.writeFileSync(path.join(out, lang, "index.html"), indexHtml(lang, posts)); }
const pwm = await import("playwright").catch(async () => import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href)); const pw = pwm.chromium ? pwm : pwm.default;
const browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined) });
const errs = [];
// HeadlessChrome is in the page's crawler list on purpose (a prerender or an audit must not inflate the numbers), so every reader here is an ordinary Chrome
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
async function open(lang, { ms = 1500, session = false, w = 1000, h = 720, hidden = false, ua = UA, rpc = null, js = true, slug = "piano-posture", hook = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, userAgent: ua, javaScriptEnabled: js });
  const calls = await stubRpc(ctx, rpc || {});
  if (js) await ctx.addInitScript(([s, hid, hk]) => { try { if (hk) localStorage.setItem("tg_test_hook", "1"); if (s) localStorage.setItem("sb-abcdefgh-auth-token", JSON.stringify({ access_token: "x" })); } catch (e) {} if (hid) Object.defineProperty(document, "hidden", { get: () => true, configurable: true }); }, [session, hidden, hook]);
  const page = await ctx.newPage(); page.on("pageerror", e => errs.push(e.message));
  await page.goto(`${ORIGIN}/blog/${lang}/${slug}.html${hook ? "?read_ms=" + ms : ""}`);
  return { ctx, page, calls };
}

// A stand-in for the Supabase REST calls the page makes (nothing leaves the machine): records what the page sent and answers like public.blog_hit / blog_view_counts.
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "apikey, authorization, content-type", "access-control-allow-methods": "POST, OPTIONS" };
async function stubRpc(ctx, { views = 1234, counts = [], missing = false } = {}) {
  const calls = [];
  await ctx.route("**/rest/v1/rpc/**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    const name = req.url().split("/rpc/")[1]; let body = {}; try { body = JSON.parse(req.postData() || "{}"); } catch (e) {}
    calls.push({ name, ...body });
    if (missing) return route.fulfill({ status: 404, headers: CORS, contentType: "application/json", body: JSON.stringify({ message: "function not found" }) });
    route.fulfill({ status: 200, headers: CORS, contentType: "application/json", body: JSON.stringify(name === "blog_view_counts" ? counts : views) });
  });
  return calls;
}

const read = (lang, slug = "piano-posture") => fs.readFileSync(path.join(tmp, "blog", lang, slug + ".html"), "utf8");
const articleOf = (h) => h.slice(h.indexOf("<article>"), h.lastIndexOf("</article>"));
const words = ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot"];

console.log("pure functions");
{
  const blocks = ["<h2>H</h2>", ...Array.from({ length: 8 }, (_, i) => `<p>${"word ".repeat(80 + i)}</p>`)];
  const cp = G.cutPoint(blocks);
  ok(cp && cp.k >= 2 && cp.k < blocks.length && cp.pct >= 15 && cp.pct <= 50, "cutPoint still finds the block boundary near 30% (" + JSON.stringify(cp) + ")");
  const t = blocks.join("\n"), a = G.ctaTail(t, { lang: "en", href: "https://x.test/?a=1&b=2" });
  ok((a.html.match(/data-cta="mid"/g) || []).length === 1 && (a.html.match(/data-cta="end"/g) || []).length === 1, "ctaTail: one block at the old cut, one at the end");
  ok(blocks.every((b) => a.html.includes(b)), "ctaTail: every body block is still there, in order, none hidden");
  ok(G.ctaTail(a.html, { lang: "en", href: "https://x.test/?a=1&b=2" }).html === a.html, "ctaTail is idempotent (an earlier block is stripped first)");
  const s = G.ctaTail("<p>one</p>\n<p>two</p>", { lang: "th", href: "https://x.test/" });
  ok((s.html.match(/tg-cta/g) || []).length > 0 && (s.html.match(/data-cta="end"/g) || []).length === 1 && !/data-cta="mid"/.test(s.html), "a short article gets only the end block");
  ok(G.ctaHtml("th", "https://x.test/", "end").includes("ลองบทเรียนนี้เลย ไม่ต้องสมัคร"), "Thai text");
  ok(Object.keys(G.CTA_T).length === 11 && Object.values(G.CTA_T).every((x) => x && x.length > 8), "eleven languages have the sentence");
  const f = G.faqLd("<h2>FAQ</h2>\n<p><strong>Q: One?</strong></p>\n<p>A: Yes.</p>\n<p><strong>Q: Two?</strong></p>\n<p>A: No.</p>\n<h2>Next</h2>\n<p>x</p>");
  ok(f && f["@type"] === "FAQPage" && f.mainEntity.length === 2 && f.mainEntity[0].name === "One?" && f.mainEntity[0].acceptedAnswer.text === "Yes.", "faqLd: pairs from the visible FAQ, labels dropped");
  ok(G.faqLd("<h2>Other</h2>\n<p><strong>Q: One?</strong></p>\n<p>A: Yes.</p>") === null, "no FAQ heading, no FAQPage");
}

console.log("blog-cta-map");
{
  const M = await import(pathToFileURL(path.join(ROOT, "scripts/blog-cta-map.mjs")).href);
  ok(M.ctaHref("en", "twinkle-twinkle-tips").includes("/?song=twinkle&utm_source=blog&utm_medium=seo&utm_campaign=twinkle-twinkle-tips&lg=en&aid=en.twinkle-twinkle-tips"), "a song named in the slug opens that song");
  ok(M.ctaHref("ja", "zzz-unmatched").startsWith("https://www.tigaalpha.com/?utm_source=blog") && !M.ctaHref("ja", "zzz-unmatched").includes("song="), "no match: the app, with the attribution only");
  ok(M.ctaHref("th", "piano-for-beginners", () => false).includes("song=twinkle"), "a beginner topic opens the starter lesson");
  ok(M.ctaHref("fr", "weird-canon-x", (l, w) => l === "en" && w === "nothing").includes("song=canon_d"), "canon topic");
}

console.log("generated pages, every language");
for (const lang of LANGS) {
  const h = read(lang), a = articleOf(h);
  ok(words.every((w) => a.includes(w)) && a.includes("echo echo"), lang + ": the whole article is in the HTML");
  ok(!/tg-gated|tg-locked|tg-unlock|tg-cut|tg-fade|isAccessibleForFree|cssSelector|hasPart|go=google|wall=signup|wall=login/.test(h), lang + ": no gate markup, no gate JSON-LD, no ?go=google");
  const hrefs = [...a.matchAll(/data-cta="(mid|end)"><a href="([^"]+)">([^<]+)<\/a>/g)];
  ok(hrefs.length === 2 && hrefs[0][1] === "mid" && hrefs[1][1] === "end", lang + ": two blocks, one at the old cut and one at the end");
  const u = hrefs[0] ? hrefs[0][2].replace(/&amp;/g, "&") : "";
  ok(u.includes("utm_source=blog&utm_medium=seo&utm_campaign=piano-posture&lg=" + lang + "&aid=" + lang + ".piano-posture"), lang + ": the link carries the attribution and the article id");
  ok(hrefs[0] && hrefs[0][3] === G.CTA_T[lang], lang + ": the sentence is in the language of the page");
  ok(a.indexOf('data-cta="mid"') > a.indexOf("alpha") && a.indexOf('data-cta="mid"') < a.indexOf("foxtrot") && a.indexOf('data-cta="end"') > a.indexOf("foxtrot"), lang + ": the middle block sits inside the text, the last after it");
  ok(h.includes("blog_hit") && !h.includes("isAuth"), lang + ": the reader script counts views and reads, with no gate code");
}

console.log("FAQPage");
{
  const h = read("en", "twinkle-faq");
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h), g = JSON.parse(m[1])["@graph"], fq = g.find((n) => n["@type"] === "FAQPage");
  ok(fq && fq.mainEntity.length === 2 && fq.mainEntity[1].name === "Do I need a teacher?" && fq.mainEntity[1].acceptedAnswer.text === "No, but it helps.", "the FAQ of the page becomes FAQPage JSON-LD");
  ok(articleOf(h).includes("Do I need a teacher?") && articleOf(h).includes("No, but it helps."), "...and the same text is visible on the page");
  ok(h.includes("?song=twinkle&amp;utm_source=blog"), "a twinkle article opens the twinkle lesson");
  ok(!/FAQPage/.test(read("en")), "a page without a FAQ has no FAQPage");
  ok(JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(read("en"))[1])["@graph"].some((n) => n["@type"] === "BlogPosting"), "the BlogPosting is still there");
}

console.log("a reader (Chromium)");
{
  const { ctx, page, calls } = await open("en");
  const vis = await page.evaluate(() => { const t = document.body.innerText; const ctas = [...document.querySelectorAll(".tg-cta a")].map((a) => { const r = a.getBoundingClientRect(); return { h: r.height, href: a.href }; }); return { all: /foxtrot/.test(t) && /echo echo/.test(t), ctas, gated: /tg-gated/.test(document.documentElement.className) }; });
  ok(vis.all && !vis.gated, "a guest sees the whole article, nothing gated");
  ok(vis.ctas.length === 2 && vis.ctas.every((c) => c.h >= 40 && c.href.startsWith(ORIGIN) || c.href.startsWith("https://www.tigaalpha.com/?")), "two visible, tappable blocks (a plain link, 44 px tall)");
  await page.waitForTimeout(1900);
  ok(calls.some((c) => c.name === "blog_hit" && c.p_kind === "view"), "the view is counted");
  ok(calls.some((c) => c.name === "blog_hit" && c.p_kind === "read"), "the read is counted");
  ok(!calls.some((c) => c.p_kind === "gate" || c.p_kind === "click"), "no gate events");
  await ctx.close();
  const b = await open("en", { ua: GOOGLEBOT, hook: false });
  const bt = await b.page.evaluate(() => /foxtrot/.test(document.body.innerText));
  ok(bt && b.calls.length === 0, "a crawler sees the whole article and is not counted");
  await b.ctx.close();
  const nj = await open("en", { js: false, hook: false });
  ok(await nj.page.evaluate(() => /foxtrot/.test(document.body.innerText)), "no JavaScript: the whole article");
  await nj.ctx.close();
}

console.log("pages kept from an earlier build are brought up to date");
{
  const keep = path.join(tmp, "keep"); fs.mkdirSync(path.join(keep, "th"), { recursive: true });
  const cur = read("th");
  // an old page: the 30% cut with its unlock card, the gate JSON-LD, the old reader block
  const art = articleOf(cur), inner = art.slice(9);
  const plain = G.ungateInner(inner);
  const blocks = plain.split("\n");
  const cutAt = Math.floor(blocks.length / 3);
  const oldCard = '<!--tg-cut:v1--><style>.tg-locked{display:none}</style><script>document.documentElement.className+=" tg-gated"</script><div class="tg-unlock" id="tg-unlock"><a data-gate="google" href="https://x.test/?go=google">G</a></div><div class="tg-locked" id="tg-locked">';
  const old0 = cur.replace(art, "<article>" + [...blocks.slice(0, cutAt), oldCard, ...blocks.slice(cutAt)].join("\n") + "</div><!--/tg-cut-->")
    .replace('"@type":"BlogPosting",', '"@type":"BlogPosting","isAccessibleForFree":false,"hasPart":{"@type":"WebPageElement","isAccessibleForFree":false,"cssSelector":".tg-locked"},')
    .replace(/<!--tg-gate:v\d+-->[\s\S]*<!--\/tg-gate-->/, "<!--tg-gate:v9--><script>var isAuth=1</script><!--/tg-gate-->");
  fs.writeFileSync(path.join(keep, "th", "piano-posture.html"), old0);
  ok(old0.includes("tg-locked") && old0.includes("go=google") && old0.includes("isAccessibleForFree"), "(fixture: a page with the old cut, the unlock card and the gate JSON-LD)");
  const offline = () => execFileSync("node", [path.join(ROOT, "scripts/build-blog-pages.mjs")], { env: { ...process.env, BLOG_OFFLINE: "1", BLOG_OUT: keep, SITE_URL: ORIGIN, BLOG_SRC: path.join(tmp, "no-static-sources") }, stdio: "pipe" }).toString();
  const log = offline();
  const k = fs.readFileSync(path.join(keep, "th", "piano-posture.html"), "utf8");
  ok(!/tg-locked|tg-unlock|tg-gated|go=google|isAccessibleForFree|isAuth/.test(k), "the old gate, its card, its JSON-LD fields and its script are gone");
  ok(k === cur, "...byte for byte the page the generator writes");
  ok(/kept pages \{"cta":1\}/.test(log), "the build says how many kept pages it patched (" + (log.match(/kept pages \{[^}]*\}/) || [""])[0] + ")");
  offline();
  ok(fs.readFileSync(path.join(keep, "th", "piano-posture.html"), "utf8") === k, "running it again changes nothing");
  // a FAQ page kept from an earlier build gets its FAQPage too
  fs.mkdirSync(path.join(keep, "en"), { recursive: true });
  const f0 = read("en", "twinkle-faq").replace(/"@type":"FAQPage"[\s\S]*?\]\},\{"@type":"BreadcrumbList"/, '"@type":"BreadcrumbList"').replace(/\{,/g, "{").replace(/,\{"@type":"BreadcrumbList"/, ',{"@type":"BreadcrumbList"');
  fs.writeFileSync(path.join(keep, "en", "twinkle-faq.html"), read("en", "twinkle-faq").replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, (m) => { const j = JSON.parse(m.slice(m.indexOf(">") + 1, -9)); j["@graph"] = j["@graph"].filter((n) => n["@type"] !== "FAQPage"); return '<script type="application/ld+json">' + JSON.stringify(j) + "</script>"; }));
  offline();
  ok(fs.readFileSync(path.join(keep, "en", "twinkle-faq.html"), "utf8") === read("en", "twinkle-faq"), "a kept page with a FAQ gets its FAQPage back, identical to a fresh page");
}
{
  const keep = path.join(tmp, "keep-odd"); fs.mkdirSync(path.join(keep, "th"), { recursive: true });
  fs.writeFileSync(path.join(keep, "th", "odd.html"), "<!doctype html><html><head><title>x</title></head><body><main><p>no article element here</p></main></body></html>");
  const log = execFileSync("node", [path.join(ROOT, "scripts/build-blog-pages.mjs")], { env: { ...process.env, BLOG_OFFLINE: "1", BLOG_OUT: keep, SITE_URL: ORIGIN, BLOG_SRC: path.join(tmp, "no-static-sources") }, stdio: "pipe" }).toString();
  ok(!fs.readFileSync(path.join(keep, "th", "odd.html"), "utf8").includes("tg-cta") && /could not patch th\/odd\.html/.test(log), "an unknown page shape is left alone and named in the build log");
}

ok(errs.length === 0, "no page errors" + (errs.length ? ": " + [...new Set(errs)].slice(0, 3).join(" | ") : ""));
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
