#!/usr/bin/env node
/* verify-band-notes.mjs — does the band only play notes that belong to the song, and does it never fight the tune?

     node scripts/verify-band-notes.mjs            a deterministic sample: every style, character and metre of the catalogue,
                                                   the named dark pieces (about 400 songs, under a minute)
     ALL=1 node scripts/verify-band-notes.mjs      every shipped song (about three minutes)
     TABLE=1 ...                                   also print the device table per style and character
     SHOW=12 ...                                   print up to 12 examples of every kind of failure (default 6)

   The band is an arrangement (voice-led pads, a walking bass, a counter-line, a harp run into the last chord, brass, an arpeggio, and
   the mood's own devices), and every note of it is chosen by code. A wrong note in a backing track is the one mistake a learner hears
   at once and cannot explain, so this drives the REAL play-along-band.ts the way the game does (use-play-along.ts bandArr / makeBand:
   the chords of songChordBars, the song's mood only when it is sure, the whole tune) and tests every pitched note the band books.
   A note in the log is [midi, role, the beat it starts on, the beats it is booked for, the voice].

   1 · THE NOTE BELONGS (by role)
     chord   a note of the chord playing at that beat (root, third, fifth, or the bar's seventh)
     next    a note of the NEXT chord (the bass stepping into it), or of the current one
     scale   a pitch class that some chord of the song uses (the walking bass passing through the song's own scale)
     ant     a note of the song's LAST chord (the run that leads into the ending)
     color   the pad's added ninth or sixth: a note of the KEY's scale, a major 2nd or 6th over the chord's root
     sus     the suspended fourth: a perfect 4th over the root, a note of the key's scale
     key     the lament step. EXACTLY the note of the key just above the next chord's root, in the bass octave, on the last beat
             (or half-beat) before a change of root, and never while the bass's own approach note sounds
     pedal   EXACTLY the key note in the bass octave (or, where the tune forbids it, the fifth of the key: the script works out
             for itself that the key note was not free), on a bar line, under a chord that is not the tonic
     open    the doubled fifth of the chord: UNDER the lowest note the player plays over that chord
     answer  a note of the chord in the answering instrument's own register, started where the tune rests or holds

   2 · THE NOTE DOES NOT FIGHT THE TUNE (every role, every styled run)
     A band note a semitone from a note of the tune, as pitch classes (a minor second, a major seventh, a minor ninth), may not
     sound together with it: for longer than an eighth note when it is a tone of the harmony (chord, next, scale, ant), and not at
     all when the band adds it on its own account (color, sus, key, pedal, open, answer).
     BEFORE this rule was built in (2026-12-11, all 1,377 songs, whole, right hand, a combo of 12): chord 9,648 of 307,455 notes
     together with such a note of the tune for longer than an eighth (3.1 %), ant 191, scale 48, next 2; pedal 194 of 977 (19.9 %)
     and key 106 of 836 (12.7 %) together with one at all (0.12 s or more), answer 13 of 1,436, open 18 of 239 (and 71 more of
     them on a pitch of the tune itself). The numbers of the run are printed below; the gate is zero.

   3 · THE DEVICES REALLY SOUND (the whole song, right hand, a combo of 12)
     per character, the share of songs in which each of its devices sounds at least once must stay over a floor; the happy
     characters also per style (the bounce and the hand percussion used to exist on paper only outside folk and kids songs).

   4 · THE SHAPE: the ending is struck on the tune's last note and nothing is booked after it; the band's phrase ends (the fill,
     the build) fall where the tune rests more often than a count from the first bar gives; the same song twice is the same booking.

   5 · THE CHECK CAN FAIL. Three kinds of mutation, every one of which must turn the result red:
     - the band made deaf (opts.deaf, a test switch the game never passes): the pedal, the lament, the doubled fifth, the answer, the
       bass and the whole band in turn stop looking at the tune;
     - the band's SOURCE changed in a scratch copy: the lament a third to a tritone above the next root; the pedal two octaves up,
       under every bar (the two mutations of the 2026-12-11 review, which the old script passed);
     - the LOG changed: a note of each role moved to where it does not belong.

   No speakers: the audio context is a recorder (the same trick scripts/smoke-band-style.mjs uses). */
import { execSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ALL = process.env.ALL === "1", TABLE = process.env.TABLE === "1" || ALL, SHOW = +(process.env.SHOW || 6);
const OUT = "node_modules/.tmp-band-notes";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const T0 = Date.now();

const STUB = `
export let _sfxMuted = false, _micSafe = false;
function param(v) { return { value: v, setValueAtTime() { return this; }, exponentialRampToValueAtTime() { return this; }, linearRampToValueAtTime() { return this; }, setTargetAtTime() { return this; }, cancelScheduledValues() { return this; } }; }
function node(extra) { return Object.assign({ connect() {}, disconnect() {} }, extra); }
const AC = {
  get currentTime() { return globalThis.__BAND_NOW || 0; },
  sampleRate: 44100, destination: node({}),
  createGain: () => node({ gain: param(1) }),
  createOscillator() { return node({ type: "sine", frequency: param(440), detune: param(0), start() {}, stop() {} }); },
  createBiquadFilter: () => node({ type: "lowpass", frequency: param(350), Q: param(1), gain: param(0), detune: param(0) }),
  createDelay: () => node({ delayTime: param(0) }),
  createWaveShaper: () => node({ curve: null, oversample: "none" }),
  createDynamicsCompressor: () => node({ threshold: param(-24), knee: param(30), ratio: param(12), attack: param(0.003), release: param(0.25) }),
  createBufferSource() { return node({ buffer: null, loop: false, playbackRate: param(1), detune: param(0), start() {}, stop() {} }); },
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len), length: len, duration: len / 44100, sampleRate: 44100, numberOfChannels: 1 }; },
  createStereoPanner() { return node({ pan: param(0) }); },
};
const _bus = node({});
export function audioBus() { return { ac: AC, bus: _bus }; }
export function _accMarkSuppress() {}
export function hfPing() {}
export function playCrowd() {}
export function _accNoise(ac) { return ac.createBuffer(1, 4410, 44100); }
`;
const SRC = readFileSync("play-along-band.ts", "utf8");
if (!SRC.includes('from "./music-engine"')) { console.error("play-along-band.ts no longer imports ./music-engine"); process.exit(1); }
/* the real band (or a mutated copy of its source) bundled against the recorder; band-samples.ts comes along so that a run can pretend
   the instruments are decoded (SMP._setBandSamples) and take the sampled code paths */
async function loadBand(src, tag) {
  const dir = `${OUT}/${tag}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/music-engine.ts`, STUB);
  writeFileSync(`${dir}/play-along-band.ts`, src);
  writeFileSync(`${dir}/band-samples.ts`, readFileSync("band-samples.ts", "utf8"));
  writeFileSync(`${dir}/entry.ts`, `export * from "./play-along-band";\nexport * as SMP from "./band-samples";\n`);
  execSync(`npx esbuild ${dir}/entry.ts --bundle --outfile=${dir}/band.js --format=esm --platform=node`, { stdio: "pipe" });
  return import(pathToFileURL(join(process.cwd(), dir, "band.js")).href);
}
const band = await loadBand(SRC, "real");
execSync(`npx esbuild play-along-mood.ts --bundle --format=esm --platform=node --outfile=${OUT}/mood.js`, { stdio: "pipe" });
execSync(`npx esbuild music-engine.tsx --bundle --format=esm --platform=node --external:react --outfile=${OUT}/me.js`, { stdio: "pipe" });
execSync(`npx esbuild songs-data.ts --bundle --format=esm --platform=node --outfile=${OUT}/songs.js`, { stdio: "pipe" });
const imp = (f) => import(pathToFileURL(join(process.cwd(), OUT, f)).href);
const me = await imp("me.js"), moodMod = await imp("mood.js"), sd = await imp("songs.js");
if (sd.loadClassicalSongs) await sd.loadClassicalSongs();
const { SONGS, SONG_GENRES, SONG_TIMESIG } = sd;

const _PCI = me._PCI;
const noteMidi = (n) => { const m = /^([A-G][#b]?)(-?\d+)$/.exec(n); if (!m) return null; const pc = _PCI[m[1].toUpperCase()]; return pc == null ? null : (parseInt(m[2], 10) + 1) * 12 + pc; };
const bpbOf = (id) => parseInt(String(SONG_TIMESIG[id] || "4/4").split("/")[0], 10) || 4;
const pcm = (x) => ((x % 12) + 12) % 12;
const semi = (a, b) => { const d = pcm(a - b); return d === 1 || d === 11; };
const EPS = 1e-6;

/* ── what the game hands the band for a song (bandArr + makeBand in use-play-along.ts) ── */
function arrangement(song, B = band) {
  const bpb = bpbOf(song.id), pickup = me.pickupBeatsOf(song.seq, bpb) || 0;
  const genre = SONG_GENRES[song.id] || song.sty || "";
  let read = null; try { read = moodMod.songMood(song, { bpb, genre, key: me.detectSongKey(song) }); } catch (e) { read = null; }
  const mood = read && read.sure === false ? null : read;      // a dark reading on thin evidence is not played
  const style = genre || (mood ? mood.style : "");
  const mel = []; let beat = 0;
  for (const [n, d] of song.seq) { if (n !== "R") { const m = noteMidi(n); if (m != null) mel.push({ beat, dur: d, midi: m }); } beat += d; }
  const barsOf = (st, md) => me.songChordBars(song, pickup, { split: true, primary: true, ...B.bandChordOpts(st, md) });
  return { song, bpb, pickup, genre, mood, style, mel, endBeat: beat, spb: 60 / song.bpm, barsOf };
}
const usable = SONGS.filter((s) => s.seq && s.bpm && s.seq.length >= 8).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
const ARR = new Map(usable.map((s) => [s.id, arrangement(s)]));
const chOf = (a) => (a.mood ? a.mood.character : "(no mood)");

/* ── the songs of this run: all of them, or a sample that always holds every style, character and metre there is (the first, the
   middle and the last song of each such group by id: nothing random, the same sample every time) and the named dark pieces ── */
const NAMED = ["mountain_king", "winter_viv", "flight_bumb", "toccata_dm", "symphony5", "night_bald", "sugar_plum", "moonlight", "lacrimosa", "ode", "jingle", "william_tell", "joy_world", "amazing_grace", "greensleeves", "furelise", "habanera"];
let picks;
{
  const groups = new Map();
  for (const s of usable) { const a = ARR.get(s.id), k = `${a.style}|${chOf(a)}|${a.bpb}`; (groups.get(k) || groups.set(k, []).get(k)).push(s); }
  const set = new Set();
  for (const arr of groups.values()) for (const i of new Set([0, Math.floor(arr.length / 2), arr.length - 1, Math.floor(arr.length / 4), Math.floor(3 * arr.length / 4)])) set.add(arr[i].id);
  for (const id of NAMED) if (ARR.has(id)) set.add(id);
  picks = ALL ? usable : usable.filter((s) => set.has(s.id));
}

/* ── driving the band ── */
const SECS = { cello_section: 6.5, violin_section: 6.5, flute_vib: 4.5, glockenspiel: 3.2, timpani: 3, timpani_rr: 3 };
const MANIFEST = JSON.parse(readFileSync("public/band-samples/manifest.json", "utf8")).instruments;
function pretendSamples(B, on) {
  B.SMP._clearBandSamples();
  if (!on) return;
  for (const [name, spec] of Object.entries(MANIFEST)) {
    const secs = SECS[name] || 3.1, bufs = new Map();
    for (const n of spec.notes) bufs.set(n, { duration: secs, sampleRate: 44100, length: Math.round(secs * 44100), numberOfChannels: 1, getChannelData: () => new Float32Array(16) });
    B.SMP._setBandSamples(name, bufs, spec.bend || 1.5);
  }
}
/* one run. o: hand, combo (a steady one) or plan (a list of { beat, state }), mood (false: the song without its mood), style (override),
   maxBars (the first bars only), deaf (the mutation switch), step (seconds between pumps: the game's is 0.06) */
function drive(a, o = {}, B = band) {
  const mood = o.mood === false ? null : a.mood, style = o.style != null ? o.style : a.style;
  let bars = a.barsOf(style, mood);
  if (!bars.length) return null;
  let endBeat = a.endBeat, mel = a.mel;
  if (o.maxBars) { bars = bars.filter((b) => b.at < a.pickup + o.maxBars * a.bpb); endBeat = bars[bars.length - 1].at + bars[bars.length - 1].len; mel = a.mel.filter((n) => n.beat < endBeat); }
  const b = B.createBand({ bars, beatsPerBar: a.bpb, pickup: a.pickup, spb: a.spb, lead: 0, endBeat, hand: o.hand || "right", level: 2, bpm: a.song.bpm, style, mel, mood, deaf: o.deaf });
  b.setState({ combo: o.combo == null ? 12 : o.combo, fever: false, mega: false, pitched: true, soft: false, micOpen: true, recent: 1, ...(o.state || {}) });
  const todo = (o.plan ? o.plan(a.bpb) : []).map((p) => ({ ...p })).sort((x, y) => x.beat - y.beat);
  const entries = []; let lastSeen = null;
  const end = (endBeat + 2) * a.spb + 1, step = o.step || 0.25;
  for (let clock = 0, i = 0; i < 400000 && clock < end; i++, clock += step) {
    while (todo.length && todo[0].beat * a.spb <= clock) b.setState(todo.shift().state);
    globalThis.__BAND_NOW = clock; b.pump(clock, (t) => t, 1);
    const lg = b.log; let j = lg.length - 1; while (j >= 0 && lg[j] !== lastSeen) j--;
    for (let k = j + 1; k < lg.length; k++) entries.push(lg[k]);
    if (lg.length) lastSeen = lg[lg.length - 1];
  }
  return { a, b, bars, mel, endBeat, mood, style, entries, hand: o.hand || "right" };
}

/* ── the checks ── */
const HARMONY = new Set(["chord", "next", "scale", "ant"]), ADDED = new Set(["color", "sus", "key", "pedal", "open", "answer"]);
const ANS_RANGE = { glock: [86, 100], pizz: [60, 76], horn: [53, 67], cello: [43, 60], flute: [72, 88] };
/* the longest time (beats) a note sounds together with a note of the tune a pitch-class semitone from it */
function together(mel, m, start, len) {
  let worst = 0, who = null, lo = 0, hi = mel.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (mel[mid].beat + mel[mid].dur <= start + 1e-9) lo = mid + 1; else hi = mid; }
  for (let i = Math.max(0, lo - 4); i < mel.length && mel[i].beat < start + len - 1e-9; i++) {      // (lo - 4: `end <= start` is not monotone when a long note is followed by short ones)
    const n = mel[i]; if (!semi(n.midi, m)) continue;
    const ov = Math.min(start + len, n.beat + n.dur) - Math.max(start, n.beat);
    if (ov > worst) { worst = ov; who = n; }
  }
  return { worst, who };
}
/* every failure of one run, as { kind, text }; `tally` collects the numbers of the report */
function checkRun(r, tally, label) {
  const out = [], { a, bars, mel, mood, entries } = r, styled = !!band.BAND_STYLES[r.style];
  const fail = (kind, text) => out.push({ kind, text: `${a.song.id} [${r.style || "default"} ${chOf({ mood })} ${a.bpb}/4 ${r.hand} ${label}] ${text}` });
  const chordOf = (bt) => { let c = bars[0]; for (const x of bars) { if (x.at <= bt + EPS) c = x; else break; } return c; };
  const trip = (c) => [0, 1, 2].map((i) => pcm(c.pcs[i] == null ? c.root : c.pcs[i]));
  const songPcs = new Set(); for (const x of bars) for (let i = 0; i < Math.min(3, x.pcs.length); i++) songPcs.add(pcm(x.pcs[i]));
  const lastC = bars[bars.length - 1], keySet = mood ? new Set(mood.scale.map(pcm)) : null;
  const over = (c) => mel.filter((n) => n.beat < c.at + c.len - EPS && n.beat + n.dur > c.at + EPS);      // the notes the player plays over a chord
  const bump = (role, f, n = 1) => { const t = (tally[role] = tally[role] || { n: 0, rule: 0, strict: 0, same: 0 }); t[f] += n; };
  for (const e of entries) {
    if (!Number.isFinite(e.when) || !Number.isFinite(e.beat)) fail("time", "a booking time that is not finite");
    const cur = chordOf(e.beat), nxt = bars.find((x) => x.at > cur.at + EPS) || null, pos = (((e.beat - a.pickup) % a.bpb) + a.bpb) % a.bpb;
    for (const [m, role, start, len, vc] of e.notes) {
      bump(role, "n");
      const pc = pcm(m), where = `beat ${e.beat}: ${role}/${vc} ${m} for ${(+len).toFixed(2)}`;
      if (!Number.isInteger(m) || m < 24 || m > 108) { fail("range", `${where}: not a playable note`); continue; }
      if (!(len > 0) || !Number.isFinite(start)) { fail("span", `${where}: no span in the log`); continue; }
      const mate = together(mel, m, start, len);
      let ok = true, why = "";
      if (role === "chord") ok = trip(cur).includes(pc) || (cur.pcs[3] != null && pcm(cur.pcs[3]) === pc);
      else if (role === "next") ok = (!!nxt && trip(nxt).includes(pc)) || trip(cur).includes(pc);
      else if (role === "scale") ok = songPcs.has(pc);
      else if (role === "ant") ok = trip(lastC).includes(pc);
      else if (role === "color") { ok = !!keySet && keySet.has(pc) && [2, 9].includes(pcm(m - cur.root)) && !over(cur).some((n) => semi(n.midi, m)); }
      else if (role === "sus") { ok = !!keySet && keySet.has(pc) && pcm(m - cur.root) === 5 && !over(cur).some((n) => semi(n.midi, m)); }
      else if (role === "key") {
        /* worked out here, not read from the band: the first of root + 1, root + 2 of the NEXT chord that the key holds */
        const step = nxt && keySet ? [1, 2].find((d) => keySet.has(pcm(nxt.root + d))) : null;
        const want = step == null ? null : 36 + pcm(nxt.root) + step;
        const lead = nxt ? nxt.at - e.beat : 0;
        if (want == null || m !== want) { ok = false; why = `the lament step is ${want}`; }
        else if (pcm(nxt.root) === pcm(cur.root)) { ok = false; why = "the root does not change"; }
        else if (!(Math.abs(lead - 1) < EPS || Math.abs(lead - 0.5) < EPS) || len > lead + EPS) { ok = false; why = `it starts ${lead} beats before the change and lasts ${len}`; }
        else {
          /* never together with the bass's own approach note (the 2026-12-11 review: every one of 1,070 was) */
          const clashB = entries.find((x) => x.beat > e.beat + EPS && x.beat < start + len - EPS && x.notes.some(([, r2, , , v2]) => v2 === "b" && (r2 === "next" || r2 === "scale")));
          if (clashB) { ok = false; why = `the bass's approach note enters at ${clashB.beat} while it sounds`; }
        }
      }
      else if (role === "pedal") {
        const tonic = mood ? pcm(mood.tonic) : -1, dom = pcm(tonic + 7), span = a.bpb * 0.98;
        const free = (p2) => together(mel, 36 + p2, e.beat, span).worst <= EPS;
        if (!mood || pos > EPS || Math.abs(start - e.beat) > EPS) { ok = false; why = "not on a bar line"; }
        else if (pcm(cur.root) === tonic) { ok = false; why = "under the tonic chord"; }
        else if (m === 36 + tonic) { if (len < span - EPS && (free(tonic) || free(dom) || len < a.bpb / 2 - EPS)) { ok = false; why = "cut short without need, or to less than half a bar"; } else if (len > span + EPS) { ok = false; why = "longer than its bar"; } }
        else if (m === 36 + dom) { if (free(tonic)) { ok = false; why = "the key note itself was free"; } else if (Math.abs(len - span) > EPS) { ok = false; why = "not the whole bar"; } }
        else { ok = false; why = `neither the key note (${36 + tonic}) nor its fifth (${36 + dom})`; }
      }
      else if (role === "open") {
        const ov = over(cur), low = ov.length ? Math.min(...ov.map((n) => n.midi)) : 999;
        if (pc !== trip(cur)[2]) { ok = false; why = "not the chord's fifth"; }
        else if (m >= low) { ok = false; why = `not under the tune (its lowest note over this chord is ${low})`; }
        else if (ov.some((n) => semi(n.midi, m))) { ok = false; why = "a semitone from a note of the tune over this chord"; }
        else if (e.notes.filter(([m2]) => m2 === m).length > 1) { ok = false; why = "the same pitch twice in the pad"; }
      }
      else if (role === "answer") {
        const rg = mood ? ANS_RANGE[mood.dev.answer] : null, held = mel.find((n) => n.beat <= e.beat + EPS && e.beat < n.beat + n.dur - EPS);
        if (!rg || m < rg[0] || m > rg[1]) { ok = false; why = "outside the answering instrument's register"; }
        else if (!trip(cur).includes(pc)) { ok = false; why = "not a note of the chord"; }
        else if (held && !(held.dur >= 2 - EPS && Math.abs(e.beat - held.beat - 1) < EPS)) { ok = false; why = `it starts under the tune's ${held.midi}, which is not a held note a beat old`; }
        else if (held && m === held.midi) { ok = false; why = "on the held pitch itself"; }
      }
      else ok = false;
      if (!ok) fail("belongs", `${where} over ${JSON.stringify(cur.pcs)} root ${cur.root}${why ? ": " + why : ""}`);
      /* the tune: counted for every run, a failure in a styled one (the default band is the band it always was) */
      const lim = ADDED.has(role) ? 0 : 0.5;
      if (mate.worst * a.spb >= 0.12 - 1e-9) { bump(role, "strict"); if (Math.abs(mate.who.midi - m) === 1) bump(role, "same"); }
      if (mate.worst > lim + EPS) {
        bump(role, "rule");
        if (styled) fail("tune:" + role, `${where}: together with the tune's ${mate.who.midi} [${mate.who.beat}..${mate.who.beat + mate.who.dur}] for ${mate.worst.toFixed(2)} beats`);
      }
    }
  }
  return out;
}

/* ── 1 + 2 · every run of every picked song ── */
const ride = (bpb) => [
  { beat: bpb * 1.5, state: { combo: 9 } },
  { beat: bpb * 3.5, state: { combo: 30, fever: true } },
  { beat: bpb * 6.5, state: { combo: 60, mega: true } },
  { beat: bpb * 9.2, state: { combo: 0, fever: false, mega: false, recent: 0.6 } },
  { beat: bpb * 11.5, state: { combo: 12, recent: 0.9 } },
  { beat: bpb * 14.5, state: { combo: 40, fever: true, mega: true, recent: 1 } },
];
const hot = () => [{ beat: 0, state: { combo: 40, fever: true, mega: true } }];
const failures = [], tally = {}, tallyDefault = {};
let runs = 0, thrown = 0, notesAll = 0;
const whole = new Map();           // id -> the run every table is read from: the whole song, right hand, a combo of 12, its mood
const doRun = (a, o, label, into = tally) => {
  try {
    const r = drive(a, o);
    if (!r) return null;
    runs++; notesAll += r.entries.reduce((n, e) => n + e.notes.length, 0);
    for (const f of checkRun(r, into, label)) failures.push(f);
    return r;
  } catch (e) { thrown++; failures.push({ kind: "threw", text: `${a.song.id} [${label}] threw: ${e.message}` }); return null; }
};
const tallyWhole = {};
for (const s of picks) {
  const a = ARR.get(s.id);
  whole.set(s.id, doRun(a, {}, "whole", tallyWhole));
  doRun(a, { hand: "left" }, "whole left");
  doRun(a, { combo: 0 }, "whole combo 0");                               // the bed, the quiet ending
  doRun(a, { combo: 5 }, "whole combo 5");                               // the first layer only
  if (a.mood) doRun(a, { mood: false }, "whole, no mood");               // the styled band of a song whose mood is not played
  for (const hand of ["right", "left"]) for (const [plan, nm] of [[ride, "ride"], [hot, "fever"]]) {
    doRun(a, { hand, plan, maxBars: 24, step: 0.06 }, nm);
    doRun(a, { hand, plan, maxBars: 24, step: 0.06, mood: false }, nm + ", no mood");
  }
}
/* the recorded instruments "decoded": the timpani's own notes, the sampled bed and the longer glockenspiel are only booked then */
pretendSamples(band, true);
let timpNotes = 0;
for (const s of picks) { const r = doRun(ARR.get(s.id), {}, "whole, samples"); if (r) timpNotes += r.entries.reduce((n, e) => n + e.notes.filter((x) => x[4] === "t").length, 0); }
pretendSamples(band, false);
/* the default band (a style the table does not know): its notes must belong; what it does against the tune is counted, not judged */
for (const s of picks.filter((_, i) => i % 8 === 0)) for (const hand of ["right", "left"]) doRun(ARR.get(s.id), { style: "", mood: false, hand, plan: ride, maxBars: 24, step: 0.06 }, "default band", tallyDefault);
for (const [k, v] of Object.entries(tallyWhole)) { const t = (tally[k] = tally[k] || { n: 0, rule: 0, strict: 0, same: 0 }); for (const f of Object.keys(v)) t[f] += v[f]; }

let pass = 0, failN = 0;
const check = (name, ok, detail = "") => { if (ok) pass++; else failN++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? "   " + detail : "")); };
const kinds = (pred) => failures.filter((f) => pred(f.kind));
const show = (list) => { for (const f of list.slice(0, SHOW)) console.log("        " + f.text); if (list.length > SHOW) console.log(`        ... and ${list.length - SHOW} more`); };
const stylesSeen = new Set(picks.map((s) => ARR.get(s.id).style)), charsSeen = new Set(picks.map((s) => chOf(ARR.get(s.id))));
console.log(`${picks.length} of ${usable.length} shipped songs${ALL ? " (ALL=1)" : " (a sample: ALL=1 for every song)"}, ${stylesSeen.size} styles, characters: ${[...charsSeen].sort().join(", ")}`);
console.log(`${runs} runs, ${notesAll} pitched notes booked\n`);
console.log("the tune (all styled runs)        notes    together > an eighth (harmony) / at all (added)    together 0.12 s or more    of those a real minor second");
const ROLES = ["chord", "next", "scale", "ant", "color", "sus", "key", "pedal", "open", "answer"];
for (const role of ROLES) { const t = tally[role] || { n: 0, rule: 0, strict: 0, same: 0 }; console.log(`  ${role.padEnd(8)}${HARMONY.has(role) ? "harmony" : "added  "} ${String(t.n).padStart(15)} ${String(t.rule).padStart(22)} ${String(t.strict).padStart(40)} ${String(t.same).padStart(22)}`); }
console.log("  (whole song, right hand, a combo of 12 only: " + ROLES.map((r) => `${r} ${(tallyWhole[r] || { n: 0 }).n}`).join(", ") + ")");
console.log("  (the default band, counted and not judged: " + ROLES.filter((r) => tallyDefault[r]).map((r) => `${r} ${tallyDefault[r].rule} of ${tallyDefault[r].n}`).join(", ") + ")\n");

const belongs = kinds((k) => k === "belongs" || k === "range" || k === "span" || k === "time");
check(`every pitched note belongs: to its bar's chord, to the song's scale, or to the place its device has (${notesAll} notes)`, belongs.length === 0 && thrown === 0, belongs.length || thrown ? `${belongs.length} do not, ${thrown} runs threw` : "");
show(belongs); show(kinds((k) => k === "threw"));
const tuneH = kinds((k) => /^tune:(chord|next|scale|ant)$/.test(k)), tuneA = kinds((k) => /^tune:(color|sus|key|pedal|open|answer)$/.test(k));
check("no tone of the harmony sounds with a note of the tune a semitone from it for longer than an eighth (chord, next, scale, ant)", tuneH.length === 0, tuneH.length ? `${tuneH.length} do` : "");
show(tuneH);
check("no note the band adds sounds with a note of the tune a semitone from it at all (color, sus, key, pedal, open, answer)", tuneA.length === 0, tuneA.length ? `${tuneA.length} do` : "");
show(tuneA);
const W = tallyWhole, cnt = (r) => (W[r] ? W[r].n : 0);
const need = ALL ? { chord: 200000, next: 5000, scale: 500, ant: 3000, color: 5000, sus: 500, key: 500, pedal: 500, open: 200, answer: 3000 } : { chord: 40000, next: 1500, scale: 100, ant: 800, color: 1000, sus: 100, key: 120, pedal: 120, open: 40, answer: 500 };
const thin = ROLES.filter((r) => cnt(r) < need[r]);
check("every role is really exercised (so that none of the above passes on nothing)", thin.length === 0 && timpNotes > 0 && ["dramatic", "mysterious", "tense", "melancholy", "triumphant", "joyful", "playful", "tender", "nostalgic"].every((c) => charsSeen.has(c)),
  ROLES.map((r) => `${r} ${cnt(r)}`).join(", ") + `, timpani notes with the samples in ${timpNotes}` + (thin.length ? `  TOO FEW: ${thin.join(", ")}` : ""));

/* ── 3 · the devices really sound ── */
/* the letters play-along-band.ts writes into log[].mood: T tambourine · S shaker or triangle · C clap · H heartbeat · B brush · P the low piano · W swell
   R tremolo · K the added ninth / sixth · V the suspended fourth · O the bass bounce · L the lament step · D the pedal · A an answer · U the build · X the release;
   5 (worked out here from the notes): the doubled fifth */
const LET = "TSCHBPWRKVOLDAUX5".split("");
const dev = new Map();     // "style · character" -> { songs, letters }
for (const s of picks) {
  const r = whole.get(s.id); if (!r) continue;
  const k = `${r.style || "(default)"} · ${chOf(r.a)}`, o = dev.get(k) || dev.set(k, { songs: 0 }).get(k);
  o.songs++;
  const got = new Set(); for (const e of r.entries) { for (const l of e.mood || "") got.add(l); if (e.notes.some((x) => x[1] === "open")) got.add("5"); }
  for (const l of got) o[l] = (o[l] || 0) + 1;
}
const byChar = {};
for (const [k, o] of dev) { const ch = k.split(" · ")[1], t = (byChar[ch] = byChar[ch] || { songs: 0 }); for (const [f, n] of Object.entries(o)) t[f] = (t[f] || 0) + n; }
const row = (name, o) => name.padEnd(30) + String(o.songs).padStart(5) + "  " + LET.map((l) => String(o[l] || 0).padStart(4)).join("");
console.log("\nin how many songs each device sounds at least once (the whole song, right hand, a combo of 12)");
console.log("character".padEnd(30) + "songs  " + LET.map((l) => l.padStart(4)).join(""));
for (const ch of Object.keys(byChar).sort()) console.log(row(ch, byChar[ch]));
if (TABLE) { console.log("\n" + "style · character".padEnd(30) + "songs  " + LET.map((l) => l.padStart(4)).join("")); for (const k of [...dev.keys()].sort()) console.log(row(k, dev.get(k))); }
/* the floors: the share of a character's songs each device must sound in. Measured on all 1,377 songs on 2026-12-11 (before -> after):
   bounce joyful 10 -> 145 of 147, playful 14 -> 196 of 201; tambourine joyful 108 -> 145, triumphant 13 -> 20 of 21; shaker / triangle
   playful 98 -> 195; answer joyful 62 -> 133, playful 51 -> 127, tender 180 -> 399 of 523, melancholy 76 -> 158 of 223, nostalgic
   23 -> 71 of 91, triumphant 3 -> 13, dramatic 0 -> 7 of 10; lament melancholy 179 -> 207, dramatic 5 -> 10. */
const FLOOR = {
  joyful: { T: 0.85, K: 0.85, O: 0.9, A: 0.7, U: 0.9, X: 0.9 }, playful: { S: 0.85, K: 0.85, O: 0.9, A: 0.45, U: 0.85, X: 0.85 }, triumphant: { T: 0.8, A: 0.4, U: 0.8, X: 0.8 },
  tender: { P: 0.9, W: 0.9, K: 0.9, A: 0.6, U: 0.9, X: 0.9 }, nostalgic: { P: 0.9, W: 0.9, V: 0.8, A: 0.6, U: 0.9, X: 0.9 }, melancholy: { P: 0.9, W: 0.9, V: 0.85, L: 0.8, A: 0.5, U: 0.9, X: 0.85 },
  tense: { H: 0.9, R: 0.9, D: 0.85, U: 0.9, X: 0.9 }, dramatic: { R: 0.9, L: 0.8, U: 0.8, X: 0.8 },
};
const low = [];
for (const [ch, fl] of Object.entries(FLOOR)) { const o = byChar[ch]; if (!o || o.songs < 8) continue; for (const [l, f] of Object.entries(fl)) if ((o[l] || 0) / o.songs < f) low.push(`${ch} ${l}: ${o[l] || 0} of ${o.songs} (floor ${Math.round(f * 100)} %)`); }
check("every character's devices sound in its songs (the share of songs per device stays over its floor)", low.length === 0, low.join(" · "));
/* the happy characters style by style: the bounce and the hand percussion sound in every style that has five or more such songs */
const lowStyle = [];
for (const [k, o] of dev) {
  const [st, ch] = k.split(" · "); if (o.songs < 5 || !["joyful", "playful", "triumphant"].includes(ch)) continue;
  const wantL = ch === "joyful" ? ["T", "O"] : ch === "playful" ? ["S", "O"] : ["T"];
  for (const l of wantL) if ((o[l] || 0) / o.songs < 0.8) lowStyle.push(`${st} ${ch} ${l}: ${o[l] || 0} of ${o.songs}`);
}
check("...and style by style for the happy characters: the bounce and the hand percussion in 8 of 10 songs or more, wherever a style has five such songs", lowStyle.length === 0, lowStyle.join(" · "));

/* ── 4 · the shape ── */
{
  /* the ending: worked out here from the tune and the chords, then looked for in the log */
  let withEnd = 0, moved = 0, bad = [];
  let restBars = 0, onOld = 0, onNew = 0, shifted = 0, buildOff = [];
  for (const s of picks) {
    const r = whole.get(s.id); if (!r) continue;
    const { a, bars, mel, entries, b } = r, lc = bars[bars.length - 1], ln = mel[mel.length - 1], trip = (c) => [0, 1, 2].map((i) => pcm(c.pcs[i] == null ? c.root : c.pcs[i])).join();
    let fin = null;
    if (bars.length >= 2 && ln) { if (ln.beat >= lc.at - EPS) fin = ln.beat; else { const pv = bars[bars.length - 2]; if (ln.beat >= pv.at - EPS && trip(pv) === trip(lc)) fin = ln.beat; } }
    if (fin != null) {
      withEnd++; if (Math.abs(fin - lc.at) > EPS) moved++;
      const ends = entries.filter((e) => e.parts.includes("!"));
      const finH = Math.floor(fin * 2 + EPS) / 2;
      if (b.ending == null || Math.abs(b.ending - fin) > EPS) bad.push(`${s.id}: the band's ending is at ${b.ending}, the tune's last note at ${fin}`);
      else if (ends.length !== 1 || Math.abs(ends[0].beat - finH) > EPS) bad.push(`${s.id}: ${ends.length} endings booked${ends.length ? " at " + ends.map((e) => e.beat).join(",") : ""}, wanted one at ${finH}`);
      else if (ends[0].notes.some((x) => Math.abs(x[2] - fin) > 0.21 / a.spb + EPS && x[2] < fin - EPS)) bad.push(`${s.id}: a note of the ending starts before the tune's last note`);
      else { const after = entries.filter((e) => e.beat > finH + EPS && (e.drum || e.notes.length || e.parts || e.extras || e.mood)); if (after.length) bad.push(`${s.id}: ${after.length} half-beats booked after the ending (first at ${after[0].beat})`); }
    }
    /* the phrase: the bars in which the tune comes to rest, and whether the band ends a phrase there */
    const lastBar = Math.max(0, Math.floor((r.endBeat - a.pickup) / a.bpb + EPS)), PH = b.phrase, PO = b.phraseOffset;
    if (PO) shifted++;
    for (let bar = 0; bar < lastBar; bar++) {
      const b0 = a.pickup + bar * a.bpb, b1 = b0 + a.bpb, ons = mel.filter((n) => n.beat >= b0 - EPS && n.beat < b1 - EPS);
      if (!ons.length || b1 - ons[ons.length - 1].beat < Math.min(2, a.bpb - 1) - EPS) continue;
      restBars++; if (bar % 4 === 3) onOld++; if ((((bar - PO) % 4) + 4) % 4 === 3) onNew++;
    }
    for (const e of entries) if ((e.mood || "").includes("U") && (((e.bar - PO) % PH) + PH) % PH !== PH - 1) buildOff.push(`${s.id}: a build in bar ${e.bar} (phrase of ${PH}, moved by ${PO})`);
  }
  check(`the ending is struck on the tune's last note, once, and nothing is booked after it (${withEnd} songs; in ${moved} of them that is not the first beat of the last chord)`, bad.length === 0 && withEnd > picks.length * 0.8, bad.slice(0, SHOW).join(" · "));
  check(`the band's phrases end where the tune rests more often than a count from the first bar gives (${shifted} songs counted from another bar)`, onNew > onOld && buildOff.length === 0,
    `${restBars} bars in which the tune comes to rest: the band ends a phrase in ${onNew} of them (${(100 * onNew / Math.max(1, restBars)).toFixed(1)} %), a count from the first bar gives ${onOld} (${(100 * onOld / Math.max(1, restBars)).toFixed(1)} %)${buildOff.length ? "  " + buildOff.slice(0, 3).join(" · ") : ""}`);
  /* nothing random: the same songs again, compared note for note and time for time */
  const sig = (r) => JSON.stringify(r.entries.map((e) => [e.beat, +e.when.toFixed(6), e.drum, e.parts, e.extras, e.mood, e.notes]));
  const again = picks.filter((_, i) => i % 5 === 0), diff = again.filter((s) => { const r = whole.get(s.id); return r && sig(r) !== sig(drive(ARR.get(s.id), {})); });
  check(`the same song driven twice books the identical schedule (${again.length} songs, every time and note compared)`, diff.length === 0, diff.slice(0, 5).map((s) => s.id).join(", "));
  const noDice = !/Math\.random\s*\(/.test(SRC.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""));
  check("play-along-band.ts calls no random number", noDice);
}

/* ── 5 · the check can fail ── */
console.log("\nmutations (each must turn the check red)");
{
  /* the songs the mutations are run on: the dark and the grand ones, where the pedal, the lament and the doubled fifth live */
  const pool = usable.filter((s) => { const a = ARR.get(s.id); return a.mood && (["pedal", "lament"].includes(a.mood.dev.bass) || a.mood.dev.color === "open" || NAMED.includes(s.id)); });
  const mset = pool.filter((_, i) => i % Math.max(1, Math.floor(pool.length / 90)) === 0).slice(0, 110);
  const sweep = (o, B = band) => { const fl = []; for (const s of mset) { try { const r = drive(ARR.get(s.id), o, B); if (r) for (const f of checkRun(r, {}, "mutant")) fl.push(f); } catch (e) { fl.push({ kind: "threw", text: s.id + " " + e.message }); } } return fl; };
  const base = sweep({});
  check(`the unchanged band is clean on the ${mset.length} songs the mutations use`, base.length === 0, base.slice(0, 3).map((f) => f.text).join(" · "));
  const count = (fl, re) => fl.filter((f) => re.test(f.kind)).length;
  for (const [who, re, what] of [["pedal", /^tune:pedal$/, "the pedal no longer looks at the tune"], ["lament", /^tune:key$/, "the lament step no longer looks at the tune"], ["answer", /^tune:answer$/, "the answer no longer looks at the tune"],
    ["open", /^(belongs|tune:open)$/, "the doubled fifth is put back above the pad without a look at the tune"], ["bass", /^tune:(chord|next|scale)$/, "the bass no longer looks at the tune"], ["all", /^tune:(chord|next|scale|ant)$/, "the whole band is deaf to the tune"]]) {
    const fl = sweep({ deaf: [who] }), n = count(fl, re);
    check(`deaf "${who}": ${what} -> the check fails`, n > 0, `${n} failures of that kind (${fl.length} in all)`);
  }
  /* the band's source, changed in a scratch copy: the two mutations of the review that the old script passed */
  const mutate = async (tag, from, to, what, re) => {
    if (!SRC.includes(from)) { check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation"); return; }
    const B = await loadBand(SRC.split(from).join(to), tag);
    const fl = sweep({}, B), n = count(fl, re);
    check(`source: ${what} -> the check fails`, n > 0, `${n} failures of that kind (${fl.length} in all)`);
  };
  await mutate("mut-lament", "for (const d of [1, 2]) if (keyPcs.has((nr + d) % 12)) { t = nr + d; break; }", "for (const d of [3, 4, 5, 6]) if (keyPcs.has((nr + d) % 12)) { t = nr + d; break; }", "the lament a third to a tritone above the next root", /^belongs$/);
  await mutate("mut-pedal", "if (clean(12 * 3 + pc, beat, span, 0, \"pedal\")) { pm = 12 * 3 + pc; break; }", "if (clean(12 * 5 + pc, beat, span, 0, \"pedal\")) { pm = 12 * 5 + pc; break; }", "the pedal two octaves up, in the tune's octave", /^belongs$/);
  await mutate("mut-tonic", "if (((c.root % 12) + 12) % 12 !== M.tonic) {\n          for (const pc of [M.tonic, (M.tonic + 7) % 12])", "if (true) {\n          for (const pc of [M.tonic, (M.tonic + 7) % 12])", "the pedal under every bar, the tonic's included", /^belongs$/);
  /* the log, changed: one note of each role moved to where it does not belong, in a run that was clean */
  const victim = mset.map((s) => drive(ARR.get(s.id), {})).filter(Boolean);
  const logMut = (what, role, edit, re) => {
    let hit = 0, tried = 0;
    for (const r of victim) {
      const e = r.entries.find((x) => x.notes.some((n) => n[1] === role)); if (!e) continue;
      const i = e.notes.findIndex((n) => n[1] === role), keep = e.notes[i];
      e.notes[i] = edit(keep.slice(), r, e); tried++;
      if (checkRun(r, {}, "mutant").some((f) => re.test(f.kind))) hit++;
      e.notes[i] = keep;
      if (tried >= 12) break;
    }
    check(`log: ${what} -> the check fails`, tried > 0 && hit === tried, `${hit} of ${tried} changed runs caught`);
  };
  logMut("a pedal a semitone up", "pedal", (n) => { n[0] += 1; return n; }, /^belongs$/);
  logMut("a pedal held for two bars", "pedal", (n, r) => { n[3] = r.a.bpb * 2; return n; }, /^(belongs|tune:pedal)$/);
  logMut("a lament step moved to a fourth above the root", "key", (n) => { n[0] += 4; return n; }, /^belongs$/);
  logMut("a chord tone a semitone up", "chord", (n) => { n[0] += 1; return n; }, /^(belongs|tune:chord)$/);
  logMut("a doubled fifth two octaves up, into the tune", "open", (n) => { n[0] += 24; return n; }, /^(belongs|tune:open)$/);
  logMut("an answer an octave under its instrument", "answer", (n) => { n[0] -= 24; return n; }, /^belongs$/);
  logMut("an added ninth turned into a minor ninth", "color", (n) => { n[0] -= 1; return n; }, /^(belongs|tune:color)$/);
}

console.log(`\n${pass} PASS, ${failN} FAIL   (${((Date.now() - T0) / 1000).toFixed(0)} s)`);
rmSync(OUT, { recursive: true, force: true });
process.exit(failN ? 1 : 0);
