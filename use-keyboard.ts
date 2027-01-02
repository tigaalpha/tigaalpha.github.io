import { useState, useRef, useEffect, useCallback } from "react";
import { getFingers, TRIAD_FINGER_LH, TRIAD_FINGER_RH, stopAllPianoNotes, playPianoNote, playUi, getAC, PROG_FINGER_RH, PROG_FINGER_LH, lessonSpelling, setDisplaySpelling } from "./music-engine";
/* ── use-keyboard.ts ──
   Owns the on-screen keyboard's display state (lit note/keys, finger
   numbers, the persistent fingering chart, chord voicing style, hand
   selection, octave) plus two imperative playback APIs built on top of it:
   playSequence()/clearSeq() (AI-taught demos - chat's free-text note
   detector, pathway's "LEARN THIS" demo, the replay/pause controls) and
   record/playback of the learner's own playing (handleMainKey/toggleRecord/
   playClip/stopClip). Extracted from PianoApp verbatim - no logic changes.

   Unlike use-payment.ts/use-gamification.ts, this hook needs NO params and
   NO top-level-helper exports: every non-moving identifier it touches
   (getFingers, TRIAD_FINGER_LH/RH, stopAllPianoNotes, playPianoNote,
   playUi, getAC) was already a clean ./music-engine import. Confirmed by
   an exhaustive per-function free-variable trace, not a keyword search.

   Two related pieces of PianoApp state deliberately stay OUTSIDE this hook
   (left inline in PianoApp, reading this hook's returned `hand`/calling its
   returned `clearSeq`):
   - The page-navigation effect (`if (page !== "sensei") clearSeq()`) - the
     only reason to thread `page` in would be this one line.
   - Practice Mode's own hand-switch fingering-recompute effect - it reads
     this hook's `hand` but writes practice-mode's own (not yet extracted,
     Phase 3.4) practiceFingers/practiceOpen/practice*Ref state, so it can't
     be cleanly owned by either hook alone yet.
   `critiqueRecording` (sends a recorded clip to the AI teacher) also stays
   in PianoApp - it depends on chat state (Phase 3.8, not yet extracted)
   and payment state, not just keyboard state; it keeps referencing this
   hook's `clipRef`/`recordingRef`/`stopClip` by their same bare names,
   same as always, since PianoApp destructures this hook's return locally. ── */
export function useKeyboard() {
  const [litNote, setLitNote] = useState(null);
  const [litSet, setLitSet] = useState(null);   // multiple simultaneously-lit keys, for block-chord demos
  const [fingerMap, setFingerMap] = useState({});
  const [fingerChart, setFingerChart] = useState(null); // {label, notes:[{note,finger}], mode} — persistent chart
  useEffect(() => { try { if (localStorage.getItem("tg_test_hook") === "1") (window as any).__tgTest = { ...((window as any).__tgTest || {}), setFingerChart, playSequence }; } catch (e) {} }, []);   // test-only door (smoke tests load a lesson without the chat)
  // How chord demos are voiced: one note at a time (broken/arpeggiated) or all
  // together (block). Toggling replays the current chord immediately in the
  // new style — comparing both is the whole point (triad/7th/tension/slash/
  // block/pad chord topics all go through the same "chord" demo mode).
  const [chordStyle, setChordStyle] = useState("broken"); // "broken" | "block"
  const [seqIsChord, setSeqIsChord] = useState(false);
  const [hand, setHand] = useState("right");   // "right" | "left"

  const [pianoOct, setPianoOct] = useState(4);   // base octave for the on-screen keyboard

  const [recording, setRecording] = useState(false);
  const [hasClip, setHasClip] = useState(false);
  const [playingClip, setPlayingClip] = useState(false);

  const [hasSeq, setHasSeq] = useState(false);          // is there a sequence to practice?
  const [seqPlaying, setSeqPlaying] = useState(false);  // is the demo actively lighting up/sounding right now?

  const seqTimers = useRef([]);
  const lastSeq = useRef(null);   // remembers last played sequence for the replay button
  // every note the last demo sounds (its chord / scale plus the resolution tail of a leaning chord): the Teacher page fits its
  // keyboard to these, so a lesson with no finger chart (card 10's 9ths) is fitted too and no lit key falls off the keyboard
  const [seqNotes, setSeqNotes] = useState(null);

  // recompute the fingering chart instantly when the hand is switched
  useEffect(() => {
    setFingerChart(prev => {
      if (!prev) return prev;
      let fingers = null;
      if (prev.key) {
        fingers = getFingers(prev.key, prev.mode, hand);
        if (fingers && prev.notes.length > fingers.length) fingers = fingers.concat(fingers.slice().reverse().slice(1)).slice(0, prev.notes.length);
      } else if (prev.gs) fingers = prev.notes.map((_, i) => (hand === "left" ? [5, 3, 1, 5] : [1, 3, 5, 5])[i % 4]);   // a Hit Chords lesson (root-3-5-octave per chord): every chord keeps its fingers when the hand changes, not only the first three notes
      else if (prev.mode === "prog") fingers = prev.notes.flatMap(() => (hand === "left" ? PROG_FINGER_LH : PROG_FINGER_RH).slice());
      else if (prev.mode === "chord" || (prev.mode === "seq" && prev.notes.length === 3)) {
        fingers = hand === "left" ? TRIAD_FINGER_LH : TRIAD_FINGER_RH;
      }
      if (!fingers) return prev;
      const pairs = prev.notes.map((p, i) => ({ note: p.note, finger: fingers[i] != null ? fingers[i] : null }));
      return { ...prev, notes: pairs };
    });
  }, [hand]);

  function clearSeq() {
    seqTimers.current.forEach(t => clearTimeout(t));
    seqTimers.current = [];
    setLitNote(null);
    setLitSet(null);
    setFingerMap({});
    setSeqPlaying(false);
    stopAllPianoNotes(); // actually silence a still-ringing demo, not just reset its UI state
  }

  /* Play a sequence: ascending then descending, with finger numbers */
  function playSequence(parsed, styleOverride) {
    clearSeq();
    lastSeq.current = parsed;   // remember for replay
    setHasSeq(true);            // enable the Practice button
    setSeqPlaying(true);
    const { notes, mode } = parsed;
    setSeqIsChord(mode === "chord" || mode === "prog");
    /* A leaning chord's resolution (card 10: parsed.tail, chords built by buildStageDemoSeq from the type's `resolve`): struck and
       lit as blocks right after the demo, in either style, so the demo ends on the chord it leans to. Sound and light only:
       Practice reads `notes`, never the tail. */
    const tail = Array.isArray(parsed.tail) && parsed.tail.length ? parsed.tail.filter(ch => Array.isArray(ch) && ch.length) : [];
    setSeqNotes(notes.concat(...tail));
    const TAIL_GAP = 1100, TAIL_DUR = 2.4;
    const playTail = (startMs) => {   // returns when the last tail chord has rung out
      tail.forEach((ch, ci) => {
        const t = setTimeout(() => { ch.forEach(n => playPianoNote(n, TAIL_DUR)); setLitNote(null); setLitSet(ch); setFingerMap({}); }, startMs + ci * TAIL_GAP);
        seqTimers.current.push(t);
      });
      return startMs + (tail.length - 1) * TAIL_GAP + TAIL_DUR * 1000;
    };
    /* One name for every note (2026-12-13): the lesson's own spelling (parsed.spelled, what its text prints: D♭ in a minor 2nd
       from C, B♭ in F) names its notes on the finger chart and in Practice too. Every sequence that starts here replaces the
       last one's names, and one without a spelling clears them, so a lesson's names never reach the next thing played.
       clearSeq() leaves them alone on purpose: it is also Practice's "silence the demo" as the round opens (startPractice),
       and clearing there would take the names away the moment they are needed. */
    const spell = lessonSpelling(notes, parsed.spelled);
    setDisplaySpelling(spell ? { map: spell.map } : null);

    // recompute fingering for the currently selected hand
    let fingers = parsed.fingers;
    if (parsed.key) {
      // key-based scale/chord: recompute exactly for that key + hand
      fingers = getFingers(parsed.key, mode, hand);
      // a melodic minor lesson lists the way up AND down (15 notes): the way down reuses the same fingers backwards
      if (fingers && notes.length > fingers.length) fingers = fingers.concat(fingers.slice().reverse().slice(1)).slice(0, notes.length);
    } else if (!fingers) {
      // no explicit fingers provided — fall back to a sensible default
      if (mode === "chord" && notes.length === 3) fingers = hand === "left" ? TRIAD_FINGER_LH : TRIAD_FINGER_RH;
      else if (mode === "prog") fingers = notes.flatMap(() => (hand === "left" ? PROG_FINGER_LH : PROG_FINGER_RH).slice());
      else if (mode === "seq" && notes.length === 3) fingers = hand === "left" ? TRIAD_FINGER_LH : TRIAD_FINGER_RH;
    }
    // else: use the explicit fingers passed in (e.g. transposed lesson demo)

    // build a persistent fingering chart (ascending notes + finger numbers)
    if (fingers) {
      const pairs = notes.map((n, i) => ({ note: n, finger: fingers[i] != null ? fingers[i] : null }));
      setFingerChart({ label: parsed.label, notes: pairs, mode, key: parsed.key || null, gs: parsed.prog && parsed.chordGroupSize === 4 ? 4 : 0, names: spell ? spell.names : null });
    } else {
      setFingerChart(null);
    }

    // Chords can be voiced two ways: broken (one note at a time, like the
    // scale/sequence path below) or block (every note struck together, so
    // the full triad/7th/tension/slash/pad-chord shape is heard and seen at
    // once). Triads, sevenths, tension, block/slash/pad-chord topics all
    // share this same "chord" demo mode, so the toggle covers all of them.
    if ((mode === "chord" || mode === "prog") && (styleOverride || chordStyle) === "block") {
      // A chord PROGRESSION taught block-style plays one chord at a time —
      // hear the I chord bloom, then the V, then the vi — instead of every
      // triad in the progression sounding at once (which is just noise).
      // parsed.chordGroupSize (notes per chord, from the Hit Chords lesson)
      // splits the target into uniform windows; a plain chord/interval lesson
      // has no chordGroupSize and keeps the original single-strike behavior.
      // Block style grouping: a chord PROGRESSION carries per-chord sizes in
      // parsed.chordSizes (one entry per chord — [3,3,3,3] for triads, which
      // sums to notes.length); derive the uniform strike window from them when
      // they're all equal. A plain chord/interval lesson has neither and keeps
      // the original single-strike behavior. (The old check —
      // chordSizes.length === notes.length, 4 vs 12 — was never true, so every
      // block progression fell through to "strike everything at once" and
      // merged all four chords' finger numbers onto the keyboard: repeated
      // notes showed conflicting fingers, e.g. G as 3 in I but 1 in V.)
      const sizes = Array.isArray(parsed.chordSizes) ? parsed.chordSizes : null;
      const uniform = sizes && sizes.length > 0
        && sizes.reduce((a, b) => a + b, 0) === notes.length
        && sizes.every(s => s === sizes[0]) ? sizes[0] : 0;
      const groupSize = parsed.chordGroupSize > 0 ? parsed.chordGroupSize : uniform;
      const useGs = groupSize > 0 && groupSize < notes.length && notes.length % groupSize === 0 ? groupSize : 0;
      if (useGs > 0) {
        const dur = 2.2, gap = 900; // per-chord strike, then let it ring before the next
        const fmap0 = {};
        if (fingers) notes.forEach((n, i) => { if (fingers[i] != null) fmap0[n] = fingers[i]; });
        for (let c = 0; c < notes.length; c += useGs) {
          const chordNotes = notes.slice(c, c + useGs);
          const t = setTimeout(() => {
            chordNotes.forEach(n => playPianoNote(n, dur));
            setLitSet(chordNotes);
            const cf = {};
            if (fingers) chordNotes.forEach((n, i) => { if (fingers[c + i] != null) cf[n] = fingers[c + i]; });
            setFingerMap(cf);
          }, (c / useGs) * gap);
          seqTimers.current.push(t);
        }
        const tEnd = setTimeout(() => { setLitSet(null); setFingerMap({}); setSeqPlaying(false); }, (notes.length / useGs) * gap + dur * 1000 + 200);
        seqTimers.current.push(tEnd);
        return;
      }
      const dur = tail.length ? 2.0 : 2.6;
      const strike=parsed.partner?.length?[...new Set([...notes,...parsed.partner])]:notes;
      strike.forEach(n => playPianoNote(n, dur));
      setLitSet(strike);
      const fmap = {};
      if (fingers) notes.forEach((n, i) => { if (fingers[i] != null) fmap[n] = fingers[i]; });
      setFingerMap(fmap);
      const endAt = tail.length ? playTail(1800) : dur * 1000;   // the tension rings, then the chord it leans to
      const tEnd = setTimeout(() => { setLitSet(null); setFingerMap({}); setSeqPlaying(false); }, endAt + 200);
      seqTimers.current.push(tEnd);
      return;
    }

    /* A chord PROGRESSION taught broken (the Hit Chords lesson: mode "chord" with chordGroupSize notes per chord) is played forward
       only, chord by chord: I, then V, then vi, then IV. Mirroring the whole list, as a single chord is mirrored below, played the
       progression and then played it BACKWARDS (IV, vi, V, I from the top note down), which is not that progression at all. */
    const progGs = mode === "chord" && parsed.chordGroupSize > 0 && parsed.chordGroupSize < notes.length && notes.length % parsed.chordGroupSize === 0 ? parsed.chordGroupSize : 0;
    let order, fingerOrder;
    if (parsed.trainer || parsed.oneWay) {
      order = notes;
      fingerOrder = notes.map((_,i)=>fingers?.[i]??null);
    } else if (progGs) {
      order = notes;
      fingerOrder = fingers ? fingers.slice() : notes.map(() => null);
    } else if (mode === "chord") {
      /* a broken chord is taught low to high and back down to the starting note (owner, 2026-10-28) */
      order = notes.concat(notes.slice(0, -1).reverse());
      const fc = fingers ? fingers.slice() : notes.map(() => null);
      fingerOrder = fc.concat(fc.slice(0, -1).reverse());
    } else if (mode === "prog") {
      // chord progression: play each chord's notes broken bottom-up, then a
      // longer breath before the next chord (like the demo's bar boundaries).
      order = notes;
      fingerOrder = fingers ? fingers.slice() : notes.map(() => null);
    } else {
      // scales/sequences: ascending then descending (skip duplicate top note)
      const up = notes.slice();
      /* a lesson that already comes back down by itself (starts and ends on the same note: every scale now, melodic minor always) is played as written;
         appending a second descent used to play the way back, then climb again */
      const holdsDescent = notes.length > 2 && notes[0] === notes[notes.length - 1];
      const down = holdsDescent ? [] : notes.slice(0, -1).reverse();
      order = up.concat(down);
      const fUp = fingers ? fingers.slice() : notes.map(() => null);
      const fDown = holdsDescent ? [] : fingers ? fingers.slice(0, -1).reverse() : notes.slice(0, -1).map(() => null);
      fingerOrder = fUp.concat(fDown);
    }

    const interval = parsed.trainer && parsed.bpm ? 60000/Math.min(120,Math.max(40,parsed.bpm)) : mode === "chord" ? 398 : mode === "prog" ? 430 : 1094;  // 50% slower per request (was 199/547)
    const dur = mode === "chord" ? 2.5 : mode === "prog" ? 1.7 : 1.54;       // note length scaled to match

    // prog mode breathes between chords: notes inside a chord come at `interval`,
    // then the first note of the NEXT chord waits an extra bar-boundary gap.
    // (chordSizes e.g. [3,3,3,3] — must sum to notes.length, else falls back.)
    let at = null;
    if (mode === "prog" && parsed.chordSizes && parsed.chordSizes.reduce((a, b) => a + b, 0) === notes.length) {
      at = [];
      let t = 0;
      parsed.chordSizes.forEach((sz, ci) => {
        for (let j = 0; j < sz; j++) { at.push(t); t += interval; }
        if (ci < parsed.chordSizes.length - 1) t += 260; // breath between chords
      });
    } else if (progGs) {
      at = [];
      let t = 0;
      for (let i = 0; i < notes.length; i++) { if (i > 0 && i % progGs === 0) t += 260; at.push(t); t += interval; }
    }
    // test door (tg_test_hook): what this demo is about to play, in order, so a harness can check it without listening
    try { if ((window as any).__tgTest) (window as any).__tgTest.lastDemo = { mode, order: order.slice(), at: at ? at.slice() : null, fingers: fingerOrder.slice(), tail: tail.map(ch => ch.slice()) }; } catch (e) {}

    order.forEach((n, i) => {
      const delay = at ? at[i] : i * interval;
      const t = setTimeout(() => {
        playPianoNote(n, dur);
        if(parsed.partner?.[i]){
          playPianoNote(parsed.partner[i],dur);
          setLitSet([parsed.partner[i],n]);
        } else setLitNote(n);
        const fg = fingerOrder[i];
        setFingerMap(fg != null ? { [n]: fg } : {});
      }, delay);
      seqTimers.current.push(t);
    });
    const totalMs = at ? at[at.length - 1] : order.length * interval;
    const endAt = tail.length ? playTail(totalMs + 400) : totalMs;   // the broken chord walks back to its root, a breath, then the chord it leans to
    const tEnd = setTimeout(() => { setLitNote(null); setLitSet(null); setFingerMap({}); setSeqPlaying(false); }, endAt + 400);
    seqTimers.current.push(tEnd);
  }

  function togglePlayPause() {
    playUi("click");
    if (seqPlaying) clearSeq();       // stop right away — no need to wait it out
    else if (lastSeq.current) playSequence(lastSeq.current); // "once more" = restart the same demo from the top
  }

  function toggleChordStyle() {
    playUi("click");
    const next = chordStyle === "block" ? "broken" : "block";
    setChordStyle(next);
    // Progression lessons (mode "prog") teach in both voicings too — same
    // replay behaviour as "chord" mode lessons below.
    if (lastSeq.current && (lastSeq.current.mode === "chord" || lastSeq.current.mode === "prog")) playSequence(lastSeq.current, next);
  }

  // replay the last taught sequence (for the replay button on the piano)
  function replayLast() {
    if (lastSeq.current) playSequence(lastSeq.current);
  }

  // ── record & play back your own playing (on-screen keyboard) ──
  const recordingRef = useRef(false);
  const recStartRef = useRef(0);
  const recEventsRef = useRef([]);
  const clipRef = useRef([]);
  const clipTimersRef = useRef([]);

  const handleMainKey = useCallback((n) => {
    if (recordingRef.current) recEventsRef.current.push({ note: n, t: Date.now() - recStartRef.current });
  }, []);

  function stopClip() {
    clipTimersRef.current.forEach(clearTimeout);
    clipTimersRef.current = [];
    setPlayingClip(false);
    setLitNote(null);
  }

  function toggleRecord() {
    if (recordingRef.current) {
      recordingRef.current = false;
      setRecording(false);
      clipRef.current = recEventsRef.current.slice();
      setHasClip(clipRef.current.length > 0);
    } else {
      stopClip();
      getAC();
      recEventsRef.current = [];
      recStartRef.current = Date.now();
      recordingRef.current = true;
      setRecording(true);
      setHasClip(false);
    }
  }

  function playClip() {
    const clip = clipRef.current;
    if (!clip.length || recordingRef.current) return;
    stopClip();
    getAC();
    setPlayingClip(true);
    clip.forEach(ev => {
      const t = setTimeout(() => { playPianoNote(ev.note, 0.7); setLitNote(ev.note); }, ev.t);
      clipTimersRef.current.push(t);
    });
    const endT = setTimeout(() => { setPlayingClip(false); setLitNote(null); }, clip[clip.length - 1].t + 800);
    clipTimersRef.current.push(endT);
  }

  // on unmount: cancel pending playback/clip timers, same split-out-of-
  // PianoApp's-shared-cleanup-effect treatment as use-gamification.ts.
  useEffect(() => {
    return () => {
      seqTimers.current.forEach(t => clearTimeout(t));
      seqTimers.current = [];
      clipTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  return { litNote, setLitNote, litSet, setLitSet, fingerMap, setFingerMap, fingerChart, setFingerChart, chordStyle, setChordStyle, seqIsChord, setSeqIsChord, hand, setHand, pianoOct, setPianoOct, seqNotes, recording, setRecording, hasClip, setHasClip, playingClip, setPlayingClip, hasSeq, setHasSeq, seqPlaying, setSeqPlaying, seqTimers, lastSeq, recordingRef, recStartRef, recEventsRef, clipRef, clipTimersRef, clearSeq, playSequence, togglePlayPause, toggleChordStyle, replayLast, handleMainKey, stopClip, toggleRecord, playClip };
}
