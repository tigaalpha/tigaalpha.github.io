#!/usr/bin/env node
/* verify-band-notes.mjs — does the band only play notes that belong to the song, does it never fight the tune (or itself), and is
   its own log the truth?

     node scripts/verify-band-notes.mjs            a deterministic sample: every style, character and metre of the catalogue and
                                                   the named dark pieces (367 of the 1,377 songs, about half a minute)
     ALL=1 node scripts/verify-band-notes.mjs      every shipped song (22,000 runs, 5.4 million notes: about a minute and a half)
     BAND=release-main [ALL=1] node ...            MEASURE another band with the same instrument, and judge nothing: a git revision
                                                   (its play-along-band.ts and band-samples.ts) or a file. The "before" numbers
                                                   quoted below and in play-along-band.ts were taken this way.
     TABLE=1 ...                                   also print the device table per style and character
     SHOW=12 ...                                   print up to 12 examples of every kind of failure (default 6)
     SPANS=1 ...                                   print, per voice, how far the voices' spans are from the log's

   The band is an arrangement (voice-led pads, a walking bass, a counter-line, a harp run into the last chord, brass, an arpeggio, and
   the mood's own devices), and every note of it is chosen by code. A wrong note in a backing track is the one mistake a learner hears
   at once and cannot explain, so this drives the REAL play-along-band.ts the way the game does (use-play-along.ts bandArr / makeBand:
   the chords of songChordBars, the song's mood only when it is sure, the whole tune).

   WHAT IS MEASURED. Two things, and they are compared with each other:
     the log      what the band says it booked: a note is [midi, role, the beat it starts on, the beats it sounds for, the voice]
     the voices   what the band really hands the audio engine. Every pitched voice ends in suppress(frequency, when, seconds) (the
                  hard rule: every pitched note is blacklisted for the microphone while it sounds), and this script adds ONE line
                  to that function in the scratch copy it bundles, which reports the three numbers. The tune is judged against
                  THESE, in seconds: the swing, a rolled chord's delays and a plucked note's ring are all in them.

   1 · THE NOTE BELONGS (by role, read from the log)
     chord   a note of the chord playing at that beat (root, third, fifth, or the bar's seventh)
     next    a note of the NEXT chord (the bass stepping into it), or of the current one
     scale   a pitch class that some chord of the song uses (the walking bass passing through the song's own scale)
     ant     a note of the song's LAST chord (the run that leads into the ending)
     color   the pad's added tone: a note of the KEY's scale, a major 2nd or 6th over a major chord's root, the minor 7th over a
             minor chord's; never a semitone from a note of its own chord
     sus     the suspended fourth: a perfect 4th over the root, a note of the key's scale
     key     the lament step. EXACTLY the note of the key just above the next chord's root, in the bass octave, on the last beat
             (or half-beat) before a change of root, and never while the bass's own approach note sounds
     pedal   EXACTLY the key note in the bass octave (or, where the tune or a root of its own bar forbids it, the fifth of the key:
             the script works out for itself that the key note was not free), on a bar line, under a chord that is not the tonic
     open    the doubled fifth of the chord: UNDER the lowest note the player plays over that chord
     answer  a note of the chord in the answering instrument's own register, started where the tune rests or holds

   2 · THE LOG IS THE TRUTH: the notes the voices are handed are the notes of the log, half-beat by half-beat, none more and none
     less; each starts within the band's own micro-timing of the log's beat (8 ms early to 16 ms late once a laid-back song's own
     lateness is taken off) and lasts what the log says (within 8 ms).

   3 · THE NOTE DOES NOT FIGHT THE TUNE (every role, every styled run, measured on the voices)
     A band note a semitone from a note of the tune, as pitch classes (a minor second, a major seventh, a minor ninth), may not
     sound together with it: for longer than an eighth note when it is a tone of the harmony (chord, next, scale, ant), and not at
     all when the band adds it on its own account (color, sus, key, pedal, open, answer). The allowance is 35 ms: what the band's
     own laid-back feel and human touch can move a note by.
     BEFORE (BAND=release-main ALL=1, all 1,377 songs, whole, right hand, a combo of 12): chord 10,207 of 314,867 notes together
     with such a note of the tune for longer than an eighth (3.2 %), ant 251, scale 48, next 2; pedal 194 of 977 (19.9 %) and key
     111 of 836 (13.3 %) together with one for 0.12 s or more, answer 13 of 1,436, open 18 of 239 and 83 more of them ON a pitch
     the tune was playing. The gate is zero for all of them.
     ...NOR ITSELF: no two of its own notes under D3 a semitone apart for 0.12 s or more (before: 556 pairs, 154 of them the
     lament step against the bass's own approach note), and its added notes next to its own other notes (a real minor second) in
     fewer than 5 of 1,000 cases (before: 788 of 13,973, most of them the added ninth a semitone under a minor chord's third).

   4 · THE DEVICES REALLY SOUND (the whole song, right hand, a combo of 12): per character, the share of songs in which each of its
     devices sounds at least once stays over a floor; the happy characters also per style (the bounce and the hand percussion
     existed on paper only outside folk and kids songs). And what listening costs is printed per voice: the notes kept as they
     are, shortened, moved or left out against the same band deaf to the tune.

   5 · THE SHAPE AND THE TOUCH: the ending is struck on the tune's last note and nothing is booked after it; the band's phrase ends
     (the fill, the build) fall where the tune rests more often than a count from the first bar gives; the same song twice is the
     same booking; the bass is on the grid on the first beat of every bar, a few milliseconds late elsewhere, and the sequence is
     the song's own.

   6 · WHAT MUST NOT MOVE: a pianist on the microphone gets no pitched note and no mood device, and call for call the soft drums
     of the band before this round; a style the table does not know plays, call for call, the band it always was. Each is one
     digest of everything the band hands the audio engine over about 150 whole songs, taken from release 833a52cf2.

   7 · THE CHECK CAN FAIL. Every mutation below must turn its check red:
     - the band made deaf (opts.deaf, a test switch the game never passes): the pedal, the lament, the doubled fifth, the answer, the
       bass, the low register and the whole band in turn stop listening;
     - the band's SOURCE changed in a scratch copy: the lament a third to a tritone above the next root, the pedal two octaves up,
       the pedal under every bar (the mutations of the 2026-12-11 review, which the old script passed); the downbeat humanised, the
       touch no longer the song's own; the third played beside the suspended fourth, the ninth over minor chords; the pianist's
       bars counted on the moved phrase grid and the default band given the low-register rule (two things an unfinished version
       of this round really did);
     - the LOG changed: a note of each role moved to where it does not belong, a start moved, a length changed, a note dropped.

   No speakers: the audio context is a recorder (the same trick scripts/smoke-band-style.mjs uses). Nobody here can hear, and this
   script does not say how anything sounds: it says which notes are booked, when, for how long, and against what. */
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ALL = process.env.ALL === "1", TABLE = process.env.TABLE === "1" || ALL, SHOW = +(process.env.SHOW || 6);
const OUT = `node_modules/.tmp-band-notes-${process.pid}`;      // (its own folder: node_modules is shared by every worktree of this repository, and two runs at once used to delete each other's bundles)
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const T0 = Date.now();

const STUB = `
export let _sfxMuted = false, _micSafe = false;
/* (globalThis.__BAND_TRACE, when a run sets it: every level, frequency and start time the band hands the audio engine, in order) */
const tr = (k, a, b, c) => { const t = globalThis.__BAND_TRACE; if (t) t.push(k + (a == null ? "" : " " + (+a).toFixed(5)) + (b == null ? "" : " " + (+b).toFixed(5)) + (c == null ? "" : " " + (+c).toFixed(5))); };
function param(v) { return { value: v, setValueAtTime(a, b) { tr("s", a, b); return this; }, exponentialRampToValueAtTime(a, b) { tr("e", a, b); return this; }, linearRampToValueAtTime(a, b) { tr("l", a, b); return this; }, setTargetAtTime(a, b, c) { tr("t", a, b, c); return this; }, cancelScheduledValues(a) { tr("c", a); return this; } }; }
function node(extra) { return Object.assign({ connect() {}, disconnect() {} }, extra); }
const AC = {
  get currentTime() { return globalThis.__BAND_NOW || 0; },
  sampleRate: 44100, destination: node({}),
  createGain: () => node({ gain: param(1) }),
  createOscillator() { return node({ type: "sine", frequency: param(440), detune: param(0), start(t) { tr("o", t); }, stop(t) { tr("x", t); } }); },
  createBiquadFilter: () => node({ type: "lowpass", frequency: param(350), Q: param(1), gain: param(0), detune: param(0) }),
  createDelay: () => node({ delayTime: param(0) }),
  createWaveShaper: () => node({ curve: null, oversample: "none" }),
  createDynamicsCompressor: () => node({ threshold: param(-24), knee: param(30), ratio: param(12), attack: param(0.003), release: param(0.25) }),
  createBufferSource() { return node({ buffer: null, loop: false, playbackRate: param(1), detune: param(0), start(t) { tr(this.loop ? "N" : "n", t); }, stop(t) { tr("y", t); } }); },      // (N: a looped noise, which is what a cymbal crash and a riser are made of)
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
/* BAND=<a git revision, or a file>: measure THAT band (the tables only: the tune, the devices, the shape) instead of the one in the
   tree. It is how the "before" column of this round's report was made: BAND=release-main ALL=1 node scripts/verify-band-notes.mjs */
const BANDREV = process.env.BAND || "";
const gitShow = (rev, file) => execSync(`git show ${rev}:${file}`, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const SRC = !BANDREV ? readFileSync("play-along-band.ts", "utf8") : existsSync(BANDREV) ? readFileSync(BANDREV, "utf8") : gitShow(BANDREV, "play-along-band.ts");
const SMPSRC = BANDREV && !existsSync(BANDREV) ? gitShow(BANDREV, "band-samples.ts") : readFileSync("band-samples.ts", "utf8");
if (!SRC.includes('from "./music-engine"')) { console.error("play-along-band.ts no longer imports ./music-engine"); process.exit(1); }
/* ── what the band really hands its voices. Every pitched voice of the band ends in suppress(frequency, when, seconds) (the hard
   rule: every pitched note goes on the microphone's blacklist for as long as it sounds). ONE line is added to that function in the
   scratch copy this script bundles, and it reports the three numbers: that is the "heard" list of a run, the notes as the audio
   engine gets them, independent of what the band writes into its own log. (A second added line marks the pad's doubled fifth, which
   a band older than 2026-12-11 logged as a plain chord tone.) ── */
function instrument(src) {
  const sup = "function suppress(f, when, dur, partials = 1) {";
  if (!src.includes(sup)) { console.error("play-along-band.ts: suppress() is not where this script instruments it"); process.exit(1); }
  let out = src.replace(sup, sup + " if (globalThis.__BAND_HEARD) globalThis.__BAND_HEARD(f, when, dur);");
  /* (a half-beat that throws is skipped by the band's pump, silently, on purpose: the run must go on. Here it is counted.) */
  const ct = "} catch (e) { /* one beat that throws is a beat the band skips";
  if (!out.includes(ct)) { console.error("play-along-band.ts: the pump's catch is not where this script instruments it"); process.exit(1); }
  out = out.replace(ct, "} catch (e) { if (globalThis.__BAND_THREW) globalThis.__BAND_THREW(e); /* one beat that throws is a beat the band skips");
  const op = "if (mc && mc.open != null) pn.push(mc.open);";
  if (out.includes(op)) out = out.replace(op, "if (mc && mc.open != null) { pn.push(mc.open); globalThis.__BAND_OPEN = mc.open; }");
  return out;
}
/* the real band (or a mutated copy of its source) bundled against the recorder; band-samples.ts comes along so that a run can pretend
   the instruments are decoded (SMP._setBandSamples) and take the sampled code paths */
async function loadBand(src, tag) {
  const dir = `${OUT}/${tag}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/music-engine.ts`, STUB);
  writeFileSync(`${dir}/play-along-band.ts`, instrument(src));
  writeFileSync(`${dir}/band-samples.ts`, SMPSRC);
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
  const style = B.bandStyleOf ? B.bandStyleOf(genre, read, !!song.drill) : genre || (mood ? mood.style : "");      // (bandStyleOf: the rule bandArr plays by, 2026-12-12; an older band named by BAND= has none)
  const mel = []; let beat = 0;
  for (const [n, d] of song.seq) { if (n !== "R") { const m = noteMidi(n); if (m != null) mel.push({ beat, dur: d, midi: m }); } beat += d; }
  const barsOf = (st, md) => me.songChordBars(song, pickup, { split: true, primary: true, ...B.bandChordOpts(st, md) });
  return { song, bpb, pickup, genre, mood, style, mel, endBeat: beat, spb: 60 / song.bpm, barsOf };
}
const usable = SONGS.filter((s) => s.seq && s.bpm && s.seq.length >= 8).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
const ARR = new Map(usable.map((s) => [s.id, arrangement(s)]));
/* NOT judged here, but the band plays these chords: songs whose mood is a bright character while songChordBars (music-engine.tsx)
   harmonises them in the minor key detectSongKey reads (so "Oh! Susanna" gets D minor, G minor and A minor triads). Printed with
   every run so that it is seen; the cure is in the key the chords are built on, not in the band. */
function modeLine() {
  const BRIGHT = new Set(["joyful", "playful", "triumphant", "tender"]), hit = [];
  let bright = 0, noMajor = 0;
  for (const s of usable) {
    const a = ARR.get(s.id); if (!a.mood || !BRIGHT.has(a.mood.character)) continue;
    bright++;
    if (!me.detectSongKey(s).minor) continue;
    const bars = a.barsOf(a.style, a.mood), maj = bars.filter((c) => pcm(c.pcs[1] - c.root) === 4).length;
    if (!maj) noMajor++;
    hit.push(`${s.id} (${a.mood.character}, ${maj} of ${bars.length} chords major)`);
  }
  return `NOTE (not this script's to judge): ${hit.length} of the ${bright} songs played as a bright character are harmonised in a minor key by songChordBars; ${noMajor} of them have no major chord at all. The first: ${hit.slice(0, 10).join(", ")}`;
}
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
const SECS = { strings_ens: 5.5, strings_reg: 5.5, strings_trem: 4.5, strings_pizz: 1.8, strings_pizz_rr: 1.8, horn_sus: 4.5, oboe_vib: 4, brass_stab: 1.3, harp_real: 2.6, flute_vib: 4.5, glockenspiel: 3.2, timpani: 3, timpani_rr: 3 };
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
/* the recorded sets "decoded", all of them but `skip` (a list of names), and the ones put in later (`add`) */
function pretendSets(B, skip = [], add = null) {
  if (!add) B.SMP._clearBandSamples();
  for (const [name, spec] of Object.entries(MANIFEST)) {
    if (add ? !add.includes(name) : skip.includes(name)) continue;
    const secs = SECS[name] || 3.1, bufs = new Map();
    for (const n of spec.notes) bufs.set(n, { duration: secs, sampleRate: 44100, length: Math.round(secs * 44100), numberOfChannels: 1, getChannelData: () => new Float32Array(16) });
    B.SMP._setBandSamples(name, bufs, spec.bend || 1.5);
  }
}
/* one run. o: hand, combo (a steady one) or plan (a list of { beat, state }), mood (false: the song without its mood), style (override),
   maxBars (the first bars only), deaf (the mutation switch), step (seconds between pumps: the game's is 0.06) */
const THREW = { n: 0, ex: [] };      // half-beats that threw inside the band (its pump swallows them), over every run of this script
function drive(a, o = {}, B = band) {
  const mood = o.mood === false ? null : a.mood, style = o.style != null ? o.style : a.style;
  let bars = a.barsOf(style, mood);
  if (!bars.length) return null;
  let endBeat = a.endBeat, mel = a.mel;
  if (o.maxBars) { bars = bars.filter((b) => b.at < a.pickup + o.maxBars * a.bpb); endBeat = bars[bars.length - 1].at + bars[bars.length - 1].len; mel = a.mel.filter((n) => n.beat < endBeat); }
  const b = B.createBand({ bars, beatsPerBar: a.bpb, pickup: a.pickup, spb: a.spb, lead: 0, endBeat, hand: o.hand || "right", level: 2, bpm: a.song.bpm, style, mel, mood, deaf: o.deaf, standIn: o.standIn !== false, ...(o.lab ? { lab: o.lab } : {}) });      // (standIn: the string parts are booked whether a recording is loaded or not, as the labs book them: the arrangement with every part in it is the one to hold against the tune. o.standIn false: as the game books them, a string part only from its recording; o.lab: the voices' calls, see section 4)
  b.setState({ combo: o.combo == null ? 12 : o.combo, fever: false, mega: false, pitched: true, soft: false, micOpen: true, recent: 1, ...(o.state || {}) });
  const todo = (o.plan ? o.plan(a.bpb) : []).map((p) => ({ ...p })).sort((x, y) => x.beat - y.beat);
  const entries = [], heard = []; let lastSeen = null;
  globalThis.__BAND_OPEN = null;
  globalThis.__BAND_HEARD = (f, when, dur) => {
    const e = b.log[b.log.length - 1], midi = Math.round(69 + 12 * Math.log2(f / 440));
    const h = { e, midi, when, dur, open: globalThis.__BAND_OPEN === midi, role: "?", vc: "", ln: null };
    if (h.open) globalThis.__BAND_OPEN = null;
    heard.push(h);
  };
  const end = (endBeat + 2) * a.spb + 1, step = o.step || 0.25;
  const trace = o.trace ? (globalThis.__BAND_TRACE = []) : null;
  globalThis.__BAND_THREW = (e) => { THREW.n++; if (THREW.ex.length < 8) THREW.ex.push(`${a.song.id}: ${e && e.message}`); };
  for (let clock = 0, i = 0; i < 400000 && clock < end; i++, clock += step) {
    while (todo.length && todo[0].beat * a.spb <= clock) b.setState(todo.shift().state);
    if (o.tick) o.tick(clock);
    globalThis.__BAND_NOW = clock; globalThis.__BAND_OPEN = null; b.pump(clock, (t) => t, 1);
    const lg = b.log; let j = lg.length - 1; while (j >= 0 && lg[j] !== lastSeen) j--;
    for (let k = j + 1; k < lg.length; k++) entries.push(lg[k]);
    if (lg.length) lastSeen = lg[lg.length - 1];
  }
  globalThis.__BAND_HEARD = null; globalThis.__BAND_TRACE = null;
  /* `late`: a laid-back song's pitched voices are booked a few milliseconds behind the beat (the mood's own number): known, so not an error */
  const r = { a, b, bars, mel, endBeat, mood, style, entries, heard, trace, hand: o.hand || "right", unlogged: [], late: mood && B.BAND_STYLES[style] ? Math.max(0, mood.dev.late || 0) / 1000 : 0 };
  attribute(r);
  return r;
}
/* which log note each heard note is. The band of this tree writes a note into its log for every note it hands a voice, in the same
   order: so the two lists of a half-beat must be the same list of pitches, and a difference is a failure of its own (`unlogged`: a
   note that sounds and is in no log, or the other way round, is a note no check of this script would see). An older band (BAND=)
   logged [pitch, role] only and not always in the order it played: there the role is looked up by pitch. */
const MODERN = /entry\.notes\.push\(\[m, role,/.test(SRC);
function attribute(r) {
  const byE = new Map(), late = r.late;
  for (const h of r.heard) { if (!h.e) { r.unlogged.push(`a note (${h.midi}) sounded before any half-beat was booked`); continue; } (byE.get(h.e) || byE.set(h.e, []).get(h.e)).push(h); }
  for (const e of r.entries) {
    const hs = byE.get(e) || [], L = e.notes;
    if (MODERN) {
      /* the same pitches, each as often (the order may differ: a chord strummed upward is logged from its lowest note); each heard
         note is paired with the log's note of that pitch that starts nearest to it */
      const srt = (x) => x.slice().sort((p, q) => p - q).join(" ");
      if (srt(hs.map((h) => h.midi)) !== srt(L.map((n) => n[0]))) r.unlogged.push(`beat ${e.beat}: the voices were handed ${hs.map((h) => h.midi).join(" ") || "nothing"}, the log says ${L.map((n) => n[0] + "/" + n[1] + "/" + n[4]).join(" ") || "nothing"}`);
      /* (the same pitch may sound twice in a half-beat, in two voices or as the two halves of a suspension: of all the ways to pair
         them, the one in which starts and lengths differ least in sum) */
      const byM = new Map();
      hs.forEach((h) => (byM.get(h.midi) || byM.set(h.midi, { h: [], l: [] }).get(h.midi)).h.push(h));
      L.forEach((n) => { const g = byM.get(n[0]); if (g) g.l.push(n); });
      const cost = (h, n) => Math.abs(n[2] * r.a.spb + late - h.when) + Math.abs(n[3] * r.a.spb - h.dur);
      for (const g of byM.values()) {
        const n = g.h.length;
        if (!g.l.length) continue;
        let best = null, bc = 1e9;
        if (n === g.l.length && n <= 6) {
          const pick = [], used = new Array(n).fill(false);
          const walk = (i, sum) => {
            if (sum >= bc) return;
            if (i === n) { bc = sum; best = pick.slice(); return; }
            for (let j = 0; j < n; j++) if (!used[j]) { used[j] = true; pick[i] = j; walk(i + 1, sum + cost(g.h[i], g.l[j])); used[j] = false; }
          };
          walk(0, 0);
        }
        if (!best) { best = []; const used = new Set(); g.h.forEach((h, i) => { let j = -1, bd = 1e9; g.l.forEach((x, q) => { if (!used.has(q) && cost(h, x) < bd) { bd = cost(h, x); j = q; } }); best[i] = j; if (j >= 0) used.add(j); }); }
        best.forEach((j, i) => { if (j >= 0) { const x = g.l[j], h = g.h[i]; h.ln = x; h.role = x[1]; h.vc = x[4]; } });
      }
    } else {
      const used = new Set(), ans = e.ans && !(e.parts || "").includes("a") ? e.ans : [];
      hs.forEach((h, i) => {
        let j = L.findIndex((n, k) => !used.has(k) && n[0] === h.midi); if (j < 0) j = L.findIndex((n) => n[0] === h.midi);
        used.add(j); h.role = j >= 0 ? L[j][1] : "?";
        if (h.open) h.role = "open";
        const k = i - (hs.length - ans.length);
        if (k >= 0 && ans[k] === h.midi && h.role === "chord") h.role = "answer";
      });
    }
  }
}
/* how long (seconds) a heard note sounds together with a note of the tune a pitch-class semitone from it, and with the tune's own pitch */
const _endMax = new WeakMap();      // for a tune: the latest end (beats) of its notes up to each index, which IS monotone (the ends themselves are not)
function endMaxOf(mel) { let e = _endMax.get(mel); if (!e) { e = new Float64Array(mel.length); let mx = -1e9; for (let i = 0; i < mel.length; i++) { mx = Math.max(mx, mel[i].beat + mel[i].dur); e[i] = mx; } _endMax.set(mel, e); } return e; }
function mateOf(mel, spb, h) {
  const s0 = h.when, s1 = h.when + h.dur, em = endMaxOf(mel);
  let worst = 0, who = null, uni = 0, lo = 0, hi = mel.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (em[mid] * spb <= s0 + 1e-9) lo = mid + 1; else hi = mid; }
  for (let i = lo; i < mel.length && mel[i].beat * spb < s1 - 1e-9; i++) {
    const n = mel[i], ov = Math.min(s1, (n.beat + n.dur) * spb) - Math.max(s0, n.beat * spb);
    if (ov <= 0) continue;
    if (n.midi === h.midi && ov > uni) uni = ov;
    if (semi(n.midi, h.midi) && ov > worst) { worst = ov; who = n; }
  }
  return { worst, who, uni };
}
/* ── the numbers of a report, measured the same way on any band (this tree's, or an older one with BAND=) ── */
const HARMONY = new Set(["chord", "next", "scale", "ant"]), ADDED = new Set(["color", "sus", "key", "pedal", "open", "answer"]);
const ROLES = ["chord", "next", "scale", "ant", "color", "sus", "key", "pedal", "open", "answer"];
/* the allowance for the band's own micro-timing: a note is booked up to 18 ms behind the beat in a laid-back song and up to 10 ms more
   by the human touch, so a note that the arranger ends exactly where the tune arrives can still be sounding for that long */
const JIT = 0.035;
const zero = () => ({ n: 0, strict: 0, eighth: 0, any: 0, same: 0, uni: 0 });
/* strict: together with a note of the tune a semitone away (as pitch classes) for 0.12 s or more (the 2026-12-11 review's measure);
   eighth: for longer than an eighth note; any: for longer than the micro-timing allowance; same: of the strict ones, a real minor
   second (the two notes next to each other); uni: 0.12 s or more ON a pitch the tune is playing */
function heardTally(r, T) {
  const spb = r.a.spb;
  for (const h of r.heard) {
    const t = (T[h.role] = T[h.role] || zero()), m = mateOf(r.mel, spb, h);
    h.mate = m;
    t.n++;
    if (m.worst >= 0.12 - 1e-9) { t.strict++; if (Math.abs(m.who.midi - h.midi) === 1) t.same++; }
    if (m.worst > 0.5 * spb + JIT) t.eighth++;
    if (m.worst > JIT) t.any++;
    if (m.uni >= 0.12 - 1e-9) t.uni++;
  }
}
/* the band against itself, low down: two of its own notes under D3, a semitone apart, sounding together for 0.12 s or more (a minor
   second in the bass register is mud, whatever the harmony). Counted per pair of roles. */
function lowClash(r, T, ex = null) {
  const low = r.heard.filter((h) => h.midi <= 50).sort((x, y) => x.when - y.when);
  for (let i = 0; i < low.length; i++) for (let j = i + 1; j < low.length && low[j].when < low[i].when + low[i].dur - 0.12 + 1e-9; j++) {
    if (Math.abs(low[i].midi - low[j].midi) !== 1) continue;
    const ov = Math.min(low[i].when + low[i].dur, low[j].when + low[j].dur) - low[j].when;
    if (ov < 0.12 - 1e-9) continue;
    const k = [low[i].role + (low[i].vc ? "/" + low[i].vc : ""), low[j].role + (low[j].vc ? "/" + low[j].vc : "")].sort().join(" × ");
    T[k] = (T[k] || 0) + 1;
    if (ex) ex.push(`${r.a.song.id} beat ${(low[j].when / r.a.spb).toFixed(2)}: ${low[i].role}/${low[i].vc} ${low[i].midi} [${(low[i].when / r.a.spb).toFixed(2)}..${((low[i].when + low[i].dur) / r.a.spb).toFixed(2)}] with ${low[j].role}/${low[j].vc} ${low[j].midi} [..${((low[j].when + low[j].dur) / r.a.spb).toFixed(2)}] for ${(ov / r.a.spb).toFixed(2)} beats`);
  }
}
/* ...and the notes the band ADDS (the added ninth or sixth, the suspended fourth, the doubled fifth, an answer) against the band's own
   other notes, in any register: a real minor second, together for 0.12 s or more. Counted per pair, the added note first. */
function addedClash(r, T, ex = null) {
  const hs = r.heard.slice().sort((x, y) => x.when - y.when);
  for (let i = 0; i < hs.length; i++) {
    const a = hs[i]; if (!["sus", "color", "open", "answer"].includes(a.role)) continue;
    for (let j = 0; j < hs.length; j++) {
      const b = hs[j]; if (b.when > a.when + a.dur) break;
      if (i === j || Math.abs(a.midi - b.midi) !== 1) continue;
      const ov = Math.min(a.when + a.dur, b.when + b.dur) - Math.max(a.when, b.when); if (ov < 0.12 - 1e-9) continue;
      const k = a.role + " × " + b.role + (b.vc ? "/" + b.vc : ""); T[k] = (T[k] || 0) + 1;
      if (ex) ex.push(`${r.a.song.id} ${a.role} ${a.midi} [${(a.when / r.a.spb).toFixed(2)}..${((a.when + a.dur) / r.a.spb).toFixed(2)}] with ${b.role}/${b.vc} ${b.midi} [${(b.when / r.a.spb).toFixed(2)}..${((b.when + b.dur) / r.a.spb).toFixed(2)}]`);
    }
  }
}
const sumOf = (T) => Object.values(T).reduce((x, y) => x + y, 0);
const addLine = (T) => `the notes the band adds against its own other notes (a real minor second, together 0.12 s or more): ${sumOf(T)}` + (sumOf(T) ? "  (" + Object.entries(T).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(", ") + ")" : "");
const lowLine = (T) => `the band against itself under D3 (two of its notes a semitone apart, together 0.12 s or more): ${sumOf(T)}  ` + (Object.keys(T).length ? "(" + Object.entries(T).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(", ") + ")" : "");
function printHeard(T, title) {
  console.log(title);
  console.log("  role             notes   with the tune a semitone away: 0.12 s or more   longer than an eighth   at all (> 35 ms)   a real minor second   | on the tune's own pitch");
  for (const role of [...ROLES, ...Object.keys(T).filter((k) => !ROLES.includes(k)).sort()]) {
    const t = T[role]; if (!t) continue;
    const pc = (x) => `${String(x).padStart(7)} ${(t.n ? (100 * x / t.n).toFixed(1) : "0.0").padStart(5)} %`;
    console.log(`  ${role.padEnd(8)}${HARMONY.has(role) ? "harmony" : ADDED.has(role) ? "added  " : "       "}${String(t.n).padStart(8)}   ${pc(t.strict).padStart(30)} ${pc(t.eighth).padStart(26)} ${pc(t.any).padStart(18)} ${String(t.same).padStart(15)}       | ${pc(t.uni)}`);
  }
}
/* the letters play-along-band.ts writes into log[].mood: T tambourine · S shaker or triangle · C clap · H heartbeat · B brush · P the low piano · W swell
   R tremolo · K the added ninth / sixth · V the suspended fourth · O the bass bounce · L the lament step · D the pedal · A an answer · U the build · X the release;
   5 (worked out here from the notes): the doubled fifth; F (from log[].extras): a drum fill.
   F is counted and has no floor, on purpose. A fill and a mood's build never share a bar, and in a song of fewer than 20 bars every
   fourth bar but the last two is a build bar (letter U: that is how such a song marks the end of a phrase), so the one fill many
   songs had was the one in the last bar, after the last chord, leading to a downbeat that never comes. Since 2026-12-11 nothing is
   booked after the ending and that fill went with it. Measured with BAND= over the 1,377 songs: a fill sounds in 74 of the 147
   joyful songs (101 before), 66 of 201 playful (91), 199 of 523 tender (278), 34 of 91 nostalgic (51), 9 of 21 triumphant (15); with
   the one line that books nothing after the ending switched off in a scratch copy: 100, 92, 289, 54 and 14 again. The fill of each
   genre is pinned by scripts/smoke-band-style.mjs (P17). */
const LET = "TSCHBPWRKVOLDAUX5F".split("");
function deviceTable(runs) {
  const dev = new Map(), byChar = {};
  for (const r of runs) {
    if (!r) continue;
    const k = `${r.style || "(default)"} · ${chOf(r.a)}`, o = dev.get(k) || dev.set(k, { songs: 0 }).get(k);
    o.songs++;
    /* 2026-12-12: the build is the last bar of a band phrase and the release the first bar of the next one, and the band's phrase grid
       is moved (play-along-band.ts PO, up to PH - 1 bars) to where the tune rests; PH is 8 bars from 20 bars up, else 4. A song of
       fewer than two whole phrases (in MUSICAL bars: r.bars holds chord segments) may have no room for a release wherever its grid
       lands. The build / release floors are counted over the songs that have two phrases (the keys "U*" / "X*" and "long"); the
       table keeps every song. */
    const nb = Math.max(0, Math.floor((r.endBeat - (r.a.pickup || 0)) / (r.a.bpb || 4) + 1e-6)), canBuild = nb >= 2 * (nb + 1 >= 20 ? 8 : 4);
    if (canBuild) o.long = (o.long || 0) + 1;
    const got = new Set();
    for (const e of r.entries) { for (const l of e.mood || "") got.add(l); if (/[fg]/.test(e.extras || "")) got.add("F"); }
    if (r.heard.some((h) => h.role === "open")) got.add("5");
    for (const l of got) { o[l] = (o[l] || 0) + 1; if (canBuild && (l === "U" || l === "X")) o[l + "*"] = (o[l + "*"] || 0) + 1; }
    for (const l of LET) if (!got.has(l)) { const m = (o.miss = o.miss || {}); (m[l] = m[l] || []).length < 4 && m[l].push(`${r.a.song.id} (${r.style || "default"}, ${nb} bars)`); }
  }
  for (const [k, o] of dev) { const ch = k.split(" · ")[1], t = (byChar[ch] = byChar[ch] || { songs: 0, miss: {} }); for (const [f, n] of Object.entries(o)) { if (f === "miss") { for (const [l, ids] of Object.entries(n)) t.miss[l] = [...(t.miss[l] || []), ...ids].slice(0, 6); } else t[f] = (t[f] || 0) + n; } }
  const row = (name, o) => name.padEnd(30) + String(o.songs).padStart(5) + "  " + LET.map((l) => String(o[l] || 0).padStart(4)).join("");
  console.log("\nin how many songs each device sounds at least once (the whole song, right hand, a combo of 12)");
  console.log("character".padEnd(30) + "songs  " + LET.map((l) => l.padStart(4)).join(""));
  for (const ch of Object.keys(byChar).sort()) console.log(row(ch, byChar[ch]));
  if (TABLE) { console.log("\n" + "style · character".padEnd(30) + "songs  " + LET.map((l) => l.padStart(4)).join("")); for (const k of [...dev.keys()].sort()) console.log(row(k, dev.get(k))); }
  return { dev, byChar };
}
/* the shape of the arrangement: where the ending is struck, what is booked after it, and whether the band's phrase ends (the bars it
   fills or builds in) are the bars in which the tune comes to rest */
function shapeOf(runs) {
  const o = { songs: 0, withEnd: 0, moved: 0, onLast: 0, after: 0, restBars: 0, onGrid: 0, onCount: 0, shifted: 0, endBars: 0, endRest: 0, bad: [], buildOff: [] };
  for (const r of runs) {
    if (!r) continue;
    o.songs++;
    const { a, bars, mel, entries, b } = r, lc = bars[bars.length - 1], ln = mel[mel.length - 1], trip = (c) => [0, 1, 2].map((i) => pcm(c.pcs[i] == null ? c.root : c.pcs[i])).join();
    let fin = null;
    if (bars.length >= 2 && ln) { if (ln.beat >= lc.at - EPS) fin = ln.beat; else { const pv = bars[bars.length - 2]; if (ln.beat >= pv.at - EPS && trip(pv) === trip(lc)) fin = ln.beat; } }
    if (fin != null) {
      o.withEnd++; if (Math.abs(fin - lc.at) > EPS) o.moved++;
      const ends = entries.filter((e) => e.parts.includes("!")), finH = Math.floor(fin * 2 + EPS) / 2, id = a.song.id;
      const struck = ends.length === 1 && Math.abs(ends[0].beat - finH) < EPS;
      const after = ends.length ? entries.filter((e) => e.beat > ends[ends.length - 1].beat + EPS && (e.drum || e.notes.length || e.parts || e.extras || e.mood)) : [];
      if (struck) o.onLast++;
      if (after.length) o.after++;
      if (MODERN) {
        const endNotes = r.heard.filter((h) => ends.includes(h.e));
        if (b.ending == null || Math.abs(b.ending - fin) > EPS) o.bad.push(`${id}: the band's ending is at ${b.ending}, the tune's last note at ${fin}`);
        else if (!struck) o.bad.push(`${id}: ${ends.length} endings booked${ends.length ? " at " + ends.map((e) => e.beat).join(",") : ""}, wanted one at ${finH}`);
        else if (endNotes.some((h) => h.when < fin * a.spb - 0.008)) o.bad.push(`${id}: a note of the ending sounds before the tune's last note`);
        else if (after.length) o.bad.push(`${id}: ${after.length} half-beats booked after the ending (first at ${after[0].beat})`);
      }
    }
    const lastBar = Math.max(0, Math.floor((r.endBeat - a.pickup) / a.bpb + EPS)), PH = b.phrase || 4, PO = b.phraseOffset || 0;
    if (PO) o.shifted++;
    for (let bar = 0; bar < lastBar; bar++) {
      const b0 = a.pickup + bar * a.bpb, b1 = b0 + a.bpb, ons = mel.filter((n) => n.beat >= b0 - EPS && n.beat < b1 - EPS);
      const rests = ons.length > 0 && b1 - ons[ons.length - 1].beat >= Math.min(2, a.bpb - 1) - EPS, ends = (((bar - PO) % 4) + 4) % 4 === 3;
      if (ends) { o.endBars++; if (rests) o.endRest++; }
      if (!rests) continue;
      o.restBars++; if (bar % 4 === 3) o.onCount++; if (ends) o.onGrid++;
    }
    for (const e of entries) if ((e.mood || "").includes("U") && (((e.bar - PO) % PH) + PH) % PH !== PH - 1) o.buildOff.push(`${a.song.id}: a build in bar ${e.bar} (phrase of ${PH}, moved by ${PO})`);
  }
  return o;
}
/* the human touch, read from the bass (the one pitched voice with a note on most beats): how late each of its notes is handed to the
   voice, against the grid. On the first beat of a bar it must be ON the grid; elsewhere a few milliseconds late, never early; and the
   sequence must be the song's own: two songs of the same style and metre do not get the same one. */
function grooveOf(runs) {
  const o = { down: 0, downLate: 0, off: 0, offLate: 0, max: 0, early: 0, pairs: 0, same: 0 }, sigs = new Map();
  for (const r of runs) {
    if (!r || !band.BAND_STYLES[r.style]) continue;
    const sig = [];
    for (const h of r.heard) {
      if (!["chord", "next", "scale"].includes(h.role) || (MODERN ? h.vc !== "b" || !h.ln : h.midi > 47)) continue;
      /* (an older band's log has no start and no voice: its bass is every such note under C3 that starts within 50 ms of its half-beat) */
      const dev = MODERN ? h.when - r.late - h.ln[2] * r.a.spb : h.when - r.late - h.e.when, pos = MODERN ? (((h.ln[2] - r.a.pickup) % r.a.bpb) + r.a.bpb) % r.a.bpb : h.e.pos;
      if (!MODERN && Math.abs(dev) > 0.05) continue;
      if (dev < -1e-6) o.early++;
      if (pos < 1e-6 || r.a.bpb - pos < 1e-6) { o.down++; if (dev > 1e-6) o.downLate++; }
      else { o.off++; if (dev > 0.0005) o.offLate++; o.max = Math.max(o.max, dev); if (sig.length < 24) sig.push(Math.round(dev * 1e5)); }
    }
    if (sig.length >= 12) { const k = `${r.style}|${r.a.bpb}`; (sigs.get(k) || sigs.set(k, []).get(k)).push(sig.join(",")); }
  }
  for (const list of sigs.values()) for (let i = 1; i < list.length; i++) { o.pairs++; if (list[i] === list[i - 1]) o.same++; }
  return o;
}
/* the ending's percussion: in how many songs a cymbal crash (a looped noise, started within 5 ms of the ending) is struck with the
   last chord. `noKit`: the songs whose band plays no drum kit (a style without one, or a mood that plays none); `kit`: the others. */
function endingDrums(B = band) {
  const o = { noKit: 0, noKitCrash: 0, kit: 0, kitCrash: 0 };
  const songs = usable.filter((_, i) => i % 6 === 0);
  for (const s of songs) {
    const a = ARR.get(s.id), st = B.BAND_STYLES[a.style]; if (!st) continue;
    let r = null; try { r = drive(a, { trace: true }, B); } catch (e) { r = null; }
    if (!r) continue;
    const end = r.entries.filter((e) => e.parts.includes("!")).pop(); if (!end) continue;
    const hs = r.heard.filter((h) => h.e === end), t = hs.length ? Math.min(...hs.map((h) => h.when)) - r.late : end.when;
    const crash = r.trace.some((x) => x[0] === "N" && Math.abs(+x.slice(2) - t) < 0.005 + r.late);
    const dr = a.mood ? a.mood.dev.drums : "full", none = st.drums === "none" || dr === "none" || dr === "heart";
    if (none) { o.noKit++; if (crash) o.noKitCrash++; } else { o.kit++; if (crash) o.kitCrash++; }
  }
  return o;
}
const endDrumLine = (o) => `the ending's percussion: a cymbal crash is struck with the last chord in ${o.noKitCrash} of ${o.noKit} songs whose band has no drum kit (a style without one, or a mood that plays none), and in ${o.kitCrash} of ${o.kit} songs whose band has one`;
const grooveLine = (o) => `the human touch (the bass): ${o.down} notes on the first beat of a bar, ${o.downLate} of them off the grid; ${o.off} elsewhere, ${o.offLate} of them late (${(100 * o.offLate / Math.max(1, o.off)).toFixed(0)} %), by ${(o.max * 1000).toFixed(1)} ms at most, ${o.early} early; of ${o.pairs} pairs of songs next to each other in the same style and metre, ${o.same} have the same sequence`;
const shapeLine = (o) => `the ending: ${o.withEnd} of ${o.songs} songs have a tune whose last note the band can end on; struck on that note in ${o.onLast} (in ${o.moved} of the ${o.withEnd} it is not the first beat of the last chord); something is booked after the ending in ${o.after}\nthe phrase: ${o.restBars} bars in which the tune comes to rest; the band ends a phrase in ${o.onGrid} of them (${(100 * o.onGrid / Math.max(1, o.restBars)).toFixed(1)} %), a count in fours from the first bar gives ${o.onCount} (${(100 * o.onCount / Math.max(1, o.restBars)).toFixed(1)} %); ${o.shifted} songs counted from another bar; of the ${o.endBars} bars the band ends a phrase in, the tune rests in ${o.endRest} (${(100 * o.endRest / Math.max(1, o.endBars)).toFixed(1)} %)`;

/* ── the strings' arrival (section 4): the three runs of a song, as the game drives it ── */
const STRSETS = Object.keys(MANIFEST).filter((n) => /^strings_/.test(n));
function arrival(B, songs) {
  const o = { songs: 0, other: 0, lateIn: 0, strLate: 0, strNever: 0, matched: 0, diffOther: [], notSub: [] };
  const key = ([fn, args]) => fn + " " + JSON.stringify(args, (k, v) => (typeof v === "number" ? +v.toFixed(6) : v));
  const isStr = ([fn, args]) => (fn === "section" && !!(args[3] && args[3].str)) || (fn === "pluck" && !!args[6]);
  const run = (a, mode) => {
    const rec = [], at = (a.pickup + 2.5 * a.bpb) * a.spb;
    pretendSets(B, mode === "start" ? [] : STRSETS);
    let added = false;
    const r = drive(a, { standIn: false, lab: { rec }, tick: mode === "late" ? (clock) => { if (!added && clock >= at) { pretendSets(B, [], STRSETS); added = true; } } : null }, B);
    return r ? rec : null;
  };
  for (const s of songs) {
    const a = ARR.get(s.id); if (!a.style || !B.BAND_STYLES[a.style]) continue;
    const P = run(a, "start"), L = run(a, "late"), N = run(a, "never");
    if (!P || !L || !N) continue;
    o.songs++;
    const oth = (x) => x.filter((c) => !isStr(c)).map(key);
    const p0 = oth(P), l0 = oth(L), n0 = oth(N);
    o.other += p0.length;
    const firstDiff = (x, y) => { for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) return i; return -1; };
    for (const [nm, x] of [["arriving in bar 3", l0], ["never", n0]]) { const i = firstDiff(p0, x); if (i >= 0) { o.diffOther.push(`${s.id} (${nm}): call ${i} of ${p0.length}: ${(p0[i] || "nothing").slice(0, 90)} | ${(x[i] || "nothing").slice(0, 90)}`); break; } }
    const pS = new Map(); for (const c of P.filter(isStr)) { const k = key(c); pS.set(k, (pS.get(k) || 0) + 1); }
    const lS = L.filter(isStr);
    if (lS.length) o.lateIn++;
    o.strLate += lS.length; o.strNever += N.filter(isStr).length;
    for (const c of lS) { const k = key(c), n = pS.get(k) || 0; if (n > 0) { pS.set(k, n - 1); o.matched++; } else { o.notSub.push(`${s.id}: ${k.slice(0, 140)}`); break; } }
  }
  B.SMP._clearBandSamples();
  return o;
}
const arrLine = (o) => `the strings' arrival: ${o.songs} styled songs driven as the game drives them, three times each; ${o.other} calls of the other voices per run in all; the strings entered late in ${o.lateIn} songs with ${o.strLate} string calls after the entry (${o.matched} of them calls of the run that had them from the start); with no strings at all ${o.strNever} string calls; ${o.diffOther.length} songs whose other voices differ, ${o.notSub.length} whose late string calls are not the early run's`;

/* ── what must not move. A pianist on the microphone (pitched false, soft true, the microphone open): unpitched soft drums only, and
   call for call the drums of the band before this round. And the DEFAULT band (a style the table does not know, no mood: a song the
   player wrote), in full, for both hands: by the hard rule it "plays exactly the old band".
   Each is pinned twice, over about 150 whole songs (every style and metre, and every eleventh song of the catalogue; a combo that
   climbs into Fever and falls; no mood, so that the pins do not depend on the mood model):
     the arrangement   a digest of the band's log (every half-beat: its drum, its parts, its extras, its notes with their spans)
     the sound         a digest of everything the band hands the audio engine (every level, frequency and start time, in order)
   The SOUND digests were taken from the band of release 833a52cf2 (BAND=release-main prints them) and this tree's band gives the
   same: nothing that player hears has changed. So was the pianist's arrangement digest. The default band's arrangement digest is
   this tree's own (the older log wrote the last chord's two soundings down once, so the two logs cannot be compared; the sound can). If the SOUND digest moves and the ARRANGEMENT
   digest does not, a voice was changed (a drum, a synthesised instrument): re-take the pin on purpose, and run
   scripts/verify-playalong-mic-band.mjs. If the arrangement digest moves, the arranger changed what that player hears. ── */
/* 2026-12-12 · the two SOUND pins re-taken on purpose (old: pianist 91bd10dc90a041db9909ba07, default band 7f7271c1ffa3e15445bccfc9).
   What moved them, found by writing out the trace of all 400 runs with this tree's band and with release-main's (BAND=release-main)
   and comparing them run by run: not one line of the old trace was removed or changed, and no source was added (no oscillator, no
   noise, no sample started or stopped that was not before). Every added line is AUTOMATION: the pitched bus is now built twice
   (the second one, past the exciter's tap, carries the sustained recorded voices: play-along-band.ts node()), so the kick duck,
   the reward duck and the arrangement's filter are written to both; the echo is built twice and both delay times follow the tempo;
   the reward duck also reaches the exciter's return. For a pianist and for a song with no style the second bus and the second
   echo carry nothing. What the trace cannot see and did change, for every band: the exciter's return (two high-pass stages at
   3.4 kHz where one at 3 kHz was: P14) and the pitched voices' stereo positions (0.7 of what they were: P16); for a pianist that
   is the exciter's product of the soft drums, above the detector's 2.6 kHz (scripts/verify-playalong-mic-band.mjs holds it). */
const PINS = { pianist: { arr: "795bd5b77f5ec3acda13ca57", snd: "c6fcd5fc0cbd58228cda8643" }, dflt: { arr: "7d25fa2c5e1e3679cc3bf04e", snd: "e10e32d714b8e94475411504" } };
function digest(B, over) {
  const set = new Set(), seen = new Set();
  for (const s of usable) { const a = ARR.get(s.id), k = `${a.style}|${a.bpb}`; if (!seen.has(k)) { seen.add(k); set.add(s.id); } }
  usable.forEach((s, i) => { if (i % 11 === 0) set.add(s.id); });
  const songs = usable.filter((s) => set.has(s.id)), hs = createHash("sha256"), ha = createHash("sha256");
  let pitched = 0, moodLetters = 0, events = 0, n = 0, sameWithMood = 0, withMood = 0;
  const noGain = (t) => t.filter((x) => x[0] !== "t").join("\n");      // (the automation of a gain: the phrase's loudness exists only with a mood)
  for (const s of songs) for (const hand of over.hands) {
    const r = drive(ARR.get(s.id), { plan: ride, step: 0.06, trace: true, hand, mood: false, ...over.o }, B);
    if (!r) continue;
    n++; pitched += r.heard.length + r.entries.reduce((x, e) => x + e.notes.length + (e.parts ? 1 : 0), 0); moodLetters += r.entries.reduce((x, e) => x + (e.mood || "").length, 0);
    events += r.trace.length; hs.update(s.id + "\n" + r.trace.join("\n") + "\n");
    ha.update(s.id + "\n" + r.entries.map((e) => [e.beat, e.drum, e.parts, e.extras, e.notes.map((x) => x[0] + x[1]).sort().join(" ")].join("|")).join("\n") + "\n");
    if (over.moodToo && ARR.get(s.id).mood) { const m = drive(ARR.get(s.id), { plan: ride, step: 0.06, trace: true, hand, ...over.o }, B); withMood++; if (m && noGain(m.trace) === noGain(r.trace) && !m.heard.length && !m.entries.some((e) => e.mood || e.parts)) sameWithMood++; }
  }
  return { n, pitched, moodLetters, events, snd: hs.digest("hex").slice(0, 24), arr: ha.digest("hex").slice(0, 24), withMood, sameWithMood };
}
const pianist = (B = band) => digest(B, { hands: ["right"], moodToo: true, o: { state: { pitched: false, soft: true, micOpen: true, combo: 0 } } });
const defaultBand = (B = band) => digest(B, { hands: ["right", "left"], o: { style: "" } });
const ride = (bpb) => [
  { beat: bpb * 1.5, state: { combo: 9 } },
  { beat: bpb * 3.5, state: { combo: 30, fever: true } },
  { beat: bpb * 6.5, state: { combo: 60, mega: true } },
  { beat: bpb * 9.2, state: { combo: 0, fever: false, mega: false, recent: 0.6 } },
  { beat: bpb * 11.5, state: { combo: 12, recent: 0.9 } },
  { beat: bpb * 14.5, state: { combo: 40, fever: true, mega: true, recent: 1 } },
];

if (BANDREV) {
  /* measure-only: the band named by BAND=, driven like the game drives it (the whole song, right hand, a combo of 12) */
  const T = {}, runs = [];
  let threw = 0;
  const LOW = {}, lowEx = [], ADD = {}, addEx = [];
  for (const s of picks) { try { const r = drive(ARR.get(s.id), {}); if (r) { runs.push(r); heardTally(r, T); lowClash(r, LOW, lowEx); addedClash(r, ADD, addEx); } } catch (e) { threw++; } }
  console.log(`BAND=${BANDREV}: ${runs.length} of ${usable.length} shipped songs${ALL ? " (ALL=1)" : " (the sample)"}, the whole song, right hand, a combo of 12; ${threw} threw`);
  printHeard(T, "\nwhat the voices were handed (suppress), against the tune");
  console.log("\n" + lowLine(LOW)); for (const x of lowEx.slice(0, SHOW)) console.log("        " + x);
  console.log(addLine(ADD)); for (const x of addEx.slice(0, SHOW)) console.log("        " + x);
  deviceTable(runs);
  console.log("\n" + shapeLine(shapeOf(runs)));
  console.log(grooveLine(grooveOf(runs)));
  console.log(endDrumLine(endingDrums()));
  { const p = pianist(); console.log(`\na pianist on the microphone: ${p.n} songs, ${p.pitched} pitched notes or parts, ${p.moodLetters} mood devices, ${p.events} calls to the audio engine; arrangement digest ${p.arr}, sound digest ${p.snd}; with the song's mood the same drums in ${p.sameWithMood} of ${p.withMood}`); }
  { const p = defaultBand(); console.log(`the default band (no style, no mood, in full): ${p.n} runs, ${p.events} calls to the audio engine; arrangement digest ${p.arr}, sound digest ${p.snd}`); }
  console.log("\n" + modeLine());
  console.log(`\n(a measurement of another band: no gate was run)   (${((Date.now() - T0) / 1000).toFixed(0)} s)`);
  if (process.env.KEEP !== "1") rmSync(OUT, { recursive: true, force: true });
  process.exit(0);
}

/* the source mutations of section 5: [tag, the line as it is, the line changed, what it does, the kind of failure it must raise] */
const MUTANTS = [
  ["mut-lament", "for (const d of [1, 2]) if (keyPcs.has((nr + d) % 12)) { t = nr + d; break; }", "for (const d of [3, 4, 5, 6]) if (keyPcs.has((nr + d) % 12)) { t = nr + d; break; }", "the lament a third to a tritone above the next root", /^belongs$/],
  ["mut-pedal", "if (clean(12 * 3 + pc, beat, span, 0, \"pedal\")) { pm = 12 * 3 + pc; break; }", "if (clean(12 * 5 + pc, beat, span, 0, \"pedal\")) { pm = 12 * 5 + pc; break; }", "the pedal two octaves up, in the tune's octave", /^belongs$/],
  ["mut-tonic", "if (((c.root % 12) + 12) % 12 !== M.tonic) {\n          for (const pc of [M.tonic, (M.tonic + 7) % 12])", "if (true) {\n          for (const pc of [M.tonic, (M.tonic + 7) % 12])", "the pedal under every bar, the tonic's included", /^belongs$/],
];
/* ── the checks ── */
const ANS_RANGE = { glock: [86, 100], pizz: [60, 76], horn: [48, 61], cello: [43, 60], flute: [72, 88] };      // (2026-12-12: the horn answers where the recorded horn plays, play-along-band.ts HORN_TOP)
/* the longest time (beats) a span sounds together with a note of the tune a pitch-class semitone from the pitch `m` */
function together(mel, m, start, len) {
  const em = endMaxOf(mel);
  let worst = 0, who = null, lo = 0, hi = mel.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (em[mid] <= start + 1e-9) lo = mid + 1; else hi = mid; }
  for (let i = lo; i < mel.length && mel[i].beat < start + len - 1e-9; i++) {
    const n = mel[i]; if (!semi(n.midi, m)) continue;
    const ov = Math.min(start + len, n.beat + n.dur) - Math.max(start, n.beat);
    if (ov > worst) { worst = ov; who = n; }
  }
  return { worst, who };
}
const SPANS = {};      // per voice: how far what the voice was handed is from what the log says (seconds), for the report
/* every failure of one run, as { kind, text }; `tally` collects the numbers of the report */
function checkRun(r, tally, label) {
  const out = [], { a, bars, mel, mood, entries } = r, styled = !!band.BAND_STYLES[r.style], spb = a.spb;
  const fail = (kind, text) => out.push({ kind, text: `${a.song.id} [${r.style || "default"} ${chOf({ mood })} ${a.bpb}/4 ${r.hand} ${label}] ${text}` });
  const chordOf = (bt) => { let c = bars[0]; for (const x of bars) { if (x.at <= bt + EPS) c = x; else break; } return c; };
  const trip = (c) => [0, 1, 2].map((i) => pcm(c.pcs[i] == null ? c.root : c.pcs[i]));
  const songPcs = new Set(); for (const x of bars) for (let i = 0; i < Math.min(3, x.pcs.length); i++) songPcs.add(pcm(x.pcs[i]));
  const lastC = bars[bars.length - 1], keySet = mood ? new Set(mood.scale.map(pcm)) : null;
  const over = (c) => mel.filter((n) => n.beat < c.at + c.len - EPS && n.beat + n.dur > c.at + EPS);      // the notes the player plays over a chord
  /* 1 · the note belongs (read from the log) */
  for (const e of entries) {
    if (!Number.isFinite(e.when) || !Number.isFinite(e.beat)) fail("time", "a booking time that is not finite");
    const cur = chordOf(e.beat), nxt = bars.find((x) => x.at > cur.at + EPS) || null, pos = (((e.beat - a.pickup) % a.bpb) + a.bpb) % a.bpb;
    for (const [m, role, start, len, vc] of e.notes) {
      const pc = pcm(m), where = `beat ${e.beat}: ${role}/${vc} ${m} for ${(+len).toFixed(2)}`;
      if (!Number.isInteger(m) || m < 24 || m > 108) { fail("range", `${where}: not a playable note`); continue; }
      if (!(len > 0) || !Number.isFinite(start)) { fail("span", `${where}: no span in the log`); continue; }
      let ok = true, why = "";
      if (role === "chord") ok = trip(cur).includes(pc) || (cur.pcs[3] != null && pcm(cur.pcs[3]) === pc);
      else if (role === "next") ok = (!!nxt && trip(nxt).includes(pc)) || trip(cur).includes(pc);
      else if (role === "scale") ok = songPcs.has(pc);
      else if (role === "ant") ok = trip(lastC).includes(pc);
      else if (role === "color") {
        /* a major chord's ninth or sixth, a minor chord's minor seventh: never a note a semitone from a note of its own chord */
        const iv = pcm(m - cur.root), third = pcm(trip(cur)[1] - cur.root);
        ok = !!keySet && keySet.has(pc) && (third === 4 ? iv === 2 || iv === 9 : third === 3 && iv === 10) && !trip(cur).some((x) => semi(x, pc)) && !over(cur).some((n) => semi(n.midi, m));
      }
      else if (role === "sus") { ok = !!keySet && keySet.has(pc) && pcm(m - cur.root) === 5 && !over(cur).some((n) => semi(n.midi, m)); }
      else if (role === "key") {
        /* worked out here, not read from the band: the first of root + 1, root + 2 of the NEXT chord that the key holds */
        const step = nxt && keySet ? [1, 2].find((d) => keySet.has(pcm(nxt.root + d))) : null;
        const want = step == null ? null : 36 + pcm(nxt.root) + step;
        const lead = nxt ? nxt.at - e.beat : 0;
        if (want == null || m !== want) { ok = false; why = `the lament step is ${want}`; }
        else if (pcm(nxt.root) === pcm(cur.root)) { ok = false; why = "the root does not change"; }
        else if (!(Math.abs(lead - 1) < EPS || Math.abs(lead - 0.5) < EPS) || start + len > nxt.at + EPS) { ok = false; why = `it starts ${lead} beats before the change and lasts ${len}`; }
        else {
          /* never together with the bass's own approach note (the 2026-12-11 review: every one of 1,070 was) */
          const clashB = entries.find((x) => x.beat > e.beat + EPS && x.beat < start + len - EPS && x.notes.some(([, r2, , , v2]) => v2 === "b" && (r2 === "next" || r2 === "scale")));
          if (clashB) { ok = false; why = `the bass's approach note enters at ${clashB.beat} while it sounds`; }
        }
      }
      else if (role === "pedal") {
        const tonic = mood ? pcm(mood.tonic) : -1, dom = pcm(tonic + 7), span = a.bpb * 0.98;
        const roots = bars.filter((x) => x.at < e.beat + a.bpb - EPS && x.at + x.len > e.beat + EPS).map((x) => pcm(x.root)), inBarC = bars.filter((x) => x.at < e.beat + a.bpb - EPS && x.at + x.len > e.beat + EPS).some((x) => trip(x).includes(0)), near = (p2) => roots.some((x) => semi(x, p2)) || (p2 === 11 && inBarC);      // a semitone from a root of its own bar (the bass plays that root in the same octave), or the B right under a C the pad may play
        const free = (p2) => together(mel, 36 + p2, e.beat, span).worst <= EPS && !near(p2);
        if (!mood || pos > EPS || Math.abs(start - e.beat) > EPS) { ok = false; why = "not on a bar line"; }
        else if (pcm(cur.root) === tonic) { ok = false; why = "under the tonic chord"; }
        else if (near(pc)) { ok = false; why = "a semitone from a root of its own bar"; }
        else if (m === 36 + tonic) { if (len < span - EPS && (free(tonic) || free(dom) || len < a.bpb / 2 - EPS)) { ok = false; why = "cut short without need, or to less than half a bar"; } else if (len > span + EPS) { ok = false; why = "longer than its bar"; } }
        else if (m === 36 + dom) { if (free(tonic)) { ok = false; why = "the key note itself was free"; } else if (Math.abs(len - span) > EPS) { ok = false; why = "not the whole bar"; } }
        else { ok = false; why = `neither the key note (${36 + tonic}) nor its fifth (${36 + dom})`; }
      }
      else if (role === "open") {
        const ov = over(cur), low = ov.length ? Math.min(...ov.map((n) => n.midi)) : 999;
        if (pc !== trip(cur)[2]) { ok = false; why = "not the chord's fifth"; }
        else if (m >= low) { ok = false; why = `not under the tune (its lowest note over this chord is ${low})`; }
        else if (ov.some((n) => semi(n.midi, m))) { ok = false; why = "a semitone from a note of the tune over this chord"; }
        else if (e.notes.filter(([m2, , , , v2]) => m2 === m && v2 === vc).length > 1) { ok = false; why = "the same pitch twice in the pad"; }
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
    }
  }
  /* 2 · the log is the truth: the notes the voices were handed are the notes of the log, and each sounds when and for as long as the log says */
  for (const u of r.unlogged) fail("unlogged", u);
  /* 3 · the tune, measured on what the voices were handed */
  for (const h of r.heard) {
    const t = (tally[h.role] = tally[h.role] || zero()), m = mateOf(mel, spb, h), added = ADDED.has(h.role);
    h.mate = m; t.n++;
    if (m.worst >= 0.12 - 1e-9) { t.strict++; if (Math.abs(m.who.midi - h.midi) === 1) t.same++; }
    if (m.worst > 0.5 * spb + JIT) t.eighth++;
    if (m.worst > JIT) t.any++;
    if (m.uni >= 0.12 - 1e-9) t.uni++;
    const where = `beat ${h.e.beat}: ${h.role}/${h.vc} ${h.midi} [${(h.when / spb).toFixed(2)}..${((h.when + h.dur) / spb).toFixed(2)}]`;
    if (h.ln) {
      const ds = h.when - r.late - h.ln[2] * spb, dd = h.dur - h.ln[3] * spb, sp = (SPANS[h.vc] = SPANS[h.vc] || { n: 0, s0: 9, s1: -9, d0: 9, d1: -9 });
      sp.n++; sp.s0 = Math.min(sp.s0, ds); sp.s1 = Math.max(sp.s1, ds); sp.d0 = Math.min(sp.d0, dd); sp.d1 = Math.max(sp.d1, dd);
      if (ds < -0.008 || ds > 0.016 || Math.abs(dd) > 0.008) fail("truth", `${where}: the log says it starts at beat ${h.ln[2]} for ${(+h.ln[3]).toFixed(3)} beats; the voice was handed ${(ds * 1000).toFixed(0)} ms later and ${(dd * 1000).toFixed(0)} ms longer than that`);
    }
    if (styled && m.worst > (added ? JIT : 0.5 * spb + JIT)) fail("tune:" + h.role, `${where}: together with the tune's ${m.who.midi} [${m.who.beat}..${m.who.beat + m.who.dur}] for ${(m.worst / spb).toFixed(2)} beats (${m.worst.toFixed(2)} s)`);
    if (h.role === "open" && m.uni > JIT) fail("tune:open", `${where}: on a pitch the tune is playing`);
  }
  return out;
}

/* ── 1 + 2 + 3 · every run of every picked song ── */
const hot = () => [{ beat: 0, state: { combo: 40, fever: true, mega: true } }];
const failures = [], tally = {}, tallyDefault = {}, tallyWhole = {}, LOW = {}, lowEx = [], ADD = {}, addEx = [];
let runs = 0, thrown = 0, notesAll = 0;
const whole = new Map();           // id -> the run every table is read from: the whole song, right hand, a combo of 12, its mood
const doRun = (a, o, label, into = tally) => {
  try {
    const r = drive(a, o);
    if (!r) return null;
    runs++; notesAll += r.heard.length;
    for (const f of checkRun(r, into, label)) failures.push(f);
    return r;
  } catch (e) { thrown++; failures.push({ kind: "threw", text: `${a.song.id} [${label}] threw: ${e.message}` }); return null; }
};
for (const s of picks) {
  const a = ARR.get(s.id);
  whole.set(s.id, doRun(a, {}, "whole", tallyWhole));
  if (whole.get(s.id)) { lowClash(whole.get(s.id), LOW, lowEx); addedClash(whole.get(s.id), ADD, addEx); }
  doRun(a, { hand: "left" }, "whole left");
  doRun(a, { combo: 0 }, "whole combo 0");                               // the bed, the quiet ending
  doRun(a, { combo: 5 }, "whole combo 5");                               // the first layer only
  if (a.mood) doRun(a, { mood: false }, "whole, no mood");               // the styled band of a song whose mood is not played
  for (const hand of ["right", "left"]) for (const [plan, nm] of [[ride, "ride"], [hot, "fever"]]) {
    doRun(a, { hand, plan, maxBars: 24, step: 0.06 }, nm);
    doRun(a, { hand, plan, maxBars: 24, step: 0.06, mood: false }, nm + ", no mood");
  }
}
/* the recorded instruments "decoded": the timpani's own notes, the sampled bed and plucks and the longer glockenspiel are only booked then */
pretendSamples(band, true);
let timpNotes = 0;
const tallySmp = {};
for (const s of picks) { const a = ARR.get(s.id), r = doRun(a, {}, "whole, samples", tallySmp); if (r) timpNotes += r.heard.filter((h) => h.vc === "t").length; doRun(a, { combo: 0 }, "whole combo 0, samples", tallySmp); doRun(a, { plan: ride, maxBars: 24, step: 0.06 }, "ride, samples", tallySmp); }
pretendSamples(band, false);
/* the default band (a style the table does not know): its notes must belong; what it does against the tune is counted, not judged */
for (const s of picks.filter((_, i) => i % 8 === 0)) for (const hand of ["right", "left"]) doRun(ARR.get(s.id), { style: "", mood: false, hand, plan: ride, maxBars: 24, step: 0.06 }, "default band", tallyDefault);
const addInto = (T, from) => { for (const [k, v] of Object.entries(from)) { const t = (T[k] = T[k] || zero()); for (const f of Object.keys(v)) t[f] += v[f]; } };
addInto(tally, tallyWhole); addInto(tally, tallySmp);

let pass = 0, failN = 0;
const check = (name, ok, detail = "") => { if (ok) pass++; else failN++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? "   " + detail : "")); };
const kinds = (pred) => failures.filter((f) => pred(f.kind));
const show = (list) => { for (const f of list.slice(0, SHOW)) console.log("        " + f.text); if (list.length > SHOW) console.log(`        ... and ${list.length - SHOW} more`); };
const stylesSeen = new Set(picks.map((s) => ARR.get(s.id).style)), charsSeen = new Set(picks.map((s) => chOf(ARR.get(s.id))));
console.log(`${picks.length} of ${usable.length} shipped songs${ALL ? " (ALL=1)" : " (a sample: ALL=1 for every song)"}, ${stylesSeen.size} styles, characters: ${[...charsSeen].sort().join(", ")}`);
console.log(`${runs} runs, ${notesAll} pitched notes handed to a voice\n`);
printHeard(tallyWhole, "what the voices were handed, against the tune (the whole song, right hand, a combo of 12: the run BAND= measures an older band with)");
printHeard(tally, "\n...and over every run of the styled band (both hands, combos 0, 5 and 12, a ride through Fever, with and without the mood, with the recorded instruments)");
console.log("  (the default band, counted and not judged: " + ROLES.filter((r) => tallyDefault[r]).map((r) => `${r} ${tallyDefault[r].eighth} of ${tallyDefault[r].n} longer than an eighth`).join(", ") + ")\n");
if (process.env.SPANS === "1") { console.log("what the voice was handed against what the log says, per voice (ms): start earliest / latest, length shortest / longest"); for (const [v, x] of Object.entries(SPANS).sort()) console.log(`  ${v || "?"}  ${String(x.n).padStart(8)}   start ${(x.s0 * 1000).toFixed(1)} .. ${(x.s1 * 1000).toFixed(1)}   length ${(x.d0 * 1000).toFixed(1)} .. ${(x.d1 * 1000).toFixed(1)}`); console.log(""); }

const belongs = kinds((k) => k === "belongs" || k === "range" || k === "span" || k === "time");
check(`every pitched note belongs: to its bar's chord, to the song's scale, or to the place its device has`, belongs.length === 0 && thrown === 0, belongs.length || thrown ? `${belongs.length} do not, ${thrown} runs threw` : "");
const threwMain = THREW.n;
check(`no half-beat of any run threw inside the band (its pump would skip the beat and say nothing)`, threwMain === 0, threwMain ? `${threwMain} did: ${THREW.ex.join(" · ")}` : "");
show(belongs); show(kinds((k) => k === "threw"));
const unl = kinds((k) => k === "unlogged"), truth = kinds((k) => k === "truth");
check(`the log is the whole truth: every note handed to a voice is a note of the log and the other way round, in the same order (${notesAll} notes)`, unl.length === 0, unl.length ? `${unl.length} half-beats differ` : "");
show(unl);
check("...and each sounds when, and for as long as, the log says (the start within the band's own micro-timing, 8 ms early to 16 ms late once a laid-back song's lateness is taken off; the length within 8 ms)", truth.length === 0, truth.length ? `${truth.length} do not` : "");
show(truth);
const tuneH = kinds((k) => /^tune:(chord|next|scale|ant)$/.test(k)), tuneA = kinds((k) => /^tune:(color|sus|key|pedal|open|answer)$/.test(k));
check("no tone of the harmony sounds with a note of the tune a semitone from it for longer than an eighth (chord, next, scale, ant)", tuneH.length === 0, tuneH.length ? `${tuneH.length} do` : "");
show(tuneH);
check("no note the band adds sounds with a note of the tune a semitone from it at all (color, sus, key, pedal, open, answer), and no doubled fifth on a pitch of the tune", tuneA.length === 0, tuneA.length ? `${tuneA.length} do` : "");
show(tuneA);
const W = tallyWhole, cnt = (r) => (W[r] ? W[r].n : 0);
console.log("\n" + lowLine(LOW)); for (const x of lowEx.slice(0, SHOW)) console.log("        " + x);
console.log(addLine(ADD)); for (const x of addEx.slice(0, SHOW)) console.log("        " + x);
const addedN = ["color", "sus", "open", "answer"].reduce((n, r) => n + cnt(r), 0);
check("the band does not fight itself: no two of its notes under D3 a semitone apart, and its added notes next to its own other notes in fewer than 5 of 1,000 cases (before this round: 556 pairs under D3 and 56 in 1,000)", sumOf(LOW) === 0 && sumOf(ADD) <= 0.005 * addedN, `${sumOf(LOW)} under D3; ${sumOf(ADD)} of ${addedN} added notes`);
const need = ALL ? { chord: 200000, next: 5000, scale: 500, ant: 3000, color: 4000, sus: 400, key: 300, pedal: 300, open: 150, answer: 2000 } : { chord: 40000, next: 1500, scale: 100, ant: 800, color: 600, sus: 60, key: 80, pedal: 80, open: 30, answer: 300 };
const thin = ROLES.filter((r) => cnt(r) < need[r]);
check("every role is really exercised (so that none of the above passes on nothing)", thin.length === 0 && timpNotes > 0 && ["dramatic", "mysterious", "tense", "melancholy", "triumphant", "joyful", "playful", "tender", "nostalgic"].every((c) => charsSeen.has(c)),
  ROLES.map((r) => `${r} ${cnt(r)}`).join(", ") + `, timpani notes with the samples in ${timpNotes}` + (thin.length ? `  TOO FEW: ${thin.join(", ")}` : ""));

/* what listening costs: the same songs with the band deaf to the tune (opts.deaf "all"), note for note. Per voice: the notes the deaf
   band books, how many of them the listening band keeps as they are, shortens or delays, and leaves out or moves to another pitch
   (the notes it books in their place are the last column). */
{
  const VOICE = { b: "bass", n: "drone", q: "bed", g: "low piano", c: "pad", k: "comping", l: "lead", x: "brass", y: "run", p: "pizzicato", m: "string line", w: "wind", e: "horn", h: "harp/strum/vibes", r: "answer", t: "timpani", "!": "ending" };
  const C = {};
  for (const s of picks) {
    const r0 = whole.get(s.id); if (!r0 || !band.BAND_STYLES[r0.style]) continue;
    let r1 = null; try { r1 = drive(ARR.get(s.id), { deaf: ["all"] }); } catch (e) { r1 = null; }
    if (!r1) continue;
    const key = (e, n) => `${e.beat}|${n[0]}|${n[4]}`, have = new Map();
    for (const e of r0.entries) for (const n of e.notes) { const k = key(e, n); (have.get(k) || have.set(k, []).get(k)).push(n); }
    for (const e of r1.entries) for (const n of e.notes) {
      const c = (C[n[4]] = C[n[4]] || { deaf: 0, same: 0, cut: 0, gone: 0, added: 0 }), list = have.get(key(e, n));
      c.deaf++;
      if (!list || !list.length) { c.gone++; continue; }
      const m = list.shift();
      if (Math.abs(m[2] - n[2]) < 1e-6 && Math.abs(m[3] - n[3]) < 1e-6) c.same++; else c.cut++;
    }
    for (const list of have.values()) for (const n of list) { const c = (C[n[4]] = C[n[4]] || { deaf: 0, same: 0, cut: 0, gone: 0, added: 0 }); c.added++; }
  }
  console.log("\nwhat listening to the tune costs (the whole song, right hand, a combo of 12; against the same band deaf to the tune)");
  console.log("  voice                 notes (deaf)   kept as they are   shortened or delayed   left out or moved   booked in their place");
  for (const [v, c] of Object.entries(C).sort((x, y) => y[1].deaf - x[1].deaf)) { const pc = (x) => `${String(x).padStart(8)} ${(c.deaf ? (100 * x / c.deaf).toFixed(1) : "0.0").padStart(5)} %`; console.log(`  ${(VOICE[v] || v).padEnd(20)}${String(c.deaf).padStart(12)}   ${pc(c.same)}       ${pc(c.cut)}    ${pc(c.gone)}        ${String(c.added).padStart(8)}`); }
}

/* ── 3 · the devices really sound ── */
const { dev, byChar } = deviceTable([...whole.values()]);
/* the floors: the share of a character's songs each device must sound in (the report of 2026-12-11 has the measured numbers, before and after) */
const FLOOR = {
  joyful: { T: 0.85, K: 0.85, O: 0.9, A: 0.7, U: 0.9, X: 0.9 }, playful: { S: 0.85, K: 0.85, O: 0.9, A: 0.45, U: 0.85, X: 0.85 }, triumphant: { T: 0.8, A: 0.4, U: 0.8, X: 0.8 },
  tender: { P: 0.9, W: 0.9, K: 0.9, A: 0.6, U: 0.9, X: 0.9 }, nostalgic: { P: 0.9, W: 0.9, V: 0.8, A: 0.6, U: 0.9, X: 0.9 }, melancholy: { P: 0.9, W: 0.9, V: 0.85, L: 0.8, A: 0.5, U: 0.9, X: 0.85 },
  tense: { H: 0.9, R: 0.9, D: 0.85, U: 0.9, X: 0.9 }, dramatic: { R: 0.9, L: 0.8, U: 0.8, X: 0.8 },
};
const low = [];
for (const [ch, fl] of Object.entries(FLOOR)) { const o = byChar[ch]; if (!o || o.songs < 8) continue; for (const [l, f] of Object.entries(fl)) { const bx = l === "U" || l === "X", got = bx ? (o[l + "*"] || 0) : (o[l] || 0), of = bx ? (o.long || 0) : o.songs; if (bx && of < 8) continue; if (got / of < f) low.push(`${ch} ${l}: ${got} of ${of}${bx ? " that can hold one" : ""} (floor ${Math.round(f * 100)} %; e.g. ${((o.miss || {})[l] || []).join(", ")})`); } }
check("every character's devices sound in its songs (the share of songs per device stays over its floor)", low.length === 0, low.join(" · ") || Object.entries(byChar).filter(([ch, o]) => FLOOR[ch] && (FLOOR[ch].X || FLOOR[ch].U)).map(([ch, o]) => `${ch} release ${o["X*"] || 0}/${o.long || 0}`).join(" · "));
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
  const sh = shapeOf([...whole.values()]);
  console.log("\n" + shapeLine(sh));
  check(`the ending is struck on the tune's last note, once, and nothing is booked after it (${sh.withEnd} songs; in ${sh.moved} of them that is not the first beat of the last chord)`, sh.bad.length === 0 && sh.withEnd > picks.length * 0.8, sh.bad.slice(0, SHOW).join(" · "));
  check(`the band's phrases end where the tune rests more often than a count from the first bar gives (${sh.shifted} songs counted from another bar)`, sh.onGrid > sh.onCount && sh.buildOff.length === 0, sh.buildOff.slice(0, 3).join(" · "));
  /* nothing random: the same songs again, compared note for note and time for time */
  const sig = (r) => JSON.stringify([r.entries.map((e) => [e.beat, +e.when.toFixed(6), e.drum, e.parts, e.extras, e.mood, e.notes]), r.heard.map((h) => [h.midi, +h.when.toFixed(6), +h.dur.toFixed(6)])]);
  const again = picks.filter((_, i) => i % 5 === 0), diff = again.filter((s) => { const r = whole.get(s.id); return r && sig(r) !== sig(drive(ARR.get(s.id), {})); });
  check(`the same song driven twice books the identical schedule (${again.length} songs, every time and note compared, the log and what the voices were handed)`, diff.length === 0, diff.slice(0, 5).map((s) => s.id).join(", "));
  /* ...and the same song is the same song whenever its STRINGS arrive (2026-12-12 review). The game books a string part only from its
     recording, and a set that is late enters on a bar line. Each song is driven as the game drives it (standIn false, every other
     recorded set decoded) three times: the string sets there from the start, put in half-way through the third bar, and never. What
     every voice was handed (lab.rec) is split into the string calls and the others: the others must be the same calls in all three
     runs, and every string call of the late run must be a call of the run that had them from the start. */
  const arr = arrival(band, picks);
  console.log(arrLine(arr));
  check(`the arrangement does not depend on when the string recordings arrive: the other voices book the identical calls with the strings there from the start, arriving in bar 3 and never (${arr.songs} songs, ${arr.other} calls each), and every string call after a late entry is one of the calls of the song that had them from the start`,
    arr.songs > 200 && arr.lateIn > 100 && arr.strLate > 1000 && arr.diffOther.length === 0 && arr.notSub.length === 0 && arr.strNever === 0, [...arr.diffOther.slice(0, 4), ...arr.notSub.slice(0, 4)].join(" · "));
  const gr = grooveOf([...whole.values()]);
  console.log(grooveLine(gr));
  check("the human touch is the song's own and the downbeat is firm: the bass is on the grid on the first beat of every bar, a few milliseconds late elsewhere (never early, 7 ms at most), and no two neighbouring songs of a style get the same sequence",
    gr.down > 1000 && gr.downLate === 0 && gr.early === 0 && gr.max <= 0.007 && gr.offLate > 0.5 * gr.off && gr.pairs > 50 && gr.same <= 0.02 * gr.pairs, `${gr.downLate} late downbeats, ${gr.same} of ${gr.pairs} pairs the same`);
  const ed = endingDrums();
  console.log(endDrumLine(ed));
  check("the ending has the percussion its song has: no cymbal crash on the last chord of a song whose band plays no drum kit, and one for every band that has a kit", ed.noKit > 30 && ed.noKitCrash === 0 && ed.kit > 30 && ed.kitCrash === ed.kit, `${ed.noKitCrash} of ${ed.noKit} without a kit, ${ed.kitCrash} of ${ed.kit} with one`);
  /* what must not move */
  const pn = pianist(), db = defaultBand();
  check(`a pianist on the microphone gets no pitched note, no part and no mood device (${pn.n} whole songs, every style and metre, a combo that climbs into Fever and falls), with the song's mood or without it`, pn.n >= 100 && pn.pitched === 0 && pn.moodLetters === 0 && pn.withMood > 50 && pn.sameWithMood === pn.withMood, `${pn.pitched} pitched, ${pn.moodLetters} mood letters, the same drums with the mood in ${pn.sameWithMood} of ${pn.withMood}`);
  check(`...and the ARRANGEMENT of those drums is the one of the band before this round (the log's digest)`, pn.arr === PINS.pianist.arr, pn.arr === PINS.pianist.arr ? "" : `digest ${pn.arr}, pinned ${PINS.pianist.arr}`);
  check(`...and so is their SOUND, call for call (${pn.events} calls to the audio engine, one digest)`, pn.snd === PINS.pianist.snd, pn.snd === PINS.pianist.snd ? "" : `digest ${pn.snd}, pinned ${PINS.pianist.snd}${pn.arr === PINS.pianist.arr ? ": the arrangement is unchanged, so a drum VOICE was changed. On purpose? Then re-take this pin and run scripts/verify-playalong-mic-band.mjs" : ""}`);
  check(`a style the table does not know books what it booked when this was pinned (${db.n} runs, both hands, a combo that climbs into Fever and falls: the log's digest)`, db.arr === PINS.dflt.arr, db.arr === PINS.dflt.arr ? "" : `digest ${db.arr}, pinned ${PINS.dflt.arr}`);
  check(`...and sounds, call for call, as the band before this round did (${db.events} calls to the audio engine, one digest)`, db.snd === PINS.dflt.snd, db.snd === PINS.dflt.snd ? "" : `digest ${db.snd}, pinned ${PINS.dflt.snd}${db.arr === PINS.dflt.arr ? ": the arrangement is unchanged, so a VOICE was changed. On purpose? Then re-take this pin" : ""}`);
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
  { const T = {}; for (const s of mset) { const r = drive(ARR.get(s.id), { deaf: ["low"] }); if (r) lowClash(r, T); } check(`deaf "low": the bass's added notes and the pedal no longer look at the band's own low notes -> pairs under D3 appear`, sumOf(T) > 0, `${sumOf(T)} pairs`); }
  /* the band's source, changed in a scratch copy: the mutations of the review that the old script passed, and two against the log's honesty */
  const mutate = async (tag, from, to, what, re) => {
    if (!SRC.includes(from)) { check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation"); return; }
    const B = await loadBand(SRC.split(from).join(to), tag);
    const fl = sweep({}, B), n = count(fl, re);
    check(`source: ${what} -> the check fails`, n > 0, `${n} failures of that kind (${fl.length} in all)`);
  };
  for (const [tag, from, to, what, re] of MUTANTS) await mutate(tag, from, to, what, re);
  for (const [tag, from, to, what, test] of [
    ["mut-firm", "firm = full && onBeat && p === 0", "firm = false", "the first beat of the bar humanised like any other", (g) => g.downLate > 0],
    ["mut-seed", "const hk = full ? hi + SEED : hi", "const hk = hi", "the human touch no longer the song's own (every song the same sequence)", (g) => g.same > 0.02 * g.pairs],
  ]) {
    if (!SRC.includes(from)) { check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation"); continue; }
    const B = await loadBand(SRC.split(from).join(to), tag), g = grooveOf(picks.filter((_, i) => i % 2 === 0).map((s) => { try { return drive(ARR.get(s.id), {}, B); } catch (e) { return null; } }));
    check(`source: ${what} -> the check fails`, test(g), grooveLine(g));
  }
  {
    const from = "const at0 = beat + ((entry as any).off || 0);", what = "a half-beat of every song throws inside the band (the pump swallows it)";
    if (!SRC.includes(from)) check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation");
    else { const B = await loadBand(SRC.split(from).join("if (bar === 2 && pos === 1) throw new Error(\"mutant\"); " + from), "mut-throw"), was = THREW.n; for (const s of mset.slice(0, 30)) drive(ARR.get(s.id), {}, B); check(`source: ${what} -> it is counted`, THREW.n - was >= 20, `${THREW.n - was} half-beats threw in 30 songs`); }
  }
  {
    /* the band against itself: the suspension and the added ninth */
    const withColor = (col) => usable.filter((s) => { const a = ARR.get(s.id); return a.mood && a.mood.dev.color === col; }).filter((_, i, l) => i % Math.max(1, Math.floor(l.length / 160)) === 0);
    const addOf = (B, re, songs) => { const T = {}; for (const s of songs) { try { const r = drive(ARR.get(s.id), {}, B); if (r) addedClash(r, T); } catch (e) { /* counted elsewhere */ } } return Object.entries(T).filter(([k]) => re.test(k)).reduce((n, [, v]) => n + v, 0); };
    for (const [tag, from, to, what, re, col] of [
      ["mut-sus", "const susOut = (m, at = 0) => !!(vl.sus &&", "const susOut = (m, at = 0) => false && !!(vl.sus &&", "the horn, the pizzicato and the answer play the third beside the pad's suspended fourth again", /^(sus × |answer × sus)/, "sus"],
      ["mut-ninth", "out.color = third === 4 ? place(2) : place(10);", "out.color = place(2);", "the added ninth over minor chords again (a semitone under their third)", /^color × chord/, "add9"],
    ]) {
      if (!SRC.includes(from)) { check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation"); continue; }
      const songs = withColor(col), was = addOf(band, re, songs), now = addOf(await loadBand(SRC.split(from).join(to), tag), re, songs);
      check(`source: ${what} -> such pairs appear`, now >= was + 5, `${was} pairs in the band as it is, ${now} in the mutant`);
    }
  }
  {
    const from = "const pb = full ? pbOf(bar) : bar", what = "the pianist's bars counted on the moved phrase grid (what the unfinished first version of this round did)";
    if (!SRC.includes(from)) check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation");
    else { const d = pianist(await loadBand(SRC.split(from).join("const pb = pbOf(bar)"), "mut-pianist")); check(`source: ${what} -> the pianist's sound digest changes`, d.snd !== PINS.pianist.snd, `digest ${d.snd}`); }
  }
  {
    const from = "=> !kit || (DEAF && DEAF.has(\"low\"))", what = "the default band made to give way in the low register like a styled one (what this round did before the digest caught it)";
    if (!SRC.includes(from)) check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation");
    else { const d = defaultBand(await loadBand(SRC.split(from).join("=> (DEAF && DEAF.has(\"low\"))"), "mut-default")); check(`source: ${what} -> the default band's two digests change`, d.arr !== PINS.dflt.arr && d.snd !== PINS.dflt.snd, `digests ${d.arr} ${d.snd}`); }
  }
  /* the strings' arrival (section 4): the three ways it was broken or could be broken again */
  for (const [tag, from, to, what] of [
    ["mut-padgate", 'on("c") && !(kit && kit.pad === "comping" && !finale)) {', 'on("c") && !(kit && kit.pad === "comping" && !finale) && (!kit || strCan())) {', "the pad gated on its recording again, its voice leading and the suspension standing still while it rests (the reviewed bug)"],
    ["mut-noplan", "const plan = (entry, ms, role, at = 0, len = 0) => { for (const m of [].concat(ms)) lowPush(m, entry.beat + (entry.off || 0) + at, len, role); };", "const plan = (entry, ms, role, at = 0, len = 0) => {};", "a resting string part no longer written into the band's memory of its low notes"],
    ["mut-pizzcount", "const pizzTake = (n) => { const t = PIZZ[((n % 2) + 2) % 2];", "let _pc = 0; const pizzTake = (n) => { const t = PIZZ[_pc++ % 2];", "the pizzicato take chosen by a running count again"],
  ]) {
    if (!SRC.includes(from)) { check(`source mutation "${what}"`, false, "the line it changes is no longer in play-along-band.ts: update this mutation"); continue; }
    const Bm = await loadBand(SRC.split(from).join(to), tag), o = arrival(Bm, picks.filter((s, i) => i % 3 === 0 || ARR.get(s.id).style === "classical"));
    check(`source: ${what} -> the strings' arrival check fails`, o.diffOther.length + o.notSub.length > 0, `${o.diffOther.length} songs whose other voices differ, ${o.notSub.length} whose late string calls are not the early run's (of ${o.songs})`);
  }
  /* the log, changed: one note of each role moved to where it does not belong, in a run that was clean */
  const victim = mset.map((s) => drive(ARR.get(s.id), {})).filter(Boolean);
  const logMut = (what, role, edit, re) => {
    let hit = 0, tried = 0;
    for (const r of victim) {
      const e = r.entries.find((x) => x.notes.some((n) => n[1] === role)); if (!e) continue;
      const i = e.notes.findIndex((n) => n[1] === role), keep = e.notes[i];
      const ed = edit(keep.slice(), r, e); tried++;
      if (ed == null) e.notes.splice(i, 1); else e.notes[i] = ed;
      r.unlogged = []; attribute(r);
      if (checkRun(r, {}, "mutant").some((f) => re.test(f.kind))) hit++;
      if (ed == null) e.notes.splice(i, 0, keep); else e.notes[i] = keep;
      r.unlogged = []; attribute(r);
      if (tried >= 12) break;
    }
    check(`log: ${what} -> the check fails`, tried > 0 && hit === tried, `${hit} of ${tried} changed runs caught`);
  };
  logMut("a pedal a semitone up", "pedal", (n) => { n[0] += 1; return n; }, /^(belongs|unlogged)$/);
  logMut("a pedal said to last two bars", "pedal", (n, r) => { n[3] = r.a.bpb * 2; return n; }, /^(belongs|truth)$/);
  logMut("a lament step moved to a fourth above the root", "key", (n) => { n[0] += 4; return n; }, /^(belongs|unlogged)$/);
  logMut("a chord tone a semitone up", "chord", (n) => { n[0] += 1; return n; }, /^(belongs|unlogged)$/);
  logMut("a chord tone said to start a beat later than it sounds", "chord", (n) => { n[2] += 1; return n; }, /^truth$/);
  logMut("a doubled fifth two octaves up, into the tune", "open", (n) => { n[0] += 24; return n; }, /^(belongs|unlogged)$/);
  logMut("an answer an octave or two under its instrument", "answer", (n) => { n[0] -= 24; return n; }, /^(belongs|range|unlogged)$/);
  logMut("an added ninth turned into a minor ninth", "color", (n) => { n[0] -= 1; return n; }, /^(belongs|unlogged)$/);
  logMut("a note dropped from the log (it still sounds)", "chord", () => null, /^unlogged$/);
}

console.log("\n" + modeLine());
console.log(`\n${pass} PASS, ${failN} FAIL   (${((Date.now() - T0) / 1000).toFixed(0)} s)`);
rmSync(OUT, { recursive: true, force: true });
process.exit(failN ? 1 : 0);
