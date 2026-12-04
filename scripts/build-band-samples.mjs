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
`);
console.log("total", (total / 1024 / 1024).toFixed(2), "MB in", Object.keys(SET).length, "instruments ->", OUT);
