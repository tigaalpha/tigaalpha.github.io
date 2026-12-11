/* The doors of the Learning Pathway (cards 01, 03, 04, 05, 06): what each one opens, and where it leads next.

   PART A, no browser (the REAL music-engine.tsx and play-along-progress.ts, bundled with esbuild):
     - every scale drill of Play Along (12 keys x major / natural / harmonic / melodic minor x both hands) carries the
       teacher's approved fingering (FINGERINGS_RH / LH): the eight fingers up, the same fingers back down; a handful of
       keys are also pinned to numbers written out here, so a changed table cannot pass by agreeing with itself
     - "left hand" of a drill is the drill itself an octave lower, "both" is the two hands together; a SONG's left hand is
       still its accompaniment and its fingers still come from the heuristic
     - after a drill, "next" is the next key of the same kind (C major, then G major ... round the circle), never a tune
     - a drill's stars are also kept per hand

   PART B, headless Chromium on dist/ as a fresh guest (no account, nothing seeded but the language and the test doors):
     lesson   card 01 -> a lesson -> Practice -> pass -> ONE "Next: <card 02>" button -> the song list -> Back = the Pathway;
              the lit key is the right hand's blue, a wrong key does not break the round
     drill    card 04 -> the drill list ("start here" on the first key) -> C major: fingers 1 2 3 1 2 3 4 5 on the notes ->
              clean run -> "left hand" (the scale, an octave lower, LH fingers) -> "both hands" -> "Next key: G Major" opens G major
     chords   card 05 -> the progression demo is scheduled forward only, chord by chord -> "Play with the beat" opens the
              same chords as a Play Along drill, and it starts

     npm run build && node scripts/verify-pathway-doors.mjs
     metro    the app-wide metronome is the wood block, scheduled on the audio clock exactly one beat apart

     ONLY=pure,lesson node scripts/verify-pathway-doors.mjs      # a subset: pure, lesson, drill, chords, metro, skin
     LANGS=en,th OUT=/some/dir node scripts/verify-pathway-doors.mjs   # screenshots doors-<screen>-<lang>.png land in OUT

   Supabase is blocked, so nothing is written anywhere. Headless only: it cannot hear a sound or feel a phone. Part B exits 1
   with "did NOT run" when Playwright, Chromium or dist/ is missing: that is not a pass. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const LANGS = (process.env.LANGS || "en,th").split(",").filter(Boolean);
const OUT = process.env.OUT || path.resolve("node_modules/.cache/pathway-doors");
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
const rec = (name, ok, detail) => { if (ok) pass++; else fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? " — " + detail : "")); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ═══════════════ PART A: the real modules ═══════════════ */
if (want("pure")) {
  const { build } = await import("esbuild");
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://x.test/" });
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.localStorage = dom.window.localStorage; globalThis.sessionStorage = dom.window.sessionStorage;
  try { Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true }); } catch (e) {}
  const entry = `export * as ME from "./music-engine"; export * as PR from "./play-along-progress"; export { SONGS } from "./songs-data";`;
  const bundle = path.join(OUT, "pure-bundle.mjs");
  await build({
    entryPoints: ["ENTRY"], bundle: true, format: "esm", outfile: bundle, platform: "node", logLevel: "error",   // esm: songs-data.ts has a top-level await
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
    loader: { ".ts": "ts", ".tsx": "tsx" }, jsx: "automatic", define: { "import.meta.env": "{}" },
    plugins: [{ name: "entry", setup(b) {
      b.onResolve({ filter: /^ENTRY$/ }, () => ({ path: "entry-pathway-doors.js", namespace: "entry" }));
      b.onLoad({ filter: /.*/, namespace: "entry" }, () => ({ contents: entry, loader: "js", resolveDir: path.resolve(".") }));
    } }],
  });
  const { ME, PR, SONGS } = await import(pathToFileURL(bundle).href);

  const upDown = (f) => f.concat(f.slice(0, 7).reverse());
  const fingersOf = (d, hand) => d.notes.filter(n => n.hand === hand).map(n => n.finger);
  const namesOf = (d, hand) => d.notes.filter(n => n.hand === hand).map(n => n.note);
  const down8 = (n) => n.replace(/(\d)$/, (m) => String(+m - 1));
  const FAMILIES = [["major", ME.MAJOR_SCALE_SONGS], ...ME.MINOR_TYPES.map(t => [t.key, ME.MINOR_SCALE_SONGS[t.key]])];

  // 1 · numbers written out here (the owner's table as the AI is told it, FINGERING_REF), not read back from the code
  const PIN = {
    sc_major_C: [[1, 2, 3, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 3, 2, 1]],
    sc_major_G: [[1, 2, 3, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 3, 2, 1]],
    sc_major_F: [[1, 2, 3, 4, 1, 2, 3, 4], [5, 4, 3, 2, 1, 3, 2, 1]],
    sc_major_B: [[1, 2, 3, 1, 2, 3, 4, 5], [4, 3, 2, 1, 4, 3, 2, 1]],
    "sc_major_F#": [[2, 3, 4, 1, 2, 3, 1, 2], [4, 3, 2, 1, 3, 2, 1, 4]],
    "sc_major_C#": [[2, 3, 1, 2, 3, 4, 1, 2], [3, 2, 1, 4, 3, 2, 1, 3]],   // D flat major
    "sc_major_A#": [[2, 1, 2, 3, 1, 2, 3, 4], [3, 2, 1, 4, 3, 2, 1, 3]],   // B flat major
    "sc_major_D#": [[3, 1, 2, 3, 4, 1, 2, 3], [3, 2, 1, 4, 3, 2, 1, 3]],   // E flat major
    sc_naturalminor_A: [[1, 2, 3, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 3, 2, 1]],
    sc_harmonicminor_F: [[1, 2, 3, 4, 1, 2, 3, 4], [5, 4, 3, 2, 1, 3, 2, 1]],
    "sc_melodicminor_C#": [[3, 4, 1, 2, 3, 1, 2, 3], [3, 2, 1, 4, 3, 2, 1, 3]],   // C sharp minor (owner's correction 2026-10-14)
    sc_naturalminor_B: [[1, 2, 3, 1, 2, 3, 4, 5], [4, 3, 2, 1, 4, 3, 2, 1]],
  };
  const all = FAMILIES.flatMap(([, list]) => list);
  let pinBad = [];
  for (const [id, [rh, lh]] of Object.entries(PIN)) {
    const s = all.find(x => x.id === id);
    if (!s) { pinBad.push(id + ": no such drill"); continue; }
    if (!eq(fingersOf(ME.expandSong(s, "right"), "right"), upDown(rh))) pinBad.push(id + " RH " + fingersOf(ME.expandSong(s, "right"), "right").join(""));
    if (!eq(fingersOf(ME.expandSong(s, "left"), "left"), upDown(lh))) pinBad.push(id + " LH " + fingersOf(ME.expandSong(s, "left"), "left").join(""));
  }
  rec("C major, right hand: 1 2 3 1 2 3 4 5 going up, 4 3 2 1 3 2 1 coming down", eq(fingersOf(ME.expandSong(ME.MAJOR_SCALE_SONGS[0], "right"), "right"), [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1]));
  rec(`${Object.keys(PIN).length} drills pinned to fingerings written out in this file (both hands)`, pinBad.length === 0, pinBad.join(" · "));

  // 2 · every key x every scale type x both hands = the approved table, in "right", "left" and "both"
  for (const [type, list] of FAMILIES) {
    for (const hand of ["right", "left"]) {
      const bad = [];
      for (const s of list || []) {
        const tbl = ME.getFingers(s.scaleKey, "scale", hand);
        if (!tbl || tbl.length !== 8) { bad.push(s.id + ": no approved fingering"); continue; }
        const wantF = upDown(tbl);
        const solo = fingersOf(ME.expandSong(s, hand), hand), duo = fingersOf(ME.expandSong(s, "both"), hand);
        if (!eq(solo, wantF)) bad.push(s.id + " " + hand + " " + solo.join(""));
        if (!eq(duo, wantF)) bad.push(s.id + " both/" + hand + " " + duo.join(""));
        if (!solo.every(f => f >= 1 && f <= 5)) bad.push(s.id + " finger out of 1-5");
      }
      rec(`${type}, ${hand} hand: all 12 keys carry the approved fingering (alone and in both-hands mode)`, (list || []).length === 12 && bad.length === 0, bad.slice(0, 4).join(" · "));
    }
  }
  rec("the table really holds all 24 keys for each hand (no drill falls back to the heuristic)", all.every(s => ME.drillFingers(s, "right", 15) && ME.drillFingers(s, "left", 15)) && all.length === 48);
  rec("a drill of another length gets no table fingering (null, the heuristic takes over)", ME.drillFingers(ME.MAJOR_SCALE_SONGS[0], "right", 9) === null && ME.drillFingers({ drill: true }, "right", 15) === null && ME.drillFingers(SONGS[0], "right", 15) === null);

  // 3 · the left hand of a drill is the drill, an octave lower; both = the two together
  {
    const bad = [];
    const drills = [...all, ...Object.values(ME.TRIAD_SONGS).flat(), ...Object.values(ME.SEVENTH_SONGS).flat(), ...Object.values(ME.PROGRESSION_SONGS.major).flat(), ...Object.values(ME.PROGRESSION_SONGS.minor).flat(), ...ME.INTERVAL_SONGS];
    for (const s of drills) {
      const R = ME.expandSong(s, "right"), L = ME.expandSong(s, "left"), B = ME.expandSong(s, "both");
      if (L.notes.length !== R.notes.length || !L.notes.every(n => n.hand === "left")) { bad.push(s.id + " left count/hand"); continue; }
      if (!eq(namesOf(L, "left"), namesOf(R, "right").map(down8))) bad.push(s.id + " left is not the same line an octave lower");
      if (!L.notes.every((n, i) => Math.abs(n.t - R.notes[i].t) < 1e-9 && n.durBeats === R.notes[i].durBeats)) bad.push(s.id + " left timing");
      if (B.notes.length !== 2 * R.notes.length || !eq(namesOf(B, "right"), namesOf(R, "right")) || !eq(namesOf(B, "left"), namesOf(L, "left"))) bad.push(s.id + " both");
      if (![R, L, B].every(d => d.notes.every(n => n.finger >= 1 && n.finger <= 5))) bad.push(s.id + " finger");
      const rg = B.range; if (!B.notes.every(n => { const o = +/(\d)$/.exec(n.note)[1]; return o >= rg.baseOct && o < rg.baseOct + rg.octs; })) bad.push(s.id + " a note is off the both-hands keyboard");
      const lr = L.range; if (!L.notes.every(n => { const o = +/(\d)$/.exec(n.note)[1]; return o >= lr.baseOct && o < lr.baseOct + lr.octs; })) bad.push(s.id + " a note is off the left-hand keyboard");
    }
    rec(`${drills.length} drills (scales, triads, sevenths, chord paths, intervals): left hand = the same line an octave lower, both = the two hands together, every note on the keyboard`, bad.length === 0, bad.slice(0, 4).join(" · "));
    const c = ME.expandSong(ME.MAJOR_SCALE_SONGS[0], "left");
    rec("C major, left hand: C3 D3 E3 F3 G3 A3 B3 C4 and back, fingers 5 4 3 2 1 3 2 1 then 2 3 1 2 3 4 5", eq(namesOf(c, "left"), ["C3", "D3", "E3", "F3", "G3", "A3", "B3", "C4", "B3", "A3", "G3", "F3", "E3", "D3", "C3"]) && eq(fingersOf(c, "left"), [5, 4, 3, 2, 1, 3, 2, 1, 2, 3, 1, 2, 3, 4, 5]), namesOf(c, "left").join(" "));
    const tri = ME.expandSong(ME.TRIAD_SONGS.major[0], "right");
    rec("C major triad drill, right hand: 1 3 5 on the triad (the approved root-position fingering) from the heuristic", eq(fingersOf(tri, "right").slice(0, 3), [1, 3, 5]), fingersOf(tri, "right").join(" "));
  }
  // 4 · a song is untouched: its left hand is the accompaniment, its fingers the heuristic's
  {
    const s = SONGS[0], R = ME.expandSong(s, "right"), L = ME.expandSong(s, "left");
    const acc = ME.generateAccompaniment(s, R.notation.pickup).map(e => e.note);
    rec("a song's left hand is still its accompaniment, and its fingers still the heuristic's", eq(namesOf(L, "left"), acc) && eq(fingersOf(R, "right"), ME.heuristicFingers(namesOf(R, "right"), "right")) && !eq(namesOf(L, "left"), namesOf(R, "right").map(down8)));
  }
  // 5 · next after a drill = the next key of the same kind
  {
    const M = ME.MAJOR_SCALE_SONGS, nx = (s) => PR.nextSongAfter(s, 1, "");
    const order = []; let cur = M[0]; for (let i = 0; i < 12; i++) { order.push(cur.en.replace(" Major", "")); cur = nx(cur); }
    rec("major scales: C -> G -> D -> A -> E -> B -> F♯ -> D♭ -> A♭ -> E♭ -> B♭ -> F, then back to C", eq(order, ["C", "G", "D", "A", "E", "B", "F♯", "D♭", "A♭", "E♭", "B♭", "F"]) && cur.id === M[0].id, order.join(" "));
    const fams = [M, ...Object.values(ME.MINOR_SCALE_SONGS), ...Object.values(ME.TRIAD_SONGS), ...Object.values(ME.SEVENTH_SONGS), ...Object.values(ME.PROGRESSION_SONGS.major), ...Object.values(ME.PROGRESSION_SONGS.minor), ME.INTERVAL_SONGS];
    const bad = [];
    for (const f of fams) f.forEach((s, i) => { const n = nx(s); if (!n || !n.drill || n.id !== f[(i + 1) % f.length].id) bad.push(s.id + " -> " + (n && n.id)); });
    rec(`${fams.length} drill lists: next is always the next drill of the SAME list, never a song`, bad.length === 0, bad.slice(0, 4).join(" · "));
    const sn = nx(SONGS[0]);
    rec("a song's next is still a song", !!sn && !sn.drill && ME.nextDrillOf(SONGS[0]) === null && ME.drillFamilyOf({ drill: true, id: "nope" }) === null);
    rec("a harmonic minor drill stays in harmonic minor (A -> E)", nx(ME.MINOR_SCALE_SONGS["harmonic minor"][3]).id === ME.MINOR_SCALE_SONGS["harmonic minor"][4].id);
  }
  // 6 · stars per hand
  {
    localStorage.clear();
    PR.recordDrillHand("sc_major_C", "right", 3); PR.recordDrillHand("sc_major_C", "right", 2); PR.recordDrillHand("sc_major_C", "left", 2);
    const info = PR.drillNextInfo(ME.MAJOR_SCALE_SONGS[0]);
    rec("a drill keeps its best stars per hand; the result card is told which hands are done and the next key's name",
      PR.drillHandStars("sc_major_C", "right") === 3 && PR.drillHandStars("sc_major_C", "left") === 2 && PR.drillHandStars("sc_major_C", "both") === 0
      && eq(info.done, { right: true, left: false, both: false }) && info.next.en === "G Major" && PR.drillNextInfo(SONGS[0]) === null && PR.songStars("sc_major_C") === 0, JSON.stringify(info));
    localStorage.clear();
  }
}

/* ═══════════════ PART B: the built app, as a fresh guest ═══════════════ */
const BROWSER = ["lesson", "drill", "chords", "metro", "skin"].filter(want);
if (BROWSER.length) {
  let pwm = null;
  try { pwm = await import("playwright"); } catch (e) {
    try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); } catch (e2) { pwm = null; }
  }
  const ROOT = path.resolve(process.env.DIST || "dist");
  if (!pwm || !fs.existsSync(path.join(ROOT, "index.html"))) {
    console.log("\nthis check did NOT run: " + (!pwm ? "Playwright is not installed" : "dist/index.html is missing (npm run build first)"));
    console.log(pass + " PASS, " + fail + " FAIL (pure part only)");
    process.exit(1);
  }
  const pw = pwm.chromium ? pwm : pwm.default;
  const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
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
  const b = await pw.chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: ["--autoplay-policy=no-user-gesture-required"] });

  /* A fresh guest: no profile, no progress. Seeded: the language this "device" used last (so the page is in the language under
     test), the two test doors that expose what was scheduled (tg_test_hook) and let a bot press keys (tg_pa_testhook), and a
     microphone / MIDI that refuse, as in every other harness. The guest's 3 free starts are NOT lifted: each flow fits in them. */
  async function guest(lang, seed = {}) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
    await ctx.addInitScript(({ lang, seed }) => {
      for (const k of Object.keys(seed)) if (localStorage.getItem(k) == null) localStorage.setItem(k, seed[k]);
      if (!localStorage.getItem("tg_guest_profile")) localStorage.setItem("tg_guest_profile", JSON.stringify({ lang }));   // the one thing a guest has chosen: the language (same seed as smoke-guest-trial)
      localStorage.setItem("tg_test_hook", "1"); localStorage.setItem("tg_pa_testhook", "1");
      try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
      try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
      // every oscillator the page starts, with the time it was SCHEDULED for (the metronome check reads it; nothing is changed)
      try {
        window.__oscLog = [];
        const st = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function (when) { try { window.__oscLog.push({ type: this.type, when: when || 0, now: this.context.currentTime }); } catch (e) {} return st.apply(this, arguments); };
      } catch (e) {}
    }, { lang, seed });
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
    await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2600);
    return { ctx, p, errs, lang };
  }
  const shot = (s, name) => s.p.screenshot({ path: path.join(OUT, `doors-${name}-${s.lang}.png`) });
  const pageOf = (p) => p.evaluate(() => sessionStorage.getItem("tiga_page"));
  const txt = async (p, sel) => { const e = await p.$(sel); return e ? ((await e.innerText()) || "").replace(/\s+/g, " ").trim() : null; };
  // anything that drops over the page on its own (a badge, a tip) is closed the way a learner would close it
  async function clear(p) {
    for (let i = 0; i < 6; i++) {
      const did = await p.evaluate(() => {
        const q = (s) => document.querySelector(s);
        const x = q(".atpopup .atpopup-x") || q(".atpopup button") || q(".lvup");   // a tip card's own close button, or the badge / level-up curtain (a tap closes it)
        if (x) { x.click(); return true; }
        return false;
      });
      if (!did) break; await p.waitForTimeout(350);
    }
  }
  const tapKey = (p, sel) => p.evaluate((sel) => { const k = document.querySelector(sel); if (!k) return false; k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, pressure: 0.5 })); window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); k.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); return true; }, sel);
  const RH = "51, 194, 255", LH = "255, 146, 51";   // hsl(198,100%,60%) and hsl(28,100%,60%) as the browser reports them
  const litColour = (p, scope) => p.evaluate((scope) => { const k = document.querySelector(scope + " .pk.lit"); if (!k) return null; const cs = getComputedStyle(k); return cs.backgroundImage + " | " + cs.backgroundColor; }, scope);
  async function bot(p) {
    await p.evaluate(() => {
      const T = window.__paTest; if (window.__botStop) window.__botStop();
      const last = {}; let raf;
      const tick = () => {
        const now = T.now();
        if (now != null) { const notes = T.notes(); for (let i = 0; i < notes.length; i++) { const n = notes[i]; if (n.skip || n.hit || n.missed) continue; const due = n.t + T.lead, rt = performance.now(); if (now >= due && now < due + 0.12 && !(last[i] != null && rt - last[i] < 300)) { last[i] = rt; T.press(n.note); } } }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick); window.__botStop = () => cancelAnimationFrame(raf);
    });
  }
  /* Start from the ready screen. A device that has never played gets the 8-note "how the notes fall" intro first (it is not seeded
     away here: this is the default path): the bot plays it, the ready screen of the chosen drill comes back, and Start is pressed again. */
  const running = async (p) => {
    await p.waitForFunction(() => window.__paTest && window.__paTest.now() != null, null, { timeout: 15000 });
    await p.evaluate(() => { const x = document.querySelector(".op-skip"); if (x) x.click(); });   // "play in portrait or landscape", shown once on a new device: "Got it"
  };
  async function startRun(p) {
    const intro = !!(await p.$(".pl-introcard"));
    await p.click(intro ? ".pl-introcard .songbtn.go" : ".songready .songbtn.go"); await p.waitForTimeout(600);
    await running(p);
    if (!intro) return false;
    await bot(p);
    await p.waitForFunction(() => !document.querySelector(".pl-introcard") && !!document.querySelector(".songready .songbtn.go") && window.__paTest.now() == null, null, { timeout: 60000 });
    await p.waitForTimeout(800);
    await p.click(".songready .songbtn.go"); await p.waitForTimeout(600);
    await running(p);
    return true;
  }
  // the result, with whatever dropped over it closed (a new learner gets the one-time "your first coins" tip here)
  const waitResult = async (p) => { await p.waitForSelector(".pl-result", { timeout: 90000 }); await p.waitForTimeout(1600); await clear(p); await p.waitForTimeout(300); };
  // the action button of the result card; a tip that drops over the card a moment after the result (it waits for the run to end) is closed first
  async function tapDo(p) { for (let i = 0; i < 8; i++) { await clear(p); try { await p.click(".pl-do-btn", { timeout: 1500 }); return; } catch (e) { await p.waitForTimeout(400); } } await p.click(".pl-do-btn", { timeout: 5000 }); }
  const notesNow = (p) => p.evaluate(() => window.__paTest.notes());

  /* ── the app-wide metronome: a wood block on the audio clock, not a square beep from a timer ── */
  if (want("metro")) {
    const s = await guest("en"), p = s.p;
    try {
      await p.click(".hamb"); await p.waitForTimeout(500);
      await p.evaluate(() => { const t = [...document.querySelectorAll(".draweritem.sub")].find(x => /Settings/i.test(x.innerText)); if (t) t.click(); });   // the drawer's Settings item
      await p.waitForTimeout(700);
      const found = await p.evaluate(() => { const row = [...document.querySelectorAll(".setrow")].find(r => /🥁/.test(r.innerText)); const t = row && row.querySelector(".settoggle"); if (!t) return false; window.__oscLog.length = 0; t.click(); return true; });
      await p.waitForTimeout(3300);
      const log = await p.evaluate(() => window.__oscLog.slice());
      const tri = log.filter(o => o.type === "triangle"), sq = log.filter(o => o.type === "square");
      const gaps = tri.slice(1).map((o, i) => o.when - tri[i].when), spb = 60 / 90;
      rec("metronome on: the click is the wood block (triangle), no square-wave beep", found && tri.length >= 4 && sq.length === 0, `${tri.length} triangle, ${sq.length} square`);
      rec("its beats are scheduled on the audio clock exactly one beat apart (90 bpm = 0.6667 s), each ahead of time", gaps.length >= 3 && gaps.every(g => Math.abs(g - spb) < 1e-6) && tri.every(o => o.when >= o.now - 1e-3), gaps.map(g => g.toFixed(4)).join(","));
      await p.evaluate(() => { const row = [...document.querySelectorAll(".setrow")].find(r => /🥁/.test(r.innerText)); const t = row && row.querySelector(".settoggle"); if (t) t.click(); });
      await p.waitForTimeout(400);
      const n0 = await p.evaluate(() => window.__oscLog.length); await p.waitForTimeout(1600);
      const n1 = await p.evaluate(() => window.__oscLog.filter(o => o.type === "triangle").length);
      rec("metronome off: it stops", n1 <= tri.length + 2 && (await p.evaluate(() => window.__oscLog.length)) - n0 <= 1, `${tri.length} -> ${n1}`);
      rec("metronome: no page errors", s.errs.length === 0, s.errs.join(" | "));
    } catch (e) { rec("metronome check ran to the end", false, String(e && e.message || e).slice(0, 200)); await shot(s, "metro-FAILED").catch(() => {}); }
    await s.ctx.close();
  }

  for (const lang of LANGS) {
    const en = lang === "en";
    /* ── card 01: lesson -> practice -> pass -> Next ── */
    if (want("lesson")) {
      const s = await guest(lang), p = s.p;
      try {
        rec(`[${lang}] a fresh guest lands on the Pathway`, (await pageOf(p)) === "pathway" && !!(await p.$("#pcard-scale")));
        await p.click("#pcard-scale"); await p.waitForTimeout(500);
        await (await p.$$(".keypanel button"))[0].click(); await p.waitForTimeout(400);                      // the first type (major)
        const keys = await p.$$(".keypanel button"); await keys[1].click(); await p.waitForTimeout(2600);   // [0] is "back to the types", [1] is C
        await clear(p);
        rec(`[${lang}] card 01 opens its lesson on the Teacher page`, (await pageOf(p)) === "sensei" && !!(await p.$(".nowcard-go")));
        const kr = await p.$(".pw .kr.kr-hand.kr-r");
        await p.waitForSelector(".pw .pk.lit", { timeout: 8000 }).catch(() => {});
        const tc = await litColour(p, ".pw");
        rec(`[${lang}] Teacher page: the demo's lit key is the right hand's blue (hue 198)`, !!kr && !!tc && tc.includes(RH), String(tc).slice(0, 90));
        await shot(s, "teacher-lesson");
        await clear(p);
        await p.click(".nowcard-go"); await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(700);
        const pc = await litColour(p, ".practiceov");
        rec(`[${lang}] Practice: the key to press is the right hand's blue`, !!(await p.$(".practiceov .kr.kr-hand.kr-r")) && !!pc && pc.includes(RH), String(pc).slice(0, 90));
        const keysShown = await p.$$eval(".practiceov .pk.w", e => e.length);
        const keyW = await p.$eval(".practiceov .pk.w", e => e.getBoundingClientRect().width);
        rec(`[${lang}] Practice keyboard fitted to the lesson: two octaves, keys as wide as before (>= 26 px at 412)`, keysShown === 14 && keyW >= 26, `${keysShown} white keys, ${keyW.toFixed(1)} px`);
        await shot(s, "practice");
        // switch to the left hand and back: the colour follows the hand
        await p.click(".practicehand .handtoggle"); await p.waitForTimeout(500);
        const lc2 = await litColour(p, ".practiceov");
        rec(`[${lang}] Practice, left hand: the key to press is orange (hue 28)`, !!(await p.$(".practiceov .kr.kr-hand.kr-l")) && !!lc2 && lc2.includes(LH), String(lc2).slice(0, 90));
        await shot(s, "practice-left");
        await p.click(".practicehand .handtoggle"); await p.waitForTimeout(500);
        // one wrong key (charged: a tap is never doubted), then every right key
        const wrong = await p.evaluate(() => { const lit = document.querySelector(".practiceov .pk.lit"); const k = [...document.querySelectorAll(".practiceov .pk.w")].find(x => x !== lit && !x.classList.contains("lit")); if (!k) return false; k.setAttribute("data-wrongkey", "1"); return true; });
        if (wrong) await tapKey(p, ".practiceov .pk[data-wrongkey]");
        await p.waitForTimeout(250);
        for (let i = 0; i < 60; i++) {
          if (await p.$(".presultwrap")) break;
          if (!(await tapKey(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(200); continue; }
          await p.waitForTimeout(170);
        }
        await p.waitForSelector(".presultwrap", { timeout: 15000 }); await p.waitForTimeout(1500);
        const acc = parseInt((await txt(p, ".prring")) || "0", 10);
        const nextBtns = await p.$$('[data-prgo="next"]');
        const label = await txt(p, '[data-prgo="next"]');
        rec(`[${lang}] passed practice (${acc} %, one wrong key on the way): ONE "Next" button`, acc >= 85 && acc < 100 && nextBtns.length === 1 && !!label, String(label));
        if (en) rec("[en] the button names card 02: Next: Song Practice", /^Next: Song Practice/.test(label || ""), String(label));
        if (lang === "th") rec("[th] the button names card 02 in Thai", /^ต่อไป: ฝึกเล่นเพลง/.test(label || ""), String(label));
        const box = await p.$eval('[data-prgo="next"]', e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; });
        const foot = await p.$eval(".practicefoot", e => e.getBoundingClientRect().top);
        rec(`[${lang}] the Next button is on the first screen, above the Restart / Exit bar`, box.top > 0 && box.bottom <= foot + 1 && box.bottom <= 915, JSON.stringify(box) + " foot " + Math.round(foot));
        await shot(s, "practice-result");
        await p.click('[data-prgo="next"]'); await p.waitForTimeout(1500);
        rec(`[${lang}] Next opens card 02: the song list, and the practice is closed`, (await pageOf(p)) === "studio" && !!(await p.$(".songpage")) && !(await p.$(".practiceov")));
        await p.waitForTimeout(900); await clear(p);   // the "your first coins" tip a new learner gets once comes up here; it is closed as a learner would
        await shot(s, "next-song-list");
        await p.click(".songtop .studioback"); await p.waitForTimeout(900);
        rec(`[${lang}] Back from that list returns to the Pathway`, (await pageOf(p)) === "pathway" && !!(await p.$("#pcard-scale")));
        rec(`[${lang}] lesson flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] lesson flow ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "lesson-FAILED").catch(() => {}); }
      await s.ctx.close();
    }

    /* ── card 04: the drill list -> C major -> left -> both -> next key ── */
    if (want("drill")) {
      const s = await guest(lang), p = s.p;
      try {
        const doors = await p.$$(".pcard.pcard-play");
        await doors[1].click(); await p.waitForTimeout(1300);                                                 // card 04 (card 02 is doors[0])
        const cards = await p.$$eval(".songgrid .drillcard", els => els.map(e => ({ id: e.getAttribute("data-drill"), start: e.classList.contains("starthere"), passed: e.classList.contains("passed"), badge: !!e.querySelector(".drillcard-start") })));
        rec(`[${lang}] card 04 opens the 12 major scales; "start here" is on C major only, nothing is passed yet`, (await pageOf(p)) === "studio" && cards.length === 12 && cards[0].id === "sc_major_C" && cards[0].start && cards[0].badge && cards.filter(c => c.start).length === 1 && !cards.some(c => c.passed), JSON.stringify(cards.slice(0, 2)));
        await shot(s, "drill-list");
        await p.click('.drillcard[data-drill="sc_major_C"]'); await p.waitForSelector(".songready", { timeout: 8000 }); await p.waitForTimeout(900);
        await shot(s, "drill-ready");
        const hadIntro = await startRun(p);
        rec(`[${lang}] a first-time player gets the short intro first, then the drill itself`, hadIntro === true && (await p.evaluate(() => window.__paTest.meta())) === "sc_major_C");
        const n1 = await notesNow(p);
        rec(`[${lang}] C major, right hand: the notes carry fingers 1 2 3 1 2 3 4 5 up and 4 3 2 1 3 2 1 down`, eq(n1.map(n => n.finger), [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1]) && n1.every(n => n.hand === "right") && n1[0].note === "C4", n1.map(n => n.finger).join(" "));
        await bot(p);
        await p.waitForTimeout(4200); await shot(s, "drill-run-right");                                       // mid-run: the bars with their finger numbers
        await waitResult(p);
        const a1 = await p.$eval(".pl-coach", e => e.getAttribute("data-next")), b1 = await txt(p, ".pl-do-btn"), t1 = await txt(p, ".pl-coach");
        rec(`[${lang}] clean right-hand run: the ONE action is the left hand, not "a new song"`, a1 === "stretch" && (!en || (/left hand/i.test(t1 || "") && /Left hand/.test(b1 || ""))) && !/new song/i.test(t1 || ""), `${a1} · ${b1}`);
        const nk = await txt(p, ".pl-next");
        if (en) rec("[en] the small next button says Next key, not Next song", /^Next key/.test(nk || ""), String(nk));
        await shot(s, "drill-result-right");
        await tapDo(p); await p.waitForTimeout(900);
        await p.waitForFunction(() => window.__paTest && window.__paTest.now() != null && window.__paTest.notes().every(n => n.hand === "left"), null, { timeout: 15000 });
        const n2 = await notesNow(p);
        rec(`[${lang}] left hand = the scale itself, an octave lower, with the left hand's fingers (not an accompaniment)`, eq(n2.map(n => n.note), ["C3", "D3", "E3", "F3", "G3", "A3", "B3", "C4", "B3", "A3", "G3", "F3", "E3", "D3", "C3"]) && eq(n2.map(n => n.finger), [5, 4, 3, 2, 1, 3, 2, 1, 2, 3, 1, 2, 3, 4, 5]), n2.map(n => n.note).join(" "));
        await bot(p);
        await p.waitForTimeout(4200); await shot(s, "drill-run-left");
        await waitResult(p);
        const b2 = await txt(p, ".pl-do-btn");
        rec(`[${lang}] clean left-hand run: the action is both hands`, (await p.$eval(".pl-coach", e => e.getAttribute("data-next"))) === "stretch" && (!en || /Both hands/.test(b2 || "")), String(b2));
        await tapDo(p); await p.waitForTimeout(900);
        await p.waitForFunction(() => window.__paTest && window.__paTest.now() != null && window.__paTest.notes().length === 30, null, { timeout: 15000 });
        const n3 = await notesNow(p);
        rec(`[${lang}] both hands: 15 notes each, together`, n3.filter(n => n.hand === "right").length === 15 && n3.filter(n => n.hand === "left").length === 15);
        await bot(p);
        await p.waitForTimeout(4200); await shot(s, "drill-run-both");
        await waitResult(p);
        const t3 = await txt(p, ".pl-coach"), b3 = await txt(p, ".pl-do-btn");
        rec(`[${lang}] all three done: the action names the next key`, en ? (/Next key: G Major/.test(t3 || "") && /Next key/.test(b3 || "")) : /G/.test(t3 || ""), `${(t3 || "").slice(0, 70)} · ${b3}`);
        await shot(s, "drill-result-next");
        await tapDo(p); await p.waitForTimeout(1500);
        const meta = await p.evaluate(() => window.__paTest.meta());
        rec(`[${lang}] "next" goes to G major (not to a nursery song)`, meta === "sc_major_G", String(meta));
        // back in the list: C major is passed, "start here" has moved to G major; Back returns to the Pathway
        const close = await p.$(".songov .songhdr .cbtn") || await p.$(".songov .cbtn") || await p.$(".songov [aria-label='close']");
        if (close) { await close.click(); await p.waitForTimeout(900); }
        const after = await p.$$eval(".songgrid .drillcard", els => els.map(e => ({ id: e.getAttribute("data-drill"), start: e.classList.contains("starthere"), passed: e.classList.contains("passed"), stars: +e.getAttribute("data-stars") })));
        rec(`[${lang}] the list now shows C major passed with 3 stars and "start here" on G major`, after.length === 12 && after[0].passed && after[0].stars === 3 && !after[0].start && after[1].start && after.filter(c => c.start).length === 1, JSON.stringify(after.slice(0, 2)));
        await shot(s, "drill-list-after");
        await p.click(".songtop .studioback"); await p.waitForTimeout(900);
        rec(`[${lang}] Back from the drill list (opened by a Pathway door) returns to the Pathway, not the Studio menu`, (await pageOf(p)) === "pathway" && !!(await p.$("#pcard-scale")));
        rec(`[${lang}] drill flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] drill flow ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "drill-FAILED").catch(() => {}); }
      await s.ctx.close();
    }

    /* ── card 05: the progression is taught forward, and "Play with the beat" opens its drill ── */
    if (want("chords")) {
      const s = await guest(lang), p = s.p;
      try {
        await p.click("#pcard-play-chords-major"); await p.waitForTimeout(600);
        // the picker under the card: the count chips (4 is chosen) and the twelve keys; C is the first key
        const picked = await p.evaluate(() => {
          const panel = document.querySelector("#pcard-play-chords-major")?.parentElement;
          const btns = [...document.querySelectorAll("button")].filter(x => /^C(\s|$)/.test((x.innerText || "").trim()) && x.closest(".pathgrid, .pgrid, .pathpage, .tg") && !x.closest(".pcard"));
          const k = btns.find(x => x.offsetParent !== null);
          if (!k) return false; k.click(); return true;
        });
        await p.waitForTimeout(2600);
        await clear(p);
        rec(`[${lang}] card 05 opens the Hit Chords lesson on the Teacher page`, picked && (await pageOf(p)) === "sensei" && !!(await p.$(".nowcard-go")));
        const demo = await p.evaluate(() => (window.__tgTest && window.__tgTest.lastDemo) || null);
        const C4 = ["C4", "E4", "G4", "C5", "G4", "B4", "D5", "G5", "A4", "C5", "E5", "A5", "F4", "A4", "C5", "F5"];   // I V vi IV in C, each root-3-5-octave
        rec(`[${lang}] the broken-chord demo is scheduled FORWARD only, chord by chord (16 notes: I, V, vi, IV), never mirrored back`, !!demo && eq(demo.order, C4), demo ? demo.order.join(" ") : "no demo recorded");
        const at = (demo && demo.at) || [];
        const gaps = at.slice(1).map((t, i) => t - at[i]);
        rec(`[${lang}] the notes of a chord come evenly, and each new chord waits a breath longer`, at.length === 16 && gaps.every(g => g > 0) && [3, 7, 11].every(i => gaps[i] > gaps[0] + 100) && gaps.filter((g, i) => ![3, 7, 11].includes(i)).every(g => Math.abs(g - gaps[0]) < 1), gaps.join(","));
        rec(`[${lang}] fingers of the demo: 1 3 5 5 on every chord`, !!demo && eq(demo.fingers, [1, 3, 5, 5, 1, 3, 5, 5, 1, 3, 5, 5, 1, 3, 5, 5]));
        const beat = await txt(p, "[data-beat]");
        rec(`[${lang}] the Teacher page has a clear second button, "Play with the beat"`, !!beat && (!en || /Play with the beat/.test(beat)) && (lang !== "th" || /เล่นกับจังหวะ/.test(beat)), String(beat));
        await p.evaluate(() => { const e = document.querySelector("[data-beat]"); if (e) e.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(400);
        await shot(s, "teacher-chords");
        await clear(p);
        await p.click("[data-beat]"); await p.waitForSelector(".songready", { timeout: 8000 }); await p.waitForTimeout(900);
        const meta = await p.evaluate(() => window.__paTest.meta());
        rec(`[${lang}] it opens the SAME chords as a Play Along drill (C major, 4 chords)`, meta === "pg_major_4_C", String(meta));
        const ready = await notesNow(p).catch(() => []);
        await shot(s, "chords-beat-ready");
        const usesBefore = await p.evaluate(() => localStorage.getItem("tg_guest_uses"));
        await startRun(p);
        const run = await notesNow(p);
        rec(`[${lang}] the drill starts, with the lesson's own 16 notes`, eq(run.map(n => n.note), C4), run.map(n => n.note).join(" "));
        const usesAfter = await p.evaluate(() => localStorage.getItem("tg_guest_uses"));
        rec(`[${lang}] that start is a counted guest use (it goes through guestStart like every activity)`, usesBefore !== usesAfter, `${usesBefore} -> ${usesAfter}`);
        await p.waitForTimeout(3600); await shot(s, "chords-beat-run");
        rec(`[${lang}] chords flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
        void ready;
      } catch (e) { rec(`[${lang}] chords flow ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "chords-FAILED").catch(() => {}); }
      await s.ctx.close();
    }
  }
  /* a key skin the player equipped keeps the lit key; the hand is the strip on the key's front edge and the finger badge
     (owner's decision of 2026-12-10, revised 2026-12-11: a skin is nothing but its lit colour, so the hand's colour may not
     paint over it). Two bought skins: one of the first nine, and one of the four that had no lit colour at all. */
  if (want("skin")) {
    const SKINS = { sunset: "255, 158, 0", void: "168, 107, 255" };
    const read = (p, scope) => p.evaluate((scope) => {
      const k = document.querySelector(scope + " .pk.lit"); if (!k) return null;
      const cs = getComputedStyle(k), af = getComputedStyle(k, "::after"), f = k.querySelector(".finger"), kb = k.getBoundingClientRect();
      return { skin: document.body.dataset.skin, bg: cs.backgroundImage, bgc: cs.backgroundColor, strip: af.content && af.content !== "none" ? af.backgroundColor : null, stripH: parseFloat(af.height) || 0, keyH: kb.height, badge: f ? getComputedStyle(f).backgroundColor : null };
    }, scope);
    const openLesson = async (p) => {
      await p.click("#pcard-scale"); await p.waitForTimeout(500);
      await (await p.$$(".keypanel button"))[0].click(); await p.waitForTimeout(400);
      const keys = await p.$$(".keypanel button"); await keys[1].click(); await p.waitForTimeout(2600);
      await clear(p);
      await p.waitForSelector(".pw .pk.lit", { timeout: 8000 }).catch(() => {});
    };
    for (const skin of Object.keys(SKINS)) {
      const s = await guest("en", { tg_skin: skin }), p = s.p;
      try {
        await openLesson(p);
        const t = await read(p, ".pw");
        rec(`skin ${skin}: the Teacher page's lit key keeps the skin's own colour`, !!t && t.skin === skin && t.bg.includes(SKINS[skin]) && !t.bg.includes(RH), t ? t.bg.slice(0, 110) : "no lit key");
        rec(`skin ${skin}: the right hand is a blue strip on the key's front edge (not the whole key)`, !!t && !!t.strip && t.strip.includes(RH) && t.stripH >= 7 && t.stripH <= 12 && t.stripH < t.keyH / 3, t ? `${t.strip} · ${t.stripH}px of ${Math.round(t.keyH)}px` : "");
        await shot(s, "skin-" + skin + "-teacher");
        await clear(p);
        await p.click(".nowcard-go"); await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(700);
        const r = await read(p, ".practiceov");
        rec(`skin ${skin}: Practice, right hand: skin on the key, blue strip`, !!r && r.bg.includes(SKINS[skin]) && !!r.strip && r.strip.includes(RH), r ? `${r.bg.slice(0, 60)} · ${r.strip}` : "");
        await shot(s, "skin-" + skin + "-practice");
        await p.click(".practicehand .handtoggle"); await p.waitForTimeout(500);
        const l = await read(p, ".practiceov");
        rec(`skin ${skin}: Practice, left hand: skin on the key, orange strip`, !!l && l.bg.includes(SKINS[skin]) && !!l.strip && l.strip.includes(LH), l ? `${l.bg.slice(0, 60)} · ${l.strip}` : "");
        await shot(s, "skin-" + skin + "-practice-left");
        rec(`skin ${skin}: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`skin ${skin}: the flow ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "skin-FAILED").catch(() => {}); }
      await s.ctx.close();
    }
    // and the basic skin is untouched: the whole key in the hand's colour, no strip
    const s0 = await guest("en"), p0 = s0.p;
    try {
      await openLesson(p0);
      const t0 = await read(p0, ".pw");
      rec("basic skin: the whole lit key is the hand's colour and there is no strip", !!t0 && t0.skin === "aqua" && (t0.bg + " " + t0.bgc).includes(RH) && !t0.strip, t0 ? `${t0.skin} · ${t0.bgc} · strip ${t0.strip}` : "");
    } catch (e) { rec("basic skin: the flow ran to the end", false, String(e && e.message || e).slice(0, 200)); }
    await s0.ctx.close();
  }
  await b.close(); server.close();
  console.log("screenshots: " + OUT);
}

console.log("\n" + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
