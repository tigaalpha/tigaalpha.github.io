// Real song list, level gate, sheet, quiz and selector with a JS DOM.
// Sound recording and manual timers replace the device speakers and clock.
import { build } from "esbuild";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<div id='root'></div>", { url: "http://localhost/" });
for (const k of ["window", "document", "localStorage", "HTMLElement", "Node"])
  globalThis[k] = dom.window[k];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const require = createRequire(import.meta.url);
const React = require("react");
const { createRoot } = require("react-dom/client");
const { act } = React;
const audio = (globalThis.testAudio = []);
const imports = {
  "./payment": "export const isMaxPlan = ()=>false;",
  "./music-engine":
    "export const nextDrillOf = ()=>null, playPianoNote=(...a)=>globalThis.testAudio.push(a), transposeNotes=a=>a;",
  "./shared-infra": "export const ymd=()=>'';",
  "./ai-chat-context": "export const readMemory=()=>null;",
  "./tiga-gateway": "export const tigaNow=()=>null;",
};
const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./lab-song-data"; export * from "./LabSong"; export * from "./lab-listening"; export * from "./LabQuiz"; export { SONGS } from "./songs-data";',
    resolveDir: process.cwd(),
  },
  plugins: [
    {
      name: "devices",
      setup(b) {
        b.onResolve({ filter: /^(react|lucide-react)$/ }, (a) => ({
          path: import.meta.resolve(a.path),
          external: true,
        }));
        b.onResolve({ filter: /^\.\// }, (a) =>
          a.path in imports ? { path: a.path, namespace: "mock" } : null
        );
        b.onLoad({ filter: /.*/, namespace: "mock" }, (a) => ({
          contents: imports[a.path],
        }));
      },
    },
  ],
  format: "esm",
  platform: "node",
  bundle: true,
  write: false,
  loader: { ".css": "empty" },
});
const api = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].text).toString("base64")
);
const {
  questions,
  prompts,
  SONGS,
  bridges,
  lessonBars,
  phrase,
  focusSteps,
  excerpt,
  availableTrial,
  restoreSong,
  LabSong,
  LabQuiz,
} = api;
assert.equal(Object.keys(prompts).length, 11);
for (const lang in prompts)
  assert.equal(prompts[lang].split("|").length, 19, lang);
assert.deepEqual(Object.keys(questions).sort(), Object.keys(bridges).sort());
for (const [id, pair] of Object.entries(bridges)) {
  const [a, b] = questions[id];
  assert.notDeepEqual(a, b);
  for (const clip of [a, b]) {
    assert(clip.steps.flat().every((n) => /^[A-G]#?[2-6]$/.test(n)));
    assert(
      clip.lengths.length === 0 || clip.lengths.length === clip.steps.length
    );
  }
  for (const level of [1, 5]) {
    const songId = level === 1 ? pair[1] : pair[0];
    const song = SONGS.find((x) => x.id === songId);
    const w = excerpt(id);
    const guided = restoreSong(id, level, { ...w, songId, bpm: 82 });
    const bars = lessonBars(id, song, w.difficulty);
    const section = phrase(bars, w.firstBar, w.endBar);
    assert(focusSteps(id, section).length > 0, id + " study");
    assert.deepEqual(guided.steps, section.steps);
    assert.deepEqual(restoreSong(id, level, guided.resume), guided);
    const rounds = [guided.resume];
    const trial = availableTrial(id, level, rounds);
    assert(trial, id + " missing trial");
    assert(trial.focusSteps.length > 0);
    assert(trial.transfer);
    assert.deepEqual(restoreSong(id, level, trial.resume), trial);
    assert.notDeepEqual(
      [trial.steps, trial.beats],
      [guided.steps, guided.beats],
      id
    );
    let next = trial;
    while (next) {
      assert(
        rounds.every(
          (r) =>
            r.songId !== next.songId ||
            r.firstBar >= next.endBar ||
            r.endBar <= next.firstBar
        ),
        id
      );
      rounds.push({ ...next.resume, transferPass: false });
      assert(rounds.length < 15);
      next = availableTrial(id, level, rounds);
    }
  }
}
const params = { ...excerpt("scale"), songId: "ode", bpm: 72 };
assert.equal(restoreSong("scale", 1, params), null);
assert.equal(restoreSong("interval", 5, params), null);
for (const bad of [
  { firstBar: -1 },
  { endBar: 999 },
  { difficulty: 3 },
  { bpm: 0 },
  { bpm: NaN },
]) {
  assert.equal(restoreSong("scale", 2, { ...params, ...bad }), null);
}
assert.equal(
  availableTrial("scale", 2, [{ songId: "ode" }, { songId: "mary" }]),
  null
);
const root = createRoot(document.querySelector("#root"));
const draw = (c, p) => act(() => root.render(React.createElement(c, p)));
const click = (el) => act(() => el.click());
const find = (s) => document.querySelector(s);
let selected = null;
for (const lang of Object.keys(prompts)) {
  draw(LabSong, {
    id: "triad",
    owner: "x",
    lang,
    key: lang,
    onStart: (s) => (selected = s),
  });
  assert(find(".lsong-focus"));
  click(find(".lsong-actions button"));
  assert(selected.steps.some((g) => g.join() === "C3,E3,G4"));
  click(find(".lsong .lv-row button:nth-child(2)"));
  assert.equal(find(".lsong-focus"), null);
  click(find(".lsong-actions button"));
  assert(selected.transfer);
  assert(!document.body.textContent.includes("undefined"));
}
draw(LabSong, {
  id: "music-elite",
  owner: "x",
  trial: true,
  lang: "en",
  key: "transfer",
  onStart: (s) => (selected = s),
});
assert.equal(document.querySelectorAll(".lab-staff").length, 2);
assert.equal(document.querySelectorAll(".lp-current").length, 0);
let result,
  allowed = false;
const w = Array(30).fill("action");
const props = {
  topic: { id: "music-business", read: true },
  lang: "th",
  w,
  allow: () => allowed,
  onAnswer: (...r) => {
    result = r;
  },
};
const realSet = globalThis.setTimeout;
const pending = new Set();
globalThis.setTimeout = (fn) => {
  pending.add(fn);
  return fn;
};
const realClear = globalThis.clearTimeout;
globalThis.clearTimeout = (fn) => pending.delete(fn);
function flush() {
  act(() => {
    for (const fn of pending) {
      pending.delete(fn);
      fn();
    }
  });
}
draw(LabQuiz, props);
const [a, b, chooseA, chooseB] = document.querySelectorAll(".lv-row button");
click(a);
assert.equal(audio.length, 0);
allowed = true;
click(a);
flush();
assert.equal(audio.length, 6);
assert(chooseA.disabled);
const firstCorrect = audio[4][0] === "E4";
click(b);
flush();
assert(!chooseA.disabled);
click(firstCorrect ? chooseB : chooseA);
assert(find(".lv-main").disabled);
click(firstCorrect ? chooseA : chooseB);
click(find(".lv-main"));
assert.deepEqual(result, [false, false]);
click(a);
assert.equal(pending.size, 1);
act(() => root.unmount());
assert.equal(pending.size, 0);
globalThis.setTimeout = realSet;
globalThis.clearTimeout = realClear;
dom.window.close();
console.log(
  "15 song bridges and listening tasks, 11 languages, levels, fresh trials, resume, guest guard, quiz playback, cleanup passed"
);
