/* Card 10, Tension: a real lesson (plan R7, owner decision D of 2026-12-12: a guest spends one free use on it, as on any lesson).

   PART A, no browser (the REAL i18n.ts, pathway-data.ts and music-engine.tsx, bundled with esbuild):
     - every one of the 10 tension types x 12 keys has a local lesson in th / en / zh (and an extra language falls back to it)
     - the notes it prints equal an ORACLE written here from first principles: a chord tone takes the letter its degree names
       (the 9th takes the letter of the 2nd), and the accidental is whatever closes the gap to the formula's pitch; the oracle's
       formulas are typed out below, not read from the app's `degrees`
     - those notes are the pitches the demo plays (the transposed `demo`), so the page never names one chord and sounds another
     - the formula, the link back to card 07 / 08 ("Cmaj9 = your Cmaj7 from card 08 (C E G B) + D") and a "where it goes" line are
       there and spelled the same way; no 11th / 13th is promised; no health or hormone words
     - "where it goes" (review 2026-12-13): each type takes the branch written out below (rest / fourth / aug / half / sus / pass /
       mm), and every chord and note the line names is the oracle's, in every key and language (G9 -> C (C E G), C+9: the G♯ rises
       to A, C9sus4: F falls to E then home to F, Cø9 -> F7 -> B♭m, CmΔ9: B falls to A, C°9 -> D♭)
     - the demo ENDS RESOLVED: a leaning type's `resolve` tail, transposed like the demo, sounds exactly the chord(s) its line
       names, root in the bass; a resting type has no tail
     - the lesson says what a tension is, and its tip offers the root-in-the-left-hand split instead of five notes in one hand
     - the 8 extra languages have the card's subtitle and the 4th / 6th / 9th degree labels from the catalogue (not English)
     - the cards that still have no built-in text (Block / Slash / Pad chords) still return null (they stay AI-only)

   PART B, headless Chromium on dist/ as a FRESH guest (nothing seeded at all: this check is about the free-use preview), 412x915,
   th and en (the language is picked from the header's flag menu, as a visitor would):
     flow    card 09 -> type -> key (use 1) -> Practice passed -> "Next: Tension" -> card 10 -> type -> key: the Teacher page opens
             with the lesson, >= 4 note starts, NO TrialInviteModal, tg_guest_uses goes 1 -> 2; the lit keys walk up the chord and back
             down to its root, then a leaning chord's resolution is lit as a block (Block style too: the chord, then its resolution);
             Practice of the 9th completes in Broken style and costs nothing more; NO piano-chat / piano-tts request (other than a
             free OPTIONS warm-up) from the lesson or its Practice: the guest's AI budget is untouched
     range   a fresh guest, keys B and B♭ (the 9th reaches C♯6 / C6): the Teacher keyboard grows to three octaves (C4–B6) and lights the
             9th; back in C it is two octaves again (C4–B5)
     fourth  a fresh guest: three Tension lessons are uses 1, 2, 3; the 4th start raises the invitation (reason "trial") and spends
             nothing; no AI request from any of them

     npm run build && node scripts/verify-tension-lesson.mjs
     ONLY=pure,flow,range,fourth  LANGS=en,th  OUT=/some/dir  DIST=<dir>

   Supabase and analytics are refused, so nothing is written anywhere. Headless only: it hears nothing (a "note start" is an
   AudioBufferSourceNode / OscillatorNode start counted in the page) and it is not a phone. Part B exits 1 with "this check did NOT
   run" when Playwright, Chromium or dist/ is missing: that is not a pass. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const LANGS = (process.env.LANGS || "th,en").split(",").filter(Boolean);
const OUT = process.env.OUT || path.resolve("node_modules/.cache/tension-lesson");
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
const rec = (name, ok, detail) => { if (ok) pass++; else fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? " — " + detail : "")); };

/* ═══════════════ the oracle (first principles, nothing read from the app) ═══════════════ */
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MAJOR_DEG = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 9: 14 };   // the major-scale distance of each degree from the root; 9 = 2 + an octave
const FORMULA = {   // the textbook formula of each chord, typed out here
  maj9: "1 3 5 7 9", dom9: "1 3 5 b7 9", min9: "1 b3 5 b7 9", m7b5add9: "1 b3 b5 b7 9", ninesus4: "1 4 5 b7 9",
  dim9: "1 b3 b5 bb7 9", six9: "1 3 5 6 9", min69: "1 b3 5 6 9", aug9: "1 3 #5 b7 9", minmaj9: "1 b3 5 7 9",
};
const NAME = { maj9: "maj9", dom9: "9", min9: "m9", m7b5add9: "ø9", ninesus4: "9sus4", dim9: "°9", six9: "6/9", min69: "m6/9", aug9: "+9", minmaj9: "mΔ9" };
// the chord of card 08 (or the triad of card 07) each one is built on, and how many of the tension's tones it shares
const BASE = { maj9: ["08", "maj7"], dom9: ["08", "7"], min9: ["08", "m7"], m7b5add9: ["08", "ø7"], ninesus4: ["08", "7"], dim9: ["08", "°7"], six9: ["07", "major"], min69: ["07", "minor"], aug9: ["08", "+7"], minmaj9: ["08", "mΔ7"] };
const ACC = { "#": 1, "♯": 1, b: -1, "♭": -1, "𝄪": 2, "𝄫": -2 };
const parseName = (s) => { const t = String(s); let a = 0; for (const ch of [...t].slice(1)) a += ACC[ch] || 0; return { letter: t[0].toUpperCase(), acc: a }; };
const fold = (s) => { const { letter, acc } = parseName(s); return letter + (acc > 0 ? "#".repeat(acc) : "b".repeat(-acc)); };
const pcOf = (s) => { const { letter, acc } = parseName(s); return ((LETTER_PC[letter] + acc) % 12 + 12) % 12; };
// the tones of a formula on a root, spelled letter-first
function oracle(rootId, formula) {
  const r = parseName(rootId), li = LETTERS.indexOf(r.letter), rootPc = LETTER_PC[r.letter] + r.acc;
  return formula.split(" ").map(tok => {
    const deg = +tok.replace(/[#b]/g, ""), acc = (tok.match(/#/g) || []).length - (tok.match(/b/g) || []).length;
    const letter = LETTERS[(li + deg - 1) % 7];
    let a = ((rootPc + MAJOR_DEG[deg] + acc) - LETTER_PC[letter]) % 12;
    if (a > 6) a -= 12; if (a < -6) a += 12;
    return letter + (a > 0 ? "#".repeat(a) : "b".repeat(-a));
  });
}
const fmtFormula = (f) => f.split(" ").map(t => t.replace(/#/g, "♯").replace(/b/g, "♭")).join("–");
// a line of the lesson with its accidentals folded to the oracle's spelling (D♭ -> Db, E𝄫 -> Ebb), for comparing named notes
const foldText = (t) => String(t).replace(/𝄫/g, "bb").replace(/𝄪/g, "##").replace(/♯/g, "#").replace(/♭/g, "b");
// which "where it goes" branch each type takes, written out here (not read from the app's TENSION_FEEL)
const GOES = { maj9: "rest", min9: "rest", six9: "rest", min69: "rest", dom9: "fourth", aug9: "aug", m7b5add9: "half", ninesus4: "sus", dim9: "pass", minmaj9: "mm" };
const NAT_OR_FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
/* what the line names, and so what the demo's tail must sound, per branch: [{ name, tones }] in the oracle's spelling */
function goesOracle(type, k) {
  const IV = oracle(k, "1 4")[1], IVtri = oracle(IV, "1 3 5");
  switch (GOES[type]) {
    case "fourth": case "aug": return [{ name: IV, tones: IVtri }];
    case "half": { const i = oracle(IV, "1 4")[1]; return [{ name: IV + "7", tones: oracle(IV, "1 3 5 b7") }, { name: i + "m", tones: oracle(i, "1 b3 5") }]; }
    case "sus": return [{ name: fold(k) + "9", tones: oracle(k, "1 3 5 b7 9") }, { name: IV, tones: IVtri }];
    case "mm": return [{ name: fold(k) + "m6/9", tones: oracle(k, "1 b3 5 6 9") }];
    case "pass": { const hs = NAT_OR_FLAT[(pcOf(k) + 1) % 12]; return [{ name: hs, tones: oracle(hs, "1 3 5") }]; }
    default: return [];
  }
}
const pcSet = (arr) => [...new Set(arr.map(pcOf))].sort((a, b) => a - b).join(",");
const HEALTH = /dopamine|cortisol|serotonin|oxytocin|endorphin|hormone|heal|therap|stress|anxiety|pain|blood|heart rate|โดปามีน|ฮอร์โมน|รักษาโรค|บำบัด|ความเครียด|ความดัน|多巴胺|激素|荷尔蒙|治疗|疗愈|压力|血压/i;

/* ═══════════════ PART A: the real modules ═══════════════ */
if (want("pure")) {
  const { build } = await import("esbuild");
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://x.test/" });
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.localStorage = dom.window.localStorage; globalThis.sessionStorage = dom.window.sessionStorage;
  try { Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true }); } catch (e) {}
  const entry = `export { localPathwayLesson } from "./i18n"; export { PATHWAY } from "./pathway-data"; export * as ME from "./music-engine"; export { by, loadCatalog as loadLang } from "./lang-extra";`;
  const bundle = path.join(OUT, "pure-bundle.mjs");
  await build({
    entryPoints: ["ENTRY"], bundle: true, format: "esm", outfile: bundle, platform: "node", logLevel: "error",
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
    loader: { ".ts": "ts", ".tsx": "tsx" }, jsx: "automatic", define: { "import.meta.env": "{}" },
    plugins: [{ name: "entry", setup(b) {
      b.onResolve({ filter: /^ENTRY$/ }, () => ({ path: "entry-tension.js", namespace: "entry" }));
      b.onLoad({ filter: /.*/, namespace: "entry" }, () => ({ contents: entry, loader: "js", resolveDir: path.resolve(".") }));
    } }],
  });
  const { localPathwayLesson, PATHWAY, ME, by, loadLang } = await import(pathToFileURL(bundle).href);
  const stage = PATHWAY.find(s => s.id === "tension");
  rec("card 10 (tension) exists with its 10 types", !!stage && Array.isArray(stage.types) && stage.types.length === 10 && Object.keys(FORMULA).every(id => stage.types.some(t => t.id === id)), stage ? stage.types.map(t => t.id).join(",") : "none");
  rec("every tension type carries 5 degrees, the last one [9, 14] (the 9th: letter of the 2nd, a major 9th up)", stage.types.every(t => Array.isArray(t.degrees) && t.degrees.length === 5 && t.degrees[4][0] === 9 && t.degrees[4][1] === 14), stage.types.filter(t => !t.degrees).map(t => t.id).join(","));
  const sub = [stage.subtitle.th, stage.subtitle.en, stage.subtitle.zh];
  rec("the card's subtitle no longer promises 11ths and 13ths (th / en / zh) and names the 9th", sub.every(s => !/11|13|十一|十三/.test(s) && /9|九/.test(s)), sub.join(" | "));

  const bad = [], badSound = [], badLink = [], badMisc = [], badGo = [], badTail = [], badDef = [];
  let n = 0;
  for (const t of stage.types) {
    for (const k of ME.KEYS_12) {
      const want5 = oracle(k.id, FORMULA[t.id]);
      // the demo the page PLAYS: the C demo transposed into the key (sharps-only table): its pitch classes must be the oracle's
      const sound = ME.transposeNotes(t.demo, ME.semisFromC(k.id)).map(pcOf);
      if (JSON.stringify(sound) !== JSON.stringify(want5.map(pcOf))) badSound.push(`${t.id}/${k.id}: plays ${sound.join(",")} vs ${want5.join(" ")}`);
      // the app's own call (learnTopic): the spelled notes it passes are spellFromRoot(key, degrees)
      const spelled = ME.spellFromRoot(k.id, t.degrees);
      const base4 = BASE[t.id][1] === "major" || BASE[t.id][1] === "minor" ? want5.slice(0, 3) : t.id === "ninesus4" ? oracle(k.id, "1 3 5 b7") : want5.slice(0, 4);
      for (const lang of ["th", "en", "zh"]) {
        n++;
        const fullTitle = `${by(t.label, lang)} ${by(stage.title, lang)}`;
        const txt = localPathwayLesson(stage, k.id, k.name, t, spelled, fullTitle, lang, "major");
        if (typeof txt !== "string" || !txt.length) { bad.push(`${t.id}/${k.id}/${lang}: no lesson`); continue; }
        if (/undefined|null|NaN|\[object/.test(txt)) badMisc.push(`${t.id}/${k.id}/${lang}: a hole in the text`);
        if (HEALTH.test(txt)) badMisc.push(`${t.id}/${k.id}/${lang}: a health / hormone word: ${txt.match(HEALTH)[0]}`);
        if (/11|13|十一|十三/.test(txt.replace(/\d{2}:/g, ""))) badMisc.push(`${t.id}/${k.id}/${lang}: mentions an 11th / 13th`);
        const re = lang === "en" ? /^Notes: (.+?) \(/m : lang === "th" ? /^โน้ต: (.+?) \(/m : /^音符：(.+?)（/m;
        const m = txt.match(re);
        const notes = m ? m[1].trim().split(/\s+/) : [];
        if (JSON.stringify(notes.map(fold)) !== JSON.stringify(want5)) { bad.push(`${t.id}/${k.id}/${lang}: prints ${notes.join(" ")}, oracle ${want5.join(" ")}`); continue; }
        // the 9th carries the letter of the 2nd
        if (parseName(notes[4]).letter !== LETTERS[(LETTERS.indexOf(parseName(k.id).letter) + 1) % 7]) bad.push(`${t.id}/${k.id}/${lang}: the 9th ${notes[4]} is not on the letter of the 2nd`);
        const fl = lang === "en" ? "Formula: " : lang === "th" ? "สูตร: " : "公式：";
        if (!txt.includes(fl + fmtFormula(FORMULA[t.id]))) badMisc.push(`${t.id}/${k.id}/${lang}: formula line missing (${fmtFormula(FORMULA[t.id])})`);
        if (!/⚡/.test(txt.split("\n")[0]) || !txt.includes(k.name)) badMisc.push(`${t.id}/${k.id}/${lang}: header`);
        // the link back: "<root><name> = your <root><base> from card 08 (<base notes>) + ..."
        const card = BASE[t.id][0];
        const linkRe = lang === "en" ? new RegExp(`^Built on card ${card}: (.+)$`, "m") : lang === "th" ? new RegExp(`^ต่อยอดจากการ์ด ${card}: (.+)$`, "m") : new RegExp(`^建立在卡片 ${card} 上：(.+)$`, "m");
        const lm = txt.match(linkRe);
        const link = lm ? lm[1] : "";
        const par = link.match(lang === "zh" ? /（([^）]+)）/ : /\(([^)]+)\)/);
        const baseNotes = par ? par[1].trim().split(/\s+/).map(fold) : [];
        const chordName = notes[0] + NAME[t.id];
        const ninthOk = link.includes("+ " + notes[4]) || (lang === "zh" && link.includes("再加 " + notes[4])) || (lang === "th" && link.includes("เพิ่ม " + notes[4]));
        if (!lm || !link.startsWith(chordName + " = ") || JSON.stringify(baseNotes) !== JSON.stringify(base4) || !ninthOk) badLink.push(`${t.id}/${k.id}/${lang}: "${link}"`);
        else if (BASE[t.id][1] !== "major" && BASE[t.id][1] !== "minor" && !link.includes(notes[0] + BASE[t.id][1])) badLink.push(`${t.id}/${k.id}/${lang}: base chord name missing in "${link}"`);
        const cl = lang === "en" ? /^Character: .{8,}$/m : lang === "th" ? /^ลักษณะเสียง: .{8,}$/m : /^音色：.{4,}$/m;
        const gl = lang === "en" ? /^Where it goes: (.{8,})$/m : lang === "th" ? /^ไปต่อที่ไหน: (.{8,})$/m : /^走向：(.{4,})$/m;
        if (!cl.test(txt) || !gl.test(txt)) { badMisc.push(`${t.id}/${k.id}/${lang}: character / where-it-goes line missing`); continue; }
        /* the "where it goes" line against the oracle: its branch, and every chord / note it names */
        const go = foldText(txt.match(gl)[1]), root = fold(k.id), want = goesOracle(t.id, k.id);
        const parOf = (name, tones) => lang === "zh" ? `${name}（${tones.join(" ")}）` : `${name} (${tones.join(" ")})`;
        const need = [];
        const br = GOES[t.id];
        if (br === "rest") need.push(lang === "en" ? "end a song" : lang === "th" ? "จบเพลง" : "结束一首歌");
        if (br === "fourth" || br === "aug" || br === "sus" || br === "pass") need.push(parOf(want[want.length - 1].name, want[want.length - 1].tones));
        if (br === "half") { need.push(parOf(want[0].name, want[0].tones), parOf(want[1].name, want[1].tones)); if (go.includes(want[0].name.replace(/7$/, "m7"))) badGo.push(`${t.id}/${k.id}/${lang}: the V of a minor ii–V–i is a dominant 7th, not m7`); }
        if (br === "aug") {
          const s5 = want5[2], to3 = want[0].tones[1];
          if ((pcOf(to3) - pcOf(s5) + 12) % 12 !== 1) badGo.push(`${t.id}/${k.id}: oracle sanity, ${s5} -> ${to3} is not a half step`);
          need.push(lang === "en" ? `the ${s5} rises a half step to ${to3}` : lang === "th" ? `โน้ต ${s5} ขยับขึ้นครึ่งเสียงไปเป็น ${to3}` : `${s5} 上行半音到 ${to3}`);
        }
        if (br === "sus") {
          const s4 = want5[1], third = oracle(k.id, "1 3")[1];
          need.push(lang === "en" ? `let the ${s4} step down to ${third}` : lang === "th" ? `ให้โน้ต ${s4} ลงมาหา ${third}` : `让 ${s4} 下行到 ${third}`);
          need.push(lang === "en" ? `becomes ${root}9 ` : lang === "th" ? `กลายเป็น ${root}9 ` : `变成 ${root}9，`);
        }
        if (br === "mm") {
          const s7 = want5[3], sixth = oracle(k.id, "1 6")[1];
          if ((pcOf(s7) - pcOf(sixth) + 12) % 12 !== 2) badGo.push(`${t.id}/${k.id}: oracle sanity, ${s7} -> ${sixth} is not a step down`);
          need.push(lang === "en" ? `let the ${s7} step down to ${sixth}` : lang === "th" ? `ให้โน้ต ${s7} ลงมาหา ${sixth}` : `让 ${s7} 下行到 ${sixth}`);
          need.push(lang === "en" ? `becomes ${root}m6/9 ` : lang === "th" ? `กลายเป็น ${root}m6/9 ` : `变成 ${root}m6/9，`);
        }
        if (br === "pass") { need.push(lang === "en" ? "rises a half step to" : lang === "th" ? "ขึ้นครึ่งเสียง" : "上行半音"); if (!/bridge|สะพาน|桥|过渡/.test(txt)) badGo.push(`${t.id}/${k.id}/${lang}: the °9 is never called a bridge`); }
        if (br !== "rest" && /end a song|จบเพลง|结束一首歌/.test(go)) badGo.push(`${t.id}/${k.id}/${lang}: a leaning chord is told it can end a song`);
        const miss = need.filter(x => !go.includes(x));
        if (miss.length) badGo.push(`${t.id}/${k.id}/${lang} (${br}): "${go}" lacks ${miss.map(x => `"${x}"`).join(", ")}`);
        /* the demo ends resolved: the tail it sounds after the chord is exactly what the line names (pitch classes), root in the bass */
        if (lang === "en") {
          const tail = Array.isArray(t.resolve) ? t.resolve.map(ch => ME.transposeNotes(ch, ME.semisFromC(k.id))) : [];
          if (tail.length !== want.length) badTail.push(`${t.id}/${k.id}: ${tail.length} tail chords, the line names ${want.length}`);
          else tail.forEach((ch, i) => {
            if (pcSet(ch) !== pcSet(want[i].tones) || pcOf(ch[0]) !== pcOf(want[i].tones[0])) badTail.push(`${t.id}/${k.id}: tail ${i + 1} sounds ${ch.join(" ")}, the line names ${want[i].name} (${want[i].tones.join(" ")})`);
          });
        }
        /* what a tension is, and the tip a smaller hand can follow */
        const defRe = lang === "en" ? new RegExp(`^What a tension is: .*the 9th \\(${notes[4]}\\)\\..*chord underneath`, "m") : lang === "th" ? new RegExp(`^เทนชั่นคืออะไร: .*โน้ต 9 \\(${notes[4]}\\).*คอร์ดที่อยู่ข้างใต้`, "m") : new RegExp(`^什么是张力音：.*九音（${notes[4]}）.*底下的和弦`, "m");
        if (!defRe.test(txt) || txt.indexOf(lang === "en" ? "What a tension is" : lang === "th" ? "เทนชั่นคืออะไร" : "什么是张力音") > txt.indexOf(lang === "en" ? "Character:" : lang === "th" ? "ลักษณะเสียง:" : "音色：")) badDef.push(`${t.id}/${k.id}/${lang}: no "what a tension is" line before the character`);
        const tipOk = lang === "en" ? /left hand.*right/.test(txt) && !/all five together/.test(txt) : lang === "th" ? /มือซ้าย.*มือขวา/.test(txt) && !/ทั้ง 5 ตัวพร้อมกัน/.test(txt) : /左手.*右手/.test(txt) && !/五个音一起按下/.test(txt);
        if (!tipOk) badDef.push(`${t.id}/${k.id}/${lang}: the tip asks for five notes in one hand / names no two-hand split`);
      }
    }
  }
  rec(`all ${stage.types.length} types x 12 keys x th/en/zh (${n} lessons) exist and print exactly the oracle's notes, the 9th on the letter of the 2nd`, bad.length === 0, bad.slice(0, 4).join(" · "));
  rec("the printed notes are the pitches the demo plays (the transposed demo), in every key", badSound.length === 0, badSound.slice(0, 3).join(" · "));
  rec("every lesson links back to the chord of card 07 / 08 it is built on, with that chord's notes spelled the same way", badLink.length === 0, badLink.slice(0, 3).join(" · "));
  rec("every lesson has its formula, header, character and where-it-goes lines, no hole, no 11th / 13th, no health or hormone word", badMisc.length === 0, badMisc.slice(0, 4).join(" · "));
  rec("every \"where it goes\" line takes its type's branch and names exactly the oracle's chords and notes (10 types x 12 keys x th/en/zh)", badGo.length === 0, badGo.slice(0, 4).join(" · "));
  rec("the demo ends resolved: each leaning type's tail sounds the chord(s) its line names, root in the bass; resting types have no tail", badTail.length === 0, badTail.slice(0, 4).join(" · "));
  rec("every lesson says what a tension is (before the character) and its tip offers the root-in-the-left-hand split", badDef.length === 0, badDef.slice(0, 4).join(" · "));
  {
    const t = stage.types.find(x => x.id === "maj9"), C = ME.KEYS_12.find(k => k.id === "C");
    const en = localPathwayLesson(stage, "C", "C", t, ME.spellFromRoot("C", t.degrees), "Major 9 Tension", "en", "major");
    rec('the task\'s own example: "Cmaj9 = your Cmaj7 from card 08 (C E G B) + D"', !!C && en.includes("Cmaj9 = your Cmaj7 from card 08 (C E G B) + D"), en.split("\n").find(l => /^Built on/.test(l)));
    const d = stage.types.find(x => x.id === "dim9"), ab = localPathwayLesson(stage, "Ab", "A♭", d, ME.spellFromRoot("Ab", d.degrees), "x", "en", "major");
    rec("double flats are written, not dodged: A♭°9 = A♭ C♭ E𝄫 G𝄫 B♭", /^Notes: A♭ C♭ E𝄫 G𝄫 B♭ /m.test(ab), (ab.match(/^Notes: .*$/m) || [""])[0]);
    const s = stage.types.find(x => x.id === "ninesus4"), fs9 = localPathwayLesson(stage, "F#", "F♯", s, ME.spellFromRoot("F#", s.degrees), "x", "en", "major");
    rec("9sus4 links to the 7th of card 08 with its 3rd raised: F♯9sus4 = your F♯7 (F♯ A♯ C♯ E) with A♯ raised to B, + G♯", fs9.includes("F♯9sus4 = your F♯7 from card 08 (F♯ A♯ C♯ E) with A♯ raised to B, + G♯"), (fs9.match(/^Built on.*$/m) || [""])[0]);
    const g = stage.types.find(x => x.id === "dom9"), g9 = localPathwayLesson(stage, "G", "G", g, ME.spellFromRoot("G", g.degrees), "x", "en", "major");
    rec("the dominant 9th says where it resolves: G9 -> C (C E G)", /^Where it goes: to C \(C E G\), the chord a 4th up/m.test(g9), (g9.match(/^Where it goes.*$/m) || [""])[0]);
    const h = stage.types.find(x => x.id === "m7b5add9"), cH = localPathwayLesson(stage, "C", "C", h, ME.spellFromRoot("C", h.degrees), "x", "en", "major");
    rec("the ø9 names its minor ii–V–i: Cø9 -> F7 (F A C E♭) -> B♭m (B♭ D♭ F)", /^Where it goes: to F7 \(F A C E♭\), a 4th up \(the V of a minor ii–V–i\), then home to B♭m \(B♭ D♭ F\)/m.test(cH), (cH.match(/^Where it goes.*$/m) || [""])[0]);
    const dd = stage.types.find(x => x.id === "dim9"), dDb = localPathwayLesson(stage, "Db", "D♭", dd, ME.spellFromRoot("Db", dd.degrees), "x", "en", "major");
    rec("the °9 rises a half step, named as the key picker names it: D♭°9 -> D (D F♯ A), never E𝄫", /rises a half step to D \(D F♯ A\)/.test(dDb) && !/E𝄫 \(/.test(dDb), (dDb.match(/^Where it goes.*$/m) || [""])[0]);
  }
  // an extra language gets the English lesson (catalogue later), never nothing
  try { if (loadLang) await loadLang("ja"); } catch (e) {}
  const ja = localPathwayLesson(stage, "C", "C", stage.types[0], ME.spellFromRoot("C", stage.types[0].degrees), "x", "ja", "major");
  rec("an extra language (ja) gets a lesson too (English until the catalogue has it)", typeof ja === "string" && /C E G B D/.test(ja), String(ja).slice(0, 60));
  /* the 8 extra languages: card 10's subtitle (on the guest's landing page) and the degree labels inside the lesson come from the
     catalogue, not English (by() and xl() fall back to English silently, so this is the only way a missing row shows) */
  const XL = ["ja", "ko", "ru", "hi", "es", "fr", "ar", "de"], xBad = [];
  for (const l of XL) {
    try { await loadLang(l); } catch (e) {}
    const sub = by(stage.subtitle, l);
    if (!sub || sub === stage.subtitle.en) xBad.push(`${l}: subtitle "${sub}"`);
    for (const id of ["ninesus4", "six9", "maj9"]) {
      const ty = stage.types.find(x => x.id === id), tx = localPathwayLesson(stage, "C", "C", ty, ME.spellFromRoot("C", ty.degrees), "x", l, "major");
      const degs = (String(tx).match(/^Notes: .*?\((.*)\)$/m) || [])[1] || "";
      if (!degs || /\b(Root|3rd|4th|5th|6th|7th|9th)=/.test(degs)) xBad.push(`${l}/${id}: "${degs}"`);
    }
  }
  rec("the 8 extra languages show card 10's subtitle and the Root / 3rd / 4th / 5th / 6th / 7th / 9th labels from the catalogue", xBad.length === 0, xBad.slice(0, 4).join(" · "));
  // the cards that still have no built-in text stay AI-only (smoke-guest-trial's "AI-only lesson" case uses Block Chords now)
  const aiOnly = ["blockchord", "slashchord", "padchord"].map(id => PATHWAY.find(s => s.id === id)).filter(Boolean);
  rec("Block / Slash / Pad chords still have no built-in text (they stay AI-only)", aiOnly.length === 3 && aiOnly.every(st => localPathwayLesson(st, "C", "C", null, ME.transposeNotes(st.demo, 0), "x", "en", "major") === null));
}

/* ═══════════════ PART B: the built app, as a fresh guest ═══════════════ */
const BROWSER = ["flow", "range", "fourth"].filter(want);
if (BROWSER.length) {
  let pwm = null;
  try { pwm = await import("playwright"); } catch (e) {
    try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); } catch (e2) { pwm = null; }
  }
  const ROOT = path.resolve(process.env.DIST || "dist");
  if (!pwm || !fs.existsSync(path.join(ROOT, "index.html"))) {
    console.log("\nthis check did NOT run: " + (!pwm ? "Playwright is not installed" : ROOT + "/index.html is missing (npm run build first)"));
    console.log(pass + " PASS, " + fail + " FAIL (pure part only)");
    process.exit(1);
  }
  const pw = pwm.chromium ? pwm : pwm.default;
  const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wasm": "application/wasm" };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split("?")[0]);
    let fp = path.join(ROOT, u === "/" ? "/index.html" : u);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const HOST = "www.tigaalpha.com", BASE = `http://${HOST}:${server.address().port}/`;   // the owner's domain, mapped to the local server
  let b;
  try { b = await pw.chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`, "--autoplay-policy=no-user-gesture-required"] }); }
  catch (e) { console.log("\nthis check did NOT run: Chromium could not start (" + String(e && e.message || e).split("\n")[0] + ")"); server.close(); process.exit(1); }

  /* A FRESH guest: nothing in localStorage at all (no language, no test door, no tg_guest_unlimited: this check is about the
     preview). A microphone / MIDI that refuse, and every audio start counted, the way the other harnesses do it. */
  async function guest(lang) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: lang === "th" ? "th-TH" : "en-US" });
    await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
    await ctx.route(/googleapis|google-analytics|googletagmanager|doubleclick|facebook|clarity|posthog|sentry|tiktok/, r => r.abort());
    await ctx.addInitScript(() => {
      try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
      try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
      try {
        window.__starts = [];
        const o = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function () { try { window.__starts.push(performance.now()); } catch (e) {} return o.apply(this, arguments); };
        const s = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function () { try { window.__starts.push(performance.now()); } catch (e) {} return s.apply(this, arguments); };
      } catch (e) {}
    });
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", e => errs.push(String(e && e.message || e).slice(0, 200)));
    p.on("console", m => { if (m.type() === "error" && /Minified React|Cannot read|is not a function|is not defined/.test(m.text())) errs.push("console: " + m.text().slice(0, 200)); });
    await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2800);
    await p.evaluate(() => { const c = document.querySelector("[data-cookie-necessary]"); if (c) c.click(); });   // a cookie bar, if any, answered as a visitor would
    // the language, picked from the header's flag menu
    await p.click(".flagbtn"); await p.waitForTimeout(300);
    const idx = { th: 0, en: 1, zh: 2 }[lang];
    await p.evaluate((i) => { const it = document.querySelectorAll(".flagmenu .flagitem")[i]; if (it) it.click(); }, idx);
    await p.waitForTimeout(700);
    /* the AI budget (AGENTS.md: every guest-reachable piano-chat / piano-tts call needs a client guard): every request to those two
       functions is recorded; a free OPTIONS warm-up (speech.ts prewarmTts, no synthesiser) is kept apart from a paid call */
    const ai = [], aiWarm = [];
    ctx.on("request", (r) => { const m = r.url().match(/\/functions\/v1\/(piano-chat|piano-tts)/); if (m) (r.method() === "OPTIONS" ? aiWarm : ai).push(m[1] + " " + r.method()); });
    return { ctx, p, errs, lang, ai, aiWarm };
  }
  const shot = (s, name) => s.p.screenshot({ path: path.join(OUT, `tension-${name}-${s.lang}.png`) });
  const pageOf = (p) => p.evaluate(() => sessionStorage.getItem("tiga_page"));
  const uses = (p) => p.evaluate(() => localStorage.getItem("tg_guest_uses"));
  const has = async (p, sel) => !!(await p.$(sel));
  const txt = async (p, sel) => { const e = await p.$(sel); return e ? ((await e.innerText()) || "").replace(/\s+/g, " ").trim() : null; };
  async function clear(p) {   // a tip or a badge curtain that drops over the page is closed the way a learner closes it
    for (let i = 0; i < 6; i++) {
      const did = await p.evaluate(() => { const q = (s) => document.querySelector(s); const x = q(".atpopup .atpopup-x") || q(".atpopup button") || q(".lvup"); if (x) { x.click(); return true; } return false; });
      if (!did) break; await p.waitForTimeout(350);
    }
  }
  const tapKey = (p, sel) => p.evaluate((sel) => { const k = document.querySelector(sel); if (!k) return false; k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, pressure: 0.5 })); window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); k.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7 })); return true; }, sel);
  // open a lesson card's picker, choose the type by its symbol (when the card has types) and tap the key: the tap that starts a lesson
  async function openLesson(p, cardId, symbol, keyName) {
    await clear(p);
    if (!(await p.$(".keypanel .keygrid")) && !(await p.$(".keypanel div[style*='repeat(2'] button"))) {
      await p.evaluate((id) => { const e = document.getElementById("pcard-" + id); if (e) e.scrollIntoView({ block: "center" }); }, cardId);
      await p.waitForTimeout(300); await p.click("#pcard-" + cardId); await p.waitForSelector(".keypanel", { timeout: 8000 }); await p.waitForTimeout(400);
    }
    if (symbol != null && !(await p.$(".keypanel .keygrid"))) {
      const ok = await p.evaluate((sym) => { const bt = [...document.querySelectorAll(".keypanel div[style*='repeat(2'] button")].find(x => (x.querySelector("span") || {}).textContent === sym); if (!bt) return false; bt.click(); return true; }, symbol);
      if (!ok) throw new Error("no type button " + symbol);
      await p.waitForTimeout(450);
    }
    await clear(p);
    await p.evaluate(() => { window.__starts.length = 0; window.__lit = []; });
    const t0 = await p.evaluate(() => performance.now());
    const hit = await p.evaluate((k) => { const bt = [...document.querySelectorAll(".keypanel .keygrid .keybtn")].find(x => (x.innerText || "").trim().split(/\s+/)[0] === k); if (!bt) return false; bt.click(); return true; }, keyName);
    if (!hit) throw new Error("no key button " + keyName);
    return t0;
  }
  // the Teacher page's lit keys over time (the note comes from the key's React key, which is its note name)
  async function watchLit(p, ms) {
    await p.evaluate((ms) => new Promise(res => {
      const noteOf = (el) => { const k = Object.keys(el).find(x => x.startsWith("__reactFiber")); return k && el[k] ? el[k].key : null; };
      let last = "";
      const end = performance.now() + ms;
      const tick = () => {
        const lit = [...document.querySelectorAll(".pw .pk.lit")].map(noteOf).filter(Boolean).join("+");
        if (lit && lit !== last) window.__lit.push(lit);
        last = lit;
        if (performance.now() < end) setTimeout(tick, 40); else res();
      };
      tick();
    }), ms);
    return p.evaluate(() => window.__lit.slice());
  }
  const setOf = (x) => x.split("+").sort().join("+");   // a lit block as a sorted set (the DOM lists white keys before black ones)
  // the Teacher keyboard: how many keys it draws, whether it has a key, and its range label
  const board = (p) => p.evaluate(() => {
    const noteOf = (el) => { const k = Object.keys(el).find(x => x.startsWith("__reactFiber")); return k && el[k] ? el[k].key : null; };
    const keys = [...document.querySelectorAll(".pw .pk")].map(noteOf).filter(Boolean);
    const lbl = document.querySelector(".pw .octlbl");
    /* Since round 2 the octave arrows and their label sit in the Teacher tools fold (closed by default) when the lesson has no
       finger chart, as card 10's chords do: then the range is read from the keys the keyboard actually draws (lowest – highest). */
    const midi = (n) => { const m = /^([A-G])(#?)(-?\d)$/.exec(n); return m ? (Number(m[3]) + 1) * 12 + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) : NaN; };
    const ok = keys.filter((k) => !Number.isNaN(midi(k))).sort((a, b) => midi(a) - midi(b));
    const drawn = ok.length ? ok[0] + "–" + ok[ok.length - 1] : null;
    return { n: keys.length, keys, label: lbl ? lbl.textContent.trim() : drawn, folded: !lbl };
  });
  const onsets = (arr, from) => { const t = arr.filter(x => x >= from).sort((a, b) => a - b); let n = 0, prev = -1e9; for (const x of t) { if (x - prev > 80) n++; prev = x; } return n; };
  async function practiseToEnd(p) {
    await p.waitForSelector(".practiceov", { timeout: 8000 }); await p.waitForTimeout(800);
    let taps = 0;
    for (let i = 0; i < 80; i++) {
      if (await p.$(".presultwrap")) break;
      if (!(await tapKey(p, ".practiceov .pk.lit"))) { await p.waitForTimeout(220); continue; }
      taps++; await p.waitForTimeout(200);
    }
    await p.waitForSelector(".presultwrap", { timeout: 15000 }); await p.waitForTimeout(1600);
    await clear(p);
    return { taps, acc: parseInt((await txt(p, ".prring")) || "0", 10) };
  }

  /* ── card 09 -> Next -> card 10 -> type -> key: the lesson, as one of the three free uses ── */
  if (want("flow")) {
    // en: Major 9 in C (the "Cmaj9 = your Cmaj7 from card 08 + D" example); th: Dominant 9 in D♭ (its ♭7 is C♭, spelled as such)
    const PLAN = {
      // tail: the resolution lit after the demo (a resting Cmaj9 has none; D♭9 goes to G♭ = F♯ A♯ C♯ in the synth's sharps table)
      en: { sym: "Δ9", key: "C", lit: ["C4", "E4", "G4", "B4", "D5", "B4", "G4", "E4", "C4"], tail: [], notes: "C E G B D", link: "Cmaj9 = your Cmaj7 from card 08 (C E G B) + D", title: /^Next: Tension/ },
      th: { sym: "9", key: "D♭", lit: ["C#4", "F4", "G#4", "B4", "D#5", "B4", "G#4", "F4", "C#4"], tail: ["A#4+C#5+F#4"], notes: "D♭ F A♭ C♭ E♭", link: "D♭9 = D♭7 ที่คุณเล่นในการ์ด 08 (D♭ F A♭ C♭) + E♭", title: /^ต่อไป: เทนชั่น/ },
      zh: { sym: "Δ9", key: "C", lit: ["C4", "E4", "G4", "B4", "D5", "B4", "G4", "E4", "C4"], tail: [], notes: "C E G B D", link: "Cmaj9 = 你在卡片 08 弹过的 Cmaj7（C E G B）+ D", title: /^下一步：张力音/ },
    };
    for (const lang of LANGS) {
      const P = PLAN[lang]; if (!P) continue;
      const s = await guest(lang), p = s.p;
      try {
        rec(`[${lang}] a fresh guest lands on the Pathway, nothing used yet`, (await pageOf(p)) === "pathway" && (await uses(p)) === null && !(await has(p, "[data-trial-invite]")));
        const nos = await p.evaluate(() => Object.fromEntries(["triad", "seventh", "progression", "tension"].map(id => [id, ((document.querySelector("#pcard-" + id + " .pcardlevel") || {}).textContent || "").trim()])));
        rec(`[${lang}] the lesson's "card 07 / card 08" are the Triad and 7th Chord cards (07, 08, 09 Progression, 10 Tension)`, nos.triad === "07" && nos.seventh === "08" && nos.progression === "09" && nos.tension === "10", JSON.stringify(nos));
        const sub = await txt(p, "#pcard-tension .pcardsub");
        rec(`[${lang}] card 10's subtitle names the 9th and no longer promises 11 / 13`, !!sub && !/11|13/.test(sub) && /9/.test(sub), String(sub));
        // card 09: a progression lesson (use 1), its Practice passed
        await openLesson(p, "progression", "I vi ii V", "C"); await p.waitForTimeout(2600); await clear(p);
        rec(`[${lang}] card 09's lesson opens (use 1)`, (await pageOf(p)) === "sensei" && (await uses(p)) === "1" && !(await has(p, "[data-trial-invite]")), `page ${await pageOf(p)}, uses ${await uses(p)}`);
        await p.click(".nowcard-go");
        const r9 = await practiseToEnd(p);
        const nextLabel = await txt(p, '[data-prgo="next"]');
        rec(`[${lang}] card 09's Practice passes (${r9.acc} %) and its ONE Next button names card 10`, r9.acc >= 85 && P.title.test(nextLabel || ""), String(nextLabel));
        await shot(s, "09-result");
        await p.click('[data-prgo="next"]'); await p.waitForTimeout(1300); await clear(p);
        const head = await txt(p, ".keypanel .keypanel-head");
        const typeBtns = await p.$$eval(".keypanel div[style*='repeat(2'] button", els => els.length);
        rec(`[${lang}] Next opens card 10 on the Pathway with its 10 types to pick`, (await pageOf(p)) === "pathway" && /Tension|เทนชั่น|张力音/.test(head || "") && typeBtns === 10, `${await pageOf(p)} · ${head} · ${typeBtns} types`);
        await shot(s, "10-types");
        // card 10: type -> key = the Teacher page, the lesson, one more use
        s.ai.length = 0;   // from the tap that starts the Tension lesson to the end of its Practice: no paid AI call
        const t0 = await openLesson(p, "tension", P.sym, P.key);
        const lit = await watchLit(p, 5600);
        const starts = await p.evaluate(() => window.__starts.slice());
        const pg = await pageOf(p), u = await uses(p), inv = await has(p, "[data-trial-invite]");
        rec(`[${lang}] card 10 -> ${P.sym} -> ${P.key} opens the Teacher page with NO invitation, and it is use 2`, pg === "sensei" && !inv && u === "2", `page ${pg}, invite ${inv}, uses ${u}`);
        const nOn = onsets(starts, t0 + 150);
        rec(`[${lang}] the demo sounds: >= 4 note starts`, nOn >= 4, `${nOn} onsets (${starts.length} audio starts)`);
        const singles = lit.filter(x => !x.includes("+"));
        rec(`[${lang}] the demo walks up the chord and back down, ending on its root (resolved to the root, broken style)`, JSON.stringify(singles) === JSON.stringify(P.lit), singles.join(" "));
        const blocks = lit.filter(x => x.includes("+")).map(setOf), lastSingle = lit.map(x => x.includes("+")).lastIndexOf(false);
        rec(`[${lang}] ...and then ${P.tail.length ? "the chord it leans to is lit as a block (it ends resolved): " + P.tail.join(" ") : "nothing more (a resting chord needs no resolution)"}`,
          JSON.stringify(blocks) === JSON.stringify(P.tail) && (!P.tail.length || lit.findIndex(x => x.includes("+")) > lastSingle), lit.join(" "));
        const kb = await board(p);
        rec(`[${lang}] the Teacher keyboard stays two octaves for ${P.key} (C4–B5) and holds every note of the demo`, kb.n === 24 && kb.label === "C4–B5" && lit.every(x => x.split("+").every(n => kb.keys.includes(n))), `${kb.n} keys, ${kb.label}`);
        await clear(p);
        const msgs = (await p.evaluate(() => (document.querySelector(".msgs") || document.body).innerText)) || "";
        rec(`[${lang}] the lesson text is there, spelled letter-first: ${P.notes}`, msgs.includes(P.notes) && msgs.includes(P.link), (msgs.split("\n").find(l => /card 08|การ์ด 08|卡片 08/.test(l)) || msgs.slice(0, 120)).slice(0, 140));
        await shot(s, "10-teacher");
        // Block style: the chord struck at once, then (a leaning chord) the chord it leans to, so Block ends resolved too
        await p.evaluate(() => { window.__lit = []; const b = document.querySelectorAll(".chordstylerow .chordstylebtn"); if (b[1]) b[1].click(); });
        const litB = (await watchLit(p, 4600)).map(setOf);
        const chord5 = setOf(P.lit.slice(0, 5).join("+"));
        rec(`[${lang}] Block style strikes the five notes together${P.tail.length ? ", then the chord it leans to" : " and stops there"}`, JSON.stringify(litB) === JSON.stringify([chord5, ...P.tail]), litB.join(" | "));
        // Practice of the 9th, Broken style: it completes, and it is part of the lesson's use
        const isBroken = await p.evaluate(() => { const b = document.querySelectorAll(".chordstylerow .chordstylebtn"); return b.length === 2 && b[0].classList.contains("on"); });
        if (!isBroken) { await p.evaluate(() => { const b = document.querySelectorAll(".chordstylerow .chordstylebtn"); if (b[0]) b[0].click(); }); await p.waitForTimeout(600); }
        const style = await txt(p, ".chordstylebtn.on");
        rec(`[${lang}] the Teacher page offers Broken / Block and Broken is on (back from Block)`, await p.evaluate(() => { const b = document.querySelectorAll(".chordstylerow .chordstylebtn"); return b.length === 2 && b[0].classList.contains("on"); }), String(style));
        await clear(p);
        await p.click(".nowcard-go");
        const r10 = await practiseToEnd(p);
        rec(`[${lang}] Practice of the 9th completes in Broken style: 5 taps, ${r10.acc} %`, r10.taps === 5 && r10.acc === 100 && (await has(p, ".presultwrap")), `${r10.taps} taps, ${r10.acc} %`);
        rec(`[${lang}] ...and costs nothing more (uses still 2, no invitation)`, (await uses(p)) === "2" && !(await has(p, "[data-trial-invite]")), `uses ${await uses(p)}`);
        rec(`[${lang}] no piano-chat / piano-tts call from the guest's Tension lesson, its demo replays or its Practice (the AI budget is untouched)`, s.ai.length === 0, s.ai.join(", ") + (s.aiWarm.length ? ` (free OPTIONS warm-ups seen in the whole visit: ${s.aiWarm.length})` : ""));
        await shot(s, "10-practice-result");
        rec(`[${lang}] flow: no page errors`, s.errs.length === 0, s.errs.join(" | "));
      } catch (e) { rec(`[${lang}] flow ran to the end`, false, String(e && e.message || e).slice(0, 220)); await shot(s, "flow-FAILED").catch(() => {}); }
      await s.ctx.close();
    }
  }

  /* ── keys B and B♭: a 9th reaches C♯6 / C6, which no two-octave keyboard that starts on a C can hold — the Teacher keyboard grows
     to three octaves and lights the 9th, then goes back to two for a key that fits (review 2026-12-13) ── */
  if (want("range")) {
    const lang = LANGS.includes("en") ? "en" : LANGS[0];
    const s = await guest(lang), p = s.p;
    try {
      const CASES = [
        { key: "B", lit: ["B4", "D#5", "F#5", "A5", "C#6", "A5", "F#5", "D#5", "B4"], tail: "B5+E5+G#5", ninth: "C#6", n: 36, label: "C4–B6" },
        { key: "B♭", lit: ["A#4", "D5", "F5", "G#5", "C6", "G#5", "F5", "D5", "A#4"], tail: "A#5+D#5+G5", ninth: "C6", n: 36, label: "C4–B6" },
        { key: "C", lit: ["C4", "E4", "G4", "A#4", "D5", "A#4", "G4", "E4", "C4"], tail: "A4+C5+F4", ninth: "D5", n: 24, label: "C4–B5" },
      ];
      s.ai.length = 0;
      for (let i = 0; i < CASES.length; i++) {
        const C = CASES[i];
        await openLesson(p, "tension", "9", C.key);
        const lit = await watchLit(p, 5600), kb = await board(p);
        const singles = lit.filter(x => !x.includes("+")), blocks = lit.filter(x => x.includes("+")).map(setOf);
        rec(`[${lang}] ${C.key}9: the Teacher keyboard is ${C.n === 36 ? "three" : "two"} octaves (${C.label}) and lights every demo note, the 9th ${C.ninth} included, then the resolution`,
          kb.n === C.n && kb.label === C.label && kb.keys.includes(C.ninth) && JSON.stringify(singles) === JSON.stringify(C.lit) && JSON.stringify(blocks) === JSON.stringify([C.tail]) && (await uses(p)) === String(i + 1),
          `${kb.n} keys, ${kb.label}, lit ${lit.join(" ")}, uses ${await uses(p)}`);
        await shot(s, "range-" + C.key.replace("♭", "b"));
        if (i < CASES.length - 1) { await p.click(".senseiback"); await p.waitForTimeout(1100); await clear(p); }
      }
      rec(`[${lang}] range: no piano-chat / piano-tts call, no page errors`, s.ai.length === 0 && s.errs.length === 0, s.ai.concat(s.errs).join(" | "));
    } catch (e) { rec(`[${lang}] range check ran to the end`, false, String(e && e.message || e).slice(0, 220)); await shot(s, "range-FAILED").catch(() => {}); }
    await s.ctx.close();
  }

  /* ── a fresh guest's 4th start still raises the invitation (Tension lessons are counted like any lesson) ── */
  if (want("fourth")) {
    const lang = LANGS.includes("th") ? "th" : LANGS[0];
    const s = await guest(lang), p = s.p;
    try {
      const keys = ["C", "G", "D", "A"];
      s.ai.length = 0;
      for (let i = 0; i < 3; i++) {
        await openLesson(p, "tension", "Δ9", keys[i]); await p.waitForTimeout(1800); await clear(p);
        rec(`[${lang}] Tension lesson ${i + 1} (${keys[i]}) opens and is use ${i + 1}`, (await pageOf(p)) === "sensei" && (await uses(p)) === String(i + 1) && !(await has(p, "[data-trial-invite]")), `page ${await pageOf(p)}, uses ${await uses(p)}`);
        await p.click(".senseiback"); await p.waitForTimeout(1100); await clear(p);
      }
      await openLesson(p, "tension", "Δ9", keys[3]); await p.waitForTimeout(900);
      const inv = await has(p, "[data-trial-invite]"), reason = inv ? await p.getAttribute("[data-trial-invite]", "data-reason") : null;
      rec(`[${lang}] the 4th start raises the invitation (reason "trial"), spends nothing and opens no half lesson`, inv && reason === "trial" && (await uses(p)) === "3" && (await pageOf(p)) === "pathway", `invite ${inv}, reason ${reason}, uses ${await uses(p)}, page ${await pageOf(p)}`);
      await shot(s, "fourth-invite");
      rec(`[${lang}] fourth: no piano-chat / piano-tts call from three Tension lessons and a refused 4th, no page errors`, s.ai.length === 0 && s.errs.length === 0, s.ai.concat(s.errs).join(" | "));
    } catch (e) { rec(`[${lang}] fourth-start check ran to the end`, false, String(e && e.message || e).slice(0, 220)); await shot(s, "fourth-FAILED").catch(() => {}); }
    await s.ctx.close();
  }
  await b.close(); server.close();
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
