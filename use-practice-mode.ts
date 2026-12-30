import { pctOf } from "./learn-plan";
import { track as trackEvent } from "./analytics";
import { planRecordRound } from "./plan-store";
import { useState, useRef, useEffect } from "react";
import {
  fingersForNotes, pcOf, centsFromPC, PITCH_TOL_CENTS, TUNE_OFFSET_CAP,
  getAC, playPianoNote, playUi, playMiss, stopPracticeListeners, startMidiListener, startMicListener,
  DUP_WINDOW_MS,
  THEORY_REF,
} from "./music-engine";
import { teacherJudgeNote, getPianoTuneOffset } from "./piano-guard";
import { EARN, takeEarn, logPractice, scoreDynamics, pathDoneSet, markPathDone, markPathAccuracy, pathAccMap, pathTier, PATH_PASS_ACCURACY, bossDoneSet, markBossDone, BOSS_PASS_ACCURACY, getDueReviews, bumpMemoryStreak, getCoins } from "./App";
import { logActivity, readActLog, dayKey, logUsage, readPracticeLog } from "./shared-infra";
import { accMult } from "./game-power";
import { buildSpotTarget, SPOT_CAP_NOTES } from "./practice-spot";
import { recordMemory } from "./ai-chat-context";
import { fetchChatCompletion } from "./ai-backend";
import { queuedUntilTiga } from "./tiga-gateway";   // tigamodel loads lazy (plan v3 1.5)
import { recordNoteMisses, recordTipOutcome, weightedStruggles } from "./use-autoteach";
import { sb } from "./supabase-client";
import { learningIntervene, learningPractice } from "./learning-data";
import { xl, modelLang, pickT } from "./lang-extra";
import { jevTask, jevChoice } from "./jev"; // practice-next: Jev picks the result screen's next-step nudge (admin-toggleable)
import { scaleId, scaleLevel, SCALE_LIT_PASS, SCALE_MEM_PASS } from "./scale-progress";
import { readScaleMap, saveScaleRound, claimScaleReward, scaleOnScreen } from "./scale-progress-store";
/* ── use-practice-mode.ts ──
   Owns the "listen to the learner play and grade it against a target
   sequence" session: mic/MIDI/tap-driven note matching (broken = one note
   at a time, block = any order — chord/interval topics only), the mic
   tuning-drift learner, and the session lifecycle (start/restart/exit/
   finish). PracticeOverlay.tsx (Phase 2) is this hook's only external
   consumer beyond PianoApp itself — every prop it already receives keeps
   its exact original name. Extracted from PianoApp verbatim - no logic
   changes, including the hand-switch fingering-recompute effect that
   use-keyboard.ts's header explicitly left behind in PianoApp because it
   straddled both hooks: now that this hook exists, it moves in cleanly,
   reading `hand` as an ordinary param (use-keyboard.ts already returns it,
   already in scope by the time this hook is called).

   logPractice/scoreDynamics stay physically in App.tsx (module scope) and
   are exported in place rather than moved, same convention and same
   justification as use-gamification.ts's ~20 helpers: both are also read
   directly by other, non-PianoApp top-level components (logPractice by
   TodayPage/EarGymPage-or-ReadingPage; scoreDynamics will be needed again
   by use-play-along.ts, not yet extracted) and are self-contained (no
   dependencies beyond things already imported), so exporting them in place
   is the low-risk choice over relocating a shared helper for one caller.
   scoreRhythm/readPracticeBests/writePracticeBest below have exactly one
   caller (finishPractice, right here), so they stay local instead.

   Params are plain values/refs/functions already in PianoApp's scope by
   this hook's call site - no ref-sync trick needed here, unlike
   use-gamification.ts's Flag #1: nothing this hook returns is needed by an
   EARLIER hook's own call-time params, so there's no circular ordering
   constraint, just an ordinary "call this after its dependencies exist"
   placement. hand/chordStyle/setChordStyle/lastSeq/clearSeq come from
   use-keyboard.ts; earnCoins/gainExp from use-gamification.ts. The result
   screen's AI flourish is fetched standalone (fetchChatCompletion directly,
   not callClaude) so it renders inside PracticeOverlay's own result view
   instead of forcing a page/chat navigation — this hook no longer touches
   setPage/setMsgs/callClaude/topicHint/lessonKey at all. ── */

// Self-relative timing consistency — same "how close to the AVERAGE, not to an
// external target" approach as scoreDynamics (vels vs. their own mean), applied
// to the gaps between correct hits. Practice Mode is self-paced/wait-mode by
// design (see above) — there's no metronome target to grade against, so "good
// rhythm" here means EVEN spacing, not matching a tempo.
function scoreRhythm(times) {
  if (!times || times.length < 6) return null;
  const iois = [];
  for (let i = 1; i < times.length; i++) iois.push(times[i] - times[i - 1]);
  const mean = iois.reduce((s, v) => s + v, 0) / iois.length;
  if (mean <= 0) return null;
  let ok = 0, miss = 0;
  for (const v of iois) { if (Math.abs(v - mean) <= mean * 0.35) ok++; else miss++; }
  return { ok, miss };
}
// Per-drill personal best (keyed by label, +chord-style when relevant since
// block vs. broken grade completely differently — see switchPracticeChordStyle).
// Accuracy and streak track independently: a learner might set one record
// without the other in the same run.
export function readPracticeBests() { try { return JSON.parse(localStorage.getItem("tg_practice_best") || "{}") || {}; } catch (e) { return {}; } }
function writePracticeBest(key, rec) { try { const m = readPracticeBests(); m[key] = rec; localStorage.setItem("tg_practice_best", JSON.stringify(m)); } catch (e) {} }

// TIGA teaching-loop signal: a gap longer than PAUSE_GAP_MS between two
// consecutive correct hits counts as one "pause" — the loop uses pauses >= 3
// as its hesitation evidence ("หยุดคิดบ่อยระหว่างเล่น", alternatives: reading
// ahead / thinking technically / tired). Counted on correct hits only, so a
// wrong-note stall or the mic sitting silent before the first note never
// inflates the signal. 4 s is comfortably above normal reading time between
// phrases but well below "walked away from the piano".
const PAUSE_GAP_MS = 4000;

/* ── Chord practice you can see and finish (R1, 2026-12-13) ──
   Block practice of a chord PATH (Hit Chords 05/06: four notes a chord, chordGroupSize; card 09: three, seq.chordSizes) is graded one
   chord at a time: a window [lo, hi) of the target. It used to start with the first chord's indices already in the hit set ("seeded"),
   and the matcher skips anything in that set, so the first chord could never be struck: "✓ 0/16" for ever. The window now starts EMPTY
   at 0, and a finished window is emptied and moved on, never pre-filled.
   CHORD_RING_MS  a tone of the chord just finished still rings when the next one is struck: heard again inside this time it is an
                  echo, not a wrong key (it used to be ANY tone of the whole path, so in C no white key was ever charged).
   STRIKE_MS      one strike of the hand: wrong keys that arrive together (three keys of a wrong chord on MIDI, a few ms apart) are ONE
                  miss, not three; a miss is gentle.
   CHORD_DONE_VEL a finished chord sounds once, softly (well under a key struck by the learner, about 0.6 s): the same small "that was
                  it" every time, then the next chord lights. Not after a chord heard by the microphone: the learner's own piano just
                  played it, and the detector must stay open for the next one. */
const CHORD_RING_MS = 600;
const STRIKE_MS = 350;
const CHORD_DONE_VEL = 0.3, CHORD_DONE_DUR = 0.6;
/* P0-1's "a reading that does not match is only shown until it repeats" window (micDoubt), shared by the polyphonic strike's extra pitches
   (batchDoubt, R1 review): the same wrong pitch class heard again within this time is a real wrong key. */
const MIC_DOUBT_MS = 2500;
/* The size of the chord window of a Block drill, or 0 when the drill is graded as one whole chord (a triad, a 7th, an interval). */
function chordWindowOf(seq, mode, total) {
  if (mode !== "chord" && mode !== "prog") return 0;
  const sizes = seq && Array.isArray(seq.chordSizes) ? seq.chordSizes : null;
  const gs = (seq && seq.chordGroupSize) || (sizes && sizes.length && sizes.every(s => s === sizes[0]) ? sizes[0] : 0);
  return gs > 0 && gs < total ? gs : 0;
}

/* ── Scale journey, round 2 (2026-12-11) ──
   The one round that may change a scale mark (scale-progress.ts) is a FULL one-octave scale of the Pathway's scale card:
   the lesson's own sequence (stageId "scale", mode "scale", with the type and key the learner picked), never a
   missed-notes drill, an octave run (no stageId) or a boss run. Returns { typeId, keyId } or null. */
function scaleCellOfSeq(seq) {
  if (!seq || seq.isSpot || seq.bossGroup) return null;
  if (seq.stageId !== "scale" || seq.mode !== "scale") return null;
  if (typeof seq.scaleType !== "string" || !seq.scaleType || typeof seq.keyId !== "string" || !seq.keyId) return null;
  return { typeId: seq.scaleType, keyId: seq.keyId };
}
/* ── Started cold? (review 2026-12-12) ──
   ☀️ is "one lights-off round started cold: no demo, no lit warm-up" (spec section 4, step 4). A round is WARM when, within SCALE_WARM_MS before it
   starts, the same scale with the same hand was played on this page (scaleTouchRef in the hook), or the lesson of that scale's key was opened: the
   Teacher page plays its demo as it opens (learnTopic in App.tsx), and the opening is the "lesson" row "scale/<key>" of the activity log. That row
   does not say which scale type or hand, so a C minor lesson also warms C major: the rule errs toward NOT claiming ☀️. Half an hour is the
   sitting; the check that comes days later is untouched by it. */
const SCALE_WARM_MS = 30 * 60 * 1000;
/* A replay round of the same startPractice: the Pathway record's best rises (the tier badge) and its review schedule does not move (finishPractice).
   The record is App.tsx's tg_path_acc ({ best, last, lastAt, interval, nextDue }); with none yet, the ordinary first schedule is written. */
function raisePathBest(id, accuracy) {
  try {
    const m = pathAccMap(), prev = m[id];
    if (!prev) { markPathAccuracy(id, accuracy); return; }
    if (!(accuracy > (Number(prev.best) || 0))) return;
    m[id] = { ...prev, best: accuracy };
    localStorage.setItem("tg_path_acc", JSON.stringify(m));
  } catch (e) {}
}
function scaleDemoHeard(keyId, now) {
  const id = "scale/" + String(keyId || "").toLowerCase();
  try { return readActLog().some(e => e && e.k === "lesson" && e.id === id && typeof e.t === "number" && now - e.t >= 0 && now - e.t < SCALE_WARM_MS); } catch (e) { return false; }
}
/* A sequence that already comes back to the note it began on (melodic minor: the lesson lists the way up AND the way
   down, 15 notes) is the whole drill as it stands: mirroring it again made a 29-note drill nobody was taught. */
function endsWhereItBegan(notes) { return Array.isArray(notes) && notes.length > 2 && notes[0] === notes[notes.length - 1]; }
function midiOfName(n) { const m = /^([A-G]#?)(-?\d+)$/.exec(String(n || "")); return m ? (Number(m[2]) + 1) * 12 + ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(m[1]) : -1; }
/* the way UP of such a sequence: its notes as far as the highest one (the fingering tables hold the way up only) */
function wayUp(notes) {
  if (!endsWhereItBegan(notes)) return notes;
  let top = 0;
  for (let i = 1; i < notes.length; i++) if (midiOfName(notes[i]) > midiOfName(notes[top])) top = i;
  return top > 0 ? notes.slice(0, top + 1) : notes;
}
/* fingers for a whole scale drill: the table's fingers for the way up, then the same fingers backwards for the way down */
function scaleFingers(key, mode, up, total, hand) {
  let pf = fingersForNotes(key, mode, up, hand);
  if (pf && mode === "scale" && total > up.length) pf = pf.concat(pf.slice(0, -1).reverse()).slice(0, total);
  return pf;
}
/* buildSpotTarget (practice-spot.ts) tags the drill it cuts with the Thai words " · จุดพลาด". The tag is read in the practice header and kept with the drill's
   records, so it is said in the learner's language, once (a drill cut from a cut drill does not carry it twice). */
const SPOT_TAG = " · จุดพลาด";
function spotLabel(label, lang) {
  const tag = " · " + pickT(lang, "จุดพลาด", "missed notes", "错音");
  let base = String(label || "");
  if (base.endsWith(SPOT_TAG)) base = base.slice(0, -SPOT_TAG.length);
  return base.endsWith(tag) ? base : base + tag;
}
/* A missed-notes drill is a handful of notes cut out of a scale. Each one keeps the finger it has IN that scale (looked up by
   note name), for the hand in use: the table read by position would hand F and B of C major the fingers of C and D. */
function spotFingers(src, notes, hand) {
  if (!src || !Array.isArray(src.target) || !src.target.length) return null;
  const pf = scaleFingers(src.key, src.mode, src.up, src.target.length, hand);
  if (!pf) return null;
  const byName = new Map();
  src.target.forEach((n, i) => { if (!byName.has(n) && pf[i] != null) byName.set(n, pf[i]); });
  return notes.map(n => (byName.has(n) ? byName.get(n) : null));
}

export function usePracticeMode({ hand, chordStyle, setChordStyle, lastSeq, clearSeq, earnCoins, gainExp, grantPracticeGem, isGuest, lang, bumpWeekly, guestStart = null }) {
  // ── practice mode (listen to the learner play) ──
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [practiceTarget, setPracticeTarget] = useState([]); // note names to play, in order
  const [practiceFingers, setPracticeFingers] = useState([]);
  const [practiceLabel, setPracticeLabel] = useState("");
  const [practiceIdx, setPracticeIdx] = useState(0);    // how many notes done = current pointer
  const [practiceHitIdxs, setPracticeHitIdxs] = useState([]); // which target indices are hit — block-style chord/interval practice only (order-independent, so this can differ from practiceIdx's implied "first N")
  const [practiceMiss, setPracticeMiss] = useState(0);
  const [practiceHeard, setPracticeHeard] = useState(null); // {note, ok} last detected
  const [practiceHelp, setPracticeHelp] = useState(null);   // plan 27 · P2-1: {idx, level} while the app is helping with a note the learner keeps missing
  const [practiceSrc, setPracticeSrc] = useState(null);     // {type:"midi"|"mic"|"error"}
  const [practiceTune, setPracticeTune] = useState(null);   // learned tuning offset (cents) to show
  const [practiceStreak, setPracticeStreak] = useState(0);  // consecutive correct hits, resets on a real miss
  const [practiceResult, setPracticeResult] = useState(null); // set on finish; PracticeOverlay shows the in-overlay result screen instead of the live drill while this is non-null
  const [practiceGuide, setPracticeGuide] = useState("full"); // "full" = the key to press is lit, "off" = lights off (played from memory): see the scale journey block below

  // ── practice-mode refs: progress lives in refs so the audio/MIDI callbacks
  // (created once when practice starts) never read stale React state ──
  const practiceActiveRef = useRef(false);
  const practiceTargetRef = useRef([]);
  const practiceKeyRef = useRef(null);   // scale/chord key so practice can recompute fingering per hand
  const practiceModeRef = useRef("seq");
  const practiceAscRef = useRef([]);     // ascending-only notes (pre up+down expansion) — lets a hand switch mid-scale recompute correctly
  const practiceBaseFingersRef = useRef([]); // this drill's fingers as originally resolved (startPractice's own fallback chain), RIGHT-hand-canonical — lets a mid-drill hand switch remirror a chord/interval that has no scale-style per-key data to relookup (e.g. a 4+-note seventh chord), instead of leaving the previous hand's numbers on screen
  const practiceIdxRef = useRef(0);
  const practiceHitSetRef = useRef(new Set()); // hit target indices — block-style chord/interval practice only
  const practiceHitsRef = useRef(0);
  // set the moment a finish pays, so a finish cannot pay twice and an exit
  // straight after one does not pay again on top
  const practicePaidRef = useRef(false);
  /* ── scale journey, round 2 ──
     practiceRoundDoneRef  one result per ROUND. practicePaidRef above is per startPractice(): the first finish of a start pays,
                           a "play again" round after it is recorded and shown but pays nothing of the session's own reward.
     practiceGuideRef      this round's guide ("full" | "off"); startPractice reads lastSeq.current.guide, restartPractice({ guide }) changes it.
     practiceUpRef         the way up of the drill (the fingering tables are keyed to it); differs from practiceAscRef only for a
                           sequence that already comes back down (melodic minor).
     practiceSpotSrcRef    the scale a missed-notes drill was cut from, so its notes keep the fingers they have in that scale.
     scaleCellRef          { typeId, keyId } while the round is a full one-octave scale of the Pathway (the only round that changes a mark).
     scaleFullSeqRef       that scale's own sequence, kept while the practice screen stays open so "Back to the whole scale" can restore it.
     scaleFullGuideRef     the guide the whole scale was last played with.
     scaleSessRef          "major/C|right": the scale session open on this screen (one scale, one hand). A guest's follow-up steps inside
                           it (the missed-notes drill, the return to the whole scale) ride on the use that opened it: see startPractice.
     scaleContRef          set by those two follow-up steps for the very next startPractice, and consumed by it.
     scaleOffFailsRef      lights-off rounds under the pass mark in this session; two of them end the session warm ("Done for today").
     scaleTouchRef         "major/C|right" -> when a round of that scale and hand was last played on this page (finished, or left / restarted
                           with notes played). It outlives the practice screen on purpose: a lit round, then Close, then "Keep it" is still warm.
     scaleWarmRef          { right, left }: whether this round, played with that hand, was NOT started cold (scaleWarmFor, decided for both hands
                           when the round starts, so a switch before the first note reads the other one). A warm lights-off pass on a later day is
                           not the later-day check and earns no ☀️ (review 2026-12-12; spec section 4, step 4: "no demo, no lit warm-up").
     practiceHandMixRef    the hand was switched after this round's first note: the round is not one hand's evidence, so it changes no mark.
     practiceSchedRef      the Pathway review schedule (markPathAccuracy) has already moved in this startPractice: a replay round raises the best
                           only, so one sitting of massed rounds does not push the stage's next review weeks out. */
  const scaleTouchRef = useRef(new Map());
  const scaleWarmRef = useRef({ right: false, left: false });
  const practiceHandMixRef = useRef(false);
  const practiceSchedRef = useRef(false);
  const practiceRoundDoneRef = useRef(false);
  const practiceGuideRef = useRef("full");
  const practiceUpRef = useRef([]);
  const practiceSpotSrcRef = useRef(null);
  const scaleCellRef = useRef(null);
  const scaleFullSeqRef = useRef(null);
  const scaleFullGuideRef = useRef("full");
  const scaleSessRef = useRef("");
  const scaleContRef = useRef(false);
  const scaleOffFailsRef = useRef(0);
  const practiceChordGrpRef = useRef(-1); // progression block practice: start index of the chord window currently being struck, or -1 when this drill is not a chord-by-chord progression
  const practicePrevChordRef = useRef(null); // R1: { pcs: Set, t } the chord window finished last and when, so its still-ringing tones are not charged (CHORD_RING_MS)
  const practiceStrikeRef = useRef(0);       // R1: when the last CHARGED wrong key of a Block drill came; more wrong keys inside STRIKE_MS are the same strike
  const batchDoubtRef = useRef(new Map());   // R1 review: pitch class -> { t, strike } of a wrong pitch first heard inside an accepted polyphonic strike (batchDoubt)
  const batchStrikeRef = useRef(0);          // R1 review: a number for each polyphonic strike handed on note by note, so two readings of ONE strike are one
  const practiceMissRef = useRef(0);
  const practiceNoteMissesRef = useRef([]); // Auto-Teach แม่นยำ (แผนข้อ 1+3): pitch-class ที่พลาดระหว่างซ้อม — flush ตอน finishPractice
  const practiceMissSnapshotRef = useRef([]); // Learning Data v1: โน้ตที่พลาด 6 ตัวล่าสุดของรอบ — อ่านโดย event tiga:practice-done หลัง flush
  // plan 28 · D5: the help given for a note (level 2 or 3) and whether the learner's next try at that note worked (written through the existing learning_* gate: signed-out learners write nothing)
  const helpIvRef = useRef(null);
  const practiceWrongByIdxRef = useRef(new Map()); // Practice v4 A1/A2: index เป้าหมาย → จำนวนครั้งที่พลาด (Map) — A2 ใช้ render ชิปสี, A1 ใช้หั่น spot drill ผ่าน buildSpotTarget/startSpotPractice
  /* The miss map of the round that has just FINISHED. finishPractice hands the live map to the result and empties it, so the missed-notes drill, which is
     started from that result, used to be cut from an empty map: buildSpotTarget found nothing and the "practise just these notes" button did nothing at all. */
  const practiceLastWrongRef = useRef(new Map());
  const practiceIsSpotRef = useRef(false); // Practice v4 §2.2: รอบนี้เป็น Spot Drill (subset) — finishPractice ไม่นับ bumpWeekly("perfect") (ไม่ใช่รอบเต็ม), bumpWeekly("games") นับตามปกติ
  const practicePauseRef = useRef(0);  // gaps > 4 s between consecutive correct hits this drill — TIGA teaching-loop "hesitation" signal (see finishPractice)
  const practiceLastHitRef = useRef(0); // Date.now() of the previous correct hit, for the pause detection above
  const practiceVelsRef = useRef([]); // MIDI velocities of hit notes this drill — see scoreDynamics()
  const chordTiming = useRef({ first:0, max:0, mic:false, groups:0 });
  const practiceTimesRef = useRef([]); // Date.now() of each correct hit this drill — see scoreRhythm()
  const practiceStreakRef = useRef(0);
  const practiceBestStreakRef = useRef(0);
  const practiceLabelRef = useRef("");
  const practiceStageIdRef = useRef(null); // Pathway stage id this drill grades, if launched from learnTopic() — null for Studio/AI-custom drills
  const practiceBossGroupRef = useRef(null); // Pathway group id, if this is a Group Boss Challenge run — see startBossChallenge()
  const practiceHandlerRef = useRef(() => {});
  const micMuteUntilRef = useRef(0);   // plan 27 · P0-2: the app's own note must not be heard back as the learner's
  const micDoubtRef = useRef(null);    // plan 27 · P0-1: a mic reading that does not match is only a MISS once it repeats
  const lastInputRef = useRef(null);   // for the cross-source de-duplication below
  const practiceHeardTimer = useRef(null);
  const tuneOffsetRef = useRef(0);
  // shared per-piano tuning (piano-guard.ts): seed once on mount — practice
  // and play-along learn ONE piano together, and it survives reloads.
  useEffect(() => { tuneOffsetRef.current = getPianoTuneOffset(); setPracticeTune(Math.round(tuneOffsetRef.current)); }, []); // learned piano tuning offset (cents), mic only

  // Called after every correct hit (both broken and block paths): bumps the
  // pause counter when the gap since the previous correct hit exceeded
  // PAUSE_GAP_MS, then records this hit's time. The refs reset in the same
  // places practiceMissRef does (start/restart/switch). TIGA loop input —
  // see finishPractice's runTeachingLoopForPractice() call.
  const countHitPause = () => {
    const now = Date.now();
    if (practiceLastHitRef.current && now - practiceLastHitRef.current > PAUSE_GAP_MS) practicePauseRef.current += 1;
    practiceLastHitRef.current = now;
  };

  // Practice Mode: recompute the on-key finger numbers when the hand is switched.
  // Recomputes from the ASCENDING-only notes (fingering data is keyed to that
  // length), then re-expands up+down for scales — matching startPractice().
  useEffect(() => {
    if (!practiceOpen) return;
    // the way UP (practiceUpRef): for a lesson that already lists the way down too (melodic minor, 15 notes) the table's eight
    // fingers used to be laid over fifteen notes, and the way down lost its fingers at the first hand switch
    const ascNotes = practiceUpRef.current.length ? practiceUpRef.current : (practiceAscRef.current.length ? practiceAscRef.current : practiceTargetRef.current);
    let pf = practiceSpotSrcRef.current
      ? spotFingers(practiceSpotSrcRef.current, practiceTargetRef.current, hand)   // a missed-notes drill: each note keeps its finger of the scale it came from
      : scaleFingers(practiceKeyRef.current, practiceModeRef.current, ascNotes, practiceTargetRef.current.length, hand);
    if (practiceSpotSrcRef.current && !pf) { setPracticeFingers([]); return; }   // no verified fingering for this hand: an honest blank, never the other hand's numbers
    if (!pf && practiceBaseFingersRef.current.length) {
      // No verified per-key/scale/3-note-triad data for this hand — mirror the
      // canonical right-hand fingers instead (same "reverse for left" rule
      // buildStageDemoSeq already uses when a lesson first opens).
      pf = hand === "left" ? practiceBaseFingersRef.current.slice().reverse() : practiceBaseFingersRef.current.slice();
    }
    if (pf) setPracticeFingers(pf);
  }, [hand, practiceOpen]);

  /* The hand toggle stays live during a round (to look at the other hand's fingers). A switch BEFORE the first note makes the round the new hand's;
     a switch AFTER it mixes two hands in one round, which then changes no mark and pays no mark (finishPractice), because "you played it with the
     left hand" would not be what was measured. */
  useEffect(() => {
    if (!practiceActiveRef.current || !scaleCellRef.current) return;
    if (practiceHitsRef.current + practiceMissRef.current > 0 || practiceIdxRef.current > 0) practiceHandMixRef.current = true;
  }, [hand]);

  /* ── PRACTICE MODE ──
     Compare each note the learner plays (mic/MIDI/tap) against the target
     sequence. "Broken" (seq/scale, and chord/interval by default) advances
     one note at a time in order (Wait-Mode style). "Block" (chord/interval
     only, when chordStyle === "block") accepts the target's notes in ANY
     order — matching how notes actually arrive when several keys are
     struck together (MIDI/mic/tap each still report one pitch per event,
     just not necessarily in the demo's stored order). */
  function notePitchMatches(d, targetPC) {
    if (d.freq == null) {
      // MIDI, on-screen tap, or polyphonic-mic → digital/exact pitch class
      return pcOf(d.note) === targetPC;
    }
    // microphone (monophonic) → THE LISTENING TEACHER (piano-guard.ts):
    // tolerant, tuning-aware judging against the SHARED per-piano offset —
    // the same drift knowledge play-along learns with, persisted across
    // sessions, so a detuned piano passes in every mode once it's known.
    // Math (cents re-centered by the learned offset, ±95c tolerance, 0.7/0.3
    // EMA, ±45c cap) is byte-for-byte the original rule, now shared.
    const v = teacherJudgeNote({ freq: d.freq, note: d.note, targetPC });
    tuneOffsetRef.current = getPianoTuneOffset();
    if (v.learned) setPracticeTune(Math.round(v.tuneOffset));
    return v.ok;
  }
  /* P0-1 — "not sure" is not "wrong". The microphone also hears the room, the speaker and a note still ringing, so ONE reading that
     does not match the target is only shown (as "heard"), never charged: no miss, no broken combo, nothing in the weak-notes log.
     The same wrong pitch class twice within 2.5 s is a real wrong key and is judged as before. Taps and MIDI are exact and are
     never doubted. Returns true when the reading was set aside. */
  function micDoubt(d, heardNote) {
    if (d.freq == null) return false;
    const pc = pcOf(heardNote), now = Date.now(), prev = micDoubtRef.current;
    if (!d.uncertain && prev && prev.pc === pc && now - prev.t < MIC_DOUBT_MS) { micDoubtRef.current = null; return false; }
    micDoubtRef.current = d.uncertain ? null : { pc, t: now };
    setPracticeHeard({ note: heardNote, ok: false, doubt: true });
    clearTimeout(practiceHeardTimer.current);
    practiceHeardTimer.current = setTimeout(() => setPracticeHeard(null), 650);
    return true;
  }
  /* R1 review — micDoubt's rule for the polyphonic microphone. A strike the Block gate accepted can carry a pitch that is not the chord's
     (a string still ringing, an overtone, or a real wrong key): its FIRST reading is only shown, never charged, and the same wrong pitch
     class in ANOTHER strike within MIC_DOUBT_MS is a real wrong key and is charged (once: STRIKE_MS folds the rest of that strike). Kept by
     pitch class, so a strike with two wrong pitches is remembered whole, and by strike, so A4 and A5 read in ONE strike are one reading.
     (micDoubt itself stops at freq == null: a batch's notes carry no frequency, so without this the same wrong chord could never count.)
     Returns true when the reading was set aside. */
  function batchDoubt(heardNote, strike) {
    const pc = pcOf(heardNote), now = Date.now(), m = batchDoubtRef.current;
    for (const [k, v] of m) if (now - v.t >= MIC_DOUBT_MS) m.delete(k);
    const prev = m.get(pc);
    if (prev && prev.strike !== strike) { m.delete(pc); return false; }
    if (!prev) m.set(pc, { t: now, strike });
    return true;
  }
  /* D5 — did the help work? openHelpLoop records the help as an intervention (skill "practice-note", strategy "practice-help-L2/L3"); closeHelpLoop
     records the learner's very next try at that same note against it. Both go through learning-data's own gate, so a signed-out
     learner writes nothing and a failed write only queues; nothing here can slow, block or change the round. */
  function openHelpLoop(idx, level) {
    try {
      const rec = { idx, level, id: null, done: false };
      helpIvRef.current = rec;
      const p = learningIntervene({ strategyId: "practice-help-L" + level, skill: "practice-note", actions: [{ type: "play-note", level }], expected: "the next try at this note is correct" });
      if (p && typeof p.then === "function") p.then((id) => { if (typeof id === "string") rec.id = id; }, () => {});
    } catch (e) {}
  }
  function closeHelpLoop(idx, ok) {
    try {
      const rec = helpIvRef.current;
      if (!rec || rec.done || rec.idx !== idx) return;
      rec.done = true;
      helpIvRef.current = null;
      const send = () => learningPractice({ interventionId: rec.id, what: "help-followup:L" + rec.level, skill: "practice-note", attempts: 1, succeeded: ok });
      // the intervention id arrives asynchronously; give it a moment, and write the row unlinked rather than never
      if (rec.id) send(); else setTimeout(send, 800);
    } catch (e) {}
  }
  /* A wrong key used to be silent, so a learner looking at the keys did not know it had counted (owner's order, 2026-12-10). The
     soft "thud" Play Along uses is played on a CHARGED miss only: a mic reading set aside by micDoubt returns before this is ever
     reached, so a doubtful reading stays silent. With a microphone open the mic-safe voice is used (a short sweep of noise far
     above the piano, with no pitch for the detector to read as a note: the voice Play Along plays to a pianist on the mic), so
     the learner's next real note is never shut out by a mute. */
  function missSound() {
    try {
      const micLive = !!(practiceSrc && ((practiceSrc.all || [practiceSrc.type]).includes("mic")));
      playMiss(true, micLive);
    } catch (e) {}
  }
  function handlePlayedNote(d) {
    if (!practiceActiveRef.current) return;
    // accept legacy string calls too, just in case
    if (typeof d === "string") d = { note: d, freq: null };
    /* ── one press, one credit ──
       With MIDI and the microphone both live, a single key press can arrive
       twice: the mic hears the MIDI instrument, or hears the app's own synth
       playing the note back. Same pitch class, DIFFERENT source, inside
       140ms = one press heard twice. Two presses of the same note that far
       apart is not something a human does on purpose, and a repeat from the
       SAME source is always honoured, so nothing real is ever dropped. */
    if (d.note) {
      const pc = pcOf(d.note);
      const src = d.source || "screen";
      const last = lastInputRef.current;
      const now = Date.now();
      if (last && last.pc === pc && last.src !== src && now - last.t < DUP_WINDOW_MS) return;
      lastInputRef.current = { pc, src, t: now };
    }
    // P0-2: for a moment after the app plays the learner's note back, the microphone is hearing the app, not the learner
    if (d.freq != null && Date.now() < micMuteUntilRef.current) return;
    // Polyphonic mic detection reports everything it heard in one strike as
    // d.notes. In BLOCK practice that batch is the whole point: the learner is
    // being asked to strike the chord's notes TOGETHER, so a genuine attempt
    // always presents several of the target's notes in the same batch. Requiring
    // at least two of them before crediting anything is both the pedagogically
    // correct reading of "block" and the strongest possible guard against a lone
    // stray detection silently advancing the drill — one spurious note can happen
    // from a bump or a stray harmonic, but two specific chord tones arriving
    // together essentially cannot.
    if (d.notes && d.notes.length) {
      const tg = practiceTargetRef.current;
      const hitSet = practiceHitSetRef.current;
      if ((practiceModeRef.current === "chord" || practiceModeRef.current === "prog") && chordStyle === "block") {
        // Window = the slice of the target this strike is graded against. A
        // chord PROGRESSION opens one chord at a time (practiceChordGrpRef ≥ 0
        // is the window's start, size from lastSeq.chordGroupSize — set from
        // seq.chordSizes in startPractice); a plain chord/interval lesson keeps
        // grp -1 = the whole target, which reduces every line below to exactly
        // the original whole-target behavior.
        const grp = practiceChordGrpRef.current;
        const win = grp >= 0 ? (((lastSeq.current || {}).chordGroupSize) || tg.length) : tg.length;
        const lo = grp >= 0 ? grp : 0;
        const hi = grp >= 0 ? Math.min(tg.length, grp + win) : tg.length;
        // Counted in PITCH CLASSES, not in keys (R1 review): a Hit Chords chord has its root twice (C4 E4 G4 C5), so one heard C used to
        // match two keys and pass the "two tones together" rule on its own (a lone C credited 1 / 16, and V heard as G with chord I's C
        // and E still ringing credited the G); C4 with its own octave (an overtone) is one tone as well. Two DIFFERENT tones of the chord
        // still to play are needed, or one when only one is left (the last tone, or the two Cs of a doubled root). For a triad, a 7th
        // or an interval every tone is a different pitch class, so this is the same count as before.
        const leftPcs = new Set();
        for (let i = lo; i < hi; i++) if (!hitSet.has(i)) leftPcs.add(pcOf(tg[i]));   // hitSet ⊆ [lo, hi) always
        const heardPcs = new Set(d.notes.map(n => pcOf(n)).filter(pc => leftPcs.has(pc)));
        // Only the final note(s) may be finished one at a time — otherwise a chord
        // whose last note the mic keeps missing could never be completed at all.
        const needed = Math.min(2, Math.max(1, leftPcs.size));
        if (heardPcs.size < needed) {
          setPracticeHeard({ note: d.notes[0], ok: false });
          clearTimeout(practiceHeardTimer.current);
          practiceHeardTimer.current = setTimeout(() => setPracticeHeard(null), 650);
          return;                                  // heard something, but not a real block strike of this chord
        }
      }
      // fromBatch: a strike the gate above accepted as this chord, handed on note by note with its own number (strike). A pitch in it that
      // is not one of the chord's (a string still ringing, an overtone, or a real wrong key) goes through batchDoubt in the Block branch:
      // shown the first time, charged when it comes back in another strike (R1 review; it used to be charged at once before R1).
      // One strike is one chord (R1): once it finishes the chord (the window moves on, or the drill ends) the rest of the same strike is not
      // handed to the NEXT chord, or the strike of C would also strike the G of the chord after it.
      const grp0 = practiceChordGrpRef.current;
      const strike = ++batchStrikeRef.current;
      for (const n of d.notes) {
        if (!practiceActiveRef.current || practiceChordGrpRef.current !== grp0) break;
        handlePlayedNote({ note: n, freq: null, source: d.source, fromBatch: true, strike, uncertain: d.weak?.includes(n), latencyMs: d.latencyMs });
      }
      return;
    }

    const targets = practiceTargetRef.current;
    const heardNote = d.note;
    const isBlock = (practiceModeRef.current === "chord" || practiceModeRef.current === "prog") && chordStyle === "block";

    if (isBlock) {
      const hit = practiceHitSetRef.current;
      // Same window rule as the batch gate above: a progression grades only the
      // current chord's slice; a plain chord/interval grades the whole target.
      const grp = practiceChordGrpRef.current;
      const win = grp >= 0 ? (((lastSeq.current || {}).chordGroupSize) || targets.length) : targets.length;
      const lo = grp >= 0 ? grp : 0;
      const hi = grp >= 0 ? Math.min(targets.length, grp + win) : targets.length;
      /* Which key of the window was struck (R1 review). A tap, MIDI and the polyphonic batch name the KEY (freq == null), so the key of
         that very name is taken first: Hit Chords has its root twice (C4 E4 G4 C5), and the first free C used to be taken whatever was
         pressed, so C5 struck first ticked C4 (and left the pressed C5 lit), and C4 pressed twice filled C5's place. Only when no key
         of the window has that name is the pitch class enough (the monophonic microphone, which hears a frequency, is always judged by
         pitch class, as before). A tap or a MIDI key that is the same key as one already struck in this window is that key again (the
         echo below), never the next key with its letter; the microphone keeps the pitch-class reading, octaves are not its strength. */
      let matchedIdx = -1;
      if (d.freq == null) for (let i = lo; i < hi; i++) if (!hit.has(i) && targets[i] === heardNote) { matchedIdx = i; break; }
      let sameKeyAgain = false;
      if (matchedIdx < 0 && d.freq == null && d.source !== "mic") for (let i = lo; i < hi; i++) if (hit.has(i) && targets[i] === heardNote) { sameKeyAgain = true; break; }
      if (matchedIdx < 0 && !sameKeyAgain) for (let i = lo; i < hi; i++) {
        if (hit.has(i)) continue;
        if (notePitchMatches(d, pcOf(targets[i]))) { matchedIdx = i; break; }
      }
      if (matchedIdx >= 0) {
        hit.add(matchedIdx);
        practiceHitsRef.current += 1;
        if (d.vel != null) practiceVelsRef.current.push(d.vel);
        practiceTimesRef.current.push(Date.now() - (d.latencyMs || 0));
        practiceStreakRef.current += 1;
        if (practiceStreakRef.current > practiceBestStreakRef.current) practiceBestStreakRef.current = practiceStreakRef.current;
        setPracticeStreak(practiceStreakRef.current);
        // One sound per press (R1): an on-screen key already sounded itself as it went down, so it is not played again; MIDI keeps its echo
        // (a controller may have no sound of its own) and a note the mic heard was sounded by the learner. The mic is still shut for a moment
        // after a tap or an echo: the speaker is the app's own sound, never the learner's next note.
        if (d.source !== "mic") { if (d.source !== "screen") playPianoNote(targets[matchedIdx], 0.5, d.vel == null ? 1 : 0.12 + 0.88 * Math.min(1, d.vel / 127) ** 0.8); micMuteUntilRef.current = Date.now() + 450; }
        setPracticeHeard({ note: heardNote, ok: true });
        countHitPause();
        // "how many done" across the WHOLE drill: for a plain chord lo is 0, so
        // this is the original hit.size; for a progression the earlier chords
        // (all indices below the window) are already banked.
        const doneTotal = lo + hit.size;
        practiceIdxRef.current = doneTotal;
        setPracticeIdx(doneTotal);
        // The overlay reads hitIdxs as "which targets are complete": the chords before the window, plus the keys of this window that
        // are struck, by their own index (a chord struck top-first must not show its root as done and its top as still to play).
        setPracticeHitIdxs(grp >= 0 ? Array.from({ length: lo }, (_, i) => i).concat(Array.from(hit).sort((a, b) => a - b)) : Array.from(hit));
        const chordDone = hit.size >= hi - lo;
        const roll = chordTiming.current;
        if (hit.size===1) roll.first=performance.now();
        if (d.source==="mic" || d.freq!=null) roll.mic=true;
        if (chordDone && roll.first && hi-lo>1) {
          roll.groups++;
          roll.max=Math.max(roll.max,Math.round(performance.now()-roll.first));
        }
        // the chord, once, softly, below the learner's own keys (CHORD_DONE_VEL). Not for the drill's LAST chord: finishPractice ends the
        // drill with that chord in place of its click / reward (R1 review: the two used to sound together, a C major fanfare over D♭).
        if (chordDone && d.source !== "mic" && doneTotal < targets.length) {
          try { for (let i = lo; i < hi; i++) playPianoNote(targets[i], CHORD_DONE_DUR, CHORD_DONE_VEL); } catch (e) {}
          micMuteUntilRef.current = Date.now() + Math.round(CHORD_DONE_DUR * 1000);
        }
        if (doneTotal >= targets.length) finishPractice();
        else if (chordDone) {
          // progression drill: this chord is complete. The window is emptied and moved to the next chord, with nothing in it yet
          // (the old code pre-filled it, which is what froze the very first chord). Its tones may ring on for a moment (CHORD_RING_MS).
          // A plain chord/interval lesson has grp -1 and hi-lo = the whole target, so it can never land here (finishing is its only way out).
          practicePrevChordRef.current = { pcs: new Set(targets.slice(lo, hi).map(pcOf)), t: Date.now() };
          hit.clear();
          practiceChordGrpRef.current = hi;
        }
      } else {
        // A block chord keeps ringing after the first hit, and a learner who only
        // got some notes often replays the WHOLE chord to catch the rest — either
        // way the mic can re-report a note already matched. That's not a mistake,
        // just an echo of a correct note, so it must never count against accuracy
        // (or the streak — resetting a combo on a harmless echo would be unfair).
        // R1: only THIS window's struck tones, and the chord just finished while it can still ring (CHORD_RING_MS). Any other key is a
        // wrong key: before, a progression excused every tone of the whole path, so in C no white key was ever charged.
        const hpc = pcOf(heardNote), now = Date.now();
        const prevChord = practicePrevChordRef.current;
        const isRepeat = targets.some((tn, i) => i >= lo && i < hi && hit.has(i) && pcOf(tn) === hpc)
          || (!!prevChord && now - prevChord.t < CHORD_RING_MS && prevChord.pcs.has(hpc));
        // a monophonic microphone reading: micDoubt. A pitch the polyphonic microphone heard INSIDE a strike the gate accepted as this
        // chord: batchDoubt, the same rule by pitch class (its first reading is shown, not charged; again in another strike, it is charged).
        if (!isRepeat && !d.fromBatch && micDoubt(d, heardNote)) return;
        const unsure = !isRepeat && d.fromBatch === true && (d.uncertain || batchDoubt(heardNote, d.strike));
        // the other keys of one wrong strike (a wrong chord: three keys at once) are the same miss, not three
        const sameStrike = !isRepeat && !unsure && now - practiceStrikeRef.current < STRIKE_MS;
        if (!isRepeat && !unsure && !sameStrike) {
          practiceStrikeRef.current = now;
          practiceMissRef.current += 1;
          setPracticeMiss(practiceMissRef.current);
          practiceStreakRef.current = 0;
          setPracticeStreak(0);
          practiceNoteMissesRef.current.push(String(heardNote || "")); // Auto-Teach แม่นยำ (แผนข้อ 3): จดโน้ตที่พลาดจริงระหว่างซ้อม
          missSound();
          // Practice v4 §2.3 (block): the wrong strike is charged to the FIRST
          // still-unhit index of the current chord window (from
          // practiceChordGrpRef — the same window the matching loop above
          // walks). One rule, two modes: this is the block branch of it.
          try {
            const wlo = practiceChordGrpRef.current >= 0 ? practiceChordGrpRef.current : 0;
            const wwin = practiceChordGrpRef.current >= 0 ? (((lastSeq.current || {}).chordGroupSize) || targets.length) : targets.length;
            const whi = Math.min(targets.length, wlo + wwin);
            for (let wi = wlo; wi < whi; wi++) {
              if (!hit.has(wi)) { practiceWrongByIdxRef.current.set(wi, (practiceWrongByIdxRef.current.get(wi) || 0) + 1); break; }
            }
          } catch (e) {}
        }
        setPracticeHeard(unsure ? { note: heardNote, ok: false, doubt: true } : { note: heardNote, ok: isRepeat });
      }
    } else {
      const idx = practiceIdxRef.current;
      if (idx >= targets.length) return;
      const correct = notePitchMatches(d, pcOf(targets[idx]));
      if (correct) {
        practiceHitsRef.current += 1;
        if (d.vel != null) practiceVelsRef.current.push(d.vel); // MIDI-only signal — see scoreDynamics()
        practiceTimesRef.current.push(Date.now() - (d.latencyMs || 0)); // any input source — see scoreRhythm()
        practiceStreakRef.current += 1;
        if (practiceStreakRef.current > practiceBestStreakRef.current) practiceBestStreakRef.current = practiceStreakRef.current;
        setPracticeStreak(practiceStreakRef.current);
        if (d.source !== "mic") { if (d.source !== "screen") playPianoNote(targets[idx], 0.5, d.vel == null ? 1 : 0.12 + 0.88 * Math.min(1, d.vel / 127) ** 0.8); micMuteUntilRef.current = Date.now() + 450; }   // same: one sound per press (an on-screen key sounded itself), and no echo or mute for a mic-heard note
        setPracticeHeard({ note: heardNote, ok: true });
        countHitPause();
        const next = idx + 1;
        practiceIdxRef.current = next;
        setPracticeIdx(next);
        closeHelpLoop(idx, true);
        setPracticeHelp(null);
        if (next >= targets.length) finishPractice();
      } else {
        if (micDoubt(d, heardNote)) return;
        practiceMissRef.current += 1;
        setPracticeMiss(practiceMissRef.current);
        practiceStreakRef.current = 0;
        setPracticeStreak(0);
        practiceNoteMissesRef.current.push(String(targets[idx] || "")); // Auto-Teach แม่นยำ (แผนข้อ 3): โน้ตเป้าหมายที่ตอบผิด
        // Practice v4 §2.3 (seq): the note being waited on (practiceIdxRef) is
        // the one the learner got wrong — same rule as block's branch above.
        practiceWrongByIdxRef.current.set(idx, (practiceWrongByIdxRef.current.get(idx) || 0) + 1);
        setPracticeHeard({ note: heardNote, ok: false });
        // the 2nd and 3rd miss on one note play the note itself as help (below); every other charged miss gets the soft thud
        { const w = practiceWrongByIdxRef.current.get(idx) || 0; if (w !== 2 && w !== 3) missSound(); }
        closeHelpLoop(idx, false);
        /* P2-1 — help at the moment of need, not after the round. Second miss on the same note: play it so the learner HEARS what is
           wanted. Third: play the note before it and then it, the little slice that leads in. No extra penalty, and the mic is shut
           while the app speaks so its own help is never heard back as the learner's answer. */
        try {
          const wrongHere = practiceWrongByIdxRef.current.get(idx) || 0;
          if (wrongHere === 2 || wrongHere === 3) {
            const tgt = targets[idx];
            micMuteUntilRef.current = Date.now() + (wrongHere === 3 && idx > 0 ? 1800 : 1100);
            if (wrongHere === 3 && idx > 0) { playPianoNote(targets[idx - 1], 0.5); setTimeout(() => playPianoNote(tgt, 0.55), 650); }
            else playPianoNote(tgt, 0.55);
            setPracticeHelp({ idx, level: wrongHere });
            logUsage("practice", "help:" + wrongHere);
            openHelpLoop(idx, wrongHere);
          }
        } catch (e) {}
      }
    }
    clearTimeout(practiceHeardTimer.current);
    practiceHeardTimer.current = setTimeout(() => setPracticeHeard(null), 650);
  }
  practiceHandlerRef.current = handlePlayedNote; // keep fresh closure for the listeners

  // Shared by startPractice/restartPractice/switchPracticeChordStyle — always
  // releases whatever listener is currently open (there may be none, or a
  // live one left by a drill still in progress) and acquires a fresh one for
  // the drill about to (re)start. Centralizing this means every entry point
  // that starts a drill is guaranteed a live listener, instead of relying on
  // each caller to remember to reacquire one itself — see restartPractice()'s
  // header for the bug this fixes.
  /* ── every input, all the time ──
     This used to be an either/or: if a MIDI device answered, the microphone
     was never started at all. That is wrong for the way people actually
     practise — a learner with a MIDI controller plugged into the tablet may
     still be sitting at an acoustic piano, and a learner with neither still
     has the on-screen keys. All three routes are live simultaneously now
     (screen taps never went through here at all — they call the handler
     directly — but they were the ones being blamed for the other two).
     `dedupe` below is what makes running both listeners safe. */
  async function acquireListener(usePoly) {
    stopPracticeListeners();
    setPracticeSrc(null);
    // With a MIDI piano and a second open microphone, a pedal-held key
    // can turn up again in a delayed chord snapshot. Only mask that key.
    const ringing = new Map();
    const onDetect = (d) => {
      const now = performance.now();
      if (d.source === "midi") {
        ringing.set(d.note, now + (d.sustain ? 850 : 370));
      } else if (d.poly) {
        const notes = d.notes.filter(n => !(ringing.get(n) > now));
        if (!notes.length) return;
        d = { ...d, note: notes[0], notes };
      } else if (ringing.get(d.note) > now) return;
      practiceHandlerRef.current(d);
    };
    const srcs = [];
    const midiOk = await startMidiListener(onDetect, () => {
      srcs.push("midi"); setPracticeSrc({ type: "midi", all: srcs.slice() });
    });
    // started whether or not MIDI answered
    await startMicListener(
      onDetect,
      () => { srcs.push("mic"); setPracticeSrc({ type: midiOk ? "midi" : "mic", all: srcs.slice() }); },
      () => { if (!midiOk) setPracticeSrc({ type: "error" }); },
      usePoly ? { poly: true } : undefined
    );
  }

  // chordStyleOverride: replayDrill() below needs to grade against the style
  // a saved drill actually was (block vs. broken), which setChordStyle()
  // alone can't guarantee in time — that's a state update, and this function
  // would otherwise read the OLD chordStyle from its own closure before the
  // update lands. Every other caller omits it and gets today's normal
  // behavior (read the current chordStyle state).
  /* Started cold? (SCALE_WARM_MS above.) The id of one scale and hand, the note that a round of it was played, and the question itself. */
  function scaleSidOf(cell, h) { return cell ? scaleId(cell.typeId, cell.keyId) + "|" + (h === "left" ? "left" : "right") : ""; }
  // the full scale round on screen counts as played once one of its notes was pressed (a finished round always counts). It warms its own hand;
  // a round WITH THE LIGHTS also warms the other hand, because the lights showed the very keys that hand is about to find from memory.
  function touchScale(finished) {
    const cell = scaleCellRef.current;
    if (!cell || !(finished || practiceHitsRef.current + practiceMissRef.current > 0)) return;
    const now = Date.now();
    scaleTouchRef.current.set(scaleSidOf(cell, hand), now);
    if (practiceGuideRef.current !== "off") scaleTouchRef.current.set(scaleSidOf(cell, hand === "left" ? "right" : "left"), now);
  }
  function scaleWarmFor(cell, h) {
    if (!cell) return false;
    const now = Date.now(), t = scaleTouchRef.current.get(scaleSidOf(cell, h));
    return (typeof t === "number" && now - t < SCALE_WARM_MS) || scaleDemoHeard(cell.keyId, now);
  }
  function scaleWarmBoth(cell) { return { right: scaleWarmFor(cell, "right"), left: scaleWarmFor(cell, "left") }; }
  const warmFor = (h) => scaleWarmRef.current[h === "left" ? "left" : "right"] === true;

  async function startPractice(chordStyleOverride) {
    // IMPORTANT: SenseiView's practice button is wired as onClick={startPractice},
    // so React hands the MouseEvent here as the first argument — truthy, so
    // `(chordStyleOverride || chordStyle) === "block"` was always false when
    // tapped from the lesson page. A block progression then never seeded its
    // chord-by-chord windows and the practice piano merged all four chords'
    // finger numbers onto the keyboard (repeated notes showed conflicting
    // fingers, e.g. G = 3 in chord I but 1 in chord V). Accept ONLY real
    // style strings; any other truthy garbage (the event) falls back to state.
    const style0 = (chordStyleOverride === "block" || chordStyleOverride === "broken") ? chordStyleOverride : chordStyle;
    const cont = scaleContRef.current;   // this start is a follow-up step of the scale session on screen (startSpotPractice / resumeScale set it for this one call)
    scaleContRef.current = false;
    const seq = lastSeq.current;
    if (!seq || !seq.notes || !seq.notes.length) return;
    /* a guest's free preview (App.tsx guestStart): a drill is one use unless it is the lesson's own drill (the lesson paid for it). A spot drill of any other drill is no exception: the exemption that
       used to sit here keyed on lastSeq.isSpot, a flag that is never cleared, so it would have let the chat page's Practice button repeat the spot drill for free for ever.
       Owner decision 3 (2026-12-11): ONE counted use opens one scale session (one scale, one hand), and inside it the missed-notes drill and the return to the whole scale ride on that use. This
       start still goes THROUGH guestStart: it is told which session the start belongs to ({ scale }) and whether it is a follow-up step of the session open on this screen ({ ride }); guestStart
       lets it ride only when that is the session its own credit was opened for. Another scale, the other hand, another drill, or having left the practice screen (exitPractice clears
       scaleSessRef, and `cont` is set for one call only) is a counted start again. */
    const cell = scaleCellOfSeq(seq);
    const full = cell || (cont ? scaleCellOfSeq(scaleFullSeqRef.current) : null);
    const sid = full ? scaleId(full.typeId, full.keyId) + "|" + (hand === "left" ? "left" : "right") : "";
    const ride = cont && !!sid && sid === scaleSessRef.current;
    if (guestStart && !(sid ? guestStart("practice", { scale: sid, ride }) : guestStart("practice"))) return;
    scaleSessRef.current = sid;
    if (cell) scaleFullSeqRef.current = { ...seq };   // kept for "Back to the whole scale" while this screen stays open
    else if (!cont) scaleFullSeqRef.current = null;
    if (!cont) scaleOffFailsRef.current = 0;
    if (practiceActiveRef.current) touchScale(false);   // a scale round left midway for this start was still played
    scaleCellRef.current = cell;
    scaleWarmRef.current = scaleWarmBoth(cell);   // decided as the round starts: "started cold" is about what came before it
    practiceHandMixRef.current = false;
    practiceSchedRef.current = false;                  // this start may move the Pathway review schedule once
    // the guide: lights on unless the sequence asks for lights off. Lights off is a one-note-at-a-time idea (a scale); a missed-notes drill always shows its lights.
    const guide0 = seq.guide === "off" && !seq.isSpot && seq.mode !== "chord" && seq.mode !== "prog" ? "off" : "full";
    practiceGuideRef.current = guide0;
    setPracticeGuide(guide0);
    if (cell) scaleFullGuideRef.current = guide0;
    practiceRoundDoneRef.current = false;
    trackEvent("lesson_start", { kind: "drill", guest: !!isGuest });   // D4 funnel (analytics.ts)
    clearSeq(); // actually silence any still-ringing demo chord before the mic starts listening (clearSeq now really stops the audio, not just the UI state)
    practicePaidRef.current = false;   // a fresh run is unpaid
    let notes = seq.notes.slice();
    // A lesson that already comes back to its first note (melodic minor: up AND down, 15 notes) is the drill as it stands. Its fingers are the table's
    // fingers for the way up, then the same fingers backwards; the table read against all 15 notes left the way down without any.
    const closed = seq.mode === "scale" && endsWhereItBegan(notes);
    const up = closed ? wayUp(notes) : notes;
    practiceUpRef.current = up;
    practiceSpotSrcRef.current = seq.isSpot && seq.spotSrc ? seq.spotSrc : null;
    // finger numbers for the currently selected hand (falls back to the played fingers)
    const pf = practiceSpotSrcRef.current
      ? spotFingers(practiceSpotSrcRef.current, notes, hand)
      : closed ? scaleFingers(seq.key, seq.mode, up, notes.length, hand) : fingersForNotes(seq.key, seq.mode, seq.notes, hand);
    let fingers = pf || (seq.fingers && !practiceSpotSrcRef.current ? seq.fingers.slice() : []);
    // Right-hand-canonical copy for a later mid-drill hand switch to remirror
    // (see practiceBaseFingersRef) — demoFingers/seq.fingers already mirror
    // for whichever hand was active when the lesson was opened, so undo that
    // once here rather than assuming "right" was the original.
    practiceBaseFingersRef.current = fingers.length ? (hand === "left" ? fingers.slice().reverse() : fingers.slice()) : [];
    practiceAscRef.current = notes;
    // a full scale is drilled ascending THEN descending — same as the audio demo
    // and the app's own fingering rule ("descending = the same fingers in
    // reverse"), and correct for whichever hand is selected since `fingers` was
    // already recomputed for `hand` above. Chords / custom AI drills stay as-is.
    if (seq.mode === "scale" && notes.length > 1 && !closed) {
      notes = notes.concat(notes.slice(0, -1).reverse());
      if (fingers.length) fingers = fingers.concat(fingers.slice(0, -1).reverse());
    }
    practiceTargetRef.current = notes;
    practiceKeyRef.current = seq.key || null;
    practiceModeRef.current = seq.mode || "seq";
    practiceIdxRef.current = 0;
    // A chord PROGRESSION drilled block-style is graded chord-by-chord, not as
    // one big any-order soup: practiceChordGrpRef is the start of the chord being
    // struck (0 to begin with) and each completion moves it to the next chord's
    // window — see handlePlayedNote(). The hit set starts EMPTY (R1, 2026-12-13):
    // it used to be pre-filled with the first chord's indices, which the matcher
    // skips, so the first chord could never be struck. A plain chord/interval
    // lesson has no window (-1: the whole target, any order), and broken-style
    // grading never reads the set. Progression lessons (mode "prog") carry
    // per-chord sizes in seq.chordSizes — derive the uniform window from them
    // when they're all equal (all our progressions are triads, so they are), and
    // set seq.chordGroupSize once so the rest of the block-grading code can treat
    // both modes identically.
    const gs0 = chordWindowOf(seq, practiceModeRef.current, notes.length);
    const win0 = style0 === "block" && gs0 > 0;
    practiceChordGrpRef.current = win0 ? 0 : -1;
    practiceHitSetRef.current = new Set();
    practicePrevChordRef.current = null; practiceStrikeRef.current = 0; batchDoubtRef.current = new Map();
    // Persist the derived uniform window back onto lastSeq so every other
    // reader (handlePlayedNote's window, restartPractice, the drill-deck save)
    // sees the same size without re-deriving chordSizes each time.
    if (win0 && !seq.chordGroupSize) lastSeq.current = { ...seq, chordGroupSize: gs0 };
    practiceHitsRef.current = 0;
    practiceMissRef.current = 0;
    practiceNoteMissesRef.current = [];   // Auto-Teach แม่นยำ (แผนข้อ 3): เริ่มรอบใหม่ = จดใหม่
    helpIvRef.current = null; practiceWrongByIdxRef.current = new Map(); practiceLastWrongRef.current = new Map(); // Practice v4 §2.3: per-index miss counts reset with every fresh drill (start)
    // Derive from lastSeq.isSpot (same pattern as restartPractice below) rather
    // than trusting a pre-set flag: startSpotNote() sets the ref BEFORE calling
    // this function, and a plain `= false` here ran synchronously in the same
    // tick — wiping it before any note could be heard, so a spot round was
    // forever graded as a full one (spotUsed never set, "perfect" farmable).
    practiceIsSpotRef.current = !!(seq && seq.isSpot); // a spot run stays a spot run; a fresh full drill was never one
    practicePauseRef.current = 0;   // TIGA loop signals reset with every fresh drill — same lifecycle as the counters above
    practiceLastHitRef.current = 0;
    practiceVelsRef.current = [];
    chordTiming.current={ first:0, max:0, mic:false, groups:0 };
    practiceTimesRef.current = [];
    practiceStreakRef.current = 0;
    practiceBestStreakRef.current = 0;
    practiceLabelRef.current = seq.label || "";
    practiceStageIdRef.current = seq.stageId || null;
    practiceBossGroupRef.current = seq.bossGroup || null;
    practiceActiveRef.current = true;
    setPracticeTarget(notes);
    setPracticeFingers(fingers);
    setPracticeLabel(seq.label || "");
    setPracticeIdx(0);
    setPracticeHitIdxs([]);
    setPracticeMiss(0);
    setPracticeHeard(null);
    setPracticeHelp(null);
    setPracticeSrc(null);
    setPracticeTune(null);
    setPracticeStreak(0);
    setPracticeResult(null);
    tuneOffsetRef.current = 0; // re-learn tuning for whatever piano is used now
    setPracticeOpen(true);
    getAC(); // unlock/resume audio inside the click gesture
    // Block-style chord/interval/progression practice needs the polyphonic mic
    // path so several notes struck together on a real piano can each be heard —
    // the default monophonic detector only ever names the loudest one.
    await acquireListener((seq.mode === "chord" || seq.mode === "prog") && style0 === "block");
  }

  // Resets a drill's progress and starts it over — from either the mid-drill
  // "Restart" button or the result screen's "Play Again". Deliberately does
  // NOT touch the mic/MIDI listener. An earlier version of this fix made it
  // reacquire one unconditionally (to fix "Play Again" leaving a dead
  // listener — see finishPractice(), which used to stop it on every finish),
  // and that DID work — verified by counting real acquisition attempts — but
  // broke worse on real phones/tablets: repeatedly tearing down and rebuilding
  // a getUserMedia() mic stream is itself exactly the kind of rapid
  // stop/restart cycle iOS Safari (and some Android WebViews) can silently
  // botch — the stream opens, the UI looks ready, but no audio actually comes
  // through, for that round and every one after. The real fix is to never
  // tear the listener down between rounds at all: finishPractice() no longer
  // stops it (practiceActiveRef alone already makes it ignore anything heard
  // on the result screen), so the SAME listener started once by
  // startPractice()/replayDrill() just keeps running, correctly configured,
  // for every subsequent round — nothing to reacquire, nothing to race.
  function restartPractice(chordStyleOverride) {
    // Same MouseEvent guard as startPractice above — switchPracticeChordStyle
    // passes a proper string, but restartPractice is ALSO wired directly to
    // buttons (ผิดพลาด/Play Again), which would smuggle the event in here too.
    const styleR = (chordStyleOverride === "block" || chordStyleOverride === "broken") ? chordStyleOverride : chordStyle;
    if (practiceActiveRef.current) touchScale(false);   // a scale round restarted midway was still played, with the guide it had (a finished one was noted by finishPractice)
    /* restartPractice({ guide: "off" | "full" }) is the same round again with the lights off or back on (the scale result's "Now lights off" /
       "One more look with the lights"). Only that exact shape changes the guide: a style string or the click event a button hands over leaves it
       as it was. The choice lives in this hook, not on lastSeq, so the next Practice tap on the lesson page starts the way that page asks. */
    const guideR = chordStyleOverride && typeof chordStyleOverride === "object" && (chordStyleOverride.guide === "off" || chordStyleOverride.guide === "full") ? chordStyleOverride.guide : null;
    if (guideR && guideR !== practiceGuideRef.current && !(lastSeq.current || {}).isSpot && practiceModeRef.current !== "chord" && practiceModeRef.current !== "prog") {
      if (scaleCellRef.current && guideR === "full") { try { logUsage("scale", "stepdown"); } catch (e) {} }   // lights off was too much for now: back to the lights
      practiceGuideRef.current = guideR;
      setPracticeGuide(guideR);
      if (scaleCellRef.current) scaleFullGuideRef.current = guideR;
    }
    practiceRoundDoneRef.current = false;   // a new round; practicePaidRef is deliberately left alone (a replay pays nothing of the session's own reward)
    scaleWarmRef.current = scaleWarmBoth(scaleCellRef.current);   // after any round of the same scale and hand it is true: the replay is warm
    practiceHandMixRef.current = false;
    practiceIdxRef.current = 0;
    // Re-derive the chord-by-chord windows from the CURRENT seq (lastSeq), not
    // from startPractice's closure — a mid-drill Block⇄Broken switch (see
    // switchPracticeChordStyle) lands here after its setChordStyle() has NOT
    // yet been applied to state, so the style must arrive as an argument.
    const seqR = lastSeq.current;
    const tgtR = practiceTargetRef.current;
    const gsR = chordWindowOf(seqR, practiceModeRef.current, tgtR.length);
    const winR = styleR === "block" && gsR > 0;
    practiceChordGrpRef.current = winR ? 0 : -1;
    practiceHitSetRef.current = new Set();   // empty, as in startPractice (R1): nothing of the first chord is struck yet
    practicePrevChordRef.current = null; practiceStrikeRef.current = 0; batchDoubtRef.current = new Map();
    // Persist the derived window back onto lastSeq (same as startPractice does)
    // so the PracticeOverlay's chordGroupSize prop — read from lastSeq at render
    // time, right after this restart — lights only the CURRENT chord's notes.
    // Without this, a mid-drill Block⇄Broken switch on a progression merged all
    // four chords' finger numbers onto the keyboard (repeated notes across
    // chords showed conflicting fingers — e.g. G as 3 in I but 1 in V).
    if (winR && seqR && !seqR.chordGroupSize) lastSeq.current = { ...seqR, chordGroupSize: gsR };
    practiceHitsRef.current = 0;
    practiceMissRef.current = 0;
    practiceNoteMissesRef.current = [];   // Auto-Teach แม่นยำ (แผนข้อ 3): เริ่มรอบใหม่ = จดใหม่
    helpIvRef.current = null; practiceWrongByIdxRef.current = new Map(); practiceLastWrongRef.current = new Map(); // Practice v4 §2.3: per-index miss counts reset with every fresh drill (restart/Play Again)
    practiceIsSpotRef.current = practiceTargetRef.current && (lastSeq.current || {}).isSpot ? true : practiceIsSpotRef.current; // a restart of a spot drill stays a spot run (lastSeq.isSpot set by startSpotPractice below)
    practicePauseRef.current = 0;   // TIGA loop signals reset with every fresh drill — same lifecycle as the counters above
    practiceLastHitRef.current = 0;
    practiceVelsRef.current = [];
    chordTiming.current={ first:0, max:0, mic:false, groups:0 };
    practiceTimesRef.current = [];
    practiceStreakRef.current = 0;
    practiceBestStreakRef.current = 0;
    practiceActiveRef.current = true;
    setPracticeIdx(0);
    setPracticeHitIdxs([]);
    setPracticeMiss(0);
    setPracticeHeard(null);
    setPracticeHelp(null);
    setPracticeStreak(0);
    setPracticeResult(null); // "Play Again" from the result screen returns to the live drill
  }

  // switch Block ⇄ Broken WHILE already inside a practice session (interval and
  // every chord topic share the "chord" practice mode, so this covers both) —
  // restarts the current attempt since block vs. broken grade completely
  // differently (all-at-once vs. one-at-a-time). Unlike a plain restart, this
  // ONE case genuinely needs a fresh listener — block vs. broken need
  // different mic modes (polyphonic vs. monophonic) — so it's the only
  // caller that still tears down and reacquires.
  async function switchPracticeChordStyle() {
    if (practiceModeRef.current !== "chord" && practiceModeRef.current !== "prog") return;
    playUi("click");
    const next = chordStyle === "block" ? "broken" : "block";
    setChordStyle(next);
    restartPractice(next); // pass the new style — state hasn't updated yet inside restartPractice
    getAC();
    await acquireListener(next === "block");
  }

  // Drill Deck — replay a past drill straight from its saved best-record,
  // bypassing playSequence()/lastSeq's usual "demo just played on the piano"
  // path entirely. use-voice-tutor.ts's own voice-launched practice flow
  // already sets lastSeq.current directly the same way (see its header), so
  // this is a proven pattern, not a new one. If this drill graded a Pathway
  // stage or Boss Challenge originally, replaying it still can (chasing a
  // better tier/clearing a boss later), since stageId/bossGroup ride along
  // with the rest of the saved record — same as any fresh attempt.
  function replayDrill(entry) {
    if (!entry || !entry.notes || !entry.notes.length) return;
    const style = entry.mode === "chord" && entry.chordStyle ? entry.chordStyle : chordStyle;
    if (style !== chordStyle) setChordStyle(style); // keep the persistent toggle in sync for next render; startPractice(style) below doesn't wait on it
    lastSeq.current = { notes: entry.notes, mode: entry.mode, key: entry.key, label: entry.label, stageId: entry.stageId, bossGroup: entry.bossGroup, chordGroupSize: entry.chordGroupSize || null, fingers: null,
      ...(entry.scaleType && entry.keyId ? { scaleType: entry.scaleType, keyId: entry.keyId } : {}) };   // a scale replayed from the Drill Deck is the same full scale round: it earns the same marks
    startPractice(style);
  }

  /* ── Practice Mode v4 A1 — Spot Drill ("ซ้อมเฉพาะโน้ตที่พลาด") ──
     Cuts a subset drill of ONLY the missed notes/chords from the JUST-FINISHED
     round (practiceWrongByIdxRef, §2.3) and starts it immediately, reusing the
     ordinary startPractice() machinery. Contracts honored here (plan §2.2):
     T2 — buildSpotTarget emits mode:"seq" for scale/seq cuts, and
          startPractice only expands `seq.mode === "scale"`, so the subset is
          NEVER double-expanded. E0-verified; startPractice untouched.
     T3 — buildSpotTarget never creates stageId/bossGroup fields, so a spot
          round can never markPathDone/markBossDone or overwrite a real
          stage's Drill Deck record shape.
     T4 — block cuts are whole chords with chordGroupSize/chordSizes
          re-derived, so the block grading window stays honest.
     T6 — the drill's own bpm rides along so the coach keeps working.
     Fires "practice","spot:start" usage (D1) and bumps "games" weekly only —
     "perfect" stays reserved for full rounds (finishPractice's own gate). */
  function startSpotPractice() {
    const seq = lastSeq.current || {};
    const tgt = practiceTargetRef.current;
    if (!tgt || !tgt.length) return null;
    const spot = buildSpotTarget({
      target: tgt,
      ascNotes: practiceAscRef.current,
      mode: practiceModeRef.current,
      chordGroupSize: (seq.chordGroupSize) || 0,
      chordSizes: seq.chordSizes,
      // from the result screen the live map and list are already flushed: the finished round's own copies are what the drill is cut from
      wrongByIdx: practiceWrongByIdxRef.current.size ? practiceWrongByIdxRef.current : practiceLastWrongRef.current,
      fallbackPcs: practiceNoteMissesRef.current.length ? practiceNoteMissesRef.current : practiceMissSnapshotRef.current,
      label: practiceLabelRef.current || seq.label || "",
      bpm: (tgt.find(n => n && typeof n.bpm === "number" && n.bpm > 0) || {}).bpm ?? null,
      key: practiceKeyRef.current,
    });
    if (!spot || !spot.notes || !spot.notes.length) return null; // nothing to drill — button stays honest
    // cut from a scale (or from a drill that was itself cut from one): the notes keep the fingers they have in that scale, for whichever hand is in use
    const spotSrc = practiceSpotSrcRef.current
      || (practiceModeRef.current === "scale" && practiceKeyRef.current ? { key: practiceKeyRef.current, mode: "scale", up: (practiceUpRef.current.length ? practiceUpRef.current : practiceAscRef.current).slice(), target: tgt.slice() } : null);
    lastSeq.current = { notes: spot.notes, mode: spot.mode, key: spot.key, label: spotLabel(spot.label, lang), chordGroupSize: spot.chordGroupSize || null, chordSizes: spot.chordSizes, fingers: null, isSpot: true, spotBpm: spot.bpm, spotCap: SPOT_CAP_NOTES, ...(spotSrc ? { spotSrc } : {}) };
    startSpotNote();
    return spot;
  }
  // startSpotNote: like replayDrill's hand-off, minus chordStyle override —
  // a spot cut replays in the style it was graded in (block windows arrive
  // pre-cut as whole chords, so block still grades correctly).
  function startSpotNote() {
    practiceIsSpotRef.current = true;
    try { logUsage("practice", "spot:start"); } catch (e) {}
    scaleContRef.current = true;   // a follow-up step of whatever is on screen: inside a scale session it rides on that session's use (see startPractice)
    startPractice();
  }
  /* "Back to the whole scale" after a missed-notes round: puts the scale's own sequence back (the one startSpotPractice replaced on lastSeq) and
     starts it, with the lights as that scale was last played unless a guide is given. A follow-up step like the drill it returns from, so it goes
     through startPractice and its guestStart call. Returns false when there is no scale to go back to (nothing was kept, or the screen was left). */
  function resumeScale(guide) {
    const saved = scaleFullSeqRef.current;
    if (!saved || !saved.notes || !saved.notes.length) return false;
    lastSeq.current = { ...saved, guide: guide === "off" || guide === "full" ? guide : scaleFullGuideRef.current };
    scaleContRef.current = true;
    startPractice();
    return true;
  }

  function exitPractice() {
    /* Leaving early still pays for what you actually played. A drill you gave
       up on halfway is still half a drill of practice, and paying nothing for
       it taught people to avoid the hard ones. Capped per day so it cannot
       become a tap-in-tap-out coin tap. */
    if (!practicePaidRef.current && practiceHitsRef.current >= 4 && takeEarn("partial")) {
      earnCoins(Math.min(EARN.practice, practiceHitsRef.current * EARN.partial));
      gainExp(6, { quest: true });
    }
    // leaving a full scale round before its last note (usage: how often lights off is abandoned midway)
    if (practiceActiveRef.current && scaleCellRef.current) { try { logUsage("scale", "exit:" + practiceGuideRef.current); } catch (e) {} }
    if (practiceActiveRef.current) touchScale(false);   // what was played of it still warms the next round of that scale (scaleTouchRef outlives the screen)
    practicePaidRef.current = false;
    practiceActiveRef.current = false;
    /* The scale session ends with the screen: nothing can be resumed, and a guest's next start is a counted start again.
       Leaving from a missed-notes drill that was cut from the scale puts the scale's own sequence back first, so the lesson page's Practice button
       starts the whole scale the page is about, not the handful of notes last drilled (lastSeq.isSpot is otherwise never cleared). */
    if (scaleFullSeqRef.current && (lastSeq.current || {}).isSpot) lastSeq.current = { ...scaleFullSeqRef.current };
    scaleSessRef.current = ""; scaleFullSeqRef.current = null; scaleContRef.current = false; scaleCellRef.current = null; scaleOffFailsRef.current = 0;
    stopPracticeListeners();
    clearTimeout(practiceHeardTimer.current);
    setPracticeOpen(false);
    setPracticeHeard(null);
    setPracticeResult(null);
  }

  /* One finished round. Two different "once"s live here (bug fix, 2026-12-11):
       - once per ROUND (practiceRoundDoneRef): the round is recorded and its result is shown. Before the fix a "play again" round returned at
         the first line, because the SESSION was already paid: it was never logged and the learner got no result at all.
       - once per startPractice (practicePaidRef, `firstFinish` below): the session's own reward and what must not repeat with every replay —
         logPractice (the daily streak and practice log), coins, EXP, the gem request, the weekly counts, the memory streak, the AI flourish,
         the Jev next-step call and the lesson_complete funnel event. No coin amount changed: a replay round simply pays none of them.
     The first-time reward of a scale mark (owner decision 1) is neither: it is paid once EVER per mark, at the round that earns it. */
  function finishPractice() {
    const total = practiceTargetRef.current.length;
    if (practiceRoundDoneRef.current) return;      // one result per round
    practiceRoundDoneRef.current = true;
    const firstFinish = !practicePaidRef.current;  // the first finished round of this startPractice
    const hits = practiceHitsRef.current;
    const miss = practiceMissRef.current;
    const accuracy = hits + miss > 0 ? pctOf(hits, hits + miss) : 100;
    const label = practiceLabelRef.current;
    const bestStreak = practiceBestStreakRef.current;
    // Memory Streak — was this stage actually due for SRS review right now?
    // Captured before markPathAccuracy() below reschedules it (which would
    // otherwise make it read as "not due" by the time this check ran).
    const wasDueStage = !!practiceStageIdRef.current && getDueReviews().stages.some(s => s.id === practiceStageIdRef.current);
    practiceActiveRef.current = false; // handlePlayedNote no-ops on anything heard while the result screen is up — that's all "stop listening" actually requires
    clearTimeout(practiceHeardTimer.current);
    // Overlay stays open — the result now renders in-place (see practiceResult
    // below) instead of exiting to a chat text summary the learner had to go
    // find on a different page. The mic/MIDI listener is deliberately left
    // running (NOT stopped here) — see restartPractice()'s header for why
    // tearing it down between rounds, even to correctly reacquire it, is
    // itself the source of a worse bug on real devices.

    if (firstFinish) logPractice(accuracy, total);   // the drill's length in notes: the daily chest counts a result of 15+ (earned-chest CHEST_MIN_NOTES)
    try { planRecordRound(label || "drill", accuracy, readActLog()); } catch (e) {}   // before the round is logged, so "previous" is the previous round
    logActivity("drill", label || "drill", hits, miss, Math.max(20, total * 2));
    const dyn = scoreDynamics(practiceVelsRef.current);
    if (dyn) logActivity("drill", label || "drill", dyn.ok, dyn.miss, 0, "dynamics");
    // Simultaneous attacks are not successive beats.
    const rhythm = chordTiming.current.groups ? null : scoreRhythm(practiceTimesRef.current);
    if (rhythm) logActivity("drill", label || "drill", rhythm.ok, rhythm.miss, 0, "rhythm");
    // the tutor's spaced memory (SM-2-lite: an improving struggle's interval GROWS with every call) hears one round per startPractice, like the Pathway
    // schedule below: since replay rounds are recorded, calling it for each would stretch the interval x2 per round of one sitting
    if (firstFinish) recordMemory(label, accuracy);
    // Auto-Teach แม่นยำ (แผนข้อ 1+3): flush โน้ตที่พลาดรอบนี้เข้า memory — ครูจะรู้ว่า "โน้ตไหน" ไม่ใช่แค่ "เพลงไหน"
    try {
      const noteMisses = (practiceNoteMissesRef.current || []).slice(0, 12);
      practiceNoteMissesRef.current = [];
      practiceMissSnapshotRef.current = noteMisses.slice(0, 6); // Learning Data v1: สำเนาสำหรับ practice-done event (ref โดน flush ที่นี่แล้ว — ตัว dispatch อยู่ท้าย finish)
      recordNoteMisses(noteMisses);
      // Auto Teaching 2.0 (Phase C): the closed loop also APPENDS the measured
      // before/after to the server-side teaching_outcomes table (append-only;
      // RLS restricts inserts to own rows) so the back office's
      // admin_strategy_effectiveness sees cross-device data, not just this
      // device's localStorage. Best-effort — analytics never breaks practice.
      const atRec = recordTipOutcome(label, weightedStruggles());   // วงจรปิด (ข้อ 6): tip ที่เคยแนะนำเรื่องนี้ไว้ → เทียบก่อน/หลัง
      if (atRec && atRec.resolved && atRec.strategyId) {
        sb.auth.getUser().then(({ data: u }) => {
          const uid = u && u.user && u.user.id;
          if (!uid) return;
          const beforeAcc = atRec.before && atRec.before[0] ? atRec.before[0].acc : null;
          const afterAcc = atRec.outcome && atRec.outcome.after != null ? atRec.outcome.after : null;
          const outcome = atRec.outcome && atRec.outcome.improved === true ? "improved" : atRec.outcome && atRec.outcome.improved === false ? "worse" : "same";
          return sb.from("teaching_outcomes").insert({
            student_id: uid,
            session_id: atRec.id,
            strategy_id: atRec.strategyId || "unknown",
            actions: [],
            initial_states: (atRec.before || []).map(b => ({ label: b.label, accuracy: b.acc })),
            signals: { topic: atRec.topic || null, source: "practice-drill" },
            message_shown: atRec.topic || null,
            performance_before: beforeAcc,
            performance_after: afterAcc,
            outcome,
          }).then(() => {}, () => {});
        }).catch(() => {});
      }
    } catch (e) { /* best-effort — ไม่มีทางพังหน้าสรุปผล */ }

    // Personal best, per drill (+chord-style when relevant — block vs. broken
    // grade completely differently, see switchPracticeChordStyle). Accuracy and
    // streak track independently since a run might set one record without the
    // other. Computed BEFORE granting the reward below, so a genuine new best
    // can pay a small bonus on top — every other feature's per-drill best this
    // gamification pass added (belts, speed ranks, the ladder, Posture Streak)
    // rewards genuine improvement specifically; Practice Mode never did.
    const bestKey = practiceModeRef.current === "chord" ? `${label}|${chordStyle}` : label;
    const bests = readPracticeBests();
    const firstEver = Object.keys(bests).length === 0;   // nothing was ever finished on this device before this round (lesson_complete: first)
    const prevBest = bests[bestKey] || null;
    const isNewBest = !prevBest || accuracy > prevBest.accuracy || bestStreak > prevBest.bestStreak;
    /* Practice pays DOUBLE a Pathway chapter: playing something is harder than
       reading about it, and the economy should say so. Accuracy and a genuine
       new best add on top, so a sloppy run still pays but a good one pays
       properly. */
    /* Practice is the thing we most want repeated, so it pays like it. A base,
       a quarter of the accuracy, the best streak of the run, and a real bonus
       for beating your own record: a sloppy run still pays, a good one pays
       several times a Pathway chapter. */
    const streakBonus = Math.min(20, bestStreak * 2);
    if (firstFinish) {
      earnCoins((EARN.practice + Math.round(accuracy / 4) + streakBonus + (isNewBest ? 25 : 0)) * accMult(accuracy));
      gainExp(20 + Math.round(accuracy / 5) + (isNewBest ? 10 : 0), { quest: true }); // 20–40 EXP scaled by accuracy, +10 on a genuine new best
    }
    practicePaidRef.current = true;
    /* Gems, and ONLY here. They are deliberately much rarer than coins: a drill
       has to come in at 90%+ to qualify at all, it pays one gem rather than a
       handful, and the server caps how many a day can be granted — gems are
       protected by a database trigger precisely so the client cannot mint
       them, so this asks and the server decides. If the RPC is not deployed
       yet the call simply fails and no gem is granted; coins are unaffected. */
    if (firstFinish && (accuracy >= 70 || isNewBest) && grantPracticeGem) grantPracticeGem();
    // Weekly challenges — "games"/"perfect" used to only ever bump from Play
    // Along's finishSong(), so Practice Mode could never complete 6 of the
    // week's 9 rotating challenge types. hits = notes actually played correctly.
    // Spot drills (practiceIsSpotRef) count toward "games" — a finished drill is
    // a finished drill — but NEVER toward "perfect": a 4-note subset is not a
    // full round, and claiming per-note perfects from it would farm the stat.
    if (firstFinish && bumpWeekly) { bumpWeekly("games", 1); if (hits && !practiceIsSpotRef.current) bumpWeekly("perfect", hits); }
    writePracticeBest(bestKey, {
      accuracy: Math.max(accuracy, prevBest ? prevBest.accuracy : 0),
      bestStreak: Math.max(bestStreak, prevBest ? prevBest.bestStreak : 0),
      at: Date.now(),
      // the last four rounds' accuracy, oldest first, so "clean three times" / "missed twice" is read from what happened (plan 27 · P2-2)
      hist: [...(prevBest && Array.isArray(prevBest.hist) ? prevBest.hist : []), accuracy].slice(-4),
      // Drill Deck — replay data, always refreshed to the drill just played
      // regardless of whether accuracy/streak improved (unlike the two
      // fields above, this isn't a "max", just "what this drill currently
      // is"). practiceAscRef, not practiceTargetRef: the ASCENDING-only
      // notes, before startPractice()'s own up+down scale expansion —
      // replayDrill() below feeds this back into startPractice() the same
      // way a fresh lastSeq from playSequence() would, so it must match
      // that pre-expansion shape or a scale would double-expand.
      notes: practiceAscRef.current.slice(),
      mode: practiceModeRef.current,
      key: practiceKeyRef.current,
      chordGroupSize: (lastSeq.current && lastSeq.current.chordGroupSize) || null,
      label,
      stageId: practiceStageIdRef.current,
      bossGroup: practiceBossGroupRef.current,
      chordStyle: practiceModeRef.current === "chord" ? chordStyle : null,
      // which scale this is (Pathway type and key), so a Drill Deck replay is the same full scale round
      ...(scaleCellRef.current ? { scaleType: scaleCellRef.current.typeId, keyId: scaleCellRef.current.keyId } : {}),
    });

    // Practice v4 A1/A2 flush: snapshot this round's per-index miss map for the
    // result screen (chips render from it via useSpotData) BEFORE the refs reset,
    // then clear for the next run. Same flush point as practiceMissSnapshotRef
    // above — the finish boundary is the only place both are consistent.
    let wrongByIdxSnap = {};
    try { wrongByIdxSnap = Object.fromEntries(practiceWrongByIdxRef.current); } catch (e) {}
    practiceLastWrongRef.current = practiceWrongByIdxRef.current;   // kept for the missed-notes drill the result offers (startSpotPractice)
    practiceWrongByIdxRef.current = new Map();

    // Pathway completion — requires actually passing THIS stage's own drill,
    // not just having opened the lesson (see learnTopic()'s header comment).
    // pathUnlocked only fires the first time a stage crosses the bar; playing
    // it again afterward (e.g. chasing a better tier) updates the accuracy/
    // tier silently without re-showing the unlock celebration.
    let pathUnlocked = null;
    if (practiceStageIdRef.current && accuracy >= PATH_PASS_ACCURACY) {
      const wasAlreadyDone = pathDoneSet().has(practiceStageIdRef.current);
      markPathDone(practiceStageIdRef.current);
      /* The review schedule moves ONCE per startPractice (review 2026-12-12). markPathAccuracy multiplies the stored interval on every call (x2.5 at
         90%+), and since replay rounds are recorded a sitting of four good rounds took a stage from 1 to 50 days. The first passing round of the
         start schedules; a later round of the same start only raises the best (the tier badge), never the interval. */
      if (!practiceSchedRef.current) { markPathAccuracy(practiceStageIdRef.current, accuracy); practiceSchedRef.current = true; }
      else raisePathBest(practiceStageIdRef.current, accuracy);
      if (!wasAlreadyDone) pathUnlocked = { label, tier: pathTier(accuracy) };
    }

    // Group Boss Challenge — a combined run across a whole group's stages, so
    // it's graded on its own (higher) bar rather than folding into any single
    // stage's tier/SRS schedule. First-time clears get a bonus on top of the
    // normal accuracy-scaled reward, same "capstone feels bigger" reasoning as
    // the milestone bonuses elsewhere in the reward economy.
    let bossDefeated = null;
    if (practiceBossGroupRef.current && accuracy >= BOSS_PASS_ACCURACY) {
      const groupId = practiceBossGroupRef.current;
      const wasAlreadyDone = bossDoneSet().has(groupId);
      markBossDone(groupId);
      if (!wasAlreadyDone) {
        bossDefeated = { groupId, label };
        earnCoins(50);
        gainExp(75, { quest: true });
      }
    }

    // Memory Streak — credit for reviewing a stage that was actually due,
    // pass or fail (see wasDueStage above): showing up for the review is the
    // habit being rewarded, same "showing up counts" treatment as every
    // other per-feature streak this pass added.
    let memoryStreak = null;
    if (firstFinish && wasDueStage) {
      const r = bumpMemoryStreak();
      if (r.bumped) {
        earnCoins(5 + (r.tierUp ? 10 : 0));
        gainExp(10 + (r.tierUp ? 25 : 0), { quest: true });
        memoryStreak = r;
      }
    }

    // One sound cue for the whole result, not one per celebration — several
    // of the above can land on the same drill (a due review that also sets
    // a new best, say), and firing playUi() once per event would layer them
    // into a muddle instead of one clean cue. Loudest event wins.
    const cue = bossDefeated || (memoryStreak && memoryStreak.tierUp) || pathUnlocked ? "levelup" : isNewBest || memoryStreak ? "reward" : "click";
    /* A whole scale (up and back to its first note, any number of octaves) ends RESOLVED: its own tonic chord, soft, under the last note the
       learner played (docs/music-and-emotion-principles.md: a clear resolution on the learner's final note, soft success sounds, no stinger).
       It takes the place of the small click / reward blip, which are fixed pitches and would sit across a chord in another key; a real
       celebration (a stage unlocked, a boss, a memory tier) keeps its fanfare and the chord stays out of its way. playPianoNote keeps each
       of its pitches out of the microphone's detector for as long as it sounds, like every note the app plays back. */
    const tgtNow = practiceTargetRef.current;
    const wholeScale = practiceModeRef.current === "scale" && !practiceIsSpotRef.current && tgtNow.length >= 9 && endsWhereItBegan(tgtNow);
    /* A Block chord drill (a chord, an interval, a chord path) ends the same way, on its own last chord (R1 review): the soft "that chord
       is done" sound every chord of the drill gets, here in place of the click / reward, never on top of them (a C major fanfare over a
       D♭ chord). A celebration keeps its fanfare alone. The window is still the last chord's: handlePlayedNote calls this before moving it. */
    let blockEnd = null;
    if (!wholeScale && (practiceModeRef.current === "chord" || practiceModeRef.current === "prog") && chordStyle === "block" && practiceIdxRef.current >= tgtNow.length && tgtNow.length) {
      const grpE = practiceChordGrpRef.current;
      const loE = grpE >= 0 ? grpE : 0;
      const hiE = grpE >= 0 ? Math.min(tgtNow.length, grpE + (((lastSeq.current || {}).chordGroupSize) || tgtNow.length)) : tgtNow.length;
      blockEnd = tgtNow.slice(loE, hiE);
    }
    if (blockEnd && blockEnd.length && cue !== "levelup") {
      try { blockEnd.forEach(n => playPianoNote(n, CHORD_DONE_DUR, CHORD_DONE_VEL)); } catch (e) {}
    } else if (wholeScale && cue !== "levelup") {
      try {
        const up = wayUp(tgtNow);
        const chord = up.length >= 5 ? [up[0], up[2], up[4]] : [up[0]];
        // one second and soft: playPianoNote keeps its pitches out of the microphone's detector while they sound, and the scale's first note is one of them,
        // so the chord must be over before a learner can have read the result, tapped a button and played that note again
        setTimeout(() => { try { chord.forEach(n => playPianoNote(n, 1, 0.3)); } catch (e) {} }, 140);
      } catch (e) {}
    } else playUi(cue);

    /* ── a full one-octave scale round of the Pathway's scale card: the only round that may change a mark (scale-progress.ts) ──
       Recorded for the hand and the guide of THIS round: lights on at 75% earns 🔦, lights off at 85% earns 🌙, a lights-off pass on a
       later day ☀️. "First try" is counted from the notes that drew no wrong press (wrongByIdx), never worked back from the percentage.
       The first-time reward of a mark (10 / 20 / 40 coins and the same EXP, owner decision 1) is claimed right here and paid through
       the same earnCoins / gainExp a finished session uses: claimScaleReward writes the payment down next to the mark and returns 0 for
       every later claim, on this device or after a merge, so a replay, a second device or a ☀️ check a month later pays nothing again.
       Two rounds change no mark (review 2026-12-12): one whose hand was switched after its first note (practiceHandMixRef: it measured
       neither hand), and, for ☀️ only, one that was not started cold (scaleWarmRef: the store records its later-day pass like a same-day one). */
    let scaleRes = null;
    const cellNow = scaleCellRef.current;
    if (cellNow && !practiceIsSpotRef.current && total > 0 && !practiceHandMixRef.current) {
      try {
        const handNow = hand === "left" ? "left" : "right", guideNow = practiceGuideRef.current === "off" ? "off" : "full";
        const cell = { typeId: cellNow.typeId, keyId: cellNow.keyId, hand: handNow };
        const relit = Object.keys(wrongByIdxSnap).length;   // notes that drew at least one wrong press (with the lights off: the notes whose light came back)
        const levelBefore = scaleLevel(readScaleMap(), cell);
        const warm = warmFor(handNow);
        const last = saveScaleRound({ ...cell, guide: guideNow, accuracy, firstTry: Math.max(0, total - relit), total, warm });
        const reward = claimScaleReward(last, last.event);
        let rewardCoins = 0, rewardExp = 0;
        if (reward > 0) {
          /* not a "quest" activity: the round itself already counted once. Paid with `fixed`: an admin-run event's coinMult / expMult, which boosts
             every other coin and EXP the app pays (earnCoins / gainExp in use-gamification.ts), does not touch this bonus (owner decision 1 of
             2026-12-11: fixed and visible, no multiplier; the amount promised before the round is the amount paid). The result line still states
             what was really credited, read back from the wallet and from today's EXP log. */
          const dk = dayKey(), expOfDay = () => { try { return Number((readPracticeLog()[dk] || {}).exp) || 0; } catch (e) { return 0; } };
          const c0 = getCoins(), e0 = expOfDay();
          earnCoins(reward, { fixed: true }); gainExp(reward, { reason: "scalemark", fixed: true });
          const dc = getCoins() - c0, de = expOfDay() - e0;
          rewardCoins = dc > 0 ? dc : reward; rewardExp = de > 0 ? de : reward;   // nothing readable (no storage): the amount that was asked for
        }
        const passed = accuracy >= (guideNow === "off" ? SCALE_MEM_PASS : SCALE_LIT_PASS);
        if (guideNow === "off" && !passed) scaleOffFailsRef.current += 1;
        logUsage("scale", "round:" + guideNow + ":" + (passed ? "pass" : "retry"));
        if (guideNow === "off" && relit > 0) logUsage("scale", "relit:" + relit);
        if (last.level > levelBefore) { logUsage("scale", "mark:" + last.level + ":" + (handNow === "left" ? "l" : "r")); trackEvent("scale_mark", { level: last.level }); }
        if (last.event === "kept") trackEvent("scale_kept", { gap_days: last.gapDays });
        scaleRes = { ...last, offFails: scaleOffFailsRef.current, reward, rewardCoins, rewardExp, warm };
      } catch (e) { scaleRes = null; }
    }
    if (cellNow && !practiceIsSpotRef.current) touchScale(true);   // the next round of this scale and hand is warm (scaleWarmFor)

    /* ── TIGA teaching loop (P2 wiring, owner-approved direction): analyze
       this drill with the model alongside the result reveal. Real signals in —
       accuracy, repeated errors, pauses (now actually counted per hit gap),
       rhythm and dynamics percentages — the policy picks a strategy, the KB
       appends a teach tip. All local/no network cost, and it still works for
       guests (whose AI flourish below is skipped). prevBest tells the loop
       whether accuracy moved vs. the learner's own bar. Null on any failure —
       the loop is an enhancement, never a crash path (same convention as
       kbTipFor). ── */
    runFinishTeachingAndResult({ label, total, hits, miss, accuracy, bestStreak, dyn, rhythm, prevBest, isNewBest, pathUnlocked, bossDefeated, memoryStreak, wrongByIdx: wrongByIdxSnap, spotUsed: practiceIsSpotRef.current === true, // captured BEFORE the flag reset above? no — this runs first; the reset is after the event dispatch
      firstFinish, firstEver, scale: scaleRes, guide: practiceGuideRef.current,
      scaleBack: practiceIsSpotRef.current === true && !!scaleFullSeqRef.current && !!scaleSessRef.current });   // a missed-notes round inside a scale session: the result offers the way back to the whole scale
  }
  /* The teaching loop + result hand-off, as its own async step (bug fix
     2026-09-21): runTeachingLoopForPractice() is async (runOnce() has been
     `async` since the Phase 0 skeleton), so its verdict can only be read
     after an await. finishPractice() itself stays synchronous — the drill
     bookkeeping above (rewards, records, sounds) all still happens in the
     same tick the last note lands — and only the loop call + the result
     reveal happen a microtask later. The AI flourish runs after the loop so
     its prompt still gets the real tigaTip context. */
  async function runFinishTeachingAndResult(ctx) {
    const { label, total, hits, miss, accuracy, bestStreak, dyn, rhythm, prevBest, isNewBest, pathUnlocked, bossDefeated, memoryStreak, wrongByIdx: wrongByIdxSnap, spotUsed: isSpotRun, firstFinish, firstEver, scale, guide, scaleBack } = ctx;
    const weekAgoAccuracy = (() => { try {
      const m = JSON.parse(localStorage.getItem("tg_memory") || "null");
      if (!m || !Array.isArray(m.recent)) return null;
      const prev = m.recent.find(r => r.label === label && r.t !== dayKey());
      return prev && prev.acc != null ? prev.acc : null;   // "last time BEFORE this attempt" — the day-keyed guard keeps today's own just-recorded entry from reading as "a week ago"
    } catch (e) { return null; } })();
    const rhythmPct = rhythm ? pctOf(rhythm.ok, rhythm.ok + rhythm.miss) : null;
    const tigaLoop = await queuedUntilTiga(m => m.runTeachingLoopForPractice({
      accuracy,
      repeatedErrors: bestStreak === 0 && miss >= 2 ? miss : (miss >= 4 ? miss : 0),
      // miss >= 2 with a broken combo is the loop's own "repeated error"
      // shape; a high miss count alone (>= 4) reads as repeated errors even
      // when the streak survived. passMisses → repeatedErrorLabel for the KB tip.
      repeatedErrorLabel: label,
      pauses: practicePauseRef.current,
      rhythmScore: rhythmPct,
      speedRatio: null,
      weekAgoAccuracy,
    }, { lang: modelLang(lang) }));   // verdict speaks the app's current language (th/en/zh; any extra language is read as English: the loop's own tables are th/en/zh and an unknown language fell back to Thai) — queuedUntilTiga(fn) wraps runTeachingLoopForPractice(stats, opts)
    /* runTeachingLoopForPractice is now properly async (the same bug was
       found independently by verify-autoteach on main and by this branch's
       e2e) — awaited above, so tigaTip is the REAL resolved loop result. */
    const tigaTip = tigaLoop && tigaLoop.response ? { text: tigaLoop.response.text, strategyId: tigaLoop.decision ? tigaLoop.decision.strategy_id : null, states: tigaLoop.states } : null;

    // D4 funnel; a number, never a name. Once per startPractice (a replay round is not a second lesson); `first` marks the very first drill ever finished on this device
    if (firstFinish) trackEvent("lesson_complete", { kind: "drill", guest: !!isGuest, accuracy: Math.round(Number(accuracy) || 0), ...(firstEver ? { first: true } : {}) });
    const aiNow = !isGuest && firstFinish;   // the AI flourish and the Jev call below: once per startPractice, never for a guest
    const roll = chordTiming.current;
    setPracticeResult({ chordSpreadMs: roll.groups && !roll.mic ? roll.max : null, label, total, hits, miss, accuracy, bestStreak, dyn, rhythm, prevBest, isNewBest, pathUnlocked, bossDefeated, memoryStreak, aiText: null, aiLoading: aiNow, tigaTip, wrongByIdx: wrongByIdxSnap, spotUsed: isSpotRun,
      scale: scale || null, guide: guide === "off" ? "off" : "full", scaleBack: !!scaleBack, replay: !firstFinish });

    // Jev practice-next (admin ⚡ toggle): after the result reveals, one ~70-500ms
    // call picks the best next step from THIS round's real signals — replay the
    // same drill / move to the next stage / attempt the group boss / open the
    // Coach. Grounds the recommendation in accuracy vs. the pass bar, misses,
    // and what actually unlocked this round (pathUnlocked/bossDefeated). Fails
    // silently to no nudge — the result screen never depends on Jev. Attached
    // only if the user is still on THIS result (setPracticeResult replaces on a
    // new drill, and the label check below matches PracticeOverlay's own guard).
    if (aiNow) {
      jevTask("practice-next", {
        label,
        accuracy,
        miss,
        bestStreak,
        rhythmPct,
        passed: pathUnlocked != null || (practiceStageIdRef.current ? accuracy >= PATH_PASS_ACCURACY : accuracy >= 70),
        stageUnlocked: pathUnlocked != null,
        bossDefeated: bossDefeated != null,
        isNewBest,
        weekAgoAccuracy,
      }, {}, 2500).then(r => {
        const n = jevChoice(r.answers && r.answers.next);
        if (r.ok && n && (n === "replay" || n === "next_stage" || n === "boss" || n === "coach")) {
          setPracticeResult(prev => (prev && prev.label === label ? { ...prev, jevNext: n } : prev));
        }
      }).catch(() => {});
    }

    // Self-learning outcome reinforcement (owner's Model Lab switch gates it
    // inside the learner): this attempt's accuracy vs the learner's own bar
    // nudges the chosen strategy's confidence a bounded step. Fire-and-forget
    // — the result screen never waits on it and guests store nothing.
    if (tigaTip && tigaTip.strategyId) {
      queuedUntilTiga(m => m.reinforceTeachingOutcome({ strategyId: tigaTip.strategyId, accuracy, prevAccuracy: weekAgoAccuracy }).catch(() => {}));
    }

    // Auto-Teach แม่นยำ (แผนข้อ 8): ประกาศจังหวะ "เพิ่งจบซ้อม" ให้ครูคาราใน App.tsx (ผลซ้อมเพิ่งรู้ = จังหวะสอนที่ดีที่สุด)
    // Learning Data v1 (§2/§5/§15): พ่วงข้อมูลดิบของรอบซ้อมนี้ไปด้วย — accuracy/
    // จำนวนพลาด/ความยาวรอบ/สถานะสถิติ — ทุกอย่างเป็น "สิ่งที่วัดได้" ไม่ใช่ความเห็น
    // AI (§2); ผู้ฟังที่บันทึกลง learning_observations คือ App.tsx.
    try { window.dispatchEvent(new CustomEvent("tiga:practice-done", { detail: { accuracy, isNewBest, label,
      songId: label || null, noteMisses: practiceMissSnapshotRef.current || [],
      durationSec: practiceTimesRef.current.length ? Math.round((Date.now() - practiceTimesRef.current[0]) / 1000) : null,
      attempts: total, misses: miss,
      scoreBefore: typeof weekAgoAccuracy === "number" ? weekAgoAccuracy : null,
      strategyId: tigaTip && tigaTip.strategyId ? tigaTip.strategyId : null,
      strategyText: tigaTip && tigaTip.text ? tigaTip.text : null,
      spotUsed: isSpotRun === true, // Practice v4 D1: ต่อยอด event เดิม — ผู้ดูแลเห็น adoption ของ Spot Drill ได้จาก event เดียวกัน
      replay: !firstFinish,   // a "play again" round of the same start (recorded like any round since 2026-12-11; a listener that must act once per session can tell)
      wrongByIdx: wrongByIdxSnap } })); } catch (e) {}
    practiceIsSpotRef.current = false; // flag consumed for this run (set again by the next startSpotPractice); isSpotRun captured before this reset
    // Bonus AI flourish on top of an already-complete local result — fetched
    // standalone (not through the shared chat thread/callClaude) so it can
    // render right inside the result screen instead of forcing a page/chat
    // navigation. Skipped quietly for guests, same as before: practice itself
    // stays fully free during the trial, this is just a nice-to-have on top.
    // The loop's verdict now also feeds the prompt: the AI gets the SAME
    // structured signals + chosen strategy + KB tip as data, so its message
    // extends the model's teaching decision instead of possibly contradicting
    // it (spec §21 — the loop OBSERVE→…→RESPOND, the provider renders it).
    if (aiNow) {
      const loopCtx = tigaTip
        ? `\n\n[TIGA MODEL ANALYSIS — follow this teaching decision, do not contradict it.\nStrategy: ${tigaTip.strategyId || "none"}\nSignals: accuracy ${accuracy}%, misses ${miss}, pauses ${practicePauseRef.current}${rhythmPct != null ? `, rhythm ${rhythmPct}%` : ""}${weekAgoAccuracy != null ? `, last time ${weekAgoAccuracy}%` : ""}\nStates: ${tigaTip.states.map(s => `${s.state}@${s.probability.toFixed(2)}`).join(", ") || "none"}\nModel message: ${tigaTip.text}]`
        : "";
      const fb = lang === "th"
        ? `ผู้เรียนเพิ่งฝึกเล่น "${label}" บนเปียโน เล่นถูกครบ ${total} โน้ต ความแม่นยำ ${accuracy}% (เล่นผิดระหว่างทาง ${miss} ครั้ง) คอมโบสูงสุด ${bestStreak} โน้ตติด ในฐานะครูเปียโน TiGA ช่วยชมและให้กำลังใจสั้นๆ อบอุ่น แล้วแนะนำ 1-2 จุดที่ควรฝึกต่อให้ดีขึ้น ตอบกระชับเป็นภาษาไทย ไม่ต้องระบุชื่อโน้ต${loopCtx}`
        : lang === "zh"
        ? `学员刚在钢琴上练习了"${label}"，完成全部 ${total} 个音，准确率 ${accuracy}%（中途失误 ${miss} 次），最高连击 ${bestStreak} 个音。作为 TiGA 钢琴老师，请简短温暖地表扬鼓励，并给出 1-2 个可继续提升的小建议。简洁中文回答，不要列音名${loopCtx}`
        : xl(lang, `The learner just practiced "${label}" on piano, completing all ${total} notes at ${accuracy}% accuracy (${miss} wrong notes along the way), with a best combo of ${bestStreak} notes in a row. As TiGA the piano teacher, give a short, warm word of praise and encouragement, then 1-2 tips to improve next. Be concise; no note names needed.${loopCtx}`);
      fetchChatCompletion({ message: fb, conversationHistory: [], system: THEORY_REF, stream: false, feature: "practice-tip" })
        .then(txt => setPracticeResult(prev => (prev && prev.label === label ? { ...prev, aiText: txt || null, aiLoading: false } : prev)))
        .catch(() => setPracticeResult(prev => (prev && prev.label === label ? { ...prev, aiLoading: false } : prev)));
    }
  }
  /* PracticeOverlay takes the guide and the way back to the whole scale as props (`guide`, `resumeScale`). Where the glue in PianoApp does not pass them it
     finds the same two in scaleOnScreen (scale-progress-store.ts), written here on every render, so lights off never depends on a prop somebody still has
     to wire. `cell` is the scale of the round on screen ({ typeId, keyId }, null for any other drill): the overlay shows what that round would pay for
     the first time. */
  scaleOnScreen.guide = practiceGuide === "off" ? "off" : "full";
  scaleOnScreen.resumeScale = resumeScale;
  scaleOnScreen.cell = scaleCellRef.current;
  scaleOnScreen.warm = warmFor(hand);   // a warm round's live screen never promises the ☀️ reward
  /* the same three as values for PianoApp, which hands them to PracticeOverlay as props (integration 2026-12-11): scaleCell = scaleOnScreen.cell,
     scaleWarm = scaleOnScreen.warm, practiceGuide = scaleOnScreen.guide */
  const scaleCell = scaleCellRef.current, scaleWarm = warmFor(hand);
  return { scaleCell, scaleWarm, practiceOpen, setPracticeOpen, practiceTarget, setPracticeTarget, practiceFingers, setPracticeFingers, practiceLabel, setPracticeLabel, practiceIdx, setPracticeIdx, practiceHitIdxs, setPracticeHitIdxs, practiceMiss, setPracticeMiss, practiceHeard, setPracticeHeard, practiceHelp, practiceSrc, setPracticeSrc, practiceTune, setPracticeTune, practiceStreak, setPracticeStreak, practiceResult, setPracticeResult, practiceActiveRef, practiceTargetRef, practiceKeyRef, practiceModeRef, practiceAscRef, practiceIdxRef, practiceHitSetRef, practiceHitsRef, practiceMissRef, practiceVelsRef, practiceTimesRef, practiceStreakRef, practiceBestStreakRef, practiceLabelRef, practiceWrongByIdxRef, practiceHandlerRef, practiceHeardTimer, tuneOffsetRef, notePitchMatches, handlePlayedNote, startPractice, restartPractice, switchPracticeChordStyle, exitPractice, finishPractice, replayDrill, startSpotPractice, practiceGuide, resumeScale };
}
