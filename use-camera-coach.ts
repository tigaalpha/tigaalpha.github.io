import { useState, useRef, useEffect } from "react";
import { loadHandLandmarker, HAND_BONES, handRoundness, wristDroop, thumbTucked } from "./hand-pose";
import { getAC, playUi, THEORY_REF } from "./music-engine";
import { L } from "./i18n";
import { fetchChatCompletion } from "./ai-backend";
import { logActivity, dayKey } from "./shared-infra";
import { queuedUntilTiga } from "./tiga-gateway";   // tigamodel loads lazy (plan v3 1.5)
import { freshGameState, gameStep, missionView, missionSolvedPraise, scoreRank, comboTier, praiseFor, rankUpPraise } from "./camera-coach-game";
import { API_MODEL } from "./App";
import { speakCloud, speakDeviceOrNative, stopSpeaking, stopCloudTTS } from "./speech";
import { GUIDE_INSET, handCheck, sampleBrightness, newHandPass, sampleHandPass } from "./studio-hand-check";
import { xl, pickT } from "./lang-extra";
import { jevTask, jevChoice } from "./jev"; // coach-focus: Jev picks the critique's lead cue (admin-toggleable; ok:false = built-in priority)
/* ── use-camera-coach.ts ──
   Owns the hand-posture camera coach: live MediaPipe hand-landmark
   tracking + shape feedback while the camera runs, and an on-demand AI
   snapshot critique (analyzeHands, Max-only). CameraCoachOverlay.tsx
   (Phase 2) is this hook's only external consumer beyond PianoApp; every
   prop it already receives keeps its exact original name.

   handleCoachNavigate()/goToRecommendation() - two broader PianoApp
   navigation dispatchers that happen to call this hook's openCamera()
   among many other destinations (sight-reading, play-along, ear
   training, pathway) - sit textually between openCamera/exitCamera and
   analyzeHands/retryCamera in the original source, but are NOT
   camera-coach concerns and stay in PianoApp untouched, unchanged,
   still referencing openCamera/openSight/etc. by their same bare names
   (now hook-returned consts in PianoApp's scope).

   API_MODEL is exported in place from App.tsx (not moved) - same
   convention as use-practice-mode.ts's logPractice/scoreDynamics: it's
   also used directly by AdminPayments, a separate top-level component,
   so it can't be prop-threaded from PianoApp alone. premium/
   setPricingOpen (use-payment.ts) and lang are threaded as ordinary
   params; `lc` is derived from `lang` inside the hook, the same
   convention every Phase 2 overlay component already uses.

   Fun/value pass (feature audit item #4): the live tip is now graded
   across three signals (roundness/wrist droop/thumb tuck), not just
   good/flat — each debounced over ~20 recent frames so single-frame
   camera noise doesn't flip the message every few tenths of a second.
   analyzeHands()'s reply is now spoken aloud automatically through the
   app's existing TTS pipeline (same speakCloud/speakDeviceOrNative
   fallback chat-ui.tsx's SpeakBtn already uses), since the whole point
   of this feature is keeping your eyes on your hands, not the screen.
   exitCamera() now shows a brief session recap (this session's "good
   shape" % vs a small rolling history in localStorage) before actually
   closing, instead of silently discarding the number it already
   computes. ── */
const CAM_HISTORY_KEY = "tg_camhistory";
function readCamHistory() { try { return JSON.parse(localStorage.getItem(CAM_HISTORY_KEY) || "[]"); } catch (e) { return []; } }
function writeCamHistory(h) { try { localStorage.setItem(CAM_HISTORY_KEY, JSON.stringify(h.slice(-10))); } catch (e) {} }

// Posture Streak — a day-streak specific to camera-coach practice, separate
// from the app's main daily streak: it's about showing up to work on hand
// shape specifically, not overall app use. No freeze mechanic (unlike the
// main streak) — every other per-feature best/streak added this pass
// (belts, speed ranks, the ladder) is deliberately simpler than the
// premium-currency-backed main streak too. Bumped once per calendar day on
// any qualifying session (the same >=30-frame threshold exitCamera() already
// gates the recap/skill-score on) — showing up counts, regardless of how
// good that session's hand shape actually was.
const POSTURE_STREAK_KEY = "tg_posture_streak";
const POSTURE_STREAK_TIERS = [
  { id: "start",   icon: "🌱", need: 1 },
  { id: "bronze",  icon: "🥉", need: 3 },
  { id: "silver",  icon: "🥈", need: 7 },
  { id: "gold",    icon: "🥇", need: 14 },
  { id: "diamond", icon: "💎", need: 30 },
];
function postureStreakTier(count) {
  let t = null;
  for (const tier of POSTURE_STREAK_TIERS) if (count >= tier.need) t = tier;
  return t;
}
function postureStreak() { try { return JSON.parse(localStorage.getItem(POSTURE_STREAK_KEY) || "null") || { count: 0, last: "" }; } catch (e) { return { count: 0, last: "" }; } }
// Returns { count, tier, tierUp, bumped } — bumped is false on a same-day
// re-call (a 2nd+ session today), so exitCamera() can pay that session's
// quality-based reward without re-paying the once-per-day streak bonus.
// tierUp is true only on a genuine CLIMB (tier.need > prevTier.need) — a
// missed-day gap resets the count and can drop to a lower tier, which must
// never fire the "tier up!" celebration/bonus it would if this only checked
// "the tier changed".
function bumpPostureStreak() {
  const s = postureStreak(), today = dayKey();
  const prevTier = postureStreakTier(s.count || 0);
  if (s.last === today) return { count: s.count || 0, tier: prevTier, tierUp: false, bumped: false };
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (s.last === dayKey(y)) s.count = (s.count || 0) + 1;
  else s.count = 1;
  s.last = today;
  try { localStorage.setItem(POSTURE_STREAK_KEY, JSON.stringify(s)); } catch (e) {}
  const tier = postureStreakTier(s.count);
  return { count: s.count, tier, tierUp: !!tier && (!prevTier || tier.need > prevTier.need), bumped: true };
}

export function useCameraCoach({ lang, premium, setPricingOpen, onReward, guestStart = null, requireLogin = null }) {
  const lc = L[lang];

  const [camOpen, setCamOpen] = useState(false);
  const [camStatus, setCamStatus] = useState("idle");        // idle|loading|running|error
  const [camMsg, setCamMsg] = useState("");
  const [camCoach, setCamCoach] = useState(null);            // {loading} | {text} AI hand-posture feedback
  const [camTry, setCamTry] = useState(0);                    // bump to retry
  const [camRecap, setCamRecap] = useState(null);             // {pct, trend:"up"|"same"|"first"} | null — shown on exit before actually closing
  const [camSpeaking, setCamSpeaking] = useState(false);
  const [camGame, setCamGame] = useState(freshGameState);     // LIVE GAME STATE (score bar/combo/stars/mission) — pure layer in camera-coach-game.ts
  const [camPraise, setCamPraise] = useState("");             // one-shot celebration text, auto-clears
  const camGameRef = useRef(camGame);                          // per-frame writes stay ref-only; state copy is for React rendering
  const camGameKeyRef = useRef("");
  const [guide,setGuide] = useState(false);
  const [pass,setPass] = useState(null);
  const passRef = useRef(null);
  const session = useRef(0);
  const cameraValid = useRef(false);
  function showPass(current) {
    passRef.current = current;
    setPass(current && {...current});
    setCamPraise("");
    camLastTRef.current = 0;
  }

  // camera runtime refs
  const camVideoRef = useRef(null);
  const camCanvasRef = useRef(null);
  const camStreamRef = useRef(null);
  const camRafRef = useRef(0);
  const camRunRef = useRef(false);
  const camMsgRef = useRef("");
  const handRoundFramesRef = useRef({ good: 0, total: 0 }); // Technique skill: hand-shape frames this session — see exitCamera()
  const camLastRoundRef = useRef({ hands: 0, avgRoundness: null, wristDroop: null, thumbTuck: false }); // latest live geometry reading — fed to analyzeHands() so the AI critique is grounded in real numbers, not re-derived from the photo alone
  const camSignalWindowRef = useRef([]); // last ~20 frames' {round,wrist,thumb} for the debounced live tip
  const camLastTRef = useRef(0); // last gameStep timestamp (rAF clock) — FIX: was referenced in openCamera()/the game loop but never declared, so every openCamera() call threw ReferenceError and the overlay could never open from the Studio card

  // ════ HAND-POSTURE COACH (camera) ════
  function openCamera() { if (guestStart && !guestStart("camera")) return; session.current++; cameraValid.current=false; setGuide(false); showPass(null); setCamStatus("loading"); handRoundFramesRef.current = { good: 0, total: 0 }; camSignalWindowRef.current = []; const g = freshGameState(lang); camGameRef.current = g; setCamGame(g); setCamPraise(""); camGameKeyRef.current = ""; camLastTRef.current = 0; setCamOpen(true); setCamRecap(null); }
  function exitCamera() {
    session.current++;
    cameraValid.current = false;
    camRunRef.current = false;
    // FIX (owner report: "กดปิดแล้วไม่ย้อนกลับ"): when a qualifying session
    // shows the recap and returns, every further tap on any close button
    // re-entered the payment branch (paying rewards AGAIN) and re-showed the
    // recap forever — the overlay looked unclosable. Now: if a recap is
    // already on screen, ANY close just exits. And the frame counter is
    // zeroed right after paying, so a stale ≥30 count can never double-pay.
    if (camRecap) { setCamRecap(null); setCamOpen(false); return; }
    stopSpeaking(); stopCloudTTS(); setCamSpeaking(false);
    setCamCoach(null);
    // Technique skill: normalize to a fixed 10-point contribution regardless of
    // session length, so one long camera session can't dominate the
    // recency-weighted skill score the way a raw frame count would.
    const { good, total } = handRoundFramesRef.current;
    if (total >= 30) {
      const ok = Math.round((good / total) * 10);
      logActivity("drill", "hand_coach", ok, 10 - ok, 0, "technique");
      const pct = Math.round((good / total) * 100);
      const hist = readCamHistory();
      const prev = hist.length ? hist[hist.length - 1].pct : null;
      writeCamHistory([...hist, { pct, t: Date.now() }]);
      // A qualifying session used to pay zero EXP/coins, unlike every sibling
      // feature — base reward scales with hand-shape quality; a genuine new
      // day on the Posture Streak (see bumpPostureStreak above) pays a flat
      // bonus on top, bigger again the moment it crosses into a new tier.
      const { count: streak, tier, tierUp, bumped } = bumpPostureStreak();
      // Base reward always pays (a 2nd session today still deserves credit for
      // the quality of hand shape); the flat "showed up today" bonus and any
      // tier-up bonus only pay on the day's FIRST qualifying session, so
      // farming the streak bonus via repeated same-day sessions doesn't work.
      let xp = 10 + Math.round(pct / 5), coins = pct >= 80 ? 8 : pct >= 60 ? 4 : pct >= 40 ? 2 : 0;
      if (bumped) { xp += 15; coins += 5; }
      // Every qualifying session earns something — there's no fail state here,
      // just better/worse hand shape — so the sound is always positive:
      // "reward" normally, escalating to "levelup" only on a genuine tier-up.
      playUi(tierUp ? "levelup" : "reward");
      if (tierUp) { xp += 30; coins += 15; }
      if (onReward) onReward(xp, coins);
      setCamRecap({ pct, trend: prev == null ? "first" : pct > prev + 3 ? "up" : pct < prev - 3 ? "down" : "same", streak, tier, tierUp, xp, coins, stars: camGameRef.current.stars, solved: camGameRef.current.solved, bestCombo: camGameRef.current.bestCombo });
      handRoundFramesRef.current = { good: 0, total: 0 }; // paid once — zero so the next close exits instead of re-paying
      return; // recap card shown; closeCameraForReal() is what actually hides the overlay
    }
    setCamOpen(false);
  }
  function closeCameraAfterRecap() { setCamRecap(null); setCamOpen(false); }

  // snapshot the camera and ask the AI teacher to critique hand posture/technique
  async function analyzeHands() {
    if (!cameraValid.current || passRef.current || guide || camRecap) return;
    const ticket = session.current;
    if (!premium) { setPricingOpen(true); return; }
    if (requireLogin && requireLogin("ai")) return;   // the posture critique is a live-AI call: a guest gets the invitation, not the generic error line
    const v = camVideoRef.current;
    if (!v || !v.videoWidth || (camCoach && camCoach.loading)) return;
    // Phase 4 bridge: the measured hand-posture window also flows into the
    // TIGA teaching loop as real vision observations (spec §18/§21) — the
    // loop's diagnosis/KB tip can then reference actual posture issues.
    // Best-effort: camera coach must keep working even if the loop fails.
    // (visionObservationsFromWindow lives in the lazily loaded tigamodel, so it is called on the
    // module handed to queuedUntilTiga: a bare call here was a ReferenceError that the catch below
    // swallowed, and the bridge never ran. scripts/check-undefined-names.mjs now fails the build on that.)
    try {
      const win = (camSignalWindowRef.current || []).slice();   // the window as it is at the tap, not as it is when the model lands
      queuedUntilTiga(m => {
        try {
          const obs = m.visionObservationsFromWindow(win);
          if (obs && obs.length) m.runTeachingLoopForPractice(null, { observations: obs });
        } catch (e) {}
      });
    } catch (e) {}
    getAC(); // unlock audio inside this tap gesture (iOS Safari) — the TTS call itself happens later, after the reply arrives
    setCamCoach({ loading: true });
    try {
      const cv = document.createElement("canvas");
      const w = 640, scale = w / v.videoWidth;
      cv.width = w; cv.height = Math.round(v.videoHeight * scale);
      cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height);
      const dataUrl = cv.toDataURL("image/jpeg", 0.7);
      const sys = lang === "th"
        ? "คุณคือครูเปียโนผู้เชี่ยวชาญ ดูรูปมือ/ท่านั่งของผู้เรียนที่กำลังเล่นเปียโน แล้วให้คำแนะนำสั้นๆ อบอุ่น 2-4 ข้อ เรื่องท่ามือ การวางนิ้ว ข้อมือ ท่านั่ง ชมสิ่งที่ดีก่อนแล้วบอกจุดที่ควรปรับ นอกจากภาพแล้วคุณจะได้ตัวเลขความโค้งของนิ้ว ระดับข้อมือ และนิ้วโป้งที่วัดจากกล้องแบบเรียลไทม์ด้วย ใช้ประกอบกับสิ่งที่เห็นในภาพ ตอบเป็นภาษาไทย ห้ามใช้มาร์กดาวน์"
        : lang === "zh"
        ? "你是专业钢琴老师。看学员弹琴的手型/坐姿照片，给出2-4条简短温暖的建议：手型、指法、手腕、坐姿。先表扬再指出可改进处。除了照片，你还会收到摄像头实时测得的手指弯曲度、手腕水平度和拇指位置数据，请结合两者判断。用中文回答，不要markdown"
        : xl(lang, "You are an expert piano teacher. Look at this photo of the learner's hands/posture at the piano and give 2-4 short, warm tips on hand shape, finger placement, wrist and posture. Praise first, then what to adjust. Alongside the photo you'll also get real-time finger-curl, wrist-level, and thumb-position measurements from the camera — use them together with what you see in the image. Reply in plain text, no markdown.");
      const { hands: handCount, avgRoundness, wristDroop: wd, thumbTuck } = camLastRoundRef.current;
      // Jev coach-focus (admin ⚡ toggle): instead of the hardcoded roundness >
      // wrist > thumb priority, one ~70-500ms call picks which measured signal
      // the critique should LEAD with — the biggest real problem wins, and when
      // all signals are fine Jev says "praise" so the teacher praises first.
      // Awaited (capped) because the prompt below must carry the decision; the
      // LLM itself takes seconds, so this never adds real latency. Unconfigured/
      // disabled/erroring Jev → focus = null → the built-in priority is unchanged.
      let jevFocus = null;
      if (camSignalWindowRef.current.length >= 5) {
        const n = camSignalWindowRef.current.length;
        const mR = camSignalWindowRef.current.reduce((s2, w2) => s2 + w2.round, 0) / n;
        const mW = camSignalWindowRef.current.reduce((s2, w2) => s2 + w2.wrist, 0) / n;
        const mT = camSignalWindowRef.current.reduce((s2, w2) => s2 + w2.thumb, 0) / n;
        const jr = await Promise.race([
          jevTask("coach-focus", { avgRoundness: mR, wristDroop: mW, thumbTuckRatio: mT, frames: n, handsDetected: !!handCount }, {}, 2500),
          new Promise(res => setTimeout(() => res(null), 3000)),
        ]).catch(() => null);
        const f = jr && jr.ok ? jevChoice(jr.answers && jr.answers.focus) : null;
        if (f === "roundness" || f === "wrist" || f === "thumb" || f === "praise") jevFocus = f;
      }
      const geomTxt = !handCount
        ? (lang === "th" ? "ข้อมูลกล้องเรียลไทม์: ไม่พบมือในเฟรมล่าสุด" : lang === "zh" ? "实时摄像头数据：最近一帧未检测到手" : xl(lang, "Real-time camera data: no hand detected in the latest frame"))
        : (lang === "th" ? `ข้อมูลกล้องเรียลไทม์: พบ ${handCount} มือ, คะแนนความโค้งนิ้วเฉลี่ย ${avgRoundness.toFixed(2)}/1.00 (0=นิ้วเหยียดแบน, 1=โค้งดี), ข้อมือ${wd > 0.15 ? "ตกลงเล็กน้อย" : "อยู่ในระดับดี"}, นิ้วโป้ง${thumbTuck ? "หุบเข้าไปหน่อย" : "ผ่อนคลายดี"}`
          : lang === "zh" ? `实时摄像头数据：检测到${handCount}只手，平均手指弯曲度 ${avgRoundness.toFixed(2)}/1.00（0=手指伸直平放，1=弯曲良好），手腕${wd > 0.15 ? "略微下垂" : "水平良好"}，拇指${thumbTuck ? "收得有点紧" : "放松良好"}`
          : xl(lang, `Real-time camera data: ${handCount} hand(s) detected, average finger-curl score ${avgRoundness.toFixed(2)}/1.00 (0 = flat, 1 = well-curved), wrist ${wd > 0.15 ? "drooping slightly" : "at a good level"}, thumb ${thumbTuck ? "tucked in a bit" : "relaxed"}`));
      const body = { model: API_MODEL, max_tokens: 500, system: sys + THEORY_REF + (jevFocus ? (lang === "th" ? `\n\n[ระบบตัดสินใจ Jev ชี้ว่าคำติชมนี้ควรเริ่มจากประเด็น "${jevFocus}" ก่อน — อธิบายประเด็นนี้เป็นข้อแรก สั้นและชัด]` : lang === "zh" ? `\n\n[Jev 决策指出这条点评应首先聚焦 "${jevFocus}"——把这一点放在第一条建议]` : xl(lang, `\n\n[Jev's decision layer says this critique should LEAD with the "${jevFocus}" cue — make it your first, shortest, clearest point.]`)) : ""), feature: "camera", messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: dataUrl.split(",")[1] } },
        { type: "text", text: geomTxt + "\n\n" + (lang === "th" ? "ดูมือผมแล้วแนะนำหน่อยครับ" : lang === "zh" ? "看看我的手，给点建议" : xl(lang, "Check my hands and give feedback.")) }
      ] }] };
      if (ticket !== session.current) return;
      const reply = (await fetchChatCompletion(body)).trim();
      if (ticket !== session.current) return;
      const text = reply || lc.err;
      setCamCoach({ text });
      if (reply) {
        setCamSpeaking(true);
        speakCloud(text, lang, null, () => setCamSpeaking(false),
          () => { speakDeviceOrNative(text, lang, () => setCamSpeaking(false), () => setCamSpeaking(false)).catch(() => setCamSpeaking(false)); });
      }
    } catch (e) { if (ticket === session.current) setCamCoach({ text: lc.camCoachErr }); }
  }
  function retryCamera(action = "") {
    if (action === "phrase") { showPass(newHandPass(passRef.current?.before ?? null)); return; }
    if (action === "game") { showPass(null); return; }
    session.current++;
    cameraValid.current = false;
    stopSpeaking(); stopCloudTTS(); setCamSpeaking(false); setCamCoach(null);
    showPass(null);
    setGuide(action === "guide");
    setCamTry(t => t + 1);
  }
  useEffect(() => {
    if (!camOpen || camRecap) return;
    if (guide) { setCamStatus("guide"); return; }
    camSignalWindowRef.current = [];
    const T = (th,en,zh) => pickT(lang,th,en,zh);
    const messages = {
      light:T("ปรับแสงให้พอดี หลีกเลี่ยงแสงย้อน","Adjust the light and avoid backlighting.","调整光线，避免逆光。"),
      frame:T("วางข้อมือและปลายนิ้วในกรอบ","Keep your wrist and fingertips inside the frame.","请把手腕和指尖放进框内。"),
      angle:T("ขยับกล้องเข้าใกล้ ตั้งเฉียงให้เห็นข้อมือและนิ้ว","Move closer. Angle the camera to show wrist and fingers.","请靠近，斜放镜头，让手腕和手指清晰可见。"),
      steady:T("นิ่งสักครู่เพื่อตรวจภาพ","Hold still to check the view.","稍等片刻，正在检查画面。")
    };
    let cancelled = false;
    setCamStatus("loading"); setCamMsg(""); camMsgRef.current = "";
    (async () => {
      try {
        let stream;
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false }); }
        catch (e0) { if (e0 && (e0.name === "OverconstrainedError" || e0.name === "NotFoundError")) stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); else throw e0; }
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        camStreamRef.current = stream;
        // The overlay is lazy. On cached camera permission the stream may
        // resolve before its video node exists.
        for (let i=0; !cancelled && !camVideoRef.current && i<100; i++) await new Promise(r=>setTimeout(r,50));
        if (cancelled) return;
        const v = camVideoRef.current;
        if (!v) throw new Error("no video element");
        v.srcObject = stream;
        await v.play();
        const lm = await loadHandLandmarker();
        if (cancelled) return;
        camRunRef.current = true;
        setCamStatus("adjusting");
        const sample = document.createElement("canvas");
        sample.width=16; sample.height=12;
        const meter = sample.getContext("2d",{willReadFrequently:true});
        let light=null, checked=-Infinity, stable=0, frameTime=-1, freshAt=0;
        const loop = () => {
          if (cancelled || !camRunRef.current) return;
          const video = camVideoRef.current, cv = camCanvasRef.current;
          const now = performance.now();
          camRafRef.current = requestAnimationFrame(loop);
          if (video && cv && video.videoWidth && video.readyState >= 2 && video.currentTime !== frameTime && !document.hidden) {
            frameTime = video.currentTime;
            freshAt = now;
            const W = cv.width = video.videoWidth, H = cv.height = video.videoHeight;
            const ctx = cv.getContext("2d");
            ctx.clearRect(0, 0, W, H);
            let res = null;
            try { res = lm.detectForVideo(video, performance.now()); } catch (e) {}
            const hands = (res && res.landmarks) || [];
            if (now-checked > 250) { light=sampleBrightness(video,meter); checked=now; }
            const quality = handCheck(hands,light);
            stable = quality === "ready" ? stable+1 : 0;
            const valid = stable >= 8;
            ctx.strokeStyle=valid?"#48efbf":"#ffd167"; ctx.lineWidth=Math.max(2,W/200);
            ctx.strokeRect(W*GUIDE_INSET,H*GUIDE_INSET,W*(1-2*GUIDE_INSET),H*(1-2*GUIDE_INSET));
            const exercise = passRef.current;
            if (!valid) {
              if (cameraValid.current) { setCamStatus("adjusting"); setCamPraise(""); }
              cameraValid.current = false;
              camLastTRef.current = 0;
              camSignalWindowRef.current = [];
              sampleHandPass(exercise,now,false,false);
              const msg = messages[quality === "ready" ? "steady" : quality];
              if (msg !== camMsgRef.current) { camMsgRef.current = msg; setCamMsg(msg); }
              return;
            }
            if (!cameraValid.current) setCamStatus("running");
            cameraValid.current = true;
            let round = 0, wrist = 0, thumbIn = 0;
            for (const pts of hands) {
              ctx.strokeStyle = "rgba(217,119,87,0.85)"; ctx.lineWidth = 4;
              for (const [a, b] of HAND_BONES) {
                ctx.beginPath(); ctx.moveTo(pts[a].x * W, pts[a].y * H); ctx.lineTo(pts[b].x * W, pts[b].y * H); ctx.stroke();
              }
              ctx.fillStyle = "#ff5252";
              for (const p of pts) { ctx.beginPath(); ctx.arc(p.x * W, p.y * H, 5, 0, Math.PI * 2); ctx.fill(); }
              round += handRoundness(pts);
              wrist += wristDroop(pts);
              if (thumbTucked(pts)) thumbIn++;
            }
            const avgRound = hands.length ? round / hands.length : 0;
            const avgWrist = hands.length ? wrist / hands.length : 0;
            const thumbBad = hands.length > 0 && thumbIn / hands.length >= 0.5;
            camLastRoundRef.current = { hands: hands.length, avgRoundness: hands.length ? avgRound : null, wristDroop: avgWrist, thumbTuck: thumbBad };
            if (exercise) {
              const old = exercise.beat;
              sampleHandPass(exercise,now,hands.length===1,avgWrist<=.15);
              if (old !== exercise.beat || exercise.waiting !== (hands.length !== 1)) {
                exercise.waiting = hands.length !== 1;
                setPass({...exercise});
              }
              return; // This exercise measures wrist position, never game points.
            }
            if (hands.length) {
              handRoundFramesRef.current.total++;
              if (avgRound >= 0.6) handRoundFramesRef.current.good++;
              // Debounced, graded live tip: average the last ~20 frames of each signal
              // instead of reacting to any single noisy frame. Roundness still leads
              // (it's the best-proven signal); wrist/thumb only surface when they're
              // consistently off AND roundness itself isn't already the bigger problem.
              const win = camSignalWindowRef.current;
              win.push({ round: avgRound, wrist: avgWrist, thumb: thumbBad ? 1 : 0 });
              if (win.length > 20) win.shift();
              const n = win.length;
              const mRound = win.reduce((s, w) => s + w.round, 0) / n;
              const mWrist = win.reduce((s, w) => s + w.wrist, 0) / n;
              const mThumb = win.reduce((s, w) => s + w.thumb, 0) / n;
              let msg;
              if (mRound < 0.6) msg = L[lang].camTipFlat;
              else if (mWrist > 0.15) msg = L[lang].camTipWrist;
              else if (mThumb > 0.5) msg = L[lang].camTipThumb;
              else msg = L[lang].camTipGood;
              if (msg !== camMsgRef.current) { camMsgRef.current = msg; setCamMsg(msg); }
            } else {
              camSignalWindowRef.current = [];
              if (L[lang].camNoHands !== camMsgRef.current) { camMsgRef.current = L[lang].camNoHands; setCamMsg(L[lang].camNoHands); }
            }
            // ═══ GAME LAYER (fun pass) ═══ — one pure step per frame, driven by
            // the SAME measurements above (no new truth source). Writes go to
            // camGameRef.current (the SAME object setCamGame holds) and React
            // picks them up via a rAF-idle batched setCamGame — one render per
            // visual change, not per frame.
            if (camGameRef.current) {
              const now = performance.now();
              const dtMs = camLastTRef.current ? now - camLastTRef.current : 16;
              camLastTRef.current = now;
              const goodNow = hands.length > 0 && avgRound >= 0.6;
              const evs = gameStep(camGameRef.current, { hasHands: hands.length > 0, good: goodNow, wristOk: hands.length > 0 && avgWrist <= 0.15, bothGood: hands.length >= 2 && avgRound >= 0.6 }, dtMs, now);
              for (const e of evs) {
                if (e.type === "praise") setCamPraise(e.text);
                else if (e.type === "solved") { setCamPraise(missionSolvedPraise(lang)); playUi("badge"); }
                else if (e.type === "rank") { setCamPraise(rankUpPraise(e.rank, lang)); playUi("levelup"); }
                else if (e.type === "expire") { /* mission swaps silently */ }
              }
              // batch render: only when something visible changed
              const g = camGameRef.current;
              const visibleKey = Math.round(g.score) + "/" + g.combo + "/" + g.stars + "/" + g.chIdx + "/" + (g.praiseText ? 1 : 0);
              if (visibleKey !== camGameKeyRef.current) { camGameKeyRef.current = visibleKey; setCamGame({ ...g }); }
            }
          } else if (now-freshAt>450) {
            stable=0;
            cameraValid.current=false;
            camSignalWindowRef.current=[];
            camLastTRef.current=0;
            sampleHandPass(passRef.current,now,false,false);
            if (camMsgRef.current!==messages.frame) { setCamStatus("adjusting"); setCamMsg(messages.frame); camMsgRef.current=messages.frame; }
          }
        };
        camRafRef.current = requestAnimationFrame(loop);
      } catch (e) {
        if (!cancelled) {
          // say WHY: the overlay used to show one generic line for a refused camera, a missing camera and a model that could not be downloaded
          const n = e && e.name || "";
          const why = n === "NotAllowedError" || n === "SecurityError" ? (lang === "th" ? "ยังไม่ได้อนุญาตให้ใช้กล้อง — เปิดสิทธิ์กล้องของเบราว์เซอร์สำหรับเว็บนี้แล้วกดลองใหม่" : lang === "zh" ? "尚未允许使用摄像头——请在浏览器中为本网站开启摄像头权限后重试" : xl(lang, "Camera permission is not allowed — enable the camera for this site in your browser, then try again"))
            : n === "NotFoundError" ? (lang === "th" ? "ไม่พบกล้องในเครื่องนี้" : lang === "zh" ? "未找到摄像头" : xl(lang, "No camera was found on this device"))
            : n === "NotReadableError" ? (lang === "th" ? "กล้องถูกแอปอื่นใช้อยู่ — ปิดแอปนั้นแล้วลองใหม่" : lang === "zh" ? "摄像头正被其他应用占用——请关闭后重试" : xl(lang, "The camera is in use by another app — close it and try again"))
            : (lang === "th" ? "โหลดโมเดลตรวจมือไม่สำเร็จ — ตรวจอินเทอร์เน็ตแล้วกดลองใหม่" : lang === "zh" ? "手部模型下载失败——请检查网络后重试" : xl(lang, "The hand model could not be downloaded — check your connection and try again"));
          try { console.warn("hand coach:", n, e && e.message); } catch (e2) {}
          camStreamRef.current?.getTracks().forEach(t=>t.stop());
          camStreamRef.current=null;
          setCamMsg(why); camMsgRef.current = why; setCamStatus("error");
        }
      }
    })();
    return () => {
      cancelled = true;
      camRunRef.current = false;
      cancelAnimationFrame(camRafRef.current);
      if (camStreamRef.current) { try { camStreamRef.current.getTracks().forEach(t => t.stop()); } catch (e) {} camStreamRef.current = null; }
      const v = camVideoRef.current; if (v) v.srcObject = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camOpen, camTry, guide, camRecap]);
  // Current (pre-session) streak, for a small "keep it alive" badge shown
  // the moment the camera opens — camRecap.streak below is the POST-session
  // number, shown separately once the session actually qualifies.
  const camStreakInfo = (() => { const s = postureStreak(); return { count: s.count || 0, tier: postureStreakTier(s.count || 0) }; })();
  // praise auto-clear (2.4s) — one-shot celebration, never sticks on screen
  useEffect(() => {
    if (!camPraise) return;
    const t = setTimeout(() => setCamPraise(""), 2400);
    return () => clearTimeout(t);
  }, [camPraise]);
  const camMission = camGame ? missionView(camGame, 0) : null;
  return { camOpen, setCamOpen, camStatus, setCamStatus, camMsg, setCamMsg, camCoach, setCamCoach, camTry, setCamTry, camRecap, camSpeaking, camStreakInfo, camVideoRef, camCanvasRef, camStreamRef, camRafRef, camRunRef, camMsgRef, handRoundFramesRef, openCamera, exitCamera, closeCameraAfterRecap, analyzeHands, retryCamera, camGame: pass ? {...camGame,pass} : camGame, camPraise, camMission };
}
