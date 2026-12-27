import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { tutorCatalog, snapshot, openaiNews } from "./ai-release-watch.mjs";
import { readFileSync } from "node:fs";

const mod = buildSync({
  stdin: {
    contents: [
      "studio-guide",
      "studio-words",
      "studio-reading",
      "studio-hand-check",
      "path-guide",
      "path-lab",
      "play-along-recovery",
      "studio-repertoire",
    ]
      .map((f) => 'export * from "./' + f + '"')
      .join(";"),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "esm",
  write: false,
}).outputFiles[0].text;
const m = await import(
  "data:text/javascript;base64," + Buffer.from(mod).toString("base64")
);
const storage = new Map();
globalThis.localStorage = {
  getItem: (k) => storage.get(k) || null,
  setItem: (k, v) => storage.set(k, v),
};
assert.equal(m.studioGroups.length, 4);
assert.equal(new Set(m.studioGroups.flat()).size, 16);
assert.deepEqual(m.studioGroups[0], ["reading", "sight", "eargym", "camera"]);
for (const removed of ["today", "quick", "srs", "ai-plan"])
  assert.ok(!m.studioGroups.flat().includes(removed));
for (const lang of [
  "th",
  "en",
  "zh",
  "ar",
  "ja",
  "ru",
  "es",
  "fr",
  "hi",
  "ko",
  "de",
]) {
  const words = m.studioWords(lang);
  assert.equal(words.length, 36, lang);
  assert(words.every(Boolean));
}
const topics = ["scale", "interval", "triad"].map((id) => ({ id }));
const guide = m.learningGuide(topics, {});
for (const minutes of m.studioMinutes) {
  const tasks = m.sessionPlan(guide, minutes, minutes === 3);
  assert.equal(
    tasks.reduce((s, t) => s + t.seconds, 0),
    60 * minutes
  );
  assert.equal(tasks[0].view, "intro");
}
assert.equal(m.activeMs(100, 900, false), 0);
assert.equal(m.activeMs(100, 900, true), 800);
assert(m.activeMs(0, 300000, true) <= 1500);
const now = Date.now();
const review = m.learningGuide(
  topics,
  { scale: { score: 91, rank: 1, at: now - m.day, due: now } },
  now
);
assert.equal(m.studioReviews(review, 3)[0].view, "memory");
let data = {};
for (const days of [1, 3, 7]) {
  data = m.advance(data, 96, 60, true, true, false, false, data.due || now, 2);
  assert.equal(data.due, now + m.day * days);
}
const stats = m.firstAttempts(
  [
    { at: now, notes: 90, memory: true },
    { at: now, notes: 100, helped: true, lights: true },
    { at: now, notes: 89, transfer: true, transferPass: true },
    { at: now, notes: 100, partial: true },
  ],
  7,
  now
);
assert.deepEqual(stats, {
  count: 3,
  guided: 1,
  memory: 1,
  applied: 1,
  transfer: 1,
});
const attempts = [
  { clef: "treble", target: "C4", played: "D4", ok: false, ms: 1700 },
  { clef: "bass", target: "G3", played: "G3", ok: true, ms: 3050 },
];
const rows = m.readingFocus(attempts);
assert.deepEqual(rows[0].pair, ["C4", "D4"]);
assert.equal(rows[1].slow, true);
m.saveReading("A", rows);
assert.equal(m.previousReading("B").length, 0);
assert.equal(m.previousReading("A").length, 2);
assert.equal(m.handCheck([], 1), "light");
assert.equal(m.handCheck([], 100), "frame");
const pass = m.newHandPass();
for (let i = 0; i <= 7000; i += 100) m.sampleHandPass(pass, i, true, true);
assert.equal(pass.before, 100);
const retry = m.newHandPass(pass.before);
for (let i = 0; i <= 7000; i += 100) m.sampleHandPass(retry, i, true, false);
assert.equal(retry.after, 0);
const seq = m.localMelody("Am", "calm", "simple");
assert.equal(m.keyLabel("Am"), "A minor");
assert.equal(m.keyLabel("Dm"), "D minor");
assert.equal(
  m.validMelody("Am", seq, () => ({ root: 9, minor: false })),
  false
);
assert.equal(
  m.validMelody("Am", seq, () => ({ root: 9, minor: true })),
  true
);
assert.equal(
  m.validMelody("Am", [["C#4", 1], ...seq], () => ({ root: 9, minor: true })),
  false
);
const duet1 = m.duetPart({ seq, id: "x" }, 1, 4),
  duet2 = m.duetPart({ seq, id: "x" }, 2, 8);
assert.notEqual(duet1.id, duet2.id);
assert.deepEqual(duet2.seq, seq.slice(8));
assert.equal(duet1.seq.length, 4);
const history = m.goalWeek(
  [
    {
      date: "2026-04-05",
      parts: [{ title: "already", passed: true }, { title: "due" }],
      mock: { title: "mock" },
    },
  ],
  "2026-04-01"
);
assert.equal(history[0].task.title, "due");
assert.equal(history[2].task.title, "mock");
assert(history[3].rest);
assert.equal(history[5].task, null);
const meta = {
  studioGoal: { owner: "A", id: "exam", mock: true },
  seq,
  bpm: 80,
};
const result = {
  report: { hand: "right", tempo: 1, total: seq.length, acc: 94 },
  hits: 15,
  pauses: 0,
};
assert(m.passedRun(m.verifiedRun(meta, result, "A"), 80));
assert(!m.passedRun(m.verifiedRun(meta, { ...result, pauses: 1 }, "A"), 80));
assert.equal(m.verifiedRun(meta, result, "B"), null);
assert.equal(m.verifiedRun(meta, { ...result, practice: true }, "A"), null);
const notes = seq.map(([note], beat) => ({
  note,
  beat,
  t: beat,
  hit: beat !== 5,
  hand: "right",
}));
const report = {
  hit: 15,
  total: 16,
  hand: "right",
  miss: 1,
  beatsPerBar: 4,
  pickup: 0,
  bars: [{ bar: 2, miss: 1 }],
};
const spot = m.selectSpot(report, notes);
assert.equal(spot.bar, 2);
assert.equal(m.selectSpot({ ...report, mash: true }, notes), null);
let r = m.initialRecovery(spot.bar, 1, spot);
for (const stage of ["focus", "focus", "context", "check"]) {
  r = m.advanceRecovery(r, true, false);
  assert.equal(r.stage, stage);
}
assert.equal(m.compareSpot(spot, notes, report, 0.75, 1), null);
notes[5].hit = true;
assert.equal(m.compareSpot(spot, notes, report, 1, 1).repeat, 0);
m.saveStudioPlay("A", {
  songId: "song",
  bar: 2,
  status: "weak",
  scope: "song",
  hand: "right",
  tempo: 1,
  spot,
});
assert.equal(m.readStudioPlay("A").bar, 2);
assert.equal(m.readStudioPlay("B"), null);
const candidate = {
  id: "openai/gpt-1-mini",
  pricing: { prompt: "0.000001", completion: "0.000002" },
  created: 1,
  architecture: { input_modalities: ["text"], output_modalities: ["text"] },
  supported_parameters: ["tools", "response_format"],
};
const xml =
  "<item><title>Introducing GPT-1</title><link>https://openai.com/index/introducing-gpt-1</link></item>";
assert.equal(
  tutorCatalog([
    candidate,
    { ...candidate, id: "openai/gpt-1:batch" },
    { ...candidate, id: "openai/gpt-1-audio" },
    { ...candidate, pricing: {} },
  ]).length,
  1
);
assert.equal(
  openaiNews(xml.replace("openai.com", "outside.invalid")).length,
  0
);
const snap = snapshot([candidate], xml, null, "2026-01-01");
assert.equal(snapshot([candidate], xml, snap, "2026-02-02"), snap);
assert.throws(() => snapshot([], xml, snap, "now"));
const registry = JSON.parse(readFileSync("ai-release-catalog.json", "utf8"));
assert(
  registry.models.every(
    (m) =>
      /^openai\/gpt-[0-9][a-z0-9.-]*$/.test(m.id) &&
      m.input >= 0 &&
      m.output >= 0
  )
);
console.log(
  "PASS Studio • 16 entries, 11 locales, lesson clock, 1/3/7 days, assisted vs independent, hand signal, reading, goals, exam, duets, recovery, identity and model release guards"
);

import { grade, preflight, compare } from "./ai-piano-eval.mjs";
const reference = {
  scores: grade([
    "C E G",
    "D F A",
    "C Am Dm G",
    "750",
    "2",
    "UNKNOWN",
    "7",
    "A B C D E F G A",
  ]),
  cost: 0.01,
  ms: 2000,
};
assert(compare(reference, reference));
for (const regression of [
  { ms: 2600 },
  { cost: 0.012 },
  { scores: grade(["C E G"]) },
])
  assert(!compare(reference, { ...reference, ...regression }));
assert.throws(() =>
  preflight([
    { id: "a", input: 100, output: 400 },
    { id: "b", input: 1, output: 1 },
  ])
);
console.log("PASS synthetic piano exam, regression checks and price envelope");
const agenda = m.localAgenda(guide, now);
assert.equal(agenda.length, 7);
assert.equal(agenda[0].action, "lab_intro");
assert.equal(agenda[0].id, guide.pick.id);
assert.equal(m.localAgenda({ pick: null }, now).length, 0);
assert.equal(m.sessionPlan(guide, 5)[1].view, "play");
assert.equal(
  m.firstAttempts([{ at: now, notes: 100, helped: true, memory: true }], 7, now)
    .memory,
  0
);
console.log("PASS weekly practice launches and unassisted recall");
