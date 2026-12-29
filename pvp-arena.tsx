import { saberMs } from "./saber-timing";
import {squadOf} from "./mixed-squad";
import duelArt from "./assets/neon-duel.webp";
import { QUESTION_SECONDS } from "./game-clock";
import { RaidView } from "./raid-view";
import { raidFrames } from "./raid-shell";
import { strikeNote } from "./arcade-phrase";
import "./redline.css";
import { robotFinish, COLORWAYS, COLORWAY_KEY, colorwayOf, readColorwayKey } from "./robot-finish";
export { COLORWAYS, colorwayOf, readColorwayKey };

import { PersonalBest } from "./personal-best";
/* ── pvp-arena.tsx ──
   The duel the twenty chassis were built for.

   Two robots fight, but the fight is not the game — a music quiz is. Every
   round asks one question about notes, intervals, scales, chords or rhythm.
   Answer right and your chassis swings; answer wrong, or run the clock out,
   and theirs does. Answer FAST and it hits harder. So the way to win a fight
   is to know more music than the other side, which is the only reason a piano
   app should ship a battle mode at all.

   Two ways to play, and they are honestly different things:
     · vs BOT — live, right now, against a chassis with its own class skills.
     · vs PLAYER — asynchronous, exactly like every other duel in this app:
       you run the arena, your score is posted as a challenge through the
       existing duel_challenge RPC, and your friend runs the same arena. Higher
       score wins. Nothing here invents a realtime backend that does not exist.

   Skill EXP (SP) is a second, separate track from account EXP. It belongs to
   the CLASS of the chassis you are running, so a player who mains a Striker
   levels Striker — switching chassis inside a class keeps the progress, and
   switching class starts a new track. Ranks gate the skills: the passive is
   yours from rank 1, the active at rank 3, the ultimate at rank 6. ── */

import { addRpgExp, rpgOf, rpgMods, spendPoint, resetPoints, RPG_STATS, RPG_MAX_LV, STAT_CAP } from "./pvp-rpg";
import { useState, useEffect, useRef, useCallback, useMemo, memo, lazy, Suspense } from "react";
const AlienHuntPage = lazy(() => import("./alien-hunt").then(m => ({ default: m.AlienHuntPage })));   // Alien Hunt (first-person shooter, plan 38): its own chunk, fetched only when entered
const AdventurePage = lazy(() => import("./adventure").then(m => ({ default: m.AdventurePage })));   // Adventure Mode: its own chunk, fetched only when entered

import { voiceOf, robotFx, petFx } from "./fx-voice";
import { CyberAvatar, HeadThumb, CHAR_MODELS, MODEL_COMBAT, MODEL_SKIN, combatOf, normalizeModel, RARITY_PTS, effRarityPts, itemLv, bestRarity, ITEM_MAX_LV } from "./cyber-avatar";
import { MODEL_CLASS, TIER_LABEL, classOf, classKeyOf, skillsOf } from "./model-skills";
import { ItemArt, holdOf, hatMountOf, accMountOf } from "./item-art";
import { petBonusOf, petById, petLevel, petStage, readPet, allPets, carryPet, PetArt, PetThumb, PET_TYPES, typeMatchup, TYPE_CMD } from "./pet-lab";
import { hasSprite } from "./sprite";
import { FigurePic, prepareFigures, pauseFigures, figuresEager, FIGURES_OK } from "./figure-cache";
import { useGfx, resolveGfx, setGfx, gfxChosen } from "./pvp-gfx";
import { GfxGear } from "./pvp-gfx-ui";
import { createArenaAudio, useArenaFx, pickStage, warmArenaAudio, STAGES } from "./arena-fx";
import { SpaceStage, wantsRoom, prefetchSpace, isLowEnd } from "./space-stage";
/* touch devices (iPad, phones) and weak machines fight in "lite": the
   fighters' idle SVG animations, drop-shadows, reflections and the blur
   behind the pads each forced a full repaint of ~3,000 SVG nodes per frame.
   Whether THIS fight is lite is no longer a constant read at import: it comes
   from the PvP graphics level (pvp-gfx.ts, the gear button), inside the
   lobby and the fight, so a change applies without a reload. */
/* ── fighters as pictures ── (figure-cache.tsx)
   With the idle animations off, a lite fighter is a still between pose
   changes, and a still can be a picture: each pose is drawn once on the
   device and the fight swaps pictures instead of repainting a thousand paths.
   The pictures are keyed by everything that changes the drawing — the art
   itself (__ART__, fingerprinted at build time), model, pose, turn, colours
   and gear — so a picture is only ever reused for exactly what it shows. */
const ART_KEY = typeof __ART__ !== "undefined" ? __ART__ : "dev";
const BOT_VB = "-20 -16 160 416", PET_VB = "-12 -18 144 156";
/* every pose and turn a fight puts a fighter in, the most seen first: the
   stance, a lunge, taking a hit, a kick, each strike's recovery once the
   lunge has ended, the specials, and the last word */
const FIGHT_SHOTS = [["ready", 26], ["attack", 42], ["hit", 14], ["kick", 42], ["attack", 26], ["kick", 26],
  ["shoot", 26], ["beam", 26], ["throw", 26], ["win", 26], ["down", 26],
  // the wider strike set (poses in cyber-avatar.tsx); a missing picture just falls back to the live drawing
  ["wind", 26], ["jab", 42], ["hook", 42], ["upper", 42], ["front", 42], ["round", 42], ["sweep", 42],
  ["jab", 26], ["hook", 26], ["upper", 26], ["front", 26], ["round", 26], ["sweep", 26]];
const gearSig = (gear) => (gear || []).filter(g => g && g.id && /^(wpn|hat|acc|out)-/.test(String(g.id)))
  .map(g => `${g.id}:${g.art}:${(g.sw || []).join(",")}`).sort().join("~");
const meKey = (me, pose, yaw, glow, accent, gsig) => `${ART_KEY}|raid4|me|${me}|${pose}|${yaw}|${glow}|${accent}|${gsig}`;
const opKey = (model, pose, yaw) => `${ART_KEY}|raid4|op|${model}|${pose}|${yaw}`;
const petKey = (species, lv, sad) => `${ART_KEY}|pet2|${species}|${lv}|${sad ? 1 : 0}`;
import { AnswerReveal } from "./note-reveal";
import { FpvVisor, FpvFightHands } from "./fpv";
import { NoteBreak } from "./arena-training";
import { nextForm, recommendTier } from "./arena-rules";
import { GamePowerBar, PowerSheet, usePlayDrain } from "./game-power-ui";
import { enterGame, COST as POWER_COST } from "./game-power";
import { missingDegree, learnedTopics, readDone } from "./quiz-quest";

import { pickT, xl, by } from "./lang-extra";
/* ══════════════════════ Skill EXP ══════════════════════ */

const SP_KEY = "tg_skillsp";
export const RANK_MAX = 10;
// rank r → r+1 costs 120·r, so the curve is gentle early and real later
export const spForRank = (r) => 60 * r * (r - 1);
export const SKILL_UNLOCK = { passive: 1, active: 3, ultimate: 6 };

export function readSkillSp() {
  try { const v = JSON.parse(localStorage.getItem(SP_KEY) || "{}"); return v && typeof v === "object" ? v : {}; }
  catch (e) { return {}; }
}
export function writeSkillSp(v) { try { localStorage.setItem(SP_KEY, JSON.stringify(v)); } catch (e) {} }

/** Rank, and how far into it, from a raw SP total. */
export function skillRank(sp) {
  const s = Math.max(0, sp | 0);
  let r = 1;
  while (r < RANK_MAX && s >= spForRank(r + 1)) r++;
  const base = spForRank(r), next = spForRank(r + 1);
  const max = r >= RANK_MAX;
  return { rank: r, into: s - base, need: max ? 0 : next - base, pct: max ? 1 : (s - base) / (next - base), max, sp: s };
}

/** Award SP to one class. Returns the new rank so a caller can celebrate. */
export function addSkillSp(clsKey, n) {
  if (!clsKey || !n) return null;
  const all = readSkillSp();
  const before = skillRank(all[clsKey] || 0).rank;
  all[clsKey] = Math.max(0, (all[clsKey] || 0) + Math.round(n));
  writeSkillSp(all);
  const after = skillRank(all[clsKey]).rank;
  return { cls: clsKey, sp: all[clsKey], rank: after, rankedUp: after > before };
}

export function skillUnlocked(tier, rank) { return rank >= (SKILL_UNLOCK[tier] || 1); }

/* ══════════════════════ question bank ══════════════════════

   Three topics, and only three: the major scale, triads, and intervals. That
   is the ground floor of written theory and it is what a beginner at a piano
   app can actually answer. Rhythm values, modes, pentatonics and seventh
   chords were in here and made the arena a wall rather than a game.

   Every answer is spelled properly. The old version read note names straight
   out of the chromatic table, so degree 4 of F major came back as "A#" and a
   minor 6th above C came back as "G#" — both wrong, and wrong in a way that
   teaches the mistake. A note's LETTER is fixed by the interval it sits at
   (a 3rd is always two letters up, whatever its quality); the accidental is
   then whatever it takes to reach the right pitch. */

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function parseName(n) {
  const L = String(n).charAt(0).toUpperCase();
  const off = String(n).slice(1).split("").reduce((a, c) => a + (c === "#" ? 1 : c === "b" ? -1 : 0), 0);
  return { L, off, pc: ((LETTER_PC[L] || 0) + off + 120) % 12 };
}
/** The note `letterSteps` letters and `semis` semitones above `rootName`. */
function spellFrom(rootName, letterSteps, semis) {
  const r = parseName(rootName);
  const L = LETTERS[(LETTERS.indexOf(r.L) + letterSteps) % 7];
  const target = (r.pc + semis) % 12;
  let d = (target - LETTER_PC[L] + 120) % 12;
  if (d > 6) d -= 12;
  return L + (d > 0 ? "#".repeat(d) : d < 0 ? "b".repeat(-d) : "");
}
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
export const spellMajor = (root) => MAJOR_STEPS.map((s, i) => spellFrom(root, i, s));

/* Intervals carry their letter distance with them — that is what makes an
   augmented 4th spell differently from a diminished 5th at the same pitch. */
const IV_NAME = [
  { s: 1,  L: 1, th: "ไมเนอร์ 2",    en: "Minor 2nd",     zh: "小二度" },
  { s: 2,  L: 1, th: "เมเจอร์ 2",    en: "Major 2nd",     zh: "大二度" },
  { s: 3,  L: 2, th: "ไมเนอร์ 3",    en: "Minor 3rd",     zh: "小三度" },
  { s: 4,  L: 2, th: "เมเจอร์ 3",    en: "Major 3rd",     zh: "大三度" },
  { s: 5,  L: 3, th: "เพอร์เฟกต์ 4", en: "Perfect 4th",   zh: "纯四度" },
  { s: 7,  L: 4, th: "เพอร์เฟกต์ 5", en: "Perfect 5th",   zh: "纯五度" },
  { s: 8,  L: 5, th: "ไมเนอร์ 6",    en: "Minor 6th",     zh: "小六度" },
  { s: 9,  L: 5, th: "เมเจอร์ 6",    en: "Major 6th",     zh: "大六度" },
  { s: 10, L: 6, th: "ไมเนอร์ 7",    en: "Minor 7th",     zh: "小七度" },
  { s: 11, L: 6, th: "เมเจอร์ 7",    en: "Major 7th",     zh: "大七度" },
  { s: 12, L: 7, th: "ออกเทฟ",       en: "Octave",        zh: "八度" },
];
const TRIADS = [
  { k: "major", iv: [[2, 4], [4, 7]], th: "เมเจอร์",  en: "Major",      zh: "大三和弦" },
  { k: "minor", iv: [[2, 3], [4, 7]], th: "ไมเนอร์",  en: "Minor",      zh: "小三和弦" },
  { k: "dim",   iv: [[2, 3], [4, 6]], th: "ดิมินิช",  en: "Diminished", zh: "减三和弦" },
  { k: "aug",   iv: [[2, 4], [4, 8]], th: "ออกเมนต์", en: "Augmented",  zh: "增三和弦" },
];
// white-key roots only: every one of them spells cleanly with a single
// accidental at most, so no question ever shows a double sharp
const ROOTS = ["C", "D", "E", "F", "G", "A", "B"];
const DEGREE_ORD = ["", "1", "2", "3", "4", "5", "6", "7"];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
const tr3 = (o, lang) => (o && (by(o, lang) || o.en)) || "";

/** Three distractors that are plausible for THIS question — other notes from
    the same scale, or the same interval off a neighbour — rather than three
    random chromatic names. A guessable wrong answer is what makes a right one
    worth something. */
function distract(ans, poolFn) {
  const out = [];
  for (let i = 0; i < 40 && out.length < 3; i++) {
    const c = poolFn();
    if (c && c !== ans && !out.includes(c)) out.push(c);
  }
  return out;
}


/* "Build it" question (owner, 2026-10-28): the learner taps EVERY note of a scale or chord they have already studied, instead of picking the odd one out.
   Only topics in `tg_path_done` are used. A wrong key ends the question at once; the last right key passes it. */
function makeBuild(lang) {
  const done = readDone(), learned = learnedTopics(done), d = new Set(done);
  const root = pick(ROOTS);
  const specs = [];
  if (learned.includes("scale")) {
    specs.push({ steps: MAJOR_STEPS, n: { th: "สเกล", en: "scale", zh: "音阶" }, q: { th: "เมเจอร์", en: "major", zh: "大调" } });
    if (d.has("natural_minor") || d.has("minor")) specs.push({ steps: [0, 2, 3, 5, 7, 8, 10], n: { th: "สเกล", en: "scale", zh: "音阶" }, q: { th: "ไมเนอร์ธรรมชาติ", en: "natural minor", zh: "自然小调" } });
    if (d.has("harmonic_minor")) specs.push({ steps: [0, 2, 3, 5, 7, 8, 11], n: { th: "สเกล", en: "scale", zh: "音阶" }, q: { th: "ไมเนอร์ฮาร์โมนิก", en: "harmonic minor", zh: "和声小调" } });
    if (d.has("melodic_minor")) specs.push({ steps: [0, 2, 3, 5, 7, 9, 11], n: { th: "สเกล", en: "scale", zh: "音阶" }, q: { th: "ไมเนอร์เมโลดิก (ขาขึ้น)", en: "melodic minor (up)", zh: "旋律小调（上行）" } });
  }
  if (learned.includes("triad")) {
    specs.push({ steps: [0, 4, 7], chord: 1, n: { th: "คอร์ด", en: "chord", zh: "和弦" }, q: { th: "เมเจอร์", en: "major", zh: "大三和弦" } });
    specs.push({ steps: [0, 3, 7], chord: 1, n: { th: "คอร์ด", en: "chord", zh: "和弦" }, q: { th: "ไมเนอร์", en: "minor", zh: "小三和弦" } });
    if (d.has("dim")) specs.push({ steps: [0, 3, 6], chord: 1, n: { th: "คอร์ด", en: "chord", zh: "和弦" }, q: { th: "ดิมินิช", en: "diminished", zh: "减三和弦" } });
    if (d.has("aug")) specs.push({ steps: [0, 4, 8], chord: 1, n: { th: "คอร์ด", en: "chord", zh: "和弦" }, q: { th: "ออกเมนต์", en: "augmented", zh: "增三和弦" } });
  }
  if (learned.includes("seventh")) {
    specs.push({ steps: [0, 4, 7, 11], chord: 1, n: { th: "คอร์ด", en: "chord", zh: "和弦" }, q: { th: "เมเจอร์เซเวนท์", en: "major 7th", zh: "大七和弦" } });
    specs.push({ steps: [0, 4, 7, 10], chord: 1, n: { th: "คอร์ด", en: "chord", zh: "和弦" }, q: { th: "โดมิแนนต์เซเวนท์", en: "dominant 7th", zh: "属七和弦" } });
    specs.push({ steps: [0, 3, 7, 10], chord: 1, n: { th: "คอร์ด", en: "chord", zh: "和弦" }, q: { th: "ไมเนอร์เซเวนท์", en: "minor 7th", zh: "小七和弦" } });
  }
  const sp = pick(specs);
  const degs = sp.chord ? sp.steps.map((_, i) => i * 2) : sp.steps.map((_, i) => i);
  const notes = sp.steps.map((st, i) => spellFrom(root, degs[i], st));
  const need = Array.from(new Set(notes.map(n => parseName(n).pc)));
  const count = notes.length + (sp.chord ? 0 : 1);
  const quality = tr3(sp.q, lang), kindWord = tr3(sp.n, lang);
  return {
    tag: "build", need, notes,
    teach: { notes: sp.chord ? notes : notes.concat([notes[0]]), hi: notes, label: `${root} ${tr3(sp.q, "en")}` },
    q: lang === "th" ? `${kindWord} ${root} ${quality} มีโน้ตอะไรบ้าง? กดบนคีย์ให้ครบ ${count} ตัว${sp.chord ? "" : " (ตัวที่ 8 คือโน้ตเริ่มซ้ำ)"}`
      : lang === "zh" ? `${root} ${quality}${kindWord}有哪些音？在琴键上点齐 ${count} 个${sp.chord ? "" : "（第 8 个是主音的重复）"}`
      : xl(lang, `Which notes make the ${root} ${quality} ${kindWord}? Tap all ${count} on the keys${sp.chord ? "" : " (the 8th is the root again)"}.`),
    opts: [], ans: notes.join(" – "),
  };
}

function canBuild() { try { return learnedTopics(readDone()).some(t => t === "scale" || t === "triad" || t === "seventh"); } catch (e) { return false; } }

export function makeQuestion(lang, forceKind) {
  let kind = forceKind || pick(["build", "iv", "degree"]);
  if (kind === "build" && !canBuild()) kind = pick(["iv", "degree"]);
  if (kind === "scale" || kind === "triad") kind = canBuild() ? "build" : "degree";
  if (kind === "build") return makeBuild(lang);
  const root = pick(ROOTS);

  if (kind === "iv") {
    const iv = pick(IV_NAME);
    const ans = spellFrom(root, iv.L, iv.s);
    const wrong = distract(ans, () => { const o = pick(IV_NAME); return spellFrom(root, o.L, o.s); });
    return {
      tag: "iv",
      teach: { notes: [root, ans], hi: [ans], label: tr3(iv, lang) },
      q: lang === "th" ? `ขั้นคู่ ${tr3(iv, "th")} เหนือ ${root} คือโน้ตอะไร?`
        : lang === "zh" ? `${root} 上方的${tr3(iv, "zh")}是哪个音？`
        : xl(lang, `Which note is a ${tr3(iv, "en")} above ${root}?`),
      opts: shuffle([ans, ...wrong]), ans,
    };
  }
  if (kind === "degree") {
    const notes = spellMajor(root);
    const d = 2 + Math.floor(Math.random() * 6);
    const ans = notes[d - 1];
    const wrong = distract(ans, () => pick(notes));
    return {
      tag: "degree",
      teach: { notes, hi: [ans], label: `${root} major` },
      q: lang === "th" ? `โน้ตตัวที่ ${DEGREE_ORD[d]} ของบันไดเสียง ${root} เมเจอร์ คือโน้ตอะไร?`
        : lang === "zh" ? `${root} 大调音阶的第 ${d} 级是什么音？`
        : xl(lang, `What is note ${d} of the ${root} major scale?`),
      opts: shuffle([ans, ...wrong]), ans,
    };
  }
  if (kind === "scale") {
    // one note that does NOT belong to the scale, against three that do
    const notes = spellMajor(root);
    const ivOut = pick(IV_NAME.filter(v => !MAJOR_STEPS.includes(v.s % 12) || v.s === 12));
    const ans = spellFrom(root, ivOut.L, ivOut.s % 12);
    if (notes.includes(ans)) return makeQuestion(lang);
    const wrong = distract(ans, () => pick(notes.slice(1)));
    return {
      tag: "scale",
      teach: { notes: notes.concat([ans]).sort((a, b) => ((LETTERS.indexOf(a[0]) - LETTERS.indexOf(root[0]) + 7) % 7) - ((LETTERS.indexOf(b[0]) - LETTERS.indexOf(root[0]) + 7) % 7)), hi: [ans], bad: [ans], label: `${root} major` },
      q: lang === "th" ? `โน้ตใดไม่ได้อยู่ในบันไดเสียง ${root} เมเจอร์?`
        : lang === "zh" ? `哪个音不在 ${root} 大调音阶中？`
        : xl(lang, `Which note is NOT in the ${root} major scale?`),
      opts: shuffle([ans, ...wrong]), ans,
      // every key outside the scale is a right answer, not only the one the
      // question happened to name (owner, 2026-10-10)
      inScale: notes,
    };
  }
  const t = pick(TRIADS);
  const notes = [root, ...t.iv.map(([L, sm]) => spellFrom(root, L, sm))];
  const ans = tr3(t, lang);
  const wrong = TRIADS.filter(x => x.k !== t.k).map(x => tr3(x, lang));
  return {
    tag: "triad",
    teach: { notes, hi: notes, label: `${root} ${tr3(t, "en")}` },
    q: lang === "th" ? `โน้ต ${notes.join(" – ")} รวมกันเป็นคอร์ดชนิดใด?`
      : lang === "zh" ? `${notes.join(" – ")} 组成什么和弦？`
      : xl(lang, `${notes.join(" – ")} together make which chord?`),
    opts: shuffle([ans, ...wrong]), ans,
  };
}

/* ══════════════════════ class mechanics ══════════════════════

   Twenty models, sixty named skills, seven sets of mechanics. Two models of
   the same class fight the same WAY — what differs is the name on the button
   and the stat line underneath, which is exactly the promise the shop makes
   ("Striker" is a fighting style, not a paint job). Keeping mechanics at the
   class level is also the only version of this that stays balanced: sixty
   bespoke rules is sixty places for one of them to be strictly best. */
export const CLASS_FX = {
  striker:   { passive: "power",     active: "crit",    ult: "triple" },
  bulwark:   { passive: "tough",     active: "block",   ult: "fortress" },
  ghost:     { passive: "evade",     active: "cull",    ult: "phase" },
  tactician: { passive: "grace",     active: "reroll",  ult: "foresee" },
  engineer:  { passive: "repair",    active: "patch",   ult: "overhaul" },
  herald:    { passive: "resonate",  active: "anthem",  ult: "crescendo" },
  virtuoso:  { passive: "streak",    active: "sustain", ult: "finale" },
};
const FX_TEXT = {
  power:     { th: "ดาเมจ +25% ตลอดเวลา",   en: "+25% damage, always",         zh: "伤害恒定 +25%" },
  tough:     { th: "รับดาเมจน้อยลง 25%",    en: "Take 25% less damage",        zh: "受到伤害减少 25%" },
  evade:     { th: "มีโอกาส 20% หลบได้",    en: "20% chance to dodge a hit",   zh: "20% 几率闪避" },
  grace:     { th: "ตอบผิดครั้งแรกไม่โดนตี",  en: "Your first wrong answer is free", zh: "首次答错不受伤害" },
  repair:    { th: "ตอบถูกฟื้น HP 3",        en: "Heal 3 HP per correct answer", zh: "答对回复 3 点 HP" },
  resonate:  { th: "เกจสกิลเต็มเร็วขึ้น 30%", en: "Skill gauge fills 30% faster", zh: "技能槽充能快 30%" },
  streak:    { th: "โบนัสคอมโบแรงเป็น 2 เท่า", en: "Combo bonus counts double",  zh: "连击加成翻倍" },
  crit:      { th: "หมัดต่อไปแรง 2.2 เท่า",   en: "Next hit deals 2.2×",         zh: "下一击造成 2.2 倍伤害" },
  block:     { th: "กันดาเมจครั้งถัดไปทั้งหมด", en: "Block the next hit entirely", zh: "完全格挡下一次攻击" },
  cull:      { th: "ตัดตัวเลือกผิดทิ้ง 2 ข้อ", en: "Strip two wrong options",     zh: "移除两个错误选项" },
  reroll:    { th: "เปลี่ยนคำถามข้อนี้",       en: "Swap this question for another", zh: "更换本题" },
  patch:     { th: "ฟื้น HP 22",             en: "Repair 22 HP",                zh: "修复 22 点 HP" },
  anthem:    { th: "3 หมัดถัดไปแรงขึ้น 40%",  en: "Next 3 hits deal +40%",       zh: "接下来 3 击伤害 +40%" },
  sustain:   { th: "ตอบผิดครั้งหน้าคอมโบไม่ขาด", en: "Keep your combo through one miss", zh: "下次答错不断连击" },
  triple:    { th: "โจมตี 3 ครั้ง ครั้งละ 40%", en: "Three strikes at 40% each",  zh: "三连击，每击 40%" },
  fortress:  { th: "กันดาเมจ 3 รอบ",          en: "Block all damage for 3 rounds", zh: "3 回合内免疫伤害" },
  phase:     { th: "หลบทุกหมัด 2 รอบ",        en: "Dodge everything for 2 rounds", zh: "2 回合内完全闪避" },
  foresee:   { th: "ตอบข้อถัดไปถูกอัตโนมัติ",  en: "Auto-answer the next question", zh: "下一题自动答对" },
  overhaul:  { th: "ฟื้น HP 45",              en: "Repair 45 HP",                zh: "修复 45 点 HP" },
  crescendo: { th: "ดาเมจ 20% ของเลือดเต็มคู่ต่อสู้", en: "Deal 20% of their max HP", zh: "造成对手最大 HP 的 20%" },
  finale:    { th: "ดาเมจตามคอมโบที่สะสมไว้",  en: "Damage scales with your combo", zh: "伤害随连击成长" },
};

/* ── stage effects ──
   arena-fx.tsx already draws ten distinct rooms; picking one used to be pure
   decoration. Each now carries a small, honest trade-off in the fight
   itself, keyed by the same stage id pickStage() already returns. */
const STAGE_FX = {
  grid:    { gauge: 1.08 },
  magma:   { dmgDeal: 1.08, dmgTake: 1.08 },
  frost:   { dmgDeal: 0.92, dmgTake: 0.85 },
  ashfall: { comboGrowth: 1.15, comboFullReset: true },
  void:    { critChance: 0.12, hpMax: 0.90 },
  bloom:   { healPerCorrect: 0.02 },
  gilt:    { scoreMul: 1.15, dmgDeal: 0.92 },
  tide:    { dmgDeal: 0.90, botGap: 1.12 },
  requiem: { gauge: 1.15, dmgTake: 1.08 },
  dojo:    { meleeDmg: 1.15 },
};
const STAGE_FX_LABEL = {
  grid:    { th: "เกจสกิล +8%", en: "Skill gauge +8%", zh: "技能槽 +8%" },
  magma:   { th: "ดาเมจ +8% · รับดาเมจ +8%", en: "+8% dmg dealt · +8% dmg taken", zh: "伤害+8% · 承伤+8%" },
  frost:   { th: "ดาเมจ -8% · รับดาเมจ -15%", en: "-8% dmg dealt · -15% dmg taken", zh: "伤害-8% · 承伤-15%" },
  ashfall: { th: "คอมโบโต +15% แต่โดนตีคอมโบหลุดหมด", en: "+15% combo growth, hits fully reset combo", zh: "连击成长+15%，但被击中连击清零" },
  void:    { th: "คริติคอล +12% · เลือดสูงสุด -10%", en: "+12% crit chance · -10% max HP", zh: "暴击+12% · 最大HP-10%" },
  bloom:   { th: "ฟื้น HP เมื่อตอบถูก", en: "Heals HP on correct answers", zh: "答对时回复HP" },
  gilt:    { th: "คะแนน +15% · ดาเมจ -8%", en: "+15% score · -8% dmg dealt", zh: "分数+15% · 伤害-8%" },
  tide:    { th: "ทุกอย่างช้าลงใต้น้ำ", en: "Everything slows underwater", zh: "水下万物变慢" },
  requiem: { th: "เกจสกิล +15% · รับดาเมจ +8%", en: "+15% gauge · +8% dmg taken", zh: "技能槽+15% · 承伤+8%" },
  dojo:    { th: "ดาเมจระยะประชิด +15%", en: "+15% melee damage", zh: "近战伤害+15%" },
};
const stageFx = (arena) => STAGE_FX[arena && arena.id] || {};

/* ── class triangle ──
   Seven classes, one ring: each beats the class ahead of it and loses to the
   one behind. A small nudge rather than a hard counter — the quiz still
   decides the fight, this only decides how much a guess costs either way. */
const CLASS_RING = ["bulwark", "striker", "ghost", "virtuoso", "engineer", "herald", "tactician"];
function classMatchup(mine, theirs) {
  const i = CLASS_RING.indexOf(mine), j = CLASS_RING.indexOf(theirs);
  if (i < 0 || j < 0 || i === j) return 0;
  const n = CLASS_RING.length;
  if ((j - i + n) % n === 1) return 1;    // mine beats theirs
  if ((i - j + n) % n === 1) return -1;   // theirs beats mine
  return 0;
}
const MATCHUP_DMG = 0.10;

/* ── weak-spot tracking ──
   The three question kinds (interval / scale degree / triad / off-scale
   note) already carry a `tag`. Recording a miss per tag and biasing the next
   pick toward the worst one means winning a fight also means drilling
   whatever the player actually gets wrong, instead of an even random split
   that never notices a real weak spot. */
const WEAK_KEY = "tg_pvp_weak";
function readWeak() { try { const v = JSON.parse(localStorage.getItem(WEAK_KEY) || "{}"); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
function bumpWeak(tag, right) {
  try {
    const v = readWeak();
    const t = v[tag] || { right: 0, wrong: 0 };
    if (right) t.right++; else t.wrong++;
    v[tag] = t;
    localStorage.setItem(WEAK_KEY, JSON.stringify(v));
  } catch (e) {}
}
const Q_TAGS = ["build", "build", "build", "iv", "degree"];
function weightedTag() {
  const v = readWeak();
  const weights = Q_TAGS.map(t => {
    const s = v[t];
    if (!s || s.right + s.wrong < 3) return 1;         // not enough data yet
    return 0.6 + (s.wrong / (s.right + s.wrong)) * 2.4;  // worse accuracy → more likely
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < Q_TAGS.length; i++) { r -= weights[i]; if (r <= 0) return Q_TAGS[i]; }
  return Q_TAGS[Q_TAGS.length - 1];
}

/* ══════════════════════ item effects ══════════════════════

   combatOf() already turns gear into flat stat points by rarity; this turns
   the SAME gear into a genuinely different FEEL by what it visually IS.
   Every weapon/outfit/hat/accessory already carries an `art` key naming its
   look — grouping those into a handful of honest archetypes (a blade fights
   differently from a blaster, heavy plating differently from light) is the
   only version of "distinct effects" that stays hand-verifiable: one number
   per archetype, scaled by the same RARITY_PTS combatOf() already uses,
   rather than ninety bespoke numbers nobody could balance or remember. */
const WPN_ARCHETYPE = {
  // blade — melee weight: swords, cutters, hammers, tools, claws
  sword: "blade", cutter: "blade", greatsword: "blade", hammer: "blade", multitool: "blade",
  boomerang: "blade", wrench: "blade", driver: "blade", arm: "blade", magnet: "blade",
  // blaster — directed energy, fired at range
  torch: "blaster", beam: "blaster", blaster: "blaster", barrier: "blaster", piston: "blaster", railgun: "blaster",
  // ordnance — heavy and slow, the family the rocket already belongs to
  lance: "ordnance", charge: "ordnance", grenade: "ordnance", coil: "ordnance", reactor: "ordnance", burst: "ordnance",
  // support — the music bench: nothing here throws a punch, it feeds the gauge
  fork: "support", pendulum: "support", baton: "support", disc: "support", keytar: "support", speaker: "support",
};
const WPN_ARCHETYPE_ORDER = ["blade", "blaster", "ordnance", "support"];
function wpnArchetype(art) {
  if (WPN_ARCHETYPE[art]) return WPN_ARCHETYPE[art];
  const m = /^pw-(\d)/.exec(art || "");
  return m ? WPN_ARCHETYPE_ORDER[Number(m[1]) % 4] : null;
}
/** The weapon bought in the shop and worn on the robot, as the shooting games use it (owner, 2026-10-18: "what I buy in the shop must work in every game").
    Its archetype picks the gun it becomes and its rarity + upgrade levels (effRarityPts, the same number PvP uses) scale the damage. */
const SHOP_GUN = { blade: "shotgun", blaster: "laser", ordnance: "launcher", support: "pulsar" };
export function shopWeaponOf(gear, lang) {
  const w = (gear || []).find(g => g && g.id && String(g.id).startsWith("wpn-")); if (!w) return null;
  const a = wpnArchetype(w.art); if (!a || !SHOP_GUN[a]) return null;
  const col = parseInt(String((w.sw && w.sw[0]) || "#ffffff").replace("#", ""), 16) || 0xffffff;
  return { as: SHOP_GUN[a], m: 1 + effRarityPts(w) * 0.07, name: (lang === "th" ? w.th : lang === "zh" ? w.zh : xl(lang, w.en)) || w.en || w.id, col };
}
const OUT_ARCHETYPE = {
  "out-tshirt": "light", "out-hoodie": "light", "out-alloy": "light", "out-carbon": "light",
  "out-kimono": "elemental", "out-cryo": "elemental", "out-magma": "elemental",
  "out-armor": "heavy", "out-tuxedo": "heavy", "out-royal": "heavy", "out-titan": "heavy",
  "out-dress": "prestige", "out-celestial": "prestige", "out-prism": "prestige",
};
const OUT_ARCHETYPE_ORDER = ["light", "elemental", "heavy", "prestige"];
function outArchetype(art) {
  if (OUT_ARCHETYPE[art]) return OUT_ARCHETYPE[art];
  const m = /^pp-(\d)/.exec(art || "");
  return m ? OUT_ARCHETYPE_ORDER[Number(m[1]) % 4] : null;
}
const HAT_ARCHETYPE = {
  visor: "sensor", scope: "sensor", antenna: "sensor", satellite: "sensor", beacon: "sensor", rivets: "sensor",
  brain: "cognition", crown: "cognition", diadem: "cognition", orb: "cognition", atom: "cognition", crest: "cognition", aegis: "cognition",
  halo: "regal", sigil: "regal", mask: "regal", wreath: "regal", holo: "regal", helm: "regal",
};
const HAT_ARCHETYPE_ORDER = ["sensor", "cognition", "regal"];
function hatArchetype(art) {
  if (HAT_ARCHETYPE[art]) return HAT_ARCHETYPE[art];
  const m = /^pm-(\d)/.exec(art || "");
  return m ? HAT_ARCHETYPE_ORDER[Number(m[1]) % 3] : null;
}
const ACC_ARCHETYPE = {
  rotor: "mobility", thruster: "mobility", drone: "mobility", gyro: "mobility", vent: "mobility",
  fusion: "power", singularity: "power", battery: "power", plug: "power",
  shield: "defense", eye: "defense", limb: "defense", pad: "defense",
  chip: "utility", trail: "utility", fork: "utility", pendulum: "utility", wreath: "utility",
};
const ACC_ARCHETYPE_ORDER = ["mobility", "power", "defense", "utility"];
function accArchetype(art) {
  if (ACC_ARCHETYPE[art]) return ACC_ARCHETYPE[art];
  const m = /^pc-(\d)/.exec(art || "");
  return m ? ACC_ARCHETYPE_ORDER[Number(m[1]) % 4] : null;
}
const ITEM_FX_LABEL = {
  blade: { th: "อาวุธประชิด: ดาเมจต่อยเตะเพิ่ม", en: "Blade: bonus punch/kick damage", zh: "近战：拳踢伤害提升" },
  blaster: { th: "อาวุธระยะไกล: ดาเมจยิงเพิ่ม", en: "Blaster: bonus fire damage", zh: "远程：射击伤害提升" },
  ordnance: { th: "อาวุธหนัก: คูลดาวน์จรวดสั้นลง", en: "Ordnance: shorter rocket cooldown", zh: "重武器：火箭冷却缩短" },
  support: { th: "เครื่องดนตรี: เกจสกิลโตไวขึ้น", en: "Support: faster skill gauge", zh: "支援：技能槽增长更快" },
  light: { th: "เกราะเบา: มีโอกาสหลบ", en: "Light plating: chance to dodge", zh: "轻甲：有几率闪避" },
  elemental: { th: "เกราะธาตุ: บทลงโทษตอบผิดลดลง", en: "Elemental plating: less wrong-answer punishment", zh: "元素装甲：答错惩罚降低" },
  heavy: { th: "เกราะหนัก: ลดดาเมจที่ได้รับ", en: "Heavy plating: reduced damage taken", zh: "重甲：减少受到的伤害" },
  prestige: { th: "เกราะเกียรติยศ: ฟื้น HP เมื่อตอบถูก", en: "Prestige plating: heals on correct answers", zh: "尊贵装甲：答对回血" },
  sensor: { th: "โมดูลเซนเซอร์: โอกาสคริติคอลเพิ่ม", en: "Sensor module: bonus crit chance", zh: "传感模块：暴击几率提升" },
  cognition: { th: "โมดูลสมองกล: เริ่มไฟต์เกจไม่ว่างเปล่า", en: "Cognition module: starts fights with gauge charged", zh: "认知模块：开局技能槽预充" },
  regal: { th: "โมดูลเกียรติยศ: คอมโบโตไวขึ้น", en: "Regal module: faster combo growth", zh: "尊贵模块：连击成长更快" },
  mobility: { th: "อุปกรณ์เสริมความคล่องตัว: คูลดาวน์กระโดดสั้นลง", en: "Mobility gear: shorter jump cooldown", zh: "机动装备：跳跃冷却缩短" },
  power: { th: "อุปกรณ์เสริมพลัง: โอเวอร์ไดรฟ์แรงขึ้น", en: "Power gear: stronger overdrive", zh: "动力装备：超载伤害提升" },
  defense: { th: "อุปกรณ์เสริมป้องกัน: โอกาสกันดาเมจเต็ม", en: "Defense gear: chance to fully block", zh: "防御装备：有几率完全格挡" },
  utility: { th: "อุปกรณ์เสริมทั่วไป: คะแนนเพิ่ม", en: "Utility gear: bonus score", zh: "通用装备：分数提升" },
};
/** Aggregates every equipped item's archetype effect, scaled by rarity — the
    same RARITY_PTS combatOf() already uses for flat stats. */
export function itemEffectsOf(gear) {
  const fx = {
    meleeDmg: 1, fireDmg: 1, rocketCdMul: 1, gaugeMul: 1,
    dodge: 0, punishReduce: 0, dmgReduce: 0, healPerCorrect: 0,
    critChance: 0, gaugeStart: 0, comboGrowth: 1,
    jumpCdMul: 1, overdriveDmg: 1, blockChance: 0, scoreMul: 1,
    archetypes: [],
  };
  /* ── how much a piece of gear is worth ──
     These numbers used to be almost apologetic: a LEGENDARY blade bought for
     600 coins moved melee damage by ten percent, which no player could feel
     and which made the whole rack cosmetic in practice. They are roughly two
     and a half times bigger now, and they read effRarityPts rather than raw
     rarity, so the five upgrade levels stack on top. A maxed legendary blade
     is worth 10 points at 0.05 — half again the damage — which is a lot, and
     is meant to be: coins come only from practising, so this is the payoff
     for the practising, not a shortcut past it. */
  for (const g of gear || []) {
    if (!g || !g.id) continue;
    const pts = effRarityPts(g);
    let a = null;
    if (g.id.startsWith("wpn-")) {
      a = wpnArchetype(g.art);
      if (a === "blade") fx.meleeDmg += pts * 0.05;
      else if (a === "blaster") fx.fireDmg += pts * 0.055;
      else if (a === "ordnance") fx.rocketCdMul -= Math.min(0.45, pts * 0.055);
      else if (a === "support") fx.gaugeMul += pts * 0.06;
    } else if (g.id.startsWith("out-")) {
      a = outArchetype(g.art);
      if (a === "light") fx.dodge += pts * 0.028;
      else if (a === "elemental") fx.punishReduce += pts * 0.06;
      else if (a === "heavy") fx.dmgReduce += pts * 0.025;
      else if (a === "prestige") fx.healPerCorrect += pts * 0.009;
    } else if (g.id.startsWith("hat-")) {
      a = hatArchetype(g.art);
      if (a === "sensor") fx.critChance += pts * 0.025;
      else if (a === "cognition") fx.gaugeStart += pts * 4;
      else if (a === "regal") fx.comboGrowth += pts * 0.028;
    } else if (g.id.startsWith("acc-")) {
      a = accArchetype(g.art);
      if (a === "mobility") fx.jumpCdMul -= Math.min(0.45, pts * 0.04);
      else if (a === "power") fx.overdriveDmg += pts * 0.05;
      else if (a === "defense") fx.blockChance += pts * 0.022;
      else if (a === "utility") fx.scoreMul += pts * 0.05;
    }
    if (a) fx.archetypes.push(a);
  }
  /* The caps still exist — nobody should reach total immunity by shopping —
     but they were tuned against the old, smaller numbers and would now be hit
     by a half-upgraded loadout, which would quietly make the top of the rack
     worthless again. Raised to sit just past what a fully maxed piece can
     reach on its own, so the ceiling only binds when several pieces stack. */
  fx.rocketCdMul = Math.max(0.45, fx.rocketCdMul);
  fx.jumpCdMul = Math.max(0.45, fx.jumpCdMul);
  fx.dodge = Math.min(0.42, fx.dodge);
  fx.punishReduce = Math.min(0.75, fx.punishReduce);
  fx.dmgReduce = Math.min(0.5, fx.dmgReduce);
  fx.critChance = Math.min(0.5, fx.critChance);
  fx.blockChance = Math.min(0.4, fx.blockChance);
  return fx;
}

/* HP, damage and clock come from the chassis's own combat profile — the same
   numbers the shop shows, so the stat bars on the buy screen are not
   decorative. Every chassis totals 40, so these are trade-offs, not tiers. */
export function fighterFrom(model, gear, spRank) {
  const st = combatOf(model, gear);
  const cls = classKeyOf(model);
  return {
    model, cls, st,
    maxHp: 90 + st.arm * 4,
    dmg: 5.5 + st.pwr * 0.62,
    // SPEED used to buy seconds on the answer clock. There is no clock any
    // more, so it buys a follow-up strike instead: the fast chassis gets in
    // twice before the other one has recovered.
    follow: Math.min(0.45, st.spd / 40),
    charge: 16 + st.syn,          // skill gauge gained per correct answer
    rank: spRank,
  };
}

/* ── a pet in the fighter's place ──
   "Pet only" puts the animal you raised where the robot stands. It fights
   with what it is rather than with robot gear: its level sets the stats (a
   Lv1 hatchling is a little under a bare chassis, a Lv20 one is about a
   geared robot), and its element picks the fighting style. The six elements
   map onto six of the seven classes, so passives, skills, specials and the
   class ring all keep working unchanged. */
export const PET_CLASS = { ember: "striker", steel: "bulwark", volt: "ghost", flora: "engineer", aether: "herald", frost: "tactician" };
const PET_LEAN = { ember: "pwr", steel: "arm", volt: "spd", flora: "syn", aether: "syn", frost: "arm" };
export function petFighterFrom(pet, spec, spRank) {
  const lv = Math.max(1, (pet && petLevel(pet.bond).lv) || 1);
  const base = 8 + Math.min(1, (lv - 1) / 19) * 8;          // 8 per stat at Lv1 → 16 at Lv20
  const st = { pwr: base, arm: base, spd: base, syn: base };
  st[PET_LEAN[spec && spec.type] || "pwr"] += 3;
  return {
    model: null, cls: PET_CLASS[spec && spec.type] || "striker", st,
    maxHp: 90 + st.arm * 4,
    dmg: 5.5 + st.pwr * 0.62,
    follow: Math.min(0.45, st.spd / 40),
    charge: 16 + st.syn,
    rank: spRank,
  };
}
/* the two skill buttons, named for an animal instead of a chassis; what they
   DO still comes from the class the element maps to (CLASS_FX) */
function petSkillsOf(spec) {
  const t = PET_TYPES[spec && spec.type] || PET_TYPES.steel;
  const el = { th: t.th.replace(/^สาย/, ""), en: t.en, zh: t.zh.replace(/元$/, "") };
  return [
    { tier: "active", art: "charge", n: { th: "สัญชาตญาณนักล่า", en: "Hunter's Instinct", zh: "猎手本能" } },
    { tier: "ultimate", art: "burst", n: { th: "ระเบิดพลัง" + el.th, en: el.en + " Burst", zh: el.zh + "之爆发" } },
  ];
}

/* ══════════════════════ the skill track ══════════════════════ */

/** The per-class SP bars, plus the door to the arena. Lives directly under the
    account EXP bar, because it is the same idea one layer down: that one is
    what the ACCOUNT has learned, this one is what the CHASSIS has. */
/** The one loud thing on the profile: everything else on this page reports on
    what the player already did, and this is the only card asking them to go
    do something. It used to live buried at the bottom of the skill card,
    which made it read as a footnote to the stat bars rather than the door it
    actually is - moved out to its own component so a caller can put it
    wherever it deserves to be seen, and given the glow/pulse treatment that
    makes it the thing the eye lands on first. */
export const PvpBanner = memo(function PvpBanner({ lang, onOpenPvp }) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  return (
    <button className="profpvp" onClick={onOpenPvp}>
      <span className="profpvp-ic">⚔</span>
      <span className="profpvp-b">
        <b>{T("สนามประลอง PvP", "PvP Arena", "PvP 竞技场")}</b>
        <i>{T("เอาหุ่นยนต์ไปสู้ — ตอบคำถามดนตรีให้ไวและแม่นกว่า",
              "Send your chassis in — answer music questions faster than they do",
              "派出你的机体 — 比对手更快答对音乐题")}</i>
      </span>
      <span className="profpvp-go">→</span>
    </button>
  );
});

export const SkillTrack = memo(function SkillTrack({ lang, charModel }) {
  const [sp, setSp] = useState(() => readSkillSp());
  useEffect(() => {
    const sync = () => setSp(readSkillSp());
    window.addEventListener("tg-skillsp", sync);
    window.addEventListener("focus", sync);
    return () => { window.removeEventListener("tg-skillsp", sync); window.removeEventListener("focus", sync); };
  }, []);
  const mine = classKeyOf(normalizeModel(charModel));
  const cls = MODEL_CLASS[mine] || MODEL_CLASS.striker;
  const r = skillRank(sp[mine] || 0);
  const T = (th, en, zh) => pickT(lang, th, en, zh);

  return (
    <div className="skilltrack">
      <div className="skt-hdr">
        <span className="skt-ic" style={{ "--cc": cls.c }}><ItemArt art={cls.art} sw={[cls.c, "#20263a"]} /></span>
        <span className="skt-ttl">
          <b>{T("สกิล", "SKILL", "技能")}</b>
          <i style={{ "--cc": cls.c }}>{tr3(cls, lang)}</i>
        </span>
        <span className="skt-rank" style={{ "--cc": cls.c }}>{T("แรงก์", "RANK", "等级")} {r.rank}{r.max ? " · MAX" : ""}</span>
      </div>
      <div className="skt-bar"><div className="skt-fill" style={{ width: `${Math.round(r.pct * 100)}%`, background: `linear-gradient(90deg, ${cls.c}, ${cls.c}cc)` }} /></div>
      <div className="skt-sub">
        {r.max ? T("แรงก์สูงสุดแล้ว", "Maximum rank reached", "已达最高等级")
          : `${r.into.toLocaleString()} / ${r.need.toLocaleString()} SP → ${T("แรงก์", "rank", "等级")} ${r.rank + 1}`}
      </div>

      {/* every class keeps its own track, so switching chassis never wipes one */}
      <div className="skt-all">
        {Object.keys(MODEL_CLASS).map(k => {
          const c = MODEL_CLASS[k], rr = skillRank(sp[k] || 0);
          return (
            <div key={k} className={`skt-chip${k === mine ? " on" : ""}`} style={{ "--cc": c.c }} title={tr3(c, lang)}>
              <span className="skt-chip-ic"><ItemArt art={c.art} sw={[c.c, "#20263a"]} /></span>
              <span className="skt-chip-nm">{tr3(c, lang)}</span>
              <span className="skt-chip-bar"><i style={{ width: `${Math.round(rr.pct * 100)}%`, background: c.c }} /></span>
              <span className="skt-chip-r">{rr.rank}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

/* ══════════════════════ the arena ══════════════════════ */

/* ══════════════════════ attack moves ══════════════════════

   A duel where every hit is the same punch stops being a fight after two
   rounds. Seven moves, each with its own stance, its own effect and its own
   sound, and each fired FROM the right part of the body — a hand blaster
   leaves the hand, an optic beam leaves the head, a cannon leaves the weapon.
   Which one a chassis reaches for is decided by its class, so a Striker
   really does close the distance and a Herald really does stand off and
   shoot: the class you bought is visible in how the robot fights, not only
   in a stat bar. */
export const MOVES = {
  punch:   { pose: "attack", part: "body",   fx: "melee",   sfx: "hit",   lunge: 1,
             th: "หมัดตรง",        en: "Strike",        zh: "直击" },
  kick:    { pose: "kick",   part: "foot",   fx: "melee",   sfx: "kick",  lunge: 1,
             th: "เตะสูง",         en: "High Kick",     zh: "高踢" },
  blaster: { pose: "shoot",  part: "hand",   fx: "bolt",    sfx: "shot",  lunge: 0,
             th: "ยิงจากมือ",      en: "Hand Blaster",  zh: "手炮" },
  laser:   { pose: "shoot",  part: "hand",   fx: "laser",   sfx: "laser", lunge: 0,
             th: "เลเซอร์จากมือ",  en: "Palm Laser",    zh: "掌心激光" },
  optic:   { pose: "beam",   part: "head",   fx: "laser",   sfx: "laser", lunge: 0,
             th: "เลเซอร์จากหัว",  en: "Optic Beam",    zh: "眼部光束" },
  cannon:  { pose: "shoot",  part: "weapon", fx: "laser",   sfx: "laser", lunge: 0,
             th: "ปืนใหญ่จากอาวุธ", en: "Weapon Cannon", zh: "武器炮击" },
  grenade: { pose: "throw",  part: "hand",   fx: "grenade", sfx: "lob",   lunge: 0,
             th: "ขว้างระเบิด",    en: "Grenade",       zh: "投掷炸弹" },
  /* ── what a carried weapon actually does ──
     A sword that only nudged a damage number was a sword nobody could feel.
     These are the swings and shots the RACK reaches for, picked by what is
     in the hand rather than by which button was pressed. */
  slash:   { pose: "attack", part: "weapon", fx: "melee",   sfx: "hit",   lunge: 1,
             th: "ฟันดาบ",         en: "Blade Slash",   zh: "斩击" },
  cleave:  { pose: "kick",   part: "weapon", fx: "melee",   sfx: "kick",  lunge: 1,
             th: "ฟันหนัก",        en: "Heavy Cleave",  zh: "重斩" },
  pulse:   { pose: "shoot",  part: "weapon", fx: "bolt",    sfx: "shot",  lunge: 0,
             th: "คลื่นเสียง",      en: "Sonic Pulse",   zh: "音波脉冲" },
  shell:   { pose: "shoot",  part: "weapon", fx: "bolt",    sfx: "shot",  lunge: 0,
             th: "ยิงกระสุน",       en: "Shell Shot",    zh: "炮弹射击" },
  /* ── a pet fighting on its own ── same buttons, the animal's version */
  bite:    { pose: "attack", part: "body",   fx: "melee",   sfx: "hit",   lunge: 1,
             th: "งับ",            en: "Bite",          zh: "撕咬" },
  claw:    { pose: "kick",   part: "body",   fx: "melee",   sfx: "kick",  lunge: 1,
             th: "ตะปบ",           en: "Claw",          zh: "爪击" },
  spit:    { pose: "shoot",  part: "body",   fx: "bolt",    sfx: "shot",  lunge: 0,
             th: "พ่นพลัง",         en: "Spit",          zh: "喷射" },
  roar:    { pose: "beam",   part: "body",   fx: "laser",   sfx: "laser", lunge: 0,
             th: "คำรามธาตุ",       en: "Elemental Roar", zh: "元素咆哮" },
};

/* ── the weapon IS the moveset ──
   The two ranged buttons keep their jobs — one fast poke, one big slow
   commitment — but WHAT COMES OUT is whatever you are carrying. A blade
   turns them into a slash and an overhead cleave that have to be walked into
   range; a blaster gives up that damage for a bolt and a full beam thrown
   from anywhere; ordnance lobs a real rocket; the music bench fires sound.
   Everything is a trade, so no purchase is strictly better than another —
   it just plays differently, which is the reason to own more than one. */
export const WPN_ACT = {
  blade: {
    fire:   { move: "slash",   range: 0.46, dmg: 1.9, cd: 470,  frame: "punch" },
    rocket: { move: "cleave",  range: 0.54, dmg: 3.9, cd: 3400, frame: "rocket" },
    th: ["ฟัน", "ฟันหนัก"], en: ["SLASH", "CLEAVE"], zh: ["斩", "重斩"], ic: ["\u2694\ufe0f", "\ud83d\udca5"],
  },
  blaster: {
    fire:   { move: "blaster", range: 9,    dmg: 0.72, cd: 320,  frame: "fire" },
    rocket: { move: "laser",   range: 9,    dmg: 3.2,  cd: 3400, frame: "rocket" },
    th: ["ยิง", "เลเซอร์"], en: ["SHOOT", "LASER"], zh: ["射击", "激光"], ic: ["\ud83d\udd2b", "\u2734\ufe0f"],
  },
  ordnance: {
    fire:   { move: "shell",   range: 9,    dmg: 0.86, cd: 390,  frame: "fire" },
    rocket: { move: "grenade", range: 9,    dmg: 3.4,  cd: 3400, frame: "rocket" },
    th: ["ยิง", "จรวด"], en: ["SHOOT", "ROCKET"], zh: ["射击", "火箭"], ic: ["\ud83d\udd2b", "\ud83d\ude80"],
  },
  support: {
    fire:   { move: "pulse",   range: 9,    dmg: 0.64, cd: 290,  frame: "fire" },
    rocket: { move: "cannon",  range: 9,    dmg: 3.0,  cd: 3200, frame: "rocket" },
    th: ["คลื่นเสียง", "เรโซแนนซ์"], en: ["PULSE", "RESONATE"], zh: ["音波", "共鸣"], ic: ["\ud83c\udf9a\ufe0f", "\ud83d\udd0a"],
  },
};
/* the pet-only kit: every button keeps its timing, damage and range and
   only what comes out changes (actFor merges these over ACT) */
const PET_ACT = {
  punch: { move: "bite" }, kick: { move: "claw" }, fire: { move: "spit" }, rocket: { move: "roar" },
  th: ["พ่นพลัง", "คำราม"], en: ["SPIT", "ROAR"], zh: ["喷射", "咆哮"], ic: ["\ud83d\udcab", "\ud83c\udf00"],
};
// the element's own mark on the pet command, so it is not a second paw next to "claw"
const PET_ICON = { volt: "\u26a1", ember: "\ud83d\udd25", frost: "\u2744\ufe0f", flora: "\ud83c\udf3f", steel: "\ud83d\udee1\ufe0f", aether: "\u2728" };
// what each class reaches for; repeats are weights, not typos
const CLASS_MOVES = {
  striker:   ["punch", "punch", "kick", "kick", "blaster"],
  bulwark:   ["punch", "punch", "punch", "kick", "cannon"],
  ghost:     ["kick", "kick", "blaster", "laser", "punch"],
  tactician: ["blaster", "optic", "grenade", "blaster", "kick"],
  engineer:  ["grenade", "grenade", "blaster", "cannon", "punch"],
  herald:    ["optic", "optic", "laser", "blaster", "cannon"],
  virtuoso:  ["laser", "optic", "laser", "kick", "blaster"],
};
// the one a class pulls out for its ultimate — the loudest thing it owns
const ULT_MOVE = {
  striker: "kick", bulwark: "punch", ghost: "laser", tactician: "grenade",
  engineer: "grenade", herald: "optic", virtuoso: "laser",
};
const pickMove = (clsKey) => {
  const l = CLASS_MOVES[clsKey] || CLASS_MOVES.striker;
  return l[Math.floor(Math.random() * l.length)];
};

/* Ten steps rather than three, so "Fight Mode" is a ladder a player climbs
   rather than a single wall they either clear or don't. rookie/veteran/ace
   keep the EXACT numbers the game already shipped with (acc/dmgK/rewards) at
   their new positions (Easy/Medium/Hard) - nothing anyone was already tuned
   against moves. The other seven are interpolated/extrapolated around them:
   dmgK (the bot's real damage multiplier - acc is cosmetic, see startFight)
   and BOT_GAP below (its attack cadence) are what actually makes a tier
   harder, so both climb together rather than acc alone doing the work. */
/* ── the difficulty curve ──
   The old dmgK ran .70 → 1.90, which is not a curve, it is a gentle ramp: the
   hardest bot in the game hit less than three times as hard as the easiest
   one, and with the bigger HP pools below that made the top of the ladder a
   longer version of the middle rather than a different game. It is a real
   curve now — the bottom four are barely touched (a beginner should still be
   able to finish a fight), and everything from `ace` up climbs steeply. Read
   alongside HP_POOL below: low tiers got *safer*, the top got much worse.

   `traits` is the other half, and the more interesting one. Numbers alone
   make a bot that kills you faster; traits make a bot you have to play
   differently. Each one unlocks at the tier where the player should have
   learned the answer to it. */
const BOT_TIERS = [
  { key: "novice",   acc: .35, hpK: 0.72, dmgK: .70, th: "โหมดง่ายมาก",     en: "Very Easy Mode",   zh: "超简单模式", coins: 25,  xp: 8,   sp: 16 },
  { key: "rookie",   acc: .45, hpK: 0.8, dmgK: .86, th: "โหมดง่าย",       en: "Easy Mode",        zh: "简单模式",   coins: 40,  xp: 12,  sp: 24 },
  { key: "cadet",    acc: .54, hpK: 0.88, dmgK: 1.00, th: "โหมดค่อนข้างง่าย", en: "Fairly Easy Mode", zh: "较简单模式", coins: 60,  xp: 18,  sp: 34 },
  { key: "veteran",  acc: .62, hpK: 1.0, dmgK: 1.18, th: "โหมดปานกลาง",    en: "Medium Mode",      zh: "中等模式",   coins: 90,  xp: 25,  sp: 48,
    traits: ["special"] },
  { key: "ranger",   acc: .70, hpK: 1.08, dmgK: 1.40, th: "โหมดค่อนข้างยาก", en: "Fairly Hard Mode", zh: "较困难模式", coins: 125, xp: 34,  sp: 66,
    traits: ["special"] },
  { key: "ace",      acc: .78, hpK: 1.16, dmgK: 1.68, th: "โหมดยาก",       en: "Hard Mode",        zh: "困难模式",   coins: 180, xp: 45,  sp: 90,
    traits: ["special", "chain"] },
  { key: "elite",    acc: .85, hpK: 1.24, dmgK: 2.05, th: "โหมดยากมาก",    en: "Very Hard Mode",   zh: "超困难模式", coins: 235, xp: 58,  sp: 118,
    traits: ["special", "chain", "super"] },
  { key: "warlord",  acc: .90, hpK: 1.32, dmgK: 2.50, th: "โหมดโหด",       en: "Brutal Mode",      zh: "残暴模式",   coins: 300, xp: 72,  sp: 150,
    traits: ["special", "chain", "super", "wakeup"] },
  { key: "overlord", acc: .94, hpK: 1.42, dmgK: 3.05, th: "โหมดโหดมาก",    en: "Extreme Mode",     zh: "极限模式",   coins: 380, xp: 90,  sp: 190,
    traits: ["special", "chain", "super", "wakeup", "whiffpunish"] },
  { key: "legend",   acc: .97, hpK: 1.55, dmgK: 3.80, th: "โหมดนรก",       en: "Hell Mode",        zh: "地狱模式",   coins: 480, xp: 112, sp: 240,
    traits: ["special", "chain", "super", "wakeup", "whiffpunish", "readinput"] },
];
/** Does this fight's opponent have a given high-tier trait? */
const hasTrait = (tier, k) => !!(tier && tier.traits && tier.traits.indexOf(k) >= 0);
const TRAIT_TEXT = {
  special:     { th: "มีท่าไม้ตายของตัวเอง", en: "Has its own special moves", zh: "拥有自己的必杀技" },
  chain:       { th: "ต่อคอมโบได้",          en: "Chains attacks",            zh: "能接连段" },
  super:       { th: "มีท่าไม้ตายสูงสุด",    en: "Has an ultimate",           zh: "拥有终极技" },
  wakeup:      { th: "ลุกขึ้นมาพร้อมเกราะ",  en: "Wake-up armor",             zh: "起身霸体" },
  whiffpunish: { th: "สวนทันทีเมื่อคุณพลาด", en: "Punishes every whiff",      zh: "必惩罚落空" },
  readinput:   { th: "อ่านท่าไม้ตายของคุณออก", en: "Reads your specials",     zh: "看穿你的必杀技" },
};
const ROUNDS = 12;

/* A friend has a chassis we cannot read from here, so derive a stable one from
   their name: the same opponent always shows up as the same robot, which is
   what makes a rematch feel like a rematch. */
// Give the Neon Raid frames regular appearances without retiring the other bots.
function raidRival(me) {
  const pool = Math.random() < .75 ? raidFrames : CHAR_MODELS.map(m=>m.id);
  const choices = pool.filter(model => model !== me);
  return choices[Math.floor(Math.random()*choices.length)];
}

function chassisFor(seedStr) {
  let h = 0;
  for (let i = 0; i < String(seedStr).length; i++) h = (h * 31 + String(seedStr).charCodeAt(i)) >>> 0;
  return CHAR_MODELS[h % CHAR_MODELS.length].id;
}

/* ── weekly featured bot ──
   ISO-ish week key so the same seven days always resolve to the same boss,
   client-only: no server clock to disagree with, just Monday-anchored UTC
   weeks, which is close enough for a bonus that resets on its own. */
function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}
const WEEKLY_TIERS = ["ranger", "ace", "elite", "warlord"];
function weeklyFeatured() {
  const wk = weekKey();
  let h = 0; for (let i = 0; i < wk.length; i++) h = (h * 31 + wk.charCodeAt(i)) >>> 0;
  const tier = BOT_TIERS.find(t => t.key === WEEKLY_TIERS[h % WEEKLY_TIERS.length]) || BOT_TIERS[5];
  // a different broken rule from the tier, so a week is never the same twice
  const rule = BOSS_RULE_ORDER[Math.floor(h / 7) % BOSS_RULE_ORDER.length];
  return { wk, tier, name: "WK-" + wk.slice(2), rule };
}
const WEEKLY_BADGE_KEY = "tg_pvp_weekly_badges";
function readWeeklyBadges() { try { const v = JSON.parse(localStorage.getItem(WEEKLY_BADGE_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function markWeeklyBadge(wk) {
  try { const v = readWeeklyBadges(); if (!v.includes(wk)) { v.push(wk); localStorage.setItem(WEEKLY_BADGE_KEY, JSON.stringify(v)); } } catch (e) {}
}

/* ── rival ghost ──
   No live opponent data crosses a device, so the "rival" is a standing local
   opponent: rolled once and kept forever, its record tracked like a real
   rivalry, and it climbs a tier every time it loses to you so beating it
   never stops meaning something. */
const RIVAL_KEY = "tg_pvp_rival";
const RIVAL_NAMES = ["VEX", "KAI-9", "NULLA", "ORBIT", "ZETTA", "ROOK", "IVRY", "QUARK", "NYX-7", "DRIFT"];
const RIVAL_CEILING = "elite";   // tough, but never the very top — always beatable
function readRival() {
  try {
    const v = JSON.parse(localStorage.getItem(RIVAL_KEY) || "null");
    if (v && v.name && v.model && v.tierKey) return v;
  } catch (e) {}
  const model = CHAR_MODELS[Math.floor(Math.random() * CHAR_MODELS.length)].id;
  const name = RIVAL_NAMES[Math.floor(Math.random() * RIVAL_NAMES.length)] + "-" + (100 + Math.floor(Math.random() * 900));
  const rival = { name, model, tierKey: "cadet", w: 0, l: 0 };
  try { localStorage.setItem(RIVAL_KEY, JSON.stringify(rival)); } catch (e) {}
  return rival;
}
function saveRival(r) { try { localStorage.setItem(RIVAL_KEY, JSON.stringify(r)); } catch (e) {} }
function rivalResult(rival, won) {
  const nr = { ...rival };
  if (won) {
    nr.w++;
    const idx = BOT_TIERS.findIndex(t => t.key === nr.tierKey);
    const ceilingIdx = BOT_TIERS.findIndex(t => t.key === RIVAL_CEILING);
    if (idx >= 0 && idx < ceilingIdx) nr.tierKey = BOT_TIERS[idx + 1].key;
  } else nr.l++;
  saveRival(nr);
  return nr;
}

/* ── daily target ──
   Yesterday's best score is today's number to beat — a soft, single-device
   leaderboard with no realtime backend behind it at all. */
const DAILY_KEY = "tg_pvp_daily";
const todayStr = (d = new Date()) => d.toISOString().slice(0, 10);
function readDailyRaw() { try { const v = JSON.parse(localStorage.getItem(DAILY_KEY) || "null"); return v && typeof v === "object" ? v : null; } catch (e) { return null; } }
function saveDailyRaw(v) { try { localStorage.setItem(DAILY_KEY, JSON.stringify(v)); } catch (e) {} }
/** Rolls the day over if needed, then returns {target, bestToday}. */
function dailyTarget() {
  const today = todayStr();
  let v = readDailyRaw();
  if (!v || v.date !== today) {
    const target = v ? (v.bestToday || 0) : 0;
    v = { date: today, bestToday: 0, target };
    saveDailyRaw(v);
  }
  return { target: v.target || 0, bestToday: v.bestToday || 0 };
}
/** Returns true if this score set a new best for today. */
function bumpDailyBest(score) {
  const today = todayStr();
  let v = readDailyRaw();
  if (!v || v.date !== today) { dailyTarget(); v = readDailyRaw(); }
  if (score > (v.bestToday || 0)) { v.bestToday = score; saveDailyRaw(v); return true; }
  return false;
}

/* ── PvP rank ladder ──
   Separate from the account-wide League, which counts total EXP — this
   counts real wins and losses inside the arena specifically, bronze through
   diamond, the way a fighting game's own ladder would. */
export const RANK_TIERS = [
  { key: "bronze",   th: "บรอนซ์",     en: "Bronze",   zh: "青铜", min: 0,    c: "#cd7f32" },
  { key: "silver",   th: "ซิลเวอร์",   en: "Silver",   zh: "白银", min: 150,  c: "#c0c0c8" },
  { key: "gold",     th: "โกลด์",      en: "Gold",     zh: "黄金", min: 400,  c: "#ffd23f" },
  { key: "platinum", th: "แพลทินัม",   en: "Platinum", zh: "铂金", min: 800,  c: "#7fd7ff" },
  { key: "diamond",  th: "ไดมอนด์",    en: "Diamond",  zh: "Gems", min: 1400, c: "#b98cff" },
];
const RANK_KEY = "tg_pvp_rank";
export function readRankPts() { try { return Math.max(0, parseInt(localStorage.getItem(RANK_KEY) || "0", 10) || 0); } catch (e) { return 0; } }
function saveRankPts(v) { try { localStorage.setItem(RANK_KEY, String(Math.max(0, Math.round(v)))); } catch (e) {} }
export function rankOf(pts) {
  let cur = RANK_TIERS[0];
  for (const t of RANK_TIERS) if (pts >= t.min) cur = t;
  const idx = RANK_TIERS.indexOf(cur);
  const next = RANK_TIERS[idx + 1] || null;
  return { tier: cur, next, into: pts - cur.min, need: next ? next.min - cur.min : 0, pct: next ? (pts - cur.min) / (next.min - cur.min) : 1 };
}

/* ══════════ seasons ══════════
   The ladder was one integer in localStorage that only ever went up, which
   makes it a lifetime total rather than a ladder: there was no moment where
   anybody's rank was at stake and nothing to come back for once Diamond was
   reached. Thirty-day seasons, a soft reset to 60% (harsh enough to matter,
   never far enough to undo a year), five placement matches that count double,
   and a badge for the tier you finished at that is yours permanently. */
const SEASON_DAYS = 30, PLACEMENTS = 5, SEASON_KEEP = 0.6;
const SEASON_EPOCH = Date.UTC(2025, 0, 6);   // a Monday, so seasons start on one
const SEASON_KEY = "tg_pvp_season";
function seasonNow(d = new Date()) {
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - SEASON_EPOCH) / 86400000);
  const id = Math.max(1, Math.floor(day / SEASON_DAYS) + 1);
  const into = ((day % SEASON_DAYS) + SEASON_DAYS) % SEASON_DAYS;
  return { id, daysLeft: Math.max(1, SEASON_DAYS - into) };
}
function readSeason() {
  try {
    const v = JSON.parse(localStorage.getItem(SEASON_KEY) || "null");
    if (v && typeof v.id === "number") return { id: v.id, placed: v.placed || 0, badges: Array.isArray(v.badges) ? v.badges : [] };
  } catch (e) {}
  return null;
}
function saveSeason(v) { try { localStorage.setItem(SEASON_KEY, JSON.stringify(v)); } catch (e) {} }
/** Called once on entering the arena: rolls the season over if the calendar
    has, banking a badge for wherever the last one finished. */
function rollSeason() {
  const now = seasonNow();
  const st = readSeason();
  if (!st) { const fresh = { id: now.id, placed: 0, badges: [] }; saveSeason(fresh); return fresh; }
  if (st.id === now.id) return st;
  const finishedAt = rankOf(readRankPts()).tier;
  const badges = st.badges.concat([{ id: st.id, tierKey: finishedAt.key }]).slice(-24);
  saveRankPts(Math.round(readRankPts() * SEASON_KEEP));
  const next = { id: now.id, placed: 0, badges };
  saveSeason(next);
  return next;
}
function bumpPlacement() {
  const st = readSeason() || { id: seasonNow().id, placed: 0, badges: [] };
  if (st.placed < PLACEMENTS) { st.placed += 1; saveSeason(st); }
  return st;
}

/* ══════════ combo trials ══════════
   Everything the last round of work added — counter-hits, throws against a
   guard, dizzy, the corner, specials — is invisible unless something asks
   for it by name. This is how every fighting game teaches its own systems:
   a numbered list of things to do once, each paying a little, each naming a
   mechanic the player did not know was there. Checked against flags the
   fight already has to track anyway. */
const TRIALS = [
  { key: "counter1",  v: 4,  th: "ลง counter-hit ให้ได้หนึ่งครั้ง", en: "Land a counter-hit", zh: "打出一次反击" },
  { key: "counter3",  v: 8, th: "ลง counter-hit 3 ครั้งในแมตช์เดียว", en: "Land 3 counter-hits in one match", zh: "单场打出三次反击" },
  { key: "noguard",   v: 7, th: "ชนะหนึ่งยกโดยไม่กดการ์ดเลย", en: "Win a round without pressing guard", zh: "不按格挡赢下一回合" },
  { key: "spfinish",  v: 9, th: "จบแมตช์ด้วยท่าไม้ตาย", en: "Finish the match with a special", zh: "用必杀技终结比赛" },
  { key: "throwgrd",  v: 7, th: "ทุ่มคู่ต่อสู้ตอนมันการ์ดอยู่", en: "Throw an opponent who is guarding", zh: "投技破解对手格挡" },
  { key: "dizzy",     v: 8, th: "ทำให้คู่ต่อสู้มึนงง", en: "Leave the opponent dizzy", zh: "让对手陷入眩晕" },
  { key: "cornerko",  v: 10, th: "น็อกคู่ต่อสู้ตอนมันจนมุม", en: "KO them while they are cornered", zh: "在角落将对手击倒" },
  { key: "combo8",    v: 8, th: "ต่อคอมโบให้ถึง 8 ฮิต", en: "Reach an 8-hit combo", zh: "打出 8 连击" },
  { key: "fast3",     v: 9, th: "ตอบคำถามใต้ 1.5 วิ สามข้อ", en: "Answer 3 questions under 1.5s", zh: "三题在 1.5 秒内答出" },
  { key: "perfectrd", v: 12, th: "ชนะหนึ่งยกโดยไม่เสียเลือดเลย", en: "Win a round without taking a hit", zh: "零失血赢下一回合" },
  { key: "allright",  v: 14, th: "ตอบถูกทุกข้อในแมตช์", en: "Answer every question correctly", zh: "全场答题全对" },
  { key: "superq",    v: 8, th: "ตอบคำถามท่าไม้ตายให้ถูก", en: "Answer the super's question right", zh: "答对必杀技的提问" },
  { key: "nobreak",   v: 7, th: "จบแมตช์โดยการ์ดไม่เคยแตก", en: "Finish a match without your guard breaking", zh: "全场格挡未被破" },
  { key: "nospecial", v: 8, th: "ชนะโดยไม่ใช้ท่าไม้ตายเลย", en: "Win without using a single special", zh: "不用必杀技取胜" },
  { key: "fastwin",   v: 10, th: "ชนะแมตช์ภายใน 90 วินาที", en: "Win a match in under 90 seconds", zh: "90 秒内赢下比赛" },
];
const TRIAL_KEY = "tg_pvp_trials";
function readTrials() { try { const v = JSON.parse(localStorage.getItem(TRIAL_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function saveTrials(v) { try { localStorage.setItem(TRIAL_KEY, JSON.stringify(v)); } catch (e) {} }
/** Which trials this match's flags just satisfied, for the first time. */
function trialsCleared(res) {
  const done = readTrials();
  const f = res.flags || {};
  const test = {
    counter1:  f.counters >= 1,
    counter3:  f.counters >= 3,
    noguard:   f.wonRoundNoGuard,
    spfinish:  f.finishedWithSpecial,
    throwgrd:  f.threwGuarding,
    dizzy:     f.dizzyDealt >= 1,
    cornerko:  f.cornerKo,
    combo8:    (res.bestCombo || 0) >= 8,
    fast3:     f.fastAnswers >= 3,
    perfectrd: f.perfectRound,
    allright:  res.asked > 0 && res.correct === res.asked,
    superq:    f.superRight,
    nobreak:   res.win && !f.guardBroke,
    nospecial: res.win && !f.usedSpecial,
    fastwin:   res.win && (res.seconds || 999) < 90,
  };
  const fresh = TRIALS.filter(t => test[t.key] && !done.includes(t.key));
  if (fresh.length) saveTrials(done.concat(fresh.map(t => t.key)));
  return fresh;
}

/* ══════════ per-match objectives ══════════
   Three rolled before every fight from the same flag set, so fighting the
   same tier twice is two different assignments. Seeded on the day and the
   tier, which means a retry after a loss is the SAME three — you get to go
   back and finish what you were doing rather than being handed new homework
   for losing. */
const OBJECTIVES = [
  { key: "win60",   v: 3, th: "ชนะภายใน 60 วินาที", en: "Win in under 60s", zh: "60 秒内取胜" },
  { key: "half",    v: 3, th: "อย่าให้เลือดต่ำกว่าครึ่ง", en: "Never drop below half HP", zh: "血量不低于一半" },
  { key: "sp2",     v: 3, th: "ลงท่าไม้ตาย 2 ครั้ง", en: "Land two specials", zh: "命中两次必杀技" },
  { key: "ctr2",    v: 3, th: "ลง counter-hit 2 ครั้ง", en: "Land two counter-hits", zh: "打出两次反击" },
  { key: "q6",      v: 3, th: "ตอบถูกอย่างน้อย 6 ข้อ", en: "Get at least 6 answers right", zh: "至少答对六题" },
  { key: "thr1",    v: 3, th: "ทุ่มให้ได้หนึ่งครั้ง", en: "Land a throw", zh: "命中一次投技" },
  { key: "corner",  v: 3, th: "ต้อนมันเข้ามุมแล้วตี", en: "Hit them in the corner", zh: "在角落击中对手" },
  { key: "clean2",  v: 3, th: "ชนะ 2-0", en: "Win 2 rounds to 0", zh: "2-0 取胜" },
];
function objectivesFor(tierKey) {
  const seed = todayStr() + "|" + tierKey;
  let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const pool = OBJECTIVES.slice();
  const out = [];
  for (let i = 0; i < 3 && pool.length; i++) { h = (h * 1103515245 + 12345) >>> 0; out.push(pool.splice(h % pool.length, 1)[0]); }
  return out;
}
function objectiveMet(key, res) {
  const f = res.flags || {};
  switch (key) {
    case "win60":  return res.win && (res.seconds || 999) < 60;
    case "half":   return (res.myHp / res.myMax) >= 0.5 && !f.everBelowHalf;
    case "sp2":    return f.specialsLanded >= 2;
    case "ctr2":   return f.counters >= 2;
    case "q6":     return res.correct >= 6;
    case "thr1":   return f.throwsLanded >= 1;
    case "corner": return f.cornerHits >= 1;
    case "clean2": return res.win && res.rounds && res.rounds.op === 0;
    default: return false;
  }
}

/* ══════════ your own ghost ══════════
   The rival system already stores a standing opponent; the one opponent it
   could not offer was the player at their best. A win that beats the stored
   score overwrites it, and the ghost can be handed to somebody else as a
   short code — which is as close to a real duel as anything here gets
   without a server to run it on. */
const GHOST_KEY = "tg_pvp_ghost";
function readGhost() {
  try { const v = JSON.parse(localStorage.getItem(GHOST_KEY) || "null"); return v && v.model && v.tierKey ? v : null; } catch (e) { return null; }
}
function saveGhost(g) { try { localStorage.setItem(GHOST_KEY, JSON.stringify(g)); } catch (e) {} }
/** Keep the best run only — a ghost of an average fight teaches nothing. */
function bumpGhost(res, name) {
  if (!res.win) return null;
  const cur = readGhost();
  if (cur && cur.score >= res.score) return null;
  const g = { name: name || "YOU", model: res.myModel, tierKey: res.tier.key, score: res.score,
    acc: res.asked ? Math.round((res.correct / res.asked) * 100) : 0, at: todayStr() };
  saveGhost(g);
  return g;
}
function ghostCode(g) {
  try { return btoa(unescape(encodeURIComponent(JSON.stringify(g)))).replace(/=+$/, ""); } catch (e) { return ""; }
}
function ghostFromCode(code) {
  try {
    const j = JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))));
    return j && j.model && j.tierKey ? j : null;
  } catch (e) { return null; }
}

/* ── two-class synergy ──
   readSkillSp already tracks every class separately; the only thing missing
   was a reason to actually rank up a second one instead of pouring every
   fight into the class already mained. Rank 3 in any OTHER class alongside
   the one being played unlocks a small always-on cross-training bonus. */
const SYNERGY_RANK = 3, SYNERGY_DMG = 1.08, SYNERGY_GAUGE = 1.10;
const hasSynergy = (sp, mine) => Object.keys(MODEL_CLASS).some(k => k !== mine && skillRank((sp && sp[k]) || 0).rank >= SYNERGY_RANK);

/* ── loadout presets ──
   Three saved gear sets, purely local — the shop already gates what can be
   equipped, this just remembers up to three combinations of it. */
const LOADOUT_KEY = "tg_loadouts";
export function readLoadouts() {
  try { const v = JSON.parse(localStorage.getItem(LOADOUT_KEY) || "[]"); return Array.isArray(v) ? v.slice(0, 3) : []; } catch (e) { return []; }
}
function saveLoadouts(v) { try { localStorage.setItem(LOADOUT_KEY, JSON.stringify(v.filter(Boolean).slice(0, 3))); } catch (e) {} }

/* ── Valor: the PvP-only currency ──
   Earned only from arena wins, spent only on colourways for the fighter's
   glow/accent — cosmetic, not stats, so grinding it never buys a win. */
const VALOR_KEY = "tg_pvp_valor";
export function readValor() { try { return Math.max(0, parseInt(localStorage.getItem(VALOR_KEY) || "0", 10) || 0); } catch (e) { return 0; } }
function addValor(n) { const v = Math.max(0, readValor() + Math.round(n)); try { localStorage.setItem(VALOR_KEY, String(v)); } catch (e) {} return v; }
function spendValor(n) { const v = readValor(); if (v < n) return false; try { localStorage.setItem(VALOR_KEY, String(v - n)); } catch (e) {} return true; }
function saveColorwayKey(k) { try { localStorage.setItem(COLORWAY_KEY, k); } catch (e) {} }
const COLORWAYS_OWNED_KEY = "tg_pvp_colorways_owned";
function readOwnedColorways() { try { const v = JSON.parse(localStorage.getItem(COLORWAYS_OWNED_KEY) || "[\"default\"]"); return Array.isArray(v) ? v : ["default"]; } catch (e) { return ["default"]; } }
function ownColorway(key) { try { const v = readOwnedColorways(); if (!v.includes(key)) { v.push(key); localStorage.setItem(COLORWAYS_OWNED_KEY, JSON.stringify(v)); } } catch (e) {} }


/* ── class-specific win poses/lines ──
   A rank-6+ chassis gets its "ultimate" line instead of the base one — a
   pure collectible, no combat weight at all. */
const CLASS_WIN_LINES = {
  striker:   { line: { th: "จบไวจบแรง",              en: "Fast in, fast out.",              zh: "速战速决。" },
               ult:  { th: "ไม่มีใครตามทัน",          en: "Nobody keeps up.",                zh: "无人能及。" } },
  bulwark:   { line: { th: "ยืนตรงนี้ ไม่ถอย",        en: "Stood my ground.",                zh: "寸步不让。" },
               ult:  { th: "กำแพงที่ไม่เคยแตก",       en: "The wall never breaks.",          zh: "永不崩塌的墙。" } },
  ghost:     { line: { th: "ไม่ทันเห็นด้วยซ้ำ",        en: "You never even saw me.",          zh: "你根本没看见我。" },
               ult:  { th: "เงาที่จับไม่ได้",          en: "An untouchable shadow.",          zh: "无法触及的影子。" } },
  tactician: { line: { th: "คิดไว้แล้วทุกก้าว",        en: "Planned every move.",             zh: "每一步都算好了。" },
               ult:  { th: "เกมจบตั้งแต่ยังไม่เริ่ม",   en: "The game ended before it began.", zh: "未战已定局。" } },
  engineer:  { line: { th: "ซ่อมไว ซ่อมทัน",           en: "Repaired faster than you could hit.", zh: "修复速度超过你的攻击。" },
               ult:  { th: "ไม่มีวันพัง",              en: "Built to never break.",           zh: "永不损坏。" } },
  herald:    { line: { th: "เสียงนี้คือชัยชนะ",         en: "That sound was victory.",         zh: "那声音就是胜利。" },
               ult:  { th: "บทเพลงสุดท้ายเป็นของฉัน",  en: "The final note is mine.",         zh: "终曲属于我。" } },
  virtuoso:  { line: { th: "คอมโบไม่เคยขาด",           en: "The combo never dropped.",        zh: "连击从未中断。" },
               ult:  { th: "ทุกจังหวะคือศิลปะ",         en: "Every beat, a masterpiece.",      zh: "每一拍都是杰作。" } },
};

/* One robot head in the arena's robot picker. A baked head is an
   <img loading="lazy"> (sprite.tsx), which already costs nothing until it is
   near the screen. Only a head with no image falls back to the live drawing,
   and that one is built only once it scrolls into (or near) the strip's view:
   all forty live heads at once measured ~1.1s on a 4x-throttled CPU, the
   first handful ~0.1s. */
function LazyHead({ model, rootRef }) {
  return hasSprite("head/" + normalizeModel(model))
    ? <span className="pvppick-av"><HeadThumb model={model} px={46} /></span>
    : <LiveLazyHead model={model} rootRef={rootRef} />;
}
function LiveLazyHead({ model, rootRef }) {
  const el = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (on || !el.current) return;
    if (typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) { setOn(true); io.disconnect(); } },
      { root: (rootRef && rootRef.current) || null, rootMargin: "0px 160px" });
    io.observe(el.current);
    return () => io.disconnect();
  }, [on]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={el} className="pvppick-av">{on ? <CyberAvatar model={model} headOnly /> : null}</span>;
}

export const PvpPage = memo(function PvpPage({
  initialMode = null,
  learner = "guest", lang, charModel: profileModel = "vanguard", gear = [], onBack, onReward, coinApi = null, playUi, friends = null, onChallenge, duels = null, onRespondDuel, onShare, onApplyLoadout, onPracticeWeakness = null, questTitle = "", languagePicker = null,
  onOpenShop = null, modelCost = null, adminTier = 0,
}) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  // Free arena selection stays separate from inventory and profile purchases.
  const [arenaSkin, pickSkin] = useState<string|null>(null);
  const charModel = arenaSkin ?? profileModel;
  const ownedModels = useMemo(()=>CHAR_MODELS.map(m=>m.id),[]);
  const onPickModel = (id:string)=>{pickSkin(id);if(squadUsed==="pet")setSquad("both")};
  const gfx = useGfx();                                  // "low" | "high": the gear button
  const gfxPlan = useMemo(() => resolveGfx(gfx), [gfx]);
  const PICS = gfxPlan.liteFight && FIGURES_OK;           // fighters as stored pictures
  const [phase, setPhase] = useState("lobby");    // lobby | fight | result
  const [tier, setTier] = useState(BOT_TIERS[3]);  // veteran/"Medium" - the bot-fight default, and also the fixed baseline a player-vs-player duel scores against
  const [oppKind, setOppKind] = useState("bot");  // bot | player
  const [oppName, setOppName] = useState("");
  const [pendingFriend, setPendingFriend] = useState(null);
  const [sp, setSp] = useState(() => readSkillSp());
  const [isWeekly, setIsWeekly] = useState(false);
  const weekly = useRef(weeklyFeatured()).current;
  const [weeklyClaimed, setWeeklyClaimed] = useState(() => readWeeklyBadges().includes(weekly.wk));
  const [gauntlet, setGauntlet] = useState(null);            // {ix, hpFrac, totals, cleared}
  const [gauntletSummary, setGauntletSummary] = useState(null);
  const [rival, setRival] = useState(() => readRival());
  const [isRival, setIsRival] = useState(false);
  const [daily] = useState(() => dailyTarget());
  /* The season rolls over the moment the arena is opened, before the rank is
     read — otherwise the first fight of a new season would score against the
     old season's points and then get reset out from under it. */
  const [season, setSeason] = useState(() => rollSeason());
  const seasonInfo = seasonNow();
  const [rankPts, setRankPts] = useState(() => readRankPts());
  const rank = rankOf(rankPts);
  const [trialsDone, setTrialsDone] = useState(() => readTrials());
  const [trialsJustCleared, setTrialsJustCleared] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [ghost, setGhost] = useState(() => readGhost());
  const [isGhost, setIsGhost] = useState(false);
  const [ghostNote, setGhostNote] = useState(null);
  const [showTrials, setShowTrials] = useState(false);
  // the lobby is one big "Fight" button, a level slider and three tabs (owner, 2026-10-10)
  useEffect(() => {
    (window as any).__pvpLobbyFs = true; enterFs();
    /* A page that was reloaded (or reached without a tap) has no user gesture, so the full-screen request above is refused and the
       lobby stays portrait: ask again on the first touch, which is a gesture the browser accepts. */
    const again = () => { enterFs(); };
    window.addEventListener("pointerup", again, { passive: true });
    window.addEventListener("touchend", again, { passive: true });
    return () => { window.removeEventListener("pointerup", again); window.removeEventListener("touchend", again); (window as any).__pvpLobbyFs = false; exitFsAndUnlock(); };
  }, []);   // leaving the PvP page restores portrait + normal screen
  // a finished fight (or the lobby) is always portrait and out of full screen; a new fight re-enters it from its own tap
  // the lobby itself is full screen + landscape with a cinematic strings tune (owner, 2026-10-21)
  useEffect(() => { if (phase !== "fight" && phase !== "lobby") exitFsAndUnlock(); }, [phase]);
  const [lobbyTab, setLobbyTab] = useState("me");   // owner: the lobby always opens on My Robot
  const tabPicked = useRef(false);                  // the player chose a tab by hand: stop following the orientation
  const pickTab = (k) => { tabPicked.current = true; setLobbyTab(k); };
  useEffect(() => {                                 // the page is entered in portrait and turned to landscape a moment later
    const sync = () => { if (!tabPicked.current && window.innerWidth > window.innerHeight && window.innerHeight <= 560) setLobbyTab("me"); };
    sync();
    window.addEventListener("resize", sync); window.addEventListener("orientationchange", sync);
    return () => { window.removeEventListener("resize", sync); window.removeEventListener("orientationchange", sync); };
  }, []);
  // Standalone games are launched by the Games library, never nested in PvP.
  const standalone = initialMode === "alien" || initialMode === "adventure";
  useEffect(() => {
    if (phase !== "lobby") return;
    enterFs();
    let m = null, dead = false;
    import("./adventure-music").then(mod => {
      if (dead) return;
      try { mod.warmAudio(); } catch (e) {}
      if (standalone) return;
      m = mod.createAdvMusic("lobby"); if (m) m.start();
    }).catch(() => {});
    return () => { dead = true; if (m) m.stop(); };
  }, [phase, standalone]);
  const [rpgTick, setRpgTick] = useState(0);   // re-reads the robot's level after a fight or a point spent
  const [tierIdx, setTierIdx] = useState(() => { try { const v = parseInt(localStorage.getItem("tg_pvp_tier") || "3", 10); return v >= 0 && v < BOT_TIERS.length ? v : 3; } catch (e) { return 3; } });
  const [rest,setRest] = useState(false);
  const formKey = "tg_arena_form_" + learner;
  const pickTier = (i) => { setTierIdx(i); try { localStorage.setItem("tg_pvp_tier", String(i)); } catch (e) {} };
  // the lobby's own throwaway timers, cleared if the page goes away under them
  const lobbyTimers = useRef([]);
  const later0 = (fn, ms) => { const t = setTimeout(fn, ms); lobbyTimers.current.push(t); return t; };
  useEffect(() => () => { lobbyTimers.current.forEach(clearTimeout); lobbyTimers.current = []; }, []);
  /* Pay for the audio graph here, where nothing is moving, instead of on the
     tap that starts a round. */
  useEffect(() => { warmArenaAudio(); }, []);
  const [loadouts, setLoadouts] = useState(() => readLoadouts());
  const [valor, setValor] = useState(() => readValor());
  const [colorwayKey, setColorwayKey] = useState(() => readColorwayKey());
  const lobbyFs = useFs();
  const [ownedCw, setOwnedCw] = useState(() => readOwnedColorways());
  const [practiceMode, setPracticeMode] = useState(false);
  const colorway = useMemo(() => robotFinish(MODEL_SKIN[normalizeModel(charModel)] || MODEL_SKIN.vanguard,
    gear?.find(it => it?.id?.startsWith("out-")), colorwayKey), [charModel, gear, colorwayKey]);
  /* ── who goes in ──
     The robot alone, the pet alone, or both together. Remembered between
     visits, and held on the robot while there is no pet to send. */
  const [pets, setPets] = useState(() => allPets());
  const petNow = pets[0] || null;                 // allPets() lists the carried one first
  const petSpecNow = petNow ? petById(petNow.species) : null;
  const [squad, setSquadState] = useState(() => { try { return localStorage.getItem("tg_pvp_squad") || "both"; } catch (e) { return "both"; } });
  const squadUsed = petNow ? (["bot", "pet", "both"].includes(squad) ? squad : "both") : "bot";
  const setSquad = (k) => { setSquadState(k); try { localStorage.setItem("tg_pvp_squad", k); } catch (e) {} if (playUi) playUi("click"); };
  const pickPet = (speciesId) => { if (carryPet(speciesId)) { setPets(allPets()); if (playUi) playUi("click"); } };
  const pickRef = useRef(null);
  const heroPickRef = useRef(null);
  const [lobbyPop, setLobbyPop] = useState(null);   // landscape: "robot" | "skill" popup over the lobby                   // the robot strip, for LazyHead's observer

  const me = normalizeModel(charModel);
  const cycleSkin=(step:number)=>{
    const index=CHAR_MODELS.findIndex(m=>m.id===me);
    onPickModel(CHAR_MODELS[(index+step+CHAR_MODELS.length)%CHAR_MODELS.length].id);
  };

  const myCls = classKeyOf(me);
  const myRank = skillRank(sp[myCls] || 0).rank;
  const mySkills = skillsOf(me);
  const clsInfo = MODEL_CLASS[myCls] || MODEL_CLASS.striker;
  // what the equipped gear actually does in a fight, not just its stat points
  const gearFx = itemEffectsOf(gear);
  const gearArchetypes = [...new Set(gearFx.archetypes)];
  useEffect(() => { prefetchSpace(); }, []);
  const gOf = (k) => (gear || []).find(g => g && g.id && String(g.id).startsWith(k));
  const lw = gOf("wpn-"), lh = gOf("hat-"), la = gOf("acc-");
  const lobbyHeld = useMemo(() => (lw ? { ...holdOf(lw.art), node: <ItemArt art={lw.art} sw={lw.sw} size={64} /> } : null), [lw && lw.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const lobbyHat = useMemo(() => (lh ? { ...hatMountOf(lh.art), node: <ItemArt art={lh.art} sw={lh.sw} size={64} /> } : null), [lh && lh.id]);  // eslint-disable-line react-hooks/exhaustive-deps
  const lobbyAcc = useMemo(() => (la ? { at: accMountOf(la.art), node: <ItemArt art={la.art} sw={la.sw} size={64} /> } : null), [la && la.id]); // eslint-disable-line react-hooks/exhaustive-deps
  /* ── the fight's pictures of your side, made here ── (see PICS)
     The lobby is where nothing is moving, so this is where the stills of the
     robot you are about to fight in — in this colourway, holding this — and
     of the pet going with it are drawn: a moment after the page settles, one
     per idle moment, and only the first time; after that they come out of
     the store. The fight itself only has the opponent left to draw. */
  const lobbyGearSig = gearSig(gear);
  const adventureLook = useMemo(() => ({...colorway, hat:lobbyHat, acc:lobbyAcc, gearKey:lobbyGearSig}),
    [colorway,lobbyHat,lobbyAcc,lobbyGearSig]);
  const petLvNow = petNow ? petLevel(petNow.bond).lv : 0;
  useEffect(() => {
    if (!PICS || phase !== "lobby" || standalone) return;
    const t = setTimeout(() => {
      const jobs = [];
      if (squadUsed !== "pet") for (const [pose, yaw] of FIGHT_SHOTS) {
        jobs.push({ key: meKey(me, pose, yaw, colorway.glow, colorway.accent, lobbyGearSig), kind: "bot",
          el: () => <Bot model={me} yaw={yaw} pose={pose} {...colorway} held={lobbyHeld} hat={lobbyHat} acc={lobbyAcc} /> });
      }
      prepareFigures(jobs);
    }, 1200);
    return () => clearTimeout(t);
  }, [PICS, phase, standalone, me, colorwayKey, squadUsed, lobbyGearSig, petNow && petNow.species, petLvNow]);   // eslint-disable-line react-hooks/exhaustive-deps

  // GAME POWER: a fight costs power, which only learning earns (game-power.ts). blockedFight() is the check that runs BEFORE the screen goes full size.
  const [powerSheet, setPowerSheet] = useState<any>(null);
  const blockedFight = () => { if (enterGame(POWER_COST.fight, adminTier)) return false; setPowerSheet({ need: POWER_COST.fight }); return true; };
  usePlayDrain(phase === "fight" && !rest, adminTier, () => setRest(true));
  const startFight = (kind, t, name, friend) => {
    if (!enterGame(POWER_COST.fight, adminTier)) { setPowerSheet({ need: POWER_COST.fight }); return; }
    enterFs();
    setOppKind(kind); setTier(t); setOppName(name || ""); setPendingFriend(friend || null);
    // seeded on the day and the tier, so losing and retrying hands back the
    // SAME three — a retry is a second go at what you were doing, not new
    // homework for having lost
    setObjectives(objectivesFor(t.key).map(o => ({ ...o, done: false })));
    setPhase("fight"); if (playUi) playUi("click");
  };
  const startWeekly = () => {
    if (blockedFight()) return;
    enterFs();
    // the rule rides on the tier object, which the fight already receives —
    // no new prop for something only one opponent in the game ever has
    const boosted = { ...weekly.tier, coins: weekly.tier.coins * 2, xp: weekly.tier.xp * 2, sp: weekly.tier.sp * 2, bossRule: weekly.rule };
    setIsWeekly(true);
    startFight("bot", boosted, weekly.name);
  };
  const startRivalFight = () => {
    if (blockedFight()) return;
    enterFs();
    const t = BOT_TIERS.find(x => x.key === rival.tierKey) || BOT_TIERS[2];
    setIsRival(true);
    startFight("bot", t, rival.name);
  };
  const startGhostFight = () => {
    if (blockedFight()) return;
    enterFs();
    if (!ghost) return;
    const t = BOT_TIERS.find(x => x.key === ghost.tierKey) || BOT_TIERS[3];
    setIsGhost(true);
    startFight("player", t, ghost.name || "YOU");
  };
  const copyGhost = () => {
    if (!ghost) return;
    const code = ghostCode(ghost);
    const done = () => { setGhostNote(T("คัดลอกรหัสเงาแล้ว", "Ghost code copied", "已复制幽灵代码")); later0(() => setGhostNote(null), 2200); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, done);
      else done();
    } catch (e) { done(); }
  };
  const pasteGhost = () => {
    const code = window.prompt(T("วางรหัสเงาของเพื่อน", "Paste a friend's ghost code", "粘贴好友的幽灵代码") || "");
    if (!code) return;
    const g = ghostFromCode(code);
    if (!g) { setGhostNote(T("รหัสไม่ถูกต้อง", "That code did not read", "代码无法识别")); later0(() => setGhostNote(null), 2200); return; }
    const t = BOT_TIERS.find(x => x.key === g.tierKey) || BOT_TIERS[3];
    setIsGhost(true);
    startFight("player", t, g.name || "GHOST");
  };
  const startPractice = () => {
    if (blockedFight()) return;
    enterFs();
    setPracticeMode(true);
    startFight("bot", BOT_TIERS[3], T("โหมดซ้อม", "Practice Bot", "陪练机器人"));
  };
  const saveLoadoutSlot = (i) => {
    const g = gear || [];
    const findId = (pfx) => { const it = g.find(x => x && x.id && String(x.id).startsWith(pfx)); return it ? it.id : null; };
    const rec = {
      name: tr3(clsInfo, lang) + " " + (i + 1), model: me,
      weapon: findId("wpn-"), outfit: findId("out-"), hat: findId("hat-"), accessory: findId("acc-"),
    };
    const next = loadouts.slice(); next[i] = rec;
    setLoadouts(next); saveLoadouts(next);
    if (playUi) playUi("click");
  };
  const applyLoadoutSlot = (i) => {
    const rec = loadouts[i];
    if (!rec || !onApplyLoadout) return;
    onApplyLoadout(rec);
    if (playUi) playUi("reward");
  };
  const clearLoadoutSlot = (i) => {
    const next = loadouts.slice(); next[i] = null;
    setLoadouts(next); saveLoadouts(next);
  };
  const pickColorway = (cw) => {
    if (ownedCw.includes(cw.key)) { setColorwayKey(cw.key); saveColorwayKey(cw.key); if (playUi) playUi("click"); return; }
    if (valor < cw.cost) { if (playUi) playUi("click"); return; }
    if (!spendValor(cw.cost)) return;
    ownColorway(cw.key);
    setOwnedCw(readOwnedColorways()); setValor(readValor());
    setColorwayKey(cw.key); saveColorwayKey(cw.key);
    if (playUi) playUi("reward");
  };
  const startGauntlet = () => {
    if (blockedFight()) return;
    enterFs();
    setGauntlet({ ix: 0, hpFrac: 1, totals: { coins: 0, xp: 0, sp: 0 }, cleared: [] });
    startFight("bot", BOT_TIERS[0], tr3(CHAR_MODELS.find(m => m.id === chassisFor("gauntlet0" + Date.now())) || {}, lang));
  };

  const [result, setResult] = useState(null);
  const finish = useCallback((res) => {
    const wasWeekly = isWeekly;
    if (wasWeekly) { setIsWeekly(false); if (res.win) { markWeeklyBadge(weekly.wk); setWeeklyClaimed(true); } }
    const wasRival = isRival;
    if (wasRival) { setIsRival(false); setRival(rivalResult(rival, res.win)); }
    const wasGhost = isGhost;
    const wasPractice = practiceMode;
    if (wasPractice) {
      // no stakes means no stakes: no coins, no XP, no SP, no rank, no daily
      // best — just the result screen and whatever the live tips taught
      setPracticeMode(false);
      res.practice = true;
      setResult(res);
      setPhase("result");
      if (playUi) playUi(res.win ? "reward" : "click");
      return;
    }

    if (gauntlet) {
      const t = res.tier;
      if (res.win) {
        const totals = { coins: gauntlet.totals.coins + t.coins, xp: gauntlet.totals.xp + t.xp, sp: gauntlet.totals.sp + t.sp };
        const cleared = [...gauntlet.cleared, t.key];
        const hpFrac = Math.max(0.001, res.myHp / res.myMax);
        if (gauntlet.ix + 1 >= BOT_TIERS.length) {
          // cleared all ten — the completion bonus is the whole reason to run it back to back
          const bonus = { coins: 1000, xp: 150, sp: 300 };
          const final = { coins: totals.coins + bonus.coins, xp: totals.xp + bonus.xp, sp: totals.sp + bonus.sp };
          const gained = addSkillSp(myCls, final.sp);
          if (squadUsed !== "pet") addRpgExp(me, final.xp);
          setSp(readSkillSp()); try { window.dispatchEvent(new Event("tg-skillsp")); } catch (e) {}
          if (onReward) onReward(final.xp, final.coins, res);
          setGauntlet(null);
          setGauntletSummary({ cleared, totals: final, complete: true, spGained: gained });
          setPhase("result");
          if (playUi) playUi("reward");
          return;
        }
        const ix = gauntlet.ix + 1;
        setGauntlet({ ix, hpFrac, totals, cleared });
        setTier(BOT_TIERS[ix]);
        setOppName(tr3(CHAR_MODELS.find(m => m.id === chassisFor("gauntlet" + ix + Date.now())) || {}, lang));
        if (playUi) playUi("click");
        return;   // stay on phase "fight" — the key change below remounts ArenaFight fresh
      }
      // lost — the run ends here, paying out whatever was already banked
      const gained = gauntlet.totals.sp ? addSkillSp(myCls, gauntlet.totals.sp) : null;
      if (squadUsed !== "pet" && gauntlet.totals.xp) addRpgExp(me, gauntlet.totals.xp);
      setSp(readSkillSp()); try { window.dispatchEvent(new Event("tg-skillsp")); } catch (e) {}
      if (onReward && (gauntlet.totals.coins || gauntlet.totals.xp)) onReward(gauntlet.totals.xp, gauntlet.totals.coins, res);
      setGauntlet(null);
      setGauntletSummary({ cleared: gauntlet.cleared, totals: gauntlet.totals, complete: false, spGained: gained });
      setPhase("result");
      if (playUi) playUi("click");
      return;
    }

    if (!wasWeekly && !wasGhost && !wasRival && res.oppKind === "bot") {
      const index = BOT_TIERS.findIndex(t => t.key === res.tier?.key);
      if (index >= 0) {
        let prior = null;
        try { prior = JSON.parse(localStorage.getItem(formKey) || "null"); } catch {}
        const form = nextForm(prior,index,res.win,res.correct,res.asked);
        res.suggest = recommendTier(form,BOT_TIERS.length);
        res.easier = res.suggest != null && res.suggest < index;
        try { localStorage.setItem(formKey,JSON.stringify(form)); } catch {}
      }
    }
    res.weeklyWin = wasWeekly && res.win;
    if (wasRival) res.rivalMatch = true;
    res.newDailyBest = bumpDailyBest(res.score);
    const tierIdx = res.tier ? BOT_TIERS.findIndex(x => x.key === res.tier.key) : -1;
    /* ── the season ──
       The first five matches of a season are PLACEMENTS and count double in
       both directions: the ladder finds where you actually are in a handful
       of fights rather than making you grind back to it. */
    const st = readSeason() || { id: seasonNow().id, placed: 0, badges: [] };
    const placing = st.placed < PLACEMENTS;
    if (tierIdx >= 0) {
      const delta = (res.win ? (tierIdx + 1) * 8 : -4) * (placing ? 2 : 1);
      saveRankPts(readRankPts() + delta);
      setRankPts(readRankPts());
      setSeason(bumpPlacement());
      res.placing = placing;
      res.rankDelta = delta;
    }
    let valorGain = res.win ? 3 + (tierIdx >= 0 ? tierIdx : 0) : 0;
    /* ── trials and objectives ──
       Both graded off the same flag set the fight already carried out, and
       both paid in Valor, which is the arena's own currency and the only
       thing these should ever be worth. */
    const cleared = trialsCleared(res);
    if (cleared.length) {
      valorGain += cleared.reduce((a, t) => a + t.v, 0);
      setTrialsDone(readTrials());
      setTrialsJustCleared(cleared);
    } else setTrialsJustCleared([]);
    const objDone = objectives.map(o => ({ ...o, done: objectiveMet(o.key, res) }));
    res.objectives = objDone;
    valorGain += objDone.filter(o => o.done).reduce((a, o) => a + o.v, 0);
    if (valorGain > 0) setValor(addValor(valorGain));
    res.valorGain = valorGain;
    res.trialsCleared = cleared;
    // a win better than the stored one becomes the ghost you can fight later
    const g = bumpGhost(res, T("ตัวคุณที่เก่งที่สุด", "YOUR BEST", "你的最佳"));
    if (g) { setGhost(g); res.newGhost = true; }
    if (wasGhost) setIsGhost(false);
    setResult(res);
    setPhase("result");
    const won = res.win;
    const t = res.tier;
    // a perfect 8/8 fight pays 40% more on top of the win — the counters were
    // always tracked, they just never bought anything
    const flawlessMul = (won && res.flawless) ? 1.4 : 1;
    const coins = Math.round((won ? t.coins : Math.round(t.coins * 0.25)) * flawlessMul);
    const xp = Math.round((won ? t.xp : Math.round(t.xp * 0.3)) * flawlessMul);
    const gained = addSkillSp(myCls, Math.round((won ? t.sp : Math.round(t.sp * 0.35)) * flawlessMul));
    if (squadUsed !== "pet" && !practiceMode) { const lv = addRpgExp(me, xp); if (lv && lv.leveled) setRpgTick(x => x + 1); }
    setSp(readSkillSp());
    try { window.dispatchEvent(new Event("tg-skillsp")); } catch (e) {}
    // the arena pays SP directly above, so its EXP must not ALSO trickle into
    // the same track — otherwise one fight counts twice and the arena becomes
    // the only sane way to rank up
    if (onReward) onReward(xp, coins, res);
    res.spGained = gained;
    if (playUi) playUi(won ? "reward" : "click");
  }, [formKey, myCls, me, squadUsed, onReward, playUi, gauntlet, isWeekly, weekly, isRival, rival, practiceMode, lang, isGhost, objectives]);

  /* ── lobby ── */
  if (phase === "lobby" && initialMode === "alien") {
    return (
      <Suspense fallback={<div style={{ position: "fixed", inset: 0, zIndex: 2450, background: "#07060c", color: "#ffb06a", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>👾 Alien Hunt…</div>}>
        <AlienHuntPage skin={colorway} learner={learner} lang={lang} me={me} adminTier={adminTier} onBack={onBack} playUi={playUi} onReward={onReward} shopWeapon={shopWeaponOf(gear, lang)} />
      </Suspense>
    );
  }
  if (phase === "lobby" && initialMode === "adventure") {
    return (
      <Suspense fallback={<div style={{ position: "fixed", inset: 0, zIndex: 2400, background: "#02070c", color: "#9dffd6", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>🪐 Adventure…</div>}>
        <AdventurePage learner={learner} lang={lang} me={me} colorway={adventureLook} held={lobbyHeld} hat={lobbyHat} acc={lobbyAcc} petNow={petNow} onBack={onBack} online={false} playUi={playUi} onReward={onReward} coinApi={coinApi} adminTier={adminTier} shopMul={(shopWeaponOf(gear, lang) || { m: 1 }).m} />
      </Suspense>
    );
  }
  if (phase === "lobby") {
    const openDuels = (duels || []).filter(d => d.song_id === "arena");
    return (
      <div className="pvppage x3 pvplobby3 redline">
        {powerSheet && <PowerSheet lang={lang} need={powerSheet.need} onClose={() => setPowerSheet(null)} />}
        <section className="rl-stage" aria-label="PvP Arena">
          <div className="rl-road" aria-hidden="true"/>
          <div className="pvphdr rl-top">
            <button type="button" className="stgback rl-brand" onClick={onBack} aria-label="TIGA ALPHA">
              <img src={new URL("./titanium-red.webp", import.meta.url).href} alt="" width="36" height="36" />
              <span>TIGA ALPHA</span>
            </button>
          {onOpenShop && <button type="button" className="pvpshop-hdr" onClick={() => { if (playUi) playUi("click"); onOpenShop(); }}><span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 3h4l3 13h11l3-9H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg></span> <span>{T("ร้านค้า", "Shop", "商店")}</span></button>}
          {FS_OK && (
            <button className={`pvpfs${lobbyFs ? " on" : ""}`} onPointerDown={toggleFs}
              aria-label={lobbyFs ? T("ออกจากเต็มจอ", "Exit full screen", "退出全屏")
                                  : T("เต็มจอ", "Full screen", "全屏")}
              title={lobbyFs ? T("ออกจากเต็มจอ", "Exit full screen", "退出全屏")
                             : T("เต็มจอ", "Full screen", "全屏")}>
              {lobbyFs ? "⤡" : "⛶"}
            </button>
          )}
          {/* the graphics level (Low / High), far right of the header (owner, 2026-11-05) */}
          <GfxGear lang={lang} className="pvpgfxbtn-hdr" />
          {languagePicker}

          </div>
          <div className="rl-status">
            <button type="button" className="rl-back" onClick={onBack}
              aria-label={T("ย้อนกลับ","Back","返回")} title={T("ย้อนกลับ","Back","返回")}>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 12H4m7-7-7 7 7 7"/>
              </svg>
            </button>
            <button type="button" className="arena-quest" onClick={onPracticeWeakness} title={questTitle}>♫ {T("เควส","Quests","任务")} <em>›</em></button>
          <div className="rl-energy"><GamePowerBar lang={lang} onOpen={() => { if (playUi) playUi("click"); setPowerSheet({ need: 0 }); }} /></div>
          </div>
          <div className="rl-id raid-picker" role="group" aria-label={T("เลือกหุ่น","Choose fighter","选择机甲")}>
            <button type="button" aria-label={T("ตัวก่อนหน้า","Previous robot","上一台")} onClick={()=>cycleSkin(-1)}>‹</button>
            <div className="raid-body" aria-live="polite" aria-label={me} data-preview={me}>
              <RaidView key={me} model={me} yaw={-14} pose="ready"
                items={["wpn-","hat-","acc-"].map(prefix=>gear?.find(i=>i?.id?.startsWith(prefix)))}
                finish={colorway}>
                <CyberAvatar model={me} yaw={-14} {...robotFinish(MODEL_SKIN[me])}/>
              </RaidView>
            </div>
            <button type="button" aria-label={T("ตัวถัดไป","Next robot","下一台")} onClick={()=>cycleSkin(1)}>›</button>
            {squadUsed==="pet" && <button className="raid-unlock" type="button" onClick={()=>setSquad("both")}>{T("ใช้หุ่น","Equip","装备")}</button>}
          </div>
          <div className="rl-league">
            <img className="raid-duel" alt="" src={duelArt} />
            <strong>{tr3(rank.tier,lang)}</strong>
            <span>{T("ซีซัน","Season","赛季")} {season.id}</span>
          </div>
          <div className="rl-tools">
            <label className="rl-difficulty"><span>{T("ระดับความยาก","Difficulty","难度")} <b>{tierIdx+1}/{BOT_TIERS.length}</b></span>
          <input type="range" min={0} max={BOT_TIERS.length - 1} step={1} value={tierIdx} onChange={e => { pickTier(parseInt(e.target.value, 10)); }}
            aria-label={T("ระดับความยาก", "Difficulty", "难度")} />

            </label>
          <button type="button" className="rl-go pvpgo pvpgo-hero" onClick={() => {
            const rival = raidRival(me);
            startFight("bot", BOT_TIERS[tierIdx], tr3(CHAR_MODELS.find(m => m.id === rival), lang));
          }}>
            <b><svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor"><path d="M3 2l6 2 16 18 3-3 2 2-9 9-2-2 3-3L4 8zM29 2l-6 2-6 7 4 4 7-7zM12 17l-5 5-3-3-2 2 9 9 2-2-3-3 6-5z"/></svg> {T("สู้เลย", "Fight", "开战")}</b>
            <span>{tr3(BOT_TIERS[tierIdx], lang)}</span>
          </button>
          </div>

        </section>
        <div className="rl-meta">
          <div className="rl-stats">
            {squadUsed==="pet" ? (<span className="hx-m"><i>{T("เลเวล", "LEVEL", "等级")}</i><b>{String(petLevel(petNow.bond).lv).padStart(2, "0")}</b></span>) : (<span className="hx-m"><i>{T("แรงก์สกิล", "SKILL RANK", "技能等级")}</i><b>{String(myRank).padStart(2, "0")}</b></span>)}
            <span className="hx-m"><i>{T("ลีก", "LEAGUE", "段位")}</i><b>{tr3(rank.tier, lang)}</b></span>
            <span className="hx-m"><i>{T("ซีซัน", "SEASON", "赛季")}</i><b>S{season.id}</b></span>
          </div>
          <div className="pvplvl-r">{T("ความแม่นบอท", "Bot accuracy", "机器人命中率")} {Math.round(BOT_TIERS[tierIdx].acc * 100)}% · 🪙 {BOT_TIERS[tierIdx].coins} · ✦ {BOT_TIERS[tierIdx].xp} · SP {BOT_TIERS[tierIdx].sp}</div>
        </div>
        <div className="rl-controls">
          <div className="rl-tabs" role="tablist">
            {[["fight", T("สู้", "Fight", "对战")], ["friends", T("เพื่อน", "Friends", "好友")], ["me", T("หุ่นของฉัน", "My Robot", "我的机器人")]].filter(([k]) => k !== "friends" || PVP_FRIENDS_TAB).map(([k, lb]) => (
              <button key={k} role="tab" aria-selected={lobbyTab === k} className={"pvptab" + (lobbyTab === k ? " on" : "")} onClick={() => pickTab(k)}>
                {lb}{k === "friends" && openDuels.length > 0 && <i className="pvptab-dot">{openDuels.length}</i>}
              </button>
            ))}
          </div>
          {lobbyTab === "me" && (
            <div className="pvppop-btns">
              <button type="button" className={lobbyPop === "robot" ? "on" : ""} onClick={() => setLobbyPop(lobbyPop === "robot" ? null : "robot")}>🤖 {T("เลเวลหุ่นยนต์", "Robot level", "机器人等级")}</button>
              <button type="button" className={lobbyPop === "skill" ? "on" : ""} onClick={() => setLobbyPop(lobbyPop === "skill" ? null : "skill")}>⚡ {T("สกิล · ชุด · วาลอร์", "Skill · Loadout · Valor", "技能·装备·荣耀")}</button>
            </div>
          )}
          {lobbyTab === "me" && (
            <div className="pvppick rl-pick" ref={heroPickRef} aria-label={T("ลงสนาม", "Who fights", "出战")}>
              {[["bot", "\ud83e\udd16", T("หุ่นยนต์", "Robot", "机器人")], ["pet", "\ud83d\udc3e", T("สัตว์เลี้ยง", "Pet", "宠物")], ["both", "\ud83e\udd16\ud83d\udc3e", T("คู่หู", "Both", "搭档")]].map(([k, ic, lb]) => (
                <button key={k} type="button" title={lb} className={`pvppick-b sq${squadUsed === k ? " on" : ""}`} disabled={k !== "bot" && !petNow} onClick={() => setSquad(k)}>{ic}</button>
              ))}
              {squadUsed !== "pet" && CHAR_MODELS.slice().sort((x, y) => ((me === y.id || (ownedModels || []).indexOf(y.id) >= 0) ? 1 : 0) - ((me === x.id || (ownedModels || []).indexOf(x.id) >= 0) ? 1 : 0)).map(m => {
                const own = me === m.id || (ownedModels || []).indexOf(m.id) >= 0;
                return (
                  <button key={m.id} type="button" title={tr3(m, lang)} className={`pvppick-b${m.id === me ? " on" : ""}${own ? "" : " locked"}`}
                    onClick={() => { if (own) { if (m.id !== me && onPickModel) onPickModel(m.id); } else if (onOpenShop) onOpenShop(); }}>
                    <LazyHead model={m.id} rootRef={heroPickRef} />
                  </button>
                );
              })}
              {squadUsed !== "bot" && pets.map(p => (
                <button key={p.species} type="button" title={tr3(petById(p.species), lang)} className={`pvppick-b${petNow && p.species === petNow.species ? " on" : ""}`} onClick={() => pickPet(p.species)}>
                  <PetThumb species={p.species} level={petLevel(p.bond).lv} mood={p.mood} px={32} />
                </button>
              ))}
            </div>
          )}

        </div>
        <div className={"pvpbody" + (lobbyTab === "me" ? " pvpbody-me" : "")} data-pop={lobbyTab === "me" && lobbyPop ? lobbyPop : ""}>
          <button type="button" className="pvppop-x" aria-label="close" onClick={() => setLobbyPop(null)}>✕</button>
          {lobbyTab === "fight" && (<>
          <div className="pvpsec-h">{T("ไฟต์พิเศษ", "Special Fights", "特别对战")}</div>
          <div className="pvptiers pvptiers-rows">
            <button className="pvptier t-gauntlet" onClick={startGauntlet}>
              <b>{T("เกาน์ท์เล็ต", "Gauntlet", "极限远征")}</b>
              <i>{T("ลุยรวด 10 ด่าน ไม่พัก HP", "All 10 tiers, no HP rest", "连闯十关，HP 不回复")}</i>
              <span>{T("โบนัสก้อนใหญ่เมื่อจบครบ", "Big bonus on a full clear", "全通有大奖")}</span>
            </button>
            <button className="pvptier t-weeklyboss" onClick={startWeekly}>
              <b>{T("บอสประจำสัปดาห์", "Weekly Boss", "本周首领")} {weeklyClaimed ? "✓" : ""}</b>
              <i>{tr3(weekly.tier, lang)} · {T("รางวัล 2 เท่า", "2× rewards", "奖励 2 倍")}</i>
              {/* the week's broken rule, up front — a boss you only discover
                  is cheating after it kills you is not a boss, it is a bug */}
              <em className="pvpbossrule">⚠ {tr3(BOSS_RULES[weekly.rule] || {}, lang)}</em>
              <span>🪙 {weekly.tier.coins * 2} · ✦ {weekly.tier.xp * 2} · SP {weekly.tier.sp * 2}</span>
            </button>
            {/* the one opponent the rival system could never offer: you */}
            <button className={`pvptier t-ghost${ghost ? "" : " off"}`} onClick={ghost ? startGhostFight : undefined} disabled={!ghost}>
              <b>{T("เงาตัวเอง", "Your Ghost", "自身幽灵")}</b>
              <i>{ghost
                ? `${tr3(BOT_TIERS.find(t => t.key === ghost.tierKey) || {}, lang)} · ${ghost.score.toLocaleString()} · ${ghost.acc}%`
                : T("ชนะสักแมตช์แล้วเงาจะถูกบันทึก", "Win a match and your best run is saved here", "赢一场后会保存你的最佳战绩")}</i>
              <span>{ghost ? T("ท้าตัวเองที่เก่งที่สุด", "Fight your best self", "挑战最强的自己") : T("ยังไม่มีเงา", "No ghost yet", "尚无幽灵")}</span>
            </button>
            <button className="pvptier t-rival" onClick={startRivalFight}>
              <b>{T("คู่ปรับ", "Rival", "劲敌")} {rival.name}</b>
              <i>{tr3(BOT_TIERS.find(t => t.key === rival.tierKey) || {}, lang)}</i>
              <span>{T("สถิติ", "Record", "战绩")} {rival.w}-{rival.l}</span>
            </button>
            <button className="pvptier t-practice" onClick={startPractice}>
              <b>{T("โหมดซ้อม", "Practice", "陪练模式")}</b>
              <i>{T("ไม่มีเดิมพัน มีติ๊ปสด · ตั้งค่าหุ่นได้", "No stakes, live tips, dummy controls", "无风险、实时提示、可设定木人")}</i>
              <span>{T("ไม่เสีย Coins/EXP", "No coins/EXP lost", "不消耗 Coins/经验")}</span>
            </button>
          </div>

          </>)}
          {lobbyTab === "friends" && (<>
          <div className="pvpsec-h">{T("สู้กับผู้เล่นอื่น", "Fight another player", "对战玩家")}</div>
          <div className="pvpnote">
            {T("ประลองแบบผลัดกันลง: คุณลงสนามก่อน คะแนนจะถูกส่งไปท้าเพื่อน แล้วเพื่อนลงสนามเดียวกัน ใครคะแนนสูงกว่าชนะ",
               "Turn-based duel: you run the arena, your score is sent as a challenge, and your friend runs the same arena. Higher score wins.",
               "回合制对决：你先进入竞技场，分数作为挑战发出，好友再挑战同一场，分高者胜。")}
          </div>
          {friends === null ? (
            <div className="pvpempty">{T("กำลังโหลดรายชื่อเพื่อน…", "Loading friends…", "正在加载好友…")}</div>
          ) : friends.length === 0 ? (
            <div className="pvpempty">{T("ยังไม่มีเพื่อนในระบบ — เพิ่มเพื่อนก่อนจึงจะท้าประลองได้", "No friends yet — add one before you can challenge.", "还没有好友 — 先添加好友才能挑战。")}</div>
          ) : (
            <div className="pvpfriends">
              {friends.map(f => (
                <button key={f.user_id} className="pvpfriend" onClick={() => startFight("player", BOT_TIERS[3], f.name || f.email || "?", f)}>
                  <span className="pvpfriend-av"><HeadThumb model={chassisFor(f.user_id || f.name || "x")} px={34} /></span>
                  <span className="pvpfriend-nm">{f.name || f.email}</span>
                  <span className="pvpfriend-go">{T("ท้า", "Challenge", "挑战")} →</span>
                </button>
              ))}
            </div>
          )}
          {openDuels.length > 0 && (
            <>
              <div className="pvpsec-h">{T("คำท้าที่รออยู่", "Challenges waiting", "待处理的挑战")}</div>
              <div className="pvpfriends">
                {openDuels.map(d => (
                  <button key={d.id} className="pvpfriend" onClick={() => startFight("player", BOT_TIERS[3], d.opp_name, { duel: d })}>
                    <span className="pvpfriend-av"><HeadThumb model={chassisFor(d.opp_name || "x")} px={34} /></span>
                    <span className="pvpfriend-nm">{d.opp_name} · {d.opp_score != null ? d.opp_score : "—"}</span>
                    <span className="pvpfriend-go">{T("รับคำท้า", "Accept", "接受")} →</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {/* ── the ghost's travel form ──
              No server to duel across, so the ghost travels as a short code
              somebody can paste on the other end. */}
          <div className="pvpghostbar">
            <button type="button" onClick={copyGhost} disabled={!ghost}>{T("คัดลอกรหัสเงา", "Copy ghost code", "复制幽灵代码")}</button>
            <button type="button" onClick={pasteGhost}>{T("สู้กับเงาเพื่อน", "Fight a friend's ghost", "挑战好友幽灵")}</button>
            {ghostNote && <em>{ghostNote}</em>}
          </div>

          </>)}
          {lobbyTab === "me" && (<>
          {squadUsed !== "pet" && (() => {
            const rpg = rpgOf(me);
            const sr = skillRank(sp[myCls] || 0);
            const LBL = { str: ["STR", T("พลังโจมตี", "Damage", "攻击")], dex: ["DEX", T("ความไวโจมตี", "Attack speed", "攻速")], int: ["INT", T("เกจสกิล / แรงสกิล", "Gauge & skill power", "技能槽/技能威力")], luk: ["LUK", T("โอกาสคริติคอล", "Crit chance", "暴击率")], agi: ["AGI", T("ความเร็ว / หลบ", "Speed & dodge", "速度/闪避")] };
            const bump = (k, d) => { if (spendPoint(me, k, d)) { if (playUi) playUi("click"); setRpgTick(x => x + 1); } };
            return (
              <div className="pvprpg">
                <div className="pvprpg-r">
                <div className="pvpsec-h">{T("เลเวลหุ่นยนต์", "Robot level", "机器人等级")}<span className="pvpsec-n">Lv {rpg.lv}{rpg.lv >= RPG_MAX_LV ? " MAX" : ""}</span></div>
                <div className="pvprpg-bar"><i style={{ width: `${Math.round(rpg.pct * 100)}%` }} /><em>{rpg.max ? "MAX" : `${rpg.into} / ${rpg.need} EXP`}</em></div>
                <div className="pvprpg-free">{T("แต้มที่ใช้ได้", "Points to spend", "可分配点数")}: <b>{rpg.free}</b>
                  {rpg.spent > 0 && <button type="button" className="pvprpg-reset" onClick={() => { resetPoints(me); setRpgTick(x => x + 1); }}>{T("รีเซ็ต", "Reset", "重置")}</button>}
                </div>
                {RPG_STATS.map(k => (
                  <div key={k} className="pvprpg-row">
                    <span className="pvprpg-k"><b>{LBL[k][0]}</b><i>{LBL[k][1]}</i></span>
                    <button type="button" aria-label={LBL[k][0] + " −"} disabled={rpg.pts[k] < 1} onClick={() => bump(k, -1)}>−</button>
                    <span className="pvprpg-v">{rpg.pts[k]}<small>/{STAT_CAP}</small></span>
                    <button type="button" aria-label={LBL[k][0] + " +"} disabled={rpg.free < 1 || rpg.pts[k] >= STAT_CAP} onClick={() => bump(k, 1)}>+</button>
                  </div>
                ))}
                </div>
                <div className="pvprpg-s">
                <div className="pvpsec-h">{T("เลเวลสกิล", "Skill level", "技能等级")}<span className="pvpsec-n">Rank {sr.rank}{sr.max ? " MAX" : ""}</span></div>
                <div className="pvprpg-bar sk"><i style={{ width: `${Math.round(sr.pct * 100)}%` }} /><em>{sr.max ? "MAX" : `${sr.into} / ${sr.need} SP`}</em></div>
                </div>
              </div>
            );
          })()}
          <div className="pvpsec-h pvpwho-h">{T("ลงสนาม", "Who fights", "出战")}</div>
          <div className="pvpsquad" role="radiogroup" aria-label={T("ลงสนาม", "Who fights", "出战")}>
            {[["bot", "\ud83e\udd16", T("หุ่นยนต์", "Robot", "机器人")],
              ["pet", "\ud83d\udc3e", T("สัตว์เลี้ยง", "Pet", "宠物")],
              ["both", "\ud83e\udd16\ud83d\udc3e", T("คู่หู", "Both", "搭档")]].map(([k, ic, lb]) => (
              <button key={k} type="button" role="radio" aria-checked={squadUsed === k}
                className={`pvpsquad-b${squadUsed === k ? " on" : ""}`}
                disabled={k !== "bot" && !petNow} onClick={() => setSquad(k)}>
                <b aria-hidden="true">{ic}</b><span>{lb}</span>
              </button>
            ))}
          </div>
          {!petNow && (
            <p className="pvpsquad-hint">{T("ยังไม่มีสัตว์เลี้ยง — รับตัวแรกได้ฟรีที่หน้าสัตว์เลี้ยง",
              "No pet yet — your first one is free on the Pet page", "还没有宠物 — 第一只可在宠物页免费领取")}</p>
          )}
          {squadUsed !== "pet" && (() => {
            const mine = new Set([me].concat(ownedModels || []));
            const list = CHAR_MODELS.slice().sort((a, b) => (mine.has(b.id) ? 1 : 0) - (mine.has(a.id) ? 1 : 0));
            return (
              <div className="pvppick" ref={pickRef} aria-label={T("เลือกหุ่นยนต์", "Choose your robot", "选择机器人")}>
                {list.map(m => {
                  const own = mine.has(m.id);
                  return (
                    <button key={m.id} type="button" title={tr3(m, lang)}
                      className={`pvppick-b${m.id === me ? " on" : ""}${own ? "" : " locked"}`}
                      onClick={() => { if (own) { if (m.id !== me && onPickModel) onPickModel(m.id); } else if (onOpenShop) onOpenShop(); }}>
                      <LazyHead model={m.id} rootRef={pickRef} />
                      <i>{own ? tr3(m, lang) : "\ud83d\udd12 " + (modelCost && modelCost[m.id] ? modelCost[m.id].toLocaleString() : T("ร้านค้า", "Shop", "商店"))}</i>
                    </button>
                  );
                })}
              </div>
            );
          })()}
          {squadUsed !== "bot" && pets.length > 1 && (
            <div className="pvppick pets" aria-label={T("เลือกสัตว์เลี้ยง", "Choose your pet", "选择宠物")}>
              {pets.map(p => (
                <button key={p.species} type="button" title={tr3(petById(p.species), lang)}
                  className={`pvppick-b${petNow && p.species === petNow.species ? " on" : ""}`} onClick={() => pickPet(p.species)}>
                  <span className="pvppick-av"><PetThumb species={p.species} level={petLevel(p.bond).lv} mood={p.mood} px={46} /></span>
                  <i>{tr3(petById(p.species), lang)}</i><em>Lv {petLevel(p.bond).lv}</em>
                </button>
              ))}
            </div>
          )}
          <div className="pvprank" style={{ "--cc": rank.tier.c }} title={rank.next ? `${rank.into}/${rank.need}` : ""}>
            <span className="pvprank-ic" aria-hidden="true" />
            <span className="pvprank-b">
              <b>{tr3(rank.tier, lang)}</b>
              <span className="pvprank-bar"><i style={{ width: `${Math.round(rank.pct * 100)}%` }} /></span>
            </span>
            {daily.target > 0 && (
              <span className="pvprank-daily">{T("เป้าวันนี้", "Today's target", "今日目标")} {daily.target.toLocaleString()}</span>
            )}
          </div>
          {/* ── the season ──
              A ladder with no end date is a lifetime total. This one says
              which season it is, how long is left of it, and — for the first
              five matches — that the placements are still running. */}
          <div className="pvpseason">
            <b>{T("ซีซัน", "Season", "赛季")} {season.id}</b>
            <i>{T(`เหลืออีก ${seasonInfo.daysLeft} วัน`, `${seasonInfo.daysLeft} days left`, `剩余 ${seasonInfo.daysLeft} 天`)}</i>
            {season.placed < PLACEMENTS ? (
              <em className="pl">{T(`จัดอันดับ ${season.placed}/${PLACEMENTS} · แต้มคูณสอง`,
                `Placements ${season.placed}/${PLACEMENTS} · double points`,
                `定级赛 ${season.placed}/${PLACEMENTS} · 双倍积分`)}</em>
            ) : (
              <em>{T("จบซีซันแล้วได้ตราถาวร · แต้มเหลือ 60%",
                "Season end banks a permanent badge · points carry at 60%",
                "赛季结束获得永久徽章 · 积分保留 60%")}</em>
            )}
            {season.badges.length > 0 && (
              <span className="pvpseason-bd">
                {season.badges.slice(-6).map(b => {
                  const t = RANK_TIERS.find(x => x.key === b.tierKey) || RANK_TIERS[0];
                  return <u key={b.id} style={{ "--cc": t.c }} title={`S${b.id} · ${tr3(t, lang)}`}>S{b.id}</u>;
                })}
              </span>
            )}
          </div>
          <div className="pvpme">
            <div className="pvpme-b">
              <div className="pvpme-nm">{tr3(CHAR_MODELS.find(m => m.id === me) || {}, lang)}</div>
              <div className="pvpme-rank" style={{ "--cc": clsInfo.c }}>{T("แรงก์สกิล", "Skill rank", "技能等级")} {myRank}</div>
              <div className="pvpme-sk">
                {mySkills.map((s, i) => {
                  const ok = skillUnlocked(s.tier, myRank);
                  return (
                    <div key={i} className={`pvpsk${ok ? "" : " lock"}`}>
                      <span className="pvpsk-ic"><ItemArt art={s.art} sw={[ok ? clsInfo.c : "#9aa3b4", "#20263a"]} /></span>
                      <span className="pvpsk-b">
                        <b>{tr3(s.n, lang)} <i>{tr3(TIER_LABEL[s.tier], lang)}</i></b>
                        <span>{ok ? tr3(FX_TEXT[CLASS_FX[myCls][s.tier === "ultimate" ? "ult" : s.tier]], lang)
                          : T(`ปลดล็อกที่แรงก์ ${SKILL_UNLOCK[s.tier]}`, `Unlocks at rank ${SKILL_UNLOCK[s.tier]}`, `等级 ${SKILL_UNLOCK[s.tier]} 解锁`)}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
              {gearArchetypes.length > 0 && (
                <div className="pvpme-gear">
                  {gearArchetypes.map(a => <span key={a}>⚙ {tr3(ITEM_FX_LABEL[a], lang)}</span>)}
                </div>
              )}
              {/* the command list. Nothing about a special move should be
                  folklore — it is printed on the cabinet, so it is printed
                  here, and the fight itself shows what it read. */}
              <div className="pvpmoves">
                <b>{T("ท่าไม้ตาย", "Special Moves", "必杀技")} · {SPECIAL_COST} {T("เกจ", "gauge", "能量")}</b>
                {specialsOf(myCls).map(s => (
                  <span key={s.key}>
                    <em>{s.glyph}</em> + {s.act === "punch" ? T("ต่อย", "Punch", "拳") : s.act === "kick" ? T("เตะ", "Kick", "踢") : T("ยิง", "Fire", "射")}
                    <i>{tr3(s, lang)}</i>
                  </span>
                ))}
                <span>
                  <em>{T("ประชิด", "close", "贴身")}</em> + {T("ต่อยตอนเขาการ์ด", "Punch while they guard", "对方格挡时按拳")}
                  <i>{T("ทุ่ม — การ์ดกันไม่ได้", "Throw — beats blocking", "投技 — 无视格挡")}</i>
                </span>
              </div>
            </div>
          </div>

          <div className="pvpsec-h">{T("ชุดที่บันทึกไว้", "Loadout Presets", "预设装备")}</div>
          <div className="pvploadouts">
            {[0, 1, 2].map(i => {
              const rec = loadouts[i];
              return (
                <button key={i} className={`pvploadout${rec ? "" : " empty"}`} onClick={() => rec ? applyLoadoutSlot(i) : saveLoadoutSlot(i)}>
                  {rec ? (
                    <>
                      <b>{rec.name}</b>
                      <i>{T("แตะเพื่อสวมใส่", "Tap to equip", "点击装备")}</i>
                      <span className="pvploadout-x" onClick={e => { e.stopPropagation(); clearLoadoutSlot(i); }}>✕</span>
                    </>
                  ) : (
                    <><b>+</b><i>{T("บันทึกชุดปัจจุบัน", "Save current set", "保存当前套装")}</i></>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pvpsec-h">{T("วาลอร์", "Valor", "荣耀值")}<span className="pvpsec-n">{valor.toLocaleString()}</span></div>
          <div className="pvpcolorways">
            {COLORWAYS.map(cw => {
              const owned = ownedCw.includes(cw.key);
              const on = colorwayKey === cw.key;
              return (
                <button key={cw.key} className={`pvpcw${on ? " on" : ""}${!owned && valor < cw.cost ? " lock" : ""}`}
                  style={{ "--g": cw.glow, "--a": cw.accent }} onClick={() => pickColorway(cw)}>
                  <span className="pvpcw-sw" />
                  <b>{tr3(cw, lang)}</b>
                  <i>{owned ? (on ? T("ใช้อยู่", "Equipped", "使用中") : T("แตะเพื่อใช้", "Tap to wear", "点击佩戴")) : `⚔ ${cw.cost}`}</i>
                </button>
              );
            })}
          </div>

          {/* ── the trials ──
              Everything the fight can do, listed by name. This is the only
              place a player finds out that throwing a guarding opponent, or
              cornering one, is a thing the game has an opinion about. */}
          <div className="pvpsec-h">
            {T("บททดสอบ", "Combo Trials", "连段试炼")}
            <span className="pvpsec-n">{trialsDone.length}/{TRIALS.length}</span>
            <button type="button" className="pvpsec-t" onClick={() => setShowTrials(v => !v)}>
              {showTrials ? T("ซ่อน", "Hide", "收起") : T("ดู", "Show", "展开")}
            </button>
          </div>
          {showTrials && (
            <div className="pvptrials">
              {TRIALS.map((t, i) => {
                const done = trialsDone.includes(t.key);
                return (
                  <div key={t.key} className={`pvptrial${done ? " on" : ""}`}>
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <i>{tr3(t, lang)}</i>
                    <span>{done ? "✓" : `⚔ ${t.v}`}</span>
                  </div>
                );
              })}
            </div>
          )}

          </>)}
        </div>
      </div>
    );
  }

  /* ── gauntlet summary ── */
  if (phase === "result" && gauntletSummary) {
    const gs = gauntletSummary;
    return (
      <div className="pvppage x3">
        <div className="pvphdr">
          <button className="stgback" onClick={() => { setGauntletSummary(null); setPhase("lobby"); }} aria-label="back">←</button>
          <span className="pvphdr-t">{gs.complete ? "🏆 " + T("พิชิตครบ 10 ด่าน!", "GAUNTLET CLEARED!", "十关制霸！") : T("จบเกาน์ท์เล็ต", "Gauntlet Over", "远征结束")}</span>
        </div>
        <div className="pvpbody">
          <div className={`pvpres ${gs.complete ? "win" : ""}`}>
            <div className="pvpres-score">{gs.cleared.length}/{BOT_TIERS.length}</div>
            <div className="pvpres-sub">
              {T("ด่านที่ผ่าน", "Tiers cleared", "已通过关卡")}: {gs.cleared.length ? gs.cleared.map(k => tr3(BOT_TIERS.find(t => t.key === k) || {}, lang)).join(" → ") : "—"}
            </div>
            {powerSheet && <PowerSheet lang={lang} need={powerSheet.need} onClose={()=>setPowerSheet(null)}/>}
            {!gs.complete && <button className="pvpghost" onClick={()=>{
              if(blockedFight()) return;
              setGauntletSummary(null); setPracticeMode(true);
              startFight("bot",BOT_TIERS[gs.cleared.length],T("ซ้อมแก้มือ","Practice","练习"));
            }}>{T("ซ้อมด่านที่แพ้ · ไม่คิดอันดับ","Retry unranked","练习本关")}</button>}
            {gs.complete && <div className="pvpres-flawless">🏆 {T("รวมโบนัสพิชิตครบแล้ว", "Full-clear bonus included", "已包含全通奖励")}</div>}
            <div className="pvpres-rew">
              <span>🪙 {gs.totals.coins}</span>
              <span>✦ {gs.totals.xp}</span>
              <span style={{ color: clsInfo.c }}>SP +{gs.totals.sp}</span>
            </div>
            {gs.spGained && gs.spGained.rankedUp && <div className="pvpres-rank" style={{ "--cc": clsInfo.c }}>⬆ {tr3(clsInfo, lang)} {T("แรงก์", "rank", "等级")} {gs.spGained.rank}</div>}
          </div>
          <div className="pvpres-btns">
            <button className="pvpghost" onClick={() => { setGauntletSummary(null); setPhase("lobby"); }}>{T("กลับสนาม", "Back to arena", "返回竞技场")}</button>
            <button className="pvpghost" onClick={() => { setGauntletSummary(null); startGauntlet(); }}>{T("ลองอีกครั้ง", "Try again", "再试一次")}</button>
          </div>
        </div>
      </div>
    );
  }

  /* ── result ── */
  if (phase === "result" && result) {
    const g = result.spGained;
    const flawlessMul = (result.win && result.flawless) ? 1.4 : 1;
    return (
      <div className="pvppage x3">
        {powerSheet && <PowerSheet lang={lang} need={powerSheet.need} onClose={() => setPowerSheet(null)} />}
        <div className="pvphdr">
          <button className="stgback" onClick={() => setPhase("lobby")} aria-label="back">←</button>
          <span className="pvphdr-t">{result.win ? "🏆 " + T("ชนะ!", "Victory!", "胜利！") : T("แพ้", "Defeat", "落败")}</span>
        </div>
        <div className="pvpbody">
          <div className={`pvpres ${result.win ? "win" : "lose"}`}>
            <div className="pvpres-stage">
              {squadUsed === "pet" && petNow ? (
                <span className={`pvpres-pet${result.win ? " win" : ""}`}>
                  <PetArt species={petNow.species} level={petLevel(petNow.bond).lv} mood={result.win ? 100 : 30} />
                </span>
              ) : (
                <CyberAvatar model={me} yaw={0} pose={result.win ? "win" : "down"} {...colorway} />
              )}
            </div>
            <div className="pvpres-score">{result.score}</div>
            <PersonalBest lang={lang} learner={learner} track={"arena:"+result.oppKind+":"+result.tier?.key+":"+(result.practice?"practice":"match")} score={result.score}/>
            {(result.practice || result.timedGuards>0) && <div className="pvpres-sub">🛡 {T("กันตรงจังหวะ","Perfect blocks","完美格挡")} ×{result.timedGuards}</div>}
            {result.win && CLASS_WIN_LINES[myCls] && (
              <div className="pvpres-line">"{tr3(myRank >= 6 ? CLASS_WIN_LINES[myCls].ult : CLASS_WIN_LINES[myCls].line, lang)}"</div>
            )}
            {result.suggest != null && <button className="pvpghost" onClick={()=>{
              pickTier(result.suggest); setPhase("lobby");
            }}>{result.easier ? T("แพ้ติดกัน 2 รอบ · ลองระดับ","Two losses · Try tier","连续失利 · 尝试等级") : T("แม่นเกิน 85% สองรอบ · ลองระดับ","Over 85% twice · Try tier","连续两轮超过85% · 尝试等级")} {result.suggest+1}</button>}
            {result.rounds && (
              <div className="pvpres-rounds">
                <span className={result.rounds.me > result.rounds.op ? "on" : ""}>{result.rounds.me}</span>
                <em>{T("ยก", "ROUNDS", "回合")}</em>
                <span className={result.rounds.op > result.rounds.me ? "on" : ""}>{result.rounds.op}</span>
              </div>
            )}
            <div className="pvpres-sub">
              {T("ตอบถูก", "Correct", "答对")} {result.correct}/{result.asked} ·
              {" "}{T("คอมโบสูงสุด", "Best hits", "最高连击")} {result.bestCombo} ·
              {" "}HP {Math.max(0, Math.round(result.myHp))}
            </div>
            {result.practice && (
              <div className="pvpres-flawless">🎓 {T("โหมดซ้อม — ไม่มีรางวัล", "Practice mode — no rewards", "陪练模式 — 无奖励")}</div>
            )}
            {onPracticeWeakness && (
              <button type="button" className="pvpres-practice" onClick={onPracticeWeakness}>
                ♫ {T("เควสดนตรีต่อไป","Next music quest","下一个音乐任务")} · {questTitle} →
              </button>
            )}
            {result.flawless && (
              <div className="pvpres-flawless">✨ {T("ไร้ที่ติ — ตอบถูกครบทุกข้อ", "FLAWLESS — every question right", "完美无瑕 — 全部答对")}</div>
            )}
            {result.weeklyWin && (
              <div className="pvpres-flawless">👑 {T("แชมป์บอสประจำสัปดาห์!", "Weekly Boss defeated!", "本周首领已击败！")}</div>
            )}
            {result.rivalMatch && (
              <div className="pvpres-flawless">😤 {result.win ? T(`ชนะ ${rival.name}!`, `Beat ${rival.name}!`, `击败了 ${rival.name}！`) : T(`แพ้ ${rival.name}`, `Lost to ${rival.name}`, `败给了 ${rival.name}`)}</div>
            )}
            {result.newDailyBest && (
              <div className="pvpres-flawless">🎯 {T("สถิติสูงสุดของวันนี้ครั้งใหม่!", "New daily best!", "今日最高分！")}</div>
            )}
            {!result.practice && (
              <div className="pvpres-rew">
                <span>🪙 {Math.round((result.win ? result.tier.coins : Math.round(result.tier.coins * .25)) * flawlessMul)}</span>
                <span>✦ {Math.round((result.win ? result.tier.xp : Math.round(result.tier.xp * .3)) * flawlessMul)}</span>
                <span style={{ color: clsInfo.c }}>SP +{Math.round((result.win ? result.tier.sp : Math.round(result.tier.sp * .35)) * flawlessMul)}</span>
              </div>
            )}
            {g && g.rankedUp && <div className="pvpres-rank" style={{ "--cc": clsInfo.c }}>⬆ {tr3(clsInfo, lang)} {T("แรงก์", "rank", "等级")} {g.rank}</div>}
            {result.newGhost && (
              <div className="pvpres-flawless">👤 {T("บันทึกเป็นเงาตัวใหม่แล้ว", "Saved as your new ghost", "已保存为新的幽灵")}</div>
            )}
            {result.placing && (
              <div className="pvpres-flawless">🎖 {T("แมตช์จัดอันดับ — แต้มคูณสอง", "Placement match — double points", "定级赛 — 双倍积分")}</div>
            )}
          </div>

          {/* ── what the three objectives asked for, and how it went ── */}
          {!result.practice && result.objectives && result.objectives.length > 0 && (
            <div className="pvpobjres">
              <b>{T("ภารกิจแมตช์นี้", "Match objectives", "本场任务")}</b>
              {result.objectives.map(o => (
                <div key={o.key} className={`pvpobj${o.done ? " on" : ""}`}>
                  <span>{o.done ? "✓" : "○"}</span>
                  <i>{tr3(o, lang)}</i>
                  <em>⚔ {o.v}</em>
                </div>
              ))}
            </div>
          )}
          {/* trials clear once, ever, so they are worth calling out loudly */}
          {!result.practice && result.trialsCleared && result.trialsCleared.length > 0 && (
            <div className="pvpobjres trial">
              <b>🎯 {T("ผ่านบททดสอบใหม่!", "New trials cleared!", "新试炼达成！")}</b>
              {result.trialsCleared.map(t => (
                <div key={t.key} className="pvpobj on">
                  <span>✓</span><i>{tr3(t, lang)}</i><em>⚔ {t.v}</em>
                </div>
              ))}
            </div>
          )}
          {!result.practice && result.valorGain > 0 && (
            <div className="pvpvalorgain">⚔ +{result.valorGain} {T("วาเลอร์", "Valor", "勇气值")}</div>
          )}

          {oppKind === "player" && pendingFriend && !pendingFriend.duel && (
            <button className="pvpbig" onClick={() => { if (onChallenge) onChallenge(pendingFriend, result.score); setPhase("lobby"); }}>
              {T("ส่งคะแนนไปท้า", "Send this score as a challenge", "发送分数发起挑战")} {oppName} →
            </button>
          )}
          {oppKind === "player" && pendingFriend && pendingFriend.duel && (
            <button className="pvpbig" onClick={() => { if (onRespondDuel) onRespondDuel(pendingFriend.duel, result.score); setPhase("lobby"); }}>
              {T("ส่งคะแนนตอบกลับ", "Submit your score", "提交你的分数")} →
            </button>
          )}
          <div className="pvpres-btns">
            <button className="pvpghost" onClick={() => setPhase("lobby")}>{T("กลับสนาม", "Back to arena", "返回竞技场")}</button>
            <button className="pvpghost" onClick={() => { if (!enterGame(POWER_COST.fight, adminTier)) { setPowerSheet({ need: POWER_COST.fight }); return; } enterFs(); setPracticeMode(!!result.practice); setPhase("fight"); }}>{T("สู้อีกครั้ง", "Rematch", "再战")}</button>
          </div>
          {onShare && (
            <button className="pvpghost pvpshare" onClick={() => onShare(result)}>📤 {T("แชร์ผลการต่อสู้", "Share this fight", "分享战绩")}</button>
          )}
        </div>
      </div>
    );
  }

  /* ── fight ── */
  return (
    <>
    {rest && <NoteBreak lang={lang} onResume={()=>setRest(false)} onExit={()=>{setRest(false); setGauntlet(null); setPracticeMode(false); setIsGhost(false); setIsRival(false); setIsWeekly(false); setPhase("lobby");}}/>}
    <ArenaFight resting={rest}
      key={`${oppKind}-${tier.key}-${phase}-${gauntlet ? "g" + gauntlet.ix : "x"}`}
      lang={lang} me={me} gear={gear} myRank={myRank} tier={tier} sp={sp} squad={squadUsed}
      initHpFrac={gauntlet ? gauntlet.hpFrac : 1} colorway={colorway} practice={practiceMode}
      objectives={objectives}
      oppKind={oppKind} oppName={oppName} onDone={finish} onBack={() => setPhase("lobby")} playUi={playUi}
    /></>
  );
});

/* ── the fight ──
   The question used to gate every single action: nothing happened until you
   answered, which made a duel feel like a worksheet with robots drawn on it.
   It is the other way round now. You FIGHT — tap to strike, hold to guard, in
   real time — and a question arrives every fifteen seconds as an interruption,
   at a point where you are already invested in the round. Answering right buys
   an overdrive; answering wrong takes a flat 30% off your bar. The music
   knowledge still decides duels, it just stops standing between the player and
   the game. */
const ASK_EVERY = QUESTION_SECONDS * 1000;
// Allow all three 55-second rounds to finish even with the shorter interval.
const ASK_ROUNDS = 10;
const WAVES = Array.from({ length: ASK_ROUNDS }, () => ASK_EVERY);
const GUARD_MS = 900, GUARD_CD = 2400;
/* The old fixed attack cadence, kept only as the shape of each tier's
   pressure — BOT_BRAIN below is what actually drives the bot now. */

/* ══════════════════════ the fighting game underneath ══════════════════════

   What the arena was missing was not more numbers — it was the grammar every
   fighting game is built out of. A hit had no weight and no consequence; the
   bot was a metronome that dealt damage on a timer whether or not it was
   anywhere near you; and a fight was one long bar rather than rounds. All
   three are why it read as a tapping toy instead of a fight.

   So: three rounds, first to two. Every attack now has STARTUP (the wind-up
   you can see and react to), ACTIVE (the instant it can actually land, and
   only if the range is real) and RECOVERY (the window where whiffing gets
   you punished). Getting hit costs you HITSTUN — a beat where you cannot
   act — and pushes you back, so spacing means something. Hitting somebody
   during their own startup is a COUNTER-HIT and pays extra. Enough hits in a
   row and they are DIZZY and yours for two seconds.

   The bot fights by the same rules the player does. It walks itself into
   range, telegraphs, blocks when it reads an attack coming, and eats a punish
   when it whiffs. Which tier you picked decides how good it is at all four. */
const ROUNDS_TO_WIN = 2, MAX_ROUNDS = 3;
const HITSTUN_MS = 250, KNOCKBACK = 0.032;
const COUNTER_MUL = 1.6;
const STUN_HITS = 6, STUN_WINDOW = 2600, STUN_MS = 2000;
const THROW_RANGE = 0.2, THROW_CD = 2000, THROW_DMG = 3.6;
const MOTION_WINDOW = 720;        // how long a direction stays live in the buffer
const SPECIAL_COST = 18;          // gauge per special move
const ROUND_INTRO_MS = 1150, FIGHT_CALL_MS = 800, ROUND_END_MS = 1700;
// a round has a clock, the way every cabinet round does, and running it out
// hands the round to whoever is further ahead rather than stalling forever.
// Sixty seconds rather than forty-five, because the pools below are half
// again as deep and a fight that is decided by the bell is not a fight.
const ROUND_TIME = 55000;

/* ── how much fight is in a fighter ──
   The pools were shallow enough that a round could be over in three good
   exchanges, which is why the whole ladder read as "tap fast, win" — there
   was never room to lose an exchange and come back from it. Half again as
   deep, on both sides, so a round is an argument rather than a race. Every
   damage constant in the file is set against this number. */
const HP_POOL = 7.5;

/* ══════════ round two: the rules a cabinet has and this did not ══════════

   HITSTOP. The frame a blow connects is the frame the whole world holds
   still. It is the cheapest thing in the genre and the most felt — players
   cannot name it, but they can tell instantly when it is missing. Heavier
   moves hold longer.

   THE CORNER. X_MIN/X_MAX used to be nothing but a clamp on a number. Your
   back against the wall is now the worst place to be: you cannot give ground,
   and everything hurts more. It is the one spatial idea that makes walking
   forward a threat instead of a way to get in range.

   THE GUARD METER. Guard already cost a little chip damage, but it never ran
   out, so holding it was free in every way that mattered. It is a resource
   now: block too much and it breaks, and a broken guard leaves you staggered.

   THE STAGGER. A wrong answer used to remove a flat 30% of the pool and end
   there — a tax, paid and forgotten. It now leaves you STAGGERED: no guard,
   half again the damage, three seconds. It is the same severity delivered as
   something you have to survive rather than something you simply absorb. */
const HITSTOP = { punch: 60, kick: 80, fire: 45, rocket: 110, throw: 90, ult: 130 };
/* ── the shot clock ──
   The quiz used to be untimed, which sounds kind and is not: an untimed
   question in the middle of a fight is a fight that stops. Four seconds is
   enough to know an interval and not enough to work it out on your fingers,
   which is exactly the line between recall and arithmetic. */
/* ── no clock on a question ──
   The shot clock was four seconds, and running it out counted as a wrong
   answer. It made the quiz a reflex test on top of a knowledge test, and the
   two are not the same skill — the fight is already the reflex half. Answering
   FAST still pays (see FAST_MS / QUICK_MS below), it just no longer punishes
   anyone for thinking. The same goes for the super's own question. */
/* How long the standby card holds its own button before it can be pressed.
   Long enough that a finger still hammering the attack pad cannot carry
   straight through it, short enough that nobody waits for it. */
const STANDBY_ARM = 900;
const ULTQ_ARM = 500;
/* Answering fast is worth more than answering slowly. Under a second and a
   half the gauge fills outright and the next special is free — the reward
   for actually KNOWING it rather than reasoning to it in time. */
const FAST_MS = 1500, QUICK_MS = 3000;
/* One octave, drawn the way a piano is. A learner picks a KEY, not a spelling
   — F# and Gb are the same key under the hand, and judging the answer by
   pitch is both the musically honest rule and the only one a keyboard can
   express. */
const KEYS = [
  { n: "C", b: false }, { n: "C#", b: true }, { n: "D", b: false }, { n: "D#", b: true },
  { n: "E", b: false }, { n: "F", b: false }, { n: "F#", b: true }, { n: "G", b: false },
  { n: "G#", b: true }, { n: "A", b: false }, { n: "A#", b: true }, { n: "B", b: false },
];
const FLAT_OF = { "C#": "D♭", "D#": "E♭", "F#": "G♭", "G#": "A♭", "A#": "B♭" };
// the three question kinds whose answer is a note you can physically play
const PLAYABLE = { iv: 1, degree: 1, scale: 1, build: 1 };
const CORNER_ZONE = 0.055, CORNER_DMG = 1.15;
const SK_CD_ACTIVE = 5000, SK_CD_ULT = 12000;
const GUARD_MAX = 100, GUARD_HIT_COST = 24, GUARD_REGEN = 8;   // regen per second
const STAGGER_MS = 3000, STAGGER_DMG = 1.5;
// the immediate sting of a wrong answer; the stagger that follows is the
// real price, and unlike a flat 30% it is one a good player can play through
const WRONG_CHIP = 0.08;

/* Every button now costs time as well as cooldown: a short wind-up before it
   can land, and a longer tail where you are committed and punishable. The
   rocket is the extreme of both — the biggest hit in the game, and the one
   that gets you counter-hit if you throw it out at nothing. */
// the Friends tab is parked (owner, 2026-10-10); flip to true to bring it and its code back
const PVP_FRIENDS_TAB = false;
const STRIKE_VAR = { punch: ["attack", "jab", "hook", "upper"], kick: ["kick", "front", "round", "sweep"],
  // what a carried blade and an animal's own weapons do (weights: a plain default, tilted per robot below)
  slash: ["attack", "jab", "hook"], cleave: ["kick", "upper", "round"], bite: ["attack", "jab", "upper"], claw: ["kick", "front", "sweep"] };
const idHash = (str) => String(str || "x").split("").reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 17) >>> 0;
// weights in the order above, per class
const STRIKE_W = {
  striker:   { punch: [2, 1, 4, 2], kick: [2, 1, 3, 1] },
  bulwark:   { punch: [3, 1, 2, 1], kick: [1, 4, 1, 1] },
  ghost:     { punch: [1, 4, 1, 2], kick: [1, 2, 2, 4] },
  tactician: { punch: [2, 3, 1, 1], kick: [2, 3, 1, 1] },
  engineer:  { punch: [3, 2, 2, 1], kick: [2, 3, 1, 2] },
  herald:    { punch: [1, 2, 2, 3], kick: [2, 1, 4, 1] },
  virtuoso:  { punch: [1, 2, 3, 3], kick: [1, 1, 4, 3] },
};
const FRAMES = {
  saber: { startup: saberMs(185), recover: saberMs(320) },
  punch:  { startup: 70,  recover: 150 },
  kick:   { startup: 130, recover: 250 },
  fire:   { startup: 60,  recover: 120 },
  rocket: { startup: 230, recover: 460 },
  throw:  { startup: 90,  recover: 300 },
  dash:   { startup: 140, recover: 320 },
  rise:   { startup: 100, recover: 380 },
  blast:  { startup: 180, recover: 300 },
};

/* ── how it plays, as opposed to how well ──
   The ten tiers are a difficulty dial: the same fighter, faster. That is why
   the fifth bot and the eighth bot felt like one opponent at two speeds.
   Style is the other axis. It does not change how GOOD the bot is at all —
   only what it wants: where it would rather stand, which of the four buttons
   it reaches for, whether it would rather block you or grab you. Ten tiers
   times five styles is fifty fights out of the same brain.

   `gap` is the distance it tries to hold. `wPunch/wKick/wFire` are how it
   picks a move once it commits. `poke` is how willing it is to throw
   something out from range, `grab` how readily it goes for a throw, and
   aggro/block/jump scale the tier's own numbers rather than replacing them. */
const BOT_STYLE = {
  rushdown:  { th: "สายบุก",      en: "Rushdown",  zh: "压制型",
    aggro: 1.28, block: 0.55, jump: 1.6, gap: 0.20, wPunch: .50, wKick: .38, heavy: .04, poke: .04, grab: .10 },
  zoner:     { th: "สายยิงไกล",   en: "Zoner",     zh: "远程型",
    aggro: 0.80, block: 1.00, jump: 0.5, gap: 0.60, wPunch: .12, wKick: .18, heavy: .13, poke: .42, grab: .02 },
  grappler:  { th: "สายจับทุ่ม",  en: "Grappler",  zh: "投技型",
    aggro: 1.10, block: 0.80, jump: 0.7, gap: 0.17, wPunch: .55, wKick: .40, heavy: .05, poke: .02, grab: .34 },
  turtle:    { th: "สายตั้งรับ",  en: "Turtle",    zh: "防守型",
    aggro: 0.62, block: 1.75, jump: 0.4, gap: 0.33, wPunch: .34, wKick: .50, heavy: .10, poke: .08, grab: .12 },
  trickster: { th: "สายหลอก",     en: "Trickster", zh: "欺诈型",
    aggro: 1.00, block: 1.20, jump: 1.9, gap: 0.40, wPunch: .34, wKick: .28, heavy: .09, poke: .22, grab: .16 },
};
const BOT_STYLE_ORDER = ["rushdown", "zoner", "grappler", "turtle", "trickster"];
/** Stable for a named opponent (a rival is always the same fighter), rolled
    fresh for an anonymous bot (so the same tier twice is two fights). */
function styleFor(seedStr) {
  let h = 0;
  for (let i = 0; i < String(seedStr).length; i++) h = (h * 31 + String(seedStr).charCodeAt(i)) >>> 0;
  return BOT_STYLE_ORDER[h % BOT_STYLE_ORDER.length];
}

/* ── the weekly boss's one broken rule ──
   A featured bot that is just a normal bot paying double was a reason to
   collect, not a reason to turn up. Each week it gets exactly ONE rule that
   nothing else in the game is allowed to have, so the week's question is
   "what is it doing this time" rather than "which tier is it". */
const BOSS_RULES = {
  armor:      { th: "เกราะ: หมัดแรกของทุกยกไม่สะเทือน", en: "ARMOR — shrugs off the first hit of every round", zh: "霸体 — 无视每回合第一击" },
  grip:       { th: "มือเหล็ก: ทุ่มแรงสองเท่า แต่แก้ทุ่มของคุณไม่ได้", en: "IRON GRIP — double throw damage, but it can never tech yours", zh: "铁腕 — 投技伤害翻倍，但无法受身" },
  feed:       { th: "ดูดพลัง: ตอบผิดเมื่อไหร่มันฟื้นเลือด", en: "FEEDER — it heals every time you answer wrong", zh: "汲取 — 你每答错一次它就回血" },
  relentless: { th: "ไม่ยั้ง: แทบไม่มีจังหวะพักฟื้นให้สวน", en: "RELENTLESS — almost no recovery to punish", zh: "无休 — 几乎没有硬直可反击" },
};
const BOSS_RULE_ORDER = ["armor", "grip", "feed", "relentless"];

/* How well the bot plays, per tier. `block` is how often it reads an incoming
   attack, `aggro` how willing it is to commit, and startup/recover are its own
   frames — a novice telegraphs for nearly half a second and stands in its
   recovery forever, a legend barely gives you a window at all. */
const BOT_BRAIN = {
  novice:   { startup: 430, recover: 640, block: .05, aggro: .34, jump: .02, throwEsc: .1 },
  rookie:   { startup: 390, recover: 580, block: .11, aggro: .42, jump: .03, throwEsc: .15 },
  cadet:    { startup: 355, recover: 530, block: .17, aggro: .48, jump: .05, throwEsc: .2 },
  veteran:  { startup: 320, recover: 480, block: .25, aggro: .55, jump: .07, throwEsc: .28 },
  ranger:   { startup: 295, recover: 435, block: .33, aggro: .62, jump: .09, throwEsc: .35 },
  ace:      { startup: 270, recover: 395, block: .41, aggro: .68, jump: .11, throwEsc: .42 },
  elite:    { startup: 248, recover: 355, block: .49, aggro: .74, jump: .13, throwEsc: .5 },
  warlord:  { startup: 228, recover: 318, block: .57, aggro: .80, jump: .15, throwEsc: .57 },
  overlord: { startup: 208, recover: 284, block: .65, aggro: .86, jump: .17, throwEsc: .64 },
  legend:   { startup: 188, recover: 252, block: .73, aggro: .92, jump: .20, throwEsc: .72 },
};

/* Three motions, three buttons. Nothing here is a secret: the lobby lists
   them and the input display shows what the game just read, the way a
   training mode does, so learning them is practice rather than folklore. */
/* ── the moves, per class ──
   All seven classes used to share these three, which meant choosing a class
   changed the colour of your robot and the numbers on your stat line and
   nothing about how you actually fought. The three MOTIONS stay the same for
   everyone on purpose — ▶▶, ◀▶ and ◀◀ is the whole grammar, and relearning
   it per class would be hostile — but what comes out of them is now the
   class's own, with a small mechanical rider that matches what the class is
   supposed to be for. A Bulwark's specials give it its guard back. A Ghost's
   put it somewhere else. A Virtuoso's get better the longer the combo runs.

   `fx` riders: push (extra knockback) · heal · guardFill · gauge (refund) ·
   teleport (cross up behind them) · multi (hit count) · comboScale. */
const MOTION_SLOTS = [
  { act: "punch", motion: [1, 1],   glyph: "▶▶" },
  { act: "kick",  motion: [-1, 1],  glyph: "◀▶" },
  { act: "fire",  motion: [-1, -1], glyph: "◀◀" },
];
const CLASS_SPECIAL_DEFS = {
  striker: [
    { key: "dash",   dmg: 3.6, move: "punch",  th: "หมัดพุ่ง",     en: "Dash Fist",      zh: "冲拳" },
    { key: "rise",   dmg: 4.0, move: "kick",   th: "เตะทะยาน",    en: "Rising Kick",    zh: "升龙踢" },
    { key: "blast",  dmg: 3.2, move: "laser",  th: "ลำแสงอัด",    en: "Charge Blast",   zh: "蓄力波" },
  ],
  bulwark: [
    { key: "dash",   dmg: 3.0, move: "punch",  fx: { guardFill: 45 },  th: "หมัดสมอ",      en: "Anchor Fist",    zh: "定锚拳" },
    { key: "rise",   dmg: 3.4, move: "kick",   fx: { stun: 2 },        th: "กระแทกโล่",    en: "Shield Bash",    zh: "盾击" },
    { key: "blast",  dmg: 2.8, move: "laser",  fx: { push: 0.14 },     th: "คลื่นผลัก",    en: "Bulwark Wave",   zh: "壁垒波" },
  ],
  ghost: [
    { key: "dash",   dmg: 3.2, move: "punch",  fx: { teleport: 1 },    th: "ก้าวเงา",      en: "Phantom Step",   zh: "幻影步" },
    { key: "rise",   dmg: 3.8, move: "kick",   th: "ฉีกเงา",       en: "Shadow Rip",     zh: "影裂" },
    { key: "blast",  dmg: 3.0, move: "laser",  fx: { pierce: 1 },      th: "หอกสุญญากาศ",  en: "Void Lance",     zh: "虚空枪" },
  ],
  virtuoso: [
    { key: "dash",   dmg: 2.6, move: "punch",  fx: { comboScale: 0.22 }, th: "หมัดไต่เสียง", en: "Crescendo Fist", zh: "渐强拳" },
    { key: "rise",   dmg: 3.6, move: "kick",   th: "เตะโน้ตประดับ", en: "Grace Note Kick", zh: "装饰音踢" },
    { key: "blast",  dmg: 3.0, move: "laser",  fx: { gauge: 14 },      th: "ลำแสงกำทอน",   en: "Resonance Beam", zh: "共鸣波" },
  ],
  engineer: [
    { key: "dash",   dmg: 3.5, move: "punch",  th: "หมัดลูกสูบ",    en: "Piston Drive",   zh: "活塞冲" },
    { key: "rise",   dmg: 3.7, move: "kick",   th: "เตะเซอร์โว",    en: "Servo Kick",     zh: "伺服踢" },
    { key: "blast",  dmg: 1.4, move: "laser",  fx: { multi: 3 },       th: "ป้อมยิงรัว",    en: "Turret Volley",  zh: "炮塔连射" },
  ],
  herald: [
    { key: "dash",   dmg: 3.4, move: "punch",  fx: { heal: 0.05 },     th: "หมัดประกาศ",   en: "Fanfare Fist",   zh: "号角拳" },
    { key: "rise",   dmg: 4.0, move: "kick",   th: "เตะทะยานฟ้า",   en: "Ascend Kick",    zh: "升天踢" },
    { key: "blast",  dmg: 3.0, move: "laser",  fx: { guardFill: 30 },  th: "ลำแสงบทเพลง",  en: "Hymn Blast",     zh: "圣歌波" },
  ],
  tactician: [
    { key: "dash",   dmg: 3.3, move: "punch",  fx: { readCounter: 1 }, th: "หมัดอ่านเกม",  en: "Read Punch",     zh: "读招拳" },
    { key: "rise",   dmg: 3.6, move: "kick",   th: "เตะเปลี่ยนมุม",  en: "Pivot Kick",     zh: "转身踢" },
    { key: "blast",  dmg: 3.1, move: "laser",  fx: { cull: 2 },        th: "ลำแสงพยากรณ์", en: "Predict Beam",   zh: "预判波" },
  ],
};
/** The three motions, filled in with one class's moves. */
function specialsOf(clsKey) {
  const defs = CLASS_SPECIAL_DEFS[clsKey] || CLASS_SPECIAL_DEFS.striker;
  return MOTION_SLOTS.map((slot, i) => ({ ...slot, ...defs[i], fx: defs[i].fx || {} }));
}

/* ── the bot's own moveset ──
   Until now every special move in the game belonged to the player: the bot
   had four buttons and the player had four buttons plus three specials plus
   an ultimate, which is most of why the top of the ladder felt like a slow
   novice. These are the bot's. They telegraph for half again as long as a
   normal attack — they are supposed to be blockable — but they hurt, and at
   the top tiers they come out often enough that "just walk in and swing" is
   no longer a plan. Shape-compatible with ACT so the landing code does not
   have to care which kind of attack it just resolved. */
const BOT_SPECIALS = [
  { key: "bslam",  dmg: 3.4, range: 0.38, move: "punch",   th: "ทุบพื้น",     en: "Ground Slam",  zh: "震地击" },
  { key: "bsweep", dmg: 3.0, range: 0.42, move: "kick",    th: "กวาดขา",     en: "Wide Sweep",   zh: "横扫腿" },
  { key: "bbeam",  dmg: 2.8, range: 9,    move: "laser",   th: "ลำแสงเจาะ",  en: "Pierce Beam",  zh: "穿透光束" },
  { key: "bdive",  dmg: 3.8, range: 0.34, move: "kick",    th: "พุ่งทะลวง",  en: "Dive Rush",    zh: "突进踢" },
];
const BOT_SP_CD = 5200;          // between specials
const BOT_SP_CHANCE = 0.26;      // when in range, off cooldown
const BOT_CHAIN_CHANCE = 0.42;   // "chain" tier: a second hit off the first
const BOT_SUPER_AT = 100;        // the bot's own gauge
const BOT_WAKEUP_MS = 380;       // "wakeup" tier: armor coming out of hitstun

/* ── comeback, tutorial, sudden death ──
   Three small rules that used to make a losing fight feel like a foregone
   conclusion: no reason to keep tapping once you were behind, no one ever
   explained the guard button existed, and a close fight at the final bell was
   decided silently by a percentage instead of one last exchange. */
const COMEBACK_HP = 0.25, COMEBACK_DMG = 1.20, COMEBACK_GAUGE = 1.30;
const SUDDEN_DEATH_MARGIN = 0.08, SUDDEN_DEATH_DMG = 2, SUDDEN_DEATH_TIMEOUT = 10000;
const TUT_KEY = "tg_pvp_tut_seen";

/* ── the moveset ──
   Once the robots can walk, the buttons have to mean different things or the
   stick is decoration. A punch hits hardest and only lands in close; the
   blaster reaches but hits softest; the rocket reaches and hurts, and makes
   you wait for it. Jumping lifts you over anything on the ground, which is
   the only answer to a bot that is faster than you. */
/* ── full screen ──
   A phone browser spends a third of the display on its own chrome, and in a
   fight that is exactly the third the arena wanted. Going fullscreen also
   earns the right to ASK for landscape on Android, which is the orientation
   this stage was laid out for. iPhone Safari supports neither on a div, so
   the button is not offered there at all rather than being a control that
   quietly does nothing. */
const FS_OK = typeof document !== "undefined" && !!(
  document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
function fsOn() {
  if (typeof document === "undefined") return false;
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
async function toggleFs() {
  try {
    if (fsOn()) {
      try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    const el = document.documentElement;
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: "hide" });
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    // best effort: a phone that cannot lock just stays in whatever it is in
    try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock("landscape"); } catch (e) {}
  } catch (e) {}
}
/** Leaving PvP puts the phone back the way it was: orientation unlocked (so it follows the
    hand again, portrait in the app) and out of full screen (owner, 2026-10-10). */
export function exitFsAndUnlock() {
  if ((window as any).__pvpLobbyFs) return;   // the Games lobby is still on screen: stay full screen and landscape
  // snap back to portrait, then let go so the phone follows the hand again
  try {
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("portrait").then(() => setTimeout(() => { try { screen.orientation.unlock(); } catch (e) {} }, 700), () => { try { screen.orientation.unlock(); } catch (e) {} });
    } else if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
  } catch (e) {}
  try {
    if (fsOn()) {
      const r = document.exitFullscreen ? document.exitFullscreen() : (document.webkitExitFullscreen && document.webkitExitFullscreen());
      if (r && r.catch) r.catch(() => {});
    }
  } catch (e) {}
}
/** Starting a fight puts the screen in full screen and landscape by itself (owner,
    2026-10-10). Only ever enters, never exits, and only from inside a tap — the
    browser refuses it anywhere else, and a refusal is silent. */
export function enterFs() {
  try {
    if (fsOn()) return;
    const el = document.documentElement;
    const r = el.requestFullscreen ? el.requestFullscreen({ navigationUI: "hide" }) : (el.webkitRequestFullscreen && el.webkitRequestFullscreen());
    const lock = () => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {}); } catch (e) {} };
    if (r && r.then) r.then(lock, () => {}); else lock();
  } catch (e) {}
}
/** The button, plus the state that keeps its icon honest when the user leaves
    fullscreen with Escape or a system gesture instead of the button. */
function useFs() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!FS_OK) return undefined;
    const sync = () => setOn(fsOn());
    sync();
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);
  return on;
}

const ACT = {
  saber: { cd: saberMs(1250), dmg: 2.25, range: .39, move: "slash", sfx:"hit" },
  missile: { cd: 4600, dmg: 3.2, range: 9, move: "grenade", sfx: "lob", frame:"rocket" },
  punch:  { cd: 400,  dmg: 1.55, range: 0.27, move: "punch",   sfx: "hit" },
  /* a kick is slower than a punch and reaches a little further, and it hits
     harder for it — the trade every fighting game makes between the two */
  kick:   { cd: 620,  dmg: 2.35, range: 0.34, move: "kick",    sfx: "kick" },
  fire:   { cd: 330,  dmg: 0.72, range: 9,    move: "blaster", sfx: "shot" },
  rocket: { cd: 3400, dmg: 3.2,  range: 9,    move: "grenade", sfx: "lob" },
};
const JUMP_MS = 760, JUMP_CD = 1150;
const WALK = 0.42;                             // stage-widths per second
const X_MIN = 0.08, X_MAX = 0.92, GAP_MIN = 0.16;

// two full-body SVGs re-rendering on every HP tick would be the whole frame
// budget; they only actually change when a pose or an angle does
const Bot = memo(CyberAvatar);

const ArenaFight = memo(function ArenaFight({ resting, lang, me, gear: gearIn, myRank: myRankIn, tier, oppKind, oppName, onDone, onBack, playUi, initHpFrac = 1, sp = null, colorway = null, practice = false, objectives = [], squad = "both" }) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  /* the PvP graphics level (pvp-gfx.ts, the gear in the header) turns into the
     switches this fight runs on; a change applies live, with the clock held
     while the card is open */
  const gfx = useGfx();
  const gfxPlan = useMemo(() => resolveGfx(gfx), [gfx]);
  const LITE_FIGHT = gfxPlan.liteFight;
  const PICS = LITE_FIGHT && FIGURES_OK;
  const restRef = useRef(false); restRef.current = resting;
  const gfxHoldRef = useRef(false);                  // true while the graphics card is open: the fight's clock and the bot stand still
  /* ── who is fighting ──
     squad: "bot" the robot alone (no pet at all) · "pet" the pet alone, in the
     robot's place · "both" the robot with the pet at its heel. Read once at
     the start, like everything else a fight is decided on. A "pet" squad with
     no pet to send falls back to the robot. */
  const petPic = useRef(squad === "bot" ? null : readPet()).current;
  const petSpec = petPic ? petById(petPic.species) : null;
  const petOnly = squad === "pet" && !!petSpec;
  const gear = petOnly ? [] : gearIn;           // a pet fights with what it is, not with robot gear
  const myCls = petOnly ? (PET_CLASS[petSpec.type] || "striker") : classKeyOf(me);
  const myRank = petOnly ? (sp ? skillRank(sp[myCls] || 0).rank : 1) : myRankIn;
  const fx = CLASS_FX[myCls] || CLASS_FX.striker;
  const clsInfo = MODEL_CLASS[myCls] || MODEL_CLASS.striker;
  const myGlow = (colorway && colorway.glow) || "#00b8d4", myAccent = (colorway && colorway.accent) || "#7c4dff";
  /* the values below were `useRef(expr).current`: an initial-value expression is evaluated on EVERY render, and this fight renders about 30 times a second, so each one (and the stage pick, which also wrote to localStorage each time) ran for nothing. A lazy initialiser runs once; same hook, same order. */
  const oppModel = useState(() => oppKind === "player" ? chassisFor(oppName)
    : CHAR_MODELS.find(m => tr3(m,lang) === oppName)?.id || raidRival(me))[0];
  const enemyFinish = squadOf(oppModel) ? {} :
    {glow:"#8f6dff", accent:"#c3b0ff", armorA:"#16161f", armorB:"#46425e"};
  const oppCls = classKeyOf(oppModel);
  // a small, honest nudge from the class ring (+10%/-10%), not a hard counter
  const matchup = classMatchup(myCls, oppCls);
  // ranking a second class alongside this one unlocks a small cross-training bonus
  const synergy = hasSynergy(sp, myCls);
  /* Which arena this fight happens in. Seeded from the opponent so a rematch
     against the same chassis stays in the same place, and so two players
     fighting the same bot see the same room. Computed early because its
     small combat trade-off (SFX) feeds the HP pools below. */
  // a random future city / lab / station each fight, never the same one twice running (owner, 2026-10-10).
  // A duel against another player keeps the seeded stage so both sides fight in the same room.
  const ARENA = useState(() => {
    if (oppKind === "player") return pickStage(String(oppName).split("").reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 7));
    try { const f = localStorage.getItem("tg_pvp_stage_force"); if (f != null && f !== "") return STAGES[(parseInt(f, 10) || 0) % STAGES.length]; } catch (e) {}   // for the screenshot bots
    let last = -1; try { last = parseInt(localStorage.getItem("tg_pvp_stage") || "-1", 10); } catch (e) {}
    let i = Math.floor(Math.random() * STAGES.length);
    if (i === last) i = (i + 1 + Math.floor(Math.random() * (STAGES.length - 1))) % STAGES.length;
    try { localStorage.setItem("tg_pvp_stage", String(i)); } catch (e) {}
    return STAGES[i];
  })[0];
  const SFX = stageFx(ARENA);

  // the robot's own level stats (pet-only fights have none); all-zero points change nothing
  const RPG = useState(() => rpgMods(petOnly ? null : rpgOf(me).pts))[0];
  const A = useState(() => {
    const a = petOnly ? petFighterFrom(petPic, petSpec, myRank) : fighterFrom(me, gear, myRank);
    return { ...a, dmg: a.dmg * RPG.dmg, follow: Math.min(0.6, a.follow + RPG.crit), charge: a.charge * RPG.charge };
  })[0];
  const B = useState(() => fighterFrom(oppModel, [], 5))[0];
  // every equipped item's archetype effect, aggregated once for the fight
  const itemFx = useState(() => itemEffectsOf(gear))[0];
  /* ── the pet ──
     Read once, at the start of the fight, so a fight cannot change its own
     terms halfway through. A pet under 50% happiness returns null and does
     nothing at all — the care loop is what buys the bonus. */
  const PET = useState(() => (squad === "bot" ? null : petBonusOf()))[0];
  const petDmg = (PET && PET.k === "dmg" ? 1 + PET.v : 1);
  const petGuard = PET && PET.k === "guard" ? 1 - PET.v : 1;
  const petSp = PET && PET.k === "sp" ? 1 + PET.v : 1;
  /* ── the pet's element against this opponent ──
     The robot you are fighting is given an element of its own, seeded from its
     chassis so a rematch feels the same and two players facing the same bot see
     the same matchup. Your pet's type is then read against the wheel: a nudge
     the same size as the class ring, not a hard counter. */
  const ELEMS = ["volt", "ember", "frost", "flora", "steel", "aether"];
  const oppElem = useState(() => ELEMS[Math.abs(String(oppModel).split("").reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 11)) % 6])[0];
  const petMatch = petSpec ? typeMatchup(petSpec.type, oppElem) : 0;
  /* ── the beast round ──
     A best-of-three that reaches 1-1 is the moment a match is actually
     decided, and until now the decider looked exactly like the two rounds
     before it. If you brought a pet, the third round is ITS round: both
     creatures come off the heel and to the front, the robots give ground, and
     the element wheel counts double — so the animal you raised is what settles
     the fight you could not settle yourself. */
  const [beast, setBeast] = useState(false);
  const beastRef = useRef(false);
  const BEAST_ELEM_MUL = 2;
  const PET_MATCH_DMG = 0.1;
  const petElemDmg = 1 + petMatch * PET_MATCH_DMG * (beast ? BEAST_ELEM_MUL : 1);   // your hits
  const petElemTake = 1 - petMatch * PET_MATCH_DMG * (beast ? BEAST_ELEM_MUL : 1);  // theirs
  const wpn = (gear || []).find(g => g && g.id && String(g.id).startsWith("wpn-"));
  const myBolt = (wpn && wpn.sw && wpn.sw[0]) || "#7fe8ff";
  const wpnLv = wpn ? itemLv(wpn.id) : 0;
  /* Which of the four movesets the thing in your hand belongs to. With
     nothing equipped the buttons stay exactly what they always were. */
  const wpnKit = petOnly ? PET_ACT : ((wpn && WPN_ACT[wpnArchetype(wpn.art)]) || null);
  /* The weapon is drawn IN the hand now (CyberAvatar's `held`), so it moves
     with the arm, sits in the fist and points where the stance points it.
     Built once: the chassis is memoised and a new object every tick would
     rebuild the whole robot. */
  const heldGear = useMemo(() => (wpn ? { ...holdOf(wpn.art), node: <ItemArt art={wpn.art} sw={wpn.sw} size={64} /> } : null),
    [wpn && wpn.id]);
  const actFor = (act) => {
    const base = ACT[act];
    if (!base) return null;
    if (act==="rocket" && !petOnly && (!wpnKit || wpnKit.rocket?.move==="grenade")) return {...base,move:"laser"};
    const o = wpnKit && wpnKit[act];
    return o ? { ...base, ...o } : base;
  };
  const extraLaser = !petOnly && (!wpnKit || wpnKit.rocket?.move==="grenade");
  const kitLabel = (i) => i===1 && extraLaser ? T("เลเซอร์","LASER","激光") : (wpnKit ? T(wpnKit.th[i], wpnKit.en[i], wpnKit.zh[i])
    : i === 0 ? T("ยิง", "FIRE", "射击") : T("จรวด", "ROCKET", "火箭"));
  const kitIcon = (i) => i===1 && extraLaser ? "✴" : (wpnKit ? wpnKit.ic[i] : i === 0 ? "\ud83d\udd2b" : "\ud83d\ude80");
  /* ── the gear you paid for, on the robot that is fighting ──
     CyberAvatar takes no gear props at all, so up to now everything bought in
     the shop was invisible the moment a fight started: the same grey chassis
     whether you were carrying a starter torch or a thousand-coin comet lance.
     These are drawn as overlays INSIDE the fighter rather than surgery into a
     thousand-path SVG — the weapon rides the hand, the hat sits on the head,
     and both use the exact same ItemArt the shop does, so what you bought is
     literally what you see. */
  const myHat = (gear || []).find(g => g && g.id && String(g.id).startsWith("hat-"));
  const myAcc = (gear || []).find(g => g && g.id && String(g.id).startsWith("acc-"));
  /* The loudest thing money buys: the aura tier is the BEST rarity worn, so a
     single legendary reads across the room even on an otherwise plain kit. */
  const myTier = bestRarity(gear || []) || "common";
  /* the hat and the accessory are drawn on the body too, for the same reason
     as the weapon: seated on the skull and strapped to the arm, back or hip,
     instead of pinned beside the robot at a fixed spot */
  const hatGear = useMemo(() => (myHat ? { ...hatMountOf(myHat.art), node: <ItemArt art={myHat.art} sw={myHat.sw} size={64} /> } : null),
    [myHat && myHat.id]);
  const accGear = useMemo(() => (myAcc ? { at: accMountOf(myAcc.art), node: <ItemArt art={myAcc.art} sw={myAcc.sw} size={64} /> } : null),
    [myAcc && myAcc.id]);
  /* the stills this fight will show (see PICS), queued the moment it opens:
     each one is made in an idle moment and a pose that is not ready yet is
     simply drawn live, as every pose used to be */
  const gsig = gearSig(gear);
  const petLv = petPic ? petLevel(petPic.bond).lv : 1;
  const meShot = (pose, yaw) => ({ key: meKey(me, pose, yaw, myGlow, myAccent, gsig), kind: "bot",
    el: () => <Bot model={me} yaw={yaw} pose={pose} glow={myGlow} accent={myAccent} armorA={colorway?.armorA} armorB={colorway?.armorB} held={heldGear} hat={hatGear} acc={accGear} /> });
  const opShot = (pose, yaw) => ({ key: opKey(oppModel, pose, yaw), kind: "bot",
    el: () => <Bot model={oppModel} yaw={yaw} pose={pose} mirror {...enemyFinish} /> });
  useEffect(() => {
    if (!PICS) return;
    /* the opponent is the one side the lobby could not draw: its six most seen
       poses go first, and the intro does not wait for a quiet page (nobody is
       touching the screen while FIGHT! is announced) — otherwise the fight
       starts on ~1,400 live SVG nodes and the pictures are made mid-round */
    const jobs = [];
    FIGHT_SHOTS.slice(0, 6).forEach(([pose, yaw]) => jobs.push(opShot(pose, -yaw)));
    FIGHT_SHOTS.forEach(([pose, yaw], i) => {
      if (!petOnly) jobs.push(meShot(pose, yaw));
      if (i >= 6) jobs.push(opShot(pose, -yaw));
    });
    figuresEager(4500);
    prepareFigures(jobs, true);
    // whatever the fight left paused, the pages after it may carry on
    return () => pauseFigures(false);
  }, [PICS]);   // eslint-disable-line react-hooks/exhaustive-deps
  const gearLv = (wpn ? itemLv(wpn.id) : 0) + (myHat ? itemLv(myHat.id) : 0)
    + (myAcc ? itemLv(myAcc.id) : 0)
    + ((gear || []).filter(g => g && g.id && String(g.id).startsWith("out-")).reduce((a, g) => a + itemLv(g.id), 0));
  /* These pools are per ROUND, not per fight, which is why they are less than
     half what they were: a round wants to be over in half a minute or so, and
     a match is up to three of them plus the quiz breaks — about the two
     minutes the fight always took, just shaped like a fighting game now.
     Both damage constants are set against this pool, not the old one. */
  /* The player's pool is the same in every fight; the OPPONENT's is not.
     Deepening both equally made the easy tiers long rather than easy — a
     beginner spent three minutes sawing through a bot that could not hurt
     them, which is boredom, not difficulty. A novice now falls fast and a
     legend takes half again as much punishment as a veteran, so the ladder
     gets both harder AND longer as it climbs instead of uniformly longer. */
  const MY_MAX = A.maxHp * HP_POOL * (SFX.hpMax || 1);
  const OP_MAX = B.maxHp * HP_POOL * (tier.hpK || 1) * (SFX.hpMax || 1);
  const TAP_DMG = 0.55, BOT_DMG = 1.15;

  const [phase, setPhase] = useState("action");   // action | quiz | done
  const [wave, setWave] = useState(1);
  const fullscreen = useFs();
  const [left, setLeft] = useState(WAVES[0]);
  const waveBarEl = useRef(null), leftLive = useRef(WAVES[0]);
  // a Gauntlet leg after the first carries whatever fraction of the pool
  // survived the last one — "no rest between rounds" is the whole mechanic
  const [myHp, setMyHp] = useState(() => MY_MAX * Math.max(0.001, Math.min(1, initHpFrac)));
  const [opHp, setOpHp] = useState(OP_MAX);
  const [q, setQ] = useState(null);
  const [culled, setCulled] = useState([]);
  const [gauge, setGauge] = useState(() => Math.min(100, itemFx.gaugeStart));
  const skCd = useRef({ a: 0, u: 0 });
  const [, setSkTick] = useState(0);
  const [ultUsed, setUltUsed] = useState(false);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [asked, setAsked] = useState(0);
  const [score, setScore] = useState(0);
  const [myPose, setMyPose] = useState("ready");
  const fpv = false;   // first-person view (owner, 2026-10-12) is switched off in the fight and its header button is gone (owner, 2026-11-05); a device that had it saved no longer gets stuck in it. fpv.tsx keeps the code
  const [opPose, setOpPose] = useState("ready");
  const [flash, setFlash] = useState(null);
  const [locked, setLocked] = useState(false);
  const [banner, setBanner] = useState(null);
  const [guarding, setGuarding] = useState(false);
  const [overdrive, setOverdrive] = useState(false);
  const [buffs, setBuffs] = useState({ crit: 0, anthem: 0, block: 0, fortress: 0, phase: 0, foresee: 0, sustain: 0 });
  const [graceLeft, setGraceLeft] = useState(fx.passive === "grace" ? 1 : 0);
  const [lunge, setLunge] = useState(null);
  const [shake, setShake] = useState(0);
  const [finisher, setFinisher] = useState(false);
  const [outcome, setOutcome] = useState(null);       // "win" | "lose", set the instant finish() decides
  const [showTut, setShowTut] = useState(false);
  const tutShownRef = useRef(false);
  const [suddenDeath, setSuddenDeath] = useState(false);
  const suddenDeathRef = useRef(false);
  const comebackAnnouncedRef = useRef(false);
  /* ── the fighting game's own state ── */
  const [round, setRound] = useState(1);
  const [roundWins, setRoundWins] = useState({ me: 0, op: 0 });
  const [announce, setAnnounce] = useState(null);   // {big, sub, kind}
  const [botTell, setBotTell] = useState(false);    // the bot is winding up — block or punish it
  const [botGuard, setBotGuard] = useState(false);
  const [dizzy, setDizzy] = useState({ me: false, op: false });
  const [inputs, setInputs] = useState([]);         // training-mode style input read-out
  const [chipHp, setChipHp] = useState({ me: 1, op: 1 });   // the delayed bar that trails the real one
  const [hitStop, setHitStop] = useState(false);   // the world is held for a beat
  const [hitDir, setHitDir] = useState("r");       // which way the blow was travelling
  const [corner, setCorner] = useState({ me: false, op: false });
  const [guardMtr, setGuardMtr] = useState(GUARD_MAX);
  const [stagger, setStagger] = useState(false);
  /* ── the training dummy ──
     Practice mode had live tips but no way to make the opponent DO anything,
     which meant you could not actually practise the thing you were failing
     at. Five behaviours, switchable mid-fight: a dummy that stands there for
     combo work, one that blocks everything so you have to throw it, one that
     punishes every whiff so you learn your own recovery, and one that grabs
     the moment you are in range. */
  const [dummy, setDummy] = useState("spar");
  const dummyRef = useRef("spar");
  const [showMoves, setShowMoves] = useState(false);
  const hitstopRef = useRef(0);                    // the tick simply does not advance until this
  const guardMtrRef = useRef(GUARD_MAX);
  const staggerRef = useRef(0);
  const [roundLeft, setRoundLeft] = useState(ROUND_TIME);
  const roundClockRef = useRef(0);
  const roundWinsRef = useRef({ me: 0, op: 0 });
  const roundRef = useRef(1);
  const liveRef = useRef(false);                    // true only between FIGHT! and the K.O.
  const hitstunRef = useRef({ me: 0, op: 0 });
  const stunHitsRef = useRef({ me: [], op: [] });   // timestamps, for the dizzy window
  const dizzyUntilRef = useRef({ me: 0, op: 0 });
  const myAtkRef = useRef({ startup: 0, recover: 0, act: null });
  const botRef = useRef({ state: "approach", until: 0, startup: 0, recover: 0, act: null, blockUntil: 0 });
  const motionRef = useRef([]);                     // {dir, t} directional history
  const throwCdRef = useRef(0), botThrowCdRef = useRef(0);
  const practiceTipsRef = useRef(new Set());
  /** Fires a live tip exactly once per key, per fight — practice mode only. */
  const practiceTip = (key, text) => {
    if (!practice || practiceTipsRef.current.has(key)) return;
    practiceTipsRef.current.add(key);
    later(() => { setBanner(text); later(() => setBanner(null), 2400); }, 650);
  };
  // ── where everyone is standing, and who is off the ground ──
  /* Positions change every 60ms game tick. As React state they re-rendered
     the whole fight tree ~16 times a second, which on a slow phone was most
     of each frame. They only ever feed three transforms, so they live in refs
     and the setters write those transforms straight to the DOM; a render
     still reads the refs, so nothing goes stale. */
  const posX = useRef({ me: 0.24, op: 0.76, pet: 0.12, meAir: 0, opAir: 0 });
  const meEl = useRef(null), opEl = useRef(null), petEl = useRef(null);
  const tfOf = (x, air) => `translate3d(${((x * 100 - 22) * (100 / 44)).toFixed(2)}%, ${(-(air || 0) * 62).toFixed(1)}px, 0)`;
  const mkSet = (key) => (v) => {
    const P = posX.current; const n = typeof v === "function" ? v(P[key]) : v;
    if (n !== P[key]) P[key] = n;
  };
  /* one frame loop eases what is drawn toward where the tick put everyone:
     smooth motion at the display's rate, and a plain transform write on an
     already-composited layer (a CSS transition restarted every tick made the
     browser rebuild its layer data for all ~3,000 SVG nodes each time) */
  const shown = useRef({ me: 0.24, op: 0.76, pet: 0.12, meAir: 0, opAir: 0 });
  useEffect(() => {
    let raf = 0, last = performance.now();
    const k = (a, b, f) => (Math.abs(b - a) < 0.0004 ? b : a + (b - a) * f);
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const f = 1 - Math.exp(-dt * 22);
      const P = posX.current, D = shown.current;
      const pm = D.me, pa = D.meAir, po = D.op, pb = D.opAir, pp = D.pet;
      D.me = k(D.me, P.me, f); D.meAir = k(D.meAir, P.meAir, f);
      D.op = k(D.op, P.op, f); D.opAir = k(D.opAir, P.opAir, f); D.pet = k(D.pet, P.pet, f);
      if ((D.me !== pm || D.meAir !== pa) && meEl.current) meEl.current.style.transform = tfOf(D.me, D.meAir);
      if ((D.op !== po || D.opAir !== pb) && opEl.current) opEl.current.style.transform = tfOf(D.op, D.opAir);
      const pet=petEl.current;
      if(pet && (D.meAir!==pa || D.pet!==pp))pet.style.transform=tfOf(D.pet,D.meAir*.78);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  const setMyX = mkSet("me"), setMyAir = mkSet("meAir"), setOpX = mkSet("op"), setOpAir = mkSet("opAir"), setPetX = mkSet("pet");
  /* ── the pet is a body now ──
     It used to be a sprite pinned inside the fighter's own box, which meant it
     could never be anywhere the robot was not: it slid with every step, stood
     in the robot's shadow, and had no way to react to anything. It gets its
     own place on the floor instead — its own x, trailing the robot rather than
     welded to it, its own scale from how grown it is, its own contact shadow,
     and it turns to face whoever it is angry at. */
  const petXRef = useRef(0.12);
  const [petAct, setPetAct] = useState("");   // cheer · flinch · win · lose · cast
  const [land, setLand] = useState(() => {
    try { return window.innerWidth > window.innerHeight * 1.25; } catch (e) { return false; }
  });
  const [cool, setCool] = useState({ punch: 0, fire: 0, rocket: 0, jump: 0, guard: 0 });
  const [reveal, setReveal] = useState(null);   // the answered question, held until the learner moves on
  // Protect the first taps after the controls change without a second prompt.
  const [arming,setArming]=useState(false);
  const swordMoves=useRef({pool:[],last:""});
  function drawSwordMove(){
    const bag=swordMoves.current;
    if(!bag.pool.length)bag.pool=["saber","saberSide","saberRise","saberTwin"];
    const available=bag.pool.filter(m=>m!==bag.last);
    bag.last=available[Math.floor(Math.random()*available.length)];
    bag.pool=bag.pool.filter(m=>m!==bag.last);
    return bag.last;
  }
  const [saberCooling,setSaberCooling]=useState(false);
  const [missileCooling,setMissileCooling]=useState(false);
  const [ultArmed, setUltArmed] = useState(false);
  /* A cull bought during the fight has to survive until there IS a question:
     the Tactician's rule and the cull skill both fire while the arena is
     still swinging, and used to strike two answers off the question that had
     just been ANSWERED — which toQuiz then wiped. It is banked here and spent
     on the next question instead, which is what both of them always said. */
  const cullNextRef = useRef(0);
  const [ultQ, setUltQ] = useState(null);      // the super's own question, mid-cinematic

  const quizStartRef = useRef(0);              // when this question went up, for the speed tiers
  const freeSpecialRef = useRef(false);        // earned by a sub-1.5s answer
  const [freeSpecial, setFreeSpecial] = useState(false);

  const startedRef = useRef(Date.now());
  useEffect(()=>{
    if (!resting) return;
    const since=Date.now();
    return ()=>{startedRef.current+=Date.now()-since};
  },[resting]);
  const doneRef = useRef(false);
  const hpRef = useRef({ me: MY_MAX * Math.max(0.001, Math.min(1, initHpFrac)), op: OP_MAX });
  const timedGuards = useRef(0), lastGuard = useRef(0);
  const guardUntil = useRef(0), guardCd = useRef(0);
  const cdRef = useRef({ punch: 0, fire: 0, rocket: 0, jump: 0 });
  const jumpGateRef = useRef(0);   // when jump() is next allowed — separate from cdRef.jump's arc-timing role
  const posRef = useRef({ me: 0.24, op: 0.76 });
  const airRef = useRef({ me: 0, op: 0 });     // 0..1, height off the floor
  const dirRef = useRef(0);                     // -1 back, 0 still, +1 forward
  const dirSince = useRef(0);                   // when the held direction began: held for 0.35 s = a sprint (owner, 2026-10-11)
  const setDir = (d) => { dirRef.current = d; dirSince.current = d ? Date.now() : 0; };
  const attackRef = useRef<any>(null);          // always the latest attack(), for the hold-to-rapid-fire timer
  const fireTimer = useRef<any>(0);
  const stopFire = () => { if (fireTimer.current) { clearInterval(fireTimer.current); fireTimer.current = 0; } };
  const saberTimer=useRef(0);
  function stopSaber(){
    window.clearTimeout(saberTimer.current);
    saberTimer.current=0;
  }
  function repeatSaber(){
    if(!liveRef.current || doneRef.current || document.hidden){stopSaber();return}
    attackRef.current("saber");
    // Use actual cooldown including player modifiers. Retry briefly after stun.
    const delay=Math.max(45,(cdRef.current.saber || 0)-Date.now());
    saberTimer.current=window.setTimeout(repeatSaber,delay);
  }
  const holdSaber={
    onPointerDown(e){
      if(e.button!==0)return;
      stopSaber();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      repeatSaber();
    },
    onPointerUp:stopSaber,onPointerCancel:stopSaber,onLostPointerCapture:stopSaber,
    onPointerLeave:stopSaber,onContextMenu:e=>e.preventDefault(),
    onClick:e=>{if(e.detail===0)attack("saber")}
  };
  useEffect(()=>{
    const cancel=()=>{stopSaber();stopFire()};
    window.addEventListener("blur",cancel);
    document.addEventListener("visibilitychange",cancel);
    return ()=>{
      cancel();
      window.removeEventListener("blur",cancel);
      document.removeEventListener("visibilitychange",cancel);
    };
  },[phase,wave,round]);
  const holdFire = {
    onPointerDown: () => { stopFire(); attackRef.current && attackRef.current("fire"); fireTimer.current = setInterval(() => { attackRef.current && attackRef.current("fire"); }, 70); },
    onPointerUp: stopFire, onPointerLeave: stopFire, onPointerCancel: stopFire, onLostPointerCapture: stopFire,
  };
  attackRef.current = attack;   // function declarations are hoisted, so this is the attack() of THIS render
  const comboRef = useRef(0), scoreRef = useRef(0), buffRef = useRef(buffs), graceRef = useRef(graceLeft);
  // the result screen is written from a timeout, which reads whatever render
  // it was created in — counters it reports have to live in refs or the last
  // answer of a fight never makes it on to the scoreboard
  const askedRef = useRef(0), correctRef = useRef(0);
  const timers = useRef([]);
  const later = (fn, ms) => {
    const run = () => {
      if (restRef.current) { timers.current.push(setTimeout(run, 200)); return; }
      fn();
    };
    const t = setTimeout(run, ms); timers.current.push(t); return t;
  };
  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  useEffect(() => { buffRef.current = buffs; }, [buffs]);
  useEffect(() => { graceRef.current = graceLeft; }, [graceLeft]);

  // the arena is the one screen in the app worth turning the phone for
  useEffect(() => {
    const on = () => { try { setLand(window.innerWidth > window.innerHeight * 1.25); } catch (e) {} };
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => { window.removeEventListener("resize", on); window.removeEventListener("orientationchange", on); };
  }, []);

  /* plain: the arena is a real 3D room now (SpaceStage, below), so the FX
     canvas no longer paints a skyline behind the fighters — only what the
     fight leaves on the floor */
  const G = useArenaFx(ARENA, { plain: wantsRoom("arena", gfx), plan: gfxPlan });
  const [room3d, setRoom3d] = useState(false);
  const onRoomReady = useCallback(() => setRoom3d(true), []);
  const onRoomLost = useCallback(() => { setRoom3d(false); try { G.setPlain(false); } catch (e) {} }, []);
  // the level changed while the fight is open: new effect rules, and the room comes or goes
  useEffect(() => {
    try { G.setFx(gfxPlan); } catch (e) {}
    const want = wantsRoom("arena", gfx);
    try { G.setPlain(want); } catch (e) {}
    if (!want) setRoom3d(false);
  }, [gfxPlan]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* A device that was left on "high" (nothing chosen by hand) and cannot keep
     up steps itself down: the average frame over 90 live frames must be over
     31 ms twice in a row (about six seconds; one slow window is a shader
     compile, not a verdict). It writes "low" and says so in the card; it never
     goes back up by itself, and a level the player picked is never touched. */
  const [gfxToast, setGfxToast] = useState(false);
  useEffect(() => {
    if (gfx !== "high" || gfxChosen()) return undefined;
    let raf = 0, last = 0, n = 0, sum = 0, bad = 0;
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? t - last : 0; last = t;
      if (dt <= 0 || dt > 250 || !liveRef.current || restRef.current || gfxHoldRef.current || hitstopRef.current > Date.now()) return;
      n++; sum += dt;
      if (n >= 90) {
        bad = sum / n > 31 ? bad + 1 : 0; n = 0; sum = 0;
        if (bad >= 2) { setGfx("low", "auto"); setGfxToast(true); }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [gfx]);
  useEffect(() => { if (!gfxToast) return undefined; const id = setTimeout(() => setGfxToast(false), 5200); return () => clearTimeout(id); }, [gfxToast]);
  /* the room's two hologram read-outs carry the fight's real numbers */
  const holo = useRef({});
  const audioRef = useRef(null);
  if (!audioRef.current) audioRef.current = createArenaAudio(ARENA);
  useEffect(() => { const a = audioRef.current; a.start(); return () => a.stop(); }, []);
  useEffect(() => {
    audioRef.current.setGear(myHp / MY_MAX < 0.34 || opHp / OP_MAX < 0.34);
  }, [myHp, opHp, MY_MAX, OP_MAX]);

  // ROUND 1 — FIGHT! Nothing lands before the announcer says so, on either
  // side, which is also what gives the stage and matchup callouts below room
  // to be read before anybody throws a punch.
  useEffect(() => { bossArmorRef.current = BOSS === "armor"; announceRound(); }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  // teach the two things that are otherwise invisible math: which stage
  // trade-off is live, and whether the class matchup favours either side
  useEffect(() => {
    const t0 = ROUND_INTRO_MS + FIGHT_CALL_MS;
    const lbl = STAGE_FX_LABEL[ARENA.id];
    if (lbl) later(() => {
      setBanner(tr3(ARENA, lang) + " — " + tr3(lbl, lang));
      later(() => setBanner(null), 2000);
    }, t0);
    if (matchup !== 0) {
      later(() => {
        setBanner(matchup === 1
          ? T("ได้เปรียบคลาส! ดาเมจ +10% / รับดาเมจ -10%", "TYPE ADVANTAGE! +10% dmg / -10% dmg taken", "克制优势！伤害+10% / 承伤-10%")
          : T("เสียเปรียบคลาส! ดาเมจ -10% / รับดาเมจ +10%", "TYPE DISADVANTAGE! -10% dmg / +10% dmg taken", "克制劣势！伤害-10% / 承伤+10%"));
        later(() => setBanner(null), 2000);
      }, t0 + (lbl ? 2300 : 0));
    }
    if (synergy) {
      later(() => {
        setBanner(T("โบนัสข้ามคลาส! ดาเมจ/เกจ +8-10%", "CROSS-CLASS SYNERGY! +8-10% dmg/gauge", "跨职业加成！伤害/能量 +8-10%"));
        later(() => setBanner(null), 2000);
      }, t0 + (lbl ? 2300 : 0) + (matchup !== 0 ? 2300 : 0));
    }
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  const say = (side, text, kind) => { setFlash({ side, text, kind }); later(() => setFlash(null), 900); };

  const weaponFx=useRef({me:{laser:0,grenade:0},op:{laser:0,grenade:0}});
  const strike = useCallback((side, kind, colour, moveKey) => {
    const foe = side === "me" ? "op" : "me";
    const mv = MOVES[moveKey] || MOVES.punch;
    const big = kind === "ult", crit = kind === "crit";
    const power = big ? 2.2 : crit ? 1.5 : 1;
    if (mv.lunge) setLunge(side);
    setShake(big ? 3 : crit ? 2 : 1);
    const a = audioRef.current;
    /* who is attacking decides the voice and the flourish (fx-voice.ts): a pet by its element and the move it threw, a robot by its
       class and its own id, so every chassis sounds and looks its own */
    const isPet = side === "me" && petOnly && !!petSpec;
    const mid = side === "me" ? me : oppModel;
    const vo = isPet ? voiceOf("", "", { type: petSpec.type, species: petPic && petPic.species, mv: moveKey }) : voiceOf(mid, classOf(mid) ? (classKeyOf(mid) as string) : "striker");
    const glow = (!isPet && (MODEL_SKIN as any)[mid] && (MODEL_SKIN as any)[mid].glow) || colour;
    const flourish = (delay) => later(() => {
      try { (isPet ? petFx : robotFx)(G, later, { foe, colour, glow, power, big, recipe: idHash(isPet ? (petPic && petPic.species) : mid) >>> 3, pet: isPet ? petSpec.type : undefined, mv: moveKey }); } catch (e) {}
    }, delay);
    /* ── hitstop ──
       Held on the frame the blow CONNECTS, not the frame the button was
       pressed, which is why each branch below schedules it at its own impact
       delay: a lobbed rocket lands a long way after it is thrown. The tick
       reads hitstopRef and stops advancing the floor entirely, so both robots
       and the round clock hang together for the beat. */
    const weight = mv.fx === "grenade" ? "rocket"
      : mv.fx === "laser" || mv.fx === "bolt" ? "fire"
      : mv.sfx === "kick" ? "kick" : "punch";
    const stopMs = big ? HITSTOP.ult : Math.round(HITSTOP[weight] * (crit ? 1.35 : 1));
    const freeze = (delay) => later(() => {
      if (doneRef.current) return;
      hitstopRef.current = Date.now() + stopMs;
      setHitDir(side === "me" ? "r" : "l");
      setHitStop(true);
      later(() => setHitStop(false), stopMs);
    }, delay);
    if (mv.fx === "bolt") {
      G.bolt(side, colour, crit ? 7 : 5, mv.part); a.sfx("shot", vo);
      later(() => { G.burst(foe, power, colour); a.sfx("hit", vo); }, 190);
      flourish(200);
      freeze(190);
    } else if (mv.fx === "laser") {
      const style=weaponFx.current[side].laser++%3;
      G.laser(side, ["#23eaff","#ff54c4","#a479ff"][style], big ? 7 : crit ? 5 : 4, mv.part,style); a.sfx("laser", vo);
      later(() => G.burst(foe, power * 1.1, colour), 130);
      flourish(140);
      if (big) later(() => { G.boom(foe, 1.5, colour); a.sfx("boom", vo); }, 260);
      freeze(130);
    } else if (mv.fx === "grenade") {
      a.sfx("lob", vo);
      const pattern=weaponFx.current[side].grenade++%3;
      G.lob(side, ["#ff9432","#28dcff","#ed59ff"][pattern], () => {
        G.boom(foe, big ? 2.4 : 1.5, "#ff9a3c"); G.flash("#fff4d0", big ? .6 : .34, .32);
        a.sfx("boom", vo); setShake(big ? 3 : 2); later(() => setShake(0), 480);
        flourish(0);
        // the lob's own callback IS its impact frame, so freeze from here
        freeze(0);
      },pattern);
    } else {
      /* ── melee ──
         Three beats, because a hit that is only a burst of sparks has no
         weight: the limb SWINGS (an arc you can see), it LANDS (a spiked
         flash, a shockwave and a cone of sparks thrown the way the blow was
         going), and the screen takes it (a harder shake and a short white
         flash). A kick swings from the floor and kicks dust up with it. */
      const isKick = mv.sfx === "kick";
      /* a blade in the hand cuts its own arc (slash across, cleave down)
         instead of the fist's hook or the boot's sweep */
      const bladed = mv.part === "weapon";
      G.swipe(side, isKick && !bladed ? "#ffd23f" : colour, bladed ? (isKick ? "cleave" : "slash") : isKick ? "kick" : "punch");
      a.sfx(bladed ? "slice" : isKick ? "kick" : isPet ? "hit" : "fist", vo);
      later(() => {
        G.impact(side, power * (isKick ? 1.25 : 1), colour, isKick ? "kick" : "punch");
        // each chassis lands in its own class colour on top of the move's, so two robots never hit the same way
        try {
          const mid = side === "me" ? me : oppModel, cc = classOf(mid);
          if (cc && cc.c) {
            G.burst(foe, power * 0.7, cc.c);
            // and one more flourish that belongs to this chassis alone (picked from its id)
            const h3 = idHash(mid) % 3;
            if (h3 === 0) G.boom(foe, 0.55 * power, cc.c);
            else if (h3 === 1) later(() => G.burst(foe, power * 0.5, cc.c), 70);
            else G.flash(cc.c, 0.14, 0.14);
          }
        } catch (e) {}
        G.flash("#ffffff", big ? .5 : crit ? .3 : .18, .16);
        setShake(big ? 3 : crit ? 3 : 2);
        a.sfx("hit", vo);
      }, isKick ? 175 : 140);
      flourish((isKick ? 175 : 140) + 30);
      freeze(isKick ? 175 : 140);
      if (big) later(() => { G.boom(foe, 2, colour); a.sfx("boom", vo); }, 300);
    }
    if (big && mv.fx !== "grenade") G.flash("#ffffff", .55, .34);
    later(() => { setLunge(null); setShake(0); }, mv.fx === "grenade" ? 900 : 520);
  }, [G]);

  /* ── the round ──
     A knockout ends a ROUND now, not the fight. Three of them, first to two,
     with the announcer calling every one of them the way an arcade cabinet
     would. The music quiz keeps running underneath across all three, so the
     thing that decides a match is still what you know. */
  // a per-fight copy: the wave clock tunes these live, and writing through to
  // the shared table would leave every later fight carrying the last one's
  // aggression
  const BRAIN = useRef({ ...(BOT_BRAIN[tier.key] || BOT_BRAIN.veteran) }).current;
  /* Which fighter this bot is, as opposed to how good. Seeded from the
     opponent so a named rival is always the same fighter, and effectively
     rolled for an anonymous bot so the same tier twice is two fights. */
  const MY_SPECIALS = useRef(specialsOf(myCls)).current;
  const styleKey = useRef(styleFor(String(oppModel) + oppName + tier.key + (oppKind === "bot" ? Math.floor(Math.random() * 997) : ""))).current;
  const STYLE = BOT_STYLE[styleKey] || BOT_STYLE.rushdown;
  const BOSS = tier.bossRule || null;
  const bossArmorRef = useRef(false);   // the ARMOR rule's one free hit this round
  /* the bot's half of the fight: a special cooldown, a gauge of its own, one
     super per round, and the wake-up armor window the top tiers get */
  const botSpCdRef = useRef(0);
  const botGaugeRef = useRef(0);
  const botSuperUsedRef = useRef(false);
  const botArmorUntilRef = useRef(0);
  const [botGauge, setBotGauge] = useState(0);
  /* ── what it learned from the last round ──
     Multipliers on top of the tier and the style, recomputed at every round
     break from how the player actually won or lost the one before. */
  const ADAPT = useRef({ aggro: 1, block: 1, jump: 1, grab: 1 }).current;
  /* Everything the trials and the match objectives are graded on. Kept in one
     ref rather than a dozen pieces of state: none of it is rendered during
     the fight, and the result screen is written from a timeout that would
     otherwise read a stale render. */
  const FLAGS = useRef({
    counters: 0, dizzyDealt: 0, cornerHits: 0, cornerKo: false, specialsLanded: 0,
    throwsLanded: 0, threwGuarding: false, usedSpecial: false, guardBroke: false,
    fastAnswers: 0, superRight: false, finishedWithSpecial: false,
    wonRoundNoGuard: false, perfectRound: false, everBelowHalf: false,
  }).current;
  const roundGuardRef = useRef(0);      // guard presses inside the current round
  const lastWasSpecialRef = useRef(false);
  const usedRef = useRef({ melee: 0, ranged: 0, guard: 0, special: 0, jump: 0, thrown: 0 });

  function announceRound() {
    if (doneRef.current) return;
    pauseFigures(false);            // the intro is the fight's own quiet moment
    G.bus.emit({ type: "round", n: roundRef.current });
    setAnnounce({ big: T(`ยกที่ ${roundRef.current}`, `ROUND ${roundRef.current}`, `第 ${roundRef.current} 回合`), kind: "round" });
    audioRef.current.sfx("bell");
    later(() => {
      if (doneRef.current) return;
      setAnnounce({ big: T("สู้!", "FIGHT!", "开始!"), kind: "fight" });
      audioRef.current.sfx("ult");
      G.flash("#ffffff", .3, .25);
      liveRef.current = true;
      pauseFigures(true);           // nothing new is drawn while it is being fought
      later(() => setAnnounce(null), FIGHT_CALL_MS);
    }, ROUND_INTRO_MS);
  }

  /* ── what it learned ──
     Round two used to be round one again, byte for byte, which made a
     best-of-three three attempts at the same fight instead of one argument
     with a reply in it. The bot now looks at how the round it just played was
     actually played and leans the other way: walked down, it starts blocking;
     kept at arm's length, it starts jumping in; held block against, it starts
     grabbing. It says which, out loud, because an opponent that adapts in
     silence is indistinguishable from one that got lucky. */
  function adaptToLastRound() {
    const U = usedRef.current;
    const shots = U.melee + U.ranged;
    ADAPT.aggro = 1; ADAPT.block = 1; ADAPT.jump = 1; ADAPT.grab = 1;
    let note = null;
    if (shots >= 4 && U.ranged > U.melee * 1.4) {
      // zoned out: it comes to you, over the top
      ADAPT.jump = 2.1; ADAPT.aggro = 1.18;
      note = T("มันอ่านเกมยิงของคุณออก — เตรียมโดนกระโดดเข้าใส่",
        "It read your zoning — expect it to jump in",
        "它看穿了你的远程 — 小心它跳进来");
    } else if (shots >= 4 && U.melee > U.ranged * 1.6) {
      // walked down: it starts holding the button you keep running into
      ADAPT.block = 1.7; ADAPT.grab = 1.3;
      note = T("มันอ่านเกมบุกของคุณออก — มันจะการ์ดถี่ขึ้น",
        "It read your rushdown — it will block far more",
        "它看穿了你的压制 — 它会更频繁格挡");
    } else if (U.guard >= 5) {
      // turtled: throws are the answer and it has found them
      ADAPT.grab = 2.0; ADAPT.aggro = 1.12;
      note = T("คุณการ์ดเยอะไป — มันจะเข้ามาทุ่ม",
        "You blocked a lot — it will come in for throws",
        "你格挡太多 — 它会进来投技");
    } else if (U.special >= 3) {
      // reading your specials: it waits for the startup and punishes
      ADAPT.block = 1.5; ADAPT.aggro = 0.9;
      note = T("มันเริ่มรอสวนท่าไม้ตายของคุณ",
        "It is waiting to punish your specials now",
        "它开始等着惩罚你的必杀技");
    }
    usedRef.current = { melee: 0, ranged: 0, guard: 0, special: 0, jump: 0, thrown: 0 };
    if (note) later(() => {
      if (doneRef.current) return;
      setBanner("⟳ " + note);
      audioRef.current.sfx("charge");
      later(() => setBanner(null), 2600);
    }, ROUND_INTRO_MS + FIGHT_CALL_MS + 300);
  }

  function nextRound() {
    if (doneRef.current) return;
    adaptToLastRound();
    roundRef.current += 1; setRound(roundRef.current);
    hpRef.current = { me: MY_MAX, op: OP_MAX };
    setMyHp(MY_MAX); setOpHp(OP_MAX);
    posRef.current = { me: 0.24, op: 0.76 }; setMyX(0.24); setOpX(0.76);
    airRef.current = { me: 0, op: 0 }; setMyAir(0); setOpAir(0);
    hitstunRef.current = { me: 0, op: 0 };
    stunHitsRef.current = { me: [], op: [] };
    dizzyUntilRef.current = { me: 0, op: 0 }; setDizzy({ me: false, op: false });
    botRef.current = { state: "approach", until: 0, startup: 0, recover: 0, act: null, blockUntil: 0 };
    throwCdRef.current = 0; botThrowCdRef.current = 0;
    myAtkRef.current = { startup: 0, recover: 0, act: null };
    breakRun(); comboRef.current = 0; setCombo(0);
    roundClockRef.current = 0; setRoundLeft(ROUND_TIME);
    setMyPose("ready"); setOpPose("ready");
    setBotTell(false); setBotGuard(false);
    setChipHp({ me: 1, op: 1 });
    guardMtrRef.current = GUARD_MAX; setGuardMtr(GUARD_MAX);
    botSpCdRef.current = 0;
    botGaugeRef.current = 0; setBotGauge(0);
    botSuperUsedRef.current = false;
    botArmorUntilRef.current = 0;
    bossArmorRef.current = BOSS === "armor";
    staggerRef.current = 0; setStagger(false);
    hitstopRef.current = 0; setHitStop(false);
    setCorner({ me: false, op: false });
    announceRound();
  }

  /** One side's HP hit zero — bank the round, then either call the match or
      reset the floor and go again. */
  function roundOver(winner, byTime) {
    if (doneRef.current || !liveRef.current) return;
    liveRef.current = false;
    pauseFigures(false);
    const loser = winner === "me" ? "op" : "me";
    // untouched all round is a PERFECT, exactly as the cabinet would call it
    const perfect = (winner === "me" ? hpRef.current.me : hpRef.current.op) >= (winner === "me" ? MY_MAX : OP_MAX) * 0.999;
    const w = { me: roundWinsRef.current.me, op: roundWinsRef.current.op };
    w[winner] += 1;
    roundWinsRef.current = w; setRoundWins(w);
    // a decider, and you have a companion to send in: the next round is theirs
    if (w.me === 1 && w.op === 1 && petSpec && !petOnly) { beastRef.current = true; setBeast(true); }
    setMyPose(winner === "me" ? "win" : "down");
    setOpPose(winner === "me" ? "down" : "win");
    setFinisher(true); setOutcome(winner === "me" ? "win" : "lose");
    G.bus.emit({ type: "ko", at: loser, power: 1.4 });
    audioRef.current.sfx(winner === "me" ? "ult" : "lose");
    G.flash(winner === "me" ? "#ffd23f" : "#8899aa", .6, .5);
    G.boom(loser, 2.6, winner === "me" ? "#ffd23f" : "#ff2d55");
    setAnnounce({
      big: byTime ? T("หมดเวลา", "TIME UP", "时间到") : perfect ? "PERFECT" : "K.O.",
      sub: winner === "me"
        ? T("คุณชนะยกนี้", "You take the round", "你赢下本回合")
        : T("เสียยกนี้", "Round lost", "本回合失利"),
      kind: byTime ? "ko" : perfect ? "perfect" : "ko",
    });
    if (perfect) scoreRef.current += 500;
    if (winner === "me") {
      if (roundGuardRef.current === 0) FLAGS.wonRoundNoGuard = true;
      if (perfect) FLAGS.perfectRound = true;
    }
    roundGuardRef.current = 0;
    if (w[winner] >= ROUNDS_TO_WIN || roundRef.current >= MAX_ROUNDS) {
      later(() => matchOver(), ROUND_END_MS);
      return;
    }
    later(() => { setAnnounce(null); setFinisher(false); setOutcome(null); nextRound(); }, ROUND_END_MS);
  }

  /** The match itself is over — decided on rounds won, HP only breaking a tie. */
  function matchOver() {
    if (doneRef.current) return;
    doneRef.current = true;
    liveRef.current = false;
    pauseFigures(false);
    const mHp = hpRef.current.me, oHp = hpRef.current.op;
    const rw = roundWinsRef.current;
    const win = rw.me !== rw.op ? rw.me > rw.op : (mHp / MY_MAX) >= (oHp / OP_MAX);
    // a KO is an actual zero, not a bell decided on percentages — only a real
    // knockout earns the slow-motion finisher, so the cinematic stays a
    // reward for landing the killing blow rather than firing on every fight
    const ko = win ? oHp <= 0 : mHp <= 0;
    // the pet celebrates or sags with you, and stays that way on the result
    setPetAct(win ? "win" : "lose");
    const flawless = askedRef.current >= ASK_ROUNDS && correctRef.current === askedRef.current;
    setOutcome(win ? "win" : "lose");
    setPhase("done");
    setMyPose(win ? "win" : "down"); setOpPose(win ? "down" : "win");
    audioRef.current.stop();
    setAnnounce({
      big: win ? T("คุณชนะ", "YOU WIN", "你胜利了") : T("คุณแพ้", "YOU LOSE", "你败北了"),
      sub: `${rw.me} — ${rw.op}`,
      kind: win ? "win" : "lose",
    });
    if (ko) {
      setFinisher(true);
      G.bus.emit({ type: "ko", at: win ? "op" : "me", power: 1.6 });
      audioRef.current.sfx(win ? "ult" : "lose");
      G.flash(win ? "#ffd23f" : "#8899aa", .6, .5);
      G.boom(win ? "op" : "me", 2.6, win ? "#ffd23f" : "#ff2d55");
    } else {
      audioRef.current.sfx(win ? "win" : "lose");
      G.flash(win ? "#ffd23f" : "#0b1526", .4, .6);
      G.burst(win ? "op" : "me", 2, win ? "#ffd23f" : "#8899aa");
    }
    const final = scoreRef.current + Math.max(0, Math.round(mHp)) + (win ? 400 : 0) + (flawless ? 300 : 0)
      + rw.me * 250;
    later(() => onDone({
      win, score: final, correct: correctRef.current, asked: askedRef.current,
      timedGuards: timedGuards.current, bestCombo: Math.max(bestCombo, comboRef.current),
      myHp: mHp, myMax: MY_MAX, opHp: oHp, opMax: OP_MAX, tier, seconds: Math.round((Date.now() - startedRef.current) / 1000),
      ko, flawless, suddenDeath: suddenDeathRef.current, oppKind, oppName, oppModel, myCls, oppCls,
      rounds: { me: rw.me, op: rw.op },
      // everything the trials and the match objectives are graded on
      flags: { ...FLAGS }, myModel: me, botStyle: styleKey,
    }), ko ? 2100 : 1300);
  }
  // every old call site still says finish(); the match is what it always meant
  const finish = matchOver;

  /** Track a landed hit for the dizzy window, and hand back true if this one
      was the hit that scrambled them. */
  function noteStunHit(side, now) {
    const list = stunHitsRef.current[side].filter(t => now - t < STUN_WINDOW);
    list.push(now);
    stunHitsRef.current[side] = list;
    if (list.length >= STUN_HITS && dizzyUntilRef.current[side] < now) {
      dizzyUntilRef.current[side] = now + STUN_MS;
      stunHitsRef.current[side] = [];
      setDizzy(d => ({ ...d, [side]: true }));
      later(() => setDizzy(d => ({ ...d, [side]: false })), STUN_MS);
      return true;
    }
    return false;
  }

  /** Open the player up for three seconds: no guard, half again the damage.
      Two things arrive here — a broken guard and a wrong answer — and both
      want the same thing, which is a window the opponent has to be beaten
      out of rather than a number quietly removed from a bar. */
  function beginStagger(label) {
    if (doneRef.current) return;
    const now = Date.now();
    staggerRef.current = now + STAGGER_MS;
    setStagger(true);
    guardUntil.current = 0; setGuarding(false);
    audioRef.current.sfx("miss");
    G.flash("#ff2d55", .4, .35);
    setBanner(label);
    later(() => setBanner(null), 1300);
    later(() => {
      if (Date.now() >= staggerRef.current) setStagger(false);
    }, STAGGER_MS + 30);
  }

  /** Damage the opponent. One path for taps, skills and the overdrive combo. */
  /* ── the pet command ──
     Until now the pet was a passive stat: you fed it, it granted a percentage,
     and during the fight there was nothing to DO with it. One button, one long
     cooldown, and what it does depends on which element you raised — so the
     pet you chose changes how you play, not just your numbers. */
  /* ── the fusion super ──
     A grown pet and a full gauge turn the class special into a joint attack:
     the pet leaves your heel, crosses the stage with you, and the two of you
     land together. It costs the WHOLE gauge rather than the usual slice, so it
     is a real decision — and it only exists for a pet you actually raised,
     which is the point of raising one. */
  /* ── the awakened form ──
     Once a match, and it is not a button: when you drop under a third of your
     health the pet awakens on its own and stands in front of you. A third pet
     control would have been a third thing to remember mid-fight; this is the
     animal reacting to you being in trouble, which is the story the whole
     feature is telling. */
  const AWAKEN_AT = 0.32;
  const AWAKEN_MS = 9000;
  const awokeRef = useRef(false);
  const awakenRef = useRef(0);
  const [awake, setAwake] = useState(false);
  const FUSION_STAGE = 3;
  const FUSION_DMG = 1.55;
  // short enough that the pet button always feels ready (was 18s and greyed out)
  const PET_CD = 4000;
  const [petCdEnd, setPetCdEnd] = useState(0);
  const petCmd = petSpec ? (TYPE_CMD[petSpec.type] || TYPE_CMD.steel) : null;
  const burnRef = useRef(0);      // ember: hits land harder while it burns
  const chillRef = useRef(0);     // frost: the bot recovers slower
  const bulwarkRef = useRef(0);   // steel: you take less
  function sendPet() {
    if (!petCmd || !liveRef.current || phase !== "action") return;
    const now = Date.now();
    if (now < petCdEnd) return;
    setPetCdEnd(now + PET_CD);
    petReact("cast", 800);
    if (playUi) playUi("click");
    const k = petCmd.k;
    // the pet's own sound and special effect, by its element (fx-voice.ts): offensive commands land on the foe, supportive ones wrap you
    try {
      const pcol = (PET_TYPES[petSpec.type] || PET_TYPES.steel).c, supportive = k === "heal" || k === "guard" || k === "gauge";
      const pvo = voiceOf("", "", { type: petSpec.type, species: petPic && petPic.species, mv: supportive ? "spit" : "roar" });
      audioRef.current.sfx(supportive ? "heal" : "shot", pvo);
      if (supportive) { G.shield("me", pcol); G.burst("me", 0.9, pcol); } else petFx(G, later, { foe: "op", colour: pcol, glow: pcol, power: 1.3, big: false, recipe: 0, pet: petSpec.type, mv: "roar" });
    } catch (e) {}
    if (k === "stagger") { staggerRef.current = Math.max(staggerRef.current, now + 1200); setFlash({ side: "op", kind: "crit", text: "⚡" }); }
    else if (k === "burn") { burnRef.current = now + 7000; setFlash({ side: "op", kind: "crit", text: "🔥" }); }
    else if (k === "slow") { chillRef.current = now + 7000; setFlash({ side: "op", kind: "crit", text: "❄" }); }
    else if (k === "heal") { hpRef.current.me = Math.min(MY_MAX, hpRef.current.me + Math.round(MY_MAX * 0.08)); setMyHp(hpRef.current.me); setFlash({ side: "me", kind: "heal", text: "＋" }); }
    else if (k === "guard") { bulwarkRef.current = now + 7000; setFlash({ side: "me", kind: "heal", text: "🛡" }); }
    else if (k === "gauge") { setGauge(g => Math.min(100, g + 26)); setFlash({ side: "me", kind: "heal", text: "✦" }); }
    later(() => setFlash(null), 700);
  }

  /* one place to poke the pet, so a reaction can never outlive the round */
  function petReact(kind, ms = 700) {
    setPetAct(kind);
    later(() => setPetAct(a => (a === kind ? "" : a)), ms);
  }
  /* ── which punch, which kick ──
     Every class has a habit: a striker throws hooks, a ghost jabs and sweeps,
     a bulwark pushes you off with front kicks. The pick is weighted by class,
     never repeats the move it just threw, and is remembered per side so the
     frame where the blow lands shows the same swing that was started. */
  const varRef = useRef({ me: null, op: null });
  const meleeRun=useRef({n:0,at:0});
  const [badge,setBadge]=useState(0);
  function breakRun(){
    meleeRun.current={n:0,at:0};
    setBadge(0);
  }
  function landed(now){
    const prior=meleeRun.current;
    const n=now-prior.at<=1400?prior.n+1:1;
    const hit={n,at:now};
    meleeRun.current=hit;
    setBadge(n);
    if(n===4||n===6){
      G.burst("op",n===6?1.8:1.25,n===6?"#ffdb54":"#ff25b9");
      G.swipe("me",n===6?"#ffdb54":"#ff25b9",n===6?"cleave":"slash");
    }
    later(()=>{if(meleeRun.current===hit)setBadge(0)},1150);
  }
  const chains=useRef({me:{at:0,n:0},op:{at:0,n:0}});
  function poseFor(side, mv, fresh) {
    const base = MOVES[mv] ? MOVES[mv].pose : "attack";
    const tab = STRIKE_VAR[mv] || null;
    if (!tab) return base;
    const last = varRef.current[side];
    if (!fresh && last && last.mv === mv) return last.pose;
    // Follow the actual inputs. One press, one hit and the original recovery.
    if (fresh && (mv==="kick" || mv==="punch")) {
      const chain=chains.current[side], now=performance.now();
      chain.n=now-chain.at<1250 && chain.at>0 ? (chain.n+1)%6 : 0;
      chain.at=now;
      const poses=mv==="kick"?["front","round","sweep","kick","sweep","round"]:["jab","hook","upper","attack","jab","upper"];
      const step=side==="me" && Date.now()-meleeRun.current.at<=1400 ? meleeRun.current.n : 0;
      const pose=step>=5 && step%3===2?(mv==="kick"?"axe":"riser"):
        step===3?(mv==="kick"?"wheel":"cross"):poses[chain.n];
      varRef.current[side]={mv,pose};
      return pose;
    }
    const cw = (STRIKE_W[side === "me" ? A.cls : B.cls] || STRIKE_W.striker)[mv] || tab.map((_, i) => (i === 0 ? 2 : 1));
    // every chassis and every animal leans its own way, so two robots of one class still differ
    const hid = idHash(side === "me" ? (petOnly ? (petPic && petPic.species) : me) : oppModel);
    const w = cw.map((x, i) => x * (1 + 0.9 * (((hid >> (i * 3)) & 3) === 0 ? 1 : 0)));
    let tot = 0; const ws = tab.map((p, i) => (last && last.pose === p ? 0 : w[i])); ws.forEach(x => { tot += x; });
    let r = Math.random() * tot, pick = tab[0];
    for (let i = 0; i < tab.length; i++) { r -= ws[i]; if (r <= 0) { pick = tab[i]; break; } }
    varRef.current[side] = { mv, pose: pick };
    return pick;
  }
  function hitOp(dmg, kind, moveKey, opts) {
    if (doneRef.current) return;
    const o = opts || {};
    const now = Date.now();
    // caught them mid-wind-up: in a fighting game that is a counter-hit, and
    // it is the whole reason to watch what the other side is doing
    const counter = !o.noCounter && botRef.current.startup > now;
    // the corner is not a player-only rule — pinning the bot against its own
    // wall is the reward for walking it down
    const oppCornered = posRef.current.op >= X_MAX - CORNER_ZONE;
    /* ── wake-up armor ──
       From `warlord` up. It is deliberately NOT active during hitstun — a
       combo you have already started still works — only in the short window
       as it comes out of one, which is exactly the window an infinite loop
       would otherwise live in. One hit, then it is spent. */
    if (hasTrait(tier, "wakeup") && botArmorUntilRef.current > now && hitstunRef.current.op <= now) {
      botArmorUntilRef.current = 0;
      if(o.meleeInput)breakRun();
      audioRef.current.sfx("block");
      G.burst("op", 1, "#ff8a4c"); G.shield("op", "#ff8a4c");
      say("op", T("ทนได้!", "ARMOR", "霸体"), "block");
      return;
    }
    // the weekly boss's ARMOR: the first hit of each round does not move it
    if (bossArmorRef.current) {
      bossArmorRef.current = false;
      if(o.meleeInput)breakRun();
      audioRef.current.sfx("block");
      G.burst("op", 1.1, "#ffd23f"); G.shield("op", "#ffd23f");
      say("op", T("เกราะ!", "ARMOR!", "霸体!"), "block");
      return;
    }
    if(o.meleeInput)landed(now);
    const d = Math.max(1, Math.round(dmg * (counter ? COUNTER_MUL : 1) * (oppCornered ? CORNER_DMG : 1)));
    const oHp = Math.max(0, hpRef.current.op - d);
    hpRef.current.op = oHp; setOpHp(oHp);
    // hitstun and pushback: the bot loses its turn and gives ground
    hitstunRef.current.op = now + HITSTUN_MS;
    if (hasTrait(tier, "wakeup")) botArmorUntilRef.current = now + HITSTUN_MS + BOT_WAKEUP_MS;
    posRef.current.op = Math.min(X_MAX, posRef.current.op + KNOCKBACK);
    petReact("cheer", 620);   // it saw that
    const bot = botRef.current;
    bot.startup = 0; bot.recover = now + HITSTUN_MS; bot.state = "hurt"; bot.act = null;
    setBotTell(false); setBotGuard(false);
    const mv = moveKey || pickMove(myCls);
    setMyPose(mv==="slash" && myAtkRef.current.act==="saber" ? swordMoves.current.last : poseFor("me", mv, false)); setOpPose("hit");
    strike("me", counter ? "crit" : kind, myBolt, mv);
    if (counter) { FLAGS.counters += 1; say("op", T("สวนกลับ!", "COUNTER!", "反击!"), "crit"); }
    else say("op", "-" + d, kind === "crit" ? "crit" : "dmg");
    if (oppCornered) FLAGS.cornerHits += 1;
    scoreRef.current += Math.round((10 + comboRef.current * 2) * (SFX.scoreMul || 1) * itemFx.scoreMul * (counter ? 1.5 : 1));
    setScore(scoreRef.current);
    if (oHp > 0 && noteStunHit("op", now)) {
      FLAGS.dizzyDealt += 1;
      say("op", T("มึนงง!", "DIZZY!", "眩晕!"), "crit");
      audioRef.current.sfx("crit");
    }
    if (oHp <= 0) {
      if (oppCornered) FLAGS.cornerKo = true;
      FLAGS.finishedWithSpecial = lastWasSpecialRef.current;
      later(() => roundOver("me"), 380);
      return;
    }
    if (suddenDeathRef.current) later(finish, 420);
  }

  /** Damage the player, after every guard, block and dodge has had a say. */
  function hitMe(dmg, moveKey, opts) {
    if (doneRef.current) return;
    const o = opts || {};
    const nb = { ...buffRef.current };
    const now = Date.now();
    // a throw goes straight through a guard — that is what throws are for
    if (!o.unblockable) {
      // a stagger takes the guard away entirely — that is the whole point of it
      if (now < guardUntil.current && staggerRef.current <= now) {
        audioRef.current.sfx("block"); G.burst("me", .8, "#5ce1ff"); G.shield("me", "#5ce1ff");
        // chip damage, so turtling forever is not a strategy
        const timed = now-lastGuard.current <= 220;
        if(timed) {
          timedGuards.current++; lastGuard.current=0;
          G.burst("me",1.35,"#ffdb78");
        }
        const chip = practice && timed ? 0 : Math.max(1, Math.round(dmg * 0.12));
        const cHp = Math.max(1, hpRef.current.me - chip);
        hpRef.current.me = cHp; setMyHp(cHp);
        posRef.current.me = Math.max(X_MIN, posRef.current.me - KNOCKBACK * 0.6);
        /* ── the guard meter ──
           Chip damage alone never made holding block a real decision, because
           the meter that mattered — the one that runs out — did not exist.
           Every blocked hit spends a quarter of it, and emptying it snaps the
           guard open and leaves you staggered, which is the moment the other
           side has been pressuring you for. */
        const gm = Math.max(0, guardMtrRef.current - GUARD_HIT_COST*(practice && timed ? .5 : 1));
        guardMtrRef.current = gm; setGuardMtr(gm);
        if (gm <= 0) {
          guardUntil.current = 0; setGuarding(false);
          guardMtrRef.current = GUARD_MAX * 0.4; setGuardMtr(GUARD_MAX * 0.4);
          FLAGS.guardBroke = true;
          beginStagger(T("การ์ดแตก!", "GUARD BREAK!", "破防!"));
          practiceTip("guardbreak", T("กันมากไปการ์ดแตก — สลับถอยหรือสวนกลับบ้าง",
            "Blocking everything breaks your guard — mix in walking back or hitting first",
            "一味格挡会破防 — 试着后退或抢先出手"));
        } else say("me", timed ? T("ตรงจังหวะ!", "PERFECT!", "完美！") : T("กัน!", "GUARD", "格挡"), "block");
        return;
      }
      if (airRef.current.me > 0) { audioRef.current.sfx("miss"); say("me", T("หลบ!", "AIRBORNE", "腾空"), "block"); return; }
      if (graceRef.current > 0) { graceRef.current = 0; setGraceLeft(0); audioRef.current.sfx("block"); say("me", T("ยกโทษให้", "FREE MISS", "免罚"), "block"); return; }
      if (nb.fortress > 0 || nb.block > 0 || nb.phase > 0
        || (fx.passive === "evade" && Math.random() < 0.2)
        || Math.random() < itemFx.dodge + RPG.dodge || Math.random() < itemFx.blockChance) {
        if (nb.block > 0) { nb.block = 0; buffRef.current = nb; setBuffs(nb); }
        audioRef.current.sfx("block"); G.burst("me", .7, "#5ce1ff"); G.shield("me", "#5ce1ff");
        say("me", T("กันได้!", "BLOCKED", "格挡"), "block"); return;
      }
    }
    // the bot gets counter-hits too, on exactly the same terms
    const counter = !o.noCounter && myAtkRef.current.startup > now;
    // your back is on the wall, or your guard has just been broken: both are
    // positions you got yourself into, and both cost extra
    const cornered = posRef.current.me <= X_MIN + CORNER_ZONE;
    petReact("flinch", 560);
    /* checked AFTER the hit lands, below, once the new HP is known */
    const d = Math.max(1, Math.round(dmg * (fx.passive === "tough" ? 0.75 : 1) * petGuard * petElemTake * (bulwarkRef.current > Date.now() ? 0.78 : 1) * (awakenRef.current > Date.now() ? 0.75 : 1) * (SFX.dmgTake || 1)
      * (matchup === 1 ? 1 - MATCHUP_DMG : matchup === -1 ? 1 + MATCHUP_DMG : 1)
      * (1 - itemFx.dmgReduce) * (counter ? COUNTER_MUL : 1)
      * (cornered ? CORNER_DMG : 1) * (staggerRef.current > now ? STAGGER_DMG : 1)));
    const mHp = Math.max(0, hpRef.current.me - d);
    hpRef.current.me = mHp; setMyHp(mHp);
    if (mHp / MY_MAX < 0.5) FLAGS.everBelowHalf = true;
    /* the pet awakens — once, when you are genuinely in trouble */
    if (!awokeRef.current && petSpec && !petOnly && mHp > 0 && mHp / MY_MAX < AWAKEN_AT) {
      awokeRef.current = true;
      awakenRef.current = now + AWAKEN_MS;
      setAwake(true);
      later(() => setAwake(false), AWAKEN_MS);
      petReact("awaken", AWAKEN_MS);
      say("me", T("ตื่นแล้ว!", "AWAKENED!", "觉醒!"), "crit");
      if (playUi) playUi("reward");
    }
    hitstunRef.current.me = now + HITSTUN_MS;
    posRef.current.me = Math.max(X_MIN, posRef.current.me - KNOCKBACK);
    myAtkRef.current = { startup: 0, recover: now + HITSTUN_MS, act: null };
    // the first real hit of a player's life is the honest moment to teach
    // guard — anyone who never gets hit never needed the lesson anyway
    if (!tutShownRef.current) {
      let seen = false;
      try { seen = localStorage.getItem(TUT_KEY) === "1"; } catch (e) {}
      if (!seen) {
        tutShownRef.current = true; setShowTut(true);
        try { localStorage.setItem(TUT_KEY, "1"); } catch (e) {}
        later(() => setShowTut(false), 4200);
      }
    }
    practiceTip("guard", T("เคล็ดลับ: กดค้าง 🛡 ก่อนโดนตี!", "TIP: Hold 🛡 Guard right before a hit lands!", "小提示：被击中前按住 🛡 格挡！"));
    // halved, not reset: with the bot landing every ~1.2s a full reset means
    // the combo never gets past three and the mechanic may as well not exist
    // — except the ashfall stage, which trades a faster-growing combo for
    // exactly that harsher reset
    breakRun();
    comboRef.current = SFX.comboFullReset ? 0 : Math.floor(comboRef.current / 2); setCombo(comboRef.current);
    const mv = moveKey || pickMove(oppCls);
    setOpPose(poseFor("op", mv, true)); setMyPose("hit");
    strike("op", counter ? "crit" : "hit", "#ff7a3c", mv);
    say("me", counter ? T("โดนสวน!", "COUNTER!", "被反击!") : "-" + d, "dmg");
    if (mHp > 0 && noteStunHit("me", now)) {
      say("me", T("มึนงง!", "DIZZY!", "眩晕!"), "dmg");
      practiceTip("dizzy", T("โดนรัวจนมึน — กันหรือกระโดดหนีตอนโดนต่อเนื่อง",
        "Too many hits in a row leaves you dizzy — guard or jump out of a rush",
        "连续被击中会眩晕 — 用格挡或跳跃脱身"));
    }
    if (mHp <= 0) { later(() => roundOver("op"), 380); return; }
    if (suddenDeathRef.current) later(finish, 420);
  }

  /* ── the input buffer ──
     Two directions inside three quarters of a second, then a button. That is
     the whole motion-input grammar, kept short deliberately: a quarter-circle
     is unreadable on a phone, but ▶▶ and ◀▶ are not. The read-out on screen
     shows exactly what the game heard, so a missed special is a thing you can
     see and fix rather than a mystery. */
  function pushMotion(dir) {
    const now = Date.now();
    const buf = motionRef.current.filter(m => now - m.t < MOTION_WINDOW);
    if (!buf.length || buf[buf.length - 1].dir !== dir) buf.push({ dir, t: now });
    motionRef.current = buf;
    setInputs(buf.slice(-4).map(m => (m.dir > 0 ? "▶" : "◀")));
    later(() => setInputs(i => (motionRef.current.length ? i : [])), MOTION_WINDOW);
  }
  /** Does the live buffer spell a special for this button? */
  function readMotion(act, now) {
    const buf = motionRef.current.filter(m => now - m.t < MOTION_WINDOW);
    motionRef.current = buf;
    if (buf.length < 2) return null;
    const last2 = [buf[buf.length - 2].dir, buf[buf.length - 1].dir];
    return MY_SPECIALS.find(s => s.act === act && s.motion[0] === last2[0] && s.motion[1] === last2[1]) || null;
  }

  /** Fire a special: gauge-priced, bigger than any normal button, and it
      announces itself by name so the motion that produced it is learnable. */
  function doSpecial(sp, now) {
    const F = FRAMES[sp.key] || FRAMES.punch;
    motionRef.current = []; setInputs([]);
    // a special bought by answering inside a second and a half costs nothing
    if (freeSpecialRef.current) { freeSpecialRef.current = false; setFreeSpecial(false); }
    else setGauge(g => Math.max(0, g - SPECIAL_COST));
    usedRef.current.special += 1;
    FLAGS.usedSpecial = true;
    myAtkRef.current = { startup: now + F.startup, recover: now + F.startup + F.recover, act: sp.key };
    cdRef.current[sp.act] = now + (ACT[sp.act] || ACT.punch).cd;
    setMyPose(MOVES[sp.move].pose);
    setLunge("me");
    audioRef.current.sfx("charge");
    setBanner(tr3(sp, lang).toUpperCase());
    later(() => setBanner(null), 900);
    later(() => {
      if (doneRef.current || !liveRef.current) return;
      myAtkRef.current.startup = 0;
      setLunge(null);
      // the dash closes the gap itself, which is the point of a lunging move
      if (sp.key === "dash") posRef.current.me = Math.min(X_MAX, posRef.current.me + 0.12);
      const reach = sp.key === "blast" ? 9 : ACT.kick.range + 0.06;
      if (Math.abs(posRef.current.me - posRef.current.op) > reach) {
        audioRef.current.sfx("miss"); say("me", T("พลาด!", "WHIFF", "落空"), "miss");
        later(() => setMyPose("ready"), 320);
        return;
      }
      comboRef.current += 1; setCombo(comboRef.current);
      setBestCombo(b => Math.max(b, comboRef.current));
      const R = sp.fx || {};
      /* fused? decided here, once, so the damage and the show agree */
      const fused = !!petSpec && !petOnly && petPic && petStage(petPic.bond) >= FUSION_STAGE && gauge >= 96;
      if (fused) {
        setGauge(0);
        petReact("fusion", 1000);
        say("me", T("รวมพลัง!", "FUSION!", "合体!"), "crit");
      }
      FLAGS.specialsLanded += 1;
      lastWasSpecialRef.current = true;
      const dmg = A.dmg * TAP_DMG * sp.dmg * RPG.spell * (fx.passive === "power" ? 1.25 : 1) * petDmg * petElemDmg * (burnRef.current > Date.now() ? 1.18 : 1) * (awakenRef.current > Date.now() ? 1.3 : 1)
        * (comeback ? COMEBACK_DMG : 1) * (suddenDeath ? SUDDEN_DEATH_DMG : 1)
        * (SFX.dmgDeal || 1) * (matchup === 1 ? 1 + MATCHUP_DMG : matchup === -1 ? 1 - MATCHUP_DMG : 1)
        * (synergy ? SYNERGY_DMG : 1)
        // a Virtuoso's opener is weak and grows with the phrase it is part of
        * (1 + (R.comboScale || 0) * comboRef.current)
        * (fused ? FUSION_DMG : 1);
      /* ── the class rider ──
         The part that makes three shared motions read as seven different
         movesets: the same input, the same cost, a different consequence. */
      if (R.multi) {
        // the Engineer's turret: one input, a burst
        for (let i = 0; i < R.multi; i++) later(() => hitOp(dmg, i === R.multi - 1 ? "ult" : "crit", sp.move, { noCounter: i > 0 }), i * 170);
      } else hitOp(dmg, "ult", sp.move, R.pierce ? { unblockable: true } : undefined);
      if (R.push) posRef.current.op = Math.min(X_MAX, posRef.current.op + R.push);
      if (R.stun) noteStunHit("op", Date.now());
      if (R.guardFill) {
        const gm = Math.min(GUARD_MAX, guardMtrRef.current + R.guardFill);
        guardMtrRef.current = gm; setGuardMtr(gm);
        say("me", T("การ์ดคืน", "GUARD UP", "格挡回复"), "block");
      }
      if (R.heal) {
        const h = Math.min(MY_MAX, hpRef.current.me + Math.round(MY_MAX * R.heal));
        hpRef.current.me = h; setMyHp(h);
        G.burst("me", .8, "#3ddc84"); say("me", "+" + Math.round(MY_MAX * R.heal), "heal");
      }
      if (R.gauge) setGauge(g => Math.min(100, g + R.gauge));
      if (R.teleport) {
        // the Ghost crosses up: it ends the move on the far side of them
        const opX2 = posRef.current.op;
        posRef.current.me = Math.min(X_MAX - GAP_MIN, Math.max(X_MIN, opX2 - GAP_MIN * 0.9));
        G.burst("me", 1, "#b98cff");
      }
      if (R.cull) {
        // the Tactician reads ahead: two wrong answers are gone before the
        // question is even asked — banked, because it is not asked yet
        cullNextRef.current = Math.max(cullNextRef.current, R.cull);
        if (q && q.opts.length>2) setCulled(shuffle(q.opts.filter(o => o !== q.ans)).slice(0, R.cull));
        say("me", T("อ่านเกมออก", "READ AHEAD", "预判"), "buff");
      }
      if (R.readCounter) { const nb = { ...buffRef.current, crit: 1 }; buffRef.current = nb; setBuffs(nb); }
    }, F.startup);
  }

  /** A throw goes through a guard, and only lands nose to nose. It is the
      answer to an opponent who has decided to just hold block. */
  function doThrow(now) {
    throwCdRef.current = now + THROW_CD;
    usedRef.current.thrown += 1;
    const F = FRAMES.throw;
    myAtkRef.current = { startup: now + F.startup, recover: now + F.startup + F.recover, act: "throw" };
    setMyPose("attack"); setLunge("me");
    audioRef.current.sfx("kick");
    later(() => {
      if (doneRef.current || !liveRef.current) return;
      myAtkRef.current.startup = 0; setLunge(null);
      if (Math.abs(posRef.current.me - posRef.current.op) > THROW_RANGE + 0.04) {
        say("me", T("คว้าพลาด", "THROW MISSED", "抓空"), "miss");
        later(() => setMyPose("ready"), 320);
        return;
      }
      // a good bot wriggles out of it; a novice does not
      if (Math.random() < BRAIN.throwEsc) {
        say("op", T("หลุด!", "TECH!", "受身!"), "block");
        audioRef.current.sfx("block");
        return;
      }
      FLAGS.throwsLanded += 1;
      // attack() only routes punch into a throw when the bot is holding block,
      // so a landed throw here IS a throw through a guard
      if (botRef.current.blockUntil > Date.now() - 400) FLAGS.threwGuarding = true;
      setBanner(T("ทุ่ม!", "THROW!", "投技!"));
      later(() => setBanner(null), 800);
      comboRef.current += 1; setCombo(comboRef.current);
      posRef.current.op = Math.min(X_MAX, posRef.current.op + KNOCKBACK * 3);
      hitOp(A.dmg * TAP_DMG * THROW_DMG * petDmg * petElemDmg * (burnRef.current > Date.now() ? 1.18 : 1) * (awakenRef.current > Date.now() ? 1.3 : 1) * (comeback ? COMEBACK_DMG : 1), "crit", "punch", { noCounter: true, unblockable: true });
    }, F.startup);
  }

  /* ── your attacks ──
     Every button is now three phases rather than one instant: a wind-up you
     are committed to, the frame it can land on (and the range is checked
     THEN, so an opponent who walks back beats it), and a recovery tail where
     you are open. That tail is what makes whiffing cost something, and it is
     the difference between a fight and a tapping contest. */
  function attack(act) {
    if(restRef.current) return;
    attackRef.current = attack;
    if (phase !== "action" || doneRef.current || !liveRef.current) return;
    const A2 = actFor(act); if (!A2) return;
    const now = Date.now();
    // hitstun, dizzy and your own recovery all lock you out — same rules the
    // bot plays by
    if (hitstunRef.current.me > now || dizzyUntilRef.current.me > now) return;
    if (myAtkRef.current.startup > now || myAtkRef.current.recover > now) return;
    if (now < cdRef.current[act] || now < guardUntil.current) return;

    // a motion in the buffer turns the same button into something else
    const sp = act==="saber" ? null : readMotion(act, now);
    if (sp && (freeSpecialRef.current || gauge >= SPECIAL_COST)) { doSpecial(sp, now); return; }

    // nose to nose against a guard, punch becomes a throw
    const gapNow = Math.abs(posRef.current.me - posRef.current.op);
    if (act === "punch" && gapNow <= THROW_RANGE && now >= throwCdRef.current
      && botRef.current.blockUntil > now) { doThrow(now); return; }

    lastWasSpecialRef.current = false;
    // the histogram the bot reads at the round break
    const U = usedRef.current;
    if (act === "punch" || act === "kick" || act==="saber") U.melee += 1; else U.ranged += 1;
    const F = FRAMES[A2.frame || act] || FRAMES.punch;
    const cd = A2.cd * RPG.cdMul * ((act === "rocket" || act === "missile") ? itemFx.rocketCdMul : 1);
    cdRef.current[act] = now + cd;
    if(act==="punch"||act==="kick") audioRef.current.sfx("swing");
    if(act==="saber"){
      audioRef.current.sfx("ignite");
      setSaberCooling(true);
      later(()=>setSaberCooling(false),cd);
      later(()=>setMyPose(p=>p.startsWith("saber")?"ready":p),saberMs(475));
    }
    if(act==="missile"){setMissileCooling(true);later(()=>setMissileCooling(false),cd);}
    setCool(c => ({ ...c, [act]: now + cd }));
    myAtkRef.current = { startup: now + F.startup, recover: now + F.startup + F.recover, act };
    {
      // a kick coils first (the chamber), then extends; a punch is too quick to show a coil
      const sp1 = act==="saber" ? drawSwordMove() : poseFor("me", A2.move, true);
      if(sp1==="saberTwin")later(()=>audioRef.current.sfx("swing"),saberMs(110));
      if (A2.move === "kick" && F.startup >= 100) { setMyPose("wind"); later(() => setMyPose(sp1), Math.round(F.startup * 0.5)); }
      else setMyPose(sp1);
    }
    later(() => resolveAttack(act, A2), F.startup);
  }

  /** The frame the attack can actually land on. */
  function resolveAttack(act, A2) {
    if (doneRef.current || !liveRef.current) return;
    myAtkRef.current.startup = 0;
    const now = Date.now();
    // a punch thrown from across the arena is a whiff, not a hit — and the
    // range is judged here, at the end of the wind-up, not when it was pressed
    if (Math.abs(posRef.current.me - posRef.current.op) > A2.range) {
      breakRun(); audioRef.current.sfx("miss");
      say("me", T("พลาด!", "WHIFF", "落空"), "miss");
      if(act!=="saber") later(() => setMyPose("ready"), 380);
      return;
    }
    // the bot is holding guard: chip it, and let them know a throw beats this
    if (botRef.current.blockUntil > now) {
      breakRun(); audioRef.current.sfx("block");
      G.burst("op", .6, "#5ce1ff"); G.shield("op", "#ff9a5c");
      say("op", T("มันกันไว้", "GUARDED", "被格挡"), "block");
      const chip = Math.max(1, Math.round(A.dmg * TAP_DMG * A2.dmg * 0.14));
      const cHp = Math.max(1, hpRef.current.op - chip);
      hpRef.current.op = cHp; setOpHp(cHp);
      practiceTip("throw", T("มันการ์ดอยู่ — เข้าไปประชิดแล้วกดต่อยเพื่อทุ่ม",
        "It is guarding — walk right up and press Punch to throw instead",
        "它在格挡 — 贴近后按拳击可以投技"));
      return;
    }
    const nb = { ...buffRef.current };
    comboRef.current += 1; setCombo(comboRef.current);
    setBestCombo(b => Math.max(b, comboRef.current));
    const comboK = Math.min(2.2, 1 + comboRef.current * (fx.passive === "streak" ? 0.08 : 0.04) * (SFX.comboGrowth || 1) * itemFx.comboGrowth);
    const isMelee = (MOVES[A2.move] || MOVES.punch).fx === "melee";
    let dmg = A.dmg * TAP_DMG * A2.dmg * comboK * (fx.passive === "power" ? 1.25 : 1) * petDmg * petElemDmg * (burnRef.current > Date.now() ? 1.18 : 1) * (awakenRef.current > Date.now() ? 1.3 : 1)
      * (comeback ? COMEBACK_DMG : 1) * (suddenDeath ? SUDDEN_DEATH_DMG : 1)
      * (SFX.dmgDeal || 1) * (isMelee ? (SFX.meleeDmg || 1) : 1)
      * (matchup === 1 ? 1 + MATCHUP_DMG : matchup === -1 ? 1 - MATCHUP_DMG : 1)
      * (synergy ? SYNERGY_DMG : 1)
      * (isMelee ? itemFx.meleeDmg : act === "fire" ? itemFx.fireDmg : 1);   // eslint-disable-line
    let kind = (act === "rocket" || act === "missile") ? "ult" : "hit";
    if (nb.crit > 0) { dmg *= 2.2; nb.crit = 0; kind = "crit"; buffRef.current = nb; setBuffs(nb); }
    if (nb.anthem > 0) { dmg *= 1.4; nb.anthem -= 1; buffRef.current = nb; setBuffs(nb); }
    if (overdrive) dmg *= 1.6 * itemFx.overdriveDmg;
    if (Math.random() < A.follow) { dmg *= 1.5; if (kind === "hit") kind = "crit"; }
    if (SFX.critChance && Math.random() < SFX.critChance) { dmg *= 1.5; if (kind === "hit") kind = "crit"; }
    if (itemFx.critChance && Math.random() < itemFx.critChance) { dmg *= 1.5; if (kind === "hit") kind = "crit"; }
    if (fx.passive === "repair") {
      const h = Math.min(MY_MAX, hpRef.current.me + 2); hpRef.current.me = h; setMyHp(h);
    }
    setGauge(g => Math.min(100, g + (A.charge * (fx.passive === "resonate" ? 1.3 : 1) * petSp * (comeback ? COMEBACK_GAUGE : 1) * (SFX.gauge || 1) * (synergy ? SYNERGY_GAUGE : 1) * itemFx.gaugeMul) / 4));
    hitOp(dmg, kind, A2.move, {meleeInput:act==="punch"||act==="kick"||act==="saber"});
  }

  function jump() {
    if (phase !== "action" || doneRef.current || !liveRef.current) return;
    const now = Date.now();
    if (hitstunRef.current.me > now || dizzyUntilRef.current.me > now) return;
    if (myAtkRef.current.recover > now) return;
    if (now < jumpGateRef.current) return;
    // cdRef.current.jump anchors the footwork effect's arc-height math below,
    // which hardcodes JUMP_CD as the offset back to jump-start — it has to
    // stay tied to that same constant. The item's cooldown discount is
    // tracked separately, in the ready-to-jump-again gate only.
    usedRef.current.jump += 1;
    cdRef.current.jump = now + JUMP_CD;
    jumpGateRef.current = now + JUMP_CD * itemFx.jumpCdMul;
    setCool(c => ({ ...c, jump: jumpGateRef.current }));
    airRef.current.me = 1;
    audioRef.current.sfx("jumpJet");
    later(() => { airRef.current.me = 0; setMyAir(0); if(liveRef.current)audioRef.current.sfx("landMetal"); }, JUMP_MS);
  }

  function guard() {
    if (phase !== "action" || doneRef.current || !liveRef.current) return;
    const now = Date.now();
    if (hitstunRef.current.me > now || dizzyUntilRef.current.me > now) return;
    // staggered means exactly this: the guard button does nothing
    if (staggerRef.current > now) {
      say("me", T("การ์ดไม่ได้!", "NO GUARD!", "无法格挡!"), "dmg");
      return;
    }
    if (guardMtrRef.current < GUARD_HIT_COST) {
      say("me", T("การ์ดหมด", "GUARD EMPTY", "格挡耗尽"), "dmg");
      return;
    }
    if (now < guardCd.current) return;
    lastGuard.current = now;
    guardUntil.current = now + GUARD_MS; guardCd.current = now + GUARD_CD;
    usedRef.current.guard += 1;
    roundGuardRef.current += 1;
    setGuarding(true);
    audioRef.current.sfx("charge");
    G.burst("me", .6, "#5ce1ff");
    later(() => setGuarding(false), GUARD_MS);
  }

  /* ── footwork and the bot's brain ──
     One 60ms tick runs the whole floor: it walks you, thinks for the bot,
     moves it, and eases both jumps.

     The bot used to be a metronome — a timer that dealt damage on a schedule
     whether or not it was standing anywhere near you, which is why the arena
     never read as a fight. It plays by the player's rules now. It walks
     itself into range. It winds up, and that wind-up is visible, which is
     the window to block it or hit it first. If it whiffs it stands in its
     own recovery long enough to be punished. It reads incoming attacks and
     blocks some of them. Which tier you picked is exactly how good it is at
     each of those four things, and nothing else. */
  useEffect(() => {
    if (phase !== "action" || doneRef.current) return;
    const id = setInterval(() => {
      if (doneRef.current) return;
      const now0 = Date.now();
      // HITSTOP: the frame a blow connects, nothing moves — not the fighters,
      // not the bot's brain, not the round clock. Everything resumes together.
      if (hitstopRef.current > now0 || restRef.current || gfxHoldRef.current) return;
      const dt = 0.06;
      /* The pet trails the robot at a fixed heel-distance, springing rather
         than snapping — a companion that matched position exactly would look
         welded on again, just at an offset. */
      {
        // in a beast round the creature comes off the heel and leads
        const want = beastRef.current
          ? Math.min(X_MAX - 0.04, posRef.current.me + 0.1)
          : Math.max(X_MIN - 0.06, posRef.current.me - 0.115);
        const dxp = want - petXRef.current;
        petXRef.current += dxp * 0.14;
        if (Math.abs(dxp) > 0.002) setPetX(petXRef.current);
      }
      const now = now0;
      const P = posRef.current;
      // guard comes back on its own, slowly, so a broken guard is a real
      // setback rather than a permanent one
      if (guardMtrRef.current < GUARD_MAX && guardUntil.current < now) {
        const gm = Math.min(GUARD_MAX, guardMtrRef.current + GUARD_REGEN * dt);
        guardMtrRef.current = gm;
        // the bar is small; 4-point steps look the same and re-render the fight 2x/s, not 8x/s
        setGuardMtr(prev => (Math.abs(prev - gm) < 4 && gm < GUARD_MAX ? prev : gm));
      }
      if (staggerRef.current && staggerRef.current <= now) { staggerRef.current = 0; setStagger(false); }
      const stunnedMe = hitstunRef.current.me > now || dizzyUntilRef.current.me > now;
      if (dirRef.current && !stunnedMe) P.me = Math.min(X_MAX, Math.max(X_MIN, P.me + dirRef.current * WALK * RPG.walk * ((dirSince.current && Date.now() - dirSince.current > 350) ? 1.8 : 1) * dt));
      // no key held and nobody within reach: ease off the wall instead of parking in the corner
      else if (!stunnedMe && !dirRef.current && P.me < 0.24 && Math.abs(P.op - P.me) > ACT.kick.range * 1.3) P.me = Math.min(0.24, P.me + 0.10 * dt);

      const bot = botRef.current;
      const gap = Math.abs(P.op - P.me);
      const botStunned = hitstunRef.current.op > now || dizzyUntilRef.current.op > now;
      const botBusy = bot.startup > now || bot.recover > now || bot.blockUntil > now;

      if (liveRef.current && !botStunned) {
        // ── the wind-up has finished: this is the instant it can land ──
        if (bot.startup && bot.startup <= now) {
          const act = bot.act || "punch";
          // a special carries its own damage/range/move and is otherwise
          // resolved exactly like a button, so this branch stays one branch
          const A2 = (act === "special" && bot.spDef) ? bot.spDef
            : (act === "super" && bot.spDef) ? bot.spDef
            : (ACT[act] || ACT.punch);
          bot.startup = 0;
          bot.recover = now + BRAIN.recover * (chillRef.current > now ? 1.45 : 1);
          bot.state = "recover";
          setBotTell(false);
          if (gap <= A2.range) {
            hitMe(B.dmg * tier.dmgK * BOT_DMG * A2.dmg * 0.62
              * (suddenDeathRef.current ? SUDDEN_DEATH_DMG : 1), A2.move);
            /* ── the chain ──
               A bot that throws one attack and then stands in its recovery is
               a bot you trade with for free. From `ace` up a landed hit can
               buy it a second one on a short startup, which is what turns
               "I got hit" into "I am being combo'd" and is the single thing
               that makes the top tiers feel like they are pressing you. */
            if (hasTrait(tier, "chain") && Math.random() < BOT_CHAIN_CHANCE && hpRef.current.me > 0) {
              const nxt = Math.random() < .55 ? "punch" : "kick";
              bot.act = nxt; bot.spDef = null;
              bot.startup = now + Math.round(BRAIN.startup * 0.55);
              bot.recover = 0; bot.state = "startup";
              setBotTell(true);
            }
            // its gauge fills on contact, the same way yours does
            if (hasTrait(tier, "super")) {
              botGaugeRef.current = Math.min(BOT_SUPER_AT, botGaugeRef.current + 16);
              setBotGauge(botGaugeRef.current);
            }
          } else {
            // whiffed into thin air, and now it has to stand there and wear it
            audioRef.current.sfx("miss");
            setOpPose(poseFor("op", A2.move, true));
            say("op", T("พลาด!", "WHIFF", "落空"), "miss");
            later(() => setOpPose("ready"), 320);
            practiceTip("punish", T("มันพลาด — ตอนนี้แหละ สวนกลับเลย!",
              "It whiffed — that gap right there is your free punish",
              "它落空了 — 这就是你的反击机会"));
          }
        } else if (!botBusy) {
          const DM = practice ? dummyRef.current : "spar";
          // ── the dummy overrides the brain entirely in the lab ──
          if (DM !== "spar") {
            if (DM === "block") {
              bot.blockUntil = now + 420; bot.state = "block"; setBotGuard(true);
              later(() => setBotGuard(false), 420);
            } else if (DM === "counter" && myAtkRef.current.recover > now && gap <= ACT.kick.range) {
              // it punishes the instant you are in recovery, every time —
              // which is the only way to learn where your own recovery ends
              bot.act = "punch"; bot.startup = now + 90; bot.state = "startup"; setBotTell(true);
            } else if (DM === "grab" && gap <= THROW_RANGE + 0.04 && now >= botThrowCdRef.current) {
              botThrowCdRef.current = now + THROW_CD;
              bot.recover = now + BRAIN.recover * (chillRef.current > now ? 1.45 : 1); bot.state = "recover";
              setLunge("op"); later(() => setLunge(null), 420);
              audioRef.current.sfx("kick");
              say("me", T("โดนทุ่ม!", "THROWN!", "被投!"), "dmg");
              hitMe(B.dmg * tier.dmgK * BOT_DMG * THROW_DMG * 0.45, "punch", { unblockable: true, noCounter: true });
            } else bot.state = DM === "grab" ? "approach" : "idle";
          }
          /* ── the super ──
             One per round, from `elite` up, on a gauge it fills by landing
             hits. Telegraphed for a very long time on purpose: it is meant to
             be the moment you have to do something about, not the moment you
             find out you are dead. */
          else if (hasTrait(tier, "super") && !botSuperUsedRef.current
            && botGaugeRef.current >= BOT_SUPER_AT && gap <= 0.55) {
            botSuperUsedRef.current = true;
            botGaugeRef.current = 0; setBotGauge(0);
            bot.act = "super";
            bot.spDef = { dmg: 5.4, range: 0.6, move: ULT_MOVE[oppCls] || "cannon" };
            bot.startup = now + Math.round(BRAIN.startup * 2.6);
            bot.state = "startup"; setBotTell(true);
            audioRef.current.sfx("charge");
            G.flash("#ff2d55", .45, .4);
            setBanner(T("คู่ต่อสู้ปล่อยท่าไม้ตาย!", "OPPONENT SUPER INCOMING!", "对手释放终极技！"));
            later(() => setBanner(null), 1500);
            practiceTip("botsuper", T("ท่าไม้ตายของมันเล็งนาน — ถอยออกให้พ้นระยะหรือกันไว้",
              "Its super telegraphs for ages — walk out of range or hold guard",
              "它的终极技前摇很长 — 退出距离或格挡"));
          }
          /* ── the whiff punish ──
             From `overlord` up it does not wait to see whether you are still
             swinging: the frame your attack misses, it is already moving. */
          else if (hasTrait(tier, "whiffpunish") && myAtkRef.current.recover > now
            && myAtkRef.current.startup === 0 && gap <= ACT.kick.range) {
            bot.act = Math.random() < .5 ? "punch" : "kick"; bot.spDef = null;
            bot.startup = now + Math.round(BRAIN.startup * 0.5);
            bot.state = "startup"; setBotTell(true);
          }
          /* ── reading your specials ──
             `legend` only. Your motion special has a startup like anything
             else, and at the very top the bot is looking for it. */
          else if (hasTrait(tier, "readinput") && myAtkRef.current.startup > now
            && myAtkRef.current.act && FRAMES[myAtkRef.current.act] && gap < 0.55
            && Math.random() < 0.85) {
            bot.blockUntil = now + 460; bot.state = "block"; setBotGuard(true);
            later(() => setBotGuard(false), 460);
          }
          /* ── its own special ──
             From `veteran` up, off a cooldown, when it is close enough for one
             to make sense. */
          else if (hasTrait(tier, "special") && now >= botSpCdRef.current
            && gap <= 0.55 && Math.random() < BOT_SP_CHANCE) {
            const bsp = BOT_SPECIALS[Math.floor(Math.random() * BOT_SPECIALS.length)];
            botSpCdRef.current = now + BOT_SP_CD;
            bot.act = "special"; bot.spDef = bsp;
            bot.startup = now + Math.round(BRAIN.startup * 1.5);
            bot.state = "startup"; setBotTell(true);
            audioRef.current.sfx("charge");
            setBanner(tr3(bsp, lang).toUpperCase());
            later(() => setBanner(null), 900);
          }
          // ── you are holding guard, so it throws you ──
          // guard stops strikes and nothing else. That mixup is the oldest
          // decision in the genre and it has to cut both ways, or holding
          // block would simply be the correct answer to everything.
          // A guard invites a throw from anyone. A GRAPPLER does not wait to be
          // invited — walking into its range at all is the mistake.
          else if (gap <= THROW_RANGE + 0.04 && now >= botThrowCdRef.current
            && ((now < guardUntil.current && Math.random() < BRAIN.aggro * 0.4)
              || Math.random() < STYLE.grab * ADAPT.grab)) {
            botThrowCdRef.current = now + THROW_CD;
            bot.recover = now + BRAIN.recover * (chillRef.current > now ? 1.45 : 1); bot.state = "recover";
            setBotTell(false); setLunge("op");
            later(() => setLunge(null), 420);
            audioRef.current.sfx("kick");
            say("me", T("โดนทุ่ม!", "THROWN!", "被投!"), "dmg");
            hitMe(B.dmg * tier.dmgK * BOT_DMG * THROW_DMG * 0.45 * (BOSS === "grip" ? 2 : 1), "punch", { unblockable: true, noCounter: true });
            practiceTip("thrown", T("การ์ดกันหมัดได้ แต่กันทุ่มไม่ได้ — ถอยหรือกระโดดบ้าง",
              "Guard stops strikes, not throws — walk back or jump instead of holding it",
              "格挡挡得住打击，挡不住投技 — 试着后退或跳跃"));
          } else if (myAtkRef.current.startup > now && gap < 0.45 && Math.random() < BRAIN.block) {
            bot.blockUntil = now + 380; bot.state = "block"; setBotGuard(true);
            later(() => setBotGuard(false), 380);
          } else if (gap <= ACT.kick.range && Math.random() < BRAIN.aggro * 0.5) {
            // ── in range: commit to something, and telegraph it ──
            // a confident bot will throw its heaviest move out, which hurts
            // badly if it lands and is the longest punish in the game if it
            // does not — the same bet the player makes with the rocket
            const heavy = BRAIN.aggro > 0.6 && Math.random() < STYLE.heavy;
            const roll = Math.random();
            bot.act = heavy ? "rocket"
              : roll < STYLE.wPunch ? "punch"
              : roll < STYLE.wPunch + STYLE.wKick ? "kick" : "fire";
            bot.spDef = null;
            bot.startup = now + BRAIN.startup * (heavy ? 1.9 : 1);
            bot.state = "startup";
            setBotTell(true);
            setOpPose("ready");
          } else if (gap > ACT.kick.range) {
            /* ── out of range ──
               Where a bot goes when it cannot hit you is most of its
               personality. A rusher closes every time (poke .04, gap .20). A
               zoner would rather stay out here and throw lasers (poke .42,
               gap .60) and only walks in if you run away from it. */
            const roll = Math.random();
            if (roll < BRAIN.jump && airRef.current.op === 0) {
              airRef.current.op = 1;
              later(() => { airRef.current.op = 0; setOpAir(0); }, JUMP_MS);
              bot.state = "jumpin";
            } else if (roll < BRAIN.jump + STYLE.poke) {
              bot.act = "fire"; bot.startup = now + BRAIN.startup; bot.state = "startup"; setBotTell(true);
            } else if (gap > STYLE.gap * 1.2) {
              bot.state = "approach";
            } else {
              bot.state = "spacing";
            }
          } else {
            bot.state = "spacing";
          }
        }
      }

      // ── how the bot's current state moves it ──
      let botDir = 0;
      if (liveRef.current && !botStunned && bot.startup <= now && bot.blockUntil <= now) {
        if (bot.state === "approach" || bot.state === "jumpin") botDir = -1;      // close on the player
        else if (bot.state === "recover") botDir = 0;                              // committed, cannot move
        // hold the distance the style wants: step out if crowded, step in if
        // the player has drifted further away than it likes to fight
        else if (bot.state === "spacing") {
          // never back INTO the wall to make room: with the wall behind it the bot stays
          // and fights (owner, 2026-10-10: robots got stuck against a side)
          const wallBehind = P.op > X_MAX - 0.14;
          botDir = gap < STYLE.gap * 0.85 ? (wallBehind ? 0 : 1) : gap > STYLE.gap * 1.15 ? -1 : 0;
        }
        // out of reach of anything and drifting toward an edge: walk back to the middle
        if (botDir === 0 && P.op > 0.76 && gap > ACT.kick.range * 1.3) botDir = -0.7;
      }
      const botSpeed = bot.state === "jumpin" ? 1.5 : 1;
      P.op = Math.min(X_MAX, Math.max(X_MIN, P.op + botDir * WALK * 0.68 * botSpeed * dt));
      if (P.op - P.me < GAP_MIN) P.op = Math.min(X_MAX, P.me + GAP_MIN);
      // both fighters standing still is the common case between exchanges
      setMyX(prev => (Math.abs(prev - P.me) < 0.0008 ? prev : P.me));
      setOpX(prev => (Math.abs(prev - P.op) < 0.0008 ? prev : P.op));
      // whose back is on the wall. Announced once per trip into the corner so
      // it reads as a thing that HAPPENED rather than a permanent label.
      const cMe = P.me <= X_MIN + CORNER_ZONE, cOp = P.op >= X_MAX - CORNER_ZONE;
      setCorner(c => {
        if (c.me === cMe && c.op === cOp) return c;
        if (cMe && !c.me) {
          say("me", T("จนมุม!", "CORNERED!", "被逼入角落!"), "dmg");
          practiceTip("corner", T("หลังติดกำแพง — ถอยไม่ได้และเจ็บกว่าเดิม กระโดดข้ามไปอีกฝั่ง",
            "Back to the wall: you cannot retreat and everything hurts more — jump out over it",
            "背靠墙角：无法后退且受伤更重 — 用跳跃换边"));
        }
        if (cOp && !c.op) say("op", T("จนมุม!", "CORNERED!", "被逼入角落!"), "crit");
        return { me: cMe, op: cOp };
      });

      // a jump is a half sine, so it leaves and lands instead of teleporting
      const h = airRef.current.me ? Math.sin(Math.PI * Math.min(1, (JUMP_MS - Math.max(0, cdRef.current.jump - JUMP_CD + JUMP_MS - now)) / JUMP_MS)) : 0;
      const mh = airRef.current.me ? Math.max(0.05, h) : 0;
      setMyAir(prev => (Math.abs(prev - mh) < 0.002 ? prev : mh));
      const oh = airRef.current.op ? 0.85 : 0;
      setOpAir(prev => (prev === oh ? prev : oh));
      G.setPos(P.me, P.op, airRef.current.me ? Math.max(0.05, h) : 0, oh);

      // ── the round clock ──
      if (liveRef.current) {
        roundClockRef.current += 60;
        const rl = Math.max(0, ROUND_TIME - roundClockRef.current);
        /* The clock is DISPLAYED as whole seconds, so pushing a new value 16
           times a second asked React to reconcile the entire arena tree 16
           times to change nothing. Only publish it when the digit moves. */
        setRoundLeft(prev => (Math.ceil(prev / 1000) === Math.ceil(rl / 1000) && rl > 0 ? prev : rl));
        if (rl <= 0) {
          // time up hands the round to whoever is further ahead
          const mFrac = hpRef.current.me / MY_MAX, oFrac = hpRef.current.op / OP_MAX;
          roundOver(mFrac >= oFrac ? "me" : "op", true);
        }
      }

      // the delayed bar eases down toward the real one, arcade-style
      setChipHp(c => {
        const tm = hpRef.current.me / MY_MAX, to = hpRef.current.op / OP_MAX;
        const ease = (a, b) => (Math.abs(a - b) < 0.004 ? b : a + (b - a) * 0.16);
        const me = ease(c.me, tm), op = ease(c.op, to);
        // returning the SAME object once it has settled lets React bail out of
        // the render entirely, instead of re-rendering to identical numbers
        // for the whole of the fight the bar is not moving
        return (me === c.me && op === c.op) ? c : { me, op };
      });
    }, 60);
    return () => clearInterval(id);
  }, [phase, G, tier]);

  /* ── the wave clock, and the bot that fights through it ──
     Sudden death suspends the clock entirely: there is no question to ask
     until one side lands the deciding blow, so the normal music countdown just
     stands down rather than sneaking in one more quiz mid-showdown. */
  useEffect(() => {
    if (phase !== "action" || doneRef.current || suddenDeath) return;
    const total = WAVES[Math.min(wave - 1, WAVES.length - 1)];
    // the clock only runs while the round is live: no question arrives in the
    // middle of ROUND 2 being announced
    let el=0,last=performance.now();
    const syncVisibility=()=>{last=performance.now()};
    document.addEventListener("visibilitychange",syncVisibility);
    const id=setInterval(()=>{
      const now=performance.now(), delta=now-last;
      last=now;
      if(document.hidden || doneRef.current || !liveRef.current || restRef.current || gfxHoldRef.current)return;
      el+=delta;
      /* the bar moves every 100ms but React only hears about whole seconds:
         this alone was 10 re-renders of the fight a second */
      const lf = Math.max(0, total - el); leftLive.current = lf;
      if (waveBarEl.current) waveBarEl.current.style.width = `${(lf / total) * 100}%`;
      setLeft(prev => (Math.ceil(prev / 1000) === Math.ceil(lf / 1000) ? prev : lf));
      if (el >= total) { clearInterval(id); toQuiz(); }
    }, 100);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange",syncVisibility);
    };
  }, [phase, wave, suddenDeath]);

  /* The bot's aggression, rather than a fixed damage timer, is what the tier
     and the wave now scale — the AI tick above decides when it actually
     swings. Sudden death makes it commit to everything it sees. */
  useEffect(() => {
    if (phase !== "action" || doneRef.current) return;
    const base = BOT_BRAIN[tier.key] || BOT_BRAIN.veteran;
    const rush = 1 + (wave - 1) * 0.05 + (suddenDeath ? 0.6 : 0);
    // tier is how good it is; style is who it is; ADAPT is what it just
    // learned about you. All three multiply the same six numbers.
    BRAIN.aggro = Math.min(0.98, base.aggro * rush * STYLE.aggro * ADAPT.aggro);
    BRAIN.startup = Math.round(base.startup * (SFX.botGap || 1) / (suddenDeath ? 1.35 : 1));
    BRAIN.recover = Math.round(base.recover * (SFX.botGap || 1) * (BOSS === "relentless" ? 0.55 : 1));
    BRAIN.block = Math.min(0.95, base.block * STYLE.block * ADAPT.block);
    BRAIN.jump = Math.min(0.55, base.jump * STYLE.jump * ADAPT.jump);
    // the IRON GRIP boss trades its own escape for a throw that hurts twice
    BRAIN.throwEsc = BOSS === "grip" ? 0 : base.throwEsc;
  }, [phase, wave, round, tier, suddenDeath]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* Say out loud who this is and what it is allowed to do. A style you cannot
     name is just inconsistency, and a boss rule you have to infer from being
     killed by it is not a rule, it is a bug report. */
  useEffect(() => {
    const t0 = ROUND_INTRO_MS + FIGHT_CALL_MS + 200;
    later(() => {
      setBanner(T(`คู่ต่อสู้: ${STYLE.th}`, `OPPONENT STYLE: ${STYLE.en.toUpperCase()}`, `对手风格：${STYLE.zh}`));
      later(() => setBanner(null), 1900);
    }, t0 - 200);
    // the tier's traits, named. A bot that suddenly has an ultimate and never
    // said so is not difficulty, it is a surprise.
    if (tier.traits && tier.traits.length) {
      later(() => {
        setBanner("⚔ " + tier.traits.map(k => tr3(TRAIT_TEXT[k] || {}, lang)).filter(Boolean).join(" · "));
        later(() => setBanner(null), 2800);
      }, t0 + 1900);
    }
    if (BOSS && BOSS_RULES[BOSS]) {
      later(() => {
        setBanner("⚠ " + tr3(BOSS_RULES[BOSS], lang));
        audioRef.current.sfx("bell");
        later(() => setBanner(null), 2600);
        // after the trait line above, not on top of it
      }, t0 + (tier.traits && tier.traits.length ? 4900 : 2000));
    }
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* ── the knowledge break ── */
  function toQuiz() {
    if (doneRef.current) return;
    setPhase("quiz");
    setQ(null); setCulled([]); setLocked(false); setReveal(null);
    beginQuestion();
    setMyPose("ready"); setOpPose("ready");
    audioRef.current.sfx("bell");
    G.flash("#ffffff", .32, .3);

  }

  /** The question is built HERE, on a deliberate press, so nothing can be
      answered by a finger that was already moving. */
  function arenaQuestion(kind) {
    if(wave>3)return makeQuestion(lang,kind);
    const {q,notes,answer}=missingDegree(lang,wave);
    return {tag:"degree",choiceOnly:true,q:q.q,ans:answer,opts:q.opts.map(o=>o.label),
      teach:{notes,hi:[answer],label:q.teach.why}};
  }
  function beginQuestion() {
    if (doneRef.current) return;
    const nq = arenaQuestion(weightedTag());
    setQ(nq); setPicked([]);
    // whatever was banked while the arena was still swinging is spent now
    const n = cullNextRef.current; cullNextRef.current = 0;
    setCulled(n > 0 && nq.opts.length>2 ? shuffle(nq.opts.filter(o => o !== nq.ans)).slice(0, n) : []);
    setArming(true);
    later(()=>{quizStartRef.current=Date.now();setArming(false);},350);
    if (playUi) playUi("click");
  }

  /** A piano has one key for F# and one for Gb, and they are the same key. So
      a note answer is judged on the PITCH the learner picked, never on the
      spelling — which they were never offered a way to choose. Chord-name
      questions have no key to press and stay an exact match. */
  function isRight(choice, qq) {
    if (choice == null || !qq) return false;
    if (qq.tag === "build") return choice === qq.ans;
    if (!PLAYABLE[qq.tag]) return choice === qq.ans;
    if (qq.tag === "scale" && qq.inScale) {
      try { const pc = parseName(choice).pc; return !qq.inScale.some(n => parseName(n).pc === pc); } catch (e) { /* fall through to the single answer */ }
    }
    try { return parseName(choice).pc === parseName(qq.ans).pc; } catch (e) { return choice === qq.ans; }
  }

  const [picked, setPicked] = useState([]);
  function tapBuild(name) {
    if (locked || doneRef.current || !q || q.tag !== "build") return;
    const pc = parseName(name).pc;
    if (picked.includes(pc)) return;
    if (!q.need.includes(pc)) { answer(name); return; }
    const np = [...picked, pc]; setPicked(np);
    if (np.length >= q.need.length) answer(q.ans);
  }

  const answeredRef=useRef(null);
  function resumeQuiz(question) {
    if(!question || answeredRef.current!==question || doneRef.current)return;
    answeredRef.current=null;
    setReveal(null);setQ(null);setBanner(null);setOverdrive(false);
    nextWave();
  }
  function answer(choice) {
    if (!q || arming || locked || answeredRef.current===q || doneRef.current) return;
    answeredRef.current=q;
    setLocked(true);
    setReveal({q,chosen:choice,correct:isRight(choice,q),until:Date.now()+600});
    later(()=>resumeQuiz(q),2200);
    const took = Date.now() - quizStartRef.current;
    const usedForesee = buffRef.current.foresee > 0;
    const right = usedForesee ? true : isRight(choice, q);
    if (usedForesee) { const nb = { ...buffRef.current, foresee: 0 }; buffRef.current = nb; setBuffs(nb); }
    // an auto-answered question teaches nothing about the player's real
    // accuracy, so it must not corrupt the weak-spot signal either way
    if (!usedForesee) bumpWeak(q.tag, right);
    askedRef.current += 1; setAsked(askedRef.current);
    if (right) {
      correctRef.current += 1; setCorrect(correctRef.current);
      /* ── the speed tiers ──
         Every correct answer used to pay exactly the same whether it came
         back in one second or in twenty. Knowing a thing and working it out
         are different skills, and only one of them is the one being taught,
         so only one of them fills the gauge outright. */
      const fast = took <= FAST_MS, quick = took <= QUICK_MS;
      scoreRef.current += Math.round(250 * (fast ? 1.6 : quick ? 1.25 : 1) * (SFX.scoreMul || 1));
      setScore(scoreRef.current);
      const healFrac = (SFX.healPerCorrect || 0) + itemFx.healPerCorrect;
      if (healFrac) {
        const h = Math.min(MY_MAX, hpRef.current.me + Math.round(MY_MAX * healFrac));
        hpRef.current.me = h; setMyHp(h);
      }
      if (fast) {
        FLAGS.fastAnswers += 1;
        setGauge(100);
        freeSpecialRef.current = true; setFreeSpecial(true);
      } else setGauge(g => Math.min(100, g + (quick ? 34 : 17)));
      setBanner(fast ? T("ทันใจ! เกจเต็ม + ท่าไม้ตายฟรี", "PERFECT READ! Gauge full + free special", "神速！能量全满 + 免费必杀")
        : quick ? T("เร็ว! OVERDRIVE", "QUICK! OVERDRIVE", "迅速！超载")
        : T("OVERDRIVE!", "OVERDRIVE!", "超载!"));
      setOverdrive(true);
      audioRef.current.sfx("ult");
      G.flash(fast ? "#ffd23f" : clsInfo.c, fast ? .6 : .45, .4);
      // three staged hits, so a right answer is the loudest thing in the round
      const bonus = fast ? 1.35 : quick ? 1.15 : 1;
      [0, 260, 520].forEach((d, i) => later(() => hitOp(A.dmg * 4.5 * bonus, i === 2 ? "ult" : "crit", null, { noCounter: true }), d));

    } else {
      setBanner(T("ตอบผิด! เสียหลัก", "WRONG! STAGGERED", "答错！踉跄"));
      audioRef.current.sfx("miss");
      later(() => punish(), 320);

    }
  }

  /** The price of a wrong answer. Deliberately NOT routed through hitMe: guard,
      evasion, the free-miss grace and every buff are bypassed, because none of
      them has anything to do with knowing the note.

      It used to be a flat 30% of the pool and nothing else — a tax, paid and
      immediately forgotten, and three of them ended a fight no matter how
      well it was being played. Now it is a small sting plus a STAGGER: three
      seconds with no guard and half again the damage taken. The severity is
      the same if the opponent capitalises, and it is survivable if you make
      space instead of standing there — which is a thing you can get better
      at, unlike a subtraction. */
  function punish() {
    if (doneRef.current) return;
    const d = Math.max(1, Math.round(MY_MAX * WRONG_CHIP * (1 - itemFx.punishReduce)));
    const mHp = Math.max(0, hpRef.current.me - d);
    hpRef.current.me = mHp; setMyHp(mHp);
    breakRun(); comboRef.current = 0; setCombo(0);
    if (mHp > 0) beginStagger(T("เซ! กันไม่ได้ 3 วิ", "STAGGERED! No guard, 3s", "踉跄！3 秒无法格挡"));
    // the weekly FEEDER boss is the one opponent your mistakes actually feed
    if (BOSS === "feed") {
      const oh = Math.min(OP_MAX, hpRef.current.op + Math.round(OP_MAX * 0.12));
      hpRef.current.op = oh; setOpHp(oh);
      G.burst("op", 1, "#3ddc84"); say("op", "+" + Math.round(OP_MAX * 0.12), "heal");
    }
    practiceTip("wronganswer", T("ตอบผิดแล้วจะเซ — ถอยห่างไว้ก่อนจนกว่าจะหาย",
      "A wrong answer staggers you — back off and make space until it wears off",
      "答错会踉跄 — 先拉开距离撑过去"));
    /* the opponent's biggest move, staged so it reads as an execution rather
       than another chip hit */
    const mv = ULT_MOVE[oppCls] || "cannon";
    setOpPose(MOVES[mv].pose); setMyPose("hit");
    setLunge("op"); setShake(3);
    strike("op", "ult", "#ff2d55", mv);
    later(() => { G.boom("me", 3, "#ff2d55"); G.flash("#ff2d55", .7, .5); audioRef.current.sfx("boom"); setShake(3); }, 260);
    later(() => { G.boom("me", 2.2, "#ffd23f"); audioRef.current.sfx("boom"); }, 520);
    later(() => { setLunge(null); setShake(0); }, 900);
    say("me", "-" + Math.round(WRONG_CHIP * (1 - itemFx.punishReduce) * 100) + "%", "dmg");
    if (mHp <= 0) later(() => roundOver("op"), 760);
  }

  function nextWave() {
    if (doneRef.current) return;
    if (hpRef.current.me <= 0 || hpRef.current.op <= 0) { finish(); return; }
    if (wave >= WAVES.length) {
      // still close after the full eight rounds — one last exchange at
      // double damage decides it outright, instead of a percentage doing the
      // deciding silently while the screen just says "time's up"
      const mFrac = hpRef.current.me / MY_MAX, oFrac = hpRef.current.op / OP_MAX;
      if (!suddenDeathRef.current && Math.abs(mFrac - oFrac) < SUDDEN_DEATH_MARGIN) {
        suddenDeathRef.current = true; setSuddenDeath(true);
        setBanner(T("⚡ ยกชี้ขาด! ดาเมจ 2 เท่า", "⚡ SUDDEN DEATH! 2× DAMAGE", "⚡ 生死决战！伤害 2 倍"));
        audioRef.current.sfx("bell"); G.flash("#ff2d55", .5, .4);
        later(() => setBanner(null), 2000);
        setLocked(false); setPhase("action");
        later(() => { if (!doneRef.current) finish(); }, SUDDEN_DEATH_TIMEOUT);
        return;
      }
      finish(); return;
    }
    setWave(w => w + 1);
    leftLive.current = WAVES[Math.min(wave, WAVES.length - 1)]; setLeft(leftLive.current);
    // a healer pet patches you up between waves
    if (PET && PET.k === "heal") {
      const h = Math.min(MY_MAX, hpRef.current.me + Math.round(MY_MAX * PET.v));
      hpRef.current.me = h; setMyHp(h);
      G.burst("me", .9, "#3ddc84"); say("me", "+" + Math.round(MY_MAX * PET.v), "heal");
    }
    setLocked(false); setPhase("action");
  }

  /* ── skills ── */
  function useActive() {
    if (doneRef.current || Date.now() < skCd.current.a) return;
    skCd.current.a = Date.now() + SK_CD_ACTIVE; setSkTick(t => t + 1); later(() => setSkTick(t => t + 1), SK_CD_ACTIVE);
    const k = fx.active, nb = { ...buffRef.current };
    if (k === "crit") { nb.crit = 1; say("me", tr3(FX_TEXT.crit, lang), "buff"); }
    else if (k === "block") { nb.block = 1; say("me", tr3(FX_TEXT.block, lang), "buff"); }
    else if (k === "cull") {
      // works on the question on screen, or on the next one if there is none
      if (q && q.opts.length>2) setCulled(shuffle(q.opts.filter(o => o !== q.ans)).slice(0, 2));
      else cullNextRef.current = Math.max(cullNextRef.current, 2);
      say("me", tr3(FX_TEXT.cull, lang), "buff");
    }
    else if (k === "reroll") { if (q) { setQ(arenaQuestion(weightedTag())); setCulled([]); setPicked([]); } say("me", tr3(FX_TEXT.reroll, lang), "buff"); }
    else if (k === "patch") {
      const h = Math.min(MY_MAX, hpRef.current.me + Math.round(MY_MAX * 0.14));
      hpRef.current.me = h; setMyHp(h);
      audioRef.current.sfx("heal"); G.burst("me", .9, "#3ddc84"); say("me", "+" + Math.round(MY_MAX * .14), "heal");
    }
    else if (k === "anthem") { nb.anthem = 3; say("me", tr3(FX_TEXT.anthem, lang), "buff"); }
    else if (k === "sustain") { nb.sustain = 1; say("me", tr3(FX_TEXT.sustain, lang), "buff"); }
    buffRef.current = nb; setBuffs(nb);
    if (k !== "patch") audioRef.current.sfx("charge");
    if (playUi) playUi("click");
  }

  /* ── the super, and the question inside it ──
     The ultimate is the one moment a fight already stops for, so it is the
     one place a question costs nothing in pace. Two seconds, one answer:
     right doubles it and the cinematic plays in full, wrong halves it. It is
     the only mechanic in the game where knowing the theory and winning the
     fight are literally the same button press. */
  function useUlt() {
    if (doneRef.current || Date.now() < skCd.current.u) return;
    skCd.current.u = Date.now() + SK_CD_ULT; setSkTick(t => t + 1); later(() => setSkTick(t => t + 1), SK_CD_ULT);
    setUltQ({ q: arenaQuestion((t => t === "build" ? "degree" : t)(weightedTag())), start: Date.now() });
    setUltArmed(false); later(() => setUltArmed(true), ULTQ_ARM);
    audioRef.current.sfx("charge");
    G.flash("#ffd23f", .5, .45);
    setLunge("me");
    if (playUi) playUi("click");
  }

  /** The super's question came back — now actually fire it, scaled by whether
      they knew the answer. */
  function fireUlt(mul, right) {
    setUltQ(null); setLunge(null);
    if (doneRef.current) return;
    bumpWeak(ultQRef.current ? ultQRef.current.tag : "iv", !!right);
    if (right) FLAGS.superRight = true;
    setBanner(right ? T("ท่าไม้ตายเต็มกำลัง!", "FULL POWER SUPER!", "全力必杀!")
      : T("ท่าไม้ตายไม่สมบูรณ์", "MISFIRED SUPER", "必杀失手"));
    later(() => setBanner(null), 1200);
    const k = fx.ult, nb = { ...buffRef.current };
    const mvKey = ULT_MOVE[myCls] || "punch";
    if (k === "triple") [0, 220, 440].forEach(d => later(() => hitOp(A.dmg * 3.5 * mul, "ult", mvKey), d));
    else if (k === "crescendo") hitOp(OP_MAX * 0.16 * mul, "ult", mvKey);
    else if (k === "finale") hitOp(A.dmg * (4 + comboRef.current * 0.5) * mul, "ult", mvKey);
    else {
      audioRef.current.sfx("ult"); G.flash(clsInfo.c, .4, .4); G.burst("me", 1.6, clsInfo.c);
      // the buff ultimates cannot be "doubled", so they run longer instead
      const ext = right ? 1 : 0;
      if (k === "fortress") { nb.fortress = 3 + ext; say("me", tr3(FX_TEXT.fortress, lang), "buff"); }
      else if (k === "phase") { nb.phase = 2 + ext; say("me", tr3(FX_TEXT.phase, lang), "buff"); }
      else if (k === "foresee") { nb.foresee = 1; say("me", tr3(FX_TEXT.foresee, lang), "buff"); }
      else if (k === "overhaul") {
        const frac = 0.3 * mul;
        const h = Math.min(MY_MAX, hpRef.current.me + Math.round(MY_MAX * frac));
        hpRef.current.me = h; setMyHp(h); say("me", "+" + Math.round(MY_MAX * frac), "heal");
      }
      buffRef.current = nb; setBuffs(nb);
    }
    if (playUi) playUi("reward");
  }

  /* The super holds mid-swing until the question is answered. It used to run
     out after two seconds and fire weakly, which meant the strongest move in
     the game could be spent by hesitating. */
  const ultQRef = useRef(null);
  useEffect(() => { ultQRef.current = ultQ && ultQ.q; }, [ultQ]);

  const mySk = petOnly ? petSkillsOf(petSpec) : skillsOf(me);
  const activeSk = mySk.find(s => s.tier === "active");
  const ultSk = mySk.find(s => s.tier === "ultimate");
  /* The two skill buttons used to sit dead until the gauge filled (and the
     ultimate behind a rank and a once-a-fight rule) — players read that as
     "broken / still loading". They are live from the first second now, on a
     short cooldown each so they cannot be spammed. */
  const canActive = !doneRef.current && Date.now() >= skCd.current.a;
  const canUlt = !doneRef.current && Date.now() >= skCd.current.u;
  const waveTotal = WAVES[Math.min(wave - 1, WAVES.length - 1)];
  /* Below a quarter tank, the tide should still be turnable — not a mercy
     rule, just a reason to keep fighting instead of watching the bar drain. */
  const comeback = myHp > 0 && (myHp / MY_MAX) < COMEBACK_HP;
  useEffect(() => {
    if (comeback && !comebackAnnouncedRef.current) {
      comebackAnnouncedRef.current = true;
      setBanner(T("พลิกเกม! ดาเมจ/เกจโตขึ้น", "COMEBACK! Damage & gauge boosted", "絕地反击！伤害/能量提升"));
      audioRef.current.sfx("charge");
      later(() => setBanner(null), 1800);
    } else if (!comeback) comebackAnnouncedRef.current = false;
  }, [comeback]);

  /* portrait: the skill buttons sit above the arrows, in the empty space
     left of the attack pads; landscape keeps them centred at the bottom */
  const skillsEl = (
      <div className="pvpskills">
        <div className="pvpgauge"><i style={{ width: `${gauge}%`, background: clsInfo.c }} /></div>
        <div className="pvpskbtns">
          <button className={`pvpskbtn${canActive ? " on" : ""}`} disabled={!canActive} onClick={useActive} style={{ "--cc": clsInfo.c }}>
            <span className="pvpskbtn-ic"><ItemArt art={(activeSk || {}).art || "charge"} sw={[canActive ? clsInfo.c : "#96a0b2", "#20263a"]} /></span>
            <b>{activeSk ? tr3(activeSk.n, lang) : "—"}</b>
            <i>{myRank < SKILL_UNLOCK.active ? T(`แรงก์ ${SKILL_UNLOCK.active}`, `Rank ${SKILL_UNLOCK.active}`, `等级 ${SKILL_UNLOCK.active}`) : tr3(FX_TEXT[fx.active], lang)}</i>
          </button>
          <button className={`pvpskbtn ult${canUlt ? " on" : ""}`} disabled={!canUlt} onClick={useUlt} style={{ "--cc": clsInfo.c }}>
            <span className="pvpskbtn-ic"><ItemArt art={(ultSk || {}).art || "burst"} sw={[canUlt ? "#ffd23f" : "#96a0b2", "#20263a"]} /></span>
            <b>{ultSk ? tr3(ultSk.n, lang) : "—"}</b>
            <i>{ultUsed ? T("ใช้ไปแล้ว", "Spent", "已使用")
              : myRank < SKILL_UNLOCK.ultimate ? T(`แรงก์ ${SKILL_UNLOCK.ultimate}`, `Rank ${SKILL_UNLOCK.ultimate}`, `等级 ${SKILL_UNLOCK.ultimate}`)
              : tr3(FX_TEXT[fx.ult], lang)}</i>
          </button>
        </div>
      </div>
  );
  return (
    <div className={`pvppage x3 fight${land ? " land" : ""}${LITE_FIGHT ? " lite" : ""}${fpv ? " fpv" : ""}`} data-gfx={gfx}>
      <div className="pvphdr">
        <button className="stgback" onClick={onBack} aria-label="back">←</button>
        <span className="pvphdr-t">{T("ยก", "Wave", "波次")} {Math.min(wave, WAVES.length)}/{WAVES.length}</span>
        <span className="pvparena">{tr3(ARENA, lang)}</span>
        <span className="pvpscore">{score.toLocaleString()}</span>
        {FS_OK && (
          <button className={`pvpfs${fullscreen ? " on" : ""}`} onPointerDown={toggleFs}
            aria-label={fullscreen ? T("ออกจากเต็มจอ", "Exit full screen", "退出全屏")
                                   : T("เต็มจอ", "Full screen", "全屏")}
            title={fullscreen ? T("ออกจากเต็มจอ", "Exit full screen", "退出全屏")
                              : T("เต็มจอ", "Full screen", "全屏")}>
            {fullscreen ? "⤡" : "⛶"}
          </button>
        )}
        {/* the graphics level (Low / High), where the first-person button was (owner, 2026-11-05) */}
        <GfxGear lang={lang} className="pvpgfxbtn-fight" onOpenChange={(o) => { gfxHoldRef.current = o; }} />
      </div>
      {gfxToast && <div className="pvpgfx-toast" role="status" data-gfx-toast>{T("เกมลดคุณภาพกราฟิกให้อัตโนมัติ เพื่อให้ลื่น", "The game lowered the graphics quality to keep it smooth", "游戏已自动降低画质以保持流畅")}</div>}

      {/* The stage carries the round on its own class: the light drops and the
          room tightens in round 2, and the decider burns. Nothing has to say
          "this one matters" out loud if the room already does. */}
      <div className={`pvpstage x3s r${Math.min(3, round)}${room3d ? " g3" : ""}${shake ? " sh" + shake : ""}${overdrive ? " od" : ""}${comeback ? " comeback" : ""}${suddenDeath ? " sudden" : ""}${hitStop ? " hitstop hs-" + hitDir : ""}${corner.me ? " cornerme" : ""}${corner.op ? " cornerop" : ""}${stagger ? " staggered" : ""}${finisher ? " finisher " + (outcome || "") : ""}`}>
        {(() => {
          holo.current = {
            a: { title: tr3(ARENA, lang), rows: [[T("ยก", "ROUND", "回合"), `${round} / ${MAX_ROUNDS}`], ["BPM", ARENA.bpm], [T("ชนะยก", "ROUNDS", "局分"), `${roundWins.me} — ${roundWins.op}`]] },
            b: { title: T("สถานะ", "STATUS", "状态"), rows: [["HP", `${Math.max(0, Math.round(myHp))} / ${MY_MAX}`], [T("คู่แข่ง", "RIVAL", "对手"), `${Math.max(0, Math.round(opHp))} / ${OP_MAX}`], [T("คอมโบ", "COMBO", "连击"), String(combo)]] },
          };
          return null;
        })()}
        <SpaceStage variant="arena" stage={ARENA.id} bus={G.bus} data={holo} onReady={onRoomReady} onLost={onRoomLost} gfx={gfx} />
        <canvas ref={G.bgRef} className="pvpbg" />
        <div className="raid-city" aria-hidden="true" />
      <canvas ref={G.canvasRef} className="pvpfx" />
        {/* hit-stop brightening and the round's tone are a thin overlay whose opacity changes, not a CSS filter on the whole stage (a filter there made the room, both canvases, the fighters and the HUD render through an offscreen surface) */}
        <span className="pvptone" aria-hidden="true" />
        {/* the two walls, lit only for whoever has their back to one */}
        <span className="pvpwall l" /><span className="pvpwall r" />
        <div className="pvphps">
          <div className="pvphpcol">
            {/* the pale bar behind is the damage you just took, still draining
                — the oldest trick in the arcade for making a hit read big */}
            <div className="pvphp">
              <u style={{ width: `${Math.max(0, chipHp.me * 100)}%` }} />
              <i style={{ width: `${Math.max(0, (myHp / MY_MAX) * 100)}%` }} />
            </div>
            <div className="pvphp-n">
              <span className="pvppips">{[0, 1].map(i => <b key={i} className={roundWins.me > i ? "on" : ""} />)}</span>
              {petOnly ? tr3(petSpec, lang) : tr3(CHAR_MODELS.find(m => m.id === me) || {}, lang)} · {Math.max(0, Math.round(myHp))}
            </div>
          </div>
          <div className="pvpvs">
            <b className={roundLeft < 10000 ? "low" : ""}>{Math.ceil(roundLeft / 1000)}</b>
            <i>{T("ยก", "R", "回合")}{round}</i>
          </div>
          <div className="pvphpcol">
            <div className="pvphp op">
              <u style={{ width: `${Math.max(0, chipHp.op * 100)}%` }} />
              <i style={{ width: `${Math.max(0, (opHp / OP_MAX) * 100)}%` }} />
            </div>
            {/* the opponent's own gauge, from `elite` up. A super you cannot
                see charging is a jump scare, not a mechanic. */}
            {hasTrait(tier, "super") && !botSuperUsedRef.current && (
              <div className={`pvpbotgauge${botGauge >= BOT_SUPER_AT ? " full" : ""}`}>
                <i style={{ width: `${Math.min(100, botGauge)}%` }} />
              </div>
            )}
            <div className="pvphp-n op">
              {Math.max(0, Math.round(opHp))} · {oppKind === "player" ? oppName : tr3(CHAR_MODELS.find(m => m.id === oppModel) || {}, lang)}
              <span className="pvppips">{[0, 1].map(i => <b key={i} className={roundWins.op > i ? "on" : ""} />)}</span>
            </div>
          </div>
        </div>
        {/* The walk is written as a plain `transform`, NOT as a CSS custom
            property. Custom properties are INHERITED, so setting one on this
            element invalidates style for every one of the thousand-odd SVG
            paths beneath it — measured at 1.28s of style recalculation across
            twelve seconds of walking, which was worse than the layout cost it
            was meant to replace. `transform` does not inherit, so the recalc
            stops at this element and the move stays on the compositor.
            The percentage is of THIS element (44% of the stage), hence 100/44. */}
        {fpv && <><FpvVisor /><FpvFightHands node={heldGear && heldGear.node} act={lunge === "me" || /^(attack|jab|hook|upper|kick|front|round|sweep|shoot|beam|throw)$/.test(myPose)} hit={myPose === "hit"} guard={!!guarding} /></>}
        <div className={`pvpfighter me${lunge === "me" ? " lunge" : ""}${myPose === "hit" ? " knock" : ""}${guarding ? " guard" : ""}`}
          ref={meEl} style={{ transform: tfOf(shown.current.me, shown.current.meAir) }}>
          <div className="pvpfighter-in">
          {/* ── .pvpfbody shrink-wraps the chassis SVG ──
              The fighter box is 184px wide and the robot inside it is 79 —
              43% of it, starting at 28%. Percentages measured against the BOX
              therefore land in empty air beside the robot, which is exactly
              where the first attempt put the weapon. Everything worn hangs off
              this wrapper instead, so a percentage means a fraction of the
              actual body. */}
          <div className="pvpfbody">
            <span className={`pvpaura r-${myTier}`} aria-hidden="true" />
            {petOnly ? (
              /* the pet in the robot's place: same box, same walk, same
                 lunges; the pose becomes a squash-and-stretch on the animal */
              <span className={`pvpfpet p-${myPose || "ready"}${petAct ? " " + petAct : ""}`}
                style={{ "--pc": (PET_TYPES[petSpec.type] || PET_TYPES.steel).c }}>
                {myPose.startsWith("saber") && <span className="pet-saber" style={{animationName:myPose==="saberRise"?"petRise":myPose==="saberSide"?"petSide":"petBlade"}} aria-hidden="true"/>}
                {myPose==="saberTwin" && <span className="pet-saber" style={{animationName:"petRise",top:"52%",filter:"hue-rotate(115deg)"}} aria-hidden="true"/>}
                {(() => {
                  const live = <PetArt travel={shown} action={petAct} leader={petOnly} species={petPic.species} level={petLv} mood={petPic.mood} />;
                return live;
                })()}
              </span>
            ) : (
              (() => {
                const y = lunge === "me" ? 42 : myPose === "hit" ? 14 : 26;
                const live = <Bot model={me} yaw={y} pose={myPose}
                  glow={myGlow} accent={myAccent} armorA={colorway?.armorA} armorB={colorway?.armorB} held={heldGear} hat={hatGear} acc={accGear} />;
                const fallback = PICS ? <FigurePic fkey={meShot(myPose, y).key} kind="bot" el={live} cls="ca" vb={BOT_VB} /> : live;
                return <RaidView low={gfx==="low"} model={me} travel={shown} side="me" yaw={y} pose={myPose} guard={guarding} items={[wpn,myHat,myAcc]} finish={colorway}>{fallback}</RaidView>;
              })()
            )}
            {/* ── the thing you actually paid for ──
                It used to be a 46px badge parked behind the hip, so a maxed
                thousand-coin lance and a free starter torch were the same
                unreadable smudge and nobody could see what the money bought.
                It is held now, in front of the body, sized by rarity, lit by
                its own bolt colour, and it swings when the punch lands. */}
          </div>
          {flash && flash.side === "me" && <span className={`pvpflash ${flash.kind}`}>{flash.text}</span>}
          {dizzy.me && <span className="pvpdizzy">✦✦✦</span>}
          {stagger && !dizzy.me && <span className="pvpstagger">✖</span>}
          </div>
        </div>
        {/* ── the pet, on the floor ──
            A sibling of the fighters rather than a child of one, so it stands
            on the same ground line, at its own x, at a size that says how far
            it has come. It still takes no hits and throws none — what it does
            is be THERE: trailing you, turning to face the thing you are
            fighting, ducking when you get caught and bouncing when you land
            one. The bonus it grants is unchanged; this is the half that was
            missing, which is that you could see it was yours. */}
        {petPic && !petOnly && (
          <div ref={petEl} className={`pvppet3 ${petAct}${beast ? " beast" : ""}${awake ? " awake" : ""}`} title={petById(petPic.species).en}
            style={{
              transform: tfOf(shown.current.pet, shown.current.meAir*.78),
              "--petk": (0.72 + petStage(petPic.bond) * 0.075).toFixed(3),
            }}>
            <span className="pvppet3-sh" aria-hidden="true" />
            <span className="pvppet3-in">
              {(() => {
                const live = <PetArt travel={shown} action={petAct} leader={petOnly} species={petPic.species} level={petLv} mood={petPic.mood} />;
                return live;
              })()}
            </span>
          </div>
        )}
        <div className={`pvpfighter op${lunge === "op" ? " lunge" : ""}${opPose === "hit" ? " knock" : ""}${botGuard ? " guard" : ""}${botTell ? " tell" : ""}`}
          ref={opEl} style={{ left: 0, right: "auto", transform: tfOf(shown.current.op, shown.current.opAir) }}>
          <div className="pvpfighter-in">
          {(() => {
            const y = lunge === "op" ? -42 : opPose === "hit" ? -14 : -26;
            const live = <Bot model={oppModel} yaw={y} pose={opPose} mirror
              {...enemyFinish} />;
            const fallback = PICS ? <FigurePic fkey={opShot(opPose, y).key} kind="bot" el={live} cls="ca" vb={BOT_VB} /> : live;
                return <RaidView low={gfx==="low"} model={oppModel} travel={shown} side="op" yaw={y} pose={botTell && opPose==="ready" && botRef.current.act==="kick" ? "wind" : botTell && opPose==="ready" && botRef.current.act==="punch" ? "coil" : opPose} guard={botGuard}>{fallback}</RaidView>;
          })()}
          {flash && flash.side === "op" && <span className={`pvpflash ${flash.kind}`}>{flash.text}</span>}
          {/* the wind-up has to be READABLE or blocking is a coin flip */}
          {botTell && <span className="pvptell" style={{border:"2px solid #ffdf8b",boxShadow:"0 0 12px #ff9557"}}>!</span>}
          {botGuard && <span className="pvpguardic">🛡</span>}
          {dizzy.op && <span className="pvpdizzy">✦✦✦</span>}
          </div>
        </div>
        {badge>=2 ? <div key={"rank"+badge} className="strike-rank" style={{color:badge>=6?"#ffe55b":badge>=4?"#ff67cc":"#6efaff"}}>
          <strong>{badge>=6?"PERFECT!":badge>=4?"SUPER COMBO":"COMBO"}</strong><span> ×{badge}</span>
        </div> : combo > 2 && <div className="pvpcombo" key={combo}><b>{combo}</b><i>{T("ฮิต", "HITS", "连击")}</i></div>}
        {banner && <div className="pvpbanner">{banner}</div>}
        {/* the announcer: ROUND n, FIGHT!, K.O., PERFECT, and the final call */}
        {announce && (
          <div className={`pvpann ${announce.kind}`} key={announce.big}>
            <b>{announce.big}</b>
            {announce.sub && <i>{announce.sub}</i>}
          </div>
        )}
        {finisher && !announce && (
          <div className="pvpko">
            <b>{outcome === "win" ? "K.O." : T("แพ้ยับเยิน", "K.O.'D", "被击倒")}</b>
          </div>
        )}
      </div>

      {/* The assignment, readable during the round-1 announcement and gone by
          the time the fight starts — a checklist that stays up all match is
          something to stare at instead of the opponent. */}
      {!practice && objectives.length > 0 && round === 1 && announce && (
        <div className="pvpobjstrip">
          <b>{T("ภารกิจ", "OBJECTIVES", "任务")}</b>
          {objectives.map(o => <i key={o.key}>{tr3(o, lang)} <em>⚔{o.v}</em></i>)}
        </div>
      )}

      {/* ── the super's question ──
          Rendered over the held frame rather than in place of it: the point
          is that the fight is mid-swing while this is being answered. */}
      {ultQ && (
        <div className="pvpultq">
          <div className="pvpultq-card">
            <b>{T("ท่าไม้ตาย — ตอบให้ถูก!", "SUPER — answer to power it!", "必杀技 — 答对增幅!")}</b>
            <p>{ultQ.q.q}</p>
            <div className={`pvpultq-opts${ultArmed ? "" : " arming"}`}>
              {ultQ.q.opts.map(o => (
                <button key={o} type="button" disabled={!ultArmed}
                  onClick={() => fireUlt(isRight(o, ultQ.q) ? 2 : 0.5, isRight(o, ultQ.q))}>{o}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showTut && (
        <div className="pvptut" onClick={() => setShowTut(false)}>
          <div className="pvptut-card">
            <span className="pvptut-ic">🛡</span>
            <b>{T("กดค้างปุ่มการ์ดเพื่อกันดาเมจ!", "Hold the Guard button to block damage!", "按住格挡键可减免伤害！")}</b>
            <i>{T("แตะที่ไหนก็ได้เพื่อปิด", "Tap anywhere to dismiss", "点击任意处关闭")}</i>
          </div>
        </div>
      )}

      {phase === "action" && (
        <>
          {suddenDeath ? (
            <div className="pvpsuddenbar">⚡ {T("ยกชี้ขาด — โดนก่อนแพ้", "SUDDEN DEATH — first hit wins", "生死决战 — 先中招者败")}</div>
          ) : (
            <>
              <div className="pvpwave"><i ref={waveBarEl} style={{ width: `${Math.max(0, (Math.min(left, leftLive.current) / waveTotal) * 100)}%` }} /></div>
              <div className="pvpwave-l">{T("คำถามจะมาใน", "Question in", "问题将在")} {Math.ceil(left / 1000)}s</div>
            </>
          )}
          {/* ── the pad ──
              Left thumb walks, right thumb fights. In landscape these two
              clusters float over the arena at the bottom corners, which is
              where the thumbs already are when a phone is held sideways; in
              portrait the same buttons stack under the stage. One control set,
              two layouts — two movesets would have been two games. */}
          {/* what the game just heard, the way a training mode shows it —
              a special that did not come out is then a thing you can see */}
          {inputs.length > 0 && (
            <div className="pvpinputs">{inputs.map((g, i) => <span key={i}>{g}</span>)}</div>
          )}
          {freeSpecial && (
            <div className="pvpfreesp">{T("ท่าไม้ตายฟรีพร้อมใช้ — กดทิศแล้วต่อย", "FREE SPECIAL READY — motion + punch", "免费必杀就绪 — 方向 + 拳击")}</div>
          )}
          {/* ── the lab ──
              Only in practice, where there are no stakes to protect: tell the
              dummy what to do, and read the real frame data off the same
              table the fight itself runs on. */}
          {practice && (
            <div className="pvplab">
              <div className="pvplab-row">
                {[
                  { k: "spar",    th: "สู้ปกติ",   en: "Spar",     zh: "对练" },
                  { k: "stand",   th: "ยืนนิ่ง",   en: "Stand",    zh: "站桩" },
                  { k: "block",   th: "การ์ดตลอด", en: "Block",    zh: "常格挡" },
                  { k: "counter", th: "สวนทุกครั้ง", en: "Punish", zh: "必反击" },
                  { k: "grab",    th: "ทุ่มอย่างเดียว", en: "Grab", zh: "只投技" },
                ].map(o => (
                  <button key={o.k} type="button" className={`pvplab-b${dummy === o.k ? " on" : ""}`}
                    onClick={() => { setDummy(o.k); dummyRef.current = o.k; if (playUi) playUi("click"); }}>
                    {tr3(o, lang)}
                  </button>
                ))}
                <button type="button" className={`pvplab-b mv${showMoves ? " on" : ""}`}
                  onClick={() => setShowMoves(v => !v)}>{T("สมุดท่า", "Moves", "招式表")}</button>
              </div>
              {showMoves && (
                <div className="pvplab-moves">
                  <table>
                    <thead><tr>
                      <th>{T("ท่า", "Move", "招式")}</th>
                      <th>{T("ออกท่า", "Startup", "发生")}</th>
                      <th>{T("ฟื้นตัว", "Recover", "硬直")}</th>
                      <th>{T("ระยะ", "Range", "距离")}</th>
                    </tr></thead>
                    <tbody>
                      {[["punch", T("ต่อย", "Punch", "拳")], ["kick", T("เตะ", "Kick", "踢")],
                        ["fire", kitLabel(0)], ["rocket", kitLabel(1)],
                        ["throw", T("ทุ่ม", "Throw", "投")]].map(([k, label]) => {
                        const AK = actFor(k);
                        const FK = FRAMES[(AK && AK.frame) || k] || FRAMES.punch;
                        return (
                        <tr key={k}>
                          <td>{label}</td>
                          <td>{FK.startup}ms</td>
                          <td>{FK.recover}ms</td>
                          <td>{AK ? (AK.range > 1 ? "∞" : AK.range.toFixed(2)) : THROW_RANGE.toFixed(2)}</td>
                        </tr>
                        );
                      })}
                      {MY_SPECIALS.map(sp => (
                        <tr key={sp.key} className="sp">
                          <td>{sp.glyph} {tr3(sp, lang)}</td>
                          <td>{FRAMES[sp.key].startup}ms</td>
                          <td>{FRAMES[sp.key].recover}ms</td>
                          <td>{sp.key === "blast" ? "∞" : (ACT.kick.range + 0.06).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <i>{T("ยิ่ง “ฟื้นตัว” นาน ยิ่งโดนสวนง่ายเมื่อพลาด",
                        "The longer the recovery, the worse a whiff is punished",
                        "硬直越长，落空被反击越惨")}</i>
                </div>
              )}
            </div>
          )}
          <div className="pvppad">
            <div className="pvppad-lcol">
            {!land && skillsEl}
            <div className="pvppad-l">
              <button className="pvpdir" aria-label={T("ถอย", "Back", "后退")}
                onPointerDown={() => { setDir(-1); pushMotion(-1); }} onPointerUp={() => { setDir(0); }}
                onPointerLeave={() => { setDir(0); }} onPointerCancel={() => { setDir(0); }}>◀</button>
              {/* the guard button wears its own meter: a resource you can see
                  running out is a decision, an invisible one is a surprise */}
              <button style={botTell && guardMtr>=GUARD_HIT_COST ? {boxShadow:"0 0 0 3px #ffcf62,0 0 16px #ff945b"} : undefined} className={`pvpdir grd${guarding ? " on" : ""}${guardMtr < GUARD_HIT_COST ? " spent" : ""}`}
                aria-label={T("การ์ด", "Guard", "防御")} onPointerDown={guard}>
                <span>🛡</span>
                <span className="pvpgmtr"><i style={{ width: `${Math.max(0, (guardMtr / GUARD_MAX) * 100)}%` }} /></span>
              </button>
              <button className="pvpdir" aria-label={T("เดินหน้า", "Forward", "前进")}
                onPointerDown={() => { setDir(1); pushMotion(1); }} onPointerUp={() => { setDir(0); }}
                onPointerLeave={() => { setDir(0); }} onPointerCancel={() => { setDir(0); }}>▶</button>
            </div>
            </div>
            <div className="pvppad-r" style={{position:"relative"}}>
              <button className="pvpact saber" data-cooling={saberCooling} {...holdSaber} aria-label={T("ฟันดาบเลเซอร์","Laser sword","激光剑")}
                style={{touchAction:"none",WebkitTouchCallout:"none"}}>
                <svg width="48%" height="48%" viewBox="0 0 32 32" aria-hidden="true" fill="none" strokeLinecap="round">
                  <path d="M10 22L28 4" stroke="#00faff" strokeWidth="7"/><path d="M10 22L28 4" stroke="white" strokeWidth="3"/>
                  <path d="M4 28L10 22M5 17L15 27" stroke="#ffd353" strokeWidth="4"/>
                </svg><i>{T("ฟันดาบ","SWORD","激光剑")}</i>
              </button>
              {!petOnly && <button className="pvpact missile" disabled={missileCooling} aria-label={T("จรวด","Rocket","火箭")}
                onPointerDown={()=>attack("missile")} onClick={e=>{if(e.detail===0)attack("missile")}}>
                <b>🚀</b><i>{T("จรวด","ROCKET","火箭")}</i>
              </button>}
              <button className="pvpact fire" aria-label={kitLabel(0)} {...holdFire}>
                <b>{kitIcon(0)}</b><i>{kitLabel(0)}</i>
              </button>
              <button className="pvpact jump" aria-label={petOnly ? T("กระโจน", "Pounce", "扑跃") : T("กระโดด", "Jump", "跳跃")} onPointerDown={jump}>
                <b>⤴</b><i>{petOnly ? T("กระโจน", "POUNCE", "扑跃") : T("กระโดด", "JUMP", "跳跃")}</i>
              </button>
              <button className="pvpact punch" aria-label={petOnly ? T("งับ", "Bite", "撕咬") : T("ต่อย", "Punch", "拳击")} onPointerDown={() => attack("punch")}>
                <b>{petOnly ? "🦷" : "👊"}</b><i>{petOnly ? T("งับ", "BITE", "撕咬") : T("ต่อย", "PUNCH", "拳击")}</i>
              </button>
              {petCmd ? (<>
                <button className="pvpact petcmd"
                  style={{ "--pc": (PET_TYPES[petSpec.type] || PET_TYPES.steel).c }}
                  aria-label={tr3(petCmd, lang)} onPointerDown={sendPet}>
                  <b>{petOnly ? (PET_ICON[petSpec.type] || "🐾") : "🐾"}</b><i>{tr3(petCmd, lang).toUpperCase()}</i>
                </button>
              <button className="pvpact rocket" aria-label={kitLabel(1)} onPointerDown={() => attack("rocket")}>
                <b>{kitIcon(1)}</b><i>{kitLabel(1)}</i>
              </button>
              <button className="pvpact kick" aria-label={petOnly ? T("ตะปบ", "Claw", "爪击") : T("เตะ", "Kick", "踢击")} onPointerDown={() => attack("kick")}>
                <b>{petOnly ? "🐾" : "🦵"}</b><i>{petOnly ? T("ตะปบ", "CLAW", "爪击") : T("เตะ", "KICK", "踢击")}</i>
              </button>
              </>) : (<>
              <button className="pvpact kick" aria-label={petOnly ? T("ตะปบ", "Claw", "爪击") : T("เตะ", "Kick", "踢击")} onPointerDown={() => attack("kick")}>
                <b>{petOnly ? "🐾" : "🦵"}</b><i>{petOnly ? T("ตะปบ", "CLAW", "爪击") : T("เตะ", "KICK", "踢击")}</i>
              </button>
              <button className="pvpact rocket" aria-label={kitLabel(1)} onPointerDown={() => attack("rocket")}>
                <b>{kitIcon(1)}</b><i>{kitLabel(1)}</i>
              </button>
              </>)}
            </div>
          </div>
        </>
      )}

      {phase === "quiz" && q && (reveal ? (
        <AnswerReveal q={reveal.q} chosen={reveal.chosen} correct={reveal.correct} lang={lang}
          onNext={()=>{const wait=Math.max(0,reveal.until-Date.now());if(wait)later(()=>resumeQuiz(reveal.q),wait);else resumeQuiz(reveal.q)}} nextLabel={T("สู้ต่อ","Fight","继续")}/>
      ) : (
        <>
          {/* No clock — but speed is still worth something, so it still says so */}
          <div className="pvpshot-l">
            {T("ต่ำกว่า 1.5 วิ = เกจเต็ม + ท่าไม้ตายฟรี",
               "Under 1.5s = full gauge + a free special",
               "1.5 秒内 = 能量全满 + 免费必杀")}
          </div>
          <div className="pvpq">{q.q}</div>
          {q.tag === "build" && <div className="pvpshot-l">{picked.length} / {q.need.length}</div>}
          {PLAYABLE[q.tag] && !q.choiceOnly ? (
            /* ── answer on the keys ──
               Three of the four question kinds ask for a NOTE, and a note has
               a place under the hand. Picking it off a piano instead of a list
               of four is the difference between recognising a word and
               spelling it: it is the same knowledge going into the hands the
               learner actually plays with. Judged by pitch, so the black key
               is right whether the question spelled it F# or Gb. */
            <div className="pvpkeys" role="group" aria-label={T("เลือกโน้ต", "Pick the note", "选择音符")}>
              {KEYS.map(k => {
                const dim = culled.some(c => { try { return parseName(c).pc === parseName(k.n).pc; } catch (e) { return false; } });
                const isAns = (q.tag === "build" && (picked.includes(parseName(k.n).pc) || (locked && q.need.includes(parseName(k.n).pc)))) || locked && (() => { try { return q.tag === "scale" && q.inScale ? isRight(k.n, q) : parseName(q.ans).pc === parseName(k.n).pc; } catch (e) { return false; } })();
                return (
                  <button key={k.n} type="button"
                    className={`pvpkey${k.b ? " blk" : ""}${dim ? " culled" : ""}${isAns ? " right" : ""}`}
                    disabled={arming || locked || dim} onClick={() => { strikeNote(parseName(k.n).pc); q.tag === "build" ? tapBuild(k.n) : answer(k.n); }}
                    aria-label={k.b ? `${k.n} / ${FLAT_OF[k.n]}` : k.n}>
                    <span>{k.b ? <><em>{k.n}</em><em>{FLAT_OF[k.n]}</em></> : k.n}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className={q.choiceOnly ? "pvpopts degree-pair" : "pvpopts"}>
              {q.opts.map(o => (
                <button key={o} className={`pvpopt${culled.includes(o) ? " culled" : ""}${locked && o === q.ans ? " right" : ""}`}
                  disabled={arming || locked || culled.includes(o)} onClick={() => answer(o)}>{o}</button>
              ))}
            </div>
          )}
        </>
      ))}

      <style>{`
        .pvppage .pvppad-r .missile{background:linear-gradient(145deg,#ff8054,#c41954)!important;border:1px solid #ffb586;color:white;justify-self:end}
        @keyframes raidRise{
          0%{transform:rotate(69deg) scaleX(0)}20%{transform:rotate(53deg)}
          40%{transform:rotate(6deg) scaleX(1.12)}68%{transform:rotate(-65deg)}
          100%{transform:rotate(-82deg) scaleX(0)}
        }
        @keyframes raidSide{
          0%{transform:rotate(-20deg) scaleX(0)}18%{transform:rotate(-17deg) scaleX(-.55)}
          40%{transform:rotate(-4deg) scaleX(1.28)}65%{transform:rotate(12deg)}
          100%{transform:rotate(21deg) scaleX(0)}
        }
        @keyframes petRise{from{transform:rotate(-60deg) scaleX(0)}40%{transform:rotate(-8deg)}to{transform:rotate(83deg) scaleX(0)}}
        @keyframes petSide{from{transform:rotate(20deg) scaleX(0)}40%{transform:scaleX(1.3)}to{transform:rotate(-20deg) scaleX(0)}}
        @keyframes raidCut{
          0%{transform:rotate(-105deg) scaleX(0)}
          21%{transform:rotate(-84deg) scaleX(1)}
          41%{transform:rotate(-5deg) scaleX(1.15)}
          65%{transform:rotate(42deg)}
          100%{transform:rotate(54deg) scaleX(0)}
        }
        .pvppage .pvppad-r .saber{background:linear-gradient(145deg,#0065ab,#241064)!important;border:2px solid #70ffff;box-shadow:0 0 12px #00dfffaa,inset 0 0 10px #23caff;color:white;z-index:2}
        .pvppage .saber svg{display:block;filter:drop-shadow(0 0 3px cyan);pointer-events:none}
        .pvppage .saber i{color:white;font-weight:900}
        .pvpfpet{position:relative}
        .pet-saber{position:absolute;right:25%;top:60%;width:95%;height:4px;background:white;box-shadow:0 0 8px 4px cyan;transform-origin:right;animation:petBlade ${saberMs(470)}ms both;z-index:4}
        @keyframes petBlade{from{transform:rotate(90deg) scaleX(0)}40%{transform:rotate(8deg)}to{transform:rotate(-45deg) scaleX(0)}}
        .strike-rank{position:absolute;left:50%;top:23%;transform:translateX(-50%) skew(-10deg);pointer-events:none;z-index:6;white-space:nowrap;font:italic 1000 clamp(17px,4vh,36px)/1.2 system-ui;text-shadow:0 2px 3px #000,0 0 12px currentColor;animation:rankPop 1.15s both}
        .strike-rank span{color:white}
        @keyframes rankPop{0%{scale:.78;opacity:.4}14%{scale:1.12;opacity:1}28%,80%{scale:1;opacity:1}100%{opacity:0;translate:0 -12px}}
        .pvppage.land .pvppad-r .saber{position:absolute;right:calc((100% + 7px)/3);bottom:calc(100% + 7px);pointer-events:auto}
        .pvppage .saber[data-cooling="true"],.pvppage .missile:disabled{opacity:.48;filter:grayscale(.65)}
        .pvppage.land .pvppad-r .missile{position:absolute;right:0;bottom:calc(100% + 7px);pointer-events:auto}
        .pvppage .pvppet3-in{width:clamp(88px,14vw,136px);height:100px}
        .pvppet3-in .pa,.pvpfpet .pa{transform:scaleX(-1)}
        .pvppet3-in .companion3d{transform:scaleX(-1) scale(1.18);transform-origin:bottom center}
        .pvppage .pvppet3{transition:none}
        .pvppage .pvppet3-in{height:clamp(92px,14vw,136px)}

      `}</style>
      {land && skillsEl}
    </div>
  );
});
