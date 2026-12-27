import { useState, useRef, useEffect } from "react";
import { loadHandLandmarker, HAND_BONES, handRoundness, wristDroop, thumbTucked } from "./hand-pose";
import { playUi } from "./music-engine";
import { L } from "./i18n";
import { logActivity, dayKey } from "./shared-infra";
import { freshGameState, gameStep, missionView, missionSolvedPraise, rankUpPraise } from "./camera-coach-game";
import { GUIDE_INSET, handCheck, sampleBrightness, newHandPass, sampleHandPass } from "./studio-hand-check";
import { xl, pickT } from "./lang-extra";
import { CAMERA_NOTICE_VERSION } from "./privacy-version";

// No photos, landmarks, or observations leave the detector's local session.
// Only an explicit save after the camera has stopped records a result.
const CAM_HISTORY_KEY = "tg_camhistory";
function readCamHistory() { try { const h = JSON.parse(localStorage.getItem(CAM_HISTORY_KEY) || "[]"); return Array.isArray(h) ? h : []; } catch (e) { return []; } }
function writeCamHistory(h) { try { localStorage.setItem(CAM_HISTORY_KEY, JSON.stringify(h.slice(-10))); } catch (e) {} }

// Posture Streak — a day-streak specific to camera-coach practice, separate
// from the app's main daily streak: it's about showing up to work on hand
// shape specifically, not overall app use. No freeze mechanic (unlike the
// main streak) — every other per-feature best/streak added this pass
// (belts, speed ranks, the ladder) is deliberately simpler than the
// premium-currency-backed main streak too. Bumped once per calendar day on
// any qualifying session (the same >=30-frame threshold the recap already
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
// re-call (a 2nd+ session today), so saving a result can pay that session's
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

export function useCameraCoach({ lang, premium, setPricingOpen, onReward, guestStart = null, guestCanStart = null, owner = "guest", restricted = false }) {
  const lc = L[lang];

  const [camOpen, setCamOpen] = useState(false);
  const [camStatus, setCamStatus] = useState("notice");
  const [camMsg, setCamMsg] = useState("");
  const [camCoach, setCamCoach] = useState(null);
  const [camRecap, setCamRecap] = useState(null);
  const [live, setLive] = useState(false);
  const consent = useRef(null);
  const charged = useRef(false);
  const pendingScore = useRef(null);
  const stopRef = useRef(null);
  const voiceRef = useRef(null);
  const [camSpeaking, setCamSpeaking] = useState(false);
  const [camGame, setCamGame] = useState(freshGameState);     // LIVE GAME STATE (score bar/combo/stars/mission) — pure layer in camera-coach-game.ts
  const [camPraise, setCamPraise] = useState("");             // one-shot celebration text, auto-clears
  const camGameRef = useRef(camGame);                          // per-frame writes stay ref-only; state copy is for React rendering
  const camGameKeyRef = useRef("");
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
  const camSignalWindowRef = useRef([]); // last ~20 frames' {round,wrist,thumb} for the debounced live tip
  const camLastTRef = useRef(0); // last gameStep timestamp (rAF clock) — FIX: was referenced in openCamera()/the game loop but never declared, so every openCamera() call threw ReferenceError and the overlay could never open from the Studio card

  function silence() {
    if (voiceRef.current) {
      voiceRef.current.onend = voiceRef.current.onerror = null;
      voiceRef.current = null;
      try { window.speechSynthesis.cancel(); } catch {}
    }
    setCamSpeaking(false);
  }

  function stopCapture() {
    consent.current = null;
    session.current++;
    stopRef.current?.();
    setLive(false);
    cameraValid.current = false;
    camRunRef.current = false;
    camSignalWindowRef.current = [];
    camMsgRef.current = "";
    setCamMsg("");
    setCamCoach(null);
    showPass(null);
    silence();
  }

  function resetRound() {
    handRoundFramesRef.current = { good: 0, total: 0 };
    const g = freshGameState(lang);
    camGameRef.current = g;
    setCamGame(g);
    setCamPraise("");
    camGameKeyRef.current = "";
    pendingScore.current = null;
    setCamRecap(null);
  }

  function openCamera() {
    stopCapture();
    resetRound();
    charged.current = false;
    setCamStatus("notice");
    setCamOpen(true);
  }
  function countStart() {
    if (charged.current) return true;
    if (guestStart && !guestStart("camera")) { setCamOpen(false); return false; }
    charged.current = true;
    return true;
  }

  function agreeCamera(adult) {
    if (adult !== true || restricted || !camOpen || camStatus !== "notice" || consent.current || document.hidden) return;
    if (!charged.current && guestCanStart && !guestCanStart()) { setCamOpen(false); return; }
    consent.current = { owner, version: CAMERA_NOTICE_VERSION, at: Date.now() };
    setCamStatus("loading");
    setLive(true);
  }

  function exitCamera() {
    const grant = consent.current;
    const { good, total } = handRoundFramesRef.current;
    stopCapture();
    handRoundFramesRef.current = { good: 0, total: 0 };
    setCamStatus("notice");
    if (camRecap) { closeCameraAfterRecap(); return; }
    if (grant && grant.owner === owner && total >= 30) {
      const pct = Math.round((good / total) * 100);
      const { stars, solved, bestCombo } = camGameRef.current;
      pendingScore.current = { grant, good, total, pct };
      setCamRecap({ pct, stars, solved, bestCombo, saved: false });
      return;
    }
    resetRound();
    setCamOpen(false);
  }

  function saveCameraResult() {
    const pending = pendingScore.current;
    if (!pending || restricted || pending.grant.owner !== owner) return;
    pendingScore.current = null;
    const { good, total, grant, pct } = pending;
    const ok = Math.round((good / total) * 10);
    logActivity("drill", "hand_coach", ok, 10 - ok, 0, "technique");
    const hist = readCamHistory();
    const prev = hist.length ? hist[hist.length - 1].pct : null;
    writeCamHistory([...hist, { pct, t: Date.now(), notice: grant.version, agreedAt: grant.at }]);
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
    setCamRecap(prevState => ({ ...prevState, saved: true,
      trend: prev == null ? "first" : pct > prev + 3 ? "up" : pct < prev - 3 ? "down" : "same",
      streak, tier, tierUp, xp, coins }));
  }

  function closeCameraAfterRecap() {
    resetRound();
    setCamOpen(false);
  }

  // A short critique from the same recent local readings as the live tips.
  // Never synthesize via a network voice, even as a fallback.
  function analyzeHands() {
    if (!consent.current || !cameraValid.current || passRef.current || !camRunRef.current) return;
    if (!premium) { cancelCamera(); setPricingOpen(true); return; }
    const win = camSignalWindowRef.current;
    if (!win.length) return;
    const mean = (key) => win.reduce((sum, frame) => sum + frame[key], 0) / win.length;
    const tips = [mean("round") < .6 ? lc.camTipFlat : lc.camTipGood];
    if (mean("wrist") > .15) tips.push(lc.camTipWrist);
    if (mean("thumb") > .5) tips.push(lc.camTipThumb);
    const text = tips.join("\n");
    silence();
    setCamCoach({ text });
    try {
      const voice = window.speechSynthesis.getVoices().find(v =>
        v.localService === true && v.lang.toLowerCase().split(/[-_]/)[0] === lang);
      if (!voice) return;
      const utterance = new SpeechSynthesisUtterance(text);
      voiceRef.current = utterance;
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.onend = utterance.onerror = () => {
        if (voiceRef.current === utterance) { voiceRef.current = null; setCamSpeaking(false); }
      };
      setCamSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch { silence(); }
  }
  function retryCamera(action = "") {
    if (action === "phrase" && cameraValid.current) { showPass(newHandPass(passRef.current?.before ?? null)); return; }
    if (action === "game") { showPass(null); return; }
    stopCapture();
    resetRound();
    if (action === "guide" && countStart()) setCamStatus("guide");
    else setCamStatus("notice");
  }

  function cancelCamera() {
    stopCapture();
    resetRound();
    setCamOpen(false);
  }
  useEffect(() => {
    if (camOpen) cancelCamera();
  }, [owner, restricted]);

  useEffect(() => {
    if (!camOpen || !live || restricted || consent.current?.owner !== owner) return;
    const ticket = session.current;
    camSignalWindowRef.current = [];
    const T = (th,en,zh) => pickT(lang,th,en,zh);
    const messages = {
      light:T("ปรับแสงให้พอดี หลีกเลี่ยงแสงย้อน","Adjust the light and avoid backlighting.","调整光线，避免逆光。"),
      frame:T("วางข้อมือและปลายนิ้วในกรอบ","Keep your wrist and fingertips inside the frame.","请把手腕和指尖放进框内。"),
      angle:T("ขยับกล้องเข้าใกล้ ตั้งเฉียงให้เห็นข้อมือและนิ้ว","Move closer. Angle the camera to show wrist and fingers.","请靠近，斜放镜头，让手腕和手指清晰可见。"),
      steady:T("นิ่งสักครู่เพื่อตรวจภาพ","Hold still to check the view.","稍等片刻，正在检查画面。")
    };
    let cancelled = false;
    let detector = null, sample = null;
    const gone = () => cancelled || ticket !== session.current || !consent.current;
    const interrupt = () => { if (!gone()) retryCamera(); };
    const hide = () => { if (document.hidden) interrupt(); };
    function release() {
      if (cancelled) return;
      cancelled = true;
      stopRef.current = null;
      camRunRef.current = false;
      cameraValid.current = false;
      cancelAnimationFrame(camRafRef.current);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", interrupt);
      for (const track of camStreamRef.current?.getTracks() || []) {
        track.removeEventListener?.("ended", interrupt);
        try { track.stop(); } catch {}
      }
      camStreamRef.current = null;
      if (camVideoRef.current) camVideoRef.current.srcObject = null;
      if (camCanvasRef.current) camCanvasRef.current.width = 0;
      if (sample) sample.width = 0;
      try { detector?.close(); } catch {}
      detector = null;
      camSignalWindowRef.current = [];
      if (voiceRef.current) { try { window.speechSynthesis.cancel(); } catch {} }
    }
    stopRef.current = release;
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", interrupt);
    if (document.hidden) { interrupt(); return release; }
    setCamStatus("loading"); setCamMsg(""); camMsgRef.current = "";
    (async () => {
      try {
        let stream;
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false }); }
        catch (e0) { if (gone()) return; if (e0 && (e0.name === "OverconstrainedError" || e0.name === "NotFoundError")) stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); else throw e0; }
        if (gone()) { stream.getTracks().forEach(t => t.stop()); return; }
        camStreamRef.current = stream;
        for (const track of stream.getTracks()) track.addEventListener?.("ended", interrupt);
        if (document.hidden) { interrupt(); return; }
        // The overlay is lazy. On cached camera permission the stream may
        // resolve before its video node exists.
        for (let i=0; !cancelled && !camVideoRef.current && i<100; i++) await new Promise(r=>setTimeout(r,50));
        if (cancelled) return;
        const v = camVideoRef.current;
        if (!v) throw new Error("no video element");
        v.srcObject = stream;
        await v.play();
        if (gone()) return;
        const lm = await loadHandLandmarker();
        if (gone()) { lm.close(); return; }
        detector = lm;
        if (!countStart()) { release(); return; }
        camRunRef.current = true;
        setCamStatus("adjusting");
        sample = document.createElement("canvas");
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
          stopCapture();
          resetRound();
          setCamMsg(why); camMsgRef.current = why; setCamStatus("error");
        }
      }
    })();
    return release;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camOpen, live, owner, restricted]);
  // Current (pre-session) streak, for a small "keep it alive" badge shown
  // the moment the camera opens — camRecap.streak below is the POST-session
  // number, shown separately once the session actually qualifies.
  const camStreakInfo = camOpen && live && (() => { const s = postureStreak(); return { count: s.count || 0, tier: postureStreakTier(s.count || 0) }; })();
  // praise auto-clear (2.4s) — one-shot celebration, never sticks on screen
  useEffect(() => {
    if (!camPraise) return;
    const t = setTimeout(() => setCamPraise(""), 2400);
    return () => clearTimeout(t);
  }, [camPraise]);
  const camMission = camGame ? missionView(camGame, 0) : null;
  return { camOpen, camStatus, camMsg, camCoach, dismissCoach: () => { silence(); setCamCoach(null); }, camRecap, camSpeaking, camStreakInfo,
    camVideoRef, camCanvasRef, handRoundFramesRef, openCamera, exitCamera, closeCameraAfterRecap,
    agreeCamera, saveCameraResult, cancelCamera, restricted, analyzeHands, retryCamera, camGame: pass ? {...camGame,pass} : camGame, camPraise, camMission };
}
