import assert from "node:assert/strict";
import { buildSync } from "esbuild";
const code = buildSync({
  entryPoints: ["path-lab.ts"],
  bundle: true,
  write: false,
  format: "esm",
}).outputFiles[0].text;
const { advance, day, gradeRound, weekly, readLab, saveLab } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const round = (times, miss = 0) => gradeRound({ times, miss, bpm: 60 });
assert.equal(round([0, 1000, 2000]).score, 100);
assert.equal(round([0, 1000, 2600]).spot, 2);
assert.equal(round([0, 320, 700]).rhythm, 0);
assert.equal(round([0, 1000], 2).notes, 50);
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
