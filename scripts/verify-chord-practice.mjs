#!/usr/bin/env node
/* verify-chord-practice.mjs — R1 "Chord practice you can see and finish" (2026-12-13).

   PART A, no browser: the REAL usePracticeMode hook (use-practice-mode.ts, bundled with esbuild, rendered in jsdom with a real React state for
   the Block / Broken style, the harness of smoke-practice-mic-doubt.mjs). The hook's own import of music-engine is wrapped so every
   playPianoNote / playMiss call is logged (nothing else in it changes).
     a  Hit Chords C, 4 chords, Block: struck as one polyphonic-mic batch per chord AND as 4 taps per chord: 4 -> 8 -> 12 -> 16, result 100 %
        (also: a chord struck top-first marks its own keys, not the first ones)
     b  D-F-A while C is lit: ONE miss (taps, MIDI), the window does not move; a mic batch of it is not charged (the gate); in C a white
        key of another chord IS charged now; a tone of the chord just finished is not, while it rings (600 ms), and is after
     c  a Block -> Broken switch mid-drill, Broken notes, back to Block, Restart: the drill still completes
     d  mode "prog" I vi ii V in C (card 09), Block: 12 / 12 and a result
     e  a triad and a 7th in Block still complete in one strike (regression)
     f  one sound per press: source "screen" makes no playPianoNote of the pressed note, "midi" still echoes it; a finished chord sounds
        once, softly (below the press), never after the microphone
     g  Broken: a wrong key waits; the 2nd miss plays the note, the 3rd the lead-in (help, unchanged); the soft thud only on the 1st
   PART B, headless Chromium on dist/ as a fresh guest at 412x915, th and en (nothing seeded but the language; Supabase refused):
     05 C -> Practice -> Block -> 16 lit taps -> the result; exactly one note sounded per correct tap (one non-looping
     AudioBufferSourceNode.start: a sample, or the modelled voice's hammer), the finished chord once more, softly; a wrong key flashes red;
     05 in C, D, E: "Play this" and the stats inside 0..412, the overlay not rotated; 09 Practice has the Block / Broken row and a Block run
     reaches its result; 03 m2: white keys >= 44 px; a triad too; Arabic keeps the keys left to right; the octave stage's long scale still
     turns sideways; no page errors.
   The independent reviews of R1 (2026-12-13), r1 / r2 / r4 in PART A and these in PART B:
     r1  the polyphonic mic: a wrong pitch inside an accepted strike is doubted once, charged when it comes back in another strike
     r2  a doubled root (C4 E4 G4 C5): the key of that very name is ticked; the same key twice is not the other C; the strike gate counts
         different pitch classes. In Chromium: 05 D Block, the top D tapped first goes dark and the bottom D stays lit
     r4  the end of a Block chord drill is one cue in key: its own chord softly, or a celebration's fanfare alone (07 G in Chromium too)
     r5  1024 x 768: the one-octave window is capped (white keys no wider than 1.2 x their height) and centred

     node scripts/verify-chord-practice.mjs                  both parts (PART B needs npm run build first)
     ONLY=pure node scripts/verify-chord-practice.mjs        PART A only; ONLY=hit,prog,short,octave,layout,rtl a subset of PART B
     LANGS=en DIST=<dir> SHOT=<dir>                          one language, another build, screenshots

   Exit 1 with "this check did NOT run" when Playwright / Chromium or dist/ are missing: that is not a pass. Headless only: nothing was
   heard, nothing was seen on a phone, and the microphone / MIDI paths are driven by calling the hook as the listeners would. */
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, existsSync, statSync, createReadStream } from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const ONLY = (process.env.ONLY || "").split(",").map(s => s.trim()).filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const LANGS = (process.env.LANGS || "en,th").split(",").filter(Boolean);
const SHOT = process.env.SHOT ? path.resolve(process.env.SHOT) : "";
if (SHOT) mkdirSync(SHOT, { recursive: true });
let pass = 0, fail = 0;
const check = (n, ok, d = "") => { ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (d && !ok ? " — " + d : d && process.env.VERBOSE ? " — " + d : "")); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ═══════════════ PART A: the real hook ═══════════════ */
if (want("pure")) {
  const { build } = require("esbuild");
  const { JSDOM } = require("jsdom");
  const dom = new JSDOM("<!doctype html><div id=r></div>", { url: "http://localhost/", pretendToBeVisual: true });
  for (const k of ["window", "document", "localStorage", "sessionStorage", "navigator", "HTMLElement", "Node", "Event", "CustomEvent"]) { try { globalThis[k] = dom.window[k]; } catch (e) { Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true }); } }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
  const dir = path.join(ROOT, "node_modules", ".verify-chord-practice"); mkdirSync(dir, { recursive: true });
  const entry = path.join(dir, "h.tsx");
  const ME = path.join(ROOT, "music-engine.tsx");
  writeFileSync(entry, `
import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { usePracticeMode } from ${JSON.stringify(path.join(ROOT, "use-practice-mode.ts"))};
export { buildProgressionChords, progressionNotes } from ${JSON.stringify(ME)};
let H = null, setStyleOut = null, styleNow = "block";
const seqBox = { current: null };
function C() {
  const [style, setStyle] = useState("block");
  styleNow = style; setStyleOut = setStyle;
  const lastSeq = useRef(null);
  if (seqBox.current) { lastSeq.current = seqBox.current; seqBox.current = null; }
  H = usePracticeMode({ hand: "right", chordStyle: style, setChordStyle: setStyle, lastSeq, clearSeq() {}, earnCoins() {}, gainExp() {}, grantPracticeGem() {}, isGuest: false, lang: "en", bumpWeekly() {} });
  H.__lastSeq = lastSeq;
  return null;
}
export async function run() {
  const el = document.getElementById("r");
  await act(async () => { createRoot(el).render(React.createElement(C)); });
  return { get H() { return H; }, get style() { return styleNow; }, setStyle: (s) => setStyleOut(s), act };
}
`);
  // the hook's own "./music-engine": the real module with playPianoNote / playMiss logged (every other importer gets the module untouched)
  const spy = `export * from ${JSON.stringify(ME)};
import { playPianoNote as __p, playMiss as __m, playUi as __u } from ${JSON.stringify(ME)};
export function playPianoNote(note, dur, vel) { (globalThis.__ppn = globalThis.__ppn || []).push({ note, dur, vel }); return __p(note, dur, vel); }
export function playMiss(soft, safe) { (globalThis.__pm = globalThis.__pm || []).push({ soft, safe }); return __m(soft, safe); }
export function playUi(kind) { (globalThis.__pu = globalThis.__pu || []).push(kind); return __u(kind); }`;
  const out = path.join(dir, "h.mjs");
  await build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error", external: ["react", "react-dom", "react-dom/client", "react-dom/test-utils"], loader: { ".woff2": "dataurl", ".webp": "dataurl", ".js": "jsx" },
    plugins: [
      { name: "spy-engine", setup(b) {
        b.onResolve({ filter: /^\.\/music-engine$/ }, (a) => (/use-practice-mode\.ts$/.test(a.importer) ? { path: "spy-engine", namespace: "spy" } : undefined));
        b.onLoad({ filter: /.*/, namespace: "spy" }, () => ({ loader: "js", contents: spy, resolveDir: ROOT }));
      } },
      { name: "stub-assets", setup(b) { b.onResolve({ filter: /\?(url|raw|worker&url|worker)$/ }, (a) => ({ path: a.path, namespace: "asset" })); b.onLoad({ filter: /.*/, namespace: "asset" }, () => ({ loader: "js", contents: "export default \"\";" })); } },
      { name: "stub-supabase", setup(b) { b.onResolve({ filter: /supabase-client$/ }, () => ({ path: "sb", namespace: "stub" })); b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ loader: "js", contents: "const q = { select: () => q, eq: () => q, insert: async () => ({ data: null, error: null }), upsert: async () => ({ data: null, error: null }), update: () => q, maybeSingle: async () => ({ data: null }), then: (r) => r({ data: null, error: null }) }; export const SUPABASE_URL = 'http://sb'; export const SUPABASE_ANON_KEY = 'anon'; export const sb = { from: () => q, rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) }, functions: { invoke: async () => ({ data: null }) }, channel: () => ({ on() { return this; }, subscribe() { return this; } }) };" })); } },
    ], define: { "import.meta.env": "{}" }, banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } });
  const mod = await import(pathToFileURL(out).href);
  const h = await mod.run();
  const { act } = h;
  const realNow = Date.now; let clock = realNow();
  Date.now = () => clock;                                   // the hook's time windows (strike, ringing, mic mute) read this clock
  const tick = (ms) => { clock += ms; };
  const play = (d) => act(async () => { h.H.practiceHandlerRef.current(d); });
  const tap = async (note, src = "screen") => { await play({ note, freq: null, source: src }); tick(500); };   // 0.5 s between taps
  const ppn = () => (globalThis.__ppn = globalThis.__ppn || []);
  const pm = () => (globalThis.__pm = globalThis.__pm || []);
  const pu = () => (globalThis.__pu = globalThis.__pu || []);
  const resetLogs = () => { ppn().length = 0; pm().length = 0; pu().length = 0; };
  async function start(seq, style = "block") {
    if (h.style !== style) await act(async () => { h.setStyle(style); });
    h.H.__lastSeq.current = seq;
    await act(async () => { try { await h.H.startPractice(style); } catch (e) { /* no audio / mic in jsdom: the drill is open anyway */ } });
    tick(1000); resetLogs();
  }
  const S = () => ({ idx: h.H.practiceIdx, miss: h.H.practiceMiss, done: h.H.practiceHitIdxs.slice(), res: h.H.practiceResult, win: h.H.practiceModeRef.current });
  // Hit Chords as learnProgression (App.tsx) builds it: each triad root-3-5 plus the root an octave up, 4 notes a chord
  const hitChords = (root, q, len) => mod.buildProgressionChords(root, q, len).flatMap(c => c.notes.concat([c.notes[0].replace(/4$/, "5")]));
  const HC = hitChords("C", "major", 4);
  const hcSeq = () => ({ notes: HC.slice(), mode: "chord", fingers: HC.map((_, i) => [1, 3, 5, 5][i % 4]), label: "Hit Chords · C · 4", key: null, stageId: null, chordGroupSize: 4, doorId: "play-chords-major" });
  check("the Hit Chords C drill is I V vi IV, root-3-5-octave (16 notes)", eq(HC, ["C4", "E4", "G4", "C5", "G4", "B4", "D5", "G5", "A4", "C5", "E5", "A5", "F4", "A4", "C5", "F5"]), HC.join(" "));

  // ── a · struck as batches, then as taps ──
  await start(hcSeq());
  check("a · Block starts at 0 / 16 with nothing struck (the first chord is not pre-filled)", h.H.practiceIdx === 0 && h.H.practiceHitIdxs.length === 0);
  const seen = [];
  let ppnMid = -1;
  for (let c = 0; c < 4; c++) { const ch = HC.slice(c * 4, c * 4 + 4); if (c === 3) ppnMid = ppn().length; await play({ note: ch[0], notes: ch, freq: null, source: "mic", poly: true }); seen.push(h.H.practiceIdx); tick(900); }
  check("a · one polyphonic-mic strike per chord: 4 -> 8 -> 12 -> 16", eq(seen, [4, 8, 12, 16]), seen.join(","));
  check("a · ...and the result, at 100 %", !!h.H.practiceResult && h.H.practiceResult.accuracy === 100 && h.H.practiceMiss === 0, JSON.stringify(h.H.practiceResult && { acc: h.H.practiceResult.accuracy }));
  check("f · a chord heard by the microphone is not played back (no echo, no 'chord done' sound) while the drill goes on", ppnMid === 0, JSON.stringify(ppn().slice(0, 3)));
  check("f · ...and the drill ends on its last chord, softly, in place of the click / reward (one end cue, in key)", eq(ppn().map(e => e.note), HC.slice(12)) && ppn().every(e => e.vel <= 0.35) && !pu().some(k => k === "click" || k === "reward"), JSON.stringify({ ppn: ppn(), ui: pu() }));
  await start(hcSeq());
  const seenT = [];
  for (let c = 0; c < 4; c++) { for (const n of HC.slice(c * 4, c * 4 + 4)) await tap(n); seenT.push(h.H.practiceIdx); }
  check("a · four taps per chord: 4 -> 8 -> 12 -> 16", eq(seenT, [4, 8, 12, 16]), seenT.join(","));
  check("a · ...and the result, at 100 %", !!h.H.practiceResult && h.H.practiceResult.accuracy === 100, JSON.stringify(h.H.practiceResult && h.H.practiceResult.accuracy));
  // f · the taps sounded nothing of their own; each finished chord once, softly
  const soft = ppn();
  check("f · on-screen taps: the pressed key is never played again by the engine (one sound per press)", soft.length === 16 && soft.every(e => e.vel != null && e.vel < 0.5), JSON.stringify(soft.slice(0, 5)));
  check("f · each finished chord sounds once, all its notes, softly (velocity < the press) and short (<= 0.7 s)", eq(soft.map(e => e.note), HC) && soft.every(e => e.vel <= 0.35 && e.dur <= 0.7), soft.map(e => e.note + "@" + e.vel).slice(0, 5).join(" "));
  check("f · the last chord's soft sound is the end cue itself: no click / reward on top of it (a fixed pitch across the chord's key)", !pu().some(k => k === "click" || k === "reward" || k === "levelup"), JSON.stringify(pu()));
  // a chord struck top-first
  await start(hcSeq());
  await tap("G4");
  check("a · a chord struck from its fifth marks the fifth (index 2) as done, not the root", eq(h.H.practiceHitIdxs, [2]), JSON.stringify(h.H.practiceHitIdxs));
  await tap("E4");
  check("a · ...then the third: indices 1 and 2", eq(h.H.practiceHitIdxs, [1, 2]), JSON.stringify(h.H.practiceHitIdxs));
  await tap("C5"); await tap("C4");
  check("a · ...and the chord completes in any order: 4 / 16, the next chord's window is empty", h.H.practiceIdx === 4 && eq(h.H.practiceHitIdxs, [0, 1, 2, 3]), JSON.stringify(S()));

  // ── b · a wrong chord ──
  await start(hcSeq());
  const m0 = h.H.practiceMiss;
  await play({ note: "D4", freq: null, source: "screen" }); tick(40); await play({ note: "F4", freq: null, source: "screen" }); tick(40); await play({ note: "A4", freq: null, source: "screen" }); tick(600);
  check("b · D-F-A tapped together while C is lit: ONE miss", h.H.practiceMiss === m0 + 1, "miss " + h.H.practiceMiss);
  check("b · ...and the window does not move (still 0 / 16, nothing struck)", h.H.practiceIdx === 0 && h.H.practiceHitIdxs.length === 0, JSON.stringify(S()));
  check("b · ...the soft thud once, not three times (a miss is gentle)", pm().length === 1, String(pm().length));
  await play({ note: "D4", freq: null, source: "midi", vel: 80 }); tick(5); await play({ note: "F4", freq: null, source: "midi", vel: 80 }); tick(5); await play({ note: "A4", freq: null, source: "midi", vel: 80 }); tick(600);
  check("b · the same wrong chord on MIDI (three note-ons a few ms apart): one more miss", h.H.practiceMiss === m0 + 2, "miss " + h.H.practiceMiss);
  await play({ note: "D4", notes: ["D4", "F4", "A4"], freq: null, source: "mic", poly: true }); tick(600);
  check("b · the same wrong chord heard by the polyphonic microphone is not charged (the gate: no two tones of C)", h.H.practiceMiss === m0 + 2 && h.H.practiceIdx === 0, "miss " + h.H.practiceMiss);
  await tap("A4");
  check("b · a lone wrong tap later is charged again", h.H.practiceMiss === m0 + 3, "miss " + h.H.practiceMiss);
  // a polyphonic strike of the right chord with one more pitch in it (an overtone, a string still ringing): the chord counts, the extra is not charged
  await start(hcSeq());
  await play({ note: "C4", notes: ["C4", "E4", "F#4", "G4", "C5"], freq: null, source: "mic", poly: true }); tick(900);
  check("b · a polyphonic-mic strike of C with an extra F♯ in it: the chord counts (4 / 16) and the F♯ is not charged", h.H.practiceIdx === 4 && h.H.practiceMiss === 0, JSON.stringify(S()));
  await start(hcSeq());
  await play({ note: "C4", notes: ["C4", "E4", "G4", "C5", "D5", "B4"], freq: null, source: "mic", poly: true }); tick(900);
  check("b · one strike is one chord: the D and B heard in the strike of C do not strike the next chord (G B D G) too", h.H.practiceIdx === 4 && h.H.practiceHitIdxs.length === 4 && h.H.practiceMiss === 0, JSON.stringify(S()));
  // in C: a white key of ANOTHER chord is charged now (it used to be excused because it is somewhere in the path)
  await start(hcSeq());
  for (const n of HC.slice(0, 4)) await tap(n);
  tick(1000);   // chord I no longer rings
  const m1 = h.H.practiceMiss;
  await tap("E4");                                   // E belongs to chords I and vi, not to V (G B D G)
  check("b · in C, E while V is lit (a tone of I and vi, not of V) is charged", h.H.practiceMiss === m1 + 1 && h.H.practiceIdx === 4, JSON.stringify(S()));
  // ringing: the chord just finished, inside 600 ms
  await start(hcSeq());
  for (const n of HC.slice(0, 3)) await tap(n);
  await play({ note: "C5", freq: null, source: "screen" }); tick(200);   // completes chord I
  const m2 = h.H.practiceMiss;
  await play({ note: "E4", freq: null, source: "screen" }); tick(100);
  check("b · E right after chord I is finished (it still rings, 200 ms): not charged", h.H.practiceMiss === m2, "miss " + h.H.practiceMiss);
  tick(700);
  await play({ note: "E4", freq: null, source: "screen" }); tick(400);
  check("b · E again a second later (no longer ringing): charged", h.H.practiceMiss === m2 + 1, "miss " + h.H.practiceMiss);
  await tap("G4");
  check("b · a tone already struck in THIS window is an echo, not a miss (G after G)", h.H.practiceMiss === m2 + 1, "miss " + h.H.practiceMiss);
  // a single mono-mic reading is still only doubted
  const m3 = h.H.practiceMiss;
  await play({ note: "F#4", freq: 370, source: "mic" }); tick(100);
  check("b · one mismatching (mono) microphone reading is not charged (micDoubt still guards the mic)", h.H.practiceMiss === m3 && !!h.H.practiceHeard && h.H.practiceHeard.doubt === true, "miss " + h.H.practiceMiss);

  /* ── r · the independent reviews of R1 (2026-12-13), one block per finding ── */
  const poly = async (notes, gap = 900) => { await play({ note: notes[0], notes, freq: null, source: "mic", poly: true }); tick(gap); };
  const triSeq = (stageId = "triad") => ({ notes: ["C4", "E4", "G4"], mode: "chord", fingers: [1, 3, 5], label: "C major triad", key: null, stageId });
  // r1 · the polyphonic microphone: a wrong pitch inside an accepted strike follows micDoubt's rule by pitch class (first shown, then charged)
  await start(triSeq());
  await poly(["A4", "C5", "E5"]);
  check("r1 · C triad, Block, mic: an Am strike (its C and E count): 2 / 3, the A only doubted (no miss)", h.H.practiceIdx === 2 && h.H.practiceMiss === 0, JSON.stringify(S()));
  await poly(["G4"]);
  check("r1 · ...G finishes it at 100 % (one stray reading costs nothing)", !!h.H.practiceResult && h.H.practiceResult.accuracy === 100, JSON.stringify(S()));
  await start(triSeq());
  await poly(["A4", "C5", "E5"]);
  await poly(["A4", "C5", "E5"]);                       // no G in it: the gate refuses it, as before
  await poly(["A4", "G4"], 600);                        // the same A, in another accepted strike, 1.8 s after the first
  check("r1 · the same wrong A heard again in another accepted strike within 2.5 s: charged, once (miss 1, under 100 %)", h.H.practiceMiss === 1 && !!h.H.practiceResult && h.H.practiceResult.accuracy < 100, JSON.stringify({ miss: h.H.practiceMiss, acc: h.H.practiceResult && h.H.practiceResult.accuracy }));
  await start(hcSeq());
  await poly(["C4", "E4", "A4", "B4"], 800);
  check("r1 · Hit Chords C, mic: C and E with A and B in the strike: 2 / 16, A and B only doubted", h.H.practiceIdx === 2 && h.H.practiceMiss === 0, JSON.stringify(S()));
  await poly(["A4", "B4", "G4", "C5"], 800);
  check("r1 · ...A and B again in the next strike: ONE miss (both remembered, one strike), and G, C5 finish the chord (4 / 16)", h.H.practiceMiss === 1 && h.H.practiceIdx === 4, JSON.stringify(S()));
  await start(triSeq());
  await poly(["C4", "E4", "A4", "A5"], 800);
  check("r1 · A4 and A5 read in ONE strike are one reading: doubted, not charged", h.H.practiceIdx === 2 && h.H.practiceMiss === 0, JSON.stringify(S()));
  tick(3000);
  await poly(["A4", "G4"], 600);
  check("r1 · ...the same A in a strike 3.8 s later is doubted afresh (not charged), and G finishes at 100 %", h.H.practiceMiss === 0 && !!h.H.practiceResult && h.H.practiceResult.accuracy === 100, JSON.stringify(S()));
  // r2 · the doubled root: the key of that name first, the same key twice is not the other C, the gate counts different tones
  await start(hcSeq());
  await tap("C5");
  check("r2 · Hit Chords C, Block: C5 tapped first ticks C5 (index 3); C4 stays to play", eq(h.H.practiceHitIdxs, [3]) && h.H.practiceIdx === 1, JSON.stringify(S()));
  await start(hcSeq());
  await play({ note: "C5", freq: null, source: "midi", vel: 80 }); tick(500);
  check("r2 · ...on MIDI too: C5 first ticks index 3", eq(h.H.practiceHitIdxs, [3]), JSON.stringify(S()));
  await start(hcSeq());
  await tap("C4"); await tap("C4");
  check("r2 · C4 tapped twice: the second is the same key again (no miss, no progress), it does not fill C5's place", eq(h.H.practiceHitIdxs, [0]) && h.H.practiceIdx === 1 && h.H.practiceMiss === 0, JSON.stringify(S()));
  await tap("E4"); await tap("G4");
  check("r2 · ...E and G: 3 / 16, the chord waits for C5", h.H.practiceIdx === 3 && eq(h.H.practiceHitIdxs, [0, 1, 2]), JSON.stringify(S()));
  await tap("C5");
  check("r2 · ...C5 finishes it: 4 / 16", h.H.practiceIdx === 4, JSON.stringify(S()));
  await start({ notes: ["C4", "C5"], mode: "chord", fingers: [1, 5], label: "P8", key: null, stageId: null });
  await tap("C4"); await tap("C4");
  check("r2 · the octave C4-C5 in Block: C4 twice does not finish it (1 / 2, no result)", h.H.practiceIdx === 1 && !h.H.practiceResult, JSON.stringify(S()));
  await tap("C5");
  check("r2 · ...C5 does", !!h.H.practiceResult, JSON.stringify(S()));
  await start(hcSeq());
  await poly(["C4"]);
  check("r2 · a lone polyphonic C at the start credits nothing (two different tones of the chord are needed)", h.H.practiceIdx === 0 && h.H.practiceHitIdxs.length === 0, JSON.stringify(S()));
  await poly(["C4", "C5"]);
  check("r2 · C4 with its own octave (one pitch class, maybe an overtone) credits nothing either", h.H.practiceIdx === 0, JSON.stringify(S()));
  await poly(["C4", "E4", "G4", "C5"]);
  check("r2 · the real strike of C: 4 / 16", h.H.practiceIdx === 4, JSON.stringify(S()));
  await poly(["G4", "C4", "E4"]);
  check("r2 · V heard only as G, with chord I's C and E ringing on: not credited (still 4 / 16)", h.H.practiceIdx === 4 && h.H.practiceMiss === 0, JSON.stringify(S()));
  await poly(["G4", "B4", "D5"]);
  check("r2 · ...G B D struck: 7 / 16, the G is G4 (index 4), not G5", h.H.practiceIdx === 7 && eq(h.H.practiceHitIdxs.slice(4), [4, 5, 6]), JSON.stringify(S()));
  await poly(["G5"]);
  check("r2 · ...the one tone left may come alone: 8 / 16", h.H.practiceIdx === 8, JSON.stringify(S()));
  await start(hcSeq());
  await play({ note: "C5", freq: 523.25, source: "mic" }); tick(600);
  check("r2 · the monophonic microphone is still judged by pitch class (C5 heard fills the first free C)", eq(h.H.practiceHitIdxs, [0]), JSON.stringify(S()));
  // r4 · the end: one cue, in key. A plain finish ends on the soft last chord; a celebration (a stage unlocked: levelup) on its fanfare alone
  await start({ notes: ["G4", "B4", "D5", "F5"], mode: "chord", fingers: [1, 2, 3, 5], label: "G7 (end)", key: null, stageId: "seventh" });
  await tap("G4"); await tap("B4"); await tap("D5"); resetLogs();
  await tap("F5");
  check("r4 · a Block 7th whose finish unlocks its stage: the levelup fanfare only, no chord sound under it", eq(pu(), ["levelup"]) && ppn().length === 0 && !!h.H.practiceResult, JSON.stringify({ ui: pu(), ppn: ppn() }));
  await act(async () => { h.H.restartPractice(); }); tick(500);
  await tap("G4"); await tap("B4"); await tap("D5"); resetLogs();
  await tap("F5");
  check("r4 · ...played again (nothing to celebrate): its own chord, once and softly, and no click / reward on top", eq(ppn().map(e => e.note), ["G4", "B4", "D5", "F5"]) && ppn().every(e => e.vel <= 0.35 && e.dur <= 0.7) && pu().length === 0, JSON.stringify({ ui: pu(), ppn: ppn() }));

  // ── c · Block -> Broken -> Block, then Restart ──
  await start(hcSeq());
  await tap("C4"); await tap("E4");
  await act(async () => { try { await h.H.switchPracticeChordStyle(); } catch (e) {} });
  check("c · switching to Broken mid-drill restarts the round (0 / 16) in Broken", h.style === "broken" && h.H.practiceIdx === 0, JSON.stringify({ style: h.style, idx: h.H.practiceIdx }));
  for (const n of HC.slice(0, 3)) await tap(n);
  check("c · Broken: one note at a time (3 / 16)", h.H.practiceIdx === 3);
  await act(async () => { try { await h.H.switchPracticeChordStyle(); } catch (e) {} });
  await act(async () => { h.H.restartPractice(); });
  check("c · back to Block and Restart: 0 / 16 with nothing struck", h.style === "block" && h.H.practiceIdx === 0 && h.H.practiceHitIdxs.length === 0, JSON.stringify({ style: h.style, idx: h.H.practiceIdx }));
  for (const n of HC) await tap(n);
  check("c · ...and the drill still completes: 16 / 16 and a result", h.H.practiceIdx === 16 && !!h.H.practiceResult, JSON.stringify(S()));

  // ── d · card 09 in Block ──
  const PN = mod.progressionNotes(["I", "vi", "ii", "V"], "C");
  await start({ notes: PN, mode: "prog", fingers: PN.map((_, i) => [1, 3, 5][i % 3]), chordSizes: [3, 3, 3, 3], label: "Classic Pop Chord Progression · C", key: null, stageId: "progression", keyId: "C" });
  check("d · card 09 (I vi ii V in C) is graded chord by chord: the window of 3 is written back on the sequence", (h.H.__lastSeq.current || {}).chordGroupSize === 3, JSON.stringify(h.H.__lastSeq.current && h.H.__lastSeq.current.chordGroupSize));
  const seenP = [];
  for (let c = 0; c < 4; c++) { for (const n of PN.slice(c * 3, c * 3 + 3).reverse()) await tap(n); seenP.push(h.H.practiceIdx); }
  check("d · Block: 3 -> 6 -> 9 -> 12, and a result", eq(seenP, [3, 6, 9, 12]) && !!h.H.practiceResult && h.H.practiceResult.accuracy === 100, seenP.join(",") + " " + JSON.stringify(h.H.practiceResult && h.H.practiceResult.accuracy));

  // ── e · triad and 7th, one strike ──
  for (const [name, notes] of [["C major triad", ["C4", "E4", "G4"]], ["G7", ["G4", "B4", "D5", "F5"]]]) {
    await start({ notes, mode: "chord", fingers: notes.map((_, i) => i + 1), label: name, key: null, stageId: "triad" });
    await play({ note: notes[0], notes, freq: null, source: "mic", poly: true });
    check(`e · ${name} in Block: one microphone strike completes it`, h.H.practiceIdx === notes.length && !!h.H.practiceResult, JSON.stringify(S()));
    await start({ notes, mode: "chord", fingers: notes.map((_, i) => i + 1), label: name, key: null, stageId: "triad" });
    for (const n of notes.slice().reverse()) { await play({ note: n, freq: null, source: "midi", vel: 90 }); tick(8); }
    check(`e · ${name} in Block: its keys on MIDI, in any order, complete it`, h.H.practiceIdx === notes.length && !!h.H.practiceResult, JSON.stringify(S()));
  }

  // ── f · the echo by source ──
  await start({ notes: ["C4", "D4", "E4", "F4"], mode: "seq", fingers: [1, 2, 3, 4], label: "seq", key: null }, "broken");
  await tap("C4", "screen");
  const afterScreen = ppn().length;
  await play({ note: "D4", freq: null, source: "midi", vel: 70 }); tick(500);
  check("f · Broken: a correct on-screen tap makes no playPianoNote call", afterScreen === 0, JSON.stringify(ppn()));
  check("f · Broken: a correct MIDI note is still echoed once, as before", ppn().length === 1 && ppn()[0].note === "D4", JSON.stringify(ppn()));
  await start(hcSeq());
  await play({ note: "C4", freq: null, source: "midi", vel: 70 }); tick(500);
  check("f · Block: a correct MIDI note is still echoed once, as before", ppn().length === 1 && ppn()[0].note === "C4" && (ppn()[0].vel == null || ppn()[0].vel >= 0.5), JSON.stringify(ppn()));
  await act(async () => { h.H.restartPractice(); }); tick(500); resetLogs();
  await tap("C4"); await tap("E4"); await tap("G4");
  check("f · Block: three correct taps, no sound from the engine", ppn().length === 0, JSON.stringify(ppn()));

  // ── g · Broken help, unchanged ──
  await start({ notes: ["C4", "E4", "G4"], mode: "chord", fingers: [1, 3, 5], label: "C major triad", key: null, stageId: "triad" }, "broken");
  await tap("C4"); resetLogs();
  await tap("F4");
  check("g · Broken: a wrong key waits (still on E, 1 / 3) with the soft thud", h.H.practiceIdx === 1 && h.H.practiceMiss === 1 && pm().length === 1 && h.H.practiceHelp == null, JSON.stringify({ ...S(), pm: pm().length }));
  await tap("F4");
  check("g · ...the 2nd miss on it plays the note itself as help", !!h.H.practiceHelp && h.H.practiceHelp.level === 2 && ppn().some(e => e.note === "E4"), JSON.stringify({ help: h.H.practiceHelp, ppn: ppn() }));
  resetLogs();
  await tap("F4");
  check("g · ...the 3rd plays the note before it and then it (level 3), still waiting on E", !!h.H.practiceHelp && h.H.practiceHelp.level === 3 && ppn().some(e => e.note === "C4") && h.H.practiceIdx === 1, JSON.stringify({ help: h.H.practiceHelp, ppn: ppn() }));
  await tap("E4"); await tap("G4");
  check("g · ...and the round still finishes", !!h.H.practiceResult, JSON.stringify(S()));
  Date.now = realNow;
}

/* ═══════════════ PART B: the built app ═══════════════ */
const BROWSER = ["hit", "prog", "short", "octave", "layout", "rtl"].filter(want);
if (BROWSER.length) {
  let chromium = null;
  for (const p of ["playwright", "/opt/node22/lib/node_modules/playwright", "/usr/lib/node_modules/playwright"]) { try { chromium = require(p).chromium; break; } catch (e) {} }
  const DIST = path.resolve(process.env.DIST || path.join(ROOT, "dist"));
  if (!chromium || !existsSync(path.join(DIST, "index.html"))) {
    console.log("\nthis check did NOT run: " + (!chromium ? "Playwright is not installed" : DIST + "/index.html is missing (npm run build first)"));
    console.log(pass + " PASS, " + fail + " FAIL (PART A only)");
    process.exit(1);
  }
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".wav": "audio/wav" };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split("?")[0]);
    let fp = path.join(DIST, u === "/" ? "/index.html" : u);
    if (existsSync(fp) && statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
    if (!fp.startsWith(DIST) || !existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
    createReadStream(fp).pipe(res);
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const HOST = "www.tigaalpha.com", BASE = `http://${HOST}:${server.address().port}/`;
  let browser;
  try { browser = await chromium.launch({ executablePath: existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined, args: ["--autoplay-policy=no-user-gesture-required", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); }
  catch (e) { console.log("\nthis check did NOT run: Chromium did not start (" + String(e.message).slice(0, 120) + ")"); process.exit(1); }

  /* A fresh guest: nothing stored but the language a visitor chose (and the cookie answer). No test switch: the 3 free uses are real,
     and every flow below fits in them. Every non-looping AudioBufferSourceNode.start is logged: a piano note is exactly one of them (the
     sample once it is loaded, the modelled voice's hammer before that); the miss thud and other noises loop and are not counted. */
  async function guest(lang, { page: startPage = "", width = 412, height = 915 } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: lang === "th" ? "th-TH" : "en-US" });
    await ctx.route(/supabase\.co|googleapis|google-analytics|googletagmanager|jsdelivr|storage\.googleapis|facebook|tiktok/, r => r.abort());
    await ctx.addInitScript(({ lang, startPage }) => {
      if (!localStorage.getItem("__seeded")) {
        localStorage.setItem("__seeded", "1");
        localStorage.setItem("tg_consent", JSON.stringify({ v: "2026-11-26", a: 0, m: 0, t: 1 }));
        localStorage.setItem("tg_guest_profile", JSON.stringify({ lang }));
      }
      if (startPage && !sessionStorage.getItem("__s")) { sessionStorage.setItem("__s", "1"); sessionStorage.setItem("tiga_page", startPage); }
      try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
      try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
      window.__notes = [];
      try {
        const st = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function () { try { if (!this.loop) window.__notes.push({ t: performance.now(), dur: this.buffer ? this.buffer.duration : 0 }); } catch (e) {} return st.apply(this, arguments); };
      } catch (e) {}
      // the app's small UI cues (playUi: click 620 Hz, reward 659 + 988, levelup 523 659 784 1047) are plain oscillators at those exact
      // frequencies; a piano partial is never one of these round numbers (C5 is 523.25 Hz)
      window.__osc = [];
      try {
        const os = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function () { try { window.__osc.push({ t: performance.now(), f: this.frequency.value }); } catch (e) {} return os.apply(this, arguments); };
      } catch (e) {}
    }, { lang, startPage });
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
    p.on("console", (m) => { if (m.type() === "error" && /Minified React|Cannot read|is not a function|is not defined/.test(m.text())) errs.push("console: " + m.text().slice(0, 200)); });
    await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2600);
    return { ctx, p, errs, lang };
  }
  const shot = async (s, name) => { if (SHOT) await s.p.screenshot({ path: path.join(SHOT, `chord-${name}-${s.lang}.png`) }).catch(() => {}); };
  const pageOf = (p) => p.evaluate(() => sessionStorage.getItem("tiga_page"));
  async function clear(p) {
    for (let i = 0; i < 6; i++) {
      const did = await p.evaluate(() => { const x = document.querySelector(".atpopup .atpopup-x") || document.querySelector(".atpopup button") || document.querySelector(".lvup"); if (x) { x.click(); return true; } return false; });
      if (!did) break; await p.waitForTimeout(350);
    }
  }
  const tapSel = (p, sel) => p.evaluate((sel) => { const k = document.querySelector(sel); if (!k) return false; k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, pressure: 0.5 })); window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); k.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); return true; }, sel);
  const stats = (p) => p.evaluate(() => { const t = document.querySelector(".practicestats"); const m = t && /✓\s*(\d+)\s*\/\s*(\d+)/.exec(t.innerText); return m ? { done: +m[1], total: +m[2] } : null; });
  const notesSince = (p, t0) => p.evaluate((t0) => window.__notes.filter(n => n.t >= t0).length, t0);
  const notesIn = (p, t0, ms) => p.evaluate(([t0, ms]) => window.__notes.filter(n => n.t >= t0 && n.t <= t0 + ms).length, [t0, ms]);
  const uiCuesIn = (p, t0, ms) => p.evaluate(([t0, ms]) => window.__osc.filter(o => o.t >= t0 && o.t <= t0 + ms && [620, 659, 988, 523, 784, 1047].some(f => Math.abs(o.f - f) < 0.01)).map(o => o.f), [t0, ms]);
  const nowMs = (p) => p.evaluate(() => performance.now());
  // the Hit Chords picker of card 05: the key tiles in KEYS_12 order (C G D A E B F F# Db Ab Eb Bb)
  async function openHit(p, keyIdx) {
    await p.click("#pcard-play-chords-major"); await p.waitForTimeout(600);
    const tiles = await p.$$("#pcard-play-chords-major ~ .keypanel .keygrid .keybtn");
    if (!tiles[keyIdx]) return false;
    await tiles[keyIdx].click(); await p.waitForTimeout(2600); await clear(p);
    return (await pageOf(p)) === "sensei" && !!(await p.$(".nowcard-go"));
  }
  // a stage card: open it, the type (by its symbol), then the key tile
  async function openStage(p, id, symbol, keyIdx) {
    await p.click("#pcard-" + id); await p.waitForTimeout(600);
    const ok = await p.evaluate((symbol) => { const b = [...document.querySelectorAll(".keypanel button")].find(x => (x.innerText || "").trim().split(/\s+/)[0] === symbol || (x.innerText || "").includes(symbol + "\n")); if (!b) return false; b.click(); return true; }, symbol);
    if (!ok) return false;
    await p.waitForTimeout(500);
    const tiles = await p.$$(".keypanel .keygrid .keybtn");
    if (!tiles[keyIdx]) return false;
    await tiles[keyIdx].click(); await p.waitForTimeout(2600); await clear(p);
    return (await pageOf(p)) === "sensei" && !!(await p.$(".nowcard-go"));
  }
  async function openPractice(p) { await clear(p); await p.click(".nowcard-go"); await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(900); }
  async function toBlock(p) {
    const b = await p.$$(".practiceov .practicechordstyle .chordstylebtn");
    if (b.length < 2) return false;
    await b[1].click(); await p.waitForTimeout(700);
    return p.evaluate(() => !!document.querySelector(".practiceov .practicechordstyle .chordstylebtn.on") && [...document.querySelectorAll(".practiceov .practicechordstyle .chordstylebtn")][1].classList.contains("on"));
  }
  const inside = (r) => !!r && r.left >= -0.5 && r.right <= 412.5 && r.top >= -0.5 && r.bottom <= 915.5 && r.width > 0;
  const layout = (p) => p.evaluate(() => {
    const rect = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width }; };
    const ov = document.querySelector(".practiceov");
    return { now: rect(".practicenow"), stats: rect(".practicestats"), ov: ov ? (ov.getAttribute("style") || "") + " | " + getComputedStyle(ov).transform : "none", whites: document.querySelectorAll(".practiceov .pk.w").length };
  });

  for (const lang of LANGS) {
    /* ── 05 C: Block, 16 lit taps, the sounds, a wrong key ── */
    if (want("hit")) {
      const s = await guest(lang), p = s.p;
      try {
        check(`[${lang}] 05 Hit Chords in C opens its lesson on the Teacher page`, await openHit(p, 0));
        await openPractice(p);
        const L0 = await layout(p);
        check(`[${lang}] 05 C Practice opens upright (no rotate), "Play this" and the stats inside 0..412 x 0..915`, !/rotate\(/.test(L0.ov) && inside(L0.now) && inside(L0.stats), JSON.stringify(L0));
        // Broken first (the default): one correct tap sounds one note, the key itself (the engine used to play it again)
        const tb = await nowMs(p);
        await tapSel(p, ".practiceov .pk.lit"); await p.waitForTimeout(300);
        const nb = await notesSince(p, tb), stb = await stats(p);
        check(`[${lang}] Broken: a correct tap advances (1 / 16) and sounds exactly ONE piano note`, !!stb && stb.done === 1 && nb === 1, `${nb} notes, ${JSON.stringify(stb)}`);
        check(`[${lang}] 05 C Practice has the Block / Broken row, and Block can be chosen`, await toBlock(p));
        await p.waitForTimeout(400);
        const st0 = await stats(p);
        check(`[${lang}] Block starts at 0 / 16`, !!st0 && st0.done === 0 && st0.total === 16, JSON.stringify(st0));
        await shot(s, "hit-block-start");
        // a wrong key first: the key flashes red (the rule the overlay writes for it, the animation running on that key)
        const wrongDone = await p.evaluate(() => { const k = [...document.querySelectorAll(".practiceov .pk.w")].find(x => !x.classList.contains("lit")); if (!k) return false; k.setAttribute("data-wrongkey", "1"); return true; });
        if (wrongDone) await tapSel(p, ".practiceov .pk[data-wrongkey]");
        await p.waitForTimeout(90);
        const red = await p.evaluate(() => { const k = document.querySelector(".practiceov .pk[data-wrongkey]"); if (!k) return null; const cs = getComputedStyle(k), bf = getComputedStyle(k, "::before"); return { anim: cs.animationName, cross: bf.content, wrap: document.querySelector(".practiceov .pkwrap") && document.querySelector(".practiceov .pkwrap").getAttribute("data-wrong") }; });
        check(`[${lang}] a wrong key flashes red with a cross, as in Play Along`, !!red && /^pk-wrong[01]$/.test(red.anim) && /✕/.test(red.cross || "") && !!red.wrap, JSON.stringify(red));
        await shot(s, "hit-wrong-key");
        await p.waitForTimeout(600);
        const redGone = await p.evaluate(() => { const k = document.querySelector(".practiceov .pk[data-wrongkey]"); return k ? getComputedStyle(k).animationName : "?"; });
        check(`[${lang}] ...and the flash is gone half a second later`, !/^pk-wrong/.test(redGone), redGone);
        const stW = await stats(p);
        check(`[${lang}] the wrong key moved nothing (still 0 / 16)`, !!stW && stW.done === 0, JSON.stringify(stW));
        // 16 lit taps, counting the notes each one sounds
        const per = [], seen = [];
        for (let i = 0; i < 40; i++) {
          if (await p.$(".presultwrap")) break;
          const t0 = await nowMs(p);
          if (!(await tapSel(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(200); continue; }
          await p.waitForTimeout(260);
          per.push(await notesSince(p, t0));
          const st = await stats(p); if (st) seen.push(st.done);
        }
        await p.waitForSelector(".presultwrap", { timeout: 15000 }).catch(() => {});
        const resShown = !!(await p.$(".presultwrap"));
        check(`[${lang}] 16 lit taps in Block reach the result screen`, resShown && per.length === 16, `${per.length} taps, progress ${seen.join(",")}`);
        check(`[${lang}] the count went chord by chord: 4, 8, 12 after each 4th tap`, seen[3] === 4 && seen[7] === 8 && seen[11] === 12, seen.join(","));
        const chordEnds = [3, 7, 11, 15];
        check(`[${lang}] exactly ONE piano note sounded per correct tap (the key itself, no echo)`, per.length === 16 && per.every((n, i) => chordEnds.includes(i) || n === 1), per.join(","));
        check(`[${lang}] the tap that finishes a chord: its key plus the whole chord once, softly (1 + 4 notes)`, chordEnds.slice(0, 3).every(i => per[i] === 5), chordEnds.map(i => per[i]).join(","));
        await p.waitForTimeout(1200); await clear(p);
        await shot(s, "hit-result");
        const acc = parseInt((await p.evaluate(() => { const e = document.querySelector(".prring"); return e ? e.innerText : "0"; })) || "0", 10);
        check(`[${lang}] the result counts the one wrong key: ${acc} % (16 right, 1 wrong)`, acc >= 90 && acc < 100, String(acc));
        check(`[${lang}] 05 C flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { check(`[${lang}] 05 C flow ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "hit-FAILED"); }
      await s.ctx.close();
    }

    /* ── 05 in D and E: upright, everything on the screen ── */
    if (want("layout")) {
      const s = await guest(lang), p = s.p;
      try {
        for (const [name, idx] of [["D", 2], ["E", 4]]) {
          check(`[${lang}] 05 Hit Chords in ${name} opens`, await openHit(p, idx));
          await openPractice(p);
          for (const style of ["broken", "block"]) {
            if (style === "block") await toBlock(p);
            const L = await layout(p);
            check(`[${lang}] 05 ${name} ${style}: upright (no rotate), "Play this" and the stats inside the 412 x 915 screen, 14 white keys`, !/rotate\(/.test(L.ov) && inside(L.now) && inside(L.stats) && L.whites === 14, JSON.stringify(L));
          }
          if (name === "D") {
            /* R1 review: the chord's root is in it twice (D4 F#4 A4 D5). The TOP D tapped first is the key that goes dark; the bottom D
               stays lit (it used to be the other way round: the first free D was ticked whatever was pressed). */
            const marked = await p.evaluate(() => {
              const lit = [...document.querySelectorAll(".practiceov .pk.w.lit")].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
              if (lit.length < 2) return null;
              const lo = lit[0], hi = lit[lit.length - 1];
              lo.setAttribute("data-rootlo", "1"); hi.setAttribute("data-roothi", "1");
              const lab = (e) => ((e.querySelector(".kn") || {}).textContent || "").trim();
              return { lo: lab(lo), hi: lab(hi), lit: document.querySelectorAll(".practiceov .pk.lit").length };
            });
            await tapSel(p, ".practiceov .pk[data-roothi]"); await p.waitForTimeout(350);
            const after = await p.evaluate(() => ({ hi: document.querySelector(".practiceov .pk[data-roothi]").classList.contains("lit"), lo: document.querySelector(".practiceov .pk[data-rootlo]").classList.contains("lit"), lit: document.querySelectorAll(".practiceov .pk.lit").length }));
            const stD = await stats(p);
            check(`[${lang}] 05 D Block: the top D tapped first goes dark and the bottom D stays lit (1 / 16)`, !!marked && marked.lo === marked.hi && marked.lo !== "" && !after.hi && after.lo && after.lit === marked.lit - 1 && !!stD && stD.done === 1, JSON.stringify({ marked, after, stD }));
          }
          await shot(s, "hit-" + name);
          await p.click(".practiceov .practiceexit"); await p.waitForTimeout(600);
          await p.click(".senseiback").catch(() => {}); await p.waitForTimeout(1000);
          if ((await pageOf(p)) !== "pathway") { await p.evaluate(() => { const b = document.querySelector(".senseiback"); if (b) b.click(); }); await p.waitForTimeout(800); }
        }
        check(`[${lang}] 05 D / E: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { check(`[${lang}] 05 D / E ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "layout-FAILED"); }
      await s.ctx.close();
    }

    /* ── 09: the Block / Broken row in Practice, and a Block run to the result ── */
    if (want("prog")) {
      const s = await guest(lang), p = s.p;
      try {
        check(`[${lang}] 09 Chord Progression, I vi ii V, in C opens`, await openStage(p, "progression", "I vi ii V", 0) || await openStage(p, "progression", "I", 0));
        await openPractice(p);
        check(`[${lang}] 09 Practice shows the Block / Broken row (.practicechordstyle)`, !!(await p.$(".practiceov .practicechordstyle")));
        const L = await layout(p);
        check(`[${lang}] 09 Practice is upright with "Play this" and the stats on the screen`, !/rotate\(/.test(L.ov) && inside(L.now) && inside(L.stats), JSON.stringify(L));
        const blockOn = await toBlock(p);
        check(`[${lang}] 09: Block can be chosen in Practice`, blockOn);
        const st0 = await stats(p);
        const lit0 = await p.evaluate(() => document.querySelectorAll(".practiceov .pk.lit").length);
        const seen = [];
        let taps = 0;
        for (let i = 0; i < 30; i++) {
          if (await p.$(".presultwrap")) break;
          if (!(await tapSel(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(200); continue; }
          taps++;
          await p.waitForTimeout(240);
          const st = await stats(p); if (st) seen.push(st.done);
        }
        await p.waitForSelector(".presultwrap", { timeout: 15000 }).catch(() => {});
        check(`[${lang}] 09 Block (the whole first chord lit, 3 keys): 0 / 12 -> 12 lit taps -> the result`, blockOn && lit0 === 3 && !!st0 && st0.total === 12 && st0.done === 0 && !!(await p.$(".presultwrap")) && taps === 12 && seen[2] === 3 && seen[5] === 6 && seen[8] === 9, JSON.stringify(st0) + ` ${lit0} lit, ${taps} taps, progress ` + seen.join(","));
        await shot(s, "prog-result");
        check(`[${lang}] 09 flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { check(`[${lang}] 09 flow ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "prog-FAILED"); }
      await s.ctx.close();
    }

    /* ── 03 m2 and a triad: about one octave of keys ── */
    if (want("short")) {
      const s = await guest(lang), p = s.p;
      try {
        check(`[${lang}] 03 Interval, m2, in C opens`, await openStage(p, "interval", "m2", 0));
        await openPractice(p);
        const k = await p.evaluate(() => {
          const win = document.querySelector(".practiceov .pkwin"); const wr = win && win.getBoundingClientRect();
          const vis = [...document.querySelectorAll(".practiceov .pk.w")].map(e => e.getBoundingClientRect()).filter(r => wr && r.right > wr.left + 1 && r.left < wr.right - 1);
          return { win: !!win, keys: document.querySelector(".practiceov .pkwrap") && document.querySelector(".practiceov .pkwrap").getAttribute("data-keys"), shown: vis.length, minW: vis.length ? Math.min(...vis.map(r => r.width)) : 0, lit: [...document.querySelectorAll(".practiceov .pk.lit")].map(e => { const r = e.getBoundingClientRect(); return wr && r.left >= wr.left - 1 && r.right <= wr.right + 1; }) };
        });
        check(`[${lang}] 03 m2: one octave of keys in view (7 white keys), each >= 44 px wide`, k.win && k.shown === 7 && k.minW >= 44, JSON.stringify(k));
        check(`[${lang}] 03 m2: the lit key is inside the window`, k.lit.length >= 1 && k.lit.every(Boolean), JSON.stringify(k.lit));
        await shot(s, "interval-m2");
        for (let i = 0; i < 6; i++) { if (await p.$(".presultwrap")) break; if (!(await tapSel(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(200); continue; } await p.waitForTimeout(300); }
        await p.waitForSelector(".presultwrap", { timeout: 8000 }).catch(() => {});
        check(`[${lang}] 03 m2: the two lit keys reach the result`, !!(await p.$(".presultwrap")));
        await p.click(".practiceov .practiceexit").catch(() => {}); await p.waitForTimeout(600);
        await p.evaluate(() => { const b = document.querySelector(".senseiback"); if (b) b.click(); }); await p.waitForTimeout(1000);
        check(`[${lang}] 07 Triad, major, in G opens`, await openStage(p, "triad", "Δ", 1) || await openStage(p, "triad", "M", 1));
        await openPractice(p);
        const t = await p.evaluate(() => {
          const win = document.querySelector(".practiceov .pkwin"); const wr = win && win.getBoundingClientRect();
          const vis = [...document.querySelectorAll(".practiceov .pk.w")].map(e => e.getBoundingClientRect()).filter(r => wr && r.right > wr.left + 1 && r.left < wr.right - 1);
          const lit = [...document.querySelectorAll(".practiceov .pk.lit")].map(e => { const r = e.getBoundingClientRect(); return wr && r.left >= wr.left - 1 && r.right <= wr.right + 1; });
          return { win: !!win, shown: vis.length, minW: vis.length ? Math.min(...vis.map(r => r.width)) : 0, lit };
        });
        check(`[${lang}] 07 G major triad (G B D, across a C): about one octave in view (7 or 8 white keys >= 44 px), every lit key in it`, t.win && (t.shown === 7 || t.shown === 8) && t.minW >= 44 && t.lit.length >= 1 && t.lit.every(Boolean), JSON.stringify(t));
        await shot(s, "triad-G");
        /* R1 review: the end of a Block chord drill has ONE cue, in key. The last tap sounds its key; then either the chord itself, softly
           (a plain finish), or the levelup fanfare alone (a first finish unlocks the stage) — never the chord with a fixed-pitch fanfare,
           click or reward on top of it (a C major arpeggio over another key's chord). */
        check(`[${lang}] 07 G: Block can be chosen`, await toBlock(p));
        let tE = 0, tapsT = 0;
        for (let i = 0; i < 6; i++) {
          if (await p.$(".presultwrap")) break;
          const left = await p.evaluate(() => document.querySelectorAll(".practiceov .pk.lit").length);
          if (left === 1) tE = await nowMs(p);
          if (!(await tapSel(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(200); continue; }
          tapsT++; await p.waitForTimeout(450);
        }
        await p.waitForSelector(".presultwrap", { timeout: 8000 }).catch(() => {});
        const endN = tE ? await notesIn(p, tE, 400) : -1, endUi = tE ? await uiCuesIn(p, tE, 400) : [];
        const chordAtEnd = endN - 1, fanfare = endUi.length === 4 && [523, 659, 784, 1047].every(f => endUi.some(x => Math.abs(x - f) < 0.01));
        check(`[${lang}] 07 G Block: 3 lit taps reach the result, and the end is ONE cue (the soft chord alone, or the fanfare alone)`, tapsT === 3 && !!(await p.$(".presultwrap")) && ((chordAtEnd === 3 && endUi.length === 0) || (chordAtEnd === 0 && fanfare)), JSON.stringify({ tapsT, endN, endUi }));
        // the same drill again from the Teacher page: nothing to celebrate now, so the end is the soft chord itself, with no click / reward
        await p.waitForTimeout(1200); await clear(p);
        await p.click(".practiceov .practicehdr .cbtn"); await p.waitForTimeout(700);
        await openPractice(p);
        let tE2 = 0, taps2 = 0;
        for (let i = 0; i < 6; i++) {
          if (await p.$(".presultwrap")) break;
          const left = await p.evaluate(() => document.querySelectorAll(".practiceov .pk.lit").length);
          if (left === 1) tE2 = await nowMs(p);
          if (!(await tapSel(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(200); continue; }
          taps2++; await p.waitForTimeout(450);
        }
        await p.waitForSelector(".presultwrap", { timeout: 8000 }).catch(() => {});
        const endN2 = tE2 ? await notesIn(p, tE2, 400) : -1, endUi2 = tE2 ? await uiCuesIn(p, tE2, 400) : [];
        check(`[${lang}] 07 G Block a second time: the end is its own chord, softly (the key + 3 notes), and no click / reward / fanfare on top`, taps2 === 3 && !!(await p.$(".presultwrap")) && endN2 === 4 && endUi2.length === 0, JSON.stringify({ taps2, endN2, endUi2 }));
        check(`[${lang}] short drills: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { check(`[${lang}] short drills ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "short-FAILED"); }
      await s.ctx.close();
      /* R1 review: on a tablet the one-octave window is capped (about 72 px a white key) and centred; it used to fill the width, white keys
         141 px wide and 80 px tall that no longer looked like a piano. */
      const sT = await guest(lang, { width: 1024, height: 768 }), pT = sT.p;
      try {
        check(`[${lang}] 1024 x 768: 03 Interval, m2, in C opens`, await openStage(pT, "interval", "m2", 0));
        await openPractice(pT);
        const k = await pT.evaluate(() => {
          const win = document.querySelector(".practiceov .pkwin"); const wr = win && win.getBoundingClientRect();
          const box = document.querySelector(".practiceov .pkwrap"), br = box && box.getBoundingClientRect();
          const vis = [...document.querySelectorAll(".practiceov .pk.w")].map(e => e.getBoundingClientRect()).filter(r => wr && r.right > wr.left + 1 && r.left < wr.right - 1);
          return { winW: wr ? Math.round(wr.width) : 0, gapL: wr && br ? Math.round(wr.left - br.left) : -1, gapR: wr && br ? Math.round(br.right - wr.right) : -1, shown: vis.length, maxW: vis.length ? Math.max(...vis.map(r => r.width)) : 0, minH: vis.length ? Math.min(...vis.map(r => r.height)) : 0 };
        });
        check(`[${lang}] 1024 x 768: 7 white keys in view, each no wider than 1.2 x its height (and <= 73 px), the window centred`, k.shown === 7 && k.maxW <= 73 && k.maxW <= 1.2 * k.minH && k.gapL >= 0 && Math.abs(k.gapL - k.gapR) <= 2, JSON.stringify(k));
        await shot(sT, "tablet-interval");
        check(`[${lang}] 1024 x 768: no page errors`, sT.errs.length === 0, sT.errs.join(" | "));
      } catch (e) { check(`[${lang}] the tablet check ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(sT, "tablet-FAILED"); }
      await sT.ctx.close();
    }

    /* ── the octave stage's long scale still turns sideways (round 2 left it so) ── */
    if (want("octave")) {
      const s = await guest(lang, { page: "sensei" }), p = s.p;
      try {
        await clear(p);
        const sel = await p.$(".octsel select");
        if (sel) { await sel.selectOption("2"); await p.waitForTimeout(400); }
        await p.click(".ost-prac"); await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(900);
        const L = await layout(p);
        check(`[${lang}] the octave stage's 2-octave scale still opens sideways in a portrait phone (rotate(90deg)), as round 2 left it`, !!sel && /rotate\(90deg\)/.test(L.ov) && L.whites === 28, JSON.stringify({ ov: L.ov, whites: L.whites }));
        await shot(s, "octave");
        check(`[${lang}] octave stage: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { check(`[${lang}] octave stage ran to the end`, false, String(e && e.message || e).slice(0, 200)); await shot(s, "octave-FAILED"); }
      await s.ctx.close();
    }
  }
  /* ── Arabic: the page runs right to left, the keys do not ── */
  if (want("rtl")) {
    const s = await guest("ar"), p = s.p;
    try {
      check("[ar] the page is right-to-left, 03 Interval m2 in C opens", (await p.evaluate(() => document.documentElement.dir)) === "rtl" && await openStage(p, "interval", "m2", 0));
      await openPractice(p);
      const r = await p.evaluate(() => {
        const win = document.querySelector(".practiceov .pkwin"); const wr = win && win.getBoundingClientRect();
        const vis = [...document.querySelectorAll(".practiceov .pk.w")].map(e => ({ r: e.getBoundingClientRect(), l: (e.querySelector(".kn") || {}).textContent, lit: e.classList.contains("lit") })).filter(k => wr && k.r.right > wr.left + 1 && k.r.left < wr.right - 1).sort((a, b) => a.r.left - b.r.left);
        return { dir: win ? getComputedStyle(win).direction : null, labels: vis.map(k => k.l).join(""), litFirst: vis.length ? vis[0].lit : false, minW: vis.length ? Math.min(...vis.map(k => k.r.width)) : 0 };
      });
      check("[ar] the window of keys stays left-to-right: C D E F G A B from the left, the lit C the first key, each >= 44 px", r.dir === "ltr" && r.labels === "CDEFGAB" && r.litFirst && r.minW >= 44, JSON.stringify(r));
      await shot(s, "rtl-interval");
      check("[ar] no page errors", s.errs.length === 0, s.errs.join(" | "));
    } catch (e) { check("[ar] the Arabic check ran to the end", false, String(e && e.message || e).slice(0, 200)); await shot(s, "rtl-FAILED"); }
    await s.ctx.close();
  }
  await browser.close(); server.close();
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
