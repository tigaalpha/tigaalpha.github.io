/* Card 10, Tension: a real lesson (plan R7, owner decision D of 2026-12-12: a guest spends one free use on it, as on any lesson).

   PART A, no browser (the REAL i18n.ts, pathway-data.ts and music-engine.tsx, bundled with esbuild):
     - every one of the 10 tension types x 12 keys has a local lesson in th / en / zh (and an extra language falls back to it)
     - the notes it prints equal an ORACLE written here from first principles: a chord tone takes the letter its degree names
       (the 9th takes the letter of the 2nd), and the accidental is whatever closes the gap to the formula's pitch; the oracle's
       formulas are typed out below, not read from the app's `degrees`
     - those notes are the pitches the demo plays (the transposed `demo`), so the page never names one chord and sounds another
     - the formula, the link back to card 07 / 08 ("Cmaj9 = your Cmaj7 from card 08 (C E G B) + D") and a "where it goes" line are
       there and spelled the same way; no 11th / 13th is promised; no health or hormone words
     - the cards that still have no built-in text (Block / Slash / Pad chords) still return null (they stay AI-only)

   PART B, headless Chromium on dist/ as a FRESH guest (nothing seeded at all: this check is about the free-use preview), 412x915,
   th and en (the language is picked from the header's flag menu, as a visitor would):
     flow    card 09 -> type -> key (use 1) -> Practice passed -> "Next: Tension" -> card 10 -> type -> key: the Teacher page opens
             with the lesson, >= 4 note starts, NO TrialInviteModal, tg_guest_uses goes 1 -> 2; the lit keys walk up the chord and back
             down to its root; Practice of the 9th completes in Broken style and costs nothing more
     fourth  a fresh guest: three Tension lessons are uses 1, 2, 3; the 4th start raises the invitation (reason "trial") and spends nothing

     npm run build && node scripts/verify-tension-lesson.mjs
     ONLY=pure,flow,fourth  LANGS=en,th  OUT=/some/dir  DIST=<dir>

   Supabase and analytics are refused, so nothing is written anywhere. Headless only: it hears nothing (a "note start" is an
   AudioBufferSourceNode / OscillatorNode start counted in the page) and it is not a phone. Part B exits 1 with "this check did NOT
   run" when Playwright, Chromium or dist/ is missing: that is not a pass. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const LANGS = (process.env.LANGS || "th,en").split(",").filter(Boolean);
const OUT = process.env.OUT || path.resolve("node_modules/.cache/tension-lesson");
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
const rec = (name, ok, detail) => { if (ok) pass++; else fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? " — " + detail : "")); };

/* ═══════════════ the oracle (first principles, nothing read from the app) ═══════════════ */
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MAJOR_DEG = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 9: 14 };   // the major-scale distance of each degree from the root; 9 = 2 + an octave
const FORMULA = {   // the textbook formula of each chord, typed out here
  maj9: "1 3 5 7 9", dom9: "1 3 5 b7 9", min9: "1 b3 5 b7 9", m7b5add9: "1 b3 b5 b7 9", ninesus4: "1 4 5 b7 9",
  dim9: "1 b3 b5 bb7 9", six9: "1 3 5 6 9", min69: "1 b3 5 6 9", aug9: "1 3 #5 b7 9", minmaj9: "1 b3 5 7 9",
};
const NAME = { maj9: "maj9", dom9: "9", min9: "m9", m7b5add9: "ø9", ninesus4: "9sus4", dim9: "°9", six9: "6/9", min69: "m6/9", aug9: "+9", minmaj9: "mΔ9" };
// the chord of card 08 (or the triad of card 07) each one is built on, and how many of the tension's tones it shares
const BASE = { maj9: ["08", "maj7"], dom9: ["08", "7"], min9: ["08", "m7"], m7b5add9: ["08", "ø7"], ninesus4: ["08", "7"], dim9: ["08", "°7"], six9: ["07", "major"], min69: ["07", "minor"], aug9: ["08", "+7"], minmaj9: ["08", "mΔ7"] };
const ACC = { "#": 1, "♯": 1, b: -1, "♭": -1, "𝄪": 2, "𝄫": -2 };
const parseName = (s) => { const t = String(s); let a = 0; for (const ch of [...t].slice(1)) a += ACC[ch] || 0; return { letter: t[0].toUpperCase(), acc: a }; };
const fold = (s) => { const { letter, acc } = parseName(s); return letter + (acc > 0 ? "#".repeat(acc) : "b".repeat(-acc)); };
const pcOf = (s) => { const { letter, acc } = parseName(s); return ((LETTER_PC[letter] + acc) % 12 + 12) % 12; };
// the tones of a formula on a root, spelled letter-first
function oracle(rootId, formula) {
  const r = parseName(rootId), li = LETTERS.indexOf(r.letter), rootPc = LETTER_PC[r.letter] + r.acc;
  return formula.split(" ").map(tok => {
    const deg = +tok.replace(/[#b]/g, ""), acc = (tok.match(/#/g) || []).length - (tok.match(/b/g) || []).length;
    const letter = LETTERS[(li + deg - 1) % 7];
    let a = ((rootPc + MAJOR_DEG[deg] + acc) - LETTER_PC[letter]) % 12;
    if (a > 6) a -= 12; if (a < -6) a += 12;
    return letter + (a > 0 ? "#".repeat(a) : "b".repeat(-a));
  });
}
const fmtFormula = (f) => f.split(" ").map(t => t.replace(/#/g, "♯").replace(/b/g, "♭")).join("–");
const HEALTH = /dopamine|cortisol|serotonin|oxytocin|endorphin|hormone|heal|therap|stress|anxiety|pain|blood|heart rate|โดปามีน|ฮอร์โมน|รักษาโรค|บำบัด|ความเครียด|ความดัน|多巴胺|激素|荷尔蒙|治疗|疗愈|压力|血压/i;

/* ═══════════════ PART A: the real modules ═══════════════ */
if (want("pure")) {
  const { build } = await import("esbuild");
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://x.test/" });
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.localStorage = dom.window.localStorage; globalThis.sessionStorage = dom.window.sessionStorage;
  try { Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true }); } catch (e) {}
  const entry = `export { localPathwayLesson } from "./i18n"; export { PATHWAY } from "./pathway-data"; export * as ME from "./music-engine"; export { by, loadCatalog as loadLang } from "./lang-extra";`;
  const bundle = path.join(OUT, "pure-bundle.mjs");
  await build({
    entryPoints: ["ENTRY"], bundle: true, format: "esm", outfile: bundle, platform: "node", logLevel: "error",
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
    loader: { ".ts": "ts", ".tsx": "tsx" }, jsx: "automatic", define: { "import.meta.env": "{}" },
    plugins: [{ name: "entry", setup(b) {
      b.onResolve({ filter: /^ENTRY$/ }, () => ({ path: "entry-tension.js", namespace: "entry" }));
      b.onLoad({ filter: /.*/, namespace: "entry" }, () => ({ contents: entry, loader: "js", resolveDir: path.resolve(".") }));
    } }],
  });
  const { localPathwayLesson, PATHWAY, ME, by, loadLang } = await import(pathToFileURL(bundle).href);
  const stage = PATHWAY.find(s => s.id === "tension");
  rec("card 10 (tension) exists with its 10 types", !!stage && Array.isArray(stage.types) && stage.types.length === 10 && Object.keys(FORMULA).every(id => stage.types.some(t => t.id === id)), stage ? stage.types.map(t => t.id).join(",") : "none");
  rec("every tension type carries 5 degrees, the last one [9, 14] (the 9th: letter of the 2nd, a major 9th up)", stage.types.every(t => Array.isArray(t.degrees) && t.degrees.length === 5 && t.degrees[4][0] === 9 && t.degrees[4][1] === 14), stage.types.filter(t => !t.degrees).map(t => t.id).join(","));
  const sub = [stage.subtitle.th, stage.subtitle.en, stage.subtitle.zh];
  rec("the card's subtitle no longer promises 11ths and 13ths (th / en / zh) and names the 9th", sub.every(s => !/11|13|十一|十三/.test(s) && /9|九/.test(s)), sub.join(" | "));

  const bad = [], badSound = [], badLink = [], badMisc = [];
  let n = 0;
  for (const t of stage.types) {
    for (const k of ME.KEYS_12) {
      const want5 = oracle(k.id, FORMULA[t.id]);
      // the demo the page PLAYS: the C demo transposed into the key (sharps-only table): its pitch classes must be the oracle's
      const sound = ME.transposeNotes(t.demo, ME.semisFromC(k.id)).map(pcOf);
      if (JSON.stringify(sound) !== JSON.stringify(want5.map(pcOf))) badSound.push(`${t.id}/${k.id}: plays ${sound.join(",")} vs ${want5.join(" ")}`);
      // the app's own call (learnTopic): the spelled notes it passes are spellFromRoot(key, degrees)
      const spelled = ME.spellFromRoot(k.id, t.degrees);
      const base4 = BASE[t.id][1] === "major" || BASE[t.id][1] === "minor" ? want5.slice(0, 3) : t.id === "ninesus4" ? oracle(k.id, "1 3 5 b7") : want5.slice(0, 4);
      for (const lang of ["th", "en", "zh"]) {
        n++;
        const fullTitle = `${by(t.label, lang)} ${by(stage.title, lang)}`;
        const txt = localPathwayLesson(stage, k.id, k.name, t, spelled, fullTitle, lang, "major");
        if (typeof txt !== "string" || !txt.length) { bad.push(`${t.id}/${k.id}/${lang}: no lesson`); continue; }
        if (/undefined|null|NaN|\[object/.test(txt)) badMisc.push(`${t.id}/${k.id}/${lang}: a hole in the text`);
        if (HEALTH.test(txt)) badMisc.push(`${t.id}/${k.id}/${lang}: a health / hormone word: ${txt.match(HEALTH)[0]}`);
        if (/11|13|十一|十三/.test(txt.replace(/\d{2}:/g, ""))) badMisc.push(`${t.id}/${k.id}/${lang}: mentions an 11th / 13th`);
        const re = lang === "en" ? /^Notes: (.+?) \(/m : lang === "th" ? /^โน้ต: (.+?) \(/m : /^音符：(.+?)（/m;
        const m = txt.match(re);
        const notes = m ? m[1].trim().split(/\s+/) : [];
        if (JSON.stringify(notes.map(fold)) !== JSON.stringify(want5)) { bad.push(`${t.id}/${k.id}/${lang}: prints ${notes.join(" ")}, oracle ${want5.join(" ")}`); continue; }
        // the 9th carries the letter of the 2nd
        if (parseName(notes[4]).letter !== LETTERS[(LETTERS.indexOf(parseName(k.id).letter) + 1) % 7]) bad.push(`${t.id}/${k.id}/${lang}: the 9th ${notes[4]} is not on the letter of the 2nd`);
        const fl = lang === "en" ? "Formula: " : lang === "th" ? "สูตร: " : "公式：";
        if (!txt.includes(fl + fmtFormula(FORMULA[t.id]))) badMisc.push(`${t.id}/${k.id}/${lang}: formula line missing (${fmtFormula(FORMULA[t.id])})`);
        if (!/⚡/.test(txt.split("\n")[0]) || !txt.includes(k.name)) badMisc.push(`${t.id}/${k.id}/${lang}: header`);
        // the link back: "<root><name> = your <root><base> from card 08 (<base notes>) + ..."
        const card = BASE[t.id][0];
        const linkRe = lang === "en" ? new RegExp(`^Built on card ${card}: (.+)$`, "m") : lang === "th" ? new RegExp(`^ต่อยอดจากการ์ด ${card}: (.+)$`, "m") : new RegExp(`^建立在卡片 ${card} 上：(.+)$`, "m");
        const lm = txt.match(linkRe);
        const link = lm ? lm[1] : "";
        const par = link.match(lang === "zh" ? /（([^）]+)）/ : /\(([^)]+)\)/);
        const baseNotes = par ? par[1].trim().split(/\s+/).map(fold) : [];
        const chordName = notes[0] + NAME[t.id];
        const ninthOk = link.includes("+ " + notes[4]) || (lang === "zh" && link.includes("再加 " + notes[4])) || (lang === "th" && link.includes("เพิ่ม " + notes[4]));
        if (!lm || !link.startsWith(chordName + " = ") || JSON.stringify(baseNotes) !== JSON.stringify(base4) || !ninthOk) badLink.push(`${t.id}/${k.id}/${lang}: "${link}"`);
        else if (BASE[t.id][1] !== "major" && BASE[t.id][1] !== "minor" && !link.includes(notes[0] + BASE[t.id][1])) badLink.push(`${t.id}/${k.id}/${lang}: base chord name missing in "${link}"`);
        const cl = lang === "en" ? /^Character: .{8,}$/m : lang === "th" ? /^ลักษณะเสียง: .{8,}$/m : /^音色：.{4,}$/m;
        const gl = lang === "en" ? /^Where it goes: .{8,}$/m : lang === "th" ? /^ไปต่อที่ไหน: .{8,}$/m : /^走向：.{4,}$/m;
        if (!cl.test(txt) || !gl.test(txt)) badMisc.push(`${t.id}/${k.id}/${lang}: character / where-it-goes line missing`);
      }
    }
  }
  rec(`all ${stage.types.length} types x 12 keys x th/en/zh (${n} lessons) exist and print exactly the oracle's notes, the 9th on the letter of the 2nd`, bad.length === 0, bad.slice(0, 4).join(" · "));
  rec("the printed notes are the pitches the demo plays (the transposed demo), in every key", badSound.length === 0, badSound.slice(0, 3).join(" · "));
  rec("every lesson links back to the chord of card 07 / 08 it is built on, with that chord's notes spelled the same way", badLink.length === 0, badLink.slice(0, 3).join(" · "));
  rec("every lesson has its formula, header, character and where-it-goes lines, no hole, no 11th / 13th, no health or hormone word", badMisc.length === 0, badMisc.slice(0, 4).join(" · "));
  {
    const t = stage.types.find(x => x.id === "maj9"), C = ME.KEYS_12.find(k => k.id === "C");
    const en = localPathwayLesson(stage, "C", "C", t, ME.spellFromRoot("C", t.degrees), "Major 9 Tension", "en", "major");
    rec('the task\'s own example: "Cmaj9 = your Cmaj7 from card 08 (C E G B) + D"', !!C && en.includes("Cmaj9 = your Cmaj7 from card 08 (C E G B) + D"), en.split("\n").find(l => /^Built on/.test(l)));
    const d = stage.types.find(x => x.id === "dim9"), ab = localPathwayLesson(stage, "Ab", "A♭", d, ME.spellFromRoot("Ab", d.degrees), "x", "en", "major");
    rec("double flats are written, not dodged: A♭°9 = A♭ C♭ E𝄫 G𝄫 B♭", /^Notes: A♭ C♭ E𝄫 G𝄫 B♭ /m.test(ab), (ab.match(/^Notes: .*$/m) || [""])[0]);
    const s = stage.types.find(x => x.id === "ninesus4"), fs9 = localPathwayLesson(stage, "F#", "F♯", s, ME.spellFromRoot("F#", s.degrees), "x", "en", "major");
    rec("9sus4 links to the 7th of card 08 with its 3rd raised: F♯9sus4 = your F♯7 (F♯ A♯ C♯ E) with A♯ raised to B, + G♯", fs9.includes("F♯9sus4 = your F♯7 from card 08 (F♯ A♯ C♯ E) with A♯ raised to B, + G♯"), (fs9.match(/^Built on.*$/m) || [""])[0]);
    const g = stage.types.find(x => x.id === "dom9"), g9 = localPathwayLesson(stage, "G", "G", g, ME.spellFromRoot("G", g.degrees), "x", "en", "major");
    rec("the dominant 9th says where it resolves: G9 -> C (C E G)", /^Where it goes: to C \(C E G\), the chord a 4th up/m.test(g9), (g9.match(/^Where it goes.*$/m) || [""])[0]);
  }
  // an extra language gets the English lesson (catalogue later), never nothing
  try { if (loadLang) await loadLang("ja"); } catch (e) {}
  const ja = localPathwayLesson(stage, "C", "C", stage.types[0], ME.spellFromRoot("C", stage.types[0].degrees), "x", "ja", "major");
  rec("an extra language (ja) gets a lesson too (English until the catalogue has it)", typeof ja === "string" && /C E G B D/.test(ja), String(ja).slice(0, 60));
  // the cards that still have no built-in text stay AI-only (smoke-guest-trial's "AI-only lesson" case uses Block Chords now)
  const aiOnly = ["blockchord", "slashchord", "padchord"].map(id => PATHWAY.find(s => s.id === id)).filter(Boolean);
  rec("Block / Slash / Pad chords still have no built-in text (they stay AI-only)", aiOnly.length === 3 && aiOnly.every(st => localPathwayLesson(st, "C", "C", null, ME.transposeNotes(st.demo, 0), "x", "en", "major") === null));
}

/* ═══════════════ PART B: the built app, as a fresh guest ═══════════════ */
const BROWSER = ["flow", "fourth"].filter(want);
if (BROWSER.length) {
  let pwm = null;
  try { pwm = await import("playwright"); } catch (e) {
    try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); } catch (e2) { pwm = null; }
  }
  const ROOT = path.resolve(process.env.DIST || "dist");
  if (!pwm || !fs.existsSync(path.join(ROOT, "index.html"))) {
    console.log("\nthis check did NOT run: " + (!pwm ? "Playwright is not installed" : ROOT + "/index.html is missing (npm run build first)"));
    console.log(pass + " PASS, " + fail + " FAIL (pure part only)");
    process.exit(1);
  }
  const pw = pwm.chromium ? pwm : pwm.default;
  const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wasm": "application/wasm" };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split("?")[0]);
    let fp = path.join(ROOT, u === "/" ? "/index.html" : u);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const HOST = "www.tigaalpha.com", BASE = `http://${HOST}:${server.address().port}/`;   // the owner's domain, mapped to the local server
  let b;
  try { b = await pw.chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`, "--autoplay-policy=no-user-gesture-required"] }); }
  catch (e) { console.log("\nthis check did NOT run: Chromium could not start (" + String(e && e.message || e).split("\n")[0] + ")"); server.close(); process.exit(1); }

  /* A FRESH guest: nothing in localStorage at all (no language, no test door, no tg_guest_unlimited: this check is about the
     preview). A microphone / MIDI that refuse, and every audio start counted, the way the other harnesses do it. */
  async function guest(lang) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: lang === "th" ? "th-TH" : "en-US" });
    await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
    await ctx.route(/googleapis|google-analytics|googletagmanager|doubleclick|facebook|clarity|posthog|sentry|tiktok/, r => r.abort());
    await ctx.addInitScript(() => {
      try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
      try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
      try {
        window.__starts = [];
        const o = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function () { try { window.__starts.push(performance.now()); } catch (e) {} return o.apply(this, arguments); };
        const s = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function () { try { window.__starts.push(performance.now()); } catch (e) {} return s.apply(this, arguments); };
      } catch (e) {}
    });
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
    p.on("console", m => { if (m.type() === "error" && /Minified React|Cannot read|is not a function|is not defined/.test(m.text())) errs.push("console: " + m.text().slice(0, 200)); });
    await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2800);
    await p.evaluate(() => { const c = document.querySelector("[data-cookie-necessary]"); if (c) c.click(); });   // a cookie bar, if any, answered as a visitor would
    // the language, picked from the header's flag menu
    await p.click(".flagbtn"); await p.waitForTimeout(300);
    const idx = { th: 0, en: 1, zh: 2 }[lang];
    await p.evaluate((i) => { const it = document.querySelectorAll(".flagmenu .flagitem")[i]; if (it) it.click(); }, idx);
    await p.waitForTimeout(700);
    return { ctx, p, errs, lang };
  }
  const shot = (s, name) => s.p.screenshot({ path: path.join(OUT, `tension-${name}-${s.lang}.png`) });
  const pageOf = (p) => p.evaluate(() => sessionStorage.getItem("tiga_page"));
  const uses = (p) => p.evaluate(() => localStorage.getItem("tg_guest_uses"));
  const has = async (p, sel) => !!(await p.$(sel));
  const txt = async (p, sel) => { const e = await p.$(sel); return e ? ((await e.innerText()) || "").replace(/\s+/g, " ").trim() : null; };
  async function clear(p) {   // a tip or a badge curtain that drops over the page is closed the way a learner closes it
    for (let i = 0; i < 6; i++) {
      const did = await p.evaluate(() => { const q = (s) => document.querySelector(s); const x = q(".atpopup .atpopup-x") || q(".atpopup button") || q(".lvup"); if (x) { x.click(); return true; } return false; });
      if (!did) break; await p.waitForTimeout(350);
    }
  }
  const tapKey = (p, sel) => p.evaluate((sel) => { const k = document.querySelector(sel); if (!k) return false; k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, pressure: 0.5 })); window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); k.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); return true; }, sel);
  // open a lesson card's picker, choose the type by its symbol (when the card has types) and tap the key: the tap that starts a lesson
  async function openLesson(p, cardId, symbol, keyName) {
    await clear(p);
    if (!(await p.$(".keypanel .keygrid")) && !(await p.$(".keypanel div[style*='repeat(2'] button"))) {
      await p.evaluate((id) => { const e = document.getElementById("pcard-" + id); if (e) e.scrollIntoView({ block: "center" }); }, cardId);
      await p.waitForTimeout(300); await p.click("#pcard-" + cardId); await p.waitForSelector(".keypanel", { timeout: 8000 }); await p.waitForTimeout(400);
    }
    if (symbol != null && !(await p.$(".keypanel .keygrid"))) {
      const ok = await p.evaluate((sym) => { const bt = [...document.querySelectorAll(".keypanel div[style*='repeat(2'] button")].find(x => (x.querySelector("span") || {}).textContent === sym); if (!bt) return false; bt.click(); return true; }, symbol);
      if (!ok) throw new Error("no type button " + symbol);
      await p.waitForTimeout(450);
    }
    await clear(p);
    await p.evaluate(() => { window.__starts.length = 0; window.__lit = []; });
    const t0 = await p.evaluate(() => performance.now());
    const hit = await p.evaluate((k) => { const bt = [...document.querySelectorAll(".keypanel .keygrid .keybtn")].find(x => (x.innerText || "").trim().split(/\s+/)[0] === k); if (!bt) return false; bt.click(); return true; }, keyName);
    if (!hit) throw new Error("no key button " + keyName);
    return t0;
  }
  // the Teacher page's lit keys over time (the note comes from the key's React key, which is its note name)
  async function watchLit(p, ms) {
    await p.evaluate((ms) => new Promise(res => {
      const noteOf = (el) => { const k = Object.keys(el).find(x => x.startsWith("__reactFiber")); return k && el[k] ? el[k].key : null; };
      let last = "";
      const end = performance.now() + ms;
      const tick = () => {
        const lit = [...document.querySelectorAll(".pw .pk.lit")].map(noteOf).filter(Boolean).join("+");
        if (lit && lit !== last) window.__lit.push(lit);
        last = lit;
        if (performance.now() < end) setTimeout(tick, 40); else res();
      };
      tick();
    }), ms);
    return p.evaluate(() => window.__lit.slice());
  }
  const onsets = (arr, from) => { const t = arr.filter(x => x >= from).sort((a, b) => a - b); let n = 0, prev = -1e9; for (const x of t) { if (x - prev > 80) n++; prev = x; } return n; };
  async function practiseToEnd(p) {
    await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(800);
    let taps = 0;
    for (let i = 0; i < 80; i++) {
      if (await p.$(".presultwrap")) break;
      if (!(await tapKey(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(220); continue; }
      taps++; await p.waitForTimeout(200);
    }
    await p.waitForSelector(".presultwrap", { timeout: 15000 }); await p.waitForTimeout(1600);
    await clear(p);
    return { taps, acc: parseInt((await txt(p, ".prring")) || "0", 10) };
  }

  /* ── card 09 -> Next -> card 10 -> type -> key: the lesson, as one of the three free uses ── */
  if (want("flow")) {
    // en: Major 9 in C (the "Cmaj9 = your Cmaj7 from card 08 + D" example); th: Dominant 9 in D♭ (its ♭7 is C♭, spelled as such)
    const PLAN = {
      en: { sym: "Δ9", key: "C", lit: ["C4", "E4", "G4", "B4", "D5", "B4", "G4", "E4", "C4"], notes: "C E G B D", link: "Cmaj9 = your Cmaj7 from card 08 (C E G B) + D", title: /^Next: Tension/ },
      th: { sym: "9", key: "D♭", lit: ["C#4", "F4", "G#4", "B4", "D#5", "B4", "G#4", "F4", "C#4"], notes: "D♭ F A♭ C♭ E♭", link: "D♭9 = D♭7 ที่คุณเล่นในการ์ด 08 (D♭ F A♭ C♭) + E♭", title: /^ต่อไป: เทนชั่น/ },
      zh: { sym: "Δ9", key: "C", lit: ["C4", "E4", "G4", "B4", "D5", "B4", "G4", "E4", "C4"], notes: "C E G B D", link: "Cmaj9 = 你在卡片 08 弹过的 Cmaj7（C E G B）+ D", title: /^下一步：张力音/ },
    };
    for (const lang of LANGS) {
      const P = PLAN[lang]; if (!P) continue;
      const s = await guest(lang), p = s.p;
      try {
        rec(`[${lang}] a fresh guest lands on the Pathway, nothing used yet`, (await pageOf(p)) === "pathway" && (await uses(p)) === null && !(await has(p, "[data-trial-invite]")));
        const nos = await p.evaluate(() => Object.fromEntries(["triad", "seventh", "progression", "tension"].map(id => [id, ((document.querySelector("#pcard-" + id + " .pcardlevel") || {}).textContent || "").trim()])));
        rec(`[${lang}] the lesson's "card 07 / card 08" are the Triad and 7th Chord cards (07, 08, 09 Progression, 10 Tension)`, nos.triad === "07" && nos.seventh === "08" && nos.progression === "09" && nos.tension === "10", JSON.stringify(nos));
        const sub = await txt(p, "#pcard-tension .pcardsub");
        rec(`[${lang}] card 10's subtitle names the 9th and no longer promises 11 / 13`, !!sub && !/11|13/.test(sub) && /9/.test(sub), String(sub));
        // card 09: a progression lesson (use 1), its Practice passed
        await openLesson(p, "progression", "I vi ii V", "C"); await p.waitForTimeout(2600); await clear(p);
        rec(`[${lang}] card 09's lesson opens (use 1)`, (await pageOf(p)) === "sensei" && (await uses(p)) === "1" && !(await has(p, "[data-trial-invite]")), `page ${await pageOf(p)}, uses ${await uses(p)}`);
        await p.click(".nowcard-go");
        const r9 = await practiseToEnd(p);
        const nextLabel = await txt(p, '[data-prgo="next"]');
        rec(`[${lang}] card 09's Practice passes (${r9.acc} %) and its ONE Next button names card 10`, r9.acc >= 85 && P.title.test(nextLabel || ""), String(nextLabel));
        await shot(s, "09-result");
        await p.click('[data-prgo="next"]'); await p.waitForTimeout(1300); await clear(p);
        const head = await txt(p, ".keypanel .keypanel-head");
        const typeBtns = await p.$$eval(".keypanel div[style*='repeat(2'] button", els => els.length);
        rec(`[${lang}] Next opens card 10 on the Pathway with its 10 types to pick`, (await pageOf(p)) === "pathway" && /Tension|เทนชั่น|张力音/.test(head || "") && typeBtns === 10, `${await pageOf(p)} · ${head} · ${typeBtns} types`);
        await shot(s, "10-types");
        // card 10: type -> key = the Teacher page, the lesson, one more use
        const t0 = await openLesson(p, "tension", P.sym, P.key);
        const lit = await watchLit(p, 4800);
        const starts = await p.evaluate(() => window.__starts.slice());
        const pg = await pageOf(p), u = await uses(p), inv = await has(p, "[data-trial-invite]");
        rec(`[${lang}] card 10 -> ${P.sym} -> ${P.key} opens the Teacher page with NO invitation, and it is use 2`, pg === "sensei" && !inv && u === "2", `page ${pg}, invite ${inv}, uses ${u}`);
        const nOn = onsets(starts, t0 + 150);
        rec(`[${lang}] the demo sounds: >= 4 note starts`, nOn >= 4, `${nOn} onsets (${starts.length} audio starts)`);
        const singles = lit.filter(x => !x.includes("+"));
        rec(`[${lang}] the demo walks up the chord and back down, ending on its root (resolved to the root, broken style)`, JSON.stringify(singles) === JSON.stringify(P.lit), singles.join(" "));
        await clear(p);
        const msgs = (await p.evaluate(() => (document.querySelector(".msgs") || document.body).innerText)) || "";
        rec(`[${lang}] the lesson text is there, spelled letter-first: ${P.notes}`, msgs.includes(P.notes) && msgs.includes(P.link), (msgs.split("\n").find(l => /card 08|การ์ด 08|卡片 08/.test(l)) || msgs.slice(0, 120)).slice(0, 140));
        await shot(s, "10-teacher");
        // Practice of the 9th, Broken style: it completes, and it is part of the lesson's use
        const style = await txt(p, ".chordstylebtn.on");
        const isBroken = await p.evaluate(() => { const b = document.querySelectorAll(".chordstylerow .chordstylebtn"); return b.length === 2 && b[0].classList.contains("on"); });
        if (!isBroken) { await p.evaluate(() => { const b = document.querySelectorAll(".chordstylerow .chordstylebtn"); if (b[0]) b[0].click(); }); await p.waitForTimeout(600); }
        rec(`[${lang}] the Teacher page offers Broken / Block and Broken is on`, await p.evaluate(() => { const b = document.querySelectorAll(".chordstylerow .chordstylebtn"); return b.length === 2 && b[0].classList.contains("on"); }), String(style));
        await clear(p);
        await p.click(".nowcard-go");
        const r10 = await practiseToEnd(p);
        rec(`[${lang}] Practice of the 9th completes in Broken style: 5 taps, ${r10.acc} %`, r10.taps === 5 && r10.acc === 100 && (await has(p, ".presultwrap")), `${r10.taps} taps, ${r10.acc} %`);
        rec(`[${lang}] ...and costs nothing more (uses still 2, no invitation)`, (await uses(p)) === "2" && !(await has(p, "[data-trial-invite]")), `uses ${await uses(p)}`);
        await shot(s, "10-practice-result");
        rec(`[${lang}] flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] flow ran to the end`, false, String(e && e.message || e).slice(0, 220)); await shot(s, "flow-FAILED").catch(() => {}); }
      await s.ctx.close();
    }
  }

  /* ── a fresh guest's 4th start still raises the invitation (Tension lessons are counted like any lesson) ── */
  if (want("fourth")) {
    const lang = LANGS.includes("th") ? "th" : LANGS[0];
    const s = await guest(lang), p = s.p;
    try {
      const keys = ["C", "G", "D", "A"];
      for (let i = 0; i < 3; i++) {
        await openLesson(p, "tension", "Δ9", keys[i]); await p.waitForTimeout(1800); await clear(p);
        rec(`[${lang}] Tension lesson ${i + 1} (${keys[i]}) opens and is use ${i + 1}`, (await pageOf(p)) === "sensei" && (await uses(p)) === String(i + 1) && !(await has(p, "[data-trial-invite]")), `page ${await pageOf(p)}, uses ${await uses(p)}`);
        await p.click(".senseiback"); await p.waitForTimeout(1100); await clear(p);
      }
      await openLesson(p, "tension", "Δ9", keys[3]); await p.waitForTimeout(900);
      const inv = await has(p, "[data-trial-invite]"), reason = inv ? await p.getAttribute("[data-trial-invite]", "data-reason") : null;
      rec(`[${lang}] the 4th start raises the invitation (reason "trial"), spends nothing and opens no half lesson`, inv && reason === "trial" && (await uses(p)) === "3" && (await pageOf(p)) === "pathway", `invite ${inv}, reason ${reason}, uses ${await uses(p)}, page ${await pageOf(p)}`);
      await shot(s, "fourth-invite");
      rec(`[${lang}] fourth: no page errors`, s.errs.length === 0, s.errs.join(" | "));
    } catch (e) { rec(`[${lang}] fourth-start check ran to the end`, false, String(e && e.message || e).slice(0, 220)); await shot(s, "fourth-FAILED").catch(() => {}); }
    await s.ctx.close();
  }
  await b.close(); server.close();
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
