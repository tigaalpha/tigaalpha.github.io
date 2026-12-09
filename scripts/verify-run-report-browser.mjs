/* Play Along result screen: the "do this next" card, in the built app.

   Bots finish real runs in dist/ (a headless phone-sized Chromium, 412x800, a guest on the default path with
   tg_guest_unlimited only, Supabase blocked) and the script reads what a player would see:

     sloppy   one part of the song skipped: the card names those BARS with the run's numbers, the bar strip is
              drawn, and tapping the card's button really starts a drill on those bars (th and en)
     clean    every note on time: praise and a stretch goal, never an invented weak spot; its button starts
              the both-hands run it names
     both     both hands, the left hand skipped half the time: the two hands are shown with their numbers
     late     every note 90 ms late: said honestly, the learned device delay absorbs a steady delay, so no
              timing line is expected (see play-along-report.ts)

     npm run build && node scripts/verify-run-report-browser.mjs
     OUT=<dir> for the screenshots (result-*.png), ONLY=sloppy,clean for a subset.

   It exits 1 with "this check did NOT run" when Playwright / Chromium are missing: that is not a pass. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";

let pwm;
try { pwm = await import("playwright"); } catch (e) {
  try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); }
  catch (e2) { console.error("this check did NOT run: Playwright is not installed."); process.exit(1); }
}
const pw = pwm.chromium ? pwm : pwm.default;
const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const ROOT = path.resolve(process.env.DIST || "dist");
if (!fs.existsSync(path.join(ROOT, "index.html"))) { console.error("this check did NOT run: dist/index.html is missing (npm run build)."); process.exit(1); }
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".mp3": "audio/mpeg" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  let fp = path.join(ROOT, u === "/" ? "/index.html" : u);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
  res.end(fs.readFileSync(fp));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const OUT = process.env.OUT || path.resolve("node_modules/.cache/pa-report");
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
const rec = (name, ok, detail) => { if (ok) pass++; else fail++; console.log((ok ? "PASS " : "FAIL ") + name + " — " + detail); };
let b;
try { b = await pw.chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: ["--autoplay-policy=no-user-gesture-required"] }); }
catch (e) { console.error("this check did NOT run: Chromium could not start (" + String(e && e.message).slice(0, 120) + ")."); process.exit(1); }

async function session({ lang = "en" } = {}) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  await ctx.addInitScript(({ lang }) => {
    sessionStorage.setItem("tiga_page", "studio");
    localStorage.setItem("tg_guest_profile", JSON.stringify({ name: "Tester", lang, age: "adult", level: "beginner", exp: 5000 }));
    localStorage.setItem("tg_lang", lang); localStorage.setItem("tg_orient_hint_seen", "1"); localStorage.setItem("tg_3d_tier", "0");
    localStorage.setItem("tg_edu_seen", '{"firstCoins":1,"chest":1,"pet":1,"shop":1,"rich":1,"shopIntro":1}');
    localStorage.setItem("tg_pa_testhook", "1");
    localStorage.setItem("tg_guest_unlimited", "1");   // the only door: these bots start several songs as a guest
    if (!localStorage.getItem("tg_pa_intro")) localStorage.setItem("tg_pa_intro", "1");
    if (!localStorage.getItem("tg_pa_kind")) localStorage.setItem("tg_pa_kind", "0");
    const gi = Storage.prototype.getItem, si = Storage.prototype.setItem;
    Storage.prototype.getItem = function (k) { return k === "tg_guest_ms" ? "0" : gi.call(this, k); };
    Storage.prototype.setItem = function (k, v) { if (k === "tg_guest_ms") return; return si.call(this, k, v); };
    try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
    try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
  }, { lang });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message.slice(0, 200)));
  await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2500);
  for (let i = 0; i < 3; i++) { const x = await p.$(".atpopup button"); if (!x) break; await x.click().catch(() => {}); await p.waitForTimeout(400); }
  return { ctx, p, errs };
}
const TWINKLE = { en: "Twinkle Twinkle", th: "ดาวน้อยกะพริบแสง" };   // the card's name in the app's language (songs-data.ts)
async function openSong(p, name) {
  await (await p.$$(".songcard"))[0].click(); await p.waitForTimeout(1200);
  const cards = await p.$$(".songgrid .songcard");
  for (const c of cards) { const nm = await c.$(".songcard-nm"); if (nm && ((await nm.textContent()) || "").trim() === name) { await c.click(); await p.waitForTimeout(900); return true; } }
  for (const c of cards) { if (((await c.textContent()) || "").includes(name)) { await c.click(); await p.waitForTimeout(900); return true; } }
  return false;
}
const start = async (p) => { await p.click(".songready .songbtn.go"); await p.waitForTimeout(300); };
/* presses each note at its time + offset; `skip` is the source of a function (note, index) => true to leave it out */
async function bot(p, { offset = 0, skip = "() => false" } = {}) {
  await p.evaluate(({ offset, skip }) => {
    const T = window.__paTest, skipFn = eval("(" + skip + ")");
    if (window.__botStop) window.__botStop();
    const last = {};
    let raf;
    const tick = () => {
      const now = T.now();
      if (now != null) {
        const notes = T.notes();
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i];
          if (n.skip || n.hit || n.missed || skipFn(n, i)) continue;
          const due = n.t + T.lead + offset, rt = performance.now();
          if (now >= due && now < due + 0.12 && !(last[i] != null && rt - last[i] < 300)) { last[i] = rt; T.press(n.note); }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.__botStop = () => cancelAnimationFrame(raf);
  }, { offset, skip });
}
const stopBot = (p) => p.evaluate(() => window.__botStop && window.__botStop()).catch(() => {});
const waitResult = async (p, ms = 120000) => { await p.waitForSelector(".pl-result", { timeout: ms }); await p.waitForTimeout(3200); };   // the stars and the count-up have landed
const card = (p) => p.evaluate(() => {
  const q = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  const btn = document.querySelector(".pl-do-btn"), again = document.querySelector(".pl-again");
  return {
    kind: (document.querySelector(".pl-coach") || { dataset: {} }).dataset.next || null,
    cards: document.querySelectorAll(".pl-do").length, head: q(".pl-do-hd"), title: q(".pl-do-title"), why: q(".pl-do-why"), button: q(".pl-do-btn"),
    bars: document.querySelectorAll(".pl-bar").length, bad: document.querySelectorAll(".pl-bar.bad").length, ok: document.querySelectorAll(".pl-bar.ok").length,
    hands: q('[data-rep="hands"]'), timing: q('[data-rep="timing"]'), compare: q('[data-rep="compare"]'),
    btnBottom: btn ? Math.round(btn.getBoundingClientRect().bottom) : null, againBottom: again ? Math.round(again.getBoundingClientRect().bottom) : null,
    raw: /\[object Object\]|undefined|NaN|\{\d\}/.test((document.querySelector(".pl-result") || { innerText: "" }).innerText),
    acc: q(".pl-res-acc"),
  };
});
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name) });

/* ── sloppy: one part skipped, in English and in Thai ── */
for (const lang of ["en", "th"]) {
  if (!want("sloppy")) break;
  const s = await session({ lang });
  await openSong(s.p, TWINKLE[lang]); await start(s.p);
  await bot(s.p, { skip: "(n) => n.t >= 10 && n.t <= 14" });
  await waitResult(s.p); await stopBot(s.p);
  const c = await card(s.p);
  await shot(s.p, `result-sloppy-${lang}.png`);
  const m = /(\d+)(?:-(\d+))?/.exec(c.title || "");
  const from = m ? +m[1] : null, to = m ? +(m[2] || m[1]) : null;
  rec(`sloppy-${lang}-card`, c.cards === 1 && c.kind === "bars" && !!c.title && !!c.why && !!c.button && from != null && !c.raw, JSON.stringify({ kind: c.kind, title: c.title, why: c.why, button: c.button, acc: c.acc }));
  rec(`sloppy-${lang}-numbers`, / \d+ /.test(" " + (c.why || "") + " ") && (lang === "en" ? /^Bars? \d+(-\d+)?: missed \d+ of \d+ notes$/.test(c.why || "") : /^ห้องที่ \d+(-\d+)?: พลาด \d+ จาก \d+ โน้ต$/.test(c.why || "")), c.why);
  rec(`sloppy-${lang}-strip`, c.bars >= 8 && c.bad >= 1 && c.ok >= 4, `cells ${c.bars} · red ${c.bad} · green ${c.ok}`);
  rec(`sloppy-${lang}-on-screen`, c.btnBottom != null && c.btnBottom <= 800 && c.againBottom != null && c.againBottom <= 800, `card button bottom ${c.btnBottom} · Play again bottom ${c.againBottom} (screen 800)`);
  // tap the card's button: a drill really starts, on those bars
  await s.p.click(".pl-do-btn"); await s.p.waitForTimeout(700);
  const d = await s.p.evaluate(() => {
    const T = window.__paTest, dr = T.drill();
    const ns = T.notes().filter(n => !n.skip).map(n => n.t);
    const hud = document.querySelector(".pl-drillhud");
    return { drill: dr, n: ns.length, t0: Math.min(...ns), t1: Math.max(...ns), hud: hud ? hud.innerText.replace(/\s+/g, " ") : null, tempo: T.tempo() };
  });
  // Twinkle: 100 bpm, 4/4, no pickup: a bar is 2.4 s
  const barOf = (t) => Math.floor(t / 2.4 + 1e-6) + 1;
  rec(`sloppy-${lang}-drill-starts`, !!d.drill && d.n >= 4 && barOf(d.t0) === from && barOf(d.t1) === to && d.tempo === 0.75,
    `drill ${JSON.stringify(d.drill)} · ${d.n} notes in bars ${barOf(d.t0)}-${barOf(d.t1)} (card said ${from}-${to}) · tempo ${d.tempo}`);
  rec(`sloppy-${lang}-drill-hud-bars`, !!d.hud && (lang === "en" ? /Bars? \d/.test(d.hud) : /ห้องที่ \d/.test(d.hud)) && !/\d:\d\d/.test(d.hud), d.hud);
  if (lang === "en") {
    // play the drill to the end: it clears, the same bars are not offered again, and the outcome is logged
    await bot(s.p);
    await s.p.waitForFunction(() => !window.__paTest.drill() && !!document.querySelector(".pl-result"), null, { timeout: 90000 }).catch(() => {});
    await stopBot(s.p); await s.p.waitForTimeout(1200);
    const c2 = await card(s.p);
    const fx = await s.p.evaluate(() => { try { return JSON.parse(localStorage.getItem("tg_plan_fx") || "[]"); } catch (e) { return []; } });
    await shot(s.p, "result-after-drill-en.png");
    rec("sloppy-en-drill-cleared", c2.cards === 1 && c2.kind === "retry" && !(await s.p.$(".pl-drillbtn")) && c2.bars === c.bars, JSON.stringify({ kind: c2.kind, title: c2.title, why: c2.why }));
    const row = fx.find(r => r.method === "bar-drill");
    rec("sloppy-en-drill-logged", !!row && row.before < row.after && row.after === 100, JSON.stringify(row || null));
    // one more run, clean: the comparison with the last run appears
    await s.p.click(".pl-again"); await bot(s.p); await waitResult(s.p); await stopBot(s.p);
    const c3 = await card(s.p);
    await shot(s.p, "result-compare-en.png");
    rec("sloppy-en-compare", /^📈 ?Last time \d+% · this time \d+%/.test(c3.compare || "") && /Bars? \d+(-\d+)?: missed \d+ last time · 0 this time/.test(c3.compare || ""), String(c3.compare));
  } else {
    await s.p.click(".pl-drillstop").catch(() => {}); await s.p.waitForTimeout(800);
    rec("sloppy-th-back-on-result", !!(await s.p.$(".pl-result")) && !!(await s.p.$(".pl-do-btn")), "stopping the drill returns to the same result");
  }
  rec(`sloppy-${lang}-no-errors`, s.errs.length === 0, s.errs.join(" | ") || "0 page errors");
  await s.ctx.close();
}

/* ── clean: praise and a real stretch goal ── */
if (want("clean")) {
  const s = await session({ lang: "en" });
  await openSong(s.p, TWINKLE.en); await start(s.p); await bot(s.p);
  await waitResult(s.p); await stopBot(s.p);
  const c = await card(s.p);
  await shot(s.p, "result-clean-en.png");
  rec("clean-card", c.cards === 1 && c.kind === "stretch" && /^Great!/.test(c.title || "") && /You hit \d+ of \d+ notes/.test(c.why || "") && !c.raw, JSON.stringify({ title: c.title, why: c.why, button: c.button, acc: c.acc }));
  rec("clean-no-invented-weakness", c.bad === 0 && c.timing === null && c.hands === null, `red cells ${c.bad} · timing ${c.timing} · hands ${c.hands}`);
  await s.p.click(".pl-do-btn"); await s.p.waitForTimeout(1500);
  const hands = await s.p.evaluate(() => { const ns = window.__paTest.notes(); return { left: ns.filter(n => n.hand === "left").length, right: ns.filter(n => n.hand === "right").length, running: window.__paTest.now() != null }; });
  rec("clean-button-starts-both-hands", hands.running && hands.left > 0 && hands.right > 0, JSON.stringify(hands));
  rec("clean-no-errors", s.errs.length === 0, s.errs.join(" | ") || "0 page errors");
  await s.ctx.close();
}

/* ── both hands, the left hand skipped half the time ── */
if (want("both")) {
  const s = await session({ lang: "th" });
  await openSong(s.p, TWINKLE.th);
  const hb = await s.p.$$(".songhandbtn");
  if (hb.length >= 3) await hb[hb.length - 1].click();
  await s.p.waitForTimeout(500); await start(s.p);
  const mode = await s.p.evaluate(() => { const ns = window.__paTest.notes(); return { left: ns.filter(n => n.hand === "left").length, right: ns.filter(n => n.hand === "right").length }; });
  await bot(s.p, { skip: "(n, i) => n.hand === 'left' && i % 2 === 0" });
  await waitResult(s.p); await stopBot(s.p);
  const c = await card(s.p);
  await shot(s.p, "result-both-th.png");
  rec("both-run-has-two-hands", mode.left >= 8 && mode.right >= 8, JSON.stringify(mode));
  rec("both-card", c.cards === 1 && !!c.title && !!c.why && !c.raw, JSON.stringify({ kind: c.kind, title: c.title, why: c.why, button: c.button, acc: c.acc }));
  // both hands are shown once: in the card's own "why" when the card is about the hand, else on the line under the strip
  rec("both-hands-shown-once", c.kind === "hand" ? /^มือขวา \d+% · มือซ้าย \d+%$/.test(c.why || "") && c.hands === null : /มือขวา \d+% · มือซ้าย \d+%/.test(c.hands || ""), `why ${c.why} · line ${c.hands}`);
  if (c.kind === "hand") {
    await s.p.click(".pl-do-btn"); await s.p.waitForTimeout(1500);
    const after = await s.p.evaluate(() => { const ns = window.__paTest.notes(); return { left: ns.filter(n => n.hand === "left").length, right: ns.filter(n => n.hand === "right").length, running: window.__paTest.now() != null }; });
    rec("both-button-starts-left-hand-alone", after.running && after.left > 0 && after.right === 0, JSON.stringify(after));
  } else rec("both-button-starts-left-hand-alone", true, "not applicable: the card chose " + c.kind);
  rec("both-no-errors", s.errs.length === 0, s.errs.join(" | ") || "0 page errors");
  await s.ctx.close();
}

/* ── every note 90 ms late: what the screen honestly says ── */
if (want("late")) {
  const s = await session({ lang: "en" });
  await openSong(s.p, TWINKLE.en); await start(s.p); await bot(s.p, { offset: 0.09 });
  await waitResult(s.p); await stopBot(s.p);
  const c = await card(s.p);
  const cal = await s.p.evaluate(() => window.__paTest.calib());
  await shot(s.p, "result-late-en.png");
  rec("late-card-is-one-action", c.cards === 1 && !!c.title && !c.raw, JSON.stringify({ kind: c.kind, title: c.title, why: c.why, timing: c.timing, learnedDelay: cal.tap }));
  rec("late-steady-delay-is-absorbed", cal.tap > 0.05 ? c.timing === null || /late/.test(c.timing) : true, `learned tap delay ${cal.tap} s · timing line ${c.timing}`);
  await s.ctx.close();
}

await b.close(); server.close();
console.log("\n" + pass + " PASS, " + fail + " FAIL · screenshots in " + OUT);
process.exit(fail ? 1 : 0);
