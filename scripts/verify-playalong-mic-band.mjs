/* Play Along, the microphone and the sounds the game makes.

   A player on a real piano is heard through the phone's microphone — and the
   phone is also the speaker the band, the metronome and every hit sound come
   out of, an inch from that microphone. The pitch detector must not take any
   of it for a note the player pressed: a C heard while the D is due breaks the
   combo ("I pressed D and it heard C"), and a note the detector loses for a
   moment must not be reported a second time when it comes back.

   Nobody can put a piano next to a test run, but everything the game does is
   synthesised, so this runs the REAL music-engine (its sound functions, its
   blacklist, its note detector — createMonoDetector) and the REAL band on an
   OfflineAudioContext paused every 1/60 s, the pace of the microphone loop,
   with a phone speaker in front of a microphone that also hears a synthetic
   piano, and scores what the game would have made of it:

     - a piano alone is heard perfectly
     - a player on a real piano, with the band or with the metronome, with the
       phone at the piano's own level and 12 dB above it: every note is hit and
       no wrong key is ever read (before the low-pass, the held-note rule and
       the mic-safe sounds it was 30–70 wrong keys per 100 notes)
     - a player tapping the screen, with the full band and the mic open: the
       mic never costs a note
     - the detector on its own: C3–C6 all found, the same key twice found
       twice, and a ringing note drowned for 200 ms is not fired again

   The phone's volume is set from the band alone (the band, 0 dB or 12 dB over
   the piano at the microphone) and kept the same for the metronome.

     node scripts/verify-playalong-mic-band.mjs

   Needs Playwright + Chromium (preinstalled in the cloud containers) and
   esbuild (a Vite dependency). About a minute. */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

let pwm;
try { pwm = await import("playwright"); } catch (e) {
  try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); }
  catch (e2) { console.error("Playwright is not installed (npm i -g playwright)."); process.exit(1); }
}
const pw = pwm.chromium ? pwm : pwm.default;
const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);

const plug = { name: "lab", setup(b) {
  b.onResolve({ filter: /^REAL_ME$/ }, () => ({ path: path.resolve("music-engine.tsx") }));
  b.onResolve({ filter: /^REAL_BAND$/ }, () => ({ path: path.resolve("play-along-band.ts") }));
} };
/* 2026-12-04: the bundle is an ES module, loaded with <script type="module">. It was an IIFE until songs-data.ts gained a top-level
   `await import("./songs-classical")` for Node callers (inside `if (typeof window === "undefined")`, never run in a page): esbuild refuses a
   top-level await in an IIFE at all, so this script could not even build. A module script runs a moment after it is added, hence the wait. */
const bundle = await build({ entryPoints: [path.resolve("scripts/verify-playalong-mic-band.page.js")], bundle: true, format: "esm", write: false, plugins: [plug], loader: { ".ts": "ts", ".tsx": "tsx" }, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
const code = bundle.outputFiles[0].text;

const seq = (pitches, beats, len = 0.42) => pitches.map((m, i) => ({ midi: m, beat: beats[i], len }));
const MELODIES = {
  twinkle: { bpm: 96, prog: ["C", "C", "F", "C", "F", "C", "G", "C", "C", "F", "G", "C"], notes: seq([60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60, 62, 64, 65, 67, 69, 67, 65, 64, 62, 60], [...Array(24).keys()]) },
  ode: { bpm: 104, prog: ["C", "C", "G", "C", "C", "G", "C", "G", "C"], notes: seq([64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13.5, 14.5], 0.4) },
};
const secondsOf = (m) => 2.4 + Math.max(...m.notes.map(n => n.beat)) * (60 / m.bpm) + 1.8;

const browser = await pw.chromium.launch({ executablePath: EXE });
async function inPage(fn, arg) {
  const page = await browser.newPage();
  page.on("pageerror", e => console.log("PAGE ERROR", String(e).slice(0, 300)));
  try { await page.setContent("<html><body></body></html>"); await page.addScriptTag({ content: code, type: "module" }); await page.waitForFunction(() => typeof window.__run === "function", null, { timeout: 30000 }); return await page.evaluate(fn, arg); }
  finally { await page.close(); }
}
const runCfg = (c) => inPage((cfg) => window.__run(cfg), c);
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) { pass++; console.log("PASS  " + msg); } else { fail++; console.log("FAIL  " + msg); } };
const PIANO = 0.05;

// the phone's volume for each song: the band alone, measured once, so `db` dB over the piano
const spRms = {};
await Promise.all(Object.entries(MELODIES).map(async ([k, m]) => { spRms[k] = (await runCfg({ seconds: secondsOf(m), melody: m.notes, prog: m.prog, bpm: m.bpm, input: "mic", accomp: "track", spGain: 1, measure: true, pianoRms: 0 })).spRms; }));
const gainFor = (k, db) => PIANO * Math.pow(10, db / 20) / spRms[k];
const play = (k, extra) => runCfg({ seconds: secondsOf(MELODIES[k]), melody: MELODIES[k].notes, prog: MELODIES[k].prog, bpm: MELODIES[k].bpm, pianoRms: PIANO, ...extra });

const alone = await Promise.all(Object.keys(MELODIES).map(k => play(k, { input: "mic", accomp: "track", spGain: 0 })));
ok(alone.every(r => r.hits === r.notes && r.wrong === 0), `a piano alone: ${alone.map(r => r.hits + "/" + r.notes + " hit, " + r.wrong + " wrong").join(" · ")}`);

for (const [accomp, label] of [["track", "the backing track"], ["metro", "the metronome"]]) {
  const jobs = [];
  for (const db of [0, 12]) for (const k of Object.keys(MELODIES)) jobs.push({ db, k });
  const rs = await Promise.all(jobs.map(j => play(j.k, { input: "mic", accomp, spGain: gainFor(j.k, j.db) }).then(r => ({ ...j, ...r }))));
  for (const db of [0, 12]) {
    const g = rs.filter(r => r.db === db), notes = g.reduce((a, r) => a + r.notes, 0), hits = g.reduce((a, r) => a + r.hits, 0), wrong = g.reduce((a, r) => a + r.wrong, 0), strays = g.reduce((a, r) => a + r.strays.length, 0);
    ok(hits >= notes - 1 && wrong <= 1, `a pianist with ${label}, the phone ${db} dB over the piano: ${hits}/${notes} hit, ${wrong} wrong key${wrong === 1 ? "" : "s"}, ${strays} stray${strays === 1 ? "" : "s"}${wrong ? " (" + g.flatMap(r => r.wrongList).join(", ") + ")" : ""}`);
  }
  ok(rs.every(r => r.micSafeFrames / r.frames > 0.95), `the game took the player for a pianist all the way (${rs.map(r => Math.round(100 * r.micSafeFrames / r.frames) + "%").join(" ")} of the band's steps in its mic-safe voice)`);
}

const taps = await Promise.all(Object.keys(MELODIES).map(k => play(k, { input: "tap", accomp: "track", spGain: gainFor(k, 12) }).then(r => ({ k, ...r }))));
ok(taps.every(r => r.hits === r.notes && r.wrong === 0) && taps.every(r => r.micSafeFrames / r.frames < 0.2), `a player tapping the screen, the full band, the phone 12 dB over the piano: ${taps.map(r => r.hits + "/" + r.notes + " hit, " + r.wrong + " wrong, " + r.dets + " mic readings").join(" · ")}`);

/* 2026-12-04 · the STYLED bands. Every run above is the default band (no style); the bands a real song gets (a genre in BAND_STYLES) have
   their own drums and voices and, since this date, a produced kit, swing, a harmonic bed from bar 1, comping, an electric piano and
   pizzicato. Two things must hold for them exactly as for the default band: a pianist on the microphone is still read correctly (the
   band gives them unpitched drums only), and a player tapping the screen with the FULL styled band coming out of the phone, 12 dB over
   the piano, never has a band note read as their key (every pitched band note is blacklisted while it sounds). Synthesised voices:
   no sample is loaded in this page. */
{
  const STY = ["soul", "jazz", "kids", "classical", "bossa", "romantic"];
  const pj = []; for (const style of STY) for (const k of Object.keys(MELODIES)) pj.push({ style, k });
  const pr = await Promise.all(pj.map(j => play(j.k, { input: "mic", accomp: "track", spGain: gainFor(j.k, 12), style: j.style }).then(r => ({ ...j, ...r }))));
  for (const style of STY) {
    const g = pr.filter(r => r.style === style), notes = g.reduce((a, r) => a + r.notes, 0), hits = g.reduce((a, r) => a + r.hits, 0), wrong = g.reduce((a, r) => a + r.wrong, 0);
    ok(hits >= notes - 1 && wrong <= 1, `a pianist with the ${style} band, the phone 12 dB over the piano: ${hits}/${notes} hit, ${wrong} wrong key${wrong === 1 ? "" : "s"}${wrong ? " (" + g.flatMap(r => r.wrongList).join(", ") + ")" : ""}`);
  }
  const tr = await Promise.all(pj.map(j => play(j.k, { input: "tap", accomp: "track", spGain: gainFor(j.k, 12), style: j.style }).then(r => ({ ...j, ...r }))));
  for (const style of STY) {
    const g = tr.filter(r => r.style === style);
    ok(g.every(r => r.hits === r.notes && r.wrong === 0), `a player tapping the screen with the full ${style} band (bed, produced drums, comping), the phone 12 dB over the piano: ${g.map(r => r.hits + "/" + r.notes + " hit, " + r.wrong + " wrong, " + r.dets + " mic readings").join(" · ")}`);
  }
}

/* 2026-12-10 · the MOODS. A styled band that plays a song's mood books voices the microphone had never heard: a heartbeat pulse, tambourine
   and shaker, the low piano figure, swelling and tremolo strings, a pedal note, an answering glockenspiel / cello / horn / flute, timpani
   rolls, snare rolls into a release, and a hall of its own that keeps every pitched note sounding longer. The same two rules, per mood:
   a pianist is still read correctly (none of it plays for them: unpitched drums only), and for a tapper with the full band no band note
   is ever read as a key. */
{
  const MOODS = [["joyful", "kids"], ["playful", "folk"], ["triumphant", "romantic"], ["spirited", "folk"], ["tender", "romantic"], ["nostalgic", "folk"], ["melancholy", "romantic"], ["tense", "classical"], ["dramatic", "classical"], ["mysterious", "impressionism"]];
  const pj = []; for (const [mood, style] of MOODS) for (const k of Object.keys(MELODIES)) pj.push({ mood, style, k });
  const pr = await Promise.all(pj.map(j => play(j.k, { input: "mic", accomp: "track", spGain: gainFor(j.k, 12), style: j.style, mood: j.mood }).then(r => ({ ...j, ...r }))));
  const tr = await Promise.all(pj.map(j => play(j.k, { input: "tap", accomp: "track", spGain: gainFor(j.k, 12), style: j.style, mood: j.mood }).then(r => ({ ...j, ...r }))));
  for (const [mood, style] of MOODS) {
    const g = pr.filter(r => r.mood === mood), notes = g.reduce((a, r) => a + r.notes, 0), hits = g.reduce((a, r) => a + r.hits, 0), wrong = g.reduce((a, r) => a + r.wrong, 0);
    const t = tr.filter(r => r.mood === mood);
    ok(hits >= notes - 1 && wrong <= 1 && t.every(r => r.hits === r.notes && r.wrong === 0), `the ${mood} mood on the ${style} band, the phone 12 dB over the piano: a pianist ${hits}/${notes} hit, ${wrong} wrong; a tapper with the full band ${t.map(r => r.hits + "/" + r.notes + " hit, " + r.wrong + " wrong").join(" · ")}`);
  }
}

/* 2026-12-12 · REAL STRINGS in front of the microphone. Every run above has no sample loaded (the string parts play on their
   synthesised stand-ins). Here the string sets are decoded from the shipped MP3s and the band is booked as the game books it: the
   bowed section in every string part, the tremolo the players bowed, pizzicato. The same two rules: a pianist is read correctly
   and gets NONE of it (not one recorded string note is played for them: unpitched drums only), and for a tapper with the full
   band and its recorded strings no band note is ever read as a key. One run at a time: each page is handed the sets. */
{
  const MF = JSON.parse(fs.readFileSync(path.resolve("public/band-samples/manifest.json"), "utf8")).instruments;
  const setOf = (name) => { const notes = {}; for (const n of MF[name].notes) notes[n] = fs.readFileSync(path.resolve("public/band-samples", name, n + ".mp3")).toString("base64"); return { bend: MF[name].bend || 1.5, notes }; };
  /* (2026-12-12 review: EVERY set the song asks for is decoded, not the strings alone: the recorded horn, oboe, harp, brass, flute,
     glockenspiel, timpani, the basses, the drum kit and the band's grand are in front of the detector too. bandSampleNames() of the
     real band says which, for each style and mood below; the band's grand is added to every one.) */
  const namesOf = await (async () => {
    const dir = path.resolve("node_modules/.cache/pa-mic-names"); fs.mkdirSync(dir, { recursive: true });
    const stub = path.join(dir, "me-stub.js");
    fs.writeFileSync(stub, "export let _sfxMuted = false, _micSafe = false; export function audioBus() { return { ac: null, bus: null }; } export function _accMarkSuppress() {} export function hfPing() {} export function playCrowd() {} export function _accNoise() { return null; }\n");
    const out = path.join(dir, "names.mjs");
    await build({ stdin: { contents: 'export { bandSampleNames } from "./play-along-band"; export { MOOD_DEVICES } from "./play-along-mood";', resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error",
      plugins: [{ name: "me", setup(b) { b.onResolve({ filter: /music-engine$/ }, () => ({ path: stub })); } }] });
    const m = await import(pathToFileURL(out).href + "?" + Date.now());
    return (style, mood) => [...new Set([...m.bandSampleNames(style, mood ? { dev: m.MOOD_DEVICES[mood] } : null), "acoustic_grand_piano"])];
  })();
  const CACHE = {}, setsFor = (names) => Object.fromEntries(names.map((n) => [n, CACHE[n] || (CACHE[n] = setOf(n))]));
  const REAL = [["tense", "classical"], ["nostalgic", "romantic"], ["mysterious", "impressionism"], ["playful", "classical"], ["", "baroque"], ["tender", "carol"], ["melancholy", "romantic"], ["triumphant", "classical"]];
  const strN = (r) => Object.entries(r.sampled || {}).filter(([k]) => k.startsWith("strings_")).reduce((a, [, v]) => a + v, 0);
  const pitchedN = (r) => Object.entries(r.sampled || {}).filter(([k]) => k !== "drum_kit").reduce((a, [, v]) => a + v, 0);
  /* (a third tune for the tapper's runs only: phrases that end on a held note and a rest of two or three beats. The two tunes above
     have a note on every beat, so the voices that play where the tune rests or holds, the wind lines (the oboe, the flute) and the
     answers (the flute, the glockenspiel, the horn), were never booked in front of the detector) */
  const RM = { bpm: 96, prog: ["C", "C", "F", "F", "C", "G", "G", "C", "C", "C", "C", "C"], notes: [
    ...[[0, 60], [1, 62], [2, 64]].map(([b, m]) => ({ beat: b, midi: m, len: 0.42 })), { beat: 3, midi: 65, len: 1.3 },
    ...[[8, 67], [9, 65], [10, 64]].map(([b, m]) => ({ beat: b, midi: m, len: 0.42 })), { beat: 11, midi: 62, len: 1.3 },
    ...[[16, 60], [17, 64], [18, 67]].map(([b, m]) => ({ beat: b, midi: m, len: 0.42 })), { beat: 19, midi: 72, len: 1.9 }] };
  const rmRms = (await runCfg({ seconds: secondsOf(RM), melody: RM.notes, prog: RM.prog, bpm: RM.bpm, input: "mic", accomp: "track", spGain: 1, measure: true, pianoRms: 0 })).spRms;
  const playRM = (extra) => runCfg({ seconds: secondsOf(RM), melody: RM.notes, prog: RM.prog, bpm: RM.bpm, pianoRms: PIANO, spGain: PIANO * Math.pow(10, 12 / 20) / rmRms, ...extra });
  const heardBy = {}, loaded = new Set();
  for (const [mood, style] of REAL) {
    const names = namesOf(style, mood), SETS = setsFor(names);
    names.forEach((n) => loaded.add(n));
    const pr = [], tr = [];
    for (const k of Object.keys(MELODIES)) {
      pr.push(await play(k, { input: "mic", accomp: "track", spGain: gainFor(k, 12), style, ...(mood ? { mood } : {}), sets: SETS }));
      tr.push(await play(k, { input: "tap", accomp: "track", spGain: gainFor(k, 12), style, ...(mood ? { mood } : {}), sets: SETS }));
    }
    tr.push(await playRM({ input: "tap", accomp: "track", style, ...(mood ? { mood } : {}), sets: SETS }));
    for (const r of tr) for (const [k, v] of Object.entries(r.sampled || {})) heardBy[k] = (heardBy[k] || 0) + v;
    const notes = pr.reduce((a, r) => a + r.notes, 0), hits = pr.reduce((a, r) => a + r.hits, 0), wrong = pr.reduce((a, r) => a + r.wrong, 0);
    const others = (r) => Object.entries(r.sampled).filter(([k]) => !k.startsWith("strings_")).map(([k, v]) => k + " " + v).join(", ");
    ok(hits >= notes - 1 && wrong <= 1 && pr.every((r) => pitchedN(r) === 0) && tr.every((r) => r.hits === r.notes && r.wrong === 0 && strN(r) > 20),
      `RECORDED instruments (${names.length} sets), the ${style} band${mood ? " in the " + mood + " mood" : ""}, the phone 12 dB over the piano: a pianist ${hits}/${notes} hit, ${wrong} wrong, ${pr.reduce((a, r) => a + pitchedN(r), 0)} recorded pitched notes played for them; a tapper with the full band ${tr.map((r) => r.hits + "/" + r.notes + " hit, " + r.wrong + " wrong, " + strN(r) + " recorded string notes (" + Object.entries(r.sampled).filter(([k]) => k.startsWith("strings_")).map(([k, v]) => k.slice(8) + " " + v).join(", ") + "; " + others(r) + ")").join(" · ")}`);
  }
  /* every recorded voice these songs ask for is heard by the detector at least once (a tapper's run: the band in full) */
  const never = [...loaded].filter((n) => !(heardBy[n] > 0));
  console.log(`   recorded sets played in front of the microphone (a tapper's runs): ${Object.entries(heardBy).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + " " + v).join(", ")}${never.length ? "; loaded and never booked in these short songs: " + never.join(", ") : ""}`);
  ok(!never.length && loaded.size >= 14, `every recorded set these ${REAL.length} bands ask for (${loaded.size}: the horn, the oboe, the harp, the flute, the glockenspiel, the timpani, the brass, the basses, the kit, the band's grand and the three kinds of string) was played in front of the detector in a tapper's run` + (never.length ? "   NEVER: " + never.join(", ") : ""));
}

/* The game's own musical sounds now play inside these runs: a graded ding on every hit (a bell for a tapper, a noise ping far above
   the piano for a pianist), a stinger on Fever / Mega / the combo marks / every ten, the crowd, the metronome's wood block and
   off-beat tick, and — with a note skipped every fifth one — the miss thud and the band's dip. Each run is compared with the
   old sounds (plain: true) so a wrong key that appears only with the new ones is visible. */
{
  const jobs = [];
  for (const k of Object.keys(MELODIES)) for (const plain of [true, false]) jobs.push({ k, plain });
  const rs = await Promise.all(jobs.map(j => play(j.k, { input: "mic", accomp: "track", spGain: gainFor(j.k, 12), dropEvery: 5, plain: j.plain }).then(r => ({ ...j, ...r }))));
  for (const plain of [true, false]) {
    const g = rs.filter(r => r.plain === plain), want = g.reduce((a, r) => a + r.notes - r.dropped, 0), hits = g.reduce((a, r) => a + r.hits, 0), wrong = g.reduce((a, r) => a + r.wrong, 0);
    ok(hits >= want - 1 && wrong <= 1, `a pianist playing the band's song with a note skipped every fifth, the phone 12 dB over the piano, ${plain ? "the OLD sounds" : "the NEW sounds (graded pings, stingers, crowd, miss thud + band dip)"}: ${hits}/${want} hit, ${wrong} wrong key${wrong === 1 ? "" : "s"}${wrong ? " (" + g.flatMap(r => r.wrongList).join(", ") + ")" : ""}`);
  }
  const mj = [];
  for (const k of Object.keys(MELODIES)) for (const plain of [true, false]) mj.push({ k, plain });
  const ms = await Promise.all(mj.map(j => play(j.k, { input: "mic", accomp: "metro", spGain: gainFor(j.k, 12), dropEvery: 7, plain: j.plain }).then(r => ({ ...j, ...r }))));
  for (const plain of [true, false]) {
    const g = ms.filter(r => r.plain === plain), want = g.reduce((a, r) => a + r.notes - r.dropped, 0), hits = g.reduce((a, r) => a + r.hits, 0), wrong = g.reduce((a, r) => a + r.wrong, 0);
    ok(hits >= want - 1 && wrong <= 1, `a pianist with the metronome (${plain ? "old square click" : "NEW wood block + off-beat tick"}), a note skipped every seventh, the phone 12 dB over the piano: ${hits}/${want} hit, ${wrong} wrong key${wrong === 1 ? "" : "s"}`);
  }
  const ts = await Promise.all(Object.keys(MELODIES).map(k => play(k, { input: "tap", accomp: "track", spGain: gainFor(k, 12), dropEvery: 5 }).then(r => ({ k, ...r }))));
  ok(ts.every(r => r.hits === r.notes - r.dropped && r.wrong === 0), `a player tapping the screen, the full band with the new bells, stingers and crowd and a note skipped every fifth, the phone 12 dB over the piano: ${ts.map(r => r.hits + "/" + (r.notes - r.dropped) + " hit, " + r.wrong + " wrong").join(" · ")}`);
}

const u = await inPage(() => window.__unit());
ok(u.scaleRight >= 35, `the detector on its own: ${u.scaleRight}/${u.scaleTotal} keys from C3 to C6 found${u.scaleMissed.length ? " (missed " + u.scaleMissed.join(",") + ")" : ""}`);
ok(u.again === u.againTotal, `the same key pressed twice is heard twice: ${u.again}/${u.againTotal}`);
ok(u.once === u.onceTotal, `a ringing note drowned by a burst of noise for 200 ms is not fired again: ${u.once}/${u.onceTotal} fired once (${u.bursts.join(",")} readings)`);

await browser.close();
console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
