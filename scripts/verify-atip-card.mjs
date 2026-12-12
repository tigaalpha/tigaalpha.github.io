#!/usr/bin/env node
/* verify-atip-card.mjs — the Auto Teaching card is simple and easy to understand (owner, 2026-12-12).

   "The UI / UX of the card in Auto Teaching mode is hard to understand. Please improve it so it looks simple and is easy
    to understand." (learners are 8 to 20). The card used to stack a header, a weakness line in coach language, a data
   chart, a "Did you know" block with a diagram, a concept, a why, a quiz button for gems, a streak counter and a source
   link, a numbered list of steps that were each a button, then "Details" and a second go button: six buttons, no single
   answer. The rule it has to follow now is the Daily Mentor card's: one answer, one reason with a real number, one big
   button.

   Headless Chromium on dist/ (DIST=<dir> tests another build), Supabase answered here, nothing written anywhere. The tip
   reaches the card the DEFAULT way, with no switch that changes which branch runs: a stubbed Premium member whose own
   tip interval (the profile row) is 6 s, standing on the Pathway (a rest point), with a practice log a learner can really
   have (yesterday, the C major drill of Play Along: 6 of 10 notes right); the model's answer is stubbed.

     facts     (no browser; reads the SOURCE of this checkout, not DIST) the real atipFacts() of AutoTeachCard.tsx: a topic, a struggle, a skill, no decision, a number the
               model wrote (no why line then), a fallback's real number, broken evidence, object-shaped fields; the reason's
               subject and unit (notes / answers), today / yesterday by the calendar across midnight, WHAT from the decision
               when the step is not about it, and stepPlayWords() (the hand and speed words in th / en / zh / ar).
     card      on first sight (the disclosure closed): WHAT to practise, HOW LONG, WHY with the learner's own number from
               the log ("6 of 10"); exactly two buttons above the fold, exactly one of them filled (the primary); a friendly
               header that says who is talking; the decision id is carried; no raw {th,en,zh} object (React #31); it fits a
               412x915 screen with no scrolling; every text on it is 4.5:1 or more against what is behind it.
     (card also runs these two, on the same card:)
     more      the ONE disclosure is closed by default; opened, it shows the learner's chart (direction ltr), the other
               steps, the "Did you know" fact with its diagram, the source and the quiz; the quiz still runs (30 s, answer,
               result line).
     later     "Not now" closes the card and logs dismiss (usage row atip/dismiss, the outcome row's action).
     go        the one big button starts exactly the practice the card names (the C major scale: the song "C Major Scale"
               on its Play Along ready screen, as goToCoachStep() resolves the step's words) and logs follow.
     th        the same card in Thai: fits, contrast, the number, screenshots closed and open, light and dark.
     dark      English in dark mode: contrast, screenshots.
     long      a model answer at the length limits the app accepts (a 200-character step, a 150-character weakness): the
               WHAT is clamped to two lines, and the card still fits the phone.
     ar        Arabic: right-to-left text from the catalog, the chart stays direction ltr, no errors.
     wide      a 1280x800 screen: the card stays a card (not wider than 440 px), centred.
     guest     a guest gets no card and the app asks the model for nothing (a long absence is a trigger: it is seeded).
   After the review of the same day (each of these failed, or could not be seen, on the first version of the card):
     go        ...and on that ready screen the hand and the speed the step names are set: Left, 0.75x ("left hand, slowly").
     fallback  the model's answer is generic, so the app's own fallback tip shows: the button still LEAVES the Pathway and
               opens the practice the decision names; how long is the decision's 10 minutes; the reason has its subject.
     jev       Jev scores the model's tip 0.6 and demotes it: the demoted card keeps the decision's minutes and number, and
               the Daily Mentor card, opened from it, gives the same decision the same minutes.
     skill     ear gym rows below the topic threshold make a SKILL decision (Ear Training, 33/100) while the model writes
               about the C major scale: the card says what the decision is about, its button opens the ear gym, and the
               model was told about the skill.
     nodecision  no practice on record and a generic answer: "the next step on your Pathway" opens the next lesson; the
               level donut is left out of the disclosure.
     keys      the dialog takes the focus, Tab stays inside it, Escape is "Not now" (and logs dismiss).
     (more     ...opening it does not scroll the card: who is talking, WHAT and the button stay in view; the step shown as
               WHAT is not repeated under it.)

     npm run build && node scripts/verify-atip-card.mjs
     ONLY=card,more node scripts/verify-atip-card.mjs
     DIST=/some/older/build node scripts/verify-atip-card.mjs        # the build before the change fails this file
     SHOTS=<dir> TAG=after- node scripts/verify-atip-card.mjs        # where the screenshots go, and a prefix for their names

   Honest limits: headless Chromium only, never a real phone; the model is stubbed, so how a real model words a tip is not
   seen here (only that the card copes with the longest answer the app accepts); the quiz's gem is paid by a server RPC
   that is stubbed, so the reward itself is not checked here (its code is untouched). SVG chart labels are graphics and are
   not part of the 4.5:1 text check. Exits 1 with "did NOT run" when Playwright, Chromium or dist/ is missing: that is not
   a pass. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
let chromium; for (const m of ["playwright", "/opt/node22/lib/node_modules/playwright", "/usr/lib/node_modules/playwright"]) { try { chromium = require(m).chromium; break; } catch (e) {} }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = process.env.DIST ? path.resolve(process.env.DIST) : path.join(ROOT, "dist");
if (!chromium || !fs.existsSync(path.join(DIST, "index.html"))) { console.error("this check did NOT run: Playwright / Chromium or " + DIST + "/index.html is missing (npm run build first)"); process.exit(1); }
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : path.join(ROOT, "node_modules/.cache/atip-card");
const TAG = process.env.TAG || "";
fs.mkdirSync(SHOTS, { recursive: true });

let pass = 0, fail = 0;
const failed = [];
const rec = (name, ok, detail) => { if (ok) pass++; else { fail++; failed.push(name); } console.log((ok ? "PASS  " : "FAIL  ") + name + (detail != null && detail !== "" ? " — " + detail : "")); };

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

const REF = "gsaqgbracxnucdmtmcxz", UID = "00000000-0000-4000-8000-000000000001";
const EDU_SEEN = '{"firstCoins":1,"chest":1,"pet":1,"shop":1,"rich":1,"shopIntro":1}';
/* what the model "answers" (in the learner's language, as the real prompt asks); specific enough to pass the app's own validateTip() */
const TIPS = {
  en: { weakness: "The way down in C major slips at the thumb", steps: ["Play the C major scale down with your left hand, slowly", "Open Twinkle Twinkle in Play Along at 70% speed"], feature: "pathway" },
  th: { weakness: "ขาลงของสเกล C เมเจอร์ยังสะดุดตรงนิ้วโป้ง", steps: ["เล่นสเกล C เมเจอร์ขาลงด้วยมือซ้าย ช้า ๆ", "เปิดเพลง Twinkle Twinkle ใน Play Along ที่ความเร็ว 70%"], feature: "pathway" },
  zh: { weakness: "C 大调下行在拇指处不稳", steps: ["用左手慢慢弹 C 大调音阶下行", "在 Play Along 里用 70% 速度弹 Twinkle Twinkle"], feature: "pathway" },
  ar: { weakness: "النزول في سلم C الكبير يتعثر عند الإبهام", steps: ["اعزف سلم C الكبير نزولاً بيدك اليسرى ببطء", "افتح Twinkle Twinkle في Play Along بسرعة 70%"], feature: "pathway" },
};
/* the longest answer validateTip() lets through: a step of 200 characters, a weakness of 150 */
const LONG = {
  weakness: "When the scale turns around at the top and comes back down, the thumb has to cross under at F and it keeps arriving late, so the E and D after it rush",
  steps: ["Play the C major scale down with your left hand, very slowly, stopping on F each time to check that the thumb has already crossed under before the next note, then play it again a little faster", "Open Twinkle Twinkle in Play Along at 70% speed"],
  feature: "pathway",
};

/* yesterday, the C major scale drill of Play Along: 6 of 10 notes right (the shape logActivity() writes) */
function practiceLog() {
  const y = new Date(Date.now() - 86400000);
  const d = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
  return [{ t: y.getTime(), d, k: "game", id: "sc_major_C", ok: 6, miss: 4, sec: 60 }];
}

/* A stubbed MEMBER (Premium, so the free allowance does not get in the way) on the Pathway; their tip interval is 6 s. */
/* the learner's missed notes of that drill (recordNoteMisses writes them during the run): the chart under the disclosure */
const NOTE_MISS = { F: 2, E: 1, D: 1 };
/* the model's answer when it is too generic for validateTip(): the app's own fallback tip shows instead */
const GENERIC = { weakness: "You need more practice", steps: ["Keep practicing every day", "Practice regularly with songs"], feature: "pathway" };
/* three ear gym rows of 1 right and 2 wrong, each on a different exercise: no exercise reaches 4 tries, so the decision is the SKILL (Ear Training, 33/100) */
function earLog() {
  const y = new Date(Date.now() - 86400000);
  const d = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
  return ["int", "chord", "scale"].map((id, i) => ({ t: y.getTime() + i * 1000, d, k: "ear", id, ok: 1, miss: 2, sec: 30 }));
}
async function member({ lang = "en", mode = "light", w = 412, h = 915, tip = null, log = null, jev = null, noteMiss = NOTE_MISS } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700, serviceWorkers: "block", locale: "en-US" });
  const state = { tips: 0, usage: [], prompts: [] };
  const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const profile = { id: UID, name: "Tester", full_name: "Tester", onboarded: true, lang, exp: 400, coins: 50, gems: 0, is_admin: false, admin_tier: 0, banned: false, created_at: "2025-01-01T00:00:00Z", plan: "premium", plan_until: "2099-01-01T00:00:00Z", last_active: ymd(new Date()), streak: 1, auto_teach_interval_min: 0.1 };
  const answer = tip || TIPS[lang] || TIPS.en;
  await ctx.route(/supabase\.co/, async (r) => {
    const req = r.request(), url = req.url();
    if (/\/functions\/v1\/piano-chat/.test(url)) {
      let body = {}; try { body = req.postDataJSON() || {}; } catch (e) {}
      if (body.feature === "coach-tip") { state.tips++; state.prompts.push(String(body.message || "")); }
      return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ text: JSON.stringify(answer) }) }).catch(() => {});
    }
    if (/\/functions\/v1\/piano-jev/.test(url)) return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(jev != null ? { ok: true, answers: { c0: { type: "score", score: jev } } } : { ok: false, reason: "disabled" }) });
    if (/\/functions\/v1\//.test(url)) return r.fulfill({ status: 500, contentType: "application/json", body: "{}" });
    if (/\/rest\/v1\/usage_events/.test(url) && req.method() === "POST") { try { const b = req.postDataJSON(); for (const row of [].concat(b || [])) state.usage.push(row.kind + "/" + row.item_id); } catch (e) {} return r.fulfill({ status: 201, contentType: "application/json", body: "[]" }); }
    if (/\/rest\/v1\/profiles/.test(url) && req.method() === "GET") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(profile) });
    if (/\/auth\/v1\//.test(url)) return r.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    return r.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
  await ctx.addInitScript(({ ref, uid, edu, lang, mode, log, noteMiss }) => {
    try {
      if (!localStorage.getItem("__seeded")) {
        localStorage.setItem("__seeded", "1");
        sessionStorage.setItem("tiga_page", "pathway");
        localStorage.setItem("tg_lang", lang); localStorage.setItem("tg_mode", mode);
        localStorage.setItem("tg_orient_hint_seen", "1"); localStorage.setItem("tg_3d_tier", "0");
        localStorage.setItem("tg_pa_intro", "1"); localStorage.setItem("tg_permprimed", "1"); localStorage.setItem("tg_push_primed", "1"); localStorage.setItem("tg_welcomed", "1");
        localStorage.setItem("tg_edu_seen", edu);
        localStorage.setItem("tg_plan", "premium"); localStorage.setItem("tg_premium", "1"); localStorage.setItem("tg_paid_activated", "1");
        localStorage.setItem("tg_act_log", JSON.stringify(log));
        if (noteMiss) localStorage.setItem("tg_note_miss", JSON.stringify(noteMiss));
        localStorage.setItem(`sb-${ref}-auth-token`, JSON.stringify({ access_token: "stub.access.token", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "stub-refresh", user: { id: uid, aud: "authenticated", role: "authenticated", email: "tester@example.com", app_metadata: {}, user_metadata: {}, created_at: "2025-01-01T00:00:00Z" } }));
        localStorage.setItem("tg_sync_owner", uid);
      }
    } catch (e) {}
    try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
    try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
  }, { ref: REF, uid: UID, edu: EDU_SEEN, lang, mode, log: log || practiceLog(), noteMiss });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 240)));
  p.on("console", m => { if (m.type() === "error" && /#31|objects are not valid as a React child/i.test(m.text() || "")) errs.push("console: " + m.text().slice(0, 240)); });
  await p.goto(BASE, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".hdr", { timeout: 45000 });
  return { ctx, p, errs, state };
}
/* the card, once it is up (the tip comes due after 6 s at the Pathway and shows about a second later) */
async function waitCard(p) {
  const ok = await p.waitForSelector(".atpopup .atpopup-card", { timeout: 25000 }).then(() => true, () => false);
  await p.waitForTimeout(700);   // its entrance animation (.28 s) is over
  return ok;
}
const shot = (p, name, full = false) => p.screenshot({ path: path.join(SHOTS, TAG + name + ".png"), fullPage: full }).catch(() => {});

/* everything a learner sees on first sight, measured in the page */
function measure() {
  const card = document.querySelector(".atpopup .atpopup-card");
  if (!card) return null;
  /* on the screen: laid out, not hidden, not inside a closed <details> (Chromium keeps a closed disclosure's content laid out but skipped:
     checkVisibility() is what says so), and inside the viewport */
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; if (typeof e.checkVisibility === "function" && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") return false; return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const filled = (e) => { const cs = getComputedStyle(e); if (/gradient/.test(cs.backgroundImage)) return true; const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/); if (!m) return false; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); const a = v.length > 3 ? v[3] : 1; if (a < 0.5) return false; const [r, g, b] = v; const max = Math.max(r, g, b), min = Math.min(r, g, b); return max - min > 60; };
  const ctrls = [...card.querySelectorAll("button, a[href], [role=button]")].filter(vis);
  const r = card.getBoundingClientRect();
  const text = (card.innerText || "").replace(/\s+/g, " ").trim();
  const det = card.querySelector("details");
  const what = card.querySelector("[data-atip-what]");
  let whatLines = null;
  if (what) { const cs = getComputedStyle(what); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4; whatLines = Math.round(what.getBoundingClientRect().height / lh * 100) / 100; }
  return {
    controls: ctrls.map(e => ({ tag: e.tagName.toLowerCase(), text: (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40), filled: filled(e), go: e.hasAttribute("data-atip-go"), later: e.hasAttribute("data-atip-later") })),
    rect: { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width) },
    vw: innerWidth, vh: innerHeight,
    scrolls: card.scrollHeight > card.clientHeight + 1, sh: card.scrollHeight, ch: card.clientHeight,
    text,
    hd: (card.querySelector("[data-atip-who]") || {}).innerText || "",
    whatText: what ? (what.textContent || "").trim() : null, whatLines, whatClamped: what ? what.scrollHeight > what.clientHeight + 1 : null,
    how: (card.querySelector("[data-atip-how]") || {}).innerText || "",
    why: (card.querySelector("[data-atip-why]") || {}).innerText || "",
    decision: card.getAttribute("data-decision"),
    disclosures: card.querySelectorAll("details").length,
    detOpen: det ? det.open : null,
    raw: /\[object Object\]/.test(card.innerText || ""),
    dir: document.documentElement.getAttribute("dir"),
  };
}
/* the lowest text contrast on the card: every visible element with its own text, its colour (with every opacity on the
   way up) against the first opaque background behind it (a gradient is judged by its worst stop) */
function contrast() {
  const card = document.querySelector(".atpopup .atpopup-card");
  if (!card) return null;
  const parse = (s) => {
    if (!s) return null;
    let m = s.match(/^rgba?\(([^)]+)\)/);
    if (m) { const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; }
    m = s.match(/^color\(srgb ([^)]+)\)/);
    if (m) { const v = m[1].split(/[ /]+/).filter(Boolean).map(Number); return { r: v[0] * 255, g: v[1] * 255, b: v[2] * 255, a: v.length > 3 ? v[3] : 1 }; }
    return null;
  };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* the candidate backgrounds behind an element: the layers from it up to the first opaque one (a gradient: each stop) */
  function backs(el) {
    const layers = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (/gradient/.test(cs.backgroundImage)) { const stops = (cs.backgroundImage.match(/(rgba?\([^)]+\)|color\(srgb [^)]+\))/g) || []).map(parse).filter(Boolean); if (stops.length) { layers.push({ stops }); if (stops.every(s => s.a >= 0.99)) break; } }
      const bg = parse(cs.backgroundColor);
      if (bg && bg.a > 0) { layers.push({ stops: [bg] }); if (bg.a >= 0.99) break; }
    }
    let out = [{ r: 255, g: 255, b: 255, a: 1 }];
    for (let i = layers.length - 1; i >= 0; i--) { const next = []; for (const base of out) for (const s of layers[i].stops) next.push(over(s, base)); out = next; }
    return out;
  }
  const rows = [];
  const walk = (el) => {
    for (const c of el.children) walk(c);
    if (el.closest("svg")) return;
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim();
    if (!own || !/[\p{L}\p{N}]/u.test(own)) return;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return;
    if (typeof el.checkVisibility === "function" && !el.checkVisibility({ checkVisibilityCSS: true })) return;   // a closed disclosure's content is not on the screen
    const cs = getComputedStyle(el); if (cs.visibility === "hidden") return;
    let op = 1; for (let e = el; e && e !== card.parentElement; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity) || 1;
    const fg0 = parse(cs.color); if (!fg0) return;
    const fg = { ...fg0, a: fg0.a * op };
    let worst = Infinity;
    for (const b of backs(el)) worst = Math.min(worst, ratio(over(fg, b), b));
    rows.push({ text: own.slice(0, 30), ratio: Math.round(worst * 100) / 100, color: cs.color, size: cs.fontSize });
  };
  walk(card);
  rows.sort((a, b) => a.ratio - b.ratio);
  return { min: rows.length ? rows[0].ratio : null, worst: rows.slice(0, 3), n: rows.length };
}
const R31 = (errs) => errs.filter(e => /#31|objects are not valid as a React child/i.test(e));
async function openMore(p) {
  const s = await p.$(".atpopup details > summary");
  if (!s) return false;
  await s.click(); await p.waitForTimeout(500);
  return p.evaluate(() => !!(document.querySelector(".atpopup details") || {}).open);
}

/* where the learner is after a tap: the page, and on a song's ready screen its title and the hand / speed chosen there */
function landed() {
  const ready = document.querySelector(".songready");
  const on = (sel) => ((document.querySelector(sel + ".on") || {}).innerText || "").replace(/\s+/g, " ").trim();
  return { page: sessionStorage.getItem("tiga_page"), card: !!document.querySelector(".atpopup .atpopup-card"), ready: !!ready, title: ((ready || {}).innerText || "").replace(/\s+/g, " ").slice(0, 80), hand: on(".songhandbtn"), speed: on(".songtempobtn") };
}
async function tapGo(p) {
  const go = await p.$(".atpopup [data-atip-go]");
  if (go) await go.click();
  await p.waitForTimeout(1800);
  return { tapped: !!go, at: await p.evaluate(landed) };
}

async function section(name, fn) {
  if (!want(name)) return;
  console.log("\n── " + name + " ──");
  try { await fn(); } catch (e) { rec(`[${name}] the flow ran to its end`, false, String(e && e.message || e).split("\n")[0].slice(0, 220)); }
}

/* ═══════════ facts: the words of the first sight, from the REAL atipFacts() (esbuild, no browser) ═══════════ */
await section("facts", async () => {
  const src = path.join(ROOT, "AutoTeachCard.tsx");
  if (!fs.existsSync(src)) { rec("AutoTeachCard.tsx exists (the card's own module)", false, "an older build: the card is inline in App.tsx"); return; }
  const { build } = require("esbuild");
  const out = path.join(os.tmpdir(), "verify-atip-facts-" + process.pid + ".mjs");
  await build({ entryPoints: [src], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent", jsx: "automatic" });
  const { atipFacts, stepPlayWords } = await import(pathToFileURL(out).href);
  fs.rmSync(out, { force: true });
  if (typeof stepPlayWords !== "function") rec("AutoTeachCard.tsx exports stepPlayWords() (the hand and speed a step names)", false, "not exported: the version before the review");
  const steps = ["Play the C major scale down with your left hand, slowly", "Open Twinkle Twinkle"];
  const topic = { id: "topic:C Major", kind: "topic", label: "C Major", feature: "play_along", stepText: "C Major", minutes: 10 };
  const topicEv = { kind: "topic", label: "C Major", n: 10, miss: 4, rate: 40 };
  let f = atipFacts({ steps, weakness: "The way down slips at the thumb", decision: topic, decisionMinutes: 10, decisionEvidence: topicEv, stepAgrees: true }, "en");
  rec("a topic decision, the step about it: what = the first step, \"about 10 minutes\", why = \"C Major: 6 of 10 notes right\" (its subject and what was counted)", f.what === steps[0] && f.how === "about 10 minutes" && f.why === "C Major: 6 of 10 notes right" && f.measured && f.note === "The way down slips at the thumb", JSON.stringify([f.what.slice(0, 20), f.how, f.why, f.note]));
  rec("...and the steps under the disclosure do not repeat the one shown as WHAT", Array.isArray(f.rest) && f.rest.length === 1 && f.rest[0] === steps[1], JSON.stringify(f.rest));
  f = atipFacts({ steps, weakness: "x y z w", decision: topic, decisionMinutes: 10, decisionEvidence: topicEv, stepAgrees: false }, "en");
  rec("a step NOT about the decision: WHAT is the decision itself (\"Practise \\\"C Major\\\"\"), so the button starts what the card says", f.what === "Practise \"C Major\"" && f.why === "C Major: 6 of 10 notes right", `${f.what} · ${f.why}`);
  f = atipFacts({ steps, weakness: "x y z w", decision: { ...topic, label: "Ear gym · int", feature: "ear_training" }, decisionEvidence: { kind: "topic", label: "Ear gym · int", n: 9, miss: 6 }, stepAgrees: false }, "th");
  rec("the ear gym counts ANSWERS, not notes (th: \"ตอบถูก 3 จาก 9 ข้อ\")", f.why === "Ear gym · int: ตอบถูก 3 จาก 9 ข้อ", f.why);
  f = atipFacts({ steps, weakness: "x y z w", decision: topic, decisionEvidence: topicEv, stepAgrees: true }, "th");
  rec("a drill / song counts NOTES (th: \"เล่นถูก 6 จาก 10 โน้ต\", never \"ครั้ง\")", f.why === "C Major: เล่นถูก 6 จาก 10 โน้ต", f.why);
  /* today / yesterday by the CALENDAR: Saturday 09:00, sessions on Friday 22:00, Thursday 10:00, Saturday 08:00 */
  const now = new Date(2026, 11, 12, 9, 0).getTime();
  const struggle = (last) => atipFacts({ steps, weakness: "x y z w", decision: { kind: "topic", label: "Twinkle", feature: "pathway", stepText: "Twinkle", minutes: 5 }, decisionEvidence: { kind: "struggle", label: "Twinkle", acc: 62, count: 3, ageDays: 0, last } }, "en", undefined, now).why;
  rec("a struggle from last night (Fri 22:00, it is Sat 09:00, 11 h ago): \"yesterday\", not \"today\"", struggle(new Date(2026, 11, 11, 22, 0).getTime()) === "Twinkle: yesterday you got 62% right", struggle(new Date(2026, 11, 11, 22, 0).getTime()));
  rec("...Thursday 10:00 (47 h ago): not \"yesterday\" (\"a few days ago\")", struggle(new Date(2026, 11, 10, 10, 0).getTime()) === "Twinkle: a few days ago you got 62% right", struggle(new Date(2026, 11, 10, 10, 0).getTime()));
  rec("...Saturday 08:00: \"today\"; and with no time on record: \"last time\"", struggle(new Date(2026, 11, 12, 8, 0).getTime()) === "Twinkle: today you got 62% right" && struggle(undefined) === "Twinkle: last time you got 62% right", `${struggle(new Date(2026, 11, 12, 8, 0).getTime())} · ${struggle(undefined)}`);
  const skill = { id: "skill:ear_training", kind: "skill", skill: "ear_training", label: "ear_training", feature: "ear_training", stepText: null, minutes: 10 };
  f = atipFacts({ steps, weakness: "x y z w", decision: skill, decisionMinutes: 10, decisionEvidence: { kind: "skill", skill: "ear_training", score: 33, n: 9 }, stepAgrees: false }, "en", (sk) => (sk === "ear_training" ? "Ear Training" : ""));
  rec("a skill decision with a step about something else: WHAT \"Let's practise Ear Training\", why \"Your Ear Training score is 33 out of 100\"", f.what === "Let's practise Ear Training" && f.why === "Your Ear Training score is 33 out of 100" && f.measured, `${f.what} · ${f.why}`);
  f = atipFacts({ steps, weakness: "The way down slips at the thumb" }, "en");
  rec("no decision: the first step, the coach's own words as why, no number (and not called measured)", f.what === steps[0] && f.why === "The way down slips at the thumb" && !f.measured && !/\d/.test(f.why), String(f.why));
  f = atipFacts({ steps, weakness: "Bar 3 is wrong 40% of the time" }, "en");
  rec("no decision and the model wrote a number: NO why line on first sight (the words stay under the disclosure)", f.why === null && f.note === "Bar 3 is wrong 40% of the time", `why ${f.why} · note ${f.note}`);
  f = atipFacts({ steps, weakness: "\"Twinkle\" is still shaky (62% accuracy)", fallback: true }, "en");
  rec("a tip the app built from the records itself (fallback, no decision) keeps its real number", f.why === "\"Twinkle\" is still shaky (62% accuracy)", String(f.why));
  f = atipFacts({ steps, weakness: "x y z w", decision: topic, decisionEvidence: { kind: "topic", label: "C Major", n: NaN, miss: 4 } }, "en");
  rec("broken evidence (n not a number) gives no number at all", f.measured === false && !/NaN|undefined/.test(String(f.why)), String(f.why));
  f = atipFacts({ steps: [{ th: "เล่นสเกล", en: "Play the scale" }, 7], weakness: { th: "ก", en: "b" } }, "en");
  rec("object-shaped model fields become text, never an object (React #31)", typeof f.what === "string" && f.steps.every(x => typeof x === "string") && typeof f.note === "string", JSON.stringify(f.steps));
  if (typeof stepPlayWords === "function") {
    const w = (t) => JSON.stringify(stepPlayWords(t));
    const cases = [
      ["Play the C major scale down with your left hand, slowly", { hand: "left", tempo: 0.75 }],
      ["เล่นสเกล C เมเจอร์ขาลงด้วยมือซ้าย ช้า ๆ", { hand: "left", tempo: 0.75 }],
      ["用左手慢慢弹 C 大调音阶下行", { hand: "left", tempo: 0.75 }],
      ["اعزف سلم C الكبير نزولاً بيدك اليسرى ببطء", { hand: "left", tempo: 0.75 }],
      ["Open Twinkle Twinkle in Play Along at 70% speed", { hand: null, tempo: 0.75 }],
      ["Right hand first, then the left hand", { hand: null, tempo: null }],
      ["Play hands together until you reach 80% accuracy", { hand: "both", tempo: null }],
      ["Play it very slowly", { hand: null, tempo: 0.5 }],
    ];
    const bad = cases.filter(([t, want]) => w(t) !== JSON.stringify(want));
    rec("stepPlayWords(): the hand and the speed a step names, in th / en / zh / ar; nothing named, nothing set; an accuracy % is not a speed", bad.length === 0, bad.map(([t]) => `"${t.slice(0, 30)}" -> ${w(t)}`).join(" | ") || `${cases.length} cases`);
  }
});

/* ═══════════ card + more + later: English, light, a phone ═══════════ */
await section("card", async () => {
  const s = await member({ lang: "en" }), p = s.p;
  const up = await waitCard(p);
  rec("the tip comes up at the Pathway the default way (a member, their own 6 s interval, a rest point)", up, up ? "" : "no card within 25 s");
  if (!up) { await s.ctx.close(); return; }
  await shot(p, "en-light-closed");
  const m = await p.evaluate(measure);
  const btns = m.controls;
  rec("above the fold there are exactly two buttons: the one big button and \"Not now\"", btns.length === 2 && btns.some(b => b.go) && btns.some(b => b.later), btns.map(b => `${b.tag}:${b.text}${b.filled ? " (filled)" : ""}`).join(" | "));
  rec("...and exactly one of them is filled (the primary, the clay one)", btns.filter(b => b.filled).length === 1 && btns.filter(b => b.filled)[0].go === true, btns.filter(b => b.filled).map(b => b.text).join(" | "));
  rec("WHAT: the card names the practice (the first step: the C major scale, left hand)", !!m.whatText && /C major/i.test(m.whatText) && /left hand/i.test(m.whatText), m.whatText || "no [data-atip-what]");
  rec("HOW LONG: \"about 10 minutes\" (the decision unit's own minutes for a 40 % miss rate)", /about 10 minutes/i.test(m.how), m.how || "no [data-atip-how]");
  rec("WHY: the learner's own number from the practice log, with its subject and what was counted (\"C Major: 6 of 10 notes right\"), nothing invented", /\b6\b/.test(m.why) && /\b10\b/.test(m.why) && !/%/.test(m.why) && /C Major/.test(m.why) && /notes/.test(m.why), m.why || "no [data-atip-why]");
  rec("the header says who is talking (Coach TiGA), in a friendly line", /Coach TiGA/i.test(m.hd), m.hd || "no [data-atip-who]");
  rec("the card carries the decision id of the Daily Mentor's decision unit", m.decision === "topic:C Major", String(m.decision));
  rec("ONE disclosure, closed by default", m.disclosures === 1 && m.detOpen === false, `${m.disclosures} disclosure(s), open ${m.detOpen}`);
  rec("it fits a 412x915 screen: inside the viewport and no scrolling inside the card", m.rect.top >= 0 && m.rect.bottom <= m.vh && !m.scrolls, `top ${m.rect.top} bottom ${m.rect.bottom} of ${m.vh}, scroll ${m.sh}/${m.ch}`);
  const c = await p.evaluate(contrast);
  rec("light: every text on the card is 4.5:1 or more", c && c.min >= 4.5, c ? `lowest ${c.min} (${c.worst.map(w => `"${w.text}" ${w.ratio}`).join(", ")})` : "");
  rec("no raw {th,en,zh} object on the card and no React #31", !m.raw && R31(s.errs).length === 0, R31(s.errs).join(" | "));
  const outcome = await p.evaluate(() => { try { const l = JSON.parse(localStorage.getItem("tg_atip_outcomes") || "[]"); return l[l.length - 1] || null; } catch (e) { return null; } });
  rec("the card was logged as shown, with its decision id (usage atip/show, the outcome row)", s.state.usage.includes("atip/show") && !!outcome && outcome.decisionId === "topic:C Major", `usage ${s.state.usage.filter(u => /^atip/.test(u)).join(",")} · outcome ${outcome ? outcome.decisionId : "none"}`);

  /* more: the disclosure */
  console.log("\n── more ──");
  const opened = await openMore(p);
  await p.waitForTimeout(300);
  await shot(p, "en-light-open");
  const more = await p.evaluate(() => {
    const d = document.querySelector(".atpopup details");
    if (!d) return null;
    const vis = (e) => !!e && e.getBoundingClientRect().height > 0;
    const chart = d.querySelector("[data-atip-visual]");
    return {
      chart: vis(chart) && !!chart.querySelector("svg"), chartDir: chart ? getComputedStyle(chart).direction : null,
      fact: vis(d.querySelector("[data-atip-fact]")), diagramOrConcept: (d.querySelector("[data-atip-fact]") || {}).innerText || "",
      quiz: vis(d.querySelector("[data-atip-quiz]")), source: vis(d.querySelector("[data-atip-source]")),
      steps: [...d.querySelectorAll("[data-atip-step]")].filter(vis).map(e => e.innerText.trim().slice(0, 40)),
    };
  });
  rec("the disclosure opens", opened === true);
  /* opening it does not scroll the card: who is talking, WHAT and the whole button stay in view (it used to scroll the <details> to the top and cut the button) */
  const stay = await p.evaluate(() => {
    const card = document.querySelector(".atpopup .atpopup-card"); if (!card) return null;
    const cr = card.getBoundingClientRect();
    const inView = (sel) => { const e = card.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1 && r.top >= 0 && r.bottom <= innerHeight; };
    return { scrollTop: Math.round(card.scrollTop), who: inView("[data-atip-who]"), what: inView("[data-atip-what]"), go: inView("[data-atip-go]") };
  });
  rec("...without scrolling the card: who is talking, WHAT and the whole button are still in view", !!stay && stay.scrollTop === 0 && stay.who && stay.what && stay.go, JSON.stringify(stay));
  rec("...to the learner's own chart, the notes they missed (direction ltr)", !!more && more.chart && more.chartDir === "ltr", more ? `chart ${more.chart}, direction ${more.chartDir}` : "no disclosure");
  rec("...the \"Did you know\" fact, its source and the quiz", !!more && more.fact && more.quiz && more.source, more ? `fact ${more.fact} · quiz ${more.quiz} · source ${more.source}` : "");
  rec("...and the next step, still a way in; the step already shown as WHAT is not repeated", !!more && more.steps.length === 1 && !more.steps.some(t => m.whatText && t.slice(0, 30) === m.whatText.slice(0, 30)), more ? more.steps.join(" | ") : "");
  const cOpen = await p.evaluate(contrast);
  rec("light, the disclosure open: every text is 4.5:1 or more", cOpen && cOpen.min >= 4.5, cOpen ? `lowest ${cOpen.min} (${cOpen.worst.map(w => `"${w.text}" ${w.ratio}`).join(", ")})` : "");
  const qb = await p.$(".atpopup [data-atip-quiz]");
  if (qb) {
    await qb.click(); await p.waitForTimeout(600);
    const q = await p.evaluate(() => { const d = document.querySelector(".atpopup details"); const ch = d ? [...d.querySelectorAll("[data-atip-choice]")] : []; return { n: ch.length, timer: /\b(30|29|28)s\b/.test(d ? d.innerText : "") }; });
    await shot(p, "en-light-quiz");
    const first = await p.$(".atpopup [data-atip-choice]");
    if (first) { await first.click(); await p.waitForTimeout(500); }
    const res = await p.evaluate(() => (document.querySelector(".atpopup [data-atip-result]") || {}).innerText || "");
    rec("the quiz still runs: a 30 s clock, the choices, a result line after an answer", q.n >= 2 && q.timer && /Correct|answer is/i.test(res), `${q.n} choices · clock ${q.timer} · "${res}"`);
    rec("the quiz is logged as before (usage atip/quiz)", s.state.usage.includes("atip/quiz"), s.state.usage.filter(u => /^atip/.test(u)).join(","));
  } else rec("the quiz still runs", false, "no [data-atip-quiz]");

  /* later: "Not now" */
  console.log("\n── later ──");
  const later = await p.$(".atpopup [data-atip-later]");
  if (later) { await later.scrollIntoViewIfNeeded().catch(() => {}); await later.click(); }
  await p.waitForTimeout(700);
  const gone = await p.evaluate(() => !document.querySelector(".atpopup .atpopup-card"));
  const out2 = await p.evaluate(() => { try { const l = JSON.parse(localStorage.getItem("tg_atip_outcomes") || "[]"); return l[l.length - 1] || null; } catch (e) { return null; } });
  rec("\"Not now\" closes the card", !!later && gone, later ? "" : "no [data-atip-later]");
  rec("...and logs dismiss (usage atip/dismiss, the outcome row's action)", s.state.usage.includes("atip/dismiss") && !!out2 && out2.action === "dismiss", `usage ${s.state.usage.filter(u => /^atip/.test(u)).join(",")} · action ${out2 ? out2.action : "none"}`);
  rec("card: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ go: the one big button starts the practice it names ═══════════ */
await section("go", async () => {
  const s = await member({ lang: "en" }), p = s.p;
  if (!(await waitCard(p))) { rec("go: the card came up", false, "no card"); await s.ctx.close(); return; }
  const { tapped: go, at: where } = await tapGo(p);
  await shot(p, "en-go-landed");
  /* goToCoachStep() reads the step's own words: "the C major scale" is the song "C Major Scale" of Play Along, opened on its ready screen */
  rec("the one big button starts exactly the practice the card names: the C Major Scale, on its ready screen in Play Along", !!go && where.page === "studio" && where.ready && /C Major Scale/.test(where.title) && !where.card, go ? `page ${where.page} · ready screen ${where.ready} "${where.title.slice(0, 40)}" · card still up ${where.card}` : "no [data-atip-go]");
  rec("...with the hand and the speed the step names: \"left hand, slowly\" = Left, 0.75x on the ready screen", where.hand === "Left" && /0\.75/.test(where.speed), `hand "${where.hand}" · speed "${where.speed}"`);
  const out = await p.evaluate(() => { try { const l = JSON.parse(localStorage.getItem("tg_atip_outcomes") || "[]"); return l[l.length - 1] || null; } catch (e) { return null; } });
  rec("...and logs follow (usage atip/follow, the outcome row's action)", s.state.usage.includes("atip/follow") && !!out && out.action === "follow", `usage ${s.state.usage.filter(u => /^atip/.test(u)).join(",")} · action ${out ? out.action : "none"}`);
  rec("go: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ th and dark: Thai light / dark, English dark ═══════════ */
for (const [name, lang, mode] of [["th", "th", "light"], ["th", "th", "dark"], ["dark", "en", "dark"]]) {
  await section(name, async () => {
    const s = await member({ lang, mode }), p = s.p;
    if (!(await waitCard(p))) { rec(`${lang} ${mode}: the card came up`, false, "no card"); await s.ctx.close(); return; }
    await shot(p, `${lang}-${mode}-closed`);
    const m = await p.evaluate(measure);
    const c = await p.evaluate(contrast);
    if (lang === "th") {
      rec(`th ${mode}: what, how long (นาที) and why with the number and what was counted (6 จาก 10 โน้ต)`, !!m.whatText && /สเกล/.test(m.whatText) && /10 นาที/.test(m.how) && /6 จาก 10 โน้ต/.test(m.why), `${m.whatText} · ${m.how} · ${m.why}`);
      rec(`th ${mode}: two buttons above the fold, one filled`, m.controls.length === 2 && m.controls.filter(b => b.filled).length === 1, m.controls.map(b => b.text).join(" | "));
      rec(`th ${mode}: it fits 412x915 with no scrolling`, m.rect.top >= 0 && m.rect.bottom <= m.vh && !m.scrolls, `top ${m.rect.top} bottom ${m.rect.bottom} of ${m.vh}, scroll ${m.sh}/${m.ch}`);
    }
    rec(`${lang} ${mode}: every text on the card is 4.5:1 or more`, c && c.min >= 4.5, c ? `lowest ${c.min} (${c.worst.map(w => `"${w.text}" ${w.ratio}`).join(", ")})` : "");
    const opened = await openMore(p);
    await p.waitForTimeout(300);
    await shot(p, `${lang}-${mode}-open`);
    const c2 = await p.evaluate(contrast);
    rec(`${lang} ${mode}, the disclosure open: every text is 4.5:1 or more`, opened && c2 && c2.min >= 4.5, c2 ? `lowest ${c2.min} (${c2.worst.map(w => `"${w.text}" ${w.ratio}`).join(", ")})` : "no disclosure");
    rec(`${lang} ${mode}: no React #31, no raw object, no page errors`, !m.raw && s.errs.length === 0, s.errs.join(" | "));
    await s.ctx.close();
  });
}

/* ═══════════ long: the longest answer the app accepts ═══════════ */
await section("long", async () => {
  const s = await member({ lang: "en", tip: LONG }), p = s.p;
  if (!(await waitCard(p))) { rec("long: the card came up", false, "no card"); await s.ctx.close(); return; }
  await shot(p, "en-long-closed");
  const m = await p.evaluate(measure);
  rec("a 200-character step is clamped to two lines on first sight", m.whatLines != null && m.whatLines <= 2.1 && m.whatClamped === true, `${m.whatLines} line(s), clamped ${m.whatClamped}`);
  rec("...and the card still fits 412x915 with no scrolling", m.rect.top >= 0 && m.rect.bottom <= m.vh && !m.scrolls, `top ${m.rect.top} bottom ${m.rect.bottom} of ${m.vh}, scroll ${m.sh}/${m.ch}`);
  await openMore(p);
  await shot(p, "en-long-open");
  const full = await p.evaluate(() => { const w = document.querySelector(".atpopup [data-atip-what]"); return !!w && /stopping on F each time/.test(w.innerText) && w.scrollHeight <= w.clientHeight + 1; });
  rec("...and the whole step can be read once \"More about this\" is open (WHAT unclamped in place, not repeated below)", full);
  rec("long: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ ar: right to left ═══════════ */
await section("ar", async () => {
  const s = await member({ lang: "ar" }), p = s.p;
  if (!(await waitCard(p))) { rec("ar: the card came up", false, "no card"); await s.ctx.close(); return; }
  await p.waitForTimeout(600);   // the Arabic catalog is a lazy chunk
  await shot(p, "ar-light-closed");
  const m = await p.evaluate(measure);
  const arabic = (t) => /[؀-ۿ]/.test(t || "");
  rec("Arabic: the page is right to left and the card's own words are Arabic (header, how long, button)", m.dir === "rtl" && arabic(m.hd) && arabic(m.how) && m.controls.every(b => arabic(b.text)), `dir ${m.dir} · ${m.hd} · ${m.how} · ${m.controls.map(b => b.text).join(" | ")}`);
  rec("Arabic: two buttons above the fold, it fits", m.controls.length === 2 && m.rect.top >= 0 && m.rect.bottom <= m.vh && !m.scrolls, `${m.controls.length} buttons, bottom ${m.rect.bottom}`);
  rec("Arabic: 10 minutes takes the plural (\"حوالي 10 دقائق\", not \"10 دقيقة\")", /10 دقائق/.test(m.how), m.how);
  await openMore(p);
  await p.waitForTimeout(300);
  await shot(p, "ar-light-open");
  const dir = await p.evaluate(() => { const v = document.querySelector(".atpopup [data-atip-visual]"); return v ? getComputedStyle(v).direction : null; });
  rec("Arabic: the chart inside stays direction ltr", dir === "ltr", String(dir));
  rec("ar: no React #31, no page errors", !m.raw && s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ wide: a desktop screen ═══════════ */
await section("wide", async () => {
  const s = await member({ lang: "en", w: 1280, h: 800 }), p = s.p;
  if (!(await waitCard(p))) { rec("wide: the card came up", false, "no card"); await s.ctx.close(); return; }
  await shot(p, "en-wide-closed");
  const m = await p.evaluate(measure);
  const centred = Math.abs((m.rect.left + m.rect.right) / 2 - m.vw / 2) < 4;
  rec("on a 1280x800 screen the card stays a card: 440 px or narrower, centred, two buttons", m.rect.w <= 440 && centred && m.controls.length === 2, `${m.rect.w} px wide, centred ${centred}, ${m.controls.length} buttons`);
  rec("wide: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ zh: the third language of the idioms ═══════════ */
await section("zh", async () => {
  const s = await member({ lang: "zh" }), p = s.p;
  if (!(await waitCard(p))) { rec("zh: the card came up", false, "no card"); await s.ctx.close(); return; }
  const m = await p.evaluate(measure);
  rec("zh: Chinese header and how long, two buttons, no raw object, no errors", /TiGA/.test(m.hd) && /分钟/.test(m.how) && m.controls.length === 2 && !m.raw && s.errs.length === 0, `${m.hd} · ${m.how} · ${s.errs.join(" | ")}`);
  await s.ctx.close();
});

/* ═══════════ fallback: a generic model answer, so the app's own tip shows ═══════════ */
await section("fallback", async () => {
  const s = await member({ lang: "en", tip: GENERIC }), p = s.p;
  if (!(await waitCard(p))) { rec("fallback: the card came up", false, "no card"); await s.ctx.close(); return; }
  await shot(p, "en-fallback-closed");
  const m = await p.evaluate(measure);
  rec("fallback: the card names the decision's practice, how long is the decision's 10 minutes, the reason is the log's number with its subject", /C Major/.test(m.whatText || "") && /about 10 minutes/.test(m.how) && /C Major: 6 of 10 notes right/.test(m.why) && m.decision === "topic:C Major", `${m.whatText} · ${m.how} · ${m.why} · ${m.decision}`);
  const { tapped, at } = await tapGo(p);
  await shot(p, "en-fallback-landed");
  rec("fallback: the one big button LEAVES the Pathway and opens the practice the decision names (a ready screen in Play Along)", tapped && at.page !== "pathway" && at.ready && /C Major/.test(at.title) && !at.card, `page ${at.page} · ready ${at.ready} "${at.title.slice(0, 40)}"`);
  rec("fallback: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ jev: the model's tip demoted by Jev (score 0.6 < 1.2) ═══════════ */
await section("jev", async () => {
  const s = await member({ lang: "en", jev: 0.6 }), p = s.p;
  if (!(await waitCard(p))) { rec("jev: the card came up", false, "no card"); await s.ctx.close(); return; }
  await shot(p, "en-jev-closed");
  const m = await p.evaluate(measure);
  rec("jev-demoted tip: it keeps the decision's minutes (about 10) and its number (6 of 10 notes), not the 5-minute default and the fallback's words", /about 10 minutes/.test(m.how) && /6 of 10 notes right/.test(m.why) && m.decision === "topic:C Major", `${m.how} · ${m.why} · ${m.decision}`);
  /* the same decision on the Daily Mentor card, opened from the card itself */
  await openMore(p);
  const mentor = await p.$(".atpopup [data-atip-mentor]");
  if (mentor) { await mentor.scrollIntoViewIfNeeded().catch(() => {}); await mentor.click(); }
  await p.waitForTimeout(1500);
  const mc = await p.evaluate(() => { const t = (document.body.innerText || "").replace(/\s+/g, " "); const i = t.indexOf("Today's focus"); return i < 0 ? "" : t.slice(i, i + 160); });
  const mm = mc.match(/(\d+)\s*min\b/);
  rec("...and the Daily Mentor card gives the same decision the same minutes", !!mentor && /C Major/.test(mc) && !!mm && mm[1] === "10", mc.slice(0, 120) || "no Mentor card");
  rec("jev: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ skill: a skill decision, the model writing about something else ═══════════ */
await section("skill", async () => {
  const s = await member({ lang: "en", log: earLog(), noteMiss: null }), p = s.p;
  if (!(await waitCard(p))) { rec("skill: the card came up", false, "no card"); await s.ctx.close(); return; }
  await shot(p, "en-skill-closed");
  const m = await p.evaluate(measure);
  rec("skill: WHAT is the decision (Ear Training), not the model's C major scale; the reason is the skill's own score", /Ear Training/.test(m.whatText || "") && !/C major/i.test(m.whatText || "") && /Ear Training score is 33 out of 100/.test(m.why) && m.decision === "skill:ear_training", `${m.whatText} · ${m.why} · ${m.decision}`);
  rec("skill: the model was told the weak spot is the Ear Training skill (it used to hear \"—\")", s.state.prompts.some(t => /Ear Training skill, score 33\/100/.test(t)), (s.state.prompts[0] || "").match(/Weak spot:[^\n]*/) ? (s.state.prompts[0] || "").match(/Weak spot:[^\n]*/)[0] : "no prompt");
  const { tapped, at } = await tapGo(p);
  await shot(p, "en-skill-landed");
  rec("skill: the one big button opens the ear gym (where the decision says to practise)", tapped && at.page === "eargym" && !at.card, `page ${at.page}`);
  rec("skill: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ nodecision: nothing on record, a generic answer ═══════════ */
await section("nodecision", async () => {
  const s = await member({ lang: "en", tip: GENERIC, log: [], noteMiss: null }), p = s.p;
  if (!(await waitCard(p))) { rec("nodecision: the card came up", false, "no card"); await s.ctx.close(); return; }
  await shot(p, "en-nodecision-closed");
  const m = await p.evaluate(measure);
  rec("no decision: no number on the card (nothing measured yet), no decision id", !/\d/.test(m.why || "") && !m.decision, `why "${m.why}" · decision "${m.decision}"`);
  await openMore(p);
  /* the donut is the level ring: "NN% · Lv N · Progress" (TeachVisual); read by what it shows, not by an attribute an older build did not have */
  const donut = await p.evaluate(() => [...document.querySelectorAll(".atpopup .atip-visual")].map(e => (e.getAttribute("data-atip-visual") || "") + ":" + (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 30)));
  rec("the level donut (\"38% · Lv 3\", not about this practice) is left out of the disclosure", !donut.some(t => /^donut:|\bLv\s*\d/.test(t)), JSON.stringify(donut));
  await p.evaluate(() => { const d = document.querySelector(".atpopup details"); if (d) d.open = false; });
  const { tapped, at } = await tapGo(p);
  await shot(p, "en-nodecision-landed");
  rec("\"the next step on your Pathway\": the button opens the next lesson (it used to close the card and stay on the Pathway)", tapped && at.page !== "pathway" && !at.card, `page ${at.page}`);
  rec("nodecision: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ keys: a dialog that takes the focus, keeps Tab, closes on Escape ═══════════ */
await section("keys", async () => {
  const s = await member({ lang: "en" }), p = s.p;
  if (!(await waitCard(p))) { rec("keys: the card came up", false, "no card"); await s.ctx.close(); return; }
  await p.waitForTimeout(300);
  const inCard = () => p.evaluate(() => { const c = document.querySelector(".atpopup .atpopup-card"); return !!c && c.contains(document.activeElement); });
  rec("the card (role=dialog, aria-modal) takes the focus when it opens", await inCard(), await p.evaluate(() => document.activeElement ? document.activeElement.tagName + "." + document.activeElement.className : "none"));
  let stayed = true;
  for (let i = 0; i < 6; i++) { await p.keyboard.press("Tab"); if (!(await inCard())) { stayed = false; break; } }
  rec("...Tab stays inside it", stayed);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(600);
  const gone = await p.evaluate(() => !document.querySelector(".atpopup .atpopup-card"));
  const out = await p.evaluate(() => { try { const l = JSON.parse(localStorage.getItem("tg_atip_outcomes") || "[]"); return l[l.length - 1] || null; } catch (e) { return null; } });
  rec("...and Escape is \"Not now\": it closes and logs dismiss", gone && s.state.usage.includes("atip/dismiss") && !!out && out.action === "dismiss", `gone ${gone} · usage ${s.state.usage.filter(u => /^atip/.test(u)).join(",")}`);
  rec("keys: no page errors", s.errs.length === 0, s.errs.join(" | "));
  await s.ctx.close();
});

/* ═══════════ guest: no card, no model call ═══════════ */
await section("guest", async () => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "en-US" });
  let chat = 0;
  await ctx.route(/supabase\.co/, r => { if (/\/functions\/v1\/piano-chat/.test(r.request().url())) chat++; return r.fulfill({ status: 200, contentType: "application/json", body: "[]" }); });
  await ctx.addInitScript(({ edu, log }) => {
    if (localStorage.getItem("__seeded")) return;
    localStorage.setItem("__seeded", "1");
    sessionStorage.setItem("tiga_page", "pathway");
    localStorage.setItem("tg_guest_profile", JSON.stringify({ name: "Tester", lang: "en", age: "adult", level: "beginner", exp: 400, auto_teach_interval_min: 0.1 }));
    localStorage.setItem("tg_lang", "en"); localStorage.setItem("tg_orient_hint_seen", "1"); localStorage.setItem("tg_edu_seen", edu);
    localStorage.setItem("tg_act_log", JSON.stringify(log));
    localStorage.setItem("tg_memory", JSON.stringify({ struggles: [], mastered: [], recent: [], lastSession: Date.now() - 4 * 86400000 }));   // a long absence: one of the tip's triggers
  }, { edu: EDU_SEEN, log: practiceLog() });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
  await p.goto(BASE, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".hdr", { timeout: 45000 });
  await p.waitForTimeout(11000);
  const card = await p.evaluate(() => !!document.querySelector(".atpopup [data-atip-go], .atpopup .atpopup-steps"));
  rec("a guest gets no Auto Teaching card and no model call is made for one (a long absence seeded as the trigger)", !card && chat === 0, `card ${card} · piano-chat calls ${chat}`);
  rec("guest: no page errors", errs.length === 0, errs.join(" | "));
  await ctx.close();
});

await browser.close(); server.close();
console.log(`\n${pass} PASS, ${fail} FAIL` + (ONLY.length ? ` (only: ${ONLY.join(",")})` : "") + ` — ${DIST} — screenshots in ${SHOTS}` + (failed.length ? "\nfailed:\n - " + failed.join("\n - ") : ""));
process.exit(fail ? 1 : 0);
