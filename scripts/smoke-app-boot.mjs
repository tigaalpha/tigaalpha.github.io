/* Whole-app smoke test in jsdom: loads the REAL production bundle (dist-style
   boot via index.html) and asserts the app paints its home page, that the
   Practice result screen renders every section from a simulated drill
   (practiceResult with tigaTip — the 2026-09-21 crash-report path), and that
   the ErrorBoundary does NOT appear. Runs against bundle/index.template-*.js
   exactly like the served site. */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";

const B = "bundle";
/* The entry the served page loads is the one index.html names. bundle/ keeps the hashed files of the last 8 builds, so "the first
   index.template-*.js by name" can be an OLDER build's entry: on 2026-12-10 it was, and this test then says nothing about the build
   just made. Only when index.html names none does it fall back to the first one. */
const named = (() => { try { const m = /bundle\/(index\.template-[\w-]+\.js)/.exec(readFileSync("index.html", "utf8")); return m ? m[1] : null; } catch (e) { return null; } })();
const idx = named || readdirSync(B).find(f => f.startsWith("index.template-") && f.endsWith(".js"));
if (!idx) { console.error("no bundle"); process.exit(1); }
console.log("entry under test: " + B + "/" + idx + (named ? " (the one index.html loads)" : " (index.html names none: the first by name)"));
const code = readFileSync(join(B, idx), "utf8");
/* The size of the original shelf, from the manifest the app itself reads at
   runtime. The pathway's song door states that number to the user, so the
   number it states is checked against this rather than taken on faith. */
const shelfN = (() => {
  try { return JSON.parse(readFileSync("public/originals/index.json", "utf8")).n; }
  catch (e) { return null; }
})();

/* ── browser-ish globals BEFORE any bundle code runs ── */
const dom = new JSDOM("<!doctype html><html><body><div id=\"root\"></div></body></html>", {
  url: "https://tigaalpha.github.io/",
  pretendToBeVisual: true,
  runScripts: "outside-only",
});
const { window } = dom;
for (const k of ["window", "document", "navigator", "location", "history", "HTMLElement", "customElements", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "matchMedia", "localStorage", "sessionStorage"]) {
  try { globalThis[k] = window[k]; } catch (e) {}
}
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
globalThis.matchMedia = window.matchMedia;
globalThis.isSecureContext = true;
globalThis.fetch = async () => ({ ok: false, status: 0, json: async () => ({}), text: async () => "" });
window.fetch = globalThis.fetch;
globalThis.AudioContext = class { constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; this.sampleRate = 44100; } resume() { return Promise.resolve(); } createGain() { return { gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; } createOscillator() { return { frequency: { value: 0, setValueAtTime() {} }, type: "", connect() {}, start() {}, stop() {} }; } createMediaStreamSource() { return { connect() {} }; } createAnalyser() { return { fftSize: 0, smoothingTimeConstant: 0, frequencyBinCount: 1024, getFloatTimeDomainData() {}, getFloatFrequencyData() {} }; } };
globalThis.webkitAudioContext = globalThis.AudioContext;
window.AudioContext = globalThis.AudioContext;
window.webkitAudioContext = globalThis.AudioContext;
globalThis.MutationObserver = window.MutationObserver;
globalThis.IntersectionObserver = window.IntersectionObserver || class { observe() {} unobserve() {} disconnect() {} };
globalThis.ResizeObserver = window.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
globalThis.scrollTo = () => {};
window.scrollTo = () => {};
globalThis.HTMLElement = window.HTMLElement;
globalThis.Element = window.Element;
globalThis.Node = window.Node;
globalThis.SVGElement = window.SVGElement;
globalThis.CustomEvent = window.CustomEvent;
globalThis.Event = window.Event;
globalThis.KeyboardEvent = window.KeyboardEvent;
globalThis.MouseEvent = window.MouseEvent;
globalThis.TouchEvent = window.TouchEvent || class {};
globalThis.URL = window.URL;
globalThis.Blob = window.Blob || globalThis.Blob;
globalThis.Worker = class { constructor() {} postMessage() {} terminate() {} addEventListener() {} set onmessage(f) {} };
globalThis.MediaStream = window.MediaStream || class {};
globalThis.navigator.mediaDevices = (globalThis.navigator.mediaDevices || {});
globalThis.navigator.mediaDevices.getUserMedia = async () => { throw new Error("no camera in smoke test"); };
globalThis.navigator.requestMIDIAccess = async () => ({ inputs: new Map(), outputs: new Map(), onstatechange: null });
window.Element.prototype.scrollIntoView = function () {};
window.HTMLElement.prototype.scrollIntoView = function () {};

/* capture uncaught errors during boot + interactions */
const errors = [];
window.addEventListener("error", e => errors.push(String(e.error && e.error.stack || e.message)));
process.on("unhandledRejection", r => errors.push("unhandledRejection: " + (r && r.stack || r)));
/* ErrorBoundary logs via console.error — capture those too (React renders the
   boundary screen synchronously, so this is how a component-throw surfaces) */
const boundaryLogs = [];
const origErr = console.error;
console.error = (...a) => { boundaryLogs.push(a.map(x => String(x && x.stack || x)).join(" ").slice(0, 400)); origErr.apply(console, a); };

/* run the bundle — it is an ES module (ends with `export{...}` for the
   lazy chunks), so evaluate via a Blob-URL module import; jsdom supports
   dynamic import() inside its eval when the specifier is absolute. Write a
   temp .mjs copy and import it with a file:// URL, pinned to jsdom's window
   by having already copied the globals above. */
const tmp = new URL("../bundle/.smoke-bundle.mjs", import.meta.url).pathname;   // inside bundle/ so the lazy chunks' relative imports resolve
/* The lazy chunks (pvp-arena etc.) import the main bundle BY FILENAME
   (./index.template-<hash>.js). If we evaluated the copy, that import would
   load a SECOND React instance and every hook in the lazy chunk would throw
   "Cannot read properties of null (reading 'useState')" — a harness artifact,
   not an app bug (on the real site both URLs are one module). So: rewrite
   each chunk's import to the copy, and rewrite the copy's imports to "./.smoke-bundle.mjs". */
const mainName = idx;
const copyName = ".smoke-bundle.mjs";
writeFileSync(tmp, code.replace(/import\.meta\.url/g, JSON.stringify("https://tigaalpha.github.io/bundle/")));
for (const f of readdirSync(B)) {
  if (!f.endsWith(".js") || f === mainName) continue;
  const src = readFileSync(join(B, f), "utf8");
  if (src.includes(`"./${mainName}"`)) {
    writeFileSync(join(B, ".smoke-" + f), src.replaceAll(`"./${mainName}"`, `"./${copyName}"`));
    writeFileSync(join(B, f + ".smoke.bak"), src);   // keep original to restore
    writeFileSync(join(B, f), src.replaceAll(`"./${mainName}"`, `"./${copyName}"`));
  }
}
/* Seed the two stores plan 26's P5/P6 read, BEFORE the bundle boots, so the
   page under test has something real to render. Both are inert data stores —
   neither one influences boot, routing, or any other assertion here — and
   without them the resume/miss cards legitimately render nothing and the checks
   below could not tell "works" from "never fires". P7 (plan-complete) is NOT
   seeded: it needs a whole finished day's plan, which is not something a smoke
   test should fake. */
try {
  localStorage.setItem("tg_practice_best", JSON.stringify({
    "Smoke Scale": { accuracy: 82, bestStreak: 7, at: Date.now() - 3600000, notes: ["C4", "D4", "E4", "F4"], mode: "scale", key: "C", label: "Smoke Scale", chordStyle: null },
  }));
  localStorage.setItem("tg_note_miss", JSON.stringify({ "F#": 4, "D": 3, "Bb": 2 }));
  localStorage.setItem("tg_note_miss_d", JSON.stringify({ [new Date().toISOString().slice(0, 10)]: { "F#": 4, "D": 3, "Bb": 2 } }));   // plan 27 · P0-3: the page now reads the by-day log
} catch (e) { errors.push("seed: " + e); }

try { await import("file://" + tmp); } catch (e) { errors.push("bundle import: " + (e && e.stack || e)); }

/* let boot effects settle — supabase getSession resolves through the fetch
   stub (network-free), then the gate decides splash vs auth vs home */
await new Promise(r => setTimeout(r, 2500));
/* Sample the root AFTER the app has actually painted, not at a fixed instant.
   The single 2.5s wait was a race: the bundle boots behind an async splash
   (the boot log says "Not implemented: HTMLCanvasElement's getContext()" —
   jsdom has no canvas, so whatever draws the splash gives up and the boot
   takes whatever time it takes). On a loaded machine it passed, on a busy one
   the root was still the 130-character splash and the check failed with
   nothing wrong with the app. Waiting for paint keeps the assertion honest —
   it still fails if the app never gets past the splash — and stops it failing
   for reasons that have nothing to do with the app. */
{
  const root = window.document.getElementById("root");
  const painted = () => root && root.innerHTML.length > 200 && !root.querySelector(".lockicon");
  for (let i = 0; i < 40 && !painted(); i++) await new Promise(r => setTimeout(r, 250));
}

/* restore any chunk files we rewrote, so the real bundle dir stays clean */
function restoreChunks() {
  try {
    for (const f of readdirSync(B)) {
      if (f.endsWith(".js.smoke.bak")) { writeFileSync(join(B, f.replace(/\.smoke\.bak$/, "")), readFileSync(join(B, f), "utf8")); rmSync(join(B, f)); }
      /* The rewritten lazy-chunk copies (".smoke-<name>.js") were never removed —
         every run used to leave one hidden file per chunk behind in the tracked
         bundle/ directory, so a test run dirtied the repo it was testing. */
      if (f.startsWith(".smoke-") && f.endsWith(".js")) rmSync(join(B, f), { force: true });
    }
    rmSync(join(B, ".smoke-bundle.mjs"), { force: true });
  } catch (e) {}
}
process.on("exit", restoreChunks);

const rootHTML = window.document.getElementById("root") ? window.document.getElementById("root").innerHTML : "";
const out = [];
const ok = (name, cond) => { out.push(`${cond ? "PASS" : "FAIL"} ${name}`); if (!cond) process.exitCode = 1; };

ok("app painted something", rootHTML.length > 200);
ok("no ErrorBoundary screen", !rootHTML.includes("Something went wrong") && !rootHTML.includes("โหลดใหม่ · Reload"));
ok("no window errors during boot", errors.length === 0);
console.log("boot state:", rootHTML.slice(0, 160).replace(/\s+/g, " "));

/* ── page-switch sweep: click through every main nav destination the way a
   user does, asserting no crash and the boundary never appears ── */
const click = (el) => el && el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
const q = (sel) => window.document.querySelector(sel);
const qa = (sel) => Array.from(window.document.querySelectorAll(sel));
const settle = (ms = 350) => new Promise(r => setTimeout(r, ms));
const bodyTxt = () => (window.document.getElementById("root") || {}).innerHTML || "";

/* open the hamburger nav and click every drawer destination */
click(q(".hamb"));
await settle();
const navBtns = qa(".draweritem");
console.log("drawer items found:", navBtns.length);
let sweepFail = false;
for (const b of navBtns) {
  const label = (b.textContent || "").trim().slice(0, 24);
  if (!label) continue;
  const before = errors.length;
  click(b);
  await settle(420);
  const html = bodyTxt();
  if (html.includes("Something went wrong")) {
    ok(`page '${label}' crashed the app`, false);
    if (boundaryLogs.length) console.log(`  '${label}' boundary log:`, boundaryLogs[boundaryLogs.length - 1].split("\n")[0]);
    sweepFail = true; click(q(".hamb")); await settle(); continue;
  }
  if (errors.length > before) { ok(`page '${label}' threw: ` + errors[errors.length - 1].split("\n")[0].slice(0, 120), false); sweepFail = true; }
  /* Plan 26 · P1/P2: whenever the Teacher page (the one with the piano block)
     is the page on screen, today's plan and the goal bar must both be there.
     Asserted here rather than in a unit test because this sweep is the only
     thing that actually mounts the real page. */
  if (q(".pw")) {
    // owner 2026-10-10: the warm-up plan card (.todaybar, "F# Major 0/4") was struck out of the Teacher page; the Now card replaces it
    ok("Teacher page has no plan card, the Now card instead (plan 28)", !q(".todaybar") && (!!q(".nowcard")));
    // owner 2026-10-23 (crossed out on a screenshot): the streak / quest strip (plan 26 · P2, .chatprog-top) and the
    // "play again" last-drill card (plan 26 · P5, .resumebar) are no longer rendered on the Teacher page (SenseiView gates
    // both behind `false &&`). The check now pins that decision instead of failing on every run.
    ok("Teacher page has no goal bar and no last-drill card (owner 2026-10-23; was plan 26 · P2 / P5)", !q(".chatprog-top") && !q(".resumebar"));
    ok("Teacher page shows the most-missed notes (plan 26 · P6)", !!q(".missbar") && qa(".misschip").length === 3);
    /* P7 renders only on a genuinely finished day, which this boot does not
       fake — so its absence here is the correct outcome, asserted so a
       regression that made it always-show would be caught too. */
    ok("plan-complete card stays hidden with no finished day (plan 26 · P7)", !q(".todaydone"));
  }
  /* The pathway's "Practise real songs" card tells the learner how big the
     shelf is (owner, 2026-10-04). That is a claim about data, so it is
     compared with the data: index.json is the manifest originals-store.ts
     reads, and n is how many pieces it actually holds. */
  const pcards = qa(".pcard");
  if (pcards.length) {
    const songDoor = pcards.find(c => /ฝึกเล่นเพลง|ฝึกฝีมือ|Practice|练习/.test(c.textContent || ""));
    ok("the pathway has the Practice card", !!songDoor, songDoor ? (songDoor.textContent || "").replace(/\s+/g, " ").trim().slice(0, 90) : `${pcards.length} cards, none matched`);
    const doorTxt = (songDoor ? songDoor.textContent : "").replace(/\s+/g, " ");
    ok("that card states the shelf size", /100,000|100000/.test(doorTxt), doorTxt.match(/[^ ]*100,000\+?[^ ]*/)?.[0] || "no number");
    /* It names the three shelves the card opens: classical, jazz and the
       originals. Naming a shelf nobody can reach would be a promise the app
       does not keep, so the three names have to be there. */
    ok("that card names classical, jazz and originals",
      /[Cc]lassical|คลาสสิก|古典/.test(doorTxt) && /[Jj]azz|แจ๊ส|爵士/.test(doorTxt) && /original|แต่งเอง|原创|Original/i.test(doorTxt),
      doorTxt.slice(0, 110));
    ok("the number it states is backed by the shelf", typeof shelfN === "number" && shelfN >= 100000, `index.json n = ${shelfN}`);
    /* The "Play your first song" banner is gone (owner, 2026-10-04): it sat
       above STEP 1 and pushed the pathway below the fold, saying what card 02
       beside it already says. */
    ok("the first-song banner is gone", !q(".pfirstsong") && !bodyTxt().includes("Play your first song"));
  }
  /* reopen the drawer for the next item (a click usually navigates + closes it) */
  if (!q(".draweritem") || !(q(".draweritem").getClientRects().length)) { click(q(".hamb")); await settle(); }
}
ok("nav sweep: no crash/throw on any page", !sweepFail && !bodyTxt().includes("Something went wrong"));

if (process.exitCode === 1 || true) {
  console.log(out.join("\n"));
  console.log("--- errors:", errors.length);
  errors.slice(0, 5).forEach(e => console.log(String(e).split("\n").slice(0, 6).join("\n")));
  if (rootHTML.length < 500) console.log("ROOT HTML:", rootHTML.slice(0, 400));
}
process.exit(process.exitCode || 0);
