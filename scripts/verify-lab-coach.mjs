// Browser-independent regression test. Mount the real trainer, staff and
// keyboard. Replace hardware callbacks, audio output, quiz and song picker.
import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
const dom = new JSDOM("<!doctype html><div id='app'></div>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  localStorage: dom.window.localStorage,
  IS_REACT_ACT_ENVIRONMENT: true,
});
dom.window.HTMLElement.prototype.scrollTo = () => {};
const require = createRequire(import.meta.url);
const React = require("react"),
  { act } = React;
const { createRoot } = require("react-dom/client");
const code = await build({
  stdin: {
    contents:
      'export * from "./PathLab"; export * from "./path-lab"; export * from "./lab-coach";',
    resolveDir: process.cwd(),
  },
  plugins: [
    {
      name: "hardware",
      setup(b) {
        b.onResolve(
          { filter: /^\.\/(music-engine|LabQuiz|LabSong|lang-extra)$/ },
          ({ path }) => ({ path, namespace: "fixture" })
        );
        b.onLoad({ filter: /.*/, namespace: "fixture" }, ({ path }) => ({
          contents: {
            "./lang-extra":
              "export const by = (map,lang) => map[lang] || map.en;",
            "./music-engine": `
            export const playPianoNote = n => globalThis.sounding.push(n);
            export const transposeNotes = a => a;
            export const getAC=()=>({}),playClickAt=()=>{},_practiceStop={};
            const mock = type => async cb => {
              globalThis.input = cb;
              _practiceStop[type]=()=>{globalThis.input = null};
              return true;
            };
            export const startMicListener = mock("mic"), startMidiListener=mock("midi");`,
            "./LabQuiz": `import React from "react"; export const LabQuiz=({onAnswer})=>
            React.createElement("div",{},...[false,true].map(ok=>
              React.createElement("button",{key:String(ok),onClick:()=>onAnswer(false,ok)},String(ok))));`,
            "./LabSong": `
            import React from "react";
            export const restoreSong=(_,level,resume)=>({
              songId:resume.songId,firstBar:0,endBar:2,hand:"right",title:"Test",bpm:60,
              steps:[["C4"],["E4"],["G4"]],beats:[1,1,1],transfer:true,resume
            });
            export const LabSong=({onStart})=>React.createElement("button",{
              onClick:()=>onStart(restoreSong("scale",1,{songId:"ode"}))
            },"Start song");`,
          }[path],
          resolveDir: process.cwd(),
        }));
      },
    },
  ],
  loader: { ".css": "empty" },
  external: ["react", "lucide-react"],
  write: false,
  bundle: true,
  platform: "node",
  format: "cjs",
});
const mod = { exports: {} };
new Function("require", "module", "exports", code.outputFiles[0].text)(
  require,
  mod,
  mod.exports
);
const {
  PathLab,
  readLab,
  saveLab,
  checkResume,
  coachCopy,
  readStrike,
  suggestedMode,
} = mod.exports;
for (const [lang, copy] of Object.entries(coachCopy))
  assert.equal(copy.split("|").length, 19, lang);
assert.equal(checkResume({ id: "x" }, "x"), null);
assert.deepEqual(
  readStrike({ notes: ["C4", "G4"], weak: ["G4"] }, "mic").notes,
  ["C4"]
);
assert.equal(
  suggestedMode({ notes: 100, rhythm: 100, memory: true }).mode,
  "challenge"
);
let now = 1000,
  id = 0,
  allowed = true;
globalThis.sounding = [];
Object.defineProperty(performance, "now", { value: () => now });
const app = document.querySelector("#app"),
  root = createRoot(app);
const data = () => readLab("learner");
const full = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"];
const render = async (entry, initial = "scale") => {
  await act(async () =>
    root.render(
      React.createElement(PathLab, {
        key: ++id,
        entry,
        initial,
        owner: "learner",
        lang: "en",
        topics: [
          {
            id: initial,
            title: initial,
            group: "g",
            read: initial === "music-business",
          },
        ],
        guestStart: () => allowed,
        onClose: () => {},
      })
    )
  );
};
const match = (text) =>
  [...app.querySelectorAll("button")].find((b) => b.textContent.includes(text));
const use = async (button) => {
  assert.ok(button, app.textContent);
  await act(async () => button.click());
};
const click = (text) => use(match(text));
const tap = async (n, gap = 60000 / 72) => {
  now += gap;
  await use(app.querySelector('[data-note="' + n + '"]'));
};
const phrase = async (notes = full, gap) => {
  for (const n of notes) await tap(n, gap);
};
const strike = async (e, gap = 60000 / 72) => {
  now += gap;
  await act(async () => globalThis.input(e));
};
const back = () => use(app.querySelector(".lv-head button"));
const lit = () => app.querySelector(".lp-lit")?.dataset.note;
await render("intro");
allowed = false;
await tap("C4");
assert.equal(lit(), "C4");
allowed = true;
await phrase(full.slice(0, 3));
assert.ok(data().introDone && !data().scale && !data().rounds);
await click("Play all 8");
assert.equal(lit(), "C4");
await click("C ↔");
await click("R ↔");
await use(app.querySelector('[aria-label="+ BPM"]'));
await phrase(["G3", "A3"]);
await back();
assert.equal(data().resume.index, 2);
assert.equal(data().resume.variant, true);
assert.equal(data().resume.hand, "left");
assert.equal(data().resume.bpm, 77);
await render("resume");
assert.equal(lit(), "B3");
await phrase(["B3", "C4", "D4", "E4", "F#4", "G4"]);
assert.ok(!data().resume && !data().rounds);
await click("Full phrase");
assert.equal(lit(), "G3");
await render("play");
await phrase();
assert.equal(data().scale.rank, 1);
await click("Lights off");
assert.equal(lit(), undefined);
await phrase();
await click("Try from memory");
await tap("D4");
await tap("D4");
await click("Hint for this note");
assert.equal(lit(), "C4");
await phrase();
const helped = data().rounds.at(-1);
assert.equal(helped.issue, "notes");
assert.equal(helped.spot, 0);
assert.ok(helped.assisted && !helped.memory);
assert.match(app.textContent, /D4 → C4/);
await click("Focus");
await act(async () => {
  await new Promise((resolve) => setTimeout(resolve, 180));
});
assert.equal(globalThis.sounding.at(-1), "C4");
await click("Full phrase");
await render("play");
await phrase(full, 400);
assert.equal(data().rounds.at(-1).issue, "early");
await click("Mission");
assert.ok(app.querySelector(".lv-flight"));
await phrase(full, 1500);
assert.equal(data().rounds.at(-1).issue, "late");
assert.equal(data().rounds.at(-1).view, "game");
await click("Practice");
assert.ok(app.querySelector(".lv-sheet"));
await render("play", "blockchord");
await phrase(["C4", "E4", "G4", "F4", "A4", "C5", "G4", "B4", "D5"], 100);
await tap("C4");
await tap("E4", 425);
await tap("G4", 50);
assert.equal(data().rounds.at(-1).issue, "spread");
assert.equal(data().rounds.at(-1).spot, 3);
await render("play", "interval");
await use(app.querySelector('[aria-label="Mic"]'));
await strike({ note: "C4", uncertain: true });
assert.match(app.textContent, /Not clear/);
await strike({ note: "B3", latencyMs: 55 });
assert.equal(lit(), "C4");
assert.match(app.textContent, /55 ms/);
await strike({ note: "C4", latencyMs: 55 });
await strike({ note: "F4", uncertain: true });
for (const note of ["C4", "G4", "G4", "A4", "A4", "G4"])
  await strike({ note, latencyMs: 55 });
const mic = data().rounds.at(-1);
assert.equal(mic.notes, 100);
assert.equal(mic.rhythm, 100);
assert.equal(mic.source, "mic");
assert.equal(globalThis.input, null);
await render("play", "triad");
await click("MIDI");
await strike({ note: "C4" });
for (const note of ["C4", "E4", "G4", "F4", "A4", "C5", "G4", "B4", "D5"])
  await strike({ note });
assert.equal(data().rounds.at(-1).source, "midi");
await render("trial");
await click("Start song");
await phrase(["C4", "E4", "G4"], 1000);
assert.equal(data().rounds.at(-1).transferPass, true);
await click("Again");
await phrase(["C4", "E4", "G4"], 1000);
assert.equal(data().rounds.at(-1).transferPass, false);
saveLab("learner", { scale: { rank: 1, bpm: 72 } });
await render("boss");
await click("Challenge");
await phrase(full, 200);
assert.ok(!data()["boss-g"]);
await click("Focus");
await click("Full phrase");
await phrase(full, 60000 / data().scale.bpm);
assert.equal(data()["boss-g"], true);
assert.ok(data().scale.stars.repair);
await render("game", "music-business");
assert.ok(!app.querySelector(".lv-flight"));
await click("false");
await phrase(["G4", "E4", "C4", "G4", "E4", "C4"]);
assert.equal(data()["music-business"].rank, 0);
await click("Skill check");
await click("true");
await phrase(["G4", "E4", "C4", "G4", "E4", "C4"]);
assert.equal(data()["music-business"].rank, 1);
assert.deepEqual(readLab("other"), {});
await act(async () => root.unmount());
dom.window.close();
console.log(
  "Path Lab trainer: intro, guards, resume, adaptive aids, coaching, input, transfer and boss passed."
);
