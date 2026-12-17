/* One name for every note (package R2, 2026-12-13): the finger chart, Practice and the solfège name each note of a lesson the way
   its text does (D♭ in a minor 2nd from C, B♭ in F), while the sound and the judging stay on the sharps table.

   PART A, no browser: the REAL music-engine.tsx, use-keyboard.ts (its playSequence, rendered in jsdom), pathway-data.ts and
   i18n.ts, bundled with esbuild. For 12 keys x 12 intervals, x 4 triads, x 8 sevenths, x 4 progressions (card 09) and x Hit
   Chords (major / minor x 2 / 4 / 8 chords), every name shown (the chart's names, and Practice's dispPc for the right hand, the
   left hand, a missed-notes drill and a restart) equals an independent letter-from-degree oracle written out below, which knows
   nothing of the app's tables. The pitches are compared with the engine as it was before this package (git BASE_REF, default
   74878bc86) and with the same oracle: identical, so nothing sounds or is judged differently. The lesson sequences of cards 03/07/08
   (transposeNotes + spellFromRoot), 09 (progressionNotes + progressionSpelled) and 05/06 (buildProgressionChords) are put together
   the way App.tsx puts them together (three lines, named below): PART B checks App's own composition on real pages.
   Leaks: a lesson's names never reach the next thing played, a target holding a pitch class the lesson does not have is shown in
   sharps, a spelling whose pitch disagrees is refused.
   Added by the review (2026-12-13): the sung name (the real PracticeOverlay.solfegeOf) of every note of those 456 lessons is read
   back to a pitch and must be the key judged, in th and en (B𝄫 is "Ti𝄫", F𝄪 "Fa𝄪"); the Voice Tutor's own [practice:] drill does
   not inherit the last lesson's names (its branch is read from use-voice-tutor.ts, the engine does the rest); the Teacher page's
   staff (the real TeacherStaff, rendered) writes melodic minor as the chart does; the weekly miss chips (the real
   SenseiView.lessonNameOf) rename only a black key with a plain flat / sharp name.

   PART B, headless Chromium on dist/ as a FRESH guest, th and en (nothing seeded but the language; microphone and MIDI refuse;
   Supabase answers nothing). Each flow fits in the guest's 3 free starts, so tg_guest_unlimited is NOT seeded:
     interval  card 03 m2 in C: the chart "C · D♭", Practice's chips and target "D♭", the sung name "เร♭" / "Re♭"; a missed note,
               then the missed-notes drill still says D♭; the left hand (Teacher page hand switch, then Practice) too
     chords    card 03 m3 in F says A♭; card 07 E♭ minor triad: no "D#" anywhere on the Teacher page or in Practice; then card 01
               E♭ major (the scale lesson) shows its own E♭ F G A♭ B♭ C D on the chart and in Practice, and card 04's E♭ major
               drill is titled E♭
     hit       card 05 in B♭: the title says B♭, nothing on the Teacher page or in Practice says A#; card 09 in F says "IV = B♭",
               in E♭ "IV = A♭" and "I = E♭"
     double    card 03 m2 in A♭ and card 08 dim7 in C: B𝄫 on the chart, the chips and "Play this", sung "ที𝄫" / "Ti𝄫" (the white A);
               card 07 E♭ minor triad over two octaves (Teacher tools, Range 2): the octave page's staff and its Practice say E♭ G♭ B♭,
               never D# F# A#
   Zero page errors everywhere.

     node scripts/verify-lesson-spelling.mjs                     # both parts (PART B needs `npm run build` first)
     ONLY=pure node scripts/verify-lesson-spelling.mjs           # a subset: pure, interval, chords, hit, double
     LANGS=en node scripts/verify-lesson-spelling.mjs
     MUTANT=labels|wire|chart|domain|hit|solfege|voice|staff|chips ONLY=pure node ...   # PART A on a broken copy of the fix: it must FAIL (see MUTANTS)

   PART B exits 1 with "this check did NOT run" when Playwright, Chromium or dist/ is missing: that is not a pass. Honest limits:
   nothing is heard and nothing runs on a phone; the solfège is read off the screen, not sung. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const LANGS = (process.env.LANGS || "en,th").split(",").filter(Boolean);
const BASE_REF = process.env.BASE_REF || "74878bc86";
const MUTANT = process.env.MUTANT || "";
const TMP = path.join(ROOT, ".verify-lesson-spelling");
let pass = 0, fail = 0;
const rec = (name, ok, detail) => { if (ok) pass++; else fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (!ok && detail ? "\n        " + String(detail).slice(0, 600) : "")); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ── the oracle: letters first, from first principles (no app table) ── */
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LPC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCV = { "#": 1, b: -1, "♯": 1, "♭": -1, "\u{1d12a}": 2, "\u{1d12b}": -2, x: 2 };
const parse = (s) => { const t = String(s).replace(/-?\d+$/, ""); let acc = 0; for (const ch of t.slice(1)) { if (ACCV[ch] == null) return { letter: "?", acc: 99 }; acc += ACCV[ch]; } return { letter: t[0].toUpperCase(), acc }; };
const fold = (s) => { const { letter, acc } = parse(s); return letter + (acc > 0 ? "#".repeat(acc) : "b".repeat(-acc)); };
const pcName = (s) => { const { letter, acc } = parse(s); return ((LPC[letter] + acc) % 12 + 12) % 12; };
const SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const pcNote = (n) => SHARPS.indexOf(String(n).replace(/-?\d+$/, ""));
/* the note on letter index li carrying pitch class pc, folded ("Eb", "Bbb", "E#") */
const spellAt = (li, pc) => { const L = LETTERS[((li % 7) + 7) % 7]; let a = ((pc - LPC[L]) % 12 + 12) % 12; if (a > 6) a -= 12; return L + (a > 0 ? "#".repeat(a) : "b".repeat(-a)); };
/* a key's tonic: letter index and pitch class. A MINOR key on D♭ / A♭ is written C♯ / G♯ minor (the conventional keys: D♭ minor needs 8 flats) */
const MINOR_RESPELL = { Db: "C#", Ab: "G#" };
const tonic = (keyId, minor) => { const id = minor ? (MINOR_RESPELL[keyId] || keyId) : keyId; const { letter, acc } = parse(id); return { li: LETTERS.indexOf(letter), pc: ((LPC[letter] + acc) % 12 + 12) % 12, name: fold(id) }; };
/* chord / interval: [degree number, semitones above the root] of every tone, root first */
const ORACLE_TYPES = {
  m2: [[1, 0], [2, 1]], M2: [[1, 0], [2, 2]], m3: [[1, 0], [3, 3]], M3: [[1, 0], [3, 4]], P4: [[1, 0], [4, 5]], TT: [[1, 0], [4, 6]],
  P5: [[1, 0], [5, 7]], m6: [[1, 0], [6, 8]], M6: [[1, 0], [6, 9]], m7: [[1, 0], [7, 10]], M7: [[1, 0], [7, 11]], P8: [[1, 0], [8, 12]],
  "triad:major": [[1, 0], [3, 4], [5, 7]], "triad:minor": [[1, 0], [3, 3], [5, 7]], "triad:dim": [[1, 0], [3, 3], [5, 6]], "triad:aug": [[1, 0], [3, 4], [5, 8]],
  maj7: [[1, 0], [3, 4], [5, 7], [7, 11]], dom7: [[1, 0], [3, 4], [5, 7], [7, 10]], min7: [[1, 0], [3, 3], [5, 7], [7, 10]], minmaj7: [[1, 0], [3, 3], [5, 7], [7, 11]],
  halfdim: [[1, 0], [3, 3], [5, 6], [7, 10]], dim7: [[1, 0], [3, 3], [5, 6], [7, 9]], aug7: [[1, 0], [3, 4], [5, 8], [7, 10]], augmaj7: [[1, 0], [3, 4], [5, 8], [7, 11]],
};
const chordOracle = (keyId, tones) => { const t = tonic(keyId, false); return tones.map(([deg, semis]) => spellAt(t.li + deg - 1, t.pc + semis)); };
/* a major key's diatonic triads: [letter step from the tonic, semitones, quality] */
const MAJOR_DEG = { I: [0, 0, "maj"], ii: [1, 2, "min"], iii: [2, 4, "min"], IV: [3, 5, "maj"], V: [4, 7, "maj"], vi: [5, 9, "min"], vii: [6, 11, "dim"] };
const TRIAD = { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6] };
const SUFFIX = { maj: "", min: "m", dim: "dim" };
const progOracle = (romans, keyId) => { const t = tonic(keyId, false); return romans.map(r => { const [st, se, q] = MAJOR_DEG[r]; return TRIAD[q].map((x, j) => spellAt(t.li + st + 2 * j, t.pc + se + x)); }); };
const progLabelOracle = (romans, keyId) => progOracle(romans, keyId).map((c, i) => c[0] + SUFFIX[MAJOR_DEG[romans[i]][2]]);
/* Hit Chords: degree d (1..7) of the major scale or of the natural minor, with the triad the key gives it */
const HIT_DEG = { major: [[0, "maj"], [2, "min"], [4, "min"], [5, "maj"], [7, "maj"], [9, "min"], [11, "dim"]], minor: [[0, "min"], [2, "dim"], [3, "maj"], [5, "min"], [7, "min"], [8, "maj"], [10, "maj"]] };
const hitOracle = (keyId, quality, degrees) => { const t = tonic(keyId, quality === "minor"); return degrees.map(d => { const [se, q] = HIT_DEG[quality][d - 1]; return TRIAD[q].map((x, j) => spellAt(t.li + (d - 1) + 2 * j, t.pc + se + x)); }); };
const scaleOracle = (keyId, up, minor) => { const t = tonic(keyId, minor); return up.map((s, i) => spellAt(t.li + i, t.pc + s)); };
/* a chord name, folded: "E♭m" → "Ebm", "B♭" → "Bb", "Bdim" → "Bdim" */
const foldLabel = (x) => { const m = /^(.*?)(dim|m)?$/.exec(String(x).trim()); return fold(m[1]) + (m[2] || ""); };
/* a sung name read back as a pitch class: the syllable's letter plus what its suffix says (𝄫 -2, ♭ -1, ♯ +1, 𝄪 +2); null when it cannot be
   read. Written from the fixed-do syllables themselves, not from the app's tables. */
const SYL = { en: { Do: "C", Re: "D", Mi: "E", Fa: "F", Sol: "G", La: "A", Ti: "B" }, th: { "โด": "C", "เร": "D", "มี": "E", "ฟา": "F", "ซอล": "G", "ลา": "A", "ที": "B" } };
const SUF = { "": 0, "\u{1d12b}": -2, "♭": -1, "♯": 1, "\u{1d12a}": 2 };
const sungPc = (sung, lang) => { for (const [syl, L] of Object.entries(SYL[lang])) if (String(sung).startsWith(syl)) { const rest = String(sung).slice(syl.length); if (SUF[rest] == null) return null; return ((LPC[L] + SUF[rest]) % 12 + 12) % 12; } return null; };

/* ═══════════════ PART A ═══════════════ */
/* MUTANTS: each breaks one piece of the fix in the bundle only (the files on disk are not touched); PART A must then FAIL. */
const MUTANTS = {
  labels: { file: "music-engine.tsx", from: 'return (sp[i] && sp[i][0] ? sp[i][0] : "?") + CHORD_SUFFIX[q];', to: "return CHROMA[(semisFromC(keyId) + ROMAN_DEGREE[r]) % 12] + CHORD_SUFFIX[q];" },   // chord names from the sharps table again
  wire: { file: "use-keyboard.ts", from: "setDisplaySpelling(spell ? { map: spell.map } : null);", to: "" },                                                                  // playSequence no longer hands Practice the names
  chart: { file: "use-keyboard.ts", from: "names: spell ? spell.names : null });", to: "names: null });" },                                                                // the chart gets no names
  domain: { file: "music-engine.tsx", from: "if (!_dispOk) return pc;", to: "" },                                                                                             // the map applies to any target
  solfege: { file: "PracticeOverlay.tsx", from: 'let a = 0; for (const ch of s.slice(1)) a += SOL_ACC[ch] || 0; return (m[base] || "") + (a <= -2 ? "\\u{1d12b}" : a === -1 ? "♭" : a >= 2 ? "\\u{1d12a}" : a === 1 ? "♯" : "");', to: 'return (m[base] || "") + (s.includes("♭") ? "♭" : s.length > 1 ? "♯" : "");' },   // the sung name guesses one accidental again
  voice: { file: "use-voice-tutor.ts", from: "vmLaunch(() => { setDisplaySpelling(null); startPractice(); });", to: "vmLaunch(() => startPractice());" },             // the tutor's drill inherits the last lesson's names
  staff: { file: "OctaveStage.tsx", from: "spOfNames(notes, names) || ", to: "" },                                                                                          // the staff ignores the lesson's names
  chips: { file: "SenseiView.tsx", from: "i >= 0 && String(pc).length > 1 && Math.abs(spelledAcc(fc.names[i])) === 1 ? fc.names[i] : pc", to: "i >= 0 ? fc.names[i] : pc" },   // the weekly chips take any lesson name
  hit: { file: "music-engine.tsx", from: "const spelled = (CHORD_DEF[t.q] || CHORD_DEF.major).map((s, j) => spellLetterPc(li0 + (d - 1) + 2 * j, tonicPc + t.deg + s));", to: "const spelled = pcs.map(x => x.replace('#', '♯'));" },   // Hit Chords spelled from the sharps table
};
if (want("pure")) {
  console.log("\n=== PART A: the real engine, playSequence and the lesson text, against the oracle ===" + (MUTANT ? "  [MUTANT " + MUTANT + "]" : ""));
  const { build } = await import("esbuild");
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM('<!doctype html><html><body><div id="h"></div></body></html>', { url: "https://x.test/" });
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.localStorage = dom.window.localStorage; globalThis.sessionStorage = dom.window.sessionStorage;
  try { Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true }); } catch (e) {}
  class FakeAC { constructor() { this.currentTime = 0; this.state = "running"; this.sampleRate = 44100; this.destination = {}; } resume() {} }
  globalThis.AudioContext = dom.window.AudioContext = FakeAC;
  fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
  process.on("exit", () => fs.rmSync(TMP, { recursive: true, force: true }));
  const mut = MUTANT ? MUTANTS[MUTANT] : null;
  if (MUTANT && !mut) { console.log("unknown MUTANT " + MUTANT + " (" + Object.keys(MUTANTS).join(", ") + ")"); process.exit(2); }
  const common = { bundle: true, format: "esm", platform: "node", logLevel: "error", external: ["react", "react-dom", "react-dom/*", "react/*"],
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
    loader: { ".ts": "ts", ".tsx": "tsx" }, jsx: "automatic", define: { "import.meta.env": "{}" } };
  const entry = `export * as ME from "./music-engine"; export { useKeyboard } from "./use-keyboard"; export { PATHWAY } from "./pathway-data"; export { localPathwayLesson } from "./i18n"; export { solfegeOf } from "./PracticeOverlay"; export { TeacherStaff } from "./OctaveStage"; export { lessonNameOf } from "./SenseiView";`;
  let applied = false;
  await build({ ...common, outfile: path.join(TMP, "now.mjs"), stdin: { contents: entry, resolveDir: ROOT, loader: "js", sourcefile: "entry-lesson-spelling.js" },
    plugins: [{ name: "mutant", setup(b) {
      if (!mut) return;
      b.onLoad({ filter: new RegExp("/" + mut.file.replace(".", "\\.") + "$") }, (a) => { const src = fs.readFileSync(a.path, "utf8"); if (src.includes(mut.from)) applied = true; return { contents: src.replace(mut.from, mut.to), loader: a.path.endsWith(".tsx") ? "tsx" : "ts" }; });
    } }] });
  if (mut && !applied && mut.file !== "use-voice-tutor.ts") { console.log("the mutant did not apply (its line is not in " + mut.file + ")"); process.exit(2); }
  /* the engine as it was before this package: what was played and judged then */
  let BASE = null;
  try {
    const src = execSync(`git show ${BASE_REF}:music-engine.tsx`, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] });
    await build({ ...common, outfile: path.join(TMP, "base.mjs"), stdin: { contents: src, resolveDir: ROOT, loader: "tsx", sourcefile: "music-engine.base.tsx" } });
    BASE = await import(pathToFileURL(path.join(TMP, "base.mjs")).href);
  } catch (e) { console.log("(the engine at " + BASE_REF + " could not be read: the before/after pitch comparison is skipped, the oracle's is not)"); }
  const NOW = await import(pathToFileURL(path.join(TMP, "now.mjs")).href);
  const ME = NOW.ME, { PATHWAY, useKeyboard, localPathwayLesson, solfegeOf, TeacherStaff, lessonNameOf } = NOW;
  /* a source file as this run sees it (the mutant applied, when it is that file's): for the one wire that has no module to import */
  const srcOf = (f) => { const t = fs.readFileSync(path.join(ROOT, f), "utf8"); if (mut && mut.file === f) { if (t.includes(mut.from)) applied = true; return t.replace(mut.from, mut.to); } return t; };
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const act = React.act || (await import("react-dom/test-utils")).act;
  const H = {};
  function Harness() { H.api = useKeyboard(); return null; }
  const root = createRoot(document.getElementById("h"));
  await act(async () => { root.render(React.createElement(Harness)); });
  /* what the learner sees for one lesson: the chart's names, and Practice's names for the target as started (right hand), for each
     note alone and the run backwards (a missed-notes drill cut from it), for a restart, and after a switch to the left hand */
  async function shown(seq) {
    await act(async () => { H.api.playSequence(seq); });
    const chart = H.api.fingerChart && H.api.fingerChart.names ? H.api.fingerChart.names.slice() : null;
    await act(async () => { H.api.clearSeq(); });                       // Practice opens by silencing the demo (startPractice -> clearSeq)
    const tgt = seq.notes.slice();
    const rh = tgt.map(n => ME.dispPc(n, tgt));
    const spot = tgt.map(n => ME.dispPc(n, [n]));
    const back = tgt.slice().reverse().map(n => ME.dispPc(n, tgt.slice().reverse())).reverse();
    const again = tgt.map(n => ME.dispPc(n, tgt.slice()));
    await act(async () => { H.api.setHand("left"); });
    const chartL = H.api.fingerChart && H.api.fingerChart.names ? H.api.fingerChart.names.slice() : null;
    await act(async () => { H.api.playSequence(seq); }); await act(async () => { H.api.clearSeq(); });
    const lh = tgt.map(n => ME.dispPc(n, tgt));
    await act(async () => { H.api.setHand("right"); });
    return { chart, chartL, rh, spot, back, again, lh };
  }
  const KEYS = ME.KEYS_12.map(k => k.id);
  const st = (id) => PATHWAY.find(s => s.id === id);
  const bad = { names: [], chart: [], pitch: [], base: [], labels: [], text: [] };
  const badSol = []; let nSol = 0;
  const sameNames = (got, want) => Array.isArray(got) && got.length === want.length && got.every((g, i) => fold(g) === want[i]);
  function judge(tag, seq, want, sh, needChart) {
    for (const k of ["rh", "spot", "back", "again", "lh"]) if (!sameNames(sh[k], want)) bad.names.push(`${tag} ${k}: ${sh[k].join(" ")} (oracle ${want.join(" ")})`);
    if (needChart && (!sameNames(sh.chart, want) || !sameNames(sh.chartL, want))) bad.chart.push(`${tag}: chart ${sh.chart && sh.chart.join(" ")} / left ${sh.chartL && sh.chartL.join(" ")} (oracle ${want.join(" ")})`);
    if (seq.notes.some((n, i) => pcNote(n) !== pcName(want[i]))) bad.pitch.push(`${tag}: plays ${seq.notes.join(" ")} but the oracle names ${want.join(" ")}`);
    /* the sung name under "Play this" (the real solfegeOf of what Practice prints) names the key that is judged, in th and en */
    for (const lg of ["en", "th"]) seq.notes.forEach((n, i) => { const sung = solfegeOf(sh.rh[i], lg); nSol++; if (sungPc(sung, lg) !== pcNote(n)) badSol.push(`${tag} [${lg}]: ${sh.rh[i]} is sung "${sung}" but the key is ${n}`); });
  }

  /* cards 03 / 07 / 08: 12 keys x (12 intervals + 4 triads + 8 sevenths). App.tsx (buildStageDemoSeq): notes = transposeNotes(demo,
     semisFromC(key)), spelled = spellFromRoot(key, degrees), mode = the stage's demoMode, fingers = demoFingers. */
  let nChord = 0;
  for (const [sid, pre] of [["interval", ""], ["triad", "triad:"], ["seventh", ""]]) {
    const stage = st(sid);
    for (const t of stage.types) for (const key of KEYS) {
      const seq = { notes: ME.transposeNotes(t.demo, ME.semisFromC(key)), spelled: ME.spellFromRoot(key, t.degrees), mode: stage.demoMode, fingers: (t.demoFingers || stage.demoFingers || null), key: null, label: t.id + " " + key };
      const want = chordOracle(key, ORACLE_TYPES[pre + t.id]);
      judge(`${sid} ${t.id} in ${key}`, seq, want, await shown(seq), !!seq.fingers);
      if (BASE && !eq(BASE.transposeNotes(t.demo, BASE.semisFromC(key)), seq.notes)) bad.base.push(`${sid} ${t.id} in ${key}: ${seq.notes.join(" ")}`);
      nChord++;
    }
  }
  rec(`cards 03/07/08: ${nChord} lessons (12 keys x 12 intervals, 4 triads, 8 sevenths): every name on the chart and in Practice (right hand, left hand, a missed-notes drill, the run backwards, a restart) is the oracle's`, nChord === 288 && bad.names.length === 0 && bad.chart.length === 0, bad.names.concat(bad.chart).slice(0, 6).join("\n        "));
  rec("cards 03/07/08: what is played is the pitch the name says (oracle), and the notes are the engine's of " + BASE_REF + " note for note", bad.pitch.length === 0 && (BASE ? bad.base.length === 0 : true), bad.pitch.concat(bad.base).slice(0, 4).join("\n        "));

  /* card 09: 12 keys x 4 progressions. App.tsx: notes = progressionNotes(romans, key), spelled = progressionSpelled(romans, key) flat,
     with the octave of each letter (spelledWithOctave), mode "prog", three notes a chord. */
  bad.names = []; bad.chart = []; bad.pitch = []; bad.base = [];
  const prog = st("progression");
  let nProg = 0;
  for (const t of prog.types) for (const key of KEYS) {
    const notes = ME.progressionNotes(t.romans, key);
    const seq = { notes, spelled: ME.progressionSpelled(t.romans, key).flat().map((nm, i) => ME.spelledWithOctave(nm, notes[i])), mode: "prog", chordSizes: t.romans.map(() => 3), fingers: notes.map(() => 1), key: null, label: t.id + " " + key };
    const want = progOracle(t.romans, key).flat();
    judge(`09 ${t.symbol} in ${key}`, seq, want, await shown(seq), true);
    const lab = ME.progressionChordLabels(t.romans, key), wantLab = progLabelOracle(t.romans, key);
    if (!eq(lab.split(" · ").map(foldLabel), wantLab)) bad.labels.push(`${t.symbol} in ${key}: ${lab} (oracle ${wantLab.join(" · ")})`);
    if (BASE) {
      if (!eq(BASE.progressionNotes(t.romans, key), notes)) bad.base.push(`09 ${t.symbol} in ${key}: notes`);
      const bl = BASE.progressionChordLabels(t.romans, key).split(" · ").map(x => ME.pcIdx(x.replace(/(m|dim)$/, "")));
      if (!eq(bl, lab.split(" · ").map(x => pcName(x.replace(/(m|dim)$/, ""))))) bad.base.push(`09 ${t.symbol} in ${key}: the chord roots changed pitch`);
    }
    /* the lesson text as the learner reads it (the real localPathwayLesson, fed what buildStageDemoSeq hands it: spelled || notes) */
    const text = localPathwayLesson(prog, key, ME.KEYS_12.find(k => k.id === key).name, t, seq.spelled, "Chord Progression", "en", "major") || "";
    const line = (lbl) => ((text.split(lbl)[1] || "").split("\n")[0] || "").trim();
    const txtNames = line("Chord names: ").split(", ").map(x => { const [r, nm] = x.split(" = "); return r + "=" + foldLabel(nm || "?"); });
    const txtNotes = line("Notes: ").split(" ").filter(Boolean);
    if (!eq(txtNames, t.romans.map((r, i) => r + "=" + wantLab[i])) || !eq(txtNotes.map(fold), want) || txtNotes.some((n, i) => !/\d$/.test(n))) bad.text.push(`09 ${t.symbol} in ${key}: ${line("Notes: ")} | ${line("Chord names: ")}`);
    nProg++;
  }
  rec(`card 09: ${nProg} lessons (12 keys x 4 progressions): every name on the chart and in Practice is the oracle's (left hand, missed-notes drill, restart included)`, nProg === 48 && bad.names.length === 0 && bad.chart.length === 0, bad.names.concat(bad.chart).slice(0, 6).join("\n        "));
  rec("card 09: progressionChordLabels names every chord with its degree's letter (oracle), 48 of 48", bad.labels.length === 0, bad.labels.slice(0, 6).join("\n        "));
  rec("card 09: the lesson text (the real i18n.localPathwayLesson) prints the oracle's chord names and notes (with their octaves), 48 of 48", bad.text.length === 0, bad.text.slice(0, 4).join("\n        "));
  rec('progressionChordLabels(["I","V","vi","IV"], "F") is "F · C · Dm · B♭"', ME.progressionChordLabels(["I", "V", "vi", "IV"], "F") === "F · C · Dm · B♭", ME.progressionChordLabels(["I", "V", "vi", "IV"], "F"));
  rec('progressionChordLabels(["vi","IV","I","V"], "Eb") is "Cm · A♭ · E♭ · B♭"', ME.progressionChordLabels(["vi", "IV", "I", "V"], "Eb") === "Cm · A♭ · E♭ · B♭", ME.progressionChordLabels(["vi", "IV", "I", "V"], "Eb"));
  rec("card 09: what is played is the pitch the name says, the notes and the chord roots are " + BASE_REF + "'s", bad.pitch.length === 0 && (BASE ? bad.base.length === 0 : true), bad.pitch.concat(bad.base).slice(0, 4).join("\n        "));

  /* cards 05 / 06 (Hit Chords): 12 keys x major/minor x 2/4/8. App.tsx (learnProgression): chords = buildProgressionChords(key, quality,
     len); notes = each chord's notes + its root an octave up; spelled = each chord's spelled + its root again; mode "chord". */
  bad.names = []; bad.chart = []; bad.pitch = []; bad.base = [];
  const badSym = [];
  let nHit = 0;
  for (const quality of ["major", "minor"]) for (const len of ME.PROG_LENS) for (const key of KEYS) {
    const chords = ME.buildProgressionChords(key, quality, len);
    const notes = chords.flatMap(c => c.notes.concat([c.notes[0].replace(/4$/, "5")]));
    const seq = { notes, spelled: chords.flatMap(c => c.spelled.concat([c.spelled[0]])), mode: "chord", chordGroupSize: 4, fingers: notes.map((_, i) => [1, 3, 5, 5][i % 4]), key: null, label: `hit ${quality} ${len} ${key}`, prog: { quality, len, rootPC: SHARPS[ME.pcIdx(key)] } };
    const oc = hitOracle(key, quality, ME.PROG_PATTERNS[len][quality]);
    const want = oc.flatMap(c => c.concat([c[0]]));
    judge(`Hit Chords ${quality} ${len} in ${key}`, seq, want, await shown(seq), true);
    const wantSym = oc.map((c, i) => c[0] + { maj: "", min: "m", dim: "dim" }[HIT_DEG[quality][ME.PROG_PATTERNS[len][quality][i] - 1][1]]);
    if (!eq(chords.map(c => fold(c.symbol.replace(/(m|dim)$/, "")) + (c.symbol.match(/(m|dim)$/) || [""])[0]), wantSym)) badSym.push(`${quality} ${len} in ${key}: ${chords.map(c => c.symbol).join(" ")} (oracle ${wantSym.join(" ")})`);
    if (BASE) {
      const old = BASE.buildProgressionChords(SHARPS[ME.pcIdx(key)], quality, len);   // before: App passed the sharps name (A# for B♭)
      if (!eq(old.map(c => [c.notes, c.pcs, c.name, c.quality]), chords.map(c => [c.notes, c.pcs, c.name, c.quality]))) bad.base.push(`Hit Chords ${quality} ${len} in ${key}`);
    }
    nHit++;
  }
  rec(`cards 05/06: ${nHit} lessons (12 keys x major/minor x 2/4/8 chords): every name on the chart and in Practice is the oracle's (minor D♭/A♭ written C♯/G♯ minor)`, nHit === 72 && bad.names.length === 0 && bad.chart.length === 0, bad.names.concat(bad.chart).slice(0, 6).join("\n        "));
  rec("cards 05/06: each chord's symbol is the oracle's (B♭ major: B♭ F Gm E♭)", badSym.length === 0 && eq(ME.buildProgressionChords("Bb", "major", 4).map(c => c.symbol), ["B♭", "F", "Gm", "E♭"]), badSym.slice(0, 4).join("\n        "));
  rec("cards 05/06: what is played is the pitch the name says, and notes / pitch classes / numerals are " + BASE_REF + "'s for the same key", bad.pitch.length === 0 && (BASE ? bad.base.length === 0 : true), bad.pitch.concat(bad.base).slice(0, 4).join("\n        "));

  /* card 01 (the scale lesson, round 2's): its chart was already spelled; now Practice says the same. 12 keys x 4 scale types. */
  bad.names = []; bad.chart = []; bad.pitch = [];
  const sc = st("scale");
  let nScale = 0;
  for (const t of sc.types) for (const key of KEYS) {
    const typ = ME.SCALE_TYPES[t.scaleType], minor = t.scaleType !== "major";
    let spelled = ME.spellScale(key, typ.up, { minor }); if (typ.down) spelled = spelled.concat(ME.spellScale(key, typ.down, { minor }).slice(1));
    const notes = ME.transposeNotes(t.demo || sc.demo, ME.semisFromC(key));
    const seq = { notes, spelled, mode: "scale", fingers: notes.map(() => 1), key: null, label: t.id + " " + key };
    const tt = tonic(key, minor);
    const want = scaleOracle(key, typ.up, minor).concat(typ.down ? typ.down.map((s, i) => spellAt(tt.li + 7 - i, tt.pc + s)).slice(1) : []);   // the way down walks the letters back
    judge(`scale ${t.id} in ${key}`, seq, want, await shown(seq), true);
    nScale++;
  }
  rec(`card 01: ${nScale} scale lessons: the chart and Practice name every note as the scale is written (E♭ F G A♭ B♭ C D in E♭)`, nScale === 48 && bad.names.length === 0 && bad.chart.length === 0 && bad.pitch.length === 0, bad.names.concat(bad.chart, bad.pitch).slice(0, 6).join("\n        "));

  rec(`the sung name under "Play this" (the real solfegeOf, th and en) is the pitch of the key judged, for every note of the ${nChord + nProg + nHit + nScale} lessons above (${nSol} names; B𝄫 is "Ti𝄫", F𝄪 "Fa𝄪")`, nSol > 0 && badSol.length === 0, badSol.length + " wrong: " + badSol.slice(0, 6).join("\n        "));

  /* the leaks */
  const seqOf = (stageId, typeId, key) => { const s = st(stageId), t = s.types.find(x => x.id === typeId); return { notes: ME.transposeNotes(t.demo, ME.semisFromC(key)), spelled: ME.spellFromRoot(key, t.degrees), mode: s.demoMode, fingers: t.demoFingers || null, key: null, label: typeId + " " + key }; };
  const m2C = seqOf("interval", "m2", "C"), ebm = seqOf("triad", "minor", "Eb");
  let s1 = await shown(m2C);
  rec('m2 in C: the chart says "C · D♭" and Practice "C", "D♭" (right and left hand, the missed-notes drill)', eq(s1.chart, ["C", "D♭"]) && eq(s1.rh, ["C", "D♭"]) && eq(s1.lh, ["C", "D♭"]) && eq(s1.spot, ["C", "D♭"]), JSON.stringify(s1));
  rec("m2 in C: a wrong key the lesson does not have is named as it is (D# heard is \"D#\"), and a drill holding a pitch class the lesson lacks is in sharps", ME.dispPc("D#4", m2C.notes) === "D#" && ME.dispPc("C#4", ["C4", "C#4", "D#4"]) === "C#", ME.dispPc("D#4", m2C.notes) + " " + ME.dispPc("C#4", ["C4", "C#4", "D#4"]));
  const dim7 = await shown(seqOf("seventh", "dim7", "C"));
  rec('dim7 in C: the chart and Practice both write B𝄫 (one glyph), sung "Ti𝄫" / "ที𝄫" (the white A it judges, never "Ti♭")', eq(dim7.chart, ["C", "E♭", "G♭", "B\u{1d12b}"]) && eq(dim7.rh, ["C", "E♭", "G♭", "B\u{1d12b}"]) && solfegeOf(dim7.rh[3], "en") === "Ti\u{1d12b}" && solfegeOf(dim7.rh[3], "th") === "ที\u{1d12b}", JSON.stringify([dim7.chart, dim7.rh, solfegeOf(dim7.rh[3], "en"), solfegeOf(dim7.rh[3], "th")]));
  const m2Ab = await shown(seqOf("interval", "m2", "Ab")), augB = await shown(seqOf("triad", "aug", "B"));
  rec('m2 in A♭ says "A♭ · B𝄫" (sung "La♭", "Ti𝄫"), the augmented triad on B "B · D♯ · F𝄪" (F𝄪 sung "Fa𝄪" / "ฟา𝄪", never "Fa♯")', eq(m2Ab.rh, ["A♭", "B\u{1d12b}"]) && eq(m2Ab.rh.map(x => solfegeOf(x, "en")), ["La♭", "Ti\u{1d12b}"]) && eq(augB.rh, ["B", "D♯", "F\u{1d12a}"]) && solfegeOf(augB.rh[2], "en") === "Fa\u{1d12a}" && solfegeOf(augB.rh[2], "th") === "ฟา\u{1d12a}", JSON.stringify([m2Ab.rh, augB.rh, augB.rh.map(x => solfegeOf(x, "en"))]));
  await shown(ebm);
  await act(async () => { H.api.playSequence({ notes: ["C4", "D#4", "G4"], mode: "seq", fingers: null, key: null, label: "from the chat" }); }); await act(async () => { H.api.clearSeq(); });
  rec("no leak: a sequence played after the E♭ minor lesson without a spelling of its own (the chat's) is named in sharps and its chart has no names", ME.dispPc("D#4", ["C4", "D#4", "G4"]) === "D#" && ME.displaySpelling() === null && !(H.api.fingerChart && H.api.fingerChart.names), ME.dispPc("D#4", ["C4", "D#4", "G4"]));
  const dMaj = sc.types.find(x => x.id === "major");
  await shown(ebm);
  const dScale = { notes: ME.transposeNotes(dMaj.demo, ME.semisFromC("D")), spelled: ME.spellScale("D", ME.SCALE_TYPES.major.up), mode: "scale", fingers: [1, 2, 3, 1, 2, 3, 4, 5], key: null, label: "D major" };
  const dShown = await shown(dScale);
  rec("no leak: D major after the E♭ minor triad writes F♯ and C♯ (its own), not the triad's G♭", eq(dShown.rh, ["D", "E", "F♯", "G", "A", "B", "C♯", "D"]) && eq(dShown.chart, ["D", "E", "F♯", "G", "A", "B", "C♯", "D"]), JSON.stringify(dShown.rh));
  /* a scale lesson of card 01 as App puts it together (buildStageDemoSeq): played notes from transposeNotes, printed names from spellScale */
  const scaleSeq = (typeId, key) => { const t = sc.types.find(x => x.id === typeId), typ = ME.SCALE_TYPES[t.scaleType], minor = t.scaleType !== "major";
    let spelled = ME.spellScale(key, typ.up, { minor }); if (typ.down) spelled = spelled.concat(ME.spellScale(key, typ.down, { minor }).slice(1));
    const notes = ME.transposeNotes(t.demo || sc.demo, ME.semisFromC(key)); return { notes, spelled, mode: "scale", fingers: notes.map(() => 1), key: null, label: typeId + " " + key }; };

  /* the Voice Tutor's own drill ([practice: B4 C#5 D#5]) right after the E♭ natural minor scale (whose names are B→C♭, C#→D♭, D#→E♭).
     use-voice-tutor.ts sets lastSeq and opens Practice without playSequence, so its [practice:] branch has to clear the lesson's names
     itself. That hook cannot be run here (it needs the whole app): the branch is read from its source, the engine does the rest. */
  await shown(scaleSeq("natural_minor", "Eb"));
  const tutor = ["B4", "C#5", "D#5"], inherited = tutor.map(n => ME.dispPc(n, tutor)).join(" ");
  const branch = (srcOf("use-voice-tutor.ts").split('s.type === "practice"')[1] || "").split("\n")[0];
  if (mut && mut.file === "use-voice-tutor.ts" && !applied) { console.log("the mutant did not apply (its line is not in " + mut.file + ")"); process.exit(2); }
  const clears = /setDisplaySpelling\(null\);\s*startPractice\(\)/.test(branch);
  if (clears) ME.setDisplaySpelling(null);   // what that branch does just before its startPractice()
  const vtNames = tutor.map(n => ME.dispPc(n, tutor)).join(" ");
  rec('no leak: the Voice Tutor\'s [practice: B4 C#5 D#5] after the E♭ minor scale is drilled as "B C# D#" (its branch clears the names; left alone they would read "C♭ D♭ E♭")', inherited === "C♭ D♭ E♭" && clears && vtNames === "B C# D#", `inherited ${inherited} · branch clears ${clears} · shown ${vtNames}`);

  /* the Teacher page's staff (the real TeacherStaff, rendered) writes what the chart beside it writes. Melodic minor runs 15 notes (up, then
     the natural way down), which the scale speller does not know: before, the chart said E♭ / A♭ / B♭ and the staff D♯ / G♯ / A♯. */
  const staffAcc = async (seq, withNames, litIdx) => {
    const div = document.createElement("div"); document.body.appendChild(div); const r = createRoot(div);
    const sp = ME.lessonSpelling(seq.notes, seq.spelled);
    await act(async () => { r.render(React.createElement(TeacherStaff, { notes: seq.notes.map(note => ({ note })), litNote: litIdx == null ? null : seq.notes[litIdx], names: withNames && sp ? sp.names : null })); });
    const acc = [...div.querySelectorAll("svg text")].map(t => t.textContent).filter(x => /^(♯|♭|x|♭♭)$/.test(x));
    await act(async () => { r.unmount(); }); div.remove(); return acc;
  };
  const cMel = scaleSeq("melodic_minor", "C"), ebMel = scaleSeq("melodic_minor", "Eb");
  const st1 = await staffAcc(cMel, true, null), st2 = await staffAcc(cMel, true, 8), st3 = await staffAcc(ebMel, true, null), st0 = await staffAcc(cMel, false, 8);
  rec('the Teacher staff writes melodic minor as the chart does: C melodic minor up "♭" (E♭), its way down "♭ ♭ ♭" (B♭ A♭ E♭), E♭ melodic minor up five ♭ and no ♯ (the staff without the names would write ♯)', eq(st1, ["♭"]) && eq(st2, ["♭", "♭", "♭"]) && eq(st3, ["♭", "♭", "♭", "♭", "♭"]) && eq(st0, ["♯", "♯", "♯"]), JSON.stringify({ up: st1, down: st2, eb: st3, without: st0 }));

  /* the "missed most this week" chips (the real SenseiView.lessonNameOf): a week of misses from every drill, renamed by the lesson on the keys
     only where that is a plain flat / sharp name for a black key. A white key keeps its letter. */
  const fcOf = (seq) => { const sp = ME.lessonSpelling(seq.notes, seq.spelled); return { notes: seq.notes.map(note => ({ note })), names: sp ? sp.names : null }; };
  const fcFs = fcOf(scaleSeq("major", "F#")), fcEbm = fcOf(scaleSeq("natural_minor", "Eb")), fcGsh = fcOf(scaleSeq("harmonic_minor", "Ab")), fcDim7 = fcOf(seqOf("seventh", "dim7", "C")), fcDim7Db = fcOf(seqOf("seventh", "dim7", "Db"));
  const chipsSeen = [lessonNameOf(fcFs, "F"), lessonNameOf(fcFs, "F#"), lessonNameOf(fcEbm, "B"), lessonNameOf(fcEbm, "C#"), lessonNameOf(fcEbm, "D#"), lessonNameOf(fcGsh, "G"), lessonNameOf(fcDim7, "A"), lessonNameOf(fcDim7, "D#"), lessonNameOf(fcEbm, "E"), lessonNameOf(fcDim7Db, "A#"), lessonNameOf(fcDim7Db, "C#")];
  rec('the weekly miss chips: F stays F under F♯ major (never E♯), B stays B and C# reads D♭ under E♭ minor, G stays G under G♯ harmonic minor (never F𝄪), A stays A under dim7 in C (never B𝄫), A# stays A# under dim7 in D♭ (never C𝄫)', eq(chipsSeen, ["F", "F♯", "B", "D♭", "E♭", "G", "A", "E♭", "E", "A#", "D♭"]), chipsSeen.join(" "));

  /* the octave page sets its own map (with its old sig / n, now ignored): two octaves, the left hand an octave lower, a cut of it */
  ME.setDisplaySpelling({ sig: "D#4,F4,G4,G#4,A#4,C5,D5,D#5", n: 8, map: { "D#": "E♭", F: "F", G: "G", "G#": "A♭", "A#": "B♭", C: "C", D: "D" } });
  const two = ME.transposeNotes(["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5", "B5", "C6"], 3);
  rec("the octave page's own spelling still applies: two octaves of E♭ major, the same an octave lower, and a few of its notes, say E♭ / A♭", ME.dispPc("D#5", two) === "E♭" && ME.dispPc("D#3", two.map(n => n.replace(/\d$/, d => String(+d - 1)))) === "E♭" && ME.dispPc("G#4", ["G#4", "D#5"]) === "A♭", [ME.dispPc("D#5", two), ME.dispPc("G#4", ["G#4", "D#5"])].join(" "));
  await act(async () => { H.api.playSequence({ notes: ["C4", "C#4"], spelled: ["C", "C♯♯"], mode: "chord", fingers: [1, 2], key: null, label: "bad" }); }); await act(async () => { H.api.clearSeq(); });
  rec("a spelling whose pitch is not the note's is refused: no names on the chart, Practice in sharps", ME.lessonSpelling(["C4", "C#4"], ["C", "C♯♯"]) === null && ME.dispPc("C#4", ["C4", "C#4"]) === "C#" && !(H.api.fingerChart && H.api.fingerChart.names), ME.dispPc("C#4", ["C4", "C#4"]));
  rec("spelledWithOctave: the octave belongs to the letter (C♭ over B4 is C♭5, E♯ over F4 is E♯4, B♭ over A#4 is B♭4)", ME.spelledWithOctave("C♭", "B4") === "C♭5" && ME.spelledWithOctave("E♯", "F4") === "E♯4" && ME.spelledWithOctave("B♭", "A#4") === "B♭4");
  await act(async () => { root.unmount(); });
}

/* ═══════════════ PART B: the built app, as a fresh guest ═══════════════ */
const BROWSER = ["interval", "chords", "hit", "double"].filter(want);
if (BROWSER.length) {
  console.log("\n=== PART B: headless Chromium on dist/, a fresh guest ===");
  let pwm = null;
  try { pwm = await import("playwright"); } catch (e) {
    try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); } catch (e2) { pwm = null; }
  }
  const DIST = path.resolve(process.env.DIST || path.join(ROOT, "dist"));
  const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
  let browser = null;
  if (pwm && fs.existsSync(path.join(DIST, "index.html"))) {
    const pw = pwm.chromium ? pwm : pwm.default;
    try { browser = await pw.chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: ["--autoplay-policy=no-user-gesture-required"] }); } catch (e) { browser = null; }
  }
  if (!browser) {
    console.log("\nthis check did NOT run: " + (!pwm ? "Playwright is not installed" : !fs.existsSync(path.join(DIST, "index.html")) ? "dist/index.html is missing (npm run build first)" : "Chromium could not be started"));
    console.log(pass + " PASS, " + fail + " FAIL (PART A only)");
    process.exit(1);
  }
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".mp3": "audio/mpeg" };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split("?")[0]);
    let fp = path.join(DIST, u === "/" ? "/index.html" : u);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
    if (!fp.startsWith(DIST) || !fs.existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const BASE = `http://127.0.0.1:${server.address().port}/`;
  /* a fresh guest: no profile, no progress, nothing lifted. Seeded: only the language this "device" chose (as smoke-guest-trial does) */
  async function guest(lang) {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
    await ctx.addInitScript(({ lang }) => {
      if (!localStorage.getItem("tg_guest_profile")) localStorage.setItem("tg_guest_profile", JSON.stringify({ lang }));
      try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
      try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
    }, { lang });
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
    await p.goto(BASE, { waitUntil: "load" }); await p.waitForSelector(".hdr", { timeout: 45000 }); await p.waitForTimeout(2200);
    return { ctx, p, errs, lang };
  }
  const OUT = process.env.OUT || null;
  const shot = async (s, name) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await s.p.screenshot({ path: path.join(OUT, `spelling-${name}-${s.lang}.png`) }).catch(() => {}); } };
  const pageOf = (p) => p.evaluate(() => sessionStorage.getItem("tiga_page"));
  const txt = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); return e ? (e.innerText || "").replace(/\s+/g, " ").trim() : null; }, sel);
  const chips = (p) => p.$$eval(".practiceov .practicechips .pchip", es => es.map(e => (e.textContent || "").trim()));
  /* what drops over a page on its own (a badge celebration, a tip) is closed the way a learner closes it */
  async function settle(p) {
    for (let i = 0; i < 6; i++) {
      const did = await p.evaluate(() => { const x = document.querySelector(".atpopup .atpopup-x") || document.querySelector(".lvup"); if (x) { x.click(); return true; } return false; });
      if (!did) break; await p.waitForTimeout(350);
    }
  }
  async function tap(p, sel) { for (let i = 0; i < 5; i++) { await settle(p); try { await p.click(sel, { timeout: 2500 }); return; } catch (e) { await p.waitForTimeout(500); } } throw new Error("could not tap " + sel); }
  const press = (p, sel) => p.evaluate((sel) => { const k = document.querySelector(sel); if (!k) return false; for (const t of ["pointerdown", "pointerup"]) k.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 3, pressure: 0.5 })); return true; }, sel);
  /* the type tile whose first line is this symbol, and the key tile named so */
  const pickType = (p, sym) => p.evaluate((sym) => { const b = [...document.querySelectorAll(".keypanel button")].find(x => (x.innerText || "").split("\n")[0].trim() === sym); if (b) b.click(); return !!b; }, sym);
  const pickKey = (p, name) => p.evaluate((name) => { const b = [...document.querySelectorAll(".keygrid .keybtn")].find(x => (x.innerText || "").split("\n").map(t => t.trim()).includes(name)); if (b) b.click(); return !!b; }, name);
  async function openLesson(p, card, sym, key) {
    await settle(p);
    if ((await pageOf(p)) !== "pathway") { await tap(p, ".senseiback"); await p.waitForTimeout(900); await settle(p); }
    const open = await p.evaluate((card) => { const c = document.querySelector(card); return !!(c && c.classList.contains("active")); }, card);
    if (!open) { await tap(p, card); await p.waitForTimeout(600); }
    if (sym && (await p.$$(".keygrid .keybtn")).length === 0) { if (!(await pickType(p, sym))) throw new Error("no type tile " + sym); await p.waitForTimeout(400); }
    else if (sym) {   // the panel may still show the last type's keys: go back to the types and pick this one
      const head = await txt(p, ".keypanel-head");
      await p.evaluate(() => { const b = [...document.querySelectorAll(".keypanel button")].find(x => /←/.test(x.textContent || "")); if (b) b.click(); });
      await p.waitForTimeout(350);
      if (!(await pickType(p, sym))) throw new Error("no type tile " + sym + " (" + head + ")");
      await p.waitForTimeout(400);
    }
    if (!(await pickKey(p, key))) throw new Error("no key tile " + key);
    await p.waitForTimeout(1800); await settle(p);
    await p.waitForSelector(".nowcard-go", { timeout: 10000 });
  }
  const practice = async (p) => { await tap(p, ".nowcard-go"); await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(700); await settle(p); };
  const closePractice = async (p) => { await settle(p); const b = await p.$(".practiceov .cbtn"); if (b) await b.click().catch(() => {}); await p.waitForTimeout(600); await settle(p); };
  const SOL = { th: "เร♭", en: "Re♭" };
  const BB = "B\u{1d12b}", SOLBB = { th: "ที\u{1d12b}", en: "Ti\u{1d12b}" }, SOLB1 = { th: "ที♭", en: "Ti♭" };
  const NO_SHARP = (s, re) => !re.test(String(s || ""));

  for (const lang of LANGS) {
    /* ── card 03, m2 in C: chart, Practice, the sung name, a missed note and its drill, the left hand ── */
    if (want("interval")) {
      const s = await guest(lang), p = s.p;
      try {
        await openLesson(p, "#pcard-interval", "m2", "C");
        rec(`[${lang}] m2 in C opens on the Teacher page`, (await pageOf(p)) === "sensei");
        const chart = await txt(p, ".fchart-notes span");
        rec(`[${lang}] m2 in C: the finger chart says "C · D♭"`, chart === "C · D♭", chart);
        rec(`[${lang}] m2 in C: the lesson text says D♭ too`, /D♭/.test(await txt(p, ".msgs") || ""));
        await shot(s, "m2-teacher");
        await practice(p);
        const c1 = await chips(p);
        rec(`[${lang}] m2 in C, Practice: the chips say "C", "D♭"`, eq(c1, ["C", "D♭"]), c1.join(" "));
        await press(p, ".practiceov .pk.lit"); await p.waitForTimeout(500);
        const tgt = await txt(p, ".practiceov .practicenow-note.target"), sol = await txt(p, ".practiceov .practicenow-sol");
        rec(`[${lang}] m2 in C, Practice: after the C, "Play this" says D♭ and the sung name ${SOL[lang] || "Re♭"}`, tgt === "D♭" && sol === (SOL[lang] || "Re♭"), `${tgt} / ${sol}`);
        await shot(s, "m2-practice");
        await closePractice(p);
        // the left hand: the Teacher page's hand switch, then Practice
        await tap(p, ".nowcard .handbtn"); await p.waitForTimeout(500);
        const chartL = await txt(p, ".fchart-notes span");
        await practice(p);
        const c3 = await chips(p);
        await press(p, ".practiceov .pk.lit"); await p.waitForTimeout(500);
        const t3 = await txt(p, ".practiceov .practicenow-note.target"), sol3 = await txt(p, ".practiceov .practicenow-sol");
        rec(`[${lang}] m2 in C, left hand: the chart "C · D♭", the chips "C", "D♭", "Play this" D♭ ${SOL[lang] || "Re♭"}`, chartL === "C · D♭" && eq(c3, ["C", "D♭"]) && t3 === "D♭" && sol3 === (SOL[lang] || "Re♭"), `${chartL} | ${c3.join(" ")} | ${t3} ${sol3}`);
        await shot(s, "m2-left");
        // a wrong key on the D♭ (the white D), then the D♭: the round ends with that note missed
        const wrong = await p.evaluate(() => { const k = [...document.querySelectorAll(".practiceov .pk.w")].find(x => !x.classList.contains("lit") && (x.querySelector(".kn") || {}).textContent === "D"); if (!k) return false; for (const t of ["pointerdown", "pointerup"]) k.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 4, pressure: 0.5 })); return true; });
        await p.waitForTimeout(500);
        await press(p, ".practiceov .pk.lit"); await p.waitForTimeout(1500); await settle(p);
        await p.waitForSelector('.practiceov [data-prgo="spot"]', { timeout: 8000 });
        const missed = await p.$$eval(".practiceov .pchip--miss", es => es.map(e => (e.textContent || "").trim()));
        rec(`[${lang}] m2 in C: the result lists the missed note as D♭`, wrong && missed.length >= 1 && missed.every(x => x === "D♭"), `wrong key ${wrong} · ${missed.join(" ")}`);
        await tap(p, '.practiceov [data-prgo="spot"]'); await p.waitForTimeout(900); await settle(p);
        const c2 = await chips(p), t2 = await txt(p, ".practiceov .practicenow-note.target");
        rec(`[${lang}] m2 in C: the missed-notes drill still says D♭ (chips ${c2.join(" ")}, "Play this" ${t2})`, c2.length >= 1 && c2.includes("D♭") && c2.every(x => !/[#♯]/.test(x)) && !/[#♯]/.test(t2 || ""), `${c2.join(" ")} / ${t2}`);
        await shot(s, "m2-spot");
        await closePractice(p);
        rec(`[${lang}] interval flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] interval flow ran to the end`, false, String(e && e.message || e).slice(0, 300)); await shot(s, "interval-FAILED"); }
      await s.ctx.close();
    }

    /* ── card 03 m3 in F, card 07 E♭ minor triad, then card 01 E♭ major and card 04's E♭ major drill ── */
    if (want("chords")) {
      const s = await guest(lang), p = s.p;
      try {
        await openLesson(p, "#pcard-interval", "m3", "F");
        const chart = await txt(p, ".fchart-notes span");
        await practice(p);
        const c1 = await chips(p);
        rec(`[${lang}] m3 in F: the chart "F · A♭" and Practice "F", "A♭"`, chart === "F · A♭" && eq(c1, ["F", "A♭"]), `${chart} | ${c1.join(" ")}`);
        await closePractice(p);
        await openLesson(p, "#pcard-triad", "m", "E♭");
        const page = await txt(p, ".sensei-scroll"), chart2 = await txt(p, ".fchart-notes span");
        rec(`[${lang}] E♭ minor triad: the chart says "E♭ · G♭ · B♭" and nothing on the Teacher page says D# / D♯`, chart2 === "E♭ · G♭ · B♭" && NO_SHARP(page, /D#|D♯/), chart2 + " | " + (page || "").match(/.{0,30}D[#♯].{0,30}/));
        await shot(s, "ebm-teacher");
        await practice(p);
        const pr = await txt(p, ".practiceov"), c2 = await chips(p);
        rec(`[${lang}] E♭ minor triad, Practice: the chips say "E♭", "G♭", "B♭" and nothing says D# / D♯`, eq(c2, ["E♭", "G♭", "B♭"]) && NO_SHARP(pr, /D#|D♯/), c2.join(" ") + " | " + (pr || "").match(/.{0,30}D[#♯].{0,30}/));
        await shot(s, "ebm-practice");
        await closePractice(p);
        // card 01, the scale lesson: E♭ major through the fold ("Choose another scale")
        await tap(p, ".senseiback"); await p.waitForTimeout(900); await settle(p);
        await tap(p, "#pcard-scale"); await p.waitForSelector("[data-scale-more], .keygrid", { timeout: 8000 }); await p.waitForTimeout(400);
        if (await p.$("[data-scale-more]")) { await tap(p, "[data-scale-more]"); await p.waitForTimeout(450); }
        if (!(await pickKey(p, "E♭"))) throw new Error("no key tile E♭ on card 01");
        await p.waitForTimeout(1900); await settle(p); await p.waitForSelector(".nowcard-go", { timeout: 10000 });
        const chart3 = await txt(p, ".fchart-notes span");
        rec(`[${lang}] card 01 E♭ major afterwards: its own chart "E♭ · F · G · A♭ · B♭ · C · D · E♭"`, chart3 === "E♭ · F · G · A♭ · B♭ · C · D · E♭", chart3);
        await practice(p);
        const c3 = await chips(p);
        rec(`[${lang}] card 01 E♭ major, Practice: up and back as E♭ F G A♭ B♭ C D E♭ D C B♭ A♭ G F E♭, no sharp`, eq(c3, ["E♭", "F", "G", "A♭", "B♭", "C", "D", "E♭", "D", "C", "B♭", "A♭", "G", "F", "E♭"]), c3.join(" "));
        await shot(s, "eb-scale-practice");
        await closePractice(p);
        // card 04: the Play Along drill list, E♭ major (its title and ready screen; nothing is started, no use is spent)
        await tap(p, ".senseiback"); await p.waitForTimeout(900); await settle(p);
        const doors = await p.$$(".pcard.pcard-play");
        await doors[1].click(); await p.waitForTimeout(1300); await settle(p);
        await p.waitForSelector('.drillcard[data-drill="sc_major_D#"]', { timeout: 8000 });
        const card = await txt(p, '.drillcard[data-drill="sc_major_D#"]');
        // the list is long: bring the card into view and tap it as a finger does (a tip may drop over the list a moment after it opens)
        await p.evaluate(() => { const c = document.querySelector('.drillcard[data-drill="sc_major_D#"]'); if (c) c.scrollIntoView({ block: "center" }); });
        await p.waitForTimeout(500); await settle(p);
        await p.evaluate(() => { const c = document.querySelector('.drillcard[data-drill="sc_major_D#"]'); if (c) c.click(); });
        await p.waitForSelector(".songready", { timeout: 8000 }); await p.waitForTimeout(700);
        const ready = await txt(p, ".songov");   // the play screen: its title bar and the ready screen (a first-time player's intro card in its place)
        rec(`[${lang}] card 04 E♭ major afterwards: the drill card and its play screen say E♭, never D# / D♯`, /E♭/.test(card || "") && /E♭/.test(ready || "") && NO_SHARP(card, /D#|D♯/) && NO_SHARP(ready, /D#|D♯/), `${card} | ${(ready || "").slice(0, 80)}`);
        await shot(s, "eb-drill-ready");
        rec(`[${lang}] chords flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] chords flow ran to the end`, false, String(e && e.message || e).slice(0, 300)); await shot(s, "chords-FAILED"); }
      await s.ctx.close();
    }

    /* ── card 05 in B♭, then card 09 in F and in E♭ ── */
    if (want("hit")) {
      const s = await guest(lang), p = s.p;
      try {
        await settle(p);
        await tap(p, "#pcard-play-chords-major"); await p.waitForTimeout(600);
        if (!(await pickKey(p, "B♭"))) throw new Error("no key tile B♭ on card 05");
        await p.waitForTimeout(1900); await settle(p); await p.waitForSelector(".nowcard-go", { timeout: 10000 });
        const page = await txt(p, ".sensei-scroll"), chart = await txt(p, ".fchart-notes span"), msgs = await txt(p, ".msgs");
        rec(`[${lang}] Hit Chords B♭: the lesson is titled with "B♭" and nothing on the Teacher page says A# / A♯`, /· B♭ ·/.test(msgs || "") && NO_SHARP(page, /A#|A♯/), (page || "").match(/.{0,40}A[#♯].{0,30}/) + " | " + (msgs || "").slice(0, 60));
        rec(`[${lang}] Hit Chords B♭: the text names IV as E♭4 G4 B♭4, the chart starts "B♭ · D · F · B♭ · F"`, /IV \(E♭4 G4 B♭4\)/.test(msgs || "") && /^B♭ · D · F · B♭ · F · A · C · F/.test(chart || ""), `${chart}`);
        await shot(s, "hit-teacher");
        await practice(p);
        const pr = await txt(p, ".practiceov"), c1 = await chips(p);
        rec(`[${lang}] Hit Chords B♭, Practice: the chips name B♭ and E♭ and nothing says A# / A♯ / D# / D♯`, c1.includes("B♭") && c1.includes("E♭") && c1.every(x => !/[#♯]/.test(x)) && NO_SHARP(pr, /A#|A♯|D#|D♯/), c1.join(" "));
        await shot(s, "hit-practice");
        await closePractice(p);
        await openLesson(p, "#pcard-progression", "I V vi IV", "F");
        const m9 = await txt(p, ".msgs"), ch9 = await txt(p, ".fchart-notes span");
        rec(`[${lang}] card 09 in F: "IV = B♭", the chart names B♭, and no A# / A♯`, /IV = B♭/.test(m9 || "") && /B♭/.test(ch9 || "") && NO_SHARP(m9, /A#|A♯/) && NO_SHARP(ch9, /A#|A♯/), (m9 || "").match(/.{0,60}IV = .{0,10}/) + " | " + ch9);
        await shot(s, "prog-f");
        await openLesson(p, "#pcard-progression", "I V vi IV", "E♭");
        const m10 = await txt(p, ".msgs");
        const last = (m10 || "").split("🧭").pop();
        rec(`[${lang}] card 09 in E♭: "I = E♭", "IV = A♭", and no G# / D# / A#`, /I = E♭/.test(last) && /IV = A♭/.test(last) && NO_SHARP(last, /G#|D#|A#|G♯|D♯|A♯/), last.match(/I = .{0,40}/));
        await shot(s, "prog-eb");
        rec(`[${lang}] hit flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] hit flow ran to the end`, false, String(e && e.message || e).slice(0, 300)); await shot(s, "hit-FAILED"); }
      await s.ctx.close();
    }

    /* ── double accidentals and the octave page: card 03 m2 in A♭ and card 08 dim7 in C (B𝄫 is the white A: its sung name must say so),
          then card 07 E♭ minor triad played over two octaves from the Teacher page's tools (the octave page has no spelling of its own
          for a chord, so the lesson's stays). Three lessons: the guest's three free starts. ── */
    if (want("double")) {
      const s = await guest(lang), p = s.p;
      try {
        await openLesson(p, "#pcard-interval", "m2", "A♭");
        const ch1 = await txt(p, ".fchart-notes span");
        await practice(p);
        const c1 = await chips(p);
        await press(p, ".practiceov .pk.lit"); await p.waitForTimeout(500);
        const t1 = await txt(p, ".practiceov .practicenow-note.target"), s1 = await txt(p, ".practiceov .practicenow-sol");
        rec(`[${lang}] m2 in A♭: the chart "A♭ · B𝄫", the chips "A♭", "B𝄫", "Play this" B𝄫 sung ${SOLBB[lang]} (the white A it judges, not ${SOLB1[lang]})`, ch1 === "A♭ · " + BB && eq(c1, ["A♭", BB]) && t1 === BB && s1 === SOLBB[lang], `${ch1} | ${c1.join(" ")} | ${t1} ${s1}`);
        await shot(s, "m2-ab-practice");
        await closePractice(p);
        await openLesson(p, "#pcard-seventh", "°7", "C");
        const ch2 = await txt(p, ".fchart-notes span");
        await practice(p);
        const c2 = await chips(p);
        for (let i = 0; i < 3; i++) { await press(p, ".practiceov .pk.lit"); await p.waitForTimeout(450); }
        const t2 = await txt(p, ".practiceov .practicenow-note.target"), s2 = await txt(p, ".practiceov .practicenow-sol");
        rec(`[${lang}] dim7 in C: the chart and the chips "C · E♭ · G♭ · B𝄫", and after C E♭ G♭ "Play this" B𝄫 sung ${SOLBB[lang]}`, ch2 === "C · E♭ · G♭ · " + BB && eq(c2, ["C", "E♭", "G♭", BB]) && t2 === BB && s2 === SOLBB[lang], `${ch2} | ${c2.join(" ")} | ${t2} ${s2}`);
        await shot(s, "dim7-practice");
        await closePractice(p);
        await openLesson(p, "#pcard-triad", "m", "E♭");
        if (await p.$("[data-more-tools]")) { await tap(p, "[data-more-tools]"); await p.waitForTimeout(400); }
        await p.selectOption(".octsel select", "2"); await p.waitForTimeout(900); await settle(p);
        await p.waitForSelector(".ost-prac", { timeout: 8000 });
        await shot(s, "ebm-octave-stage");
        /* the octave page's own staff writes the triad as the lesson does (it has no scale of its own to spell it by): flats, never a sharp */
        const ostAcc = await p.$$eval(".ost .ost-staff text", ts => ts.map(t => (t.textContent || "").trim()).filter(x => /^(♯|♭|x|♭♭)$/.test(x)));
        rec(`[${lang}] E♭ minor triad over two octaves: the octave page's staff writes E♭ G♭ B♭ (only ♭), never D♯ F♯ A♯`, ostAcc.length >= 6 && ostAcc.every(x => x === "♭"), ostAcc.join(" "));
        await p.evaluate(() => { const b = document.querySelector(".ost-prac"); if (b) b.click(); });
        await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(700); await settle(p);
        const c3 = await chips(p), pr3 = await txt(p, ".practiceov");
        await press(p, ".practiceov .pk.lit"); await p.waitForTimeout(500);
        const t3 = await txt(p, ".practiceov .practicenow-note.target"), s3 = await txt(p, ".practiceov .practicenow-sol");
        const SOLG = { th: "ซอล♭", en: "Sol♭" };
        rec(`[${lang}] E♭ minor triad over two octaves (the octave page's Practice): every chip is E♭ / G♭ / B♭, "Play this" G♭ sung ${SOLG[lang]}, nothing says D# / F# / A#`, c3.length >= 6 && c3.every(x => ["E♭", "G♭", "B♭"].includes(x)) && t3 === "G♭" && s3 === SOLG[lang] && NO_SHARP(pr3, /[DFA][#♯]/), `${c3.join(" ")} | ${t3} ${s3} | ${(pr3 || "").match(/.{0,30}[DFA][#♯].{0,30}/)}`);
        await shot(s, "ebm-octave-practice");
        await closePractice(p);
        rec(`[${lang}] double flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] double flow ran to the end`, false, String(e && e.message || e).slice(0, 300)); await shot(s, "double-FAILED"); }
      await s.ctx.close();
    }
  }
  await browser.close(); server.close();
}

console.log(`\n${pass} PASS, ${fail} FAIL${MUTANT ? "  (MUTANT " + MUTANT + ": a FAIL here is the expected outcome)" : ""}`);
process.exit(fail ? 1 : 0);
