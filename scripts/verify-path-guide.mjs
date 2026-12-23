import assert from "node:assert/strict";
import { buildSync } from "esbuild";
const code = buildSync({
  stdin: {
    contents:
      'export * from "./path-guide"; export * from "./path-guide-copy";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "esm",
  write: false,
}).outputFiles[0].text;
const { learningGuide, guideWords, homeInsight, practiceToday } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const day = 86400000,
  now = day * 100 + 360000;
const t = [
  { id: "scale", group: "foundation" },
  { id: "interval", group: "foundation" },
  { id: "triad", group: "chords" },
  { id: "music-nation", group: "benefits", read: true },
];
const g = (data = {}, topics = t) =>
  learningGuide(topics, data, now, () => true);
assert.equal(g().pick.view, "intro");
assert.equal(g().choose("benefits").view, "theory");
assert.equal(g({ introDone: true }).pick.view, "play");
const due = {
  triad: { at: now - day * 2, rank: 2, score: 99, due: now - 1 },
  scale: { score: 55, at: now - day, rank: 0 },
};
assert.equal(g(due).pick.id, "triad");
assert.equal(g(due).pick.reason, "review");
const later = { ...due, later: { triad: now + day } };
assert.equal(g(later).pick.reason, "repair");
assert.equal(g(later).choose("chords"), null);
assert.equal(g({ ...due, later: { triad: now } }).pick.id, "triad");
const resume = {
  id: "interval",
  index: 3,
  size: 7,
  mode: "play",
  view: "play",
  at: now - 1000,
  bpm: 72,
  hand: "left",
};
assert.equal(g({ ...due, resume }).pick.view, "resume");
assert.equal(g({ ...due, resume: { ...resume, index: 7 } }).pick.id, "triad");
const old = [{ ...t[0], lastAt: now - day, last: 70, best: 74, due: now - 1 }];
assert.equal(
  g({ scale: { at: now, score: 90, rank: 1, due: now + day } }, old).pick
    .review,
  false
);
assert.equal(g({ "pick-scale": { key: "G" } }, old).pick.view, "lesson");
const r = {
  id: "scale",
  at: now - 7 * day,
  notes: 98,
  rhythm: 91,
  score: 96,
  lights: false,
  memory: true,
  hand: "right",
  bpm: 70,
};
assert.equal(g({ rounds: [r] }).pick.view, "trial");
assert.equal(g({ rounds: [{ ...r, assisted: true }] }).pick.skill, "guided");
assert.equal(g({ rounds: [{ ...r, game: "scale" }] }).pick.skill, null);
assert.equal(g({ rounds: [{ ...r, lights: true }] }).pick.skill, "guided");
const trial = {
  ...r,
  at: now,
  transfer: true,
  songId: "x",
  transferPass: false,
};
assert.equal(g({ rounds: [r, trial] }).byId.get("scale").skill, "recall");
assert.equal(
  g({ rounds: [r, { ...trial, transferPass: true }] }).byId.get("scale").skill,
  "applied"
);
assert.equal(
  learningGuide(t, { rounds: [r] }, now, () => false).pick.id,
  "interval"
);
const logs = ["sc_maj_G", "iv_10", "pg_major_4_F", "ch_maj_F"].map((id) => ({
  t: now,
  id,
  ok: 1,
  k: "game",
}));
logs.push({ t: now, id: "pg_minor_4_F", k: "game", ok: 0 });
assert.deepEqual(
  [...practiceToday({ rounds: [trial] }, logs, (at) => at === now)],
  ["play-scales", "play-chords-major", "play-songs"]
);
const current = { ...r, at: now };
assert.equal(homeInsight({ rounds: [r] }, t, 7, now), null);
assert.equal(homeInsight({ rounds: [r, current] }, t, 30, now).prior, r);
for (const change of [
  { bpm: 65 },
  { hand: "left" },
  { lights: true },
  { source: "mic" },
  { variant: true },
  { songId: "y" },
]) {
  assert.equal(
    homeInsight({ rounds: [r, { ...current, ...change }] }, t, 30, now).prior,
    undefined
  );
}
for (const lang of "th en zh ar ja ru es fr hi ko de".split(" ")) {
  const w = guideWords(lang);
  assert.equal(Object.keys(w).length, 26);
  assert.ok(Object.values(w).every(Boolean), lang);
}
console.log(
  "Path guide: intro, same next step, review clocks, snooze, transfer, drill counts, comparable attempts, 11 locales passed"
);
