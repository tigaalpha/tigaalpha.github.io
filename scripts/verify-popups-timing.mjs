#!/usr/bin/env node
/* verify-popups-timing.mjs — the two pop-ups the owner reported on 2026-12-12 come up at the right place and time.

   (1) "The Auto Teaching card likes to appear at the wrong place and time. It must NOT appear while someone is using a
       learning feature; it should appear AFTER the learning."
   (2) "Level up: it levels up and then stays stuck there, so people cannot press on; or it levels up while they are
       playing Play Along. Show it only for a moment and cut straight back so they can keep playing."

   Headless Chromium on dist/ (DIST=<dir> tests another build), Supabase answered locally, nothing written anywhere.
   Every section but `card` walks the DEFAULT path (no switch that changes which branch runs): what is seeded is data a
   learner can have (EXP a few points under a level, a streak of two days, the tip interval in the profile).

     run       a guest 10 EXP under level 2 plays a Play Along drill: the combo mark in the MIDDLE of the run pays the EXP
               that levels them up. The song clock keeps running, what comes up is a small line (not a card), it takes no
               input, covers no key and no falling note, and is gone within 2.5 s; a real finger on the lit key while it
               shows is judged. Then the result screen: the level-up of the end-of-run rewards is not a card over it and
               "Play again" is under the finger at once.
     lesson    a new guest opens the first lesson from the Pathway: the "First Step" badge must not cover the Teacher page
               while the demo plays.
     card      (test door window.__tgTest.gainExp, tg_test_hook) a level-up on the Pathway: the large card, gone by itself
               within 2.5 s; Share does not strand it; two level-ups at once show once; a key closes it; a tap closes it
               and the page under it works at once.
     badge     a stubbed member whose streak reaches 3 days today: the badge card on arrival closes by itself within
               2.5 s, and still goes away after its Share button is tapped (the cause found: Share cleared the closing
               timer and never set it again).
     teacher   a tip comes due on the Teacher page while keys are being played: nothing appears there, even idle; at the
               Pathway it appears once, about a second after arriving, and no second one follows it.
     practice  a low Practice result makes a tip due: nothing over the result screen, nothing on the Teacher page behind
               it, then once at the Pathway.
     race      the tip is being written (a slow model call) when the learner opens a lesson: it must not land on the
               lesson; it is kept and shown at the Pathway, written once.

     npm run build && node scripts/verify-popups-timing.mjs
     ONLY=run,card node scripts/verify-popups-timing.mjs
     DIST=/some/older/build node scripts/verify-popups-timing.mjs      # the build before the fix fails this file

   Honest limits: headless only. It cannot feel a phone, hear the level-up sound, or open a real share sheet (Chromium
   here has no navigator.share, so Share takes the download branch). A build without the test door fails `card` because
   the checks cannot run, not because they were seen to fail; the other sections fail on what the page really does.
   Exits 1 with "did NOT run" when Playwright, Chromium or dist/ is missing: that is not a pass. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium; for (const m of ["playwright", "/opt/node22/lib/node_modules/playwright", "/usr/lib/node_modules/playwright"]) { try { chromium = require(m).chromium; break; } catch (e) {} }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = process.env.DIST ? path.resolve(process.env.DIST) : path.join(ROOT, "dist");
if (!chromium || !fs.existsSync(path.join(DIST, "index.html"))) { console.error("this check did NOT run: Playwright / Chromium or " + DIST + "/index.html is missing (npm run build first)"); process.exit(1); }
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const OUT = process.env.OUT || path.join(ROOT, "node_modules/.cache/popups-timing");
fs.mkdirSync(OUT, { recursive: true });

let pass = 0, fail = 0;
const rec = (name, ok, detail) => { if (ok) pass++; else fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail != null && detail !== "" ? " — " + detail : "")); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".mp3": "audio/mpeg" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  let fp = path.join(DIST, u === "/" ? "/index.html" : u);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
  if (!fp.startsWith(DIST) || !fs.existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
  res.end(fs.readFileSync(fp));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined, args: ["--autoplay-policy=no-user-gesture-required"] });

const GONE_MS = 2500;      // "only for a moment": a celebration is off the screen within this
const EDU_SEEN = '{"firstCoins":1,"chest":1,"pet":1,"shop":1,"rich":1,"shopIntro":1}';   // the one-time game tips are another family of pop-up: seen already
const REF = "gsaqgbracxnucdmtmcxz", UID = "00000000-0000-4000-8000-000000000001";
/* what the model "answers" when a tip is written: specific enough to pass the app's own validation of a tip */
const TIP = { weakness: "The way down in C major slips at the thumb", steps: ["Play the C major scale down with the right hand, slowly", "Open Twinkle Twinkle in Play Along at 70% speed"], feature: "pathway" };

/* In the page, before the app boots: a log of what dropped over the page and when (a MutationObserver; nothing is
   changed). k = which pop-ups are up; the rest is where the learner was at that moment. */
function recorder() {
  window.__pop = []; const t0 = performance.now(); window.__pop0 = t0;
  const txt = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 48) : "");
  const onTop = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && (top === e || e.contains(top)); };
  const look = () => {
    const tip = document.querySelector(".atpopup"), card = document.querySelector(".lvup"), line = document.querySelector(".lvmini");
    const k = (tip ? "tip " : "") + (card ? "card " : "") + (line ? "line " : "") + "|" + txt(card || line);
    const last = window.__pop[window.__pop.length - 1];
    if (last && last.k === k) return;
    window.__pop.push({
      t: Math.round(performance.now() - t0), k, tip: !!tip, card: !!card, line: !!line, text: txt(card || line), tipText: tip ? txt(tip.querySelector(".atpopup-weak")) : "",
      page: sessionStorage.getItem("tiga_page"), practice: !!document.querySelector(".practiceov"), song: !!document.querySelector(".songov"),
      result: !!document.querySelector(".presultwrap, .pl-result"), again: onTop(".pl-again"),
      clock: (window.__paTest && window.__paTest.now) ? window.__paTest.now() : null,
    });
  };
  const arm = () => { try { new MutationObserver(look).observe(document.documentElement, { childList: true, subtree: true }); look(); } catch (e) {} };
  if (document.documentElement) arm(); else document.addEventListener("DOMContentLoaded", arm);
  try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
  try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
}
const pops = (p) => p.evaluate(() => window.__pop.slice());
const nowT = (p) => p.evaluate(() => Math.round(performance.now() - window.__pop0));   // the recorder's clock
/* the stretches of time one kind of pop-up was up: [{ from, to (null = still up), text, ...where it appeared }] */
function spans(log, kind) {
  const out = []; let cur = null;
  for (const e of log) {
    if (e[kind] && !cur) { cur = { ...e, from: e.t, to: null }; out.push(cur); }
    else if (e[kind] && cur && kind !== "tip" && e.text !== cur.text) { cur.to = e.t; cur = { ...e, from: e.t, to: null }; out.push(cur); }
    else if (!e[kind] && cur) { cur.to = e.t; cur = null; }
  }
  return out;
}
const celebrations = (log) => [...spans(log, "card").map(s => ({ ...s, shape: "card" })), ...spans(log, "line").map(s => ({ ...s, shape: "line" }))].sort((a, b) => a.from - b.from);
const lasted = (s) => (s.to == null ? null : s.to - s.from);

/* A guest: no account. `exp` and the language are the only things this visitor "has". */
async function guest({ exp = 0, page = "pathway", w = 412, h = 915 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "en-US" });
  await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  await ctx.addInitScript(({ exp, page, edu }) => {
    if (!localStorage.getItem("__seeded")) {
      localStorage.setItem("__seeded", "1");
      if (page) sessionStorage.setItem("tiga_page", page);
      localStorage.setItem("tg_guest_profile", JSON.stringify({ name: "Tester", lang: "en", age: "adult", level: "beginner", exp }));
      localStorage.setItem("tg_lang", "en"); localStorage.setItem("tg_orient_hint_seen", "1"); localStorage.setItem("tg_3d_tier", "0");
      localStorage.setItem("tg_pa_testhook", "1"); localStorage.setItem("tg_test_hook", "1");     // the doors that let a bot read the song clock and press keys, and raise a reward at will (section card only)
      localStorage.setItem("tg_pa_intro", "1"); localStorage.setItem("tg_pa_kind", "0"); localStorage.setItem("tg_pa_metro", "0");
      localStorage.setItem("tg_edu_seen", edu);
    }
  }, { exp, page, edu: EDU_SEEN });
  await ctx.addInitScript(recorder);
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
  await p.goto(BASE, { waitUntil: "load" }); await p.waitForSelector(".hdr", { timeout: 45000 }); await p.waitForTimeout(2200);
  return { ctx, p, errs };
}
/* A stubbed MEMBER: a Supabase session in localStorage, every Supabase call answered here. `prof` overrides the profile
   row (the tip interval, the streak); `chatDelay` makes the model slow. */
async function member({ page = "pathway", prof = {}, chatDelay = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "en-US" });
  const state = { tips: [], t0: Date.now() };
  const today = new Date(); const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const profile = { id: UID, name: "Tester", full_name: "Tester", onboarded: true, lang: "en", exp: 400, coins: 50, gems: 0, is_admin: false, admin_tier: 0, banned: false, created_at: "2025-01-01T00:00:00Z", plan: "premium", plan_until: "2099-01-01T00:00:00Z", last_active: ymd(today), streak: 1, ...prof };
  await ctx.route(/supabase\.co/, async (r) => {
    const req = r.request(), url = req.url();
    if (/\/functions\/v1\/piano-chat/.test(url)) {
      let body = {}; try { body = req.postDataJSON() || {}; } catch (e) {}
      const mine = body.feature === "coach-tip" ? { at: Date.now(), done: null } : null;
      if (mine) { state.tips.push(mine); if (chatDelay) await sleep(chatDelay); mine.done = Date.now(); }
      return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ text: JSON.stringify(TIP) }) }).catch(() => {});
    }
    if (/\/functions\/v1\/piano-jev/.test(url)) return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: false, reason: "disabled" }) });
    if (/\/functions\/v1\//.test(url)) return r.fulfill({ status: 500, contentType: "application/json", body: "{}" });
    if (/\/rest\/v1\/profiles/.test(url) && req.method() === "GET") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(profile) });
    if (/\/auth\/v1\//.test(url)) return r.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    return r.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
  await ctx.addInitScript(({ ref, uid, page, edu }) => {
    try {
      if (!localStorage.getItem("__seeded")) {
        localStorage.setItem("__seeded", "1");
        if (page) sessionStorage.setItem("tiga_page", page);
        localStorage.setItem("tg_lang", "en"); localStorage.setItem("tg_orient_hint_seen", "1"); localStorage.setItem("tg_3d_tier", "0");
        localStorage.setItem("tg_pa_intro", "1"); localStorage.setItem("tg_permprimed", "1"); localStorage.setItem("tg_push_primed", "1"); localStorage.setItem("tg_welcomed", "1");
        localStorage.setItem("tg_edu_seen", edu);
        localStorage.setItem("tg_plan", "premium"); localStorage.setItem("tg_premium", "1"); localStorage.setItem("tg_paid_activated", "1");
        localStorage.setItem(`sb-${ref}-auth-token`, JSON.stringify({ access_token: "stub.access.token", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "stub-refresh", user: { id: uid, aud: "authenticated", role: "authenticated", email: "tester@example.com", app_metadata: {}, user_metadata: {}, created_at: "2025-01-01T00:00:00Z" } }));
        localStorage.setItem("tg_sync_owner", uid);
      }
    } catch (e) {}
  }, { ref: REF, uid: UID, page, edu: EDU_SEEN });
  await ctx.addInitScript(recorder);
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
  await p.goto(BASE, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".hdr", { timeout: 45000 });
  return { ctx, p, errs, state };
}
const pageOf = (p) => p.evaluate(() => sessionStorage.getItem("tiga_page"));
const box = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, sel);
/* a key of a piano, pressed the way the on-screen keyboard is pressed (a pointer down and up on the key) */
const pressKey = (p, sel, pick = 0) => p.evaluate(({ sel, pick }) => { const ks = document.querySelectorAll(sel); const k = ks[pick === "any" ? Math.floor(Math.random() * ks.length) : pick]; if (!k) return false; k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, pressure: 0.5 })); window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); k.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); return true; }, { sel, pick });
/* a tip card that is up is closed the way a learner closes it (a build that shows one where it must not would otherwise block every later step) */
async function closeTips(p) { for (let i = 0; i < 4; i++) { const x = await p.$(".atpopup .atpopup-x"); if (!x) break; await x.click().catch(() => {}); await p.waitForTimeout(350); } }
/* to the Pathway through the drawer; returns the page clock at the moment of arriving */
async function toPathway(p) {
  await closeTips(p);
  await p.click(".hamb", { timeout: 8000 }); await p.waitForTimeout(450);
  await p.click(".drawer-brand", { timeout: 8000 });
  await p.waitForFunction(() => sessionStorage.getItem("tiga_page") === "pathway" && !!document.querySelector(".pathpage"), null, { timeout: 8000 });
  return nowT(p);
}
/* the first lesson of the Pathway: card 01 (scales) -> major -> C. Lands on the Teacher page with the demo playing. */
async function openLesson(p) {
  await p.click("#pcard-scale"); await p.waitForTimeout(450);
  await (await p.$$(".keypanel button"))[0].click(); await p.waitForTimeout(350);
  await (await p.$$(".keypanel button"))[1].click();
  await p.waitForFunction(() => sessionStorage.getItem("tiga_page") === "sensei", null, { timeout: 8000 });
}
/* the bot of the other Play Along harnesses: presses each note at its time through the game's own input handler. `stopOn`:
   a selector; the bot stops for good the moment it exists (the harness takes over with a real finger). */
async function bot(p, stopOn = null) {
  await p.evaluate((stopOn) => {
    const T = window.__paTest; if (window.__botStop) window.__botStop();
    const last = {}; let raf, dead = false;
    const tick = () => {
      if (stopOn && document.querySelector(stopOn)) dead = true;
      const now = T.now();
      if (!dead && now != null) { const notes = T.notes(); for (let i = 0; i < notes.length; i++) { const n = notes[i]; if (n.skip || n.hit || n.missed) continue; const due = n.t + T.lead, rt = performance.now(); if (now >= due && now < due + 0.12 && !(last[i] != null && rt - last[i] < 300)) { last[i] = rt; T.press(n.note); } } }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); window.__botStop = () => cancelAnimationFrame(raf);
  }, stopOn);
}
/* the C major scale drill of Play Along (15 notes), from the Pathway's card 04, started */
async function startDrill(p) {
  await (await p.$$(".pcard.pcard-play"))[1].click(); await p.waitForSelector('.drillcard[data-drill="sc_major_C"]', { timeout: 8000 }); await p.waitForTimeout(500);
  await p.click('.drillcard[data-drill="sc_major_C"]'); await p.waitForSelector(".songready .songbtn.go", { timeout: 8000 }); await p.waitForTimeout(700);
  await p.click(".songready .songbtn.go");
  await p.waitForFunction(() => window.__paTest && window.__paTest.now() != null, null, { timeout: 15000 });
}
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + ".png") }).catch(() => {});
async function section(name, fn) {
  if (!want(name)) return;
  console.log("\n── " + name + " ──");
  try { await fn(); } catch (e) { rec(`[${name}] the flow ran to its end`, false, String(e && e.message || e).split("\n")[0].slice(0, 220)); }
}

/* ═══════════ run: a level-up in the middle of a Play Along run, and at its result ═══════════ */
await section("run", async () => {
  /* A · watch it, touching nothing */
  const s = await guest({ exp: 110 }), p = s.p;   // level 2 is 120 EXP; the 25 % combo mark (the 4th note in a row) pays 15
  await startDrill(p);
  await bot(p);
  await p.waitForFunction(() => window.__pop.some(e => e.card || e.line), null, { timeout: 30000 });
  await p.waitForTimeout(500);
  const m = await p.evaluate(() => {
    const el = document.querySelector(".lvup, .lvmini"); if (!el) return null;
    const r = el.getBoundingClientRect(), cv = document.querySelector(".songov canvas"), cr = cv ? cv.getBoundingClientRect() : null;
    const keys = [...document.querySelectorAll(".songov .gpw, .songov .gpb")].map(k => k.getBoundingClientRect());
    const hits = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    return {
      share: (r.width * r.height) / (innerWidth * innerHeight), pe: [el, ...el.querySelectorAll("*")].map(e => getComputedStyle(e).pointerEvents).filter(v => v !== "none").length,
      onCanvas: cr ? hits(r, cr) : null, onKeys: keys.some(k => hits(r, k)), nKeys: keys.length, text: (el.innerText || "").replace(/\s+/g, " ").trim(), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      running: window.__paTest.now() != null,
    };
  });
  await shot(p, "run-midsong");
  rec("a combo mark in the middle of the run levels the player up (the default path: no switch, 110 EXP + the mark's 15)", !!m && m.running && /LEVEL UP/i.test(m.text), m ? m.text : "nothing came up");
  if (m) {
    rec("what comes up is not the size of a card: it covers under 15 % of the screen", m.share < 0.15, `${(m.share * 100).toFixed(1)} % of the screen, box ${m.rect.join(",")}`);
    rec("it takes no input at all: pointer-events none on it and on everything inside it", m.pe === 0, m.pe ? m.pe + " element(s) of it take taps" : "");
    rec("it covers no falling note (it does not touch the stage) and no key", m.onCanvas === false && m.onKeys === false && m.nKeys > 0, `over the stage: ${m.onCanvas}, over a key: ${m.onKeys}`);
  }
  await p.waitForSelector(".pl-result", { timeout: 60000 });
  await p.waitForTimeout(6800);   // room for two lines in a row (a level-up, then a badge that waited behind it: 2.2 s each), so that the last one is seen to END
  const log = await pops(p), all = celebrations(log);
  const mid = all.filter(c => c.song && !c.result), first = mid[0];
  const clockMoved = first ? (() => { const after = log.filter(e => e.t > first.from && e.clock != null).pop(); return after && first.clock != null ? after.clock - first.clock : null; })() : null;
  rec("the song clock keeps running under it: nothing is paused", clockMoved != null && clockMoved > 1, clockMoved != null ? `the song moved on ${clockMoved.toFixed(2)} s while it was up and after` : "no clock reading");
  rec(`it is gone within ${GONE_MS / 1000} s`, !!first && lasted(first) != null && lasted(first) <= GONE_MS, first ? `up for ${lasted(first)} ms` : "");
  rec("the level reached in the middle of the run is announced once: not again after the run", mid.filter(c => c.text === (first && first.text)).length === 1 && all.filter(c => c.result && first && c.text === first.text).length === 0, all.map(c => `${c.shape}:${c.text}${c.result ? " (result)" : ""}`).join(" · "));
  const atResult = all.filter(c => c.result);
  rec("the end-of-run rewards level the player up again, over the result screen (so the next two checks have something to look at)", atResult.length >= 1, atResult.map(c => c.text).join(" · ") || "no level-up at the result");
  rec("over the result screen it is never a card that has to be dismissed first", atResult.length >= 1 && atResult.every(c => c.shape === "line"), atResult.map(c => c.shape).join(","));
  const againSeen = log.filter(e => e.result && (e.card || e.line));
  rec("\"Play again\" is what a finger meets while it shows: the result can be used at once", againSeen.length >= 1 && againSeen.every(e => e.again === true), againSeen.map(e => e.again).join(","));
  rec(`...and it is gone within ${GONE_MS / 1000} s there too`, atResult.length >= 1 && atResult.every(c => lasted(c) != null && lasted(c) <= GONE_MS), atResult.map(c => lasted(c) + " ms").join(", "));
  await shot(p, "run-result");
  rec("run: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();

  /* B · a real finger on the lit key while it shows */
  const s2 = await guest({ exp: 110 }), q = s2.p;
  await startDrill(q);
  await bot(q, ".lvup, .lvmini");                       // the bot stops the moment the celebration exists: from here the finger is the harness's
  await q.waitForSelector(".lvup, .lvmini", { timeout: 30000 });
  let judged = false, met = "", tries = 0;
  for (; tries < 3 && !judged; tries++) {
    const next = await q.evaluate(() => { const T = window.__paTest, now = T.now(); if (now == null) return null; const ns = T.notes(); const i = ns.findIndex(n => !n.hit && !n.missed && !n.skip); return i < 0 ? null : { i, wait: (ns[i].t + T.lead - now) / T.tempo() }; });
    if (!next) break;
    if (next.wait > 0.05) await q.waitForTimeout(Math.round((next.wait - 0.03) * 1000));
    if (!(await q.$(".lvup, .lvmini"))) break;          // it has gone: the question is about the time it is up
    const k = await box(q, ".songov .gpw.lit, .songov .gpb.lit");
    if (!k) { await q.waitForTimeout(80); continue; }
    met = await q.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return e ? String(e.className).split(" ")[0] : ""; }, { x: k.cx, y: k.cy });
    await q.touchscreen.tap(k.cx, k.cy);
    await q.waitForTimeout(160);
    judged = await q.evaluate((i) => !!window.__paTest.notes()[i].hit, next.i);
    if (!/^gp[wb]$/.test(met)) break;                   // the finger met something else: no point trying the next note
  }
  rec("a real finger on the lit key while it shows meets the key, not the celebration", /^gp[wb]$/.test(met), `the finger met .${met || "(nothing)"}`);
  rec("...and the press is judged: the note counts as played", judged, judged ? `after ${tries} tap(s)` : "the note was not hit");
  rec("run (finger): no page errors", s2.errs.length === 0, s2.errs.join(" | "));
  await s2.ctx.close();
});

/* ═══════════ lesson: a new guest's first lesson ═══════════ */
await section("lesson", async () => {
  const s = await guest({ exp: 0 }), p = s.p;
  await openLesson(p);
  await p.waitForFunction(() => window.__pop.some(e => e.card || e.line), null, { timeout: 8000 }).catch(() => {});
  await p.waitForSelector(".nowcard-go", { timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(300);
  // while it is up: is the lesson's Practice button the thing under a finger?
  const reach = await p.evaluate(() => { const up = !!document.querySelector(".lvup, .lvmini"), e = document.querySelector(".nowcard-go"); if (!e) return { up, go: null }; const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { up, go: !!top && (top === e || e.contains(top)), met: top ? String(top.className).split(" ")[0] : "" }; });
  await shot(p, "lesson-badge");
  await p.waitForTimeout(4200);
  const log = await pops(p), all = celebrations(log), b = all[0];
  rec("opening the first lesson earns the \"First Step\" badge (the default path)", !!b && /First Step/i.test(b.text), b ? b.text : "no celebration came up");
  rec("it is the small line, not a card over the Teacher page while the demo plays", all.length >= 1 && all.every(c => c.shape === "line"), all.map(c => c.shape).join(","));
  rec("the lesson's Practice button is what a finger meets while it shows", reach.up && reach.go === true, reach.up ? `the finger would meet .${reach.met}` : "it had gone before the look (machine too slow: run again)");
  rec(`it is gone within ${GONE_MS / 1000} s`, !!b && lasted(b) != null && lasted(b) <= GONE_MS, b ? `up for ${lasted(b)} ms` : "");
  rec("lesson: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ card: a level-up on the Pathway (test door) ═══════════ */
await section("card", async () => {
  const s = await guest({ exp: 0 }), p = s.p;
  const door = await p.evaluate(() => !!(window.__tgTest && typeof window.__tgTest.gainExp === "function"));
  rec("this build has the test door that raises a reward at will (window.__tgTest.gainExp, behind tg_test_hook)", door, door ? "" : "an older build: the checks of this section could NOT run (that is not a pass)");
  if (!door) { await s.ctx.close(); return; }
  const raise = async (...amounts) => { const from = (await pops(p)).length; await p.evaluate((a) => { for (const n of a) window.__tgTest.gainExp(n); }, amounts); return from; };
  const since = async (from) => celebrations((await pops(p)).slice(Math.max(0, from - 1))).filter(c => c.from >= 0);
  const upNow = () => p.evaluate(() => !!document.querySelector(".lvup, .lvmini"));

  // 1 · the large card, and it goes by itself
  let from = await raise(130);                                             // 0 -> 130 EXP: level 2
  await p.waitForSelector(".lvup", { timeout: 3000 }).catch(() => {});
  const big = await p.evaluate(() => { const e = document.querySelector(".lvup"); if (!e) return null; const r = e.getBoundingClientRect(); return (r.width * r.height) / (innerWidth * innerHeight); });
  await shot(p, "card-pathway");
  rec("on the Pathway, with nothing open, the level-up is the large card", big != null && big > 0.5, big != null ? `${Math.round(big * 100)} % of the screen` : "no card");
  await p.waitForTimeout(GONE_MS + 500);
  let c = (await since(from)).filter(x => /2/.test(x.text));
  rec(`it closes by itself within ${GONE_MS / 1000} s`, c.length === 1 && lasted(c[0]) != null && lasted(c[0]) <= GONE_MS, c.map(x => `${x.shape} up for ${lasted(x)} ms`).join(", "));

  // 2 · Share does not strand it (the cause found in the old build: Share cleared the closing timer and never set it again)
  from = await raise(200);                                                 // 330 EXP: level 3
  const shareBtn = await p.waitForSelector(".lvup .lvup-share", { timeout: 3000 }).catch(() => null);
  await p.waitForTimeout(1050);                                            // the button bounces in over its first second: wait until it stands still
  const sb = await box(p, ".lvup .lvup-share");
  if (sb) await p.touchscreen.tap(sb.cx, sb.cy);
  await p.waitForTimeout(GONE_MS + 700);
  c = (await since(from)).filter(x => /3/.test(x.text));
  rec("the card has its Share button, and a finger reaches it", !!shareBtn && !!sb);
  rec(`after Share is tapped the card still goes away by itself, within ${GONE_MS / 1000} s of coming up`, c.length === 1 && lasted(c[0]) != null && lasted(c[0]) <= GONE_MS, c.map(x => `up for ${lasted(x)} ms`).join(", ") || "still up");

  // 3 · two level-ups in the same moment show once, the last level
  from = await raise(250, 350);                                            // 580 (level 4) and 930 (level 5) in one tick
  await p.waitForTimeout(GONE_MS + 700);
  c = await since(from);
  rec("two level-ups raised in the same moment show once, as the last level (LV 5)", c.length === 1 && /5/.test(c[0].text) && !/4/.test(c[0].text), c.map(x => x.text).join(" · "));
  rec(`...for one stretch of time, within ${GONE_MS / 1000} s (not one after the other)`, c.length === 1 && lasted(c[0]) != null && lasted(c[0]) <= GONE_MS, c.map(x => `up for ${lasted(x)} ms`).join(", "));

  // 4 · any key closes it
  from = await raise(450);                                                 // 1,380 EXP: level 6
  await p.waitForSelector(".lvup", { timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(300);
  await p.keyboard.press("a"); await p.waitForTimeout(150);
  rec("a key press closes the card at once", !(await upNow()), (await since(from)).map(x => `up for ${lasted(x)} ms`).join(", "));

  // 5 · a tap closes it, and the page under it works at once
  from = await raise(600);                                                 // 1,980 EXP: level 7
  await p.waitForSelector(".lvup", { timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(300);
  await p.touchscreen.tap(206, 180); await p.waitForTimeout(150);          // anywhere on the card
  const goneOnTap = !(await upNow());
  rec("a tap anywhere on the card closes it at once", goneOnTap, (await since(from)).map(x => `up for ${lasted(x)} ms`).join(", "));
  const cardBox = await box(p, "#pcard-scale");
  if (cardBox) await p.touchscreen.tap(cardBox.cx, cardBox.cy);
  await p.waitForTimeout(600);
  rec("the page under it is usable right after: the next tap opens card 01 of the Pathway", (await p.$$(".keypanel button")).length > 0);

  // 6 · the same reward where something is going on: the Teacher page with a lesson, then inside a Practice round
  await (await p.$$(".keypanel button"))[0].click(); await p.waitForTimeout(350);
  await (await p.$$(".keypanel button"))[1].click();
  await p.waitForFunction(() => sessionStorage.getItem("tiga_page") === "sensei", null, { timeout: 8000 });
  await p.waitForTimeout(GONE_MS + 600);                                   // whatever the lesson itself celebrated has gone
  from = await raise(900);                                                 // level 8
  await p.waitForTimeout(350);
  let shape = await p.evaluate(() => (document.querySelector(".lvup") ? "card" : document.querySelector(".lvmini") ? "line" : "nothing"));
  rec("the same reward on the Teacher page (a lesson open) is the small line", shape === "line", shape);
  await p.waitForTimeout(GONE_MS + 300);
  await p.click(".nowcard-go"); await p.waitForSelector(".practiceov .pk.lit", { timeout: 8000 }); await p.waitForTimeout(500);
  from = await raise(1200);                                                // level 9
  await p.waitForTimeout(350);
  const inPractice = await p.evaluate(() => { const shape = document.querySelector(".lvup") ? "card" : document.querySelector(".lvmini") ? "line" : "nothing"; const k = document.querySelector(".practiceov .pk.lit"); if (!k) return { shape, key: null }; const r = k.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const l = document.querySelector(".lvmini, .lvup"), lr = l ? l.getBoundingClientRect() : null; const st = document.querySelector(".practiceov svg, .practiceov .staff"), sr = st ? st.getBoundingClientRect() : null; return { shape, key: !!top && (top === k || k.contains(top)), overStaff: lr && sr ? (lr.left < sr.right && sr.left < lr.right && lr.top < sr.bottom && sr.top < lr.bottom) : null }; });
  await shot(p, "card-in-practice");
  rec("...and inside a Practice round: the small line, the key to press is under the finger, the staff is not covered", inPractice.shape === "line" && inPractice.key === true && inPractice.overStaff !== true, JSON.stringify(inPractice));
  rec("card: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ badge: the badge card of a member's arrival ═══════════ */
await section("badge", async () => {
  const yest = new Date(Date.now() - 86400000); const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const prof = { streak: 2, last_active: ymd(yest), auto_teach_interval_min: 60 };   // came yesterday and the day before: today is day 3
  // 1 · left alone
  let s = await member({ prof }), p = s.p;
  await p.waitForFunction(() => window.__pop.some(e => e.card || e.line), null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(5200);
  let c = celebrations(await pops(p));
  rec("a member whose streak reaches 3 days today gets the badge on arrival, as a card on the Pathway (the default path)", c.length >= 1 && /3-Day Streak/i.test(c[0].text) && c[0].shape === "card" && c[0].page === "pathway", c.map(x => `${x.shape}:${x.text}`).join(" · ") || "nothing came up");
  rec(`left alone, it closes by itself within ${GONE_MS / 1000} s`, c.length >= 1 && lasted(c[0]) != null && lasted(c[0]) <= GONE_MS, c.length ? `up for ${lasted(c[0])} ms` : "");
  rec("badge: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
  // 2 · Share tapped
  s = await member({ prof }); p = s.p;
  const btn = await p.waitForSelector(".lvup .lvup-share", { timeout: 15000 }).catch(() => null);
  await p.waitForTimeout(1050);
  const sb = await box(p, ".lvup .lvup-share");
  if (sb) await p.touchscreen.tap(sb.cx, sb.cy);
  await p.waitForTimeout(7000);
  c = celebrations(await pops(p));
  const up = await p.evaluate(() => !!document.querySelector(".lvup"));
  await shot(p, "badge-after-share");
  rec("its Share button was tapped with a real finger", !!btn && !!sb);
  rec("a card whose closing timer was lost that way still goes away (7 s later it is not on the screen)", !!btn && !up, up ? "STUCK: the card is still up 7 s after Share was tapped" : `up for ${c.length ? lasted(c[0]) : "?"} ms`);
  rec("...and the Pathway under it can be used: a tap opens card 01", await (async () => { const cb = await box(p, "#pcard-scale"); if (!cb) return false; await p.touchscreen.tap(cb.cx, cb.cy); await p.waitForTimeout(600); return (await p.$$(".keypanel button")).length > 0; })());
  await s.ctx.close();
});

/* ═══════════ teacher: a tip due on the Teacher page while keys are being played ═══════════ */
await section("teacher", async () => {
  const s = await member({ page: "sensei", prof: { auto_teach_interval_min: 0.1 } }), p = s.p;   // a tip comes due every 6 s (the member's own interval, read from the profile row)
  await p.waitForSelector(".pw .pk.w", { timeout: 15000 });
  const t0 = Date.now();
  while (Date.now() - t0 < 14000) { await pressKey(p, ".pw .pk.w", "any"); await p.waitForTimeout(400); }   // two ticks of the timer go by under the playing
  let log = await pops(p);
  await shot(p, "teacher-playing");
  rec("the learner is on the Teacher page, playing its piano, for 14 s (two tips came due)", (await pageOf(p)) === "sensei" && (await p.$$(".pw .pk.w")).length > 0);
  rec("no Auto Teaching card comes up there while keys are being played", spans(log, "tip").length === 0, spans(log, "tip").map(x => `at ${x.from} ms on ${x.page}`).join(", "));
  await closeTips(p);
  await p.waitForTimeout(4600);
  log = await pops(p);
  rec("...nor when the playing stops: the Teacher page is a learning feature, not a rest point", spans(log, "tip").filter(x => x.page === "sensei").length === 0, spans(log, "tip").map(x => `at ${x.from} ms on ${x.page}`).join(", "));
  rec("no tip was written while it could not be shown (no model call spent)", s.state.tips.length === 0, s.state.tips.length + " request(s)");
  const seenBefore = spans(log, "tip").length;
  const arrived = await toPathway(p);
  await p.waitForFunction(() => window.__pop.length > 0 && window.__pop[window.__pop.length - 1].tip, null, { timeout: 9000 }).catch(() => {});
  await p.waitForTimeout(300);
  log = await pops(p);
  const atPath = spans(log, "tip").filter(x => x.page === "pathway" && x.from >= arrived - 50);
  await shot(p, "teacher-then-pathway");
  rec("at the Pathway the tip that was held back comes up", atPath.length === 1 && /C major/i.test(atPath[0].tipText), atPath.length ? atPath[0].tipText : `no card (${seenBefore} came up earlier, elsewhere)`);
  rec("...about a second after arriving (0.7 to 2.6 s)", atPath.length === 1 && atPath[0].from - arrived >= 700 && atPath[0].from - arrived <= 2600, atPath.length ? `${atPath[0].from - arrived} ms after arriving` : "");
  await closeTips(p);
  await p.waitForTimeout(8000);                                             // one more tick of the 6 s timer goes by
  log = await pops(p);
  const after = spans(log, "tip").filter(x => x.from >= arrived - 50);
  rec("once: no second card straight behind it, though the timer ticked again", after.length === 1, `${after.length} card(s) at the Pathway`);
  rec("the tip was written once", s.state.tips.length === 1, s.state.tips.length + " request(s)");
  rec("teacher: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ practice: a low Practice result makes a tip due ═══════════ */
await section("practice", async () => {
  const s = await member({ prof: { auto_teach_interval_min: 60 } }), p = s.p;   // the timer is out of the way: the trigger here is the result
  await p.waitForSelector("#pcard-scale", { timeout: 15000 }); await p.waitForTimeout(1500);
  await openLesson(p);
  await p.waitForSelector(".nowcard-go", { timeout: 8000 }); await p.waitForTimeout(600);
  await p.click(".nowcard-go"); await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(700);
  // two wrong keys before every right one: about a third of the presses are right
  for (let i = 0; i < 80; i++) {
    if (await p.$(".presultwrap")) break;
    const wrong = await p.evaluate(() => { const ks = [...document.querySelectorAll(".practiceov .pk.w")].filter(k => !k.classList.contains("lit")); const pick = ks.slice(-3); pick.forEach((k, j) => k.setAttribute("data-wrong", String(j))); return pick.length; });
    for (let j = 0; j < Math.min(2, wrong); j++) { await pressKey(p, `.practiceov .pk[data-wrong="${j}"]`); await p.waitForTimeout(90); }
    if (!(await pressKey(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(200); continue; }
    await p.waitForTimeout(150);
  }
  await p.waitForSelector(".presultwrap", { timeout: 15000 });
  const acc = parseInt(((await p.evaluate(() => (document.querySelector(".prring") || {}).innerText)) || "100").replace(/[^\d]/g, ""), 10);
  rec("a Practice round ends with a low result (under 65 %: the teaching moment that makes a tip due 1.5 s later)", acc < 65, acc + " %");
  await p.waitForTimeout(3800);
  let log = await pops(p);
  await shot(p, "practice-result");
  rec("nothing comes up over the result screen", spans(log, "tip").length === 0, spans(log, "tip").map(x => `at ${x.from} ms${x.practice ? " over Practice" : ""}`).join(", "));
  await closeTips(p);
  await p.click(".practiceexit"); await p.waitForFunction(() => !document.querySelector(".practiceov"), null, { timeout: 8000 });
  await p.waitForTimeout(2600);
  log = await pops(p);
  rec("leaving Practice lands on the Teacher page, and nothing comes up there either", (await pageOf(p)) === "sensei" && spans(log, "tip").length === 0, spans(log, "tip").map(x => `at ${x.from} ms on ${x.page}`).join(", "));
  const arrived = await toPathway(p);
  await p.waitForFunction(() => window.__pop.some(e => e.tip), null, { timeout: 9000 }).catch(() => {});
  await p.waitForTimeout(300);
  log = await pops(p);
  const atPath = spans(log, "tip").filter(x => x.page === "pathway" && x.from >= arrived - 50);
  await shot(p, "practice-then-pathway");
  rec("after the learning, at the Pathway, the tip comes up", atPath.length === 1, atPath.length ? atPath[0].tipText : "no card came up at the Pathway");
  rec("...about a second after arriving (0.7 to 2.6 s)", atPath.length === 1 && atPath[0].from - arrived >= 700 && atPath[0].from - arrived <= 2600, atPath.length ? `${atPath[0].from - arrived} ms after arriving` : "");
  await p.waitForTimeout(3000);
  log = await pops(p);
  rec("once: one card, one tip written", spans(log, "tip").length === 1 && s.state.tips.length === 1, `${spans(log, "tip").length} card(s), ${s.state.tips.length} request(s)`);
  rec("practice: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ race: the tip is being written when the learner opens a lesson ═══════════ */
await section("race", async () => {
  const s = await member({ prof: { auto_teach_interval_min: 0.1 }, chatDelay: 3500 }), p = s.p;   // the model takes 3.5 s
  await p.waitForSelector("#pcard-scale", { timeout: 15000 });
  const t0 = Date.now();
  while (!s.state.tips.length && Date.now() - t0 < 20000) await sleep(50);   // a tip came due at the Pathway (a rest point) and is being written
  rec("at the Pathway a tip comes due and the app starts writing it", s.state.tips.length === 1, s.state.tips.length ? "" : "no request within 20 s");
  await openLesson(p);                                                        // the learner does not wait for it
  const inLessonAt = Date.now();
  while (s.state.tips[0] && !s.state.tips[0].done && Date.now() - t0 < 30000) await sleep(50);
  rec("the learner was in the lesson (the Teacher page, the demo playing) before the tip was ready", !!s.state.tips[0] && s.state.tips[0].done != null && inLessonAt < s.state.tips[0].done, s.state.tips[0] && s.state.tips[0].done ? `${s.state.tips[0].done - inLessonAt} ms before` : "");
  await p.waitForTimeout(2600);
  let log = await pops(p);
  await shot(p, "race-lesson");
  rec("the tip does not land on the lesson", spans(log, "tip").filter(x => x.page === "sensei").length === 0 && (await pageOf(p)) === "sensei", spans(log, "tip").map(x => `at ${x.from} ms on ${x.page}`).join(", "));
  const arrived = await toPathway(p);
  await p.waitForFunction(() => window.__pop.length && window.__pop[window.__pop.length - 1].tip, null, { timeout: 12000 }).catch(() => {});
  await p.waitForTimeout(300);
  log = await pops(p);
  const atPath = spans(log, "tip").filter(x => x.page === "pathway" && x.from >= arrived - 50);
  rec("it was kept, and comes up at the Pathway (after the demo's last note has been quiet for a few seconds)", atPath.length === 1, atPath.length ? `${atPath[0].from - arrived} ms after arriving` : "no card at the Pathway");
  rec("written once: the kept tip is shown, not asked for again", s.state.tips.length === 1, s.state.tips.length + " request(s)");
  rec("race: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

await browser.close(); server.close();
console.log(`\n${pass} PASS, ${fail} FAIL` + (ONLY.length ? ` (only: ${ONLY.join(",")})` : "") + ` — ${DIST}`);
process.exit(fail ? 1 : 0);
