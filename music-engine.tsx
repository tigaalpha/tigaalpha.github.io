import { theoryDemo, checkClaim } from "./tutor-theory";
import { useState, useRef, useEffect, useLayoutEffect, useMemo, memo, useCallback, Fragment } from "react";
import { isPianoLike, getPianoTuneOffset } from "./piano-guard";
import { track as trackEvent } from "./analytics";
import { SONGS, SONG_TIMESIG } from "./songs-data";
import { buildBusImpulse, busRnd, BUS_SEED, LIMIT_CURVE, BUS_WET } from "./bus-master";
import { pianoNote, PIANO_SAMPLE } from "./piano-voice";
import { loadBandSamples, sampleReady } from "./band-samples";

/* ── music-engine.tsx ──
   Music theory tables (scales/chords/intervals/fingerings), the Web Audio
   synthesis + game-SFX bus, pitch/chord detection (autocorrelation + FFT
   harmonic summation), mic/MIDI input listeners, play-along song generation,
   and the Piano/GamePiano/Staff rendering components. Extracted from App.tsx
   verbatim — no logic changes — as part of the App.tsx modularization.
   Word-for-word diff against the pre-extraction App.tsx before merging any
   further changes on top of this file. ── */

export const _PCN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const NF = (() => {
  const m = {};
  for (let midi = 36; midi <= 108; midi++) {           // C2 (36) … C8 (108): a note outside this table is silent
    const name = _PCN[midi % 12] + (Math.floor(midi / 12) - 1);
    m[name] = +(440 * Math.pow(2, (midi - 69) / 12)).toFixed(2);
  }
  return m;
})();

export const KEYS = [
  {n:"C4",t:"w",l:"C"},{n:"C#4",t:"b",l:"C#"},{n:"D4",t:"w",l:"D"},
  {n:"D#4",t:"b",l:"D#"},{n:"E4",t:"w",l:"E"},{n:"F4",t:"w",l:"F"},
  {n:"F#4",t:"b",l:"F#"},{n:"G4",t:"w",l:"G"},{n:"G#4",t:"b",l:"G#"},
  {n:"A4",t:"w",l:"A"},{n:"A#4",t:"b",l:"A#"},{n:"B4",t:"w",l:"B"},
  {n:"C5",t:"w",l:"C"},{n:"C#5",t:"b",l:"C#"},{n:"D5",t:"w",l:"D"},
  {n:"D#5",t:"b",l:"D#"},{n:"E5",t:"w",l:"E"},{n:"F5",t:"w",l:"F"},
  {n:"F#5",t:"b",l:"F#"},{n:"G5",t:"w",l:"G"},{n:"G#5",t:"b",l:"G#"},
  {n:"A5",t:"w",l:"A"},{n:"A#5",t:"b",l:"A#"},{n:"B5",t:"w",l:"B"}
];

export function keysFor(baseOct = 4, octs = 2) {
  const out = [];
  for (let o = 0; o < octs; o++)
    for (const pc of _PCN) out.push({ n: pc + (baseOct + o), t: pc.length > 1 ? "b" : "w", l: pc });
  return out;
}

export const _WHITE_ORD = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
export function noteKeyFrac(note, baseOct = 4, nwOverride) {
  const m = String(note || "").match(/^([A-G])(#?)(\d)$/);
  if (!m) return null;
  // nwOverride: total white keys in visible piano range.
  // Single-hand = 14 (2 octaves), both-hand = 28 (4 octaves).
  const NW = nwOverride || 14;
  let base = (parseInt(m[3], 10) - baseOct) * 7 + _WHITE_ORD[m[1]];
  if (base < 0) base = 0; else if (base > NW - 1) base = NW - 1;
  if (m[2] === "#") return { cx: (base + 1) / NW, w: (1 / NW) * 0.62 };
  return { cx: (base + 0.5) / NW, w: 1 / NW };
}
/* Where a note's key sits on a GamePiano of this range, as a % of the key row — the same arithmetic GamePiano lays its keys
   out with, so a light drawn from it lands on the key. null when the note is not on that keyboard (noteKeyFrac clamps instead). */
export function gpKeyBox(note, baseOct = 4, octs = 2) {
  const m = String(note || "").match(/^([A-G])(#?)(\d)$/);
  if (!m) return null;
  const NW = octs * 7;
  const wi = (parseInt(m[3], 10) - baseOct) * 7 + _WHITE_ORD[m[1]];
  if (wi < 0 || wi > NW - 1) return null;
  if (m[2] !== "#") return { left: (wi / NW) * 100, width: 100 / NW, black: false };
  const bw = (100 / NW) * 0.62;
  return { left: ((wi + 1) / NW) * 100 - bw / 2, width: bw, black: true };
}

/* ── Play Along: ONE keyboard range for the keys and for the falling notes ──
   The on-screen keyboard and the stage above it must agree on where a key is, or a bar comes down beside its key (it did in
   two-hand mode: the keys started at C3 and the stage at C4). Both read a range `{ baseOct, octs }` and place a note with
   keyFracIn — the same arithmetic GamePiano lays its keys out with. songKeyRange fits that range to the notes a song really
   has for the chosen hand(s): whole octaves from a C, at least two (keys big enough to tap), at most three for one hand and
   four for both; a song wider than that gets the window that holds the most notes, and only the rest are pinned to the edge. */
export function defaultKeyRange(hand) {
  return hand === "left" ? { baseOct: 2, octs: 2 } : hand === "both" ? { baseOct: 3, octs: 4 } : { baseOct: 4, octs: 2 };
}
export function songKeyRange(notes, hand) {
  const def = defaultKeyRange(hand);
  const MIN = 2, MAX = hand === "both" ? 4 : 3;
  const cnt = {}; let lo = 99, hi = -1;
  for (const n of notes || []) {
    const m = String((n && n.note) || n || "").match(/^[A-G]#?(\d)$/);
    if (!m) continue;
    const o = parseInt(m[1], 10);
    cnt[o] = (cnt[o] || 0) + 1; if (o < lo) lo = o; if (o > hi) hi = o;
  }
  if (hi < 0) return def;
  const span = hi - lo + 1;
  let baseOct = lo, octs = Math.max(MIN, Math.min(MAX, span));
  if (span < MIN) {
    // one octave of notes: the second octave goes on the side the hand's usual keyboard has it
    baseOct = lo === def.baseOct + 1 ? lo - 1 : lo;
  } else if (span > MAX) {
    let best = -1;
    for (let b = lo; b + MAX - 1 <= hi; b++) {
      let c = 0; for (let o = b; o < b + MAX; o++) c += cnt[o] || 0;
      if (c > best) { best = c; baseOct = b; }
    }
  }
  baseOct = Math.max(1, Math.min(8 - octs, baseOct));
  return { baseOct, octs };
}
/* where a note sits across a keyboard of this range, as fractions of its width ({ cx, w }); a note outside it is pinned to the edge key */
export function keyFracIn(note, range) {
  const r = range || defaultKeyRange("right");
  return noteKeyFrac(note, r.baseOct, r.octs * 7);
}
/* The two hands' colours (owner's order 2026-12-04): right hand a cyan-blue, left hand a warm orange — the pair that stays
   apart for every common kind of colour blindness. One number for the bars, the lane glow, the lit key and the hand picture. */
export const HAND_HUE = { right: 198, left: 28 };
export function handHue(hand) { return hand === "left" ? HAND_HUE.left : HAND_HUE.right; }
export function handColor(hand) { return hand === "left" ? "hsl(28,100%,60%)" : "hsl(198,100%,60%)"; }

export const _FLAT2 = { DB: "C#", EB: "D#", GB: "F#", AB: "G#", BB: "A#", CB: "B", FB: "E" };
export function normSongNote(note) {
  let t = String(note == null ? "" : note).trim().replace("♯", "#").replace("♭", "b");
  if (t === "" || t === "-" || t.toUpperCase() === "R") return "R";
  const m = t.match(/^([A-Ga-g])(#|b)?(\d)?$/);
  if (!m) return null;
  const L0 = m[1].toUpperCase(), acc = m[2] || "", oct = m[3] || "4";
  let name = acc === "b" ? (_FLAT2[L0 + "B"] || L0) + oct : L0 + acc + oct;
  if (NF[name]) return name;
  return NF[L0 + oct] ? L0 + oct : null;
}
export function normalizeSeq(arr) {
  const out = [];
  if (!Array.isArray(arr)) return out;
  for (const it of arr) {
    if (!Array.isArray(it)) continue;
    const n = normSongNote(it[0]);
    if (n === null) continue;
    let b = +it[1]; if (!b || b <= 0) b = 1; b = Math.min(4, Math.max(0.25, b));
    out.push([n, b]);
  }
  return out;
}

export const CHROMA = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

export const _PCI = { C:0,"C#":1,DB:1,D:2,"D#":3,EB:3,E:4,F:5,"F#":6,GB:6,G:7,"G#":8,AB:8,A:9,"A#":10,BB:10,B:11 };
export const SCALE_DEF = {
  major: [0,2,4,5,7,9,11], "natural minor": [0,2,3,5,7,8,10], "harmonic minor": [0,2,3,5,7,8,11],
  "melodic minor": [0,2,3,5,7,9,11], "major pentatonic": [0,2,4,7,9], "minor pentatonic": [0,3,5,7,10],
  blues: [0,3,5,6,7,10], dorian: [0,2,3,5,7,9,10], mixolydian: [0,2,4,5,7,9,10],
};
export const CHORD_DEF = {
  major: [0,4,7], minor: [0,3,7], dim: [0,3,6], aug: [0,4,8], sus2: [0,2,7], sus4: [0,5,7],
  maj7: [0,4,7,11], min7: [0,3,7,10], "7": [0,4,7,10], "6": [0,4,7,9], min6: [0,3,7,9], dim7: [0,3,6,9],
};
export function pcIdx(pc) { const p = String(pc == null ? "" : pc).trim(); const u = p.charAt(0).toUpperCase() + p.slice(1); return _PCI[p.toUpperCase()] != null ? _PCI[p.toUpperCase()] : (_PCI[u] != null ? _PCI[u] : -1); }
export function scaleNotesOf(root, type = "major") { const r = pcIdx(root); if (r < 0) return []; return (SCALE_DEF[type] || SCALE_DEF.major).map(s => CHROMA[(r + s) % 12]); }
export function chordNotesOf(root, type = "major") { const r = pcIdx(root); if (r < 0) return []; return (CHORD_DEF[type] || CHORD_DEF.major).map(s => CHROMA[(r + s) % 12]); }
export function identifyChord(pcs) {
  const uniq = [...new Set(pcs.map(pcIdx).filter(x => x >= 0))].sort((a, b) => a - b);
  if (uniq.length < 2 || uniq.length > 4) return null;
  for (let root = 0; root < 12; root++) for (const name in CHORD_DEF) {
    const set = [...new Set(CHORD_DEF[name].map(i => (root + i) % 12))].sort((a, b) => a - b);
    if (set.length === uniq.length && set.every((v, i) => v === uniq[i])) return CHROMA[root] + " " + name;
  }
  return null;
}
export function identifyScaleRun(pcs) {
  const uniq = [...new Set(pcs.map(pcIdx).filter(x => x >= 0))];
  if (uniq.length < 5) return null;
  let best = null;
  for (let root = 0; root < 12; root++) for (const name in SCALE_DEF) {
    const steps = SCALE_DEF[name]; if (steps.length < 5) continue;
    const set = new Set(steps.map(s => (root + s) % 12));
    if (uniq.every(u => set.has(u)) && (!best || steps.length < best.len)) best = { label: CHROMA[root] + " " + name, len: steps.length };
  }
  return best ? best.label : null;
}
export function interpretPlayed(pcs) { return identifyChord(pcs) || identifyScaleRun(pcs); }

export function rhythmReport(times) {
  if (!times || times.length < 3) return "";
  const iois = [];
  for (let i = 1; i < times.length; i++) { const d = times[i] - times[i - 1]; if (d > 0 && d < 4000) iois.push(d); }
  if (iois.length < 2) return "";
  const mean = iois.reduce((a, b) => a + b, 0) / iois.length;
  if (mean <= 0) return "";
  const variance = iois.reduce((a, b) => a + (b - mean) * (b - mean), 0) / iois.length;
  const cv = Math.sqrt(variance) / mean;            // 0 = perfectly even
  const bpm = Math.round(60000 / mean);
  const h = Math.floor(iois.length / 2);
  const a1 = iois.slice(0, h).reduce((a, b) => a + b, 0) / Math.max(1, h);
  const a2 = iois.slice(h).reduce((a, b) => a + b, 0) / Math.max(1, iois.length - h);
  const trend = a2 < a1 * 0.9 ? "rushing (speeding up)" : a2 > a1 * 1.12 ? "dragging (slowing down)" : "steady tempo";
  const even = cv < 0.15 ? "very even notes" : cv < 0.3 ? "fairly even" : "uneven note lengths";
  return `~${bpm} BPM, ${even}, ${trend}`;
}

// normalize flats/symbols to the sharp spelling used in NF
export function normRoot(r) {
  const map = { "DB":"C#", "EB":"D#", "GB":"F#", "AB":"G#", "BB":"A#",
                "D♭":"C#", "E♭":"D#", "G♭":"F#", "A♭":"G#", "B♭":"A#",
                "F♯":"F#", "C♯":"C#", "G♯":"G#", "D♯":"D#", "A♯":"A#" };
  const u = r.toUpperCase().replace(/♯/g,"#").replace(/♭/g,"b");
  if (map[u]) return map[u];
  // "Bb" style
  const m2 = { "DB":"C#","EB":"D#","GB":"F#","AB":"G#","BB":"A#" };
  const up = r.charAt(0).toUpperCase() + r.slice(1);
  if (m2[up.toUpperCase()]) return m2[up.toUpperCase()];
  return r.charAt(0).toUpperCase() + (r.length>1 ? r.slice(1).replace(/♯/g,"#").replace(/♭/g,"b") : "");
}
// split a note like "C#4" -> ["C#", 4]
export function splitNote(note) {
  const m = note.match(/^([A-G][#b]?)(\d)$/);
  if (!m) return null;
  return [m[1], parseInt(m[2], 10)];
}
// transpose a list of notes by N semitones, keeping them in range C4..B5
//
// It ALWAYS returns sharps-only names, including when N is 0. That is the
// engine's one spelling for playback: the frequency table (NF), noteToMidi(),
// every <Piano>/<GamePiano> key name and noteKeyFrac() are all sharps-only, so
// a flat that survives this function is a note that neither sounds
// (playPianoNote finds no NF entry) nor lights a key.
//
// The old first line was `if (!semis) return notes.slice();` — a short-circuit
// that skipped the flat→sharp step entirely for N=0, i.e. for the key of C.
// pathway-data.ts writes the three minor-scale demos in flats ("Eb4","Ab4",
// "Bb4") because that is the correct spelling to READ, and every other demo in
// that file happens to be written with sharps, so only C minor was hit: the
// Pathway "Scale" lesson for C natural / harmonic / melodic minor printed
// E♭ A♭ B♭ in the lesson text while three of its black keys stayed dark and
// silent on the keyboard. Normalising here fixes it for any caller, rather than
// editing the one data file that happens to trip over it.
export function transposeNotes(notes, semis) {
  if (!Array.isArray(notes)) return [];
  const s = Number(semis) || 0;
  return notes.map(note => {
    /* splitNote() only knows "#"/"b"; lesson data also writes the glyphs ♭/♯, so
       fold those to ASCII here rather than letting them pass through dead */
    const sp = splitNote(String(note).replace(/♭/g, "b").replace(/♯/g, "#"));
    if (!sp) return note;                       // rests ("R") and anything unparseable pass through
    const acc = sp[0].slice(1).replace(/\u266d/g, "b").replace(/\u266f/g, "#");
    const letter = sp[0].charAt(0).toUpperCase() + acc;
    const idx = CHROMA.indexOf(_FLAT2[letter.toUpperCase()] || letter);   // _FLAT2's keys are upper-case
    if (idx < 0) return note;
    const abs = idx + s;                        // sharps from the note's own octave
    return CHROMA[((abs % 12) + 12) % 12] + (sp[1] + Math.floor(abs / 12));
  });
}
// ── Roman-numeral chord progressions (e.g. I vi ii V) ──
// A progression is a list of Roman numerals relative to the major scale of the
// chosen key. Convention baked in: UPPERCASE numeral = major triad, lowercase =
// minor, with vii-style degree + dim = diminished. Each chord is voiced root
// position / closed, with the root in octave 4, so every chord in every key
// lands inside the app's C4..B5 keyboard range (root ≤ B4, fifth ≤ F#5).
export const ROMAN_DEGREE = { "I": 0, "ii": 2, "iii": 4, "IV": 5, "V": 7, "vi": 9, "vii": 11 };
export const ROMAN_QUALITY = { "I": "maj", "ii": "min", "iii": "min", "IV": "maj", "V": "maj", "vi": "min", "vii": "dim" };
const TRIAD_SEMIS = { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6] };
const CHORD_SUFFIX = { maj: "", min: "m", dim: "dim" };
// the 3 notes of one Roman-numeral chord in a key, ascending
export function progressionChordNotes(roman, keyId) {
  const deg = ROMAN_DEGREE[roman];
  if (deg == null) return [];
  const q = ROMAN_QUALITY[roman] || "maj";
  const rootAbs = (semisFromC(keyId) + deg) % 12;
  return TRIAD_SEMIS[q].map(s => { const a = rootAbs + s; return CHROMA[a % 12] + (4 + Math.floor(a / 12)); });
}
// every chord of a progression, flattened note-by-note (drill/demo order)
export function progressionNotes(romans, keyId) {
  const out = [];
  for (const r of romans) out.push(...progressionChordNotes(r, keyId));
  return out;
}
// chord NAMES of a progression in a key, e.g. ["I","vi","ii","V"] + C → "C · Am · Dm · G"
// Each root is named with the letter of its scale degree in that key (progressionSpelled below), so F's IV is B♭ and E♭'s V
// is B♭, never A♯: the same letters the lesson text, the finger chart and Practice print. Only the NAME changes; the pitches
// (progressionNotes above) stay on the sharps table the synth and the judging use.
export function progressionChordLabels(romans, keyId = "C") {
  const sp = progressionSpelled(romans, keyId);
  return romans.map((r, i) => {
    if (ROMAN_DEGREE[r] == null) return "?";
    const q = ROMAN_QUALITY[r] || "maj";
    return (sp[i] && sp[i][0] ? sp[i][0] : "?") + CHORD_SUFFIX[q];
  }).join(" · ");
}
// degree NUMBER of each numeral (0 = the tonic's letter): what fixes the letter a chord's root is written with
const ROMAN_STEP = { "I": 0, "ii": 1, "iii": 2, "IV": 3, "V": 4, "vi": 5, "vii": 6 };
/* Every chord of a progression as the key writes it: the root takes the letter of its scale degree, the third and the fifth
   the letters two and four above it, and each accidental is whatever makes that letter the pitch progressionNotes() plays.
   ["I","V","vi","IV"] in F → [["F","A","C"], ["C","E","G"], ["D","F","A"], ["B♭","D","F"]]. One array per chord, in the
   order progressionChordNotes() lays the notes out (root, third, fifth). */
export function progressionSpelled(romans, keyId = "C") {
  const t = splitTonic(keyId);
  const li0 = SPELL_LETTERS.indexOf(t.letter);
  const keyPc = LETTER_SEMI[t.letter] + t.acc;
  return (romans || []).map(r => {
    const deg = ROMAN_DEGREE[r], step = ROMAN_STEP[r];
    if (deg == null || step == null) return [];
    return TRIAD_SEMIS[ROMAN_QUALITY[r] || "maj"].map((s, j) => spellLetterPc(li0 + step + 2 * j, keyPc + deg + s));
  });
}

// semitone distance from C to the chosen root
export function semisFromC(root) {
  const flatMap = { "DB":"C#","EB":"D#","GB":"F#","AB":"G#","BB":"A#" };
  let u = root.toUpperCase().replace(/♯/g,"#").replace(/♭/g,"b");
  // normalize "Bb"->"A#"
  if (flatMap[u]) u = flatMap[u];
  else u = u.charAt(0) + (u.length>1 ? u.slice(1) : "");
  const idx = CHROMA.indexOf(u);
  return idx < 0 ? 0 : idx;
}

export const FINGERINGS_RH = {
  "c major scale":  [1,2,3,1,2,3,4,5],
  "g major scale":  [1,2,3,1,2,3,4,5],
  "d major scale":  [1,2,3,1,2,3,4,5],
  "a major scale":  [1,2,3,1,2,3,4,5],
  "e major scale":  [1,2,3,1,2,3,4,5],
  "b major scale":  [1,2,3,1,2,3,4,5],
  "f major scale":  [1,2,3,4,1,2,3,4],
  "f# major scale": [2,3,4,1,2,3,1,2],
  "db major scale": [2,3,1,2,3,4,1,2],
  "ab major scale": [3,4,1,2,3,1,2,3],
  "eb major scale": [3,1,2,3,4,1,2,3],
  "bb major scale": [2,1,2,3,1,2,3,4],
  "a minor scale":  [1,2,3,1,2,3,4,5],
  "e minor scale":  [1,2,3,1,2,3,4,5],
  "d minor scale":  [1,2,3,1,2,3,4,5],
  "f minor scale":  [1,2,3,4,1,2,3,4],
  // The minor half of this table used to hold four keys, so picking any other
  // minor key fell through to the major lookup and was taught major fingering.
  // These three take the same standard shape as their majors; the remaining
  // minors are deliberately absent rather than guessed — a missing fingering
  // shows as a blank, which is honest, and a wrong one is not.
  "c minor scale":  [1,2,3,1,2,3,4,5],
  "g minor scale":  [1,2,3,1,2,3,4,5],
  "b minor scale":  [1,2,3,1,2,3,4,5],
  // F# and C# minor: the standard shape that puts the thumb on the white keys (F# minor and C# minor start on 3).
  "f# minor scale": [3,4,1,2,3,1,2,3],
  "c# minor scale": [3,4,1,2,3,1,2,3],
  // E♭, G♯ and B♭ minor (owner-checked 2026-10-14; matches the Hoffman Academy and pianoandsynth.com fingerings found online).
  "d# minor scale": [3,1,2,3,4,1,2,3],
  "g# minor scale": [3,4,1,2,3,1,2,3],
  "a# minor scale": [2,1,2,3,1,2,3,4],
  "c scale":        [1,2,3,1,2,3,4,5],
  "g scale":        [1,2,3,1,2,3,4,5],
  "pentatonic":     [1,2,3,4,5,1],
  "pentatonic scale":[1,2,3,4,5,1],
  "blues":          [1,2,3,4,1,2,3],
  "blues scale":    [1,2,3,4,1,2,3],
};
// Left-hand fingerings (ascending, low→high). Standard graded fingerings.
export const FINGERINGS_LH = {
  "c major scale":  [5,4,3,2,1,3,2,1],
  "g major scale":  [5,4,3,2,1,3,2,1],
  "d major scale":  [5,4,3,2,1,3,2,1],
  "a major scale":  [5,4,3,2,1,3,2,1],
  "e major scale":  [5,4,3,2,1,3,2,1],
  "b major scale":  [4,3,2,1,4,3,2,1],
  "f major scale":  [5,4,3,2,1,3,2,1],
  "f# major scale": [4,3,2,1,3,2,1,4],
  "db major scale": [3,2,1,4,3,2,1,3],
  "ab major scale": [3,2,1,4,3,2,1,3],
  "eb major scale": [3,2,1,4,3,2,1,3],
  "bb major scale": [3,2,1,4,3,2,1,3],
  "a minor scale":  [5,4,3,2,1,3,2,1],
  "e minor scale":  [5,4,3,2,1,3,2,1],
  "d minor scale":  [5,4,3,2,1,3,2,1],
  "f minor scale":  [5,4,3,2,1,3,2,1],
  "c minor scale":  [5,4,3,2,1,3,2,1],
  "g minor scale":  [5,4,3,2,1,3,2,1],
  "b minor scale":  [4,3,2,1,4,3,2,1],
  "f# minor scale": [4,3,2,1,3,2,1,4],
  "c# minor scale": [3,2,1,4,3,2,1,3],
  "d# minor scale": [2,1,4,3,2,1,3,2],
  "g# minor scale": [3,2,1,4,3,2,1,3],
  "a# minor scale": [3,1,3,2,1,4,3,2],
  "c scale":        [5,4,3,2,1,3,2,1],
  "g scale":        [5,4,3,2,1,3,2,1],
  "pentatonic":     [5,4,3,2,1,5],
  "pentatonic scale":[5,4,3,2,1,5],
  "blues":          [5,4,3,2,1,2,1],
  "blues scale":    [5,4,3,2,1,2,1],
};
// triad fingering (root position): RH = 1-3-5, LH = 5-3-1
export const TRIAD_FINGER_RH = [1,3,5];
export const TRIAD_FINGER_LH = [5,3,1];
// per-chord fingering for broken progressions (each chord's 3 notes, bottom-up):
// every chord is taught in ROOT position (same as lesson 07), so the triad
// fingering applies chord-by-chord: RH 1-3-5, LH 5-3-1 — identical to
// TRIAD_FINGER_* and to FINGERING_REF below. (The old 1-2-3 here contradicted
// both the app's own triad lesson and standard pedagogy.)
export const PROG_FINGER_RH = [1,3,5];
export const PROG_FINGER_LH = [5,3,1];

export const FINGERING_REF =
  "\n\n[FINGERING FACTS — authoritative. Use these EXACT finger numbers; never invent or guess them. 1=thumb,2=index,3=middle,4=ring,5=pinky.]\n" +
  "Scales, ASCENDING (low→high pitch):\n" +
  "• Right hand — C, G, D, A, E, B major and A, E, D, C, G, B minor = 1 2 3 1 2 3 4 5\n" +
  "• Right hand — F major and F minor = 1 2 3 4 1 2 3 4\n" +
  "• Right hand — F# major = 2 3 4 1 2 3 1 2\n" +
  "• Right hand — Db major = 2 3 1 2 3 4 1 2\n" +
  "• Right hand — Ab major = 3 4 1 2 3 1 2 3\n" +
  "• Right hand — Eb major = 3 1 2 3 4 1 2 3\n" +
  "• Right hand — Bb major = 2 1 2 3 1 2 3 4\n" +
  "• Left hand — C, G, D, A, E, F major and A, E, D, F, C, G minor = 5 4 3 2 1 3 2 1\n" +
  "• Left hand — B major and B minor = 4 3 2 1 4 3 2 1\n" +
  "• Left hand — F# major = 4 3 2 1 3 2 1 4\n" +
  "• Left hand — Db, Ab, Eb major = 3 2 1 4 3 2 1 3\n" +
  "• Left hand — Bb major = 3 2 1 4 3 2 1 3\n" +
  "• DESCENDING = the very same fingers played in reverse order.\n" +
  "Triads (root position): right hand = 1 3 5 · left hand = 5 3 1.\n" +
  "Technique: ascending right hand passes the THUMB UNDER (after finger 3); ascending left hand crosses finger 3 OVER the thumb. " +
  "If a key is not in this list, teach the principle — do NOT invent finger numbers.";

/* Appended to every AI system prompt in the app, alongside FINGERING_REF.

   The models know music theory, but they answer in whatever notation the
   conversation drifts into, and the one thing a beginner cannot check is
   whether "C D# G" was a typo or a lesson. This block fixes the notation and
   the formulas so every AI surface — chat, voice, coach tips, song analysis —
   agrees with what the app's own theory engine prints on the pathway screens.
   Written as rules and formulas rather than note lists: a formula is true in
   all twelve keys, a note list is only true in one. */
export const THEORY_REF =
  "\n\n[MUSIC THEORY — authoritative. Answer only from established Western music theory. Never invent terms, formulas or note spellings. If something is genuinely ambiguous or outside standard theory, say so plainly instead of guessing.]\n" +
  "SPELLING (this is the rule learners most often see broken):\n" +
  "• A scale uses each letter name A-G exactly once, in order. C harmonic minor is C D Eb F G Ab B C — never C D D# F G G# B C.\n" +
  "• A chord tone takes the letter its DEGREE names. A minor triad is 1-b3-5, so C minor is C Eb G, never C D# G. A diminished 7th is 1-b3-b5-bb7, so C dim7 is C Eb Gb Bbb — the seventh is a DOUBLE flat, not A.\n" +
  "• Use double sharps and double flats when the spelling requires them: F# major has E#, Eb minor has Cb, G# harmonic minor has F double-sharp.\n" +
  "• Never respell a note enharmonically to avoid an accidental. The pitch and the notation are different questions.\n" +
  "SCALES (semitones from the tonic):\n" +
  "• Major 0 2 4 5 7 9 11 12 — W W H W W W H\n" +
  "• Natural minor 0 2 3 5 7 8 10 12 — W H W W H W W (the key signature, nothing raised; = b3 b6 b7 against major)\n" +
  "• Harmonic minor 0 2 3 5 7 8 11 12 — natural minor with a RAISED 7th; the 6th-to-7th gap is an augmented 2nd\n" +
  "• Melodic minor 0 2 3 5 7 9 11 12 ASCENDING (raised 6th AND 7th); classical practice DESCENDS as natural minor. Jazz commonly uses the ascending form both ways — name which convention you mean.\n" +
  "• All three minor forms share degrees 1-5. Only the 6th and 7th ever differ.\n" +
  "INTERVALS by semitone: 0 P1, 1 m2, 2 M2, 3 m3, 4 M3, 5 P4, 6 tritone (A4 or d5 — the spelling depends on the degree), 7 P5, 8 m6, 9 M6, 10 m7, 11 M7, 12 P8.\n" +
  "TRIADS: major 1-3-5 · minor 1-b3-5 · diminished 1-b3-b5 · augmented 1-3-#5.\n" +
  "SEVENTHS: maj7 1-3-5-7 · dominant 7 1-3-5-b7 · min7 1-b3-5-b7 · minor-major 7 1-b3-5-7 · half-diminished (m7b5) 1-b3-b5-b7 · diminished 7 1-b3-b5-bb7 · augmented 7 (7#5) 1-3-#5-b7 · augmented-major 7 1-3-#5-7.\n" +
  "KEY SIGNATURES: sharps appear in the order F C G D A E B; flats in the reverse order B E A D G C F. Major keys — C 0, G 1#, D 2#, A 3#, E 4#, B 5#, F# 6#, C# 7#, F 1b, Bb 2b, Eb 3b, Ab 4b, Db 5b, Gb 6b, Cb 7b. A minor key shares its signature with the major a minor 3rd above (A minor with C major, C minor with Eb major).\n" +
  "MODES of the major scale, in order: Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian.\n" +
  "HARMONY (global canon): every chord has a FUNCTION — Tonic (rest, I) · Subdominant (departure, IV) · Dominant (pull home, V). The three primary triads I-IV-V of any major key contain the scale's notes; nearly all beginner music runs on them.\n" +
  "CADENCES: authentic V→I (full stop) · half ?→V (comma, wants more) · plagal IV→I (the Amen close) · deceptive V→vi (fake-out). US terms: authentic/deceptive; UK terms: perfect/interrupted — know both.\n" +
  "CIRCLE OF FIFTHS: keys sitting next to each other differ by one accidental and are each other's easiest modulations; progressions tend to run along the circle.\n" +
  "RHYTHM = grouping of unaccented beats around an accented one; METRE = the accent framework over the steady PULSE. A rushing/hesitating beginner usually needs the METRE re-established with the body (count aloud, tap), not just play slower.\n" +
  "PEDAGOGY + PRACTICE (teach with these, they are the research consensus): experience BEFORE notation (sing/hear/move a concept first — Kodály/Orff/Suzuki/Dalcroze all converge here); break skills into small chunks — the brain stores GROUPS (hands/figures/phrases), not individual notes (chunking); practise at the edge of ability on the weak spot with immediate feedback, never just replay whole pieces comfortably (deliberate practice); recall beats re-reading — playing from memory or naming what you just played strengthens it (testing effect); reviewing old pieces at growing intervals keeps them alive (spaced repetition); if playing hurts, the MOTION is wrong — stop, slow to half, fix the arm, never push through pain (Taubman).\n" +
  "Use the learner's own language for prose, but keep note names, chord symbols and degree numbers in standard notation.";

// pick fingering for a key by hand

export function getFingers(key, mode, hand) {
  if (mode === "chord") return hand === "left" ? TRIAD_FINGER_LH : TRIAD_FINGER_RH;
  const map = hand === "left" ? FINGERINGS_LH : FINGERINGS_RH;
  if (map[key]) return map[key];
  // The tables spell major keys with flats (db eb ab bb) and minor keys with sharps (c# d# g# a#); a lesson may name either spelling.
  const m = /^([a-g])([#b]?) (major|minor) scale$/.exec(String(key || ""));
  if (!m) return null;
  const FL = { "c#": "db", "d#": "eb", "g#": "ab", "a#": "bb" }, SH = { db: "c#", eb: "d#", ab: "g#", bb: "a#", gb: "f#" };
  const r = m[1] + m[2];
  const alt = m[3] === "major" ? (FL[r] || (r === "gb" ? "f#" : r)) : (SH[r] || r);
  return map[`${alt} ${m[3]} scale`] || null;
}
// finger numbers aligned 1:1 to a note list for a given hand (scale by key, or
// triad fallback). Returns null when we have no verified data to recompute from.
export function fingersForNotes(key, mode, notes, hand) {
  let f = null;
  if (key) f = getFingers(key, mode, hand);
  // The 1-3-5/5-3-1 fallback is shaped for a 3-note ROOT-POSITION TRIAD only —
  // applying it to any "chord" regardless of note count silently truncated a
  // 4-note seventh chord to 3 fingers (the 4th note got no finger at all),
  // since a "chord" with a caller-supplied 4-entry `fingers` array (see
  // buildStageDemoSeq's own demoFingers) never reached this fallback: the
  // caller only falls back to fingersForNotes()'s result when it's non-null,
  // so a plausible-looking-but-wrong 3-note answer here masked the correct
  // one instead of yielding to it.
  else if ((mode === "chord" || mode === "seq") && notes.length === 3) f = hand === "left" ? TRIAD_FINGER_LH : TRIAD_FINGER_RH;
  return f ? notes.map((n, i) => (f[i] != null ? f[i] : null)) : null;
}

/* ── Chord/Scale library ── */
export const KNOWN = [
  {k:"c major scale",n:["C4","D4","E4","F4","G4","A4","B4","C5"],m:"scale"},
  {k:"d major scale",n:["D4","E4","F#4","G4","A4","B4","C#5","D5"],m:"scale"},
  {k:"e major scale",n:["E4","F#4","G#4","A4","B4","C#5","D#5","E5"],m:"scale"},
  {k:"f major scale",n:["F4","G4","A4","A#4","C5","D5","E5","F5"],m:"scale"},
  {k:"g major scale",n:["G4","A4","B4","C5","D5","E5","F#5","G5"],m:"scale"},
  {k:"a major scale",n:["A4","B4","C#5","D5","E5","F#5","G#5","A5"],m:"scale"},
  {k:"b major scale",n:["B4","C#5","D#5","E5","F#5","G#5","A#5","B5"],m:"scale"},
  {k:"f# major scale",n:["F#4","G#4","A#4","B4","C#5","D#5","F5","F#5"],m:"scale"},
  {k:"bb major scale",n:["A#4","C5","D5","D#5","F5","G5","A5","A#5"],m:"scale"},
  {k:"eb major scale",n:["D#4","F4","G4","G#4","A#4","C5","D5","D#5"],m:"scale"},
  {k:"ab major scale",n:["G#4","A#4","C5","C#5","D#5","F5","G5","G#5"],m:"scale"},
  {k:"db major scale",n:["C#4","D#4","F4","F#4","G#4","A#4","C5","C#5"],m:"scale"},
  {k:"a minor scale",n:["A4","B4","C5","D5","E5","F5","G5","A5"],m:"scale"},
  {k:"e minor scale",n:["E4","F#4","G4","A4","B4","C5","D5","E5"],m:"scale"},
  {k:"d minor scale",n:["D4","E4","F4","G4","A4","A#4","C5","D5"],m:"scale"},
  {k:"g minor scale",n:["G4","A4","A#4","C5","D5","D#5","F5","G5"],m:"scale"},
  {k:"b minor scale",n:["B4","C#5","D5","E5","F#5","G5","A5","B5"],m:"scale"},
  {k:"c minor scale",n:["C4","D4","D#4","F4","G4","G#4","A#4","C5"],m:"scale"},
  {k:"f# minor scale",n:["F#4","G#4","A4","B4","C#5","D5","E5","F#5"],m:"scale"},
  {k:"c# minor scale",n:["C#4","D#4","E4","F#4","G#4","A4","B4","C#5"],m:"scale"},
  {k:"f minor scale",n:["F4","G4","G#4","A#4","C5","C#5","D#5","F5"],m:"scale"},
  {k:"c scale",n:["C4","D4","E4","F4","G4","A4","B4","C5"],m:"scale"},
  {k:"g scale",n:["G4","A4","B4","C5","D5","E5","F#5","G5"],m:"scale"},
  {k:"a scale",n:["A4","B4","C#5","D5","E5","F#5","G#5","A5"],m:"scale"},
  {k:"d scale",n:["D4","E4","F#4","G4","A4","B4","C#5","D5"],m:"scale"},
  {k:"e scale",n:["E4","F#4","G#4","A4","B4","C#5","D#5","E5"],m:"scale"},
  {k:"f scale",n:["F4","G4","A4","A#4","C5","D5","E5","F5"],m:"scale"},
  {k:"pentatonic scale",n:["C4","D4","E4","G4","A4","C5"],m:"scale"},
  {k:"pentatonic",n:["C4","D4","E4","G4","A4","C5"],m:"scale"},
  {k:"blues scale",n:["C4","D#4","F4","F#4","G4","A#4","C5"],m:"scale"},
  {k:"blues",n:["C4","D#4","F4","F#4","G4","A#4","C5"],m:"scale"},
  {k:"chromatic",n:["C4","C#4","D4","D#4","E4","F4","F#4","G4","G#4","A4","A#4","B4","C5"],m:"scale"},
  // triads
  {k:"c major",n:["C4","E4","G4"],m:"chord"},{k:"c maj",n:["C4","E4","G4"],m:"chord"},
  {k:"d major",n:["D4","F#4","A4"],m:"chord"},{k:"d maj",n:["D4","F#4","A4"],m:"chord"},
  {k:"e major",n:["E4","G#4","B4"],m:"chord"},{k:"e maj",n:["E4","G#4","B4"],m:"chord"},
  {k:"f major",n:["F4","A4","C5"],m:"chord"},{k:"f maj",n:["F4","A4","C5"],m:"chord"},
  {k:"g major",n:["G4","B4","D5"],m:"chord"},{k:"g maj",n:["G4","B4","D5"],m:"chord"},
  {k:"a major",n:["A4","C#5","E5"],m:"chord"},{k:"a maj",n:["A4","C#5","E5"],m:"chord"},
  {k:"b major",n:["B4","D#5","F#5"],m:"chord"},{k:"b maj",n:["B4","D#5","F#5"],m:"chord"},
  {k:"f# major",n:["F#4","A#4","C#5"],m:"chord"},{k:"f# maj",n:["F#4","A#4","C#5"],m:"chord"},
  {k:"bb major",n:["A#4","D5","F5"],m:"chord"},{k:"bb maj",n:["A#4","D5","F5"],m:"chord"},
  {k:"eb major",n:["D#4","G4","A#4"],m:"chord"},{k:"eb maj",n:["D#4","G4","A#4"],m:"chord"},
  {k:"ab major",n:["G#4","C5","D#5"],m:"chord"},{k:"ab maj",n:["G#4","C5","D#5"],m:"chord"},
  {k:"db major",n:["C#4","F4","G#4"],m:"chord"},{k:"db maj",n:["C#4","F4","G#4"],m:"chord"},
  {k:"a minor",n:["A4","C5","E5"],m:"chord"},{k:"a min",n:["A4","C5","E5"],m:"chord"},
  {k:"e minor",n:["E4","G4","B4"],m:"chord"},{k:"e min",n:["E4","G4","B4"],m:"chord"},
  {k:"d minor",n:["D4","F4","A4"],m:"chord"},{k:"d min",n:["D4","F4","A4"],m:"chord"},
  {k:"g minor",n:["G4","A#4","D5"],m:"chord"},{k:"g min",n:["G4","A#4","D5"],m:"chord"},
  {k:"c minor",n:["C4","D#4","G4"],m:"chord"},{k:"c min",n:["C4","D#4","G4"],m:"chord"},
  {k:"f minor",n:["F4","G#4","C5"],m:"chord"},{k:"f min",n:["F4","G#4","C5"],m:"chord"},
  {k:"b minor",n:["B4","D5","F#5"],m:"chord"},{k:"b min",n:["B4","D5","F#5"],m:"chord"},
  {k:"bb minor",n:["A#4","C#5","F5"],m:"chord"},{k:"bb min",n:["A#4","C#5","F5"],m:"chord"},
  {k:"f# minor",n:["F#4","A4","C#5"],m:"chord"},{k:"f# min",n:["F#4","A4","C#5"],m:"chord"},
].sort((a,b) => b.k.length - a.k.length);

/* ── What kind of scale does this text TEACH? (owner report 2026-10-09: the chat taught C natural minor — "C D E♭ F G A♭ B♭ C" —
   while the play chip under it said C MAJOR SCALE and played C D E F G A B C.) The old reader only knew the English word
   "minor", so a Thai ("ไมเนอร์") or Chinese ("小调") lesson was read as major and the keys above the chat disagreed with the words.
   The header line of a lesson ("🎼 ไมเนอร์ (Natural) สเกล (Scale) · C") is authoritative; only when it says nothing about the
   quality is the rest of the text asked. Returns null when the text is not a lesson header at all, so ordinary chat prose keeps
   the old path untouched. ── */
const RX_MINOR = /minor|\bmin\b|ไมเนอร์|ไมเนอร|小调|小調|小三/i;
const RX_MAJOR = /major|\bmaj\b|เมเจอร์|เมเจอร|大调|大調/i;
export function hasMinorWord(s) { return RX_MINOR.test(s || ""); }
export function scaleLesson(text) {
  const lines = String(text || "").split(/\r?\n/);
  for (let i = 0; i < Math.min(lines.length, 6); i++) {
    const L = lines[i];
    const h = /·[ \t]*([A-Ga-g][#b♯♭]?)[ \t]*$/.exec(L);
    if (!h || !/scale|สเกล|音阶|音階/i.test(L)) continue;
    const root = h[1].charAt(0).toUpperCase() + h[1].slice(1).replace(/♯/g, "#").replace(/♭/g, "b");
    let q = null;
    if (/harmonic|ฮาร์โมนิก|和声|和聲/i.test(L)) q = "harmonic minor";
    else if (/melodic|เมโลดิก|旋律/i.test(L)) q = "melodic minor";
    else if (/natural|ธรรมชาติ|自然/i.test(L)) q = "natural minor";
    else if (RX_MINOR.test(L)) q = "natural minor";
    else if (RX_MAJOR.test(L)) q = "major";
    if (q) return { root, quality: q };
  }
  return null;
}
function scaleFromLesson(sl, hand) {
  const r = pcIdx(sl.root); if (r < 0) return null;
  const up = SCALE_DEF[sl.quality]; if (!up) return null;
  const names = [...up, 12].map(st => r + st);                       // root … root an octave up
  /* every scale is taught low to high AND back down to the low tonic (owner, 2026-10-28); classical melodic minor comes back down natural */
  const downSteps = sl.quality === "melodic minor" ? SCALE_DEF["natural minor"] : up;
  const all = names.concat([...downSteps].reverse().map(st => r + st));
  const notes = all.map(abs => CHROMA[abs % 12] + (4 + Math.floor(abs / 12)));
  const rootKey = String(sl.root).toLowerCase().replace(/♯/g, "#");
  const tbl = sl.quality === "major" ? `${rootKey} major scale` : `${rootKey} minor scale`;
  let f = getFingers(tbl, "scale", hand);
  if (f && notes.length > f.length) f = f.concat(f.slice().reverse().slice(1)).slice(0, notes.length);
  else if (f) f = f.slice(0, notes.length);
  const label = `${keyName(sl.root, sl.quality)} ${sl.quality} scale`.toUpperCase();
  return { notes, label, mode: "scale", fingers: f, key: f ? tbl : null };
}

/* When the answer prints the scale's own notes ("โน้ตทั้งหมด: C D E♭ F G A♭ B♭ C") those notes ARE what the learner reads, so they
   are what must play. Accepts one run of 8–9 note names that climbs from a root back to the same root. */
function scaleFromNoteRun(text, hand) {
  const m = /(?:^|[:：\s])((?:[A-G][#♯b♭]?[ \t,–\-→·]+){7}[A-G][#♯b♭]?)(?![A-Za-z0-9#♯♭])/m.exec(String(text || ""));
  if (!m) return null;
  const toks = m[1].split(/[ \t,–\-→·]+/).filter(Boolean);
  const pcs = toks.map(t => pcIdx(t.replace(/♯/g, "#").replace(/♭/g, "b")));
  if (pcs.some(x => x < 0) || pcs[0] !== pcs[pcs.length - 1]) return null;
  let abs = pcs[0], notes = [CHROMA[pcs[0]] + "4"];
  for (let i = 1; i < pcs.length; i++) {
    let d = (pcs[i] - (abs % 12) + 12) % 12; if (d === 0) d = 12;        // always climb
    if (d > 4) return null;                                                // a scale never leaps more than an augmented 2nd
    abs += d; notes.push(CHROMA[abs % 12] + (4 + Math.floor(abs / 12)));
  }
  const rootName = dispRoot(toks[0].charAt(0).toUpperCase() + toks[0].slice(1).replace(/♯/g, "#").replace(/♭/g, "b"));
  const set = pcs.slice(0, -1).map(p => (p - pcs[0] + 12) % 12).join(",");
  let q = null; for (const name of ["major", "natural minor", "harmonic minor", "melodic minor"]) if (SCALE_DEF[name].join(",") === set) { q = name; break; }
  const rootKey = toks[0].toLowerCase().replace(/♯/g, "#").replace(/♭/g, "b");
  const tbl = q === "major" ? `${rootKey} major scale` : q ? `${rootKey} minor scale` : null;
  const f = tbl ? getFingers(tbl, "scale", hand) : null;
  return { notes, label: (q ? `${keyName(toks[0].charAt(0).toUpperCase() + toks[0].slice(1), q)} ${q} scale` : `${rootName} scale`).toUpperCase(), mode: "scale", fingers: f ? f.slice(0, notes.length) : null, key: f ? tbl : null };
}


/* ── Any key, any spelling (owner report 2026-10-12: "Ab Major Scale won't play"; the chat answered with "A♭ major scale" and the play chip was not there).
   KNOWN is a table of 12 keys written in sharps, and the readers below match its keys as plain lower-case words, so an answer that spells the
   key A♭ / A-flat / เอแฟลต / 降A, or names a key the table does not hold (C♯ major, E♭ minor, G♭ major…), had no chip, and "C# major scale" and
   "Db minor scale" were answered with the OTHER quality of the same root. The scale or chord is now BUILT from the theory tables (SCALE_DEF,
   CHORD_DEF) for whichever root and quality the text names, so every key and spelling plays; the table stays as the fingering source. ── */
const TH_LETTER = { "เอ": "A", "บี": "B", "ซี": "C", "ดี": "D", "อี": "E", "เอฟ": "F", "จี": "G" };
export function normMusic(text) {
  let t = String(text == null ? "" : text);
  t = t.replace(/([A-Ga-g])\s*♭/g, "$1b").replace(/([A-Ga-g])\s*♯/g, "$1#");
  t = t.replace(/(?<![A-Za-z])([A-Ga-g])[ \-]?flat(?![a-z])/gi, (m, l) => l.toUpperCase() + "b").replace(/(?<![A-Za-z])([A-Ga-g])[ \-]?sharp(?![a-z])/gi, (m, l) => l.toUpperCase() + "#");
  t = t.replace(/(เอฟ|เอ|บี|ซี|ดี|อี|จี)\s*(แฟลต|แฟล็ต)/g, (m, l) => TH_LETTER[l] + "b").replace(/(เอฟ|เอ|บี|ซี|ดี|อี|จี)\s*(ชาร์ป|ชาร์พ|ชาร์ป)/g, (m, l) => TH_LETTER[l] + "#");
  t = t.replace(/降\s*([A-Ga-g])/g, (m, l) => l.toUpperCase() + "b").replace(/升\s*([A-Ga-g])/g, (m, l) => l.toUpperCase() + "#").replace(/(?<![A-Za-z])([A-G])\s*降(?!低)/g, "$1b").replace(/(?<![A-Za-z])([A-G])\s*升/g, "$1#");
  return t;
}
const RX_HARM = /harmonic|ฮาร์โมนิก|和声|和聲/i, RX_MEL = /melodic|เมโลดิก|旋律/i;
const RX_SCALEW = /\bscales?\b|สเกล|บันไดเสียง|音阶|音階/i, RX_CHORDW = /\bchords?\b|triad|คอร์ด|ไทรแอด|和弦/i;
const dispRoot = (r) => r.replace(/b$/, "♭").replace(/#$/, "♯");
/** the key's name as a score writes it: major D♭ E♭ F♯ A♭ B♭, minor C♯ E♭ F♯ G♯ B♭ (a flat key never shows a sharp, a sharp key never a flat) */
const KEY_MAJ = ["C","D♭","D","E♭","E","F","F♯","G","A♭","A","B♭","B"], KEY_MIN = ["C","C♯","D","E♭","E","F","F♯","G","G♯","A","B♭","B"];
const keyName = (root, quality) => { const i = pcIdx(String(root)); return i < 0 ? dispRoot(String(root)) : (quality === "major" ? KEY_MAJ : KEY_MIN)[i]; };
/** the sequence for ONE root and quality, built from the theory tables, or null */
export function keyedBuild(root, quality, mode, text, hand) {
  const r = pcIdx(root); if (r < 0) return null;
  const rootKey = CHROMA[r] === root.toUpperCase() ? root : root;   // keep the spelling the text used for the label
  const lo = String(text || "").toLowerCase();
  if (mode === "scale") {
    let q = quality === "minor" ? "natural minor" : quality;
    if (q === "natural minor") { if (RX_HARM.test(lo)) q = "harmonic minor"; else if (RX_MEL.test(lo)) q = "melodic minor"; }
    const R = root.charAt(0).toUpperCase() + root.slice(1), sc = scaleFromLesson({ root: R, quality: q }, hand);
    if (sc) sc.label = `${keyName(R, q)} ${q} scale`.toUpperCase();
    return sc;
  }
  let t = quality === "minor" ? "minor" : quality === "major" ? "major" : quality;
  const sev = /seventh|7th|เซเว่น|七/i.test(lo);
  if (t === "major" || t === "minor") {
    if (/dim|diminished|ดิมินิช|减/i.test(lo) && !/\bmajor\b|\bminor\b/.test(lo.replace(/diminished/g, ""))) t = sev ? "dim7" : "dim";
    else if (/aug|augmented|ออกเมนต์|增/i.test(lo)) t = "aug";
    else if (/sus2/.test(lo)) t = "sus2"; else if (/sus4|suspended/.test(lo)) t = "sus4";
    else if (t === "major" && /maj7|major seventh|major 7|เมเจอร์เซเว่น|大七/i.test(lo)) t = "maj7";
    else if (t === "minor" && /m7|min7|minor seventh|minor 7|ไมเนอร์เซเว่น|小七/i.test(lo)) t = "min7";
    else if (t === "major" && /dominant|\bseventh\b|\b7th\b|(?<![a-z])7(?![0-9])\s*chord|ดอมินันท์|属七/i.test(lo)) t = "7";
  }
  const def = CHORD_DEF[t]; if (!def) return null;
  const notes = def.map(st => { const abs = r + st; return CHROMA[abs % 12] + (4 + Math.floor(abs / 12)); });
  const rootDisp = dispRoot(root.charAt(0).toUpperCase() + root.slice(1));
  const names = { major: "major", minor: "minor", dim: "diminished", aug: "augmented", sus2: "sus2", sus4: "sus4", maj7: "major 7th", min7: "minor 7th", "7": "dominant 7th", "6": "6th", min6: "minor 6th", dim7: "diminished 7th" };
  const fingers = notes.length === 3 ? (hand === "left" ? TRIAD_FINGER_LH : TRIAD_FINGER_RH) : null;
  return { notes, label: `${rootDisp} ${names[t] || t} chord`.toUpperCase(), mode: "chord", fingers: fingers ? fingers.slice(0, 3) : null, key: null };
}
/** find the first "root + quality" the text names, in any of the spellings, and play it; null when it names none */
function keyedFromText(text, hand, scaleFirst, chordFirst) {
  const t = normMusic(text);
  const QW = "major|minor|diminished|augmented|dim|aug|maj|min|เมเจอร์|เมเจอร|ไมเนอร์|ไมเนอร|大调|大調|小调|小調|大三和弦|小三和弦";
  const cands = [];
  const rxB = new RegExp("(?<![A-Za-z0-9#])([A-G][#b]?)\\s*[-–]?\\s*(" + QW + ")(?![a-z])", "g");
  for (const m of t.matchAll(rxB)) cands.push({ i: m.index, root: m[1], qw: m[2], attached: false });
  const rxC = new RegExp("(" + QW + ")\\s*(?:scale|chord|สเกล|คอร์ด|音阶|音階|和弦)?\\s*(?:of|in|ของ|ใน)?\\s*([A-G][#b]?)(?![A-Za-z#])", "g");
  for (const m of t.matchAll(rxC)) cands.push({ i: m.index, root: m[2], qw: m[1], attached: false });
  const symOk = RX_CHORDW.test(t) || chordFirst;
  if (symOk) { const rxA = /(?<![A-Za-z0-9#])([A-G][#b]?)(maj7|M7|min7|m7|dim7|dim|aug|sus2|sus4|6|7|m)(?![A-Za-z0-9])/g; for (const m of t.matchAll(rxA)) cands.push({ i: m.index, root: m[1], qw: m[2], attached: true }); }
  if (!cands.length) return null;
  cands.sort((a, b) => a.i - b.i); const c = cands[0];
  let mode = scaleFirst ? "scale" : chordFirst ? "chord" : RX_SCALEW.test(t) && !(RX_CHORDW.test(t) && t.search(RX_CHORDW) < t.search(RX_SCALEW)) ? "scale" : "chord";
  if (c.attached) mode = "chord";
  let q;
  if (c.attached) { const sy = c.qw; q = sy === "m" ? "minor" : sy === "maj7" || sy === "M7" ? "maj7" : sy === "min7" || sy === "m7" ? "min7" : sy === "7" ? "7" : sy; }
  else q = /^dim|ดิมิ/i.test(c.qw) ? "dim" : /^aug|ออก/i.test(c.qw) ? "aug" : RX_MINOR.test(c.qw) ? "minor" : "major";
  if ((q === "dim" || q === "aug") && mode === "scale") return null;
  if (mode === "scale" && c.attached) return null;
  return keyedBuild(c.root, q, mode, t, hand);
}

/* ── three more things an answer can say that the chip could not play (owner, 2026-10-12: "some answers have no play button — I want to hear all of it on the piano") ──
   an INTERVAL ("a perfect fifth above C", "C to G is a major sixth"), a bare run of note names with no octave ("C E G B"), and a Roman-numeral
   PROGRESSION ("I – V – vi – IV in C"). Each is read only when the text clearly says it, and built from the theory tables. */
const IV_SEMIS = { "minor second": 1, "major second": 2, "minor third": 3, "major third": 4, "perfect fourth": 5, "tritone": 6, "augmented fourth": 6, "diminished fifth": 6, "perfect fifth": 7, "minor sixth": 8, "major sixth": 9, "minor seventh": 10, "major seventh": 11, "perfect octave": 12, "octave": 12 };
const ORD = { "2nd": "second", "3rd": "third", "4th": "fourth", "5th": "fifth", "6th": "sixth", "7th": "seventh" };
function intervalFromText(text) {
  const lo = String(text).toLowerCase().replace(/\b([2-7])(nd|rd|th)\b/g, (m) => ORD[m]);
  const m = /\b(minor|major|perfect|augmented|diminished)?\s*(second|third|fourth|fifth|sixth|seventh|octave|tritone)\b/.exec(lo); if (!m) return null;
  const name = m[1] ? `${m[1]} ${m[2]}` : m[2]; const semis = IV_SEMIS[name]; if (!semis) return null;
  if (!m[1] && m[2] !== "octave" && m[2] !== "tritone") return null;                          // "the second note" is not an interval
  const at = /(?:above|from|on|starting\s+(?:on|from)|up\s+from|จาก|从)\s*([A-G][#b]?)(?![A-Za-z#])/.exec(String(text));
  const pair = /(?<![A-Za-z0-9#])([A-G][#b]?)\s*(?:to|and|–|-|→|ถึง|到)\s*([A-G][#b]?)(?![A-Za-z0-9#])/.exec(String(text));
  const root = at ? at[1] : pair ? pair[1] : (/\binterval|ขั้นคู่|音程/i.test(lo) ? "C" : null); if (!root) return null;
  const r = pcIdx(root); if (r < 0) return null;
  const nm = (abs) => CHROMA[abs % 12] + (4 + Math.floor(abs / 12));
  const notes = [nm(r), nm(r + semis)];
  return { notes, label: `${dispRoot(root)} · ${name}`.toUpperCase(), mode: "seq", fingers: null, key: null };
}
function noteRunFromText(text) {
  if (!/note|chord|scale|key|interval|arpeggio|โน้ต|คอร์ด|สเกล|音|和弦|ตัวโน้ต/i.test(text)) return null;
  const m = /(?<![A-Za-z0-9#])((?:[A-G][#b]?[ \t,–\-→·]+){2,8}[A-G][#b]?)(?![A-Za-z0-9#])/.exec(text); if (!m) return null;
  const toks = m[1].split(/[ \t,–\-→·]+/).filter(Boolean); if (toks.length < 3) return null;
  const pcs = toks.map(t => pcIdx(t)); if (pcs.some(x => x < 0)) return null;
  if (toks.every(t => t.length === 1) && toks.length < 4 && new Set(toks).size < toks.length) return null;
  let abs = pcs[0]; const notes = [CHROMA[abs % 12] + "4"];
  for (let i = 1; i < pcs.length; i++) { let d = (pcs[i] - (abs % 12) + 12) % 12; if (d === 0) d = 12; abs += d; if (abs > 23) return null; notes.push(CHROMA[abs % 12] + (4 + Math.floor(abs / 12))); }
  return { notes, label: toks.map(t => dispRoot(t)).join(" · "), mode: "seq", fingers: null, key: null };
}
function progressionFromText(text, hand) {
  const m = /(?<![A-Za-z])((?:vii|iii|VII|III|IV|ii|vi|II|VI|V|I)°?)(?:\s*[–\-→>]+\s*(?:vii|iii|VII|III|IV|ii|vi|II|VI|V|I)°?){2,7}(?![A-Za-z])/.exec(String(text)); if (!m) return null;
  const romans = m[0].split(/\s*[–\-→>]+\s*/).map(x => x.replace("°", "")).filter(Boolean); if (romans.length < 3 || romans.some(r => ROMAN_DEGREE[r] == null)) return null;
  const k = /(?:in|key of|ใน|คีย์|调)\s*(?:the key of\s*)?([A-G][#b]?)(?![A-Za-z#])/.exec(String(text)); const keyId = k ? k[1] : "C";
  const notes = progressionNotes(romans, keyId); if (!notes.length) return null;
  return { notes, mode: "prog", fingers: romans.map(() => (hand === "left" ? PROG_FINGER_LH : PROG_FINGER_RH).slice()).flat(), chordSizes: romans.map(() => 3), chordLabels: progressionChordLabels(romans, keyId), label: `${romans.join(" – ")} · ${dispRoot(keyId)}`, key: null };
}

export function extractNotes(text, hand = "right", hint = null, forceKey = null) {
  if (!forceKey && typeof text === "string") {
    const exact = theoryDemo(text, hand) || checkClaim(text, hand)?.seq;
    if (exact && (!hint || hint === exact.mode)) return exact;
  }
  text = normMusic(text);
  const lo = text.toLowerCase();

  // The explicit hint (from the lesson the user picked) ALWAYS wins.
  let scaleFirst, chordFirst;
  if (hint === "scale") { scaleFirst = true; chordFirst = false; }
  else if (hint === "chord") { scaleFirst = false; chordFirst = true; }
  else {
    const wantsScale = /\bscale\b|สเกล|บันไดเสียง|音阶|音階/.test(lo);
    const wantsChord = /\bchord\b|triad|คอร์ด|ไทรแอด|和弦/.test(lo);
    scaleFirst = wantsScale && !wantsChord;
    chordFirst = wantsChord && !wantsScale;
  }

  // A lesson header that states root AND quality decides the sequence — what the chat prints is what the keys play.
  if (scaleFirst || (!chordFirst && /scale|สเกล|音阶|音階/i.test(lo))) {
    const sl = scaleLesson(text);
    if (sl) { const hit = scaleFromLesson(sl, hand); if (hit) return hit; }
    const run = scaleFromNoteRun(text, hand);
    if (run) return run;
  }

  // a root and a quality named in the text, in any spelling: build it from the theory tables (see keyedFromText)
  if (!forceKey) { const kt = keyedFromText(text, hand, scaleFirst, chordFirst); if (kt) return kt; if (!scaleFirst && !chordFirst) { const iv = intervalFromText(text); if (iv) return iv; } }

  // ── HIGHEST PRIORITY: an explicit key was chosen in the lesson picker ──
  // Build the exact entry for {forceKey + mode} and use it directly, ignoring
  // whatever other keys the AI may mention (e.g. comparing to C major).
  if (forceKey) {
    const root = forceKey.toLowerCase()          // "F#" -> "f#", "Bb" -> "bb"
      .replace(/♯/g, "#").replace(/♭/g, "b");
    const wantMode = scaleFirst ? "scale" : chordFirst ? "chord" : null;
    if (wantMode) {
      /* Which QUALIFIER to ask for, read off the text — the same test the
         non-forced branch below already uses. The candidate list used to be
         fixed with "major" first, so a lesson in ANY minor key was answered
         with that key's MAJOR scale whenever "c major scale" happened to be
         in KNOWN (it always is): asking for C minor scale played
         C-D-E-F-G-A-B-C. Order the candidates by what the text actually says
         and fall back to the other quality only if that one does not exist. */
      const wantMinor = lo.includes("minor") || lo.includes("min ") || /\bm\b/.test(lo) || hasMinorWord(lo);
      { const g = keyedBuild(forceKey.replace(/♯/g, "#").replace(/♭/g, "b"), wantMinor ? "minor" : "major", wantMode, text, hand); if (g) return g; }
      const qualities = wantMinor ? ["minor", "major"] : ["major", "minor"];
      const candidates = wantMode === "scale"
        ? [...qualities.map(q => `${root} ${q} scale`), `${root} scale`]
        : [...qualities.flatMap(q => [`${root} ${q}`, `${root} ${q.slice(0, 3)}`]), `${root} scale`];
      for (const cand of candidates) {
        const hit = KNOWN.find(e => e.k === cand && e.m === wantMode);
        if (hit) {
          const fingers = getFingers(hit.k, hit.m, hand);
          return { notes: hit.n, label: hit.k.toUpperCase(), mode: hit.m, fingers, key: hit.k };
        }
      }
      // last resort: any entry of this mode starting with the root
      const any = KNOWN.find(e => e.m === wantMode && e.k.startsWith(root));
      if (any) {
        const fingers = getFingers(any.k, any.m, hand);
        return { notes: any.n, label: any.k.toUpperCase(), mode: any.m, fingers, key: any.k };
      }
    }
  }

  // A key name only counts when it stands as its own word. Plain substring
  // matching meant the ordinary phrase "the major scale" contained "e major
  // scale", so a D-major lesson silently played, highlighted and labelled
  // itself as E major.
  const mentions = (k) => new RegExp("(?<![a-z#])" + k + "(?![a-z])").test(lo);

  // helper: among entries of the required mode, find the one whose key appears in text
  function matchInMode(mode) {
    const pool = KNOWN.filter(e => e.m === mode);
    for (const e of pool) {
      if (mentions(e.k)) return e;
    }
    return null;
  }

  // When a mode is forced, FIRST try to find a root mentioned in the text and
  // map it to that mode. e.g. text "F major" + hint scale  ->  "f major scale".
  if (scaleFirst || chordFirst) {
    const wantMode = scaleFirst ? "scale" : "chord";
    let e = matchInMode(wantMode);
    // "c scale" (no quality named) matched, but the text says minor in Thai/Chinese/English: that is the minor scale
    if (e && wantMode === "scale" && /^[a-g][#b]? scale$/.test(e.k) && hasMinorWord(lo) && !RX_MAJOR.test(lo)) {
      e = KNOWN.find(x => x.k === e.k.replace(" scale", " minor scale")) || e;
    }
    if (!e) {
      const roots = ["a#","c#","d#","f#","g#","ab","bb","db","eb","gb","a","b","c","d","e","f","g"];
      const qualifiers = lo.includes("minor") || lo.includes("min ") || /\bm\b/.test(lo) || hasMinorWord(lo) ? "minor" : "major";
      let foundRoot = null;
      // Our own lesson text states the key in its header ("🎼 Major scale · D").
      // That is authoritative — trust it over whatever the prose happens to contain.
      const hdr = /·[ \t]*([A-Ga-g][#b♯♭]?)[ \t]*$/m.exec(text);
      if (hdr) foundRoot = hdr[1].toLowerCase().replace(/♯/g, "#").replace(/♭/g, "b");
      for (const r of roots) {
        if (foundRoot) break;
        if (mentions(r + " major") || mentions(r + " minor") || mentions(r + "major") || mentions(r + "minor")) {
          foundRoot = r;
        }
      }
      if (foundRoot) {
        const want = wantMode === "scale"
          ? `${foundRoot} ${qualifiers} scale`
          : `${foundRoot} ${qualifiers}`;
        e = KNOWN.find(x => x.k === want) || KNOWN.find(x => x.m === wantMode && x.k.startsWith(foundRoot));
      }
    }
    if (e) {
      const fingers = getFingers(e.k, e.m, hand);
      return { notes: e.n, label: e.k.toUpperCase(), mode: e.m, fingers, key: e.k };
    }
  }

  // no forced mode (or nothing matched): plain longest-key-first scan
  for (const e of KNOWN) {
    if (mentions(e.k)) {
      const fingers = getFingers(e.k, e.m, hand);
      return { notes: e.n, label: e.k.toUpperCase(), mode: e.m, fingers, key: e.k };
    }
  }

  const rx = /(?<![A-Za-z])([A-Ga-g][#b]?)([45])(?!\d)/g;
  const raw = [];
  for (const m of text.matchAll(rx)) {
    let n = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
    n = n.replace(/Bb/,"A#").replace(/Eb/,"D#").replace(/Ab/,"G#").replace(/Db/,"C#").replace(/Gb/,"F#");
    n = n + m[2];
    if (NF[n] && !raw.includes(n)) raw.push(n);
  }
  if (raw.length) {
    const mode = (scaleFirst || raw.length >= 5) ? "scale" : "seq";
    const fingers = mode === "seq" && raw.length === 3 ? (hand === "left" ? TRIAD_FINGER_LH : TRIAD_FINGER_RH) : null;
    return { notes: raw, label: raw.join(" · "), mode, fingers, key: null };
  }
  // nothing keyed and no octave-numbered notes: an interval, a progression, or a bare run of note names the answer prints
  if (/\bmiddle c\b|โดกลาง|โด กลาง|中央\s*c/i.test(text)) return { notes: ["C4"], label: "MIDDLE C · C4", mode: "seq", fingers: null, key: null };
  return progressionFromText(text, hand) || intervalFromText(text) || noteRunFromText(text) || null;
}

export const INTERVAL_FEEL = {
  m2: { th: "เสียงเสียดสีที่สุด ตึงเครียด ต้องการคลี่คลายทันที", en: "the sharpest, most dissonant clash — it wants to resolve immediately", zh: "最尖锐、最不协和，急切地想要解决" },
  M2: { th: "ขั้นก้าวเล็ก ๆ ที่ทำนองส่วนใหญ่ใช้เดินเสียง", en: "a small melodic step — most tunes move by this distance", zh: "小步进，大多数旋律都靠它移动" },
  m3: { th: "เศร้า อบอุ่น เป็นฐานของคอร์ดไมเนอร์ทุกตัว", en: "sad and warm — the backbone of every minor chord", zh: "忧伤而温暖，是所有小三和弦的基础" },
  M3: { th: "สดใส มั่นคง เป็นฐานของคอร์ดเมเจอร์ทุกตัว", en: "bright and confident — the backbone of every major chord", zh: "明亮稳固，是所有大三和弦的基础" },
  P4: { th: "เปิดกว้าง ค่อนข้างมั่นคง แต่ยังรอการคลี่คลาย", en: "open and fairly stable, but still leans toward resolving", zh: "开阔而较稳定，但仍倾向于解决" },
  TT: { th: "ไม่มั่นคงที่สุดในดนตรี ฉายา 'ขั้นคู่ปีศาจ'", en: "the most unstable interval in music — nicknamed 'the devil's interval'", zh: "音乐中最不稳定的音程，绰号'魔鬼音程'" },
  P5: { th: "มั่นคงและทรงพลังที่สุด เป็นฐานของคอร์ดแทบทุกชนิด", en: "the most stable and powerful — almost every chord is built on it", zh: "最稳定有力，几乎所有和弦都建立在它之上" },
  m6: { th: "หวานปนเศร้า ให้ความรู้สึกโรแมนติก", en: "bittersweet — has a romantic, wistful color", zh: "苦乐参半，带着浪漫的色彩" },
  M6: { th: "หวาน อบอุ่น ให้ความรู้สึกมีความหวัง", en: "sweet, warm, and hopeful", zh: "甜美温暖，充满希望" },
  m7: { th: "กลิ่นอายแจ๊สซี่ อยากคลี่คลายลงมา", en: "jazzy — it wants to resolve downward", zh: "带着爵士味，渴望向下解决" },
  M7: { th: "ฝันลอย ซับซ้อน หรูหรา", en: "dreamy, sophisticated, and lush", zh: "梦幻、精致、华丽" },
  P8: { th: "โน้ตตัวเดียวกันในเสียงที่สูงขึ้น กลมกลืนที่สุดเท่าที่จะเป็นได้", en: "the same note an octave up — the most perfectly blended sound possible", zh: "同一个音高八度，是最完美融合的声音" },
};
export const TRIAD_FEEL = {
  major: { th: "เสียงสดใส มั่นคง มีความสุข", en: "bright, stable, happy", zh: "明亮、稳定、快乐", formula: "1–3–5" },
  minor: { th: "เสียงเศร้า นุ่มลึก ให้ความรู้สึกดิบ", en: "sad, soft, and raw", zh: "忧伤、柔和、真实", formula: "1–♭3–5" },
  dim: { th: "เสียงตึง อึดอัด ไม่มั่นคง มักใช้เชื่อมคอร์ด", en: "tense, uneasy, unstable — often used as a passing chord", zh: "紧张、压抑、不稳定，常用作过渡和弦", formula: "1–♭3–♭5" },
  aug: { th: "เสียงแปลก ลึกลับ ล่องลอย", en: "strange, mysterious, floating", zh: "奇特、神秘、飘忽", formula: "1–3–♯5" },
};
export const SEVENTH_FEEL = {
  maj7: { th: "หรูหรา นุ่มนวล ฟังสบาย", en: "lush and smooth — easy on the ear", zh: "华丽、柔顺、悦耳", formula: "1–3–5–7" },
  dom7: { th: "อยากคลี่คลายลงไป มักใช้ในบลูส์/แจ๊ส", en: "wants to resolve — a staple of blues and jazz", zh: "渴望解决，是蓝调与爵士的常客", formula: "1–3–5–♭7" },
  min7: { th: "นุ่ม เท่ ผ่อนคลาย", en: "soft, cool, and relaxed", zh: "柔和、酷、放松", formula: "1–♭3–5–♭7" },
  minmaj7: { th: "ลึกลับ สไตล์ธีมสายลับ", en: "mysterious — classic spy-movie sound", zh: "神秘，经典间谍片音色", formula: "1–♭3–5–7" },
  halfdim: { th: "หม่นเศร้า ตึงเครียดเบา ๆ", en: "melancholy, gently tense", zh: "忧郁，略带紧张", formula: "1–♭3–♭5–♭7" },
  dim7: { th: "ตึงที่สุดในกลุ่มนี้ ใช้เชื่อมคอร์ดได้อย่างนุ่มนวล", en: "the tensest of the group — a smooth connector between chords", zh: "此组中最紧张，是和弦间的圆滑过渡", formula: "1–♭3–♭5–♭♭7" },
  aug7: { th: "โดมินันต์แปลกๆ อยากคลี่คลายแบบมีสีสัน", en: "an edgy dominant that resolves with extra color", zh: "另类属和弦，带着色彩感解决", formula: "1–3–♯5–♭7" },
  augmaj7: { th: "ฝันลอย ล้ำสมัย", en: "dreamy and futuristic", zh: "梦幻、前卫", formula: "1–3–♯5–7" },
};

/* ── Scale theory: the app's own authority on what a scale contains ──────────
   Two separate jobs, deliberately kept apart:

   SOUND is chromatic. The audio engine indexes a sharps-only table, so a
   played E-flat is the same key as a played D-sharp and nothing downstream
   cares which name it was given.

   NOTATION is not. A scale is spelled with each letter A-G used exactly once,
   and which accidental lands on that letter follows from the letter, not from
   the pitch. E-flat major is E♭ F G A♭ B♭ C D — never D♯ F G G♯ A♯ C D, which
   is what a sharps-only transpose produces and what this app used to print on
   every pathway lesson outside the key of C. C harmonic minor is the sharpest
   example: its seventh is B natural, and the flat sixth is A♭, so spelling it
   chromatically gives "G♯ B" where the theory says "A♭ B".

   spellScale() therefore walks LETTERS, not semitones: degree i always takes
   the i-th letter above the tonic, and the accidental is whatever closes the
   gap between that letter's natural pitch and the pitch the formula asks for.
   That is what produces E♯ in F♯ major and C♭/F♭ in A♭ minor — both correct,
   and both unreachable by a chromatic spelling. ─────────────────────────── */
const SPELL_LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// −2..+2 as real accidental glyphs; double-flat/double-sharp are genuinely
// needed (G♯ harmonic minor's seventh is F𝄪) so they are not clamped away.
const ACC_GLYPH = { "-2": "𝄫", "-1": "♭", "0": "", "1": "♯", "2": "𝄪" };

/* Semitone offsets from the tonic. The three minor forms differ only in the
   6th and 7th degrees, which is the whole point of teaching them together:
     natural  ♭6 ♭7   — the key signature, nothing raised
     harmonic ♭6  7   — raised 7th gives a real leading note, and the augmented
                        2nd between ♭6 and 7 is what makes it sound the way it does
     melodic   6  7   — ascending only; classical practice descends as natural
                        minor, which is why melodic carries its own down[] */
export const SCALE_TYPES = {
  major:          { up: [0, 2, 4, 5, 7, 9, 11, 12], steps: "W-W-H-W-W-W-H" },
  natural_minor:  { up: [0, 2, 3, 5, 7, 8, 10, 12], steps: "W-H-W-W-H-W-W" },
  harmonic_minor: { up: [0, 2, 3, 5, 7, 8, 11, 12], steps: "W-H-W-W-H-A2-H" },
  melodic_minor:  { up: [0, 2, 3, 5, 7, 9, 11, 12], steps: "W-H-W-W-W-W-H",
                    down: [12, 10, 8, 7, 5, 3, 2, 0], downSteps: "W-W-H-W-W-H-W" },
};

/* The 12 minor keys as they are actually written. The key picker is spelled
   for major keys, where D♭ and A♭ are the standard choices; their minors are
   not — D♭ minor would need eight flats. C♯ minor (4♯) and G♯ minor (5♯) are
   the real keys, so a minor scale re-spells those two tonics before spelling
   the scale. The rest already match: E♭ minor (6♭) and B♭ minor (5♭) are the
   conventional choices over D♯/A♯ minor, and F♯ minor (3♯) over G♭ minor. */
const MINOR_TONIC_RESPELL = { Db: "C#", Ab: "G#" };

function accGlyph(n) {
  const k = String(Math.max(-2, Math.min(2, n)));
  return ACC_GLYPH[k] != null ? ACC_GLYPH[k] : (n < 0 ? "♭".repeat(-n) : "♯".repeat(n));
}

// "Eb" → { letter: "E", acc: -1 }; accepts ♯/♭ glyphs as well as #/b
export function splitTonic(id) {
  const m = String(id || "C").replace("♯", "#").replace("♭", "b").match(/^([A-Ga-g])(#|b)?$/);
  if (!m) return { letter: "C", acc: 0 };
  return { letter: m[1].toUpperCase(), acc: m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0 };
}

/* One note named by its LETTER first: letter index li (0 = C … 6 = B, wrapping) carrying pitch class pc. The accidental is
   whatever closes the gap (−2..+2), so the letter a degree asks for is never traded for a nicer-looking one. */
export function spellLetterPc(li, pc) {
  const letter = SPELL_LETTERS[((li % 7) + 7) % 7];
  let acc = ((pc - LETTER_SEMI[letter]) % 12 + 12) % 12;
  if (acc > 6) acc -= 12;
  return letter + accGlyph(acc);
}

/* The tonic of a key as it is written: "Bb" → "B♭". A MINOR key on D♭ or A♭ is written C♯ / G♯ minor (MINOR_TONIC_RESPELL),
   the same rule the scale lessons follow; D♭ minor would need eight flats. */
export function keyTonicName(keyId, quality) {
  const id = String(keyId || "C").replace("♭", "b").replace("♯", "#");
  const t = splitTonic(quality === "minor" ? (MINOR_TONIC_RESPELL[id] || id) : id);
  return t.letter + accGlyph(t.acc);
}

/* ── One name for every note (2026-12-13) ──
   A lesson PLAYS the sharps-only table (C#4, D#4: what the synth, the keys and the judging index) and PRINTS its own spelling
   (D♭, E♭: the lesson text). lessonSpelling() pairs the two once, for everything else on screen that names a note of that
   lesson: `names` for the finger chart (one per note, octave digits dropped) and `map` (sharps pitch class → name) for Practice
   (dispPc). A name whose pitch is not the note's pitch is never printed: the whole spelling is refused (null) instead, and the
   screens fall back to the sharps they showed before. The chart and Practice write the same glyphs, double ones included
   (B𝄫 in a diminished 7th on C, F𝄪 in G♯ harmonic minor): Practice's sung name (solfegeOf in PracticeOverlay.tsx) counts the
   accidentals of the name it is given (spelledAcc's rule), so B𝄫 is sung "Ti𝄫" / "ที𝄫", the pitch of the white A it judges. */
const _ACC_OF = { "#": 1, "♯": 1, "b": -1, "♭": -1, "\u{1d12a}": 2, "\u{1d12b}": -2, "x": 2 };
export function spelledAcc(name) {
  let a = 0;
  for (const ch of String(name == null ? "" : name).replace(/-?\d+$/, "").slice(1)) a += _ACC_OF[ch] || 0;
  return a;
}
function _glyphName(nm) {
  const s = String(nm).replace(/-?\d+$/, "");
  return s.charAt(0).toUpperCase() + accGlyph(spelledAcc(s));
}
export function lessonSpelling(notes, spelled) {
  if (!Array.isArray(notes) || !Array.isArray(spelled) || !notes.length || spelled.length !== notes.length) return null;
  const names = [], map = {};
  for (let i = 0; i < notes.length; i++) {
    const pc = String(notes[i] == null ? "" : notes[i]).replace(/-?\d+$/, "");
    const idx = CHROMA.indexOf(pc);
    const raw = String(spelled[i] == null ? "" : spelled[i]).replace(/-?\d+$/, "");
    const L = raw.charAt(0).toUpperCase();
    if (idx < 0 || LETTER_SEMI[L] == null) return null;
    if ((((LETTER_SEMI[L] + spelledAcc(raw)) % 12) + 12) % 12 !== idx) return null;
    const nm = _glyphName(raw);
    names.push(nm);
    if (!map[pc]) map[pc] = nm;
  }
  return { names, map };
}
/* A spelled name with the octave the letter is written in: the octave belongs to the LETTER, so C♭ over B4 is "C♭5" and E♯
   over F4 is "E♯4". `note` is the played (sharps) note. */
export function spelledWithOctave(name, note) {
  const m = /^([A-G]#?)(-?\d+)$/.exec(String(note == null ? "" : note));
  const nm = _glyphName(name);
  if (!m) return nm;
  const midi = (parseInt(m[2], 10) + 1) * 12 + CHROMA.indexOf(m[1]);
  return nm + (Math.floor((midi - spelledAcc(nm)) / 12) - 1);
}

/* Spell one scale as display text: ["E♭","F","G","A♭","B♭","C","D","E♭"].
   `pattern` is semitone offsets from the tonic (SCALE_TYPES[...].up/.down). */
export function spellScale(tonicId, pattern, opts) {
  const o = opts || {};
  const tonic = splitTonic(o.minor ? (MINOR_TONIC_RESPELL[tonicId] || tonicId) : tonicId);
  const li0 = SPELL_LETTERS.indexOf(tonic.letter);
  const rootSemi = LETTER_SEMI[tonic.letter] + tonic.acc;
  const asc = !(pattern[0] > pattern[pattern.length - 1]);
  return pattern.map((sem, i) => {
    // Degree i takes the i-th letter above (or below) the tonic — descending
    // runs walk the letters backwards so melodic minor's down[] still spells
    // one letter per degree instead of repeating one.
    const step = asc ? i : -i;
    const li = ((li0 + step) % 7 + 7) % 7;
    const letter = SPELL_LETTERS[li];
    const want = ((rootSemi + sem) % 12 + 12) % 12;
    let acc = want - LETTER_SEMI[letter];
    if (acc > 6) acc -= 12;
    if (acc < -6) acc += 12;
    return letter + accGlyph(acc);
  });
}

/* The same letter-first rule for a chord or interval built on a root: each
   member takes the letter its DEGREE names, so a C minor triad is C–E♭–G
   (third = some kind of E) and never C–D♯–G. `degrees` pairs each chord tone's
   scale degree (1-based, 1=root, 3=third, 7=seventh) with its semitone offset. */
export function spellFromRoot(rootId, degrees, opts) {
  const o = opts || {};
  const tonic = splitTonic(o.minor ? (MINOR_TONIC_RESPELL[rootId] || rootId) : rootId);
  const li0 = SPELL_LETTERS.indexOf(tonic.letter);
  const rootSemi = LETTER_SEMI[tonic.letter] + tonic.acc;
  return degrees.map(([deg, sem]) => {
    const li = ((li0 + (deg - 1)) % 7 + 7) % 7;
    const letter = SPELL_LETTERS[li];
    const want = ((rootSemi + sem) % 12 + 12) % 12;
    let acc = want - LETTER_SEMI[letter];
    if (acc > 6) acc -= 12;
    if (acc < -6) acc += 12;
    return letter + accGlyph(acc);
  });
}

export const KEYS_12 = [
  { id: "C",  name: "C",  th: "โด",        zh: "C",  black: false },
  { id: "G",  name: "G",  th: "ซอล",       zh: "G",  black: false },
  { id: "D",  name: "D",  th: "เร",        zh: "D",  black: false },
  { id: "A",  name: "A",  th: "ลา",        zh: "A",  black: false },
  { id: "E",  name: "E",  th: "มี",        zh: "E",  black: false },
  { id: "B",  name: "B",  th: "ที",        zh: "B",  black: false },
  { id: "F",  name: "F",  th: "ฟา",        zh: "F",  black: false },
  { id: "F#", name: "F♯", th: "ฟาชาร์ป",   zh: "F♯", black: true  },
  { id: "Db", name: "D♭", th: "เรแฟลต",    zh: "D♭", black: true  },
  { id: "Ab", name: "A♭", th: "ลาแฟลต",    zh: "A♭", black: true  },
  { id: "Eb", name: "E♭", th: "มีแฟลต",    zh: "E♭", black: true  },
  { id: "Bb", name: "B♭", th: "ทีแฟลต",    zh: "B♭", black: true  },
];

export const LESSON_MODE = "__lesson__";

export let _ac = null;
export function getAC() {
  if (!_ac) _ac = new (window.AudioContext || window.webkitAudioContext)();
  // browsers suspend the context until a user gesture; resume so sound actually
  // plays (especially on iOS/Safari where it stays suspended otherwise)
  if (_ac.state === "suspended" && _ac.resume) _ac.resume();
  return _ac;
}
/* ── master audio bus: global volume + a touch of reverb for a warm piano ── */
export let _sfxVol = 0.9, _sfxMuted = false, _busGain = null, _busCtx = null, _busSum = null;
/* True while a real piano is being listened to (a Play Along player whose notes reach the game through the
   microphone): the game's own sounds then keep to what the pitch detector cannot take for a note — noise far above
   the piano's range (the detector filters everything over 2.6 kHz out before it listens) — instead of the sweeps,
   chimes and clicks that lie inside it. See setMicSafe, called by Play Along. */
export let _micSafe = false;
export function setMicSafe(v) { _micSafe = !!v; }
/* A short burst of narrow-band noise far above the piano: the mic-safe voice of a chime, a tick or a whoosh — heard as
   a shimmer, and nothing a pitch detector can read as a note (a sine up there would be read as one a good deal lower). */
export function hfPing(ac, dest, t0, f, vol, tail) {
  const src = ac.createBufferSource(); src.buffer = _accNoise(ac); src.loop = true;
  const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = 6;
  const g = ac.createGain(); g.gain.value = 0.0001;   // (a gain is 1 until its first automation point: the source can start a sample before it, and that one sample is a click)
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);
  src.connect(bp); bp.connect(g); g.connect(dest); src.start(t0); src.stop(t0 + tail + 0.03);
}
export function setSfxVol(v) { _sfxVol = Math.max(0, Math.min(1, v)); if (_busGain) _busGain.gain.value = _sfxMuted ? 0 : _sfxVol; }
export function setSfxMuted(m) { _sfxMuted = !!m; if (_busGain) _busGain.gain.value = _sfxMuted ? 0 : _sfxVol; }
export function getSfxVol() { return _sfxVol; }
export function getSfxMuted() { return _sfxMuted; }
/* The end of the bus: where the dry sounds and the room meet, in front of the ceiling. The free-running metronome plays into
   THIS and not into audioBus() — it is a switch of its own and has always stayed audible with the effects muted — but it
   still gets the ceiling like everything else. */
export function audioOut() {
  const { ac } = audioBus();
  return { ac, out: _busSum || ac.destination };
}
export function audioBus() {
  const ac = getAC();
  if (_busGain && _busCtx === ac) return { ac, bus: _busGain };
  _busCtx = ac;
  _busGain = ac.createGain();
  _busGain.gain.value = _sfxMuted ? 0 : _sfxVol;
  /* P09 · the dry bus and the room meet in one place, and that place ends in a soft ceiling (bus-master.ts: transparent
     below −3.6 dBFS, never above −0.9 dBFS) before the speakers. Every game sound that goes through the bus — the band, the
     player's note, the ding, the stingers, the crowd, the miss — is therefore stacked safely, however many land together. */
  const sum = ac.createGain();
  _busSum = sum;
  _busGain.connect(sum);
  try {
    const lim = ac.createWaveShaper();
    lim.curve = LIMIT_CURVE; lim.oversample = "2x";
    sum.connect(lim); lim.connect(ac.destination);
  } catch (e) { sum.connect(ac.destination); }
  /* ── the reverb tail is built OFF the critical path ──
     The impulse response is a hundred and thirty thousand samples of noise
     under a decay curve, generated by hand. It used to be built inline, which
     meant whatever asked for sound FIRST paid for it: opening a PvP fight
     spent ninety milliseconds here before the arena could draw, and that is a
     tail nobody has heard yet. The dry bus is live the moment this returns;
     the convolver joins it on the next idle turn — the same impulse, the same
     blend, just not in front of the first frame. */
  const addTail = () => {
    if (!_busGain || _busCtx !== ac) return;
    try {
      const conv = ac.createConvolver();
      /* The room (bus-master.ts, the same function the offline lab measures): 18 ms of nothing in front of it, so the
         piano's attack stays an attack; a few early reflections, a different set in each ear; then a damped tail that
         rises over 25 ms and darkens as it dies. The two ears get independent noise, so the room is wide and still folds
         to mono without a hole. ConvolverNode.normalize defaults to true, so the browser rescales the response itself —
         every channel is unit-energy already so that the offline measurement and the browser agree.
         Measured with scripts/verify-audio-bus-ir.mjs: the reverb arriving in the first 50 ms sits about 19 dB under the
         following 200 ms (the old, flat tail: 12.6 dB, the pre-delay alone: 16.9 dB), and BUS_WET puts the room at the
         same level in the music's own range as the flat tail had (a damped tail is +2.3 dB louder there at the same gain). The room is
         seeded: every device plays the very room the lab measures. */
      const irs = buildBusImpulse(ac.sampleRate, busRnd(BUS_SEED));
      const buf = ac.createBuffer(2, irs[0].length, ac.sampleRate);
      buf.getChannelData(0).set(irs[0]); buf.getChannelData(1).set(irs[1]);
      conv.buffer = buf;
      const wet = ac.createGain(); wet.gain.value = BUS_WET;
      _busGain.connect(conv); conv.connect(wet); wet.connect(sum);
    } catch (e) {}
  };
  if (typeof requestIdleCallback === "function") requestIdleCallback(addTail, { timeout: 500 });
  else setTimeout(addTail, 0);
  return { ac, bus: _busGain };
}
// Decode before the first gesture without opening an audio output.
let pianoGeneration = 0;
export function preloadPianoSamples() {
  try { return loadBandSamples(getAC(), [PIANO_SAMPLE]); } catch { return Promise.resolve(false); }
}
if (typeof window !== "undefined" && typeof OfflineAudioContext !== "undefined") {
  try { loadBandSamples(new OfflineAudioContext(1, 1, 44100), [PIANO_SAMPLE]).catch(() => {}); } catch {}
}
function awaitGrand(ac, play) {
  if (sampleReady(PIANO_SAMPLE)) return false;
  const generation = pianoGeneration, at = Date.now();
  loadBandSamples(ac, [PIANO_SAMPLE]).then(ok => {
    if (ok && !_sfxMuted && generation === pianoGeneration && Date.now() - at < 1000) play();
  }).catch(() => {});
  return true;
}
// Every oscillator/gain pair playPianoNote has started that hasn't finished
// ringing out yet — tracked so stopAllPianoNotes() can actually silence them
// (self-pruned via each oscillator's own onended, so this never grows unbounded).
export let _activeNotes = [];
/* When a piano note was last sounded (a key under a finger, a demo, a hint) or an answer was last judged. A rest point
   (learner-signal.ts isRestPoint) needs a few quiet seconds after it, so the Auto Teaching card never lands on someone who
   is playing. Stamped before the mute check: a muted piano is still being played. */
let _lastInputAt = 0;
export function markLearnerInput() { _lastInputAt = Date.now(); }
export function learnerInputAgo() { return _lastInputAt ? Date.now() - _lastInputAt : null; }
export function playPianoNote(note, dur = 0.7, velocity = 1) {
  try {
    _lastInputAt = Date.now();
    if (_sfxMuted) return;
    const f = NF[note]; if (!f) return;
    // This plays through the same speaker any active mic-based pitch listener is
    // listening to (Practice Mode's "correct!" confirmation, Play Along, etc.) — on
    // a phone without headphones the mic hears its own echo and can misread it as
    // the learner's next note. Blacklist this exact pitch for as long as it's
    // audible, same mechanism the falling-notes game already uses for its own sfx.
    _accMarkSuppress(f, 50, Date.now() + dur * 1000 + 300);
    const { ac, bus } = audioBus();
    if (awaitGrand(ac, () => playPianoNote(note, dur, velocity))) return;
    for (const entry of pianoNote(ac, bus, f, ac.currentTime, { dur, velocity })) {
      _activeNotes.push(entry);
      entry.osc.onended = () => { const i = _activeNotes.indexOf(entry); if (i >= 0) _activeNotes.splice(i, 1); };
    }
  } catch (e) {}
}
// Press-and-hold pair for the on-screen keyboard: startPianoNote() begins the
// tone with a gentle decay-while-held (real piano keys keep losing energy even
// sustained, they just don't go silent) and does NOT schedule a stop —
// releasePianoNote() ramps whichever gain the hold-decay has reached down to
// silence over releaseTime. Kept separate from playPianoNote() (a fire-and-
// forget one-shot used by demo playback, chime feedback, backing chords, etc.)
// rather than folding hold-detection into it, since those callers don't have
// a "release" moment to call back into.
/* ── The first key anyone pressed made no sound ──
   A browser hands out an AudioContext in the "suspended" state and its clock
   is FROZEN at 0 until a user gesture resumes it. resume() is asynchronous, so
   a note scheduled during that same gesture is written against a clock that
   has not started: measured on the live build, the first tap scheduled its
   five voices at t=0 with the envelope ending at 0.29s, and by the time audio
   actually began flowing the clock read 1.22s. The whole note was already
   almost a second in the past. It never played.

   Only the first press was affected — by the second, the context was running.
   But the first press is the one that matters here: the entire first screen is
   a piano with no lesson to pick and no account to make, on the promise that
   you press a key and hear it. That promise has been failing for every new
   visitor, which is the likeliest reason 105 people saw the keyboard today and
   two touched it.

   So when the clock is not running yet, hand the caller a handle immediately
   and build the voices once it is. The key still lights and still feels
   pressed; the sound simply waits the fraction of a second it has to. */
function _buildPianoVoices(handle, f, velocity) {
  try {
    const { ac, bus } = audioBus();
    if (_sfxMuted || handle.generation !== pianoGeneration || awaitGrand(ac, () => _buildPianoVoices(handle, f, velocity))) return;
    /* a held key (no `dur`): piano-voice.ts lets it ring its own aftersound out, as a real key does, and releasePianoNote() is the damper */
    for (const entry of pianoNote(ac, bus, f, ac.currentTime, { dur: null, velocity: Math.max(0.15, Math.min(1, velocity)) })) {
      _activeNotes.push(entry);
      entry.osc.onended = () => { const i = _activeNotes.indexOf(entry); if (i >= 0) _activeNotes.splice(i, 1); };
      handle.voices.push(entry);
    }
    /* A quick tap lets go before a waking clock is ready, so by the time we get
       here the key is already up. Play the short note it actually asked for
       rather than nothing — cancelling it was the first version of this fix,
       and it turned "the first key is silent" into "the first key is still
       silent", which is how it was caught. */
    if (handle.released) releasePianoNote(handle, 0.18);
  } catch (e) {}
}

let _firstKeyTracked = false;   // piano_key_press (GA4): the FIRST key of this page load only, never every press
export function startPianoNote(note, velocity = 1) {
  try {
    _lastInputAt = Date.now();
    if (_sfxMuted) return null;
    const f = NF[note]; if (!f) return null;
    if (!_firstKeyTracked) { _firstKeyTracked = true; trackEvent("piano_key_press", {}); }
    // Hold duration isn't known yet, so suppress mic self-echo for a generous
    // window; releasePianoNote() re-suppresses for the release tail below.
    _accMarkSuppress(f, 50, Date.now() + 6000);
    const { ac } = audioBus();
    const handle = { note, voices: [], released: false, generation: pianoGeneration };
    if (ac.state === "suspended") {
      // wait for the clock, then play — see the note above
      Promise.resolve(ac.resume && ac.resume())
        .then(() => _buildPianoVoices(handle, f, velocity), () => {});
      return handle;
    }
    _buildPianoVoices(handle, f, velocity);
    return handle;
  } catch (e) { return null; }
}

export function releasePianoNote(handle, releaseTime = 0.22) {
  if (!handle) return;
  // a note still queued behind a resuming audio clock must never start now
  handle.released = true;
  try {
    const ac = _busCtx || getAC();
    const t0 = ac.currentTime;
    const f = NF[handle.note];
    if (f) _accMarkSuppress(f, 50, Date.now() + releaseTime * 1000 + 200);
    for (const { osc, g, attackEnd, peak } of handle.voices) {
      // Even a tap released during decoding should finish its hammer attack.
      const end = Math.max(t0, attackEnd || 0);
      const cur = end > t0 ? peak : g.gain.value;
      g.gain.cancelScheduledValues(end);
      if (end > t0) g.gain.exponentialRampToValueAtTime(cur, end);
      else g.gain.setValueAtTime(Math.max(cur, 0.0001), end);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + releaseTime);
      try { osc.stop(t0 + releaseTime + 0.05); } catch (e2) { /* this voice has already ended; the others still need their release */ }
    }
  } catch (e) {}
}
// metronome click (into the end of the bus, past the effects volume, so it stays audible/independent — but under the ceiling)
export function playClick(accent) {
  try {
    const { ac, out } = audioOut(), t0 = ac.currentTime;   // P09 · through the ceiling (not the effects volume: the metronome is its own switch)
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = "square";
    osc.frequency.value = accent ? 2000 : 1300;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, t0 + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
    osc.connect(g); g.connect(out);
    osc.start(t0); osc.stop(t0 + 0.06);
  } catch (e) {}
}

/* The miss buzz used to go straight to the speakers, so it was the one game
   sound the "sound effects off" switch could not silence, and it sat louder
   than the music. It goes through the effects bus now, at about half the
   old level. */
/* P06 — a miss is a soft, muted "thud" now, not a saw-tooth buzz: the music has stumbled, nobody is being scolded (this is
   a learning app, children play it). `soft` (kind mode) takes it down another third. The band answers a miss on its own
   side (band.miss(): its pitched voices dull for a beat while the drums keep going). */
export function playMiss(soft?, safe?) {
  try {
    _lastInputAt = Date.now();   // a wrong answer is an answer
    if (_sfxMuted) return;
    const k = soft === true ? 0.65 : 1;                 // anything but a literal true (an event object, say) is the normal level
    const { ac, bus } = audioBus(), t0 = ac.currentTime;
    if (_micSafe || safe === true) {   // safe: the caller has a microphone open of its own (Practice Mode) and asks for the mic-safe voice         // the same fall, as a sweep of noise far above the piano (a mic is listening for its next note)
      const src = ac.createBufferSource(); src.buffer = _accNoise(ac); src.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 3;
      bp.frequency.setValueAtTime(7500, t0); bp.frequency.exponentialRampToValueAtTime(3600, t0 + 0.18);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.36 * k, t0 + 0.01); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
      src.connect(bp); bp.connect(ng); ng.connect(bus); src.start(t0); src.stop(t0 + 0.22);
      return;
    }
    // the thud: a burst of noise closed to ~300 Hz (a hand on a pillow) with a short low sine falling under it
    const nz = ac.createBufferSource(); nz.buffer = _accNoise(ac); nz.loop = true;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(420, t0); lp.frequency.exponentialRampToValueAtTime(240, t0 + 0.1);
    const ng = ac.createGain(); ng.gain.value = 0.0001;
    ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.16 * k, t0 + 0.006); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
    nz.connect(lp); lp.connect(ng); ng.connect(bus); nz.start(t0); nz.stop(t0 + 0.14);
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, t0);
    osc.frequency.exponentialRampToValueAtTime(82, t0 + 0.12);
    // a falling tone right after a missed note is exactly what a mic listening for the next one hears
    // as a "note" — the whole sweep (62–250 Hz) is kept out of the detector while it sounds
    _accMarkSuppress(125, 1200, Date.now() + 320);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.055 * k, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
    osc.connect(g); g.connect(bus);
    osc.start(t0); osc.stop(t0 + 0.18);
  } catch (e) {}
}
/* A metronome click at an exact time on the audio clock — scheduled ahead,
   so it lands on the beat even when the frame that asked for it was late.
   Play Along keeps its click on the song's own beat grid with this; the
   free-running metronome (setInterval) drifts off the falling notes. */
export function playClickAt(when, accent, vol = 1, off = false, own = false) {
  try {
    // own: the app-wide metronome. It is its own switch, so it is not silenced by "sound effects off" and does not follow the
    // effects volume: it goes to the end of the bus, under the ceiling, where the old square click went.
    if (_sfxMuted && !own) return;
    const { ac, bus: fxBus } = audioBus();
    const bus = own ? audioOut().out : fxBus;
    const t0 = Math.max(ac.currentTime, when);
    if (_micSafe) {                       // a tick of noise far above the piano: a tone in its range is read as notes (no off-beat tick here: the mic gets the beat ticks only)
      if (!off) hfPing(ac, bus, t0, accent ? 5200 : 4300, (accent ? 1.4 : 0.9) * vol, 0.03);
      return;
    }
    const until = Date.now() + Math.max(0, (t0 - ac.currentTime) * 1000) + 120;
    if (off) {                            // P15 — the off-beat: a quiet hat tick (noise above 7 kHz) so the half-beat is felt
      const n = ac.createBufferSource(); n.buffer = _accNoise(ac); n.loop = true;
      const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 7000; hp.Q.value = 0.7;
      const ng = ac.createGain(); ng.gain.value = 0.0001;
      ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.075 * vol, t0 + 0.002); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.028);
      n.connect(hp); hp.connect(ng); ng.connect(bus); n.start(t0); n.stop(t0 + 0.04);
      return;
    }
    /* P15 — a wood block, not the square-wave buzz: a short triangle (800 Hz, the accent a fourth higher and louder) with a tick of
       noise on the attack. A triangle's overtones are the odd ones, so the 3rd is blacklisted from the pitch detector with the
       fundamental (the buzz it replaces had a square's whole series, only its base was marked). */
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = "triangle";
    const f = accent ? 1050 : 800;
    osc.frequency.setValueAtTime(f * 1.08, t0); osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.012);
    _accMarkSuppress(f, 90, until);
    _accMarkSuppress(f * 3, 90, until);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime((accent ? 0.4 : 0.26) * vol, t0 + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
    osc.connect(g); g.connect(bus);
    osc.start(t0); osc.stop(t0 + 0.07);
    const tk = ac.createBufferSource(); tk.buffer = _accNoise(ac); tk.loop = true;
    const tb = ac.createBiquadFilter(); tb.type = "bandpass"; tb.frequency.value = accent ? 3400 : 2800; tb.Q.value = 1.6;
    const tg = ac.createGain(); tg.gain.value = 0.0001;
    tg.gain.setValueAtTime(0.0001, t0); tg.gain.exponentialRampToValueAtTime((accent ? 0.1 : 0.07) * vol, t0 + 0.001); tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.012);
    tk.connect(tb); tb.connect(tg); tg.connect(bus); tk.start(t0); tk.stop(t0 + 0.02);
  } catch (e) {}
}
// rocket launch — a quick airy whoosh (band-passed noise sweeping upward).
// Pure noise = no periodic pitch, so the game's autocorrelation mic gate ignores it.
export function playWhoosh() {
  try {
    if (_sfxMuted) return;
    const { ac, bus } = audioBus(), t0 = ac.currentTime;
    const src = ac.createBufferSource(); src.buffer = _accNoise(ac); src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(_micSafe ? 4300 : 420, t0);
    bp.frequency.exponentialRampToValueAtTime(_micSafe ? 9500 : 3400, t0 + 0.17);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.1, t0 + 0.03);   // half what it was: it sits under the band now
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    src.connect(bp); bp.connect(g); g.connect(bus);
    src.start(t0); src.stop(t0 + 0.22);
  } catch (e) {}
}
// meteor impact — deep cinematic boom (sub sine drop) + debris crackle (filtered noise).
// The sine sweep lives at 120→34Hz, far below the game's C4 (261.6Hz) note range,
// and gets a suppression band anyway so the mic can never mistake it for a note.
export function playBoom(big) {
  try {
    if (_sfxMuted) return;
    const { ac, bus } = audioBus(), t0 = ac.currentTime;
    const o = ac.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(120, t0);
    o.frequency.exponentialRampToValueAtTime(34, t0 + 0.28);
    const og = ac.createGain();
    og.gain.setValueAtTime(big ? 0.26 : 0.17, t0);   // about half: the band's kick owns the low end now
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
    o.connect(og); og.connect(bus); o.start(t0); o.stop(t0 + 0.34);
    const n = ac.createBufferSource(); n.buffer = _accNoise(ac);
    const lp = ac.createBiquadFilter(); lp.type = _micSafe ? "highpass" : "lowpass";
    lp.frequency.setValueAtTime(_micSafe ? 4500 : 2600, t0);
    lp.frequency.exponentialRampToValueAtTime(_micSafe ? 6500 : 320, t0 + 0.25);   // with a mic listening the crackle is all above the piano
    const ng = ac.createGain();
    ng.gain.setValueAtTime(big ? 0.14 : 0.09, t0);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
    n.connect(lp); lp.connect(ng); ng.connect(bus); n.start(t0); n.stop(t0 + 0.3);
    _accMarkSuppress(70, 1000, Date.now() + 350);
  } catch (e) {}
}
/* P11 — the room reacts. Applause is noise whose loudness is a run of random little bursts (one source, one filter pair, one gain
   with a few dozen automation points: nothing is built per clap), swelling over `secs` and fading; level 2 and up add a breathy
   "whoo" (two formant-filtered sweeps of noise). Positive only: this is a learning app for children, there are no boos.
   Level 1 a Fever, 2 a milestone, 3 a Mega or a three-star finish. Never longer than 2.5 s.
   Mic: a pianist's microphone gets the claps only above 4.5 kHz and at 40 % of the level (the detector removes everything over 2.6 kHz
   before it listens, and noise below that would only lower the clarity of the player's real note); no "whoo" at all. A tapper
   keeps the whoo, whose band (300 Hz – 1.2 kHz) is blacklisted from the detector for as long as it sounds. */
export function playCrowd(level = 1, secs?, delay = 0) {
  try {
    if (_sfxMuted) return;
    const { ac, bus } = audioBus(), t0 = ac.currentTime + 0.02 + Math.max(0, delay || 0);
    const lv = Math.max(1, Math.min(3, Math.round(level) || 1));
    const D = Math.min(2.5, secs || (0.9 + 0.5 * lv));
    const mic = _micSafe;
    const amp = (mic ? 0.4 : 1) * (0.05 + 0.03 * lv);
    const src = ac.createBufferSource(); src.buffer = _accNoise(ac); src.loop = true;
    const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = mic ? 4500 : 1500; hp.Q.value = 0.7;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = mic ? 6500 : 3200; bp.Q.value = mic ? 0.8 : 0.6;
    const g = ac.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0, t0);
    const step = 0.03, n = Math.ceil(D / step);
    for (let i = 1; i <= n; i++) {
      const x = i / n, env = x < 0.4 ? x / 0.4 : Math.max(0, 1 - (x - 0.4) / 0.6);   // the swell, then the fade
      const dens = 0.2 + 0.6 * env;                                                  // the room fills in: more claps land together
      const v = amp * env * (Math.random() < dens ? 0.4 + 0.6 * Math.random() : 0.1);
      g.gain.linearRampToValueAtTime(v, t0 + i * step);
    }
    g.gain.linearRampToValueAtTime(0, t0 + D + 0.05);
    src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(bus); src.start(t0); src.stop(t0 + D + 0.1);
    if (!mic && lv >= 2) {
      const wt = t0 + 0.12, wd = 0.5 + 0.12 * lv;
      const wn = ac.createBufferSource(); wn.buffer = _accNoise(ac); wn.loop = true;
      const f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), wg = ac.createGain(); wg.gain.value = 0.0001;
      f1.type = f2.type = "bandpass"; f1.Q.value = f2.Q.value = 5;
      f1.frequency.setValueAtTime(420, wt); f1.frequency.exponentialRampToValueAtTime(700, wt + wd * 0.6); f1.frequency.exponentialRampToValueAtTime(560, wt + wd);
      f2.frequency.setValueAtTime(900, wt); f2.frequency.exponentialRampToValueAtTime(1300, wt + wd * 0.6); f2.frequency.exponentialRampToValueAtTime(1050, wt + wd);
      wg.gain.setValueAtTime(0.0001, wt); wg.gain.exponentialRampToValueAtTime(0.045 * lv, wt + wd * 0.45); wg.gain.exponentialRampToValueAtTime(0.0001, wt + wd);
      wn.connect(f1); wn.connect(f2); f1.connect(wg); f2.connect(wg); wg.connect(bus); wn.start(wt); wn.stop(wt + wd + 0.05);
      _accMarkSuppress(700, 1250, Date.now() + (wt - ac.currentTime + wd) * 1000 + 150);
    }
  } catch (e) {}
}

export let _accNoiseBuf = null, _accNoiseRate = 0;
export function _accNoise(ac) {
  if (_accNoiseBuf && _accNoiseRate === ac.sampleRate) return _accNoiseBuf;
  const len = Math.floor(ac.sampleRate * 0.3);
  const b = ac.createBuffer(1, len, ac.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  _accNoiseBuf = b; _accNoiseRate = ac.sampleRate; return b;
}
// ── Self-noise suppression ──────────────────────────────────────────
// The falling-notes game's own sound effects (e.g. the meteor-impact boom)
// play through the SAME speaker the mic listens through, so on a phone
// without headphones the mic can hear them and mistake it for a note the
// player pressed. Since we generate those sounds ourselves we know exactly
// which frequency is sounding and for how long, so we blacklist those bands
// from pitch detection while they're active — the player's live piano notes
// (any other frequency) are unaffected.
export let _accSuppress = [];
export function _accMarkSuppress(freq, tolCents, untilMs, from = 0) {
  if (!freq) return;
  const lo = freq * Math.pow(2, -tolCents / 1200), hi = freq * Math.pow(2, tolCents / 1200);
  _accSuppress.push({ lo, hi, from, until: untilMs });
  if (_accSuppress.length > 160) _accSuppress.shift();   // the band marks a note and its first partials: ~30 a second in Fever
}
export function _accIsSuppressed(freq) {
  if (!freq || !_accSuppress.length) return false;
  const now = Date.now();
  // Reuse the buffer on the microphone hot path.
  let count = 0, masked = false;
  for (const s of _accSuppress) {
    if (s.until <= now) continue;
    _accSuppress[count++] = s;
    if (now >= s.from && freq >= s.lo && freq <= s.hi) masked = true;
  }
  _accSuppress.length = count;
  return masked;
}

export function stopAllPianoNotes() {
  pianoGeneration++;
  const ac = _busCtx || getAC();
  const now = ac.currentTime;
  for (const { osc, g } of _activeNotes) {
    try {
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);       // freeze at wherever its ramp currently is
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      osc.stop(now + 0.04);
    } catch (e) {}
  }
  _activeNotes = [];
  _accSuppress = [];
}

// soft "got it, thinking…" earcon so the learner knows the AI heard them
// (reassuring on slow networks where the reply takes a moment)
export function vmThinkCue() {
  try {
    if (_sfxMuted) return;
    const { ac, bus } = audioBus();
    const t0 = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(720, t0 + 0.12);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
    o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + 0.3);
  } catch (e) {}
}
// short synthesized UI sounds (click / level-up / badge / reward)
export function playUi(kind) {
  try {
    if (_sfxMuted) return;
    const { ac, bus } = audioBus();      // P09 · through the bus, like every other game sound
    const seq = kind === "levelup" ? [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.28]]
      : kind === "badge" ? [[784, 0], [1175, 0.1]]
      : kind === "reward" ? [[659, 0], [988, 0.08]]
      : kind === "wrong" ? [[233, 0], [185, 0.1]]
      : [[620, 0]]; // click
    const isClick = kind === "click";
    if (_micSafe) {         // a mic is listening for the player's piano: shimmer far above it instead of notes inside it
      const hf = kind === "levelup" ? [4300, 5300, 6300, 8300] : kind === "badge" ? [6300, 9000] : kind === "reward" ? [5300, 7800] : kind === "wrong" ? [6000, 4300] : [5000];
      seq.forEach(([, t], i) => hfPing(ac, bus, ac.currentTime + t, hf[i], isClick ? 0.5 : 1, isClick ? 0.035 : 0.2));
      return;
    }
    for (const [f, t] of seq) {
      const t0 = ac.currentTime + t;
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = isClick ? "triangle" : "sine";
      osc.frequency.value = f;
      const tail = isClick ? 0.07 : 0.24;
      // clean sines inside the piano's range, played while a mic listens (a Fever or a combo mark in Play Along):
      // keep them out of the pitch detector, like every other sound the game makes
      _accMarkSuppress(f, 60, Date.now() + (t + tail) * 1000 + 120);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(isClick ? 0.1 : 0.18, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);
      osc.connect(g); g.connect(bus);
      osc.start(t0); osc.stop(t0 + tail + 0.03);
    }
  } catch (e) {}
}
// rising combo tone — climbs a pentatonic ladder as the streak grows (auditory reward)
export const _COMBO_SEMIS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
export function playComboTone(step) {
  try {
    if (_sfxMuted) return;
    const { ac, bus } = audioBus(), t0 = ac.currentTime;   // P09 · through the bus
    const semis = _COMBO_SEMIS[Math.min(step - 1, _COMBO_SEMIS.length - 1)] || 0;
    const f = 523.25 * Math.pow(2, semis / 12);
    // Same self-echo guard as playPianoNote/playBoom — this is a clean tone inside the
    // piano's detectable range, fired on every Play Along hit while the mic keeps listening,
    // so without this the reward chime itself could be misheard as the next note.
    _accMarkSuppress(f, 50, Date.now() + 380);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.17, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    o.connect(g); g.connect(bus);
    o.start(t0); o.stop(t0 + 0.2);
  } catch (e) {}
}
// optional generative ambient pad for menus (off by default)
export let _amb = null;
export function startAmbient() {
  try {
    if (_amb) return;
    const ac = getAC();
    const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    const filt = ac.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 800; filt.connect(out);
    const oscs = [130.81, 196.0, 246.94, 392.0].map(f => {       // Cmaj7 pad
      const o = ac.createOscillator(); o.type = "sine"; o.frequency.value = f;
      const g = ac.createGain(); g.gain.value = 0.11; o.connect(g); g.connect(filt); o.start(); return o;
    });
    out.gain.linearRampToValueAtTime(0.05, ac.currentTime + 3);
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.05;
    const lg = ac.createGain(); lg.gain.value = 280; lfo.connect(lg); lg.connect(filt.frequency); lfo.start();
    _amb = { out, oscs, lfo, ac };
  } catch (e) {}
}
export function stopAmbient() {
  if (!_amb) return;
  const { out, oscs, lfo, ac } = _amb; _amb = null;
  try {
    out.gain.cancelScheduledValues(ac.currentTime);
    out.gain.setValueAtTime(out.gain.value, ac.currentTime);
    out.gain.linearRampToValueAtTime(0, ac.currentTime + 1);
    setTimeout(() => { try { oscs.forEach(o => o.stop()); lfo.stop(); } catch (e) {} }, 1100);
  } catch (e) {}
}

export const _NOTE_NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
export function midiToNoteName(midi) {
  const oct = Math.floor(midi / 12) - 1;
  return _NOTE_NAMES[((midi % 12) + 12) % 12] + oct;
}
export function freqToNoteName(freq) {
  if (!freq || freq < 55 || freq > 2100) return null;
  const midi = Math.round(69 + 12 * Math.log2(freq / 440));
  return midiToNoteName(midi);
}
export function pcOf(note) { return note.replace(/-?\d+$/, ""); } // pitch class (drop octave)
/* Display spelling of the lesson on the keys (flat keys with flats, sharp keys with sharps, a chord's third with its third's
   letter). Only the NAME SHOWN changes: pcOf above stays sharps-only because the judging compares pitch classes with it.
   Lesson-scoped (2026-12-13): `map` is sharps pitch class → name. It is set by every lesson that starts (playSequence in
   use-keyboard.ts, from the lesson's own `spelled`; the octave page sets its own) and replaced by the next one, so it never
   outlives its lesson. It no longer asks for the exact run of notes it was made for (the old `sig`/`n`, still accepted and now
   ignored): the left hand, a missed-notes drill cut from the round and a restart all keep the lesson's names. What keeps it
   off a drill it does not belong to is the drill itself: a target holding a pitch class the lesson does not have is another
   drill, and is shown in sharps as before. Every entry that sets lastSeq without playSequence decides for itself: the scale
   check (runScaleStep) sets its scale's names, a Drill Deck replay and the Voice Tutor's own [practice:] drill clear them, and
   the octave page sets its own only for a scale it spells (a chord, an interval or a 15-note melodic minor keeps the lesson's). */
let _disp = null, _dispFor = null, _dispOk = false;
export function setDisplaySpelling(d) { _disp = d && d.map && typeof d.map === "object" ? d : null; _dispFor = null; }
export function displaySpelling() { return _disp; }
export function dispPc(note, target) {
  const pc = pcOf(String(note || ""));
  if (!_disp || !_disp.map[pc]) return pc;
  if (Array.isArray(target)) {
    if (_dispFor !== target) { _dispFor = target; _dispOk = target.every(n => { const p = n == null ? "" : pcOf(String(n)); return !p || p === "R" || !!_disp.map[p]; }); }
    if (!_dispOk) return pc;
  }
  return _disp.map[pc];
}


// Normalized square difference (McLeod). Compare only overlapping samples:
// dividing by the energy of the full frame penalizes longer bass periods.
export function autoCorrelateV2(buf, sampleRate) {
  const n = buf.length;
  let energy = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    sum += buf[i];
    energy += buf[i] * buf[i];
  }
  const mean = sum / n;
  energy -= sum * mean;
  if (n < 8 || !(energy >= n * 0.006 ** 2)) return { f: -1, clarity: null };

  // Discard the zero-lag lobe. A local maximum must have a sample on
  // either side, and at least half a frame must still overlap.
  const limit = Math.min(Math.floor(n / 2), Math.ceil(sampleRate / 27) + 1);
  let overlap = 2 * energy, left = 1, mid = 1, crossed = false;
  let period = 0, clarity = 0;
  for (let lag = 1; lag <= limit; lag++) {
    overlap -= (buf[lag - 1] - mean) ** 2 + (buf[n - lag] - mean) ** 2;
    let diff = 0;
    for (let i = lag; i < n; i++) {
      const delta = buf[i] - buf[i - lag];
      diff += delta * delta;
    }
    const right = overlap > 0 ? 1 - diff / overlap : 0;
    if (mid < 0) crossed = true;
    if (crossed && mid > left && mid >= right && mid > 0) {
      const offset = (right - left) / (2 * (2 * mid - left - right));
      const peak = Math.min(1, mid + (right - left) * offset / 4);
      // Prefer the first comparable peak over later multiples of the period.
      if (peak > clarity + 0.015 || (clarity < 0.78 && peak > clarity)) {
        clarity = peak;
        period = lag - 1 + offset;
        if (clarity >= 0.985) break;
      }
    }
    left = mid;
    mid = right;
  }
  return { f: clarity >= 0.78 ? sampleRate / period : -1, clarity };
}

export function autoCorrelate(buf, sampleRate) {
  return autoCorrelateV2(buf, sampleRate).f;
}

export function hasFormantSpike(db, sampleRate, fftSize, f0) {
  if (!f0 || !db || !db.length) return false;
  const binHz = sampleRate / fftSize;
  const magAt = (freq) => {
    const bin = Math.round(freq / binHz);
    if (bin < 1 || bin >= db.length - 1) return -160;
    return Math.max(db[bin - 1], db[bin], db[bin + 1]); // ±1 bin tolerates quantization
  };
  const H = 6; // fundamental + 5 overtones
  const mags = []; for (let n = 1; n <= H; n++) mags.push(magAt(f0 * n));
  for (let i = 1; i < H - 1; i++) {
    const neighborAvg = (mags[i - 1] + mags[i + 1]) / 2;
    if (mags[i] - neighborAvg > 16) return true; // one harmonic way louder than its neighbors predict
  }
  return false;
}

export function _interpMag(mag, bin) {                 // linear-interpolate magnitude at a fractional bin
  const i = Math.floor(bin); if (i < 0 || i + 1 >= mag.length) return 0;
  const f = bin - i; return mag[i] * (1 - f) + mag[i + 1] * f;
}
// magSpectrum: Float32Array of linear magnitudes (NOT dB). Returns ascending note names (with octave).
export function detectPolyNotes(mag, sampleRate, fftSize, cents = 0) {
  const binHz = sampleRate / fftSize / (2 ** (cents / 1200));
  const HARM = 7;                                // partials summed per candidate
  const W = [0, 1, 0.85, 0.7, 0.55, 0.42, 0.32, 0.24]; // harmonic weights (index = partial #)
  const LO = 43, HI = 91;                        // G2 .. G6 — the realistic teaching range
  const sal = {}, fund = {};                     // total salience + bare-fundamental energy per MIDI note
  let maxSal = 0;
  for (let m = LO; m <= HI; m++) {
    const f0 = 440 * Math.pow(2, (m - 69) / 12);
    let s = 0;
    for (let h = 1; h <= HARM; h++) {
      const f = f0 * h; if (f >= sampleRate / 2) break;
      const e = _interpMag(mag, f / binHz);
      s += e * W[h]; if (h === 1) fund[m] = e;    // remember the note's own fundamental
    }
    sal[m] = s; if (s > maxSal) maxSal = s;
  }
  if (maxSal <= 0) return [];
  // ── IS ANYTHING ACTUALLY BEING PLAYED? ──────────────────────────────
  // Every other test here is RELATIVE ("keep notes within X% of the loudest"),
  // which means that on pure room noise there is still always a "loudest", so a
  // purely relative detector happily reports a handful of confident notes out of
  // silence — measured at 6 phantom notes on 12/12 noise samples, ~95% of which
  // contained one of a given chord's target pitch classes. That, not echo, is the
  // main reason practice could credit notes nobody played.
  // The fix is a test with an absolute meaning: a real struck note towers over its
  // own PITCH NEIGHBOURHOOD, whereas noise energy is spread smoothly across
  // neighbouring candidates with nothing standing out. Comparing each note to the
  // average of its neighbours (rather than to a global average) is invariant to
  // both mic gain and overall spectral tilt — important because phone AGC hugely
  // amplifies low rumble (traffic/fans/handling), which is exactly what fools a
  // global comparison into "hearing" bass notes.
  const LC_R = 7, LC_GUARD = 1;                  // neighbourhood = ±7 semitones, ignoring immediate neighbours (own spectral leakage)
  const LC_PRESENT = 2.8;                        // best contrast below this ⇒ nothing is being played at all
  const LC_CAND = 1.3;                           // per-note floor; deliberately low so a quiet inner voice beside two loud ones survives
  const localAvgSal = (m) => {
    let sum = 0, n = 0;
    for (let k = m - LC_R; k <= m + LC_R; k++) {
      if (k < LO || k > HI || Math.abs(k - m) <= LC_GUARD) continue;
      sum += sal[k]; n++;
    }
    return n ? sum / n : 0;
  };
  const contrast = {};
  let bestContrast = 0;
  for (let m = LO; m <= HI; m++) {
    const la = localAvgSal(m);
    contrast[m] = la > 0 ? sal[m] / la : 0;
    if (contrast[m] > bestContrast) bestContrast = contrast[m];
  }
  if (bestContrast < LC_PRESENT) return [];      // silence/noise only — report nothing rather than inventing a chord
  // keep notes that are a clear local peak AND a healthy fraction of the strongest.
  // A beginner rarely strikes every note of a chord at even loudness — the inner
  // or top voice is often noticeably softer than the thumb/root — so this is kept
  // fairly forgiving on purpose; the ghost filters below do the precision work.
  const REL = 0.22;                              // ≥22% of the loudest note's salience
  // Chord TONES are harmonically related by design (a fifth's own 2nd harmonic
  // sits almost exactly where its root's 3rd harmonic lands, a third's 2nd
  // harmonic near the root's 5th, etc.) — a semitone gap like that isn't one of
  // the octave-ish GHOST intervals checked below, so on its own a genuinely
  // played root note can make an UNPLAYED fifth/third look like it has real
  // salience purely from borrowed harmonic energy, even though nothing is
  // actually sounding at that note's own fundamental. Requiring a candidate's
  // bare fundamental (fund[m], the h=1 term) to carry a real share of its total
  // salience — not just its higher harmonics — rejects that phantom directly:
  // a genuinely struck note always has a present fundamental, a borrowed-
  // harmonic phantom almost never does.
  const FUND_SHARE_MIN = 0.15;
  const cands = [];
  for (let m = LO; m <= HI; m++) {
    const s = sal[m];
    if (s < maxSal * REL) continue;
    if (s < (sal[m - 1] || 0) || s < (sal[m + 1] || 0)) continue; // must be a local max
    if ((fund[m] || 0) < s * FUND_SHARE_MIN) continue;
    if (contrast[m] < LC_CAND) continue;          // smeared/tilt energy, not a note of its own
    cands.push({ m, s });
  }
  // semitone offsets at which one note's harmonics land on another (octave, +fifth, 2-oct, +3rd, ...)
  const GHOST = [12, 19, 24, 28, 31];
  // (a) upper harmonic ghost: a higher candidate fully explained by a much louder lower note → drop it.
  //     But if its OWN fundamental bin is clearly present, it's a real (often octave-doubled) note
  //     that just happens to sit on a ghost interval — keep it, mirroring the fundamental-strength
  //     check filter (b) already uses below, instead of discarding it on salience alone.
  // Several overtones may coincide (e.g. C3's third partial and G3's
  // second). Estimate their combined budget, using only surviving roots.
  const shares = [0.68, 0.45, 0.31, 0.23, 0.18];
  const keptRoots = [];
  for (const c of cands) {
    let budget = 0, parents = 0;
    for (const o of keptRoots) {
      const i = GHOST.indexOf(c.m - o.m);
      if (i < 0) continue;
      parents++;
      budget += fund[o.m] * shares[i];
    }
    if (parents >= 2 && fund[c.m] <= budget) continue;
    // For an isolated octave check for an independent third partial.
    const bass = c.m - 12;
    if (parents === 1 && keptRoots.some(o => o.m === bass) && fund[c.m] < 0.74 * fund[bass]) {
      const thirdHz = 3.005 * 440 * 2 ** ((c.m - 69) / 12);
      if (_interpMag(mag, thirdHz / binHz) < 0.23 * fund[bass]) continue;
    }
    if (keptRoots.some(o => GHOST.includes(c.m - o.m) &&
        o.s > c.s * (c.m - o.m === 12 ? 1.35 : 1.6) &&
        fund[c.m] < (c.m - o.m === 12 ? 0.68 : 0.45) * fund[o.m])) continue;
    keptRoots.push(c);
  }
  let kept = keptRoots;
  // (b) subharmonic ghost: a LOWER candidate whose own fundamental is barely there, sitting a
  //     harmonic interval below a real note (it's that note's even-harmonic echo) → drop it.
  //     A genuinely-played bass note keeps a strong fundamental, so it survives.
  kept = kept.filter(c => !kept.some(o => GHOST.includes(o.m - c.m) && (fund[c.m] || 0) < 0.4 * (fund[o.m] || 0)));
  kept.sort((a, b) => b.s - a.s);               // strongest first
  return kept.slice(0, 6).sort((a, b) => a.m - b.m).map(c => midiToNoteName(c.m)); // 6 = room for tension/added-note chords, not just triads
}

// median of a small array (smooths pitch jitter before we commit to a note)
export function median(arr) {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function centsFromPC(freq, targetPC) {
  if (!freq || freq <= 0) return 9999;
  const m = 69 + 12 * Math.log2(freq / 440);            // detected pitch as float MIDI
  const semi = _NOTE_NAMES.indexOf(targetPC);           // 0..11
  if (semi < 0) return 9999;
  const base = Math.round((m - semi) / 12) * 12 + semi; // nearest MIDI of that pitch class
  return (m - base) * 100;
}
// How far off a note may be and still count as correct, and how far the
// auto-tuning may drift to follow a piano that's consistently flat/sharp.
export const PITCH_TOL_CENTS = 95;   // wide slack (~0.95 semitone) so out-of-tune pianos still count
export const TUNE_OFFSET_CAP = 45;   // follow pianos that sit consistently flat/sharp up to ±45 cents

export let _practiceStop = { midi: null, mic: null };
/* Both listeners now run TOGETHER (see acquireListener), which means one
   physical press can be reported twice: a MIDI keyboard's own speaker, or the
   app's synth playing the note back, is audible to the microphone. A pitch
   class that arrives twice from DIFFERENT sources inside this window is the
   same press heard twice, not two presses — 140ms is far shorter than any
   deliberate repeat of the same note, so nothing real is ever swallowed. */
export const DUP_WINDOW_MS = 140;
export async function startMidiListener(onDetect, onReady) {
  if (!navigator.requestMIDIAccess) return false;
  try {
    const access = await navigator.requestMIDIAccess({ sysex: false });
    let count = 0;
    const attach = () => {
      count = 0;
      for (const inp of access.inputs.values()) {
        count++;
        const pedal = new Uint8Array(16);
        inp.onmidimessage = (m) => {
          const s = m.data[0], n = m.data[1], v = m.data[2];
          const channel = s & 15;
          if ((s & 0xf0) === 0xb0 && (n === 64 || n === 121)) {
            pedal[channel] = n === 64 && v >= 64 ? 1 : 0;
            return;
          }
          // MIDI is digital → exact pitch (freq:null = match strictly)
          if ((s & 0xf0) === 0x90 && v > 0) onDetect({ note: midiToNoteName(n), freq: null, source: "midi", vel: v, sustain: !!pedal[channel], latencyMs: inputDelay(m.timeStamp, performance.now(), 100) });
        };
      }
    };
    attach();
    access.onstatechange = attach;
    // No device attached: report failure so the caller knows there is no MIDI,
    // but the caller now starts the microphone REGARDLESS of this answer —
    // a learner with a MIDI controller plugged in may still be playing an
    // acoustic piano, and the old either/or silently switched one of them off.
    if (!count) { access.onstatechange = null; return false; }
    if (onReady) onReady();
    _practiceStop.midi = () => {
      try { for (const inp of access.inputs.values()) inp.onmidimessage = null; access.onstatechange = null; } catch (e) {}
    };
    return true;
  } catch (e) { return false; }
}
/* A Butterworth low-pass of an even order (a cascade of biquads): out ← in.
   The piano's notes lie below ~2.1 kHz, so what a frame holds above that is not
   a note, and in the autocorrelation it only inflates the frame's energy (the
   clarity gate divides by it) and, when it is a clean tone, is read as a "note"
   a good deal lower (a pure tone's autocorrelation peaks at every multiple of
   its period): the band's hats and cymbals, a phone's hiss, a chime. */
function lowpass(fc, sr, order = 4) {
  const w0 = 2 * Math.PI * fc / sr, cw = Math.cos(w0), sw = Math.sin(w0), secs = [];
  for (let k = 1; k <= order / 2; k++) {
    const Q = 1 / (2 * Math.cos((2 * k - 1) * Math.PI / (2 * order)));
    const al = sw / (2 * Q), a0 = 1 + al;
    secs.push({ b0: (1 - cw) / 2 / a0, b1: (1 - cw) / a0, b2: (1 - cw) / 2 / a0, a1: -2 * cw / a0, a2: (1 - al) / a0, z1: 0, z2: 0 });
  }
  return (x, y) => {
    for (const q of secs) q.z1 = q.z2 = 0;
    for (let i = 0; i < x.length; i++) {
      let v = x[i];
      for (let k = 0; k < secs.length; k++) { const q = secs[k], o = q.b0 * v + q.z1; q.z1 = q.b1 * v - q.a1 * o + q.z2; q.z2 = q.b2 * v - q.a2 * o; v = o; }
      y[i] = v;
    }
  };
}
/* The monophonic note detector, one microphone frame at a time — the part of
   startMicListener that decides whether a frame is a piano note, kept apart
   from the microphone so a test can feed it synthesised frames
   (scripts/verify-playalong-mic-band.mjs plays the real band through it).
   feed(buf) takes the latest frame (analyser.fftSize samples); getDb() is
   asked for the analyser's dB spectrum only when a note is about to fire. */
export const MONO_LOWPASS_HZ = 2600, MONO_LOWPASS_ORDER = 8;   // the highest note is C7 (2.1 kHz): it passes, and 4.2 kHz is 33 dB down, 5.3 kHz 49 dB
export function inputDelay(start, now, cap) {
  const delta = now - start;
  return start > 0 && delta > 0 && delta <= cap ? delta : 0;
}

// Track quiet frames only. No raw audio, device IDs or network traffic.
export function roomGate() {
  let floor = 0.003;
  return (rms) => {
    const threshold = Math.max(0.007, Math.min(0.035, floor * 2.5));
    if (rms < threshold || rms < 0.015) {
      floor += (rms - floor) * (rms < floor ? 0.12 : 0.025);
    }
    return threshold;
  };
}

// A short-lived upper partial of a sustained key is not a second strike.
// Preserve late arrivals (rolled chords), real octaves, and all single-note inputs.
export function chordEvidence(first: string[], last: string[]) {
  const stable = new Set(last.filter(n => first.includes(n)));
  const notes = [...new Set([...last, ...first])].filter(n =>
    last.includes(n) || !stable.has(midiToNoteName(noteToMidi(n)-12)));
  return { notes, weak: notes.filter(n => !stable.has(n)) };
}

export function createMonoDetector(sampleRate, onDetect, getDb, opts: any = {}) {
  let onset = 0;
  const gate = roomGate();
  let last = null, stable = 0, silence = 2, fired = false;
  const recent = []; // last few raw frequencies → median smooths jitter & octave glitches
  const lp = opts.lowpassHz ? lowpass(opts.lowpassHz, sampleRate, opts.lowpassOrder || MONO_LOWPASS_ORDER) : null;
  let work = null;
  /* The note that fired and may still be ringing: its pitch, the loudest and the
     quietest the frames have been since, and how many frames in a row were quiet.
     While it is held, a frame that reads the same pitch class is the SAME note
     still sounding — not a new press — unless it comes back with a strike: the
     level jumps at least 6 dB over its low point, in a clear tone. Without this,
     anything that drowns the note for a moment (a game sound, a drum hit) made the
     detector lose it and, once it could be heard again, fire it a second time —
     and a second C arriving while the D is due reads as "you pressed C". */
  let held = null;
  /* the level of the last three frames: a note that rings only ever FADES, so a frame that is clearly louder than the quietest of them is a new
     attack even when the player did not lift the key long enough for the level to fall to a "low point" (a repeated note played legato) */
  const lv = [];
  const reStrike = opts.reStrike || 1.15;   // how much louder than the quietest of the last three frames counts as the same key struck again (a test can override it)
  return function feed(input) {
    let buf = input;
    if (lp) { if (!work || work.length !== input.length) work = new Float32Array(input.length); lp(input, work); buf = work; }
    let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / buf.length);
    // piano-guard pass: V2 also returns the clarity ratio the guard needs
    const threshold = gate(rms);
    const _pg = rms < threshold * 0.75 ? { f: -1, clarity: 0 } : autoCorrelateV2(buf, sampleRate);
    let f = _pg.f;
    if (f > 0 && _accIsSuppressed(f)) f = -1; // ignore the game's own backing track, not a real key press
    const note = f > 0 ? freqToNoteName(f) : null;
    const lvMin = lv.length >= 3 ? Math.min(lv[0], lv[1], lv[2]) : Infinity;
    lv.push(rms); if (lv.length > 3) lv.shift();
    if (held) {
      held.age++;
      if (rms < held.rmsLow) held.rmsLow = rms;
      if (rms > held.rmsPeak) held.rmsPeak = rms;
      held.quiet = rms < Math.max(0.006, held.rmsPeak * 0.08) ? held.quiet + 1 : 0;
      if (held.quiet >= 3) { held = null; last = null; stable = 0; fired = false; recent.length = 0; silence = 3; }   // the string has been damped: the next press is a new one
    }
    if (held && note) {
      const c = Math.abs(1200 * Math.log2(f / held.f)) % 1200, samePC = Math.min(c, 1200 - c) < 60;
      if (samePC) {
        const strike = _pg.clarity >= 0.8 && (rms >= Math.max(0.012, held.rmsLow * 2) || (held.age >= 7 && rms >= Math.max(0.012, lvMin * reStrike) && lv[2] > lv[1] * 1.03));
        if (!strike) { silence = 0; return; }      // the same note, still ringing (or an echo of it)
        onset = performance.now(); held = null; last = f; stable = 1; fired = false; recent.length = 0; recent.push(f);   // struck again
        return;
      }
    }
    if (note) {
      silence = 0;
      // Start a new median at a pitch transition. Never average a legato
      // note with its predecessor, but still require two matching frames.
      if (last != null && Math.abs(1200 * Math.log2(f / last)) >= 30) recent.length = 0;
      recent.push(f); if (recent.length > 4) recent.shift();
      // piano-guard: how far the raw pitch drifts across this window — a
      // ringing string holds steady (<~15c); speech/vibrato glides (50c+)
      let spread = 0;
      if (recent.length >= 2) {
        let lo = 0, hi = 0;
        for (const rf of recent) { const c = 1200 * Math.log2(rf / recent[0]); if (c < lo) lo = c; if (c > hi) hi = c; }
        spread = hi - lo;
      }
      // PITCH-STABILITY GATE: compare raw frequency (not just the quantized note
      // name) within a 30-cent window. A struck piano string holds dead-steady
      // once it rings; a sung/hummed/spoken note wanders — even gentle vibrato is
      // 50+ cents — so anything that drifts resets the streak instead of accumulating.
      if (last != null && Math.abs(1200 * Math.log2(f / last)) < 30) { stable++; } else { onset = performance.now(); last = f; stable = 1; fired = false; }
      // fire once per fresh, held-steady note (2 frames ≈ 93ms — faster and more
      // forgiving of a quieter/noisier signal than requiring a 3rd frame) — still
      // fast enough for legato/fast playing, since a pitch change re-arms even
      // without a gap
      if (stable >= 2 && !fired) {
        const med = median(recent.slice(-3));
        const medNote = freqToNoteName(med) || note;
        if (!hasFormantSpike(getDb(), sampleRate, buf.length, med)) {
          // THE LISTENING TEACHER — final gate before a note is graded:
          // harmonicity + steadiness must both say "piano", not voice/room.
          // (The formant spike check already rejects pure speech; this adds
          // the steady-ring test so sung/hummed on-pitch notes are rejected too.)
          if (isPianoLike({ clarity: _pg.clarity, centsSpread: spread })) {
            fired = true;
            held = { f: med, rmsLow: rms, rmsPeak: rms, quiet: 0, age: 0 };
            const uncertain = _pg.clarity < 0.82 || spread > 30 || rms < threshold;
            onDetect({ uncertain, latencyMs: inputDelay(onset, performance.now(), 90), note: medNote, freq: med, source: "mic", clarity: _pg.clarity, centsSpread: spread });
          }
        }
      }
    } else if (held) {
      // a frame that reads no note while one is held: it is the note still being drowned or damped, not a gap
      // (the quiet frames are counted above)
    } else {
      if (silence < 10) silence++;
      if (silence >= 3) { last = null; stable = 0; fired = false; recent.length = 0; } // brief gap re-arms repeats
    }
  };
}
export async function startMicListener(onDetect, onReady, onError, opts) {
  opts = opts || {};
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true }, // AGC boosts soft notes so light presses register
    });
    const ac = getAC();
    const src = ac.createMediaStreamSource(stream);
    const analyser = ac.createAnalyser();
    let raf = 0, lastFrame = -Infinity;
    // At 120 Hz most of the 2048-sample buffer is unchanged. Avoid
    // grading the same audio twice and keep the CPU cost near 60 Hz.
    function schedule(tick) {
      const frame = () => {
        const now = performance.now();
        raf = requestAnimationFrame(frame);
        if (now - lastFrame >= 14) { lastFrame = now; tick(); }
      };
      raf = requestAnimationFrame(frame);
    }
    if (opts.poly || opts.chordDue) {
      // ── Polyphonic (chord) path: onset-triggered harmonic-summation ──
      analyser.fftSize = 16384;                 // ~2.7 Hz/bin @44.1k — fine enough to split chord tones
      analyser.smoothingTimeConstant = 0;
      src.connect(analyser);
      const time = new Float32Array(2048);
      // A short analyser keeps single-note response fast between chord attacks.
      const short = ac.createAnalyser();
      short.fftSize = time.length;
      src.connect(short);
      const monoDb = new Float32Array(short.frequencyBinCount);
      // A ringing chord can look like a completely different single bass
      // note. Wait for a new attack or silence before resuming mono.
      let chordTail = false;
      const makeFeed = () => createMonoDetector(ac.sampleRate, onDetect, () => {
        short.getFloatFrequencyData(monoDb); return monoDb;
      }, { lowpassHz: MONO_LOWPASS_HZ });
      let mono = opts.chordDue ? makeFeed() : null;
      const tuning = Math.max(-35, Math.min(35, getPianoTuneOffset() || 0));
      const db = new Float32Array(analyser.frequencyBinCount);
      const mag = new Float32Array(analyser.frequencyBinCount);
      const captureNotes = () => {
        analyser.getFloatFrequencyData(db);      // dB → linear magnitude
        for (let i = 0; i < db.length; i++) { const v = db[i]; mag[i] = v <= -160 ? 0 : Math.pow(10, v / 20); }
        // Drop any note that's an echo of audio WE just played — the demo
        // preview (which can still be ringing when Practice Mode opens) or the
        // "correct!" confirmation chime, both routed through playPianoNote,
        // which already blacklists its own frequency band via _accMarkSuppress.
        // The monophonic listener already respects that blacklist; this path
        // didn't, which is exactly how a chord could grade itself "correct"
        // before the learner has touched a key.
        return detectPolyNotes(mag, ac.sampleRate, analyser.fftSize, tuning).filter(n => !_accIsSuppressed(NF[n]));
      };
      // A real chord strike is never perfectly simultaneous across fingers, and
      // the first ~90ms is dominated by hammer/attack noise that muddies the
      // harmonic read — so ONE instantaneous snapshot systematically misses
      // staggered or quieter notes (usually the exact ones a beginner struggles
      // with). Take two snapshots per strike instead and union whatever's newly
      // seen; the caller (handlePlayedNote) already no-ops a repeat of a note
      // it already matched, so re-seeing the same note across snapshots is safe.
      const gate = roomGate();
      let onset = -Infinity, prev = 0, low = Infinity, first = null;
      let pending = false, quiet = true;
      const tick = () => {
        const t = performance.now();
        short.getFloatTimeDomainData(time);
        let sum = 0;
        for (let i = 0; i < time.length; i++) sum += time[i] * time[i];
        const rms = Math.sqrt(sum / time.length);
        const threshold = gate(rms);
        low = Math.min(low, rms);
        if (rms < threshold * 0.8) { quiet = true; chordTail = false; }
        const attack = rms > threshold && (quiet || (rms > prev * 1.22 && rms > low * 1.55));
        prev = rms;
        if (!pending && attack && t - onset > 240) {
          quiet = false;
          low = rms;
          chordTail = false;
          if (opts.poly || opts.chordDue()) {
            onset = t;
            pending = true;
            if (mono) mono = makeFeed();
          }
        }
        if (pending && !first && t - onset >= 155) {
          // After a long frame stall the same FFT cannot count as two observations.
          first = t - onset >= 220 ? [] : captureNotes();
        }
        if (pending && t - onset >= 230) {
          const last = captureNotes();
          const {notes: all, weak} = chordEvidence(first, last);
          chordTail = true;
          pending = false;
          first = null;
          if (all.length && t - onset < 450) onDetect({
            note: all[0], notes: all, weak, latencyMs: t - onset, freq: null, source: "mic", poly: true
          });
        }
        if (!pending && mono && !chordTail) mono(time);
      };
      if (onReady) onReady();
      schedule(tick);
    } else {
      // ── Monophonic path (default): autocorrelation, best one note at a time ──
      analyser.fftSize = 2048;
      src.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      const db = new Float32Array(analyser.frequencyBinCount);
      const feed = createMonoDetector(ac.sampleRate, onDetect, () => { analyser.getFloatFrequencyData(db); return db; }, { lowpassHz: MONO_LOWPASS_HZ });
      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        feed(buf);
      };
      if (onReady) onReady();
      schedule(tick);
    }
    _practiceStop.mic = () => {
      try { cancelAnimationFrame(raf); src.disconnect(); stream.getTracks().forEach(t => t.stop()); } catch (e) {}
    };
    return true;
  } catch (e) { if (onError) onError(e); return false; }
}
export function stopPracticeListeners() {
  if (_practiceStop.midi) { try { _practiceStop.midi(); } catch (e) {} _practiceStop.midi = null; }
  if (_practiceStop.mic) { try { _practiceStop.mic(); } catch (e) {} _practiceStop.mic = null; }
}

/* ════════════════════════════════════════════════════════════
   PLAY-ALONG — falling-notes song mode (the headline feature of
   Synthesia / Simply Piano / Yousician / 小叶子, built on the same
   pitch detection + piano synth + gamification we already have).
════════════════════════════════════════════════════════════ */
export function noteToMidi(n) {
  const m = n.match(/^([A-G]#?)(\d)$/);
  if (!m) return 0;
  return (parseInt(m[2], 10) + 1) * 12 + _NOTE_NAMES.indexOf(m[1]);
}
// a stable, pleasant hue per pitch class for the falling lanes
export function laneHue(note) { return 320 + (_NOTE_NAMES.indexOf(pcOf(note)) * 2) % 25; }
// rounded-rect path helper for the canvas note blocks
export function roundRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const SONG_LEAD = 2.4;
export const SONG_HITWINDOW = 0.45;  // generous on purpose (forgiving, like the tuning work)
export const SONG_PERFECT = 0.14;    // tighter window that earns a "Perfect"
export const SONG_DEBOUNCE_MS = 130; // min gap between same-pitch hits — stops one press chain-hitting 2–3 notes
export const SONG_ECHO_MS = 350;     // after a tap, ignore the mic hearing that same note (the app's own sound)
export const SONG_MISSWINDOW = 0.5;

// Heuristic melody fingering — NOT a lookup against verified pedagogy (unlike
// fingersForNotes/FINGERINGS_RH/LH just above, which only cover named
// scales/chords and return null for a real song's melody). Walks the
// interval between each pair of consecutive notes and moves one finger in
// that direction (RH: pitch up = higher finger, toward the pinky; LH
// mirrored, since its thumb sits on the high side); when a run would need a
// 6th finger, it re-anchors on the edge finger that leaves room to keep
// going, standing in for a real thumb-under/finger-crossing position shift.
// Always returns a valid 1-5 finger per note; it won't always match exactly
// how a teacher would finger the same passage.
export function heuristicFingers(notes, hand = "right") {
  const midis = (notes || []).map(noteToMidi);
  if (!midis.length) return [];
  const dir0 = midis.length > 1 ? Math.sign((hand === "left" ? -1 : 1) * (midis[1] - midis[0])) : 0;
  const fingers = [dir0 > 0 ? 1 : dir0 < 0 ? 5 : 3];
  for (let i = 1; i < midis.length; i++) {
    const semis = midis[i] - midis[i - 1];
    const dir = (hand === "left" ? -1 : 1) * semis;
    let f = fingers[i - 1] + Math.round(dir * 7 / 12); // semitones -> ~diatonic finger-steps
    if (f < 1) f = dir < 0 ? 5 : 1;
    else if (f > 5) f = dir > 0 ? 1 : 5;
    fingers.push(f);
  }
  return fingers;
}

// Diatonic triad qualities by scale degree (I..vii), major and natural minor.
const _DEG_QUALITY_MAJ = ["major", "minor", "minor", "major", "major", "minor", "dim"];
const _DEG_QUALITY_MIN = ["minor", "dim", "major", "minor", "minor", "major", "major"];
// Detect a song's key by fitting the melody against all 24 keys, weighting
// each pitch class by how LONG it sounds rather than how often it appears.
//
// The previous version simply took the last note as the tonic. That reads
// well for tunes that end where they started, but these arrangements often
// don't: Jingle Bells here ends on G while using only white keys, so it was
// labelled G major — a key whose signature demands F♯ — against a melody
// that plays F♮ throughout. A wrong key is not a cosmetic problem: it prints
// the wrong key signature and then an accidental on every note that
// disagrees with it. Ending on the tonic is still a real cue, so it stays,
// as a bonus rather than as the whole answer.
export function detectSongKey(song) {
  const seq = (song.seq || []).filter(([n]) => n !== "R");
  if (!seq.length) return { root: 0, minor: false };
  const w = new Array(12).fill(0);
  for (const [n, d] of seq) { const p = pcIdx(pcOf(n)); if (p >= 0) w[p] += (+d || 1); }
  const total = w.reduce((a, b) => a + b, 0) || 1;
  const lastPc = pcIdx(pcOf(seq[seq.length - 1][0]));
  const firstPc = pcIdx(pcOf(seq[0][0]));
  let best = null;
  for (let root = 0; root < 12; root++) {
    for (const minor of [false, true]) {
      const steps = minor ? SCALE_DEF["natural minor"] : SCALE_DEF.major;
      let inKey = steps.reduce((sum, x) => sum + w[(root + x) % 12], 0);
      // a raised 7th is ordinary in a minor key (harmonic minor), not an error
      if (minor) inKey += w[(root + 11) % 12];
      // A note the key can't contain is the strongest evidence AGAINST that
      // key, so it counts against the score harder than an in-key note counts
      // for it. Without this the "ends on the tonic" bonus can carry a key
      // the melody plainly contradicts — a white-key tune ending on G was
      // being called G major even though it plays F♮ throughout.
      const out = (total - inKey) / total;
      let score = inKey / total - 1.6 * out;
      score += 0.30 * (w[root] / total);                       // tonic weight
      score += 0.12 * (w[(root + 7) % 12] / total);            // dominant weight
      score += 0.10 * (w[(root + (minor ? 3 : 4)) % 12] / total); // the third decides major vs minor
      if (lastPc === root) score += 0.22;                      // ending on the tonic
      if (firstPc === root) score += 0.06;
      if (!best || score > best.score) best = { score, root, minor };
    }
  }
  return { root: best.root, minor: best.minor };
}
// Generate a simple left-hand accompaniment for a song that has no authored
// second part of its own (songs-data.ts is a single melody line — see the
// header comment below). This is a harmonization HEURISTIC, not real chord
// inference: per bar, it scores each of the 7 diatonic triads in the song's
// detected key by how much of that bar's melody (weighted by note length)
// falls on one of the triad's own tones, favors staying on the previous
// bar's chord (harmonic inertia) and landing on I/V for the final bar
// (cadence), then renders the winner as a classic beginner "oom-pah" bass:
// root on beat 1, 5th at the bar's midpoint — one octave (3) below the
// melody's own C4 floor. Returns [{note, beat, dur}, ...] in beat-space,
// matching the units expandSong() already uses for the melody itself.
/* The song's harmony, one chord per BAR: each bar's melody is scored against
   the seven diatonic triads of the song's key (a little inertia toward the
   previous bar's chord, a cadence pull to I or V in the last bar). This is
   what the left-hand part is built from, and what Play Along's band plays —
   one source, so the band never plays a different chord from the left hand.
   Returns [{ at, len, root (pitch-class index), pcs [triad pitch classes],
   quality }] in beats from the first note.

   opts.split scores each half of a 4-beat bar on its own and opts.primary
   leans toward I, IV and V: the band uses both, so "Twinkle" is harmonised
   C | F C | F C | G C instead of C for the whole song. The left-hand part
   calls it without them and is unchanged.

   opts.sevenths (2026-12-04, the band only; play-along-band.ts bandChordOpts): the triads are chosen exactly as before, then some
   get a FOURTH pitch class and, in a minor key, the cadence gets its leading tone:
     "cadence"  V going to I becomes V7; in a minor key that V is major (the harmonic minor's dominant)
     "all"      also every other chord gets its diatonic seventh (jazz, soul, bossa)
     "blues"    also I, IV and V are dominant sevenths
   Never against the tune: the major V is left minor when the bar's melody sings the natural seventh degree, and a seventh is
   left out when the melody has a note a semitone either side of it. The last chord of the song stays a triad. A chord with a
   seventh has four entries in `pcs` (root, third, fifth, seventh); everything that reads the first three is unaffected. */
export function songChordBars(song, pickup = 0, opts: any = {}) {
  const timeSig = song.meter || SONG_TIMESIG[song.id] || "4/4";
  const beatsPerBar = parseInt(String(timeSig).split("/")[0], 10) || 4;
  const key = detectSongKey(song);
  const scaleSteps = key.minor ? SCALE_DEF["natural minor"] : SCALE_DEF.major;
  const qualities = key.minor ? _DEG_QUALITY_MIN : _DEG_QUALITY_MAJ;
  const degreeRoots = scaleSteps.map(s => (key.root + s) % 12);

  let beat = 0;
  const melNotes = [];
  for (const [note, dur] of song.seq) {
    if (note !== "R") melNotes.push({ pc: pcIdx(pcOf(note)), beat, dur });
    beat += dur;
  }
  const totalBeats = beat;
  if (!melNotes.length || totalBeats < 1) return [];

  const bars = [];
  const degOf = [], wOf = [];             // per chord: its scale degree and the melody's weight per pitch class (opts.sevenths reads them)
  let prevDeg = 0;
  // Bars are walked from the pickup onward so the accompaniment's own bars
  // line up with the ones the staff actually draws — an accompaniment on a
  // different bar grid than the melody it accompanies is simply wrong.
  const barStarts = [];
  if (pickup > 0) barStarts.push({ at: 0, len: pickup });
  for (let b = pickup; b < totalBeats - 1e-6; b += beatsPerBar) {
    const len = Math.min(beatsPerBar, totalBeats - b);
    if (opts.split && beatsPerBar === 4 && len === 4) { barStarts.push({ at: b, len: 2 }); barStarts.push({ at: b + 2, len: 2 }); }
    else barStarts.push({ at: b, len });
  }
  for (const { at: barStart, len: barLen } of barStarts) {
    if (barLen < 0.5) continue; // trailing sliver — not worth a chord of its own
    const weight = new Array(12).fill(0);
    for (const n of melNotes) if (n.beat >= barStart - 1e-9 && n.beat < barStart + barLen - 1e-9) weight[n.pc] += n.dur;
    let bestScore = -1, bestDeg = prevDeg;
    for (let deg = 0; deg < 7; deg++) {
      const triad = CHORD_DEF[qualities[deg]].map(s => (degreeRoots[deg] + s) % 12);
      let score = triad.reduce((s, pc) => s + weight[pc], 0);
      if (deg === prevDeg) score += opts.primary ? 0.1 : 0.35; // harmonic inertia
      if (opts.primary && (deg === 0 || deg === 3 || deg === 4)) score += 0.2; // I, IV, V
      if (barStart + barLen >= totalBeats - 1e-9 && (deg === 0 || deg === 4)) score += 0.5; // cadence
      if (score > bestScore) { bestScore = score; bestDeg = deg; }
    }
    prevDeg = bestDeg;
    const quality = qualities[bestDeg], root = degreeRoots[bestDeg];
    bars.push({ at: barStart, len: barLen, root, quality, pcs: CHORD_DEF[quality].map(s => (root + s) % 12) });
    degOf.push(bestDeg); wOf.push(weight);
  }
  if (opts.sevenths) {
    const mode = opts.sevenths;
    for (let i = 0; i < bars.length - 1; i++) {
      const b = bars[i], deg = degOf[i], w = wOf[i];
      const sung = (off) => w[(b.root + off + 12) % 12] > 1e-9;
      const cadence = deg === 4 && degOf[i + 1] === 0;
      if (key.minor && cadence && b.quality === "minor" && !sung(3)) { b.quality = "major"; b.pcs = CHORD_DEF.major.map(s => (b.root + s) % 12); }
      let sev = null;
      if (cadence && b.quality === "major") sev = 10;
      else if (mode === "blues" && b.quality === "major" && (deg === 0 || deg === 3 || deg === 4)) sev = 10;
      else if (mode === "all" || mode === "blues") sev = (degreeRoots[(deg + 6) % 7] - b.root + 12) % 12;
      if (sev == null) continue;
      if (sung(sev + 1) || sung(sev - 1)) continue;
      b.pcs = [...b.pcs.slice(0, 3), (b.root + sev) % 12];
      b.quality = b.quality === "major" ? (sev === 10 ? "7" : sev === 11 ? "maj7" : b.quality) : b.quality === "minor" && sev === 10 ? "min7" : b.quality;
    }
  }
  return bars;
}
export function generateAccompaniment(song, pickup = 0) {
  const events = [];
  for (const { at: barStart, len: barLen, root } of songChordBars(song, pickup)) {
    const rootPc = CHROMA[root], fifthPc = CHROMA[(root + 7) % 12];
    // Split the bar exactly in half — root then fifth. The old version gave
    // the root a flat 2 beats and started the fifth at the bar's midpoint,
    // which in any meter that isn't 4/4 made the two OVERLAP and the bar add
    // up to more than a bar (3/4: a 2-beat root under a fifth starting at
    // 1.5, totalling 3.5 beats in a 3-beat bar).
    const halfBar = +(barLen / 2).toFixed(6);
    if (halfBar < 0.24) { events.push({ note: rootPc + "3", beat: barStart, dur: barLen }); continue; }
    events.push({ note: rootPc + "3", beat: barStart, dur: halfBar });
    events.push({ note: fifthPc + "3", beat: +(barStart + halfBar).toFixed(6), dur: +(barLen - halfBar).toFixed(6) });
  }
  return events;
}

// Song library. seq = [noteName | "R", durationInBeats]. All notes live in the
// C4..B5 range the on-screen keyboard + synth cover. Public-domain melodies only.
// Get note type name from beat duration
export function noteTypeName(durBeats) {
  if (durBeats >= 4) return "w";     /* whole note (semibreve) */
  if (durBeats >= 2) return "h";     /* half note (minim) */
  if (durBeats >= 1) return "q";     /* quarter note (crotchet) */
  if (durBeats >= 0.5) return "e";   /* eighth note (quaver) */
  if (durBeats >= 0.25) return "s";  /* 16th note (semiquaver) */
  return "x";                         /* 32nd note (demisemiquaver) */
}
// Generate a simple bass-line (left-hand accompaniment) from a melody song.
// Alternates root/5th for musical variety, pitched in octaves 2-3.
export function generateBassLine(song) {
  const melodyNotes = (song.seq || []).filter(([n]) => n !== "R");
  if (!melodyNotes.length) return [];
  const rootPC = pcOf(melodyNotes[0][0]);
  const rootIdx = CHROMA.indexOf(rootPC);
  if (rootIdx < 0) return [];
  const fifthPC = CHROMA[(rootIdx + 7) % 12];
  const pat = [rootPC + "2", fifthPC + "2", rootPC + "3", fifthPC + "2"];
  const bassSeq = []; let pi = 0;
  for (const [n, d] of song.seq) {
    if (n !== "R") { bassSeq.push([pat[pi % pat.length], d]); pi++; }
    else bassSeq.push(["R", d]);
  }
  return bassSeq;
}
// Expand a song into timed note objects + the set of lanes (distinct pitches).
//
// hand: "right" (default) = the melody, i.e. the right-hand part. "left" = the
// LEFT-HAND part on its own, not the melody moved to the other hand — that's
// what "practise hands separately" means, and it's the half a learner
// actually can't already read. "both" = the two parts together.
//
// Accepts either expandSong(song, "left") or expandSong(song, {hand:"left"}).
export function expandSong(song, opts) {
  const handArg = typeof opts === "string" ? opts : (opts && opts.hand) || "right";
  const handMode = handArg === "left" ? "left" : handArg === "both" ? "both" : "right";
  const spb = 60 / song.bpm; // seconds per beat
  const timeSig = song.meter || SONG_TIMESIG[song.id] || "4/4";
  const beatsPerBar = parseInt(String(timeSig).split("/")[0], 10) || 4;
  const pickup = pickupBeatsOf(song.seq, beatsPerBar);
  let beat = 0;
  const melodyNotes = [];
  for (const [note, dur] of song.seq) {
    if (note !== "R") melodyNotes.push({ note, t: beat * spb, beat, durBeats: dur, durSec: Math.max(0.18, dur * spb * 0.92), hit: false, missed: false, lane: 0, hand: "right" });
    beat += dur;
  }
  // The left-hand part comes from generateAccompaniment(), which picks a real
  // chord per BAR by scoring the seven diatonic triads against that bar's own
  // melody (see there). The older generateBassLine() — still exported, nothing
  // else calls it — put one bass note under every single melody note at the
  // melody's own rhythm and never changed chord for the whole song, so an
  // eighth-note run got an eighth-note bass and the harmony never moved.
  /* A DRILL (scale, arpeggio, chord progression, interval) is not a tune with a bass under it: "left hand" of a C major scale is the
     C major scale, played by the left hand an octave lower, and "both" is the two hands together (owner's order, 2026-12-10). The left
     hand used to get the generated root-and-fifth accompaniment here, so a learner who picked "left" on a scale drill never played the scale. */
  const bassNotes = song.drill
    ? melodyNotes.map(n => ({ ...n, note: _octDown(n.note), hand: "left" }))
    : generateAccompaniment(song, pickup).map(e => ({
    note: e.note, t: e.beat * spb, beat: e.beat, durBeats: e.dur,
    durSec: Math.max(0.18, e.dur * spb * 0.92), hit: false, missed: false, lane: 0, hand: "left",
  }));
  const notes = handMode === "left" ? bassNotes
    : handMode === "both" ? [...melodyNotes, ...bassNotes].sort((a, b) => a.t - b.t)
    : [...melodyNotes];
  // Finger numbers, computed independently per hand-voice in its own
  // chronological order — the two parts are two independent hands, each with
  // their own finger progression.
  const rightNotes = notes.filter(n => n.hand === "right");
  const leftNotes = notes.filter(n => n.hand === "left");
  /* A scale drill takes the teacher's own fingering (FINGERINGS_RH / LH, signed off by the owner 2026-10-14) for each hand; only a
     line with no approved fingering (a tune, an arpeggio, an interval) is walked by the heuristic. */
  const rf = drillFingers(song, "right", rightNotes.length) || heuristicFingers(rightNotes.map(n => n.note), "right");
  const lf = drillFingers(song, "left", leftNotes.length) || heuristicFingers(leftNotes.map(n => n.note), "left");
  rightNotes.forEach((n, i) => { n.finger = rf[i]; });
  leftNotes.forEach((n, i) => { n.finger = lf[i]; });
  const lanes = Array.from(new Set(notes.map(n => n.note))).sort((a, b) => noteToMidi(a) - noteToMidi(b));
  for (const n of notes) n.lane = lanes.indexOf(n.note);
  /* The song's own end, in seconds. A note time that is not a finite number is
     read as 0 rather than poisoning the reduce: `lastT` is what the run's end
     is compared against, and a NaN there makes every comparison false, so the
     song would play to its last note and then never finish. */
  const lastT = notes.reduce((m, n) => Math.max(m, isFinite(n.t) ? n.t : 0), 0);
  // Engrave both voices once, here, where the notes are — the reading staff
  // then just draws the window it needs instead of re-deriving bar/tie/rest
  // structure on every HUD tick. srcIdx points back into `notes`, so a
  // glyph can always find out whether its note has been hit or missed.
  const idxOf = new Map(notes.map((n, i) => [n, i]));
  const engrave = (voice) => buildNotation(
    voice.map(n => ({ note: n.note, beat: n.beat, durBeats: n.durBeats })), beatsPerBar, pickup
  ).map(g => ({ ...g, srcIdx: g.srcIdx == null ? null : idxOf.get(voice[g.srcIdx]) }));
  const notation = {
    beatsPerBar, pickup, timeSig,
    right: engrave(rightNotes),
    left: engrave(leftNotes),
  };
  // the keyboard this song is played on, fitted to its notes (see songKeyRange); the keys and the stage both read it
  const range = songKeyRange(notes, handMode);
  return { notes, lanes, total: notes.length, dur: beat * spb, lastT, notation, hand: handMode, range };
}
// Objective technique descriptors derived straight from a song's own note
// sequence — no new authoring/tagging needed. songs-data.ts has no hand or
// skill field at all (every song is a single melody line), so this is the
// honest ceiling for "recommend by technique" without commissioning new
// arrangements with a real second (left-hand) part.
export function songTechniqueProfile(song) {
  const notes = (song.seq || []).filter(([n]) => n !== "R").map(([n]) => n);
  if (!notes.length) return null;
  const midis = notes.map(noteToMidi).filter(m => m > 0);
  const range = midis.length ? Math.max(...midis) - Math.min(...midis) : 0;
  let leapSum = 0, maxLeap = 0;
  for (let i = 1; i < midis.length; i++) {
    const d = Math.abs(midis[i] - midis[i - 1]);
    leapSum += d; if (d > maxLeap) maxLeap = d;
  }
  const avgLeap = midis.length > 1 ? leapSum / (midis.length - 1) : 0;
  const blackPct = Math.round(notes.filter(n => n.includes("#")).length / notes.length * 100);
  return { range, avgLeap, maxLeap, blackPct, noteCount: notes.length };
}
// Estimate a 1/2/3 diff tier for a song with no human-assigned difficulty (AI-generated
// melodies) from its own songTechniqueProfile(). Thresholds are calibrated against the
// 192-song curated library's own diff:1/2/3 interval statistics (median range 9/12/14
// semitones, avgLeap 2.0/2.3/2.7, maxLeap 5/5/7) and deliberately biased toward the lower
// edge of each tier, so an ambiguous AI-generated song is never rated easier than it plays.
export function estimateSongDifficulty(profile) {
  if (!profile) return 1;
  const { range, avgLeap, maxLeap } = profile;
  let diff = 1;
  if (range >= 11 || avgLeap >= 2.3 || maxLeap >= 7) diff = 2;
  if (range >= 14 || avgLeap >= 2.7 || maxLeap >= 10) diff = 3;
  return diff;
}

/* one octave down, for the left hand of a drill; a note already in the lowest octave the piano voice has stays where it is */
export function _octDown(note) {
  const m = /^([A-G]#?)(\d)$/.exec(String(note || ""));
  return m && +m[2] > 2 ? m[1] + (+m[2] - 1) : note;
}
/* The approved fingering of a one-octave scale drill, up and back down, for one hand: the eight fingers of the way up, then the
   same fingers read backwards (FINGERING_REF: "descending = the very same fingers in reverse"). All three minor forms use the
   key's minor fingering, as the lessons and the octave stage do. null = no approved fingering for this drill (or not this length). */
export function drillFingers(song, hand, count) {
  if (!song || !song.drill || !song.scaleKey) return null;
  const f = getFingers(song.scaleKey, "scale", hand);
  if (!f || f.length !== 8) return null;
  const all = f.concat(f.slice(0, 7).reverse());
  return count == null || count === all.length ? all : null;
}
export const DRILL_KEYS = [
  { pc: "C",  nm: "C"  }, { pc: "G",  nm: "G"  }, { pc: "D",  nm: "D"  },
  { pc: "A",  nm: "A"  }, { pc: "E",  nm: "E"  }, { pc: "B",  nm: "B"  },
  { pc: "F#", nm: "F♯" }, { pc: "C#", nm: "D♭" }, { pc: "G#", nm: "A♭" },
  { pc: "D#", nm: "E♭" }, { pc: "A#", nm: "B♭" }, { pc: "F",  nm: "F"  },
];
// Lay a list of pitch classes out ascending into real octaves from startOct,
// bumping the octave each time we wrap past B→C.
export function _ascNotes(pcs, startOct = 4) {
  const out = []; let oct = startOct, prev = -1;
  for (const pc of pcs) {
    const idx = CHROMA.indexOf(pc);
    if (prev >= 0 && idx <= prev) oct++;
    out.push(pc + oct); prev = idx;
  }
  return out;
}
export function _drillSeq(noteNames) {
  return noteNames.map((n, i) => [n, i === noteNames.length - 1 ? 2 : 1]);
}
// One-octave scale, up then back down (classic practice shape).
/* Melodic minor's DESCENT is natural minor — that asymmetric form IS the scale,
   and the lesson text (i18n.ts SCALE_TYPE_INFO, all three languages) teaches
   exactly that. Reversing the ascending run instead made the drill play the
   raised 6th and 7th going down too, so the piano contradicted the text
   printed right above it: the student read "coming down it reverts to natural
   minor" and heard B♮-A♮ instead of B♭-A♭. Scale drill note names stay in the
   sharps-only table the synth indexes (they are playback data, not printed
   notation); the Pathway lesson prints the correctly spelled form separately
   via spellScale(), which already handles the descent. */
export function makeScaleSong(rootPC, rootNm, scaleType, label, bpm = 84) {
  const pcs = scaleNotesOf(rootPC, scaleType);
  const asc = _ascNotes(pcs, 4);
  /* The way down is the way up read backwards, in the SAME octaves: low tonic up to the high tonic, then back to the low tonic (owner, 2026-10-28).
     The old code put every descending note in octave 4, so in any key whose scale crosses B-C (G, D, A, E, B, F#...) the notes coming down
     were an octave too low and the run jumped instead of walking back. Melodic minor comes down as natural minor (same octaves, 6th and 7th lowered). */
  const down = scaleType === "melodic minor" ? _ascNotes(scaleNotesOf(rootPC, "natural minor"), 4) : asc;
  const all = [...asc, pcs[0] + "5", ...down.slice().reverse()];
  return {
    id: "sc_" + scaleType.replace(/\s+/g, "") + "_" + rootPC, drill: true, cat: "scale", diff: 1, bpm,
    scaleKey: rootPC.toLowerCase() + (scaleType === "major" ? " major scale" : " minor scale"),   // the row of FINGERINGS_RH / LH this drill is fingered from
    th: rootNm + " " + label.th, en: rootNm + " " + label.en, zh: rootNm + label.zh, seq: _drillSeq(all),
  };
}
// Broken chord (arpeggio) up then down — triad adds the octave, 7th stays root-3-5-7.
export function makeChordSong(rootPC, rootNm, chordType, label, bpm = 80) {
  const pcs = chordNotesOf(rootPC, chordType);
  const asc = _ascNotes(pcs, 4);
  /* every chord climbs from the low root through its notes to the root an octave up, then comes back down the same notes to the low root
     (owner, 2026-10-28; sevenths used to turn at the 7th and never reached the octave) */
  const topRoot = _ascNotes([...pcs, pcs[0]], 4).pop();
  const all = [...asc, topRoot, ...asc.slice().reverse()];
  return {
    id: "ch_" + chordType + "_" + rootPC, drill: true, cat: "chord", diff: 1, bpm,
    th: rootNm + " " + label.th, en: rootNm + " " + label.en, zh: rootNm + label.zh, seq: _drillSeq(all),
  };
}
// Melodic interval played up from five roots, so the ear & hand learn its shape.
export function makeIntervalSong(semi, label, bpm = 72) {
  const roots = ["C4", "D4", "E4", "F4", "G4"];
  const seq = [];
  roots.forEach((r, i) => {
    const top = transposeNotes([r], semi)[0];
    seq.push([r, 1], [top, 1.5]);
    if (i < roots.length - 1) seq.push(["R", 0.5]);
  });
  if (seq.length) seq[seq.length - 1] = [seq[seq.length - 1][0], 2];
  return { id: "iv_" + semi, drill: true, cat: "interval", diff: 1, bpm, th: label.th, en: label.en, zh: label.zh, seq };
}

// scale-type metadata for the Minor sub-selector
export const MINOR_TYPES = [
  { key: "natural minor",  th: "ไมเนอร์แท้",       en: "Natural",  zh: "自然小调",
    lab: { th: "ไมเนอร์แท้",      en: "Natural Minor",  zh: "自然小调" } },
  { key: "harmonic minor", th: "ฮาร์มอนิก",         en: "Harmonic", zh: "和声小调",
    lab: { th: "ฮาร์มอนิกไมเนอร์", en: "Harmonic Minor", zh: "和声小调" } },
  { key: "melodic minor",  th: "เมโลดิก",           en: "Melodic",  zh: "旋律小调",
    lab: { th: "เมโลดิกไมเนอร์",   en: "Melodic Minor",  zh: "旋律小调" } },
];
export const TRIAD_TYPES = [
  { key: "major", th: "เมเจอร์",  en: "Major",      zh: "大三和弦", lab: { th: "เมเจอร์ ไทรแอด",  en: "Major Triad",      zh: "大三和弦" } },
  { key: "minor", th: "ไมเนอร์",  en: "Minor",      zh: "小三和弦", lab: { th: "ไมเนอร์ ไทรแอด",  en: "Minor Triad",      zh: "小三和弦" } },
  { key: "dim",   th: "ดิม",      en: "Dim",        zh: "减三和弦", lab: { th: "ดิมินิช ไทรแอด",  en: "Diminished Triad", zh: "减三和弦" } },
  { key: "aug",   th: "ออก",      en: "Aug",        zh: "增三和弦", lab: { th: "ออกเมนเต็ด",      en: "Augmented Triad",  zh: "增三和弦" } },
];
export const SEVENTH_TYPES = [
  { key: "maj7", th: "Maj7", en: "Maj7", zh: "大七", lab: { th: "เมเจอร์ 7",   en: "Major 7th",      zh: "大七和弦" } },
  { key: "min7", th: "min7", en: "min7", zh: "小七", lab: { th: "ไมเนอร์ 7",   en: "Minor 7th",      zh: "小七和弦" } },
  { key: "7",    th: "Dom7", en: "Dom7", zh: "属七", lab: { th: "โดมินันต์ 7", en: "Dominant 7th",   zh: "属七和弦" } },
  { key: "dim7", th: "dim7", en: "dim7", zh: "减七", lab: { th: "ดิมินิช 7",   en: "Diminished 7th", zh: "减七和弦" } },
];
export const INTERVAL_DEFS = [
  { semi: 1,  th: "คู่ 2 ไมเนอร์ · m2",   en: "Minor 2nd · m2",  zh: "小二度 · m2" },
  { semi: 2,  th: "คู่ 2 เมเจอร์ · M2",   en: "Major 2nd · M2",  zh: "大二度 · M2" },
  { semi: 3,  th: "คู่ 3 ไมเนอร์ · m3",   en: "Minor 3rd · m3",  zh: "小三度 · m3" },
  { semi: 4,  th: "คู่ 3 เมเจอร์ · M3",   en: "Major 3rd · M3",  zh: "大三度 · M3" },
  { semi: 5,  th: "คู่ 4 เพอร์เฟกต์ · P4", en: "Perfect 4th · P4", zh: "纯四度 · P4" },
  { semi: 6,  th: "ไทรโทน · TT",          en: "Tritone · TT",    zh: "三全音 · TT" },
  { semi: 7,  th: "คู่ 5 เพอร์เฟกต์ · P5", en: "Perfect 5th · P5", zh: "纯五度 · P5" },
  { semi: 8,  th: "คู่ 6 ไมเนอร์ · m6",   en: "Minor 6th · m6",  zh: "小六度 · m6" },
  { semi: 9,  th: "คู่ 6 เมเจอร์ · M6",   en: "Major 6th · M6",  zh: "大六度 · M6" },
  { semi: 10, th: "คู่ 7 ไมเนอร์ · m7",   en: "Minor 7th · m7",  zh: "小七度 · m7" },
  { semi: 11, th: "คู่ 7 เมเจอร์ · M7",   en: "Major 7th · M7",  zh: "大七度 · M7" },
  { semi: 12, th: "ออกเทฟ · P8",          en: "Octave · P8",     zh: "八度 · P8" },
];

// Pre-generate every drill once (pure data, cheap, stable ids).
export const MAJOR_SCALE_SONGS = DRILL_KEYS.map(k => makeScaleSong(k.pc, k.nm, "major", { th: "เมเจอร์", en: "Major", zh: "大调" }));
export const MINOR_SCALE_SONGS = MINOR_TYPES.reduce((m, t) => { m[t.key] = DRILL_KEYS.map(k => makeScaleSong(k.pc, k.nm, t.key, t.lab)); return m; }, {});
export const TRIAD_SONGS = TRIAD_TYPES.reduce((m, t) => { m[t.key] = DRILL_KEYS.map(k => makeChordSong(k.pc, k.nm, t.key, t.lab)); return m; }, {});
export const SEVENTH_SONGS = SEVENTH_TYPES.reduce((m, t) => { m[t.key] = DRILL_KEYS.map(k => makeChordSong(k.pc, k.nm, t.key, t.lab)); return m; }, {});
export const INTERVAL_SONGS = INTERVAL_DEFS.map(d => makeIntervalSong(d.semi, d));

/* Chord-progression drills — the hit chord paths of each key quality.
   Each drill walks a famous diatonic progression in one key, one chord per
   bar, voiced as a broken triad rising to the octave root — the classic
   accompaniment shape a beginner can actually follow while notes fall.
   Degrees are scale-degree roots; each degree's triad quality is the diatonic
   one (major key: I ii iii IV V vi vii° · natural minor: i ii° III iv v VI
   VII). Patterns deliberately use only non-diminished degrees — those sound
   like mistakes to a beginner ear, not harmony.
   2 = the eternal two-chord vamp (I–V / i–v) · 4 = THE pop progression
   (I–V–vi–IV, minor's i–VI–III–VII) · 8 = two famous 4s stitched into a loop. */
const PROG_DEGREE_TRIADS = {
  major: [
    { deg: 0, q: "major" }, { deg: 2, q: "minor" }, { deg: 4, q: "minor" },
    { deg: 5, q: "major" }, { deg: 7, q: "major" }, { deg: 9, q: "minor" },
    { deg: 11, q: "dim" },
  ],
  minor: [
    { deg: 0, q: "minor" }, { deg: 2, q: "dim" }, { deg: 3, q: "major" },
    { deg: 5, q: "minor" }, { deg: 7, q: "minor" }, { deg: 8, q: "major" },
    { deg: 10, q: "major" },
  ],
};
export const PROG_PATTERNS = {
  2: { major: [1, 5], minor: [1, 5] },
  4: { major: [1, 5, 6, 4], minor: [1, 6, 3, 7] },
  8: { major: [1, 4, 5, 1, 1, 5, 6, 4], minor: [1, 4, 1, 5, 1, 6, 3, 7] },
};
export const PROG_LENS = [2, 4, 8];
export function makeProgressionSong(rootPC, rootNm, quality, len, bpm = 80) {
  const degrees = PROG_PATTERNS[len][quality];
  const triads = PROG_DEGREE_TRIADS[quality];
  const seq = [];
  degrees.forEach(d => {
    const t = triads[d - 1];
    const pcs = chordNotesOf(CHROMA[(pcIdx(rootPC) + t.deg) % 12], t.q);
    const asc = _ascNotes(pcs, 4);
    [...asc, asc[0].replace(/4$/, "5")].forEach(n => seq.push([n, 1]));
  });
  return {
    id: "pg_" + quality + "_" + len + "_" + rootPC, drill: true, cat: "chord", diff: 1, bpm,
    th: rootNm + " คอร์ด" + (quality === "major" ? "เมเจอร์" : "ไมเนอร์") + " " + len + " ตัว",
    en: rootNm + (quality === "major" ? " Major" : " Minor") + " · " + len + " Chords",
    zh: rootNm + (quality === "major" ? "大调" : "小调") + " · " + len + "和弦",
    seq,
  };
}
export const PROGRESSION_SONGS = {
  major: PROG_LENS.reduce((m, len) => { m[len] = DRILL_KEYS.map(k => makeProgressionSong(k.pc, k.nm, "major", len)); return m; }, {}),
  minor: PROG_LENS.reduce((m, len) => { m[len] = DRILL_KEYS.map(k => makeProgressionSong(k.pc, k.nm, "minor", len)); return m; }, {}),
};

/* Teaching data for the pathway "Hit Chords" doors — the SAME degree
   progressions makeProgressionSong() plays in Play Along, but returned
   per-CHORD so the Sensei page can teach and practice each chord as its
   own unit. Each entry: the roman-numeral degree name, the triad quality,
   the chord's pitch classes, and its ascending voicing as playable note
   names ("C4"...). Broken drills play notes[] + the octave-top repeat,
   block drills play notes[] all together — identical pitches to what the
   Play Along drill grades, so what the lesson teaches is what practice
   grades. */
export const PROG_ROMANS = {
  major: ["I", "ii", "iii", "IV", "V", "vi", "vii\u00b0"],
  minor: ["i", "ii\u00b0", "III", "iv", "v", "VI", "VII"],
};
/* Each chord also says how the KEY writes it (2026-12-13): `spelled` is its notes' names in the order of `notes` (root, third,
   fifth: degree d takes the d-th letter of the key, its third and fifth the letters two and four above) and `symbol` its name
   ("B♭", "Cm"). The key is read from rootPC's own spelling ("Bb" is B♭ major, never A♯), and a minor key on D♭/A♭ is written
   C♯/G♯ minor (keyTonicName). pcs and notes are unchanged: they are what is played and judged. */
const PROG_SYMBOL_SUFFIX = { major: "", minor: "m", dim: "dim" };
export function buildProgressionChords(rootPC, quality, len) {
  const degrees = PROG_PATTERNS[len][quality];
  const triads = PROG_DEGREE_TRIADS[quality];
  const id = String(rootPC == null ? "C" : rootPC).replace("♭", "b").replace("♯", "#");
  const tonic = splitTonic(keyTonicName(id, quality));
  const li0 = SPELL_LETTERS.indexOf(tonic.letter), tonicPc = LETTER_SEMI[tonic.letter] + tonic.acc;
  return degrees.map(d => {
    const t = triads[d - 1];
    const pcs = chordNotesOf(CHROMA[(pcIdx(id) + t.deg) % 12], t.q);
    const spelled = (CHORD_DEF[t.q] || CHORD_DEF.major).map((s, j) => spellLetterPc(li0 + (d - 1) + 2 * j, tonicPc + t.deg + s));
    return { name: PROG_ROMANS[quality][d - 1], quality: t.q, pcs, notes: _ascNotes(pcs, 4), spelled, symbol: spelled[0] + (PROG_SYMBOL_SUFFIX[t.q] || "") };
  });
}

/* The list a drill belongs to (its 12 keys in circle-of-fifths order, or the 12 intervals), so "next" after a drill is the next
   key of the same kind and not a nursery song. null for anything that is not one of the app's own drills. */
export function drillFamilyOf(song) {
  if (!song || !song.drill || !song.id) return null;
  const lists = [MAJOR_SCALE_SONGS, ...Object.values(MINOR_SCALE_SONGS), ...Object.values(TRIAD_SONGS), ...Object.values(SEVENTH_SONGS),
    ...Object.values(PROGRESSION_SONGS.major), ...Object.values(PROGRESSION_SONGS.minor), INTERVAL_SONGS];
  for (const l of lists) if (l.some(x => x.id === song.id)) return l;
  return null;
}
export function nextDrillOf(song) {
  const fam = drillFamilyOf(song);
  if (!fam || fam.length < 2) return null;
  return fam[(fam.findIndex(x => x.id === song.id) + 1) % fam.length];
}

export const SIGHT_NOTES = ["C4","D4","E4","F4","G4","A4","B4","C5","D5","E5","F5","G5","A5"];

export const SIGHT_NOTES_BASS = ["F2","G2","A2","B2","C3","D3","E3","F3","G3","A3","B3","C4"];

export const _LETTER_IDX = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

// Staff position of a LETTER+octave (not a pitch) — a staff line means a
// letter, which is why C♯ and C sit on the identical line and are told apart
// by the accidental printed in front of them, never by height. step 0 = the
// bottom line of the staff (E4 treble, G2 bass).
export function staffStepFor(letter, oct, clef = "treble") {
  const li = _LETTER_IDX[letter];
  if (li == null) return 0;
  const base = clef === "bass" ? (2 * 7 + 4) : (4 * 7 + 2); // G2 (bass) | E4 (treble)
  return oct * 7 + li - base;
}
export function staffStep(note, clef = "treble") {
  const m = note.match(/^([A-G])#?(\d)$/);
  if (!m) return 0;
  return staffStepFor(m[1], parseInt(m[2], 10), clef);
}

/* ── Key signatures & note spelling ──
   Everything below exists so the play-along staff can be read as real
   notation rather than as dots at approximately-right heights: a signature
   the notes are actually spelled against, and accidentals printed only
   where the signature doesn't already account for them. ── */
// Accidentals in a key's signature: + = that many sharps, − = that many
// flats, keyed by tonic pitch class (CHROMA order). Straight off the circle
// of fifths; the enharmonic choice at the far side is the conventional one
// (D♭ major over C♯ major, etc.).
export const KEYSIG_MAJOR = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 8: -4, 3: -3, 10: -2, 5: -1 };
// Pitch class 3 is the one place the label and the signature disagreed: it is
// named "E♭m" in KEY_NAME_MINOR, which is six FLATS, while this table asked for
// six sharps — the staff drew D♯ minor's signature under an E♭ minor title.
// E♭ minor is the conventional choice of the pair, so the signature follows the
// name rather than the other way round.
export const KEYSIG_MINOR = { 9: 0, 4: 1, 11: 2, 6: 3, 1: 4, 8: 5, 3: -6, 2: -1, 7: -2, 0: -3, 5: -4, 10: -5 };
// The fixed order signature accidentals are written in, and where each sits
// on a TREBLE staff. A bass staff writes the identical shape two steps
// lower, which is exactly how the two clefs relate (see staffStepFor).
export const SIG_SHARP_ORDER = ["F", "C", "G", "D", "A", "E", "B"];
export const SIG_FLAT_ORDER = ["B", "E", "A", "D", "G", "C", "F"];
export const SIG_SHARP_STEPS = { F: 8, C: 5, G: 9, D: 6, A: 3, E: 7, B: 4 };
export const SIG_FLAT_STEPS = { B: 4, E: 7, A: 3, D: 6, G: 2, C: 5, F: 1 };
export const KEY_NAME_MAJOR = { 0: "C", 7: "G", 2: "D", 9: "A", 4: "E", 11: "B", 6: "F♯", 1: "D♭", 8: "A♭", 3: "E♭", 10: "B♭", 5: "F" };
export const KEY_NAME_MINOR = { 9: "Am", 4: "Em", 11: "Bm", 6: "F♯m", 1: "C♯m", 8: "G♯m", 3: "E♭m", 2: "Dm", 7: "Gm", 0: "Cm", 5: "Fm", 10: "B♭m" };
// A song's signature, derived from the same detectSongKey() the left-hand
// accompaniment is harmonized against — so what's printed and what's played
// can never disagree about the key.
export function keySignatureOf(song) {
  const k = detectSongKey(song);
  const sig = (k.minor ? KEYSIG_MINOR : KEYSIG_MAJOR)[k.root];
  const name = (k.minor ? KEY_NAME_MINOR : KEY_NAME_MAJOR)[k.root] || CHROMA[k.root] || "C";
  return { sig: sig == null ? 0 : sig, name, root: k.root, minor: k.minor };
}
// The staff steps a signature's accidentals occupy, in writing order.
export function keySignatureMarks(sig, clef = "treble") {
  const shift = clef === "bass" ? -2 : 0;
  const n = Math.abs(sig);
  const order = sig >= 0 ? SIG_SHARP_ORDER : SIG_FLAT_ORDER;
  const steps = sig >= 0 ? SIG_SHARP_STEPS : SIG_FLAT_STEPS;
  return order.slice(0, n).map(L => ({ letter: L, step: steps[L] + shift, glyph: sig >= 0 ? "♯" : "♭" }));
}
const _SPELL_ORDER = ["C", "D", "E", "F", "G", "A", "B"];
// Spell a note the way this key signature would actually write it, and say
// whether an accidental has to be printed in front of it.
//
// songs-data.ts names every black key as a sharp, but a flat key genuinely
// spells them as flats — F♯ inside E♭ major is really G♭, a different LINE of
// the staff, not just a different name. And a note the signature already
// alters needs no accidental of its own, which is the entire point of having
// a signature; printing one on every black key (or none at all, as before)
// are both simply wrong notation.
export function spellNoteInKey(note, sig) {
  const m = String(note == null ? "" : note).match(/^([A-G])(#?)(\d)$/);
  if (!m) return null;
  const sharped = m[2] === "#";
  let letter = m[1], oct = parseInt(m[3], 10), acc = null; // acc: "#" | "b" | "n" | null
  const sharpLetters = SIG_SHARP_ORDER.slice(0, Math.max(0, sig));
  const flatLetters = SIG_FLAT_ORDER.slice(0, Math.max(0, -sig));
  if (sharped) {
    if (sig < 0) {
      const i = _SPELL_ORDER.indexOf(letter);
      letter = _SPELL_ORDER[(i + 1) % 7];        // C♯→D♭, A♯→B♭ … the letter above
      if (letter === "C") oct += 1;              // B♯ can't arise from our data, but stay honest
      acc = flatLetters.includes(letter) ? null : "b";
    } else {
      acc = sharpLetters.includes(letter) ? null : "#";
    }
  } else if (sharpLetters.includes(letter) || flatLetters.includes(letter)) {
    acc = "n";                                   // signature alters this letter — cancel it explicitly
  }
  return { letter, oct, acc };
}
/* ── Note values & engraving ──
   The full set a beginner score uses, longest first, measured in beats where
   a quarter note = 1: ตัวกลม whole · ตัวขาว half · ตัวดำ quarter · เขบ็ต
   1/2/3 ชั้น eighth/16th/32nd, each with its dotted form (a dot adds half
   the note's own value again). ── */
export const NOTE_VALUES = [
  { beats: 4,     head: "open",   stem: false, flags: 0, dots: 0, name: "whole" },
  { beats: 3,     head: "open",   stem: true,  flags: 0, dots: 1, name: "dotted half" },
  { beats: 2,     head: "open",   stem: true,  flags: 0, dots: 0, name: "half" },
  { beats: 1.5,   head: "closed", stem: true,  flags: 0, dots: 1, name: "dotted quarter" },
  { beats: 1,     head: "closed", stem: true,  flags: 0, dots: 0, name: "quarter" },
  { beats: 0.75,  head: "closed", stem: true,  flags: 1, dots: 1, name: "dotted eighth" },
  { beats: 0.5,   head: "closed", stem: true,  flags: 1, dots: 0, name: "eighth" },
  { beats: 0.375, head: "closed", stem: true,  flags: 2, dots: 1, name: "dotted 16th" },
  { beats: 0.25,  head: "closed", stem: true,  flags: 2, dots: 0, name: "16th" },
  { beats: 0.125, head: "closed", stem: true,  flags: 3, dots: 0, name: "32nd" },
];
export function noteValueOf(beats) {
  const b = +beats || 1;
  for (const v of NOTE_VALUES) if (b >= v.beats - 0.001) return v;
  return NOTE_VALUES[NOTE_VALUES.length - 1];
}
// Break a duration into real note values, longest first. Anything that isn't
// a single value becomes several TIED values, which is how notation writes a
// duration with no glyph of its own — the pieces always sum to exactly the
// duration asked for, never more and never less.
export function decomposeDur(beats) {
  const out = [];
  let left = +(+beats).toFixed(6);
  let guard = 0;
  while (left > 0.0625 && guard++ < 24) {
    const v = NOTE_VALUES.find(x => x.beats <= left + 1e-6);
    if (!v) break;
    out.push(v);
    left = +(left - v.beats).toFixed(6);
  }
  return out.length ? out : [NOTE_VALUES[NOTE_VALUES.length - 1]];
}
// How many beats of PICKUP (anacrusis) a song starts with — an incomplete
// first measure, borrowed from the last one.
//
// These melodies were authored as playable note streams, not as engraved
// scores, so about half of them don't divide into whole bars from beat 0.
// Where they don't, the leftover is a pickup — but only if aligning that way
// actually agrees with the music: the alignment chosen is whichever one has
// FEWER notes crossing a bar line, since a bar line falling mid-note is the
// signature of a wrongly-placed bar line.
export function pickupBeatsOf(seq, beatsPerBar) {
  const durs = (seq || []).map(([, d]) => +d || 0);
  const total = durs.reduce((a, b) => a + b, 0);
  const leftover = +(total % beatsPerBar).toFixed(6);
  if (!leftover) return 0;
  const crossings = (offset) => {
    let beat = 0, n = 0;
    for (const d of durs) {
      const a = beat - offset, b = beat + d - offset - 1e-9;
      if (a >= -1e-9 && Math.floor(a / beatsPerBar + 1e-9) !== Math.floor(b / beatsPerBar)) n++;
      beat += d;
    }
    return n;
  };
  return crossings(leftover) <= crossings(0) ? leftover : 0;
}
// Engrave one voice: turn {note, beat, durBeats} events into the glyphs a
// score would actually print. Three things happen here that raw durations
// can't express on their own, and all three are why a bar used to add up to
// the wrong amount:
//   • a note running past a bar line is SPLIT at the line into tied pieces
//     (notation never lets a note head cross a bar line),
//   • every gap becomes a REST, decomposed the same way,
//   • the final bar is padded with rests,
// so every bar sums to exactly one bar's worth of time, by construction.
export function buildNotation(events, beatsPerBar, pickup = 0) {
  const glyphs = [];
  // where the bar containing `beat` ends
  const barEndAfter = (beat) => (beat < pickup - 1e-9)
    ? pickup
    : pickup + (Math.floor((beat - pickup) / beatsPerBar + 1e-9) + 1) * beatsPerBar;
  const emit = (kind, note, srcIdx, startBeat, dur) => {
    const pieces = [];
    let b = +startBeat.toFixed(6), left = +(+dur).toFixed(6);
    let guard = 0;
    while (left > 0.0625 && guard++ < 64) {
      const chunk = Math.min(left, +(barEndAfter(b) - b).toFixed(6));
      if (chunk <= 0) break;
      for (const v of decomposeDur(chunk)) { pieces.push({ beat: b, value: v }); b = +(b + v.beats).toFixed(6); }
      left = +(left - chunk).toFixed(6);
    }
    pieces.forEach((p, i) => glyphs.push({
      kind, note, srcIdx, beat: p.beat, dur: p.value.beats, value: p.value,
      // a tie binds the pieces of one held note; a rest is never tied
      tieFrom: kind === "note" && i > 0,
      tieTo: kind === "note" && i < pieces.length - 1,
    }));
  };
  let cursor = 0;
  (events || []).forEach((n, i) => {
    const beat = +(+n.beat).toFixed(6);
    if (beat > cursor + 1e-6) emit("rest", null, null, cursor, +(beat - cursor).toFixed(6));
    emit("note", n.note, i, beat, +n.durBeats || 1);
    cursor = Math.max(cursor, +(beat + (+n.durBeats || 1)).toFixed(6));
  });
  // complete the last bar, so no bar is ever left short
  if (cursor > 0) {
    const end = barEndAfter(cursor - 1e-6);
    if (end > cursor + 1e-6) emit("rest", null, null, cursor, +(end - cursor).toFixed(6));
  }
  return glyphs;
}

/* ── beamRuns ──
   Which flagged notes beam together, and which stand alone with a flag. This
   is the musical half of beaming — kept out of the drawing component so every
   song in the library can be audited against it (see the beaming audit).

   Standard engraving practice, applied here:
     • the beam unit is the metre's beat — a quarter in every x/4 metre, a
       dotted quarter in a compound metre (6/8, 9/8, 12/8);
     • a beam never crosses a bar line, never spans a rest, and never bridges
       a gap in time;
     • in 4/4 a clean run of eighths filling half a bar is beamed as one group
       of four, the way published piano music sets it — but never across the
       middle of the bar, which would bury beat 3;
     • a single flagged note alone in its beam unit keeps its flag.

   `glyphs` are buildNotation() output, in beat order, for ONE voice. Returns
   arrays of indices into that list, each of length >= 2. ── */
export function beamFlagsOf(g) { return (g.value || noteValueOf(g.dur)).flags; }
export function beamRuns(glyphs, opts) {
  const o = opts || {};
  const beatsPerBar = o.beatsPerBar || 4;
  const sigDenom = o.sigDenom || 4;
  const pickup = o.pickup || 0;
  const skip = o.skip || (() => false);
  const beamUnit = (sigDenom === 8 && beatsPerBar % 3 === 0) ? 1.5 : 1;
  // A pickup measure is the TAIL of a notional full bar, so its beat grid is
  // counted BACK from the bar line rather than forward from zero — that is
  // what puts a 3.5-beat pickup's eighths on the beats a full bar gives them.
  const barKeyOf = (beat) => beat < pickup - 1e-9 ? "p" : String(Math.floor((beat - pickup) / beatsPerBar + 1e-9));
  const barBeatOf = (beat) => {
    if (beat < pickup - 1e-9) return beatsPerBar - (pickup - beat);
    const rel = beat - pickup;
    return rel - Math.floor(rel / beatsPerBar + 1e-9) * beatsPerBar;
  };
  const unitKeyOf = (beat) => barKeyOf(beat) + ":" + Math.floor(barBeatOf(beat) / beamUnit + 1e-9);

  // 1. maximal runs of flagged notes sharing a beam unit and touching in time
  const runs = [];
  let cur = [];
  const close = () => { if (cur.length > 1) runs.push(cur); cur = []; };
  for (let i = 0; i < (glyphs || []).length; i++) {
    const g = glyphs[i];
    if (g.kind === "rest" || beamFlagsOf(g) < 1 || skip(g)) { close(); continue; }
    if (cur.length) {
      const prev = glyphs[cur[cur.length - 1]];
      const touching = Math.abs(g.beat - (prev.beat + prev.dur)) < 1e-6;
      if (!touching || unitKeyOf(g.beat) !== unitKeyOf(prev.beat)) close();
    }
    cur.push(i);
  }
  close();

  // 2. in 4/4, two adjacent all-eighth beats inside the same half-bar are
  //    beamed as one group of four
  if (beatsPerBar === 4 && sigDenom === 4) {
    for (let r = 0; r < runs.length - 1; r++) {
      const a = runs[r], b = runs[r + 1];
      if (a.length + b.length !== 4) continue;
      const aFirst = glyphs[a[0]], aLast = glyphs[a[a.length - 1]], bFirst = glyphs[b[0]];
      const allEighths = a.concat(b).every(i => Math.abs(glyphs[i].dur - 0.5) < 1e-6);
      const touching = Math.abs(bFirst.beat - (aLast.beat + aLast.dur)) < 1e-6;
      const start = barBeatOf(aFirst.beat);
      const onHalfBar = Math.abs(start) < 1e-6 || Math.abs(start - 2) < 1e-6;
      if (allEighths && touching && onHalfBar && barKeyOf(aFirst.beat) === barKeyOf(bFirst.beat)) {
        runs.splice(r, 2, a.concat(b));
        r--;
      }
    }
  }
  return runs;
}

/* ── beamLayout ──
   Turns beam groups into drawing instructions. Split out of the staff
   component for the same reason beamRuns is: the geometry is the half a
   reader actually SEES, so it has to be checkable without a browser.

   Per group: one stem direction for all of it, chosen by the note furthest
   from the middle line (the average breaks a tie between two equally far on
   opposite sides); one beam through the ideal stem ends, its slant capped so
   it never reads as a ramp, then pushed outward until no stem in the group
   falls under the minimum length; and extra beams for 16ths and shorter,
   stacked toward the heads, drawn only across the span two neighbours share
   and otherwise cut down to a hook.

   Coordinates come in as plain arrays indexed like the glyph list. Returns
   `info` (glyph index -> the stem override that glyph must draw with) and
   `bars` (the beam parallelograms, in drawing order). ── */
export function beamLayout(runs, geom) {
  const { steps, xs, flags, base, half } = geom;
  const states = geom.states || [];
  // The band the beam has to stay inside. A group spanning a wide interval —
  // the arpeggio figures in Bach's Prelude in C are the real case — pushes its
  // beam a long way from the staff, and without this it lands off the top of
  // the drawing and is simply clipped away.
  const bandTop = geom.bandTop == null ? -Infinity : geom.bandTop;
  const bandBottom = geom.bandBottom == null ? Infinity : geom.bandBottom;
  const info = new Map(), bars = [];
  const thick = half * 0.95, gap = half * 1.55, rx = half * 0.95;

  // Place one group's beam for a given stem direction, and report how far it
  // still escapes the band afterwards, so the caller can compare directions.
  function place(run, up) {
    const dir = up ? -1 : 1;
    const st = run.map(i => steps[i]);
    const ys = st.map(v => base - v * half);
    const sxs = run.map(i => (up ? xs[i] + rx - 0.7 : xs[i] - rx + 0.7));
    const maxFlags = Math.max.apply(null, run.map(i => flags[i]));
    // a beam through the ideal stem ends, its slant capped, then pushed out
    // until no stem in the group falls under the minimum length
    const ideal = half * 6.2, minLen = half * 3.4, floor = half * 2.2;
    const span = sxs[sxs.length - 1] - sxs[0];
    let y1 = ys[0] + dir * ideal, y2 = ys[ys.length - 1] + dir * ideal;
    const maxSlant = Math.min(half * 3.5, Math.abs(span) * 0.28);
    if (Math.abs(y2 - y1) > maxSlant) y2 = y1 + Math.sign(y2 - y1) * maxSlant;
    const yAt = (x) => (Math.abs(span) < 1e-6 ? y1 : y1 + (y2 - y1) * ((x - sxs[0]) / span));
    const clearOf = (k) => (yAt(sxs[k]) - ys[k]) * dir - (maxFlags - 1) * gap;
    let push = 0;
    for (let k = 0; k < run.length; k++) if (clearOf(k) < minLen) push = Math.max(push, minLen - clearOf(k));
    y1 += dir * push; y2 += dir * push;
    // …then pull it back inside the band if it escaped, but never far enough
    // to let the tightest stem in the group collapse onto its note head
    const outBy = up ? bandTop - Math.min(y1, y2) : Math.max(y1, y2) - bandBottom;
    if (outBy > 0) {
      let room = Infinity;
      for (let k = 0; k < run.length; k++) room = Math.min(room, clearOf(k) - floor);
      const move = Math.min(outBy, Math.max(0, room));
      y1 -= dir * move; y2 -= dir * move;
    }
    const escaped = Math.max(0, up ? bandTop - Math.min(y1, y2) : Math.max(y1, y2) - bandBottom);
    return { up, dir, ys, sxs, maxFlags, yAt, escaped };
  }

  for (const run of (runs || [])) {
    const st = run.map(i => steps[i]);
    // the note furthest from the middle line (step 4) sets the direction
    let far = -1, farStep = 4;
    for (const v of st) { const d = Math.abs(v - 4); if (d > far) { far = d; farStep = v; } }
    const split = st.some(v => Math.abs(v - 4) === far && (v < 4) !== (farStep < 4));
    const avg = st.reduce((x, y) => x + y, 0) / st.length;
    const natural = (far <= 0 || split) ? avg <= 4 : farStep < 4;
    let P = place(run, natural);
    // only overrule the standard direction when it genuinely does not fit and
    // the other one does better
    if (P.escaped > 0) { const alt = place(run, !natural); if (alt.escaped < P.escaped) P = alt; }
    const { up, dir, ys, sxs, maxFlags, yAt } = P;
    run.forEach((gi, k) => info.set(gi, { up, beamY: yAt(sxs[k]) }));

    for (let L = 1; L <= maxFlags; L++) {
      const off = -dir * (L - 1) * gap;   // extra beams stack toward the heads
      // a segment per adjacent pair, so each can carry the colour of the note
      // it leaves; they are collinear, so it still reads as one beam
      for (let k = 0; k < run.length - 1; k++) {
        if (flags[run[k]] < L || flags[run[k + 1]] < L) continue;
        const xa = sxs[k] - (k === 0 ? 0.8 : 0), xb = sxs[k + 1] + (k === run.length - 2 ? 0.8 : 0);
        bars.push({ x1: xa, x2: xb, y1: yAt(xa) + off, y2: yAt(xb) + off, dir, t: thick, level: L, state: states[run[k]] });
      }
      if (L === 1) continue;
      // an extra beam with no neighbour to join becomes a hook, pointing back
      // into the group (forward only when it is the group's first note)
      for (let k = 0; k < run.length; k++) {
        if (flags[run[k]] < L) continue;
        if ((k > 0 && flags[run[k - 1]] >= L) || (k < run.length - 1 && flags[run[k + 1]] >= L)) continue;
        const w = half * 1.9, back = k > 0 ? -1 : 1;
        const xa = Math.min(sxs[k], sxs[k] + back * w), xb = Math.max(sxs[k], sxs[k] + back * w);
        bars.push({ x1: xa, x2: xb, y1: yAt(xa) + off, y2: yAt(xb) + off, dir, t: thick, level: L, hook: true, state: states[run[k]] });
      }
    }
  }
  return { info, bars };
}

// light haptic tap feedback on supported devices
export function haptic(ms = 8) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

// Shared press/hold/release + multi-touch logic for Piano and GamePiano.
// One pointer per finger is tracked independently (Map keyed by pointerId) so
// chords (several fingers down at once) and glissando (one finger sliding
// across keys) both work — a key sounds the instant it's touched, keeps
// ringing while held, and releases into its natural decay when that specific
// finger lifts, regardless of what any other active finger is doing.
//
// Deliberately NOT using setPointerCapture: capturing would keep every
// subsequent event targeted at the key first touched, which is exactly wrong
// for glissando (each key crossed while sliding is supposed to sound in
// turn). Un-captured pointermove naturally fires on whichever key element is
// currently under the finger, which is all the glissando transition below needs.
//
// onNote() — the scoring/matching callback several callers pass in (Sight-
// Reading, the main free-play handler, Voice Tutor input, Song-Play input) —
// fires only on the initial press of each finger, never on a glissando
// transition: those callers expect one discrete "the learner played X" event
// per deliberate press, and firing it for every key a slide sweeps through
// would over-count practice credit / spam wrong-note matching in a scored
// context. The slide still sounds and lights up normally either way.
function usePianoKeys(onNote) {
  const [held, setHeld] = useState(() => new Set());
  const [flash, setFlash] = useState(null);
  const flashT = useRef(null);
  const activeRef = useRef(new Map()); // pointerId -> { note, handle }

  const velocityFromPointer = (e) => {
    const p = typeof e.pressure === "number" ? e.pressure : 0.5;
    // 0.5 is the spec-mandated sentinel for "device doesn't report real
    // pressure" (true of nearly every phone touchscreen) — treat that as
    // full velocity so ordinary taps sound exactly as loud as before this
    // change, rather than quieter by default. Only a genuinely-varying
    // reading (stylus, pressure-capable trackpad) drives real dynamics.
    if (p === 0.5 || p === 0) return 1;
    return Math.max(0.35, Math.min(1, p * 1.15));
  };
  const flashNote = (n) => { setFlash(n); clearTimeout(flashT.current); flashT.current = setTimeout(() => setFlash(null), 320); };
  /* Play Along (owner, 2026-12-12): "short press or long press, the note should sound for its written value: a tap that cuts the
     sound dead is not music, and a child stops wanting to play". onNote may answer with the seconds the note should ring (the
     judged note's value at the current tempo). Then the sound belongs to the NOTE, not to the finger: lifting early does not cut
     it, holding on does not stretch it, and a timer lets it go. No answer (a free keyboard, a wrong key): the finger rules, as before. */
  const pkLog = (note, why) => { try { const L = (window as any).__pkLog; if (L) L.push({ note, why, t: performance.now() }); } catch (e) {} };
  const ringFor = (entry, ring) => {
    if (!(typeof ring === "number" && ring > 0) || !entry.handle) return;
    entry.until = performance.now() + ring * 1000;
    entry.timer = setTimeout(() => { entry.until = 0; if (!entry.handle.released) { releasePianoNote(entry.handle, 0.3); pkLog(entry.note, "release-ring"); } }, ring * 1000);   // a slightly longer tail than a lifted finger: the notes of a tune join
  };
  const letGo = (entry) => {
    if (entry.until && performance.now() < entry.until) { pkLog(entry.note, "up-held"); return; }   // its own timer releases it
    clearTimeout(entry.timer);
    if (entry.handle && !entry.handle.released) { releasePianoNote(entry.handle); pkLog(entry.note, "release-up"); }
  };
  const endNote = (pointerId) => {
    const entry = activeRef.current.get(pointerId);
    if (!entry) return;
    activeRef.current.delete(pointerId);
    letGo(entry);
    const stillHeld = Array.from(activeRef.current.values()).some(v => v.note === entry.note);
    if (!stillHeld) setHeld(prev => (prev.has(entry.note) ? (() => { const n = new Set(prev); n.delete(entry.note); return n; })() : prev));
  };
  const onKeyPointerDown = (e, note) => {
    e.preventDefault();
    /* A pointer whose release happened OFF the keyboard (finger slid past the
       edge, the browser cancelled the gesture, a scroll took over) never fired
       onPointerUp on any key, so its entry stayed in activeRef forever. This
       used to `return` on that — and because touch pointerIds are recycled on
       Android, the next press that happened to reuse that id was silently
       swallowed. That is the "sometimes the on-screen keys just do nothing"
       bug. Recover from the stale entry instead of being defeated by it. */
    if (activeRef.current.has(e.pointerId)) endNote(e.pointerId);
    const handle = startPianoNote(note, velocityFromPointer(e));
    const entry = { note, handle, until: 0, timer: null };
    activeRef.current.set(e.pointerId, entry);
    haptic();
    pkLog(note, "down");
    ringFor(entry, onNote ? onNote(note) : 0);
    setHeld(prev => { const n = new Set(prev); n.add(note); return n; });
    flashNote(note);
  };
  /* The safety net for the above: the window hears every release and cancel,
     including the ones that happen outside the keyboard entirely. Deliberately
     NOT setPointerCapture — capturing would pin every later event to the key
     first touched, which is exactly what glissando must not do. */
  useEffect(() => {
    const release = (e) => endNote(e.pointerId);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyPointerMove = (e, note) => {
    const entry = activeRef.current.get(e.pointerId);
    if (!entry || note === entry.note) return;
    letGo(entry);
    const handle = startPianoNote(note, velocityFromPointer(e));
    activeRef.current.set(e.pointerId, { note, handle, until: 0, timer: null });
    haptic();
    setHeld(prev => {
      const n = new Set(prev);
      const stillHeldOld = Array.from(activeRef.current.values()).some(v => v.note === entry.note && v !== entry);
      if (!stillHeldOld) n.delete(entry.note);
      n.add(note);
      return n;
    });
    flashNote(note);
  };
  const onKeyPointerUp = (e) => endNote(e.pointerId);
  // Global fallback: if a finger lifts (or the gesture is cancelled — an
  // incoming call, an OS gesture) off the keyboard entirely, no per-key
  // handler ever fires for it. Without this a slide-off would leave that
  // voice ringing at its decay-while-held floor forever.
  useEffect(() => {
    const onUp = (e) => endNote(e.pointerId);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      for (const { handle } of activeRef.current.values()) releasePianoNote(handle);
      activeRef.current.clear();
    };
  }, []);

  return { held, flash, onKeyPointerDown, onKeyPointerMove, onKeyPointerUp };
}

export const Piano = memo(function Piano({ guideNotes = null, litNote = null, litSet = null, fingerMap = {}, small = false, onNote = null, baseOct = 4, octs = null, extraC = false, hand = null }) {
  // hand ("right" | "left", Practice and the Teacher page): the lit key takes that hand's colour, the same pair Play Along uses
  // (HAND_HUE: right cyan-blue, left orange). Without it the key keeps the app's own lit colour (chat piano, games).
  const keys = octs != null ? keysFor(baseOct, octs) : (baseOct === 4 ? KEYS : keysFor(baseOct));
  if (extraC && octs != null) keys.push({ n: "C" + (baseOct + octs), t: "w", l: "C" });   // one more C on the right, so a 4-octave scale can end on its top C
  const { held, flash, onKeyPointerDown, onKeyPointerMove, onKeyPointerUp } = usePianoKeys(onNote);
  // White keys flex to fill whatever width the container has (phone or tablet) —
  // no fixed pixel width, so nothing ever overflows into a horizontal scroll.
  // Black keys are positioned by percentage over the white-key row, the same
  // technique GamePiano already uses for the Play-Along keyboard.
  const whites = [], blacks = [];
  let wi = -1;
  for (const k of keys) { if (k.t === "w") { whites.push(k); wi++; } else blacks.push({ ...k, after: wi }); }
  const NW = whites.length;
  const bw = (100 / NW) * 0.62; // black key width, as a % of the row
  const renderKey = (k) => {
    const lit = litNote === k.n || (litSet != null && litSet.includes(k.n));
    const finger = fingerMap[k.n];
    const label = guideNotes && lit ? dispPc(k.n, guideNotes) : null;
    return (
      <div key={k.n}
        className={`pk ${k.t}${lit ? " lit" : ""}${flash === k.n ? " flash" : ""}${held.has(k.n) ? " pressed" : ""}`}
        style={k.t === "b" ? { left: (((k.after + 1) / NW) * 100 - bw / 2) + "%", width: bw + "%" } : undefined}
        onPointerDown={(e) => onKeyPointerDown(e, k.n)}
        onPointerMove={(e) => onKeyPointerMove(e, k.n)}
        onPointerUp={onKeyPointerUp}>
        {label ? <span className="guide-name">{label}</span> : k.t === "w" && <span className="kn">{k.l}</span>}
        {lit && finger != null && <span className="finger">{finger}</span>}
      </div>
    );
  };
  return (
    <div className={`kr${small ? " kr-sm" : ""}${hand ? " kr-hand kr-" + (hand === "left" ? "l" : "r") : ""}`} style={hand ? ({ "--lit": handColor(hand), "--lit-h": handHue(hand) } as any) : undefined}>
      {whites.map(renderKey)}
      {blacks.map(renderKey)}
    </div>
  );
});

export const SP_WKW = 30, SP_GAP = 2, SP_BKW = 19; // white width, gap, black width
export const GamePiano = memo(function GamePiano({ litNote = null, litSet = null, fingerMap = null, onNote = null, baseOct = 4, octs = 2, scroll = false, fullWidth = false, litColors = null, runners = null, waitSet = null, missNote = null, wrongNote = null }) {
  // litColors (optional): { note: css colour } — a lit key takes the colour of
  // the note coming down its lane (Play Along); read as --kc by the styles
  // runners (optional): [{ left, width, black, dir }] from gpKeyBox — the light that runs along the top of the keys to the next
  // one (Play Along's sheet view); dir is which way it last moved, so its leading edge can lead (see .gprun)
  const kc = (n) => (litColors && litColors[n] ? { "--kc": litColors[n] } as any : undefined);
  const { held, flash, onKeyPointerDown, onKeyPointerMove, onKeyPointerUp } = usePianoKeys(onNote);
  const scrollerRef = useRef(null);
  const isLit = (n) => (litSet && litSet.includes(n)) || litNote === n;
  // Play Along only: waitSet = the keys a practice run is waiting for (a gentle pulse), missNote = the key of a note that just went by (a brief red)
  // wrongNote = the key the player pressed that was not the note (red: the one colour that means "wrong")
  const xc = (n) => (waitSet && waitSet.includes(n) ? " wait" : "") + (missNote === n ? " missk" : "") + (wrongNote === n ? " wrongk" : "");
  // start the slidable keyboard centered on middle C (C4 = white index 14 of C2..B6)
  useEffect(() => {
    if (!scroll) return;
    const el = scrollerRef.current; if (!el) return;
    el.scrollLeft = Math.max(0, 14 * (SP_WKW + SP_GAP) - 8);
  }, [scroll]);
  // when the teacher highlights keys, slide them into view if they're off-screen
  useEffect(() => {
    if (!scroll) return;
    const el = scrollerRef.current; if (!el) return;
    const lit = (litSet && litSet[0]) || litNote;
    if (!lit) return;
    const m = lit.match(/^([A-G]#?)(\d)$/); if (!m) return;
    const wOrd = { C: 0, "C#": 0, D: 1, "D#": 1, E: 2, F: 3, "F#": 3, G: 4, "G#": 4, A: 5, "A#": 5, B: 6 };
    const wIdx = (parseInt(m[2], 10) - 2) * 7 + (wOrd[m[1]] || 0);
    const x = wIdx * (SP_WKW + SP_GAP);
    if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - SP_WKW) {
      el.scrollTo({ left: Math.max(0, x - el.clientWidth / 2 + SP_WKW), behavior: "smooth" });
    }
  }, [scroll, litSet, litNote]);

  if (scroll) {
    // Realistic, slidable keyboard: fixed narrow/tall keys over a wide range
    // (C2–B6). ~2 octaves show on a phone, ~4 on a tablet; slide for the rest.
    const seq = keysFor(2, 5); // C2..B6
    const whites = [], blacks = []; let wi = -1;
    for (const k of seq) { if (k.t === "w") { whites.push(k); wi++; } else blacks.push({ ...k, after: wi }); }
    const rowW = whites.length * SP_WKW + (whites.length - 1) * SP_GAP;
    return (
      <div className="gpwrap gpscroll" ref={scrollerRef}>
        <div className="gprow gprow-fixed" style={{ width: rowW, maxWidth: "none", margin: 0 }}>
          {whites.map(k => (
            <button key={k.n} className={`gpw${isLit(k.n) ? " lit" : ""}${flash === k.n ? " flash" : ""}${held.has(k.n) ? " pressed" : ""}`}
              style={{ flex: "none", width: SP_WKW }}
              onPointerDown={(e) => onKeyPointerDown(e, k.n)} onPointerMove={(e) => onKeyPointerMove(e, k.n)} onPointerUp={onKeyPointerUp}
              aria-label={k.n}>
              <span>{k.l === "C" ? k.n : k.l}</span>
              {isLit(k.n) && fingerMap && fingerMap[k.n] != null && <span className="gpfinger">{fingerMap[k.n]}</span>}
            </button>
          ))}
          {blacks.map(k => (
            <button key={k.n} className={`gpb${isLit(k.n) ? " lit" : ""}${flash === k.n ? " flash" : ""}${held.has(k.n) ? " pressed" : ""}`}
              style={{ left: (k.after + 1) * (SP_WKW + SP_GAP) - SP_BKW / 2 - 1, width: SP_BKW }}
              onPointerDown={(e) => onKeyPointerDown(e, k.n)} onPointerMove={(e) => onKeyPointerMove(e, k.n)} onPointerUp={onKeyPointerUp}
              aria-label={k.n}>
              {isLit(k.n) && fingerMap && fingerMap[k.n] != null && <span className="gpfinger">{fingerMap[k.n]}</span>}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const seq = keysFor(baseOct, octs);
  const whites = [], blacks = [];
  let wi = -1;
  for (const k of seq) { if (k.t === "w") { whites.push(k); wi++; } else blacks.push({ ...k, after: wi }); }
  const NW = whites.length;
  const bw = (100 / NW) * 0.62;
  return (
    <div className="gpwrap">
      <div className="gprow" style={fullWidth ? { maxWidth: "none", margin: 0, padding: 0, gap: 0 } : undefined}>
        {whites.map(k => (
          <button key={k.n} className={`gpw${isLit(k.n) ? " lit" : ""}${flash === k.n ? " flash" : ""}${held.has(k.n) ? " pressed" : ""}${xc(k.n)}`}
            style={isLit(k.n) ? kc(k.n) : undefined}
            onPointerDown={(e) => onKeyPointerDown(e, k.n)} onPointerMove={(e) => onKeyPointerMove(e, k.n)} onPointerUp={onKeyPointerUp}
            aria-label={k.l} data-n={k.n}>
            <span>{k.l}</span>
            {isLit(k.n) && fingerMap && fingerMap[k.n] != null && <span className="gpfinger">{fingerMap[k.n]}</span>}
          </button>
        ))}
        {blacks.map(k => (
          <button key={k.n} className={`gpb${isLit(k.n) ? " lit" : ""}${flash === k.n ? " flash" : ""}${held.has(k.n) ? " pressed" : ""}${xc(k.n)}`}
            style={{ left: (((k.after + 1) / NW) * 100 - bw / 2) + "%", width: bw + "%", ...(isLit(k.n) ? kc(k.n) : null) }}
            onPointerDown={(e) => onKeyPointerDown(e, k.n)} onPointerMove={(e) => onKeyPointerMove(e, k.n)} onPointerUp={onKeyPointerUp}
            aria-label={k.l} data-n={k.n}>
            {isLit(k.n) && fingerMap && fingerMap[k.n] != null && <span className="gpfinger">{fingerMap[k.n]}</span>}
          </button>
        ))}
        {runners && runners.map((r, i) => (
          <i key={i} aria-hidden="true" className={`gprun${r.black ? " b" : ""}${r.dir > 0 ? " fwd" : r.dir < 0 ? " back" : ""}`}
            style={{ left: r.left + "%", right: (100 - r.left - r.width) + "%" }} />
        ))}
      </div>
    </div>
  );
});

export const PC_SOLFA = { C: "do", D: "re", E: "mi", F: "fa", G: "sol", A: "la", B: "ti" };
export const PC_SOLFA_TH = { C: "โด", D: "เร", E: "มี", F: "ฟา", G: "ซอล", A: "ลา", B: "ที" };

export const EG_INT_BASE = [2, 4, 5, 7, 12];
export const EG_INT_FULL = [2, 3, 4, 5, 7, 8, 9, 12];
export const EG_INT_MASTER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const RC_LEVELS = [
  { n: 1, icon: "🌱", clef: "treble", pool: ["C4", "D4", "E4", "F4", "G4", "A4", "B4"], seq: 1, qn: 10 },
  { n: 2, icon: "🌿", clef: "treble", pool: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5"], seq: 1, qn: 10 },
  { n: 3, icon: "🎻", clef: "bass", pool: ["F2", "G2", "A2", "B2", "C3", "D3", "E3", "F3", "G3", "A3", "B3", "C4"], seq: 1, qn: 10 },
  { n: 4, icon: "♯", clef: "treble", pool: ["C#4", "D#4", "F#4", "G#4", "A#4", "C#5", "F#5"], seq: 1, qn: 10 },
  { n: 5, icon: "🎼", clef: "treble", pool: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5"], seq: 3, qn: 5 },
  { n: 6, icon: "🪜", clef: "bass", pool: ["C2", "D2", "E2", "D4", "E4", "F4"], seq: 1, qn: 10 },
];

export const CHORD_MOODS = [
  { emoji: "☀️", th: "สดใส", en: "Happy",     zh: "开心",
    prog: [["C","C4,E4,G4"],["F","F4,A4,C5"],["G","G4,B4,D5"],["C","C4,E4,G4"]],
    desc: { th: "C–F–G–C · สว่าง มีความสุข", en: "C–F–G–C · Bright & joyful", zh: "C–F–G–C · 明亮愉快" } },
  { emoji: "🌧️", th: "เศร้า",  en: "Sad",      zh: "忧伤",
    prog: [["Am","A4,C5,E5"],["F","F4,A4,C5"],["C","C4,E4,G4"],["G","G4,B4,D5"]],
    desc: { th: "Am–F–C–G · อ่อนโยน ซึ้งใจ", en: "Am–F–C–G · Tender & melancholic", zh: "Am–F–C–G · 温柔忧郁" } },
  { emoji: "⚡",  th: "พลังงาน",en: "Energetic",zh: "激情",
    prog: [["G","G4,B4,D5"],["D","D4,F#4,A4"],["Em","E4,G4,B4"],["C","C4,E4,G4"]],
    desc: { th: "G–D–Em–C · ขับเคลื่อน มีพลัง", en: "G–D–Em–C · Driving & powerful", zh: "G–D–Em–C · 充满活力" } },
  { emoji: "🌙",  th: "สงบ",   en: "Calm",     zh: "平静",
    prog: [["Fmaj7","F4,A4,C5,E5"],["Am7","A4,C5,E5,G5"],["Dm7","D4,F4,A4,C5"],["G7","G4,B4,D5,F5"]],
    desc: { th: "Fmaj7–Am7–Dm7–G7 · ผ่อนคลาย", en: "Fmaj7–Am7–Dm7–G7 · Dreamy & calm", zh: "Fmaj7–Am7–Dm7–G7 · 宁静梦幻" } },
  { emoji: "💔",  th: "คิดถึง", en: "Longing",  zh: "思念",
    prog: [["Cm","C4,Eb4,G4"],["Ab","Ab4,C5,Eb5"],["Eb","Eb4,G4,Bb4"],["Bb","Bb4,D5,F5"]],
    desc: { th: "Cm–Ab–Eb–Bb · ถวิลหา คิดถึง", en: "Cm–Ab–Eb–Bb · Wistful & longing", zh: "Cm–Ab–Eb–Bb · 思念哀愁" } },
  { emoji: "🎉",  th: "ตื่นเต้น",en: "Excited", zh: "兴奋",
    prog: [["E","E4,G#4,B4"],["B","B4,D#5,F#5"],["A","A4,C#5,E5"],["E","E4,G#4,B4"]],
    desc: { th: "E–B–A–E · สนุกสนาน ตื่นเต้น", en: "E–B–A–E · Festive & exciting", zh: "E–B–A–E · 欢快刺激" } },
];

export const StaffSVG = memo(function StaffSVG({ note, clef = "treble" }) {
  const step = note ? staffStep(note, clef) : 0;
  const W = 280, H = 168, baseY = 116, half = 9; // baseY = bottom staff line
  const y = baseY - step * half, noteX = 190;
  const lineYs = [0, 2, 4, 6, 8].map(s => baseY - s * half);
  const ledgers = [];
  for (let s = -2; s >= step; s -= 2) ledgers.push(baseY - s * half);
  for (let s = 10; s <= step; s += 2) ledgers.push(baseY - s * half);
  const stemUp = step < 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="staffsvg" width="100%" preserveAspectRatio="xMidYMid meet" style={{ background: "var(--card)", borderRadius: 12 }}>
      <rect width={W} height={H} style={{ fill: "var(--card)" }} rx="8" />
      {lineYs.map((ly, i) => <line key={i} x1="14" y1={ly} x2={W - 14} y2={ly} style={{ stroke: "#d97757" }} strokeWidth="1.4" />)}
      {clef === "bass"
        ? <text x="20" y={baseY - 2 * half + 4} fontSize="64" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fill: "#d97757" }}>&#119074;</text>
        : <text x="18" y={baseY + 6} fontSize="78" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fill: "#d97757" }}>&#119070;</text>}
      {ledgers.map((ly, i) => <line key={"l" + i} x1={noteX - 16} y1={ly} x2={noteX + 16} y2={ly} style={{ stroke: "#d97757" }} strokeWidth="1.4" />)}
      <line x1={stemUp ? noteX + 9 : noteX - 9} y1={y} x2={stemUp ? noteX + 9 : noteX - 9} y2={y + (stemUp ? -46 : 46)} style={{ stroke: "#d97757" }} strokeWidth="2.4" />
      <ellipse cx={noteX} cy={y} rx="10" ry="7.5" style={{ fill: "#d97757" }} transform={`rotate(-18 ${noteX} ${y})`} />
    </svg>
  );
});

/* ── Several notes on one staff, with names underneath (voice-mode [staff:]).
   hideNames + clef props let the Reading course reuse it as a quiz card
   (names would spoil the answer; bass drills must force the bass clef). ── */
export const StaffNotes = memo(function StaffNotes({ notes, hideNames = false, clef: clefProp = null }) {
  const list = (notes || []).filter(Boolean);
  const W = 300, H = 152, baseY = 100, half = 8;
  const octs = list.map(n => parseInt((n.match(/\d/) || ["4"])[0], 10));
  const clef = clefProp || (octs.length && Math.min(...octs) < 4 ? "bass" : "treble"); // low notes → bass clef
  const startX = 58, gap = Math.min(36, (W - startX - 18) / Math.max(1, list.length));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="staffsvg" width="100%" preserveAspectRatio="xMidYMid meet">
      {[0, 2, 4, 6, 8].map((s, i) => { const ly = baseY - s * half; return <line key={i} x1="10" y1={ly} x2={W - 10} y2={ly} stroke="var(--muted)" strokeWidth="1.3" />; })}
      {clef === "bass"
        ? <text x="14" y={baseY - 2 * half + 3} fontSize="56" fill="var(--text)" style={{ fontFamily: "Georgia, serif" }}>&#119074;</text>
        : <text x="12" y={baseY + 5} fontSize="68" fill="var(--text)" style={{ fontFamily: "Georgia, serif" }}>&#119070;</text>}
      {list.map((n, i) => {
        const step = staffStep(n, clef);
        const y = baseY - step * half, x = startX + i * gap;
        const ledgers = [];
        for (let s = -2; s >= step; s -= 2) ledgers.push(baseY - s * half);
        for (let s = 10; s <= step; s += 2) ledgers.push(baseY - s * half);
        return (
          <g key={i}>
            {ledgers.map((ly, k) => <line key={k} x1={x - 12} y1={ly} x2={x + 12} y2={ly} stroke="var(--muted)" strokeWidth="1.3" />)}
            {n.includes("#") && <text x={x - 21} y={y + 5} fontSize="20" fill="var(--muted)" style={{ fontFamily: "Georgia, serif" }}>&#9839;</text>}
            <ellipse cx={x} cy={y} rx="9" ry="6.8" fill="#d97757" transform={`rotate(-18 ${x} ${y})`} />
            {!hideNames && <text x={x} y={baseY + 30} fontSize="11" fill="var(--muted)" textAnchor="middle" style={{ fontFamily: "var(--f-num, monospace)" }}>{pcOf(n)}</text>}
          </g>
        );
      })}
    </svg>
  );
});

/* ── PlayAlongStaff ──
   Real notation for the play-along reading strip: a proper clef per hand
   (grand staff when both hands play), the song's actual key signature,
   accidentals only where the signature doesn't already account for them,
   and note heads/stems/flags/dots that mean the duration they're drawn for.
   Horizontal position comes from a note's BEAT, not its index in the array,
   so a half note visibly occupies twice the space of a quarter and — the
   reason it matters most — the two staves of a grand staff line up
   vertically on the beat, which index-based spacing can never do.

   It scrolls smoothly: the staff furniture (lines, clef, signatures) is one
   still drawing, and the music is a second drawing on its own layer that
   slides left every frame by a CSS transform — nothing is laid out or
   repainted to move it. The glyphs are placed against `startBeat`, a base
   the caller moves only now and then, and `margin` beats more are drawn past
   the right edge so the slide never uncovers an empty strip. `liveClock()`
   gives the window's real start each frame (null = hold still). ── */
/* the staff's colours: white on the dark strip, as it always was (STAFF_NIGHT); Play Along's clean look passes its own
   (play-along-look.ts staffPalette: printed ink on the app's card in light mode) through `pal` */
export const STAFF_NIGHT = {
  line: "rgba(255,255,255,.45)", ink: "rgba(255,255,255,.85)", label: "rgba(255,255,255,.6)", labelSoft: "rgba(255,255,255,.45)", brace: "rgba(255,255,255,.7)",
  bar: "rgba(255,255,255,.55)", ledgerPast: "rgba(255,255,255,.25)",
  past: "rgba(255,255,255,.32)", current: "#ffd166", future: "#d97757", hit: "rgba(92,242,200,.82)", miss: "rgba(255,107,138,.88)",
  curBg: "#ffd16633", curMark: "#ffd166", finger: "#ffd166", fingerPast: "rgba(255,209,102,.35)",
};
export const PlayAlongStaff = memo(function PlayAlongStaff({ notes, startBeat = 0, spanBeats = 20, margin = 0, liveClock = null, songMeta, handMode = "right", trim = 0, pal = null }) {
  const P = pal || STAFF_NIGHT;
  // Track the real container size so the drawing is stretched to EXACTLY fill
  // the element's box (width-wise) on any screen/orientation — a fixed-width
  // viewBox letterboxes the staff (empty black on both sides) on anything
  // wider than ~350px. Height is fixed via CSS, so glyphs keep their size and
  // only the horizontal spread changes.
  const grand = handMode === "both";
  // trim: units cut off the bottom of a single staff (the room kept below it for low ledger lines) — the sheet view sits the staff on the keys
  const H = grand ? 200 : 150 - Math.max(0, Math.min(24, trim));
  const half = grand ? 6 : 7;                      // half a staff space = one step
  const wrapRef = useRef(null);
  const moverRef = useRef(null);
  const [wbW, setWbW] = useState(520);
  const [box, setBox] = useState({ w: 520, h: H });  // the element, in CSS px
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const sync = () => {
      setWbW(Math.max(260, Math.round((el.clientWidth * H) / Math.max(1, el.clientHeight))));
      setBox(b => (b.w === el.clientWidth && b.h === el.clientHeight) ? b : { w: el.clientWidth, h: el.clientHeight });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [H]);

  const list = (notes || []).filter(Boolean).slice(0, 96); // the drawn window is a bar wider than the visible one (margin)
  const timeSig = (songMeta && (songMeta.meter || SONG_TIMESIG[songMeta.id])) || "4/4";
  const beatsPerBar = parseInt(String(timeSig).split("/")[0], 10) || 4;
  const sigDenom = parseInt(String(timeSig).split("/")[1], 10) || 4;
  // The song's own pickup (anacrusis), recomputed from the same sequence and
  // by the same function expandSong() engraved the glyphs against, so the bar
  // grid drawn here is the one the glyphs were split on. 98 of the 348 songs
  // carry a pickup; without this the bar lines — and every beam group, which
  // must never cross one — would sit a beat or three out on all of them.
  const pickup = useMemo(() => pickupBeatsOf((songMeta && songMeta.seq) || [], beatsPerBar), [songMeta, beatsPerBar]);
  const { sig, name: keyName } = songMeta ? keySignatureOf(songMeta) : { sig: 0, name: "C" };
  const sigMarksTreble = keySignatureMarks(sig, "treble");
  const sigMarksBass = keySignatureMarks(sig, "bass");

  // Single-staff clef follows the music's own range, exactly as a real score
  // would: the left-hand mode plays the SAME C4–B5 melody, which genuinely
  // belongs in treble clef — forcing it into bass would bury every note under
  // ledger lines for no musical reason. A genuinely low part gets bass.
  // The left-hand part really is a bass part now, so left-hand mode gets a
  // bass clef outright. For the melody, the clef still follows its own range
  // (a genuinely low melody would get bass too).
  const drawnMidis = list.map(g => noteToMidi(g.note || "")).filter(m => m > 0);
  const avgMidi = drawnMidis.length ? drawnMidis.reduce((a, b) => a + b, 0) / drawnMidis.length : 67;
  const soloClef = handMode === "left" ? "bass" : (avgMidi < 60 ? "bass" : "treble"); // 60 = middle C

  const W = wbW;
  // left-hand furniture: clef, then the key signature, then the time signature
  const sigW = Math.abs(sig) * 9;
  const sigX0 = 52;
  const timeX = sigX0 + sigW + (sigW ? 14 : 6);
  const startX = timeX + 26;
  const pxPerBeat = (W - startX - 20) / Math.max(1, spanBeats);
  const xOf = (beat) => startX + (beat - startBeat) * pxPerBeat;

  const topBase = grand ? 30 + 8 * half : 95;                 // bottom line of the upper staff
  const bassBase = grand ? topBase + 8 * half + 8 * half : null; // one full staff-height gap below it
  // hit and miss are the sheet view's verdicts: a note keeps its colour as it slides away, so the bar just played reads as a report
  const COLOR = { past: P.past, current: P.current, future: P.future, hit: P.hit, miss: P.miss };
  const LINE = P.line;
  const linesOf = (base) => [0, 2, 4, 6, 8].map(s => base - s * half);

  // ── one staff's furniture: 5 lines, clef, key signature, time signature ──
  function staffFurniture(base, clef, marks, tag) {
    const ly = linesOf(base);
    const fs = 3.6 * half;
    return (
      <g key={tag}>
        {ly.map((y, i) => <line key={i} x1="8" y1={y} x2={W - 8} y2={y} stroke={LINE} strokeWidth="1.4" />)}
        {clef === "bass"
          ? <text x="10" y={base - 4 * half + half * 0.6} fontSize={7.6 * half} fill={P.ink} style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>&#119074;</text>
          : <text x="8" y={base + half * 0.6} fontSize={7.6 * half} fill={P.ink} style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>&#119070;</text>}
        {marks.map((m, i) => (
          <text key={i} x={sigX0 + i * 9} y={base - m.step * half + half * 0.75}
            fontSize={4.2 * half} textAnchor="middle" fill={P.ink}
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{m.glyph}</text>
        ))}
        <text x={timeX} y={base - 6 * half + fs * 0.36} fontSize={fs} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Georgia, serif", fontWeight: 700 }}>{String(timeSig).split("/")[0]}</text>
        <text x={timeX} y={base - 2 * half + fs * 0.36} fontSize={fs} textAnchor="middle" fill={P.ink} style={{ fontFamily: "Georgia, serif", fontWeight: 700 }}>{String(timeSig).split("/")[1]}</text>
      </g>
    );
  }

  // ── a rest, drawn as paths so it never depends on a font having the
  //    Musical Symbols block. Positions are the standard ones: the whole rest
  //    hangs UNDER the 4th line, the half rest sits ON the middle line, and
  //    the flagged rests centre on the middle line with one blob per flag
  //    (เขบ็ต 1/2/3 ชั้น). ──
  function renderRest(g, i, base, clef) {
    const x = xOf(g.beat), color = COLOR[g.state] || COLOR.future;
    const mid = base - 4 * half, line4 = base - 6 * half;
    const w = half * 1.45, t = half * 0.62;
    const val = g.value;
    const key = clef + "-r" + i;
    if (val.flags === 0 && val.head === "open" && !val.stem) {           // whole
      return <g key={key}><rect x={x - w / 2} y={line4} width={w} height={t} fill={color} />
        {val.dots > 0 && <circle cx={x + w / 2 + half * 0.6} cy={line4 - half * 0.5} r={half * 0.28} fill={color} />}</g>;
    }
    if (val.head === "open") {                                           // half (and dotted half)
      return <g key={key}><rect x={x - w / 2} y={mid - t} width={w} height={t} fill={color} />
        {val.dots > 0 && <circle cx={x + w / 2 + half * 0.6} cy={mid - half * 1.5} r={half * 0.28} fill={color} />}</g>;
    }
    if (val.flags === 0) {                                               // quarter — the zigzag
      return (
        <g key={key}>
          <path d={`M${x - half * 0.55},${mid - half * 2.6} L${x + half * 0.6},${mid - half * 1.1} L${x - half * 0.5},${mid + half * 0.4} L${x + half * 0.68},${mid + half * 1.9}`}
            fill="none" stroke={color} strokeWidth={half * 0.42} strokeLinejoin="miter" strokeLinecap="butt" />
          <path d={`M${x + half * 0.68},${mid + half * 1.9} q${-half * 1.5},${-half * 0.55} ${-half * 0.95},${half * 1.15}`}
            fill="none" stroke={color} strokeWidth={half * 0.3} strokeLinecap="round" />
          {val.dots > 0 && <circle cx={x + half * 1.15} cy={mid - half} r={half * 0.28} fill={color} />}
        </g>
      );
    }
    // eighth / 16th / 32nd — a slanted stem carrying one blob per flag
    const top = mid - half * (0.6 + val.flags * 0.95), bottom = mid + half * 1.8;
    return (
      <g key={key}>
        <line x1={x + half * 0.5} y1={top} x2={x - half * 0.42} y2={bottom} stroke={color} strokeWidth={half * 0.28} strokeLinecap="round" />
        {Array.from({ length: val.flags }).map((_, f) => {
          const cy = top + f * half * 0.95 + half * 0.2;
          const cx = x + half * 0.5 - (cy - top) * 0.27;
          return <g key={f}>
            <circle cx={cx - half * 0.42} cy={cy} r={half * 0.36} fill={color} />
            <path d={`M${cx - half * 0.42},${cy - half * 0.3} q${half * 0.7},${-half * 0.35} ${half * 0.5},${half * 0.15}`} fill="none" stroke={color} strokeWidth={half * 0.22} />
          </g>;
        })}
        {val.dots > 0 && <circle cx={x + half * 1.1} cy={mid - half} r={half * 0.28} fill={color} />}
      </g>
    );
  }

  // Where a note glyph sits on this staff, spelled for the key — the one
  // place both the glyph renderer and the beam layout ask.
  function stepOf(g, clef) {
    if (!g || g.kind === "rest" || !g.note) return null;
    const sp = spellNoteInKey(g.note, sig);
    if (!sp) return null;
    return staffStepFor(sp.letter, sp.oct, clef);
  }

  /* ── beaming ──
     Engraved music never leaves a run of short notes flapping with one flag
     each: notes shorter than a quarter are joined by a beam when they share
     a beat, and that beam is what makes the pulse readable at a glance. A
     lone flag is only ever correct for a note standing by itself inside its
     own beam unit. The rules applied here are the standard ones:
       • the beam unit is the metre's beat — a quarter in every x/4 metre,
         a dotted quarter in a compound metre (6/8, 9/8, 12/8);
       • a beam never crosses a bar line, never spans a rest, and never
         bridges a gap in time;
       • in 4/4 a clean run of eighths filling half a bar is beamed as one
         group of four, the way published piano music sets it — but never
         across the middle of the bar, which would bury beat 3;
       • the whole group shares ONE stem direction, chosen by the note
         furthest from the middle line (the average breaks a tie);
       • 16ths and 32nds get their extra beams only across the span they
         share with a neighbour of the same value; with no such neighbour
         the extra beam becomes a short hook pointing back into the group,
         which is how a dotted-eighth/16th pair is set. ── */
  // Returns the per-glyph stem overrides (direction + where the stem stops)
  // and the beam segments to draw for one staff's worth of glyphs.
  function layoutBeams(glyphs, clef, base) {
    if (!glyphs || !glyphs.length) return { info: new Map(), bars: [] };

    // 1+2. which notes beam together — the musical half of the job, kept out
    //      of the component so it can be audited against every song
    const runs = beamRuns(glyphs, { beatsPerBar, sigDenom, pickup, skip: g => stepOf(g, clef) == null });

    // 3. geometry — also its own pure function, so the drawing can be audited.
    //    The band keeps a wide group's beam on the page: below the "Key:"
    //    caption, and on a grand staff inside its own half, never running
    //    down into the other hand's staff.
    const isBass = grand && base === bassBase;
    return beamLayout(runs, {
      steps: glyphs.map(g => stepOf(g, clef)),
      xs: glyphs.map(g => xOf(g.beat)),
      flags: glyphs.map(g => (g.kind === "rest" ? 0 : beamFlagsOf(g))),
      states: glyphs.map(g => g.state),
      base, half,
      bandTop: isBass ? topBase + 10 : 20,
      bandBottom: grand && !isBass ? bassBase - 8 * half - 8 : H - 6,
    });
  }

  // a beam segment: a parallelogram whose OUTER edge is the stem end, its
  // thickness falling inward toward the note heads
  const renderBeam = (b, k) => (
    <path key={k} d={`M${b.x1},${b.y1} L${b.x2},${b.y2} L${b.x2},${b.y2 - b.dir * b.t} L${b.x1},${b.y1 - b.dir * b.t} Z`}
      fill={COLOR[b.state] || COLOR.future} />
  );

  // ── one glyph, fully notated ──
  function renderGlyph(g, i, base, clef, next, beam) {
    if (g.kind === "rest") return renderRest(g, i, base, clef);
    const sp = spellNoteInKey(g.note, sig);
    if (!sp) return null;
    const step = staffStepFor(sp.letter, sp.oct, clef);
    const x = xOf(g.beat), y = base - step * half;
    const val = g.value || noteValueOf(g.dur);
    const isCurrent = g.state === "current";
    const color = COLOR[g.state] || COLOR.future;
    const rx = half * 0.95, ry = half * 0.8;
    // ledger lines, one per line-position the note reaches past the staff
    const ledgers = [];
    for (let s = -2; s >= step; s -= 2) ledgers.push(base - s * half);
    for (let s = 10; s <= step; s += 2) ledgers.push(base - s * half);
    // stems: up from the right of the head below the middle line, down from
    // the left on or above it — the standard rule. Extra flags need a longer
    // stem to hang from.
    // A beamed note takes its direction and its stem end from the GROUP —
    // one shared direction and one shared beam is the whole point of beaming.
    const up = beam ? beam.up : step < 4;
    const stemLen = half * (6.2 + Math.max(0, val.flags - 1) * 1.1);
    const stemX = up ? x + rx - 0.7 : x - rx + 0.7;
    const stemEnd = beam ? beam.beamY : (up ? y - stemLen : y + stemLen);
    // an augmentation dot sits in a space beside the head, never on a line
    const dotY = step % 2 === 0 ? y - half : y;
    // a tie binds this head to the next piece of the same held note; it
    // curves away from the stem, as ties always do
    let tie = null;
    if (g.tieTo && next) {
      const nx = xOf(next.beat), d = up ? 1 : -1;
      tie = <path d={`M${x + rx * 0.6},${y + d * ry * 1.5} Q${(x + nx) / 2},${y + d * ry * 3.6} ${nx - rx * 0.6},${y + d * ry * 1.5}`}
        fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />;
    }
    return (
      <g key={clef + "-" + i}>
        {isCurrent && <>
          <rect className="pastaff-cur" x={x - half * 2.1} y={base - 8 * half - 6} width={half * 4.2} height={8 * half + 12} rx="8" fill={P.curBg} />
          <path d={`M${x - 7},${base + half * 2.6} L${x + 7},${base + half * 2.6} L${x},${base + half * 1.1} Z`} fill={P.curMark} />
        </>}
        {ledgers.map((ly2, k) => <line key={k} x1={x - rx - 4} y1={ly2} x2={x + rx + 4} y2={ly2} stroke={g.state === "past" ? P.ledgerPast : LINE} strokeWidth="1.4" />)}
        {/* an accidental is never repeated on the tail of a tie — the first
            head of the tied group already carries it */}
        {sp.acc && !g.tieFrom && (
          <text x={x - rx - 5} y={y + half * 0.62} fontSize={3.6 * half} textAnchor="end" fill={color}
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{sp.acc === "#" ? "♯" : sp.acc === "b" ? "♭" : "♮"}</text>
        )}
        {val.stem && <line x1={stemX} y1={y} x2={stemX} y2={stemEnd} stroke={color} strokeWidth="1.6" />}
        {/* a flag is drawn only on a note that is NOT beamed — a beamed
            note's tail is the beam, and drawing both is the classic error */}
        {!beam && Array.from({ length: val.flags }).map((_, f) => (
          <path key={f}
            d={`M${stemX},${stemEnd + (up ? f * half * 1.1 : -f * half * 1.1)} q${half * 1.6},${up ? half * 1.1 : -half * 1.1} ${half * 1.1},${up ? half * 3 : -half * 3}`}
            fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        ))}
        <ellipse cx={x} cy={y} rx={isCurrent ? rx * 1.12 : rx} ry={isCurrent ? ry * 1.12 : ry}
          fill={val.head === "open" ? "none" : color} stroke={val.head === "open" ? color : "none"} strokeWidth="2"
          transform={`rotate(-18 ${x} ${y})`} />
        {val.dots > 0 && <circle cx={x + rx + 4} cy={dotY} r={half * 0.28} fill={color} />}
        {/* the finger to use, on the side of the head away from the stem so it never meets it */}
        {g.finger != null && !g.tieFrom && (
          <text x={x} y={up ? y + ry + half * 2.7 : y - ry - half * 1.1} fontSize={2.4 * half} textAnchor="middle" fontWeight="800"
            fill={g.state === "past" ? P.fingerPast : P.finger} style={{ fontFamily: "var(--f-num, monospace)" }}>{g.finger}</text>
        )}
        {tie}
      </g>
    );
  }
  // bar lines land on real measure boundaries, spanning both staves on a
  // grand staff exactly as piano notation does
  const barBeats = [];
  // Bars run from the END of the pickup measure onward — an anacrusis is a
  // short first bar, so its bar line falls at `pickup`, not at beat 4.
  const drawnEnd = startBeat + spanBeats + margin;
  if (pickup > 1e-9 && pickup > startBeat + 0.01 && pickup <= drawnEnd) barBeats.push(pickup);
  const firstBar = pickup + Math.max(0, Math.ceil((startBeat - pickup) / beatsPerBar)) * beatsPerBar;
  for (let b = firstBar; b <= drawnEnd; b += beatsPerBar) if (b > startBeat + 0.01 && b > pickup + 1e-9) barBeats.push(b);
  const barTop = topBase - 8 * half;
  const barBottom = grand ? bassBase : topBase;

  const trebleNotes = grand ? list.filter(n => n.hand !== "left") : list;
  const bassNotes = grand ? list.filter(n => n.hand === "left") : [];
  // Each staff is one voice, so each beams independently — a beam never
  // joins the right hand to the left.
  const trebleBeams = layoutBeams(trebleNotes, grand ? "treble" : soloClef, topBase);
  const bassBeams = grand ? layoutBeams(bassNotes, "bass", bassBase) : { info: new Map(), bars: [] };

  // The two drawings share one coordinate system: the still one fills the
  // box (viewBox 0 0 W H, centred), and the moving one starts at the same
  // origin, cut off where the music begins (after the time signature) and at
  // the lines' right end. s = CSS px per viewBox unit.
  const s = Math.min(box.w / W, box.h / H) || 1;
  const ox = (box.w - W * s) / 2;
  const moveW = startX + (spanBeats + margin) * pxPerBeat + 40;
  const clipL = ox + startX * s, clipW = Math.max(0, (W - 8 - startX) * s);
  const slide = useRef({ base: startBeat, pxb: pxPerBeat * s, dx: null });
  const place = (live) => {
    const el = moverRef.current, st = slide.current;
    if (!el || live == null) return;
    const dx = Math.round((live - st.base) * st.pxb * 4) / 4;   // quarter-pixel steps
    if (dx !== st.dx) { st.dx = dx; el.style.transform = `translate3d(${-dx}px,0,0)`; }
  };
  // a new base or size lands together with its offset, before the frame paints
  useLayoutEffect(() => {
    slide.current.base = startBeat; slide.current.pxb = pxPerBeat * s; slide.current.dx = null;
    const el = moverRef.current;
    if (el) el.style.transform = "translate3d(0,0,0)";
    if (liveClock) place(liveClock());
  });
  useEffect(() => {
    if (!liveClock) return;
    let raf = 0;
    const step = () => { place(liveClock()); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveClock]);

  return (
    <div ref={wrapRef} className="pastaff">
      <svg viewBox={`0 0 ${W} ${H}`} className="pastaff-bg" preserveAspectRatio="xMidYMid meet">
        {/* Which hand this staff is for — stated outright in the one-hand modes
            so there's never any doubt which part is on the page. */}
        <text x="8" y="14" fontSize="12" fill={P.label} style={{ fontFamily: "var(--f-num, monospace)" }}>
          Key: {keyName}{handMode === "left" ? " · L.H." : handMode === "right" ? " · R.H." : ""}
        </text>
        {grand && <>
          <text x={W - 10} y={topBase - 8 * half - 4} fontSize="11" textAnchor="end" fill={P.labelSoft} style={{ fontFamily: "var(--f-num, monospace)" }}>R.H.</text>
          <text x={W - 10} y={bassBase - 8 * half - 4} fontSize="11" textAnchor="end" fill={P.labelSoft} style={{ fontFamily: "var(--f-num, monospace)" }}>L.H.</text>
        </>}
        {staffFurniture(topBase, grand ? "treble" : soloClef, grand ? sigMarksTreble : (soloClef === "bass" ? sigMarksBass : sigMarksTreble), "top")}
        {grand && staffFurniture(bassBase, "bass", sigMarksBass, "bottom")}
        {/* grand-staff brace + the vertical rule joining the two staves */}
        {grand && <>
          <path d={`M6,${barTop} q-5,${(barBottom - barTop) / 4} 0,${(barBottom - barTop) / 2} q5,${(barBottom - barTop) / 4} 0,${(barBottom - barTop) / 2}`}
            fill="none" stroke={P.brace} strokeWidth="2" />
          <line x1="8" y1={barTop} x2="8" y2={barBottom} stroke={LINE} strokeWidth="1.6" />
        </>}
      </svg>
      <div className="pastaff-clip" style={{ left: clipL, width: clipW }}>
        <div ref={moverRef} className="pastaff-move" style={{ left: -startX * s, width: moveW * s }}>
          <svg viewBox={`0 0 ${moveW} ${H}`} preserveAspectRatio="xMinYMid meet">
            {barBeats.map((b, i) => (
              <line key={"bar" + i} x1={xOf(b) - pxPerBeat * 0.35} y1={barTop} x2={xOf(b) - pxPerBeat * 0.35} y2={barBottom}
                stroke={P.bar} strokeWidth="1.6" />
            ))}
            {trebleBeams.bars.map((b, i) => renderBeam(b, "tb" + i))}
            {grand && bassBeams.bars.map((b, i) => renderBeam(b, "bb" + i))}
            {trebleNotes.map((n, i) => renderGlyph(n, i, topBase, grand ? "treble" : soloClef, trebleNotes[i + 1], trebleBeams.info.get(i)))}
            {grand && bassNotes.map((n, i) => renderGlyph(n, i, bassBase, "bass", bassNotes[i + 1], bassBeams.info.get(i)))}
          </svg>
        </div>
      </div>
    </div>
  );
});

export const _PC = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
export function _backingChordNotes(rootPc: string, startOct: number): string[] {
  const ri = _PC.indexOf(rootPc); if (ri < 0) return [];
  return [0, 4, 7].map(s => { const ni = ri + s; return _PC[ni % 12] + (startOct + Math.floor(ni / 12)); });
}
export function playBackingChord(rootPc: string) {
  const notes = _backingChordNotes(rootPc, 4);
  notes.forEach((n, i) => setTimeout(() => playPianoNote(n, 0.6), i * 70));
}
export function songTonic(meta: any): string {
  const seq = (meta.seq || []).filter(([n]: any) => n !== "R");
  const last = seq[seq.length - 1]?.[0] || "C4";
  return last.replace(/\d/, "");
}
// E5: Song detector — match note sequence against song openings
export function detectSongMatch(heardNotes: string[]): any[] {
  if (!heardNotes.length) return [];
  const norm = (n: string) => n.replace(/\d/, "");
  const heard = heardNotes.map(norm);
  const results: any[] = [];
  for (const s of SONGS) {
    const openNotes = (s.seq || []).filter(([n]: any) => n !== "R").slice(0, 8).map(([n]: any) => norm(n));
    let score = 0;
    for (let i = 0; i < Math.min(heard.length, openNotes.length); i++) {
      if (heard[i] === openNotes[i]) score += 2;
      else if (openNotes.includes(heard[i])) score += 0.5;
    }
    results.push({ song: s, score });
  }
  return results.filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
}
