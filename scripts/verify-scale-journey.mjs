#!/usr/bin/env node
/* verify-scale-journey.mjs — the Scale journey's surfaces (round 2, 2026-12-11) in headless Chromium on the built app.
   What is checked: the start tile of card 01 on the Pathway, the marks on its key tiles, the Teacher card of a scale lesson,
   the glue that starts a step (the tile, the scale_step route), and the owner's decision 4 of 2026-12-11 (the scale pickers
   fold behind "Choose another scale", the Teacher page's record bar and octave select behind "More tools").

     npm run build && node scripts/verify-scale-journey.mjs
     ONLY=tile,fold node scripts/verify-scale-journey.mjs     a subset: tile fold marks check gate teacher langs flow mentor
     SHOT=/some/dir node scripts/verify-scale-journey.mjs     also writes screenshots (412x915) of the screens it visits
     DIST=<folder>                                            another build

   A fresh guest, no test switch: the visitor has nothing stored but the cookie answer and, where a section needs it, the
   language, the free uses already spent, or the progress a learner would have (tg_scale_prog, written exactly as the store
   writes it). The live backend is refused, as for any guest script; the usage inserts are read off the wire.

   TWO SWITCHES FOR THE INTEGRATOR. Parts of this journey are built by the other packages of the round:
     WITH_A   the practice engine (lights off, the scale result line, the first-time reward). Found in the BUILD itself: its
              files hold a sentence only that package ships ("You followed the lights"). Never inferred from what this package's
              own screens do, so a regression of this package cannot switch its own checks off: when the engine is in the
              build and the Teacher card does not offer lights off, that is a FAIL. WITH_A=1 forces those checks on, WITH_A=0 off.
     WITH_C   the Daily Mentor's "Keep it" / "Next on your path" cards, found the same way ("Next on your path"); WITH_C=1 /
              WITH_C=0 force it.
   Every check that waits for one of them prints "BLOCKED" with the reason and is not counted as a pass. A section that stops on an
   exception is a FAIL with its message, and the summary is printed whatever happens.
   Exit 1 with "this check did NOT run" when Playwright / Chromium or dist/ are missing: that is not a pass. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "..");
const require = createRequire(path.join(ROOT, "package.json"));
let pass = 0; const fails = [], blocked = [];
const ok = (c, n) => { if (c) { pass++; console.log("  ✓ " + n); } else { fails.push(n); console.log("  ✗ FAIL: " + n); } };
const block = (n, why) => { blocked.push(n); console.log("  … BLOCKED (" + why + "): " + n); };
const ONLY = (process.env.ONLY || "").split(",").map(s => s.trim()).filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const SHOT = process.env.SHOT ? path.resolve(process.env.SHOT) : "";
if (SHOT) fs.mkdirSync(SHOT, { recursive: true });

let chromium; for (const p of ["playwright", "/opt/node22/lib/node_modules/playwright", "/usr/lib/node_modules/playwright"]) { try { chromium = require(p).chromium; break; } catch (e) {} }
const DIST = process.env.DIST ? path.resolve(process.env.DIST) : path.join(ROOT, "dist");
if (!chromium || !fs.existsSync(path.join(DIST, "index.html"))) { console.error("this check did NOT run: Playwright / Chromium or " + DIST + "/index.html is missing (npm run build first)"); process.exit(1); }
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".txt": "text/plain", ".woff2": "font/woff2", ".wasm": "application/wasm", ".mp3": "audio/mpeg", ".ogg": "audio/ogg" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  let fp = path.join(DIST, u === "/" ? "/index.html" : u);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
  if (!fp.startsWith(DIST) || !fs.existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
/* the owner's domain mapped to the local server, as smoke-guest-trial.mjs does: the guest-first entry is the app on that host */
const HOST = "www.tigaalpha.com", BASE = `http://${HOST}:${server.address().port}/`;
let browser;
try { browser = await chromium.launch({ executablePath: fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined, args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); }
catch (e) { console.error("this check did NOT run: Chromium did not start (" + String(e.message).slice(0, 120) + ")"); process.exit(1); }

/* ── a visitor ──
   seed: localStorage values written once, before the app starts. A string is stored as it is, anything else as JSON; inside the JSON
   the text "@day", "@day-2" ... becomes the browser's own local day number (scaleDay in scale-progress.ts), so "two days ago" is two
   days ago on the clock the app reads ("@now-<ms>" a timestamp, "@date" the local date as the practice log writes it). clockDays: the browser clock runs that many days ahead (the later-day check). */
async function visitor({ lang = "en", uses = null, w = 412, h = 915, seed = {}, clockDays = 0, page: startPage = "" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: lang === "th" ? "th-TH" : "en-US", isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const page = await ctx.newPage(), errors = [], posts = [];
  page.on("pageerror", (e) => errors.push(String((e && e.stack) || e).slice(0, 240)));
  page.on("console", (m) => { if (m.type() === "error" && /Minified React|Cannot read|is not a function|is not defined/.test(m.text())) errors.push("console: " + m.text().slice(0, 200)); });
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("request", (r) => { if (r.method() === "POST" && /usage_events/.test(r.url())) { try { const j = JSON.parse(r.postData() || "{}"); posts.push(j.kind + "|" + j.item_id); } catch (e) {} } });
  await page.route(/supabase\.co|googleapis|google-analytics|googletagmanager|jsdelivr|storage\.googleapis/, (r) => r.abort());
  await ctx.addInitScript(({ lang, uses, seed, clockDays, startPage }) => {
    try {
      if (clockDays) {
        const RealDate = Date, off = clockDays * 86400000;
        class LaterDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + off); } static now() { return RealDate.now() + off; } }
        window.Date = LaterDate;
      }
      if (startPage && !sessionStorage.getItem("__s")) { sessionStorage.setItem("__s", "1"); sessionStorage.setItem("tiga_page", startPage); }
      if (!localStorage.getItem("__seeded")) {
        localStorage.setItem("__seeded", "1");
        localStorage.setItem("tg_consent", JSON.stringify({ v: "2026-11-26", a: 0, m: 0, t: 1 }));   // a visitor who has answered the cookie bar
        if (lang) localStorage.setItem("tg_guest_profile", JSON.stringify({ lang }));
        if (uses != null) localStorage.setItem("tg_guest_uses", String(uses));
        const now = Date.now(), dt = new Date(now), day = Math.floor((now - dt.getTimezoneOffset() * 60000) / 86400000);
        const date = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
        for (const k of Object.keys(seed)) {
          const v = typeof seed[k] === "string" ? seed[k] : JSON.stringify(seed[k]).replace(/"@day(-\d+)?"/g, (_m, d) => String(day + (Number(d) || 0))).replace(/"@now(-\d+)?"/g, (_m, d) => String(now + (Number(d) || 0))).replace(/"@date"/g, JSON.stringify(date));
          localStorage.setItem(k, v);
        }
      }
    } catch (e) {}
  }, { lang, uses, seed, clockDays, startPage });
  return { ctx, page, errors, posts };
}
const ls = (page, k) => page.evaluate((k) => { try { return localStorage.getItem(k); } catch (e) { return "?"; } }, k);
const uses = (page) => ls(page, "tg_guest_uses");
const pageOf = (page) => page.evaluate(() => sessionStorage.getItem("tiga_page"));
const has = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; }, sel);
const count = (page, sel) => page.locator(sel).count();
const text = async (page, sel) => { try { return ((await page.locator(sel).first().innerText({ timeout: 2500 })) || "").replace(/\s+/g, " ").trim(); } catch (e) { return ""; } };
const rect = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right }; }, sel);
const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
const boot = async (page, qs = "") => { await page.goto(BASE + qs, { waitUntil: "domcontentloaded" }); await page.waitForSelector(".hdr", { timeout: 45000 }); await page.waitForTimeout(900); };
const shot = async (page, name) => { if (SHOT) await page.screenshot({ path: path.join(SHOT, name + ".png") }).catch(() => {}); };
/* what a first lesson raises over the page (the badge celebration, a game tip): a learner taps them away, and so does this script */
const settle = async (page) => {
  for (let i = 0; i < 4; i++) {
    const cele = await page.$(".lvup"); if (cele) { await cele.click({ timeout: 2000, position: { x: 8, y: 8 } }).catch(() => {}); await page.waitForTimeout(350); continue; }
    const x = await page.$(".atpopup-x"); if (x) { await x.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(300); continue; }
    break;
  }
};
/* a tap on a button that a late pop-up can cover: "Your first coins!" comes up 2.5 s after the first payout (and again 3 s later while a round
   is being played), over whatever result is on screen. A learner taps it away and taps again; so does this. Throws when the button cannot
   be tapped at all, which the section reports as a failure. */
const tapSure = async (page, sel, tries = 4) => {
  for (let i = 0; i < tries; i++) {
    await settle(page);
    try { await page.click(sel, { timeout: 2500 }); return true; } catch (e) { await page.waitForTimeout(700); }
  }
  throw new Error("could not tap " + sel + " (covered or missing)");
};
/* the pickers of card 01: the four type tiles by their names, the "←" back to them, the key tiles */
const TYPE_NAMES = ["Major", "Minor · Natural", "Minor · Harmonic", "Minor · Melodic"];
const panelButtons = (page) => page.$$eval(".keypanel button", (bs) => bs.map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
const typeButtons = async (page) => (await panelButtons(page)).filter((t) => TYPE_NAMES.some((n) => t.endsWith(n)));
const pickType = (page, name) => page.evaluate((name) => { const b = [...document.querySelectorAll(".keypanel button")].find((x) => (x.innerText || "").replace(/\s+/g, " ").trim().endsWith(name)); if (b) b.click(); return !!b; }, name);
const backToTypes = (page) => page.evaluate(() => { const b = [...document.querySelectorAll(".keypanel button")].find((x) => /←/.test(x.textContent || "")); if (b) b.click(); return !!b; });
/* a key tile's name is its line that is a note name: the marks of a key (🔦 🌙 ☀️) come before it in the tile's text */
const keyTiles = (page) => page.$$eval(".keygrid .keybtn", (bs) => bs.filter((b) => !b.disabled).map((b) => (b.innerText || "").split("\n").map((x) => x.trim()).find((x) => /^[A-G][♯♭#b]?$/.test(x)) || ""));
const pickKey = (page, name) => page.evaluate((name) => { const b = [...document.querySelectorAll(".keygrid .keybtn")].find((x) => (x.innerText || "").split("\n").map((t) => t.trim()).includes(name)); if (b) b.click(); return !!b; }, name);
const openScaleCard = async (page) => { await settle(page); await page.click("#pcard-scale"); await page.waitForSelector(".keypanel, [data-scale-tile]", { timeout: 8000 }); await page.waitForTimeout(450); };
const tapTile = async (page, wait = 1700) => { await page.click("[data-scale-tile]"); await page.waitForTimeout(wait); await settle(page); };
const tileText = (page) => text(page, "[data-scale-tile]");
const cardText = (page) => text(page, ".nowcard");
/* press one key of the practice keyboard the way a finger does */
const pressKey = (page, sel, nth = 0) => page.evaluate(({ sel, nth }) => { const el = document.querySelectorAll(sel)[nth]; if (!el) return false; for (const t of ["pointerdown", "pointerup"]) el.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1 })); return true; }, { sel, nth });
const litKeys = (page) => count(page, ".practiceov .pk.lit");
/* a round played by tapping the key that is lit, `n` notes; stops early when the result is up */
const playLit = async (page, n = 15) => { for (let i = 0; i < n; i++) { if (await page.$(".practiceov [data-prhero]")) break; await pressKey(page, ".practiceov .pk.lit"); await page.waitForTimeout(130); } await page.waitForSelector(".practiceov [data-prhero]", { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(600); await settle(page); };
/* C major up and back from memory: the white keys of the practice keyboard, C first */
const C_MAJOR = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0];
const playWhites = async (page, order = C_MAJOR) => { for (const k of order) { if (await page.$(".practiceov [data-prhero]")) break; await pressKey(page, ".practiceov .pk.w", k); await page.waitForTimeout(130); } await page.waitForSelector(".practiceov [data-prhero]", { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(600); await settle(page); };
const closePractice = async (page) => { const b = await page.$(".practiceov .cbtn"); if (b) await b.click().catch(() => {}); await page.waitForTimeout(500); await settle(page); };

/* ── which packages of this round are in the build? (WITH_A, WITH_C) ──
   Read from the built files: dist/bundle holds the files of this build only (swap-bundle keeps older builds' files in the repo's bundle/,
   not in dist/), and a sentence only one package ships tells whether its code is in. The language chunks (i18n-*.js) are left out: they
   carry the English keys of the catalogue, which a package may add before or without the code that says them. */
function bundleHas(needle) {
  const dir = path.join(DIST, "bundle");
  const files = [path.join(DIST, "index.html")].concat(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".js") && !/^i18n-/.test(f)).map((f) => path.join(dir, f)) : []);
  return files.some((f) => { try { return fs.readFileSync(f, "utf8").includes(needle); } catch (e) { return false; } });
}
const A_IN_BUILD = bundleHas("You followed the lights");   // the lit round's result sentence: package A's PracticeOverlay only
const C_IN_BUILD = bundleHas("Next on your path");         // the Mentor card's kicker: package C's MentorCard only
const A_MERGED = process.env.WITH_A === "1" ? true : process.env.WITH_A === "0" ? false : A_IN_BUILD;
const C_FORCED = process.env.WITH_C === "1" ? true : process.env.WITH_C === "0" ? false : C_IN_BUILD;
console.log(`practice engine of this round (WITH_A): ${A_MERGED ? "IN this build" : "NOT in this build"}${process.env.WITH_A ? " (forced by WITH_A=" + process.env.WITH_A + ")" : " (read from the build's files)"}`);
console.log(`Daily Mentor cards of this round (WITH_C): ${C_FORCED ? "IN this build" : "NOT in this build"}${process.env.WITH_C ? " (forced by WITH_C=" + process.env.WITH_C + ")" : " (read from the build's files)"}`);
/* a section: its checks, and an exception inside it is a failure with its message, never a crash that loses the summary */
async function section(name, title, fn) {
  if (!want(name)) return;
  console.log("\n" + title);
  try { await fn(); }
  catch (e) { const m = String((e && e.message) || e).split("\n")[0].slice(0, 220); fails.push(name + ": the section stopped on an exception: " + m); console.log("  ✗ FAIL: the section stopped on an exception: " + m); }
}
const needA = "needs the practice engine of this round (package A); run again after the merge, or with WITH_A=1";
const needC = "needs the Daily Mentor cards of this round (package C); run again after the merge, or with WITH_C=1";

/* ───────── tile: the fresh guest, card 01, the start tile, the lesson it opens ───────── */
await section("tile", "tile: a fresh guest, the start tile of card 01 and the lesson it opens", async () => {
  const { ctx, page, errors, posts } = await visitor();
  await boot(page);
  ok((await pageOf(page)) !== "sensei" && await has(page, ".pathpage") && await has(page, "#pcard-scale"), "a fresh guest lands on the Pathway and sees card 01");
  ok((await count(page, "[data-scale-tile]")) === 0, "on arrival there is no start tile in the page");
  ok((await count(page, "[data-scale-more]")) === 0 && (await count(page, ".keypanel")) === 0, "...and nothing of the pickers either: the Pathway is as it was");
  await openScaleCard(page);
  await shot(page, "en-pathway-card01-open");
  ok((await count(page, "[data-scale-tile]")) === 1, "after a tap on card 01 there is exactly one start tile");
  ok((await page.getAttribute("[data-scale-tile]", "data-scale-tile")) === "new", "...its kind is \"new\"");
  const tt = await tileText(page);
  ok(tt.includes("Start here: C Major"), "...it reads \"Start here: C Major\" (" + tt + ")");
  ok(tt.includes("right hand") && tt.includes("15 notes, up and back"), "...and \"right hand · 15 notes, up and back\"");
  ok((await count(page, ".keypanel [data-scale-tile]")) === 0, "the tile is not inside .keypanel");
  const tr = await rect(page, "[data-scale-tile]"), pr = await rect(page, ".keypanel");
  ok(!!tr && !!pr && tr.b <= pr.y + 1, "its box is above the panel's (" + (tr && Math.round(tr.b)) + " <= " + (pr && Math.round(pr.y)) + ")");
  ok(!!tr && tr.y >= 0 && tr.b <= 915 && tr.w >= 300, "the tile is on the first screen at 412x915 (top " + (tr && Math.round(tr.y)) + ", bottom " + (tr && Math.round(tr.b)) + ")");
  ok(!!tr && tr.h >= 48, "the tile is a full-size touch target (" + (tr && Math.round(tr.h)) + " px high)");
  ok(await noSideScroll(page), "no sideways scroll with the tile open");
  if (A_MERGED) ok((await text(page, "[data-scale-reward]")).includes("+10"), "the tile names the first-time reward before the round (+10)");
  else ok((await count(page, "[data-scale-reward]")) === 0, "a build that does not pay the first-time reward does not promise it on the tile");
  ok((await uses(page)) === null, "opening the card spends no use");
  // the tap
  await tapTile(page);
  ok((await pageOf(page)) === "sensei", "a tap on the tile opens the Teacher page (tiga_page is \"sensei\")");
  ok((await uses(page)) === "1", "tg_guest_uses is \"1\"");
  ok(posts.includes("scale|tile:new"), "a usage insert with kind \"scale\" and item \"tile:new\" was sent (" + posts.filter(p => p.startsWith("scale|")).join(", ") + ")");
  await page.waitForSelector(".nowcard-go", { timeout: 8000 }).catch(() => {});
  await shot(page, "en-teacher-scale-card");
  ok((await count(page, ".nowcard-go")) === 1, "there is one .nowcard-go");
  ok((await count(page, ".practicebtn")) >= 1 && (await count(page, ".handbtn")) === 1, "the card keeps .practicebtn and exactly one .handbtn");
  const ct = await cardText(page);
  for (const w of ["Listen", "Lights on", "Lights off", "15 notes", "Only white keys."]) ok(ct.includes(w), "the card shows \"" + w + "\"");
  ok(/Major/.test(ct) && /\bC\b/.test(ct), "...for C Major (" + ct.slice(0, 90) + ")");
  ok((await page.getAttribute("[data-scale-pips]", "data-scale-pips")) === "0" && (await count(page, ".sj-pip[data-done='1']")) === 0, "no step is ticked for a scale that holds no mark");
  if (A_MERGED) {
    ok((await text(page, ".nowcard-go")).includes("Practice"), "with no mark the main button is \"Practice\"");
    ok((await text(page, "[data-scale-go='off']")).includes("I know this one: lights off"), "the quiet link reads \"I know this one: lights off\"");
    ok((await text(page, "[data-scale-first]")).includes("+10"), "the card names the first-time reward of the lit round (+10)");
  } else {
    ok((await text(page, ".nowcard-go")).includes("Practice") && (await count(page, "[data-scale-go]")) === 0 && (await count(page, "[data-scale-first]")) === 0, "a build whose practice cannot turn the lights off offers neither lights off nor a reward: the main button is today's \"Practice\"");
  }
  // owner decision 4, the Teacher page: the record bar and the octave select are behind "More tools" for a learner without a mark
  ok((await count(page, "[data-more-tools]")) === 1 && (await count(page, ".recbar")) === 0 && (await count(page, ".octsel")) === 0, "Teacher page, no mark yet: the record bar and the octave select are folded behind one \"More tools\" button");
  ok((await text(page, "[data-more-tools]")).includes("More tools"), "...which reads \"More tools\"");
  ok((await count(page, ".fchart")) >= 1 && (await count(page, ".msgs")) >= 1 && (await text(page, ".msgs")).length > 40, "the lesson itself (the finger chart, the lesson text) is not folded");
  await tapSure(page, "[data-more-tools]"); await page.waitForTimeout(400);
  await shot(page, "en-teacher-tools-open");
  ok((await count(page, "[data-more-tools]")) === 0 && (await count(page, ".recbar")) === 1 && (await count(page, ".recbar .recbtn")) >= 1 && (await count(page, ".recbar .replaybtn")) === 1, "one tap opens them: Record and Replay are there");
  ok((await count(page, ".octsel select option")) === 4 && await page.evaluate(() => { const s = document.querySelector(".octsel select"); return !!s && !s.disabled; }), "...and the octave select with its four ranges, working");
  ok((await ls(page, "tg_teacher_tools_open")) === "1", "the choice is written down for this device (tg_teacher_tools_open)");
  // the round the main button starts: lights on, the lesson's own drill (no second use)
  await tapSure(page, ".nowcard-go"); await page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(700);
  ok(await has(page, ".practiceov") && (await litKeys(page)) >= 1, "the main button starts a round with a lit key");
  ok((await uses(page)) === "1", "the lesson's own drill is not a second use");
  await playLit(page, 15);
  await shot(page, "en-practice-result-lit");
  ok(await has(page, ".practiceov [data-prhero]"), "15 taps on the lit keys end the round on a result");
  ok((await count(page, "[data-prgo='next']")) === 1 && (await text(page, "[data-prgo='next']")).includes("Next: Song Practice"), "[data-prgo=\"next\"] is single and reads \"Next: Song Practice\"");
  if (A_MERGED) {
    ok((await text(page, ".practiceov")).includes("You followed the lights"), "the result says \"You followed the lights\"");
    ok((await text(page, "[data-prgo='scale']")).includes("Now lights off"), "[data-prgo=\"scale\"] reads \"Now lights off\"");
    const nx = await rect(page, "[data-prgo='next']"), ft = await rect(page, ".practicefoot");
    ok(!!nx && !!ft && nx.b <= ft.y + 1, "\"Next: Song Practice\" lies above .practicefoot at 412x915");
  } else {
    block("the lit result says \"You followed the lights\" and [data-prgo=\"scale\"] reads \"Now lights off\"", needA);
  }
  await closePractice(page);
  // "Change key" comes back to the key tiles of that type, as before, and does not open the fold for good
  await tapSure(page, ".senseiback"); await page.waitForTimeout(900); await settle(page);
  ok((await pageOf(page)) === "pathway" && (await count(page, ".keygrid .keybtn")) === 12 && (await count(page, "[data-scale-tile]")) === 1, "\"Change key\" returns to the Pathway with card 01 open on its twelve key tiles, the tile above them");
  ok((await ls(page, "tg_scale_pick_open")) === null, "...without marking the pickers as opened by the learner");
  await boot(page); await openScaleCard(page); await tapTile(page, 2300);
  ok((await count(page, "[data-more-tools]")) === 0 && (await count(page, ".recbar")) === 1, "after a reload and a new lesson the tools are still out: opened once, they stay open on this device");
  ok(errors.length === 0, "zero page errors, no React #31" + (errors.length ? ": " + errors[0] : ""));
  await ctx.close();
});

/* ───────── fold: owner decision 4, the pickers behind "Choose another scale" ───────── */
await section("fold", "fold: the scale type and key pickers behind \"Choose another scale\" (owner decision 4)", async () => {
  const { ctx, page, errors } = await visitor();
  await boot(page); await openScaleCard(page);
  ok((await count(page, ".keygrid")) === 0 && (await typeButtons(page)).length === 0, "closed by default for a fresh guest: no type tile and no key tile");
  ok((await count(page, "[data-scale-more]")) === 1 && (await text(page, "[data-scale-more]")).includes("Choose another scale"), "one quiet button in their place: \"Choose another scale\"");
  const tr = await rect(page, "[data-scale-tile]"), mr = await rect(page, "[data-scale-more]");
  ok(!!tr && !!mr && mr.y >= tr.b - 1 && mr.b <= 915, "it sits directly below the guided tile, on the first screen");
  ok(!!tr && !!mr && tr.h > mr.h, "the tile is the big thing, the button the quiet one (" + (tr && Math.round(tr.h)) + " px against " + (mr && Math.round(mr.h)) + " px)");
  ok((await ls(page, "tg_scale_pick_open")) === null, "nothing is remembered before it is opened");
  // the first opening, looked at closely
  await tapSure(page, "[data-scale-more]"); await page.waitForTimeout(450);
  await shot(page, "en-pathway-pickers-open");
  const keys = await keyTiles(page);
  ok(keys.length === 12 && keys[0] === "C", "one tap opens the pickers on the twelve key tiles (" + keys.join(" ") + ")");
  ok((await text(page, ".keypanel-head")).includes("Major"), "...of Major, the type of the path");
  ok((await count(page, "[data-scale-tile]")) === 1 && (await count(page, ".keypanel [data-scale-tile]")) === 0, "the guided tile stays above the open pickers, outside .keypanel");
  ok((await ls(page, "tg_scale_pick_open")) === "1", "opening it is written down for this device (tg_scale_pick_open)");
  ok(await backToTypes(page), "the open panel has its \"← select a type\" button"); await page.waitForTimeout(350);
  const types = await typeButtons(page);
  ok(types.length === 4 && TYPE_NAMES.every((n, i) => types[i].endsWith(n)), "the four type tiles keep their names (" + types.join(" | ") + ")");
  /* Reachability, MEASURED (owner decision 4: every scale that was reachable before is reachable in at most two taps more; before this
     round each one was 3 taps from the Pathway: card, type, key). A tap is counted only when the screen it leads to is the one expected:
     card 01 shows the folded pickers, "Choose another scale" shows Major's twelve keys, "←" shows the four type tiles, a type shows its own
     twelve keys. A tap that lands anywhere else makes the count NaN, so a fold that needed an extra tap, or opened on the wrong tiles, fails.
     The last tap (the key itself) is made for real below, on one scale. Each type is measured from a fresh Pathway with the fold closed. */
  const onFold = async () => (await count(page, "[data-scale-tile]")) === 1 && (await count(page, "[data-scale-more]")) === 1 && (await count(page, ".keygrid")) === 0;
  const onTypes = async () => (await count(page, ".keygrid")) === 0 && (await count(page, "[data-scale-more]")) === 0 && (await typeButtons(page)).length === 4;
  const onKeysOf = async (name) => { const k = await keyTiles(page), h = await text(page, ".keypanel-head"); return k.length === 12 && k[0] === "C" && h.includes(name) && (name !== "Major" || !/Minor/.test(h)); };
  const realTap = async (act, expect, what, route) => { await act(); await page.waitForTimeout(400); const good = await expect(); route.push(good ? what : what + " (wrong screen)"); return good ? 1 : NaN; };
  const tapCard = async () => { await settle(page); await page.click("#pcard-scale"); await page.waitForSelector(".keypanel, [data-scale-tile]", { timeout: 8000 }).catch(() => {}); };
  const measured = {};
  for (const name of TYPE_NAMES) {
    await page.evaluate(() => { try { localStorage.removeItem("tg_scale_pick_open"); } catch (e) {} });
    await boot(page); await settle(page);
    const route = [];
    let n = await realTap(tapCard, onFold, "card 01", route);
    n += await realTap(() => page.click("[data-scale-more]"), () => onKeysOf("Major"), "Choose another scale", route);
    if (name !== "Major") {
      n += await realTap(() => backToTypes(page), onTypes, "← select a type", route);
      n += await realTap(() => pickType(page, name), () => onKeysOf(name), name, route);
    }
    measured[name] = n + 1;   // + the key
    ok(Number.isFinite(n) && n + 1 <= 3 + 2 && (name !== "Major" || n + 1 <= 3), `fold closed: ${name} is ${n + 1} taps from the Pathway, measured (${route.join(" → ")} → the key; 3 before, at most 2 more${name === "Major" ? ", and the path's own type no more than before" : ""})`);
  }
  ok(TYPE_NAMES.every((n) => measured[n] <= 5), "no scale is more than two taps further away than before (" + TYPE_NAMES.map((n) => n + " " + measured[n]).join(", ") + ")");
  // the last tap, for real: A natural minor, through the fold (the page shows Minor · Melodic's keys after the loop)
  await backToTypes(page); await page.waitForTimeout(350);
  await pickType(page, "Minor · Natural"); await page.waitForTimeout(350);
  ok(await pickKey(page, "A"), "the key tile A of Minor · Natural is there to tap");
  await page.waitForTimeout(1700); await settle(page);
  const ct = await cardText(page);
  ok((await pageOf(page)) === "sensei" && /Minor · Natural/.test(ct) && /· A\b/.test(ct), "a scale picked by hand opens its lesson as before: A natural minor (" + ct.slice(0, 80) + ")");
  ok(ct.includes("15 notes") && ct.includes("Only white keys.") && (await count(page, "[data-scale-pips]")) === 1, "...with the scale card's steps, \"15 notes\" and \"Only white keys.\"");
  ok((await uses(page)) === "1", "...for one use");
  // remembered after a reload: the pickers are out, exactly as they always were, and any scale is card, type, key (measured the same way)
  await tapSure(page, ".senseiback"); await page.waitForTimeout(700); await settle(page);
  await boot(page); await settle(page);
  const route = [];
  let n = await realTap(tapCard, onTypes, "card 01", route);
  ok(n === 1, "after a reload the choice is remembered: card 01 shows the type tiles at once, no fold button");
  ok((await count(page, "[data-scale-tile]")) === 1, "...under the guided tile");
  n += await realTap(() => pickType(page, "Minor · Melodic"), () => onKeysOf("Minor · Melodic"), "Minor · Melodic", route);
  ok(n + 1 === 3, `fold open: any scale is card, type, key: ${n + 1} taps, measured (${route.join(" → ")} → the key), as before`);
  // every other card is untouched: the Interval card has no tile, no fold, and its key tiles keep the old tick
  await ctx.close();
  const b = await visitor({ seed: { tg_key_done: { interval: ["c"], scale: ["c"] }, tg_scale_pick_open: "1" } });
  await boot(b.page); await settle(b.page);
  await b.page.click("#pcard-interval"); await b.page.waitForSelector(".keypanel", { timeout: 8000 }); await b.page.waitForTimeout(400);
  ok((await count(b.page, "[data-scale-tile]")) === 0 && (await count(b.page, "[data-scale-more]")) === 0, "the Interval card shows no tile and no fold");
  if (!(await b.page.$(".keygrid"))) { await b.page.locator(".keypanel button").first().click(); await b.page.waitForTimeout(400); }
  const iv = await b.page.evaluate(() => { const t = [...document.querySelectorAll(".keygrid .keybtn")]; return { n: t.length, tick: t.length ? (t[0].innerText || "").includes("✓") : false, marks: document.querySelectorAll(".keygrid .sj-marks, .keygrid .sj-dot, .keypanel [data-scale-legend]").length }; });
  ok(iv.n === 12 && iv.tick && iv.marks === 0, "its key tiles are unchanged: twelve keys, the opened key keeps its ✓, no mark and no dot");
  await b.page.click("#pcard-interval"); await b.page.waitForTimeout(300);
  await openScaleCard(b.page); await pickType(b.page, "Major"); await b.page.waitForTimeout(350);
  const sc = await b.page.evaluate(() => { const t = [...document.querySelectorAll(".keygrid .keybtn")]; return { n: t.length, tick: t.length ? (t[0].innerText || "").includes("✓") : true, dot: t.length ? t[0].querySelectorAll(".sj-dot").length : 0 }; });
  ok(sc.n === 12 && !sc.tick && sc.dot === 1, "on the scale card the \"opened\" ✓ is a faint dot");
  ok(errors.length === 0 && b.errors.length === 0, "zero page errors" + (errors.concat(b.errors).length ? ": " + errors.concat(b.errors)[0] : ""));
  await b.ctx.close();
});

/* ───────── marks: a learner's marks on the card face, the tile and the key tiles ───────── */
await section("marks", "marks: the card face, the next step and the key tiles of a learner who holds marks", async () => {
  /* C Major right hand from memory today (🌙), G Major right hand with the lights (🔦), G Major left hand kept on a later day (☀️) */
  const prog = { "major/C": { r: { lit: 90, mem: 90, ld: "@day" } }, "major/G": { r: { lit: 80 }, l: { lit: 80, mem: 88, ld: "@day", kept: 1 } } };
  const { ctx, page, errors } = await visitor({ seed: { tg_scale_prog: prog, tg_key_done: { scale: ["c", "g", "d"] } } });
  await boot(page);
  ok((await text(page, "#pcard-scale [data-scale-count]")).includes("🌙 2 from memory"), "card 01 reads \"🌙 2 from memory\" (two scales: C Major and G Major)");
  await openScaleCard(page);
  ok((await page.getAttribute("[data-scale-tile]", "data-scale-tile")) === "continue" && (await tileText(page)).includes("Next: G Major, lights off"), "the tile offers the next step of the path: \"Next: G Major, lights off\" (" + (await tileText(page)) + ")");
  ok((await tileText(page)).includes("right hand · 15 notes"), "...\"right hand · 15 notes\"");
  ok((await count(page, "[data-scale-more]")) === 1 && await has(page, "#pcard-scale [data-scale-count]"), "pickers closed: the count line stays visible on the card");
  await tapSure(page, "[data-scale-more]"); await page.waitForTimeout(450);
  await shot(page, "en-pathway-key-marks");
  const m = await page.evaluate(() => {
    const tile = (name) => [...document.querySelectorAll(".keygrid .keybtn")].find((x) => (x.innerText || "").split("\n").map((s) => s.trim()).includes(name));
    const info = (name) => { const t = tile(name); if (!t) return null; const row = t.querySelector(".sj-marks"); if (!row) return { row: false }; const l = row.querySelector("[data-scale-slot='l']"), r = row.querySelector("[data-scale-slot='r']"); const mk = (s) => { const e = s && s.querySelector("[data-scale-mark]"); return e ? { level: e.getAttribute("data-scale-mark"), glyph: e.textContent, aria: e.getAttribute("aria-label") } : null; }; const tb = t.getBoundingClientRect(), rb = row.getBoundingClientRect(); return { row: true, dir: getComputedStyle(row).direction, l: mk(l), r: mk(r), lx: l.getBoundingClientRect().left, rx: r.getBoundingClientRect().left, inside: rb.left >= tb.left - 1 && rb.right <= tb.right + 1 && rb.top >= tb.top - 1 && rb.bottom <= tb.bottom + 1 }; };
    return { C: info("C"), G: info("G"), D: info("D"), legend: (document.querySelector("[data-scale-legend]") || {}).innerText || "", legendDir: document.querySelector("[data-scale-legend]") ? getComputedStyle(document.querySelector("[data-scale-legend]")).direction : "" };
  });
  ok(!!m.C && m.C.row && !!m.C.r && m.C.r.level === "2" && m.C.r.glyph === "🌙" && !m.C.l, "Major, the C tile: [data-scale-mark=\"2\"] (🌙) in the right-hand slot, nothing in the left");
  ok(!!m.G && m.G.row && !!m.G.l && m.G.l.level === "3" && !!m.G.r && m.G.r.level === "1", "the G tile: ☀️ for the left hand on the left, 🔦 for the right hand on the right");
  ok(!!m.G && m.G.lx < m.G.rx && m.G.dir === "ltr" && m.G.inside, "the marks row is left to right and inside its tile");
  ok(!!m.D && m.D.row === false, "a key with no mark shows none");
  ok(!!m.C && /right hand/.test(m.C.r.aria || "") && /Lights off/.test(m.C.r.aria || ""), "a mark says in words which hand and which mark it is (" + (m.C && m.C.r && m.C.r.aria) + ")");
  ok(/left hand/.test(m.legend) && /right hand/.test(m.legend) && m.legendDir === "ltr", "one small line under the tiles says which corner is which hand");
  ok(await has(page, "#pcard-scale [data-scale-count]"), "pickers open: the count line is still on the card");
  const dots = await page.evaluate(() => ({ dots: document.querySelectorAll(".keygrid .sj-dot").length, ticks: [...document.querySelectorAll(".keygrid .keybtn")].filter((b) => (b.innerText || "").includes("✓")).length }));
  ok(dots.dots === 3 && dots.ticks === 0, "the three opened keys carry a faint dot, not a ✓");
  // another type has its own marks
  await page.evaluate(() => { const b = [...document.querySelectorAll(".keypanel button")].find((x) => /←/.test(x.textContent || "")); if (b) b.click(); }); await page.waitForTimeout(300);
  await page.evaluate(() => { const b = [...document.querySelectorAll(".keypanel button")].find((x) => (x.innerText || "").replace(/\s+/g, " ").trim().endsWith("Minor · Natural")); if (b) b.click(); }); await page.waitForTimeout(350);
  ok((await count(page, ".keygrid .keybtn")) === 12 && (await count(page, "[data-scale-mark]")) === 0 && (await count(page, "[data-scale-legend]")) === 0, "the marks belong to their type: Minor · Natural shows none");
  ok(errors.length === 0, "zero page errors" + (errors.length ? ": " + errors[0] : ""));
  await ctx.close();
  // the whole path played from memory today: nothing left to offer, so no tile, and the pickers are simply there
  const full = {}; for (const k of ["C", "G", "D", "A", "E"]) full["major/" + k] = { r: { lit: 90, mem: 90, ld: "@day" }, l: { lit: 90, mem: 90, ld: "@day" } };
  /* the card face counts SCALES (review 2026-12-12): five scales, each from memory with both hands, are "5", not the ten scale-and-hand
     pairs; the Thai line names the unit ("จำได้ 5 สเกล"), so a pair count there was a claim the data did not make. In Thai, to read it. */
  const d = await visitor({ lang: "th", seed: { tg_scale_prog: full } });
  await boot(d.page); await openScaleCard(d.page);
  ok((await count(d.page, "[data-scale-tile]")) === 0 && (await count(d.page, "[data-scale-more]")) === 0 && (await count(d.page, ".keypanel button")) === 4, "path finished and no check ready: no tile, and the type tiles are out as they always were");
  ok((await d.page.getAttribute("#pcard-scale [data-scale-count]", "data-scale-count")) === "5" && (await text(d.page, "#pcard-scale [data-scale-count]")).includes("จำได้ 5 สเกล"), "the card counts five scales, each played with both hands, not ten hand pairs: \"" + (await text(d.page, "#pcard-scale [data-scale-count]")) + "\"");
  await d.ctx.close();
  const both = await visitor({ seed: { tg_scale_prog: { "major/C": { r: { lit: 90, mem: 90, ld: "@day" }, l: { lit: 90, mem: 90, ld: "@day" } } } } });
  await boot(both.page);
  ok((await text(both.page, "#pcard-scale [data-scale-count]")).includes("🌙 1 from memory"), "C Major from memory with both hands is one scale: \"" + (await text(both.page, "#pcard-scale [data-scale-count]")) + "\"");
  await both.ctx.close();
});

/* ───────── check: the later-day check goes straight into Practice ───────── */
await section("check", "check: \"Keep it\" opens the practice directly, started cold", async () => {
  const { ctx, page, errors, posts } = await visitor({ seed: { tg_scale_prog: { "major/C": { r: { lit: 90, mem: 90, ld: "@day-2" } } } } });
  await boot(page); await openScaleCard(page);
  ok((await page.getAttribute("[data-scale-tile]", "data-scale-tile")) === "check" && (await tileText(page)).includes("Keep it: C Major"), "a scale played from memory two days ago: the tile reads \"Keep it: C Major\"");
  ok((await tileText(page)).includes("right hand · lights off · 15 notes"), "...\"right hand · lights off · 15 notes\" (" + (await tileText(page)) + ")");
  await shot(page, "en-pathway-keep-it");
  const seen = []; const iv = setInterval(() => { pageOf(page).then((p) => seen.push(p)).catch(() => {}); }, 120);
  await page.click("[data-scale-tile]"); await page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(900);
  clearInterval(iv);
  ok(await has(page, ".practiceov"), "a tap opens .practiceov directly");
  ok(!seen.includes("sensei") && (await pageOf(page)) !== "sensei", "the page never becomes \"sensei\" (no lesson, no demo)");
  ok(/Major/.test(await text(page, ".practicehtitle")) && /\bC\b/.test(await text(page, ".practicehtitle")), "it is the practice of C Major (" + (await text(page, ".practicehtitle")) + ")");
  ok((await uses(page)) === "1", "one use for a guest");
  ok(posts.includes("scale|tile:check"), "the tap is logged as \"tile:check\"");
  ok((await ls(page, "tg_key_done")) === null, "nothing is marked as taught (no markKeyDone)");
  if (A_MERGED) ok((await litKeys(page)) === 0, "no key is lit: the check is played with the lights off");
  else block("no key is lit in the check", needA);
  await closePractice(page);
  ok((await pageOf(page)) !== "sensei" && await has(page, ".pathpage"), "closing it leaves the learner on the Pathway");
  ok(errors.length === 0, "zero page errors" + (errors.length ? ": " + errors[0] : ""));
  await ctx.close();
  // a check for the other hand sets the hand first
  const l = await visitor({ seed: { tg_scale_prog: { "major/C": { l: { lit: 90, mem: 90, ld: "@day-2" } } } } });
  await boot(l.page); await openScaleCard(l.page);
  ok((await tileText(l.page)).includes("left hand"), "a left-hand check says \"left hand\" on the tile");
  await l.page.click("[data-scale-tile]"); await l.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await l.page.waitForTimeout(900);
  ok(await has(l.page, ".practiceov") && /Left/i.test(await text(l.page, ".practiceov .handbtn")), "...and the practice opens for the left hand (" + (await text(l.page, ".practiceov .handbtn")) + ")");
  ok((await uses(l.page)) === "1" && l.errors.length === 0, "one use, zero page errors");
  await l.ctx.close();
});

/* ───────── gate: a guest with no free use left ───────── */
await section("gate", "gate: three uses spent, the tile raises the invitation and opens nothing; a lesson's leftover credit is not spent on a check", async () => {
  const a = await visitor({ uses: 3 });
  await boot(a.page); await openScaleCard(a.page);
  await a.page.click("[data-scale-tile]"); await a.page.waitForTimeout(1200);
  ok(await has(a.page, "[data-trial-invite]"), "kind new: [data-trial-invite] comes up");
  ok((await a.page.getAttribute("[data-trial-invite]", "data-reason")) === "trial", "...with the reason \"trial\"");
  ok((await pageOf(a.page)) !== "sensei" && !(await has(a.page, ".practiceov")) && (await uses(a.page)) === "3", "neither a lesson nor a practice opens, and no use is written");
  ok(a.errors.length === 0, "zero page errors" + (a.errors.length ? ": " + a.errors[0] : ""));
  await a.ctx.close();
  const b = await visitor({ uses: 3, seed: { tg_scale_prog: { "major/C": { r: { lit: 90, mem: 90, ld: "@day-2" } } } } });
  await boot(b.page); await openScaleCard(b.page);
  ok((await b.page.getAttribute("[data-scale-tile]", "data-scale-tile")) === "check", "kind check (a seeded map): the tile is a check");
  await b.page.click("[data-scale-tile]"); await b.page.waitForTimeout(1200);
  ok(await has(b.page, "[data-trial-invite]") && !(await has(b.page, ".practiceov")) && (await pageOf(b.page)) !== "sensei" && (await uses(b.page)) === "3", "...[data-trial-invite] comes up, no practice opens, no use is written");
  ok(b.errors.length === 0, "zero page errors" + (b.errors.length ? ": " + b.errors[0] : ""));
  await b.ctx.close();
  /* A lesson's leftover drill credit (review 2026-12-12): a guest opens an Interval lesson (one use; that lesson pays for its own drill),
     does not practise it, goes back and taps "Keep it". The check is not that lesson's drill, so it is a use of its own; and when the
     guest has no use left, the refusal does not take the credit away from the lesson that paid for it. */
  const check = { tg_scale_prog: { "major/C": { r: { lit: 90, mem: 90, ld: "@day-2" } } } };
  const openInterval = async (page) => {
    await settle(page); await page.click("#pcard-interval"); await page.waitForSelector(".keypanel", { timeout: 8000 }); await page.waitForTimeout(400);
    if (!(await page.$(".keygrid"))) { await page.locator(".keypanel button").first().click(); await page.waitForTimeout(400); }
    await page.locator(".keygrid .keybtn").first().click(); await page.waitForTimeout(1700); await settle(page);
  };
  const c = await visitor({ seed: check });
  await boot(c.page); await openInterval(c.page);
  ok((await pageOf(c.page)) === "sensei" && (await uses(c.page)) === "1", "a guest opens an Interval lesson: one use");
  await tapSure(c.page, ".senseiback"); await c.page.waitForTimeout(800);
  await openScaleCard(c.page);
  ok((await page0Kind(c.page)) === "check", "back on the Pathway, card 01 offers the check");
  await c.page.click("[data-scale-tile]"); await c.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await c.page.waitForTimeout(900);
  ok(await has(c.page, ".practiceov") && (await uses(c.page)) === "2", "\"Keep it\" opens the check as a use of its own, not on the Interval lesson's leftover credit (tg_guest_uses " + (await uses(c.page)) + ", want 2)");
  ok(c.errors.length === 0, "zero page errors" + (c.errors.length ? ": " + c.errors[0] : ""));
  await c.ctx.close();
  const d = await visitor({ uses: 2, seed: check });
  await boot(d.page); await openInterval(d.page);
  ok((await pageOf(d.page)) === "sensei" && (await uses(d.page)) === "3", "a guest spends the third use on an Interval lesson");
  await tapSure(d.page, ".senseiback"); await d.page.waitForTimeout(800);
  await openScaleCard(d.page);
  await d.page.click("[data-scale-tile]"); await d.page.waitForTimeout(1200);
  const refused = await has(d.page, "[data-trial-invite]") && !(await has(d.page, ".practiceov"));
  ok(refused && (await uses(d.page)) === "3", "...then \"Keep it\" raises the invitation: no practice, no use written");
  if (!refused) await closePractice(d.page);   // the check opened on the lesson's credit (the defect this case is about): close it to go on
  await d.page.keyboard.press("Escape"); await d.page.waitForTimeout(500);
  /* back to the Teacher page, where the Interval lesson is still on the keys: through the tab bar where the build shows one, else the
     drawer's "TIGA CHAT" (it opens the Teacher page with the chat sheet over it; the sheet is closed) */
  if (await d.page.$("[data-tab='teacher']")) { await d.page.click("[data-tab='teacher']"); }
  else {
    await d.page.click(".hamb"); await d.page.waitForTimeout(500);
    await d.page.evaluate(() => { const b = [...document.querySelectorAll(".drawer .draweritem")].find((x) => /TIGA CHAT/.test(x.innerText || "")); if (b) b.click(); });
    await d.page.waitForTimeout(700);
    if (await has(d.page, ".mov.open .cbtn")) await d.page.click(".mov.open .cbtn");
  }
  await d.page.waitForTimeout(900); await settle(d.page);
  const on = (await pageOf(d.page)) === "sensei" && (await count(d.page, ".nowcard-go")) === 1 && !(await count(d.page, "[data-scale-pips]"));
  if (on) { await tapSure(d.page, ".nowcard-go"); await d.page.waitForSelector(".practiceov", { timeout: 6000 }).catch(() => {}); await d.page.waitForTimeout(600); }
  ok(on && await has(d.page, ".practiceov") && !(await has(d.page, "[data-trial-invite]")) && (await uses(d.page)) === "3", "...and back on the Teacher page the Interval lesson's own drill still opens on its credit (the refusal took nothing from it)");
  ok(d.errors.length === 0, "zero page errors" + (d.errors.length ? ": " + d.errors[0] : ""));
  await d.ctx.close();
});

/* ───────── teacher: the Teacher card by the mark held ───────── */
await section("teacher", "teacher: the Teacher card of a scale by the mark its hand holds", async () => {
  // level 1 (🔦): the next step is the same scale with the lights off
  const a = await visitor({ seed: { tg_scale_prog: { "major/C": { r: { lit: 80 } } } } });
  await boot(a.page); await openScaleCard(a.page);
  ok((await tileText(a.page)).includes("Next: C Major, lights off"), "🔦 held: the tile reads \"Next: C Major, lights off\"");
  await tapTile(a.page, 2300);
  ok((await pageOf(a.page)) === "sensei" && (await a.page.getAttribute("[data-scale-pips]", "data-scale-pips")) === "1", "it opens the lesson of C Major; the card knows the mark (level 1)");
  ok((await a.page.$$eval(".sj-pip", (p) => p.map((x) => x.getAttribute("data-done")).join(""))) === "010", "\"Lights on\" is ticked with its 🔦, \"Listen\" and \"Lights off\" are not");
  ok((await count(a.page, "[data-more-tools]")) === 0 && (await count(a.page, ".recbar")) === 1, "a learner who holds a mark sees the tools without opening anything");
  if (A_MERGED) {
    ok((await text(a.page, ".nowcard-go")).includes("Lights off") && (await a.page.getAttribute(".nowcard-go", "data-scale-main")) === "off", "the main button reads \"Lights off\"");
    ok((await text(a.page, "[data-scale-first]")).includes("+20"), "...and the card names its first-time reward (+20)");
    await tapSure(a.page, ".nowcard-go"); await a.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await a.page.waitForTimeout(800);
    ok(await has(a.page, ".practiceov") && (await litKeys(a.page)) === 0, "...and starts a round with no lit key");
    await closePractice(a.page);
    ok((await text(a.page, "[data-scale-go='full']")).includes("With lights"), "the quiet link reads \"With lights\"");
    await tapSure(a.page, "[data-scale-go='full']"); await a.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await a.page.waitForTimeout(800);
    ok(await has(a.page, ".practiceov") && (await litKeys(a.page)) >= 1, "...and starts a round with a lit key");
    await closePractice(a.page);
  } else {
    block("level 1: the main button reads \"Lights off\" and starts a round with no lit key; [data-scale-go=\"full\"] starts one with a lit key", needA);
    ok((await text(a.page, ".nowcard-go")).includes("Practice") && (await count(a.page, "[data-scale-go]")) === 0, "without that engine the main button stays \"Practice\" and no lights-off link is shown");
  }
  ok(a.errors.length === 0, "zero page errors" + (a.errors.length ? ": " + a.errors[0] : ""));
  await a.ctx.close();
  // level 0: the quiet link for someone who knows the scale
  if (A_MERGED) {
    const z = await visitor();
    await boot(z.page); await openScaleCard(z.page); await tapTile(z.page, 2300);
    ok((await text(z.page, "[data-scale-go='off']")).includes("I know this one: lights off"), "level 0: [data-scale-go=\"off\"] reads \"I know this one: lights off\"");
    await tapSure(z.page, "[data-scale-go='off']"); await z.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await z.page.waitForTimeout(800);
    ok(await has(z.page, ".practiceov") && (await litKeys(z.page)) === 0, "...and starts a round with no lit key");
    ok((await uses(z.page)) === "1" && z.errors.length === 0, "...as the lesson's own drill (one use), zero page errors");
    await z.ctx.close();
  } else block("level 0: [data-scale-go=\"off\"] reads \"I know this one: lights off\" and starts a round with no lit key", needA);
  // the free keyboard (the Teacher page with no lesson on the keys) is not a lesson: its tools stay out for everyone, as before.
  // smoke-octave-stage, smoke-octave-practice-finish and smoke-guest-lesson-result start there and use the octave select at once.
  const f = await visitor({ page: "sensei" });
  await boot(f.page); await settle(f.page);
  ok((await pageOf(f.page)) === "sensei" && (await count(f.page, ".nowcard-go")) === 0, "a guest who opens the Teacher page with no lesson on the keys gets the free keyboard");
  ok((await count(f.page, "[data-more-tools]")) === 0 && (await count(f.page, ".recbar")) === 1 && (await count(f.page, ".octsel select")) === 1, "...where nothing is folded: the record bar and the octave select are out, with no mark and nothing opened");
  ok((await ls(f.page, "tg_teacher_tools_open")) === null, "...and nothing is written down for it");
  /* A recording started there keeps its controls when a lesson then reaches the keys (review 2026-12-12): "More tools" must never hide a
     running recording (its Stop and its REC dot) nor the clip it leaves (Play, the critique). */
  await tapSure(f.page, ".recbar .recbtn"); await f.page.waitForTimeout(300);
  ok((await count(f.page, ".recbar .recdot")) === 1, "Record on the free keyboard: the REC dot is on");
  await pressKey(f.page, ".sensei-scroll .pk.w", 3); await f.page.waitForTimeout(250); await pressKey(f.page, ".sensei-scroll .pk.w", 4); await f.page.waitForTimeout(250);
  await tapSure(f.page, ".senseiback"); await f.page.waitForTimeout(800);
  await openScaleCard(f.page); await tapTile(f.page, 2300);
  ok((await pageOf(f.page)) === "sensei" && (await count(f.page, "[data-scale-pips]")) === 1, "a lesson reaches the keys (C Major, from the tile) while the recording runs");
  ok((await count(f.page, ".recbar")) === 1 && (await count(f.page, ".recbar .recdot")) === 1 && /■/.test(await text(f.page, ".recbar .recbtn")) && (await count(f.page, "[data-more-tools]")) === 0, "...and the record bar stays out with ■ Stop and the REC dot: a running recording is never folded away");
  if (await f.page.$(".recbar .recbtn")) { await tapSure(f.page, ".recbar .recbtn"); await f.page.waitForTimeout(400); }   // Stop (when the bar is there to stop it from)
  ok((await count(f.page, ".recbar")) === 1 && (await count(f.page, ".recbar .recbtn.ghost")) === 1 && (await count(f.page, ".recbar .recbtn.ai")) === 1 && (await count(f.page, "[data-more-tools]")) === 0, "...after Stop, the clip's Play and critique buttons stay out too");
  ok(f.errors.length === 0, "zero page errors" + (f.errors.length ? ": " + f.errors[0] : ""));
  await f.ctx.close();
  /* A hand that already holds 🌙, the day after, opened from its key tile (review 2026-12-12). The Teacher page plays the lesson's demo as it
     opens, so a round started from it is not the later-day check ("started cold: no demo, no lit warm-up", spec section 4, step 4). The card
     must not promise that check's reward (☀️, +40); with the practice engine of this round, a lights-off pass from here earns no ☀️, says
     no "can play from memory" and pays nothing, and the cold check stays on the tile. */
  const w = await visitor({ seed: { tg_scale_prog: { "major/C": { r: { lit: 90, mem: 90, ld: "@day-1", paid: 2 } } }, tg_scale_pick_open: "1" } });
  await boot(w.page); await openScaleCard(w.page);
  ok((await page0Kind(w.page)) === "check", "🌙 held since yesterday: the tile offers the cold check, \"Keep it: C Major\"");
  if (A_MERGED) ok((await text(w.page, "[data-scale-reward]")).includes("+40"), "...which names its first-time reward (+40)");
  await pickType(w.page, "Major"); await w.page.waitForTimeout(350);
  ok(await pickKey(w.page, "C"), "the C tile of Major is there to tap");
  await w.page.waitForTimeout(2300); await settle(w.page);
  ok((await pageOf(w.page)) === "sensei" && (await w.page.getAttribute("[data-scale-pips]", "data-scale-pips")) === "2", "it opens the lesson of C Major; the card knows the mark (level 2)");
  ok((await count(w.page, "[data-scale-first]")) === 0 && !/\+40/.test(await cardText(w.page)), "the Teacher card names no first-time reward for a hand at 🌙: never the +40 of the later-day check (" + (await cardText(w.page)).slice(0, 120) + ")");
  if (A_MERGED) {
    ok((await w.page.getAttribute(".nowcard-go", "data-scale-main")) === "off", "...its main button is still \"Lights off\" (practice from memory)");
    await tapSure(w.page, ".nowcard-go"); await w.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await w.page.waitForTimeout(800);
    ok(await has(w.page, ".practiceov") && (await litKeys(w.page)) === 0, "...which starts a round with no lit key");
    ok((await count(w.page, ".practiceov [data-scale-offer='40']")) === 0, "...whose live screen promises no +40 either");
    await playWhites(w.page);
    const body = await text(w.page, ".practiceov");
    ok(await has(w.page, ".practiceov [data-prhero]") && !body.includes("Still there") && !body.includes("You can play C Major from memory"), "a lights-off pass from the Teacher page is not the later-day check: no ☀️ sentence (" + body.slice(0, 120) + ")");
    const rec = await w.page.evaluate(() => { try { return JSON.parse(localStorage.getItem("tg_scale_prog") || "{}")["major/C"].r; } catch (e) { return null; } });
    ok(!!rec && !(rec.kept >= 1) && rec.paid === 2, "...nothing is recorded as kept and nothing more is paid (kept " + (rec && rec.kept) + ", paid " + (rec && rec.paid) + ")");
    await closePractice(w.page);
    await tapSure(w.page, ".senseiback"); await w.page.waitForTimeout(800); await settle(w.page);
    if (!(await w.page.$("[data-scale-tile]"))) await openScaleCard(w.page);
    ok((await page0Kind(w.page)) === "check" && (await tileText(w.page)).includes("Keep it: C Major"), "...and the cold check is still the tile's step");
  } else block("level 2 a day later: a lights-off pass from the Teacher page earns no ☀️ and pays no +40", needA);
  ok(w.errors.length === 0, "zero page errors" + (w.errors.length ? ": " + w.errors[0] : ""));
  await w.ctx.close();
  // the next key of the path, its black key, and the other hand's own mark
  const g = await visitor({ seed: { tg_scale_prog: { "major/C": { r: { lit: 90, mem: 90, ld: "@day" } }, "major/G": { l: { lit: 80 } } } } });
  await boot(g.page); await openScaleCard(g.page);
  ok((await page0Kind(g.page)) === "new" && (await tileText(g.page)).includes("Next: G Major"), "C Major from memory: the tile reads \"Next: G Major\" (not \"Start here\")");
  await tapTile(g.page, 2300);
  const ct = await cardText(g.page);
  ok(/Major/.test(ct) && /· G\b/.test(ct) && ct.includes("Black keys: F♯."), "G Major's card says \"Black keys: F♯.\" (" + ct.slice(-60) + ")");
  ok((await g.page.getAttribute("[data-scale-pips]", "data-scale-pips")) === "0", "the right hand holds no mark in G");
  await tapSure(g.page, ".nowcard .handbtn"); await g.page.waitForTimeout(500);
  ok((await g.page.getAttribute("[data-scale-pips]", "data-scale-pips")) === "1" && (await count(g.page, ".handbtn")) === 1, "the hand button switches to the left hand, whose own mark (🔦) the card then shows");
  ok(g.errors.length === 0, "zero page errors" + (g.errors.length ? ": " + g.errors[0] : ""));
  await g.ctx.close();
});
function page0Kind(page) { return page.getAttribute("[data-scale-tile]", "data-scale-tile"); }

/* ───────── langs: Arabic (right to left), Thai, Chinese, German and the other extra languages ───────── */
await section("langs", "langs: the tile, the steps and the marks in the other languages", async () => {
  const prog = { "major/C": { r: { lit: 90, mem: 90, ld: "@day" } }, "major/G": { r: { lit: 80 }, l: { lit: 80, mem: 88, ld: "@day", kept: 1 } } };
  const waitCat = async (page) => { await page.waitForFunction(() => { const t = document.querySelector("[data-scale-tile]"); return !!t && !/Start here|Next:/.test(t.textContent || ""); }, null, { timeout: 12000 }).catch(() => {}); };
  // Arabic at 320 px
  const a = await visitor({ lang: "ar", w: 320, h: 568, seed: { tg_scale_prog: prog } });
  await boot(a.page); await openScaleCard(a.page); await waitCat(a.page);
  const at = await tileText(a.page);
  ok((await count(a.page, "[data-scale-tile]")) === 1 && /[؀-ۿ]/.test(at) && !/Next:|lights off|right hand/.test(at), "Arabic: the tile renders in Arabic (" + at + ")");
  ok((await a.page.evaluate(() => document.documentElement.dir)) === "rtl" && await noSideScroll(a.page), "Arabic: the page is right to left and has no horizontal scroll at 320 px");
  await tapSure(a.page, "[data-scale-more]"); await a.page.waitForTimeout(450);
  await shot(a.page, "ar-320-pathway-key-marks");
  const am = await a.page.evaluate(() => { const rows = [...document.querySelectorAll(".keygrid .sj-marks")]; return { n: rows.length, marks: document.querySelectorAll(".keygrid [data-scale-mark]").length, dirs: rows.map((r) => getComputedStyle(r).direction).join(","), order: rows.every((r) => r.querySelector("[data-scale-slot='l']").getBoundingClientRect().left < r.querySelector("[data-scale-slot='r']").getBoundingClientRect().left) }; });
  ok(am.n === 2 && am.marks === 3 && /^ltr(,ltr)*$/.test(am.dirs) && am.order, "Arabic: the marks render, their row has computed direction ltr (left hand on the left)");
  ok(await noSideScroll(a.page), "Arabic: no horizontal scroll with the pickers open at 320 px");
  await tapTile(a.page, 2300);
  await a.page.waitForSelector("[data-scale-pips]", { timeout: 8000 }).catch(() => {});
  await shot(a.page, "ar-320-teacher-scale-card");
  const ap = await a.page.evaluate(() => ({ pips: document.querySelectorAll(".sj-pip").length, txt: (document.querySelector("[data-scale-pips]") || {}).innerText || "", piano: document.querySelector(".piano") ? getComputedStyle(document.querySelector(".piano")).direction : "", kr: document.querySelector(".kr") ? getComputedStyle(document.querySelector(".kr")).direction : "" }));
  ok(ap.pips === 3 && /[؀-ۿ]/.test(ap.txt) && !/Listen|Lights/.test(ap.txt), "Arabic: the three steps render in Arabic (" + ap.txt.replace(/\s+/g, " ") + ")");
  ok((ap.piano === "ltr" || ap.kr === "ltr") && ap.piano !== "rtl" && ap.kr !== "rtl", "Arabic: the keyboard has computed direction ltr");
  ok(await noSideScroll(a.page), "Arabic: no horizontal scroll on the Teacher page at 320 px");
  ok(a.errors.length === 0, "Arabic: zero page errors, no React #31" + (a.errors.length ? ": " + a.errors[0] : ""));
  await a.ctx.close();
  // the tile in every other language: its own words, never the English
  const WORDS = { th: "เริ่มที่นี่: C เมเจอร์", zh: "从这里开始：C大调", de: "Starte hier: C-Dur", ja: "ここから：Cメジャー", ko: "여기서 시작: C 메이저", ru: "Начни здесь: C мажор", hi: "यहाँ से शुरू करें: C मेजर", es: "Empieza aquí: C mayor", fr: "Commence ici : C majeur" };
  for (const lang of Object.keys(WORDS)) {
    const v = await visitor({ lang });
    await boot(v.page); await openScaleCard(v.page); await waitCat(v.page);
    const t = await tileText(v.page);
    ok(t.includes(WORDS[lang]) && !/Start here|right hand|notes, up and back/.test(t), `${lang}: the tile is translated (${t})`);
    ok(!/Choose another scale/.test(await text(v.page, "[data-scale-more]")) && (await text(v.page, "[data-scale-more]")).length > 3, `${lang}: so is the fold button (${await text(v.page, "[data-scale-more]")})`);
    if (lang === "th") { await shot(v.page, "th-pathway-card01-open"); await tapTile(v.page, 2300); await v.page.waitForSelector("[data-scale-pips]", { timeout: 8000 }).catch(() => {}); await shot(v.page, "th-teacher-scale-card"); const c = await cardText(v.page); ok(c.includes("ฟัง") && c.includes("เปิดไฟ") && c.includes("ปิดไฟ") && c.includes("15 โน้ต") && c.includes("มีแต่คีย์ขาว") && (await text(v.page, "[data-more-tools]")).includes("เครื่องมือเพิ่มเติม"), "th: the Teacher card and the tools button are in Thai"); }
    ok(v.errors.length === 0, `${lang}: zero page errors, no React #31` + (v.errors.length ? ": " + v.errors[0] : ""));
    await v.ctx.close();
  }
});

/* ───────── flow: the whole journey of one scale (needs the practice engine of this round) ───────── */
await section("flow", "flow: with the lights, lights off, the next scale, and the check a day later", async () => {
  if (!A_MERGED) {
    for (const n of [
      "the lit round ends on \"You followed the lights\"; [data-prgo=\"next\"] single, \"Next: Song Practice\", above .practicefoot at 412x915 and 320x568; [data-prgo=\"scale\"] reads \"Now lights off\"",
      "a tap on it starts a round with no .pk.lit; 15 correct keys give \"You played C Major from memory, right hand\"; tg_guest_uses still \"1\"; tg_scale_prog[\"major/C\"].r.mem >= 85",
      "back on the Pathway card 01 shows \"🌙 1 from memory\", the C tile [data-scale-mark=\"2\"] in the right-hand slot, the tile \"Next: G Major\"",
      "after the 🌙 result [data-prgo=\"scale\"] reads \"Next scale: G Major\"; a tap closes the practice, opens G Major on the Teacher page, tg_guest_uses becomes \"2\"",
      "one day later the tile reads \"Keep it: C Major\"; a tap opens .practiceov directly with no key lit; a pass shows \"Still there after 1 day. You can play C Major from memory, right hand.\" and the stored level is 3",
    ]) block(n, needA);
  } else {
    for (const [w, h] of [[412, 915], [320, 568]]) {
      const { ctx, page, errors } = await visitor({ w, h });
      await boot(page); await openScaleCard(page); await tapTile(page, 2300);
      await tapSure(page, ".nowcard-go"); await page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(700);
      await playLit(page, 15);
      const body = await text(page, ".practiceov");
      ok(body.includes("You followed the lights"), `${w}x${h}: the lit round played on the lit keys ends on "You followed the lights"`);
      ok((await count(page, "[data-prgo='next']")) === 1 && (await text(page, "[data-prgo='next']")).includes("Next: Song Practice"), `${w}x${h}: [data-prgo="next"] is still single and reads "Next: Song Practice"`);
      const nx = await rect(page, "[data-prgo='next']"), ft = await rect(page, ".practicefoot");
      ok(!!nx && !!ft && nx.b <= ft.y + 1, `${w}x${h}: it lies above .practicefoot (${nx && Math.round(nx.b)} <= ${ft && Math.round(ft.y)})`);
      ok((await count(page, "[data-prgo='scale']")) === 1 && (await text(page, "[data-prgo='scale']")).includes("Now lights off"), `${w}x${h}: [data-prgo="scale"] reads "Now lights off"`);
      if (w !== 412) { ok(errors.length === 0, `${w}x${h}: zero page errors` + (errors.length ? ": " + errors[0] : "")); await ctx.close(); continue; }
      await shot(page, "en-flow-lit-result");
      // lights off
      await tapSure(page, "[data-prgo='scale']"); await page.waitForTimeout(900);
      ok(await has(page, ".practiceov") && !(await page.$(".practiceov [data-prhero]")) && (await litKeys(page)) === 0, "a tap on it starts a round with no .pk.lit");
      await playWhites(page);
      await shot(page, "en-flow-mem-result");
      ok((await text(page, ".practiceov")).includes("You played C Major from memory, right hand"), "15 correct keys give \"You played C Major from memory, right hand\"");
      ok((await uses(page)) === "1", "tg_guest_uses is still \"1\"");
      const mem = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem("tg_scale_prog") || "{}")["major/C"].r.mem; } catch (e) { return -1; } });
      ok(mem >= 85, "tg_scale_prog[\"major/C\"].r.mem is 85 or more (" + mem + ")");
      ok((await text(page, "[data-prgo='scale']")).includes("Next scale: G Major"), "after the 🌙 result [data-prgo=\"scale\"] reads \"Next scale: G Major\"");
      // the next scale from the result
      await tapSure(page, "[data-prgo='scale']"); await page.waitForTimeout(2300); await settle(page);
      const ct = await cardText(page);
      ok(!(await has(page, ".practiceov")) && (await pageOf(page)) === "sensei" && /Major/.test(ct) && /· G\b/.test(ct), "a tap closes the practice and opens G Major on the Teacher page");
      ok((await uses(page)) === "2", "tg_guest_uses becomes \"2\"");
      // back on the Pathway
      await tapSure(page, ".senseiback"); await page.waitForTimeout(900); await settle(page);
      ok((await text(page, "#pcard-scale [data-scale-count]")).includes("🌙 1 from memory"), "back on the Pathway, card 01 shows \"🌙 1 from memory\"");
      ok((await tileText(page)).includes("Next: G Major"), "the tile now reads \"Next: G Major\"");
      const cMark = await page.evaluate(() => { const t = [...document.querySelectorAll(".keygrid .keybtn")].find((x) => (x.innerText || "").split("\n").map((s) => s.trim()).includes("C")); const e = t && t.querySelector("[data-scale-slot='r'] [data-scale-mark]"); return e ? e.getAttribute("data-scale-mark") : null; });
      ok(cMark === "2", "card 01, Major: [data-scale-mark=\"2\"] in the right-hand slot of the C tile");
      const prog = await ls(page, "tg_scale_prog");
      ok(errors.length === 0, "zero page errors in the journey" + (errors.length ? ": " + errors[0] : ""));
      await ctx.close();
      // one day later, the same browser (its progress carried over, its clock a day ahead)
      const later = await visitor({ clockDays: 1, uses: 2, seed: { tg_scale_prog: prog || "{}" } });
      await boot(later.page); await openScaleCard(later.page);
      ok((await page0Kind(later.page)) === "check" && (await tileText(later.page)).includes("Keep it: C Major"), "the browser clock one day later: the tile reads \"Keep it: C Major\"");
      const seen = []; const iv = setInterval(() => { pageOf(later.page).then((p) => seen.push(p)).catch(() => {}); }, 120);
      await later.page.click("[data-scale-tile]"); await later.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await later.page.waitForTimeout(900);
      clearInterval(iv);
      ok(await has(later.page, ".practiceov") && !seen.includes("sensei") && (await litKeys(later.page)) === 0, "a tap opens .practiceov directly: the page never becomes \"sensei\" and no key is lit");
      await playWhites(later.page);
      await shot(later.page, "en-flow-kept-result");
      ok((await text(later.page, ".practiceov")).includes("Still there after 1 day. You can play C Major from memory, right hand."), "a pass shows \"Still there after 1 day. You can play C Major from memory, right hand.\"");
      const kept = await later.page.evaluate(() => { try { return JSON.parse(localStorage.getItem("tg_scale_prog") || "{}")["major/C"].r.kept; } catch (e) { return -1; } });
      ok(kept >= 1, "the stored level is 3 (kept " + kept + ")");
      ok(later.errors.length === 0, "zero page errors a day later" + (later.errors.length ? ": " + later.errors[0] : ""));
      await later.ctx.close();
    }
  }
});

/* ───────── mentor: the Daily Mentor's buttons reach the same glue (needs the Mentor cards of this round) ───────── */
await section("mentor", "mentor: the Daily Mentor's \"Play it from memory\" and \"Start\" (the scale_step route)", async () => {
  /* a learner with a little graded practice and no miss (so the Mentor has no mission of its own), and a scale played from memory */
  const log = [{ t: "@now-7200000", d: "@date", k: "song", id: "twinkle", ok: 12, miss: 0, sec: 60 }, { t: "@now-7100000", d: "@date", k: "song", id: "mary", ok: 10, miss: 0, sec: 60 }];
  const probe = await visitor({ page: "coach", seed: { tg_act_log: log, tg_scale_prog: { "major/C": { r: { lit: 93, mem: 93, ld: "@day-2" } } } } });
  await boot(probe.page); await settle(probe.page);
  const tapBtn = async (page, re) => page.evaluate((src) => { const re = new RegExp(src); const b = [...document.querySelectorAll("button")].find((x) => re.test((x.innerText || "").replace(/\s+/g, " "))); if (b) b.click(); return !!b; }, re.source);
  const C_MERGED = C_FORCED;   // read from the build's files (above): a Mentor that stops showing its button is then a FAIL, not a skip
  if (!C_MERGED) {
    block("the Mentor's \"Play it from memory\" button (a seeded check) opens the practice with the lights off for that scale and hand", needC);
    block("the Mentor's \"Start\" button (a seeded new step) opens the Teacher page of that scale", needC);
  } else {
    ok(await tapBtn(probe.page, /Play it from memory/), "the Mentor shows \"Play it from memory\" for the seeded check");
    await probe.page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {}); await probe.page.waitForTimeout(900);
    ok(await has(probe.page, ".practiceov") && /Major/.test(await text(probe.page, ".practicehtitle")) && /\bC\b/.test(await text(probe.page, ".practicehtitle")) && /Right/i.test(await text(probe.page, ".practiceov .handbtn")), "it opens the practice of C Major, right hand");
    if (A_MERGED) ok((await litKeys(probe.page)) === 0, "...with the lights off"); else block("...with the lights off", needA);
    ok(probe.errors.length === 0, "zero page errors" + (probe.errors.length ? ": " + probe.errors[0] : ""));
    const s = await visitor({ page: "coach", seed: { tg_act_log: log, tg_scale_prog: { "major/C": { r: { lit: 93, mem: 93, ld: "@day" } } } } });
    await boot(s.page); await settle(s.page);
    ok(await tapBtn(s.page, /^▶? ?Start$/), "the Mentor shows \"Start\" for the next step of the path (G Major)");
    await s.page.waitForTimeout(2300); await settle(s.page);
    const ct = await cardText(s.page);
    ok((await pageOf(s.page)) === "sensei" && /Major/.test(ct) && /· G\b/.test(ct), "it opens the Teacher page of G Major (" + ct.slice(0, 60) + ")");
    ok(s.errors.length === 0, "zero page errors" + (s.errors.length ? ": " + s.errors[0] : ""));
    await s.ctx.close();
  }
  await probe.ctx.close();
});

await browser.close(); server.close();
console.log(`\n${pass} passed, ${fails.length} failed, ${blocked.length} blocked`);
if (blocked.length) console.log("blocked (not counted as passes):\n - " + blocked.join("\n - "));
if (fails.length) console.log("failed:\n - " + fails.join("\n - "));
process.exit(fails.length ? 1 : 0);
