import { pctOf } from "./learn-plan";
import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { logUsage } from "./shared-infra";
import { L } from "./i18n";
import { Piano, pcOf, dispPc, haptic, songKeyRange } from "./music-engine";
import { tigaStrategyLabel } from "./tiga-strategy-labels";   // light static module (plan v3 1.5)
import { newStudentFeedback, rerunLoopWithSelfReport, tigaNow } from "./tiga-gateway";   // model fns via the lazy gateway (SELF_REPORT_CHOICES was an unused import — dropped). Never import tigamodel/web directly here: a static import drags the whole engine into the main chunk (bench bar engine-out-of-main).
import { tomorrowPromise, warmReturnBlocks, pickLang } from "./retention";
import { readMemory } from "./ai-chat-context";
import { GuestSaveCard } from "./guest-save-card";
import { sttSupported, getSR, TTS_LOCALES } from "./speech";
import { selfReportFromTranscript } from "./tiga-gateway";   // via the lazy gateway
import { usePracticeCoach } from "./use-practice-coach";
import { SPOT_CAP_NOTES } from "./practice-spot";
import { pickT, localeOf, xl, by, modelLang } from "./lang-extra";
import { scaleRewardOffer, SCALE_GLYPH, SCALE_LIT_PASS, SCALE_MEM_PASS } from "./scale-progress";
import { readScaleMap, scaleName, scaleOnScreen } from "./scale-progress-store";
/* ── PracticeOverlay ──
   The active practice-session full-screen overlay (practiceOpen), extracted
   verbatim from PianoApp's inline JSX as part of Phase 2 componentization —
   no logic changes. lc is derived from lang internally, same convention as
   PricingOverlay.

   practiceResult (added later, no longer "verbatim"): when finishPractice()
   sets it, this component shows an in-place result screen instead of the
   live drill body — same overlay, no page/chat navigation. practiceStreak
   drives an escalating combo badge next to the "heard" note while the drill
   is still live. ── */
// Combo badge escalates in tier, not just count — a small "you're on a roll"
// signal beyond the raw number, same spirit as a rhythm game's combo meter.
// plan 27 · P1-1: the note's sung name under the letter, so a child who cannot read C D E can still tell which key is meant
const SOLFEGE_TH = { C: "โด", D: "เร", E: "มี", F: "ฟา", G: "ซอล", A: "ลา", B: "ที" };
const SOLFEGE_EN = { C: "Do", D: "Re", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Ti" };
// the sung names in the fixed-do systems of the extra languages (xl on the table was inert: it only translates a string); en / zh keep the English names, hi writes them in Devanagari
const SOLFEGE_X = {
  ja: { C: "ド", D: "レ", E: "ミ", F: "ファ", G: "ソ", A: "ラ", B: "シ" },
  ko: { C: "도", D: "레", E: "미", F: "파", G: "솔", A: "라", B: "시" },
  ru: { C: "до", D: "ре", E: "ми", F: "фа", G: "соль", A: "ля", B: "си" },
  hi: { C: "डो", D: "रे", E: "मी", F: "फ़ा", G: "सोल", A: "ला", B: "सी" },
  es: { C: "Do", D: "Re", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Si" },
  fr: { C: "Do", D: "Ré", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Si" },
  de: { C: "Do", D: "Re", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Si" },
  ar: { C: "دو", D: "ري", E: "مي", F: "فا", G: "صول", A: "لا", B: "سي" },
};
/* the accidental is COUNTED, not guessed from the name's length (2026-12-13): a lesson names a note the way it is written, double ones
   included, so B𝄫 (the white A in a diminished 7th on C) is sung "ที𝄫" / "Ti𝄫" and F𝄪 "ฟา𝄪", never one semitone away as "ที♭" / "ฟา♯" */
const SOL_ACC = { "#": 1, "♯": 1, "b": -1, "♭": -1, "\u{1d12a}": 2, "x": 2, "\u{1d12b}": -2 };
export function solfegeOf(pc, lang) { const s = String(pc || ""), base = s.charAt(0).toUpperCase(); const m = lang === "th" ? SOLFEGE_TH : SOLFEGE_X[lang] || SOLFEGE_EN; let a = 0; for (const ch of s.slice(1)) a += SOL_ACC[ch] || 0; return (m[base] || "") + (a <= -2 ? "\u{1d12b}" : a === -1 ? "♭" : a >= 2 ? "\u{1d12a}" : a === 1 ? "♯" : ""); }
// plan 27 · P1-3: a hand that points at the finger to use — a child sees "this one", not a number to decode.
// A right hand seen from above has the thumb on the left; a left hand is its mirror image.
export function FingerHand({ finger, hand }) {
  // A robot hand with a human outline: four tapered capsule fingers that splay a little, a thumb that leaves the palm at an angle,
  // metal segments with round joints, a palm plate with a glowing core and a wrist cuff. Finger 1 is the thumb, 5 the little finger.
  // Drawn as a right hand; a left hand is the same drawing mirrored, and the finger number is placed in screen space so it never flips.
  const mirror = hand === "left";
  const F = [
    { n: 1, bx: 37, by: 88, h: 46, w: 18, a: -40 },   // thumb
    { n: 2, bx: 47, by: 73, h: 58, w: 16, a: -7 },
    { n: 3, bx: 63, by: 71, h: 66, w: 16.5, a: -1 },
    { n: 4, bx: 79, by: 73, h: 60, w: 16, a: 4.5 },
    { n: 5, bx: 94, by: 78, h: 46, w: 14, a: 12 },
  ];
  const place = (x, y) => (mirror ? 128 - x : x);
  const rad = (d) => d * Math.PI / 180;
  return (
    <svg className="fhand" width="128" height="112" viewBox="0 0 128 112" role="img" aria-label={"finger " + finger}>
      <defs>
        <linearGradient id="fhandMetal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--card3)" }} />
          <stop offset=".5" style={{ stopColor: "var(--card2)" }} />
          <stop offset="1" style={{ stopColor: "var(--card3)" }} />
        </linearGradient>
      </defs>
      <g transform={mirror ? "translate(128 0) scale(-1 1)" : undefined}>
        <path d="M37 71 L99 74 Q102 86 91 97 L47 97 Q30 95 28 83 Q28 74 37 71 Z" className="fhand-palm" />
        {F.map((fg) => {
          const on = finger === fg.n;
          const nSeg = fg.n === 1 ? 2 : 3, gap = 1.8;
          const segs = nSeg === 3 ? [0.4, 0.33, 0.27] : [0.55, 0.45];
          let y = fg.by;
          return (
            <g key={fg.n} transform={`rotate(${fg.a} ${fg.bx} ${fg.by})`} className={"fhand-fg" + (on ? " on" : "")}>
              {segs.map((s, k) => {
                const sh = s * fg.h - gap, w = fg.w * Math.pow(0.88, k);
                y -= sh + gap;
                const el = <rect key={k} x={fg.bx - w / 2} y={y + gap} width={w} height={sh + gap / 2} rx={Math.min(w / 2, 6.5)} className={"fhand-f" + (on ? " on" : "")} />;
                return el;
              })}
              {segs.slice(0, -1).map((s, k) => {
                const jy = fg.by - segs.slice(0, k + 1).reduce((t, v) => t + v * fg.h, 0) + 0.2;
                return <circle key={"j" + k} cx={fg.bx} cy={jy} r="1.6" className={"fhand-j" + (on ? " on" : "")} />;
              })}
            </g>
          );
        })}
        <circle cx="68" cy="86" r="4.6" className="fhand-core" />
        <path d="M46 86h12M78 86h12" className="fhand-line" />
        <rect x="49" y="97" width="38" height="9" rx="3.5" className="fhand-wrist" />
        <circle cx="55" cy="101.5" r="1.3" className="fhand-bolt" /><circle cx="81" cy="101.5" r="1.3" className="fhand-bolt" />
      </g>
      {F.filter((fg) => fg.n === finger).map((fg) => {
        const d = fg.h * 0.8, ar = rad(fg.a);
        return <text key={fg.n} x={place(fg.bx + Math.sin(ar) * d, 0)} y={fg.by - Math.cos(ar) * d + 4} textAnchor="middle" className="fhand-n">{fg.n}</text>;
      })}
    </svg>
  );
}
/* ── R1 (2026-12-13): the keys of a short drill, and the wrong key ──
   A target of three notes or fewer that spans an octave or less (an interval, a triad) used to get the two-octave keyboard: 14 white keys
   of about 26 px at 412 px for two notes. It gets about ONE octave now: the same keyboard, looked at through a window of 7 white keys
   (C..B or F..E: no black key is cut at either edge) when the notes fit in one, else 8 (9 for an octave that starts on a black key), so a
   white key is 44 px or more on a 412 px phone. The window is the drawing only; every key in it is the real key, and nothing is graded
   differently. shortKeyWindow returns { baseOct, octs, start, vis } (start = the first white key shown, vis = how many) or null. */
const WHITE_OF = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];      // the white key at (or just below) each pitch class, from C
const IS_BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const BLACK_OF = [-1, 0, -1, 1, -1, -1, 2, -1, 3, -1, 4, -1];   // which of the octave's five black keys
function midiOfNote(n) { const m = /^([A-G]#?)(-?\d+)$/.exec(String(n || "")); return m ? (Number(m[2]) + 1) * 12 + ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(m[1]) : -1; }
export function shortKeyWindow(target) {
  const t = Array.isArray(target) ? target : [];
  const ms = t.map(midiOfNote);
  if (!t.length || t.length > 3 || ms.some(m => m < 0)) return null;
  const lo = Math.min(...ms), hi = Math.max(...ms);
  if (hi - lo > 12) return null;
  const baseOct = Math.floor(lo / 12) - 1, NW = 14;
  const w = (m) => (Math.floor(m / 12) - 1 - baseOct) * 7 + WHITE_OF[m % 12];
  const wl = w(lo), wh = w(hi) + IS_BLACK[hi % 12];   // a black key needs the white key on its right inside the window too
  for (const s of [0, 3]) if (s <= wl && s + 6 >= wh) return { baseOct, octs: 2, start: s, vis: 7 };
  const vis = Math.max(8, wh - wl + 1);
  const sMin = Math.max(0, wh - vis + 1), sMax = Math.min(wl, NW - vis);
  if (sMin > sMax) return null;
  let s = -1;
  for (let x = sMin; x <= sMax; x++) if (x % 7 === 0 || x % 7 === 3) { s = x; break; }   // a clean left edge when there is a choice
  if (s < 0) s = Math.round((sMin + sMax) / 2);
  return { baseOct, octs: 2, start: s, vis };
}
/* The 1-based place of a note's key among the keyboard's children, as Piano (music-engine.tsx) draws them: the white keys of every octave
   in order (the extra top C last), then the black keys in order. 0 when the key is not on this keyboard. */
export function keyChildIndex(note, range) {
  const m = midiOfNote(note);
  if (m < 0 || !range) return 0;
  const octs = range.octs || 2, NW = octs * 7 + (range.extraC ? 1 : 0);
  const o = Math.floor(m / 12) - 1 - range.baseOct, pc = m % 12;
  if (IS_BLACK[pc]) return o >= 0 && o < octs ? NW + o * 5 + BLACK_OF[pc] + 1 : 0;
  if (range.extraC && o === octs && pc === 0) return octs * 7 + 1;
  return o >= 0 && o < octs ? o * 7 + WHITE_OF[pc] + 1 : 0;
}
function starsOf(acc) { return acc >= 90 ? 3 : acc >= 70 ? 2 : 1; }
function comboBadge(streak) {
  if (streak < 3) return null;
  const fire = streak >= 8 ? "🔥🔥🔥" : streak >= 5 ? "🔥🔥" : "🔥";
  return `${fire} ×${streak}`;
}
function ResultBar({ label, pct, color }) {
  return (
    <div className="presultbar-row">
      <div className="presultbar-lbl">{label}</div>
      <div className="practicebar presultbar"><div className="practicefill" style={{ width: `${pct}%`, background: color }} /></div>
      <div className="presultbar-pct">{pct}%</div>
    </div>
  );
}
/* ── A2 session-close bridge (retention sprint S1) ──
   The end of a session is the one moment a learner is still looking at the
   app, so this is where the return reason gets planted: an explicit promise
   for tomorrow naming their REAL sticking point, plus the model's own shortest
   plan (the engine floors a session at 5 minutes and drops to warmup+problem
   there — the wording follows that number rather than asserting "3 minutes"
   the engine would refuse to build). The intent is logged fire-and-forget so a
   later server nudge can name the same thing instead of a generic reminder.
   No memory / no plan → the block hides; nothing is invented. */
function TomorrowBridge({ lang, restartPractice }) {
  const budget = tigaNow() ? (tigaNow().getPracticeTimeBudget(5) || null) : null;   // lazy gateway, same shape as App.tsx's budget call
  const prom = tomorrowPromise({ memory: readMemory(), minutes: (budget && budget.total) || 5 });
  const blocks = warmReturnBlocks(budget);
  useEffect(() => {
    if (prom && prom.label) logUsage("next_intent", prom.label); // fire-and-forget analytics; failure is silent by design
  }, [prom && prom.label]);
  if (!prom || !blocks.length) return null;
  const unit = lang === "th" ? "นาที" : lang === "zh" ? "分钟" : xl(lang, "min");
  return (
    <div className="presultai" style={{ borderColor: "#8ad4ff" }}>
      <div className="presultai-h">🗓 {lang === "th" ? "พรุ่งนี้ของเรา" : lang === "zh" ? "我们的明天" : xl(lang, "Tomorrow")} · {prom.minutes} {unit}</div>
      <div className="presultai-tx">{pickLang(prom.text, lang, s => xl(lang, s))}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "8px 0" }}>
        {blocks.map(b => (
          <span key={b.key} className="dailyrec-lbl">{pickLang(b.label, lang, s => xl(lang, s))} · {b.minutes}′</span>
        ))}
      </div>
      <button className="practicerestart" style={{ width: "100%" }} onClick={restartPractice}>
        ▶ {lang === "th" ? `มีเวลา ${prom.minutes} นาทีตอนนี้ — เริ่มเลย` : lang === "zh" ? `现在有 ${prom.minutes} 分钟 —— 直接开始` : xl(lang, `Got ${prom.minutes} minutes now — start`)}
      </button>
    </div>
  );
}

/* ── The result of a full scale round (scale journey, round 2: spec section 4) ──
   One sentence that says only what was measured, and ONE next step. The words follow the round's guide and what it earned:
     lights on   85%+    "You followed the lights"            -> Now lights off
                 75-84%  the same                             -> Once more with lights
                 under   "Slow is fine"                       -> Practise just these n notes (a guest: once more with lights)
     lights off  85%+    first time / a later day / again     -> the next scale (PianoApp's `scaleNext`), else "Done for today"
                 under   "n of 15 from memory"                -> One more look with the lights; the second time in a session: Done for today
   "First try" is the round's own count (notes that drew no wrong press). "From memory" is said only with the lights off at 85%, "you can
   play" only after a pass on a later day. The first-time reward of a mark (10 / 20 / 40 coins and EXP, paid once ever by the practice
   engine: owner decision 1 of 2026-12-11) is one small line under the sentence, and what the step's round would pay for the first time
   is written on the step button itself, BEFORE that round (a known goal ahead of the effort; firstTimeLine below). */
/* "+20 🪙 the first time": what a passed round would pay once, shown before it (on the result's step button and beside the note count until the first key) */
function firstTimeLine(lang, amount) { return pickT(lang, `+${amount} 🪙 ในครั้งแรก`, `+${amount} 🪙 the first time`, `第一次 +${amount} 🪙`); }
function scaleRoundResult({ r, lang, guest, spotN, canSpot, restartPractice, startSpotPractice, exitPractice, scaleNext }) {
  const sc = r.scale;
  const T3 = (th, en, zh) => pickT(lang, th, en, zh);
  const f = sc.firstTry, t = sc.total, acc = r.accuracy, left = sc.hand === "left";
  const name = scaleName(sc.typeId, sc.keyId, lang);
  const lines = []; let step = null;
  const again = (guide) => () => restartPractice({ guide });
  // what a PASSED round with that guide would pay for the first time (0 when the mark is held or settled): asked from the same functions the claim uses.
  // Every step here replays the scale and hand that has just been played, so that round is warm (not started cold) and is never offered the ☀️ 40.
  const offer = (guide) => { try { return scaleRewardOffer(readScaleMap(), { typeId: sc.typeId, keyId: sc.keyId, hand: sc.hand, guide, warm: true }, Date.now()).amount || 0; } catch (e) { return 0; } };
  const withLights = () => ({ key: "full", label: T3("↻ อีกรอบแบบมีไฟ", "↻ Once more with lights", "↻ 再来一遍，开着灯"), go: again("full"), offer: offer("full") });
  const done = () => ({ key: "done", label: T3("พอแค่นี้สำหรับวันนี้", "Done for today", "今天就到这里"), go: exitPractice });
  if (sc.guide !== "off") {
    lines.push(acc >= SCALE_LIT_PASS
      ? T3(`🔦 เล่นตามไฟได้แล้ว: ${f} จาก ${t} โน้ต ถูกตั้งแต่ครั้งแรก`, `🔦 You followed the lights: ${f} of ${t} first try.`, `🔦 你跟着灯弹下来了：${t} 个音里有 ${f} 个一次弹对。`)
      : T3(`${f} จาก ${t} โน้ต ถูกตั้งแต่ครั้งแรก ช้า ๆ ก็ได้นะ`, `${f} of ${t} first try. Slow is fine.`, `${t} 个音里有 ${f} 个一次弹对。慢一点没关系。`));
    if (acc >= SCALE_MEM_PASS) step = { key: "off", label: T3("🌙 ทีนี้ลองปิดไฟ", "🌙 Now lights off", "🌙 现在关灯试试"), arrow: true, go: again("off"), offer: offer("off") };
    else if (acc >= SCALE_LIT_PASS) step = withLights();
    // under the pass mark the step is the missed-notes drill; a guest keeps the free restart as the step (the drill stays beside it, quiet)
    else if (!guest && canSpot) step = { key: "spot", label: "🎯 " + (lang === "th" ? `ซ้อมแค่ ${spotN} โน้ตนี้` : lang === "zh" ? `只练这 ${spotN} 个音` : xl(lang, `Practise just these ${spotN} notes`)), go: startSpotPractice };
    else step = withLights();
  } else if (acc >= SCALE_MEM_PASS) {
    if (sc.event === "kept") {
      const d = Math.max(1, Math.round(Number(sc.gapDays) || 0));
      lines.push(d === 1
        ? (left ? T3(`☀️ ผ่านมา 1 วันก็ยังจำได้ คุณเล่น ${name} จากความจำได้แล้ว ด้วยมือซ้าย`, `☀️ Still there after 1 day. You can play ${name} from memory, left hand.`, `☀️ 过了 1 天还记得。你能用左手凭记忆弹 ${name} 了。`)
                : T3(`☀️ ผ่านมา 1 วันก็ยังจำได้ คุณเล่น ${name} จากความจำได้แล้ว ด้วยมือขวา`, `☀️ Still there after 1 day. You can play ${name} from memory, right hand.`, `☀️ 过了 1 天还记得。你能用右手凭记忆弹 ${name} 了。`))
        : (left ? T3(`☀️ ผ่านมา ${d} วันก็ยังจำได้ คุณเล่น ${name} จากความจำได้แล้ว ด้วยมือซ้าย`, `☀️ Still there after ${d} days. You can play ${name} from memory, left hand.`, `☀️ 过了 ${d} 天还记得。你能用左手凭记忆弹 ${name} 了。`)
                : T3(`☀️ ผ่านมา ${d} วันก็ยังจำได้ คุณเล่น ${name} จากความจำได้แล้ว ด้วยมือขวา`, `☀️ Still there after ${d} days. You can play ${name} from memory, right hand.`, `☀️ 过了 ${d} 天还记得。你能用右手凭记忆弹 ${name} 了。`)));
      lines.push(T3("ลองเล่นให้คนที่บ้านฟังดูสิ", "Play it for someone at home.", "弹给家里人听听吧。"));
    } else if (sc.event === "mem") {
      lines.push(left
        ? T3(`🌙 คุณเล่น ${name} จากความจำด้วยมือซ้าย: ${f} จาก ${t} โน้ต ถูกตั้งแต่ครั้งแรก`, `🌙 You played ${name} from memory, left hand: ${f} of ${t} first try.`, `🌙 你用左手凭记忆弹了 ${name}：${t} 个音里有 ${f} 个一次弹对。`)
        : T3(`🌙 คุณเล่น ${name} จากความจำด้วยมือขวา: ${f} จาก ${t} โน้ต ถูกตั้งแต่ครั้งแรก`, `🌙 You played ${name} from memory, right hand: ${f} of ${t} first try.`, `🌙 你用右手凭记忆弹了 ${name}：${t} 个音里有 ${f} 个一次弹对。`));
      // a guest's mark lives in this browser only, and the result says so
      lines.push(guest
        ? T3("บันทึกไว้ในเครื่องนี้ ล็อกอินเพื่อเก็บไว้", "Saved on this device. Log in to keep it.", "已保存在这台设备上。登录即可保留。")
        : T3("วันหลังกลับมาเล่นอีกครั้ง จะได้รู้ว่ายังจำได้", "Play it again on a later day to see it is still there.", "改天再弹一次，看看是否还记得。"));
    } else {
      lines.push(T3(`🌙 เล่นจากความจำได้อีกครั้ง: ${f} จาก ${t} โน้ต ถูกตั้งแต่ครั้งแรก`, `🌙 From memory again: ${f} of ${t} first try.`, `🌙 又一次凭记忆弹出来：${t} 个音里有 ${f} 个一次弹对。`));
    }
    step = scaleNext && scaleNext.label && typeof scaleNext.go === "function" ? { key: "next", label: scaleNext.label, arrow: true, go: scaleNext.go } : done();
  } else if ((sc.offFails || 0) >= 2) {
    lines.push(T3(`เล่นจากความจำได้ ${f} จาก ${t} โน้ต แบบปิดไฟไว้ค่อยลองวันอื่นก็ได้`, `${f} of ${t} from memory. Lights off can wait for another day.`, `凭记忆弹对了 ${t} 个音里的 ${f} 个。关灯弹可以改天再试。`));
    step = done();
  } else {
    lines.push(T3(`เล่นจากความจำได้ ${f} จาก ${t} โน้ต`, `${f} of ${t} from memory.`, `凭记忆弹对了 ${t} 个音里的 ${f} 个。`));
    step = { key: "relit", label: T3("🔦 ดูไฟอีกสักรอบ", "🔦 One more look with the lights", "🔦 再开灯看一遍"), go: again("full"), offer: offer("full") };
  }
  // the amounts really credited, read back by the practice engine (paid outside an admin-run event's multiplier since the integration of 2026-12-11, so they
  // equal the promised 10 / 20 / 40); the nominal reward when they were not read back
  const paid = Number(sc.reward) || 0, paidC = Number(sc.rewardCoins) > 0 ? Number(sc.rewardCoins) : paid, paidE = Number(sc.rewardExp) > 0 ? Number(sc.rewardExp) : paid;
  const reward = paid > 0 ? `+${paidC} 🪙 · +${paidE} EXP · ` + (sc.event === "kept"
    ? T3("ครั้งแรกที่ยังจำได้ในวันหลัง", "first time still there on a later day", "第一次隔天还记得")
    : sc.event === "mem" ? T3("ครั้งแรกที่เล่นแบบปิดไฟ", "first time lights off", "第一次关灯弹") : T3("ครั้งแรกที่เล่นตามไฟ", "first time with the lights", "第一次跟着灯弹")) : null;
  return { lines, reward, paid, step };
}

function PracticeResultView({ nextStep = null, guestSave = null, kid = false, practiceResult, lang, lc, restartPractice, exitPractice, onKeepGoing, showKeepGoing, practiceTarget, metroBpm, onSetTempo, onTipUpdate, startSpotPractice, hand = "right", setHand = null, scaleNext = null, resumeScale = null }) {
  const r = practiceResult;
  // Practice v4 A1/A2: per-index miss counts flushed by finishPractice into the
  // result snapshot — chips render the exact missed notes; the launcher's count
  // is capped by the same SPOT_CAP_NOTES the cutter enforces.
  const wrongByIdx = (r && r.wrongByIdx) || {};
  const missIdxs = Object.keys(wrongByIdx).map(Number).filter(n => !isNaN(n) && practiceTarget && practiceTarget[n]).sort((a, b) => a - b);
  const spotN = Math.min(missIdxs.length, SPOT_CAP_NOTES);
  // §2.6 spot:clear — dismissing the launcher logs it (KPI guard: a clear is
  // not a start). Local state only; a new result resets the card naturally.
  const [spotCleared, setSpotCleared] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [saveClosed, setSaveClosed] = useState(false);
  useEffect(() => { setTipsOpen(false); }, [r && r.label]);
  useEffect(() => { setSpotCleared(false); }, [r && r.label]);
  useEffect(() => { setSaveClosed(false); }, [r && r.label]);
  const dynPct = r.dyn ? pctOf(r.dyn.ok, r.dyn.ok + r.dyn.miss) : null;
  const rhythmPct = r.rhythm ? pctOf(r.rhythm.ok, r.rhythm.ok + r.rhythm.miss) : null;
  const tierIcon = { bronze: "🥉", silver: "🥈", gold: "🥇" };
  // Scale journey: a full scale round has its own sentence and ONE step; a missed-notes round inside a scale session keeps today's line and gets the way back.
  const hasNextCard = !!(nextStep && nextStep.label);
  const canSpot = typeof startSpotPractice === "function" && spotN > 0 && !spotCleared;
  const scaleRes = r.scale ? scaleRoundResult({ r, lang, guest: !!guestSave, spotN, canSpot, restartPractice, startSpotPractice, exitPractice, scaleNext }) : null;
  const backStep = !r.scale && r.scaleBack && typeof resumeScale === "function"
    ? { key: "back", label: pickT(lang, "กลับไปเล่นทั้งสเกล", "Back to the whole scale", "回到整条音阶"), arrow: true, go: () => resumeScale() } : null;
  const scaleStep = scaleRes ? scaleRes.step : backStep;
  // the missed-notes drill as its own button: every other drill as before; on a scale result only beside a guest's free restart (it rides on the same use)
  const showSpotBtn = canSpot && (!scaleStep || (!!scaleRes && !!guestSave && scaleStep.key === "full" && r.scale.guide !== "off" && r.accuracy < SCALE_LIT_PASS));
  return (
    <div className="practicebody presultwrap">
      {r.pathUnlocked && (
        <div className="punlock">
          <div className="punlock-ic">{tierIcon[r.pathUnlocked.tier] || "🏆"}</div>
          <div className="punlock-tt">{lc.pathUnlockedTitle}</div>
          <div className="punlock-sub">{r.pathUnlocked.label}</div>
        </div>
      )}
      {r.bossDefeated && (
        <div className="punlock pboss">
          <div className="punlock-ic">👑</div>
          <div className="punlock-tt">{lc.bossDefeatedTitle}</div>
          <div className="punlock-sub">{r.bossDefeated.label}</div>
        </div>
      )}
      {r.memoryStreak && r.memoryStreak.tierUp && (
        <div className="punlock pmemory">
          <div className="punlock-ic">{r.memoryStreak.tier ? r.memoryStreak.tier.icon : "🧠"}</div>
          <div className="punlock-tt">{lc.memoryStreakTierUp}</div>
          <div className="punlock-sub">{lc.memoryStreakLbl}: {r.memoryStreak.count}</div>
        </div>
      )}
      {/* Result page, one screen (owner plan 2026-10-22): my result -> where I slipped -> one thing to do next.
          Everything else (Jev, AI analysis, poll, coach, teacher text) is still rendered, folded under one <details>, so nothing stops recording. */}
      {(() => {
        const T3 = (th, en, zh) => pickT(lang, th, en, zh);
        const acc = r.accuracy, stars = starsOf(acc);
        const col = acc >= 85 ? "var(--ok,#2f9e6b)" : acc >= 60 ? "#d99a1a" : "#d2493f";
        const pcOf2 = (n) => String(n).replace(/-?\d+$/, "");
        const missPcs = new Set(missIdxs.map(i => pcOf2(practiceTarget[i])));
        const WH = ["C", "D", "E", "F", "G", "A", "B"], BK = [["C#", 9.6], ["D#", 23.8], ["F#", 52.4], ["G#", 66.7], ["A#", 81]];
        return <>
          <div className="prhero" data-prhero="1">
            <div className="prring" style={{ background: `conic-gradient(${col} ${acc}%, rgba(128,128,128,.25) 0)` }}><i>{acc}%</i></div>
            <div className="prhero-tx">
              <div className="prhero-tt">{acc >= 85 ? T3("เก่งมาก! 🎉", "Great job! 🎉", "太棒了！🎉") : acc >= 60 ? T3("ใกล้แล้ว! 💪", "Almost there! 💪", "快了！💪") : T3("ลองอีกนิด 🌱", "Keep trying 🌱", "再试试 🌱")}</div>
              <div className="presultstars" aria-label={stars + " stars"}>{[1, 2, 3].map(n => <span key={n} className={n <= stars ? "on" : ""}>★</span>)}</div>
              {r.isNewBest && <div className="presultbest">{lc.practiceNewBest}</div>}
            </div>
          </div>
          <div className="prbars" data-prbars="1">
            <div className="prbar"><span>{T3("โน้ต", "Notes", "音符")}</span><div className="prtrk"><i style={{ width: acc + "%", background: col }} /></div><b>{acc}%</b></div>
            {r.chordSpreadMs != null && <div className="prprev">🎹 {T3("ช่วงห่างสูงสุดในคอร์ด","Widest chord spread","最大和弦间隔")} · {r.chordSpreadMs} ms {r.chordSpreadMs>200 && T3("ลองกดโน้ตพร้อมกันช้าลง","Slow down and land the keys together","放慢速度，同时按键")}</div>}
            {rhythmPct != null && <div className="prbar"><span>{T3("จังหวะ", "Rhythm", "节奏")}</span><div className="prtrk"><i style={{ width: rhythmPct + "%", background: rhythmPct >= 85 ? "#2f9e6b" : "#d99a1a" }} /></div><b>{starsOf(rhythmPct)}/3 ⭐</b></div>}
            <div className="prbar"><span>{T3("ถูกติดกัน", "In a row", "连对")}</span><div className="prtrk"><i style={{ width: Math.min(100, (r.bestStreak || 0) * 4) + "%", background: "#2f9e6b" }} /></div><b>{r.bestStreak || 0}</b></div>
            {r.prevBest && <div className="prprev">{T3("ดีที่สุดเดิม", "Previous best", "之前最佳")}: {r.prevBest.accuracy}%</div>}
          </div>
          {spotN > 0 && (
            <div className="prmiss" data-prmiss="1">
              <div className="prmiss-h">{T3("โน้ตที่ยังพลาด", "Notes you slipped on", "还会错的音")}
                {!spotCleared && startSpotPractice && <button className="atpopup-x" style={{ float: "right" }} aria-label="close" onClick={() => { try { logUsage("practice", "spot:clear"); } catch (e) {} setSpotCleared(true); }}>×</button>}
              </div>
              <div className="prkeys" aria-hidden="true">
                {WH.map(n => <div key={n} className={"prk" + (missPcs.has(n) ? " hit" : "")} />)}
                {BK.map(([n, left]) => <div key={n} className={"prbk" + (missPcs.has(n as string) ? " hit" : "")} style={{ left: left + "%" }} />)}
              </div>
              <div>{missIdxs.map(i => <span key={i} className="pchip pchip--miss">{dispPc(practiceTarget[i], practiceTarget)}</span>)}</div>
            </div>
          )}
        </>;
      })()}
      {(() => {
        const T3 = (th, en, zh) => pickT(lang, th, en, zh);
        const acc = r.accuracy, prev = r.prevBest && r.prevBest.accuracy;
        // plan 28 · D3: two clean rounds in a row earns ONE next step, offered only on that evidence (never from thin data)
        const hist = (r.prevBest && Array.isArray(r.prevBest.hist)) ? r.prevBest.hist : [];
        const last2 = hist.slice(-2);
        // plan 27 · P2-2: three clean rounds, or two weak ones in a row, read from the saved history
        const clean3 = acc >= 90 && last2.length === 2 && last2.every(a => a >= 90);
        const weak2 = acc < 60 && hist.length >= 1 && hist[hist.length - 1] < 60;
        const msg = prev != null && acc > prev ? T3(`เก่งขึ้น +${acc - prev}% จากครั้งก่อน! ลองอีกครั้งไหม?`, `Better by ${acc - prev}% than last time! Try again?`, `比上次进步 ${acc - prev}%！再试一次？`)
          : clean3 ? T3("แม่นมากสามรอบติด! ถึงเวลาลองมืออีกข้าง หรือเปลี่ยนคีย์", "Three clean rounds in a row! Time for the other hand or a new key.", "连续三轮很准！该换另一只手或换个调了。")
          : acc >= 90 && prev != null && prev >= 90 ? T3("แม่นมากสองครั้งติด! ลองมืออีกข้าง หรือเปลี่ยนคีย์ดูนะ", "Super accurate twice in a row! Try the other hand or a new key.", "连续两次很准！试试另一只手或换个调。")
          : weak2 ? T3("สองรอบติดที่ยังพลาดเยอะ — ลองแยกฝึกเฉพาะโน้ตที่พลาดก่อน แล้วค่อยเล่นทั้งเพลง", "Two rough rounds in a row — drill just the missed notes first, then the whole run.", "连续两轮不太顺 — 先单独练错的音，再整段弹。")
          : acc < 60 ? T3("ไม่เป็นไร ค่อย ๆ เล่นช้า ๆ เริ่มจากโน้ตที่พลาดก่อนนะ", "That is okay. Go slowly and start with the notes you missed.", "没关系，慢慢来，先练弹错的音。")
          : T3("ดีมาก! ลองอีกรอบให้แม่นขึ้นอีกนิด", "Nice! One more round to get even cleaner.", "很好！再来一轮会更准。");
        const steady = ((acc >= 90 && prev != null && prev >= 90) || clean3) && setHand;
        if (scaleRes) return (
          <div className="prscalebox" data-scale-result={r.scale.guide + ":" + r.scale.event}>
            <div className={`presultmsg prscale${kid ? " kid" : ""}`} data-scale-line="1">{scaleRes.lines[0]}</div>
            {scaleRes.lines[1] && <div className="prscale-sub" data-scale-line="2">{scaleRes.lines[1]}</div>}
            {scaleRes.reward && <div className="prscale-rw" data-scale-reward={scaleRes.paid}>{scaleRes.reward}</div>}
          </div>
        );
        // a missed-notes round of a scale session: today's line, and the one step below is the way back
        if (backStep) return <div className={`presultmsg${kid ? " kid" : ""}`}>{msg}</div>;
        return <>
          <div className={`presultmsg${kid ? " kid" : ""}`}>{msg}</div>
          {weak2 && typeof startSpotPractice === "function" && !(spotN > 0 && !spotCleared) && (
            <button className="atpopup-ok presultnext" onClick={() => { try { logUsage("practice", "next:drill-missed"); } catch (e) {} startSpotPractice(); }}>
              {T3("🎯 ฝึกเฉพาะโน้ตที่พลาด", "🎯 Drill the missed notes", "🎯 只练错的音")}
            </button>
          )}
          {clean3 && onSetTempo && metroBpm > 0 && (
            <button className="atpopup-ok presultnext" onClick={() => { try { logUsage("practice", "next:faster"); } catch (e) {} onSetTempo(Math.round(metroBpm * 1.1)); restartPractice(); }}>
              {T3("⏩ เร็วขึ้น 10%", "⏩ 10% faster", "⏩ 加快 10%")}
            </button>
          )}
          {steady && (
            <button className="atpopup-ok presultnext" onClick={() => { try { logUsage("practice", "next:other-hand"); } catch (e) {} setHand(hand === "left" ? "right" : "left"); restartPractice(); }}>
              {T3("🤚 ลองมืออีกข้าง", "🤚 Try the other hand", "🤚 换另一只手")}
            </button>
          )}
        </>;
      })()}
      {/* A passed practice has somewhere to go (owner's order, 2026-12-10): ONE "Next: <card name>" button that opens the next
          Pathway card in order. It is the big button of the page; the missed-notes drill, when there is one, steps down beside it. */}
      {nextStep && nextStep.label && (
        <button className="atpopup-ok prbig prnextcard" data-prgo="next" onClick={() => { try { logUsage("practice", "next:card"); } catch (e) {} nextStep.go(); }}>
          {nextStep.label} <span className="rtlflip" aria-hidden="true">▶</span>
        </button>
      )}
      {/* the scale step: the big button when there is no "Next" card, the one quiet button under it when there is (the owner's Next button does not change) */}
      {scaleStep && (
        <button className={"atpopup-ok " + (hasNextCard ? "prbig prquiet" : "prbig")} data-prgo="scale" data-scale-step={scaleStep.key}
          onClick={() => { try { logUsage("practice", "next:scale-" + scaleStep.key); } catch (e) {} scaleStep.go(); }}>
          {scaleStep.label}{scaleStep.arrow ? <> <span className="rtlflip" aria-hidden="true">▶</span></> : null}
          {scaleStep.offer > 0 && <small className="prscale-offer" data-scale-offer={scaleStep.offer}>{firstTimeLine(lang, scaleStep.offer)}</small>}
        </button>
      )}
      {showSpotBtn ? (
        <button className={"atpopup-ok " + (hasNextCard || scaleStep ? "prbig prquiet" : "prbig")} data-prgo="spot" onClick={startSpotPractice}>
          🎯 {lang === "th" ? `ซ้อมแค่ ${spotN} โน้ตนี้` : lang === "zh" ? `只练这 ${spotN} 个音` : xl(lang, `Practise just these ${spotN} notes`)}
        </button>
      ) : null}
      {/* §2.5 practiceSpotDone: a just-finished SPOT round says so — the
          learner knows the small loop paid off and the full drill is next. */}
      {r.spotUsed && <div className="presultsub" style={{ color: "#34c759" }}>✓ {lc.practiceSpotDone}</div>}

      {/* D3 save-progress card: must live in the visible result body, not in the teacher's-tips portal (that sheet is display:none until opened). */}
      {guestSave && !saveClosed && <GuestSaveCard lang={lang} onSave={guestSave} onClose={() => setSaveClosed(true)} />}

      <button className="prtipsbtn" data-prtips="1" onClick={() => setTipsOpen(true)}>💡 {lang === "th" ? "ดูคำแนะนำจากครู" : lang === "zh" ? "查看老师建议" : xl(lang, "See the teacher's tips")}</button>
      {/* The teacher's tips live in a pop-up sheet (owner 2026-10-22). It stays MOUNTED while closed (display:none) so the poll, coach and AI loops keep recording. */}
      {createPortal(
      <div className="prsheet" data-prmore="1" style={{ display: tipsOpen ? "flex" : "none" }} onClick={() => setTipsOpen(false)}>
        <div className="prsheet-in" onClick={e => e.stopPropagation()}>
          <button className="prsheet-x" aria-label="close" onClick={() => setTipsOpen(false)}>✕</button>
          <div className="prsheet-tt">💡 {lang === "th" ? "ดูคำแนะนำจากครู" : lang === "zh" ? "查看老师建议" : xl(lang, "See the teacher's tips")}</div>
      {/* Conversion pill (strategy phase 2): only for free-plan learners and
          only after a genuinely good run (accuracy gate passed via prop) —
          the exact peak moment where an upgrade feels earned, not gated. */}
      {showKeepGoing && <button className="presultkeep" onClick={onKeepGoing}>{lang === "th" ? "🔥 ฟอร์มนี้กำลังมา — รักษาต่อกับครู TIGA ALPHA ได้ทุกวัน" : lang === "zh" ? "🔥 状态正佳——每天与TIGA ALPHA老师保持下去" : xl(lang, "🔥 You're on a roll — keep it going with Teacher TIGA ALPHA daily")}</button>}

      {/* Jev practice-next (admin ⚡ toggle): the decision model's next-step
          suggestion from this round's real signals, wired to the matching
          action — replay stays here, coach navigates, boss/next-stage simply
          keep the learner moving. Only renders when Jev answered; everything
          about the screen is otherwise identical. */}
      {r.jevNext && (
        <div className="presultai" style={{ borderColor: "#8b5cf6" }}>
          <div className="presultai-h">⚡ Jev {lang === "th" ? "แนะนำก้าวถัดไป" : lang === "zh" ? "下一步建议" : xl(lang, "suggests the next step")}</div>
          <div className="presultai-tx">
            {r.jevNext === "replay" ? (lang === "th" ? "ซ้ำ drill เดิมอีกครั้ง — ความแม่นยำยังต่ำกว่าที่ควรจะเป็น" : lang === "zh" ? "再练一次本条——准确率还没到位" : xl(lang, "Replay this drill — accuracy isn't at the bar yet"))
             : r.jevNext === "next_stage" ? (lang === "th" ? "ไปขั้นถัดไปได้แล้ว — ผ่านสบาย" : lang === "zh" ? "可以进入下一关了——这条已轻松通过" : xl(lang, "Move on to the next stage — this one is comfortably passed"))
             : r.jevNext === "boss" ? (lang === "th" ? "ลองโจทย์บอสของกลุ่มนี้ — พร้อมแล้ว" : lang === "zh" ? "挑战本组Boss——你已准备好" : xl(lang, "Attempt this group's Boss Challenge — you're ready"))
             : (lang === "th" ? "เปิดโค้ชให้ครูวางแผนให้ — สัญญาณผสมกันเล็กน้อย" : lang === "zh" ? "打开教练让老师做规划——信号有些混杂" : xl(lang, "Open the Coach for a teacher's plan — the signals are mixed"))}
          </div>
          {r.jevNext === "replay" && <button className="songbtn ghost" style={{ marginTop: 8 }} onClick={restartPractice}>↻ {lang === "th" ? "เริ่ม drill เดิม" : lang === "zh" ? "重练本条" : xl(lang, "Replay drill")}</button>}
        </div>
      )}

      {/* TIGA Model verdict — the teaching loop ran locally on this drill's
          real signals (accuracy/misses/pauses/rhythm). Always visible when it
          has something to say, guests included; the AI flourish below it is
          signed-in only. */}
      {r.tigaTip && r.tigaTip.text && (
        <div className="presultai" style={{ borderColor: "#d97757" }}>
          {/* Owner: the teacher is "ครู TIGA ALPHA" everywhere on this screen. */}
          <div className="presultai-h">🧠 {lang === "th" ? "ครู TIGA ALPHA วิเคราะห์" : lang === "zh" ? "TIGA ALPHA模型分析" : xl(lang, "Teacher TIGA ALPHA analysis")}{tigaStrategyLabel(r.tigaTip.strategyId, lang) ? ` · ${tigaStrategyLabel(r.tigaTip.strategyId, lang)}` : ""}</div>
          <div className="presultai-tx">{r.tigaTip.text}</div>
        </div>
      )}

      {/* ── Self-report micro-poll (Phase 4, §17): the direct question beats
          any inference; answering re-runs the loop and adapts the verdict. ── */}
      <SelfReportPoll lang={lang} practiceResult={r} onTipUpdate={(tip) => onTipUpdate && onTipUpdate(tip)} />

      {/* ── TIGA Practice Coach (Phase 2, spec §34): tempo decision + 3-line
          recap + homework + next exercise — all from the model's real engines
          fed with THIS drill's real data. Sections hide honestly when the
          data doesn't exist (no BPM → no tempo line; the coach never shows
          invented numbers). ── */}
      <PracticeCoachCard lang={lang} lc={lc} practiceResult={r} rhythmPct={rhythmPct} dynPct={dynPct} practiceTarget={practiceTarget} metroBpm={metroBpm} onSetTempo={onSetTempo} restartPractice={restartPractice} />

      <TomorrowBridge lang={lang} restartPractice={restartPractice} />

      {(r.aiLoading || r.aiText) && (
        <div className="presultai">
          <div className="presultai-h">💬 {lc.practiceCoachSays}</div>
          {/* Waiting state is a real sentence, not an ellipsis: the analysis
              needs a moment, and "รอครู TIGA ALPHA ประมวลผลสักครู่…" tells the
              learner (and their parent watching) exactly what's happening. */}
          {r.aiLoading
            ? <div className="presultai-loading">{lang === "th" ? "⏳ รอครู TIGA ALPHA ประมวลผลสักครู่…" : lang === "zh" ? "⏳ 等待TIGA ALPHA老师分析中…" : xl(lang, "⏳ Teacher TIGA ALPHA is analyzing, one moment…")}</div>
            : <div className="presultai-tx">{r.aiText}</div>}
        </div>
      )}
        </div>
      </div>, document.body)}
    </div>
  );
}
export function PracticeOverlay({ nextStep = null, guestSave = null, practiceHelp = null, kid = false, detail = false, practiceModeRef, chordStyle, practiceTarget, practiceHitIdxs, practiceFingers, lang, practiceLabel, exitPractice, practiceSrc, practiceTune, hand, setHand, practiceIdx, practiceHeard, practiceMiss, practiceStreak = 0, practiceResult = null, restartPractice, practiceHandlerRef, practiceWrongByIdxRef = null, switchPracticeChordStyle, startSpotPractice = null, chordGroupSize = 0, onKeepGoing, showKeepGoing = false, metroBpm = null, onSetTempo = null, onTipUpdate = null, guide = null, scaleNext = null, resumeScale = null, scaleCell = null, scaleWarm = null }) {
  /* Scale journey, round 2. `guide` "off" = lights off: the key to press is not lit, there is no finger and no name, until the first wrong press on
     that note brings them back. `scaleNext` ({ label, go } | null) is the next scale PianoApp offers after a lights-off pass; `resumeScale` restores
     the whole scale after a missed-notes round; `scaleCell` ({ typeId, keyId } | null) is the scale of a full scale round. Where the glue does not pass
     `guide` / `resumeScale` / `scaleCell`, the practice engine's own copy is read (scaleOnScreen, written by use-practice-mode.ts on every render).
     `scaleWarm` (true | false | null, same fallback): the round was not started cold, so it is never offered the ☀️ reward (review 2026-12-12). */
  const guideNow = guide === "off" || guide === "full" ? guide : (scaleOnScreen.guide === "off" ? "off" : "full");
  const resumeFn = typeof resumeScale === "function" ? resumeScale : (typeof scaleOnScreen.resumeScale === "function" ? scaleOnScreen.resumeScale : null);
  /* What THIS round would pay for the first time if it is passed (owner decision 1: 10 / 20 / 40 coins, once ever per mark of one scale and hand), for the small line beside the
     note count that is shown until the first key is pressed. Only a full scale round of the scale card has a cell; asked from the same functions the claim uses, so it never
     promises what the claim would then refuse. */
  const cellNow = scaleCell || scaleOnScreen.cell;
  const cellType = cellNow && cellNow.typeId && cellNow.keyId ? String(cellNow.typeId) : "", cellKey = cellType ? String(cellNow.keyId) : "";
  const warmNow = scaleWarm === true || scaleWarm === false ? scaleWarm : scaleOnScreen.warm === true;
  const offerNow = useMemo(() => {
    if (!cellType || !cellKey || practiceResult) return null;
    try { const o = scaleRewardOffer(readScaleMap(), { typeId: cellType, keyId: cellKey, hand: hand === "left" ? "left" : "right", guide: guideNow, warm: warmNow }, Date.now()); return o && o.amount > 0 ? o : null; } catch (e) { return null; }
  }, [cellType, cellKey, hand, guideNow, warmNow, !!practiceResult]);
  // plan 28 · C3: a light tap when the right key lands (nothing on a miss; the phone buzzes only if it can)
  const prevIdxRef = useRef(practiceIdx);
  useEffect(() => { if (practiceIdx > prevIdxRef.current) { try { haptic(6); } catch (e) {} } prevIdxRef.current = practiceIdx; }, [practiceIdx]);
  // A long scale (2-4 octaves, from the octave stage) is practised full screen and landscape from the start, so the learner never has to turn the phone back and forth:
  // full screen + orientation lock when the phone allows it, otherwise the page turns itself 90 degrees.
  const midiOf = (n: string) => { const m = /^([A-G]#?)(-?\d+)$/.exec(String(n)); return m ? (Number(m[2]) + 1) * 12 + ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(m[1]) : 60; };
  /* R1: only a long SCALE turns the page. A chord or chord-path drill (Hit Chords 05/06 span C4..A5, 21 semitones) stays upright on the Teacher
     page's two octaves, where "Play this", the progress and "Heard" are on the screen; it used to open sideways with them off it. */
  const chordish = !!practiceModeRef && (practiceModeRef.current === "chord" || practiceModeRef.current === "prog");
  const ms0 = (practiceTarget || []).map(midiOf), longScale = !chordish && ms0.length > 1 && Math.max(...ms0) - Math.min(...ms0) >= 20;
  const [portraitNow, setPortraitNow] = useState(typeof window !== "undefined" && window.innerHeight > window.innerWidth);
  // the result page is always a portrait page (owner 2026-10-22), even after a landscape long-scale round
  const rotStyle: any = longScale && portraitNow && !practiceResult ? { inset: "auto", top: 0, left: "100vw", width: "100vh", height: "100vw", transformOrigin: "top left", transform: "rotate(90deg)" } : undefined;
  useEffect(() => {
    if (!longScale || practiceResult) return;
    try { const el: any = document.documentElement; if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {}); (screen.orientation as any)?.lock?.("landscape").catch(() => {}); } catch (e) {}
    const chk = () => setPortraitNow(window.innerHeight > window.innerWidth); chk(); window.addEventListener("resize", chk);
    return () => { window.removeEventListener("resize", chk); try { (window as any).__octKeepFs = false; (screen.orientation as any)?.unlock?.(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {} };
  }, [longScale, !!practiceResult]);
  // "Now come down" for one second at the top of a scale that goes up and comes back (any guide, one octave or four): the turn is where a beginner stops
  const turnAt = practiceModeRef && practiceModeRef.current === "scale" && ms0.length >= 9 && ms0[0] === ms0[ms0.length - 1] ? ms0.indexOf(Math.max(...ms0)) + 1 : -1;
  const [turnNow, setTurnNow] = useState(false);
  useEffect(() => {
    if (turnAt < 2 || practiceResult || practiceIdx !== turnAt) { setTurnNow(false); return; }
    setTurnNow(true);
    const t = setTimeout(() => setTurnNow(false), 1000);
    return () => clearTimeout(t);
  }, [practiceIdx, turnAt, !!practiceResult]);
  /* R1: a wrong key flashes red on the keyboard, as in Play Along (.wrongk): one flash per CHARGED miss (the count went up), on the key that
     was heard. A reading the app set aside (a doubtful microphone note, an echo) changes no count and flashes nothing. */
  const [wrongFlash, setWrongFlash] = useState(null);
  const missSeenRef = useRef(practiceMiss);
  useEffect(() => {
    const prev = missSeenRef.current;
    missSeenRef.current = practiceMiss;
    if (!(practiceMiss > prev) || !practiceHeard || practiceHeard.ok !== false || practiceHeard.doubt || !practiceHeard.note) { setWrongFlash(null); return; }
    setWrongFlash({ note: practiceHeard.note, n: practiceMiss });
    const t = setTimeout(() => setWrongFlash(null), 460);
    return () => clearTimeout(t);
  }, [practiceMiss]);   // eslint-disable-line react-hooks/exhaustive-deps
  const lc = L[lang];
        // Grading (use-practice-mode) treats BOTH chord and progression drills
        // as block-style when the toggle says so — the display must gate on the
        // same modes, or a block progression would show broken-style single-note
        // hints while the grader accepts whole-chord windows.
        // a long scale (2-4 octaves, from the octave stage) gets a keyboard that spans it; short drills keep the usual one
        const octOf = (n: string) => { const m = /(-?\d+)$/.exec(String(n)); return m ? Number(m[1]) : 4; };
        const octs0 = (practiceTarget || []).map(octOf), loOct = octs0.length ? Math.min(...octs0) : 4, hiOct = octs0.length ? Math.max(...octs0) : 5;
        const topMidi = (practiceTarget || []).length ? Math.max(...(practiceTarget || []).map(midiOf)) : 0, loMidi = (loOct + 1) * 12;
        // long scales (2-4 octaves) all get the same keyboard size: 4 octaves of keys from the lowest C, plus one more C when the top note is the C above
        // every other drill is fitted to its notes by the SAME helper Play Along lays its keyboard out with (songKeyRange: whole octaves from a C,
        // two at least, three at most for one hand), so the two screens show a drill on the same keys; never more keys than this screen used to draw
        const fitRange = songKeyRange(practiceTarget || [], "right");
        const keyWin = shortKeyWindow(practiceTarget);   // R1: an interval or a triad: about one octave of keys (see shortKeyWindow)
        const pianoRange: any = keyWin ? { baseOct: keyWin.baseOct, octs: keyWin.octs }
          : longScale ? { baseOct: loOct, octs: 4, extraC: topMidi >= loMidi + 48 } : { baseOct: fitRange.baseOct, octs: Math.min(fitRange.octs, Math.max(2, hiOct - loOct + 1)) };
        const wrongIdx = wrongFlash ? keyChildIndex(wrongFlash.note, pianoRange) : 0;
        // the practice keyboard: the wrong key's flash (a rule for that one key, a fresh animation name for every miss so two misses in a row
        // both flash), and the window over the keys of a short drill
        const keysOf = (piano) => (
          <div className="pkwrap" data-keys={keyWin ? keyWin.vis : undefined} data-wrong={wrongIdx ? wrongFlash.note : undefined}>
            {wrongIdx > 0 && <style>{`.practiceov .pkwrap .kr>.pk:nth-child(${wrongIdx}){animation:pk-wrong${wrongFlash.n % 2} .46s ease-out}.practiceov .pkwrap .kr>.pk:nth-child(${wrongIdx})::before{content:"✕";position:absolute;left:0;right:0;top:30%;text-align:center;font:800 14px/1 var(--f-app);color:#fff;text-shadow:0 0 6px #ff2d55;pointer-events:none;z-index:8}`}</style>}
            {keyWin
              ? <div className="pkwin" style={{ "--vis": keyWin.vis } as any}><div className="pkwin-in" style={{ width: (14 / keyWin.vis * 100) + "%", transform: `translateX(${-keyWin.start / 14 * 100}%)` }}>{piano}</div></div>
              : piano}
          </div>
        );
        const isBlockMode = (practiceModeRef.current === "chord" || practiceModeRef.current === "prog") && chordStyle === "block";
        // A chord-PROGRESSION drill lights only the CURRENT chord's remaining
        // notes (windows are uniform and full, so floor(practiceIdx / size)
        // recovers the window's start from the whole-drill progress count); a
        // plain chord/interval keeps the original whole-target display.
        const progWin = isBlockMode && chordGroupSize > 0 && chordGroupSize < practiceTarget.length
          ? Math.floor(practiceIdx / chordGroupSize) * chordGroupSize : -1;
        const remainingIdxs = isBlockMode
          ? (progWin >= 0
              ? practiceTarget.map((_, i) => i).filter(i => i >= progWin && i < Math.min(practiceTarget.length, progWin + chordGroupSize) && !practiceHitIdxs.includes(i))
              : practiceTarget.map((_, i) => i).filter(i => !practiceHitIdxs.includes(i)))
          : [];
        const remainingNotes = isBlockMode ? remainingIdxs.map(i => practiceTarget[i]) : [];
        const remainingFingerMap = isBlockMode
          ? remainingIdxs.reduce((m, i) => { if (practiceFingers[i] != null) m[practiceTarget[i]] = practiceFingers[i]; return m; }, {})
          : {};
        // Practice v4 A2: misses so far THIS round — a chip the learner keeps
        // missing turns amber live (fresh read on every miss-driven re-render;
        // practiceMiss state changes guarantee the re-render). Flushed into the
        // result snapshot at finish, where the spot launcher reads it.
        const liveMissMap = practiceWrongByIdxRef && practiceWrongByIdxRef.current
          ? Object.fromEntries(practiceWrongByIdxRef.current) : {};
        // Lights off (one note at a time only): nothing shows which key comes next until the learner has pressed a wrong one for it.
        const lightsOff = guideNow === "off" && !isBlockMode;
        const showCur = !lightsOff || !!liveMissMap[practiceIdx];
  if (practiceResult) {
    return (
      <div className="practiceov" style={rotStyle}>
        <div className="practicehdr">
          <div className="practicehtitle"><span className="ai-practice-tab"><b>AI</b> Practice Mode</span><small>{practiceLabel}</small></div>
          <button className="cbtn" onClick={exitPractice}>{lc.close}</button>
        </div>
        <PracticeResultView nextStep={nextStep} guestSave={guestSave} kid={kid} practiceResult={practiceResult} lang={lang} lc={lc} restartPractice={restartPractice} exitPractice={exitPractice} onKeepGoing={onKeepGoing} showKeepGoing={showKeepGoing} practiceTarget={practiceTarget} metroBpm={metroBpm} onSetTempo={onSetTempo} onTipUpdate={onTipUpdate} startSpotPractice={startSpotPractice} hand={hand} setHand={setHand} scaleNext={scaleNext} resumeScale={resumeFn} />
        <div className="practicefoot">
          <button className="practicerestart" onClick={restartPractice}>↻ {lc.practiceRestart}</button>
          <button className="practiceexit" onClick={exitPractice}>✕ {lc.practiceExit}</button>
        </div>
      </div>
    );
  }
  return (
        <div className="practiceov" style={rotStyle}>
          <div className="practicehdr">
            <div className="practicehtitle">
              <span className="ai-practice-tab"><b>AI</b> Practice Mode</span>
              <small>{practiceLabel}</small>
            </div>
            <button className="cbtn" onClick={exitPractice}>{lc.close}</button>
          </div>
          {chordish && (
            <div className="chordstylerow practicechordstyle">
              <button className={`chordstylebtn${chordStyle === "broken" ? " on" : ""}`} onClick={() => chordStyle !== "broken" && switchPracticeChordStyle()}>{lc.chordBroken}</button>
              <button className={`chordstylebtn${chordStyle === "block" ? " on" : ""}`} onClick={() => chordStyle !== "block" && switchPracticeChordStyle()}>{lc.chordBlock}</button>
            </div>
          )}
          <div className="practicebody">
            {/* Keep live input details available without crowding the listening banner. */}
            <div className={`practicesrc${practiceSrc && practiceSrc.type === "error" ? " err" : ""}`}>
              {!practiceSrc ? "…" : practiceSrc.type === "error" ? lc.practiceMicErr : (() => {
                const all = practiceSrc.all || [practiceSrc.type];
                const parts = [];
                if (all.includes("midi")) parts.push(lc.practiceMidi);
                if (all.includes("mic")) parts.push(practiceTune != null ? `${lc.practiceMic} · 🎚 ${practiceTune > 0 ? "+" : ""}${practiceTune}¢` : lc.practiceMic);
                parts.push("👆");
                if (!all.includes("mic")) return parts.join(" + ");
                return <span title={parts.join(" + ")} style={{fontFamily:"var(--f-app)",fontWeight:600,letterSpacing:0}}>
                  Real-time Listening analysis by TIGA AI
                  {practiceTune != null && <small> · {practiceTune > 0 ? "+" : ""}{practiceTune}¢</small>}
                </span>;
              })()}
            </div>

            {/* hand picker — finger numbers update to the correct hand */}
            <div className="handsel practicehand" style={{ maxWidth: "360px", margin: "12px auto 2px", justifyContent: "center" }}>
              <button className="handbtn on handtoggle" onClick={() => setHand(hand === "left" ? "right" : "left")}
                title={hand === "left" ? lc.leftHand : lc.rightHand} aria-label={hand === "left" ? lc.leftHand : lc.rightHand}>
                <svg className="handsvg" width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, transform: hand === "right" ? "scaleX(-1)" : undefined }}>
                  <path d="M11 14V7.5a1.8 1.8 0 0 1 3.6 0V13M14.6 13V6a1.8 1.8 0 0 1 3.6 0v7M18.2 13.5V8a1.8 1.8 0 0 1 3.6 0v8.5c0 4.5-2.6 8-7.4 8-3 0-4.6-1.2-6.4-3.6l-2.8-3.8a1.9 1.9 0 0 1 3-2.3l1.8 2V9a1.8 1.8 0 0 1 3.6 0v5"
                    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="handlbl">{hand === "left" ? lc.leftHand : lc.rightHand}</span>
                <span className="handswap" aria-hidden="true">⇄</span>
              </button>
            </div>

            {/* source "screen": the key sounds itself as it goes down, so the engine does not play it a second time (R1: one sound per tap) */}
            {keysOf(isBlockMode ? (
              <Piano {...pianoRange} hand={hand} guideNotes={lightsOff ? null : practiceTarget}
                litSet={remainingNotes}
                fingerMap={remainingFingerMap}
                onNote={(n) => practiceHandlerRef.current({ note: n, freq: null, source: "screen" })} />
            ) : (
              <Piano {...pianoRange} hand={hand} guideNotes={lightsOff ? null : practiceTarget}
                litNote={showCur ? (practiceTarget[practiceIdx] || null) : null}
                fingerMap={showCur && practiceTarget[practiceIdx] != null && practiceFingers[practiceIdx] != null
                  ? { [practiceTarget[practiceIdx]]: practiceFingers[practiceIdx] } : {}}
                onNote={(n) => practiceHandlerRef.current({ note: n, freq: null, source: "screen" })} />
            ))}

            {practiceHelp && practiceHelp.idx === practiceIdx && (
              <div className="practicehelp" role="status">{(lang === "th"
                ? (practiceHelp.level === 3 ? "👂 ฟังสองโน้ตนี้ แล้วลองใหม่นะ" : "👂 ฟังโน้ตนี้ แล้วลองกดตามนะ")
                : lang === "zh" ? (practiceHelp.level === 3 ? "👂 听这两个音，再试一次" : "👂 先听这个音，再按")
                : (xl(lang, practiceHelp.level === 3 ? "👂 Listen to these two notes, then try again" : "👂 Listen to this note, then press it")))}</div>
            )}
            <div className={"practicenow" + (practiceHeard ? "" : " solo")} data-guide={lightsOff ? "off" : "full"}>
              {turnNow && <div className="practiceturn" role="status" data-turn="1">{pickT(lang, "ทีนี้ไล่ลง ⬇", "Now come down ⬇", "现在往下弹 ⬇")}</div>}
              <div className="practicenow-box">
                <div className="practicenow-lbl">{lc.practicePlay}</div>
                <div className="practicenow-note target">
                  {isBlockMode
                    ? (remainingNotes.length ? remainingNotes.map(n => dispPc(n, practiceTarget)).join(" · ") : "✓")
                    : (practiceTarget[practiceIdx] ? (showCur ? dispPc(practiceTarget[practiceIdx], practiceTarget) : "?") : "✓")}
                </div>
                {!isBlockMode && showCur && practiceTarget[practiceIdx] && practiceFingers[practiceIdx] != null && <FingerHand finger={practiceFingers[practiceIdx]} hand={hand} />}
                {!isBlockMode && showCur && practiceTarget[practiceIdx] && <div className="practicenow-sol">{solfegeOf(dispPc(practiceTarget[practiceIdx], practiceTarget), lang)}</div>}
              </div>
              {/* plan 27 · P1-1: the "heard" box appears only once there is something heard, so until then
                  the key to press is alone on the screen and as big as it can be */}
              {practiceHeard && <div className="practicenow-box">
                <div className="practicenow-lbl">{practiceHeard.doubt ? pickT(lang,"ฟังไม่ชัด ลองอีกครั้ง","Unclear · play again","请再弹一次") : lc.practiceHeard}</div>
                <div className={`practicenow-note heard${practiceHeard ? (practiceHeard.ok ? " ok" : practiceHeard.doubt ? " doubt" : " bad") : ""}`}>
                  {practiceHeard ? (practiceHeard.doubt ? "👂" : dispPc(practiceHeard.note, practiceTarget)) : "–"}
                </div>
              </div>}
            </div>

            <div className={`practicechips${lightsOff ? " pdots" : " named-notes"}`}>
              {practiceTarget.map((n, i) => {
                // lights off: a note not played yet is a dot with no name (in the chip and in its tooltip), unless a wrong press has brought it back
                const shown = lightsOff && i >= practiceIdx && !liveMissMap[i] ? "•" : dispPc(n, practiceTarget);
                return (
                <span key={i} title={shown} className={`pchip${isBlockMode
                  ? (practiceHitIdxs.includes(i) ? " done" : liveMissMap[i] ? " pchip--retry" : "")
                  : (i < practiceIdx ? " done" : i === practiceIdx ? " cur" : liveMissMap[i] ? " pchip--retry" : "")}`}>
                  {shown}
                </span>
                );
              })}
            </div>

            <div className="practicebar">
              <div className="practicefill" style={{ width: `${practiceTarget.length ? Math.round(practiceIdx / practiceTarget.length * 100) : 0}%` }} />
            </div>
            <div className="practicestats">
              {!kid && <span>{lc.practiceAcc}: <b>{(practiceIdx + practiceMiss) >= 3 ? pctOf(practiceIdx, practiceIdx + practiceMiss) + "%" : "–"}</b></span>}
              {detail && <span>{lang === "th" ? "พลาด" : lang === "zh" ? "错误" : xl(lang, "Misses")}: <b>{practiceMiss}</b></span>}
              <span>✓ <b>{practiceIdx}</b> / {practiceTarget.length}</span>
              {offerNow && practiceIdx === 0 && practiceMiss === 0 && <span className="practiceoffer" data-scale-offer={offerNow.amount}>{SCALE_GLYPH[offerNow.event === "kept" ? 3 : offerNow.event === "mem" ? 2 : 1]} {firstTimeLine(lang, offerNow.amount)}</span>}
              {comboBadge(practiceStreak) && <span key={practiceStreak} className="sightstreak practicecombo">{comboBadge(practiceStreak)}</span>}
            </div>

            <div className={"practicetip" + (lightsOff ? " mem" : "")}>{lightsOff ? pickT(lang, "เล่นจากความจำ 🌙", "Play it from memory 🌙", "凭记忆弹 🌙") : kid ? (/* the lit key has the hand's colour (right blue, left orange), and the words name the colour that is on the screen */
              hand === "left" ? pickT(lang, "กดคีย์สีส้ม 👆", "Press the orange key 👆", "按橙色的键 👆") : pickT(lang, "กดคีย์สีฟ้า 👆", "Press the blue key 👆", "按蓝色的键 👆")) : lc.practiceHint}<details className="practicetip-more"><summary aria-label="info">ⓘ</summary>{lc.practiceMicTip}</details></div>
          </div>
          <div className="practicefoot">
            <button className="practicerestart" onClick={restartPractice}>↻ {lc.practiceRestart}</button>
            <button className="practiceexit" onClick={exitPractice}>✕ {lc.practiceExit}</button>
          </div>
        </div>
  );
}

/* ── SelfReportPoll (Phase 4, spec §17): the DIRECT questions the spec
   lists — "ตรงนี้เข้าใจไหม / ง่ายไปหรือยากไป / อยากลองอีกครั้งไหม". The
   student's own answer outranks every inference (§17), so on answer we:
   1) save a StudentFeedback record (tg_self_reports, last 30),
   2) re-run the teaching loop WITH the answer → the strategy decision
      changes live (e.g. "too hard" → simplify-on-hard-report),
   3) patch the result's tigaTip in place so the 🧠 card reflects it. ── */
const SR_Q = {
  th: { h: "ครู TiGA ขอถามตรง ๆ (สำคัญกว่าการเดาจากการเล่น)", opts: [["understand", "เข้าใจแล้ว ✓"], ["confused", "ยังงง ๆ"], ["too_easy", "ง่ายไป"], ["too_hard", "ยากไป"], ["retry", "อยากลองอีกครั้ง"], ["frustrated", "หงุดหงิด"], ["great", "สนุกมาก 😄"]], done: "ขอบคุณ — ครูปรับการสอนให้แล้ว ✓" },
  en: { h: "Teacher TiGA asks directly (worth more than guessing)", opts: [["understand", "Got it ✓"], ["confused", "Still confused"], ["too_easy", "Too easy"], ["too_hard", "Too hard"], ["retry", "Want to retry"], ["frustrated", "Frustrated"], ["great", "Fun! 😄"]], done: "Thanks — the lesson adapted ✓" },
  zh: { h: "TIGA 老师直接提问（比猜测更可靠）", opts: [["understand", "明白了 ✓"], ["confused", "还有点懵"], ["too_easy", "太简单"], ["too_hard", "太难"], ["retry", "想再试一次"], ["frustrated", "有点烦躁"], ["great", "很有趣 😄"]], done: "谢谢——已为你调整教学 ✓" },
};
/* The answer CODES (what the model understands) are read from the English table by position, never from the table `by()` returns: for an extra language by() runs every string of the English
   table through that language's catalog, codes included ("too_easy" became "demasiado fácil"), the model refused the unknown code and the learner's answer changed nothing. th / en / zh keep one order. */
const SR_CODES = SR_Q.en.opts.map(o => o[0]);
function SelfReportPoll({ lang, practiceResult, onTipUpdate }) {
  const [answered, setAnswered] = useState(null);
  const [busy, setBusy] = useState(false);
  const q = by(SR_Q, lang) || SR_Q.th;
  const T3 = (th, en, zh) => pickT(lang, th, en, zh);
  useEffect(() => { setAnswered(null); }, [practiceResult && practiceResult.label]);
  async function answer(choice) {
    if (busy || answered) return;
    setAnswered(choice); setBusy(true);
    try {
      const fb = newStudentFeedback({ question: q.h, answer: (q.opts[SR_CODES.indexOf(choice)] || [])[1] || choice, feedbackType: choice === "understand" || choice === "confused" ? "understanding" : choice === "great" ? "enjoyment" : choice === "retry" ? "confidence" : "difficulty" });
      try {
        const list = JSON.parse(localStorage.getItem("tg_self_reports") || "[]");
        list.push(fb); localStorage.setItem("tg_self_reports", JSON.stringify(list.slice(-30)));
      } catch (e) {}
      const r = practiceResult || {};
      const loop = await rerunLoopWithSelfReport({
        accuracy: r.accuracy,
        repeatedErrors: r.miss >= 2 ? r.miss : 0,
        pauses: 0, rhythmScore: r.rhythm ? pctOf(r.rhythm.ok, r.rhythm.ok + r.rhythm.miss) : null,
        label: r.label,
      }, choice, modelLang(lang));   // lang (owner plan 1.2): the rerun verdict must speak the app's current language (an extra language reads as English: the loop's tables are th/en/zh)
      if (loop && loop.response && onTipUpdate) {
        onTipUpdate({ text: loop.response.text, strategyId: loop.decision ? loop.decision.strategy_id : null, states: loop.states });
      }
    } catch (e) {}
    setBusy(false);
  }
  const canSTT = (() => { try { return sttSupported(); } catch (e) { return false; } })();
  const [listening, setListening] = useState(false);
  function listenOnce() {
    if (busy || listening || answered || !canSTT) return;
    try {
      const SR = getSR();
      if (!SR) return;
      setListening(true);
      const rec = new SR();
      rec.lang = TTS_LOCALES[lang] || localeOf(lang);   // speech-recognition tag: ar-SA for Arabic, otherwise the same tag localeOf gives
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        try {
          const said = ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript;
          const key = selfReportFromTranscript(said);
          if (key) answer(key);
        } catch (e) {}
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.start();
    } catch (e) { setListening(false); }
  }
  return (
    <div className="presultai psr">
      <div className="presultai-h">🙋 {q.h}</div>
      {answered ? (
        <div className="presultai-tx">✅ {q.done}</div>
      ) : (
        <div className="psr-opts">
          {q.opts.map(([, label], i) => (
            <button key={SR_CODES[i]} className={`psr-btn${answered === SR_CODES[i] ? " on" : ""}`} disabled={busy} onClick={() => answer(SR_CODES[i])}>{label}</button>
          ))}
          {canSTT && (
            <button className="psr-btn" disabled={busy || listening} title={T3("กดแล้วพูดตอบได้เลย", "Tap and speak your answer", "按下后语音回答")} onClick={listenOnce}>{listening ? "🔴" : "🎙"}</button>
          )}
        </div>
      )}
    </div>
  );
}

/* ── TIGA Practice Coach card (Phase 2, spec §34): the model's tempo
   decision, 3-line recap, homework and the next exercise — rendered from
   usePracticeCoach's real-data builder. Sections hide when data is absent. ── */
function PracticeCoachCard({ lang, lc, practiceResult, rhythmPct, dynPct, practiceTarget, metroBpm, onSetTempo, restartPractice }) {
  const r = practiceResult || {};
  const missed = (r.miss != null && r.miss > 0) ? null : null; // missed NOTES (pitch-level) come from noteMisses in tg_memory; the builder reads them itself
  const data = usePracticeCoach({
    label: r.label || null,
    accuracy: r.accuracy,
    missedNotes: (r.tigaTip && r.tigaTip.states && r.tigaTip.states.repeatedErrorLabel) ? [r.tigaTip.states.repeatedErrorLabel] : [],
    rhythmPct, dynPct, practiceTarget, metroBpm,
    prevAccuracy: (r.prevBest && r.prevBest.accuracy) || null,
    strategyId: (r.tigaTip && r.tigaTip.strategyId) || null,
    lang,
    profile: typeof window !== "undefined" ? (window.__tigaProfile || null) : null,   // plan 2.1: age band for the W adapter (window.__tigaProfile set by PianoApp)
  });
  if (!data) return null;
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const L = lang || "th";
  const tempo = data.tempo;
  const recap = data.recap;
  const ex = data.exercise;
  const boredom = data.boredom;   // 12.4: high-risk plan swap w/ KB citations, or null = do as before
  const tx = (o) => (o ? (typeof o === "string" ? o : (o[L] || xl(L, o.en) || o.th)) : null);   // an extra language: the English line through its catalog, as everywhere else (xl is a no-op for th / en / zh)
  return (
    <div className="presultai pcoach" style={{ borderColor: "#8ad4ff" }}>
      <div className="presultai-h">🎯 {T("ครู TIGA Practice Coach", "Teacher TIGA Practice Coach", "TIGA 练习教练")}</div>

      {tempo && (
        <div className="pcoach-tempo">
          <b>{tempo.bpm} BPM</b>
          <span className="pcoach-why">{tempo.step > 0 ? `▲ +${tempo.step}` : tempo.step < 0 ? `▼ ${tempo.step}` : "▬"} {tx(tempo.reasonT) || tempo.reason}</span>
          {onSetTempo && <button className="pcoach-btn" onClick={() => onSetTempo(tempo.bpm)}>⏱ {T("ตั้งเมโทรนอม", "Set metronome", "设置节拍器")}</button>}
        </div>
      )}

      {recap && recap.lines && recap.lines.length > 0 && (
        <div className="pcoach-recap">
          {recap.lines.map((ln, i) => <div key={i} className="presultai-tx">• {tx(ln)}</div>)}
          {recap.homework && <div className="pcoach-hw">📝 {tx(recap.homework)}</div>}
        </div>
      )}

      {ex && (
        <div className="pcoach-ex">
          <div className="pcoach-ex-t">➡️ {T("แบบฝึกหัดถัดไป", "Next exercise", "下一个练习")}: <b>{tx(ex.title) || ex.title}</b>{ex.hVariant && ex.hVariant !== "standard" ? <span className="pcoach-hv"> · {ex.hVariant}</span> : null}</div>
          {ex.hNote && <div className="presultai-tx" style={{ color: "var(--accent)" }}>🎯 {tx(ex.hNote)}</div>}
          <div className="presultai-tx">{tx(ex.task) || ex.task}</div>
          {Array.isArray(ex.steps) && ex.steps.length > 0 && (
            <ol className="pcoach-steps">
              {ex.steps.map((s, i) => <li key={i}>{tx(s) || s}</li>)}
            </ol>
          )}
          {ex.check && <div className="pcoach-check">✓ {tx(ex.check) || ex.check}</div>}
        </div>
      )}

      {/* plan v3.8 ระลอก 12 (12.4): the coach's response to a high boredom
          risk — a calm plan swap with its KB sources printed underneath, so
          the reason is always auditable (เหตุผลอ้าง KB เสมอ). Nothing here
          mentions scores or risks to the learner — just a kind plan. */}
      {boredom && boredom.change && (
        <div className="pcoach-ex">
          <div className="pcoach-ex-t">{"🌙"} {T("วันนี้ปรับแผนให้เบาขึ้น", "Today's plan is lighter", "今天计划轻一点")}</div>
          <div className="presultai-tx">{tx(boredom.reason)}</div>
          {Array.isArray(boredom.sources) && boredom.sources.length > 0 && (
            <div style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 3 }}>📚 {boredom.sources.join(" · ")}</div>
          )}
        </div>
      )}
    </div>
  );
}
