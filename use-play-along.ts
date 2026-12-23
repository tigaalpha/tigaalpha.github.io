import { useState, useRef, useEffect } from "react";
import {
  getAC, playPianoNote, preloadPianoSamples, playMiss, playUi, playWhoosh, playBoom, playClickAt, playCrowd,
  pcOf, stopPracticeListeners, startMidiListener, startMicListener, laneHue, roundRect,
  SONG_LEAD, SONG_DEBOUNCE_MS, SONG_ECHO_MS, setMicSafe, _micSafe,
  expandSong, normalizeSeq, noteKeyFrac, keyFracIn, defaultKeyRange, handHue, gpKeyBox, noteToMidi, _PC, _PCI, playBackingChord, songTonic, pickupBeatsOf, songChordBars, detectSongKey,
  songTechniqueProfile, estimateSongDifficulty,
  THEORY_REF,
} from "./music-engine";
import { teacherJudgeNote } from "./piano-guard";
import { tr } from "./i18n";
import { SONGS, SONG_TIMESIG, SONG_GENRES } from "./songs-data";
import { logActivity, recordNoteMisses, logUsage } from "./shared-infra";
import { accMult } from "./game-power";
import { jevTask, jevScore, jevChoice, jevNoul } from "./jev";
import { recordMemory, readMemory } from "./ai-chat-context";
import { streamChatCompletion, fetchChatCompletion } from "./ai-backend";
import { hostOnlineDuel, joinOnlineDuel, leaveOnlineRoom, sendAccept, sendStart, sendScore, sendResult, sendRematch } from "./pvp-online";
import { analyzeSongRun, buildSongFallback } from "./song-analysis";
import { buildDrillPlan, nextDrillTempo, slowerDrillTempo, climbDrillTempo, firstDrillTempo, bossRewardCoins, knowledgeDropFor, smartBackingPlan } from "./mistake-drill";
import { queuedUntilTiga, tigaNow } from "./tiga-gateway";   // tigamodel loads lazy (plan v3 1.5) — hub reads guard on tigaNow() and keep their existing fallbacks
import { logPractice, scoreDynamics, logGame, canUse, bumpUsage } from "./App";
import { createGameStore } from "./play-along-store";
import { paLabelsPref } from "./play-along-store";
import { refreshWeekly, submitWeekly, submitGhost, prefetchGhost, ghostFor } from "./play-along-online";
import { createBand, playChordDing, playResultJingle, preloadBandSamples, bandChordOpts, bandStyleOf } from "./play-along-band";
import { setSampleBusyProbe } from "./band-samples";
import { songMood } from "./play-along-mood";
import { _stats as _bandSampleStats } from "./band-samples";
import { paintWorld, getWorld, composeStage, drawStageFx, rollStageTheme, setStageLook, stageThemeId } from "./play-along-stage";
import { readLookPref, writeLookPref, readStagePalette, handInk, rgbOf, rgba, hexOf, mix } from "./play-along-look";
import { receiveWindow, judgeOffset, accuracyOf, starsFor, nextStarGoal, pressIsMash, stableDelay, chordNear, comboMult as comboMultOf, bossHp as bossHpOf, bossHit, POINTS, WEIGHT, MASH_WINDOW, CALIB_HITS, feverAt, comboMarkExp, medalOf, MEDAL_REWARD, runCoins, RUN_COIN_RUNS, SONG_CHEST, songChestDue, runPlayed, megaAt, replayExp } from "./play-along-judge";
import { recordSongResult, songStars, songBestAcc, claimDaily, readDailyState, DAILY_SONG_REWARD, beatsPerBarOf, nextSongAfter, recordMedal, countRunToday, songPlayCount, bumpPlayCount, recordDrillHand, drillNextInfo } from "./play-along-progress";

import { pickT, xl, by } from "./lang-extra";
import { advanceRecovery, compareSpot, initialRecovery, noteBar, readStudioPlay, recoveryWindow, saveStudioPlay, selectSpot } from "./play-along-recovery";
import { songPlayable } from "./play-along-progress";
import { buildRunReport, compactReport, TEMPO_STEPS } from "./play-along-report";
import { planFxRecord } from "./plan-store";
import { track as trackEvent } from "./analytics";
/* ── PLAN v3.8 ระลอก 12 (12.1) — the share signal JoyIndex reads ──
   One row into the unified journal (k="share") from the same shared-
   infrastructure every other mode reports to, plus a usage event. Called
   from the result card's existing share buttons — no new UI flow. ── */
export function logShare(what, ref = null) {
  try { logActivity("share", String(what || ""), 0, 0, 0); } catch (e) {}
  try { logUsage("share", String(what || "")); } catch (e) {}
  return true;
}

export { DAILY_SONG_REWARD };

/* The reading staff's window before a song starts (see setSongStaffNotes). */
const EMPTY_STAFF_WIN = { list: [], startBeat: 0, spanBeats: 20 };

/* Everything the overlay reads while a song is running. These live in the
   game store (play-along-store.ts), not React state, so updating them never
   re-renders PianoApp — see the store's header. */
const GAME_INIT = {
  songHud: { score: 0, combo: 0, acc: 100, progress: 0 },
  songNextLit: null, songNextLit2: null, songFingerMap: {}, songHandFingers: { right: null, left: null },
  songStaffNotes: EMPTY_STAFF_WIN, songShake: false, songGo: false,
  songGhost: null, songBonus: null, songLoopRecap: null, songSetlistPos: null,
  songFever: false, songAnnounce: null, songSrc: null, songCountdown: null,
  bossHp: 0, bossFx: null, bossVerdict: null, kDrop: null,   // bossVerdict: plan 2.4 — the engine's verdict the moment the boss falls ({id, text:{th,en,zh}} | null)
  songPause: null,      // null | { n } — n = resume countdown (0 = paused, waiting)
  drillHud: null,       // null | { idx, rung, pass, need } while a section is looping
  songHeardMic: false,  // the first note the mic heard (the intro's sound check)
  songRange: null,      // { baseOct, octs }: the keyboard this run is played on, fitted to the song (music-engine songKeyRange) — the keys AND the falling bars read it
  songNextHand: "right",// which hand the first lit key belongs to (its colour); the second lit key is always the left hand's
  songWaitKeys: null,   // practice: the keys of the chord the song is waiting for (a gentle pulse on each)
  songMissKey: null,    // { note, id }: the key of a note that just went by unplayed (a brief pale ring: "this was the key")
  songWrongKey: null,   // { note, id }: the key the player pressed that was NOT the note (red, the one colour that means "wrong")
  songLabels: paLabelsPref(),   // what a falling bar carries: "both" letter + finger · "names" · "fingers" · "off" (the player's choice, tg_pa_labels)
};
const HOT_KEYS = Object.keys(GAME_INIT).filter(k => k !== "songLabels");   // the label choice is a setting, not run state: a reset must not undo it

/* The eight-note first song: five neighbouring white keys, up and back. */
export const INTRO_SONG = {
  id: "pa_intro", intro: true, custom: true, diff: 1, bpm: 80,
  th: "ลองก่อน 8 โน้ต", en: "First 8 notes", zh: "先试 8 个音",
  // up the five fingers and home again, ending on C so the staff reads plain C major
  seq: [["C4", 1], ["D4", 1], ["E4", 1], ["F4", 1], ["G4", 1], ["E4", 1], ["D4", 1], ["C4", 2]],
};
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

/* The canvas's resolution steps down on a device that cannot keep up. The
   city, the gems and their glow are drawn at up to 2 canvas pixels per CSS
   pixel, and on a slow phone the frame goes to filling those pixels — at
   1.5× the throttled bot run went from ~31 to ~43 fps, and in motion it looks
   the same. It only steps down during a run, measured over ~1.5 s of frames,
   and back up one step after three smooth runs in a row; it is kept per
   device. A steady 30 fps (a phone's power saving) is a cap, not a struggle,
   and fewer pixels cannot help it, so that is left alone. */
const GFX_TIERS = [2, 1.5, 1.25, 1];
/* The size the stage had when a run last began, per screen, hand and view (the sheet view's stage is a strip above a big
   staff). The ready screen's canvas is taller than the playing one (no score row, staff or keyboard yet), so the world it
   paints in idle time (play-along-stage.ts) is painted for this remembered size; the first run on a new screen just paints
   it at Start, and remembers. */
const STAGE_SIZE_LS = "tg_pa_stage";
const stageSizeKey = (hand, sheet, octs = 0) => `${window.innerWidth}x${window.innerHeight}|${hand}|${octs || (hand === "both" ? 4 : 2)}|${sheet ? "s" : "f"}`;
function readStageSize(hand, sheet, octs = 0) {
  try { const v = JSON.parse(lsGet(STAGE_SIZE_LS, "{}"))[stageSizeKey(hand, sheet, octs)]; return v && v[0] > 0 && v[1] > 0 ? v : null; } catch (e) { return null; }
}
function rememberStageSize(hand, sheet, W, H, octs = 0) {
  try {
    const o = JSON.parse(lsGet(STAGE_SIZE_LS, "{}")), k = stageSizeKey(hand, sheet, octs);
    if (o[k] && o[k][0] === W && o[k][1] === H) return;
    delete o[k]; o[k] = [W, H];
    for (const old of Object.keys(o).slice(0, -6)) delete o[old];       // a handful of screens is plenty
    lsSet(STAGE_SIZE_LS, JSON.stringify(o));
  } catch (e) {}
}
// the pause screen's choice: auto learns the step; the others fix it
// (high = everything at 2×, medium = 1.5× without drifting motes and long
// trails, low = 1× with the essentials)
const GFX_MODES = { high: 0, mid: 1, low: 3 };
const GFX_WINDOW = 90;          // frames per measurement
const GFX_SLOW_MS = 20;         // a window averaging slower than this (under 50 fps) steps down
const GFX_SMOOTH_MS = 18;       // a run whose every window beats this (55+ fps) counts as smooth
/* ── use-play-along.ts ──
   Owns play-along: the falling-notes song-game itself (chooseSong through
   finishSong, the rAF game loop, mic/MIDI input grading), plus everything
   else originally grouped under the same "── play-along" section in
   App.tsx because it shares the same played-a-song lifecycle - the Style
   Transformer (D2), AI backing-chord accompaniment (D1), the friend-
   challenge invite toast (C1, URL ?challenge=...), the Song Detector (E5)
   and Family Battle (C5) state. SongPlayOverlay.tsx (Phase 2) is this
   hook's only external consumer for the falling-notes overlay itself;
   every prop it already receives keeps its exact original name.

   Song Detector and Family Battle have NO logic living here beyond state
   (+ finishSong()'s one setBattleData score-capture call) - their actual
   UI/behavior (calling startMicListener/stopPracticeListeners/
   detectSongMatch directly) lives entirely inside StudioPage, an
   already-top-level component that just receives this state as plain
   props, unchanged by this extraction.

   shareCard/shareLine/buildSongResultRecommendation are NOT imported
   here - they're top-level App.tsx functions referenced only inside
   PianoApp's own JSX (passed down as props to SongPlayOverlay, or used
   directly inside StudioPage's battle-share button), never called by any
   function this hook owns, so PianoApp keeps referencing them with zero
   change. handleCoachNavigate()/goToRecommendation() - the same broader
   navigation dispatchers noted in use-camera-coach.ts's header - stay in
   PianoApp untouched, calling chooseSong() by its same bare name (now a
   hook-returned const). studioView/setStudioView also stay in PianoApp:
   shared studio-nav coordination state used by all three studio overlays'
   routing, not owned by any single hook.

   requireLogin is a PianoApp closure threaded as a param, same convention
   as use-payment.ts. earnCoins/gainExp/bumpWeekly/setMysteryChest/
   setLuckyToast/luckyToastTimer all come from use-gamification.ts's
   return, threaded the same way earnCoins/gainExp already are elsewhere.
   logPractice/scoreDynamics are already exported from App.tsx (Phase 3.4)
   - plain new imports here, not new exports. logGame IS a new export in
   place from App.tsx: it's a top-level helper whose only call site was
   inside PianoApp's closure, but it depends on readGameLog()/
   GAME_LOG_KEY, which stay in App.tsx because they're genuinely
   multi-consumer (SongListPage's challenge/duel best-score lookups, the
   evergreen recommendation engine, ProfilePage's game-stats bars all read
   them directly) - same convention as API_MODEL/logPractice/
   scoreDynamics. ── */
/* ── crystal sprites ──
   A cut gem, six facets round a centre, turning about its vertical axis: the
   width breathes with the spin and the centre slides across, so the facets
   trade light as it goes — which is what makes it read as a solid rather than
   a flat hexagon. Each facet is shaded by how squarely it faces a key light up
   and to the left. Rendered once per (hue, letter, size, turn step) and then
   blitted; the cache is bounded because a song only has a dozen lanes. */
/* ── hit effects, drawn in the scene ──
   The judge word, the score and the sparks used to be DOM boxes created on
   every hit (a layout and a paint each, plus a big "PERFECT!" over the
   falling notes). They are drawn on the canvas now, at the lane that was
   hit, from text rendered once into small bitmaps. */
const FX_FONT = '"Prompt","Noto Sans Thai","Sukhumvit Set","Thonburi","Leelawadee UI",system-ui,sans-serif';
const JUDGE_WORD = {
  th: { perfect: "เพอร์เฟกต์!", great: "เกรท!", good: "ดี!", miss: "พลาด", wrong: "ผิดคีย์", early: "เร็วไป", late: "ช้าไป" },
  en: { perfect: "PERFECT!", great: "GREAT!", good: "GOOD", miss: "MISS", wrong: "WRONG KEY", early: "early", late: "late" },
  zh: { perfect: "完美!", great: "很好!", good: "不错", miss: "失误", wrong: "按错", early: "早了", late: "晚了" },
};
const JUDGE_COLOR = { perfect: ["#ffe27a", "rgba(255,60,210,0.9)"], great: ["#8ff3ff", "rgba(60,230,255,0.85)"], good: ["#d6c4ff", "rgba(140,70,255,0.8)"], miss: ["#ff8fb0", "rgba(255,60,120,0.7)"], wrong: ["#ff8fb0", "rgba(255,60,120,0.7)"] };
const TEXT_CACHE = new Map();
function textSprite(key, lines, dpr) {
  const k = key + "|" + dpr;
  let sp = TEXT_CACHE.get(k);
  if (sp) return sp;
  if (TEXT_CACHE.size > 160) TEXT_CACHE.clear();
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  const pad = 12;
  let w = 0, h = pad * 2;
  for (const ln of lines) { c.font = `${ln.weight || 800} ${ln.size}px ${FX_FONT}`; w = Math.max(w, c.measureText(ln.text).width); h += ln.size * 1.05; }
  w = Math.ceil(w + pad * 2); h = Math.ceil(h);
  cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.textAlign = "center"; c.textBaseline = "top";
  let y = pad;
  for (const ln of lines) {
    c.font = `${ln.weight || 800} ${ln.size}px ${FX_FONT}`;
    c.shadowColor = ln.glow || "transparent"; c.shadowBlur = ln.glow ? 10 : 0;   // the glow, paid once here
    c.fillStyle = ln.color;
    c.fillText(ln.text, w / 2, y);
    y += ln.size * 1.05;
  }
  sp = { cv, w, h };
  TEXT_CACHE.set(k, sp);
  return sp;
}
function judgeSprite(kind, el, lang, dpr) {
  const words = by(JUDGE_WORD, lang) || JUDGE_WORD.en;
  const [color, glow] = JUDGE_COLOR[kind] || JUDGE_COLOR.good;
  const lines = [{ text: words[kind] || kind, size: kind === "perfect" ? 20 : 17, color, glow }];
  if (el) lines.push({ text: words[el], size: 11, weight: 600, color: el === "early" ? "#8ff3ff" : "#ffb38f" });
  return textSprite(`j|${lang}|${kind}|${el || ""}`, lines, dpr);
}
/* The score pops are numbers that differ on almost every hit, so they are
   set from a strip of glyphs ("+0123456789") drawn once per style, one
   drawImage per character — a bitmap per number cost a canvas and a
   blurred fillText on nearly every hit. */
const GLYPHS = "+0123456789";
const GLYPH_CACHE = new Map();
function glyphStrip(perfect, dpr, pal = null) {
  const key = (perfect ? 1 : 0) + "|" + dpr + (pal ? "|" + pal.key : "");
  let g = GLYPH_CACHE.get(key);
  if (g) return g;
  const size = 14, pad = 6, cell = Math.ceil(size * 0.72) + pad * 2, h = Math.ceil(size * 1.3) + pad * 2;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(cell * GLYPHS.length * dpr); cv.height = Math.ceil(h * dpr);
  const c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.font = `800 ${size}px ${FX_FONT}`;
  c.textAlign = "center"; c.textBaseline = "middle";
  if (pal) { c.shadowBlur = 0; c.fillStyle = hexOf(perfect ? pal.accentInk : pal.ink2); }   // the clean look: crisp ink, no glow
  else { c.shadowColor = perfect ? "rgba(255,190,60,0.7)" : "rgba(140,70,255,0.6)"; c.shadowBlur = 8; c.fillStyle = perfect ? "#ffe27a" : "#e9e4ff"; }
  const adv = [];
  for (let i = 0; i < GLYPHS.length; i++) { c.fillText(GLYPHS[i], cell * i + cell / 2, h / 2); adv.push(Math.ceil(c.measureText(GLYPHS[i]).width)); }
  g = { cv, cell, h, pad, adv, dpr };
  GLYPH_CACHE.set(key, g);
  return g;
}
function drawNumberPop(ctx, text, perfect, dpr, cx, cy, pal = null) {
  const g = glyphStrip(perfect, dpr, pal);
  let w = 0;
  for (const ch of text) { const i = GLYPHS.indexOf(ch); if (i >= 0) w += g.adv[i]; }
  let x = cx - w / 2;
  for (const ch of text) {
    const i = GLYPHS.indexOf(ch);
    if (i < 0) continue;
    const adv = g.adv[i];
    // each glyph sits centred in its cell; place the cell so the glyph lands at x
    ctx.drawImage(g.cv, i * g.cell * g.dpr, 0, g.cell * g.dpr, g.h * g.dpr, x + adv / 2 - g.cell / 2, cy - g.h / 2, g.cell, g.h);
    x += adv;
  }
  return w;
}
const FX_DUR = { judge: 520, pop: 720, spark: 440, ring: 620 };
let _rmq = null;
function reducedMotion() {
  try { if (!_rmq) _rmq = window.matchMedia("(prefers-reduced-motion: reduce)"); return !!_rmq.matches; } catch (e) { return false; }
}

/* ── the falling note: a solid bar ──
   Its length IS the note's duration and its width the key's, its bottom edge is the moment to play (it meets the hit-line
   exactly on the beat), and its head carries the note's letter and the finger to use. A note's bar never changes size during
   a run, so the whole bar (body, edge, soft glow, leading strip, letter, finger badge) is ONE cached bitmap per
   colour / size / label and a frame pays one drawImage for it — no gradient is built per frame. The right hand is cyan-blue
   and the left warm orange (music-engine handHue); a black key's bar is the darker, narrower one; a missed bar is grey. */
const BAR_CACHE = new Map();
let barBuilt = 0;                      // how many bar bitmaps have been built (the frame's warm-up reads it)
const BAR_PAD = 5, BAR_MIN_H = 16;
function barSprite(hue, w, h, black, letter, finger, missed, dpr) {
  const wq = Math.round(w * 2) / 2, hq = Math.max(BAR_MIN_H, Math.round(h));
  const key = `${hue}|${wq}|${hq}|${black ? 1 : 0}|${letter}|${finger == null ? "" : finger}|${missed ? 1 : 0}|${dpr}`;
  let sp = BAR_CACHE.get(key);
  if (sp) return sp;
  if (BAR_CACHE.size > 500) BAR_CACHE.clear();
  const pad = BAR_PAD, sw = wq + pad * 2, sh = hq + pad * 2;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(sw * dpr); cv.height = Math.ceil(sh * dpr);
  const c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const r = Math.min(7, wq * 0.3, hq / 2);
  const L = black ? 38 : 54;
  const g = c.createLinearGradient(pad, 0, pad + wq, 0);
  if (missed) { g.addColorStop(0, "rgba(128,134,150,0.6)"); g.addColorStop(1, "rgba(84,88,104,0.6)"); }
  else {
    g.addColorStop(0, `hsl(${hue},100%,${L + 12}%)`); g.addColorStop(0.5, `hsl(${hue},96%,${L}%)`); g.addColorStop(1, `hsl(${hue},92%,${L - 13}%)`);
    c.shadowColor = `hsla(${hue},100%,60%,0.8)`; c.shadowBlur = pad * 0.85 * dpr;
  }
  c.fillStyle = g; roundRect(c, pad, pad, wq, hq, r); c.fill();
  c.shadowBlur = 0; c.shadowColor = "transparent";
  if (!missed) {
    /* the material (all inside this cached bitmap, so a frame still pays one drawImage): the tail of a long bar is a little
       deeper than its head, so the leading edge is the brightest thing in the lane; a soft sheen runs down the left side like
       light on a glass tube; a thin dark line inside the bottom edge seats the white leading strip. */
    c.save(); roundRect(c, pad, pad, wq, hq, r); c.clip();
    if (hq > 30) {
      const tail = c.createLinearGradient(0, pad, 0, pad + hq);
      tail.addColorStop(0, "rgba(4,6,30,0.34)"); tail.addColorStop(Math.min(0.6, 46 / hq + 0.2), "rgba(4,6,30,0.1)"); tail.addColorStop(1, "rgba(4,6,30,0)");
      c.fillStyle = tail; c.fillRect(pad, pad, wq, hq);
    }
    const sw2 = Math.max(1.6, Math.min(5, wq * 0.16));
    const sheen = c.createLinearGradient(pad + 2, 0, pad + 2 + sw2 * 2, 0);
    sheen.addColorStop(0, "rgba(255,255,255,0)"); sheen.addColorStop(0.5, "rgba(255,255,255,0.3)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sheen; c.fillRect(pad + 2, pad + 2, sw2 * 2, hq - 4);
    c.fillStyle = "rgba(4,6,30,0.26)"; c.fillRect(pad, pad + hq - 6.4, wq, 2.2);
    c.restore();
  }
  c.strokeStyle = missed ? "rgba(196,202,216,0.5)" : `hsl(${hue},100%,${black ? 70 : 86}%)`; c.lineWidth = 1.3;
  roundRect(c, pad + 0.65, pad + 0.65, wq - 1.3, hq - 1.3, Math.max(0, r - 0.65)); c.stroke();
  if (!missed) {
    // the leading edge: a bright strip along the bottom, the exact moment to press
    c.fillStyle = "rgba(255,255,255,0.92)"; roundRect(c, pad + 2.2, pad + hq - 3.8, wq - 4.4, 2.2, 1.1); c.fill();
    const hasF = finger != null, txt = String(letter || "").replace("#", "♯");
    if (txt || hasF) {
      const cx = pad + wq / 2, bottom = pad + hq - 5.5;
      const bd = Math.max(10.5, Math.min(17, wq - 3, hq - 7));         // the finger badge (smaller on a short bar, so the letter still fits beside it)
      const lf = Math.max(9, Math.min(14, Math.round(wq * 0.54)));     // the letter
      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `700 ${lf}px Prompt, sans-serif`;
      const lw = txt ? c.measureText(txt).width : 0;
      let lx = cx, ly = null, fx = cx, fy = null;
      if (hasF && txt && wq >= lw + bd + 8 && hq >= bd + 7) { const tot = lw + 4 + bd; lx = cx - tot / 2 + lw / 2; fx = cx + tot / 2 - bd / 2; ly = fy = bottom - bd / 2; }   // side by side on a wide key
      else if (hasF) { fy = bottom - bd / 2; if (txt && hq >= bd + lf + 11) ly = fy - bd / 2 - 2 - lf / 2; }                                              // stacked: finger at the head, letter over it
      else if (txt) ly = bottom - lf / 2 - 1;
      if (fy != null) {
        c.fillStyle = "#ffffff"; c.beginPath(); c.arc(fx, fy, bd / 2, 0, Math.PI * 2); c.fill();
        c.fillStyle = `hsl(${hue},95%,${hue < 100 ? 20 : 17}%)`;
        c.font = `800 ${Math.round(bd * 0.8)}px Prompt, sans-serif`;
        c.fillText(String(finger), fx, fy + 0.6);
      }
      if (ly != null) {
        c.font = `700 ${lf}px Prompt, sans-serif`;
        c.lineWidth = 2.6; c.lineJoin = "round"; c.strokeStyle = `hsla(${hue},95%,11%,0.92)`;
        c.strokeText(txt, lx, ly + 0.5);
        c.fillStyle = "#ffffff"; c.fillText(txt, lx, ly + 0.5);
      }
    }
  }
  sp = { cv, w: sw, h: sh, pad, dpr };
  BAR_CACHE.set(key, sp);
  barBuilt++;
  return sp;
}
/* ── the clean look (owner, 2026-12-12: "minimal, modern, less cyberpunk, easy to look at") ──
   A bar is flat and rounded, in the hand's colour TUNED for the mode (play-along-look handInk: a deep shade with white letters
   on the light stage, the bright one with deep-ink letters on the dark stage, 3:1 or more against the stage either way), with
   a firmer leading edge where it meets the line and a soft shadow — no glow, no sheen. Still ONE cached bitmap per colour /
   size / label / mode, so a frame pays one drawImage per bar, as before. */
function cleanBarSprite(hue, w, h, black, letter, finger, missed, dpr, pal) {
  const wq = Math.round(w * 2) / 2, hq = Math.max(BAR_MIN_H, Math.round(h));
  const key = `c|${pal.key}|${hue}|${wq}|${hq}|${black ? 1 : 0}|${letter}|${finger == null ? "" : finger}|${missed ? 1 : 0}|${dpr}`;
  let sp = BAR_CACHE.get(key);
  if (sp) return sp;
  if (BAR_CACHE.size > 500) BAR_CACHE.clear();
  const pad = BAR_PAD, sw = wq + pad * 2, sh = hq + pad * 2, dark = !!pal.dark;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(sw * dpr); cv.height = Math.ceil(sh * dpr);
  const c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const r = Math.min(6, wq * 0.28, hq / 2);
  const base = rgbOf(handInk(hue, dark)) || [40, 140, 200];
  const col = black ? mix(base, [0, 0, 0], dark ? 0.14 : 0.12) : base;      // a black key's bar a shade deeper, as on the keys
  if (missed) c.fillStyle = rgba(pal.muted, dark ? 0.42 : 0.34);
  else { c.fillStyle = hexOf(col); c.shadowColor = dark ? "rgba(0,0,0,0.55)" : "rgba(20,20,19,0.2)"; c.shadowBlur = 3 * dpr; c.shadowOffsetY = 1 * dpr; }
  roundRect(c, pad, pad, wq, hq, r); c.fill();
  c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
  if (!missed) {
    // the leading edge: the moment to press (lighter on the dark stage, deeper on the light one)
    c.save(); roundRect(c, pad, pad, wq, hq, r); c.clip();
    c.fillStyle = dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.26)"; c.fillRect(pad, pad + hq - 3, wq, 3);
    c.restore();
    const hasF = finger != null, txt = String(letter || "").replace("#", "♯");
    if (txt || hasF) {
      const ink = pal.label, cx = pad + wq / 2, bottom = pad + hq - 5.5;
      const bd = Math.max(10.5, Math.min(17, wq - 3, hq - 7));
      const lf = Math.max(9, Math.min(14, Math.round(wq * 0.54)));
      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `700 ${lf}px Prompt, sans-serif`;
      const lw = txt ? c.measureText(txt).width : 0;
      let lx = cx, ly = null, fx = cx, fy = null;
      if (hasF && txt && wq >= lw + bd + 8 && hq >= bd + 7) { const tot = lw + 4 + bd; lx = cx - tot / 2 + lw / 2; fx = cx + tot / 2 - bd / 2; ly = fy = bottom - bd / 2; }
      else if (hasF) { fy = bottom - bd / 2; if (txt && hq >= bd + lf + 11) ly = fy - bd / 2 - 2 - lf / 2; }
      else if (txt) ly = bottom - lf / 2 - 1;
      if (fy != null) {   // the finger: a small disc in the label colour, its number in the bar's colour
        c.fillStyle = ink; c.beginPath(); c.arc(fx, fy, bd / 2, 0, Math.PI * 2); c.fill();
        c.fillStyle = hexOf(col);
        c.font = `800 ${Math.round(bd * 0.8)}px Prompt, sans-serif`;
        c.fillText(String(finger), fx, fy + 0.6);
      }
      if (ly != null) { c.font = `700 ${lf}px Prompt, sans-serif`; c.fillStyle = ink; c.fillText(txt, lx, ly + 0.5); }
    }
  }
  sp = { cv, w: sw, h: sh, pad, dpr };
  BAR_CACHE.set(key, sp);
  barBuilt++;
  return sp;
}
/* A judgement in the clean look: small crisp words on a quiet pill (the card's colour, a hairline), never a glow or a flash. */
function cleanJudgeSprite(kind, el, lang, dpr, pal) {
  const k = `cj|${pal.key}|${lang}|${kind}|${el || ""}|${dpr}`;
  let sp = TEXT_CACHE.get(k);
  if (sp) return sp;
  if (TEXT_CACHE.size > 160) TEXT_CACHE.clear();
  const words = by(JUDGE_WORD, lang) || JUDGE_WORD.en;
  const word = String(words[kind] || kind).replace(/!$/, "");
  const col = kind === "perfect" ? hexOf(pal.accentInk) : kind === "great" ? handInk(198, pal.dark) : kind === "good" ? hexOf(pal.ink2) : hexOf(pal.muted);
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  const fs = kind === "perfect" ? 15 : 14, es = 11;
  c.font = `700 ${fs}px ${FX_FONT}`; const ww = c.measureText(word).width;
  const tail = el ? " · " + words[el] : "";
  c.font = `600 ${es}px ${FX_FONT}`; const tw = tail ? c.measureText(tail).width : 0;
  const ph = 26, pw = Math.ceil(ww + tw + 24), pad = 4, w = pw + pad * 2, h = ph + pad * 2;
  cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.shadowColor = pal.dark ? "rgba(0,0,0,0.5)" : "rgba(20,20,19,0.12)"; c.shadowBlur = 3 * dpr; c.shadowOffsetY = 1 * dpr;
  c.fillStyle = rgba(pal.card, 0.96); roundRect(c, pad, pad, pw, ph, ph / 2); c.fill();
  c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = rgba(pal.ink, pal.dark ? 0.14 : 0.1); c.lineWidth = 1; roundRect(c, pad + 0.5, pad + 0.5, pw - 1, ph - 1, (ph - 1) / 2); c.stroke();
  c.textBaseline = "middle"; c.textAlign = "left";
  let x = pad + 12;
  c.font = `700 ${fs}px ${FX_FONT}`; c.fillStyle = col; c.fillText(word, x, pad + ph / 2 + 0.5); x += ww;
  if (tail) { c.font = `600 ${es}px ${FX_FONT}`; c.fillStyle = hexOf(pal.muted); c.fillText(tail, x, pad + ph / 2 + 0.5); }
  sp = { cv, w, h };
  TEXT_CACHE.set(k, sp);
  return sp;
}
/* a lane brightening as its note comes in, in the clean look: a soft wash of the hand's colour, normal blend (one bitmap per colour) */
const LANE_TINT_CACHE = new Map();
function laneTintSprite(color) {
  let cv = LANE_TINT_CACHE.get(color);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 8; cv.height = 128;
  const c = cv.getContext("2d"), g = c.createLinearGradient(0, 128, 0, 0), rgb = rgbOf(color) || [128, 128, 128];
  g.addColorStop(0, rgba(rgb, 0.9)); g.addColorStop(0.5, rgba(rgb, 0.25)); g.addColorStop(1, rgba(rgb, 0));
  c.fillStyle = g; c.fillRect(0, 0, 8, 128);
  LANE_TINT_CACHE.set(color, cv);
  return cv;
}
/* Fever in the clean look: an accent tint along the top of the stage (one bitmap per accent), never a full-screen wash */
const FEVER_TINT_CACHE = new Map();
function feverTintSprite(accent) {
  let cv = FEVER_TINT_CACHE.get(accent);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 8; cv.height = 128;
  const c = cv.getContext("2d"), g = c.createLinearGradient(0, 0, 0, 128), rgb = rgbOf(accent) || [217, 119, 87];
  g.addColorStop(0, rgba(rgb, 0.22)); g.addColorStop(1, rgba(rgb, 0));
  c.fillStyle = g; c.fillRect(0, 0, 8, 128);
  FEVER_TINT_CACHE.set(accent, cv);
  return cv;
}
/* a hit in the clean look: a short soft ripple on the lane where the bar landed (an ellipse that widens and fades in ~0.45 s) */
function drawRipple(ctx, x, y, w, t, color) {
  if (t < 0 || t >= 1) return;
  const e = 1 - (1 - t) * (1 - t);
  ctx.globalAlpha = 0.6 * (1 - t);
  ctx.strokeStyle = color; ctx.lineWidth = 0.8 + 1.6 * (1 - t);
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(6, w * (0.45 + 0.8 * e)), 3 + 9 * e, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
}
/* The glow on the hit-line over a key: under a note being held, and (pulsing gently) on the keys a practice run waits for. */
const KEY_GLOW_CACHE = new Map();
function keyGlowSprite(hue) {
  const key = Math.round(hue);
  let cv = KEY_GLOW_CACHE.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 96; cv.height = 48;
  const c = cv.getContext("2d");
  c.setTransform(1, 0, 0, 0.5, 0, 24);            // a wide, flat ellipse sitting on the line
  const g = c.createRadialGradient(48, 24, 2, 48, 24, 48);
  g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.3, `hsla(${key},100%,68%,0.7)`); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, -24, 96, 96);
  KEY_GLOW_CACHE.set(key, cv);
  return cv;
}
/* A hit's dart (it leaves the hit-line and bursts just above it) and its burst, one bitmap per hand colour each — they used
   to build two gradients per dart and one per burst on every frame. Drawn additively, scaled by the grade. */
const DART_CACHE = new Map();
function dartSprite(hue) {
  const key = Math.round(hue);
  let cv = DART_CACHE.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 64; cv.height = 128;   // 32 x 64 at 2x; the dart's centre is at (16, 16)
  const c = cv.getContext("2d");
  c.setTransform(2, 0, 0, 2, 0, 0);
  const trail = c.createLinearGradient(16, 16, 16, 62);
  trail.addColorStop(0, `hsla(${key},100%,70%,0.75)`); trail.addColorStop(1, `hsla(${key},100%,60%,0)`);
  c.fillStyle = trail; c.beginPath(); c.moveTo(12, 16); c.lineTo(20, 16); c.lineTo(16, 62); c.closePath(); c.fill();
  const dg = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  dg.addColorStop(0, `hsla(${key},100%,75%,0.8)`); dg.addColorStop(1, `hsla(${key},100%,60%,0)`);
  c.fillStyle = dg; c.beginPath(); c.arc(16, 16, 16, 0, Math.PI * 2); c.fill();
  c.fillStyle = `hsl(${key},100%,62%)`;
  c.beginPath(); c.moveTo(16, 3); c.lineTo(20.6, 16); c.lineTo(16, 24); c.lineTo(11.4, 16); c.closePath(); c.fill();
  c.fillStyle = "#ffffff";
  c.beginPath(); c.moveTo(16, 7); c.lineTo(17.8, 16); c.lineTo(16, 21); c.lineTo(14.2, 16); c.closePath(); c.fill();
  DART_CACHE.set(key, cv);
  return cv;
}
const BLAST_CACHE = new Map();
function blastSprite(hue) {
  const key = Math.round(hue);
  let cv = BLAST_CACHE.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 96; cv.height = 96;
  const c = cv.getContext("2d");
  const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.4, `hsla(${key},100%,70%,0.6)`); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 96, 96);
  BLAST_CACHE.set(key, cv);
  return cv;
}
const GRADE_SIZE = { perfect: 1, great: 0.82, good: 0.64 };   // a Perfect's burst is the big one
const VIS = [];                                               // scratch: the notes one frame draws

/* A lane lighting up from the hit-line as its note comes in. */
const LANE_GLOW_CACHE = new Map();
function laneGlowSprite(hue) {
  const key = Math.round(hue);
  let cv = LANE_GLOW_CACHE.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 16; cv.height = 128;
  const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, `hsla(${key},100%,62%,0.55)`); g.addColorStop(0.4, `hsla(${key},100%,60%,0.16)`); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 16, 128);
  LANE_GLOW_CACHE.set(key, cv);
  return cv;
}

export function usePlayAlong({ lang, isGuest, requireLogin, guestStart = null, earnCoins, gainExp, bumpWeekly, setMysteryChest, setLuckyToast, luckyToastTimer, premium, onUpsell, profile = null, level = 1, plan = "", studioOwner = isGuest ? "guest" : profile?.id }) {
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    // ?pvp=CODE — an online-duel invite: prefill the room code and open the PvP panel
    // so joining is one tap away on the song's ready screen (plan #10).
    const rawPvp = p.get("pvp");
    if (rawPvp) {
      const url2 = new URL(window.location.href); url2.searchParams.delete("pvp");
      window.history.replaceState({}, "", url2.pathname + (url2.search || ""));
      const pvpCode = String(rawPvp).trim().toUpperCase();
      if (/^[A-Z0-9]{6}$/.test(pvpCode)) { setCodeInput(pvpCode); openPvpOnline(); }
    }
    const raw = p.get("challenge");
    if (!raw) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("challenge");
    window.history.replaceState({}, "", url.pathname + (url.search || ""));
    const parts = raw.split(":");
    if (parts.length < 2) return;
    const [cSongId, cScore, ...rest] = parts;
    const cName = rest.join(":") || "Friend";
    const cSong = SONGS.find(s => s.id === cSongId);
    if (cSong) setChallengeData({ song: cSong, score: Number(cScore) || 0, name: decodeURIComponent(cName) });
  }, []);

  // ── play-along (falling-notes song mode) ──
  const [songOpen, setSongOpen] = useState(false);
  const [songMeta, setSongMeta] = useState(null);          // the SONGS entry being played
  const songMetaRef = useRef(null);                        // the same, for timers and chained runs (a concert's next song)
  songMetaRef.current = songMeta;
  const [songPhase, setSongPhase] = useState("ready");     // ready | playing | done
  const [songTempo, setSongTempo] = useState(1);
  const [songResult, setSongResult] = useState(null);
  const [songAnalysis, setSongAnalysis] = useState(null);   // {weakness, steps} — per-song mistake breakdown, this page only
  const [songAnalysisBusy, setSongAnalysisBusy] = useState(false);
  /* The game store: every value the overlay reads while a song runs. The
     setters below keep their old names, so the game code reads the same. */
  const gameStoreRef = useRef(null);
  if (!gameStoreRef.current) gameStoreRef.current = createGameStore(GAME_INIT);
  const gameStore = gameStoreRef.current;
  const setSongHud = gameStore.setter("songHud");
  const setSongNextLit = gameStore.setter("songNextLit");
  const setSongNextLit2 = gameStore.setter("songNextLit2");
  const setSongFingerMap = gameStore.setter("songFingerMap");
  const setSongRange = gameStore.setter("songRange");
  const setSongNextHand = gameStore.setter("songNextHand");
  const setSongWaitKeys = gameStore.setter("songWaitKeys");
  const setSongMissKey = gameStore.setter("songMissKey");
  const setSongWrongKey = gameStore.setter("songWrongKey");
  const setSongHandFingers = gameStore.setter("songHandFingers");
  const setSongStaffNotes = gameStore.setter("songStaffNotes");
  const setSongShake = gameStore.setter("songShake");
  const setSongGo = gameStore.setter("songGo");
  const setSongGhost = gameStore.setter("songGhost");
  const setSongBonus = gameStore.setter("songBonus");
  const setSongLoopRecap = gameStore.setter("songLoopRecap");
  const setSongSetlistPos = gameStore.setter("songSetlistPos");
  const setSongFever = gameStore.setter("songFever");
  const setSongAnnounce = gameStore.setter("songAnnounce");
  const setSongSrc = gameStore.setter("songSrc");
  const setSongCountdown = gameStore.setter("songCountdown");
  const setBossHp = gameStore.setter("bossHp");
  const setBossFx = gameStore.setter("bossFx");
  const setBossVerdict = gameStore.setter("bossVerdict");
  const setKDrop = gameStore.setter("kDrop");
  const setSongPause = gameStore.setter("songPause");
  const setDrillHud = gameStore.setter("drillHud");
  const setSongHeardMic = gameStore.setter("songHeardMic");
  // D2: Style Transformer
  const [stylePickOpen, setStylePickOpen] = useState(false);
  const [styleLoading, setStyleLoading] = useState(false);
  // C1: Friend Challenge — detected from URL param ?challenge=songId:score:playerName
  const [challengeData, setChallengeData] = useState<any>(null);
  // D1: AI Accompaniment — backing chord loop during song play
  const [backingOn, setBackingOn] = useState(false);
  const backingTimerRef = useRef<any>(null);
  /* ── Practising the section you missed ──
     After a run, the missed notes are bucketed into loopable sections
     (buildDrillPlan). Picking one plays JUST that section, after a one-bar
     count-in, over and over: 90% accuracy moves it up the tempo ladder
     (75 → 85 → 100%), and passing at full tempo clears it. It is practice,
     not a run of the song — nothing outside the section is graded or
     recorded as a weak spot, and it never produces a song result. */
  const [drillPlan, setDrillPlan] = useState(null);      // null | [{idx,start,end,misses,notes}]
  const [drillActive, setDrillActive] = useState(false); // true while a section is looping
  const [drillCleared, setDrillCleared] = useState([]);  // section idx cleared at full tempo, this result screen
  const drillRef = useRef(null);                         // { seg, start, end, rung, savedTempo, passes }
  const wrongLogRef = useRef([]);                        // this run's wrong presses: { t, note, nearNote, nearHand, kind } (play-along-report reads them at the end)
  // Boss — every hit chips HP (more for Perfect, more on each 10× combo),
  // a dropped note makes it strike back. The bar reads the store directly.
  const [bossOn, setBossOn] = useState(false);
  const [bossMax, setBossMax] = useState(0);             // HP ceiling for the bar
  const bossOnRef = useRef(false);
  const bossHpRef = useRef(0);
  const bossMaxRef = useRef(1);
  const bossFxT = useRef(null);
  const bossVerdictRef = useRef(null);                   // plan 2.4: verdict for the CURRENT boss (reset on each boss spawn)
  const bossFxSeqRef = useRef(0);
  const staffBaseRef = useRef(null);   // the staff's layout beat (see hudTick)
  const staffSigRef = useRef("");      // what the staff last drew
  // #4 Knowledge Drops — perfect hits sometimes drop a one-line fact about
  // the pitch just played; facts collect into a per-device shelf.
  const [kShelfOpen, setKShelfOpen] = useState(false);
  const [kShelf, setKShelf] = useState([]);              // [{pc, note, text, at}]
  const kDropT = useRef(null);
  const kDroppedRef = useRef({});                        // one drop per pitch-class per run
  const LANG_KEY = (l) => l === "th" ? "th" : l === "zh" ? "zh" : "en";
  // E5: Song Detector — "What song am I playing?"
  const [detectOpen, setDetectOpen] = useState(false);
  const [detectNotes, setDetectNotes] = useState<string[]>([]);
  const [detectMatch, setDetectMatch] = useState<any>(null);
  const [detectListening, setDetectListening] = useState(false);
  const detectStopRef = useRef<any>(null);
  // C5: Family Battle — same device turn-based competition
  const [battleData, setBattleData] = useState<any>(null); // null | {song, scores:[{score,acc,stars},...], phase:'p1'|'p2'|'done'}
  const [battlePickOpen, setBattlePickOpen] = useState(false);
  const [songBest, setSongBest] = useState(0);
  const songShakeT = useRef(null);
  const songGoT = useRef(null);
  const songPerfectsRef = useRef(0);
  const songDebounceRef = useRef({});                 // per-pitch-class onset debounce — one press = one note
  const songEchoRef = useRef({});                     // per-pitch-class time the app last made a sound (mic echo guard)
  const songSamplesRef = useRef([]);
  const songGhostDataRef = useRef(null);
  const [songTigaTip, setSongTigaTip] = useState(null); // TIGA hub coach line for the finished song ({tip,stars,acc,via} | null) — cleared on every startSongPlay
  // Setlist / Concert mode — chain N songs into one continuous run. The queue
  // itself lives in a ref; the store's songSetlistPos drives the "Song 2/4"
  // badge during play.
  const songSetlistRef = useRef(null);
  const songSetlistIdxRef = useRef(0);
  const songSetlistLogRef = useRef([]);
  const songBonusT = useRef(null);
  const songFeverRef = useRef(false);
  const songAnnounceT = useRef(null);
  // Hand mode for Play Along: "right" (melody), "left" (bass), "both" (melody+bass)
  const [playAlongHand, setPlayAlongHand] = useState("right");
  const playAlongHandRef = useRef(playAlongHand);
  useEffect(() => { playAlongHandRef.current = playAlongHand; }, [playAlongHand]);
  const [songAutoLoop, setSongAutoLoop] = useState(false);
  const songAutoLoopRef = useRef(false);
  const songLoopRetryT = useRef(null);
  /* Kind mode: a wider window, and a single wrong key only breaks the combo
     instead of costing accuracy (mashing still costs). The profile has no
     age, so it starts on for players at level 1–2 until they choose. */
  const [songKind, setSongKindState] = useState(() => { const v = lsGet("tg_pa_kind", null); return v == null ? (level || 1) <= 2 : v === "1"; });
  const songKindRef = useRef(songKind);
  songKindRef.current = songKind;
  function setSongKind(v) { setSongKindState(v); lsSet("tg_pa_kind", v ? "1" : "0"); }
  /* What plays with the song (owner, 2026-09-30): a backing track — the band —
     or a metronome, the one or the other, chosen in the top right corner. The
     metronome's click is scheduled on the audio clock against the song's own
     beat grid (bar lines and pickups included); the band's volume is its own
     setting and only means something in track mode. */
  const [songAccomp, setSongAccompState] = useState(() => {
    const v = lsGet("tg_pa_accomp", null);
    if (v === "track" || v === "metro") return v;
    // no choice yet: someone who had turned the band off and left the click on keeps hearing the click
    return +lsGet("tg_pa_band", 2) === 0 && lsGet("tg_pa_metro", "1") !== "0" ? "metro" : "track";
  });
  const songAccompRef = useRef(songAccomp);
  songAccompRef.current = songAccomp;
  function setSongAccomp(v) {
    const nv = v === "metro" ? "metro" : "track";
    if (nv === songAccompRef.current) return;
    songAccompRef.current = nv; setSongAccompState(nv); lsSet("tg_pa_accomp", nv);
    if (bandRef.current) bandRef.current.setLevel(nv === "track" ? songBandRef.current : 0);
    try { const m = songMetaRef.current; if (nv === "track" && m) { const a = bandArr(m); preloadBandSamples(getAC(), a.style, a.mood); } } catch (e) {}   // the player just chose the backing track: fetch its instruments now (the string section first)
    if (songRunRef.current) announce(nv === "track" ? "🎼 Backing track" : "⏱ Metronome");
  }
  /* How the song is shown (owner, 2026-09-30): "fall" — gems falling to the keys, the staff above — or "sheet": no falling
     notes at all, the staff big and sitting on the keys, and no key lit to point the way, for a player who reads and plays
     without them. Chosen in the header beside the accompaniment and kept. The first-song intro teaches the gems, so it is
     always shown falling (sheetOn). */
  const [songView, setSongViewState] = useState(() => lsGet("tg_pa_view", "fall") === "sheet" ? "sheet" : "fall");
  const songViewRef = useRef(songView);
  songViewRef.current = songView;
  const sheetOn = () => songViewRef.current === "sheet" && !(songMetaRef.current && songMetaRef.current.intro);
  function setSongView(v) {
    const nv = v === "sheet" ? "sheet" : "fall";
    if (nv === songViewRef.current) return;
    songViewRef.current = nv; setSongViewState(nv); lsSet("tg_pa_view", nv);
    if (songRunRef.current) announce(nv === "sheet" ? "📖 Sheet music" : "☄ Falling notes");
  }
  /* The look of the run (owner, 2026-12-12): "clean", the default, in the app's own colours and following its light / dark mode,
     or "night", the neon city and the nine futuristic places at random (play-along-stage.ts). One choice per device
     (tg_pa_look), made in the ready screen's "More options"; the stage is painted from it at Start. */
  const [songLook, setSongLookState] = useState(() => readLookPref());
  const songLookRef = useRef(songLook);
  songLookRef.current = songLook;
  function setSongLook(v) {
    const nv = v === "night" ? "night" : "clean";
    songLookRef.current = nv; setSongLookState(nv); writeLookPref(nv);
  }
  /* the clean stage's palette is read from the app's tokens once per bake; a change of light / dark mode (App.tsx sets
     document.documentElement.dataset.theme) marks it stale, and the next frame reads it again and re-bakes once */
  const stagePalRef = useRef(null);
  const stagePalDirtyRef = useRef(true);
  useEffect(() => {
    let mo = null;
    try {
      mo = new MutationObserver(() => { stagePalDirtyRef.current = true; });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    } catch (e) {}
    return () => { try { if (mo) mo.disconnect(); } catch (e) {} };
  }, []);
  // the band's volume: 0 off, 1 soft, 2 normal, 3 full (play-along-band.ts)
  const [songBand, setSongBandState] = useState(() => { const v = Math.round(+lsGet("tg_pa_band", 2)); return v >= 0 && v <= 3 ? v : 2; });
  const songBandRef = useRef(songBand);
  songBandRef.current = songBand;
  const bandRef = useRef(null);
  const bandTimerRef = useRef(null);
  // Practice mode: the song waits at each note until the right key (no
  // score, stars, coins or records; 20 EXP for finishing). practiceRef is
  // the running run; songPractice tells the screens.
  const practiceRef = useRef(null);         // null | { waitSince, hinted }
  const fxListRef = useRef([]);             // the scene's hit effects (see pushFx)
  const [songPractice, setSongPractice] = useState(false);
  const PRACTICE_EXP = 20;
  // Play Along's own effect sounds (hit ding, miss, rocket, boom, shouts) —
  // off here keeps the piano and the band; the app-wide mute silences all
  const [songFx, setSongFxState] = useState(() => lsGet("tg_pa_fx", "1") === "1");
  const songFxRef = useRef(songFx);
  songFxRef.current = songFx;
  function setSongFx(v) { const nv = !!(typeof v === "function" ? v(songFxRef.current) : v); songFxRef.current = nv; setSongFxState(nv); lsSet("tg_pa_fx", nv ? "1" : "0"); }
  const fx = (f) => { if (songFxRef.current) f(); };
  /* A milestone sound in the song's key, landing on the band's next eighth (play-along-band stinger); the old fixed C-major cue
     only if there is no band to ask. kind: fever · mega · mark · mark100 · ten · boss. */
  const sting = (kind, n = 0) => fx(() => { const b = bandRef.current; if (!(b && b.stinger(kind, n))) playUi("levelup"); });
  function setSongBand(v) {
    const nv = Math.max(0, Math.min(3, Math.round(typeof v === "function" ? v(songBandRef.current) : v)));
    songBandRef.current = nv; setSongBandState(nv); lsSet("tg_pa_band", String(nv));
    if (bandRef.current && songAccompRef.current === "track") bandRef.current.setLevel(nv);
  }
  // The first-song intro: offered once per device, before the first real song.
  const [songIntro, setSongIntro] = useState(null);      // null | { next: meta } while the intro is offered or playing
  const introNextRef = useRef(null);

  // play-along runtime refs (driven by rAF; kept off React state for 60fps)
  const songCanvasRef = useRef(null);
  const songDataRef = useRef(null);
  const songNotesRef = useRef([]);
  const songLanesRef = useRef([]);
  const songTotalRef = useRef(0);
  const songLastTimeRef = useRef(0);
  const songStartClockRef = useRef(0);
  const drillPlanRef = useRef(null);       // #1 mirrors drillPlan state for HUD-timer closures
  const songPopsRef = useRef(0);           // #4 cheap eligibility guard
  const songTempoRef = useRef(1);
  const songRunRef = useRef(false);
  const songRafRef = useRef(0);
  const songHudTimerRef = useRef(null);
  const songScoreRef = useRef(0);
  const songComboRef = useRef(0);
  const songMaxComboRef = useRef(0);
  const songHitsRef = useRef(0);
  const songMissRef = useRef(0);
  const songRecentRef = useRef(1);   // P08 · how the last judgements went, 0..1, for the band only (a slip x0.75, a hit closes 15 % of the gap): never read by the scoring
  // The grades of this run (or this drill pass) and the presses that cost.
  const songGradesRef = useRef({ perfect: 0, great: 0, good: 0, wrong: 0, mash: 0 });
  const pressTimesRef = useRef([]);        // real seconds of recent presses, for the mash rule
  // Learned input delay per input kind; seeded from this device's last runs.
  const calibRef = useRef({ tap: +lsGet("tg_pa_cal_tap", 0) || 0, mic: +lsGet("tg_pa_cal_mic_v2", 0) || 0, midi: +lsGet("tg_pa_cal_midi", 0) || 0 });
  const calibSamplesRef = useRef({ tap: [], mic: [], midi: [] });
  const pausedRef = useRef(null);          // null | { at: songTime } while paused
  const resumeTRef = useRef(null);
  const metroBeatRef = useRef(null);       // next beat index the click scheduler will place
  const clickLogRef = useRef([]);          // the run's clicks and count-in ticks (the test hook reads it)
  const runMetaRef = useRef(null);         // { id, startedAt, ctx, via } for the usage rows
  const lastEndRef = useRef(null);         // { id, at } — "played again within a minute"
  const againViaRef = useRef(null);        // which button started the next run
  const frameStatRef = useRef({ n: 0, t0: 0, last: 0, long: 0, active: 0 });
  const gfxRef = useRef(null);
  if (!gfxRef.current) {
    let small = false;
    try { const nav: any = navigator; small = (nav.deviceMemory && nav.deviceMemory <= 3) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4); } catch (e) {}
    const t = Math.round(+lsGet("tg_pa_gfx", small ? 1 : 0));
    const mode = lsGet("tg_pa_gfx_mode", "auto");
    gfxRef.current = { auto: t >= 0 && t < GFX_TIERS.length ? t : 0, tier: 0, mode: GFX_MODES[mode] != null || mode === "auto" ? mode : "auto", smooth: +lsGet("tg_pa_gfx_ok", 0) || 0, win: [], windows: 0, slow: false, stalls: [] };
    gfxRef.current.tier = gfxRef.current.mode === "auto" ? gfxRef.current.auto : GFX_MODES[gfxRef.current.mode];
  }
  const songTimingRef = useRef({ ok: 0, miss: 0 }); // Rhythm skill: perfect vs good hits, separate from note-pitch ok/miss
  const songVelsRef = useRef([]); // MIDI velocities of hit notes — see scoreDynamics()
  const songLaneFlashRef = useRef({});
  const songStarsRef = useRef([]);     // parallax starfield, generated once per song
  const gemsDrawnRef = useRef(0);      // how many falling notes the last frame drew (the bots read it)
  const gemLogRef = useRef(null);      // test hook only: where the last frame drew each bar (fall-align compares it with the keys)
  const songKeyFlashRef = useRef(null);// { note, until }: a stray key that has no lane of its own flashes over the key itself
  const nextSeenRef = useRef({ r: null, l: null });   // the next note per hand the frame last published to the keys
  const missKeyRef = useRef({ at: 0, t: null });
  const wrongKeyRef = useRef({ at: 0, t: null });
  const songRocketsRef = useRef([]);   // in-flight "rocket launch" anims (a hit → rocket climbs to the meteor)
  const songBlastsRef = useRef([]);    // impact explosions (particle bursts, purely time-derived — no per-frame physics state)
  const songNebulaRef = useRef(null);  // pre-rendered deep-space nebula backdrop (rebuilt only on resize — cheap to draw each frame)
  const songCountdownRef = useRef(null);
  const songFinishedRef = useRef(false);
  const songPreviewRef = useRef([]);
  const songLoopRef = useRef(() => {});
  const songInputRef = useRef(() => {});
  const startSetlistRef = useRef((songs) => {});   // always the latest startSetlist — the test hook below calls it
  const songFinishRef = useRef(() => {});

  /* ════ ONLINE PvP (plan #10) — realtime duel rooms ════
     Supabase Realtime broadcast channels (pvp-online.ts): host creates a
     6-char room, guest joins by code, both play the same song, host fires a
     synchronized start (startAt = wall clock + ~4s), live scores stream both
     ways, final results decide the winner. Trust model deliberately matches
     the existing ?challenge= links (self-reported) — friendly duel, not a
     ranked ladder. */
  const [pvpOnline, setPvpOnline] = useState(null); // null | {phase:"idle"|"hosting"|"joining"|"waiting"|"racing"|"waiting-result"|"done", code, role, guestName, hostName, songId, startAt, opp, oppResult, myResult, err, accepted, peerSeen}
  const [codeInput, setCodeInput] = useState("");
  const pvpScoreTickRef = useRef(null);
  const pvpRacingRef = useRef(false);   // a live duel is running: no pause (the other player keeps going)
  const clearPvpScoreTick = () => { clearInterval(pvpScoreTickRef.current); pvpScoreTickRef.current = null; };
  useEffect(() => () => { clearPvpScoreTick(); leaveOnlineRoom(); }, []);
  function openPvpOnline() {
    if (pvpOnline && (pvpOnline.phase === "hosting" || pvpOnline.phase === "waiting")) return;
    setPvpOnline({ phase: "idle", code: null, role: null, guestName: null, hostName: null, songId: null, startAt: null, opp: null, oppResult: null, myResult: null, err: null, accepted: false, peerSeen: false });
  }
  function closePvpOnline() { clearPvpScoreTick(); leaveOnlineRoom(); pvpRacingRef.current = false; setPvpOnline(null); }
  async function hostPvpOnline() {
    if (requireLogin && requireLogin("account")) return;   // an online duel needs an account: a guest whose free preview ran out mid-race would be left stranded on the ready screen while the opponent's clock runs
    const name = (profile && (profile.full_name || profile.email)) || "Host";
    setPvpOnline({ phase: "hosting", code: null, role: "host", guestName: null, hostName: name, songId: songMeta ? songMeta.id : null, startAt: null, opp: null, oppResult: null, myResult: null, err: null, accepted: false, peerSeen: false });
    try {
      await hostOnlineDuel(name, {
        onReady: ({ code }) => setPvpOnline(p => p && { ...p, phase: "waiting", code }),
        onPresence: ({ count }) => setPvpOnline(p => p && p.phase === "waiting" ? { ...p, peerSeen: count > 1 } : p),
        onJoinRequest: ({ name: gn }) => setPvpOnline(p => p && { ...p, guestName: gn || "Challenger" }),
        onLeave: () => setPvpOnline(p => p && ["idle", "hosting", "joining", "waiting"].includes(p.phase) ? { ...p, guestName: null, peerSeen: false } : p),
      });
    } catch (e) { setPvpOnline(p => p && { ...p, err: String(e && e.message || e) }); }
  }
  async function joinPvpOnline(code) {
    if (requireLogin && requireLogin("account")) return;   // same rule as hosting (see hostPvpOnline)
    const name = (profile && (profile.full_name || profile.email)) || "Challenger";
    setPvpOnline({ phase: "joining", code, role: "guest", guestName: name, hostName: null, songId: null, startAt: null, opp: null, oppResult: null, myResult: null, err: null, accepted: false, peerSeen: false });
    try {
      await joinOnlineDuel(code, name, {
        onReady: () => setPvpOnline(p => p && { ...p, phase: "waiting" }),
        onAccept: ({ ok, name: hn }) => setPvpOnline(p => p && (ok ? { ...p, hostName: hn || "Host", accepted: true } : { ...p, err: "declined" })),
        onStart: ({ songId, startAt }) => beginPvpRace({ songId, startAt }),
        onScore: (o) => setPvpOnline(p => p && { ...p, opp: o }),
        onResult: (r) => setPvpOnline(p => p && { ...p, oppResult: r }),
        onRematch: () => setPvpOnline(p => p && { ...p, phase: "waiting", opp: null, oppResult: null, myResult: null, startAt: null }),
        onLeave: () => setPvpOnline(p => p && (p.phase === "racing" || p.phase === "waiting-result") ? { ...p, err: "opponent-left" } : p),
      });
    } catch (e) { setPvpOnline(p => p && { ...p, err: String(e && e.message || e) }); }
  }
  function acceptPvpOnline(ok) {
    if (ok) { setPvpOnline(p => p && ({ ...p, phase: "waiting", accepted: true })); sendAccept(true, (profile && (profile.full_name || profile.email)) || "Host"); }
    else { sendAccept(false); closePvpOnline(); }
  }
  function startPvpTogether() {
    const p = pvpOnline;
    if (!p || !songMeta) return;
    const startAt = Date.now() + 4000;
    sendStart(songMeta.id, startAt);
    beginPvpRace({ songId: songMeta.id, startAt });
  }
  function beginPvpRace({ songId, startAt }) {
    clearPvpScoreTick();
    // the host's chosen song becomes THIS client's song too (both clients
    // already have every built-in song locally — nothing to download)
    const target = (SONGS.find(x => x.id === songId)) || songMeta;
    if (!target) { setPvpOnline(p => p && { ...p, err: "song-not-found" }); return; }
    setPvpOnline(p => p && ({ ...p, phase: "racing", songId, startAt, opp: null, oppResult: null, myResult: null }));
    chooseSong(target, { noIntro: true });
    pvpRacingRef.current = true;
    const wait = Math.max(0, startAt - Date.now());
    setTimeout(() => startSongPlay(), wait);
    pvpScoreTickRef.current = setInterval(() => {
      const done = songHitsRef.current + songMissRef.current;
      sendScore(songScoreRef.current, songComboRef.current, done > 0 ? Math.round(songHitsRef.current / done * 100) : 100);
    }, 1000);
  }
  function reportPvpResult(res) {
    pvpRacingRef.current = false;
    if (!pvpOnline || pvpOnline.phase === "done") return;
    setPvpOnline(p => p && ({ ...p, phase: "waiting-result", myResult: { score: res.score, acc: res.acc, stars: res.stars } }));
    sendResult(res.score, res.acc, res.stars);
    clearPvpScoreTick();
  }
  function rematchPvpOnline() { sendRematch(); setPvpOnline(p => p && ({ ...p, phase: "waiting", opp: null, oppResult: null, myResult: null, startAt: null })); }

  // ════ PLAY-ALONG (falling-notes) controls ════
  const songTempoStateRef = useRef(1);   // the tempo buttons' value, for timers and chained runs
  songTempoStateRef.current = songTempo;
  const songResultRef = useRef(null);
  songResultRef.current = songResult;
  const listenersOnRef = useRef(false);
  const chordPendingUntil = useRef(0);
  const lastSrcRef = useRef("tap");      // the input kind of the latest press, for the late edge of the window
  const tappedRef = useRef(false);       // a press has come from the screen in this run (until then the player may be on a real piano)
  const pickupRef = useRef(0);           // beats before the first bar line (the click scheduler's accents)
  function clearSongPreview() {
    songPreviewRef.current.forEach(id => clearTimeout(id));
    songPreviewRef.current = [];
  }
  const songIdOf = (m) => m ? (m.id || m.en || tr(m, "en") || "x") : "x";
  /* a guest's free preview: choosing a song and pressing Start is ONE use; a replay, a restart, the practice loop, the next song of a concert and a Family Battle's second player ride on it.
     The flag holds the id of the song that was counted, not a bare true: a song that reaches the ready screen WITHOUT chooseSong (the ?challenge= banner's Accept) is a different id and counts on its own. */
  const songGuestCountedRef = useRef("");
  const familyRef = useRef(null);
  familyRef.current = battleData;
  const soloExercise = m => !!(m?.studioGoal?.mock || m?.studioGoal?.study || m?.studioCompose);
  const quietRun = m => !!familyRef.current || soloExercise(m);
  gameStore.localOnly = quietRun(songMeta);
  const performer = useRef(studioOwner);
  const ownerNow = useRef(studioOwner);
  ownerNow.current = studioOwner;
  const noGuide = useRef(false);
  const retest = useRef(null);
  const pauses = useRef(0);
  const signal = useRef({ uncertain: 0, digital: false });
  const checkpoint = useRef(null);
  useEffect(() => {
    if (performer.current !== studioOwner && songOpen) exitSong();
  }, [studioOwner]);
  function meterOf(meta) {
    const beatsPerBar = beatsPerBarOf(meta);
    return { beatsPerBar, pickup: pickupBeatsOf(meta.seq || [], beatsPerBar), bpm: meta.bpm };
  }
  function canSave(meta) {
    return !!(meta?.id && !meta.intro && !quietRun(meta) && !songSetlistRef.current && !pvpRacingRef.current &&
      performer.current && performer.current === ownerNow.current);
  }
  // Save only after an actual hit. HUD writes once per two-bar phrase,
  // including when the page vanishes between the last note and Pause.
  function savePhrase() {
    const m = songMetaRef.current, dr = drillRef.current;
    if (!songRunRef.current || songFinishedRef.current || !songHitsRef.current ||
        (dr && dr.recovery?.stage !== "resume") || !canSave(m)) return;
    const hand = songDataRef.current.hand, tempo = songTempoRef.current;
    const now = (pausedRef.current?.at ?? songNow()) - SONG_LEAD;
    const bar = noteBar({ beat: Math.max(0, now) * m.bpm / 60 }, meterOf(m));
    const first = bar - ((bar - 1) % 2);
    if (checkpoint.current === first) return;
    checkpoint.current = first;
    saveStudioPlay(performer.current, { songId: m.id, hand, tempo, bar: first, status: "paused",
      scope: "section", waiting: !!practiceRef.current, blind: noGuide.current });
  }
  function chooseSong(meta, opts = null) {
    const direct = !!opts?.studio;
    if (direct && (!meta?.seq?.length || !songPlayable(meta, level, plan))) return false;
    const saved = direct && !opts.fresh ? readStudioPlay(studioOwner) : null;
    const bookmark = saved && saved.songId === meta.id ? saved : null;
    const hand = direct ? (bookmark?.hand || (["left","right","both"].includes(opts.hand) ? opts.hand : "right")) : playAlongHand;
    const tempo = bookmark?.tempo || (TEMPO_STEPS.includes(opts?.tempo) ? opts.tempo : 1);
    const data = expandSong(meta, hand);
    if (direct && (!data.total || (guestStart && !guestStart("song")))) return false;
    const handoff = opts?.battleNext && familyRef.current?.phase === "p2" && songGuestCountedRef.current;
    songGuestCountedRef.current = direct || handoff ? songIdOf(meta) : "";
    performer.current = studioOwner;
    clearSongPreview();
    songDataRef.current = data;
    songMetaRef.current = meta;
    setSongMeta(meta); try { prefetchGhost(songIdOf(meta), 1); refreshWeekly(); } catch (e) {}
    try { preloadPianoSamples(); if (meta && songAccompRef.current === "track") { const a = bandArr(meta); preloadBandSamples(getAC(), a.style, a.mood); } } catch (e) {}   // the grand's samples and the real instruments for this style, fetched while the ready screen is up (the string section first). A voice whose set is late plays its synthesised voice; a STRING part rests and comes in on a bar line once its recording is there (play-along-band.ts, 2026-12-12)
    setSongResult(null); setSongTigaTip(null);
    setSongAnalysis(null);
    setDrillPlan(null); drillPlanRef.current = null; setDrillCleared([]);
    setSongPhase("ready");
    setSongSrc(null);
    setSongCountdown(null);
    setSongPause(null);
    setSongOpen(true);
    // the first-song intro is offered once per device, before a real song
    if (!direct && !quietRun(meta) && !(opts && opts.noIntro) && !meta.intro && lsGet("tg_pa_intro", "") !== "1") setSongIntro({ next: meta, playing: false });
    getAC(); // unlock audio within the tap gesture
    if (direct) {
      setSongIntro(null);
      setPlayAlongHand(hand); playAlongHandRef.current = hand;
      setSongTempo(tempo); songTempoStateRef.current = tempo;
      setSongAutoLoop(false); songAutoLoopRef.current = false;
      if (bookmark && bookmark.status !== "complete" && !quietRun(meta)) {
        const r = initialRecovery(bookmark.bar, tempo, bookmark.status === "weak" ? bookmark.spot : undefined);
        if (recoveryWindow(r, data.notes, meterOf(meta))) {
          startDrill({ recovery: r, waiting: !!bookmark.waiting, blind: !!bookmark.blind });
          return true;
        }
      }
      startSongPlay();
    }
    return true;
  }
  function startIntro() {
    const next = (songIntro && songIntro.next) || songMetaRef.current;
    introNextRef.current = next;
    songDataRef.current = expandSong(INTRO_SONG, "right");
    songMetaRef.current = INTRO_SONG;
    setSongMeta(INTRO_SONG);
    setSongIntro({ next, playing: true });
    startSongPlay();
  }
  function skipIntro() { lsSet("tg_pa_intro", "1"); setSongIntro(null); }
  function finishIntro() {
    lsSet("tg_pa_intro", "1");
    const next = introNextRef.current;
    introNextRef.current = null;
    setSongIntro(null);
    if (next) {
      chooseSong(next, { noIntro: true });
      announce(lang === "th" ? "เก่งมาก! ต่อด้วยเพลงจริงเลย" : lang === "zh" ? "太棒了！来弹真的歌吧" : xl(lang, "Nice! Now the real song"));
    } else exitSong();
  }
  // Setlist / Concert mode — queue up 2-5 songs and land on the first one's
  // normal "ready" screen (the learner still taps Start themselves, same as
  // any other song); finishSong() takes over chaining into the rest once
  // playing actually begins.
  function startSetlist(songs) {
    if (!songs || songs.length < 2) return;
    songSetlistRef.current = songs;
    songSetlistIdxRef.current = 0;
    songSetlistLogRef.current = [];
    setSongSetlistPos({ idx: 0, total: songs.length });
    chooseSong(songs[0]);
  }
  function previewSong() {
    const data = songDataRef.current;
    if (!data) return;
    getAC();
    clearSongPreview();
    const tempo = songTempo || 1;
    for (const n of data.notes) {
      const id = setTimeout(() => playPianoNote(n.note, Math.min(0.6, n.durSec)), (n.t / tempo) * 1000);
      songPreviewRef.current.push(id);
    }
  }
  const songKey = () => "tg_best_" + songIdOf(songMetaRef.current);
  function loadBest() { try { return +(localStorage.getItem(songKey()) || 0); } catch (e) { return 0; } }

  /* ── usage rows (usage_events, kind "pa") ──
     One row per event, the fields joined by ":" in item_id the way the rest
     of the app logs (e.g. "spot:start"); play time rides duration_ms. No
     table change is needed. A practice section and the intro are not runs. */
  function logPa(item, ms = null) { try { logUsage("pa", item, ms); } catch (e) {} }
  function runCtx(meta) {
    if (practiceRef.current) return "practice";
    if (pvpRacingRef.current) return "duel";
    if (songSetlistRef.current) return "concert";
    const d = readDailyState();
    return d.id && meta && d.id === meta.id ? "daily" : "free";
  }
  function logRunStart() {
    const rm = runMetaRef.current;
    if (!rm || rm.intro) return;
    const le = lastEndRef.current;
    if (le && performance.now() - le.at < 60000) logPa(`again:${rm.id}:${le.id === rm.id ? "same" : "new"}:${rm.via || "other"}`);
    lastEndRef.current = null;
    const st = gameStore.get().songSrc && gameStore.get().songSrc.type;
    const src = st === "mic" || st === "midi" ? st : "tap"; // no mic/MIDI → the on-screen keys
    logPa(`start:${rm.id}:${rm.ctx}:${songKindRef.current ? "kind" : "std"}:${playAlongHandRef.current}:${Math.round((songTempoRef.current || 1) * 100)}:${src}${sheetOn() ? ":sheet" : ""}`);
  }
  function logFps() {
    const fs = frameStatRef.current;
    if (!fs.n || !fs.t0 || !fs.last) return;
    const secs = fs.active / 1000; // time actually drawing: a pause is not slow frames
    if (secs < 3) return;
    logPa(`fps:${Math.round(fs.n / secs)}:${fs.long}:x${GFX_TIERS[gfxRef.current.tier]}`);
  }
  function logRunQuit() {
    const rm = runMetaRef.current;
    if (!rm || rm.intro || !songRunRef.current || songFinishedRef.current || drillRef.current) return;
    const total = songTotalRef.current || 1, done = songHitsRef.current + songMissRef.current;
    logPa(`quit:${rm.id}:${Math.round(done / total * 100)}`, performance.now() - rm.startedAt);
    logFps();
    gfxRunEnd();
    runMetaRef.current = null;
  }

  function resetRunCounters() {
    signal.current = { uncertain: 0, digital: false };
    lastSrcRef.current = "tap";
    tappedRef.current = false; songRecentRef.current = 1;
    songHitsRef.current = 0; songMissRef.current = 0; songPerfectsRef.current = 0;
    songGradesRef.current = { perfect: 0, great: 0, good: 0, wrong: 0, mash: 0 };
    pressTimesRef.current = [];
    calibSamplesRef.current = { tap: [], mic: [], midi: [] };
    songTimingRef.current = { ok: 0, miss: 0 }; songVelsRef.current = [];
    wrongLogRef.current = [];
    staffBaseRef.current = null; staffSigRef.current = "";
  }
  // Calibration is measured in wall seconds, while the score runs at the selected tempo.
  function scoreDelay(src) { return (calibRef.current[src] || 0) * (songTempoRef.current || 1); }
  async function ensureListeners() {
    if (listenersOnRef.current) return;
    listenersOnRef.current = true;
    stopPracticeListeners(); // release any mic/MIDI another mode left open — never stack listeners
    const onDetect = (d) => {
      if (!d.poly) return songInputRef.current(d);
      chordPendingUntil.current = 0;
      // Do not let an octave ghost steal the next melody note, or charge
      // the learner for a pitch supported by just one snapshot.
      for (const note of d.notes) {
        songInputRef.current({ ...d, note, uncertain: d.weak.includes(note) });
      }
    };
    const midiOk = await startMidiListener(onDetect, () => setSongSrc({ type: "midi" }));
    if (!midiOk) await startMicListener(onDetect, () => setSongSrc({ type: "mic" }), () => setSongSrc({ type: "error" }), {
      chordDue() {
        if (pausedRef.current || !songRunRef.current) return false;
        const at = songNow() - SONG_LEAD - scoreDelay("mic");
        if (!chordNear(songNotesRef.current, at, receiveWindow(songKindRef.current, "mic"))) return false;
        chordPendingUntil.current = performance.now() + 320;
        return true;
      }
    });
  }
  function stopListeners() { stopPracticeListeners(); listenersOnRef.current = false; setMicSafe(false); }
  function startLoops() {
    cancelAnimationFrame(songRafRef.current);
    songRafRef.current = requestAnimationFrame(() => songLoopRef.current());
    clearInterval(songHudTimerRef.current);
    songHudTimerRef.current = setInterval(() => hudTick(), 120);
    clearInterval(bandTimerRef.current);
    bandTimerRef.current = setInterval(() => { if (songRunRef.current && !pausedRef.current) bandPump(songNow()); }, 60);
  }
  /* ── the band ──
     The band gets the player's own notes as well as the chords (plan 23 §11):
     where the tune is sounding, its voices stay out of that octave and fill the
     gaps instead. Read from meta.seq, not from expandSong's notes, because the
     left-hand and two-hand modes put a different set of notes there. */
  function melodyForBand(meta) {
    const out = [];
    let beat = 0;
    for (const [note, dur] of (meta && meta.seq) || []) {
      if (note !== "R") {
        const m = /^([A-G][#b]?)(-?\d+)$/.exec(note);
        const pc = m ? _PCI[m[1].toUpperCase()] : null;
        if (pc != null) out.push({ beat, dur, midi: (parseInt(m[2], 10) + 1) * 12 + pc });
      }
      beat += dur;
    }
    return out;
  }
  /* 2026-12-10 · what the band plays this song as: its mood (play-along-mood.ts: valence, arousal, a named character and the devices for
     it, read from the song's own notes) and its style. A song with no genre of its own (one the player wrote) takes the style its mood
     names, so every song gets an arrangement; a song whose mood cannot be read plays the band as it was. */
  function bandArr(meta) {
    let read = null;
    /* 2026-12-11 review · two cases play no mood: a generated drill (scales, chords: "with the beat" is the point, and a minor scale is
       not a sad song), and a dark character that rests on thin evidence (mood.sure false: the key detector reads some cheerful tunes
       as minor, and a band without its drums on "Oh! Susanna" is the worse mistake). 2026-12-12 review · both still get a STYLED band
       (bandStyleOf in play-along-band.ts): the plain band they used to get has a sawtooth string pad. */
    try { if (meta && meta.seq && meta.bpm && !meta.drill) read = songMood(meta, { bpb: beatsPerBarOf(meta), genre: SONG_GENRES[meta.id] || meta.sty || "", key: detectSongKey(meta) }); } catch (e) { read = null; }
    const mood = read && read.sure === false ? null : read;
    return { mood, style: bandStyleOf((meta && (SONG_GENRES[meta.id] || meta.sty)) || "", read, !!(meta && meta.drill)) };
  }
  function makeBand(meta, data) {
    if (bandRef.current) bandRef.current.cut();
    bandRef.current = null;
    if (!meta || !meta.bpm || !data) return;
    const spb = 60 / meta.bpm;
    const { style, mood } = bandArr(meta);
    bandRef.current = createBand({
      mood,
      bars: songChordBars(meta, pickupRef.current, { split: true, primary: true, ...bandChordOpts(style, mood) }),   // (a styled band's chords may carry a seventh, a calm dark song changes chord once a bar; the left-hand part never asks for either)
      beatsPerBar: beatsPerBarOf(meta), pickup: pickupRef.current, spb, lead: SONG_LEAD,
      endBeat: (data.dur || 0) / spb, hand: playAlongHandRef.current, level: songAccompRef.current === "track" ? songBandRef.current : 0,
      bpm: meta.bpm, style, mel: melodyForBand(meta),
    });
  }
  // ring: the song ended by itself, so its last chord fades out instead of being cut
  function stopBand(ring = false) {
    clearInterval(bandTimerRef.current); bandTimerRef.current = null;
    if (bandRef.current) { if (ring) bandRef.current.ringOut(1.8); else bandRef.current.cut(); }
  }
  /* Who the band plays for right now: while the mic listens, a player who has
     not tapped the screen (their presses come from the mic, or none yet — the
     mic cannot tell a pianist from a tapper before the first press) is taken
     for a pianist and gets soft drums only, and the game's own sounds switch
     to their mic-safe voice (music-engine setMicSafe); a player tapping the
     screen gets the full band, its notes kept out of the mic's hearing (see
     play-along-band.ts) and the mic itself put aside (see handleSongInput). */
  function bandPump(songTime) {
    const b = bandRef.current;
    if (!b || pausedRef.current) return;
    const src = gameStore.get().songSrc;
    const micOpen = !!(src && src.type === "mic");
    const onPiano = micOpen && !(lastSrcRef.current === "tap" && tappedRef.current);
    setMicSafe(onPiano);
    b.setState({ combo: songComboRef.current, fever: !!songFeverRef.current, mega: !!songFeverRef.current && songComboRef.current >= megaAt(songTotalRef.current), pitched: !onPiano, soft: onPiano, micOpen, recent: songRecentRef.current });
    const tempo = songTempoRef.current || 1, clock = songStartClockRef.current;
    const pr = practiceRef.current;
    if (pr) {
      /* practice: no groove (the song's clock stops at every note that is not played yet). The band holds the chord of the bar
         the player is in: struck on each bar line the song reaches (booked a moment ahead, so it lands on the beat when the
         player keeps moving) and again about once a bar while the song stands still. band.vamp() plays nothing for a
         pianist on the microphone. */
      const meta = songMetaRef.current;
      if (!meta || !meta.bpm || songTime < SONG_LEAD - 0.02 || songTime > songLastTimeRef.current + SONG_LEAD) return;
      const spb = 60 / meta.bpm, bpb = beatsPerBarOf(meta), pk = pickupRef.current;
      const beat = Math.max(0, (songTime - SONG_LEAD) / spb), bar = Math.floor((beat - pk) / bpb + 1e-6);
      const ac = getAC(), barSec = bpb * spb / tempo, waiting = !!pr.waitSince;
      const nextLine = (bar + 1) * bpb + pk, toLine = (nextLine - beat) * spb / tempo;   // seconds to the next bar line at this speed
      let strike = null;
      if (pr.vBar == null || bar > pr.vBar) strike = { bar, beat: Math.max(0, beat), when: ac.currentTime + 0.02, hold: false };
      else if (!waiting && toLine < 0.12 && pr.vBar < bar + 1) strike = { bar: bar + 1, beat: nextLine, when: ac.currentTime + Math.max(0.02, toLine), hold: false };
      else if (waiting && ac.currentTime - (pr.vAt || 0) >= Math.max(1.6, barSec)) strike = { bar, beat: Math.max(0, beat), when: ac.currentTime + 0.02, hold: true };
      if (strike) {
        pr.vBar = strike.bar; pr.vAt = strike.when;
        if (b.vamp(strike.beat, strike.when, Math.max(1.6, barSec) * 1.05)) { pr.vamps = (pr.vamps || 0) + 1; if (strike.hold) pr.holds = (pr.holds || 0) + 1; }
      }
      return;
    }
    const dr = drillRef.current;
    b.pump(songTime, st => clock + st / tempo, tempo, dr ? (dr.firstHit || 0) : 0);
  }
  // continueSetlist=true skips the score/combo/max-combo reset — called by
  // finishSong() when chaining into the next song of a concert, so a combo
  // built across the boundary survives instead of snapping back to 0.
  async function startSongPlay(continueSetlist = false, opts: any = {}) {
    const data = songDataRef.current;
    if (!data) return;
    const meta = songMetaRef.current;
    if (guestStart && !continueSetlist && !(meta && meta.intro) && songGuestCountedRef.current !== songIdOf(meta)) { if (!guestStart("song")) return; songGuestCountedRef.current = songIdOf(meta); }
    performer.current = ownerNow.current;
    noGuide.current = !!(opts?.blind || meta?.studioGoal?.mock);
    retest.current = opts?.retest || null;
    pauses.current = 0; checkpoint.current = null;
    const practice = !quietRun(meta) && !!(opts && opts.practice) && !continueSetlist && !(meta && meta.intro);
    practiceRef.current = practice ? { waitSince: 0, hinted: false } : null;
    // the keyboard for this run, fitted to the song's own notes: the keys (PaPiano) and the frame read this one value
    setSongRange(data.range || defaultKeyRange(playAlongHandRef.current));
    setSongWaitKeys(null); setSongMissKey(null); setSongWrongKey(null); songKeyFlashRef.current = null; nextSeenRef.current = { r: null, l: null };
    setSongPractice(practice);
    if (!(meta && meta.intro)) {
      try { trackEvent("lesson_start", { kind: practice ? "song_practice" : "song", guest: !!isGuest }); } catch (e) {}
    }
    clearTimeout(resumeTRef.current); pausedRef.current = null; setSongPause(null);
    drillRef.current = null; setDrillHud(null); setDrillActive(false);
    setSongBest(loadBest());
    songSamplesRef.current = [];
    try { songGhostDataRef.current = JSON.parse(localStorage.getItem("tg_ghost_" + songIdOf(meta)) || "null"); } catch (e) { songGhostDataRef.current = null; }
    if (!songGhostDataRef.current) songGhostDataRef.current = ghostFor(songIdOf(meta));   // nobody's run of your own yet: race another player's best
    setSongGhost(null);
    clearSongPreview();
    for (const n of data.notes) { n.hit = false; n.missed = false; n.skip = false; }
    chordPendingUntil.current = 0;
    songNotesRef.current = data.notes;
    songLanesRef.current = data.lanes;
    songTotalRef.current = data.total;
    songLastTimeRef.current = data.lastT;
    if (!continueSetlist) { songScoreRef.current = 0; songComboRef.current = 0; songMaxComboRef.current = 0; }
    resetRunCounters();
    songFeverRef.current = false; setSongFever(false); setSongAnnounce(null);
    songLaneFlashRef.current = {}; songCountdownRef.current = null; songFinishedRef.current = false;
    // Boss: HP from the note count (play-along-judge bossHp), armed every run
    // except the intro. The bar reads the store, so it moves on every hit.
    bossOnRef.current = !(meta && meta.intro) && !practice && !quietRun(meta);
    bossHpRef.current = bossHpOf(songTotalRef.current || data.total || 0);
    bossMaxRef.current = Math.max(1, bossHpRef.current);
    setBossHp(bossHpRef.current); setBossFx(null);
    bossVerdictRef.current = null; setBossVerdict(null);   // plan 2.4: fresh boss = fresh verdict
    setBossMax(bossMaxRef.current);
    setBossOn(bossOnRef.current);
    kDroppedRef.current = {};
    songRocketsRef.current = []; songBlastsRef.current = []; fxListRef.current = [];
    if (!songStarsRef.current.length) songStarsRef.current = Array.from({ length: 50 }, () => ({ fx: Math.random(), fy: Math.random(), r: 0.4 + Math.random() * 1.3, tw: Math.random() * Math.PI * 2 }));
    songDebounceRef.current = {}; songEchoRef.current = {};
    songTempoRef.current = (meta && meta.intro) ? 1 : (songTempoStateRef.current || 1);
    pickupRef.current = meta ? pickupBeatsOf(meta.seq || [], beatsPerBarOf(meta)) : 0;
    setSongHud({ score: continueSetlist ? songScoreRef.current : 0, combo: continueSetlist ? songComboRef.current : 0, acc: 100, progress: 0 });
    setSongResult(null); setSongTigaTip(null);
    setSongAnalysis(null);
    setSongCountdown(null);
    setSongSrc(null);
    setSongPhase("playing");
    getAC();
    songStartClockRef.current = getAC().currentTime;
    metroBeatRef.current = null;
    clickLogRef.current = [];
    frameStatRef.current = { n: 0, t0: 0, last: 0, long: 0, active: 0 };
    songRunRef.current = true;
    runMetaRef.current = { id: songIdOf(meta), startedAt: performance.now(), ctx: runCtx(meta), via: againViaRef.current, intro: !!(meta && meta.intro) };
    againViaRef.current = null;
    // The band (play-along-band.ts) plays along on the audio clock; it
    // replaces the old chord loop that ran on setTimeout and drifted.
    // The band comes to a practice run too: it cannot keep a groove over a clock that stops, so it only holds a soft chord
    // while the song waits (bandPump -> band.vamp), instead of the dead silence practice mode used to have.
    makeBand(meta, data);
    // the first count-in click belongs to the very first instant of the run: book it here, not on the first frame (which
    // comes after the screen has been drawn, often more than the 30 ms a click may be late, so that click used to be dropped)
    try { scheduleClicks(0); } catch (e) {}
    // The song starts now; the mic and MIDI join when they are ready. They
    // used to be awaited first, so a permission prompt the player had not
    // answered (Chrome asks before Web MIDI now) held the whole song back.
    startLoops();
    await Promise.race([ensureListeners(), new Promise(r => setTimeout(r, 1500))]);
    logRunStart();
  }
  /* Straight into another run of the same song — the result screen's main
     button. The whole point of a short song is "one more go" in one tap. */
  function playAgain() {
    if (!songDataRef.current) return;
    againViaRef.current = "retry";
    songDataRef.current = expandSong(songMetaRef.current, playAlongHandRef.current);
    startSongPlay();
  }
  function nextSongFor(meta) { return nextSongAfter(meta || songMetaRef.current, level, plan); }
  function playNext() {
    const nx = nextSongFor(songMetaRef.current);
    if (!nx) return;
    againViaRef.current = "next";
    lastEndRef.current = lastEndRef.current || null;
    chooseSong(nx, { noIntro: true });
  }
  /* The second way a run could hang: the song's clock IS the audio clock, and
     a phone can stop it. A suspended AudioContext — an audio-focus loss, a
     call, a browser reclaiming the device, a live mic session — freezes
     currentTime, and then no comparison of songTime against the song's end
     can ever come true, so the watchdog above would sit there politely
     comparing a number that never moves. So the ending also carries a
     wall-clock deadline: a run that has been going longer than its own length
     plus a wide margin is finished whether or not the audio clock moved.
     Practice is exempt on purpose — there the clock is *meant* to stop and
     wait for the player between notes. */
  function runOverByWallClock() {
    const rm = runMetaRef.current;
    if (!rm || rm.intro || practiceRef.current) return false;
    const tempo = songTempoRef.current || 1;
    const songSec = (songLastTimeRef.current + SONG_LEAD + 1.0) / tempo;
    if (!isFinite(songSec) || songSec <= 0) return false;
    return (performance.now() - rm.startedAt) / 1000 > songSec + songSec * 0.5 + 10;
  }
  /* The next key per hand, to the keyboard: the lit key(s), their finger numbers, whose hand the first one is (its colour) and
     the hand picture. hudTick calls it every 120 ms; the frame calls it the moment the next note changes, so the lit key is
     never a tick late (it used to trail a fast passage by up to 120 ms). The store ignores a value that did not change. */
  function publishNextKeys(nextByHand) {
    if (noGuide.current) nextByHand = {};
    const primaryNext = nextByHand.right || nextByHand.left || null;
    const secondaryNext = (nextByHand.right && nextByHand.left) ? nextByHand.left : null;
    // the next key is lit in both views — the sheet view draws it neon blue and runs a light to it (PaPiano; owner, 2026-10-01).
    // Finger numbers show in both views now, under the keys and on the staff (owner, 2026-10-12).
    setSongNextLit(primaryNext ? primaryNext.note : null);
    setSongNextLit2(secondaryNext ? secondaryNext.note : null);
    setSongNextHand(primaryNext && primaryNext.hand === "left" ? "left" : "right");
    const prevFm = gameStore.get().songFingerMap;
    const fm = {};
    if (primaryNext) fm[primaryNext.note] = primaryNext.finger;
    if (secondaryNext) fm[secondaryNext.note] = secondaryNext.finger;
    const fmSame = Object.keys(fm).length === Object.keys(prevFm).length && Object.keys(fm).every(k => prevFm[k] === fm[k]);
    if (!fmSame) setSongFingerMap(fm);
    // which finger each hand is on now, for the hand drawing in the corner of the stage (right, left, or both together)
    const hf = { right: nextByHand.right && nextByHand.right.finger != null ? nextByHand.right.finger : null, left: nextByHand.left && nextByHand.left.finger != null ? nextByHand.left.finger : null };
    const ph = gameStore.get().songHandFingers || {};
    if (ph.right !== hf.right || ph.left !== hf.left) setSongHandFingers(hf);
  }
  /* A note went by unplayed: its key shows a brief red (never more than about three a second). */
  function missKey(note, now) {
    const m = missKeyRef.current;
    if (now - m.at < 340) return;
    m.at = now;
    setSongMissKey({ note, id: now });
    clearTimeout(m.t); m.t = setTimeout(() => setSongMissKey(null), 330);
  }
  /* The red flicker for a key that was not the note, on the lane of the EXACT key pressed (it used to pick the first lane of
     the same pitch class, which in a two-hand song can be another octave); a key with no lane of its own flashes over the
     key itself. Returns the lane the "wrong" word rises from: its own, else the nearest one of its pitch class. */
  function strayFlash(note, now) {
    { // the key itself turns red for a moment: "this is the key I heard, and it was not the note" (at most about 3 a second)
      const wk = wrongKeyRef.current;
      if (now - wk.at >= 340) { wk.at = now; setSongWrongKey({ note, id: now }); clearTimeout(wk.t); wk.t = setTimeout(() => setSongWrongKey(null), 420); }
    }
    const lanes = songLanesRef.current;
    let lane = lanes.indexOf(note);
    if (lane >= 0) { songLaneFlashRef.current[lane] = { ok: false, until: now + 150 }; return lane; }
    songKeyFlashRef.current = { note, until: now + 150 };
    const pc = pcOf(note), m = noteToMidi(note);
    let bd = 1e9;
    for (let i = 0; i < lanes.length; i++) {
      if (pcOf(lanes[i]) !== pc) continue;
      const dd = Math.abs(noteToMidi(lanes[i]) - m);
      if (dd < bd) { bd = dd; lane = i; }
    }
    return lane;
  }
  function hudTick() {
    if (pausedRef.current) return;
    savePhrase();
    const drill = drillRef.current;
    if (drill && !drill.waiting && songNow() > drill.end + SONG_LEAD + receiveWindow(true, "mic") + 0.3) {
      endDrillPass();
      return;
    }
    // The watchdog for the result screen. The frame loop above owns the
    // drawing; this owns the ending. hudTick runs on its own 120 ms interval,
    // so a run whose frames stopped (a throw, a throttled or dropped rAF
    // chain) still finishes and still shows the assessment instead of leaving
    // the player on a stage that stopped moving. finishSong is idempotent
    // (songFinishedRef), so finishing twice is harmless.
    if (songRunEnded(songNow())) { songFinishRef.current(); return; }
    if (songRunRef.current && !songFinishedRef.current && !drillRef.current && !pausedRef.current && runOverByWallClock()) { songFinishRef.current(); return; }
    const meta = songMetaRef.current;
    const total = songTotalRef.current || 1;
    const done = songHitsRef.current + songMissRef.current;
    const g = songGradesRef.current;
    const earned = g.perfect * WEIGHT.perfect + g.great * WEIGHT.great + g.good * WEIGHT.good;
    const cost = ((songKindRef.current ? 0 : g.wrong) + g.mash) * 0.5;
    setSongHud({
      score: songScoreRef.current,
      combo: songComboRef.current,
      acc: done > 0 ? accuracyOf({ ...g, total: done, kind: songKindRef.current }) : 100,   // one formula for the live HUD and the result
      progress: Math.round(done / total * 100),
    });
    // guide: light the next-due note on the in-game piano — both hands' next
    // note when two are simultaneously in play — and feed a sliding window
    // to the reading staff so the learner can see where they are, not just
    // what's next. In two-hand mode BOTH voices go to the staff, which
    // draws them as a real grand staff (melody in treble, accompaniment in
    // bass) rather than the single treble line it used to be limited to.
    const allNotes = songNotesRef.current;
    const nextByHand = {};
    for (const n of allNotes) {
      if (n.hit || n.missed || n.skip) continue;
      const h = n.hand === "left" ? "left" : "right";
      if (!nextByHand[h]) nextByHand[h] = n;
      if (nextByHand.right && nextByHand.left) break;
    }
    const sheet = sheetOn();
    publishNextKeys(nextByHand);
    // Sight-reading window, measured in BEATS rather than in note count:
    // one bar already played + four bars ahead. A fixed beat span is what
    // lets the staff space notes by their real rhythmic position (and keeps
    // both staves of a grand staff aligned on the beat) instead of spacing
    // them evenly by array index, which made every rhythm look identical.
    const beatsPerBar = beatsPerBarOf(meta);
    /* the sheet view draws the notation larger (see .pl-sheet), so it shows fewer bars: a bar behind the playhead and two
       ahead on a phone, more where the screen is wider */
    const spanBeats = beatsPerBar * (!sheet ? 5 : window.innerWidth >= 900 ? 5 : window.innerWidth >= 640 ? 4 : 3);
    // "Where we are" is read off the SAME CLOCK the falling notes are drawn
    // from: a meteor is at the hit line when songTime === note.t + SONG_LEAD,
    // so the moment being played is (songTime - SONG_LEAD), in beats.
    const spb = 60 / ((meta && meta.bpm) || 90);
    const nowSec = songNow() - SONG_LEAD;
    const nowBeat = Math.max(0, nowSec / spb);
    /* The staff scrolls smoothly: it slides every frame on its own (see
       staffClock and PlayAlongStaff), so the glyphs are laid out against a
       BASE beat that moves only every half bar, and the window is drawn one
       bar wider than what shows so the slide never uncovers an empty edge.
       It used to be redrawn ten times a second at a new position — a
       stepping staff and a full SVG repaint each time. */
    const liveStart = Math.max(0, nowBeat - beatsPerBar);
    let base = staffBaseRef.current;
    if (base == null || liveStart - base > beatsPerBar / 2 || liveStart < base - 0.01) base = staffBaseRef.current = liveStart;
    const winStartBeat = base;
    const winEndBeat = winStartBeat + spanBeats + beatsPerBar;
    // the note being played right now = the one whose span contains the
    // clock, else the next one due
    const melody = allNotes.filter(n => n.hand !== "left");
    const lead = (melody.length ? melody : allNotes);
    const curNote = lead.find(n => nowBeat >= n.beat - 0.001 && nowBeat < n.beat + (n.durBeats || 1) - 0.001)
      || lead.find(n => n.beat >= nowBeat - 0.001) || null;
    // The staff draws ENGRAVED glyphs (bar-split, tied, rests filled in —
    // see buildNotation), not the raw played notes; srcIdx links a drawn
    // head back to the note being graded.
    const notation = (songDataRef.current && songDataRef.current.notation) || null;
    const stateOf = (g2, voice) => {
      if (g2.kind === "rest" || g2.srcIdx == null) return "future";
      const src = voice[g2.srcIdx];
      if (!src) return "future";
      if (src.hit || src.missed) return sheet ? (src.hit ? "hit" : "miss") : "past";      // the sheet view keeps the verdict on the page
      return src === curNote ? "current" : "future";
    };
    const inWin = g2 => (g2.srcIdx == null || !allNotes[g2.srcIdx]?.skip) && g2.beat >= winStartBeat - 0.001 && g2.beat <= winEndBeat + 0.001;
    const staffList = [];
    if (notation) {
      // the finger number rides on each head (owner, 2026-10-12: finger numbers on the staff AND under the keys, in both views)
      const fingerOf = (g2) => { if (noGuide.current) return null; const src = g2.srcIdx != null ? allNotes[g2.srcIdx] : null; return src && src.finger != null ? src.finger : null; };
      for (const g2 of notation.right) if (inWin(g2)) staffList.push({ ...g2, hand: "right", state: stateOf(g2, allNotes), finger: fingerOf(g2) });
      for (const g2 of notation.left) if (inWin(g2)) staffList.push({ ...g2, hand: "left", state: stateOf(g2, allNotes), finger: fingerOf(g2) });
    }
    // republish only when what is drawn changes: a glyph in or out, a state
    // (played / current) or a new base
    const sig = spanBeats + "|" + base.toFixed(3) + "|" + staffList.map(g2 => g2.beat + g2.hand[0] + g2.state[0]).join(",");
    if (sig !== staffSigRef.current) { staffSigRef.current = sig; setSongStaffNotes({ startBeat: winStartBeat, spanBeats, margin: beatsPerBar, list: staffList }); }
    // ghost race vs your best run
    const st = (getAC().currentTime - songStartClockRef.current) * songTempoRef.current;
    songSamplesRef.current.push({ t: +st.toFixed(2), s: songScoreRef.current });
    const gd = songGhostDataRef.current;
    if (gd && gd.length && !drillRef.current) {
      let gs = 0; for (let i = 0; i < gd.length; i++) { if (gd[i].t <= st) gs = gd[i].s; else break; }
      const diff = songScoreRef.current - gs;
      const prev = gameStore.get().songGhost;
      if (!prev || prev.diff !== diff) setSongGhost({ diff });
    }
  }
  function exitSong() {
    savePhrase();
    setBattleData(null);
    logRunQuit();
    songRunRef.current = false;
    cancelAnimationFrame(songRafRef.current);
    clearInterval(songHudTimerRef.current);
    stopBand();
    clearTimeout(resumeTRef.current); pausedRef.current = null;
    clearTimeout(songLoopRetryT.current);
    clearSongPreview();
    stopListeners();
    clearTimeout(backingTimerRef.current); backingTimerRef.current = null;
    setSongOpen(false);
    setSongPhase("ready");
    setSongResult(null); setSongTigaTip(null);
    gameStore.reset(HOT_KEYS); staffBaseRef.current = null; staffSigRef.current = "";
    songFeverRef.current = false;
    setDrillPlan(null); setDrillActive(false); setDrillCleared([]); drillRef.current = null;
    drillPlanRef.current = null;
    bossOnRef.current = false; setBossOn(false); setKShelfOpen(false);
    bossVerdictRef.current = null; setBossVerdict(null);
    clearTimeout(bossFxT.current); clearTimeout(kDropT.current);
    songSetlistRef.current = null; // leaving mid-concert ends the concert
    practiceRef.current = null; setSongPractice(false);
    setSongIntro(null); introNextRef.current = null;
  }
  /* ── Pause ──
     The song clock is the audio clock, so pausing is: remember where the
     song was, stop drawing and grading, and on resume re-anchor the clock
     there after a 3-2-1. Switching away from the app pauses too. A live
     online duel never pauses — the other player keeps going. */
  /* 2026-12-10 review · "nothing is fetched while a song is running": the sampler asks this before it starts on an instrument
     (band-samples.ts). A run that is paused, finished or left is not "running", so the pause menu and the result screen are when a set
     that was asked for mid-song (the backing track chosen while playing) comes in. Refs only: read when asked. */
  setSampleBusyProbe(() => !!songRunRef.current && !pausedRef.current && !songFinishedRef.current);
  function songNow() { return (getAC().currentTime - songStartClockRef.current) * (songTempoRef.current || 1); }
  function canPause() { return songRunRef.current && !songFinishedRef.current && !pausedRef.current && !pvpRacingRef.current; }
  function pauseSong() {
    if (!canPause()) return;
    pausedRef.current = { at: songNow() };
    pauses.current++;
    savePhrase();
    cancelAnimationFrame(songRafRef.current);
    if (bandRef.current) bandRef.current.cut(); // booked notes fall silent; resuming books afresh
    clearTimeout(resumeTRef.current);
    setSongPause({ n: 0 });
  }
  function resumeSong() {
    if (!pausedRef.current) return;
    clearTimeout(resumeTRef.current);
    let n = 3;
    setSongPause({ n });
    playClickAt(getAC().currentTime, true, 0.6);
    const tick = () => {
      n--;
      if (n > 0) { setSongPause({ n }); playClickAt(getAC().currentTime, false, 0.6); resumeTRef.current = setTimeout(tick, 700); return; }
      const p = pausedRef.current;
      if (!p) return;
      songStartClockRef.current = getAC().currentTime - p.at / (songTempoRef.current || 1);
      pausedRef.current = null;
      setSongPause(null);
      metroBeatRef.current = null;
      frameStatRef.current.last = 0;
      if (drillRef.current?.waiting) beginDrillPass();
      songRafRef.current = requestAnimationFrame(() => songLoopRef.current());
    };
    resumeTRef.current = setTimeout(tick, 700);
  }
  function restartSong() {
    clearTimeout(resumeTRef.current); pausedRef.current = null; setSongPause(null);
    if (drillRef.current) { beginDrillPass(); startLoops(); return; }
    logRunQuit();
    againViaRef.current = "restart";
    songDataRef.current = expandSong(songMetaRef.current, playAlongHandRef.current);
    startSongPlay(false, { blind: noGuide.current, retest: retest.current });
  }
  useEffect(() => {
    const onVis = () => { if (document.hidden) pauseSong(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* Where the reading staff's window starts right now, in beats — read by
     PlayAlongStaff every frame to slide itself (null: nothing is playing, so
     it holds still; paused: it holds where the song stopped). It lives on
     the store as one stable function, so the staff reaches the song clock
     without anything new passing through the app root. */
  if (!gameStore.staffClock) gameStore.staffClock = () => {
    if (!songRunRef.current) return null;
    const meta = songMetaRef.current;
    const t = pausedRef.current ? pausedRef.current.at : songNow();
    const spb = 60 / ((meta && meta.bpm) || 90);
    return Math.max(0, Math.max(0, (t - SONG_LEAD) / spb) - beatsPerBarOf(meta));
  };
  /* Test hook for the Play Along bots (scripts/verify-playalong-bots.mjs):
     only on a device where tg_pa_testhook is "1", never otherwise. It reads
     the song clock and the notes and presses keys through the same handler
     the on-screen keyboard uses — nothing a player could reach. */
  useEffect(() => {
    let on = false; try { on = localStorage.getItem("tg_pa_testhook") === "1"; } catch (e) {}
    if (!on) return;
    gemLogRef.current = [];
    (window as any).__paTest = {
      // the keyboard range of this run, and where the last frame drew each bar, in page pixels (fall-align compares it with the keys)
      range: () => { const r = gameStore.get().songRange; return r ? { ...r } : null; },
      laneX: () => { const cv = songCanvasRef.current; if (!cv) return []; const b = cv.getBoundingClientRect(); return (gemLogRef.current || []).map(g => ({ note: g.note, hand: g.hand, held: g.held, x: b.left + g.x, w: g.w, bottom: b.top + g.y, h: g.h, hitY: b.top + g.hitY, t: g.t })); },
      waitKeys: () => gameStore.get().songWaitKeys,
      practice: () => { const pr = practiceRef.current; return pr ? { waiting: !!pr.waitSince, vamps: pr.vamps || 0, holds: pr.holds || 0 } : null; },
      labels: () => gameStore.get().songLabels,
      wrongKey: () => gameStore.get().songWrongKey,
      count: () => gameStore.get().songCountdown,
      tip: (text) => { setKDrop({ id: Date.now(), note: "C4", text: String(text || "") }); clearTimeout(kDropT.current); kDropT.current = setTimeout(() => setKDrop(null), 2600); },
      lead: SONG_LEAD,
      now: () => songRunRef.current && !pausedRef.current ? (getAC().currentTime - songStartClockRef.current) * songTempoRef.current : null,
      notes: () => (songNotesRef.current || []).map(n => ({ t: n.t, note: n.note, hit: !!n.hit, missed: !!n.missed, skip: !!n.skip, hand: n.hand, finger: n.finger })),
      tempo: () => songTempoRef.current,
      press: (note, source = "tap") => songInputRef.current({ note, freq: null, source }),
      meta: () => songMetaRef.current && songMetaRef.current.id,
      paused: () => !!pausedRef.current,
      drill: () => drillRef.current ? { slowed: drillRef.current.slowed || 0, rung: drillRef.current.rung, passes: drillRef.current.passes, start: drillRef.current.start, end: drillRef.current.end } : null,
      boss: () => ({ hp: bossHpRef.current, max: bossMaxRef.current, on: bossOnRef.current }),
      ghost: () => !!songGhostDataRef.current,
      calib: () => ({ ...calibRef.current }),
      gfx: () => GFX_TIERS[gfxRef.current.tier],
      bake: () => { const n = songNebulaRef.current; return n ? { ms: n.bakeMs, fx: !!n.spr, world: n.worldMs, prebaked: !!n.prebaked, sheet: !!n.sheet, look: n.clean ? "clean" : "night", place: n.place, pal: n.clean && n.pal ? n.pal.key : null, dark: n.clean && n.pal ? !!n.pal.dark : null, bakes: n.bakes || 0, palBakes: n.palBakes || 0, key: n.key } : null; },
      look: () => songLookRef.current,
      setLook: (v) => setSongLook(v),
      view: () => ({ pref: songViewRef.current, sheet: sheetOn() }),
      setView: (v) => setSongView(v),
      gems: () => gemsDrawnRef.current,
      samples: () => ({ played: _bandSampleStats.played, by: { ..._bandSampleStats.by } }),
      band: () => bandRef.current ? { log: bandRef.current.log.slice(), state: { ...bandRef.current.state }, clock: songStartClockRef.current, tempo: songTempoRef.current, lead: SONG_LEAD, spb: 60 / ((songMetaRef.current && songMetaRef.current.bpm) || 90), audioNow: getAC().currentTime } : null,
      setSrc: (type) => setSongSrc(type ? { type } : null),
      clicks: () => clickLogRef.current.slice(),
      setBand: (v) => setSongBand(v),
      setAccomp: (v) => setSongAccomp(v),
      accomp: () => songAccompRef.current,
      micSafe: () => _micSafe,
      grades: () => ({ ...songGradesRef.current }),
      combo: () => songComboRef.current,
      // Concert Mode has no button now (owner, 2026-10-01: its banner came off the song list);
      // the engine stays and the bots start a concert through here.
      setlist: (ids) => startSetlistRef.current((ids || []).map(id => SONGS.find(x => x.id === id)).filter(Boolean)),
      songName: (id) => { const x = SONGS.find(y => y.id === id); return x ? tr(x, "en") : null; },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* ── The song's click, on the song's beat grid ──
     Beat k sits at songTime = LEAD + k·spb (beat 0 = the first note). Clicks
     are placed up to 150 ms ahead on the audio clock, so a late frame never
     makes a late click. Before the first note lands the click is the
     count-in and always plays; after it, only in metronome mode — and never
     in a practice pass, which stops and waits, so it has no beat to keep. */
  /* how many beats a run counts in: one bar, or as many beats as fit in the lead when the song is slow */
  function countInBeats(spb, bpb) { return Math.max(1, Math.min(bpb, Math.floor(SONG_LEAD / spb + 1e-6))); }
  function scheduleClicks(songTime) {
    const meta = songMetaRef.current;
    if (!meta || !meta.bpm) return;
    const dr = drillRef.current;
    const spb = 60 / meta.bpm;
    const bpb = beatsPerBarOf(meta);
    const tempo = songTempoRef.current || 1;
    let k = metroBeatRef.current;
    if (k == null) k = Math.ceil((songTime - SONG_LEAD) / spb - 1e-6);
    const countInEnd = dr ? (dr.firstHit || SONG_LEAD) : SONG_LEAD;
    const endT = dr ? dr.end + SONG_LEAD : songLastTimeRef.current + SONG_LEAD;
    for (let guard = 0; guard < 16; guard++) {
      const bt = SONG_LEAD + k * spb;
      if (bt > songTime + 0.15 * tempo) break;
      if (bt >= songTime - 0.03 && bt <= endT + 0.01) {
        const countIn = bt < countInEnd - 1e-3;
        // a run counts in ONE bar (the beats that fit in the lead, at most a bar of them); a drill's pass keeps its own clicks
        const inBar = !countIn || !!dr || Math.round((SONG_LEAD - bt) / spb) <= countInBeats(spb, bpb);
        if ((countIn && inBar) || (!countIn && songAccompRef.current === "metro" && !practiceRef.current)) {
          const accent = (((k - pickupRef.current) % bpb) + bpb) % bpb === 0;
          const when = songStartClockRef.current + bt / tempo;
          // the count-in is the band's drum sticks; the click when there is no band
          const lastCount = countIn && bt + spb >= countInEnd - 1e-3;      // the final count-in beat: the "go"
          if (!(countIn && bandRef.current && bandRef.current.stick(when, accent, lastCount))) playClickAt(when, accent, countIn ? 1 : 0.7);
          if (!countIn) playClickAt(when + (spb / 2) / tempo, false, 0.7, true);     // metronome mode: the off-beat tick, so the half-beat is felt
          const cl = clickLogRef.current;
          cl.push({ beat: k, countIn });
          if (cl.length > 200) cl.shift();
        }
      }
      k++;
    }
    metroBeatRef.current = k;
  }
  /* one frame interval into the resolution control (see GFX_TIERS) */
  const [songGfx, setSongGfxState] = useState(() => (gfxRef.current ? gfxRef.current.mode : "auto"));
  function setSongGfx(mode) {
    const g = gfxRef.current;
    g.mode = GFX_MODES[mode] != null ? mode : "auto";
    g.tier = g.mode === "auto" ? g.auto : GFX_MODES[g.mode];
    g.win = []; g.stalls = [];
    lsSet("tg_pa_gfx_mode", g.mode);
    setSongGfxState(g.mode);
  }
  function gfxSample(dt) {
    const g = gfxRef.current;
    if (g.mode !== "auto") return;          // the player chose a level in the pause screen
    if (dt > 250) { g.win = []; return; }   // a stall (app switched away, a hiccup) says nothing about the frame rate
    // three frames held past 50 ms within 2 s: step down now, don't wait for the window
    if (dt > 50) {
      const tms = performance.now();
      g.stalls = g.stalls.filter(x => tms - x < 2000); g.stalls.push(tms);
      if (g.stalls.length >= 3 && g.tier < GFX_TIERS.length - 1) {
        g.stalls = []; g.win = []; g.slow = true;
        g.tier++; g.auto = g.tier; g.smooth = 0; lsSet("tg_pa_gfx", String(g.tier)); lsSet("tg_pa_gfx_ok", "0");
        return;
      }
    }
    g.win.push(dt);
    if (g.win.length < (g.windows === 0 && g.tier === 0 ? GFX_WINDOW / 2 : GFX_WINDOW)) return;
    const w = g.win.sort((a, b) => a - b); g.win = [];
    g.windows++;
    // the slowest tenth is left out, so one hiccup on a fast phone never costs it pixels
    const kept = w.slice(0, Math.ceil(w.length * 0.9));
    const avg = kept.reduce((a, b) => a + b, 0) / kept.length;
    const med = w[w.length >> 1], p90 = w[Math.floor(w.length * 0.9)];
    const capped = med > 31 && med < 36 && p90 < 37;
    if (avg > GFX_SMOOTH_MS) g.slow = true;
    if (avg > GFX_SLOW_MS && !capped && g.tier < GFX_TIERS.length - 1) {
      g.tier = Math.min(GFX_TIERS.length - 1, g.tier + (avg > 28 ? 2 : 1)); // far behind (under ~35 fps): two steps at once
      g.auto = g.tier; g.smooth = 0; lsSet("tg_pa_gfx", String(g.tier)); lsSet("tg_pa_gfx_ok", "0");
    }
  }
  /* a finished run: three smooth ones in a row earn one step back up */
  function gfxRunEnd() {
    const g = gfxRef.current;
    if (g.mode === "auto" && g.windows >= 3) {
      if (g.slow) g.smooth = 0;
      else if (g.tier > 0 && ++g.smooth >= 3) { g.tier--; g.auto = g.tier; g.smooth = 0; lsSet("tg_pa_gfx", String(g.tier)); }
      lsSet("tg_pa_gfx_ok", String(g.smooth));
    }
    g.slow = false; g.windows = 0; g.win = [];
  }
  /* Is this run over? ONE truth, two callers.
     The frame loop asks it every frame and hudTick asks it 8 times a second,
     so the result screen no longer depends on the requestAnimationFrame chain
     being alive: before, a single frame that threw (or a chain the browser
     dropped) left a finished song sitting on the stage forever with no
     assessment — the player had to back out and start again to see their
     score. A non-finite clock or a non-finite song end is treated as "not
     over" rather than compared, because `x > NaN` is false for every x and
     would hang the run exactly the same way. */
  function songRunEnded(songTime: number): boolean {
    if (drillRef.current) return false;                                  // a section loop ends on its own pass/fail, not on the song
    if (!songRunRef.current || songFinishedRef.current || pausedRef.current) return false;
    const end = songLastTimeRef.current;
    if (!isFinite(songTime) || !isFinite(end)) return false;
    return songTime > end + SONG_LEAD + 1.0;
  }
  function songLoop() {
    if (!songRunRef.current || pausedRef.current) return;
    let keepGoing = true;
    try {
      keepGoing = songFrame();
    } catch (e) {
      /* One bad frame must not end the run. The stage keeps its last picture
         and the clock keeps running, so the song still reaches its result
         screen — the alternative was a silent, permanent freeze, because an
         exception inside a rAF callback kills the chain and nothing ever
         schedules the next frame. */
      try { logPa(`draw-error:${String((e && (e as any).message) || e).slice(0, 80)}`); } catch (e2) {}
    }
    if (keepGoing && songRunRef.current) songRafRef.current = requestAnimationFrame(() => songLoopRef.current());
  }
  /* One frame of the song. False = the run is over, do not schedule another. */
  function songFrame(): boolean {
    const cv = songCanvasRef.current;
    if (!cv) { songRafRef.current = requestAnimationFrame(() => songLoopRef.current()); return false; }
    const ac = getAC();
    let songTime = (ac.currentTime - songStartClockRef.current) * songTempoRef.current;
    const pr = practiceRef.current;
    if (pr) {
      // Practice: the song waits. When the next note reaches the line
      // unplayed, the clock is held there (its start slides forward), so the
      // notes, the staff and the keys all stand still until the right key.
      let wait = null;
      for (const n of songNotesRef.current) { if (!n.hit && !n.skip) { wait = n; break; } }
      const at = wait ? wait.t + SONG_LEAD : null;
      // every key of the chord it waits for gets a gentle pulse (the keys through the store, the hit-line in the canvas below)
      if (at != null && songTime > at) {
        if (pr.waitNote !== wait) {
          pr.waitNote = wait;
          pr.waitList = songNotesRef.current.filter(n => !n.hit && !n.skip && Math.abs(n.t - wait.t) < 0.02);
          setSongWaitKeys(pr.waitList.map(n => n.note));
        }
      } else if (pr.waitNote) { pr.waitNote = null; pr.waitList = null; setSongWaitKeys(null); }
      if (at != null && songTime > at) {
        songStartClockRef.current += (songTime - at) / (songTempoRef.current || 1);
        songTime = at;
        const tms = performance.now();
        if (!pr.waitSince) { pr.waitSince = tms; pr.hinted = false; }
        else if (!pr.hinted && tms - pr.waitSince > 3000) { pr.hinted = true; playPianoNote(wait.note, 0.5, 0.3); } // a hint: this is the note
      } else pr.waitSince = 0;
    }
    { // frame pacing for the "fps" usage row: frames, and frames held past 50 ms
      const fs = frameStatRef.current, tms = performance.now();
      if (fs.last) { const dt = tms - fs.last; fs.n++; if (dt > 50) fs.long++; if (dt < 1000) fs.active += dt; if (fs.skip > 0) fs.skip--; else gfxSample(dt); } else if (!fs.t0) fs.t0 = tms;
      fs.last = tms;
    }
    scheduleClicks(songTime);
    bandPump(songTime);
    const notes = songNotesRef.current;
    const lanes = songLanesRef.current;
    const nLane = Math.max(1, lanes.length);
    const dpr = Math.min(GFX_TIERS[gfxRef.current.tier], window.devicePixelRatio || 1);
    // Sprites (crystals, words, numbers) are drawn at the screen's own
    // density whatever the canvas step, so a step change never redraws them
    // all mid-song — drawImage scales them down for free.
    const sdpr = Math.min(2, window.devicePixelRatio || 1);
    // what the scene draws: 2 everything, 1 no drifting motes or long trails, 0 the essentials
    const fxLevel = reducedMotion() ? 0 : gfxRef.current.tier === 0 ? 2 : gfxRef.current.tier === 1 ? 1 : 0;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const now = performance.now();
    const tSec = now / 1000;
    const fever = songFeverRef.current;
    // Rotating the phone leaves the play area wide but SHORT, so meteors that
    // look well-spaced in portrait end up stacked on top of each other with
    // barely any gap between them. Halve them in landscape — same lane
    // positions, just smaller heads, so consecutive notes read as separate.
    const landscape = W > H;
    const noteScale = landscape ? 0.5 : 1;
    /* ── the backdrop: a neon city under a rune-wheel ──
       Play Along used to be deep space with meteors falling on Earth. The
       arena the robots fight in is a cyberpunk city at night with a summoning
       sigil in its sky, and the two modes are one game, so this is the same
       place seen from the street: a dark skyline, a perspective grid floor
       running up to it, and the rune-wheel hanging over the lanes. Every bit
       of it is static, so it is painted ONCE per canvas size into an
       offscreen and blitted each frame — the per-frame cost is one drawImage,
       exactly what the nebula it replaces cost. */
    const hitY = H - 8;
    const pxPerSec = hitY / SONG_LEAD;
    // Each lane's x-position is the actual key it maps to, so a falling note lands
    // directly above the piano key (and the lit key) the learner must press.
    // Map each lane to its real piano key position using noteKeyFrac.
    // The GamePiano component adjusts its octave range (baseOct) to match
    // the hand mode, so noteKeyFrac positions always align with visible keys.
    const hand = playAlongHandRef.current;
    // ONE keyboard range for the keys and the stage: the store's, set at Start from the song's own notes (PaPiano reads the same)
    const range = gameStore.get().songRange || (songDataRef.current && songDataRef.current.range) || defaultKeyRange(hand);
    const laneFrac = lanes.map(ln => keyFracIn(ln, range) || { cx: 0.5, w: 1 / 14 });
    const sheet = sheetOn();
    // what a bar carries (the player's choice): a change simply asks for other cached bitmaps, built one a frame by the warm-up below
    const labMode = gameStore.get().songLabels || "both";
    const labN = !noGuide.current && (labMode === "both" || labMode === "names");
    const labF = !noGuide.current && (labMode === "both" || labMode === "fingers");
    // the look (clean by default, night by choice) and, for the clean one, the app's colours: read once, again only after a
    // change of light / dark mode (the observer marks them stale), so a mode change re-bakes the stage once
    const clean = songLookRef.current !== "night";
    if (clean && (stagePalDirtyRef.current || !stagePalRef.current)) { stagePalRef.current = readStagePalette(cv); stagePalDirtyRef.current = false; }
    const pal = clean ? stagePalRef.current : null;
    setStageLook(clean ? "clean" : "night", pal);
    const bakeKey = `${W}|${H}|${dpr}|${hand}|${range.baseOct}+${range.octs}|${noteScale}|${lanes.join(",")}|${fxLevel >= 2 ? 1 : 0}|${sheet ? "s" : "f"}|${clean ? pal.key : "night"}`;
    const wheelX = W * 0.5, wheelY = H * 0.3, wheelR = Math.min(W * 0.42, H * 0.24);
    /* The world (sky, city, floor) is painted once per size and kept (play-along-stage.ts); a song only adds its lanes
       and hit-line to a copy of it. The ready screen has usually painted the world already, in the browser's idle
       time (the effect near the end of this hook), so Start finds it done. */
    let neb = songNebulaRef.current;
    if (!neb || neb.key !== bakeKey) {
      const bakeT0 = performance.now();
      const prebaked = !!getWorld(W, H, dpr, fxLevel >= 2);
      const world = paintWorld(W, H, dpr, fxLevel >= 2);
      rememberStageSize(hand, sheet, W, H, range.octs);
      // a lane wears its hand's colour (right cyan-blue, left orange); the octave lines help the eye find the key
      const laneHand = {}; for (const n of notes) if (laneHand[n.lane] == null) laneHand[n.lane] = n.hand;
      const laneHues = lanes.map((ln, i) => handHue(laneHand[i]));
      const octLines = []; for (let o = 1; o < range.octs; o++) octLines.push(o / range.octs);
      // the sheet view has no lanes, hit-line or receptors to add: the world itself is the stage (it is only ever read)
      const stage = sheet ? world.cv : composeStage(world, { hitY, noteScale, octLines, lanes: lanes.map((ln, i) => ({ cx: laneFrac[i].cx, w: laneFrac[i].w, hue: laneHues[i], black: ln.indexOf("#") > 0 })) });
      neb = songNebulaRef.current = { cv: stage, key: bakeKey, sheet, laneHues, warm: 0, world, win: world.win, winTop: world.winTop, hz: world.hz, wheel: world.wheel, spr: world.spr, prebaked, worldMs: world.bakeMs, bakeMs: performance.now() - bakeT0, clean, pal, laneInk: clean ? laneHues.map(h => pal.hand(h)) : null, place: clean ? -1 : stageThemeId(), bakes: ((songNebulaRef.current && songNebulaRef.current.bakes) || 0) + 1,
        // the bakes a change of colours asked for (a mode switch, the look), apart from the ones a size or graphics-tier change asks for
        palBakes: ((songNebulaRef.current && songNebulaRef.current.palBakes) || 0) + (!songNebulaRef.current || (songNebulaRef.current.clean && songNebulaRef.current.pal ? songNebulaRef.current.pal.key : "night") !== (clean ? pal.key : "night") ? 1 : 0) };
      // a bake is a long frame the player is not to blame for: keep the frame-rate
      // control from stepping the picture down over it
      frameStatRef.current.skip = 2;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(neb.cv, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // The stage keeps time with the song: beatPhase runs 0→1 through each
    // beat of the song clock (0 on the beat), downbeat on the bar's first.
    const metaNow = songMetaRef.current;
    const spbNow = 60 / ((metaNow && metaNow.bpm) || 90);
    const beatF = (songTime - SONG_LEAD) / spbNow;
    const beatPhase = beatF >= 0 ? beatF - Math.floor(beatF) : 1;
    const downbeat = beatF >= 0 && ((((Math.floor(beatF) - pickupRef.current) % beatsPerBarOf(metaNow)) + beatsPerBarOf(metaNow)) % beatsPerBarOf(metaNow)) === 0;
    const pulse = Math.pow(1 - beatPhase, 3);
    if (neb.wheel) { // the rune-wheel turns, slowly (faster in Fever)
      const sp = neb.wheel;
      ctx.save(); ctx.translate(wheelX, wheelY); ctx.rotate(tSec * (fever ? 0.22 : 0.05));
      if (!sheet) ctx.globalAlpha = fever ? 0.8 : 0.5;   // behind the lanes the wheel is scenery: it steps back with the rest of the world (the sheet view has no bars to compete with)
      ctx.drawImage(sp.cv, -sp.size / 2, -sp.size / 2, sp.size, sp.size);
      ctx.restore();
    }
    if (neb.spr) { // the core beats, an outer ring turns against the wheel, a shock-ring on the downbeat, a line of light down the floor, beams in Fever
      const mega = !!fever && songComboRef.current >= megaAt(songTotalRef.current);
      drawStageFx(ctx, { W, H, hz: neb.hz, wx: wheelX, wy: wheelY, wR: wheelR, tSec, beatF, beatPhase, pulse, downbeat, fever: !!fever, mega, calm: spbNow / (songTempoRef.current || 1) < 0.34, spr: neb.spr, world: neb.world });
    }
    // Never more than 3 flashes a second (children sensitive to flashing
    // light): past 180 bpm the windows flash on every other beat.
    const flashBeat = spbNow / (songTempoRef.current || 1) >= 0.34 || (Math.floor(Math.max(0, beatF)) % 2 === 0);
    if (neb.win && pulse > 0.02 && flashBeat) { // the city's windows flash on the beat
      ctx.globalAlpha = pulse * (downbeat ? 0.7 : 0.4);
      ctx.drawImage(neb.win, 0, neb.winTop, W, neb.win.height / dpr);
      ctx.globalAlpha = 1;
    }
    // the clean look: Fever is an accent tint along the top of the stage (stronger in MEGA Fever) and the small badge above it
    if (fever && neb.clean) {
      const mega = songComboRef.current >= megaAt(songTotalRef.current);
      ctx.globalAlpha = mega ? 1 : 0.65;
      ctx.drawImage(feverTintSprite(neb.pal.hit), 0, 0, W, Math.max(40, H * 0.28));
      ctx.globalAlpha = 1;
    }
    if (fever && !neb.clean) { ctx.fillStyle = "rgba(255,40,200,0.07)"; ctx.fillRect(0, 0, W, H); } // fever = the whole city overloads
    if (fever && fxLevel >= 2 && !neb.clean) { // Fever rain: streaks of light falling through the city
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(150,240,255,0.35)"; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k < 28; k++) {
        const rx = ((k * 0.6180339 + 0.13) % 1) * W, speed = 520 + (k % 5) * 90;
        const ry = ((tSec * speed + k * 97) % (H + 60)) - 30;
        ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 16);
      }
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }
    // data motes: drifting sparks in the two sign colours, fever = overdrive (top level only)
    const drift = fever ? 0.06 : 0.012;
    for (let si = 0; fxLevel >= 2 && !neb.clean && si < songStarsRef.current.length; si++) {
      const s = songStarsRef.current[si];
      const tw = 0.5 + 0.5 * Math.sin(tSec * 1.4 + s.tw);
      ctx.globalAlpha = 0.2 + 0.55 * tw;
      ctx.fillStyle = si % 2 ? "#6ff4ff" : "#ff7ae6";
      ctx.fillRect(s.fx * W, ((s.fy + tSec * drift * s.r) % 1) * H, s.r * 1.4, s.r * 1.4);
    }
    ctx.globalAlpha = 1;
    // Each lane brightens as its next note comes in (the last half-second),
    // and the hit-line pulses on the song's beat — brighter on the downbeat.
    // (The sheet view has neither lanes nor a hit-line.)
    if (!sheet) {
      const near = new Array(nLane).fill(0);
      for (const n of notes) {
        if (n.hit || n.missed || n.skip) continue;
        const dt = n.t + SONG_LEAD - songTime;
        if (dt > 0.55) break;
        if (dt > -0.1 && n.lane < nLane) near[n.lane] = Math.max(near[n.lane], 1 - Math.max(0, dt) / 0.55);
      }
      if (neb.clean) {
        // the clean look: a soft wash of the hand's colour up the lane, and the accent hit-line a touch firmer on the beat
        for (let i = 0; i < nLane; i++) {
          if (near[i] < 0.02) continue;
          const f = laneFrac[i], cw = f.w * W, cx = f.cx * W - cw / 2;
          ctx.globalAlpha = near[i] * (neb.pal.dark ? 0.2 : 0.14);
          ctx.drawImage(laneTintSprite(neb.laneInk[i]), cx, hitY - H * 0.3, cw, H * 0.3);
        }
        if (beatF >= 0 && pulse > 0.02) {
          ctx.globalAlpha = pulse * (downbeat ? 0.5 : 0.28);
          ctx.fillStyle = neb.pal.hit;
          ctx.fillRect(0, hitY - 2.5, W, 5);
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < nLane; i++) {
          if (near[i] < 0.02) continue;
          const f = laneFrac[i], cw = f.w * W, cx = f.cx * W - cw / 2;
          ctx.globalAlpha = near[i] * 0.5;
          ctx.drawImage(laneGlowSprite(neb.laneHues[i]), cx, hitY - H * 0.34, cw, H * 0.34);
        }
        if (beatF >= 0 && pulse > 0.02) {
          ctx.globalAlpha = pulse * (downbeat ? 0.55 : 0.3);
          ctx.fillStyle = "rgba(255,120,235,1)";
          ctx.fillRect(0, hitY - 3.5, W, 7);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
    }
    // ── the beat grid, scrolling with the notes: a line on every beat and a thicker one (three lines) on the bar, all in
    //    ONE stroked path. Behind the bars, and not in the sheet view. ──
    if (!sheet) {
      const bpb = beatsPerBarOf(metaNow), pk = pickupRef.current;
      const k0 = Math.max(0, Math.ceil((songTime - SONG_LEAD) / spbNow)), k1 = Math.floor(songTime / spbNow);
      if (k1 >= k0 && k1 - k0 < 64) {
        ctx.beginPath();
        for (let k = k0; k <= k1; k++) {
          const gy = Math.round((songTime - k * spbNow) / SONG_LEAD * hitY) + 0.5;
          ctx.moveTo(0, gy); ctx.lineTo(W, gy);
          if ((((k - pk) % bpb) + bpb) % bpb === 0) { ctx.moveTo(0, gy - 1); ctx.lineTo(W, gy - 1); ctx.moveTo(0, gy + 1); ctx.lineTo(W, gy + 1); }
        }
        ctx.strokeStyle = neb.clean ? neb.pal.grid : "rgba(200,220,255,0.2)"; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    // A note is missed once the late edge of its window has passed (the
    // window of the input the player is using, with its learned delay).
    let gemsDrawn = 0;
    const pendingChord = performance.now() < chordPendingUntil.current;
    const lateSrc = pendingChord ? "mic" : lastSrcRef.current;
    const lateEdge = receiveWindow(songKindRef.current, lateSrc) + scoreDelay(lateSrc);
    const vis = VIS; vis.length = 0;
    let nbR = null, nbL = null;                          // the next open note of each hand (the lit keys)
    for (let ni = 0; ni < notes.length; ni++) {
      const n = notes[ni];
      if (n.skip) continue; // outside the section being practised: not drawn, not graded
      const hitAt = n.t + SONG_LEAD;
      // Demonstrate on the same audio clock and with the same Pause behavior.
      // The notes animate but never go through hitNote or an input listener.
      if (drillRef.current?.recovery?.stage === "demo" && !n.hit && songTime >= hitAt) {
        n.hit = true;
        playPianoNote(n.note, Math.min(1.2, n.durSec / songTempoRef.current));
      }
      if (!pr && !pendingChord && !n.hit && !n.missed && songTime > hitAt + lateEdge) {
        n.missed = true; songComboRef.current = 0; songMissRef.current++; songRecentRef.current *= 0.75;
        if (songFeverRef.current) { songFeverRef.current = false; setSongFever(false); }
        songLaneFlashRef.current[n.lane] = { ok: false, until: now + 220 };
        missKey(n.note, now);                          // the key itself shows a brief red
        fx(() => playMiss(songKindRef.current)); if (bandRef.current) bandRef.current.miss(); flashJudge("miss", null, n.lane);
        // the melody guide: in kind mode the right note sounds, softly, so a
        // beginner hears what it should have been (playPianoNote keeps it out
        // of the mic's hearing)
        if (songKindRef.current && !noGuide.current) playPianoNote(n.note, 0.45, 0.3);
        if (bossOnRef.current && bossHpRef.current > 0) bossFlash("attack"); // the boss strikes back on every dropped note
      }
      if (!n.hit && !n.missed) { if (n.hand === "left") { if (!nbL) nbL = n; } else if (!nbR) nbR = n; }
      if (sheet) continue;                             // the sheet view draws no falling notes: the staff is the score
      if (n.hit) { if (songTime < hitAt + n.durSec) vis.push(ni); continue; }   // held: the rest of its bar is still shown
      const y = (songTime - n.t) / SONG_LEAD * hitY;   // the bar's bottom (leading) edge: on the hit-line exactly on the beat
      if (y < -4 || y - Math.max(BAR_MIN_H, n.durSec * pxPerSec) > H) continue;
      vis.push(ni);
    }
    // the lit key follows the music from the frame itself, the moment the next note changes (hudTick is the fallback)
    if (nextSeenRef.current.r !== nbR || nextSeenRef.current.l !== nbL) {
      nextSeenRef.current = { r: nbR, l: nbL };
      publishNextKeys({ right: nbR, left: nbL });
    }
    // the bar's bitmap in the run's look (the clean one carries the mode's palette in its cache key)
    const barOf = (hue, w, h, black, letter, finger, missed, dp) => neb.clean ? cleanBarSprite(hue, w, h, black, letter, finger, missed, dp, neb.pal) : barSprite(hue, w, h, black, letter, finger, missed, dp);
    /* Warm-up: a bar's bitmap is built the first time it is needed, and several new ones in one frame (a chord, the first
       screenful) would make that frame long. So during the count-in and after it the frame walks the song ahead of the
       music and builds at most ONE bitmap a frame, until every bar of this run exists. */
    if (neb.warmLab !== labMode) { neb.warmLab = labMode; neb.warm = 0; }
    if (!sheet && neb.warm < notes.length) {
      const built0 = barBuilt;
      for (let seen = 0; neb.warm < notes.length && seen < 40 && barBuilt === built0; seen++) {
        const n = notes[neb.warm++];
        if (n.skip) continue;
        const f = laneFrac[n.lane]; if (!f) continue;
        const black = n.note.indexOf("#") > 0;
        barOf(handHue(n.hand), Math.max(8, f.w * W - (black ? 1 : 3)), Math.max(BAR_MIN_H, n.durSec * pxPerSec), black, labN ? pcOf(n.note) : "", labF ? n.finger : null, false, sdpr);
      }
    }
    // The bars, far ones first so the note that is due next is never covered: one cached bitmap each.
    const gemLog = gemLogRef.current;
    if (gemLog) gemLog.length = 0;
    for (let vi = vis.length - 1; vi >= 0; vi--) {
      const n = notes[vis[vi]];
      const f = laneFrac[n.lane] || keyFracIn(n.note, range) || { cx: 0.5, w: 1 / 14 };
      const black = n.note.indexOf("#") > 0, kw = f.w * W;
      const w = Math.max(8, kw - (black ? 1 : 3));
      const y = (songTime - n.t) / SONG_LEAD * hitY;
      const h = Math.max(BAR_MIN_H, n.durSec * pxPerSec);
      const x0 = f.cx * W - w / 2, top = y - h, hue = handHue(n.hand);
      const sp = barOf(hue, w, h, black, n.missed || !labN ? "" : pcOf(n.note), n.missed || !labF ? null : n.finger, !!n.missed, sdpr);
      if (gemLog) gemLog.push({ note: n.note, hand: n.hand, held: !!n.hit, x: f.cx * W, w, y, h, hitY, t: n.t });
      if (n.hit) {
        // Held: what is left of the bar drains into the hit-line until the note's own end, with a glow on the line over
        // its key. Only a picture — the note was scored when it was pressed.
        const vh = Math.min(h, hitY - top);
        if (vh > 0.5) {
          const srcH = Math.max(1, Math.min(sp.cv.height, Math.round((sp.pad + vh) * sp.dpr)));
          ctx.drawImage(sp.cv, 0, 0, sp.cv.width, srcH, x0 - sp.pad, top - sp.pad, sp.w, sp.pad + vh);
          if (neb.clean) {
            // the clean look: the key's own colour sits on the hit-line under the note while it is held — no glow
            ctx.fillStyle = neb.pal.hand(hue);
            ctx.fillRect(f.cx * W - kw / 2 + 1, hitY - 2.5, kw - 2, 5);
          } else {
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = 0.4;
            ctx.drawImage(sp.cv, 0, 0, sp.cv.width, srcH, x0 - sp.pad, top - sp.pad, sp.w, sp.pad + vh);
            ctx.globalAlpha = 0.85;
            ctx.drawImage(keyGlowSprite(hue), f.cx * W - kw * 1.25, hitY - 17, kw * 2.5, 26);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = "source-over";
          }
        }
        continue;
      }
      ctx.drawImage(sp.cv, x0 - sp.pad, top - sp.pad, sp.w, sp.h);
      gemsDrawn++;
    }
    gemsDrawnRef.current = gemsDrawn;
    // practice: the song is waiting — a gentle pulse on the hit-line over every key of the chord it waits for (about once a second)
    if (!sheet && pr && pr.waitSince && pr.waitList) {
      const breathe = 0.5 + 0.5 * Math.sin(tSec * Math.PI * 2 * 0.9);
      if (neb.clean) {
        // the clean look: the waiting key's own colour, breathing on the hit-line and a soft wash up its lane
        for (const wn of pr.waitList) {
          if (wn.hit) continue;
          const f = laneFrac[wn.lane]; if (!f) continue;
          const kw = f.w * W, ink = neb.pal.hand(handHue(wn.hand));
          ctx.globalAlpha = (0.1 + 0.12 * breathe);
          ctx.drawImage(laneTintSprite(ink), f.cx * W - kw / 2, hitY - H * 0.22, kw, H * 0.22);
          ctx.globalAlpha = 0.55 + 0.4 * breathe;
          ctx.fillStyle = ink; ctx.fillRect(f.cx * W - kw / 2 + 1, hitY - 3, kw - 2, 6);
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.4 + 0.35 * breathe;
        for (const wn of pr.waitList) {
          if (wn.hit) continue;
          const f = laneFrac[wn.lane]; if (!f) continue;
          const kw = f.w * W;
          ctx.drawImage(keyGlowSprite(handHue(wn.hand)), f.cx * W - kw * 1.4, hitY - 22, kw * 2.8, 34);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
    }
    // ── a hit: a dart leaves the hit-line and bursts just above it. Short and small on purpose (it must never hide the next
    //    note), bigger for a Perfect than for a Good, and drawn from cached bitmaps. ──
    const liveRockets = [];
    for (const r of songRocketsRef.current) {
      const t = (now - r.t0) / r.dur, gs = r.g || 1;
      const rx = (laneFrac[r.lane] || { cx: 0.5 }).cx * W, rTop = hitY - 52 * gs;
      if (t >= 1) {
        songBlastsRef.current.push({
          x: rx, y: rTop, t0: now, dur: 300, hue: r.hue, big: r.big, g: gs, lane: r.lane, born: r.t0,
          parts: Array.from({ length: 10 }, (_, k) => ({ a: (k / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.5, sp: 34 + Math.random() * (r.big ? 60 : 40), sz: 2 + Math.random() * 2.5 })),
        });
        fx(() => playBoom(r.big)); // 💥 the payoff
        continue;
      }
      liveRockets.push(r);
      if (neb.clean) { const lw = ((laneFrac[r.lane] || { w: 1 / 14 }).w) * W; drawRipple(ctx, rx, hitY, lw, (now - r.t0) / 450, neb.pal.hand(r.hue)); continue; }
      const ry = hitY + (rTop - hitY) * t;
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(dartSprite(r.hue), rx - 16 * gs, ry - 16 * gs, 32 * gs, 64 * gs);
      ctx.globalCompositeOperation = "source-over";
    }
    songRocketsRef.current = liveRockets;
    // ── bursts: a white-hot core (one bitmap, scaled), a six-sided ring and a few embers ──
    const liveBlasts = [];
    for (const b of songBlastsRef.current) {
      const t = (now - b.t0) / b.dur;
      if (t >= 1) continue;
      liveBlasts.push(b);
      if (neb.clean) { const lw = ((laneFrac[b.lane] || { w: 1 / 14 }).w) * W; drawRipple(ctx, b.x, hitY, lw, (now - (b.born || b.t0 - 150)) / 450, neb.pal.hand(b.hue)); continue; }
      const fade = 1 - t, gs = b.g || 1;
      ctx.globalCompositeOperation = "lighter";
      const cr = 24 * gs * (0.5 + t);
      ctx.globalAlpha = fade;
      ctx.drawImage(blastSprite(b.hue), b.x - cr, b.y - cr, cr * 2, cr * 2);
      ctx.globalAlpha = 0.75 * fade;
      ctx.strokeStyle = `hsl(${b.hue},100%,80%)`;
      ctx.lineWidth = 1 + 2 * fade;
      { // a six-sided shockwave, blown outward
        const rr2 = (b.big ? 46 : 36) * gs * t + 5;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6 + t * 0.6; const px = b.x + Math.cos(a) * rr2, py = b.y + Math.sin(a) * rr2; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.closePath(); ctx.stroke();
      }
      ctx.lineWidth = 1; ctx.globalAlpha = fade;
      ctx.fillStyle = `hsl(${b.hue},95%,68%)`;
      for (let pi = 0; pi < b.parts.length; pi++) {
        const p = b.parts[pi];
        const dist = p.sp * t, sz = p.sz * fade;
        const ex = b.x + Math.cos(p.a) * dist, ey = b.y + Math.sin(p.a) * dist + 30 * t * t; // embers arc downward
        ctx.fillRect(ex - sz / 2, ey - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    songBlastsRef.current = liveBlasts;
    for (let i = 0; i < nLane; i++) {
      const fl = songLaneFlashRef.current[i];
      if (fl && fl.until > now) {
        const a = (fl.until - now) / 220;
        const f = laneFrac[i], cw = f.w * W, cx = f.cx * W - cw / 2;
        if (neb.clean) {   // a soft wash of the hand's colour on a hit, a grey one on a note that went by (red stays "wrong key")
          ctx.globalAlpha = (fl.ok ? 0.16 : 0.14) * a;
          ctx.drawImage(laneTintSprite(fl.ok ? neb.laneInk[i] : hexOf(neb.pal.muted)), cx, hitY - 40, cw, 40);
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = fl.ok ? `rgba(215,245,255,${0.4 * a})` : `rgba(255,60,90,${0.46 * a})`;
          ctx.fillRect(cx, hitY - 42, cw, 50);
        }
      }
    }
    { // a stray key that has no lane: the red flicker over that very key
      const kf = songKeyFlashRef.current;
      if (kf && kf.until > now) {
        const kb = gpKeyBox(kf.note, range.baseOct, range.octs);
        if (kb) { ctx.fillStyle = `rgba(${neb.clean ? "214,69,58" : "255,60,90"},${(neb.clean ? 0.3 : 0.46) * (kf.until - now) / 150})`; ctx.fillRect(kb.left / 100 * W, hitY - 42, kb.width / 100 * W, 50); }
      }
    }
    // ── hit effects: the judge word and the score at the lane, sparks and
    //    rings from the hit point (see pushFx; the text is cached bitmaps) ──
    {
      const fxl = fxListRef.current;
      const sparkN = fxLevel >= 2 ? 12 : fxLevel === 1 ? 8 : 5;
      let keep = 0;
      /* The judge word and the points have ONE home, top centre under the boss bar, away from the bars the eye is reading
         (they used to rise from the lane, over the very next bar). Only the newest of each is drawn, so words never pile up;
         the sparks, the ring and the dart stay on the lane, where the hand is. */
      let lastJudge = null, lastPop = null;
      for (let i = 0; i < fxl.length; i++) { const e = fxl[i]; if (e.k === "judge") lastJudge = e; else if (e.k === "pop") lastPop = e; }
      const jy = Math.min(96, Math.max(60, H * 0.2));
      for (let i = 0; i < fxl.length; i++) {
        const e = fxl[i], age = now - e.t0, dur = FX_DUR[e.k] || 500;
        if (age >= dur || age < 0) continue;
        fxl[keep++] = e;
        if ((e.k === "judge" && e !== lastJudge) || (e.k === "pop" && e !== lastPop)) continue;
        const t = age / dur;
        const f = (e.lane != null && laneFrac[e.lane]) || null;
        const lx = f ? f.cx * W : W / 2;
        const hue = f ? neb.laneHues[e.lane] : 300;
        if (neb.clean && (e.k === "spark" || e.k === "ring")) continue;   // the clean look: the ripple on the lane is the whole effect
        if (e.k === "judge") {
          const spr = neb.clean ? cleanJudgeSprite(e.kind, e.el, lang, sdpr, neb.pal) : judgeSprite(e.kind, e.el, lang, sdpr);
          const ease = 1 - (1 - t) * (1 - t);
          const sc = e.kind === "perfect" && !neb.clean ? 1 + 0.22 * Math.max(0, 1 - t * 5) : 1;
          const w = spr.w * sc, h = spr.h * sc;
          ctx.globalAlpha = Math.min(1, t / 0.12) * (t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1);
          ctx.drawImage(spr.cv, W / 2 - w / 2, jy + 5 * (1 - ease) - h / 2, w, h);
        } else if (e.k === "pop") {
          const ease = 1 - (1 - t) * (1 - t);
          ctx.globalAlpha = Math.min(1, t / 0.12) * (t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1) * 0.9;
          drawNumberPop(ctx, e.text, e.perfect, sdpr, W / 2, jy + (neb.clean ? 32 : 30) - 6 * ease, neb.clean ? neb.pal : null);
        } else if (e.k === "spark") {
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = `hsl(${hue},100%,70%)`;
          for (let k = 0; k < sparkN; k++) {
            const a = -Math.PI * (0.12 + 0.76 * ((k + 0.5) / sparkN)) + Math.sin(e.seed + k * 1.7) * 0.18;
            const sp = 90 + 70 * ((Math.sin(e.seed * 3 + k * 2.3) + 1) / 2);
            const tt = age / 1000;
            const px = lx + Math.cos(a) * sp * tt, py = hitY + Math.sin(a) * sp * tt + 260 * tt * tt;
            const r = (1 - t) * (k % 3 === 0 ? 3 : 2);
            ctx.globalAlpha = 1 - t;
            ctx.fillRect(px - r, py - r, r * 2, r * 2);
          }
          ctx.globalCompositeOperation = "source-over";
        } else if (e.k === "ring") {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = (1 - t) * 0.9;
          ctx.strokeStyle = `hsl(${hue},100%,72%)`;
          ctx.lineWidth = 1 + 2.5 * (1 - t);
          ctx.beginPath(); ctx.arc(lx, hitY, 10 + 56 * t, 0, Math.PI * 2); ctx.stroke();
          ctx.globalCompositeOperation = "source-over"; ctx.lineWidth = 1;
        }
      }
      fxl.length = keep;
      ctx.globalAlpha = 1;
    }
    // Ghost-race trail — the ▲/▼ HUD number (songGhost) only ever tells you the
    // gap right now; this draws the whole race as it develops, both curves
    // plotted across a thin strip along the very top of the canvas so you can
    // actually watch yourself pull ahead or fall behind over the run instead
    // of just reading one number. Drawn last (on top of the meteors) so a
    // falling note passing behind it never hides it.
    const ghostData = drillRef.current ? null : songGhostDataRef.current;
    if (ghostData && ghostData.length > 1) {
      const dur = Math.max(1, songLastTimeRef.current);
      const maxS = Math.max(ghostData[ghostData.length - 1].s, songScoreRef.current, 100);
      const stripY = 5, stripH = 16;
      const xOf = (t) => Math.min(W, Math.max(0, (t / dur) * W));
      const yOf = (s) => stripY + stripH - Math.min(stripH, (s / maxS) * stripH);
      ctx.save();
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.globalAlpha = 0.5; ctx.strokeStyle = "#c4b5fd"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < ghostData.length; i++) {
        const p = ghostData[i]; if (p.t > songTime + 0.5) break;
        const x = xOf(p.t), y = yOf(p.s);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      let ghostScoreNow = 0;
      for (let i = 0; i < ghostData.length; i++) { if (ghostData[i].t <= songTime) ghostScoreNow = ghostData[i].s; else break; }
      const samples = songSamplesRef.current;
      if (samples.length > 1) {
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = songScoreRef.current >= ghostScoreNow ? "#4ade80" : "#ff5252";
        ctx.lineWidth = 2.2;
        ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 4;
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const p = samples[i]; const x = xOf(p.t), y = yOf(p.s);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    if (drillRef.current) { /* a section loop counts itself in with clicks, no 3-2-1 */ }
    else if (songTime < SONG_LEAD) {
      // the count on the screen is the count in the ear: one number per count-in click, in the song's own beat (the last
      // bar before the first note: 4-3-2-1 in 4/4, 3-2-1 in 3/4), not a 3-2-1 in seconds over clicks in another tempo
      const left = Math.ceil((SONG_LEAD - songTime) / spbNow - 1e-6);
      // ... and only a beat whose click was really booked gets its number
      const c = left <= countInBeats(spbNow, beatsPerBarOf(metaNow)) && clickLogRef.current.some(k => k.countIn && k.beat === -left) ? left : null;
      if (c !== songCountdownRef.current) { songCountdownRef.current = c; setSongCountdown(c); }
    } else if (songCountdownRef.current !== 0) { songCountdownRef.current = 0; setSongCountdown(null); flashGo(); }
    const dr = drillRef.current;
    if (dr) {
      if (!dr.waiting && songTime > dr.end + SONG_LEAD + receiveWindow(true, "mic") + 0.3) endDrillPass();
    } else if (songRunEnded(songTime)) { songFinishRef.current(); return false; }
    return true;
  }
  // Tuning-aware pitch-class match for play-along grading (piano-guard.ts).
  // MIDI/tap are digital — exact class, as always. A MIC note is judged by the
  // shared listening-teacher rule: right pitch class AFTER re-centering by the
  // per-piano tuning offset (learned with practice mode, persisted), ±95c
  // tolerance. This is what makes a detuned piano playable in songs, not just
  // in drills — a raw reading that lands between two pitch classes may match
  // either candidate, and the hit-window search picks the nearest one in time.
  function songPCMatches(d, targetPC) {
    if (d.freq == null) return pcOf(d.note) === targetPC;
    return teacherJudgeNote({ freq: d.freq, targetPC }).ok;
  }
  /* The open note a press lands on: the exact note (pitch and octave) first —
     a two-hand song can have the melody and the accompaniment sharing a pitch
     class close together in time — then any note of its pitch class (an octave
     off still counts; a mic reading is judged tuning-aware), inside the window. */
  function dueNoteFor(d, tq, win) {
    let best = null, bestd = 1e9;
    for (const n of songNotesRef.current) {
      if (n.hit || n.missed || n.skip || n.note !== d.note) continue;
      const dt = Math.abs(tq - (n.t + SONG_LEAD));
      if (dt < bestd) { bestd = dt; best = n; }
    }
    if (!d.poly && (!best || bestd > win)) {
      best = null; bestd = 1e9;
      for (const n of songNotesRef.current) {
        if (n.hit || n.missed || n.skip || !songPCMatches(d, pcOf(n.note))) continue;
        const dt = Math.abs(tq - (n.t + SONG_LEAD));
        if (dt < bestd) { bestd = dt; best = n; }
      }
    }
    return { best, bestd };
  }
  /* Owner, 2026-12-12: a hit sounds for the note's WRITTEN value, whatever the finger does (a short tap used to cut the sound dead).
     The seconds are the note's value at the tempo being played, never under 0.45 s (a sixteenth still sings) and never over 6 s.
     handleSongInput answers a hit with that number: the on-screen keys (music-engine usePianoKeys) keep the voice ringing for it,
     and a silent MIDI controller is voiced for the same length. A tapper's own longer note must not come back through the
     microphone as the next note of the same pitch, so the echo guard of that pitch is stretched to the end of the ring. */
  function ringSecOf(n) { return Math.max(0.45, Math.min(6, ((n && n.durSec) || 0.5) / (songTempoRef.current || 1))); }
  function ringOut(n, src, d, tnow) {
    const ring = ringSecOf(n);
    try { if (src === "tap" && d && d.note != null) songEchoRef.current[d.note] = Math.max(songEchoRef.current[d.note] || 0, tnow + ring * 1000 - SONG_ECHO_MS); } catch (e) {}
    return ring;
  }
  function handleSongInput(d) {
    if (!songRunRef.current || pausedRef.current || drillRef.current?.waiting || drillRef.current?.recovery?.stage === "demo") return;
    const ac = getAC();
    const lag = practiceRef.current ? 0 : (d.latencyMs || 0) / 1000;
    const songTime = (ac.currentTime - songStartClockRef.current - lag) * songTempoRef.current;
    const inPC = pcOf(d.note);
    const tnow = performance.now();
    const src = d.source === "mic" ? "mic" : d.source === "midi" ? "midi" : "tap";
    // Echo/debounce guards key off the EXACT note (pitch + octave), not just
    // pitch class — a real physical press always lands on one exact key, and
    // this matters once a two-hand song can have the melody and the
    // accompaniment sharing a pitch class in different octaves close
    // together in time.
    //
    // Echo guard: when you TAP, the app plays that note and the mic hears it ~100ms
    // later — ignore a mic onset of the same pitch right after a tap so one tap can't
    // become 2–3 hits. (Pure real-piano play never sets this, so repeats stay fine.)
    if (src === "mic" && tnow - (songEchoRef.current[d.note] || 0) < SONG_ECHO_MS) return;
    // A player who taps the screen has no use for the microphone: what it hears of
    // the band or of the game's own sounds must not cost them a combo. Their mic
    // counts only when it lands on a note the music asks for right now — which a
    // real piano played beside the phone does, and a false reading almost never.
    if (src === "mic" && tappedRef.current && lastSrcRef.current === "tap") {
      const m = dueNoteFor(d, songTime - scoreDelay("mic"), receiveWindow(songKindRef.current, "mic"));
      if (!m.best || !judgeOffset(m.bestd, songKindRef.current, "mic")) return;
    }
    if (src === "mic" && d.uncertain) {
      // An ambiguous chord cannot prove a hit or a timing error.
      signal.current.uncertain++;
      return;
    }
    if (src !== "mic") signal.current.digital = true;
    // Debounce: one press = one note (a sustained key can re-fire the same pitch).
    if (tnow - (songDebounceRef.current[d.note] || 0) < SONG_DEBOUNCE_MS) return;
    songDebounceRef.current[d.note] = tnow;
    if (src === "tap") { songEchoRef.current[d.note] = tnow; tappedRef.current = true; } // this tap's sound will echo into the mic
    if (src === "mic" && !gameStore.get().songHeardMic) setSongHeardMic(true);
    lastSrcRef.current = src;
    const kind = songKindRef.current;
    const win = receiveWindow(kind, src);
    const tq = songTime - scoreDelay(src); // the press, with this device's delay taken out
    // How many notes the music asks for right now (hit or not) and whether
    // any of them is still open — the mash rule and the wrong-key rule.
    let due = 0, openDue = 0;
    for (const n of songNotesRef.current) {
      if (n.skip) continue;
      if (Math.abs(tq - (n.t + SONG_LEAD)) <= win) { due++; if (!n.hit && !n.missed) openDue++; }
    }
    const nowS = tnow / 1000;
    const recent = pressTimesRef.current.filter(t => nowS - t < MASH_WINDOW);
    const before = recent.length;
    recent.push(nowS);
    pressTimesRef.current = recent;
    const now = performance.now();
    if (pressIsMash(before, due)) { wrongPress("mash", inPC, now, tq, d.note); return; }
    const { best, bestd } = dueNoteFor(d, tq, win);
    const grade = best ? judgeOffset(bestd, kind, src) : null;
    if (best && grade) return hitNote(best, grade, tq - (best.t + SONG_LEAD), songTime - (best.t + SONG_LEAD), src, d, now);   // answers with the seconds the note rings for
    else if (openDue > 0) wrongPress("wrong", inPC, now, tq, d.note);
    else {
      // a stray key with nothing due: no cost, just the red flicker on the key that was pressed
      strayFlash(d.note, now);
    }
  }
  /* A graded hit. `off` is how early (−) or late (+) it was after the learned
     delay; `rawOff` is the same before it, which is what the delay is
     learned from. */
  function hitNote(best, grade, off, rawOff, src, d, now) {
    best.hit = true;
    best.grade = grade; best.off = off; best.rawOff = rawOff; best.src = src;   // the run's evidence, read once at the end (play-along-report)
    const g = songGradesRef.current;
    g[grade]++;
    const perfect = grade === "perfect";
    const waitMode = !!practiceRef.current; // practice mode: the song waited for this note
    const practice = !!(drillRef.current || (songMetaRef.current && songMetaRef.current.intro) || waitMode || quietRun(songMetaRef.current));
    if (waitMode) practiceRef.current.waitSince = 0;
    const cs = calibSamplesRef.current[src];
    // (a press into a waiting song says nothing about the device's delay)
    if (!waitMode && !familyRef.current && !d.poly && !d.uncertain && cs && cs.length < CALIB_HITS) {
      cs.push(rawOff / (songTempoRef.current || 1));
      if (cs.length === CALIB_HITS) {
        const c = stableDelay(cs, calibRef.current[src]);
        calibRef.current[src] = c;
        lsSet(src === "mic" ? "tg_pa_cal_mic_v2" : "tg_pa_cal_" + src, c.toFixed(3));
      }
    }
    if (!sheetOn()) songRocketsRef.current.push({ lane: best.lane, hue: handHue(best.hand), t0: now, dur: 150, big: perfect, g: GRADE_SIZE[grade] || 0.64 }); // a dart off the hit-line, sized by the grade (the sheet view has none)
    fx(playWhoosh); // 🚀 lift-off
    songHitsRef.current++;
    songComboRef.current++;
    songRecentRef.current += (1 - songRecentRef.current) * 0.15;
    const combo = songComboRef.current;
    if (combo > songMaxComboRef.current) songMaxComboRef.current = combo;
    if (perfect) songPerfectsRef.current++;
    // Rhythm/Dynamics skill tracking — timing precision given the note was
    // already right (kept separate from note-accuracy's own ok/miss so the
    // same failure is never double-counted across two skills), and MIDI
    // touch consistency when a velocity is available.
    if (src !== "mic") {
      if (perfect) songTimingRef.current.ok++; else songTimingRef.current.miss++;
    }
    if (d.vel != null) songVelsRef.current.push(d.vel);
    if (bossOnRef.current) bossDamage(bossHit(grade, combo));
    if (perfect && !practice) maybeKnowledgeDrop(best.note);
    // FEVER — once the combo reaches 30% of the song's notes (at least 10),
    // score doubles until a miss, and the band adds its arpeggio.
    const totalNotes = songTotalRef.current || 0;
    if (waitMode) {
      // practice: the hit lands, no score, no Fever — just the note and its sparkle
      songLaneFlashRef.current[best.lane] = { ok: true, until: now + 220 };
      flashJudge(grade, null, best.lane);
      if (src === "midi") { playPianoNote(best.note, ringSecOf(best)); songEchoRef.current[pcOf(best.note)] = performance.now(); }
      return ringOut(best, src, d, now);
    }
    let stung = false;       // one milestone sound per hit: ignition > combo mark > every-ten
    if (!songFeverRef.current && combo >= feverAt(totalNotes)) { songFeverRef.current = true; setSongFever(true); stung = true; sting("fever"); fx(() => playCrowd(1)); triggerShake(); announce("🔥 FEVER!"); }
    else if (songFeverRef.current && combo === megaAt(totalNotes)) { triggerShake(); spawnBurst("combo"); spawnBurst("combo"); stung = true; sting("mega"); fx(() => playCrowd(3)); announce("🔥🔥 MEGA FEVER!"); }
    const feverMult = songFeverRef.current ? 2 : 1;
    const gained = Math.round(POINTS[grade] * comboMultOf(combo) * feverMult);
    songScoreRef.current += gained;
    pushPop("+" + gained, perfect, best.lane);     // the score, rising off the lane
    fx(() => playChordDing(bandRef.current ? bandRef.current.chordAt(best.beat || 0) : null, combo, 1, grade)); // a chord tone, climbing with the combo, graded (and a noise ping for a pianist on the mic)
    if (perfect) { spawnBurst("perfect", best.lane); fx(() => { if (bandRef.current && bandRef.current.duck) bandRef.current.duck(2, 110); }); }   // P05: the band steps back ~2 dB for ~110 ms under a Perfect, so the ding and the player's note cut through
    // combo-tier shout-outs
    if (combo % 10 === 0) { triggerShake(); spawnBurst("combo", best.lane); announce(comboWord(combo)); }
    if (!practice) {
      // combo marks at 25 / 50 / 75 / 100% of the song's notes without a
      // miss (play-along-judge COMBO_MARKS) — every song can reach all four.
      // The random coin drop on a lucky Perfect is gone: the run's rewards
      // come at the end, including its one chest.
      const bonusXp = comboMarkExp(combo, totalNotes);
      if (bonusXp) {
        gainExp(bonusXp, {});
        spawnBurst("combo", best.lane);
        const pct = Math.round(combo / Math.max(1, totalNotes) * 100);
        setSongBonus({ id: Date.now(), text: `🎯 ${pct >= 100 ? "100%" : "x" + combo} +${bonusXp} EXP!` });
        clearTimeout(songBonusT.current); songBonusT.current = setTimeout(() => setSongBonus(null), 1500);
        const full = combo >= totalNotes;
        if (!stung) { stung = true; sting(full ? "mark100" : "mark"); }
        if (full) fx(() => playCrowd(2));
      }
    }
    if (!stung && combo % 10 === 0) sting("ten", combo);       // every ten in a row: a small two-note ping in the key
    songLaneFlashRef.current[best.lane] = { ok: true, until: now + 220 };
    flashJudge(grade, perfect || src === "mic" ? null : off < 0 ? "early" : "late", best.lane);
    // Voice the hit only for a silent MIDI controller. A tap already sounded via
    // the keyboard, and mic input means the real piano already sounded — replaying
    // it would just echo back into the mic and cause phantom extra hits.
    if (src === "midi") { playPianoNote(best.note, ringSecOf(best)); songEchoRef.current[pcOf(best.note)] = performance.now(); }
    return ringOut(best, src, d, now);
  }
  /* A key that is not the note (or one key too many in a burst): the combo
     breaks, and the press counts against accuracy — a single wrong key is
     forgiven in kind mode, mashing never is (see accuracyOf). */
  function wrongPress(kind, inPC, now, tq = null, note = null) {
    const g = songGradesRef.current;
    g[kind]++;
    // evidence for the result screen: the key pressed and the open note it was nearest to in time (never per frame, one pass per wrong press)
    if (tq != null && !practiceRef.current && wrongLogRef.current.length < 400) {
      let near = null, nd = 1e9;
      for (const n of songNotesRef.current || []) {
        if (n.hit || n.missed || n.skip) continue;
        const dt = Math.abs(tq - (n.t + SONG_LEAD));
        if (dt < nd) { nd = dt; near = n; }
      }
      const inWin = near && nd <= receiveWindow(songKindRef.current, lastSrcRef.current);
      wrongLogRef.current.push({ t: tq - SONG_LEAD, note: inPC, nearNote: inWin ? near.note : null, nearHand: inWin ? near.hand : null, kind });
    }
    if (practiceRef.current) {
      // practice: no cost — the right note sounds, softly, as the guide
      const lane = strayFlash(note || inPC + "4", now);
      const wait = (songNotesRef.current || []).find(n => !n.hit && !n.skip);
      if (wait && now - (practiceRef.current.guideAt || 0) > 600) { practiceRef.current.guideAt = now; playPianoNote(wait.note, 0.45, 0.3); }
      flashJudge("wrong", null, lane >= 0 ? lane : null);
      return;
    }
    songComboRef.current = 0; songRecentRef.current *= 0.75;
    if (songFeverRef.current) { songFeverRef.current = false; setSongFever(false); }
    const lane = strayFlash(note || inPC + "4", now);
    if (kind === "wrong" || g.mash % 4 === 1) flashJudge("wrong", null, lane >= 0 ? lane : null);
  }
  // ════ plan items 1/3/4/8 helpers ════
  // #3: one boss-fx flash at a time (hit / defeat / attack)
  function bossFlash(kind) {
    setBossFx({ id: ++bossFxSeqRef.current, kind }); // a counter: consecutive events alternate (see PaBoss)
    clearTimeout(bossFxT.current);
    bossFxT.current = setTimeout(() => setBossFx(null), 700);
  }
  /* The bar moves on every hit now. It used to be flushed to React from the
     HUD timer, whose closure had captured bossOn=false before the run began,
     so the flush never happened and the bar sat at 100% for the whole song. */
  function bossDamage(dmg) {
    if (!bossOnRef.current || bossHpRef.current <= 0) return;
    bossHpRef.current = Math.max(0, bossHpRef.current - dmg);
    setBossHp(bossHpRef.current);
    if (bossHpRef.current <= 0) {
      bossFlash("defeat"); sting("boss"); fx(() => playCrowd(2));
      if (!bossVerdictRef.current) {   // plan 2.4: one engine verdict per boss
        const hub = tigaNow();
        const hits = songHitsRef.current || 0, miss = songMissRef.current || 0;
        const v = hub ? hub.tigaHub.explainSongResult({ acc: Math.round(hits * 100 / Math.max(1, hits + miss)), stars: null, maxCombo: songMaxComboRef.current || 0, missedNotes: [], topic: 8 }, readMemory()) : null;
        bossVerdictRef.current = v && v.tip ? { id: Date.now(), text: v.tip } : null;
        setBossVerdict(bossVerdictRef.current);
      }
    }
    else bossFlash("hit");
  }
  // #4: maybe drop a knowledge card on a PERFECT hit — max one per pitch
  // class per run, ~8% of eligible perfects, capped at 3 cards mid-game.
  function maybeKnowledgeDrop(noteName) {
    if (kDroppedRef.current[noteName]) return;
    const live = songPopsRef.current || [];
    if (Object.keys(kDroppedRef.current).length >= 3) return;
    if (Math.random() >= 0.08) return;
    const f0 = knowledgeDropFor(noteName);
    if (!f0) return;
    /* TIGA hub (P6): the theory specialist ranks the candidate fact —
       unheard ones first (this learner's shelf is the filter). No engine →
       the played note's own fact, exactly as before. */
    let f = f0;
    try {
      const shelf = JSON.parse(localStorage.getItem("tg_kdrops") || "[]");
      const hub = tigaNow();   // plan v3 1.5: model loads lazy — no engine yet → keep the note's own fact
      const ranked = hub && hub.tigaHub.knowledgeForNote ? hub.tigaHub.knowledgeForNote(noteName, { candidates: { [f0.pc]: f0 }, shelf }) : null;
      if (ranked && ranked.fact) f = ranked.fact; else if (ranked === null && shelf.some(x => x.pc === f0.pc)) return; // specialist says "already learned" → keep the drop budget for fresh facts
    } catch (e) { /* hub absent → own-note fact */ }
    kDroppedRef.current[noteName] = true;
    const text = f[LANG_KEY(lang)];
    setKDrop({ id: Date.now(), note: noteName, text });
    clearTimeout(kDropT.current); kDropT.current = setTimeout(() => setKDrop(null), 2600);
    try {
      const shelf = JSON.parse(localStorage.getItem("tg_kdrops") || "[]");
      if (!shelf.some(x => x.pc === f.pc)) {
        shelf.unshift({ pc: f.pc, note: noteName, text, at: Date.now() });
        localStorage.setItem("tg_kdrops", JSON.stringify(shelf.slice(0, 30)));
      }
    } catch (e) {}
  }
  function openKnowledgeShelf() {
    try { setKShelf(JSON.parse(localStorage.getItem("tg_kdrops") || "[]")); } catch (e) { setKShelf([]); }
    setKShelfOpen(true);
  }
  // #1: called from finishSong with this run's graded notes — builds the
  // drill plan shown on the result screen.
  function captureDrillPlan(notes) {
    const plan = buildDrillPlan((notes || []).filter(n => !n.skip), { max: 4 });
    drillPlanRef.current = plan;
    setDrillPlan(plan);
    setDrillActive(false);
  }
  /* Loop JUST this section. It used to restart the whole song from 0:00
     with everything outside the section marked missed — a blank screen for
     as long as the section was into the song, a few notes, then more blank
     screen, then a 0-star result, and the tempo never climbed because the
     timer that should have noticed the pass had captured drillActive=false. */
  function startDrill(seg) {
    if (!seg || !songDataRef.current) return;
    const saved = songTempoStateRef.current || 1;
    const recovery = seg.recovery || (seg.spot && initialRecovery(seg.spot.bar, saved, seg.spot));
    if (recovery) {
      if (!recoveryWindow(recovery, songDataRef.current.notes, meterOf(songMetaRef.current))) return;
      seg = { ...seg, idx: 1000 + recovery.bar, start: 0, end: 0 };
    }
    const rung = firstDrillTempo(saved);
    drillRef.current = { seg, start: Math.max(0, seg.start - 0.5), end: seg.end + 0.5, rung, savedTempo: saved, passes: 0, waiting: false, firstHit: 0, before: typeof seg.before === "number" ? seg.before : null, after: null, logged: false };
    drillRef.current.recovery = recovery;
    noGuide.current = false;
    checkpoint.current = null;
    practiceRef.current = recovery?.stage === "resume" && seg.waiting ? { waitSince: 0, hinted: false } : null;
    setSongPractice(!!practiceRef.current);
    setSongWaitKeys(null);
    setDrillActive(true);
    clearSongPreview();
    clearTimeout(resumeTRef.current); pausedRef.current = null; setSongPause(null);
    songFinishedRef.current = false;
    runMetaRef.current = null; // practice, not a run of the song
    bossOnRef.current = false; setBossOn(false);
    setSongPhase("playing");
    songRunRef.current = true;
    logPa(`drill:${songIdOf(songMetaRef.current)}:${seg.idx}:start`);
    pickupRef.current = meterOf(songMetaRef.current).pickup;
    makeBand(songMetaRef.current, songDataRef.current);
    beginDrillPass();
    ensureListeners();
    startLoops();
  }
  function beginDrillPass() {
    const dr = drillRef.current, data = songDataRef.current;
    if (!dr || !data) return;
    const r = dr.recovery;
    const win = r ? recoveryWindow(r, data.notes, meterOf(songMetaRef.current)) : null;
    if (r && !win) { endDrill(); return; }
    if (win) {
      dr.start = win.start; dr.end = win.end; dr.rung = win.tempo;
      dr.seg.bars = win.bars;
      noGuide.current = r.stage === "check" || (r.stage === "resume" && dr.seg.blind);
    }
    nextSeenRef.current = { r: null, l: null };
    publishNextKeys({});
    setSongMissKey(null); setSongWrongKey(null);
    let first = Infinity;
    for (const n of data.notes) {
      const inWin = win ? win.active.has(n) : n.t >= dr.start && n.t <= dr.end;
      n.hit = false; n.missed = false; n.skip = !inWin;
      if (inWin && n.t < first) first = n.t;
    }
    if (!isFinite(first)) first = dr.start;
    chordPendingUntil.current = 0;
    songNotesRef.current = data.notes;
    songLanesRef.current = data.lanes;
    setSongRange(data.range || defaultKeyRange(playAlongHandRef.current));
    songTotalRef.current = data.notes.filter(n => !n.skip).length;
    songLastTimeRef.current = dr.end;
    songScoreRef.current = 0; songComboRef.current = 0; songMaxComboRef.current = 0;
    resetRunCounters();
    songFeverRef.current = false; setSongFever(false);
    songLaneFlashRef.current = {}; songRocketsRef.current = []; songBlastsRef.current = []; fxListRef.current = [];
    songDebounceRef.current = {}; songEchoRef.current = {};
    songTempoRef.current = dr.rung;
    // one bar of count-in clicks, then the section's first note lands
    const meta = songMetaRef.current;
    const spb = 60 / ((meta && meta.bpm) || 90);
    const barSec = beatsPerBarOf(meta) * spb;
    const s0 = Math.max(0, first + SONG_LEAD - barSec);
    dr.firstHit = first + SONG_LEAD;
    dr.waiting = false;
    songStartClockRef.current = getAC().currentTime - s0 / dr.rung;
    metroBeatRef.current = null;
    if (bandRef.current) bandRef.current.cut();
    pickupRef.current = meta ? pickupBeatsOf(meta.seq || [], beatsPerBarOf(meta)) : 0;
    songCountdownRef.current = 0; setSongCountdown(null);
    setSongHud({ score: 0, combo: 0, acc: 100, progress: 0 });
    setDrillHud({ idx: dr.seg.idx, rung: dr.rung, pass: dr.passes + 1, need: 90, bars: dr.seg.bars || null,
      stage: r?.stage, streak: r?.streak, short: r?.shortened, hand: win?.hand || data.hand });
    if (r) scheduleClicks(s0);
  }
  function micUnclear() {
    const sig = signal.current;
    return !sig.digital && (sig.uncertain > 0 || (gameStore.get().songSrc?.type === "mic" && !songHitsRef.current));
  }
  function reportFor(meta, acc) {
    return buildRunReport(songNotesRef.current, wrongLogRef.current, meterOf(meta), {
      src: lastSrcRef.current, kind: songKindRef.current, hand: songDataRef.current.hand, tempo: songTempoRef.current, acc
    });
  }
  function finishRecoveryPass(dr, acc, total) {
    const r = dr.recovery, meta = songMetaRef.current;
    const T = (th, en, zh) => pickT(lang, th, en, zh);
    const unclear = r.stage !== "demo" && micUnclear();
    const g = songGradesRef.current;
    const good = acc >= 90 && !g.wrong && !g.mash && songHitsRef.current === total;
    if (r.stage === "resume" || (r.stage === "check" && !unclear)) {
      const notes = songNotesRef.current;
      const played = !unclear && !g.mash && songHitsRef.current > 0;
      const report = played && !practiceRef.current ? reportFor(meta, acc) : null;
      const spot = r.spot || selectSpot(report, notes);
      const comparison = played && r.spot ? compareSpot(r.spot, notes, meterOf(meta), dr.rung, r.tempo) : null;
      const retrySpot = r.spot ? (!good || !comparison ? r.spot : null) : spot;
      if (played && canSave(meta)) {
        saveStudioPlay(performer.current, { songId: meta.id, hand: songDataRef.current.hand, tempo: r.tempo,
          bar: retrySpot?.bar || r.bar, status: retrySpot ? "weak" : "complete", scope: "section",
          acc: practiceRef.current ? undefined : acc, misses: retrySpot?.failed.length, spot: retrySpot || undefined,
          comparison: comparison || undefined });
      }
      const result = { practice: true, section: true, retryMic: unclear, acc, hits: songHitsRef.current, total,
        comparison, spot, bars: dr.seg.bars, tempo: r.tempo, retry: !!retrySpot, waiting: !!practiceRef.current };
      endDrill();
      setSongResult(result); setSongPhase("done");
      return;
    }
    const next = advanceRecovery(r, good, unclear);
    dr.recovery = next;
    if (unclear) announce(T("เสียงไม่ชัด ลองอีกครั้ง", "Unclear audio. Try again", "声音不清楚，请重试"));
    else if (r.stage === "demo") announce(T("ลองเล่นตาม", "Your turn", "轮到你了"));
    else if (good) announce(next.stage === "check" ? T("ความเร็วเดิม ปิดไฟนำ", "Original speed, lights off", "原速，关灯")
      : next.stage === "context" ? T("ต่อห้องข้างเคียง", "Add the adjacent bars", "加上前后小节") : "✓ 1 / 2");
    else if (next.shortened && !r.shortened) announce(T("ลองท่อนสั้นลง", "Try a shorter phrase", "缩短练习乐句"));
    else if (next.slow < r.slow) announce(T("ช้าลงอีกนิด", "A little slower", "再慢一点"));
    else announce(T("ลองอีกครั้ง", "Try again", "再试一次"));
    const pass = dr.passes;
    setTimeout(() => {
      if (drillRef.current === dr && dr.passes === pass && dr.waiting && songRunRef.current && !pausedRef.current) beginDrillPass();
    }, 1300);
  }
  function endDrillPass() {
    const dr = drillRef.current;
    if (!dr || dr.waiting) return;
    dr.waiting = true;
    const g = songGradesRef.current, total = songTotalRef.current || 1;
    const acc = accuracyOf({ ...g, total, kind: songKindRef.current });
    dr.passes++;
    if (dr.recovery) { finishRecoveryPass(dr, acc, total); return; }
    dr.after = Math.round(songHitsRef.current * 100 / total);   // the share of this part's notes hit in this pass: the same measure as `before` (the run's share for the same bars)
    const id = songIdOf(songMetaRef.current);
    const T = (th, en, zh) => pickT(lang, th, en, zh);
    if (acc >= 90) {
      gainExp(10, { reason: "pa-drill" });
      logPa(`drill:${id}:${dr.seg.idx}:${Math.round(dr.rung * 100)}`);
      if (dr.rung >= 1 - 1e-9) {
        announce(T("✅ ผ่านท่อนนี้แล้ว!", "✅ Section cleared!", "✅ 这一段过关了！"));
        setDrillCleared(c => c.includes(dr.seg.idx) ? c : [...c, dr.seg.idx]);
        logDrillOutcome(dr);
        setTimeout(() => { if (drillRef.current === dr) endDrill(); }, 1100);
        return;
      }
      dr.fails = 0;
      dr.rung = dr.slowed ? climbDrillTempo(dr.rung) : nextDrillTempo(dr.rung);
      announce(T(`⏫ ผ่าน! เท็มโป ${Math.round(dr.rung * 100)}%`, `⏫ Passed! Tempo ${Math.round(dr.rung * 100)}%`, `⏫ 通过！速度 ${Math.round(dr.rung * 100)}%`));
    } else {
      // two failed passes in a row at one speed: the loop slows down by itself, one notch, never under half speed —
      // and climbs back as the passes succeed. A pass that succeeds never slows anything.
      dr.fails = (dr.fails || 0) + 1;
      const slower = dr.fails >= 2 ? slowerDrillTempo(dr.rung) : dr.rung;
      if (slower < dr.rung - 1e-9) {
        dr.rung = slower; dr.fails = 0; dr.slowed = (dr.slowed || 0) + 1;
        logPa(`drill-slow:${id}:${dr.seg.idx}:${Math.round(dr.rung * 100)}`);
        announce(T(`🐢 ช้าลงหน่อยนะ เท็มโป ${Math.round(dr.rung * 100)}%`, `🐢 A little slower: tempo ${Math.round(dr.rung * 100)}%`, `🐢 慢一点：速度 ${Math.round(dr.rung * 100)}%`));
      } else announce(T(`อีกรอบ — แม่น ${acc}% ต้องได้ 90%`, `Again — ${acc}%, need 90%`, `再来 — ${acc}%，需要 90%`));
    }
    setTimeout(() => { if (drillRef.current === dr && songRunRef.current && !pausedRef.current) beginDrillPass(); }, 1100);
  }
  /* The bar drill's before / after, once per drill, into the same list as the daily plan's methods (learn-plan fxRecord):
     before = the share of those bars' notes hit in the run, after = the share hit in the drill's last finished pass.
     Honest limit: the pass may have been at a slower rung than the run. A drill with no `before` (the older
     time-window sections) or stopped before one pass ended records nothing. */
  function logDrillOutcome(dr) {
    if (!dr || dr.logged || dr.before == null || dr.after == null || !dr.passes) return;
    dr.logged = true;
    try { planFxRecord({ label: songIdOf(songMetaRef.current) + ":b" + (dr.seg.bars ? dr.seg.bars.join("-") : dr.seg.idx), method: "bar-drill", before: dr.before, after: dr.after }); } catch (e) {}
  }
  function endDrill() {
    const dr = drillRef.current;
    if (dr?.recovery?.stage === "resume") savePhrase();
    logDrillOutcome(dr);
    drillRef.current = null;
    noGuide.current = false; practiceRef.current = null;
    setSongPractice(false); setSongWaitKeys(null);
    setDrillActive(false); setDrillHud(null);
    songRunRef.current = false;
    cancelAnimationFrame(songRafRef.current);
    clearInterval(songHudTimerRef.current);
    stopBand();
    clearTimeout(resumeTRef.current); pausedRef.current = null; setSongPause(null);
    stopListeners();
    if (dr) songTempoRef.current = dr.savedTempo;
    for (const n of (songNotesRef.current || [])) n.skip = false;
    setSongPhase(songResultRef.current ? "done" : "ready");
  }

  // Used to hard-cap at "UNSTOPPABLE!" forever past combo 50 — the shout-out
  // stopped growing long before a skilled player's combo actually did.
  function comboWord(c) {
    return c >= 300 ? "GODLIKE!" : c >= 200 ? "LEGENDARY!" : c >= 150 ? "PHENOMENAL!" : c >= 100 ? "UNREAL!"
      : c >= 50 ? "UNSTOPPABLE!" : c >= 40 ? "INCREDIBLE!" : c >= 30 ? "AMAZING!" : c >= 20 ? "GREAT!" : "NICE!";
  }
  function announce(text) {
    setSongAnnounce({ id: Date.now(), text });
    clearTimeout(songAnnounceT.current);
    songAnnounceT.current = setTimeout(() => setSongAnnounce(null), 1100);
  }
  // The scene's hit effects (drawn by songLoop): one list, newest last.
  function pushFx(e) {
    const l = fxListRef.current;
    if (e.k === "judge" && e.lane != null) for (let i = l.length - 1; i >= 0; i--) if (l[i].k === "judge" && l[i].lane === e.lane) l.splice(i, 1); // one word per lane
    l.push(e);
    if (l.length > 40) l.shift();
  }
  function pushPop(text, perfect, lane = null) { pushFx({ k: "pop", text, perfect, lane, t0: performance.now() }); }
  // kind: perfect | great | good | miss | wrong; el: "early" | "late" | null
  function flashJudge(kind, el = null, lane = null) { pushFx({ k: "judge", kind, el, lane, t0: performance.now() }); }
  function triggerShake() { setSongShake(true); clearTimeout(songShakeT.current); songShakeT.current = setTimeout(() => setSongShake(false), 380); }
  function spawnBurst(kind, lane = null) { pushFx({ k: kind === "perfect" ? "spark" : "ring", lane, t0: performance.now(), seed: Math.random() * 6.283 }); }
  function flashGo() { setSongGo(true); clearTimeout(songGoT.current); songGoT.current = setTimeout(() => setSongGo(false), 700); }
  /* The end of a practice run: 20 EXP, nothing recorded (no stars, best,
     ghost, medal, coins, weak spots or daily quest), and the result card
     invites the real round. */
  function finishPractice() {
    const meta = songMetaRef.current, id = songIdOf(meta);
    if (canSave(meta) && songHitsRef.current > 0) saveStudioPlay(performer.current, {
      songId: meta.id, hand: songDataRef.current.hand, tempo: songTempoRef.current, bar: 1, status: "complete", scope: "section", waiting: true
    });
    practiceRef.current = null;
    gainExp(PRACTICE_EXP, {});
    const rm = runMetaRef.current;
    logPa(`practice:${id}:done`, rm ? performance.now() - rm.startedAt : 0);
    logFps();
    gfxRunEnd();
    runMetaRef.current = null;
    lastEndRef.current = { id, at: performance.now() };
    setSongCountdown(null); setSongNextLit(null);
    setSongStaffNotes(EMPTY_STAFF_WIN); staffBaseRef.current = null; staffSigRef.current = "";
    const g = songGradesRef.current;
    setSongResult({ practice: true, exp: PRACTICE_EXP, total: songTotalRef.current || 0, wrong: g.wrong + g.mash });
    setSongPhase("done");
  }
  function finishSong() {
    if (songFinishedRef.current) return;
    songFinishedRef.current = true;
    songRunRef.current = false;
    cancelAnimationFrame(songRafRef.current);
    clearInterval(songHudTimerRef.current);
    stopBand(true);
    stopListeners();
    /* From here the run IS over — the player is owed a result screen whatever
       the reward bookkeeping does. A hundred lines of EXP, medals, the daily
       payout and the concert chain used to sit between the last note and
       setSongPhase("done"), so one throw anywhere in them left the stage
       frozen on its last frame with no assessment AND silently swallowed the
       rewards. settleRun is that bookkeeping; the catch below is the
       guarantee, and it records what failed so the next report is evidence. */
    try { settleRun(); }
    catch (e) {
      try { logPa(`finish-error:${String((e && (e as any).message) || e).slice(0, 80)}`); } catch (e2) {}
      if (!songResultRef.current) setSongResult(bareResult());
      setSongPhase("done");
    }
  }
  /* What a finished run owes the player even when the bookkeeping failed: a
     real screen with the run's own numbers in it, never a blank one.
     The numbers come off the refs, not off literals: this object feeds the
     assessment screen, so `acc: 0` / `stars: 0` / `goal: null` here is what
     made a finished run report "0% — All 3 stars! — +0 EXP". Rewards stay 0
     on purpose: nothing was granted, and paying them here would double-pay
     the moment the failure above is fixed. */
  function bareResult() {
    const g = songGradesRef.current;
    const total = songTotalRef.current || 1;
    const acc = accuracyOf({ ...g, total, kind: songKindRef.current });
    const stars = starsFor(acc);
    return { acc, score: songScoreRef.current, maxCombo: songMaxComboRef.current, stars, exp: 0, coins: 0, total, hits: songHitsRef.current, best: loadBest(), newBest: false, fullCombo: false, allPerfect: false, missedNotes: [], playCount: 0, replayBonus: 0, grades: { perfect: g.perfect, great: g.great, good: g.good, miss: songMissRef.current, wrong: g.wrong, mash: g.mash }, prevStars: 0, newStars: false, bestAcc: acc, goal: nextStarGoal(acc), kind: songKindRef.current, dailyPaid: false, bossWon: false, medal: 0, medalNew: [], medalCoins: 0, medalExp: 0, runNo: 0, coinCapped: false, moodLogged: false, setlist: null };
  }
  function settleRun() {
    const meta = songMetaRef.current;
    if (meta && meta.intro) { finishIntro(); return; }
    if (performer.current !== ownerNow.current) { exitSong(); return; }
    if (familyRef.current || soloExercise(meta) || (!practiceRef.current && !songSetlistRef.current && !pvpRacingRef.current && micUnclear())) {
      const res = bareResult();
      const retryMic = micUnclear();
      if (familyRef.current && !retryMic) {
        const { acc, score, stars, hits, total } = res;
        setBattleData(bd => !bd || bd.phase === "done" ? bd : ({
          ...bd, phase: bd.phase === "p1" ? "p2" : "done",
          scores: [...(bd.scores || []), { acc, score, stars, hits, total }]
        }));
        setSongResult({ battle: true, practice: true });
      } else if (retryMic) {
        setSongResult({ retryMic: true, practice: true });
      } else {
        const report = reportFor(meta, res.acc);
        setSongResult({ ...res, localExercise: true, pauses: pauses.current, report });
      }
      runMetaRef.current = null;
      setSongPhase("done"); return;
    }
    if (practiceRef.current) { finishPractice(); return; }
    /* songId FIRST: it was declared below its own first use (bumpPlayCount),
       and a `const` read before its initialization is a ReferenceError — so
       this function threw on the very first line that needed it, every run,
       and the catch in finishSong showed the fallback screen: 0%, +0 EXP,
       no medal, no TIGA coach line, no auto-loop/concert chain (reported
       2026-10-05 as "the assessment is wrong" and "the analysis never
       appears"). Declaration order inside a function is part of correctness. */
    const songId = songIdOf(meta);
    const total = songTotalRef.current || 1;
    const hits = songHitsRef.current;
    const g = songGradesRef.current;
    const kind = songKindRef.current;
    // Stars come from accuracy under the timing rules (play-along-judge):
    // Perfect 100%, Great 80%, Good 50% of a note, minus wrong keys.
    const acc = accuracyOf({ ...g, total, kind });
    const stars = starsFor(acc);
    const maxCombo = songMaxComboRef.current;
    const perfects = songPerfectsRef.current;
    const clean = g.wrong + g.mash === 0;
    const fullCombo = songMissRef.current === 0 && hits === total && total > 0 && clean;
    const allPerfect = perfects === total && total > 0 && clean;
    // A run where nothing was really played (left to play out on its own, or
    // mashed — play-along-judge runPlayed) is not practice: it earns no EXP,
    // and it does not count toward the day's streak (which opens the daily
    // chest), the daily quest or the weekly "play N games" challenges — each
    // of those pays coins or EXP, and they are for playing, not for pressing
    // Start.
    const played = runPlayed({ hits, mash: g.mash, acc });
    try { trackEvent("lesson_complete", { kind: "song", guest: !!isGuest, accuracy: Math.round(Number(acc) || 0), stars: Number(stars) || 0, played: !!played }); } catch (e) {}
    /* Plan 25 · D1 — the reward for coming back to a song you already know.
       Coins stop after the third run of a day (below) and a medal pays once, so
       this is the part of a replay that still grows. Only a run that was really
       played moves the counter, and the bonus is EXP, never coins: coins are the
       paid currency and plan 25 rule 4 keeps that out of reach unasked. */
    const playCount = played ? bumpPlayCount(songId) : songPlayCount(songId);
    const replayBonus = played ? replayExp(playCount) : 0;
    // EXP by how the run went
    const reward = played ? Math.round(40 + acc * 0.4 + Math.min(maxCombo, 20) + (allPerfect ? 50 : fullCombo ? 25 : 0)) : 0;
    const prevBest = loadBest();
    const score = songScoreRef.current;
    const newBest = score > prevBest;
    if (newBest) {
      try { localStorage.setItem(songKey(), String(score)); } catch (e) {} setSongBest(score);
      try { localStorage.setItem("tg_ghost_" + songId, JSON.stringify(songSamplesRef.current.slice(-240))); } catch (e) {}
      if (played && !songSetlistRef.current) submitGhost(songId, 1, score, acc, stars, songSamplesRef.current.slice(-240));
    }
    if (played && !songSetlistRef.current && playAlongHandRef.current === "right" && (songTempoRef.current || 1) >= 1) {
      submitWeekly(songId, score, acc, stars, maxCombo, (songDataRef.current && songDataRef.current.dur ? songDataRef.current.dur / (songTempoRef.current || 1) : 0) * 1000 + SONG_LEAD * 1000);
    }
    const rec = recordSongResult(songId, stars, acc);
    // a drill also keeps its stars per hand (at the song's own speed or faster), so the result card can say "now the other hand"
    if (played && meta && meta.drill && (songTempoRef.current || 1) >= 1) recordDrillHand(songId, (songDataRef.current && songDataRef.current.hand) || playAlongHandRef.current, stars);
    if (played) logPractice(acc, total);   // the run's notes: the daily chest counts a result of 15+ (earned-chest CHEST_MIN_NOTES)
    recordMemory(tr(meta, lang), acc);
    logGame({ song: songId, acc, score, stars });
    logActivity("game", songId, hits, Math.max(0, total - hits),
      songDataRef.current && songDataRef.current.dur ? songDataRef.current.dur / (songTempoRef.current || 1) + SONG_LEAD : 60);
    if (songTimingRef.current.ok + songTimingRef.current.miss >= 3) {
      logActivity("game", songId, songTimingRef.current.ok, songTimingRef.current.miss, 0, "rhythm");
    }
    const dyn = scoreDynamics(songVelsRef.current);
    if (dyn) logActivity("game", songId, dyn.ok, dyn.miss, 0, "dynamics");
    // Today's song, played to at least one star, pays once (play-along-progress claimDaily).
    let dailyPaid = false;
    try {
      if (claimDaily(songId, stars)) {
        dailyPaid = true;
        earnCoins(DAILY_SONG_REWARD.coins); gainExp(DAILY_SONG_REWARD.exp);
        setSongBonus({ id: Date.now(), text: "📆 +" + DAILY_SONG_REWARD.coins + " 🪙 +" + DAILY_SONG_REWARD.exp + " EXP!" });
        clearTimeout(songBonusT.current); songBonusT.current = setTimeout(() => setSongBonus(null), 2200);
        playUi("reward");
        logPa(`daily:${songId}`);
      }
    } catch (e) { /* the quest is best-effort — never block the result screen */ }
    // Coins for the run: 10 / 15 / 20 by stars, for the song's first three
    // runs of the day; after that the song still pays EXP, medals and the
    // chest, not coins (play-along-judge runCoins / RUN_COIN_RUNS).
    const runNo = countRunToday(songId);
    const coinReward = runNo <= RUN_COIN_RUNS && played ? Math.max(5, runCoins(stars)) * accMult(acc) : 0;
    if (coinReward) earnCoins(coinReward);
    // The song's medal (bronze → crown); each medal reached for the first
    // time pays once — coins and EXP, through the same channels as the rest.
    const medal = recordMedal(songId, medalOf({ stars, fullCombo, tempo: songTempoRef.current || 1 }));
    let medalCoins = 0, medalExp = 0;
    for (const t of medal.gained) { medalCoins += MEDAL_REWARD[t].coins; medalExp += MEDAL_REWARD[t].exp; }
    if (medalCoins) earnCoins(medalCoins);
    if (medalExp) gainExp(medalExp, {});
    // The one chest at the end of a run (owner decision 2, 2026-12-11: no dice): the song's FIRST three-star finish at its own
    // speed, once ever (play-along-judge songChestDue / SONG_CHEST; "first" is the medal record just written, which only grows
    // and syncs with max). Paid HERE, right after that record, with nothing in between that could throw: a throw later in
    // this function would otherwise leave the record saying "paid" with nothing paid, for good. It shows as one line on this
    // run's result screen (or the between-run recap of a concert / auto-loop), never as a pop-up over a song.
    const chest = songChestDue({ medalPrev: medal.prev, medalNow: medal.now, custom: !!(meta && meta.custom) })
      ? { exp: SONG_CHEST.exp, coins: SONG_CHEST.coins, icon: SONG_CHEST.icon } : null;
    if (chest) { earnCoins(chest.coins); gainExp(chest.exp, {}); logPa(`chest:${songId}`); }
    if (played) bumpWeekly("games", 1);
    if (perfects) bumpWeekly("perfect", perfects);
    setSongCountdown(null);
    setSongNextLit(null);
    setSongStaffNotes(EMPTY_STAFF_WIN); staffBaseRef.current = null; staffSigRef.current = "";
    const missedNotes = songNotesRef.current.filter(n => n.missed && !n.skip).map(n => n.note);
    if (missedNotes.length) recordNoteMisses(missedNotes);
    captureDrillPlan(songNotesRef.current); // the heat map behind "practise the part you missed"
    setDrillCleared([]);
    let bossWon = false;
    if (bossOnRef.current) { // defeat bounty — killed the boss, paid by stars
      bossWon = bossHpRef.current <= 0;
      if (bossWon && stars >= 1) {
        const bounty = bossRewardCoins(stars);
        if (bounty > 0) {
          earnCoins(bounty);
          setSongBonus({ id: Date.now(), text: "👾 +" + bounty + " 🪙" });
          clearTimeout(songBonusT.current); songBonusT.current = setTimeout(() => setSongBonus(null), 2000);
        }
      }
      bossOnRef.current = false; setBossOn(false);
    }
    // Setlist mode: this song's own log entry, always recorded even though the
    // combined concert score (songScoreRef.current, not reset between songs —
    // see startSongPlay's continueSetlist param) is what actually gets shown.
    if (songSetlistRef.current) songSetlistLogRef.current.push({ song: meta, acc, stars });
    const setlistDone = songSetlistRef.current && songSetlistIdxRef.current >= songSetlistRef.current.length - 1;
    const bestAcc = Math.max(acc, rec.prevAcc);
    /* What this run says about the player (play-along-report: bars, hands, the key pressed instead, early / late), read once
       from the evidence hitNote / wrongPress left on the notes, and the compact copy of the last run of this song for
       "compared with last time". Inside its own try: a failure here costs the advice card, never the result screen. */
    let report = null, prevReport = null;
    try {
      const bpbR = beatsPerBarOf(meta);
      report = buildRunReport(songNotesRef.current, wrongLogRef.current,
        { bpm: meta && meta.bpm, beatsPerBar: bpbR, pickup: pickupBeatsOf((meta && meta.seq) || [], bpbR) },
        { src: lastSrcRef.current, kind, hand: (songDataRef.current && songDataRef.current.hand) || playAlongHandRef.current, tempo: songTempoRef.current || 1, acc, drill: drillNextInfo(meta) });
      if (report && !songSetlistRef.current) {
        const lastKey = "tg_pa_last_" + songId;
        try { prevReport = JSON.parse(localStorage.getItem(lastKey) || "null"); } catch (e) { prevReport = null; }
        if (played) { try { localStorage.setItem(lastKey, JSON.stringify(compactReport(report, Date.now()))); } catch (e) {} }
      }
    } catch (e) { report = null; prevReport = null; try { logPa(`report-error:${String((e && (e as any).message) || e).slice(0, 60)}`); } catch (e2) {} }
    const spot = played && report && !songSetlistRef.current && !pvpRacingRef.current ? selectSpot(report, songNotesRef.current) : null;
    const comparison = played && retest.current && report && noGuide.current
      ? compareSpot(retest.current.spot, songNotesRef.current, report, report.tempo, retest.current.tempo) : null;
    if (played && report && canSave(meta)) {
      saveStudioPlay(performer.current, { songId: meta.id, hand: report.hand, tempo: report.tempo, bar: spot?.bar || 1,
        acc, scope: "song", status: spot ? "weak" : "complete", spot: spot || undefined,
        misses: spot?.failed.length, comparison: comparison || undefined });
    }
    setSongResult({
      spot, comparison, pauses: pauses.current,
      acc, score, maxCombo, stars, exp: reward, coins: coinReward, total, hits, best: Math.max(score, prevBest), newBest, fullCombo, allPerfect, missedNotes, report, prevReport,
      // plan 25 · D1: how many times this song has been played, and the extra
      // EXP that came from coming back to it. Shown so the reward is legible
      // rather than an invisible number in a counter.
      playCount, replayBonus,
      grades: { perfect: g.perfect, great: g.great, good: g.good, miss: songMissRef.current, wrong: g.wrong, mash: g.mash },
      prevStars: rec.prevStars, newStars: rec.newStars, bestAcc, goal: nextStarGoal(bestAcc), kind, dailyPaid, bossWon, chest,
      medal: medal.now, medalNew: medal.gained, medalCoins, medalExp, runNo, coinCapped: runNo > RUN_COIN_RUNS && stars >= 1,
      // 12.2: the mood taps write ONE row per song per run — reset now
      moodLogged: false,
      // only present once every song in a setlist has finished — the concert's
      // combined numbers, for a dedicated recap treatment on the result screen
      setlist: setlistDone ? songSetlistLogRef.current.slice() : null,
    });
    reportPvpResult({ score, acc, stars }); // online PvP: my final result → the room (decides the winner on both sides)
    // TIGA hub: real-data coach line for this run (what engine answered shows
    // in the badge). Real MIDI velocity/timing evidence rides along; — never invents.
    try {
  const hub = tigaNow();
  if (!hub) setSongTigaTip(null);
  else {
    const tip = hub.tigaHub.explainSongResult({ acc, stars, maxCombo, missedNotes, dyn: scoreDynamics(songVelsRef.current), timing: (songTimingRef.current.ok + songTimingRef.current.miss >= 3) ? songTimingRef.current : null, topic: 8 }, readMemory());
    // plan v3.4 6.3: the KB-grounded one-step-up next-song advice rides on the same card
    const next = hub.tigaNextSongAdvice ? hub.tigaNextSongAdvice(readMemory(), lang) : null;
    setSongTigaTip(next ? { ...tip, nextSong: next } : tip);
  }
} catch (e) { setSongTigaTip(null); }
    if (played) gainExp(reward + replayBonus, { quest: true });
    // D1: stop backing chords when song finishes
    clearTimeout(backingTimerRef.current); backingTimerRef.current = null;
    // usage rows: the finished run, then the frame pacing it had
    const rm = runMetaRef.current;
    if (rm && !rm.intro) { logPa(`end:${songId}:${stars}:${acc}:${medal.gained.length ? medal.now : 0}`, performance.now() - rm.startedAt); logFps(); }
    gfxRunEnd();
    runMetaRef.current = null;
    lastEndRef.current = { id: songId, at: performance.now() };
    if (songSetlistRef.current && !setlistDone) {
      // Setlist mode: chain straight into the next song instead of ending.
      // Score/combo are refs and deliberately NOT reset here (see
      // startSongPlay's continueSetlist param). The next song's data goes
      // into songMetaRef now, so its own best, ghost and backing load —
      // the delayed start used to reach them through a stale closure.
      songSetlistIdxRef.current++;
      const nextSong = songSetlistRef.current[songSetlistIdxRef.current];
      setSongSetlistPos({ idx: songSetlistIdxRef.current, total: songSetlistRef.current.length });
      songDataRef.current = expandSong(nextSong, playAlongHandRef.current);
      songMetaRef.current = nextSong;
      setSongMeta(nextSong);
      setSongLoopRecap({ acc, score, maxCombo, stars, exp: reward + replayBonus, chest, nextSong: tr(nextSong, lang) });
      clearTimeout(songLoopRetryT.current);
      songLoopRetryT.current = setTimeout(() => { setSongLoopRecap(null); againViaRef.current = "concert"; startSongPlay(true); }, 1800);
    } else if (songAutoLoopRef.current && !noGuide.current) {
      // auto-loop: if enabled, restart after a brief pause instead of showing result
      // screen — songResult above is fully populated either way, but the result
      // screen itself never mounts here, so without this the run's own outcome
      // (score, stars, combo, EXP) went completely unseen between restarts.
      setSongLoopRecap({ acc, score, maxCombo, stars, exp: reward + replayBonus, chest });
      clearTimeout(songLoopRetryT.current);
      songLoopRetryT.current = setTimeout(() => { setSongLoopRecap(null); againViaRef.current = "loop"; startSongPlay(); }, 1800);
    } else {
      if (setlistDone) { songSetlistRef.current = null; setSongSetlistPos(null); }
      // the result's own sound: count-up ticks, a ping for each star on the song's last chord, applause, a bell for a new medal
      // (the card's stars appear 0.15 s + 0.28 s each after it mounts, and the sound is timed to them)
      fx(() => playResultJingle(stars, bandRef.current ? bandRef.current.chordAt(1e9) : null, { medals: medal.gained ? medal.gained.length : 0 }));
      setSongPhase("done");
    }
  }
  // Per-song mistake breakdown — Play Along plan #7 (strategy-first, same
  // architecture as the Auto Teaching accuracy upgrade): the TIGA teaching
  // loop decides strategy/diagnosis from the real run numbers, the external
  // AI only renders the language (validated — generic advice can never show),
  // and a real-data fallback catches every failure layer. Guests skip the AI
  // call entirely and get the real-data fallback directly.
  async function fetchSongAnalysis(result, label) {
    if (isGuest) { setSongAnalysis(buildSongFallback(lang, label, result)); return; }
    setSongAnalysisBusy(true);
    try {
      // ── Jev run-classify (task: run-classify): score the run's mistake profile
      // first (fast, ~0.1-0.5s, parallel) — note_misses 0..3, rhythm/dynamics
      // yes/no, biggest_fix one of notes/rhythm/dynamics/confidence. The hint is
      // appended to the askAi message so the TIGA-model pipeline (strategy
      // selection → external AI rendering → validateTip) still owns the result;
      // unavailable Jev → empty hint, analysis identical to pre-Jev.
      let jevHint = "";
      try {
        const missedJ = (result.missedNotes || []).slice(0, 30);
        const jr = await jevTask("run-classify",
          `Song: ${label}. Accuracy ${result.acc}% (${result.hits}/${result.total} notes hit). Missed notes in play order: ${missedJ.length ? missedJ.join(", ") : "none — every note was hit"}.`,
          {}, 2000);
        if (jr.ok && jr.answers) {
          const nm = jevScore(jr.answers.note_misses);
          const rh = jevNoul(jr.answers.rhythm_issue);
          const dy = jevNoul(jr.answers.dynamics_issue);
          const bf = jevChoice(jr.answers.biggest_fix);
          const dims = [];
          if (nm != null) dims.push(`wrong-note severity ${nm.toFixed(1)}/3${nm >= 2 ? " (pattern/spot-specific, not random)" : ""}`);
          if (rh != null) dims.push(`rhythm/timing dominant issue: ${rh >= 0.6 ? "yes" : "no"}`);
          if (dy != null) dims.push(`touch/dynamics issue: ${dy >= 0.6 ? "yes" : "no"}`);
          if (bf) dims.push(`highest-impact next fix: ${bf}`);
          if (dims.length) jevHint = `\n\n[Pre-scored run profile (from structured analysis): ${dims.join("; ")}. Base your weakness + steps on this profile.]`;
        }
      } catch (e) {}
      const analysis = await analyzeSongRun(lang, label, result, (stats, opts) => queuedUntilTiga(m => m.runTeachingLoopForPractice(stats, opts)), ({ system, message }) =>
        fetchChatCompletion({ message: message + jevHint, conversationHistory: [], system, feature: "song-analysis" }), profile);
      if (analysis) setSongAnalysis(analysis); // analyzeSongRun never returns null
    } catch (e) { /* silent — the score/stars result above already shown, this is a bonus */ }
    setSongAnalysisBusy(false);
  }
  // D2: Style Transformer — regenerate current song in a different style
  async function styleTransform(style: string) {
    if (!songMeta || styleLoading) return;
    if (requireLogin("ai")) return;
    // Same daily cap as its sibling AI-song generators (Compose, the plain
    // song generator) — this calls the same real, real-money AI backend and
    // had no limit at all before, unlike either of them.
    if (!canUse("styleTransform", premium)) { setStylePickOpen(false); onUpsell && onUpsell(); return; }
    setStyleLoading(true); setStylePickOpen(false);
    try {
      const styleDesc: Record<string, string> = {
        jazz: "jazz arrangement with swung notes and syncopated rhythm",
        pop: "modern pop arrangement with simple clear melody and strong beat",
        classical: "classical arrangement with smooth legato phrasing",
      };
      const songName = tr(songMeta, lang);
      const seqStr = JSON.stringify((songMeta.seq || []).slice(0, 20));
      // Same weakness-targeting as Compose (App.tsx composeGenerate) — prefer this
      // song's own post-play analysis when it exists (most specific to what just
      // happened), but fall back to the app-wide struggle signal (tg_memory, shared
      // with the SRS review modal/Auto Teaching) so a first-ever play of this song —
      // which has no analysis yet — still gets a targeted remix instead of a blind one.
      const memStruggle = (readMemory().struggles || [])[0];
      const weaknessNote = songAnalysis && songAnalysis.weakness
        ? ` Also, gently work in a little extra practice for this weak spot from the last run without making it feel like a drill: ${songAnalysis.weakness}.`
        : memStruggle
        ? ` Also, gently work in a little extra practice for this weak spot the learner has struggled with recently, without making it feel like a drill: ${memStruggle.label}.`
        : "";
      const prompt = `Rearrange the piano melody "${songName}" in a ${styleDesc[style] || style} style for a beginner falling-notes game. The original melody starts: ${seqStr}. Keep it recognizable but add ${style} character. 20-32 notes.${weaknessNote}`;
      const sys = "Output ONLY valid minified JSON: {\"name\":string,\"bpm\":number,\"seq\":[[note,beats],...]}. Notes: C4-B5 only; R=rest; beats: 0.5,1,1.5,2.";
      const acc = await streamChatCompletion({ message: prompt, conversationHistory: [], system: sys + THEORY_REF, feature: "song-style" });
      const jm = acc.match(/\{[\s\S]*\}/); if (!jm) throw new Error("no json");
      const obj = JSON.parse(jm[0]);
      const seq = normalizeSeq(obj.seq || []);
      if (seq.length < 6 || !seq.some((x: any[]) => x[0] !== "R")) throw new Error("short");
      const styleLabel = { jazz: "Jazz", pop: "Pop", classical: "Classical" }[style] || style;
      const name = `${songName} (${styleLabel})`;
      const bpm = Math.min(180, Math.max(60, Math.round(obj.bpm || (songMeta.bpm || 90))));
      // Re-scored from the actual rearranged notes, not inherited from the original —
      // a jazz/syncopated rework can be genuinely harder than the source song even
      // though the melody is "the same," so the old song's diff can't be trusted here.
      const diff = estimateSongDifficulty(songTechniqueProfile({ seq }));
      const newSong = { id: "style_" + Date.now(), diff, bpm, custom: true, th: name, en: name, zh: name, seq };
      // Persist like every other AI-generated song (App.tsx's generateSong) — a remix
      // used to vanish the moment you left the play screen, unlike anything else the
      // AI ever makes for you. Read-modify-write raw storage (not React state: this
      // hook has no live mySongs of its own, and SongListPage re-reads storage fresh
      // on its next mount anyway, same convention as every other tg_* store this app
      // uses).
      try {
        const existing = JSON.parse(localStorage.getItem("tg_mysongs") || "[]");
        localStorage.setItem("tg_mysongs", JSON.stringify([newSong, ...existing].slice(0, 20)));
      } catch (e) {}
      if (!premium) bumpUsage("styleTransform");
      songDataRef.current = expandSong(newSong, playAlongHandRef.current);
      setSongResult(null); setSongTigaTip(null); setSongAnalysis(null); setSongPhase("ready");
      setSongMeta(newSong);
    } catch (e) { /* silent fail — user stays on result screen */ }
    setStyleLoading(false);
  }

  /* The run analysis is fetched when the player opens it, not after every
     song: it is a paid AI call, and on the result screen it was one of three
     competing pieces of advice. */
  function requestSongAnalysis() {
    if (songResult && !songAnalysis && !songAnalysisBusy) fetchSongAnalysis(songResult, tr(songMeta, lang));
  }
  /* While a song waits on the ready screen, the stage's world (sky, city, floor) is painted in the browser's idle time,
     one slice at a time, for the size the stage had when a run last began on this screen, in this view (readStageSize), so that pressing
     Start finds it done. play-along-stage.ts keeps it, and what is half painted, for the next visit; a song only adds its lanes. */
  const readyRolled = useRef(false);
  useEffect(() => {
    if (!songOpen) { readyRolled.current = false; return; }
    if (songPhase !== "ready") { readyRolled.current = false; return; }
    // a new backdrop each time a song's ready screen opens (not on a hand or view change within it)
    if (!readyRolled.current) { readyRolled.current = true; rollStageTheme(); }
    const hasIdle = typeof requestIdleCallback === "function";
    let dead = false, h = null;
    const idle = (fn) => { h = hasIdle ? requestIdleCallback(fn, { timeout: 700 }) : setTimeout(fn, 80); };
    const slice = () => {
      if (dead) return;
      const size = readStageSize(playAlongHand, sheetOn(), songDataRef.current && songDataRef.current.range ? songDataRef.current.range.octs : 0);
      if (!size) return;                                                   // a screen this app has not run a song on yet
      const dpr = Math.min(GFX_TIERS[gfxRef.current.tier], window.devicePixelRatio || 1);
      let world = null;
      try {
        // the same look and colours the frame will ask for at Start, so Start finds the world painted
        const clean = songLookRef.current !== "night";
        if (clean && (stagePalDirtyRef.current || !stagePalRef.current)) { stagePalRef.current = readStagePalette(songCanvasRef.current); stagePalDirtyRef.current = false; }
        setStageLook(clean ? "clean" : "night", clean ? stagePalRef.current : null);
        world = paintWorld(size[0], size[1], dpr, !reducedMotion() && gfxRef.current.tier === 0, 1);
      } catch (e) { return; }
      if (!world) idle(slice);
    };
    idle(slice);
    return () => { dead = true; if (h != null) { try { hasIdle ? cancelIdleCallback(h) : clearTimeout(h); } catch (e) {} } };
  }, [songOpen, songPhase, playAlongHand, songView, songLook]);
  songLoopRef.current = songLoop;
  songInputRef.current = handleSongInput;
  startSetlistRef.current = startSetlist;
  songFinishRef.current = finishSong;
  // ════ HAND MODE (right/left/both) ════
  function changePlayAlongHand(h) {
    if (h === playAlongHand) return;
    setPlayAlongHand(h);
    if (songMeta && songPhase === "ready") {
      songDataRef.current = expandSong(songMeta, h);
    }
  }
  return { gameStore, pvpOnline, openPvpOnline, closePvpOnline, hostPvpOnline, joinPvpOnline, acceptPvpOnline, startPvpTogether, rematchPvpOnline, codeInput, setCodeInput,
    songOpen, setSongOpen, songMeta, setSongMeta, songPhase, setSongPhase, songTempo, setSongTempo, songResult, setSongResult, songAnalysis, setSongAnalysis, songAnalysisBusy, setSongAnalysisBusy, requestSongAnalysis,
    stylePickOpen, setStylePickOpen, styleLoading, setStyleLoading, challengeData, setChallengeData, backingOn, setBackingOn, backingTimerRef,
    detectOpen, setDetectOpen, detectNotes, setDetectNotes, detectMatch, setDetectMatch, detectListening, setDetectListening, detectStopRef,
    battleData, setBattleData, battlePickOpen, setBattlePickOpen, songBest, setSongBest,
    songAutoLoop, setSongAutoLoop, songAutoLoopRef, songCanvasRef, songDataRef, songInputRef, songTigaTip, songRafRef, songHudTimerRef, songPreviewRef,
    chooseSong, previewSong, startSongPlay, startSetlist, exitSong, styleTransform, playAlongHand, changePlayAlongHand,
    pauseSong, resumeSong, restartSong, playAgain, playNext, nextSongFor, songKind, setSongKind, songAccomp, setSongAccomp, songView, setSongView, songLook, setSongLook, songBand, setSongBand, songFx, setSongFx, songPractice, songGfx, setSongGfx,
    songIntro, startIntro, skipIntro,
    drillPlan, drillActive, drillCleared, startDrill, endDrill, bossOn, bossMax, kShelfOpen, setKShelfOpen, kShelf, openKnowledgeShelf };
}
