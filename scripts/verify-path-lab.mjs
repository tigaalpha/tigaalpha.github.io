import assert from "node:assert/strict";
import { buildSync } from "esbuild";
const code = buildSync({
  stdin: {
    contents:
      'export * from "./path-lab"; export * from "./lab-song-data"; export { SONGS } from "./songs-data";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
}).outputFiles[0].text;
const {
  mastery,
  studyFor,
  studies,
  focusRange,
  bridges,
  lessonBars,
  phrase,
  SONGS,
  advance,
  day,
  gradeRound,
  weekly,
  readLab,
  saveLab,
} = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const round = (times, miss = 0) => gradeRound({ times, miss, bpm: 60 });
assert.equal(round([0, 1000, 2000]).score, 100);
assert.equal(round([0, 1000, 2600]).spot, 2);
assert.equal(round([0, 320, 700]).rhythm, 0);
assert.equal(round([0, 1000], 2).notes, 50);
// Dotted, short and long beats use the written durations.
assert.equal(
  gradeRound({
    times: [0, 1500, 2000, 4000],
    miss: 0,
    bpm: 60,
    beats: [1.5, 0.5, 2],
  }).rhythm,
  100
);
assert.equal(gradeRound({ times: [0], miss: 0, bpm: 60 }).rhythm, null);
assert.equal(
  gradeRound({ times: [0, 1000], miss: 1, bpm: 60, attacks: 6 }).notes,
  86
);
assert.deepEqual(focusRange(8, 0), [0, 3]);
assert.deepEqual(focusRange(8, 7), [5, 8]);
const full = {
  notes: 100,
  rhythm: 100,
  lights: false,
  memory: true,
  variant: true,
  challenge: true,
  heard: true,
  due: true,
  previous: 4,
};
for (const [override, rank] of [
  [{ notes: 74 }, 0],
  [{ rhythm: 59 }, 0],
  [{ rhythm: null }, 0],
  [{ spread: 351 }, 0],
  [{ lights: true }, 1],
  [{ memory: false }, 2],
  [{ heard: false }, 3],
  [{ variant: false }, 3],
  [{ due: false }, 4],
  [{ previous: 3 }, 4],
  [{}, 5],
]) {
  assert.equal(mastery({ ...full, ...override }), rank);
}
assert.equal(
  studyFor("scale", "right", true).steps.flat().join(" "),
  "G4 A4 B4 C5 D5 E5 F#5 G5"
);
assert.deepEqual(
  studyFor("scale", "left", false).fingers,
  [5, 4, 3, 2, 1, 3, 2, 1]
);
for (const id of Object.keys(studies)) {
  for (const hand of ["left", "right"])
    for (const variant of [false, true]) {
      const s = studyFor(id, hand, variant);
      assert.equal(s.steps.length, s.beats.length);
      if (s.fingers) assert.equal(s.steps.length, s.fingers.length);
      assert.ok(s.steps.flat().every((n) => /^[A-G]#?[2-6]$/.test(n)));
    }
}
for (const [topic, pair] of Object.entries(bridges)) {
  for (const id of pair.slice(0, 2))
    for (const difficulty of [0, 1, 2]) {
      const song = SONGS.find((s) => s.id === id);
      const bars = lessonBars(topic, song, difficulty);
      const { steps, beats } = phrase(bars);
      assert.equal(steps.length, beats.length);
      assert.equal(
        beats.reduce((a, b) => a + b, 0),
        song.seq.reduce((a, [, b]) => a + b, 0)
      );
      assert.ok(
        steps.every(
          (group) => group.length > 0 && new Set(group).size === group.length
        )
      );
      assert.ok(steps.flat().every((n) => /^[A-G]#?[2-6]$/.test(n)));
    }
}
let now = 100;
const pass = (prev, score = 98) =>
  advance(prev, score, prev?.bpm || 72, true, true, true, true, now);
let first = pass(null);
assert.equal(first.rank, 4);
assert.equal(first.due, day + now);
assert.equal(pass(first).rank, 4);
assert.equal(pass(first).due, first.due);
assert.equal(pass(first).bpm, 77);
assert.equal(pass(first, 40).bpm, 57);
assert.equal(pass(first, 40).rank, 4);
assert.equal(advance(null, 100, 72, false, true, true, true, now).rank, 0);
now = first.due;
assert.equal(pass(first).rank, 5);
assert.equal(pass(first).due, now + 2 * day);
let row = { k: "game", t: Date.now(), ok: 8, miss: 2, sec: 60, id: "a" };
const sample = [
  row,
  { ...row, skill: "rhythm", ok: 2 },
  { ...row, t: Date.now() - 9 * day, ok: 2 },
];
assert.deepEqual(weekly(sample), [1, 1, 80, 50, 1]);
assert.deepEqual(weekly(sample, new Date(), 7), [1, 1, 50, null, 1]);
assert.deepEqual(weekly([]), [0, 0, null, null, 0]);
const store = new Map();
Object.defineProperty(globalThis, "localStorage", {
  value: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
});
saveLab("one", { scale: first });
saveLab("one", { minutes: 5 });
assert.equal(readLab("one").scale.rank, 4);
assert.deepEqual(readLab("two"), {});
console.log(
  "Path Lab scoring, adaptation, mastery, spacing, weekly data and account separation passed"
);
