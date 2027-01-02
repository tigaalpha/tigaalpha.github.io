import {demoTempo} from "./tutor-curriculum";
import {aligned} from "./tutor-check";
import {directLesson} from "./tutor-answer";

import {spanOnly,guidedDemo,carryQuestion,drillFingers} from "./tutor-guidance";

import { progressHint, referenceFor } from "./tutor-curriculum";
import { clarification, resolveFollowUp } from "./tutor-language";
import { reviewPrompt } from "./chat-coach";
import { verified, screenReply, explain, tutorLevel } from "./tutor-theory";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  LESSON_MODE, getFingers, playPianoNote, FINGERING_REF, THEORY_REF,
} from "./music-engine";
import { tr, L, matchFaqTopic } from "./i18n";
import { canonicalPlan } from "./payment";
import { logUsage, readActLog, kidPromptBlock } from "./shared-infra";
import { learnerSignal } from "./learner-signal";
import { stopCloudTTS } from "./speech";
import { listMeta, readMsgs, saveThread, getActive, setActive, newId, migrateLegacy, deleteThread as storeDelete, pinThread as storePin, renameThread as storeRename, setThreadCat as storeCat, pushThread, pullThreads } from "./chat-store";
import { memoryContext, homeworkContext, learnerSignalContext, readMemory } from "./ai-chat-context";
import { tigaNow } from "./tiga-gateway";   // tigamodel loads lazy (plan v3 1.5)
import { streamChatCompletion, fetchChatCompletion } from "./ai-backend";
import { jevTask, jevNoul } from "./jev";
import { EXP, EARN, takeEarn, buildAlternatingHistory, curriculumContext, songRecommendationHint, signalInputs } from "./App";
import { xl, modelLang } from "./lang-extra";
/* ── use-chat.ts ──
   Owns the main AI-sensei chat panel: the message list + typed-input box
   + streaming Claude call (send/callClaude), the [play:]-tag reply
   interpreter (screenReply), the expanded-chat-modal toggle,
   and which message is currently being spoken aloud (activeSpk). Msg/
   Typing/Input (chat-ui.tsx, Phase 1) and SenseiView/the inline expanded-
   modal JSX (still in PianoApp) are this hook's consumers; every prop
   they already receive keeps its exact original name.

   flagOpen/setFlagOpen (the language-picker dropdown, showing FLAGS/
   FLAG_NAMES) is NOT part of this hook despite sitting one line below
   activeSpk in the original source - it's app-chrome, not a chat concern,
   confirmed by its only real consumer being the language switcher UI, not
   anything touching msgs/topicHint/callClaude. Its own outside-click-close
   effect stays in PianoApp untouched.

   pushMessage(msg) and setLessonContext(hint, key) are NEW convenience
   wrappers around setMsgs/topicHint.current/lessonKey.current, added here
   per the governing plan so pathway's learnTopic()/readChapter() and
   school's reviewSchools() (all still in PianoApp, all still touching the
   raw setMsgs/topicHint/lessonKey directly today, unchanged by this step)
   have a real API to switch to in Phase 3.10's glue cleanup - this phase
   only builds the API, it doesn't migrate those call sites yet.

   hand/playSequence/seqTimers (use-keyboard.ts) and gainExp
   (use-gamification.ts) are threaded as ordinary params; requireLogin is
   a PianoApp closure threaded the same way use-payment.ts/
   use-play-along.ts already do. EXP is already exported from App.tsx (no
   change); buildAlternatingHistory is a NEW export in place - genuinely
   multi-consumer (AdminPage's own diagnostic chat, and Voice Tutor's own
   history builder, both still directly calling it, neither moving until
   later/never) so it can't relocate, same convention as logGame/
   logPractice/scoreDynamics/API_MODEL. buildHistory() itself (a 1-line
   wrapper with exactly one caller, callClaude) moves here verbatim as an
   internal helper, not exported.

   Ordering note (new this hook): callClaude was a hoisted `function`
   declaration in PianoApp, so usePracticeMode.ts's call site (needing it
   as a param) could sit anywhere in PianoApp's body and still resolve.
   Once callClaude is a hook-returned const, hoisting no longer applies -
   useChat() must be CALLED before usePracticeMode()'s call site, not just
   textually positioned anywhere. PianoApp's call site is placed
   immediately before usePracticeMode()'s (which already threads
   setMsgs/topicHint/lessonKey/callClaude/isGuest/lang - all unchanged),
   and after useKeyboard()/useGamification() (hand/playSequence/seqTimers/
   gainExp must already exist). ── */
// Lightweight thread persistence — a convenience restore across refreshes,
// not a full archive: capped short, and scoped to one language slot at a
// time (switching languages still gets a fresh welcome, same as before this
// existed; the old thread just waits under its own language's slot until
// that language comes back around).
const CHAT_HISTORY_KEY = "tg_chat_history";
const CHAT_HISTORY_CAP = 24;
/* ── the daily question cap, by plan ──────────────────────────────────────────────
   The teacher answers from a FREE route (Nemotron first, then the rest of the free
   ladder). That allowance is finite and it is shared by every learner on the app —
   OpenRouter answers 1,000 free calls a DAY for the whole key, not per person — so this
   cap is the AI budget, not a marketing flourish: free 2, Premium 10.

   10 is what Max used to get, and it is the number the owner picked when Max and
   Max Family were folded into Premium (2026-10-04): the point of the merge was that
   Premium stops being the smaller plan, so it cannot keep the smaller cap.

   Only the two canonical plans are listed, and canonicalPlan() is applied on the way
   in — so a subscriber whose row still says "max" reads 10 here for as long as their
   subscription lasts, without this table needing to know that "max" ever existed.

   One number, one place. `chatQuota` is handed to the UI so the line under the input
   shows the SAME cap this gate enforces; when one of them changes, both change. */
const CHAT_QUOTA_BY_PLAN = { free: 2, premium: 10, trial: 10 };
const CHAT_QUOTA_DEFAULT = 2;
function chatQuotaFor(plan) {
  const q = CHAT_QUOTA_BY_PLAN[canonicalPlan(plan)];
  return typeof q === "number" ? q : CHAT_QUOTA_DEFAULT;
}
/* The free tier is PAUSED, not broken. The server raises this when every free
   rung has spent its allowance (see FREE_PAUSED in piano-chat/index.ts) and,
   since 2026-10-04, deliberately does NOT fall through to a paid model. It
   reaches the client as the error text of a typed SSE error event or a 500, so
   the marker in the message is the contract between the two ends. */
const isAiPaused = (e) => /ai_paused/.test(String((e && e.message) || e || ""));
/* Only a question about songs carries the list of real songs the tutor may name:
   it is not free (a block of text per call, and a Jev call to pick from it), and
   on any other question it is noise. Jev's own song verdict (>= 0.75) counts too. */
const SONG_TALK = /เพลง|song|tune|repertoire|曲|歌/i;
// How long a message waits for Jev's pre-check before the answer is asked for anyway
const PRECHECK_BUDGET_MS = 700;
/* The conversation the learner was last in, if there is one (the old single-thread history is
   carried over once, as the first conversation). Any language: a saved conversation is the
   learner's own words, and opening it back should not depend on the app language today. */
function loadActiveChat(fresh = false) {
  try {
    migrateLegacy();
    if (fresh) return null;
    const id = getActive();
    if (id) { const m = readMsgs(id); if (m.length > 1) return { id, msgs: m }; }
  } catch (e) {}
  return null;
}

export function useChat({ learnerId = "", initiallyOpen = false, lang, hand, playSequence, seqTimers, gainExp, earnCoins, requireLogin, premium, plan, onUpsell, isGuest = false }) {
  const lc = L[lang];

  const startRef = useRef(null);
  if (startRef.current === null) startRef.current = loadActiveChat(initiallyOpen) || false;
  const threadId = useRef(startRef.current ? startRef.current.id : null);
  const [msgs, setMsgs] = useState(() => (startRef.current ? startRef.current.msgs : [{ role: "ai", text: lc.welcome }]));
  const [threads, setThreads] = useState(() => listMeta());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(initiallyOpen);

  const [activeSpk, setActiveSpk] = useState(null);

  const endRef = useRef(null);
  const mendRef = useRef(null);
  const topicHint = useRef(null); // "scale" | "chord" — what the current lesson is about
  const lessonSeq = useRef(null); // the exact demo sequence of the lesson on screen — every lesson answer carries it, so the chip plays what the lesson teaches
  const lessonKey = useRef(null); // the key id picked in the lesson (e.g. "F", "Bb") — forces correct key
  // true from callClaude()'s start until its stream fully resolves (success or
  // error) — deliberately separate from `loading`, which flips false as soon as
  // the empty AI bubble appears (see callClaude's onStart) so the typing-dots
  // indicator can hand off to the live-filling bubble. Without this, a second
  // callClaude() firing mid-stream (send() re-entered once `loading` is already
  // false, or use-practice-mode.ts's auto-feedback call, which has no loading
  // check at all) would race flush()'s "overwrite the last AI message" logic
  // against the first call's still-arriving tokens, corrupting whichever bubble
  // ends up last.
  const streamingRef = useRef(false);
  // the same fact as streamingRef, as state, so the UI can hold buttons (Explain more) back while an answer is still arriving
  const [busy, setBusy] = useState(false);

  // One-tap retry: the last question that went to the live AI (set in
  // send()/askDirect()), plus a latest-ref handle to callClaude so the
  // stable retryLast callback never fires a stale closure (callClaude is
  // re-created every render and closes over msgs/lang; a stale one would
  // resend a stale conversation history). `slow` drives the typing
  // indicator's "still connecting" note during long retry windows.
  const lastAskRef = useRef(null);
  const callClaudeRef = useRef(null);
  const [slow, setSlow] = useState(false);

  // Free-plan chat metering (owner-approved 2026-09-18): the pricing card has
  // always said "AI tutor 5/day" — now it is actually counted. Premium = no cap.
  // Uses the same tg_usage day-bucket as every other FREE_LIMITS key.
  /* EVERY plan counts now, not just the free one: the free-route allowance is shared by
     the whole app, so a Premium learner who asks 200 questions is spending the same
     budget a free learner spends. Counting only free users left the expensive half of
     the traffic invisible. */
  const chatQuota = chatQuotaFor(plan);
  function chatUsedToday() {
    try { const u = JSON.parse(localStorage.getItem("tg_usage") || "{}"); return u.d === new Date().toISOString().slice(0, 10) ? (u.chat || 0) : 0; } catch (e) { return 0; }
  }
  function bumpChatUsage() {
    try { let u = JSON.parse(localStorage.getItem("tg_usage") || "{}"); const d = new Date().toISOString().slice(0, 10); if (u.d !== d) u = { d }; u.chat = (u.chat || 0) + 1; localStorage.setItem("tg_usage", JSON.stringify(u)); } catch (e) {}
  }
  function canUseChat() { return chatUsedToday() < chatQuota; }
  /* questions left today, for the counter under the input. It is a number for every
     plan now, because every plan has a cap — the line that used to be hidden for
     paying learners is the one that tells them what the cap is. */
  const chatLeft = Math.max(0, chatQuota - chatUsedToday());

  function pushMessage(msg) { setMsgs(prev => [...prev, msg]); }

  /* How short the answers actually are, and how much the chat earned today.
     Both are read by the progress strip under the input (so the learner sees
     their own progress) and logged per answer (so "the answers got shorter"
     is a number in usage_events, not an impression). Kept in localStorage:
     this is device-local UI, the same pattern as tg_usage / tg_chat_history. */
  const [chatStats, setChatStats] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem("tg_chat_stats") || "null"); const d = new Date().toISOString().slice(0, 10); return (s && s.d === d) ? s : { d, asked: 0, exp: 0 }; } catch (e) { return { d: new Date().toISOString().slice(0, 10), asked: 0, exp: 0 }; }
  });
  const bumpChatStats = useCallback((patch) => {
    setChatStats(prev => {
      const d = new Date().toISOString().slice(0, 10);
      const cur = prev.d === d ? prev : { d, asked: 0, exp: 0 };
      const next = { ...cur, ...patch };
      try { localStorage.setItem("tg_chat_stats", JSON.stringify(next)); } catch (e) {}
      return next;
    });
  }, []);
  /* One log row per real answer: its length and line count are exactly what
     plan 19 §2 set out to measure, and they are comparable before/after any
     persona change without needing a browser session. */
  const logAnswerLen = useCallback((text) => {
    const t = String(text || "").trim();
    if (!t) return;
    try { logUsage("chat-answer-len", String(t.length)); } catch (e) {}
  }, []);
  function setLessonContext(hint, key = null, seq = null) { topicHint.current = hint; lessonKey.current = key; lessonSeq.current = hint === LESSON_MODE ? seq : null; }

  // Only translate the empty welcome screen. Keep active conversations and drafts.
  const isFirstMount = useRef(true);
  useEffect(() => {
    if (isFirstMount.current) { isFirstMount.current = false; return; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    stopCloudTTS();
    setActiveSpk(null);
    if (threadId.current || msgs.length !== 1 || msgs[0].role !== "ai") return;
    setMsgs([{ role: "ai", text: lc.welcome }]);
  }, [lang]);

  // Persist the conversation as it grows (one key for its messages, a small index for the list).
  // Skipped while it is still just the welcome bubble, so a learner who never chats leaves nothing behind.
  const pushTimer = useRef(null);
  const lastLen = useRef(0);
  useEffect(() => {
    if (msgs.length <= 1) return;
    if (!threadId.current) threadId.current = newId();
    const id = threadId.current;
    const meta = saveThread(id, lang, msgs);
    setActive(id);
    if (meta && msgs.length !== lastLen.current) { lastLen.current = msgs.length; setThreads(listMeta()); }
    // account sync: once the reply has settled (2.5 s of quiet), never per token
    if (!isGuest) { clearTimeout(pushTimer.current); pushTimer.current = setTimeout(() => { pushThread(id).then(() => {}).catch(() => {}); }, 2500); }
  }, [msgs, lang]);
  useEffect(() => () => clearTimeout(pushTimer.current), []);

  // signed in: bring this account's conversations from the other devices
  useEffect(() => {
    if (isGuest) return;
    let live = true;
    pullThreads().then(ch => { if (live && ch) setThreads(listMeta()); }).catch(() => {});
    return () => { live = false; };
  }, [isGuest]);

  function refreshThreads() { setThreads(listMeta()); }
  function newChat() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    stopCloudTTS(); setActiveSpk(null);
    threadId.current = null; lastLen.current = 0; setActive(null);
    setMsgs([{ role: "ai", text: lc.welcome }]); setInput(""); setHistoryOpen(false);
  }
  function openThread(id) {
    const m = readMsgs(id); if (m.length < 1) return;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    stopCloudTTS(); setActiveSpk(null);
    threadId.current = id; lastLen.current = m.length; setActive(id);
    setMsgs(m); setInput(""); setHistoryOpen(false);
  }
  function removeThread(id) {
    storeDelete(id); refreshThreads();
    if (threadId.current === id) { threadId.current = null; lastLen.current = 0; setMsgs([{ role: "ai", text: lc.welcome }]); }
    if (!isGuest) pushThread(id).catch(() => {});
  }
  function pinThread(id, v) { storePin(id, v); refreshThreads(); if (!isGuest) pushThread(id).catch(() => {}); }
  function renameThread(id, t) { storeRename(id, t); refreshThreads(); if (!isGuest) pushThread(id).catch(() => {}); }
  function moveThread(id, c) { storeCat(id, c); refreshThreads(); if (!isGuest) pushThread(id).catch(() => {}); }

  useEffect(() => {
    // throttle scrolling to one rAF tick — avoids layout thrash while streaming
    const id = requestAnimationFrame(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      mendRef.current?.scrollIntoView({ behavior: "smooth" });
    });
    return () => cancelAnimationFrame(id);
  }, [msgs, loading]);

  function buildHistory() {
    // Never feed a failed-error bubble into the AI's context: ↻ retry resends
    // right after removing one, and state updates asynchronously — the filter
    // (not call timing) is what guarantees the model never sees the apology.
    return buildAlternatingHistory(msgs.filter(m => !m.error), 6);
  }

  // Jev pre-check (task: chat-precheck) — one ~100-500ms structured call that
  // classifies the learner's message BEFORE the main LLM round-trip: spam
  // filtering (protects the AI budget), intent (song/practice request), mood
  // (drives the reply's tone via the model's own system prompt), and homework
  // commitments. Every answer feeds the existing pipeline as a HINT — Jev
  // being disabled/slow/unavailable changes nothing about what the learner
  // sees; the LLM still answers exactly as it did before. Mood/song/practice
  // hints are appended to the system prompt; a spam verdict (≥0.9) skips the
  // LLM entirely with a gentle local reply (the one behavior change, and a
  // deliberate one — spam never needed an LLM round-trip).
  async function jevPrecheck(userText) {
    try {
      const r = await jevTask("chat-precheck", userText, {}, 2500);
      if (!r.ok || !r.answers) return null;
      return {
        spam: jevNoul(r.answers.is_spam),
        song: jevNoul(r.answers.is_song_request),
        practice: jevNoul(r.answers.is_practice_request),
        mood: r.answers.learner_mood,
        commitment: jevNoul(r.answers.is_commitment),
      };
    } catch (e) { return null; }
  }

  /* The knowledge-block switch (app_settings.tiga_kb_hot_path) is read at most once a
     minute and the answer will want it a moment from now; asking here lets that read
     overlap the Jev pre-check instead of following it. Fire-and-forget: it never
     throws and nothing waits on it here. */
  function warmKbSwitch() {
    try { const hub = tigaNow(); if (hub && hub.refreshKbHotPathSwitch) hub.refreshKbHotPathSwitch().catch(() => {}); } catch (e) {}
  }

  /* m48 (docs/15 §4): when the live model is too slow / fails, the app answers
     from its own verified knowledge (the same KB lines, with their labels)
     instead of an error bubble. Returns null with the switch OFF (default) or
     when the KB has nothing real for this question — then the chat keeps its
     old error path exactly. */
  function kbFallbackText(q) {
    try {
      const hub = tigaNow();
      if (!hub || !hub.kbFallbackFor) return null;
      const fb = hub.kbFallbackFor(q, modelLang(lang));   // the fallback lead lines exist in th / en / zh; an extra language reads as English (not Thai)
      return fb && fb.text ? fb.text : null;
    } catch (e) { return null; }
  }

  /* The same warm-up for the cost governor (m47, docs/15 §2): the switch
     (app_settings.tiga_cost_governor) and the chat's declared cost tier are
     read at most once a minute, so asking here overlaps the pre-check instead
     of delaying the answer. Fire-and-forget; never throws, never blocks. */
  function warmGovernance() {
    try {
      const hub = tigaNow();
      if (!hub) return;
      if (hub.refreshCostGovernorSwitch) hub.refreshCostGovernorSwitch().catch(() => {});
      if (hub.refreshChatDeclaredCost) hub.refreshChatDeclaredCost().catch(() => {});
      if (hub.refreshCostGovernorUser) hub.refreshCostGovernorUser().catch(() => {});
      if (hub.refreshProviderBudgetSwitch) hub.refreshProviderBudgetSwitch().catch(() => {});
      if (hub.refreshShortRoutingSwitch) hub.refreshShortRoutingSwitch().catch(() => {});
    } catch (e) {}
  }

  /* The pre-check is a courtesy, not a gate: it used to run to completion (up to
     2.5 s) before the answer was even requested, so every message paid for it in
     full. Now the answer waits at most PRECHECK_BUDGET_MS; a verdict that lands
     later is simply not used for this message (a spam verdict arriving late costs
     one answer, which is what every message cost before Jev existed). */
  function jevPrecheckBounded(userText) {
    return Promise.race([jevPrecheck(userText), new Promise(r => setTimeout(() => r(null), PRECHECK_BUDGET_MS))]);
  }

  /* Chat via the Supabase Edge Function proxy — streams the reply word-by-word.
     Sends { message, conversationHistory, system }; reads SSE lines of
     `data: {"content":"..."}` produced by the function. */
  async function callClaude(userText, precheck) {
    if (streamingRef.current) return; // a stream is already in flight — never let two calls interleave
    streamingRef.current = true;
    setBusy(true);
    setLoading(true);
    setSlow(false);
    /* m47 (docs/15 §2): the cost governor decides BEFORE the edge call, with
       the learner's real session key. Switch OFF (the default) → governed:false
       and nothing below changes; throttled → an honest in-thread line, the same
       one the free-quota cap uses, and NO provider call at all. */
    let govGate = null;
    try {
      const hubGov = tigaNow();
      if (hubGov && hubGov.chatGovernanceGate) govGate = await hubGov.chatGovernanceGate({ message: userText });
    } catch (e) { govGate = null; }
    if (govGate && govGate.throttled) {
      setMsgs(prev => [...prev, { role: "ai", text: lc.chatGovernedCapped, upsell: true }]);
      if (onUpsell) onUpsell();
      setLoading(false);
      setBusy(false);
      streamingRef.current = false;
      return;
    }
    const history = buildHistory();
    let retryHintT = null;
    try {
      // Buffer tokens so that only the screened answer reaches the learner.
      let latest = "";
      let checked = null;
      const flush = () => {
        const text = latest;
        setMsgs(prev => {
          const copy = prev.slice();
          for (let i = copy.length - 1; i >= 0; i--) {
            if (copy[i].role === "ai") { copy[i] = { ...copy[i], text, retrying: false, streaming: false, ...(checked ? {seq:checked.seq,noSeq:!checked.seq,reference:checked.reference} : {noSeq:topicHint.current!==LESSON_MODE}), ...(topicHint.current === LESSON_MODE && lessonSeq.current ? { seq: lessonSeq.current } : {}) }; break; }
          }
          return copy;
        });
      };
      /* Three-layer resilience for the request (verified live 2026-09-09:
         the endpoint answers correctly from a clean network — the failures
         happen on the last leg, the phone's own connection, or as a
         "successful" stream that carries zero content):
           1. streaming attempt
           2. on a transient provider blip (error before ANY content): one
              silent streaming retry — no half-written answer is restarted
           3. non-streaming JSON fallback (stream:false) — a single response
              instead of an SSE stream, which survives proxies/carriers that
              stall or buffer event streams; also catches the empty-200 case
              (a reasoning model can burn the server's whole token budget
              thinking and stream nothing).
         An abort (20s of silence) skips the second streaming try (waiting
         twice for a dead connection helps nobody) and goes straight to the
         JSON transport. Only if every transport fails does the friendly
         error bubble appear. */
      const isAbort = (e) => e && (e.name === "AbortError" || /abort/i.test(String(e.message || "")));
      // TIGA Model knowledge for THIS question: topical KB slice + the
      // switch-gated learned block (getFullKBContext awaits the learner) +
      // who this student is, from the app's own practice memory — so the
      // teacher answers as a teacher who knows THIS student.
      const hub = tigaNow();
      const kbContext = hub ? await hub.getFullKBContext(userText) : "";
      const studentBlock = hub ? hub.getStudentContextBlock() : "";
      // AI PIANO COACH (P0): WHAT/WHY/HOW diagnosis from the student's real
      // practice numbers — lets the teacher answer "ฉันมีปัญหาอะไร/ทำไม/ควรฝึก
      // ยังไง/BPM เท่าไร" with the student's actual stats, not generic advice.
      const coachBlock = hub ? hub.getCoachContextBlock() : "";
      // Jev pre-check hints ride along as an extra context block when available
      // (mood tells the model which tone to lead with; song/practice intent
      // tells it what kind of reply to produce) — plain context, never a format
      // the model must obey, so a missing/low-confidence hint costs nothing.
      let jevHint = "";
      if (precheck) {
        const bits = [];
        const ms = precheck.mood && precheck.mood.type === "score" ? precheck.mood.score : null;
        if (ms != null && ms >= 2) bits.push("The learner sounds frustrated or discouraged right now — lead extra warm and keep the next step small.");
        if (precheck.song != null && precheck.song >= 0.75) bits.push("The learner is asking about a specific song — name a real one they can play, by its title.");
        if (precheck.practice != null && precheck.practice >= 0.75) bits.push("The learner wants to practice/drill something — offer one concrete drill next.");
        if (bits.length) jevHint = "\n\n[Tone/intent hint from pre-analysis: " + bits.join(" ") + "]";
      }
      /* The system prompt is built ONCE per question. It used to be rebuilt for
         every transport attempt (stream, silent retry, JSON), and each rebuild of
         the song hint also fired a Jev call. The song list is only included for a
         question about songs, and the curriculum block is the chat's own variant
         (it must not tell the tutor to print Voice Tutor's [plan: …] tag). */
      const songTalk = SONG_TALK.test(userText) || !!(precheck && precheck.song != null && precheck.song >= 0.75);
      /* plan 21 §V2 — the two reference blocks were sent on EVERY question
         whether or not it touched them: 4,070 + 1,142 = 5,212 chars, 61.5% of
         the fixed prompt, re-read by the model on every message. They are
         sent when the question is actually about that subject, and a question
         that is about neither still gets both (see refForQuestion) — dropping
         a reference must never cost the tutor the knowledge it needed. */
      const refs = refForQuestion(userText);
      /* plan 21 §V4b — the aim. The tutor had the memory LIST but not the
         decision the Mentor card already computes from the same act log. Pure
         local computation, no model call; "" when the app cannot say, because a
         tutor that invents a weakness is worse than a silent one. */
      let signalBlock = "";
      try {
        signalBlock = learnerSignalContext(lang, learnerSignal(signalInputs(lang)));   // the same three inputs the Mentor card and the pop-up read (App.tsx signalInputs)
      } catch (e) { signalBlock = ""; }
      const system = lc.sys + refs + kbContext + studentBlock + coachBlock + signalBlock + memoryContext(lang) + homeworkContext(lang)
        + curriculumContext(lang, { chat: true }) + (songTalk ? songRecommendationHint(lang, { titles: true }) : "") + jevHint + kidPromptBlock(lang) + reviewPrompt(msgs);
      let acc = "";
      let haveBubble = false; // did any streaming attempt reach the response?
      const runStream = () => streamChatCompletion(
        { message: userText, conversationHistory: history, system, feature: "chat", stream: true },
        {
          // insert an empty AI bubble we will fill as tokens arrive —
          // reused, not duplicated, if a retry follows a pre-token failure
          onStart: () => {
            haveBubble = true;
            setMsgs(prev => {
              const last = prev[prev.length - 1];
              if (last && last.role === "ai" && (!String(last.text || "").trim() || last.retrying)) return prev;
              return [...prev, { role: "ai", text: "", live: true, fresh: Date.now() }];
            });
            setLoading(false);
          },
          onChunk: (soFar) => { latest = soFar; },
        }
      );
      const runJson = () => fetchChatCompletion(
        { message: userText, conversationHistory: history, system, feature: "chat", stream: false }
      );
      /* One full resilience pass: streaming → silent streaming retry on a
         transient blip → non-streaming JSON. Three transports because the
         failures happen on the last leg (the phone's own connection) or as
         a "successful" stream that carries zero content (a reasoning model
         can burn the server's whole token budget thinking and stream
         nothing). An abort (silence) skips the second streaming try —
         waiting twice for a dead connection helps nobody. */
      const oneRound = async () => {
        try {
          const a = await runStream();
          if (a.trim()) return a;
        } catch (e1) {
          /* The free allowance is spent (server marker `ai_paused`). Every
             transport below hits the same wall — retrying only spends the
             remaining ladder rungs faster and makes the learner wait ~30s for
             an answer that will never come. Straight to the paused message. */
          if (isAiPaused(e1)) throw e1;
          if (isAbort(e1) || latest.trim()) {
            // abort/mid-stream: JSON only, no double wait on a dead connection
            return await runJson();
          }
        }
        if (latest.trim()) return latest;
        // transient blip: one silent streaming retry, then JSON as the net
        try {
          await new Promise(r => setTimeout(r, 800));
          const a2 = await runStream();
          if (a2.trim()) return a2;
        } catch (e2) { if (isAiPaused(e2)) throw e2; /* fall through to JSON */ }
        return await runJson(); // final transport; a throw here → caller's catch
      };
      try {
        acc = await oneRound();
      } catch (round1Err) {
        /* Round 1 (all three transports) failed — almost always the phone's
           own connection dipping rather than the service being down. Showing
           the error now wastes a perfectly retryable failure, so: brief
           backoff, one full second round, and a visible "still connecting,
           retrying automatically" note on the empty bubble so the long wait
           reads as progress, not a hang. Round 2 only runs while nothing has
           reached the bubble; anything partial goes to the error path below. */
        if (!latest.trim() && !isAiPaused(round1Err)) {
          // (haveBubble false here means not even the response headers ever
          // arrived — the pure "never connected" case worth retrying whole.)
          setMsgs(prev => {
            const copy = prev.slice();
            for (let i = copy.length - 1; i >= 0; i--) {
              if (copy[i].role === "ai" && !String(copy[i].text || "").trim()) {
                copy[i] = { ...copy[i], text: "", retrying: true };
                break;
              }
            }
            return copy;
          });
          setSlow(true);
          await new Promise(r => { retryHintT = r; setTimeout(r, 4000); });
          acc = await oneRound();
        } else {
          throw round1Err;
        }
      }
      setSlow(false);
      {
        checked = screenReply(acc,hand,lang);
        if (checked) acc = checked.text;
      }
      latest = acc;
      // the JSON fallback can succeed without any streaming attempt reaching
      // the response — make sure a bubble exists before filling it
      if (acc.trim() && !haveBubble) {
        setMsgs(prev => {
          const last = prev[prev.length - 1];
          if (last && last.role === "ai" && (!String(last.text || "").trim() || last.retrying)) return prev;
          return [...prev, { role: "ai", text: "", live: true, fresh: Date.now() }];
        });
      }
      flush(); // final flush with the complete text
      if (acc.trim()) logAnswerLen(acc);

      if (acc.trim()) {
        if (checked?.seq && topicHint.current !== LESSON_MODE) playSequence(checked.seq);
        /* a real answer happened → book its REAL weighted cost against the
           day's budget (m47). A refused/error answer books nothing. */
        try {
          const hubGov = tigaNow();
          if (hubGov && hubGov.chargeGovernedChat) hubGov.chargeGovernedChat(govGate && govGate.sessionKey);
        } catch (e) {}
      } else {
        // nothing streamed back — with the provider budget ON the verified KB
        // answers instead (m48); otherwise the friendly error in the empty
        // bubble, with error:true so the UI renders the one-tap retry button
        const fb = kbFallbackText(userText);
        setMsgs(prev => {
          const copy = prev.slice();
          for (let i = copy.length - 1; i >= 0; i--) {
            if (copy[i].role === "ai") { copy[i] = { ...copy[i], text: fb || lc.chatErr, error: !fb }; break; }
          }
          return copy;
        });
      }
      setLoading(false);
    } catch (e) {
      console.error("Chat error:", e);
      if (retryHintT) clearTimeout(retryHintT);
      /* Two fixes in here. First, the message: an aborted request is a slow
         CONNECTION, not a busy AI, and telling somebody on weak mobile data
         that the service is busy sends them away to wait for something that
         will never change. Second, the bubble: onStart already inserted an
         empty one, and appending a second left the empty one orphaned above
         the error — which is the doubled "TIGA CHAT" bubble in the report.
         Fill the empty bubble if there is one, append only if there is not. */
      const aborted = (e && (e.name === "AbortError" || /abort/i.test(String(e.message || ""))));
      /* The AI can be PAUSED, not broken: when the free allowance is spent the server
         stops answering instead of quietly billing a paid model, and says so with the
         marker `ai_paused`. That is a wait, not a failure — so it gets its own line
         ("back shortly"), and NO retry button, because retrying cannot help. */
      const paused = isAiPaused(e);
      const fb = kbFallbackText(userText); // m48: verified knowledge instead of a dead end (switch OFF → null)
      const text = fb || (paused ? lc.chatAiPaused : aborted ? lc.chatSlow : lc.chatErr);
      setSlow(false);
      setMsgs(prev => {
        const copy = prev.slice();
        const last = copy[copy.length - 1];
        if (last?.streaming) copy[copy.length - 1] = { ...last, streaming: false };
        if (last && last.role === "ai" && (!String(last.text || "").trim() || last.retrying)) {
          copy[copy.length - 1] = { ...last, text, streaming: false, nonLesson: !fb, error: !fb && !paused };
          return copy;
        }
        return [...copy, { role: "ai", text, nonLesson: !fb, error: !fb && !paused }];
      });
      setLoading(false);
    } finally {
      streamingRef.current = false;
      setBusy(false);
    }
  }
  callClaudeRef.current = callClaude; // keeps retryLast off a stale closure (see refs above)

  // One-tap retry on a failed bubble: resend the exact question that just
  // failed (lastAskRef) without retyping it. The old error bubble is removed
  // first so the visible story is "question → (empty, thinking) → answer";
  // callClaude's empty-bubble handling then fills/reuses correctly.
  const retryLast = useCallback(() => {
    const t = lastAskRef.current;
    if (!t || streamingRef.current || loading) return;
    setMsgs(prev => {
      const last = prev[prev.length - 1];
      if (last && last.role === "ai" && last.error) return prev.slice(0, -1);
      return prev;
    });
    callClaudeRef.current && callClaudeRef.current(t);
  }, [loading]);

  /* Everything a question goes through, whether it was typed (send), tapped from a
     starter chip or the "Explain more" button. `fromChip` leaves whatever the
     learner has typed in the box alone. */
  function sendText(raw, { fromChip = false } = {}) {
    const t = String(raw || "").trim();
    if (!t || loading || streamingRef.current) return; // streamingRef stays true after `loading` already cleared (see callClaude) — block a second send for the whole in-flight window, not just its pre-first-token half
    // derive topic hint from what the user actually typed (scale vs chord)
    const lo = t.toLowerCase();
    if (/\bscale\b|สเกล|บันไดเสียง|音阶|音階/.test(lo)) topicHint.current = "scale";
    else if (/\bchord\b|triad|คอร์ด|ไทรแอด|和弦/.test(lo)) topicHint.current = "chord";
    else topicHint.current = null; // let the detector decide from the AI reply
    lessonKey.current = null; // free-typed: don't force a lesson key, detect from text
    if (!fromChip) setInput("");
    setMsgs(prev => [...prev, { role: "user", text: t }]);
    const resolved=carryQuestion(resolveFollowUp(t,msgs.at(-1)?.clarify),msgs);
    const card=directLesson(learnerId,/^(?:แล้ว)?(?:ขั้นที่|degree)\s*\d+/i.test(t)?resolved:t,lang);
    if(card) {
      setMsgs(prev=>[...prev,card]);
      if("seq" in card && card.seq) playSequence(card.seq);
      payForAsk();
      return;
    }
    const d = guidedDemo(resolved.replace(/(?:ไม่ต้อง(?:เล่น|สาธิต)|อธิบายอย่างเดียว|no demo|without playing|explain only)/gi," ").trim(),hand,true);
    const question=!d && (spanOnly(t)||(/(?:สเกล|scale)/i.test(t)&&/(?:ออกเตฟ|อ็อกเทฟ|ออกเทฟ|octaves?)/i.test(t))
      ? (lang==="th"?"อยากฝึกสเกลไหนครับ เช่น C เมเจอร์ สองอ็อกเทฟ":lang==="zh"?"想练哪个音阶？例如 C 大调两个八度。":"Which scale? For example, C major scale, two octaves.")
      : clarification(resolved,lang));
    if(question) {
      setMsgs(prev=>[...prev,{role:"ai",text:question,clarify:resolved,noSeq:true,nonLesson:true}]);
      return;
    }
    if (d && verified(d.baseDemo)) {
      const baseFingers = d.mode==="scale" && ["major","minor"].includes(d.quality)
        ? getFingers(d.root.toLowerCase()+" "+d.quality+" scale","scale",d.hand)
        : d.mode==="chord" && d.notes.length===3 && !d.shell && !d.extra && d.root==="C" && d.quality==="major"
          ? (d.hand==="left" ? (d.turn===2?[5,2,1]:[5,3,1]) : (d.turn===1?[1,2,5]:[1,3,5])) : undefined;
      const fingers=drillFingers(d,baseFingers);
      if(!aligned(d,fingers)){
        setMsgs(prev=>[...prev,{role:"ai",text:lang==="th"?"ยังยืนยันคีย์และนิ้วไม่ได้ ลองระบุชื่อสเกลและมืออีกครั้ง":"Please specify the scale and hand to verify the keys and fingering.",noSeq:true,nonLesson:true}]);
        return;
      }
      const seq = {...d,bpm:demoTempo(learnerId,d), fingers:fingers || []};
      const text = explain(d,lang,tutorLevel(),fingers)+"\n"+(lang==="th"?"สาธิต ":lang==="zh"?"示范 ":"Demo ")+seq.bpm+" BPM"+progressHint(learnerId,d,lang);
      setMsgs(prev=>[...prev,{role:"ai",text,seq,reference:referenceFor(d)}]);
      if(!/ไม่ต้อง(?:เล่น|สาธิต)|อธิบายอย่างเดียว|no demo|without playing|explain only/i.test(t))playSequence(seq);
      payForAsk();
      return;
    }
    playPianoNote("C5", 0.1);
    // tier 1: does this clearly match a prepared Pathway chapter/case study already in the app?
    // — answered entirely locally, so guests get this tier free, same as any
    // other pathway content. Only tier 2 (the live AI) needs a real login.
    const faq = matchFaqTopic(t, lang);
    if (faq) {
      topicHint.current = LESSON_MODE; // curated reading content — don't auto-detect notes from it
      setMsgs(prev => [...prev, { role: "ai", text: tr(faq.content, lang) }]);
      payForAsk(); // reward engaging with the AI sensei
    } else if (requireLogin("ai")) {
      // not signed in — requireLogin already showed the gate
    } else if (canUseChat()) {
      lastAskRef.current = t; // remembered for the failed-bubble retry button
      bumpChatUsage();
      warmKbSwitch();
      warmGovernance();
      // A real question to the tutor is worth EXP — it used to pay nothing at
      // all on this path (only the local FAQ tier did), so asking a good
      // question was the one learning action with no reward. Paid here, before
      // the answer: a dropped connection must not cost the learner the reward
      // for asking.
      payForAsk("live");
      // tier 2a: Jev pre-check (chat-precheck task) — fast structured
      // classification BEFORE the LLM. Spam ≥0.9 gets a gentle local refusal
      // with no LLM spend; everything else flows to the LLM with tone/intent
      // hints attached. A disabled, slow (> PRECHECK_BUDGET_MS) or failed
      // pre-check falls straight through to the LLM — identical behavior to
      // before Jev existed.
      jevPrecheckBounded(t).then(pc => {
        if (pc && pc.spam != null && pc.spam >= 0.9) {
          const refuse = lang === "th" ? "ขอโทษนะ ฉันช่วยเรื่องการเรียนเปียโนได้อย่างเดียวเลย ลองถามเรื่องการซ้อม ทฤษฎีดนตรี หรือเพลงดูสิ 🎹"
            : lang === "zh" ? "抱歉，我只能帮忙学钢琴相关的问题。试试问练习、乐理或歌曲吧 🎹"
            : xl(lang, "Sorry — I can only help with piano learning. Try asking about practice, theory, or songs 🎹");
          setMsgs(prev => [...prev, { role: "ai", text: refuse, nonLesson: true }]);
          return;
        }
        callClaude(t, pc);
      }).catch(() => callClaude(t));
    } else {
      cappedReply();
    }
  }
  function send() { sendText(input); }
  // "Explain more" under a short answer — the answers now start short on purpose
  function askMore() { sendText(lc.chatMoreQ, { fromChip: true }); }

  /* The free quota is spent: say so in the thread (a typed question used to be
     met with silence) and open the upgrade card, same as askDirect always did. */
  function cappedReply() {
    setMsgs(prev => [...prev, { role: "ai", text: lc.freeChatCapped, upsell: true }]);
    if (onUpsell) onUpsell();
  }

  /* Asking a real question is worth coins as well as EXP, so the chat is a
     place you can earn rather than only spend attention. Capped daily
     (EARN_CAP.chat): one question deserves a reward, a hundred in a row is a
     coin printer, and an uncapped chat reward would quietly devalue every
     price in the shop. */
  function payForAsk(kind = "live") {
    gainExp(EXP.ask, { quest: true });
    // Live AI answers pay EXP only — no coins (plan 19 §3B, owner-approved):
    // the coins economy is the one place with a hard no-sell rule, and EXP is
    // the reward that feeds the quest and the level the learner can see.
    if (kind === "live") {
      bumpChatStats({ asked: (chatStats.asked || 0) + 1, exp: (chatStats.exp || 0) + EXP.ask });
      return;                              // no coins for a live answer — see the note above
    }
    if (earnCoins && takeEarn("chat")) earnCoins(EARN.chat);
  }

  // Same two-tier pipeline as send(), for callers that already know exactly
  // what to ask (the "Ask TIGA about this" buttons on struggle callouts
  // elsewhere in the app) instead of routing through the typed input box.
  function askDirect(text) {
    const t = String(text || "").trim();
    if (!t || loading || streamingRef.current) return;
    topicHint.current = null;
    lessonKey.current = null;
    setInput("");
    setMsgs(prev => [...prev, { role: "user", text: t }]);
    playPianoNote("C5", 0.1);
    const faq = matchFaqTopic(t, lang);
    if (faq) {
      topicHint.current = LESSON_MODE;
      setMsgs(prev => [...prev, { role: "ai", text: tr(faq.content, lang) }]);
      payForAsk();
    } else if (requireLogin("ai")) {
      // not signed in — requireLogin already showed the gate
    } else if (canUseChat()) {
      lastAskRef.current = t;
      bumpChatUsage();
      warmKbSwitch();
      callClaude(t);
      payForAsk();
    } else {
      cappedReply();
    }
  }
  return { threads, historyOpen, setHistoryOpen, newChat, openThread, removeThread, pinThread, renameThread, moveThread, threadId, msgs, setMsgs, input, setInput, loading, setLoading, slow, modal, setModal, activeSpk, setActiveSpk, endRef, mendRef, topicHint, lessonKey, send, sendText, askMore, chatLeft, chatQuota, busy, askDirect, retryLast, callClaude, pushMessage, setLessonContext, chatStats };
}

/* ── plan 21 §V2 · choose the reference blocks the question actually needs ────
   FINGERING_REF (1,142) and THEORY_REF (4,070) were concatenated onto EVERY
   system prompt. That is 5,212 chars — 61.5% of the fixed prompt — re-read by
   the model on every message, including "อยากรู้ว่าทำไมมือซ้ายถึงซ้อนเสียง",
   where half of it is about finger numbers the learner never mentioned.

   The rule here is deliberately asymmetric, because the two mistakes are not
   equal: sending a reference that turned out to be unnecessary costs tokens,
   while withholding one the question needed makes the tutor confidently wrong
   about a chord's spelling. So a question is only spared a block when its
   subject is unambiguous, and anything we cannot place gets BOTH — the same
   behaviour as before. A learned "how are you" is worth the tokens; a tutor
   inventing a note name is not.

   Subjects are matched on the words a learner actually types in any of the
   three languages, not on the internal domain ids the KB uses. */
const FINGER_WORDS = /นิ้ว|มือ(ขวา|ซ้าย)?\s*(วาง|วางนิ้ว|ซ้อน|ท่า)|fingering|finger|hand\s*(position|shape)|thumb|指法|手指|手型|指/i;
const THEORY_WORDS = /ทฤษฎี|เทียบเสียง|คีย์|คอร์ด|แคดงซ์|บันทึกเสียง|เลขครึ่ง|อินเทอร์วัล|chord|interval|key\s*signature|major|minor|diminished|augmented|scal(e|ing)|theory|tonic|cadence|和弦|音阶|调号|乐理|音程/i;

export function refForQuestion(text) {
  const t = String(text || "");
  if (!t.trim()) return FINGERING_REF + THEORY_REF;
  const fingering = FINGER_WORDS.test(t);
  const theory = THEORY_WORDS.test(t);
  // neither clearly → both (unchanged behaviour); one clearly → that one only
  if (!fingering && !theory) return FINGERING_REF + THEORY_REF;
  return (fingering ? FINGERING_REF : "") + (theory ? THEORY_REF : "");
}
