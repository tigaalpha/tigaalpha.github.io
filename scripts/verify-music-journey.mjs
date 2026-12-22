import { buildSync } from "esbuild";
import assert from "node:assert/strict";
const code = buildSync({
  stdin: {
    contents: 'export * from "./music-journey";export * from "./journey-copy"',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
}).outputFiles[0].text;
const {
  accessible,
  chartFor,
  journeyReport,
  medals,
  recommended,
  runState,
  scoreQuest,
  skinReady,
  strike,
  worlds,
  journeyWords,
} = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
for (const lang of "th en zh ja ko hi ar ru de fr es".split(" ")) {
  const words = journeyWords(lang);
  assert.equal(words.length, 53);
  assert.ok(words.every(Boolean));
}
const at = Date.UTC(2026, 11, 22, 9);
function passRun(
  book,
  id,
  stage,
  variant = false,
  hand = "right",
  assisted = false
) {
  const chart = chartFor(id, stage, variant, hand);
  const run = runState();
  let now = 0;
  assert.equal(chart.steps.length, chart.fingers.length);
  assert.equal(chart.steps.length, chart.beats.length);
  for (const [i, group] of chart.steps.entries()) {
    assert.ok(group.every((n) => /^[A-G]#?[3-6]$/.test(n)));
    assert.equal(group.length, [chart.fingers[i]].flat().length);
    assert.equal(strike(run, chart, group, now, 100, "midi"), "perfect");
    now += 600 * chart.beats[i];
  }
  const result = scoreQuest({
    book,
    id,
    stage,
    run,
    chart,
    bpm: 100,
    variant,
    now,
    at,
    assisted,
    memory: id === "interval" || stage === 4,
  });
  assert.equal(result.row.notes, 100);
  assert.equal(result.row.rhythm, 100);
  return result;
}
let book = {};
assert.ok(!accessible(book, "final", 2));
assert.ok(!skinReady(book, 1));
for (const { id } of worlds) {
  if (id !== "final") assert.ok(!accessible(book, id, 5));
  for (
    let stage = id === "final" ? 2 : 0;
    stage <= (id === "final" ? 4 : 5);
    stage++
  ) {
    assert.equal(recommended(book, id), stage);
    assert.ok(accessible(book, id, stage));
    if (stage < 4) assert.ok(!accessible(book, id, stage + 1));
    if (stage === 4)
      assert.equal(passRun(book, id, stage, false, "right", true).pass, false);
    for (const v of [false, true])
      for (const h of ["right", "left"]) {
        const result = passRun(book, id, stage, v, h);
        assert.equal(result.stars, 3);
        assert.equal(result.nextBpm, 104);
        if (!v && h === "right") book = result.nextBook;
      }
    if (stage === 1) assert.ok(accessible(book, id, 5));
  }
}
assert.equal(medals(book).length, 5);
assert.ok([0, 1, 2, 3].every((i) => skinReady(book, i)));
assert.ok(book.combo >= 20);
const chord = chartFor("blockchord", 0),
  r = runState();
assert.equal(strike(r, chord, ["C4"], 1, 60, "touch"), "hold");
assert.equal(strike(r, chord, ["C4", "C4"], 2, 60, "touch"), "hold");
assert.equal(strike(r, chord, ["E4", "G4"], 402, 60, "touch"), "miss");
assert.ok(r.spread > 350);
assert.equal(strike(r, chord, ["C4", "E4", "B4"], 800, 60, "mic"), "miss");
assert.equal(r.index, 0);
assert.equal(r.source, "mixed");
assert.equal(strike(r, chord, ["C4", "E4", "G4"], 1200, 60, "mic"), "perfect");
const chart = chartFor("scale", 0),
  run = runState();
for (const [i, g] of chart.steps.entries()) {
  if (i === 3) strike(run, chart, ["F#4"], i * 100 - 1, 60, "touch");
  strike(run, chart, g, i * 100, 60, "touch");
}
const failed = scoreQuest({
  book,
  id: "scale",
  stage: 0,
  run,
  chart,
  bpm: 60,
  memory: false,
  variant: false,
  now: 750,
  at,
  assisted: false,
});
assert.equal(failed.pass, false);
assert.equal(failed.nextBook.stars["scale-0"], 3);
assert.equal(failed.nextBpm, 54);
assert.equal(failed.bestSpot, 3);
assert.deepEqual(
  chartFor(
    "scale",
    1,
    false,
    "right",
    0,
    failed.nextBook.scale.weak
  ).steps.slice(0, 3),
  [["E4"], ["F4"], ["G4"]]
);
const report = journeyReport(
  [
    failed.row,
    { at: at - 8 * 86400000, game: "scale", notes: 45, source: "touch" },
    { at: at - 10 * 86400000, songId: "older", id: "scale", notes: 60 },
    { at: at + 100, id: "interval", songId: "other", notes: 0 },
    { at: at + 100, id: "scale", songId: "test", notes: 80 },
  ],
  7,
  at + 200
);
assert.equal(report.worlds[0].before, 45);
assert.equal(report.total, 1);
assert.equal(report.songs.current, 80);
assert.equal(report.songs.before, null);
assert.equal(report.external.count, 0);
console.log(
  "Music Journey passed · 27 levels × 2 keys × 2 hands, hints, accuracy, weak spots, chords, cosmetics, 11 languages and reporting"
);
