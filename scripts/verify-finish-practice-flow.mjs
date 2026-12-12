/* Regression test for the 2026-09-21 crash report:
   "หน้าสรุปผลหลังฝึก Scale มันขึ้น error" + "ครู TIGA พูดว่า" rendering wrong.

   Root cause: runTeachingLoopForPractice() returned a raw Promise (runOnce()
   is async), so finishPractice() read .response off the Promise → undefined
   → tigaTip was null on EVERY result, and the async restructure had to keep
   the result reveal safe when the drill is finished mid-render.

   This test transpiles the REAL use-practice-mode.ts hook (esbuild, no
   hand-mirrored copies — repo convention) and drives a complete G-major
   scale drill to its result screen, then asserts:
     1. finishPractice() does not throw (the old code threw nothing but
        silently dropped the verdict; the async restructure must not throw),
     2. practiceResult carries a real tigaTip with text + strategy,
     3. PracticeOverlay renders that verdict markup ("TIGA Model วิเคราะห์"),
     4. the result screen still shows score/streak (result not blank),
     5. the loop works for a guest too (aiLoading false, no network call).

   Scale journey, round 2 (2026-12-11), sections 6 to 15 at the end, on the same real hook, the real PracticeOverlay
   (with the real Piano), the real scale-progress.ts / scale-progress-store.ts and the real fingering tables:
     - a "play again" round is recorded and gets a result, and the session's own reward is paid once per startPractice
     - the melodic-minor lesson is its 15 notes (not 29) with all its fingers, for both hands and after a hand switch
     - lights off: restartPractice({ guide }), nothing shown until the first miss on a note, the result table of the spec
     - a full scale round of the scale card writes the marks; a missed-notes drill, an octave run and a chord drill do not
     - the first-time reward of a mark (owner decision 1): 10 / 20 / 40 coins and EXP, once ever, never without the mark
     - a guest's scale session (owner decision 3): what the hook tells guestStart for each kind of start
     - the usage rows of kind "scale"
   Section 16 (after the two reviews of 2026-12-12): ☀️ only from a lights-off round started cold (no lit round or
   demo of that scale in the half hour before it), one move of the Pathway review schedule and of the tutor's memory
   per startPractice, no mark from a round whose hand was switched after its first note, the reward line states what
   was really credited (an admin-run event multiplies it), the scale CSS before the right-to-left block.
   What it cannot see: a real phone, a real piano through the microphone, and PianoApp's own guestStart (the browser
   smoke scripts/smoke-guest-trial.mjs plays that part in Chromium).
   Network: the real teaching-loop modules READ the public app_settings table when a network is there (a GET, as the
   app does for a signed-out learner); nothing is written anywhere, and the run is the same with the network closed.
*/
import { execSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert";

const OUT = "node_modules/.tmp-finish-practice";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

/* Stub the heavy App.tsx imports (gamification side) — the hook expects a
   handful of plain functions; provide recording doubles. */
writeFileSync(`${OUT}/app-stubs.js`, `
export const EARN = { practice: 20 };
export function takeEarn() { return true; }
export function logPractice() { const r = globalThis.__rec; if (r) r.logPractice += 1; }
export function scoreDynamics(v) { return v && v.length ? { ok: 1, miss: 0 } : null; }
export function pathDoneSet() { return new Set(); }
export function markPathDone() {}
/* the Pathway review schedule: recorded, and written the way App.tsx writes it (SM-2-lite: the interval grows x2.5 at 90%+ on every call) */
export function pathAccMap() { try { return JSON.parse(localStorage.getItem("tg_path_acc") || "{}") || {}; } catch (e) { return {}; } }
export function markPathAccuracy(id, accuracy) {
  const r = globalThis.__rec; if (r && r.sched) r.sched.push([id, accuracy]);
  const m = pathAccMap(), prev = m[id] || null;
  const factor = accuracy >= 90 ? 2.5 : accuracy >= 75 ? 2 : accuracy >= 50 ? 1.3 : 0.5;
  const interval = accuracy < 50 ? 1 : Math.min(60, Math.max(1, Math.round(((prev && prev.interval) || 1) * factor)));
  m[id] = { best: Math.max(accuracy, prev ? prev.best : 0), last: accuracy, lastAt: Date.now(), interval, nextDue: Date.now() + interval * 86400000 };
  localStorage.setItem("tg_path_acc", JSON.stringify(m));
}
export function getCoins() { try { return +(localStorage.getItem("tg_coins") || 0); } catch (e) { return 0; } }
export function pathTier(a) { return a >= 90 ? "gold" : a >= 75 ? "silver" : a >= 70 ? "bronze" : null; }
export const PATH_PASS_ACCURACY = 70;
export function bossDoneSet() { return new Set(); }
export function markBossDone() {}
export const BOSS_PASS_ACCURACY = 70;
export function getDueReviews() { return { stages: [], practice: [], total: 0 }; }
export function bumpMemoryStreak() { return { bumped: false, count: 0, tierUp: false }; }
`);

/* Transpile the hook: rewrite its relative sibling imports to in-tree stubs
   before esbuild runs (esbuild aliases must be bare package names, and
   relative paths can't be aliased — so patch the source text).
   web.js + PracticeOverlay get the same treatment: web.js bundles its whole
   tigamodel tree standalone (with a stubbed ../supabase-client sibling), and
   PracticeOverlay's import is rewritten to that copy. */
import { readFileSync } from "node:fs";
let hookSrc = readFileSync("use-practice-mode.ts", "utf8");
hookSrc = hookSrc
  .replace('from "./App"', `from "${process.cwd()}/${OUT}/app-stubs.js"`)
  .replace('from "./music-engine"', `from "${process.cwd()}/${OUT}/music-engine-stub.js"`)
  .replace('from "./guest-save-card"', `from "${process.cwd()}/guest-save-card.tsx"`)
  .replace('from "./piano-guard"', `from "${process.cwd()}/piano-guard.ts"`)
  .replace('from "./tigamodel/web"', `from "${process.cwd()}/${OUT}/ovroot/web.js"`)
  .replace('from "./tiga-gateway"', `from "${process.cwd()}/tiga-gateway.ts"`)   // plan v3 1.5: real gateway (bundles the real web.js tree through its dynamic import)
  .replace('from "./shared-infra"', `from "${process.cwd()}/${OUT}/infra-stub.js"`)
  .replace('from "./ai-chat-context"', `from "${process.cwd()}/${OUT}/infra-stub.js"`)
  .replace('from "./ai-backend"', `from "${process.cwd()}/${OUT}/infra-stub.js"`)
  .replace('from "./use-autoteach"', `from "${process.cwd()}/use-autoteach.ts"`)   // real module (pure localStorage, jsdom-safe)
  .replace('from "./practice-spot"', `from "${process.cwd()}/practice-spot.ts"`)   // pure, dependency-free (Practice Mode v4)
  .replace('from "./jev"', `from "${process.cwd()}/${OUT}/jev-stub.js"`)   // jev calls ai-backend (network) — never ok in jsdom, the hook's fallback path is what runs
  .replace('from "./game-power"', `from "${process.cwd()}/game-power.ts"`)   // pure acc multiplier, zero imports — real module (was missing from this list and the whole script died on module-not-found)
  .replace('from "./learn-plan"', `from "${process.cwd()}/learn-plan.ts"`)
  .replace('from "./lang-extra"', `from "${process.cwd()}/lang-extra.ts"`)   // pure language helpers — real module   // pure ranking helpers — real module (same miss as game-power: the temp copy cannot see a sibling at the repo root)
  .replace('from "./plan-store"', `from "${process.cwd()}/plan-store.ts"`)   // local tempo memory; its own import of learn-plan resolves beside the real file
  .replace('from "./supabase-client"', `from "${process.cwd()}/${OUT}/supabase-client.js"`)   // same double the copied web.js tree already uses — a guest has no session, so the teaching-outcome insert never leaves the machine
  .replace('from "./learning-data"', `from "${process.cwd()}/${OUT}/learning-data-stub.js"`)   // the real module drags supabase-client + the session gate into jsdom — recorder double, same spirit as the App stubs
  .replace('from "./scale-progress"', `from "${process.cwd()}/scale-progress.ts"`)               // the real contract (pure)
  .replace('from "./scale-progress-store"', `from "${process.cwd()}/scale-progress-store.ts"`);  // the real store: its own ./music-engine and ./pathway-data are the real files
writeFileSync(`${OUT}/jev-stub.js`, `/* jev stub: every task reports not-ok so the hook's pre-Jev fallback path runs —
   same behavior as a device with no Jev key configured */
export async function jevTask() { const r = globalThis.__rec; if (r) r.jev += 1; return { ok: false }; }
export function jevScore() { return null; }
export function jevChoice() { return null; }
export function jevNoul() { return null; }\n`);
writeFileSync(`${OUT}/learning-data-stub.js`, `/* learning-data recorder double: the hook calls both inside try/catch and
   ignores the result — the real module would pull supabase-client in for nothing */
export function learningIntervene(opts) { return null; }
export function learningPractice(opts) { return null; }\n`);
writeFileSync(`${OUT}/use-practice-mode.testable.ts`, hookSrc);
writeFileSync(`${OUT}/music-engine-stub.js`, `/* minimal stand-in for the pieces of music-engine the hook imports:
   audio output + listener lifecycle, no real audio (jsdom) */
export const PITCH_TOL_CENTS = 95;
export const TUNE_OFFSET_CAP = 45;
export const DUP_WINDOW_MS = 140;
export { fingersForNotes } from "${process.cwd()}/music-engine.tsx";   // the REAL fingering tables (the melodic-minor and missed-notes checks read them)
export function pcOf(n) { const m = /^([A-G]#?)/.exec(n || ""); const NN = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]; return m ? NN.indexOf(m[1]) : -1; }
export function dispPc(note) { return pcOf(note); }
export function haptic(ms) {}
export function centsFromPC() { return 0; }
export function getAC() { return new (globalThis.AudioContext)(); }
export function playPianoNote(note, dur, vel) { const r = globalThis.__rec; if (r) r.notes.push([note, dur, vel]); }
export function playUi(kind) { const r = globalThis.__rec; if (r) r.ui.push(kind); }
export function playMiss() {}
export function songKeyRange() { return { baseOct: 4, octs: 2 }; }
export function stopPracticeListeners() {}
export async function startMidiListener() { return false; }
export async function startMicListener() { return true; }
export const THEORY_REF = "";
export const INTERVAL_FEEL = {};
export const TRIAD_FEEL = {};
export const SEVENTH_FEEL = {};
export function progressionChordLabels() { return []; }
export function Piano() { return null; }
`);
writeFileSync(`${OUT}/speech-stub.js`, `/* speech pieces PracticeOverlay reads (real Web Speech APIs are browser-only) */
export const sttSupported = false;
export function getSR() { return null; }
export const TTS_LOCALES = { th: "th-TH", en: "en-US", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR", ru: "ru-RU", hi: "hi-IN", es: "es-ES", fr: "fr-FR", ar: "ar-SA" };
`);
/* use-practice-coach imports tigamodel/web + use-autoteach at ITS project-root
   paths — those resolve fine from the repo root (esbuild runs there), no stubs needed */
writeFileSync(`${OUT}/infra-stub.js`, `/* shared-infra / ai-chat-context / ai-backend pieces the hook uses */
export function logActivity(...a) { const r = globalThis.__rec; if (r) r.activity.push(a); }
export function readActLog() { return (globalThis.__actLog || []).slice(); }   // the hook passes the previous rounds into planRecordRound (an empty log is a fresh device) and looks for a lesson opened just before a lights-off round
export function readPracticeLog() { try { return JSON.parse(localStorage.getItem("tg_practice_log") || "{}") || {}; } catch (e) { return {}; } }   // today's EXP, read back after the first-time reward
export function logUsage(kind, item) { const r = globalThis.__rec; if (r) r.usage.push([kind, String(item)]); }   // usage analytics: recorded, nothing is sent
export function dayKey(d) { const x = d || new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
export function recordMemory(label, acc) { const r = globalThis.__rec; if (r && r.memory) r.memory.push([label, acc]); try { const m = JSON.parse(localStorage.getItem("tg_memory") || "null") || { recent: [] }; m.recent = [{ label, acc, t: dayKey() }, ...(m.recent || []).filter(r => r.label !== label)].slice(0, 12); localStorage.setItem("tg_memory", JSON.stringify(m)); } catch (e) {} }
export function readMemory() { try { return JSON.parse(localStorage.getItem("tg_memory") || "null") || { struggles: [], mastered: [], recent: [] }; } catch (e) { return { struggles: [], mastered: [], recent: [] }; } }
export async function fetchChatCompletion() { const r = globalThis.__rec; if (r) r.chat += 1; return ""; }
`);
/* web.js FIRST (the hook's rewritten import points at its output).
   The copied tree imports "../supabase-client" — the stub must exist at that
   relative location (OUT/supabase-client.js) before bundling. Same for the
   tiga-strategy-labels shim: web.js (plan v3 1.5) imports the split-out light
   vocabulary module from the project root, which doesn't exist inside OUT/. */
writeFileSync(`${OUT}/supabase-client.js`, `export const sb = { from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }), insert: () => Promise.resolve({ data: null, error: null }) }), auth: { getSession: async () => ({ data: { session: null } }), getUser: async () => ({ data: { user: null } }) } };
export default sb;\n`);
writeFileSync(`${OUT}/analytics.js`, `export function track(name, params) { const r = globalThis.__rec; if (r) r.track.push([name, params || {}]); }\n`);   // use-practice-mode.ts sends the D4 funnel events; this test has no analytics
writeFileSync(`${OUT}/tiga-strategy-labels.js`, `export const TIGA_STRATEGY_LABELS = {};
export function tigaStrategyLabel() { return null; }\n`);
execSync(
  `cp -r tigamodel ${OUT}/tmsrc && npx esbuild ${OUT}/tmsrc/web.js --bundle --outfile=${OUT}/ovroot/web.js --format=esm --platform=browser --external:react --external:react-dom`,
  { stdio: "pipe" }
);
execSync(
  `npx esbuild ${OUT}/use-practice-mode.testable.ts --bundle --outfile=${OUT}/hook/use-practice-mode.js --format=esm --platform=browser --loader:.ts=ts --jsx=automatic --define:import.meta.env={} --external:react --external:react-dom`,
  { stdio: "pipe" }
);
/* Three builds of the overlay: with the stub Piano (the checks that were here before), with the REAL music-engine (lights off is about which key is lit),
   and the overlay as it was before round 2 (to show that the result of a drill that is not a scale did not change). */
const BASE_COMMIT = "09a4f3c764bcada72981598e1a356d6af4cd8613";   // the contract commit: PracticeOverlay.tsx is untouched in it
let baseOverlaySrc = null;
try { baseOverlaySrc = execSync(`git show ${BASE_COMMIT}:PracticeOverlay.tsx`, { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }).toString("utf8"); } catch (e) { baseOverlaySrc = null; }
function buildOverlay(src, name, realEngine) {
  const ovSrc = src.replaceAll('from "./tigamodel/web"', `from "${process.cwd()}/${OUT}/ovroot/web.js"`)
    .replaceAll('from "./tiga-gateway"', `from "${process.cwd()}/tiga-gateway.ts"`)   // plan v3 1.5: real gateway (bundles the real web.js tree through its dynamic import) — 2 import sites in this file
    .replace('from "./guest-save-card"', `from "${process.cwd()}/guest-save-card.tsx"`)
    .replace('from "./tiga-strategy-labels"', `from "${process.cwd()}/tiga-strategy-labels.ts"`)   // plan v3 1.5: light vocabulary module
    /* i18n + music-engine live at the project root — point at the REAL files
       (esbuild bundles their trees; music-engine's React import is external) */
    .replace('from "./i18n"', `from "${process.cwd()}/i18n.ts"`)
    .replace('from "./speech"', `from "${process.cwd()}/${OUT}/speech-stub.js"`)
    .replace('from "./use-practice-coach"', `from "${process.cwd()}/use-practice-coach.ts"`)
    .replace('from "./music-engine"', realEngine ? `from "${process.cwd()}/music-engine.tsx"` : `from "${process.cwd()}/${OUT}/music-engine-stub.js"`)
    .replace('from "./shared-infra"', `from "${process.cwd()}/${OUT}/infra-stub.js"`)   // overlay only uses logUsage from it (no supabase pull in jsdom)
    .replace('from "./learn-plan"', `from "${process.cwd()}/learn-plan.ts"`)   // pctOf — real pure module, same resolution miss as the hook
    .replace('from "./lang-extra"', `from "${process.cwd()}/lang-extra.ts"`)   // pure language helpers (T, xl, by) — real module
    .replace('from "./practice-spot"', `from "${process.cwd()}/practice-spot.ts"`)
    .replace('from "./retention"', `from "${process.cwd()}/retention.ts"`)   // importless pure module (retention S1) — the real file, same reason as practice-spot
    .replace('from "./ai-chat-context"', `from "${process.cwd()}/${OUT}/infra-stub.js"`)   // readMemory double (the real module drags shared-infra → supabase into jsdom)
    .replace('from "./scale-progress"', `from "${process.cwd()}/scale-progress.ts"`)
    .replace('from "./scale-progress-store"', `from "${process.cwd()}/scale-progress-store.ts"`);
  writeFileSync(`${OUT}/${name}.testable.tsx`, ovSrc);
  execSync(
    `npx esbuild ${OUT}/${name}.testable.tsx --bundle --outfile=${OUT}/ovroot/${name}.js --format=esm --platform=browser --loader:.tsx=tsx --jsx=automatic --define:import.meta.env={} --external:react --external:react-dom`,
    { stdio: "pipe" }
  );
}
buildOverlay(readFileSync("PracticeOverlay.tsx", "utf8"), "PracticeOverlay", false);
buildOverlay(readFileSync("PracticeOverlay.tsx", "utf8"), "PracticeOverlayReal", true);
if (baseOverlaySrc) buildOverlay(baseOverlaySrc, "PracticeOverlayBase", false);
/* the real data the new checks are built from: the Pathway's own scale lessons, the fingering tables, the contract */
writeFileSync(`${OUT}/real-entry.js`, `export { PATHWAY } from "${process.cwd()}/pathway-data.ts";
export * as ME from "${process.cwd()}/music-engine.tsx";
export * as SP from "${process.cwd()}/scale-progress.ts";\n`);
execSync(
  `npx esbuild ${OUT}/real-entry.js --bundle --outfile=${OUT}/ovroot/real.js --format=esm --platform=browser --loader:.ts=ts --loader:.tsx=tsx --jsx=automatic --define:import.meta.env={} --external:react --external:react-dom`,
  { stdio: "pipe" }
);

/* jsdom-lite globals the hook/overlay need at import time (audio engine) */
const store = {};
globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
globalThis.window = globalThis;
try { globalThis.navigator = globalThis.navigator || {}; } catch (e) { /* node ≥21 navigator is getter-only */ }
globalThis.AudioContext = class { constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; this.sampleRate = 44100; } resume() { return Promise.resolve(); } createGain() { return { gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; } createOscillator() { return { frequency: { value: 0, setValueAtTime() {} }, type: "", connect() {}, start() {}, stop() {} }; } };
globalThis.webkitAudioContext = globalThis.AudioContext;
globalThis.requestMIDIAccess = undefined;

const React = (await import("react")).default;
const { renderToStaticMarkup } = await import("react-dom/server");

const web = await import(pathToFileURL(`${OUT}/ovroot/web.js`).href);
const { PracticeOverlay } = await import(pathToFileURL(`${OUT}/ovroot/PracticeOverlay.js`).href);
const hookMod = await import(pathToFileURL(`${OUT}/hook/use-practice-mode.js`).href);

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (extra ? " — " + extra : "")); } };

/* Minimal harness: render the hook via a probe component and expose its API. */
function makeHarness({ isGuest = true } = {}) {
  const api = {};
  const lastSeq = { current: null };
  let setChordStyleFn = () => {};
  function Probe() {
    const [hand, setHand] = React.useState("right");
    const [chordStyle, setChordStyle] = React.useState("broken");
    setChordStyleFn = setChordStyle;
    const clearSeq = () => { lastSeq.current = null; };
    Object.assign(api, hookMod.usePracticeMode({
      hand, chordStyle, setChordStyle, lastSeq, clearSeq,
      earnCoins: () => {}, gainExp: () => {}, grantPracticeGem: null,
      isGuest, lang: "th", bumpWeekly: null,
    }));
    return null;
  }
  const root = React.createElement(Probe);
  React.createElement(root.type); // touch for lint symmetry
  return { api, lastSeq, setChordStyle: (s) => setChordStyleFn(s) };
}

/* react render driver that re-renders until the hook settles */
function renderProbe({ isGuest }) {
  let latest = null;
  function Probe() {
    const [hand, setHand] = React.useState("right");
    const [chordStyle, setChordStyle] = React.useState("broken");
    latest = { hand, setHand, chordStyle, setChordStyle };
    const api = hookMod.usePracticeMode({
      hand, chordStyle, setChordStyle, lastSeq: seqRef.current, clearSeq: () => { seqRef.current.current = null; },
      earnCoins: () => {}, gainExp: () => {}, grantPracticeGem: null,
      isGuest, lang: "th", bumpWeekly: null,
    });
    apiRef.current = api;
    return null;
  }
  const seqRef = { current: { current: null } };
  const apiRef = { current: null };
  return { seqRef, apiRef };
}

console.log("finishPractice end-to-end (real hook + real teaching loop):");

/* ── 1. the wrapper is truly async now and resolves to the loop result ── */
{
  const r = await web.runTeachingLoopForPractice({ accuracy: 100, repeatedErrors: 0, pauses: 1, rhythmScore: 93, speedRatio: null, weekAgoAccuracy: null });
  ok("runTeachingLoopForPractice resolves (not a Promise-pass-through)", r && typeof r === "object" && r.response && typeof r.response.text === "string");
  ok("verdict text non-empty", r && r.response && r.response.text.length > 10);
  ok("strategy chosen", r && r.decision && !!r.decision.strategy_id);

  /* language-mode contract (owner request): the verdict speaks the app's language */
  const rTh = await web.runTeachingLoopForPractice({ accuracy: 100, repeatedErrors: 0, pauses: 0, rhythmScore: 95 }, { lang: "th" });
  ok("th verdict is Thai", /[ก-๙]/.test(rTh.response.text), rTh.response.text.slice(0, 40));
  const rEn = await web.runTeachingLoopForPractice({ accuracy: 100, repeatedErrors: 0, pauses: 0, rhythmScore: 95 }, { lang: "en" });
  ok("en verdict is English (no Thai glyphs)", !/[ก-๙]/.test(rEn.response.text) && /[a-z]/i.test(rEn.response.text), rEn.response.text.slice(0, 40));
  const rZh = await web.runTeachingLoopForPractice({ accuracy: 100, repeatedErrors: 0, pauses: 0, rhythmScore: 95 }, { lang: "zh" });
  ok("zh verdict is Chinese (no Thai glyphs)", !/[ก-๙]/.test(rZh.response.text) && /[一-龥]/.test(rZh.response.text), rZh.response.text.slice(0, 40));
  /* struggling path too (the simplify strategy branch) */
  const rZh2 = await web.runTeachingLoopForPractice({ accuracy: 40, repeatedErrors: 4, pauses: 1, rhythmScore: 40 }, { lang: "zh" });
  ok("zh struggle verdict is Chinese", /[一-龥]/.test(rZh2.response.text) && !/[ก-๙]/.test(rZh2.response.text), rZh2.response.text.slice(0, 40));
  /* unknown lang falls back to Thai, never crashes */
  const rX = await web.runTeachingLoopForPractice({ accuracy: 100, repeatedErrors: 0, pauses: 0, rhythmScore: 95 }, { lang: "xx" });
  ok("unknown lang → Thai fallback", /[ก-๙]/.test(rX.response.text));
}

/* ── 1a. self-report rerun speaks the app's language (owner plan v3 1.2:
   the rerun AFTER the learner answers the poll is a language touchpoint
   like every other — it used to drop lang, so runOnce() defaulted to Thai
   and an EN/ZH learner's verdict flipped back to Thai the moment they
   answered the direct question). ── */
{
  const stats = { accuracy: 40, repeatedErrors: 4, pauses: 1, rhythmScore: 40, label: "C major scale" };
  const srTh = await web.rerunLoopWithSelfReport(stats, "too_hard", "th");
  ok("rerun: resolves with a verdict", !!(srTh && srTh.response && typeof srTh.response.text === "string"));
  ok("rerun th verdict is Thai", /[ก-๙]/.test(srTh.response.text), srTh.response.text.slice(0, 40));
  const srEn = await web.rerunLoopWithSelfReport(stats, "too_hard", "en");
  ok("rerun en verdict is English (no Thai glyphs)", !/[ก-๙]/.test(srEn.response.text) && /[a-z]/i.test(srEn.response.text), srEn.response.text.slice(0, 40));
  const srZh = await web.rerunLoopWithSelfReport(stats, "too_hard", "zh");
  ok("rerun zh verdict is Chinese (no Thai glyphs)", /[一-龥]/.test(srZh.response.text) && !/[ก-๙]/.test(srZh.response.text), srZh.response.text.slice(0, 40));
  ok("rerun: other choice (understand) also resolves", !!(await web.rerunLoopWithSelfReport(stats, "understand", "en")));
  ok("rerun: invalid choice → null (honest, no crash)", (await web.rerunLoopWithSelfReport(stats, "banana", "en")) === null);
}

/* ── 1b. Practice Coach card speaks the app's language (owner request 2026-09-21:
   "Next step: กลุ่มถัดไป" showed Thai inside English mode). Covers the WHOLE
   coach pipeline: recap next-step (trilingual skill-graph node), homework,
   tempo reason, and the generated exercise (title/task/steps/check). ── */
{
  /* use-practice-coach.ts imports "./tigamodel/web" (extensionless) — node ESM
     can't resolve that, so bundle it (rewriting the import to the ALREADY-
     BUNDLED ovroot/web.js built above) and import the bundle instead. */
  execSync(
    `npx esbuild use-practice-coach.ts --bundle --outfile=${OUT}/coach/use-practice-coach.js --format=esm --platform=browser --loader:.ts=ts --define:import.meta.env={} --external:react`,
    { stdio: "pipe" }
  );
  const { buildPracticeCoachData } = await import(pathToFileURL(`${OUT}/coach/use-practice-coach.js`).href);
  const args = {
    label: "โนนเมเจอร์ (Harmonic) สเกล (Scale)", accuracy: 88,
    missedNotes: [], rhythmPct: 95, dynPct: null,
    practiceTarget: [{ bpm: 80 }], metroBpm: 80,
    prevAccuracy: 90, strategyId: "continue-current-plan",
  };
  const dTh = buildPracticeCoachData({ ...args, lang: "th" });
  const dEn = buildPracticeCoachData({ ...args, lang: "en" });
  const dZh = buildPracticeCoachData({ ...args, lang: "zh" });
  ok("coach: builder returns data (th/en/zh)", !!dTh && !!dEn && !!dZh);
  if (dEn && dZh && dTh) {
    const lines = (d) => (d.recap && d.recap.lines ? d.recap.lines.map(l => l[l && l.length ? 0 : 0]) : []);
    const pick = (d) => ({
      next: d.recap.lines[2], hw: d.recap.homework,
      ex: d.exercise,
    });
    const P = pick(dEn);
    ok("coach en: next-step line is English", P.next.en.startsWith("Next step: ") && !/[ก-๙]/.test(P.next.en), P.next.en);
    ok("coach en: exercise title English (no Thai)", !!P.ex && !/[ก-๙]/.test(P.ex.title.en), P.ex.title.en);
    ok("coach en: steps + check trilingual objects", !!P.ex && Array.isArray(P.ex.steps) && P.ex.steps.every(s => s.th && s.en && s.zh) && !!(P.ex.check.th && P.ex.check.en && P.ex.check.zh));
    const Z = pick(dZh);
    ok("coach zh: next-step line is Chinese", /[一-龥]/.test(Z.next.zh) && !/[ก-๙]/.test(Z.next.zh), Z.next.zh);
    ok("coach zh: homework Chinese", /[一-龥]/.test(Z.hw.zh) && !/[ก-๙]/.test(Z.hw.zh), Z.hw.zh);
    ok("coach zh: exercise task Chinese", /[一-龥]/.test(Z.ex.task.zh) && !/[ก-๙]/.test(Z.ex.task.zh), Z.ex.task.zh);
    const T = pick(dTh);
    ok("coach th: next-step line is Thai", /[ก-๙]/.test(T.next.th), T.next.th);
    /* tempo decision carries trilingual display reason */
    if (dTh.tempo) ok("coach: tempo reasonT trilingual", !!(dTh.tempo.reasonT && dTh.tempo.reasonT.th && dTh.tempo.reasonT.en && dTh.tempo.reasonT.zh));
    /* each language picks its OWN text for the same data (no shared fallback) */
    ok("coach: th/en/zh next-step texts all differ", T.next.th !== P.next.en && P.next.en !== Z.next.zh);
  }
}

/* ── 2. full hook flow: complete a G-major harmonic scale, finish, inspect ── */
const isGuest = true;
let api = null;
const seqHolder = { current: null };
function Probe() {
  const [hand] = React.useState("right");
  const [chordStyle] = React.useState("broken");
  api = hookMod.usePracticeMode({
    hand, chordStyle, setChordStyle: () => {}, lastSeq: seqHolder, clearSeq: () => {},
    earnCoins: () => {}, gainExp: () => {}, grantPracticeGem: null,
    isGuest, lang: "th", bumpWeekly: null,
  });
  return null;
}
/* Render the probe with react-dom/server once to initialize hook state. Note:
   server rendering runs the hook body once (useState/useRef work; useEffect
   and set-state are no-ops server-side), which is enough to make
   startPractice() usable — it reads refs, not state. */
renderToStaticMarkup(React.createElement(Probe));

/* a realistic G-major harmonic scale from buildStageDemoSeq (scale mode) */
seqHolder.current = {
  notes: ["G3", "A3", "B3", "C4", "D4", "E4", "F#4", "G4"],
  mode: "scale",
  fingers: [1, 2, 3, 1, 2, 3, 4, 5],
  label: "โนนเมเจอร์ (Harmonic) สเกล (Scale)",
  key: "G",
  stageId: "stage-test",
  bossGroup: null,
};
api.startPractice();

/* play every target note in order via the screen-tap path (freq: null) */
const targets = api.practiceTargetRef.current.slice();
ok("drill loaded (up+down expansion = 15 notes)", targets.length === 15, "got " + targets.length);
for (const n of targets) {
  api.handlePlayedNote({ note: n, freq: null, source: "screen" });
}
ok("finishPractice ran without throwing", true);

/* the async teaching loop + result reveal lands a microtask later */
await new Promise(r => setTimeout(r, 50));
const res = api.practiceResultRef ? null : null; // refs are internal; read via returned state snapshot instead
/* the hook returns practiceResult from useState — our server probe copied the
   api object AFTER the last render; because setPracticeResult is a no-op on
   the server, drive the state through a client-style double render instead. */
console.log(`  (practiceResult via server probe: ${api.practiceResult ? "set" : "state-noop-on-ssr — checking via client render"})`);

/* ── 3. client-side probe: same flow but with real state updates ── */
{
  let api2 = null;
  const seq2 = { current: null };
  let bump = null;
  function Probe2() {
    const [, force] = React.useReducer(x => x + 1, 0);
    bump = force;
    const [hand] = React.useState("right");
    const [chordStyle] = React.useState("broken");
    api2 = hookMod.usePracticeMode({
      hand, chordStyle, setChordStyle: () => {}, lastSeq: seq2, clearSeq: () => {},
      earnCoins: () => {}, gainExp: () => {}, grantPracticeGem: null,
      isGuest: true, lang: "th", bumpWeekly: null,
    });
    return null;
  }
  /* minimal act-based driver without react-dom/client (keep it dependency-light):
     call the hook body manually through the same reducer pattern React uses —
     simplest reliable path is react-dom/client with jsdom, installed already. */
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM("<!doctype html><div id=h></div>", { url: "https://x/", pretendToBeVisual: true });
  globalThis.window = dom.window; globalThis.document = dom.window.document;
  try { globalThis.navigator = dom.window.navigator; } catch (e) {}
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(dom.window.document.getElementById("h"));
  root.render(React.createElement(Probe2));
  await new Promise(r => setTimeout(r, 60));

  seq2.current = {
    notes: ["G3", "A3", "B3", "C4", "D4", "E4", "F#4", "G4"],
    mode: "scale",
    fingers: [1, 2, 3, 1, 2, 3, 4, 5],
    label: "โนนเมเจอร์ (Harmonic) สเกล (Scale)",
    key: "G",
    stageId: "stage-test",
    bossGroup: null,
  };
  api2.startPractice();
  await new Promise(r => setTimeout(r, 30));
  for (const n of api2.practiceTargetRef.current.slice()) {
    api2.handlePlayedNote({ note: n, freq: null, source: "screen" });
  }
  await new Promise(r => setTimeout(r, 120)); // async loop + result reveal
  const r2 = api2.practiceResult;
  ok("practiceResult set after finish", !!r2);
  if (r2) {
    ok("accuracy 100%", r2.accuracy === 100, "got " + r2.accuracy);
    ok("tigaTip present (THE bug)", !!r2.tigaTip && typeof r2.tigaTip.text === "string" && r2.tigaTip.text.length > 5, JSON.stringify(r2.tigaTip && r2.tigaTip.text || null).slice(0, 80));
    ok("tigaTip has strategy id", !!r2.tigaTip && !!r2.tigaTip.strategyId);
    ok("guest: aiLoading false", r2.aiLoading === false);

    /* ── 4. the overlay renders the verdict markup ── */
    const lc = { practiceResultTitle: "เยี่ยมมาก!", practiceNewBest: "สถิติใหม่!", practiceAcc: "ความแม่นยำ", practiceStreakLbl: "คอมโบสูงสุด", practiceCoachSays: "ครู TIGA พูดว่า", practiceRestart: "เริ่มใหม่", practiceExit: "ออก", close: "ปิด", memoryStreakLbl: "สตรีคความจำ", memoryStreakTierUp: "เลื่อนขั้น!", pathUnlockedTitle: "ปลดล็อก!", bossDefeatedTitle: "ชนะบอส!" };
    /* The teacher's-tips sheet is a createPortal to document.body. The server
       renderer throws on any portal, so the verdict (which lives inside that
       sheet) never reached the string checks. A client mount is the same
       component; the assertions below are unchanged. */
    const overlayMount = globalThis.document.createElement("div");
    globalThis.document.body.appendChild(overlayMount);
    const overlayRoot = createRoot(overlayMount);
    overlayRoot.render(React.createElement(PracticeOverlay, {
      practiceModeRef: { current: "scale" }, chordStyle: "broken",
      practiceTarget: [], practiceHitIdxs: [], practiceFingers: [], lang: "th",
      practiceLabel: r2.label, exitPractice: () => {}, practiceSrc: null, practiceTune: null,
      hand: "right", setHand: () => {}, practiceIdx: 0, practiceHeard: null, practiceMiss: 0,
      practiceStreak: 0, practiceResult: r2, restartPractice: () => {}, practiceHandlerRef: { current: () => {} },
      switchPracticeChordStyle: () => {}, chordGroupSize: 0,
      /* props main's overlay now takes (kept optional-safe in the test) */
      metroBpm: 100, onSetTempo: () => {}, onTipUpdate: () => {},
      onKeepGoing: () => {}, showKeepGoing: false,
    }));
    await new Promise(r => setTimeout(r, 40));
    const html = overlayMount.innerHTML + globalThis.document.body.innerHTML;
    overlayRoot.unmount();
    overlayMount.remove();
    ok("overlay renders result title", html.includes("เก่งมาก!"));
    ok("overlay shows score 100%", html.includes("100%"));
    ok("overlay renders TIGA verdict header", html.includes("ครู TIGA ALPHA วิเคราะห์") || html.includes("TIGA Model วิเคราะห์"), "markup: " + html.slice(0, 300));
    ok("overlay renders verdict text", r2.tigaTip && html.includes(r2.tigaTip.text.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

    /* ── 4c. D3 guest save card is in the VISIBLE result body, not the hidden tips sheet ── */
    const saveMount = globalThis.document.createElement("div");
    globalThis.document.body.appendChild(saveMount);
    const saveRoot = createRoot(saveMount);
    let saveClicked = 0;
    saveRoot.render(React.createElement(PracticeOverlay, {
      guestSave: () => { saveClicked += 1; },
      practiceModeRef: { current: "scale" }, chordStyle: "broken",
      practiceTarget: [], practiceHitIdxs: [], practiceFingers: [], lang: "th",
      practiceLabel: r2.label, exitPractice: () => {}, practiceSrc: null, practiceTune: null,
      hand: "right", setHand: () => {}, practiceIdx: 0, practiceHeard: null, practiceMiss: 0,
      practiceStreak: 0, practiceResult: r2, restartPractice: () => {}, practiceHandlerRef: { current: () => {} },
      switchPracticeChordStyle: () => {}, chordGroupSize: 0,
      metroBpm: 100, onSetTempo: () => {}, onTipUpdate: () => {},
      onKeepGoing: () => {}, showKeepGoing: false,
    }));
    await new Promise(r => setTimeout(r, 40));
    const card = saveMount.querySelector("[data-guest-save]");
    const sheet = globalThis.document.body.querySelector(".prsheet");
    const cardInSheet = !!(sheet && sheet.querySelector("[data-guest-save]"));
    const foot = saveMount.querySelector(".practicefoot");
    ok("guest save card is in the visible result overlay", !!card, "missing [data-guest-save]");
    ok("guest save card is Thai D3 copy", !!(card && card.textContent.includes("บันทึกความคืบหน้า")), card && card.textContent.slice(0, 80));
    ok("guest save card is NOT inside the hidden teacher's-tips sheet", !cardInSheet);
    ok("Restart / Exit footer still present with the save card", !!(foot && /เริ่มใหม่/.test(foot.textContent) && /ออก/.test(foot.textContent)));
    const btn = saveMount.querySelector("[data-guest-save-btn]");
    if (btn) btn.dispatchEvent(new (globalThis.window.MouseEvent || globalThis.MouseEvent)("click", { bubbles: true }));
    ok("save card button calls guestSave (save_progress_click path)", saveClicked === 1, "clicks=" + saveClicked);
    saveRoot.unmount();
    saveMount.remove();

    ok("NO crash-boundary artifacts", !html.includes("Something went wrong"));


    /* ── 4b. coach card renders per language — CLIENT mount (usePracticeCoach
       fills data in a useEffect, invisible to renderToStaticMarkup), then read
       the real .pcoach node from the DOM ── */
    const coachCardText = async (lang) => {
      const mount = globalThis.document.createElement("div");
      globalThis.document.body.appendChild(mount);
      const { createRoot } = await import("react-dom/client");
      const croot = createRoot(mount);
      croot.render(React.createElement(PracticeOverlay, {
        practiceModeRef: { current: "scale" }, chordStyle: "broken",
        practiceTarget: [{ bpm: 80 }], practiceHitIdxs: [], practiceFingers: [], lang,
        practiceLabel: r2.label, exitPractice: () => {}, practiceSrc: null, practiceTune: null,
        hand: "right", setHand: () => {}, practiceIdx: 0, practiceHeard: null, practiceMiss: 0,
        practiceStreak: 0, practiceResult: r2, restartPractice: () => {}, practiceHandlerRef: { current: () => {} },
        switchPracticeChordStyle: () => {}, chordGroupSize: 0,
        metroBpm: 80, onSetTempo: () => {}, onTipUpdate: () => {},
        onKeepGoing: () => {}, showKeepGoing: false,
      }));
      // the card fills via an ASYNC effect (build → set → re-render) — poll up
      // to 2s for real content instead of a fixed sleep (fixed 250ms flaked
      // whenever the machine was under load; assertions themselves unchanged)
      let text = "";
      for (let i = 0; i < 40; i++) {
        await new Promise(res => setTimeout(res, 50));
        const card = mount.querySelector(".pcoach") || globalThis.document.querySelector(".pcoach");
        text = card ? card.textContent : "";
        if (text.length > 40) break;
      }
      croot.unmount(); mount.remove();
      return text;
    };
    const tEn = await coachCardText("en");
    const tZh = await coachCardText("zh");
    const tTh = await coachCardText("th");
    ok("coach card mounts with content", tEn.length > 40, "card empty/absent");
    ok("coach en card: English next-step, zero Thai glyphs", tEn.includes("Next step: ") && !/[ก-๙]/.test(tEn), tEn.slice(0, 160));
    ok("coach en card: no [object Object] leak", !tEn.includes("object Object"));
    ok("coach zh card: Chinese next-step, zero Thai glyphs", tZh.includes("下一步：") && /[一-龥]/.test(tZh) && !/[ก-๙]/.test(tZh), tZh.slice(0, 160));
    ok("coach th card: Thai next-step", tTh.includes("ก้าวถัดไป:") && /[ก-๙]/.test(tTh), tTh.slice(0, 160));
    ok("coach card text differs across all 3 modes", tEn !== tZh && tZh !== tTh && tEn !== tTh);
  }
  root.unmount();
}

/* ── 5. failing drill still produces a verdict (loop's teach path) ── */
{
  let api3 = null;
  const seq3 = { current: null };
  function Probe3() {
    const [hand] = React.useState("right");
    const [chordStyle] = React.useState("broken");
    api3 = hookMod.usePracticeMode({
      hand, chordStyle, setChordStyle: () => {}, lastSeq: seq3, clearSeq: () => {},
      earnCoins: () => {}, gainExp: () => {}, grantPracticeGem: null,
      isGuest: true, lang: "th", bumpWeekly: null,
    });
    return null;
  }
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM("<!doctype html><div id=h3></div>", { url: "https://x/", pretendToBeVisual: true });
  const savedWindow = globalThis.window, savedDoc = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document;
  try { globalThis.navigator = dom.window.navigator; } catch (e) {}
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(dom.window.document.getElementById("h3"));
  root.render(React.createElement(Probe3));
  await new Promise(r => setTimeout(r, 60));
  seq3.current = { notes: ["C4", "D4", "E4", "F4"], mode: "seq", fingers: [], label: "เมโลดี้ทดสอบ", key: "C", stageId: null, bossGroup: null };
  api3.startPractice();
  await new Promise(r => setTimeout(r, 30));
  /* play 2 right + 2 wrong */
  api3.handlePlayedNote({ note: "C4", freq: null, source: "screen" });
  api3.handlePlayedNote({ note: "D4", freq: null, source: "screen" });
  api3.handlePlayedNote({ note: "F#4", freq: null, source: "screen" });
  api3.handlePlayedNote({ note: "A#4", freq: null, source: "screen" });
  api3.handlePlayedNote({ note: "E4", freq: null, source: "screen" });
  api3.handlePlayedNote({ note: "F4", freq: null, source: "screen" });
  await new Promise(r => setTimeout(r, 120));
  const r3 = api3.practiceResult;
  ok("mixed drill finished", !!r3);
  if (r3) {
    ok("mixed drill accuracy < 100", r3.accuracy < 100, "got " + r3.accuracy);
    ok("mixed drill also gets a tigaTip", !!r3.tigaTip && r3.tigaTip.text.length > 5);
  }
  root.unmount();
  globalThis.window = savedWindow; globalThis.document = savedDoc;
}

/* ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
   Scale journey, round 2 (2026-12-11): sections 6 to 15.
   Everything below runs the real hook in a real React root (jsdom), plays rounds through handlePlayedNote exactly as
   a tap on the screen does, and renders the real PracticeOverlay with the real Piano.
   ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
{
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM("<!doctype html><body></body>", { url: "https://x/", pretendToBeVisual: true });
  globalThis.window = dom.window; globalThis.document = dom.window.document;
  try { globalThis.navigator = dom.window.navigator; } catch (e) {}
  const { createRoot } = await import("react-dom/client");
  const real = await import(pathToFileURL(`${OUT}/ovroot/real.js`).href);
  const { PracticeOverlay: OverlayReal } = await import(pathToFileURL(`${OUT}/ovroot/PracticeOverlayReal.js`).href);
  const OverlayBase = baseOverlaySrc ? (await import(pathToFileURL(`${OUT}/ovroot/PracticeOverlayBase.js`).href)).PracticeOverlay : null;
  const { PATHWAY, ME, SP } = real;

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const resetRec = () => { globalThis.__actLog = []; globalThis.__rec = { logPractice: 0, activity: [], usage: [], chat: 0, jev: 0, track: [], notes: [], ui: [], sched: [], memory: [] }; return globalThis.__rec; };
  const clearStore = () => { for (const k of Object.keys(store)) delete store[k]; };
  const readJSON = (k) => { try { return JSON.parse(store[k] || "null"); } catch (e) { return null; } };
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const usageOf = (kind) => globalThis.__rec.usage.filter(u => u[0] === kind).map(u => u[1]);
  const tracked = (name) => globalThis.__rec.track.filter(t => t[0] === name).map(t => t[1]);

  /* the hook in a real root; every function it is handed is a recorder */
  /* `wallet`: when set, earnCoins / gainExp also credit the wallet (tg_coins) and today's EXP log (tg_practice_log) times that number, the way
     use-gamification.ts does during an admin-run event (1 = no event) */
  const localDay = () => { const x = new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  async function mountHook({ isGuest = false, hand0 = "right", lang = "en", guestImpl = null, wallet = 0 } = {}) {
    const calls = { earn: [], exp: [], log: [], weekly: [], guest: [], gem: 0, results: 0 };
    const h = { api: null, seq: { current: null }, calls, setHand: null, hand: hand0, had: false };
    /* what was paid for a MARK: an earnCoins(n) followed at once by gainExp(n, { reason: "scalemark" }), read from the order of the calls,
       so a session reward that happens to be 10, 20 or 40 coins is never taken for one */
    h.markPays = () => { const out = { coins: [], exp: [] }; calls.log.forEach((e, i) => { if (e[0] === "exp" && e[2].reason === "scalemark") { out.exp.push(e[1]); const p = calls.log[i - 1]; if (p && p[0] === "earn") out.coins.push(p[1]); } }); return out; };
    function Probe() {
      const [hand, setHand] = React.useState(hand0);
      const [chordStyle, setChordStyle] = React.useState("broken");
      h.setHand = setHand; h.hand = hand;
      h.api = hookMod.usePracticeMode({
        hand, chordStyle, setChordStyle, lastSeq: h.seq, clearSeq: () => {},
        /* the event multiplier is skipped for a call marked { fixed: true }, exactly as use-gamification.ts does (section 17 pins the real one) */
        earnCoins: (n, o) => { calls.earn.push(n); calls.log.push(["earn", n, o || {}]); if (wallet) store.tg_coins = String((+(store.tg_coins || 0)) + n * (o && o.fixed === true ? 1 : wallet)); },
        gainExp: (n, o) => { calls.exp.push([n, o || {}]); calls.log.push(["exp", n, o || {}]); if (wallet) { const lg = readJSON("tg_practice_log") || {}, k = localDay(); lg[k] = { ...(lg[k] || {}), exp: ((lg[k] || {}).exp || 0) + n * (o && o.fixed === true ? 1 : wallet) }; store.tg_practice_log = JSON.stringify(lg); } },
        grantPracticeGem: () => { calls.gem += 1; },
        isGuest, lang, bumpWeekly: (k, n) => calls.weekly.push([k, n]),
        guestStart: (kind, opts) => { calls.guest.push([kind, opts || null]); return guestImpl ? guestImpl(kind, opts) : true; },
      });
      const has = !!h.api.practiceResult;
      if (has && !h.had) calls.results += 1;   // a result came up (the AI text arriving later replaces the object, it is not a new result)
      h.had = has;
      return null;
    }
    const el = document.createElement("div"); document.body.appendChild(el);
    const root = createRoot(el);
    root.render(React.createElement(Probe));
    await sleep(50);
    h.unmount = () => { root.unmount(); el.remove(); };
    return h;
  }
  const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const wrongFor = (n) => { const m = /^([A-G]#?)(-?\d+)$/.exec(n); return NAMES[(NAMES.indexOf(m[1]) + 6) % 12] + m[2]; };   // a tritone away: never the wanted note
  /* one round, played like taps: `wrong` = { index: how many wrong presses before the right one }. Resolves with the result once it is on screen. */
  async function playRound(h, wrong = {}) {
    await sleep(30);                                   // let a start / restart render (the old result is gone)
    const tg = h.api.practiceTargetRef.current.slice();
    for (let i = 0; i < tg.length; i++) {
      for (let k = 0; k < (wrong[i] || 0); k++) h.api.handlePlayedNote({ note: wrongFor(tg[i]), freq: null, source: "screen" });
      h.api.handlePlayedNote({ note: tg[i], freq: null, source: "screen" });
    }
    for (let i = 0; i < 120 && !h.api.practiceResult; i++) await sleep(25);
    await sleep(40);
    return h.api.practiceResult;
  }
  /* m wrong presses spread over the first m notes: 15 notes and m misses give 15 / (15 + m) */
  const misses = (m) => Object.fromEntries(Array.from({ length: m }, (_, i) => [i + 1, 1]));

  /* the Pathway's own scale lessons, built the way buildStageDemoSeq (App.tsx) builds them */
  const SCALE_STAGE = PATHWAY.find(s => s.id === "scale");
  function scaleSeq(typeId, keyId = "C", hand = "right", extra = {}) {
    const type = SCALE_STAGE.types.find(t => t.id === typeId);
    const notes = ME.transposeNotes(type.demo, 0);
    const scaleKey = keyId.toLowerCase() + (typeId.indexOf("minor") >= 0 ? " minor scale" : " major scale");
    const fk = (hand === "left" ? ME.FINGERINGS_LH : ME.FINGERINGS_RH)[scaleKey];
    const fingers = fk ? (notes.length > fk.length ? fk.concat(fk.slice().reverse().slice(1)).slice(0, notes.length) : fk.slice(0, notes.length)) : null;
    return { notes, mode: "scale", fingers, label: `${type.label.en} Scale · ${keyId}`, key: fk ? scaleKey : null, stageId: "scale", scaleType: type.scaleType, keyId, keyLabel: keyId, ...extra };
  }
  const octaveRun = () => ({ notes: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5", "B5", "C6"], fingers: [1, 2, 3, 1, 2, 3, 4, 1, 2, 3, 1, 2, 3, 4, 5], mode: "scale", key: null, label: "C Major Scale · 2 octaves" });
  const chordDrill = () => ({ notes: ["C4", "E4", "G4"], mode: "chord", fingers: [1, 3, 5], label: "Major Triad · C", key: null, stageId: "triad", keyId: "C" });

  /* the overlay in a real root */
  async function mountOverlay(Overlay, props) {
    const el = document.createElement("div"); document.body.appendChild(el);
    const root = createRoot(el);
    root.render(React.createElement(Overlay, props));
    await sleep(60);
    return { el, q: (s) => el.querySelector(s), qa: (s) => [...el.querySelectorAll(s)], text: () => el.textContent, rerender: async (p) => { root.render(React.createElement(Overlay, p)); await sleep(60); }, unmount: () => { root.unmount(); el.remove(); } };
  }
  const click = (node) => node.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  const TARGET15 = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "B4", "A4", "G4", "F4", "E4", "D4", "C4"];
  const FINGERS15 = [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1];
  function overlayProps(extra = {}) {
    return {
      practiceModeRef: { current: "scale" }, chordStyle: "broken", practiceTarget: TARGET15, practiceHitIdxs: [], practiceFingers: FINGERS15, lang: "en",
      practiceLabel: "Major Scale · C", exitPractice: () => {}, practiceSrc: null, practiceTune: null, hand: "right", setHand: () => {}, practiceIdx: 0,
      practiceHeard: null, practiceMiss: 0, practiceStreak: 0, practiceResult: null, restartPractice: () => {}, practiceHandlerRef: { current: () => {} },
      practiceWrongByIdxRef: { current: new Map() }, switchPracticeChordStyle: () => {}, startSpotPractice: () => {}, chordGroupSize: 0,
      metroBpm: 0, onSetTempo: null, onTipUpdate: () => {}, onKeepGoing: () => {}, showKeepGoing: false, ...extra,
    };
  }
  /* one result row of the spec's table: the sentence(s), ONE [data-prgo="scale"] that is quiet exactly when the owner's "Next" button is there, no suggestion buttons */
  async function checkRow(name, result, { lines, button, extra = {}, reward = null, offer = null }) {
    const NEXT = { id: "songs", label: "Next: Song Practice", go: () => {} };
    for (const withNext of [false, true]) {
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: result, nextStep: withNext ? NEXT : null, ...extra }));
      const tag = `${name}${withNext ? ' (with the "Next" card)' : ""}`;
      const txt = ov.text();
      ok(`${tag}: the sentence`, lines.every(l => txt.includes(l)), lines.filter(l => !txt.includes(l)).join(" | ") + " … got: " + (ov.q(".presultmsg") || {}).textContent);
      const sb = ov.qa('[data-prgo="scale"]'), nb = ov.qa('[data-prgo="next"]');
      ok(`${tag}: exactly one [data-prgo="scale"], reading "${button}"`, sb.length === 1 && sb[0].textContent.includes(button), sb.map(b => b.textContent).join(" | "));
      ok(`${tag}: it is quiet exactly when [data-prgo="next"] is rendered`, sb.length === 1 && nb.length === (withNext ? 1 : 0) && sb[0].classList.contains("prquiet") === withNext && sb[0].classList.contains("prbig"), sb.length ? sb[0].className : "");
      ok(`${tag}: no .presultnext suggestion buttons`, ov.qa(".presultnext").length === 0);
      if (!withNext) {
        const rw = ov.q(".prscale-rw");
        ok(`${tag}: first-time reward line ${reward ? '"' + reward + '"' : "absent"}`, reward ? !!rw && rw.textContent === reward : !rw, rw ? rw.textContent : "none");
        const of = ov.q('[data-prgo="scale"] .prscale-offer');
        ok(`${tag}: the step button ${offer ? 'says "' + offer + '" before the round' : "promises no first-time amount"}`, offer ? !!of && of.textContent === offer : !of, of ? of.textContent : "none");
      }
      ov.unmount();
    }
  }

  /* ── 6. a "play again" round is a round: recorded, shown, and the session's reward is paid once per startPractice ── */
  console.log("\n6. one startPractice and two restartPractice rounds (the replay bug) + the once-per-session calls");
  for (const isGuest of [false, true]) {
    clearStore(); const rec = resetRec();
    const h = await mountHook({ isGuest });
    const who = isGuest ? "guest" : "member";
    h.seq.current = { notes: ["G3", "A3", "B3", "C4", "D4", "E4", "F#4", "G4"], mode: "scale", fingers: [1, 2, 3, 1, 2, 3, 4, 5], label: "G major (stage test)", key: "G", stageId: "stage-test", bossGroup: null };
    h.api.startPractice();
    const r1 = await playRound(h);
    h.api.restartPractice();
    const r2 = await playRound(h, { 3: 1 });
    h.api.restartPractice(new dom.window.MouseEvent("click"));   // the button hands its click event over
    const r3 = await playRound(h);
    ok(`${who}: three finished rounds set practiceResult three times`, h.calls.results === 3 && !!r1 && !!r2 && !!r3 && r1 !== r2 && r2 !== r3, "results " + h.calls.results);
    ok(`${who}: the second round's result is its own (one wrong press: 94%)`, !!r2 && r2.accuracy === 94 && r2.replay === true && r1.replay === false, r2 && r2.accuracy + "% replay " + r2.replay);
    ok(`${who}: earnCoins once in the three rounds`, h.calls.earn.length === 1, JSON.stringify(h.calls.earn));
    ok(`${who}: the practice gainExp (quest) once`, h.calls.exp.filter(e => e[1].quest).length === 1 && h.calls.exp.length === 1, JSON.stringify(h.calls.exp));
    ok(`${who}: logPractice once`, rec.logPractice === 1, String(rec.logPractice));
    ok(`${who}: bumpWeekly("games") once`, h.calls.weekly.filter(w => w[0] === "games").length === 1, JSON.stringify(h.calls.weekly));
    ok(`${who}: the gem request once`, h.calls.gem === 1, String(h.calls.gem));
    const drillRows = rec.activity.filter(a => a[0] === "drill" && a[5] === undefined);
    ok(`${who}: logActivity("drill", ...) three times, one per round`, drillRows.length === 3 && drillRows[1][3] === 1 && drillRows[0][3] === 0, drillRows.map(a => a[2] + "/" + a[3]).join(" "));
    if (isGuest) {
      ok("guest: fetchChatCompletion never, jevTask never", rec.chat === 0 && rec.jev === 0, `chat ${rec.chat} jev ${rec.jev}`);
      ok("guest: no result waits for an AI line (aiLoading false)", r1.aiLoading === false && r2.aiLoading === false && r3.aiLoading === false);
    } else {
      ok("member: fetchChatCompletion once and jevTask once in the three-round session", rec.chat === 1 && rec.jev === 1, `chat ${rec.chat} jev ${rec.jev}`);
      ok("member: the replay rounds do not wait for an AI line", r2.aiLoading === false && r3.aiLoading === false);
    }
    const lc = tracked("lesson_complete");
    ok(`${who}: lesson_complete tracked once, with first: true (nothing was ever finished on this device)`, lc.length === 1 && lc[0].first === true && lc[0].kind === "drill" && lc[0].guest === isGuest, JSON.stringify(lc));
    // a second session on the same device: tracked again, and no longer the first
    h.api.exitPractice(); await sleep(30);
    h.seq.current = chordDrill();
    h.api.startPractice();
    await playRound(h);
    const lc2 = tracked("lesson_complete");
    ok(`${who}: the next session is tracked once more, without first`, lc2.length === 2 && !("first" in lc2[1]), JSON.stringify(lc2));
    ok(`${who}: and it is paid like a session (earnCoins twice in all)`, h.calls.earn.length === 2, JSON.stringify(h.calls.earn));
    h.unmount();
  }

  /* ── 7. the melodic-minor lesson is the 15 notes it teaches, with every finger, for both hands and after a hand switch ── */
  console.log("\n7. melodic minor: 15 notes (not 29), 15 fingers; a major scale is still 15");
  {
    clearStore(); resetRec();
    const mel = scaleSeq("melodic_minor", "C", "right");
    ok("the lesson's own sequence: 15 notes ending on its first note", mel.notes.length === 15 && mel.notes[0] === mel.notes[14], mel.notes.join(" "));
    const RH = [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1], LH = [5, 4, 3, 2, 1, 3, 2, 1, 2, 3, 1, 2, 3, 4, 5];
    const h = await mountHook({ hand0: "right" });
    h.seq.current = mel; h.api.startPractice(); await sleep(40);
    ok("right hand: the target is those 15 notes, not mirrored into 29", eq(h.api.practiceTargetRef.current, mel.notes), "length " + h.api.practiceTargetRef.current.length);
    ok("right hand: 15 fingers, none missing (1 2 3 1 2 3 4 5 4 3 2 1 3 2 1)", eq(h.api.practiceFingers, RH), JSON.stringify(h.api.practiceFingers));
    h.setHand("left"); await sleep(50);
    ok("after a switch to the left hand: 15 fingers of the left hand's table", eq(h.api.practiceFingers, LH), JSON.stringify(h.api.practiceFingers));
    h.setHand("right"); await sleep(50);
    ok("and back to the right hand", eq(h.api.practiceFingers, RH), JSON.stringify(h.api.practiceFingers));
    const res = await playRound(h);
    ok("the round ends after 15 notes with a result", !!res && res.total === 15 && res.accuracy === 100, res && res.total + " notes");
    h.unmount();
    const hl = await mountHook({ hand0: "left" });
    hl.seq.current = scaleSeq("melodic_minor", "C", "left"); hl.api.startPractice(); await sleep(40);
    ok("started with the left hand: 15 notes and the left hand's 15 fingers", hl.api.practiceTargetRef.current.length === 15 && eq(hl.api.practiceFingers, LH), JSON.stringify(hl.api.practiceFingers));
    hl.unmount();
    for (const [typeId, want] of [["major", 15], ["natural_minor", 15], ["harmonic_minor", 15]]) {
      const hm = await mountHook();
      hm.seq.current = scaleSeq(typeId); hm.api.startPractice(); await sleep(40);
      const t = hm.api.practiceTargetRef.current;
      ok(`${typeId}: 8 notes up are still drilled up and back (${want} notes), 15 fingers`, t.length === want && t[0] === t[14] && eq(hm.api.practiceFingers, RH), t.length + " notes " + JSON.stringify(hm.api.practiceFingers));
      hm.unmount();
    }
    // a saved melodic-minor drill replayed from the Drill Deck is the same 15 notes
    const hd = await mountHook();
    hd.seq.current = mel; hd.api.startPractice(); await playRound(hd);
    const saved = hookMod.readPracticeBests()[mel.label];
    hd.api.exitPractice(); await sleep(30);
    hd.api.replayDrill(saved); await sleep(40);
    ok("Drill Deck replay of the melodic minor: 15 notes again, and the same scale (type and key kept)", hd.api.practiceTargetRef.current.length === 15 && saved.scaleType === "melodic_minor" && saved.keyId === "C", hd.api.practiceTargetRef.current.length + " " + saved.scaleType);
    hd.unmount();
  }

  /* ── 8. the guide: startPractice reads lastSeq.guide, restartPractice({ guide }) changes it, nothing else does ── */
  console.log("\n8. the guide (lights on / lights off)");
  {
    clearStore(); resetRec();
    const h = await mountHook();
    h.seq.current = scaleSeq("major"); h.api.startPractice(); await sleep(40);
    ok('startPractice: the guide is "full" unless the sequence asks otherwise', h.api.practiceGuide === "full");
    h.api.restartPractice({ guide: "off" }); await sleep(40);
    ok('restartPractice({ guide: "off" }) makes practiceGuide "off"', h.api.practiceGuide === "off");
    h.api.restartPractice(new dom.window.MouseEvent("click")); await sleep(40);
    ok("restartPractice(aMouseEvent) leaves the guide as it was (off)", h.api.practiceGuide === "off");
    h.api.restartPractice("block"); await sleep(40);
    ok('restartPractice("block") leaves the guide as it was (off)', h.api.practiceGuide === "off");
    h.api.restartPractice(); await sleep(40);
    ok("restartPractice() leaves the guide as it was (off)", h.api.practiceGuide === "off");
    h.api.restartPractice({ guide: "full" }); await sleep(40);
    h.api.restartPractice({ guide: "dim" }); await sleep(40);
    ok('restartPractice({ guide: "full" }) turns the lights back on; an unknown guide changes nothing', h.api.practiceGuide === "full");
    ok('going back to the lights is logged once as kind "scale", "stepdown"', usageOf("scale").filter(u => u === "stepdown").length === 1, usageOf("scale").join(","));
    h.api.exitPractice(); await sleep(30);
    h.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); h.api.startPractice(); await sleep(40);
    ok('startPractice reads lastSeq.current.guide: "off" starts with the lights off', h.api.practiceGuide === "off");
    h.api.exitPractice(); await sleep(30);
    h.seq.current = { ...chordDrill(), guide: "off" }; h.api.startPractice(); await sleep(40);
    ok("a chord drill never starts with the lights off", h.api.practiceGuide === "full");
    h.api.restartPractice({ guide: "off" }); await sleep(40);
    ok("and restartPractice({ guide: \"off\" }) does not turn a chord drill's lights off", h.api.practiceGuide === "full");
    h.unmount();
  }

  /* ── 9. marks: only a full scale round of the scale card writes them; the result table; the first-time reward ── */
  console.log("\n9. a full scale round writes the marks; the result rows (en); the first-time reward 10 / 20 / 40");
  const today = SP.scaleDay(Date.now());
  {
    clearStore(); const rec = resetRec();
    const h = await mountHook();
    const pays = () => h.markPays();
    h.seq.current = scaleSeq("major"); h.api.startPractice();

    // lights on, 71%: no mark, nothing written to the map, nothing paid
    let r = await playRound(h, misses(6));
    ok("lights on 71%: no mark; tg_scale_prog is not written, tg_scale_last is", r.accuracy === 71 && !("tg_scale_prog" in store) && readJSON("tg_scale_last").accuracy === 71 && r.scale.event === "none" && r.scale.level === 0, JSON.stringify(r.scale));
    ok("firstTry = total minus the notes that drew a wrong press (15 - 6 = 9), not worked back from the percentage", r.scale.firstTry === 9 && r.scale.total === 15 && Object.keys(r.wrongByIdx).length === 6);
    ok("under the pass mark nothing is paid for a mark", pays().coins.length === 0 && pays().exp.length === 0 && r.scale.reward === 0, JSON.stringify(pays()));
    await checkRow("lights on, under 75% (member)", r, { lines: ["9 of 15 first try. Slow is fine."], button: "Practise just these 6 notes", offer: null });
    {   // a member's step IS the missed-notes drill; a guest keeps the free restart as the step, with the drill as the quiet button beside it
      let spot = 0, restart = [];
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, startSpotPractice: () => { spot += 1; }, restartPractice: (a) => restart.push(a) }));
      click(ov.q('[data-prgo="scale"]'));
      ok("member, lights on under 75: the step button starts the missed-notes drill", spot === 1 && restart.length === 0 && ov.qa('[data-prgo="spot"]').length === 0);
      ov.unmount();
      spot = 0; restart = [];
      const og = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, guestSave: () => {}, startSpotPractice: () => { spot += 1; }, restartPractice: (a) => restart.push(a) }));
      const gb = og.qa('[data-prgo="scale"]');
      ok('guest, lights on under 75: ONE [data-prgo="scale"], "Once more with lights"', gb.length === 1 && gb[0].textContent.includes("Once more with lights"), gb.map(b => b.textContent).join("|"));
      click(gb[0]);
      ok("guest: a click on it calls restartPractice({ guide: \"full\" }) and never startSpotPractice", spot === 0 && restart.length === 1 && restart[0] && restart[0].guide === "full", JSON.stringify(restart));
      const qs = og.qa('[data-prgo="spot"]');
      ok("guest: the missed-notes drill is the quiet button beside it (it rides on the same use)", qs.length === 1 && qs[0].classList.contains("prquiet") && qs[0].textContent.includes("Practise just these 6 notes"), qs.map(b => b.className).join("|"));
      og.unmount();
    }

    // lights on, 79%: the first 🔦, paid 10 once
    h.api.restartPractice();
    r = await playRound(h, misses(4));
    ok("lights on 79%: 🔦 (level 1, event lit), written for the right hand", r.accuracy === 79 && r.scale.event === "lit" && r.scale.level === 1 && eq(readJSON("tg_scale_prog"), { "major/C": { r: { lit: 79, paid: 1 } } }), store.tg_scale_prog);
    ok("tg_scale_last names the scale, the hand and the guide of this round", (() => { const l = readJSON("tg_scale_last"); return l.id === "major/C" && l.typeId === "major" && l.keyId === "C" && l.hand === "right" && l.guide === "full" && l.firstTry === 11 && l.total === 15; })(), store.tg_scale_last);
    ok("the first 🔦 pays exactly 10 coins and 10 EXP, through earnCoins / gainExp", eq(pays(), { coins: [10], exp: [10] }) && r.scale.reward === 10, JSON.stringify(pays()));
    ok("that round is a replay of the session: the session's own reward was not paid again", h.calls.earn.length === 2 && h.calls.exp.filter(e => e[1].quest).length === 1, JSON.stringify(h.calls.earn));
    await checkRow("lights on, 75-84%", r, { lines: ["🔦 You followed the lights: 11 of 15 first try."], button: "Once more with lights", reward: "+10 🪙 · +10 EXP · first time with the lights", offer: null });

    // lights on, 94%: nothing new to earn with the lights; the step is lights off, and it says what that would pay
    h.api.restartPractice();
    r = await playRound(h, { 5: 1 });
    ok("lights on 94% again: best kept (lit 94), event none, nothing paid", r.scale.event === "none" && readJSON("tg_scale_prog")["major/C"].r.lit === 94 && eq(pays(), { coins: [10], exp: [10] }) && r.scale.reward === 0, store.tg_scale_prog);
    await checkRow("lights on, 85%+", r, { lines: ["🔦 You followed the lights: 14 of 15 first try."], button: "Now lights off", reward: null, offer: "+20 🪙 the first time" });
    {
      const restart = [];
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, restartPractice: (a) => restart.push(a) }));
      click(ov.q('[data-prgo="scale"]'));
      ok('"Now lights off" calls restartPractice({ guide: "off" })', restart.length === 1 && restart[0].guide === "off", JSON.stringify(restart));
      ov.unmount();
    }

    // lights off, 83%: nothing; twice in the session: "Done for today"
    h.api.restartPractice({ guide: "off" });
    r = await playRound(h, misses(3));
    ok("lights off 83%: not from memory (level stays 1), offFails 1, nothing paid", r.accuracy === 83 && r.scale.guide === "off" && r.scale.level === 1 && r.scale.offFails === 1 && readJSON("tg_scale_prog")["major/C"].r.mem === undefined && pays().coins.length === 1, JSON.stringify(r.scale));
    await checkRow("lights off, under 85%", r, { lines: ["12 of 15 from memory."], button: "One more look with the lights", offer: null });
    {
      const restart = [];
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, restartPractice: (a) => restart.push(a) }));
      ok('the sentence stops at "from memory." (no "another day" yet)', !ov.text().includes("another day"));
      click(ov.q('[data-prgo="scale"]'));
      ok('"One more look with the lights" calls restartPractice({ guide: "full" })', restart.length === 1 && restart[0].guide === "full", JSON.stringify(restart));
      ov.unmount();
    }
    h.api.restartPractice();
    r = await playRound(h, misses(3));
    ok("a second lights-off round under 85 in the session: offFails 2", r.scale.offFails === 2 && r.scale.guide === "off", JSON.stringify(r.scale));
    {
      let exits = 0;
      await checkRow("lights off, under 85% twice", r, { lines: ["12 of 15 from memory. Lights off can wait for another day."], button: "Done for today", offer: null });
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, exitPractice: () => { exits += 1; } }));
      click(ov.q('[data-prgo="scale"]'));
      ok('"Done for today" calls exitPractice', exits === 1);
      ov.unmount();
    }

    // lights off, 88%: the first 🌙, paid 20 once
    h.api.restartPractice();
    r = await playRound(h, misses(2));
    ok("lights off 88%: 🌙 (level 2, event mem), mem 88 and today's day written", r.accuracy === 88 && r.scale.event === "mem" && r.scale.level === 2 && eq(readJSON("tg_scale_prog"), { "major/C": { r: { lit: 94, paid: 2, mem: 88, ld: today } } }), store.tg_scale_prog);
    ok("the first 🌙 pays exactly 20 coins and 20 EXP", eq(pays(), { coins: [10, 20], exp: [10, 20] }) && r.scale.reward === 20, JSON.stringify(pays()));
    const NEXTSCALE = { label: "Next scale: G Major", go: () => {} };
    await checkRow("lights off, 85%+, first time", r, { lines: ["🌙 You played C Major from memory, right hand: 13 of 15 first try.", "Play it again on a later day to see it is still there."], button: "Next scale: G Major", extra: { scaleNext: NEXTSCALE }, reward: "+20 🪙 · +20 EXP · first time lights off" });
    {
      let exits = 0, went = 0;
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, scaleNext: null, exitPractice: () => { exits += 1; } }));
      const b = ov.q('[data-prgo="scale"]');
      ok('with scaleNext null after a 🌙 result the step button reads "Done for today"', !!b && b.textContent.trim() === "Done for today", b && b.textContent);
      click(b);
      ok("and it calls exitPractice", exits === 1);
      ov.unmount();
      const on = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, scaleNext: { label: "Next scale: G Major", go: () => { went += 1; } } }));
      click(on.q('[data-prgo="scale"]'));
      ok("with scaleNext given the button calls its go()", went === 1);
      on.unmount();
      const og = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, guestSave: () => {}, scaleNext: NEXTSCALE }));
      ok('guest, 🌙 result: "Saved on this device. Log in to keep it." (and not the later-day line)', og.text().includes("Saved on this device. Log in to keep it.") && !og.text().includes("Play it again on a later day"), (og.q(".prscale-sub") || {}).textContent);
      og.unmount();
    }

    // lights off again the same day: no new mark, nothing paid
    h.api.restartPractice();
    r = await playRound(h);
    ok("lights off 100% the same day: event none, best mem kept (100), nothing paid", r.scale.event === "none" && r.scale.level === 2 && readJSON("tg_scale_prog")["major/C"].r.mem === 100 && eq(pays(), { coins: [10, 20], exp: [10, 20] }), store.tg_scale_prog);
    await checkRow("lights off, 85%+, same day again", r, { lines: ["🌙 From memory again: 15 of 15 first try."], button: "Next scale: G Major", extra: { scaleNext: NEXTSCALE }, reward: null });

    // a later day (the last lights-off pass is moved to yesterday), but in THIS sitting: the scale was just played, so the round is warm
    // (review 2026-12-12: ☀️ is one lights-off round started cold). The pass is recorded like a same-day one: no ☀️, no 40, the check stays ready.
    { const m = readJSON("tg_scale_prog"); m["major/C"].r.ld = today - 1; store.tg_scale_prog = JSON.stringify(m); }
    h.api.restartPractice();
    r = await playRound(h, { 9: 1 });
    ok("a later-day lights-off pass straight after rounds of the same scale (warm): event none, ld and kept unchanged, nothing paid", r.scale.event === "none" && r.scale.warm === true && r.scale.level === 2 && eq(readJSON("tg_scale_prog"), { "major/C": { r: { lit: 94, paid: 2, mem: 100, ld: today - 1 } } }) && eq(pays(), { coins: [10, 20], exp: [10, 20] }) && r.scale.reward === 0, store.tg_scale_prog);
    ok("and the check is still ready (scaleDue names it)", (() => { const d = SP.scaleDue(readJSON("tg_scale_prog"), Date.now()); return !!d && d.typeId === "major" && d.keyId === "C" && d.hand === "right"; })());
    await checkRow("lights off, 85%+, a later day but warm", r, { lines: ["🌙 From memory again: 14 of 15 first try."], button: "Next scale: G Major", extra: { scaleNext: NEXTSCALE }, reward: null });
    ok("in that whole session the session's own reward was paid once and the two marks once each: 3 earnCoins calls", h.calls.earn.length === 3 && h.calls.exp.length === 3, JSON.stringify(h.calls.earn));
    h.api.exitPractice(); await sleep(30);
    h.unmount();

    // the later day itself: a new visit (a fresh page), the check started cold with the lights off: ☀️, paid 40 once
    {   // before the round the live screen says what it would pay: ☀️ +40 (and nothing when the round would be warm)
      const ov = await mountOverlay(OverlayReal, overlayProps({ guide: "off", scaleCell: { typeId: "major", keyId: "C" } }));
      const of = ov.q(".practiceoffer");
      ok('before a cold later-day round the practice screen shows "☀️ +40 🪙 the first time"', !!of && of.textContent === "☀️ +40 🪙 the first time", of && of.textContent);
      await ov.rerender(overlayProps({ guide: "off", scaleCell: { typeId: "major", keyId: "C" }, practiceIdx: 1 }));
      ok("and it leaves the screen once the first key is played", !ov.q(".practiceoffer"));
      await ov.rerender(overlayProps({ guide: "off", scaleCell: { typeId: "major", keyId: "C" }, scaleWarm: true }));
      ok("a warm round's live screen promises no ☀️ reward", !ov.q(".practiceoffer"), ov.q(".practiceoffer") && ov.q(".practiceoffer").textContent);
      ov.unmount();
    }
    const hk = await mountHook();
    hk.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); hk.api.startPractice();
    r = await playRound(hk, { 9: 1 });
    ok("lights off on a later day, started cold: ☀️ (level 3, event kept, gapDays 1)", r.scale.event === "kept" && r.scale.warm === false && r.scale.level === 3 && r.scale.gapDays === 1 && eq(readJSON("tg_scale_prog"), { "major/C": { r: { lit: 94, paid: 3, mem: 100, ld: today, kept: 1 } } }), store.tg_scale_prog);
    ok("the first ☀️ pays exactly 40 coins and 40 EXP", eq(hk.markPays(), { coins: [40], exp: [40] }) && r.scale.reward === 40, JSON.stringify(hk.markPays()));
    await checkRow("lights off, 85%+, a later day", r, { lines: ["☀️ Still there after 1 day. You can play C Major from memory, right hand.", "Play it for someone at home."], button: "Next scale: G Major", extra: { scaleNext: NEXTSCALE }, reward: "+40 🪙 · +40 EXP · first time still there on a later day" });
    hk.unmount();

    // three days later again (another cold start): "kept" comes back, the reward does not
    { const m = readJSON("tg_scale_prog"); m["major/C"].r.ld = today - 3; store.tg_scale_prog = JSON.stringify(m); }
    const h3 = await mountHook();
    h3.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); h3.api.startPractice();
    r = await playRound(h3);
    ok("the next later-day pass: event kept again (kept 2, gapDays 3) and nothing is paid", r.scale.event === "kept" && r.scale.gapDays === 3 && readJSON("tg_scale_prog")["major/C"].r.kept === 2 && eq(h3.markPays(), { coins: [], exp: [] }) && r.scale.reward === 0, store.tg_scale_prog);
    await checkRow("lights off, 85%+, three days later", r, { lines: ["☀️ Still there after 3 days. You can play C Major from memory, right hand."], button: "Next scale: G Major", extra: { scaleNext: NEXTSCALE }, reward: null });
    ok('GA4: scale_mark for levels 1, 2, 3 and scale_kept with the gap, numbers only', eq(tracked("scale_mark").map(p => p.level), [1, 2, 3]) && eq(tracked("scale_kept").map(p => p.gap_days), [1, 3]), JSON.stringify(rec.track.filter(t => /^scale_/.test(t[0]))));
    h3.unmount();

    // the left hand has its own record and its own rewards
    const hl = await mountHook({ hand0: "left" });
    hl.seq.current = scaleSeq("major", "C", "left"); hl.api.startPractice();
    r = await playRound(hl, { 2: 1 });
    ok("the left hand is recorded under l, with its own first 🔦 (+10)", r.scale.hand === "left" && r.scale.event === "lit" && readJSON("tg_scale_prog")["major/C"].l.lit === 94 && readJSON("tg_scale_prog")["major/C"].r.paid === 3 && eq(hl.markPays(), { coins: [10], exp: [10] }), store.tg_scale_prog);
    hl.unmount();

    // a learner who starts with the lights off: 🌙 at once, 20 (the skipped 🔦 is closed with it)
    clearStore(); resetRec();
    const ho = await mountHook();
    ho.seq.current = scaleSeq("major", "G", "right", { guide: "off" }); ho.api.startPractice();
    r = await playRound(ho);
    ok('"I know this one": lights off first gives 🌙 and 20, and no 10 for the skipped 🔦', r.scale.event === "mem" && r.scale.level === 2 && eq(ho.markPays(), { coins: [20], exp: [20] }) && eq(readJSON("tg_scale_prog"), { "major/G": { r: { mem: 100, ld: today, paid: 2 } } }), store.tg_scale_prog);
    ho.api.restartPractice({ guide: "full" });
    r = await playRound(ho);
    ok("then with the lights: no 🔦 payment afterwards", r.scale.event === "none" && eq(ho.markPays(), { coins: [20], exp: [20] }), JSON.stringify(ho.markPays()));
    ho.unmount();

    // two devices: the marks arrive by merge already paid for; this device pays nothing for them again
    clearStore(); resetRec();
    store.tg_scale_prog = JSON.stringify({ "major/C": { r: { lit: 90, mem: 90, ld: today, paid: 2 } } });   // what the nestmax merge leaves after the other device earned and was paid for 🔦 and 🌙
    const hm = await mountHook();
    hm.seq.current = scaleSeq("major"); hm.api.startPractice();
    await playRound(hm);
    hm.api.restartPractice({ guide: "off" });
    await playRound(hm);
    ok("after a merge from another device that was paid for 🔦 and 🌙: playing both here pays nothing for a mark", eq(hm.markPays(), { coins: [], exp: [] }) && hm.calls.earn.length === 1, JSON.stringify(hm.calls.earn));
    hm.unmount();
  }

  /* ── 10. what never touches a mark: a missed-notes drill, an octave run, a chord drill ── */
  console.log("\n10. a missed-notes round, an octave run and a chord drill leave tg_scale_prog and tg_scale_last untouched");
  {
    clearStore(); resetRec();
    const h = await mountHook();
    h.seq.current = scaleSeq("major"); h.api.startPractice();
    let r = await playRound(h, { 3: 2, 6: 1 });
    const keysBefore = [store.tg_scale_prog, store.tg_scale_last];
    ok("a full round first (83%, F and B missed): both keys written", !!keysBefore[0] && !!keysBefore[1] && r.accuracy === 83, store.tg_scale_prog);
    const spot = h.api.startSpotPractice(); await sleep(40);
    ok("the missed-notes drill starts from that result with exactly the missed notes (F4 and B4)", !!spot && eq(h.api.practiceTargetRef.current, ["F4", "B4"]), JSON.stringify(h.api.practiceTargetRef.current));
    ok("each of them keeps the finger it has in the scale (F is 1, B is 4), not the table's first two", eq(h.api.practiceFingers, [1, 4]), JSON.stringify(h.api.practiceFingers));
    ok("a missed-notes drill always shows its lights", h.api.practiceGuide === "full");
    ok('its label is the scale\'s label with "missed notes" in the learner\'s language (not the builder\'s Thai tag)', h.api.practiceLabelRef.current === "Major Scale · C · missed notes", h.api.practiceLabelRef.current);
    r = await playRound(h, { 0: 1 });
    ok("missed-notes round: practiceResult.scale is null and both keys are untouched", !!r && r.scale === null && r.spotUsed === true && store.tg_scale_prog === keysBefore[0] && store.tg_scale_last === keysBefore[1]);
    ok("its result offers the way back (scaleBack)", r.scaleBack === true);
    {
      let back = 0;
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, practiceTarget: ["F4", "B4"], resumeScale: () => { back += 1; return true; } }));
      const b = ov.qa('[data-prgo="scale"]');
      ok('after a missed-notes round: today\'s line and ONE step "Back to the whole scale"', b.length === 1 && b[0].textContent.includes("Back to the whole scale") && !!ov.q(".presultmsg") && ov.qa(".presultnext").length === 0 && ov.qa('[data-prgo="spot"]').length === 0, b.map(x => x.textContent).join("|"));
      click(b[0]);
      ok("it calls resumeScale", back === 1);
      ov.unmount();
    }
    h.api.exitPractice(); await sleep(30);
    ok("leaving from a missed-notes drill puts the scale's own sequence back on lastSeq (the lesson page's Practice button starts the scale)", !h.seq.current.isSpot && h.seq.current.notes.length === 8 && h.seq.current.stageId === "scale", JSON.stringify(h.seq.current.notes));

    h.seq.current = octaveRun(); h.api.startPractice();
    r = await playRound(h);
    ok("octave run (29 notes, no stage): scale null, keys untouched", !!r && r.total === 29 && r.scale === null && store.tg_scale_prog === keysBefore[0] && store.tg_scale_last === keysBefore[1], r && String(r.total));
    h.api.exitPractice(); await sleep(30);
    h.seq.current = chordDrill(); h.api.startPractice();
    r = await playRound(h, { 1: 1 });
    ok("chord drill: scale null, keys untouched", !!r && r.scale === null && store.tg_scale_prog === keysBefore[0] && store.tg_scale_last === keysBefore[1]);
    const chordResult = r;
    h.api.exitPractice(); await sleep(30);
    // a boss run that happens to be a scale, and a scale without its type and key, are not rounds of the scale card either
    h.seq.current = { ...scaleSeq("major"), bossGroup: "foundation" }; h.api.startPractice();
    r = await playRound(h);
    ok("a boss run of the scale: scale null", r.scale === null && store.tg_scale_last === keysBefore[1]);
    h.api.exitPractice(); await sleep(30);
    h.seq.current = { ...scaleSeq("major"), scaleType: undefined }; h.api.startPractice();
    r = await playRound(h);
    ok("a scale sequence that does not say which scale it is: scale null", r.scale === null && store.tg_scale_last === keysBefore[1]);
    h.unmount();

    /* the result of a drill that is not a scale is drawn exactly as before round 2 */
    const props = (extra = {}) => overlayProps({ practiceModeRef: { current: "chord" }, practiceTarget: ["C4", "E4", "G4"], practiceFingers: [1, 3, 5], practiceLabel: chordResult.label, practiceResult: chordResult, ...extra });
    const variants = [["plain", {}], ["with the Next card", { nextStep: { id: "x", label: "Next: Song Practice", go: () => {} } }], ["a guest", { guestSave: () => {} }],
      ["two weak rounds in a row", { practiceResult: { ...chordResult, accuracy: 50, wrongByIdx: {}, prevBest: { accuracy: 50, bestStreak: 1, hist: [50] } } }],
      ["three clean rounds, metronome on", { practiceResult: { ...chordResult, accuracy: 100, wrongByIdx: {}, prevBest: { accuracy: 100, bestStreak: 3, hist: [100, 100] } }, metroBpm: 80, onSetTempo: () => {} }]];
    let same = 0, structure = 0;
    for (const [name, extra] of variants) {
      const now = await mountOverlay(OverlayReal, props(extra));
      const html = now.el.innerHTML;
      if (!now.q('[data-prgo="scale"]') && !now.q(".prscalebox") && !!now.q(".presultmsg")) structure++;
      now.unmount();
      if (OverlayBase) {
        const stub = await mountOverlay((await import(pathToFileURL(`${OUT}/ovroot/PracticeOverlay.js`).href)).PracticeOverlay, props(extra));
        const cur = stub.el.innerHTML; stub.unmount();
        const was = await mountOverlay(OverlayBase, props(extra));
        const old = was.el.innerHTML; was.unmount();
        if (cur === old && cur.length > 500) same++; else console.log("    (differs: " + name + ")");
      }
      void html;
    }
    ok("chord drill result: no scale sentence, no scale step, its own message (5 variants)", structure === variants.length, structure + " of " + variants.length);
    if (OverlayBase) ok("chord drill result: the markup is byte for byte what the overlay drew before round 2 (5 variants, incl. the three .presultnext suggestions)", same === variants.length, same + " of " + variants.length);
    else console.log("  (skipped: the pre-round-2 overlay could not be read from git commit " + BASE_COMMIT.slice(0, 9) + ", so the byte comparison did not run)");
    {
      const weak = await mountOverlay(OverlayReal, props(variants[3][1]));
      const clean = await mountOverlay(OverlayReal, props(variants[4][1]));
      ok("other drills keep their .presultnext suggestions (drill the missed notes; 10% faster and the other hand)", weak.qa(".presultnext").length === 1 && clean.qa(".presultnext").length === 2, weak.qa(".presultnext").length + " / " + clean.qa(".presultnext").length);
      weak.unmount(); clean.unmount();
    }
  }

  /* ── 11. one scale session: offFails, resumeScale, and what the hook tells guestStart (owner decision 3) ── */
  console.log("\n11. the scale session: offFails resets with startPractice, resumeScale, the guest's free follow-up steps");
  {
    clearStore(); resetRec();
    const h = await mountHook({ isGuest: true });
    h.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); h.api.startPractice();
    let r = await playRound(h, misses(3));
    h.api.restartPractice();
    r = await playRound(h, misses(3));
    ok("two lights-off rounds under 85 in one session: offFails 2", r.scale.offFails === 2);
    h.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); h.api.startPractice();
    r = await playRound(h, misses(3));
    ok("a new startPractice resets it: offFails 1", r.scale.offFails === 1, String(r.scale.offFails));
    h.unmount();

    clearStore(); resetRec();
    const g = await mountHook({ isGuest: true });
    const SID = "major/C|right";
    g.seq.current = scaleSeq("major"); g.api.startPractice();
    ok('the scale\'s own start goes through guestStart("practice", { scale: "major/C|right", ride: false })', eq(g.calls.guest, [["practice", { scale: SID, ride: false }]]), JSON.stringify(g.calls.guest));
    r = await playRound(g, { 3: 1, 6: 1 });
    g.api.restartPractice(); await sleep(30);
    ok("the free restart does not call guestStart at all", g.calls.guest.length === 1);
    r = await playRound(g, { 3: 1, 6: 1 });
    g.calls.guest.length = 0;
    g.api.startSpotPractice(); await sleep(40);
    ok("the missed-notes drill of that scale: guestStart once, as a follow-up step of the same session (ride: true)", eq(g.calls.guest, [["practice", { scale: SID, ride: true }]]) && eq(g.api.practiceTargetRef.current, ["F4", "B4"]), JSON.stringify(g.calls.guest));
    r = await playRound(g);
    g.calls.guest.length = 0;
    const went = g.api.resumeScale("full"); await sleep(40);
    ok('resumeScale("full") after a missed-notes round restores the 15-note target, lights on', went === true && g.api.practiceTargetRef.current.length === 15 && eq(g.api.practiceTargetRef.current, TARGET15) && g.api.practiceGuide === "full", g.api.practiceTargetRef.current.length + " notes");
    ok('and calls guestStart("practice") exactly once, as a follow-up step (ride: true)', g.calls.guest.length === 1 && g.calls.guest[0][0] === "practice" && eq(g.calls.guest[0][1], { scale: SID, ride: true }), JSON.stringify(g.calls.guest));
    r = await playRound(g);
    ok("the round after the way back is a full scale round again (marks, 100%)", !!r.scale && r.scale.accuracy === 100 && r.scale.guide === "full");
    g.calls.guest.length = 0;
    g.api.restartPractice({ guide: "off" }); await sleep(30);
    ok("lights off right after lights on is the same round restarted: no guestStart", g.calls.guest.length === 0 && g.api.practiceGuide === "off");
    r = await playRound(g, { 2: 1, 7: 1 });
    g.api.startSpotPractice(); await sleep(40);
    r = await playRound(g);
    g.calls.guest.length = 0;
    g.api.resumeScale(); await sleep(40);
    ok("resumeScale() with no guide goes back to the scale as it was last played (lights off)", g.api.practiceGuide === "off" && g.api.practiceTargetRef.current.length === 15);
    // the other hand is another session
    g.setHand("left"); await sleep(50);
    await playRound(g, { 4: 1 });
    g.calls.guest.length = 0;
    g.api.startSpotPractice(); await sleep(40);
    ok("after a switch to the other hand the missed-notes drill is NOT a follow-up of the session (ride: false)", g.calls.guest.length === 1 && eq(g.calls.guest[0][1], { scale: "major/C|left", ride: false }), JSON.stringify(g.calls.guest));
    // leaving the practice screen ends the session
    g.api.exitPractice(); await sleep(30);
    ok("after exitPractice there is no scale to go back to (resumeScale returns false, no guestStart)", (g.calls.guest.length = 0, g.api.resumeScale()) === false && g.calls.guest.length === 0);
    g.seq.current = scaleSeq("major"); g.api.startPractice(); await sleep(30);
    ok("and the next start of the same scale is an ordinary start (ride: false)", eq(g.calls.guest, [["practice", { scale: "major/C|left", ride: false }]]), JSON.stringify(g.calls.guest));
    // another scale: its own session
    g.api.exitPractice(); await sleep(30); g.setHand("right"); await sleep(40);
    g.calls.guest.length = 0;
    g.seq.current = scaleSeq("major", "G"); g.api.startPractice(); await sleep(30);
    ok("another scale names another session", eq(g.calls.guest, [["practice", { scale: "major/G|right", ride: false }]]), JSON.stringify(g.calls.guest));
    g.api.exitPractice(); await sleep(30);
    // a drill that is not a scale of the scale card is counted as before: no session, no ride
    g.calls.guest.length = 0;
    g.seq.current = octaveRun(); g.api.startPractice();
    await playRound(g, { 3: 1 });
    g.api.startSpotPractice(); await sleep(40);
    ok('an octave run and its missed-notes drill: guestStart("practice") twice, with no session (counted as before)', eq(g.calls.guest, [["practice", null], ["practice", null]]), JSON.stringify(g.calls.guest));
    g.api.exitPractice(); await sleep(30);
    // a start the preview refuses opens nothing
    g.unmount();
    const refused = await mountHook({ isGuest: true, guestImpl: () => false });
    refused.seq.current = scaleSeq("major"); refused.api.startPractice(); await sleep(40);
    ok("a start guestStart refuses opens no practice and no session", refused.api.practiceOpen === false && refused.api.practiceActiveRef.current === false);
    refused.unmount();
  }

  /* ── 12. usage rows of kind "scale" ── */
  console.log("\n12. usage rows (kind \"scale\")");
  {
    clearStore(); resetRec();
    const h = await mountHook();
    h.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); h.api.startPractice();
    await playRound(h, { 4: 1 });
    const rows = usageOf("scale");
    ok('a passed lights-off round sends "round:off:pass" and "mark:2:r"', rows.includes("round:off:pass") && rows.includes("mark:2:r"), rows.join(", "));
    ok('and "relit:1" for the one note whose light came back', rows.includes("relit:1"), rows.join(", "));
    resetRec();
    h.api.restartPractice(); await sleep(30);
    for (const n of TARGET15.slice(0, 5)) h.api.handlePlayedNote({ note: n, freq: null, source: "screen" });
    h.api.exitPractice(); await sleep(30);
    ok('leaving a lights-off round midway sends "exit:off"', eq(usageOf("scale"), ["exit:off"]), usageOf("scale").join(", "));
    resetRec();
    h.seq.current = scaleSeq("major", "C", "left"); h.api.startPractice();
    await playRound(h, misses(6));
    ok('a lit round under 75 sends "round:full:retry" and no mark', eq(usageOf("scale"), ["round:full:retry"]), usageOf("scale").join(", "));
    h.api.exitPractice(); await sleep(30);
    ok("leaving from a result screen is not an exit midway", eq(usageOf("scale"), ["round:full:retry"]), usageOf("scale").join(", "));
    resetRec();
    h.seq.current = chordDrill(); h.api.startPractice(); await sleep(30);
    h.api.handlePlayedNote({ note: "C4", freq: null, source: "screen" });
    h.api.exitPractice(); await sleep(30);
    ok('a chord drill left midway sends no "scale" row', usageOf("scale").length === 0, usageOf("scale").join(", "));
    h.unmount();
  }

  /* ── 13. the last note of a whole scale: its tonic chord, soft, instead of the UI blip ── */
  console.log("\n13. a whole scale ends on its tonic chord");
  {
    clearStore(); let rec = resetRec();
    const h = await mountHook();
    h.seq.current = { ...scaleSeq("natural_minor", "C"), stageId: undefined }; h.api.startPractice();   // no stage: nothing is unlocked by this round
    await playRound(h); await sleep(260);
    const soft = rec.notes.filter(n => n[2] === 0.3);
    ok("C natural minor: C, E flat and G, soft (0.3) and no longer than a second", eq(soft.map(n => n[0]), ["C4", "D#4", "G4"]) && soft.every(n => n[1] <= 1), JSON.stringify(soft));
    ok("no click / reward blip on top of it", !rec.ui.includes("click") && !rec.ui.includes("reward"), rec.ui.join(","));
    h.api.exitPractice(); await sleep(30);
    rec = resetRec();
    h.seq.current = chordDrill(); h.api.startPractice();
    await playRound(h); await sleep(260);
    ok("a chord drill keeps the UI cue and gets no chord", rec.notes.filter(n => n[2] === 0.3).length === 0 && rec.ui.some(k => k === "click" || k === "reward" || k === "levelup"), rec.ui.join(","));
    h.api.exitPractice(); await sleep(30);
    rec = resetRec();
    h.seq.current = scaleSeq("major"); h.api.startPractice();   // in this harness every pass of a stage is its first: the stage-unlocked celebration
    await playRound(h); await sleep(260);
    ok("a round that unlocks its stage keeps the fanfare, and the chord stays out of its way", rec.ui.includes("levelup") && rec.notes.filter(n => n[2] === 0.3).length === 0, rec.ui.join(","));
    h.api.restartPractice();
    rec = resetRec();
    await playRound(h, { 3: 1, 9: 1 }); await sleep(260);
    ok("a missed-notes drill cut from it ends without the chord", (h.api.startSpotPractice(), true) && (await playRound(h), await sleep(260), true) && rec.notes.filter(n => n[2] === 0.3).length === 0, JSON.stringify(rec.notes.filter(n => n[2] === 0.3)));
    h.unmount();
  }

  /* ── 14. lights off on the practice screen (the real Piano) ── */
  console.log("\n14. the practice screen with the lights off");
  {
    clearStore(); resetRec();
    const lit = await mountOverlay(OverlayReal, overlayProps({ guide: "full" }));
    ok("lights on (control): one key has class lit, the name box reads C, the finger hand is drawn", lit.qa(".pk.lit").length === 1 && lit.q(".practicenow-note.target").textContent === "C" && !!lit.q(".fhand") && lit.q(".practicenow").getAttribute("data-guide") === "full");
    lit.unmount();
    const off = await mountOverlay(OverlayReal, overlayProps({ guide: "off" }));
    ok("lights off: no key has class lit", off.qa(".pk").length > 10 && off.qa(".pk.lit").length === 0, off.qa(".pk.lit").length + " lit of " + off.qa(".pk").length);
    ok('the name box reads "?"', off.q(".practicenow-note.target").textContent === "?");
    ok("there is no finger drawing, no finger number on a key and no sung name", !off.q(".fhand") && !off.q(".pk .finger") && !off.q(".practicenow-sol"));
    const chips = off.qa(".pchip").map(c => c.textContent);
    ok('all 15 unplayed chips read "•" (and so do their tooltips)', chips.length === 15 && chips.every(c => c === "•") && off.qa(".pchip").every(c => c.getAttribute("title") === "•"), chips.join(""));
    ok('the hint reads "Play it from memory 🌙"', off.q(".practicetip").textContent.includes("Play it from memory 🌙") && off.q(".practicetip").classList.contains("mem"));
    // one miss recorded for the current note: its light and its name come back
    await off.rerender(overlayProps({ guide: "off", practiceMiss: 1, practiceWrongByIdxRef: { current: new Map([[0, 1]]) } }));
    ok("after one miss on the current note its key is lit", off.qa(".pk.lit").length === 1 && off.q(".pk.lit .kn").textContent === "C", off.qa(".pk.lit").length + " lit");
    ok("and its note name, finger and chip are shown; the notes after it stay hidden", off.q(".practicenow-note.target").textContent === "C" && !!off.q(".fhand") && off.qa(".pchip")[0].textContent === "C" && off.qa(".pchip").slice(1).every(c => c.textContent === "•"), off.qa(".pchip").map(c => c.textContent).join(""));
    // the next note is hidden again, the notes already played show their names
    await off.rerender(overlayProps({ guide: "off", practiceIdx: 1, practiceMiss: 1, practiceWrongByIdxRef: { current: new Map([[0, 1]]) } }));
    ok('the next note is hidden again ("?"), the played one keeps its name', off.qa(".pk.lit").length === 0 && off.q(".practicenow-note.target").textContent === "?" && off.qa(".pchip")[0].textContent === "C" && off.qa(".pchip")[1].textContent === "•");
    off.unmount();
    // "Now come down" at the top note, for one second
    const turn = await mountOverlay(OverlayReal, overlayProps({ practiceIdx: 7 }));
    ok('no "Now come down" before the top note is played', !turn.q(".practiceturn"));
    await turn.rerender(overlayProps({ practiceIdx: 8 }));
    ok('"Now come down ⬇" right after the top note', !!turn.q(".practiceturn") && turn.q(".practiceturn").textContent === "Now come down ⬇", turn.q(".practiceturn") && turn.q(".practiceturn").textContent);
    await sleep(1100);
    ok("it is gone a second later", !turn.q(".practiceturn"));
    turn.unmount();
    // what the round would pay, before the first key
    const first = await mountOverlay(OverlayReal, overlayProps({ scaleCell: { typeId: "major", keyId: "C" } }));
    ok('a first lit round shows "🔦 +10 🪙 the first time" beside the note count', !!first.q(".practiceoffer") && first.q(".practiceoffer").textContent === "🔦 +10 🪙 the first time", first.q(".practiceoffer") && first.q(".practiceoffer").textContent);
    await first.rerender(overlayProps({ scaleCell: { typeId: "major", keyId: "C" }, guide: "off" }));
    ok('lights off on a fresh scale: "🌙 +20 🪙 the first time"', !!first.q(".practiceoffer") && first.q(".practiceoffer").textContent === "🌙 +20 🪙 the first time", first.q(".practiceoffer") && first.q(".practiceoffer").textContent);
    first.unmount();
    store.tg_scale_prog = JSON.stringify({ "major/C": { r: { lit: 90, paid: 1 } } });
    const held = await mountOverlay(OverlayReal, overlayProps({ scaleCell: { typeId: "major", keyId: "C" } }));
    ok("once 🔦 is paid a lit round promises nothing", !held.q(".practiceoffer"));
    held.unmount();
    const other = await mountOverlay(OverlayReal, overlayProps({}));
    ok("a drill that is not a scale of the scale card promises nothing", !other.q(".practiceoffer"));
    other.unmount();
  }

  /* ── 15. words: Thai and Chinese in the source, the eight other languages in the catalogue ── */
  console.log("\n15. languages");
  {
    clearStore(); resetRec();
    const h = await mountHook();
    h.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); h.api.startPractice();
    const r = await playRound(h);
    h.unmount();
    for (const [lang, re, name] of [["th", /[ก-๙]/, "Thai"], ["zh", /[一-龥]/, "Chinese"]]) {
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r, lang, scaleNext: null }));
      const l1 = (ov.q('[data-scale-line="1"]') || {}).textContent || "", l2 = (ov.q('[data-scale-line="2"]') || {}).textContent || "", b = (ov.q('[data-prgo="scale"]') || {}).textContent || "", rw = (ov.q(".prscale-rw") || {}).textContent || "";
      ok(`${name}: the 🌙 sentence, its second line, the reward line and the step button are in ${name}`, [l1, l2, b, rw].every(t => re.test(t)) && !/first try|from memory|Done for today|first time/.test(l1 + l2 + b + rw), [l1, l2, b, rw].join(" / "));
      ov.unmount();
      const live = await mountOverlay(OverlayReal, overlayProps({ lang, guide: "off", practiceIdx: 8, scaleCell: { typeId: "major", keyId: "G" } }));
      ok(`${name}: the lights-off hint and the turn line`, re.test(live.q(".practicetip").textContent) && re.test((live.q(".practiceturn") || {}).textContent || ""), live.q(".practicetip").textContent.slice(0, 30));
      live.unmount();
    }
    {   // the missed-notes drill's label in Thai carries the tag once, also when it is cut from a cut drill
      const ht = await mountHook({ lang: "th" });
      ht.seq.current = scaleSeq("major"); ht.api.startPractice();
      await playRound(ht, { 3: 1, 6: 1 });
      ht.api.startSpotPractice(); await sleep(40);
      const first = ht.api.practiceLabelRef.current;
      await playRound(ht, { 1: 1 });
      ht.api.startSpotPractice(); await sleep(40);
      ok("Thai: a missed-notes drill is tagged จุดพลาด once, and a drill cut from it is not tagged twice", first === "Major Scale · C · จุดพลาด" && ht.api.practiceLabelRef.current === first && eq(ht.api.practiceTargetRef.current, ["B4"]), first + " -> " + ht.api.practiceLabelRef.current);
      ht.unmount();
    }
    const KEYS = ["missed notes", "{0} of {1} first try. Slow is fine.", "{0} of {1} from memory.", "{0} of {1} from memory. Lights off can wait for another day.", "↻ Once more with lights", "+{0} 🪙 the first time",
      "☀️ Still there after {0} days. You can play {1} from memory, left hand.", "☀️ Still there after {0} days. You can play {1} from memory, right hand.",
      "☀️ Still there after 1 day. You can play {0} from memory, left hand.", "☀️ Still there after 1 day. You can play {0} from memory, right hand.",
      "🌙 From memory again: {0} of {1} first try.", "🌙 Now lights off", "🌙 You played {0} from memory, left hand: {1} of {2} first try.", "🌙 You played {0} from memory, right hand: {1} of {2} first try.",
      "🔦 One more look with the lights", "🔦 You followed the lights: {0} of {1} first try.", "Back to the whole scale", "Done for today", "first time lights off", "first time still there on a later day",
      "first time with the lights", "Now come down ⬇", "Play it again on a later day to see it is still there.", "Play it for someone at home.", "Play it from memory 🌙", "Saved on this device. Log in to keep it."];
    const cat = JSON.parse(readFileSync("i18n-src/catalog.json", "utf8"));
    const LANGS = ["ja", "ko", "ru", "hi", "es", "fr", "ar", "de"];
    const holes = (t) => (t.match(/\{\d+\}/g) || []).sort().join();
    const bad = [];
    for (const k of KEYS) for (const lg of LANGS) { const t = cat[k] && cat[k][lg]; if (!t || holes(t) !== holes(k)) bad.push(lg + ": " + k); }
    ok(`all ${KEYS.length} new strings have an entry in all eight languages of i18n-src/catalog.json, with their {n} holes`, bad.length === 0, bad.slice(0, 4).join(" | "));
    const src = readFileSync("PracticeOverlay.tsx", "utf8") + readFileSync("use-practice-mode.ts", "utf8");
    const used = KEYS.filter(k => { const lit = k.replace(/\{\d+\}/g, "\u0000").split("\u0000").filter(p => p.trim().length > 3); return lit.every(p => src.includes(p)); });
    ok("and every one of them is a string PracticeOverlay.tsx or the practice engine really shows", used.length === KEYS.length, KEYS.filter(k => !used.includes(k)).join(" | "));
    let current = true;
    try { execSync("node scripts/build-i18n-catalogs.mjs --check", { stdio: "pipe" }); } catch (e) { current = false; }
    ok("the generated catalogs (i18n-*.ts) are current", current);
  }

  /* ── 16. the fixes after the two reviews of 2026-12-12 ──
     a. ☀️ only from a lights-off round started COLD (spec section 4, step 4: "no demo, no lit warm-up")
     b. the Pathway review schedule and the tutor's spaced memory move once per startPractice, not once per replay round
     c. a round whose hand was switched after its first note changes no mark
     d. the reward line states what was really credited (an admin-run event multiplies coins and EXP)
     e. the scale CSS sits before the right-to-left block of the stylesheet */
  console.log("\n16. review fixes: a cold start for ☀️, one schedule move per start, a hand switched mid-round, the amounts credited, the CSS order");
  {
    const later3 = () => { clearStore(); resetRec(); store.tg_scale_prog = JSON.stringify({ "major/C": { r: { lit: 90, mem: 90, ld: today - 3, paid: 2 } } }); };
    const recC = () => readJSON("tg_scale_prog")["major/C"].r;
    const unchanged = () => eq(recC(), { lit: 90, mem: 90, ld: today - 3, paid: 2 }) || eq(recC(), { lit: 100, mem: 90, ld: today - 3, paid: 2 }) || (recC().ld === today - 3 && !("kept" in recC()) && recC().paid === 2);
    const lessonRow = (keyLower, minutesAgo) => ({ t: Date.now() - minutesAgo * 60000, d: "", k: "lesson", id: "scale/" + keyLower, ok: 0, miss: 0, sec: 180 });
    const coldCheck = async (h, wrong = {}) => { h.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); h.api.startPractice(); return playRound(h, wrong); };

    // a. the reviewer's first path: 🌙 held for 3 days, the lesson's Practice with the lights (94%), then "Now lights off" (88%)
    later3();
    const a = await mountHook();
    a.seq.current = scaleSeq("major"); a.api.startPractice();
    let r = await playRound(a, { 4: 1 });
    ok("16a lit round of a scale whose check is due: event none, nothing paid", r.scale.event === "none" && r.scale.guide === "full" && eq(a.markPays(), { coins: [], exp: [] }));
    await checkRow("16a lights on 85%+, check due: the step does not promise the ☀️ 40", r, { lines: ["🔦 You followed the lights: 14 of 15 first try."], button: "Now lights off", offer: null });
    a.api.restartPractice({ guide: "off" });
    r = await playRound(a, misses(2));
    ok("16a then lights off 88%: warm, event none (not kept), ld and kept unchanged, no 40", r.accuracy === 88 && r.scale.warm === true && r.scale.event === "none" && r.scale.gapDays === 0 && unchanged() && eq(a.markPays(), { coins: [], exp: [] }) && r.scale.reward === 0, store.tg_scale_prog);
    await checkRow("16a the warm lights-off pass", r, { lines: ["🌙 From memory again: 13 of 15 first try."], button: "Done for today", reward: null });
    ok("16a no scale_kept event, and the check stays ready", tracked("scale_kept").length === 0 && !!SP.scaleDue(readJSON("tg_scale_prog"), Date.now()));
    a.unmount();

    // the reviewer's second path: a failed cold check, "One more look with the lights", then "Now lights off"
    later3();
    const b = await mountHook();
    r = await coldCheck(b, misses(3));
    ok("16a a cold check under 85: cold (warm false), nothing stored", r.scale.warm === false && r.scale.event === "none" && unchanged());
    b.api.restartPractice({ guide: "full" }); await playRound(b);
    b.api.restartPractice({ guide: "off" }); r = await playRound(b);
    ok("16a after the look with the lights, lights off 100%: warm, event none, no ☀️, no 40", r.scale.warm === true && r.scale.event === "none" && r.scale.level === 2 && recC().ld === today - 3 && !("kept" in recC()) && eq(b.markPays(), { coins: [], exp: [] }), store.tg_scale_prog);
    b.unmount();

    // control: the same check started cold on a fresh page passes as ☀️ with its 40
    later3();
    const c = await mountHook();
    r = await coldCheck(c, misses(2));
    ok("16a control: a cold check 88% three days on: kept, gapDays 3, +40 once", r.scale.warm === false && r.scale.event === "kept" && r.scale.gapDays === 3 && r.scale.level === 3 && eq(c.markPays(), { coins: [40], exp: [40] }) && recC().ld === today && recC().kept === 1, store.tg_scale_prog);
    c.unmount();

    // the demo: the lesson of that key opened 5 minutes ago (its demo plays as it opens) warms; 31 minutes ago, or another key's lesson, does not
    later3(); globalThis.__actLog = [lessonRow("c", 5)];
    const d = await mountHook();
    r = await coldCheck(d);
    ok("16a the C lesson opened 5 minutes before (demo heard): warm, event none, no 40", r.scale.warm === true && r.scale.event === "none" && eq(d.markPays(), { coins: [], exp: [] }) && unchanged());
    d.unmount();
    later3(); globalThis.__actLog = [lessonRow("c", 31)];
    const d2 = await mountHook();
    r = await coldCheck(d2);
    ok("16a the C lesson opened 31 minutes before: cold, kept, +40", r.scale.warm === false && r.scale.event === "kept" && eq(d2.markPays(), { coins: [40], exp: [40] }));
    d2.unmount();
    later3(); globalThis.__actLog = [lessonRow("g", 2)];
    const d3 = await mountHook();
    r = await coldCheck(d3);
    ok("16a the G lesson opened 2 minutes before does not warm C: cold, kept", r.scale.warm === false && r.scale.event === "kept");
    d3.unmount();

    // a round left or restarted midway was still played
    later3();
    const m = await mountHook();
    m.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); m.api.startPractice(); await sleep(30);
    for (const n of TARGET15.slice(0, 5)) m.api.handlePlayedNote({ note: n, freq: null, source: "screen" });
    m.api.restartPractice();
    r = await playRound(m);
    ok("16a a lights-off round restarted after 5 notes: the next round is warm (no ☀️)", r.scale.warm === true && r.scale.event === "none" && unchanged());
    m.unmount();
    later3();
    const x = await mountHook();
    x.seq.current = scaleSeq("major", "C", "right", { guide: "off" }); x.api.startPractice(); await sleep(30);
    for (const n of TARGET15.slice(0, 3)) x.api.handlePlayedNote({ note: n, freq: null, source: "screen" });
    x.api.exitPractice(); await sleep(30);
    r = await coldCheck(x);
    ok("16a left after 3 notes, then started again: warm (no ☀️)", r.scale.warm === true && r.scale.event === "none" && unchanged());
    x.unmount();

    // the other hand: its lit round showed the very keys (warm); its lights-off round did not (cold)
    later3();
    const ol = await mountHook({ hand0: "left" });
    ol.seq.current = scaleSeq("major", "C", "left"); ol.api.startPractice(); await playRound(ol);
    ol.api.exitPractice(); await sleep(30); ol.setHand("right"); await sleep(50);
    r = await coldCheck(ol);
    ok("16a a lit round of the LEFT hand just before warms the right hand's check (no ☀️)", r.scale.hand === "right" && r.scale.warm === true && r.scale.event === "none");
    ol.unmount();
    later3();
    const of2 = await mountHook({ hand0: "left" });
    of2.seq.current = scaleSeq("major", "C", "left", { guide: "off" }); of2.api.startPractice(); await playRound(of2);
    of2.api.exitPractice(); await sleep(30); of2.setHand("right"); await sleep(50);
    r = await coldCheck(of2);
    ok("16a a lights-off round of the left hand does not warm the right hand's check (kept)", r.scale.hand === "right" && r.scale.warm === false && r.scale.event === "kept");
    of2.unmount();

    // b. the Pathway review schedule (markPathAccuracy, SM-2-lite) and the tutor's memory: once per startPractice
    clearStore(); let rec = resetRec();
    const s1 = await mountHook();
    s1.seq.current = scaleSeq("major"); s1.api.startPractice();
    await playRound(s1, { 4: 1 });
    for (const w of [{ 2: 1 }, {}, {}]) { s1.api.restartPractice(); await playRound(s1, w); }
    let pa = (readJSON("tg_path_acc") || {}).scale || {};
    ok("16b four passing rounds of one startPractice: markPathAccuracy once (it was 4: interval 1 -> 3 -> 8 -> 20 -> 50)", rec.sched.length === 1 && eq(rec.sched[0], ["scale", 94]), JSON.stringify(rec.sched));
    ok("16b the stage's interval is what ONE good round gives (3 days)", pa.interval === 3 && pa.last === 94, JSON.stringify(pa));
    ok("16b a replay round still raises the best (100, the tier badge)", pa.best === 100, JSON.stringify(pa));
    ok("16b recordMemory once in those four rounds", rec.memory.length === 1 && rec.memory[0][1] === 94, JSON.stringify(rec.memory));
    s1.api.exitPractice(); await sleep(30);
    s1.seq.current = scaleSeq("major"); s1.api.startPractice(); await playRound(s1);
    pa = readJSON("tg_path_acc").scale;
    ok("16b the next startPractice moves the schedule once more (3 -> 8) and records memory once more", rec.sched.length === 2 && pa.interval === 8 && rec.memory.length === 2, JSON.stringify(pa) + " " + rec.sched.length);
    s1.unmount();
    clearStore(); rec = resetRec();
    const s2 = await mountHook();
    s2.seq.current = scaleSeq("major"); s2.api.startPractice();
    await playRound(s2, misses(10));
    s2.api.restartPractice(); await playRound(s2);
    s2.api.restartPractice(); await playRound(s2);
    ok("16b a first round under the stage's pass mark, then two passing replays: scheduled once, by the first passing one", rec.sched.length === 1 && rec.sched[0][1] === 100 && readJSON("tg_path_acc").scale.interval === 3, JSON.stringify(rec.sched));
    s2.unmount();

    // c. the hand switched after the first note: neither hand's evidence
    clearStore(); rec = resetRec();
    const hs = await mountHook();
    hs.seq.current = scaleSeq("major"); hs.api.startPractice(); await sleep(30);
    const tg = hs.api.practiceTargetRef.current.slice();
    for (const n of tg.slice(0, 7)) hs.api.handlePlayedNote({ note: n, freq: null, source: "screen" });
    hs.setHand("left"); await sleep(50);
    for (const n of tg.slice(7)) hs.api.handlePlayedNote({ note: n, freq: null, source: "screen" });
    for (let i = 0; i < 120 && !hs.api.practiceResult; i++) await sleep(25);
    await sleep(40);
    r = hs.api.practiceResult;
    ok("16c a round whose hand was switched after note 7: a result, but scale null; tg_scale_prog and tg_scale_last untouched; no mark paid", !!r && r.scale === null && !("tg_scale_prog" in store) && !("tg_scale_last" in store) && eq(hs.markPays(), { coins: [], exp: [] }) && !usageOf("scale").some(u => /^round:|^mark:/.test(u)), JSON.stringify(usageOf("scale")));
    {
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r }));
      ok("16c its result is the ordinary one: no scale sentence, no scale step, no 'left hand' claim", !ov.q(".prscalebox") && !ov.q('[data-prgo="scale"]') && !/left hand/.test(ov.text()) && !!ov.q(".presultmsg"));
      ov.unmount();
    }
    hs.api.restartPractice(); await sleep(30);
    hs.setHand("right"); await sleep(50);
    r = await playRound(hs);
    ok("16c a switch BEFORE the first note: the round is the new hand's (right, its first 🔦, +10)", !!r.scale && r.scale.hand === "right" && r.scale.event === "lit" && eq(hs.markPays(), { coins: [10], exp: [10] }), JSON.stringify(r.scale));
    hs.unmount();

    /* d. an admin-run event (x2) boosts every other coin and EXP, but NOT the first-time reward of a mark (owner decision 1 of 2026-12-11:
       fixed, visible, no multiplier; integration 2026-12-11). The wallet double multiplies every call that is not marked { fixed: true },
       so a reward paid through the multiplier credits 20 here and the check fails. */
    for (const mult of [2, 1]) {
      const want = "+10 🪙 · +10 EXP · first time with the lights";
      clearStore(); resetRec();
      const w = await mountHook({ wallet: mult });
      w.seq.current = scaleSeq("major"); w.api.startPractice();
      r = await playRound(w, { 2: 1 });
      const markCall = w.calls.log.find(e => e[0] === "exp" && e[2].reason === "scalemark");
      const markIdx = w.calls.log.indexOf(markCall), coinCall = markIdx > 0 ? w.calls.log[markIdx - 1] : null;
      ok(`16d x${mult}: the claim is 10 (once ever), and the wallet and today's EXP got exactly 10 for it, event or not`, r.scale.reward === 10 && r.scale.rewardCoins === 10 && r.scale.rewardExp === 10, JSON.stringify({ reward: r.scale.reward, c: r.scale.rewardCoins, e: r.scale.rewardExp }));
      ok(`16d x${mult}: the mark is paid with { fixed: true } on both earnCoins and gainExp`, !!markCall && markCall[2].fixed === true && !!coinCall && coinCall[0] === "earn" && coinCall[1] === 10 && coinCall[2].fixed === true, JSON.stringify([coinCall, markCall]));
      const sessionCoins = w.calls.log.filter(e => e[0] === "earn" && !(e[2] && e[2].fixed)).reduce((a, e) => a + e[1], 0);
      ok(`16d x${mult}: the session's own coins are still multiplied (control): wallet = ${mult} x session + 10`, sessionCoins > 0 && +store.tg_coins === sessionCoins * mult + 10, `session ${sessionCoins}, wallet ${store.tg_coins}`);
      const ov = await mountOverlay(OverlayReal, overlayProps({ practiceResult: r }));
      const rw = ov.q(".prscale-rw");
      ok(`16d x${mult}: the reward line reads "${want}"`, !!rw && rw.textContent === want, rw && rw.textContent);
      ov.unmount(); w.unmount();
    }

    // e. the stylesheet: the scale rules are inside the template string and before the right-to-left block (which must stay last)
    const css = readFileSync("app-css.ts", "utf8");
    const iA = css.indexOf("/* ── SCALE-A:"), iR = css.indexOf("RIGHT-TO-LEFT: Arabic"), iEnd = css.lastIndexOf("`;");
    ok("16e app-css.ts: the SCALE-A block is inside the string and before the right-to-left block", iA > 0 && iR > iA && css.indexOf(".presultwrap .prbig{flex-shrink:0}") < iR && iEnd > iR && css.indexOf("SCALE-A", iR) < 0, `SCALE-A at ${iA}, RTL at ${iR}`);
  }
}

/* ── 17. the real use-gamification.ts under an admin-run x2 event (integration 2026-12-11) ──
   earnCoins / gainExp with { fixed: true } pay exactly what they are asked (the first-time reward of a scale mark); without it they are
   multiplied as before (every other reward). The hook runs in a real React root with its App / network siblings stubbed. */
{
  const G = `${OUT}/gam`;
  mkdirSync(G, { recursive: true });
  writeFileSync(`${G}/app-stub.js`, `export const LEVELS = [{ name: "L1", exp: 0 }]; export const ALL_LEVELS = LEVELS; export const EXP = {}; export const BADGES = [];
export function levelInfo(exp) { return { level: 1, exp }; } export function prestigeInfo() { return { tier: 0 }; } export function unlockedBadgeIds() { return []; }
export const QUEST_GOAL = 99; export const QUEST_BONUS = 0; export function weekKey() { return "2026-W50"; } export function activeChallenges() { return []; }
export function readWeekly() { return {}; } export function writeWeekly() {} export const CHALLENGE_REWARD = 0;
export function getCoins() { return +(localStorage.getItem("tg_coins") || 0); } export function setCoinsLS(v) { localStorage.setItem("tg_coins", String(v)); }
export function chestAvailable() { return false; } export function claimChest() { return { coins: 0, exp: 0, tier: 0 }; } export function chestSpinAngle() { return 0; }
export function addFreeze() {} export function logExpGain(n) { globalThis.__gamExp.push(n); }\n`);
  writeFileSync(`${G}/misc-stub.js`, `export function trainPet() {} export function getPlan() { return "free"; }
export function getAC() { return null; } export function playUi() {} export function playMiss() {} export function markLearnerInput() {}
export const sb = { rpc: () => Promise.resolve({ data: null, error: null }), from: () => ({ update: () => ({ eq: () => Promise.resolve({}) }), select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null }) }) }) }) };
export function ymd(d) { return d.toISOString().slice(0, 10); } export function saveGuestProfile() {} export function logUsage() {}\n`);
  const gsrc = readFileSync("use-gamification.ts", "utf8")
    .replace('from "./App"', `from "${process.cwd()}/${G}/app-stub.js"`)
    .replace('from "./pet-lab"', `from "${process.cwd()}/${G}/misc-stub.js"`)
    .replace('from "./payment"', `from "${process.cwd()}/${G}/misc-stub.js"`)
    .replace('from "./music-engine"', `from "${process.cwd()}/${G}/misc-stub.js"`)
    .replace('from "./supabase-client"', `from "${process.cwd()}/${G}/misc-stub.js"`)
    .replace('from "./shared-infra"', `from "${process.cwd()}/${G}/misc-stub.js"`);
  writeFileSync(`${G}/use-gamification.testable.ts`, gsrc);
  let gm = null;
  try {
    execSync(`npx esbuild ${G}/use-gamification.testable.ts --bundle --outfile=${G}/use-gamification.js --format=esm --platform=browser --loader:.ts=ts --define:import.meta.env={} --external:react --external:react-dom`, { stdio: "pipe" });
    gm = await import(pathToFileURL(`${G}/use-gamification.js`).href);
  } catch (e) { ok("17 the real use-gamification.ts builds and loads", false, String(e && e.message || e).slice(0, 300)); }
  if (gm) {
    const { JSDOM } = await import("jsdom");
    const dom = new JSDOM("<!doctype html><body></body>", { url: "https://x/", pretendToBeVisual: true });
    globalThis.window = dom.window; globalThis.document = dom.window.document;
    const { createRoot } = await import("react-dom/client");
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    for (const k of Object.keys(store)) delete store[k];
    globalThis.__gamExp = [];
    let g = null;
    function GProbe() { g = gm.useGamification({ session: null, profile: {}, setProfile: () => {} }); return null; }
    const el = document.createElement("div"); document.body.appendChild(el);
    const root = createRoot(el); root.render(React.createElement(GProbe)); await sleep(60);
    g.activeEventRef.current = { coinMult: 2, expMult: 2 };
    const coins = () => +(store.tg_coins || 0);
    let c0 = coins(); g.earnCoins(10, { fixed: true });
    ok("17 x2 event: earnCoins(10, { fixed: true }) credits exactly 10 (the first-time reward of a mark is never multiplied)", coins() - c0 === 10, `got ${coins() - c0}`);
    c0 = coins(); g.earnCoins(10);
    ok("17 x2 event: earnCoins(10) still credits 20 (every other reward keeps the event's boost)", coins() - c0 === 20, `got ${coins() - c0}`);
    globalThis.__gamExp = []; g.gainExp(10, { reason: "scalemark", fixed: true });
    ok("17 x2 event: gainExp(10, { fixed: true }) logs exactly 10 EXP", globalThis.__gamExp[0] === 10, JSON.stringify(globalThis.__gamExp));
    globalThis.__gamExp = []; g.gainExp(10);
    ok("17 x2 event: gainExp(10) still logs 20 EXP", globalThis.__gamExp[0] === 20, JSON.stringify(globalThis.__gamExp));
    g.activeEventRef.current = null;
    c0 = coins(); g.earnCoins(10, { fixed: true }); g.earnCoins(10);
    ok("17 no event: both pay their face value", coins() - c0 === 20, `got ${coins() - c0}`);
    root.unmount(); el.remove();
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
