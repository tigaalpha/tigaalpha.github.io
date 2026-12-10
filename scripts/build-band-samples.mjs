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

     node scripts/build-band-samples.mjs --only=acoustic_grand_piano,drum_kit    (adds or refreshes only these, keeps the rest) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "band-samples");
const BASE = "https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/";
const STRIDE = 3;
// instrument file name -> [lowest, highest] MIDI note kept
const SET = {
  acoustic_bass: [28, 55],
  electric_bass_finger: [28, 55],
  string_ensemble_1: [48, 84],
  electric_piano_1: [48, 84],
  acoustic_guitar_nylon: [40, 76],
  brass_section: [48, 79],
  flute: [60, 93],
  orchestral_harp: [48, 90],
  pizzicato_strings: [48, 84],
  acoustic_grand_piano: [36, 108],
};
/* General MIDI drum keys kept from the standard kit: kick, side stick, snare, clap, low / mid / high tom, closed and open hat, crash, ride, tambourine */
const DRUM_BASE = "https://raw.githubusercontent.com/surikov/webaudiofontdata/master/sound/";
const DRUMS = [36, 37, 38, 39, 41, 45, 48, 42, 46, 49, 51, 54];
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
/* fetch, and when this machine reaches the network only through a proxy that node's fetch does not use, curl */
async function getText(url) {
  try { const res = await fetch(url); if (res.ok) return await res.text(); } catch (e) { /* fall through to curl */ }
  return execFileSync("curl", ["-sS", "-f", "-L", "-m", "180", url], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
}
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = (n) => { const m = /^([A-G])([b#]?)(-?\d)$/.exec(n); if (!m) return -1; return (+m[3] + 1) * 12 + NAMES[m[1]] + (m[2] === "b" ? -1 : m[2] === "#" ? 1 : 0); };

fs.mkdirSync(OUT, { recursive: true });
const manifest = { source: "FluidR3_GM via gleitz/midi-js-soundfonts, CC BY 3.0", stride: STRIDE, instruments: {} };
if (ONLY.length) { try { Object.assign(manifest.instruments, JSON.parse(fs.readFileSync(path.join(OUT, "manifest.json"), "utf8")).instruments); } catch (e) { /* no manifest yet */ } }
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
  const kept = []; let bytes = 0;
  for (const [mid, b64] of all) {
    if (mid < lo || mid > hi || (mid - lo) % STRIDE !== 0) continue;
    const buf = Buffer.from(b64, "base64"); fs.writeFileSync(path.join(dir, mid + ".mp3"), buf); kept.push(mid); bytes += buf.length;
  }
  manifest.instruments[inst] = { notes: kept, bytes };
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
   name the samples and their pitches; each WAV is decoded with ffmpeg, cut at its own onset, levelled against the soundfont instrument
   it sits beside (so the band's gain tables hold), faded out at `secs` and written as a mono MP3.
     node scripts/build-band-samples.mjs --only=cello_section,violin_section,flute_vib,glockenspiel,timpani,timpani_rr   (needs ffmpeg) */
const VSCO = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/";
const VSCO_SET = {
  cello_section:  { sfz: "CelloEnsSusVib",  pick: /_v1_1\.wav$/i, secs: 6.5, kbps: 64, level: { rmsLike: "string_ensemble_1" }, bend: 2.5 },
  violin_section: { sfz: "ViolinEnsSusVib", pick: /_v1\.wav$/i,   secs: 6.5, kbps: 64, level: { rmsLike: "string_ensemble_1" }, bend: 2.5 },
  flute_vib:      { sfz: "FluteSusVib",     pick: /_v1_1\.wav$/i, secs: 4.5, kbps: 64, level: { rmsLike: "flute" }, bend: 2.5 },
  glockenspiel:   { sfz: "Glockenspiel",    pick: /\.wav$/i,      secs: 3.2, kbps: 80, level: { peakLike: "orchestral_harp" }, bend: 4, shift: 12, struck: true },
  timpani:        { sfz: "Timpani",         pick: /_v3_rr1_/i,    secs: 3.0, kbps: 64, level: { peakLike: "orchestral_harp" }, bend: 3, tune: -50, struck: true },
  timpani_rr:     { sfz: "Timpani",         pick: /_v3_rr2_/i,    secs: 3.0, kbps: 64, level: { peakLike: "orchestral_harp" }, bend: 3, tune: -50, struck: true },
};
/* MEASURED, not assumed (a Goertzel scan of every file): the glockenspiel SOUNDS an octave above the key its .sfz maps it to (its strongest
   partial sits 1,210 cents over the nominal pitch in all six files: the instrument is written an octave or two under its sound), so it is filed
   an octave up (`shift`); the timpani's principal tone is 40-80 cents sharp of the key it is mapped to, so it is retuned by `tune` cents.
   `struck`: bars and drum heads have partials no harmonic series has (a timpani's second partial is a fifth up and almost as loud), so
   scripts/verify-band-samples.mjs checks their pitch on the spectrum instead of by autocorrelation. */
const SR = 44100;
const retune = (x, cents) => { if (!cents) return x; const r = Math.pow(2, cents / 1200), n = Math.floor((x.length - 1) / r), o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * r, i0 = Math.floor(p), f = p - i0; o[i] = x[i0] * (1 - f) + x[i0 + 1] * f; } return o; };
const decode = (file) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 256 * 1024 * 1024 }); return new Float32Array(b.buffer, b.byteOffset, Math.floor(b.byteLength / 4)).slice(); };
const onsetOf = (x) => { let pk = 0; const n = Math.min(x.length, SR * 2); for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(x[i])); for (let i = 0; i < n; i++) if (Math.abs(x[i]) > 0.02 * pk) return Math.max(0, i - Math.round(SR * 0.003)); return 0; };
const rmsOf = (x, a, b) => { let s = 0, n = 0; for (let i = Math.floor(a); i < Math.min(b, x.length); i++) { s += x[i] * x[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
const peakOf = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
function refLevel(inst, kind) {   // the median level of an instrument already in the pack (the same measure the new files are set to)
  const dir = path.join(OUT, inst), vals = [];
  for (const f of fs.readdirSync(dir)) { const x = decode(path.join(dir, f)), o = onsetOf(x); vals.push(kind === "rms" ? rmsOf(x, o + SR * 0.3, o + SR * 1.3) : peakOf(x)); }
  return med(vals);
}
const vscoWanted = Object.keys(VSCO_SET).filter((n) => ONLY.includes(n));
if (vscoWanted.length) {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "vsco-"));
  for (const name of vscoWanted) {
    const spec = VSCO_SET[name];
    const sfz = execFileSync("curl", ["-sS", "-f", "-L", "-m", "60", VSCO + spec.sfz + ".sfz"]).toString("utf8").replace(/\r/g, "");
    const base = (/default_path=(.*)/.exec(sfz) || [, ""])[1].trim().replace(/\\/g, "/");
    const regions = sfz.split("<region>").slice(1).map((r) => ({ sample: ((/sample=(.*)/.exec(r) || [])[1] || "").trim(), key: +((/pitch_keycenter=(\d+)/.exec(r) || [])[1]) })).filter((r) => r.sample && r.key && spec.pick.test(r.sample));
    const target = spec.level.rmsLike ? refLevel(spec.level.rmsLike, "rms") : refLevel(spec.level.peakLike, "peak");
    const dir = path.join(OUT, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const kept = []; let bytes = 0;
    for (const r of regions) {
      const key = r.key + (spec.shift || 0);
      if (kept.includes(key)) continue;
      const wav = path.join(tmp, "in.wav");
      const url = VSCO + (base + r.sample).split("/").map(encodeURIComponent).join("/");
      execFileSync("curl", ["-sS", "-f", "-L", "-m", "180", "-o", wav, url]);
      let x = retune(decode(wav), spec.tune || 0); const o = onsetOf(x); x = x.subarray(o, Math.min(x.length, o + Math.round(spec.secs * SR)));
      const lvl = spec.level.rmsLike ? rmsOf(x, SR * 0.3, SR * 1.3) : peakOf(x);
      const g = Math.min(target / Math.max(1e-6, lvl), 0.98 / Math.max(1e-6, peakOf(x)));
      const fade = Math.round(SR * 0.35), out = new Float32Array(x.length);
      for (let i = 0; i < x.length; i++) out[i] = x[i] * g * (i > x.length - fade ? (x.length - i) / fade : 1) * (i < 44 ? i / 44 : 1);
      const raw = path.join(tmp, "o.f32"); fs.writeFileSync(raw, Buffer.from(out.buffer));
      const mp3 = path.join(dir, key + ".mp3");
      execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", raw, "-c:a", "libmp3lame", "-b:a", spec.kbps + "k", mp3]);
      kept.push(key); bytes += fs.statSync(mp3).size;
    }
    kept.sort((a, b) => a - b);
    manifest.instruments[name] = { notes: kept, bytes, bend: spec.bend, source: "VSCO-2-CE, CC0 1.0", ...(spec.struck ? { struck: true } : {}) };
    total += bytes;
    console.log(name.padEnd(24), String(kept.length).padStart(3), "recorded notes,", (bytes / 1024).toFixed(0).padStart(5), "KB");
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest));
fs.writeFileSync(path.join(OUT, "CREDITS.md"), `# Band samples

Instrument samples for the Play Along backing band come from the **FluidR3_GM** General MIDI soundfont, as pre-rendered by
[gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (generated from FluidR3_GM.sf2).
That repository states: "Released under Creative Commons Attribution 3.0 license" (https://creativecommons.org/licenses/by/3.0/us/).

Only every ${STRIDE}rd note of a few instruments is kept (see manifest.json); the files were not otherwise processed.
Attribution: FluidR3_GM soundfont, via gleitz/midi-js-soundfonts, CC BY 3.0.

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

## Recorded orchestra (cello_section, violin_section, flute_vib, glockenspiel, timpani, timpani_rr)

Recordings of real players from **VSCO-2 Community Edition** (Versilian Studios Chamber Orchestra 2: Community Edition), recorded by
Sam Gossner and Simon Dalzell, sample cutting by Elan Hickler / Soundemote: https://github.com/sgossner/VSCO-2-CE (branch SFZ).
Licence: **CC0 1.0 Universal** (the LICENSE file of that repository): no attribution is required; it is given here all the same.
The files were cut at their onset, levelled, shortened with a fade and encoded as mono MP3 (scripts/build-band-samples.mjs):
the soft dynamic layer of the sustained strings and the flute, the loud layer and two round-robin takes of the timpani.
`);
console.log("total", (total / 1024 / 1024).toFixed(2), "MB in", Object.keys(SET).length, "instruments ->", OUT);
