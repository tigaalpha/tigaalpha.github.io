import { Capacitor } from "@capacitor/core";
import { nativeSTTAvailable, NativeSpeechRecognition } from "./native-stt";
import { TTS_URL, apiHeaders } from "./ai-backend";
import { getAC, _ac as _liveAc } from "./music-engine";

import { xl, by, isExtraLang } from "./lang-extra";
/* ── speech.ts ──
   TTS/STT sub-engine: Web Speech API wrappers, cloud-TTS (backend-synthesized
   voice) with an IndexedDB cache, chunking/throttling, and the Voice Mentor
   delivery-style prompt builder. Extracted from App.tsx verbatim — no logic
   changes — as part of the App.tsx modularization. The chat's read-aloud button
   (BubbleSpeak) lives in chat-ui.tsx and is built on speakCloud() below. ── */


/* ── TTS ── */
export const TTS_LOCALES = { th: "th-TH", en: "en-US", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR", ru: "ru-RU", hi: "hi-IN", es: "es-ES", fr: "fr-FR", ar: "ar-SA", de: "de-DE" };   // ar: the voice lookup in bestVoice() matches on the "ar" prefix, so any Arabic voice the device has is a candidate
export const TTS_RATE = { th: 0.9, en: 0.95, zh: 0.92, ja: 0.95, ko: 0.95, ru: 0.95, hi: 0.95, es: 0.95, fr: 0.95, ar: 0.92, de: 0.95 };
/* ── เร็วขึ้น (เจ้าของ 2026-10-02: "มันอ่านช้า") ──
   ค่าเดิมคือ 1 = ได้ยิ้ตามจังหวะที่โมเดลพูด และเส้นทางสำรองของเครื่องยิ่งช้าลง
   (TTS_RATE ไทย 0.9 = ช้ากว่าปกติอยู่แล้ว) ผู้เรียนกดฟังแล้วต้องรอนานและอ่านยาว
   1.15 = เร็วขึ้นชัดเจนแต่ยังเป็นธรรมชาติ (เกิน ~1.3 ผู้ฟังจะได้ยินเสียง "แหล่น")
   ใช้กับแชทอย่างเดียว — Voice Tutor มีปุ่มปรับความเร็วของตัวเองอยู่แล้ว ไม่แตะ */
export const CHAT_TTS_RATE = 1.15;
/* ขนาดก้อนเสียงต่อคำขอ: ยิ่งเล็ก ยิ่งได้ยิ้เร็ว (แต่ยิงเซิร์ฟเวอร์บ่อยขึ้น ต้องไม่ต่ำเกินไป)
   700 ตัวอักษร ≈ ประมาณ 40–60 วินาทีของเสียงไทย — สั้นพอที่จะไม่รู้สึกว่ารอ
   ชิ้นแรก 380 ตัวอักษร ≈ 2–3 ประโยค เพื่อให้เสียงแรกดังเร็วที่สุด */
export const TTS_CHUNK_CHARS = 700;
// The first clip is what the learner waits for, so it is deliberately short: a
// 240-char clip synthesises and downloads in a fraction of the time of a long one,
// and the rest of the message is prefetched while it plays. 2026-10-02: 380 → 240
// after "กดปุ่มแล้วต้องรีบนาน" — every extra second here is a second of silence
// before the voice starts.
export const TTS_FIRST_CHUNK_CHARS = 240;

export function ttsSupported() {
  return typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined";
}
/* speech-to-text (Web Speech API) — powers the AI voice tutor */
export function getSR() {
  if (typeof window === "undefined") return null;
  // native app (iOS/Android): browser SpeechRecognition doesn't reliably exist inside
  // Capacitor's WebView — NativeSpeechRecognition wraps the OS's own recognizer instead,
  // shaped so `new SR()` below works identically either way.
  if (nativeSTTAvailable()) return NativeSpeechRecognition;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}
export function sttSupported() { return !!getSR(); }
export let _voices = [];
export function refreshVoices() {
  if (ttsSupported()) _voices = window.speechSynthesis.getVoices() || [];
}
if (ttsSupported()) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}
// Name hints for male / female voices across iOS, macOS, Android, Windows, Chrome.
// (Web Speech exposes no reliable gender field, so we match on voice names.)
export const MALE_VOICE_HINTS = /\b(male|man)\b|aaron|alex|arthur|daniel|fred|gordon|oliver|rishi|reed|rocko|eddy|albert|ralph|thomas|david|mark|guy|ryan|liam|william|james|george|brian|matthew|nathan|eric|yunyang|yunxi|yunjian|kangkang|zhiwei|nattawut|niwat|andrew|christopher|steffan|roger|davis|yunhao|tom\b|en-gb-x-rjs|en-us-x-iol|en-us-x-iom|en-us-x-tpd|x-ccd|x-ctd/i;
export const FEMALE_VOICE_HINTS = /\b(female|woman)\b|samantha|victoria|karen|moira|tessa|fiona|nora|sandy|shelley|kanya|narisa|ting-?ting|sin-?ji|mei-?jia|xiaoxiao|huihui|yaoyao|zira|susan|hazel|catherine|linda|heather|aria|jenny/i;

// Pick the most natural voice for a locale, preferring the requested gender (male by default).
export function bestVoice(locale, prefer = "male") {
  const all = _voices.length ? _voices : (ttsSupported() ? window.speechSynthesis.getVoices() : []);
  const base = locale.split("-")[0];
  const cands = all.filter(v => v.lang && (v.lang === locale || v.lang.startsWith(base)));
  if (!cands.length) return null;
  const wantMale = prefer !== "female";
  cands.sort((a, b) => {
    const score = v => {
      const n = (v.name || "").toLowerCase();
      const g = (v.gender || "").toLowerCase(); // non-standard; present on a few platforms
      let s = 0;
      if (v.lang === locale) s += 30;
      // gender preference — the user explicitly asked for a male voice
      const isMale = g === "male" || MALE_VOICE_HINTS.test(n);
      const isFemale = g === "female" || FEMALE_VOICE_HINTS.test(n);
      if (wantMale) { if (isMale) s += 60; else if (isFemale) s -= 35; }
      // naturalness: enhanced/premium/neural voices sound far better than compact —
      // weight these heavily so we never pick a robotic stock voice when a good one exists.
      if (/neural|natural|premium|enhanced|wavenet|studio|siri|online/.test(n)) s += 48;
      if (n.includes("google")) s += 22;
      if (v.localService) s += 4;
      if (/compact|espeak|eloquence|robot/.test(n)) s -= 60;
      return s;
    };
    return score(b) - score(a);
  });
  return cands[0];
}
export function cleanForTTS(t) {
  return t.replace(/[◈▶⏸⤢✕•🔊⏹🔇🎹🎵⚠💡🪙🎁]/g, "")
    .replace(/\*\*/g, "")               // markdown bold markers → drop just the ** (keep the inner words)
    // then strip whole *stage-direction* spans (e.g. "*chuckles*", "*plays a note*") —
    // the model is told to sound expressive, but if it ever slips into
    // screenplay-style action text this must never be read aloud word-for-word.
    // Must run AFTER the ** strip above, else "**bold**" mis-pairs across the
    // inner two asterisks and eats the words instead of just the markers.
    .replace(/\*[^*\n]{1,60}\*/g, "")
    .replace(/^[ \t]*(?:#{1,6}|[-•]|\d+[.)])[ \t]+/gm, "")   // a heading mark, a bullet or a "1." step is not read out
    .replace(/[*_`~]/g, "")
    // a line that ends with no punctuation (a bullet, a heading) gets a full stop, so the voice pauses there instead of
    // running one item into the next as a single breathless sentence
    .replace(/([^\s.!?。！？।؟…:;,，、：；،؛])[ \t]*\n+/g, "$1. ")
    .replace(/\n{2,}/g, ". ").replace(/\n/g, " ")
    .replace(/\s+/g, " ").trim();
}

// Chrome bug: synthesis pauses on long utterances. This keeps it alive.
export let _ttsResumeTimer = null;
/* pause()+resume() every 8 s works round Chrome DESKTOP's habit of freezing a long utterance after ~15 s. On a phone it is not needed, and where pause()
   really pauses it can cut the voice off a few lines in, so it runs on desktop only. Reading in utterances short enough to finish well inside that window
   (chunkText below) is what keeps a phone going. */
let _deviceGen = 0;                // a new read (or a stop) makes every callback of an older read stale: a cancel() raises error/end on the old one
function keepAliveWanted() { try { return !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ""); } catch (e) { return true; } }
export function startResumeKeepAlive() {
  stopResumeKeepAlive();
  if (!keepAliveWanted()) return;
  _ttsResumeTimer = setInterval(() => {
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    } else {
      stopResumeKeepAlive();
    }
  }, 8000);
}
export function stopResumeKeepAlive() {
  if (_ttsResumeTimer) { clearInterval(_ttsResumeTimer); _ttsResumeTimer = null; }
}

// split long text into <=180 char chunks at sentence boundaries (avoids 15s cutoff)
export function chunkText(text, max = 180) {
  const sentences = text.match(/[^.!?。！？।؟]+[.!?。！？।؟]*/g) || [text];   // । is the Hindi full stop, ؟ the Arabic question mark
  // a sentence longer than the budget (Thai has no full stops) is cut at a clause mark or a space, never mid-word, so no utterance runs long
  const parts = [];
  for (let p of sentences) {
    while (p.length > max) {
      let cut = -1; for (const m of ["，", "、", "；", "：", ",", ";", "،", "؛", " "]) cut = Math.max(cut, p.lastIndexOf(m, max - 1));
      if (cut < max * 0.4) cut = max; else cut += 1;
      parts.push(p.slice(0, cut)); p = p.slice(cut);
    }
    if (p) parts.push(p);
  }
  const chunks = [];
  let cur = "";
  for (const p of parts) {
    if ((cur + p).length > max && cur) { chunks.push(cur.trim()); cur = p; }
    else cur += p;
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks.length ? chunks : [text];
}

/* Robust speak: must be called from a user gesture. Returns true if started. */
export function speakRobust(text, lang, onDone, onBlocked, rateMul = 1) {
  if (!ttsSupported()) return false;
  const synth = window.speechSynthesis;
  try {
    synth.cancel(); // clear any stuck queue
    stopResumeKeepAlive();
    const gen = ++_deviceGen;

    const clean = cleanForTTS(text);
    if (!clean) { if (onDone) onDone(); return false; }

    const locale = TTS_LOCALES[lang] || "en-US";
    const voice = bestVoice(locale);
    const rate = Math.max(0.5, Math.min(2, (by(TTS_RATE, lang) || 0.95) * (rateMul || 1)));
    const chunks = chunkText(clean);

    let idx = 0;
    let started = false;
    const speakNext = () => {
      if (gen !== _deviceGen) return;                       // a newer read or a stop took over
      if (idx >= chunks.length) { stopResumeKeepAlive(); if (onDone) onDone(); return; }
      const u = new SpeechSynthesisUtterance(chunks[idx]);
      u.lang = voice ? voice.lang : locale;
      if (voice) u.voice = voice;
      u.rate = rate; u.pitch = 0.97; u.volume = 1.0; // slightly warmer pitch = less robotic
      // Android Chrome sometimes never fires onend — guard each chunk so playback
      // (and the resolve that follows) always advances instead of hanging.
      let advanced = false;
      const advance = () => { if (advanced || gen !== _deviceGen) return; advanced = true; clearTimeout(chunkGuard); idx++; speakNext(); };
      // the guard only moves on when the engine has stopped speaking: an utterance that is still being read is not "done"
      const chunkGuard = setTimeout(() => { try { if (synth.speaking && !synth.paused && Date.now() - t0 < 60000) { clearTimeout(chunkGuard2); chunkGuard2 = setTimeout(advance, 6000); return; } } catch (e) {} advance(); }, Math.min(24000, 2500 + chunks[idx].length * 135));
      let chunkGuard2 = null; const t0 = Date.now();
      u.onstart = () => { started = true; };
      u.onend = () => { clearTimeout(chunkGuard2); advance(); };
      u.onerror = (ev) => {
        const er = String((ev && ev.error) || "");
        if (er === "canceled" || er === "interrupted") return;   // our own cancel(): not a failure, and no reason to read the next piece
        // the engine refused this utterance (a phone refuses speak() that does not come from a tap, or has no voice for the language): say so
        // instead of racing through every piece in a blink and reporting "done" with nothing heard
        if (!started && /not-allowed|synthesis-failed|language-unavailable|voice-unavailable|audio-busy/.test(er)) {
          if (advanced || gen !== _deviceGen) return;
          advanced = true; clearTimeout(chunkGuard); clearTimeout(chunkGuard2); stopResumeKeepAlive();
          if (onBlocked) onBlocked(); return;
        }
        clearTimeout(chunkGuard2); advance();
      };
      synth.speak(u);
    };

    // iOS/Chrome warm-up: an empty resume call unlocks the engine inside the gesture
    synth.resume();
    speakNext();
    startResumeKeepAlive();

    // Detect the "silent block" case: inside claude.ai's sandboxed iframe the
    // Web Speech API is often blocked by Permissions-Policy — speak() returns
    // without error but nothing ever plays. If neither onstart fired nor the
    // engine reports speaking/pending within 1.2s, treat it as blocked.
    setTimeout(() => {
      if (gen === _deviceGen && !started && !synth.speaking && !synth.pending) {
        stopResumeKeepAlive();
        synth.cancel();
        if (onBlocked) onBlocked();
      }
    }, 1200);

    return true;
  } catch (e) {
    stopResumeKeepAlive();
    return false;
  }
}

/* Device/native fallback for when cloud TTS fails or is off — used by the chat
   the chat's read-aloud button and the voice tutor. On the web: speechSynthesis. Inside the Android
   app's WebView speechSynthesis does not exist at all, so use the OS TTS engine
   via the Capacitor plugin instead — always works, no network, no Gemini quota.
   Resolves with true if audio started; onDone fires when playback is done (or
   immediately when there is nothing to say); onBlocked when no engine exists. */
export async function speakDeviceOrNative(text, lang, onDone, onBlocked, rateMul = 1) {
  const gen = _deviceGen;
  // Inside the Android app the OS TTS plugin is the reliable path — WebView
  // speechSynthesis is missing on many devices and silently produces no audio on
  // others. Try the plugin FIRST on native platforms, then speechSynthesis.
  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
      if (gen !== _deviceGen) return false;
      try { await TextToSpeech.stop(); } catch (e) {}
      if (gen !== _deviceGen) return false;
      const clean = cleanForTTS(text);
      if (!clean) { if (onDone) onDone(); return true; }
      const langCode = TTS_LOCALES[lang] || "en-US";
      const rate = Math.max(0.5, Math.min(2, (by(TTS_RATE, lang) || 0.95) * (rateMul || 1)));
      await TextToSpeech.speak({ text: clean, lang: langCode, rate, pitch: 1.0, category: "ambient" });
      if (onDone) onDone();
      return true;
    } catch (e) {
      if (gen !== _deviceGen) return false;
      // plugin missing (old APK) or failed — fall through to speechSynthesis
    }
  }
  if (ttsSupported()) {
    try { const ok = speakRobust(text, lang, onDone, onBlocked, rateMul); if (ok) return true; } catch (e) {}
    return false;
  }
  if (onBlocked) onBlocked();
  return false;
}

/* ── Narration for the Adventure films (owner, 2026-10-12: "the English voice-over is not natural, find a better voice, in Thai and Chinese too") ──
   A web page cannot ship a studio voice for free, so what it can do is choose the BEST voice the device has and speak the way a narrator does.
   `narratorVoice` ranks the installed voices for a locale: the neural / online / natural ones first (Microsoft "Online (Natural)", Google network
   voices, iOS Enhanced / Premium / Siri), deep male narrators ahead of the rest, and compact / eSpeak ones last. `narrationText` rewrites what the
   engine reads badly (dashes and middle dots, "%", "TIGA", "AI") and `speakNarration` reads it a sentence at a time with a short breath between
   sentences, a lower pitch and a slower pace, which is what makes the same voice sound like a person reading instead of a machine reading a line. */
const NARR_BEST = {
  en: /(guy|davis|ryan|christopher|eric|andrew|brian|roger|steffan|william|sonia|libby|ryan).*(natural|online|neural)|google uk english male|\b(daniel|arthur|alex|aaron|oliver|rishi|gordon|tom)\b/i,
  th: /niwat|premwadee|achara|google.*(ไทย|thai)|kanya|narisa|th-th-.*(male|x-)/i,
  zh: /yunyang|yunjian|yunxi|yunxia|yunhao|kangkang|yaoyao|google.*(普通话|mandarin|chinese)|tingting|ting-ting|meijia|mei-jia/i,
};
export function narratorVoice(locale, strictMale = false) {
  const all = (_voices && _voices.length) ? _voices : (ttsSupported() ? window.speechSynthesis.getVoices() : []);
  const base = String(locale).split("-")[0];
  const cands = all.filter(v => v.lang && (v.lang === locale || String(v.lang).replace("_", "-").toLowerCase().startsWith(base)));
  if (!cands.length) return null;
  const score = (v) => {
    const n = (v.name || "").toLowerCase(), uri = String(v.voiceURI || "").toLowerCase(), key = n + " " + uri;
    let s = 0;
    if (String(v.lang).replace("_", "-").toLowerCase() === String(locale).toLowerCase()) s += 25;
    if (NARR_BEST[base] && NARR_BEST[base].test(key)) s += 80;
    if (/neural|natural|premium|enhanced|wavenet|studio|siri|online/.test(key)) s += 70;
    if (key.includes("google")) s += 22;
    if (v.localService === false) s += 8;
    if (MALE_VOICE_HINTS.test(key) || String(v.gender || "").toLowerCase() === "male") s += strictMale ? 70 : 24;
    else if (FEMALE_VOICE_HINTS.test(key)) s -= strictMale ? 60 : 6;
    if (/compact|espeak|eloquence|robot|novelty|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox|albert|fred\b/.test(key)) s -= 90;
    return s;
  };
  cands.sort((a, b) => score(b) - score(a));
  return cands[0];
}
export function narrationText(text, lang) {
  let t = cleanForTTS(String(text || ""));
  t = t.replace(/\s*[—–]\s*/g, ", ").replace(/\s*·\s*/g, ", ").replace(/[()（）]/g, ", ").replace(/:\s+/g, ", ").replace(/\s*[「」『』"“”]/g, " ");
  t = t.replace(/(\d+)\s*%/g, lang === "zh" ? "百分之$1" : lang === "th" ? "$1 เปอร์เซ็นต์" : xl(lang, "$1 percent"));
  t = t.replace(/\bTIGA\b/g, lang === "th" ? "ทีก้า" : lang === "zh" ? "提加" : xl(lang, "Teega")).replace(/\bAI\b/g, lang === "en" || isExtraLang(lang) ? xl(lang, "A I") : "AI");   // the catalogs hold how each extra language says the letters (xl was inert behind a bare lang === "en")
  t = t.replace(/\bHe-3\b/g, lang === "en" || isExtraLang(lang) ? xl(lang, "helium three") : "He-3").replace(/\bTV\b/g, "T V");
  return t.replace(/(,\s*){2,}/g, ", ").replace(/^,\s*/, "").replace(/\s+/g, " ").trim();
}
function narrationChunks(t, lang) {
  const parts = t.match(/[^.!?。！？।؟]+[.!?。！？।؟]*/g) || [t]; const out = [];
  for (const p of parts) {
    const q = p.trim(); if (!q) continue;
    if (q.length <= 110) { out.push(q); continue; }
    let cur = ""; for (const w of q.split(lang === "zh" ? /(?<=[，、；,;])/ : xl(lang, /(?<=[,;]|\s)/))) { if ((cur + w).length > 100 && cur) { out.push(cur.trim()); cur = w; } else cur += w; }
    if (cur.trim()) out.push(cur.trim());
  }
  return out;
}
const NARR_RATE = { th: 0.88, en: 0.9, zh: 0.9 }, NARR_PITCH = { th: 0.93, en: 0.86, zh: 0.9 };
export async function speakNarration(text, lang, onDone, onBlocked, rateMul = 1, absRate = 0, strictMale = false) {
  const clean = narrationText(text, lang); if (!clean) { if (onDone) onDone(); return true; }
  const locale = TTS_LOCALES[lang] || "en-US", rate = absRate ? Math.max(0.6, Math.min(1.5, absRate)) : Math.max(0.6, Math.min(1.5, (by(NARR_RATE, lang) || 0.9) * (rateMul || 1))), pitch = by(NARR_PITCH, lang) || 0.9;
  if (Capacitor.isNativePlatform()) {
    try {
      const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
      try { await TextToSpeech.stop(); } catch (e) {}
      await TextToSpeech.speak({ text: clean, lang: locale, rate, pitch: strictMale ? 0.40 : pitch, category: "ambient" });
      if (onDone) onDone(); return true;
    } catch (e) { /* plugin missing: fall through to speechSynthesis */ }
  }
  if (!ttsSupported()) { if (onBlocked) onBlocked(); return false; }
  const synth = window.speechSynthesis;
  try {
    synth.cancel(); stopResumeKeepAlive();
    const voice = narratorVoice(locale, strictMale), chunks = narrationChunks(clean, lang); let idx = 0, started = false;
    /* a neural / natural voice is already well pitched: lowering it makes it sound processed, so those are read at normal pitch (and a little closer to normal speed) */
    const vkey = voice ? (voice.name + " " + voice.voiceURI).toLowerCase() : "", isMale = !!voice && (MALE_VOICE_HINTS.test(vkey) || String(voice.gender || "").toLowerCase() === "male");   // a voice not known to be male is lowered into a male range when a male is required
    const natural = !!voice && /neural|natural|premium|enhanced|wavenet|studio|siri|online/.test((voice.name + " " + voice.voiceURI).toLowerCase());
    const next = () => {
      if (idx >= chunks.length) { stopResumeKeepAlive(); if (onDone) onDone(); return; }
      const u = new SpeechSynthesisUtterance(chunks[idx]); u.lang = voice ? voice.lang : locale; if (voice) u.voice = voice; u.rate = natural && !absRate ? Math.min(1.05, rate + 0.07) : rate; u.pitch = strictMale ? (!isMale ? 0.356 : Math.min(2, (natural ? 1 : pitch) * 1.265)) : natural ? 1 : pitch; u.volume = 1;
      let advanced = false; const guard = setTimeout(() => adv(), Math.min(20000, 2500 + chunks[idx].length * 140));
      const adv = () => { if (advanced) return; advanced = true; clearTimeout(guard); idx++; setTimeout(next, strictMale ? 30 : 170); };   // a breath between sentences (almost none for the concept clips: the voice runs on)
      u.onstart = () => { started = true; }; u.onend = adv; u.onerror = adv; synth.speak(u);
    };
    synth.resume(); next(); startResumeKeepAlive();
    setTimeout(() => { if (!started && !synth.speaking && !synth.pending) { stopResumeKeepAlive(); synth.cancel(); if (onBlocked) onBlocked(); } }, 1500);
    return true;
  } catch (e) { stopResumeKeepAlive(); return false; }
}
/* Called inside a tap: lets the engine speak later from a callback that is no longer inside one (the device voice that takes over from the cloud
   voice mid-message). Once per page, silent. */
let _deviceUnlocked = false;
export function unlockDeviceSpeech() {
  if (_deviceUnlocked || !ttsSupported()) return;
  _deviceUnlocked = true;
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; window.speechSynthesis.speak(u); } catch (e) {}
}
export function stopSpeaking() {
  _deviceGen++;
  stopResumeKeepAlive();
  try { window.speechSynthesis.cancel(); } catch (e) {}
  // native app WebView has no speechSynthesis — stop the OS TTS engine too
  try { if (Capacitor.isNativePlatform()) import("@capacitor-community/text-to-speech").then(m => m.TextToSpeech.stop()).catch(() => {}); } catch (e) {}
}

/* ── Cloud TTS (Gemini, natural male voice) via the piano-tts Edge Function ──
   Plays through the shared AudioContext so iOS Safari keeps the audio unlocked
   (the context is resumed inside the click gesture before the network call).
   The text is split into short chunks so the FIRST clip is generated and played
   quickly, while later chunks are prefetched during playback (low latency). */
export let _ttsSource = null;
export let _ttsCancelled = false;
let _ttsRun = 0;                                        // numbers each speakCloud() call; a stop or a newer call makes an older one stale
export const _ttsSources = new Set();   // every clip speakCloud has scheduled and not yet heard to the end (clips are queued back to back, so there can be several)
export function stopCloudTTS() {
  _ttsCancelled = true;
  _ttsRun++;
  for (const src of Array.from(_ttsSources)) { try { src.stop(); } catch (e) {} }
  _ttsSources.clear();
  if (_ttsSource) { try { _ttsSource.stop(); } catch (e) {} _ttsSource = null; }
}
export function b64ToArrayBuffer(b64) {
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
// The last word boundary at or before `lim` in a Thai run (Intl.Segmenter has Thai word data in current browsers); 0 when unknown.
let _thSeg = null;
function thaiWordCut(s, lim) {
  try {
    if (!/[\u0E00-\u0E7F]/.test(s.slice(0, Math.min(s.length, lim + 12)))) return 0;
    if (_thSeg === null) _thSeg = typeof Intl !== "undefined" && (Intl as any).Segmenter ? new (Intl as any).Segmenter("th", { granularity: "word" }) : false;
    if (!_thSeg) return 0;
    let best = 0;
    for (const g of _thSeg.segment(s.slice(0, lim + 12))) { const end = g.index + g.segment.length; if (end <= lim) best = end; else break; }
    return best;
  } catch (_e) { return 0; }
}
// Split into ~130-char chunks at sentence enders, then at spaces (works for Thai,
// which often has no sentence punctuation), so the first clip is short = fast.
export function ttsChunks(text, max = 130, firstMax = 0, ramp = []) {
  // A short message goes in ONE request: a couple of seconds more or less in the request costs less than a seam in the middle of a short sentence
  if (firstMax > 0 && text.length <= firstMax * 1.7) return [text];
  const out = [];
  // The FIRST chunk is what the learner waits for, so it gets a tighter budget: a short first clip synthesises (and downloads) in a fraction of the time,
  // which is the whole difference between "it loads" and "it hangs". The clips after it GROW (`ramp`, then `max`) while the first one plays, so each is
  // ready before the one before it ends.
  const limitFor = (i) => (firstMax > 0 && i === 0 ? Math.min(firstMax, max) : (ramp[i - 1] > 0 ? Math.min(ramp[i - 1], max) : max));
  const CLAUSE = ["，", "、", "；", "：", ",", ";", "،", "؛"];   // ، ؛ are the Arabic comma and semicolon
  // Where to end a clip that has `lim` characters of room: at a clause mark (so the voice stops where a person would pause), then at a space, then — for
  // Thai, which has no spaces — at a word boundary, and only then hard. The first clip may run only a little past its limit (it is the one being waited for).
  const cutAt = (s, lim, first) => {
    if (s.length <= lim) return s.length;
    let pc = -1; for (const m of CLAUSE) pc = Math.max(pc, s.lastIndexOf(m, lim - 1));
    if (pc >= lim * 0.4) return pc + 1;
    const sp = s.lastIndexOf(" ", lim);
    if (sp >= lim * 0.6) return sp;
    let fw = -1; for (const m of [" ", ...CLAUSE]) { const k = s.indexOf(m, lim); if (k > 0 && (fw < 0 || k < fw)) fw = k; }
    if (fw > 0 && fw <= lim * (first ? 1.2 : 1.15)) return fw + 1;
    const wb = thaiWordCut(s, lim);
    if (wb > lim * 0.5) return wb;
    return sp > 0 ? sp : lim;
  };
  // A sentence ends at . ! ? followed by white space (so 3.5, 2.0 and e.g. inside a word are not sentence ends), at a Chinese/Japanese ender, or at a newline
  const sentences = [];
  { let cur = "";
    for (let k = 0; k < text.length; k++) {
      const c = text[k], nx = text[k + 1];
      cur += c;
      if (c === "\n") { sentences.push(cur); cur = ""; }
      else if ("。！？।؟".indexOf(c) >= 0) { if (nx === undefined || "。！？।؟.!?".indexOf(nx) < 0) { sentences.push(cur); cur = ""; } }
      else if (".!?".indexOf(c) >= 0 && (nx === undefined || /\s/.test(nx))) { sentences.push(cur); cur = ""; }
    }
    if (cur.trim()) sentences.push(cur);
  }
  for (let s of sentences) {
    s = s.trim();
    // Sentences are PACKED into the clip being filled instead of getting a clip each (ten short sentences used to be ten requests, each 1.2 s apart, and
    // that is also what runs into the provider's rate limit). A sentence that does not fit in what is left of the clip fills it up to a clause or word
    // boundary when at least half of it is still free, so no clip is left half empty: a half-empty clip in the middle of a message is a clip too short to
    // cover the wait for the next one, which was the audible gap.
    while (s) {
      const i = out.length - 1;
      if (i >= 0) {
        const lim = limitFor(i), room = lim - out[i].length - 1;
        if (s.length <= room) { out[i] = (out[i] + " " + s).trim(); break; }
        if (room >= lim * 0.5) {
          let cut = cutAt(s, room, false);
          if (cut > 1) { const c1 = s.charCodeAt(cut - 1); if (c1 >= 0xD800 && c1 <= 0xDBFF) cut -= 1; }
          if (cut >= room * 0.4 && cut < s.length) { out[i] = (out[i] + " " + s.slice(0, cut)).trim(); s = s.slice(cut).trim(); continue; }
        }
      }
      const lim = limitFor(out.length);
      let cut = cutAt(s, lim, out.length === 0);
      if (cut < s.length && cut > 1) { const c1 = s.charCodeAt(cut - 1); if (c1 >= 0xD800 && c1 <= 0xDBFF) cut -= 1; }   // never between the two halves of an emoji / rare character
      const head = s.slice(0, cut).trim();
      if (head) out.push(head);
      s = s.slice(cut).trim();
    }
  }
  return out.length ? out : [text];
}
/* Returns true if cloud audio started; on any failure calls onError (so the
   caller can fall back to the device Web Speech voice). */
/* ── Voice character + warmth: Gemini 2.5 TTS takes a natural-language style
   direction (it speaks only the quoted content, in that tone) — this is what
   turns a flat read into a warm, human, world-class-teacher delivery. ── */
// All male, chosen for a natural, unhurried teaching delivery. Gemini's own
// descriptors: Algieba = smooth, Schedar = even, Achird = friendly, Puck = upbeat.
// Keys are unchanged so a saved tg_vmvoice preference still resolves.
export const VM_VOICES = [
  { k: "warm",     v: "Algieba", th: "นุ่มนวล",    en: "Smooth",   zh: "柔和" },
  { k: "deep",     v: "Schedar", th: "ทุ้มนิ่ง",    en: "Steady",   zh: "沉稳" },
  { k: "friendly", v: "Achird",  th: "เป็นกันเอง", en: "Friendly", zh: "亲切" },
  { k: "bright",   v: "Puck",    th: "สดใส",      en: "Bright",   zh: "明亮" },
];
export function getVmVoiceKey() { try { return localStorage.getItem("tg_vmvoice") || "warm"; } catch (e) { return "warm"; } }
export function getVmVoiceName() { const f = VM_VOICES.find(x => x.k === getVmVoiceKey()); return f ? f.v : "Algieba"; }
// the teacher's emotional tone adapts to the moment (a master teacher never sounds flat)
export let _ttsMood = "warm";
export function setTtsMood(m) { _ttsMood = m || "warm"; }
export function vmStyleFor(lang, mood) {
  const m = mood || _ttsMood || "warm";
  const D = {
    warm: {
      th: "อ่านข้อความในเครื่องหมายคำพูดด้วยน้ำเสียงครูสอนเปียโนระดับโลกที่อบอุ่น เป็นกันเอง ให้กำลังใจ พูดเป็นธรรมชาติเหมือนคนจริง จังหวะนุ่มนวลมีชีวิตชีวา ไม่ใช่หุ่นยนต์",
      zh: "用温暖、亲切、鼓励的世界级钢琴老师语气，像真人一样自然、富有表现力地朗读引号中的文字，不要机械感。",
      en: "Read the quoted text as a warm, encouraging, world-class piano teacher speaking naturally like a real person — friendly, clear, with gentle expressive pacing, never robotic.",
    },
    celebrate: {
      th: "อ่านข้อความในเครื่องหมายคำพูดด้วยน้ำเสียงครูเปียโนที่ตื่นเต้น ดีใจ และภูมิใจในตัวลูกศิษย์มาก พลังบวกเต็มเปี่ยม ยิ้มขณะพูด เป็นธรรมชาติเหมือนคนจริง",
      zh: "用兴奋、自豪、为学生由衷高兴的钢琴老师语气，充满正能量、面带微笑、像真人一样自然地朗读引号中的文字。",
      en: "Read the quoted text as a piano teacher who is excited, proud and genuinely delighted with the student — upbeat, smiling and energetic, natural like a real person.",
    },
    gentle: {
      th: "อ่านข้อความในเครื่องหมายคำพูดด้วยน้ำเสียงครูเปียโนที่อ่อนโยน ใจเย็น ปลอบใจและให้กำลังใจอย่างนุ่มนวล ไม่กดดัน เป็นธรรมชาติเหมือนคนจริง",
      zh: "用温柔、耐心、给予安慰和轻声鼓励的钢琴老师语气，不带压力、像真人一样自然地朗读引号中的文字。",
      en: "Read the quoted text as a piano teacher who is gentle, calm and reassuring — soft, patient and comforting, never pressuring, natural like a real person.",
    },
  };
  const set = D[m] || D.warm;
  return by(set, lang) || set.en;
}
// wrap one chunk with the (mood-aware) tone direction (quoted so the directive isn't spoken)
export function styleTTS(s, lang) { return vmStyleFor(lang) + "\n\n\"" + String(s).replace(/"/g, "'") + "\""; }

/* ── Synthesized-speech cache ──
   Replaying a reply used to re-synthesize it: a billed request and a 3-8s wait
   every single time. Clips are now kept in memory for the session and in
   IndexedDB across reloads, keyed by voice+language+text. A repeat listen is
   therefore instant, costs nothing, and works with no connection at all — which
   is also what keeps playback smooth on a weak one.
   Note: decodeAudioData detaches the ArrayBuffer it is given, so every path here
   hands out a private copy and never lets the cached bytes reach a decoder. */
export const TTS_DB = "tiga-tts", TTS_STORE = "clips", TTS_CACHE_MAX = 80;
export const _ttsMem = new Map();
export function ttsKey(text, lang, voice) {
  const s = lang + "|" + voice + "|" + text;
  let h = 0x811c9dc5;                                   // FNV-1a, plenty for a cache key
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36) + "-" + s.length.toString(36);
}
export let _ttsDbP = null;
export function ttsDb() {
  if (_ttsDbP) return _ttsDbP;
  _ttsDbP = new Promise((resolve) => {
    // The cache must never be able to delay speech. An open() that is blocked by
    // another tab mid-upgrade fires neither onsuccess nor onerror, so this races a
    // deadline: past it we simply run memory-only rather than leave audio waiting.
    const done = (v) => { clearTimeout(t); resolve(v); };
    const t = setTimeout(() => resolve(null), 2000);
    try {
      const req = indexedDB.open(TTS_DB, 1);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains(TTS_STORE)) d.createObjectStore(TTS_STORE);
      };
      req.onsuccess = () => done(req.result);
      req.onerror = () => done(null);                   // private mode / quota off → memory only
      req.onblocked = () => done(null);
    } catch (e) { done(null); }
  });
  return _ttsDbP;
}
export async function ttsCacheGet(key) {
  const hit = _ttsMem.get(key);
  if (hit) return hit.slice(0);
  const db = await ttsDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const r = db.transaction(TTS_STORE, "readonly").objectStore(TTS_STORE).get(key);
      r.onsuccess = () => {
        const v = r.result;
        if (v) _ttsMem.set(key, v);
        resolve(v ? v.slice(0) : null);
      };
      r.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
}
export async function ttsCachePut(key, buf) {
  let copy;
  try { copy = buf.slice(0); } catch (e) { return; }    // already detached → nothing to store
  _ttsMem.set(key, copy);
  if (_ttsMem.size > TTS_CACHE_MAX) _ttsMem.delete(_ttsMem.keys().next().value);
  const db = await ttsDb();
  if (!db) return;
  try {
    const store = db.transaction(TTS_STORE, "readwrite").objectStore(TTS_STORE);
    store.put(copy, key);                               // structured-cloned, does not detach
    const cnt = store.count();
    cnt.onsuccess = () => {                             // keep the on-disk cache bounded
      if (cnt.result <= TTS_CACHE_MAX) return;
      const c = store.openCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) cur.delete(); };
    };
  } catch (e) {}
}

/* ── TTS request pacing + retry ──
   Gemini's TTS model is rate-limited per minute. Bursting requests makes it reject
   the follow-ups almost instantly (the Edge Function surfaces that as a 500 in
   ~230ms, vs ~4s for a real synthesis). That is what used to cut playback off after
   the first line: the failed chunks were being skipped silently. Two guards below —
   a global minimum gap between outgoing requests, and backoff retries — mean a
   transient limit costs a short pause instead of the rest of the message. */
export let _ttsLastReqAt = 0;
export const TTS_MIN_GAP_MS = 1200;
export const TTS_OPEN_GAP_MS = 400;        // the opening requests of ONE message are spaced this far apart (not 1.2 s): each 1.2 s of spacing is a second the later clips arrive late
let _ttsPace = Promise.resolve();
export function ttsThrottle(gapMs = TTS_MIN_GAP_MS, dead = null) {
  // FIFO, without a reservation for every pending request. A cancelled
  // bubble releases its slots and a short clip never overtakes a long one.
  const next = _ttsPace.then(async () => {
    if (dead?.()) throw new Error("cancelled");
    const wait = _ttsLastReqAt + gapMs - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    if (dead?.()) throw new Error("cancelled");
    _ttsLastReqAt = Date.now();
  });
  _ttsPace = next.catch(() => {});
  return next;
}
/* Nothing in the read-aloud chain may wait forever. A fetch that never settles and
   a clip whose `onended` never arrives both used to end playback silently, in the
   middle of the message, with nothing on screen — the owner reported it as "อ่าน
   ไปสองบรรทัดแล้วหยุด" (2026-10-02). Every wait below has a ceiling instead. */
export const TTS_CHUNK_WAIT_MS = 20000;    // the FIRST clip: if it has not arrived in this long the device voice reads the whole message
export const TTS_DRY_GRACE_MS = 9000;     // how long the learner may sit in silence waiting for the next cloud clip before the device voice takes over
export const TTS_NEXT_WAIT_MS = 45000;     // a LATER clip is waited for much longer: the first clip is already being heard, and the other way out is a cut-off message
/* How long a failed request asks to wait before it is tried again: the provider's own "retry in 34.2s" (it reaches us in the 502 body), else a short
   pause when the failure looks like a rate limit. null = not a rate limit. */
export function ttsRateHintMs(e) {
  const m = String((e && e.message) || e || "");
  const h = m.match(/retry in ([\d.]+)\s*s/i);
  if (h) return Math.min(40000, Math.ceil(parseFloat(h[1]) * 1000) + 500);
  if (/\b429\b|RESOURCE_EXHAUSTED|rate.?limit|quota/i.test(m)) return 6000;
  return null;
}
export function withTimeout(p, ms, tag) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const to = setTimeout(() => { if (settled) return; settled = true; reject(Object.assign(new Error(tag || "timeout"), { wait: true })); }, ms);
    p.then(v => { if (settled) return; settled = true; clearTimeout(to); resolve(v); },
      e => { if (settled) return; settled = true; clearTimeout(to); reject(e); });
  });
}

/* Decoded clips, kept in memory (owner, 2026-11-07: "press the speaker and it comes almost at once"). A tap used to read the clip from IndexedDB and
   decode it first (tens to a few hundred ms on a phone); the head-of-message prefetch now decodes the clips it fetched into this small LRU, so a tap finds
   an AudioBuffer ready and schedules it straight away. An AudioBuffer belongs to no context, so one decoded here plays on the shared AudioContext. */
const _decMem = new Map();
const TTS_DEC_MAX = 6;          // two answers' heads: a decoded clip is a few MB, so the memory held is bounded
function decPut(key, buf) { if (!buf) return; _decMem.delete(key); _decMem.set(key, buf); if (_decMem.size > TTS_DEC_MAX) _decMem.delete(_decMem.keys().next().value); }
/* A decode-only context: it never plays, so no autoplay rule applies and it can run before any tap. null where the browser has none (the clip is then
   only stored, and decoded at the tap as before). */
let _decCtx = null, _decRate = 0;
function decoderCtx() {
  // the same rate as the live context when there is one (a clip is then resampled once, not twice), else 48 kHz
  const rate = (_liveAc && _liveAc.sampleRate) || 48000;
  if (_decCtx && _decRate === rate) return _decCtx;
  try { const C = (typeof window !== "undefined") && (window.OfflineAudioContext || window.webkitOfflineAudioContext); _decCtx = C ? new C(1, 1, rate) : null; _decRate = rate; } catch (_e) { _decCtx = null; }
  return _decCtx;
}
/* The decode used by the head-of-message prefetch. It NEVER throws and never waits for ever: an engine with only the callback form of decodeAudioData (Safari before
   14.1), one that rejects, or one that never answers all give null after at most TTS_DECODE_MS, and the clip (already stored in the cache) is decoded at the tap
   instead. A throw here used to be counted as a failed attempt by ttsFetchRetry, which would have asked for a PAID clip a second time. */
const TTS_DECODE_MS = 3500;
function decodeOffline(dc, b) {
  return new Promise((resolve) => {
    let done = false; const fin = (v) => { if (!done) { done = true; clearTimeout(to); resolve(v || null); } };
    const to = setTimeout(() => fin(null), TTS_DECODE_MS);
    try { const r = dc.decodeAudioData(b, (buf) => fin(buf), () => fin(null)); if (r && typeof r.then === "function") r.then(fin, () => fin(null)); } catch (_e) { fin(null); }
  });
}
const _pfInflight = new Map();   // clip key -> the head-of-message prefetch still running for it, so a tap on the same clip waits for it instead of asking twice
export async function ttsFetchBuffer(s, lang, ac, tries = 3, timeoutMs = 30000, opts = null) {
  const voice = (opts && opts.voice) || getVmVoiceName();   // a caller may name its own prebuilt voice (the concept clips use a narrator)
  const key = ttsKey(s, lang, voice);
  if (!opts?.prefetch && !_ttsMem.has(key) && !_decMem.has(key)) {
    // Join only until bytes arrive. A stalled OfflineAudioContext must
    // never block a tap when its cloud response is already cached.
    const pf = _pfInflight.get(key);
    if (pf) await pf;
  }
  const dec = _decMem.get(key);                         // decoded already (by the head-of-message prefetch): nothing to read or decode at the tap
  if (dec) { _decMem.delete(key); _decMem.set(key, dec); return dec; }
  const cached = opts?.src === "chat"
    ? await withTimeout(ttsCacheGet(key), 500, "tts-cache").catch(() => null)
    : await ttsCacheGet(key);
  if (cached) { opts?.bytesReady?.(); try { const out = await ac.decodeAudioData(cached); if (opts && opts.keepDecoded && out) decPut(key, out); return out; } catch (e) {} }
  if (opts?.src === "chat" && typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("offline");
  // a clip that has to be paid for first asks the caller's allowance (the chat's read-aloud has one, see ttsBudgetSpend);
  // a cached clip never reaches here, so a repeat listen is always free
  if (opts && opts.spend && !opts.spend(s)) throw Object.assign(new Error("tts-budget"), { budget: true });
  try { return await ttsFetchRetry(s, lang, ac, tries, timeoutMs, opts, voice, key); }
  catch (e) {
    // no clip came of it, so what was taken from the allowance is given back (a stop mid-request keeps it: the request may have run)
    if (opts && opts.refund && !_ttsCancelled) opts.refund(s);
    throw e;
  }
}
async function ttsFetchRetry(s, lang, ac, tries, timeoutMs, opts, voice, key) {
  let lastErr = null;
  for (let n = 0; n < tries; n++) {
    if (n > 0) {
      const hint = ttsRateHintMs(lastErr);
      // a later clip (tries >= 5) is patient with a rate limit: the earlier clip is still playing, so the wait costs the learner nothing; the first
      // clip never waits long, the device voice is the better answer there
      if (hint != null && tries < 5 && hint > 8000) throw lastErr;
      await new Promise((r) => setTimeout(r, hint != null ? hint : 1200 * Math.pow(2, Math.min(n, 3) - 1)));
    }
    if (_ttsCancelled && !(opts && (opts.src === "clip" || opts.prefetch))) throw new Error("cancelled");
    if (opts && opts.dead && opts.dead()) throw new Error("cancelled");
    await ttsThrottle(n === 0 && opts && opts.gapMs ? opts.gapMs : TTS_MIN_GAP_MS, opts?.dead);
    // the wait may have been long enough for a twin of this request (a tap and a prefetch of the same clip) to finish: use its result, do not pay twice
    { const dh = _decMem.get(key); if (dh) return dh; const mh = _ttsMem.get(key); if (mh) { try { const o = await ac.decodeAudioData(mh.slice(0)); if (o) return o; } catch (_e) {} } }
    // the throttle may have waited a second or more: a stop in the meantime must not still send (and pay for) the request
    if (_ttsCancelled && !(opts && (opts.src === "clip" || opts.prefetch))) throw new Error("cancelled");
    if (opts && opts.dead && opts.dead()) throw new Error("cancelled");
    if (opts && opts.onNet) { try { opts.onNet(); } catch (_e) {} }
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(TTS_URL, {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify((() => { const text = opts && opts.style ? opts.style + "\n\n\"" + String(s).replace(/"/g, "'") + "\"" : styleTTS(s, lang); return opts && opts.src ? { text, lang, voice, src: opts.src } : { text, lang, voice }; })()),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        let detail = "";
        try { const j = await res.json(); detail = j && j.error ? j.error : ""; } catch (e) {}
        throw Object.assign(new Error(detail || ("TTS HTTP " + res.status)), { status: res.status });
      }
      const data = await res.json();
      if (!data || !data.audio) throw new Error("no audio");
      const bytes = b64ToArrayBuffer(data.audio);
      ttsCachePut(key, bytes);                           // copies first; safe before decode
      opts?.bytesReady?.();
      const out = await ac.decodeAudioData(bytes);
      if (opts && opts.keepDecoded && out) decPut(key, out);
      return out;
    } catch (e) {
      lastErr = e;
      if (_ttsCancelled && !(opts && (opts.src === "clip" || opts.prefetch))) throw e;
      if (opts?.src === "chat" && (e?.status === 401 || e?.status === 403)) {
        // A denial is final. Repeating it held up the local voice and
        // consumed several more requests per clip on trial accounts.
        try { localStorage.setItem("tg_tts_denied", ttsDayKey()); } catch (_) {}
        throw e;
      }
    } finally { clearTimeout(to); }
  }
  throw lastErr || new Error("TTS failed");
}

/* ── The chat's read-aloud (owner, 2026-10-01) ──
   A speaker button on every message of the chat speaks it in one soft male voice, in the language the message is
   written in. Paid-plan only (Max and Max Family — see chat-ui.tsx), and it costs real money per word, so besides the
   clip cache above (a repeat listen is free) each device has a day's allowance of cloud speech, counted in SECONDS of
   speech: estimated from the text, since Thai, English and Chinese carry very different amounts of speech per character.
   Past it the button falls back to the device's own voice instead of going silent. */
export function detectSpeechLang(text, fallback = "en") {
  let th = 0, zh = 0, la = 0, ja = 0, ko = 0, ru = 0, hi = 0, ar = 0;
  for (const ch of String(text || "")) {
    const c = ch.codePointAt(0);
    if (c >= 0x0E00 && c <= 0x0E7F) th++;
    else if ((c >= 0x3040 && c <= 0x30FF) || (c >= 0x31F0 && c <= 0x31FF)) ja++;              // kana: only Japanese has it
    else if ((c >= 0xAC00 && c <= 0xD7AF) || (c >= 0x1100 && c <= 0x11FF)) ko++;                // hangul
    else if (c >= 0x0400 && c <= 0x04FF) ru++;                                                  // cyrillic
    else if (c >= 0x0900 && c <= 0x097F) hi++;                                                  // devanagari (Hindi)
    else if ((c >= 0x0600 && c <= 0x06FF) || (c >= 0x0750 && c <= 0x077F)) ar++;                // arabic script (Arabic; Persian and Urdu share it, the app has no such language)
    else if ((c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF)) zh++;
    else if ((c >= 0x41 && c <= 0x5A) || (c >= 0x61 && c <= 0x7A)) la++;
  }
  // Hindi (Devanagari) is told by its script like the others; guarded by `hi &&`, so a text with no Devanagari takes the old path unchanged.
  // Spanish, French and German share the Latin script with English, so NO text can be told apart from English by its letters (owner 2026-11-13: left to the app
  // language). The caller passes the app language as `fallback`; when that is "es", "fr" or "de" a Latin-only text is taken to be written in it, for every other
  // fallback a Latin text is "en" exactly as before. A learner of an "es"/"fr"/"de" app who writes English gets the Spanish/French/German voice: the cost of not guessing.
  if (hi && hi > th && hi > zh && hi >= ja && hi >= ko && hi >= ru && hi >= ar) return "hi";
  if (ar && ar > th && ar > zh && ar > ja && ar > ko && ar > ru && ar >= hi) return "ar";
  const latin = fallback === "es" || fallback === "fr" || fallback === "de" ? fallback : "en";
  // a script of its own wins over a few Latin terms (note names, product names) mixed into the text
  if (ja && ja + zh > th && ja + zh > ko && ja + zh > ru) return "ja";
  if (ko && ko > th && ko > ru) return "ko";
  if (ru && ru > th && ru > zh) return "ru";
  // a Chinese character is a whole syllable, a Latin letter a fraction of one: weigh them so that a Thai or Chinese answer
  // with a few English terms in it is still Thai or Chinese, and an English answer with one Thai word is still English
  const sTh = th, sZh = zh * 2, sEn = la / 4;
  if (!th && !zh) return la ? latin : fallback;
  if (sEn > sTh + sZh) return latin;
  return sZh > sTh ? "zh" : "th";
}
const TTS_CHARS_PER_SEC = { th: 11, en: 15, zh: 4.5, ja: 6.5, ko: 7.5, ru: 13, hi: 9, es: 14, fr: 14, ar: 12, de: 13 };
export function ttsEstSeconds(text, lang) { return String(text || "").length / (by(TTS_CHARS_PER_SEC, lang) || 12); }
export const TTS_DAILY_SECONDS = 300;                   // five minutes of cloud speech a day on a device (about ฿2.5 at today's price)
const TTS_DAY_KEY = "tg_tts_day";
function ttsDayKey() { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function ttsDayRead() {
  try { const r = JSON.parse(localStorage.getItem(TTS_DAY_KEY) || "null"); if (r && r.d === ttsDayKey()) return r; } catch (e) {}
  return { d: ttsDayKey(), s: 0 };
}
export function ttsBudgetLeft() { return Math.max(0, TTS_DAILY_SECONDS - ttsDayRead().s); }
/* Takes `seconds` from today's allowance; false (and nothing taken) when they do not fit. */
export function ttsBudgetSpend(seconds) {
  const r = ttsDayRead();
  if (r.s + seconds > TTS_DAILY_SECONDS) return false;
  r.s = +(r.s + seconds).toFixed(2);
  try { localStorage.setItem(TTS_DAY_KEY, JSON.stringify(r)); } catch (e) {}
  return true;
}
/* ── One read-aloud a day (owner, 2026-10-31: "กดฟังเสียงได้ไม่เกินวันละ 1 รอบ ไม่งั้นต้นทุนแบกไม่ไหว") ──
   The cloud voice costs real money per word, so a paying device may have TTS_DAILY_ROUNDS messages read in it per day. The round is taken
   when the first clip of a message is paid for (once per message, see speakCloud's `charged`) and given back when no sound came
   of it. A message that is already in the clip cache costs nothing and so never asks: replaying today's message is free.
   Counted on the device (localStorage), like the seconds allowance above; a server-side count would need a table and a deploy. */
export const TTS_DAILY_ROUNDS = 2;   // owner 2026-10-31: two read-alouds a day (it was one); the pop-up quotes this number, so raising it later is this one line
const TTS_ROUND_KEY = "tg_tts_round";
function ttsRoundRead() {
  try { const r = JSON.parse(localStorage.getItem(TTS_ROUND_KEY) || "null"); if (r && r.d === ttsDayKey()) return r; } catch (e) {}
  return { d: ttsDayKey(), n: 0 };
}
export function ttsRoundsLeft() { return Math.max(0, TTS_DAILY_ROUNDS - ttsRoundRead().n); }
export function ttsRoundSpend() {
  const r = ttsRoundRead();
  if (r.n >= TTS_DAILY_ROUNDS) return false;
  r.n++;
  try { localStorage.setItem(TTS_ROUND_KEY, JSON.stringify(r)); } catch (e) {}
  return true;
}
export function ttsRoundRefund() {
  const r = ttsRoundRead();
  r.n = Math.max(0, r.n - 1);
  try { localStorage.setItem(TTS_ROUND_KEY, JSON.stringify(r)); } catch (e) {}
}
/* Gives `seconds` back — a clip that was paid for but never came. */
export function ttsBudgetRefund(seconds) {
  const r = ttsDayRead();
  r.s = Math.max(0, +(r.s - seconds).toFixed(2));
  try { localStorage.setItem(TTS_DAY_KEY, JSON.stringify(r)); } catch (e) {}
}

/* How much speech goes into ONE request. A clip of a minute or more is where the synthesiser starts to drop the end of its
   text (the owner's "อ่านไม่เต็มประโยค") and where a request runs past its timeout and the rest of the message falls to the
   device voice — and the characters in a minute differ enormously by language (Chinese ~270, Thai ~660, English ~900), so a
   fixed character budget was a minute of Thai but several minutes of Chinese. The budget is therefore counted in SECONDS of
   speech: a later clip is about TTS_CHUNK_SECS long, the first (the one the learner waits for) about TTS_FIRST_SECS. TTS_CHUNK_CHARS and
   TTS_FIRST_CHUNK_CHARS stay as the ceilings. */
export const TTS_CHUNK_SECS = 20;
/* The first clip is what the learner waits for, and a request takes about 1.5 s plus 0.7 s for every second of speech it carries (measured from the
   piano-tts logs: 3.6 s for a short line, 9.7 s for about 12 s of speech, 16.5 s for about 24 s). So the first clip is only about 3 s of speech
   (a first sound in roughly 3.5 s), and the clips after it grow (5 s, then 11 s, then TTS_CHUNK_SECS) so that each is ready before the one before ends. */
export const TTS_FIRST_SECS = 1.4;
export const TTS_RAMP_SECS = [2.4, 4, 7, 12];
export function ttsChunkLimits(lang) {
  const cps = by(TTS_CHARS_PER_SEC, lang) || 12;
  return {
    max: Math.max(90, Math.min(TTS_CHUNK_CHARS, Math.round(cps * TTS_CHUNK_SECS))),
    first: Math.max(6, Math.min(TTS_FIRST_CHUNK_CHARS, Math.round(cps * TTS_FIRST_SECS))),
    ramp: TTS_RAMP_SECS.map((sec) => Math.max(8, Math.min(TTS_CHUNK_CHARS, Math.round(cps * sec)))),
  };
}
let _ttsWarmAt = 0;
/* Wakes the piano-tts function and the connection to it before the learner taps (a cold start and a first TLS handshake cost a second or more). Costs
   nothing: an OPTIONS request reaches no synthesiser. At most once every 3 minutes. */
export function prewarmTts() {
  ttsDb(); // open the local clip store off the tap path
  const now = Date.now();
  if (now - _ttsWarmAt < 180000 || typeof fetch !== "function") return;
  _ttsWarmAt = now;
  try { fetch(TTS_URL, { method: "OPTIONS", headers: { "Access-Control-Request-Method": "POST" } }).catch(() => {}); } catch (e) {}
}
/* Fetches the first clips of a message BEFORE anyone taps the speaker, so that a tap finds them in the clip cache (IndexedDB) and the sound starts at once
   instead of waiting 2.5 s for the first request (owner, 2026-10-31: "make the first sound even faster"). It is the HEAD of the message only — the first
   TTS_PREFETCH_CLIPS clips, about 8 s of speech — which costs about ฿0.04 a message, not the whole message; a clip fetched here is the very clip speakCloud
   would have asked for (same chunking, same voice), so nothing is paid twice, and a tap that comes while a prefetch is still running waits for it. It spends
   none of the daily read-aloud rounds (those are taken at the tap) and is capped per day (TTS_PREFETCH_DAY) so a long chat cannot run up a bill.
   tg_tts_pf = 0 switches it off. */
export const TTS_PREFETCH_CLIPS = 3;
/* The caps follow what a player can ever hear: TTS_DAILY_ROUNDS messages a day. A listener's head start is for 3x that (the answer they pick is not always the newest), a device that has
   not pressed the speaker yet gets exactly that many, so its FIRST press is instant too (owner, 2026-11-07) and a player who never uses it costs at most TTS_DAILY_ROUNDS x 3 requests a day
   (review 2026-11-07: caps of 8 and 30 bought speech that at most 2 messages a day could ever play). */
export const TTS_PREFETCH_DAY = 3 * TTS_DAILY_ROUNDS;
export const TTS_PREFETCH_DAY_NEW = TTS_DAILY_ROUNDS;
const TTS_LISTENER_DAYS = 14;
/* Does this device actually use the speaker? A tap on it (speakCloud with src "chat") stamps `tg_tts_aff`; a device whose last tap was within TTS_LISTENER_DAYS is a
   "listener" and gets a bigger daily head-start allowance. 2026-11-01 the head start was paid for listeners ONLY (the cost cut); 2026-11-07 the owner asked for
   the press to be instant, the first one included, so every device that can use the speaker now gets its head fetched, with a small daily cap until it has pressed it. */
const _dayNo = () => Math.floor(Date.now() / 86400000);
export function ttsNoteListen() { try { let st = null; try { st = JSON.parse(localStorage.getItem("tg_tts_aff") || "null"); } catch (_e) {} localStorage.setItem("tg_tts_aff", JSON.stringify({ n: Math.min(999, ((st && st.n) || 0) + 1), d: _dayNo() })); } catch (_e) {} }
export function ttsListener() { try { const st = JSON.parse(localStorage.getItem("tg_tts_aff") || "null"); return !!st && st.n >= 1 && _dayNo() - st.d <= TTS_LISTENER_DAYS; } catch (_e) { return false; } }
const _pfSeen = new Set();
// Pointer intent can warm a previously-heard answer, even from history.
// This function is strictly local. No synthesis, usage event or quota.
const _priming = new Set();
export async function primeCachedVoice(text, lang) {
  const lim = ttsChunkLimits(lang);
  const first = ttsChunks(cleanForTTS(text), lim.max, lim.first, lim.ramp)[0];
  if (!first) return;
  const key = ttsKey(first, lang, getVmVoiceName());
  if (_priming.has(key) || _decMem.has(key) || _pfInflight.has(key)) return;
  _priming.add(key);
  try {
    const bytes = await withTimeout(ttsCacheGet(key), 500, "prime");
    const dc = bytes && decoderCtx();
    if (dc) decPut(key, await decodeOffline(dc, bytes));
  } catch (_) {} finally { _priming.delete(key); }
}
export function prefetchTtsHead(text, lang, answer = null, streaming = false) {
  try {
    if (typeof window === "undefined" || typeof fetch !== "function") return false;
    if (localStorage.getItem("tg_tts_pf") === "0") return false;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return false;
    const nav = typeof navigator !== "undefined" ? navigator : null;
    if (nav && nav.connection && (nav.connection.saveData || /(^|-)2g$/.test(String(nav.connection.effectiveType || "")))) return false;
    const voice = getVmVoiceName();
    // A single ephemeral answer id covers every token, the final reply
    // and both rendered chat surfaces. Never prefetch a growing last clip.
    const sig = answer ? "answer/" + answer : voice + "|" + lang + "|" + cleanForTTS(text);
    if (_pfSeen.has(sig)) return false;
    const clean = cleanForTTS(text);
    if (!clean || clean.length < 12) return false;
    const lim = ttsChunkLimits(lang);
    if (streaming && clean.length < lim.first + lim.ramp[0] + lim.ramp[1]) return false;
    const parts = ttsChunks(clean, lim.max, lim.first, lim.ramp);
    if (streaming && (!answer || (parts[TTS_PREFETCH_CLIPS]?.length || 0) < 12)) return false;
    const chunks = parts.slice(0, TTS_PREFETCH_CLIPS);
    const day = ttsDayKey();                                // the same day boundary as the daily read-aloud rounds
    try { if (localStorage.getItem("tg_tts_denied") === day) return false; } catch (_e) {}   // the server refused this device today (not entitled): nothing more is asked
    let st = null; try { st = JSON.parse(localStorage.getItem("tg_tts_pf_day") || "null"); } catch (_e) {}
    if (!st || st.d !== day) st = { d: day, n: 0 };
    if (st.n >= (ttsListener() ? TTS_PREFETCH_DAY : TTS_PREFETCH_DAY_NEW)) return false;
    // the unit is reserved HERE, before anything is awaited, so a burst of calls cannot all pass the cap; it is given back if no request had to be made (a head already in the cache costs nothing)
    st.n += 1; try { localStorage.setItem("tg_tts_pf_day", JSON.stringify(st)); } catch (_e) {}
    let usedNet = false;
    const onNet = () => { usedNet = true; };
    const giveBackUnit = () => { let c = null; try { c = JSON.parse(localStorage.getItem("tg_tts_pf_day") || "null"); } catch (_e) {} if (c && c.d === day && c.n > 0) { c.n -= 1; try { localStorage.setItem("tg_tts_pf_day", JSON.stringify(c)); } catch (_e) {} } };
    _pfSeen.add(sig); if (_pfSeen.size > 60) _pfSeen.delete(_pfSeen.values().next().value);
    // The clips are decoded here too, on a decode-only context (no autoplay rule applies), so the tap that follows finds an AudioBuffer in memory.
    // Where there is no such context the clip is only stored, and decoded at the tap as before.
    const dc = decoderCtx();
    const bytesOnly = dc ? { decodeAudioData: (b) => decodeOffline(dc, b) } : { decodeAudioData: async () => null };
    const all = [];
    let refused = false;
    chunks.forEach((c, k) => {
      const key = ttsKey(c, lang, voice);
      if (_pfInflight.has(key)) return;
      let bytesReady;
      const ready = new Promise<void>((resolve) => { bytesReady = resolve; });
      _pfInflight.set(key, ready);
      const p = ttsFetchBuffer(c, lang, bytesOnly, k === 0 ? 2 : 1, 30000, {
        src: "chat", prefetch: true, keepDecoded: !!dc, gapMs: TTS_OPEN_GAP_MS,
        voice, bytesReady, onNet, dead: () => refused,
      });
      all.push(p);
      const clear = (err?) => {
        if (err?.status === 401 || err?.status === 403) refused = true;
        if (_pfInflight.get(key) === ready) _pfInflight.delete(key);
        bytesReady();
      };
      p.then(() => clear(), clear);
    });
    // every request of it failed (a rate limit, no connection): the message may be prepared again later, instead of being marked as done
    const settle = (rs) => {
      if (!usedNet) { giveBackUnit(); return; }
      // a refusal for lack of entitlement (401 / 403) is final for today: no retry, nothing more asked from this device
      if (rs.some((r) => r.status === "rejected" && r.reason && (r.reason.status === 403 || r.reason.status === 401))) { try { localStorage.setItem("tg_tts_denied", day); } catch (_e) {} return; }
      // every request failed (a rate limit, no connection): the message may be prepared again later, instead of being marked as done
      if (!answer && rs.every((r) => r.status === "rejected")) _pfSeen.delete(sig);
    };
    if (all.length) Promise.allSettled(all).then(settle); else giveBackUnit();
    return true;
  } catch (_e) { return false; }
}
/* A test door for the owner's own account: the daily limit is skipped when this device has tg_tts_free = 1. */
export function ttsFree() { try { return localStorage.getItem("tg_tts_free") === "1"; } catch (e) { return false; } }
/* The part of a decoded clip that is not silence. Synthesised clips carry a few tenths of a second of silence at both ends; played
   back to back they make an audible hole between two chunks of one sentence. Playing only the audible part (with a short lead
   and tail so no breath is clipped) makes the joins smooth. Returns [start, end] in seconds; the whole clip if it cannot be read. */
export function ttsAudibleSpan(buf) {
  try {
    const d = buf.getChannelData(0), sr = buf.sampleRate, th = 0.01, n = d.length;
    let a = 0, b = n - 1;
    while (a < n && Math.abs(d[a]) < th) a++;
    while (b > a && Math.abs(d[b]) < th) b--;
    if (b - a < sr * 0.15) return [0, buf.duration];            // nearly all silence: leave it be
    return [Math.max(0, a / sr - 0.04), Math.min(buf.duration, b / sr + 0.12)];
  } catch (_e) { return [0, buf && buf.duration ? buf.duration : 0]; }
}

export async function speakCloud(text, lang, onStart, onDone, onError, rateMul = 1, opts = null) {
  if (opts && opts.src === "chat" && !opts.prefetch) ttsNoteListen();
  stopCloudTTS();
  _ttsCancelled = false;
  // stopCloudTTS() just gave this call its number. _ttsCancelled alone cannot tell an old call from this one — the next
  // speakCloud() sets it back to false, and a call that was still fetching would wake up and play over the new one (tap one
  // chat message's speaker while another is loading) — so every check below also asks whether it is still the latest call.
  const run = _ttsRun;
  const stale = () => _ttsCancelled || run !== _ttsRun;
  const clean = cleanForTTS(text);
  if (!clean) { if (onDone) onDone(); return false; }
  let ac = null; // the audio context, got inside the try below (still inside the user gesture: nothing is awaited before it)
  // Keep the exact opening used when preparing this message. A device
  // with a matching fallback voice can take over without a long silence.
  const chat = opts?.src === "chat";
  let deviceReady = false;
  let nativeProbe = false;
  if (chat) {
    const locale = TTS_LOCALES[lang] || "en-US";
    try {
      if (Capacitor.isNativePlatform()) {
        // Probe in parallel. Do not await the bridge before starting the
        // Web Audio clock inside the tap, or before a cached first clip.
        nativeProbe = true;
        import("@capacitor-community/text-to-speech")
          .then(({TextToSpeech}) => TextToSpeech.isLanguageSupported({lang:locale}))
          .then(({supported}) => { deviceReady = !!supported; }).catch(() => {});
      } else deviceReady = !!bestVoice(locale);
    } catch (_) {}
  }
  const lim = ttsChunkLimits(lang);
  const chunks = ttsChunks(clean, lim.max, lim.first, lim.ramp);

  /* โควตาคิดทีเดียวทั้งข้อความ ไม่ใช่ทีละก้อน — เดิมคิดทีละก้อน พอโควตาหมดกลาง
     ข้อความฟังจะ "หยุดกลางคัน" (ครูอ่านไม่ครบ ซึ่งแย่กว่าไม่อ่านเลย) ตอนนี้ถ้าเงิน
     ไม่พอสำหรับทั้งข้อความ → ไม่เริ่มเลย แล้วไปอ่านทั้งข้อความด้วยเสียงเครื่องแทน
     (ครูอ่านได้ครบเสมอ ไม่ว่าจะเสียงไหน) */
  let charged = false, anyPlayed = false, chargeOk = null;
  const ctl = { dead: false };        // set when this call is over, so a fetch that is still retrying in the background stops asking the provider
  const msgOpts = opts ? {
    ...opts,
    spend: (s) => { if (chargeOk !== null) return chargeOk; chargeOk = opts.spend ? !!opts.spend(clean) : true; charged = chargeOk; return chargeOk; },   // the verdict is remembered: two clips asking at once must not both pass a refusal
    // the day's allowance is given back only when NO sound came of the message: a message that was heard in part was paid for
    refund: (s) => { if (!charged || anyPlayed) return; charged = false; chargeOk = null; if (opts.refund) opts.refund(clean); },
    dead: () => ctl.dead || stale(),
  } : null;

  try {
    ac = getAC(); // resume/unlock the audio context inside the user gesture
    // Up to TTS_AHEAD clips are requested ahead of the one being heard (spaced 1.2 s apart by ttsThrottle), and a later clip gets patient retries that honour
    // the provider's "retry in Ns": a minute of speech takes several requests on one shared key, and a single refusal used to end the reading.
    const TTS_AHEAD = 4;
    const pend = [];
    const byText = new Map();
    const want = (k) => {
      if (k >= chunks.length || pend[k]) return pend[k];
      const clip = chunks[k];
      if (chat && byText.has(clip)) return (pend[k] = byText.get(clip));
      const policy = msgOpts && k < TTS_AHEAD
        ? { ...msgOpts, gapMs: TTS_OPEN_GAP_MS, keepDecoded: chat && k < TTS_PREFETCH_CLIPS }
        : msgOpts;
      const p = ttsFetchBuffer(clip, lang, ac, k === 0 ? 3 : 5, 30000, policy);
      p.catch(() => {});
      if (chat) byText.set(clip, p);
      return (pend[k] = p);
    };
    // For an unprepared chat tap with a matching fallback, only risk a
    // single synthesis until the first clip is ready. Already-prepared
    // answers and clients with no alternate voice keep the full pipeline.
    const headKey = chat && ttsKey(chunks[0], lang, opts.voice || getVmVoiceName());
    const cold = (deviceReady || nativeProbe) && !_decMem.has(headKey) && !_ttsMem.has(headKey) && !_pfInflight.has(headKey);
    const opening = cold ? 1 : TTS_AHEAD;
    for (let k = 0; k < Math.min(opening, chunks.length); k++) want(k);
    const nowT = () => (Number.isFinite(ac.currentTime) ? ac.currentTime : 0);
    const live = [];          // the sources this call has scheduled
    let playEnd = 0;          // the context time at which everything scheduled so far ends
    const stopLive = () => { for (const x of live) { try { x.stop(); } catch (_) {} _ttsSources.delete(x); } live.length = 0; };
    /* Clips are QUEUED on the audio clock, each starting exactly where the one before ends, instead of waiting for `onended` and starting the next from
       the main thread: that wait is where the little stutter between two clips came from. */
    const schedule = (buf) => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      if (rateMul && rateMul !== 1) src.playbackRate.value = Math.max(0.5, Math.min(1.8, rateMul));
      src.connect(ac.destination);
      const [t0, t1] = ttsAudibleSpan(buf);
      const span = t1 > t0 ? t1 - t0 : (buf && buf.duration ? buf.duration : 8);
      const when = Math.max(nowT() + 0.03, playEnd);
      src.onended = () => { src._tgEnded = true; _ttsSources.delete(src); };
      if (t1 > t0) src.start(when, t0, span); else src.start(when);
      live.push(src); _ttsSources.add(src); _ttsSource = src;
      playEnd = when + span / (src.playbackRate.value || 1);
    };
    /* Resolves when the last scheduled clip has been heard to its end. An AudioContext suspended when a phone takes audio focus never fires `onended`,
       and that alone used to freeze the loop mid-message, so a timer sized off the real length ends the wait too (and stops what is still queued). */
    const waitPlayback = () => new Promise((resolve) => {
      const last = live[live.length - 1];
      if (!last || last._tgEnded) { resolve(); return; }
      let done = false, w = 0, frozen = 0;
      const fin = () => { if (done) return; done = true; clearTimeout(w); resolve(); };
      // The watchdog counts the CONTEXT's time, not the wall clock: while the context is suspended (a call, another app) its clock stands still and the
      // clip is simply paused, so the deadline moves with it — but a context that stays asleep for 8 s is given up on.
      const arm = (ms) => { w = setTimeout(() => {
        if (done) return;
        const left = playEnd - nowT();
        if (ac.state !== "running") { frozen += 1; if (frozen > 8) { stopLive(); fin(); return; } arm(1000); return; }
        if (left > 0.3) { arm(left * 1000 + 1500); return; }
        stopLive(); fin();
      }, ms); };
      arm((Math.max(0, playEnd - nowT()) + 4) * 1000);
      const prev = last.onended;
      last.onended = (ev) => { if (prev) prev(ev); fin(); };
    });
    let firstStarted = false;
    for (let i = 0; i < chunks.length; i++) {
      const curP = want(i);
      let buf;
      // Nothing here may wait forever. A chunk promise that never settles — a hung fetch, an IndexedDB read that never answers — used to leave playback dead
      // after the first clip with no error and nothing on screen. A later clip is waited for while the clips before it are still playing, plus a long grace.
      // A later clip that has not arrived by the time the queue runs dry is given TTS_DRY_GRACE_MS more, not the whole 45 s: the learner is sitting in silence
      // meanwhile, and past that the device voice picks the message up where the cloud left it.
      const firstWait = deviceReady || nativeProbe ? 550 : TTS_CHUNK_WAIT_MS;
      const dryGrace = deviceReady ? 120 : TTS_DRY_GRACE_MS;
      const queuedMs = Math.max(0, playEnd - nowT()) * 1000;
      try {
        buf = await withTimeout(curP, i === 0 ? firstWait : Math.min(TTS_NEXT_WAIT_MS, dryGrace + queuedMs), "tts-chunk-wait")
          .catch(err => {
            // Native language lookup unavailable or negative. Keep waiting
            // for the same paid clip rather than dropping the entire reply.
            if (i === 0 && nativeProbe && !deviceReady && err.wait)
              return withTimeout(curP, TTS_CHUNK_WAIT_MS - firstWait, "tts-chunk-wait");
            throw err;
          });
        if (stale()) return true;
        if (!buf) throw new Error("tts-empty-buffer");
        if (ac.state !== "running") {
          try { await withTimeout(ac.resume(), i === 0 && !deviceReady ? 4000 : 1500, "ac-resume"); } catch (_) {}
          if (stale()) return true;
          if (ac.state !== "running") { stopLive(); throw new Error("audio-context-" + ac.state); }
        }
        schedule(buf);
      } catch (e) {
        if (stale()) return true;
        if (i === 0) throw e; // nothing played yet → let the caller fall back to the device voice
        // The cloud cannot finish this message. Do NOT stop here: a `break` used to drop this chunk AND every one after it, so a long answer could end two
        // lines in. Let what is already queued finish, then hand the unread remainder to the caller, which reads it with the device voice — the message
        // still reaches the learner in full, and nothing already read is read twice.
        console.warn("[TIGA TTS] chunk " + (i + 1) + "/" + chunks.length + " unavailable, device voice reads the rest");
        ctl.dead = true;
        await waitPlayback();
        if (stale()) return true;
        throw Object.assign(e instanceof Error ? e : new Error(String(e)), { rest: chunks.slice(i).join(" ").trim() });
      }
      if (!firstStarted) { firstStarted = true; anyPlayed = true; if (onStart) { try { onStart(); } catch (_e) { console.warn("[TIGA TTS] onStart threw:", _e); } } }
      // keep TTS_AHEAD requests in front of the clip being heard: their timeouts tick during playback, not from the start of the loop
      for (let k = 1; k <= TTS_AHEAD; k++) want(i + k);
    }
    await waitPlayback();
    if (stale()) return true;
    _ttsSource = null;
    ctl.dead = true;
    // a throwing onDone must not become onError: that would hand a message the learner has already heard to the device voice
    if (onDone) { try { onDone(); } catch (_e) { console.warn("[TIGA TTS] onDone threw:", _e); } }
    return true;
  } catch (e) {
    ctl.dead = true;
    // only a call that is still the latest may stop the audio: an older one failing late must not cut off a newer one
    if (stale()) return true;
    stopCloudTTS();
    console.warn("[TIGA TTS] Device voice requested", e?.status || e?.name);
    if (onError) onError(e);
    return false;
  }
}

/* Prefetch + decode all cloud-TTS clips for a line of text (look-ahead, so the
   next sentence's audio is ready before the current one finishes — gapless voice).
   Returns AudioBuffer[]; throws on any failure so the caller can fall back. */
export async function fetchCloudClips(text, lang) {
  const clean = cleanForTTS(text);
  if (!clean) return [];
  const ac = getAC();
  // Same single-request rule as speakCloud. This used to Promise.all every chunk,
  // which fired 3-5 synthesis requests at once — a guaranteed rate-limit trip that
  // left most of the line silent. Sequential + throttled + retried instead.
  const chunks = ttsChunks(clean, 3600);
  const out = [];
  for (const s of chunks) out.push(await ttsFetchBuffer(s, lang, ac, 2, 15000));
  return out;
}
/* Play already-decoded clips back-to-back through the shared context. */
export async function playCloudClips(clips, rateMul, isCancelled) {
  const ac = getAC();
  _ttsCancelled = false;
  for (const buf of clips) {
    if (!buf || _ttsCancelled || (isCancelled && isCancelled())) return;
    await new Promise((resolve) => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      if (rateMul && rateMul !== 1) src.playbackRate.value = Math.max(0.5, Math.min(1.8, rateMul));
      src.connect(ac.destination);
      src.onended = resolve;
      _ttsSource = src;
      try { src.start(); } catch (e) { resolve(); }
    });
  }
  _ttsSource = null;
}
