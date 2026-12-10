/* Play Along: what a finished run says about the player, and the ONE thing to do next.

   Checks the REAL modules (play-along-report.ts, mistake-drill.ts barsToSeg, learn-plan.ts
   fxRecord, song-analysis.ts fallback), bundled with esbuild, against fixture runs:

     - the honesty gates: too few notes => null, never a guess
     - bar numbers with a pickup, in 3/4 and in 6/8
     - the microphone never gets a timing verdict
     - exactly one action for each fixture run (perfect, one bad bar, weak left hand,
       consistently late, everything bad, a 6-note song ...), with the priority order
     - the same input gives the same answer (and note order does not matter)
     - every app language gives a non-empty string, translated for the extra languages
     - every advice source names the SAME speed step, and only a real speed button

   Fixtures only: no browser, no learner. node scripts/verify-run-report.mjs */
import path from "node:path";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

let pass = 0, fail = 0;
const rec = (name, ok, detail) => { if (ok) pass++; else fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? " — " + detail : "")); };

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://x.test/" });
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.localStorage = dom.window.localStorage;
try { Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true }); } catch (e) {}

const entry = `
export * as R from "./play-along-report";
export * as MD from "./mistake-drill";
export * as LP from "./learn-plan";
export * as SA from "./song-analysis";
export { setCatalog, EXTRA_LANGS, ALL_LANGS } from "./lang-extra";
import ja from "./i18n-ja"; import ko from "./i18n-ko"; import ru from "./i18n-ru"; import hi from "./i18n-hi";
import es from "./i18n-es"; import fr from "./i18n-fr"; import ar from "./i18n-ar"; import de from "./i18n-de";
export const CATS = { ja, ko, ru, hi, es, fr, ar, de };
`;
const built = await build({
  entryPoints: ["ENTRY"], bundle: true, format: "cjs", write: false, platform: "node", logLevel: "error",
  loader: { ".ts": "ts", ".tsx": "tsx" }, define: { "import.meta.env": "{}" },
  plugins: [{ name: "entry", setup(b) {
    b.onResolve({ filter: /^ENTRY$/ }, () => ({ path: "entry-run-report.js", namespace: "entry" }));
    b.onLoad({ filter: /.*/, namespace: "entry" }, () => ({ contents: entry, loader: "js", resolveDir: path.resolve(".") }));
  } }],
});
const mod = { exports: {} };
new Function("require", "module", "exports", built.outputFiles[0].text)(createRequire(import.meta.url), mod, mod.exports);
const { R, MD, LP, SA, setCatalog, ALL_LANGS, EXTRA_LANGS, CATS } = mod.exports;
for (const l of Object.keys(CATS)) setCatalog(l, CATS[l]);

/* ── fixtures ── */
const SCALE = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"];
/* a song of `bars` bars with `per` notes a bar; opts.miss(i, bar, k) says whether note i is missed */
function song({ bars = 10, per = 4, bpb = 4, pickup = 0, bpm = 120, hand = "right", grade = "perfect", off = 0, src = "tap", miss = () => false, note = (i) => SCALE[i % SCALE.length] } = {}) {
  const spb = 60 / bpm, notes = [];
  let i = 0;
  for (let p = 0; p < pickup; p++) { notes.push(mk(i, p, 0)); i++; }
  for (let b = 0; b < bars; b++) for (let k = 0; k < per; k++) { notes.push(mk(i, pickup + b * bpb + k * (bpb / per), b + 1, k)); i++; }
  function mk(idx, beat, bar, k) {
    const h = typeof hand === "function" ? hand(idx, bar, k) : hand;
    const m = !!miss(idx, bar, k, h);
    const g = typeof grade === "function" ? grade(idx, bar, k) : grade;
    const o = typeof off === "function" ? off(idx, bar, k) : off;
    return { t: beat * spb, beat, note: note(idx, bar, k), hand: h, hit: !m, missed: m, skip: false, grade: m ? undefined : g, off: m ? undefined : o, src: m ? undefined : src };
  }
  return { notes, meta: { bpm, beatsPerBar: bpb, pickup }, spb };
}
const report = (s, wrong = [], opts = {}) => R.buildRunReport(s.notes, wrong, s.meta, { src: "tap", kind: false, hand: "right", tempo: 1, ...opts });
const act = (r, ctx = {}) => R.pickNextAction(r, { lang: "en", hasNext: true, goal: { more: 10, stars: 2 }, ...ctx });
const LAUNCH = new Set(["drill", "hand", "tempo", "practice", "again", "next"]);
const oneAction = (a) => !!a && typeof a.title === "string" && a.title.length > 0 && typeof a.why === "string" && a.why.length > 0
  && typeof a.button === "string" && a.button.length > 0 && a.launch && LAUNCH.has(a.launch.type);

/* ── bar maths: one meter source ── */
rec("4/4, no pickup: beats 0-3 are bar 1, beat 4 is bar 2", [0, 1, 3.5].every(b => R.barOfBeat(b, 4, 0) === 1) && R.barOfBeat(4, 4, 0) === 2 && R.barOfBeat(11.5, 4, 0) === 3);
rec("4/4 with a 1-beat pickup: the pickup belongs with bar 1, bar 2 starts at beat 5", R.barOfBeat(0, 4, 1) === 1 && R.barOfBeat(1, 4, 1) === 1 && R.barOfBeat(4.5, 4, 1) === 1 && R.barOfBeat(5, 4, 1) === 2);
rec("3/4: beat 3 is bar 2; with a 1-beat pickup bar 2 starts at beat 4", R.barOfBeat(2.5, 3, 0) === 1 && R.barOfBeat(3, 3, 0) === 2 && R.barOfBeat(3, 3, 1) === 1 && R.barOfBeat(4, 3, 1) === 2 && R.barOfBeat(7, 3, 1) === 3);
rec("6/8 (six beats a bar): beat 5 is bar 1, beat 6 is bar 2; a 2-beat pickup moves it to beat 8", R.barOfBeat(5, 6, 0) === 1 && R.barOfBeat(6, 6, 0) === 2 && R.barOfBeat(7.5, 6, 2) === 1 && R.barOfBeat(8, 6, 2) === 2);
rec("a beat a rounding error short of the bar line is still the next bar", R.barOfBeat(3.9999999, 4, 0) === 2 && R.barOfBeat(4 * 0.1 * 10, 4, 0) === 2);
{
  const s = song({ bars: 4, per: 3, bpb: 3, pickup: 1 });
  const r = report(s);
  rec("3/4 with a pickup: 4 bars, the pickup note counted in bar 1", r.bars.length === 4 && r.bars[0].n === 4 && r.bars[1].n === 3 && r.bars[3].n === 3 && r.total === 13 && r.beatsPerBar === 3 && r.pickup === 1, JSON.stringify(r.bars.map(b => b.n)));
  const s6 = song({ bars: 3, per: 6, bpb: 6 });
  const r6 = report(s6);
  rec("6/8: six notes in every bar", r6.bars.length === 3 && r6.bars.every(b => b.n === 6), JSON.stringify(r6.bars.map(b => b.n)));
  const nb = report({ notes: s.notes.map(n => ({ ...n, beat: undefined })), meta: s.meta });
  rec("a note without a beat is placed by its time and the song's bpm (same bars)", JSON.stringify(nb.bars) === JSON.stringify(r.bars));
}

/* ── the gates ── */
rec("no notes => no report (null)", R.buildRunReport([], [], { bpm: 100, beatsPerBar: 4, pickup: 0 }, {}) === null && R.buildRunReport(null, null, null, null) === null);
{
  const s = song({ bars: 1, per: 3, miss: (i) => i === 1 });
  const r = report(s);
  rec("3 notes: every verdict is null (bars, hands, note, timing, cause)", r && r.hard === null && r.hands === null && r.pitch.length === 0 && r.timing === null && r.cause === null && r.rhythmScore === null);
  rec("3 notes: still exactly one action", oneAction(act(r)));
}
{
  // a 6-note song, 2 notes missed
  const s = song({ bars: 3, per: 2, miss: (i) => i === 2 || i === 5 });
  const r = report(s);
  const a = act(r);
  rec("a 6-note song: no bar, hand, note or timing verdict", r.hard === null && r.hands === null && r.pitch.length === 0 && r.timing === null, JSON.stringify({ hard: r.hard, acc: r.acc }));
  rec("a 6-note song: one action, and it is not an invented weak spot", oneAction(a) && !["bars", "hand", "note", "timing"].includes(a.kind), a.kind + " · " + a.title + " · " + a.why);
}
{
  // skipped notes (outside a drill window) are not part of the run
  const s = song({ bars: 4, per: 4 });
  s.notes.slice(8).forEach(n => { n.skip = true; });
  rec("skipped notes are left out of the count", report(s).total === 8);
}

/* ── fixture runs: exactly one action each, by priority ── */
const fixtures = {};
{
  const s = song({ bars: 10, per: 4 });
  const r = report(s);
  fixtures.perfect = r;
  const a = act(r);
  rec("perfect run: no weak spot of any kind", r.hard === null && r.pitch.length === 0 && r.confusions.length === 0 && r.acc === 100 && r.miss === 0);
  rec("perfect run (right hand, 1×): praise and a real stretch goal: both hands", a.kind === "stretch" && /^Great!/.test(a.title) && a.launch.type === "hand" && a.launch.hand === "both", a.title + " · " + a.why);
  const slow = act(report(s, [], { tempo: 0.75 }));
  rec("perfect run at 0.75×: the stretch is the next real speed button (1×)", slow.kind === "stretch" && slow.launch.type === "tempo" && slow.launch.tempo === 1 && slow.tempo === 1, slow.title);
  const both = act(report(s, [], { hand: "both" }));
  rec("perfect run with both hands at 1×: the next song", both.kind === "stretch" && both.launch.type === "next", both.title);
  const last = act(report(s, [], { hand: "both" }), { hasNext: false });
  rec("perfect run, both hands, no next song: 1.25× (a real button), never an invented weakness", last.kind === "stretch" && last.launch.type === "tempo" && last.launch.tempo === 1.25, last.title);
  const near = report(song({ bars: 10, per: 4, miss: (i) => i === 17 }));
  rec("near-perfect run (1 miss of 40): no bar is blamed for one miss", near.hard === null && act(near).kind === "stretch", act(near).title);
}
{
  const s = song({ bars: 10, per: 4, miss: (i, bar, k) => bar === 6 && k > 0 });
  const r = report(s);
  fixtures.oneBadBar = r;
  const a = act(r);
  rec("one bad bar: bar 6 is the verdict, with its own numbers", r.hard && r.hard.from === 6 && r.hard.to === 6 && r.hard.miss === 3 && r.hard.n === 4, JSON.stringify(r.hard));
  rec("one bad bar: the action is to practise bar 6, the why says 3 of 4", a.kind === "bars" && a.launch.type === "drill" && a.launch.from === 6 && a.launch.to === 6 && a.title === "Practise bar 6" && a.why === "Bar 6: missed 3 of 4 notes", a.title + " · " + a.why);
  const cells = R.stripCells(r);
  rec("the bar strip: one cell a bar, bar 6 red, the others green", cells.length === 10 && cells[5].level === "bad" && cells.filter(c => c.level === "ok").length === 9);
  const seg = MD.barsToSeg([6, 6], s.notes, (n) => R.barOfBeat(n.beat, r.beatsPerBar, r.pickup));
  rec("barsToSeg: bars 6-6 run from the bar's first to its last note (seconds), named as bars",
    seg && Math.abs(seg.start - 20 * s.spb) < 1e-9 && Math.abs(seg.end - 23 * s.spb) < 1e-9 && seg.bars[0] === 6 && seg.bars[1] === 6 && seg.count === 4 && seg.misses === 3 && seg.idx === 1006, JSON.stringify(seg));
  rec("barsToSeg: no note in the bars => null", MD.barsToSeg([40, 41], s.notes, (n) => R.barOfBeat(n.beat, 4, 0)) === null);
}
{
  // two notes a bar: one bar is too few notes, so the verdict is a pair of bars
  const s = song({ bars: 12, per: 2, miss: (i, bar) => bar === 5 || (bar === 6 && i % 2 === 0) });
  const r = report(s);
  fixtures.twoBars = r;
  const a = act(r);
  rec("two notes a bar: the verdict covers bars 5-6 (4 notes), never one 2-note bar", r.hard && r.hard.from === 5 && r.hard.to === 6 && r.hard.n === 4 && r.hard.miss === 3, JSON.stringify(r.hard));
  rec("two notes a bar: \"Bars 5-6: missed 3 of 4 notes\"", a.title === "Practise bars 5-6" && a.why === "Bars 5-6: missed 3 of 4 notes" && a.launch.from === 5 && a.launch.to === 6, a.why);
}
{
  // both hands, the left hand misses 8 of 20, spread over the song
  const s = song({ bars: 10, per: 4, hand: (i, bar, k) => (k % 2 ? "left" : "right"), miss: (i, bar, k, h) => h === "left" && (bar % 5 !== 0) && k === (bar % 2 ? 1 : 3) });
  const r = report(s, [], { hand: "both" });
  fixtures.weakLeft = r;
  const a = act(r);
  rec("weak left hand: both hands have 20 notes, the left is the weaker one", r.hands && r.hands.left.n === 20 && r.hands.right.n === 20 && r.hands.weaker === "left" && r.hands.left.acc === 60 && r.hands.right.acc === 100, JSON.stringify(r.hands));
  rec("weak left hand: misses spread over the song blame no bar", r.hard === null, JSON.stringify(r.hard));
  rec("weak left hand: the action is the left hand alone, with both percentages", a.kind === "hand" && a.launch.type === "hand" && a.launch.hand === "left" && a.why === "Right hand 100% · Left hand 60%", a.title + " · " + a.why);
  const lines = R.reportLines(r, null, "en");
  rec("the hands line shows both hands", lines.hands === "Right hand 100% · Left hand 60%");
  const few = report(song({ bars: 3, per: 4, hand: (i, bar, k) => (k % 2 ? "left" : "right"), miss: (i, bar, k, h) => h === "left" }), [], { hand: "both" });
  rec("6 notes a hand: no hand verdict and no hands line (gate is 8 a hand)", few.hands === null && R.reportLines(few, null, "en").hands === null);
  const even = report(song({ bars: 10, per: 4, hand: (i, bar, k) => (k % 2 ? "left" : "right"), miss: (i) => i === 3 || i === 20 }), [], { hand: "both" });
  rec("two even hands: both shown, neither called weaker", even.hands && even.hands.weaker === null && act(even).kind !== "hand");
}
{
  const s = song({ bars: 10, per: 4, grade: "great", off: (i) => 0.07 + (i % 3) * 0.005 });
  const r = report(s);
  fixtures.late = r;
  const a = act(r);
  rec("consistently late: median 75 ms from 40 hits, direction late", r.timing && r.timing.dir === "late" && r.timing.medianMs === 75 && r.timing.n === 40, JSON.stringify(r.timing));
  rec("consistently late: the action is about timing, with the number", a.kind === "timing" && a.title === "Press a little sooner" && /75 ms/.test(a.why) && a.launch.type === "again", a.title + " · " + a.why);
  rec("the timing line appears", R.reportLines(r, null, "en").timing === "You tend to play a little late: about 75 ms");
  const early = report(song({ bars: 10, per: 4, grade: "great", off: -0.06 }));
  rec("consistently early: \"Wait a little longer\"", early.timing.dir === "early" && act(early).title === "Wait a little longer" && /60 ms/.test(act(early).why));
  const small = report(song({ bars: 10, per: 4, off: 0.03 }));
  rec("30 ms is inside the gate: no timing verdict, no timing line", small.timing.dir === "ok" && act(small).kind !== "timing" && R.reportLines(small, null, "en").timing === null);
  const fewHits = report(song({ bars: 2, per: 3, grade: "great", off: 0.09 }));
  rec("6 hits: no timing verdict at all (gate is 8)", fewHits.timing === null);
  const mic = report(song({ bars: 10, per: 4, grade: "great", off: 0.09, src: "mic" }), [], { src: "mic" });
  rec("microphone: timing is \"unknown\", never early or late", mic.timing && mic.timing.dir === "unknown" && mic.timing.medianMs === null && mic.cause === null && mic.rhythmScore === null, JSON.stringify(mic.timing));
  rec("microphone: no timing action and no timing line", act(mic).kind !== "timing" && R.reportLines(mic, null, "en").timing === null, act(mic).kind);
  const micNotes = report(song({ bars: 10, per: 4, grade: "great", off: 0.09, src: "mic" }), [], { src: "tap" });
  rec("hits that came through the microphone are unknown even when the last press was a tap", micNotes.timing.dir === "unknown");
}
{
  // everything bad: 24 of 40 missed, spread evenly
  const s = song({ bars: 10, per: 4, miss: (i) => i % 5 !== 0 && i % 5 !== 3, grade: "good" });
  const r = report(s);
  fixtures.allBad = r;
  const a = act(r);
  rec("everything bad: no bar stands out against the run's own miss rate", r.hard === null && r.miss === 24, JSON.stringify(r.hard));
  rec("everything bad at 1×: one speed button slower (0.75×), with the run's numbers", a.kind === "tempo" && a.launch.type === "tempo" && a.launch.tempo === 0.75 && a.why === "You missed 24 of 40 notes at 1× speed" && a.title === "Slow down to 0.75× speed", a.title + " · " + a.why);
  const a75 = act(report(s, [], { tempo: 0.75 }));
  rec("everything bad at 0.75×: 0.5×", a75.launch.tempo === 0.5 && a75.tempo === 0.5);
  const a50 = act(report(s, [], { tempo: 0.5 }));
  rec("everything bad at 0.5× (the slowest button): practice mode, the song waits", a50.kind === "practice" && a50.launch.type === "practice" && a50.tempo === null, a50.title);
  rec("speed advice is only ever a real button", [0.5, 0.75, 1, 1.25].every(t => { const x = R.tempoAdvice(report(s, [], { tempo: t })); return x === null || R.TEMPO_STEPS.includes(x.tempo); })
    && [0.5, 0.75, 1, 1.25].every(t => { const x = R.tempoAdvice(fixtures.perfect && { ...fixtures.perfect, tempo: t }); return x === null || R.TEMPO_STEPS.includes(x.tempo); }));
}
{
  // a middling run with nothing that stands out
  const s = song({ bars: 10, per: 4, grade: "great", miss: (i) => i % 7 === 5 });
  const r = report(s);
  fixtures.middling = r;
  const a = act(r);
  rec("a middling run with scattered misses: one more run, with the star goal", a.kind === "retry" && a.launch.type === "again" && /10% more for the next star/.test(a.why) && a.tempo === null, a.why);
}
{
  // the same pitch missed most, scattered so no bar is blamed
  const s = song({ bars: 12, per: 4, note: (i, bar, k) => (k === 2 && bar % 3 === 0 ? "A4" : ["C4", "D4", "E4", "F4"][k]), miss: (i, bar, k) => k === 2 && (bar === 3 || bar === 6 || bar === 9) });
  const r = report(s);
  fixtures.note = r;
  const a = act(r);
  rec("a note missed 3 of 4 times, one miss a bar: the note is the verdict, not a bar", r.hard === null && r.pitch.length === 1 && r.pitch[0].note === "A4" && r.pitch[0].miss === 3 && r.pitch[0].n === 4 && r.repeat === 3, JSON.stringify(r.pitch));
  rec("the action names the note and launches a drill on a bar that has it", a.kind === "note" && a.title === "Find the note A4" && a.why === "Note A4: missed 3 of 4 times" && a.launch.type === "drill" && [3, 6, 9].includes(a.launch.from), a.why);
  const wrong = [{ t: s.notes[10].t, note: "G", nearNote: "A4", nearHand: "right", kind: "wrong" }, { t: s.notes[22].t, note: "G", nearNote: "A4", nearHand: "right", kind: "wrong" }, { t: 1, note: "D", nearNote: "E4", kind: "wrong" }, { t: 2, note: "C", nearNote: null, kind: "mash" }];
  const rc = report(s, wrong);
  const ac = act(rc);
  rec("the same wrong key for the same note twice is a confusion; once is not", rc.confusions.length === 1 && rc.confusions[0].pressed === "G" && rc.confusions[0].due === "A4" && rc.confusions[0].n === 2 && rc.wrong === 3 && rc.mash === 1, JSON.stringify(rc.confusions));
  rec("the confusion is said plainly: pressed G when the note was A4", ac.kind === "note" && ac.why === "You pressed G 2 times when the note was A4" && ac.launch.type === "drill", ac.why);
  rec("wrong presses are counted in the bar they fell in", rc.bars[2].wrong === 1 && rc.bars[5].wrong === 1);
}
{
  // priority: a hard bar outranks a weaker hand, a hand outranks timing
  const s = song({ bars: 10, per: 4, grade: "great", off: 0.08, hand: (i, bar, k) => (k % 2 ? "left" : "right"), miss: (i, bar, k, h) => (bar === 4) || (h === "left" && bar > 6) });
  const r = report(s, [], { hand: "both" });
  rec("priority: the hardest bar comes before the weaker hand and before timing", r.hard && r.hands && r.hands.weaker === "left" && r.timing.dir === "late" && act(r).kind === "bars", JSON.stringify({ hard: r.hard, weaker: r.hands && r.hands.weaker }));
  const noBar = { ...r, hard: null };
  rec("priority: then the weaker hand, then the note, then timing, then speed", act(noBar).kind === "hand" && act({ ...noBar, hands: null, pitch: [], confusions: [] }).kind === "timing" && act({ ...noBar, hands: null, pitch: [], confusions: [], timing: null, acc: 40 }).kind === "tempo");
}

{
  // a slip that runs over the bar line: bar 5 (3 of 4 missed) and bar 6 (3 notes, all missed) are ONE hard part
  const s = song({ bars: 12, per: 4, miss: (i, bar, k) => (bar === 5 && k > 0) || (bar === 6 && k < 3) });
  s.notes = s.notes.filter(n => !(R.barOfBeat(n.beat, 4, 0) === 6 && n.hit));   // bar 6 has only its three missed notes
  const r = report(s);
  rec("a slip across the bar line is one part: bars 5-6, missed 6 of 7", r.hard && r.hard.from === 5 && r.hard.to === 6 && r.hard.miss === 6 && r.hard.n === 7 && act(r).why === "Bars 5-6: missed 6 of 7 notes", JSON.stringify(r.hard));
  const wide = report(song({ bars: 30, per: 4, miss: (i, bar) => bar >= 3 && bar <= 7 }));
  rec("the hard part is never wider than 4 bars", wide.hard && wide.hard.to - wide.hard.from + 1 <= 4, JSON.stringify(wide.hard));
}

/* ── cause: rhythm against notes (learn-plan causeOf) ── */
{
  const rhythm = report(song({ bars: 10, per: 4, grade: (i) => (i % 2 ? "good" : "perfect") }));
  rec("half the hits far off the beat and no misses: the cause is rhythm, 50 % on time", rhythm.cause === "rhythm" && rhythm.rhythmScore === 50);
  rec("clean timing with misses: the cause is notes", fixtures.oneBadBar.cause === "notes" && fixtures.oneBadBar.rhythmScore === 100);
}

/* ── exactly one action, deterministic, in every language ── */
{
  const names = Object.keys(fixtures);
  rec("every fixture run gets exactly one well-formed action (" + names.length + " runs)", names.every(n => oneAction(act(fixtures[n]))), names.map(n => n + ":" + act(fixtures[n]).kind).join(" "));
  rec("no report at all still gives one action (a failure can never leave the card empty)", oneAction(R.pickNextAction(null, { lang: "th" })) && oneAction(R.pickNextAction(undefined, undefined)));
  const s = song({ bars: 10, per: 4, miss: (i, bar, k) => bar === 6 && k > 0 });
  const a1 = JSON.stringify([report(s), act(report(s))]), a2 = JSON.stringify([report(s), act(report(s))]);
  rec("determinism: the same run gives the same report and the same action", a1 === a2);
  const shuffled = { notes: s.notes.slice().reverse(), meta: s.meta };
  rec("determinism: the order of the notes does not change the report", JSON.stringify(report(shuffled)) === JSON.stringify(report(s)));
  const frozen = JSON.stringify(s.notes);
  report(s); act(report(s));
  rec("pure: the notes are not changed by reading them", JSON.stringify(s.notes) === frozen);

  let blank = [], untranslated = [], holes = [];
  for (const lang of ALL_LANGS) {
    for (const n of names) {
      const a = R.pickNextAction(fixtures[n], { lang, hasNext: true, goal: { more: 10, stars: 2 } });
      const en = act(fixtures[n]);
      const ln = R.reportLines(fixtures[n], null, lang), lnEn = R.reportLines(fixtures[n], null, "en");
      const strs = [["title", a.title, en.title], ["why", a.why, en.why], ["button", a.button, en.button], ["hands", ln.hands, lnEn.hands], ["timing", ln.timing, lnEn.timing]];
      for (const [k, v, e] of strs) {
        if (k === "hands" || k === "timing") { if (v === null && e === null) continue; }
        if (typeof v !== "string" || !v.trim()) blank.push(lang + "/" + n + "/" + k);
        else if (/\{\d+\}|undefined|NaN|\[object/.test(v)) holes.push(lang + "/" + n + "/" + k + ": " + v);
        else if (lang !== "en" && v === e) untranslated.push(lang + "/" + n + "/" + k + ": " + v);
      }
    }
    for (const [a, b] of [[5, 5], [5, 6]]) { const v = R.barsLabel(lang, a, b); if (!v || (lang !== "en" && v === R.barsLabel("en", a, b))) untranslated.push(lang + "/barsLabel"); }
    const ad = R.afterDrillAction(5, 6, { lang });
    if (!oneAction(ad) || (lang !== "en" && ad.title === R.afterDrillAction(5, 6, { lang: "en" }).title)) untranslated.push(lang + "/afterDrill");
  }
  rec("every language gives a non-empty string for every fixture (" + ALL_LANGS.length + " languages: " + ALL_LANGS.join(" ") + ")", blank.length === 0, blank.slice(0, 4).join(" | "));
  rec("no unfilled {0} hole, undefined, NaN or [object] in any language", holes.length === 0, holes.slice(0, 3).join(" | "));
  rec("th, zh and the " + EXTRA_LANGS.length + " catalog languages are really translated (not the English)", untranslated.length === 0, untranslated.slice(0, 4).join(" | "));
}

/* ── compared with last time ── */
{
  const before = song({ bars: 10, per: 4, miss: (i, bar, k) => bar === 6 && k > 0 });
  const after = song({ bars: 10, per: 4, miss: (i, bar, k) => bar === 6 && k === 1 });
  const rb = report(before), ra = report(after);
  const prev = R.compactReport(rb, 1000);
  rec("the kept copy of a run is small (under 160 bytes)", JSON.stringify(prev).length < 160, JSON.stringify(prev));
  const cmp = R.compareRuns(prev, ra);
  rec("two comparable runs: accuracy before and after, and the bars that were hard last time", cmp && cmp.before === rb.acc && cmp.after === ra.acc && cmp.bars && cmp.bars.from === 6 && cmp.bars.before === 3 && cmp.bars.after === 1, JSON.stringify(cmp));
  const ln = R.reportLines(ra, prev, "en");
  rec("the lines say it plainly", ln.compare === `Last time ${rb.acc}% · this time ${ra.acc}%` && ln.compareBars === "Bar 6: missed 3 last time · 1 this time", ln.compare + " / " + ln.compareBars);
  rec("no last run => no comparison", R.compareRuns(null, ra) === null && R.reportLines(ra, null, "en").compare === null);
  rec("a different hand, speed or song length is not compared", R.compareRuns({ ...prev, hand: "both" }, ra) === null && R.compareRuns({ ...prev, tempo: 0.75 }, ra) === null && R.compareRuns({ ...prev, n: 39 }, ra) === null);
  const tiny = report(song({ bars: 3, per: 2 }));
  rec("a 6-note run is never compared (gate is 8 notes in both runs)", R.compareRuns(R.compactReport(tiny, 1), tiny) === null);
  rec("a kept copy from another version is ignored", R.compareRuns({ ...prev, v: 0 }, ra) === null);
}

/* ── the drill's before / after (learn-plan fxRecord) ── */
{
  const l1 = LP.fxRecord([], { method: "bar-drill", before: 25, after: 100, label: "ode:b6-6", t: 5 });
  rec("fxRecord adds one before/after result", l1.length === 1 && l1[0].method === "bar-drill" && l1[0].before === 25 && l1[0].after === 100);
  rec("fxRecord ignores a result without both numbers and never changes the list it was given", LP.fxRecord(l1, { method: "bar-drill", before: null, after: 90 }) === l1 && LP.fxRecord(l1, null) === l1 && l1.length === 1);
  let many = []; for (let i = 0; i < 70; i++) many = LP.fxRecord(many, { method: "bar-drill", before: 50, after: 60 + (i % 3) });
  rec("fxRecord keeps the last 60, and fxSummary reads them", many.length === 60 && LP.fxSummary(many)["bar-drill"].n === 60 && LP.fxSummary(many)["bar-drill"].avg > 0);
}

/* ── every advice source says the same thing (song-analysis.ts) ── */
{
  const bad = fixtures.allBad, a = act(bad);
  const missed = (r) => Array.from({ length: r.miss }, (_, i) => SCALE[i % 3]);
  const fb = SA.buildSongFallback("en", "Song", { acc: bad.acc, hits: bad.hit, total: bad.total, missedNotes: missed(bad), report: bad });
  rec("fallback analysis names the SAME speed as the action (0.75×), never 0.8x / 85 % / 1.2x", a.tempo === 0.75 && fb.steps.some(x => x.includes("0.75×")) && !/0\.8x|85 ?%|1\.2x|\+5 BPM/.test(JSON.stringify(fb)), JSON.stringify(fb.steps));
  const ob = fixtures.oneBadBar;
  const fb2 = SA.buildSongFallback("en", "Song", { acc: ob.acc, hits: ob.hit, total: ob.total, missedNotes: ["F4", "G4", "A4"], report: ob });
  rec("fallback analysis uses the hardest bar, with the action's own words", fb2.weakness === act(ob).why && fb2.steps[0] === act(ob).title && fb2.steps[1] === "Then play the whole song once more at the same speed", JSON.stringify(fb2));
  const noRep = SA.buildSongFallback("en", "Song", { acc: 72, hits: 36, total: 50, missedNotes: ["E4", "C5", "D5", "C5", "C5"] });
  rec("without a report the fallback names the pitch missed MOST (C5), not the first miss (E4)", /"C5"/.test(noRep.weakness) && !/E4/.test(noRep.weakness) && SA.topMissed(["E4", "C5", "D5", "C5"]).note === "C5" && SA.topMissed([]).note === null, noRep.weakness);
  const sig = SA.runSignals({ acc: ob.acc, missedNotes: ["F4", "G4", "A4"], report: ob }, "Song");
  rec("the teaching loop is fed measured numbers: rhythm share, speed, the hard bar; pauses are not invented",
    sig.rhythmScore === 100 && sig.speedRatio === 1 && sig.repeatedErrorLabel === "bar 6" && sig.pauses === null && sig.repeatedErrors === ob.repeat, JSON.stringify(sig));
  const sig0 = SA.runSignals({ acc: 50, missedNotes: ["C5", "D5", "C5"] }, "Song");
  rec("without a report: repeated errors = the most misses of one pitch (2), the rest stays null", sig0.repeatedErrors === 2 && sig0.repeatedErrorLabel === "C5" && sig0.rhythmScore === null && sig0.speedRatio === null);
  const ev = SA.evidenceBlock({ report: bad });
  rec("the AI is told the one speed it may name", /it must be 0\.75×/.test(ev) && /0\.5×, 0\.75×, 1× and 1\.25× only/.test(ev) && SA.evidenceBlock({}) === "", ev.trim().slice(0, 120));
  rec("the AI is told to keep the speed when the action keeps it", /do not suggest another speed/.test(SA.evidenceBlock({ report: ob })) && /bar 6 \(missed 3 of 4 notes\)/.test(SA.evidenceBlock({ report: ob })));
  for (const lang of ["th", "zh", "ja", "ar"]) {
    const f = SA.buildSongFallback(lang, "Song", { acc: bad.acc, hits: bad.hit, total: bad.total, missedNotes: missed(bad), report: bad });
    rec("fallback in " + lang + ": non-empty, the same 0.75× step", f.weakness.length > 3 && f.steps.length === 2 && f.steps.some(x => x.includes("0.75×")), f.steps.join(" | "));
  }
}

/* ── a DRILL done well (2026-12-10): the other hand first, then both hands, then the next KEY, never "a new song" ── */
{
  const clean = song({ bars: 4, per: 4 });   // 16 notes, all hit
  const G = { th: "G เมเจอร์", en: "G Major", zh: "G大调" };
  const dr = (hand, done, extra = {}) => report(clean, [], { hand, drill: { next: G, done, ...extra } });
  const a1 = act(dr("right", { right: true, left: false, both: false }));
  rec("drill, right hand clean, left not done: the action is the LEFT hand", a1.kind === "stretch" && a1.launch.type === "hand" && a1.launch.hand === "left" && /left hand/i.test(a1.title), a1.title + " · " + a1.button);
  const a2 = act(dr("left", { right: false, left: true, both: false }));
  rec("drill, left hand clean, right not done: the action is the RIGHT hand", a2.launch.type === "hand" && a2.launch.hand === "right" && /right hand/i.test(a2.title), a2.title);
  const a3 = act(dr("left", { right: true, left: true, both: false }));
  rec("drill, both single hands done: the action is both hands together", a3.launch.type === "hand" && a3.launch.hand === "both", a3.title);
  const a4 = act(dr("both", { right: true, left: true, both: true }));
  rec("drill, all three done: the action is the NEXT KEY by name, and the launch is next", a4.launch.type === "next" && /Next key: G Major/.test(a4.title) && a4.button === "Next key" && !/new song/i.test(a4.title + a4.button), a4.title + " · " + a4.button);
  const a4r = act(dr("right", { right: true, left: true, both: true }));
  rec("drill, everything done and replayed with one hand: still the next key", a4r.launch.type === "next" && /G Major/.test(a4r.title), a4r.title);
  const a5 = act(dr("both", { right: true, left: true, both: true }), { hasNext: false });
  rec("drill with no next drill to open: never a 'next' launch", a5.launch.type !== "next" && oneAction(a5), a5.title);
  const a6 = act(dr("both", { right: true, left: true, both: true }, { interval: true }));
  rec("an interval drill says 'Next', not 'Next key'", a6.launch.type === "next" && /^Great! Next: G Major$/.test(a6.title) && a6.button === "Next", a6.title);
  const slow = report(clean, [], { hand: "right", tempo: 0.75, drill: { next: G, done: {} } });
  const a7 = act(slow);
  rec("drill played clean below full speed: the speed step up comes before the other hand", a7.launch.type === "tempo" && a7.launch.tempo === 1, a7.title);
  const th = R.pickNextAction(dr("both", { right: true, left: true, both: true }), { lang: "th", hasNext: true });
  const zh = R.pickNextAction(dr("both", { right: true, left: true, both: true }), { lang: "zh", hasNext: true });
  rec("the next key is named in the learner's language (th, zh)", /คีย์ต่อไป: G เมเจอร์/.test(th.title) && /下一个调：G大调/.test(zh.title), th.title + " | " + zh.title);
  for (const lang of EXTRA_LANGS) {
    const a = R.pickNextAction(dr("right", { right: true, left: false, both: false }), { lang, hasNext: true });
    const b = R.pickNextAction(dr("both", { right: true, left: true, both: true }), { lang, hasNext: true });
    rec("drill advice in " + lang + " is translated (other hand, next key)", oneAction(a) && oneAction(b) && a.title !== "Great! Now the left hand" && !/^Great! Next key/.test(b.title) && b.button !== "Next key", a.title + " | " + b.title);
  }
  // a song (no drill info) is untouched: a clean right-hand run still asks for both hands, then a new song
  const sg = act(report(clean, [], { hand: "right" }));
  const sg2 = act(report(clean, [], { hand: "both" }));
  rec("a song's stretch goals are unchanged (both hands, then a new song)", sg.launch.type === "hand" && sg.launch.hand === "both" && sg2.launch.type === "next" && /new song/i.test(sg2.title) && report(clean).drill === null, sg.title + " | " + sg2.title);
  // a drill with a hard bar still gets the bar first: the drill branch is only the stretch goal
  const hardRun = song({ bars: 10, per: 4, miss: (i, bar) => bar === 6 && i % 4 !== 0 });
  const hr = act(report(hardRun, [], { hand: "right", drill: { next: G, done: {} } }));
  rec("a drill with one bad bar: the bar comes first, as for a song", hr.kind === "bars" && hr.launch.type === "drill", hr.title);
}

console.log("\n" + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);   // explicit: the bundled app modules leave timers running
