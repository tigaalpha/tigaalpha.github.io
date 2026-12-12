#!/usr/bin/env node
/* build-band-samples.mjs — a ONE-TIME dev tool (needs the network). It fetches a few General MIDI instruments from the
   pre-rendered FluidR3_GM soundfont published by gleitz/midi-js-soundfonts, keeps only every STRIDE-th note inside a useful range
   (the sampler in band-samples.ts bends the nearest kept note by at most one semitone), and writes them as plain MP3 files into
   public/band-samples/<instrument>/<midi>.mp3 together with manifest.json and CREDITS.md. The app serves them from its own host;
   nothing is fetched from a third party at run time.

     node scripts/build-band-samples.mjs            (writes public/band-samples/)

   LICENCE: the soundfont is "Released under Creative Commons Attribution 3.0" according to the repository the files come from
   (https://github.com/gleitz/midi-js-soundfonts, FluidR3_GM, generated from FluidR3_GM.sf2). Attribution is required, so CREDITS.md
   is written next to the files and the app's credits line names it (see band-samples.ts `BAND_SAMPLES_CREDIT`).
   MP3, not OGG: Safari / iOS cannot decode Ogg Vorbis through decodeAudioData.

   2026-12-04: two additions. (1) acoustic_grand_piano, the PLAYER's own piano tone (piano-voice.ts), from the same font and the same
   repository. (2) drum_kit: the font's standard drum kit as one-shots. The melodic repository above does not render the percussion
   bank, so the one-shots come from surikov/webaudiofontdata (sound/128<key>_0_FluidR3_GM_sf2_file.js: the same FluidR3_GM.sf2, one
   file per General MIDI drum key, MP3 inside). FluidR3 is by Frank Wen and MIT-licensed; both repositories redistribute it with
   attribution. The manifest marks the kit `unpitched` (the pitch checks of verify-band-samples.mjs do not apply to a drum).

     node scripts/build-band-samples.mjs --only=acoustic_grand_piano,drum_kit    (adds or refreshes only these, keeps the rest)

   2026-12-12: the REAL STRINGS (and a recorded horn, oboe, harp and brass). The General MIDI string ensemble, pizzicato, brass, harp
   and flute are retired; their places are taken by sets cut from VSCO-2 Community Edition (CC0), several of them LAYERED from the
   cello, viola and violin sections. They are built from scripts/band-sample-cuts.json, the cut list: per set and note, which source
   recordings play it, at which playback ratio, with which weight (see "the layered sets" below).

     VSCO_SRC=<a copy of the VSCO-2 CE tree> node scripts/build-band-samples.mjs --only=strings_ens,strings_trem     (needs ffmpeg)
     node scripts/build-band-samples.mjs --only=strings_ens --out=/tmp/x --check    (build somewhere else and compare with the shipped files)
     node scripts/build-band-samples.mjs --manifest    (build nothing: write manifest.json and CREDITS.md again from what is in the pack) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACK = path.join(ROOT, "public", "band-samples");
/* --out=<dir>: write somewhere else (to look at a build before it replaces the shipped files); the manifest it starts from and the
   instruments a new set is levelled against are still read from the shipped pack.
   VSCO_CACHE=<dir>: keep the downloaded source recordings there (<dir>/<sfz name>/<file>) and reuse them on the next run. */
const OUT = path.resolve((process.argv.find((a) => a.startsWith("--out=")) || "").slice(6) || PACK);
const CACHE = process.env.VSCO_CACHE ? path.resolve(process.env.VSCO_CACHE) : "";
const BASE = "https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/";
const STRIDE = 3;
// instrument file name -> [lowest, highest] MIDI note kept
const SET = {
  acoustic_bass: [28, 55],
  electric_bass_finger: [28, 55],
  electric_piano_1: [48, 84],
  acoustic_guitar_nylon: [40, 76],
  acoustic_grand_piano: [36, 108],
};
/* General MIDI drum keys kept from the standard kit: kick, side stick, snare, clap, low / mid / high tom, closed and open hat, crash, ride, tambourine */
const DRUM_BASE = "https://raw.githubusercontent.com/surikov/webaudiofontdata/master/sound/";
const DRUMS = [36, 37, 38, 39, 41, 45, 48, 42, 46, 49, 51, 54];
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const MANIFEST_ONLY = process.argv.includes("--manifest"), CHECK = process.argv.includes("--check");
const want = (n) => !MANIFEST_ONLY && (!ONLY.length || ONLY.includes(n));
/* fetch, and when this machine reaches the network only through a proxy that node's fetch does not use, curl */
async function getText(url) {
  try { const res = await fetch(url); if (res.ok) return await res.text(); } catch (e) { /* fall through to curl */ }
  return execFileSync("curl", ["-sS", "-f", "-L", "-m", "180", url], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
}
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = (n) => { const m = /^([A-G])([b#]?)(-?\d)$/.exec(n); if (!m) return -1; return (+m[3] + 1) * 12 + NAMES[m[1]] + (m[2] === "b" ? -1 : m[2] === "#" ? 1 : 0); };

/* ── the tools of the sustained sets (see "the three SUSTAINED sets" below: where a recording speaks, its level held, one level for all) ── */
const SPEAK_DB = -6, LEVEL_UP = 7, LEVEL_DOWN = 6;
const SR = 44100;
const retune = (x, cents) => { if (!cents) return x; const r = Math.pow(2, cents / 1200), n = Math.floor((x.length - 1) / r), o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * r, i0 = Math.floor(p), f = p - i0; o[i] = x[i0] * (1 - f) + x[i0 + 1] * f; } return o; };
const decode = (file) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 256 * 1024 * 1024 }); return new Float32Array(b.buffer, b.byteOffset, Math.floor(b.byteLength / 4)).slice(); };
const onsetOf = (x) => { let pk = 0; const n = Math.min(x.length, SR * 2); for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(x[i])); for (let i = 0; i < n; i++) if (Math.abs(x[i]) > 0.02 * pk) return Math.max(0, i - Math.round(SR * 0.003)); return 0; };
const rmsOf = (x, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.floor(a)); i < Math.min(b, x.length); i++) { s += x[i] * x[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
const peakOf = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
function refLevel(inst, kind) {   // the median level of an instrument already in the pack (the same measure the new files are set to)
  const dir = path.join(PACK, inst), vals = [];
  for (const f of fs.readdirSync(dir)) { const x = decode(path.join(dir, f)), o = onsetOf(x); vals.push(kind === "rms" ? rmsOf(x, o + SR * 0.3, o + SR * 1.3) : peakOf(x)); }
  return med(vals);
}
/* a running mean of x^2 over `win` samples, centred, as a level (prefix sums: one pass) */
function levelCurve(x, win) {
  const n = x.length, ps = new Float64Array(n + 1), out = new Float32Array(n), h = Math.floor(win / 2);
  for (let i = 0; i < n; i++) ps[i + 1] = ps[i] + x[i] * x[i];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - h), b = Math.min(n, i + h); out[i] = Math.sqrt((ps[b] - ps[a]) / Math.max(1, b - a)); }
  return out;
}
/* One sustained recording -> the part of it the band plays (see the note above). `x` starts at the recording's own onset.
   Returns the samples (before the final gain and the fade-out) and what was measured on the way. */
function shapeSustain(x, secs, speakDb = SPEAK_DB) {
  /* the loudest second of what could be kept: the level every part of the note is brought to */
  let loud = 0; const span = Math.min(x.length, Math.round((secs + 2.5) * SR));
  { const ps = new Float64Array(span + 1); for (let i = 0; i < span; i++) ps[i + 1] = ps[i] + x[i] * x[i]; const w = Math.min(SR, span); for (let a = 0; a + w <= span; a += Math.round(SR * 0.05)) loud = Math.max(loud, Math.sqrt((ps[a + w] - ps[a]) / w)); }
  /* where it speaks: the 20 ms level reaches SPEAK_DB under that and does not fall 3 dB back below the mark during the next 0.12 s */
  const e20 = levelCurve(x.subarray(0, span), Math.round(SR * 0.02)), th = loud * Math.pow(10, speakDb / 20), keep = Math.round(SR * 0.12);
  let speak = 0;
  for (let i = 0; i + keep < span; i += 22) { if (e20[i] < th) continue; let ok = true; for (let k = i; k < i + keep; k += 44) if (e20[k] < th * 0.708) { ok = false; break; } if (ok) { speak = i; break; } }
  let cut = Math.max(0, speak - Math.round(SR * 0.008));
  for (let i = cut; i > Math.max(0, cut - 400); i--) if ((x[i] >= 0) !== (x[i + 1] >= 0)) { cut = i + 1; break; }   // a zero crossing just before it
  const y = x.slice(cut, Math.min(x.length, cut + Math.round(secs * SR)));
  /* hold the level: gain = loudest second / the note's own 250 ms level, limited, and smoothed over 120 ms so it cannot follow the vibrato */
  const e250 = levelCurve(y, Math.round(SR * 0.25)), g = new Float32Array(y.length), up = Math.pow(10, LEVEL_UP / 20), dn = Math.pow(10, -LEVEL_DOWN / 20);
  for (let i = 0; i < y.length; i++) g[i] = Math.min(up, Math.max(dn, loud / Math.max(1e-7, e250[i])));
  const gs = levelCurve(g, Math.round(SR * 0.12));   // (an RMS mean of the gain curve: smooth, and never under its smallest value)
  const fin = Math.round(SR * 0.008);
  for (let i = 0; i < y.length; i++) y[i] *= gs[i] * (i < fin ? 0.5 - 0.5 * Math.cos(Math.PI * i / fin) : 1);
  return { y, speakMs: 1000 * cut / SR, loud, cut };
}
/* one shaped, levelled recording -> an MP3 (a 0.35 s fade at its end; the first 44 samples faded in unless the shaping already did) */
function writeMp3(x, gain, mp3, kbps, fadeIn, tmpDir) {
  const fade = Math.round(SR * 0.35), out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) out[i] = x[i] * gain * (i > x.length - fade ? (x.length - i) / fade : 1) * (fadeIn && i < 44 ? i / 44 : 1);
  const raw = path.join(tmpDir, "o.f32"); fs.writeFileSync(raw, Buffer.from(out.buffer));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", raw, "-c:a", "libmp3lame", "-b:a", kbps + "k", mp3]);
  return fs.statSync(mp3).size;
}
/* a sustained recording, from its own onset: shaped, set to `rmsDb` over its body, written. Returns [bytes, ms of the source in front of the kept part] */
function writeSustain(x, secs, rmsDb, mp3, kbps, tmpDir) {
  const sh = shapeSustain(x, secs), lvl = rmsOf(sh.y, SR * 0.05, sh.y.length - SR * 0.4);
  const g = Math.min(Math.pow(10, rmsDb / 20) / Math.max(1e-6, lvl), 0.98 / Math.max(1e-6, peakOf(sh.y)));
  return [writeMp3(sh.y, g, mp3, kbps, false, tmpDir), Math.round(sh.speakMs)];
}
/* 2026-12-11 · a sustained set of the soundfont can be shaped the same way (name -> { secs, rms, kbps }). The two that were, the
   font's string ensemble and its flute, are retired since 2026-12-12 (recordings of players take their place), so the table is empty. */
const SF_SUSTAIN = {};
fs.mkdirSync(OUT, { recursive: true });
const manifest = { source: "FluidR3_GM via gleitz/midi-js-soundfonts, CC BY 3.0", stride: STRIDE, instruments: {} };
/* the manifest starts from the shipped one, always: a run rebuilds the sets it is asked for and keeps the rest. (Until 2026-12-12 a run
   without --only started from nothing and wrote a manifest without the recorded sets, which are only built when they are named.) */
try { Object.assign(manifest.instruments, JSON.parse(fs.readFileSync(path.join(PACK, "manifest.json"), "utf8")).instruments); } catch (e) { /* no manifest yet */ }
let total = 0;
for (const [inst, [lo, hi]] of Object.entries(SET)) {
  if (!want(inst)) continue;
  const url = BASE + inst + "-mp3.js";
  const text = await getText(url);
  const re = /"([A-G][b#]?-?\d)"\s*:\s*"data:audio\/mp3;base64,([^"]+)"/g;
  const all = []; let m;
  while ((m = re.exec(text))) all.push([midiOf(m[1]), m[2]]);
  all.sort((a, b) => a[0] - b[0]);
  const dir = path.join(OUT, inst); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const kept = []; let bytes = 0; const sus = SF_SUSTAIN[inst], speaks = [];
  const tmpSf = sus ? fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "sf-")) : "";
  for (const [mid, b64] of all) {
    if (mid < lo || mid > hi || (mid - lo) % STRIDE !== 0) continue;
    const buf = Buffer.from(b64, "base64"), mp3 = path.join(dir, mid + ".mp3");
    if (sus) {
      const src = path.join(tmpSf, "in.mp3"); fs.writeFileSync(src, buf);
      const x = decode(src), [n, ms] = writeSustain(x.subarray(onsetOf(x)), sus.secs, sus.rms, mp3, sus.kbps, tmpSf);
      kept.push(mid); bytes += n; speaks.push(ms);
    } else { fs.writeFileSync(mp3, buf); kept.push(mid); bytes += buf.length; }
  }
  if (tmpSf) fs.rmSync(tmpSf, { recursive: true, force: true });
  manifest.instruments[inst] = { notes: kept, bytes, ...(sus ? { rms: sus.rms, speakMs: [med(speaks), Math.max(...speaks)] } : {}) };
  total += bytes;
  console.log(inst.padEnd(24), String(all.length).padStart(3), "notes in the font,", String(kept.length).padStart(2), "kept,", (bytes / 1024).toFixed(0).padStart(5), "KB");
}
if (want("drum_kit")) {
  const dir = path.join(OUT, "drum_kit"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const kept = []; let bytes = 0;
  for (const key of DRUMS) {
    const text = await getText(DRUM_BASE + "128" + key + "_0_FluidR3_GM_sf2_file.js");
    const m = /file\s*:\s*'([^']+)'/.exec(text);
    if (!m) { console.error("FAILED drum", key); process.exit(1); }
    const buf = Buffer.from(m[1], "base64"); fs.writeFileSync(path.join(dir, key + ".mp3"), buf); kept.push(key); bytes += buf.length;
  }
  kept.sort((a, b) => a - b);
  manifest.instruments.drum_kit = { notes: kept, bytes, unpitched: true };
  total += bytes;
  console.log("drum_kit".padEnd(24), String(kept.length).padStart(3), "one-shots kept,", (bytes / 1024).toFixed(0).padStart(5), "KB");
}
/* ── 2026-12-10 · real recordings: VSCO-2 Community Edition (Versilian Studios, CC0 1.0: no attribution required, credited anyway) ──
   The soundfont above is one static, vibrato-less loop per note. These are recordings of players: a cello and a violin SECTION bowing a
   sustained note with vibrato, a flute with vibrato, a glockenspiel, and timpani hits in two round-robin takes. They are what the mood
   devices of play-along-band.ts play (swells, the low cello line, the sparkle, the roll into a release). The .sfz files of the SFZ branch
   name the samples and their pitches; each WAV is decoded with ffmpeg, cut, levelled, faded out at `secs` and written as a mono MP3.
     node scripts/build-band-samples.mjs --only=flute_vib,glockenspiel,timpani,timpani_rr   (needs ffmpeg)
   (2026-12-12: the two separate string sections that were built here, cello_section and violin_section, are retired: the same
   recordings live on inside the layered string sets below, with the violas between them.)

   2026-12-11 · the three SUSTAINED sets (`sustain`) are built differently, after they were measured in the band (the table of
   scripts/verify-band-sampled.mjs): the files of the soft layer were levelled on their seconds 0.3-1.3 while the players were still
   growing into the note (the violins reach 6 dB under their loudest second only after 0.7-1.9 s, median 1.2 s; the cellos after
   0.1-1.4 s), so a short note was played from the quietest part of the file and a long one ran 5-13 dB over the level it was set to.
     layer   the LOUD dynamic layer of the two string sections (cellos `_v3_1`, violins `_v2`): it speaks sooner (cellos 25-175 ms,
             violins 85-660 ms to the same mark), holds its level and sits further over the room's noise. The band's own low-pass
             decides how bright it is played (play-along-band.ts section()).
     speak   the file starts where the recording SPEAKS: the first moment its 20 ms level is within SPEAK_DB of its loudest second and
             stays there for 0.12 s, less 8 ms, with an 8 ms fade-in. The bow's slow start in front of that point is not shipped; the
             band's own attack shapes the note.
     level   the level is then HELD: a gain that follows the recording's own 250 ms level (vibrato is faster and passes untouched)
             and brings every part of the note to the level of its loudest second, by at most LEVEL_UP dB up and LEVEL_DOWN dB down.
             The heard level of a note no longer depends on how long it is held.
     rms     every file is set to the same RMS over its whole body (`rms` dBFS, written into the manifest), whatever its pitch.
   The manifest gets what was measured for each set (`rms`; `speakMs`: how far into the source recording the kept part begins, median and
   largest), so a later reader does not have to decode the files to know. */
const VSCO = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/";
/* the level the struck sets are set to: the median peak of the soundfont harp's files, which they were levelled against while that
   set was in the pack (measured 2026-12-12, before it was retired, with refLevel("orchestral_harp", "peak")) */
const HARP_PEAK = 0.12897;
const VSCO_SET = {
  flute_vib:      { sfz: "FluteSusVib",     pick: /_v1_1\.wav$/i, secs: 4.5, kbps: 64, sustain: { rms: -20 }, bend: 2.5 },
  glockenspiel:   { sfz: "Glockenspiel",    pick: /\.wav$/i,      secs: 3.2, kbps: 80, level: { peak: HARP_PEAK }, bend: 4, shift: 12, struck: true },
  timpani:        { sfz: "Timpani",         pick: /_v3_rr1_/i,    secs: 3.0, kbps: 64, level: { peak: HARP_PEAK }, bend: 3, tune: -50, struck: true },
  timpani_rr:     { sfz: "Timpani",         pick: /_v3_rr2_/i,    secs: 3.0, kbps: 64, level: { peak: HARP_PEAK }, bend: 3, tune: -50, struck: true },
};
/* MEASURED, not assumed (a Goertzel scan of every file): the glockenspiel SOUNDS an octave above the key its .sfz maps it to (its strongest
   partial sits 1,210 cents over the nominal pitch in all six files: the instrument is written an octave or two under its sound), so it is filed
   an octave up (`shift`); the timpani's principal tone is 40-80 cents sharp of the key it is mapped to, so it is retuned by `tune` cents.
   `struck`: bars and drum heads have partials no harmonic series has (a timpani's second partial is a fifth up and almost as loud), so
   scripts/verify-band-samples.mjs checks their pitch on the spectrum instead of by autocorrelation. */
const vscoWanted = Object.keys(VSCO_SET).filter((n) => ONLY.includes(n));
if (vscoWanted.length) {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "vsco-"));
  for (const name of vscoWanted) {
    const spec = VSCO_SET[name];
    const sfz = execFileSync("curl", ["-sS", "-f", "-L", "-m", "60", VSCO + spec.sfz + ".sfz"]).toString("utf8").replace(/\r/g, "");
    const base = (/default_path=(.*)/.exec(sfz) || [, ""])[1].trim().replace(/\\/g, "/");
    const regions = sfz.split("<region>").slice(1).map((r) => ({ sample: ((/sample=(.*)/.exec(r) || [])[1] || "").trim(), key: +((/pitch_keycenter=(\d+)/.exec(r) || [])[1]) })).filter((r) => r.sample && r.key && spec.pick.test(r.sample));
    const target = spec.sustain ? 0 : spec.level.peak || refLevel(spec.level.peakLike, "peak");
    const dir = path.join(OUT, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const kept = []; let bytes = 0; const speaks = [];
    for (const r of regions) {
      const key = r.key + (spec.shift || 0);
      if (kept.includes(key)) continue;
      const wav = CACHE ? path.join(CACHE, spec.sfz, r.sample) : path.join(tmp, "in.wav");
      const url = VSCO + (base + r.sample).split("/").map(encodeURIComponent).join("/");
      if (!CACHE || !fs.existsSync(wav) || fs.statSync(wav).size < 1000) { fs.mkdirSync(path.dirname(wav), { recursive: true }); execFileSync("curl", ["-sS", "-f", "-L", "-m", "180", "-o", wav, url]); }
      let x = retune(decode(wav), spec.tune || 0); const o = onsetOf(x), mp3 = path.join(dir, key + ".mp3");
      if (spec.sustain) { const [n, ms] = writeSustain(x.subarray(o), spec.secs, spec.sustain.rms, mp3, spec.kbps, tmp); bytes += n; speaks.push(ms); }
      else { x = x.subarray(o, Math.min(x.length, o + Math.round(spec.secs * SR))); bytes += writeMp3(x, Math.min(target / Math.max(1e-6, peakOf(x)), 0.98 / Math.max(1e-6, peakOf(x))), mp3, spec.kbps, true, tmp); }
      kept.push(key);
    }
    kept.sort((a, b) => a - b);
    manifest.instruments[name] = { notes: kept, bytes, bend: spec.bend, source: "VSCO-2-CE, CC0 1.0", ...(spec.struck ? { struck: true } : {}), ...(spec.sustain ? { rms: spec.sustain.rms, speakMs: [med(speaks), Math.max(...speaks)] } : {}) };
    total += bytes;
    console.log(name.padEnd(24), String(kept.length).padStart(3), "recorded notes,", (bytes / 1024).toFixed(0).padStart(5), "KB");
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}
/* ── 2026-12-12 · the LAYERED sets: real strings for every string voice of the band, and a recorded horn, oboe, harp and brass ──
   (owner: "use REAL string sounds, not synthesised synthesizer sounds"). The source is VSCO-2 Community Edition again (CC0 1.0).
   What is new against the sets above: a note may be LAYERED from several sections playing the same pitch (cellos + violas + violins,
   crossed over by register), each layer cut where IT speaks and brought to the same level before it is weighted and summed; a
   section that was not recorded at that pitch is resampled from its nearest recording (2 semitones at most; 3 in a few notes of the
   tremolo and the brass, where the loud layer does not exist); and every source file is retuned by the cents it MEASURED off its
   nominal pitch, the finished note measured once more and built again when that reading was firm.
   All of those decisions are data: scripts/band-sample-cuts.json, the CUT LIST. Per set: its `kind` ("sustain": each layer shaped
   as the sustained sets above, the sum set to `rms` dBFS over its body, a 0.35 s fade-out; "short": pizzicato, spiccato, staccato
   brass, harp: each layer cut where its 10 ms level comes within 12 dB of its largest, less 6 ms, the sum set to `rms250` dBFS over
   its first 250 ms, a 0.25 s fade-out), its length `secs` and bitrate; per note its `layers`: `src` (the recording's path inside
   the VSCO-2 CE tree, branch SFZ), `playbackRatio` (the resampling that moves it to the note's pitch and takes out what it measured
   off) and `weight`. The other numbers of the list (trimMsOfSource, layerGainDb, gainDb, bytes) are what the build that made the
   shipped files measured; --check holds a rebuild against them and against the shipped files themselves.
   The sources: VSCO_SRC=<dir> (a copy of the tree: <dir>/Strings/Cello Section/...), else each file is fetched from the repository
   (and kept in VSCO_CACHE/<path> when that is set).
     strings_ens                    the layered ensemble: the pad, the bed, the pedal, the counter-line, the cello answer, the practice hold
     strings_reg                    the same pad read the other way, ONE section per note by register (band-samples.ts STRING_SET chooses)
     strings_trem                   a tremolo the players bowed: the pad of the tense, dramatic and mysterious characters
     strings_pizz, strings_pizz_rr  pizzicato, two takes played in turn
     horn_sus, oboe_vib, harp_real, brass_stab     the horn pad and answer, the oboe line, the harp, the Fever stabs
     strings_soft, strings_low, strings_spic, strings_spic_rr, violin_solo     in the cut list and buildable; no part of the band books
                                    them yet and they are not shipped */
const CUTS = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "band-sample-cuts.json"), "utf8"));
const SHORT_SPEAK_DB = -12;
/* a recording played at `ratio` times its speed (pitch and length move together, as a sampler's playbackRate does), by ffmpeg's resampler */
function decodeAt(file, ratio) {
  const af = Math.abs(ratio - 1) > 1e-6 ? ["-af", `asetrate=${(SR * ratio).toFixed(3)},aresample=${SR}:resampler=soxr:precision=28`] : [];
  const args = ["-v", "error", "-i", file, "-ar", String(SR), ...af, "-ac", "1", "-f", "f32le", "-"];
  let b;
  try { b = execFileSync("ffmpeg", args, { maxBuffer: 512 * 1024 * 1024 }); }
  catch (e) { b = execFileSync("ffmpeg", args.map((a) => a.replace(":resampler=soxr:precision=28", "")), { maxBuffer: 512 * 1024 * 1024 }); }   // (an ffmpeg without soxr: its own resampler)
  return new Float32Array(b.buffer, b.byteOffset, Math.floor(b.byteLength / 4)).slice();
}
/* (the Xing / LAME frame is kept and no ID3 tag is written, so a decoder knows the encoder's delay and the sound starts at sample 0) */
function encodeMp3(x, mp3, kbps) {
  const raw = mp3 + ".f32"; fs.writeFileSync(raw, Buffer.from(x.buffer, x.byteOffset, x.byteLength));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", raw, "-c:a", "libmp3lame", "-b:a", kbps + "k", "-id3v2_version", "0", mp3]);
  fs.unlinkSync(raw);
  return fs.statSync(mp3).size;
}
const cutWanted = Object.keys(CUTS).filter((n) => !MANIFEST_ONLY && ONLY.includes(n));
let checkBad = 0;
if (cutWanted.length) {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "cuts-"));
  const srcFile = (rel) => {
    if (process.env.VSCO_SRC) return path.join(path.resolve(process.env.VSCO_SRC), rel);
    const f = CACHE ? path.join(CACHE, rel) : path.join(tmp, "src", rel);
    if (!fs.existsSync(f) || fs.statSync(f).size < 1000) { fs.mkdirSync(path.dirname(f), { recursive: true }); execFileSync("curl", ["-sS", "-f", "-L", "-m", "240", "--retry", "2", "-o", f, VSCO + rel.split("/").map(encodeURIComponent).join("/")]); }
    return f;
  };
  for (const name of cutWanted) {
    const S = CUTS[name], short = S.kind === "short", N = Math.round(S.secs * SR), dir = path.join(OUT, name);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const kept = []; let bytes = 0, trimDrift = 0, gainDrift = 0, fileDrift = -Infinity, lenDrift = 0, same = 0;
    for (const nt of S.notes) {
      const sum = new Float32Array(N); let len = 0;
      for (const l of nt.layers) {
        const x = decodeAt(srcFile(l.src), l.playbackRatio), o = onsetOf(x);
        let y, trim, lvl;
        if (short) {
          /* a short note starts where IT speaks: the first moment its 10 ms level is within SHORT_SPEAK_DB of its largest, less 6 ms, with
             a 3 ms fade-in (a section's spiccato takes 14-57 ms from the first trace of the bows to come within 10 dB of its level) */
          const e = levelCurve(x.subarray(o, Math.min(x.length, o + SR)), Math.round(SR * 0.01)); let pk = 0; for (let i = 0; i < e.length; i++) pk = Math.max(pk, e[i]);
          let spk = 0; for (let i = 0; i < e.length; i++) if (e[i] >= pk * Math.pow(10, SHORT_SPEAK_DB / 20)) { spk = i; break; }
          trim = o + Math.max(0, spk - Math.round(SR * 0.006));
          y = x.slice(trim, Math.min(x.length, trim + N)); const fi = Math.round(SR * 0.003); for (let i = 0; i < Math.min(fi, y.length); i++) y[i] *= i / fi;
          lvl = rmsOf(y, 0, SR * 0.25);
        } else { const sh = shapeSustain(x.subarray(o), S.secs, S.speakDb == null ? SPEAK_DB : S.speakDb); y = sh.y; trim = o + sh.cut; lvl = rmsOf(y, SR * 0.05, y.length - SR * 0.4); }
        /* a layer that ends before the set's length ends with its own 0.3 s fade, so nothing stops inside the sum */
        if (y.length < N) { const f = Math.min(y.length, Math.round(SR * 0.3)); for (let i = y.length - f; i < y.length; i++) y[i] *= (y.length - i) / f; }
        const g = l.weight / Math.max(1e-7, lvl);
        for (let i = 0; i < y.length; i++) sum[i] += y[i] * g;
        len = Math.max(len, y.length);
        trimDrift = Math.max(trimDrift, Math.abs(1000 * trim / SR * l.playbackRatio - l.trimMsOfSource));
      }
      const out = sum.subarray(0, len);
      const lvl = short ? rmsOf(out, 0, SR * 0.25) : rmsOf(out, SR * 0.05, out.length - SR * 0.4);
      const wantLvl = Math.pow(10, (short ? S.manifest.rms250 : S.manifest.rms) / 20), g = Math.min(wantLvl / Math.max(1e-7, lvl), 0.98 / Math.max(1e-7, peakOf(out)));
      const fade = Math.min(out.length, Math.round(SR * (short ? 0.25 : 0.35)));
      for (let i = 0; i < out.length; i++) out[i] *= g * (i > out.length - fade ? (out.length - i) / fade : 1);
      gainDrift = Math.max(gainDrift, Math.abs(20 * Math.log10(g) - nt.gainDb));
      const mp3 = path.join(dir, nt.note + ".mp3");
      bytes += encodeMp3(Float32Array.from(out), mp3, S.kbps); kept.push(nt.note);
      /* --check: the rebuilt note against the shipped file, both decoded: the same length, and their difference far under the note */
      const shipped = path.join(PACK, name, nt.note + ".mp3");
      if (CHECK && OUT !== PACK && fs.existsSync(shipped)) {
        const a = decode(mp3), b = decode(shipped), n = Math.min(a.length, b.length); let d = 0, e = 0;
        for (let i = 0; i < n; i++) { d += (a[i] - b[i]) * (a[i] - b[i]); e += b[i] * b[i]; }
        fileDrift = Math.max(fileDrift, 10 * Math.log10(Math.max(1e-12, d) / Math.max(1e-12, e))); lenDrift = Math.max(lenDrift, Math.abs(a.length - b.length) / SR * 1000);
        if (fs.readFileSync(mp3).equals(fs.readFileSync(shipped))) same++;
      }
    }
    manifest.instruments[name] = { ...S.manifest, notes: kept, bytes };
    total += bytes;
    console.log(name.padEnd(24), String(kept.length).padStart(3), "notes from the cut list,", (bytes / 1024).toFixed(0).padStart(5), "KB   against the cut list: trim within", trimDrift.toFixed(2), "ms, gain within", gainDrift.toFixed(3), "dB, bytes", bytes === S.manifest.bytes ? "the same" : bytes + " (the list: " + S.manifest.bytes + ")");
    if (CHECK && OUT !== PACK) {
      const ok = trimDrift <= 0.5 && gainDrift <= 0.05 && fileDrift <= -30 && lenDrift <= 1;
      if (!ok) checkBad++;
      console.log((ok ? "PASS " : "FAIL ") + name + ": the rebuild is the shipped set (" + same + " of " + kept.length + " files byte for byte; the largest difference of a rebuilt note from its shipped file is " + fileDrift.toFixed(1) + " dB against the note, wanted -30 or less; length within " + lenDrift.toFixed(2) + " ms)");
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}
/* --manifest: nothing is built; a set of the cut list whose files are in the pack takes its entry from the list (its bytes from the files) */
if (MANIFEST_ONLY) for (const [name, S] of Object.entries(CUTS)) {
  const dir = path.join(OUT, name); if (!fs.existsSync(dir)) continue;
  const have = S.manifest.notes.filter((n) => fs.existsSync(path.join(dir, n + ".mp3")));
  if (have.length !== S.manifest.notes.length) { console.error("FAILED: " + name + " is in the pack without all the notes of the cut list"); process.exit(1); }
  manifest.instruments[name] = { ...S.manifest, bytes: have.reduce((s, n) => s + fs.statSync(path.join(dir, n + ".mp3")).size, 0) };
}
/* an entry whose set is gone from the pack, or that no table here knows any more (a retired set), leaves the manifest; when the build
   goes somewhere else (--out) an entry it did not build is kept as it is */
const KNOWN = new Set([...Object.keys(SET), "drum_kit", ...Object.keys(VSCO_SET), ...Object.keys(CUTS)]);
for (const name of Object.keys(manifest.instruments)) {
  const gone = OUT === PACK && !fs.existsSync(path.join(OUT, name));
  if (gone || !KNOWN.has(name)) { delete manifest.instruments[name]; console.log("left out of the manifest:", name, gone ? "(no files in the pack)" : "(retired: no table builds it)"); }
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest));
fs.writeFileSync(path.join(OUT, "CREDITS.md"), `# Band samples

## Soundfont instruments (${Object.keys(SET).filter((n) => n !== "acoustic_grand_piano").join(", ")})

The basses, the electric piano and the nylon guitar of the Play Along backing band come from the **FluidR3_GM** General MIDI
soundfont, as pre-rendered by [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (generated from FluidR3_GM.sf2).
That repository states: "Released under Creative Commons Attribution 3.0 license" (https://creativecommons.org/licenses/by/3.0/us/).

Only every ${STRIDE}rd note of each instrument is kept (see manifest.json); the files are the files as published.
Attribution: FluidR3_GM soundfont, via gleitz/midi-js-soundfonts, CC BY 3.0.
(Until 2026-12-12 the band's strings, pizzicato, brass, harp and flute were patches of this soundfont as well. They are retired:
recordings of players, below, take their place.)

## The player's piano (acoustic_grand_piano)

The same soundfont, the same repository and the same licence as above (every 3rd note from C2 to C8).

## Drum kit (drum_kit)

One-shots of the standard drum kit of the same **FluidR3_GM** soundfont (kick, side stick, snare, clap, three toms, closed and open
hi-hat, crash, ride, tambourine; the file name is the General MIDI drum key). The repository above does not render the percussion
bank, so these files come from [surikov/webaudiofontdata](https://github.com/surikov/webaudiofontdata)
(\`sound/128<key>_0_FluidR3_GM_sf2_file.js\`, MP3 data taken out unchanged), which names the FluidR3 licence as its source.
FluidR3 is by Frank Wen (copyright 2000-2002, 2008) and was released under the MIT licence; it is credited here under the same
attribution as the instruments above.
Attribution: FluidR3_GM soundfont by Frank Wen, via surikov/webaudiofontdata.

## Recorded orchestra (${[...Object.keys(CUTS), ...Object.keys(VSCO_SET)].filter((n) => manifest.instruments[n]).join(", ")})

Recordings of real players from **VSCO-2 Community Edition** (Versilian Studios Chamber Orchestra 2: Community Edition), recorded by
Sam Gossner and Simon Dalzell, sample cutting by Elan Hickler / Soundemote: https://github.com/sgossner/VSCO-2-CE (branch SFZ).
Licence: **CC0 1.0 Universal** (the LICENSE file of that repository): no attribution is required; it is given here all the same.
The files were processed (scripts/build-band-samples.mjs) and encoded as mono MP3.

The strings (strings_ens, strings_reg, strings_trem, strings_pizz, strings_pizz_rr), the horn, the oboe, the harp and the brass
(horn_sus, oboe_vib, harp_real, brass_stab), 2026-12-12: the loud dynamic layer of the violin, viola and cello sections (sustained
with vibrato, tremolo, pizzicato in two round-robin takes), of the French horn, the oboe, the harp, and of trumpet, horn and tenor
trombone playing staccato. Each recording is cut where it speaks, a sustained one has its level held even over the length of the
note, and it is retuned by the cents it measured off its nominal pitch. The string sets and the brass are LAYERED: a note is several
sections playing the same pitch, crossed over by register (strings_reg: one section per note); a section that was not recorded at a
pitch is resampled from its nearest recording, by 2 semitones at most (3 in a few notes of the tremolo and the brass). Every note
of a set is set to the same level and shortened with a fade. Which recording plays which note, at which ratio and weight, is
scripts/band-sample-cuts.json.

The flute: cut where the recording speaks (the slow start of the breath is left out), the level held even over the length of the
note, every note set to the same level, shortened with a fade. The glockenspiel and the timpani (its loud layer, two round-robin
takes): cut at their onset, levelled, shortened with a fade; the glockenspiel is filed an octave above the key it is mapped to
(where it sounds) and the timpani retuned by 50 cents.
`);
console.log("total", (total / 1024 / 1024).toFixed(2), "MB built ->", OUT, "   the pack:", Object.keys(manifest.instruments).length, "instruments,", (Object.values(manifest.instruments).reduce((a, x) => a + (x.bytes || 0), 0) / 1024 / 1024).toFixed(2), "MB");
if (checkBad) process.exit(1);
