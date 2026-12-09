import { readMemory } from "./ai-chat-context";
import { tigaNow } from "./tiga-gateway"; // one shared learner memory across ALL model surfaces (lazy gateway, plan v3 1.5)
import { validateTip } from "./use-autoteach";
import { xl, by, pickT } from "./lang-extra";
import { pickNextAction, tempoAdvice, speedLabel } from "./play-along-report";
import { withAiCache } from "./ai-cache";   // plan 3.2: an identical song-run analysis (same song + acc bucket + top misses + lang) is a repeat request — cache it

/* ── song-analysis.ts — วิเคราะห์จบเพลงด้วย TIGA Piano Model (Play Along plan #7)
   อัปเกรดจากการยิง AI ตรงๆ เป็น 3 ชั้น:
     1) TIGA teaching loop วิเคราะห์สัญญาณจริงก่อนเสมอ (กลยุทธ์ + diagnosis
        จากตัวเลขจริงของรอบที่เพิ่งเล่น) — เหมือนที่ Auto Teaching ทำ
     2) AI ภายนอกแค่เรียบเรียงภาษาตามกลยุทธ์ที่โมเดลเลือก → ตรวจก่อนแสดง
        (validateTip เดียวกับ Auto Teaching — คำแนะนำสากล/หลุดขอบเขตไม่มีทางโชว์)
     3) พลาดทุกชั้น → fallback จากข้อมูลจริงของรอบนั้น (โน้ตที่พลาดจริง)
   ไม่มี I/O อื่นใดในไฟล์นี้ — โมเดล/AI ถูกส่งเข้ามาเป็นพารามิเตอร์
   (loopFn/askAi) เพื่อให้ทดสอบ headless กับ teaching loop จริงได้ ── */

const STRATEGY = {
  praise:            { th: "เน้นชมความก้าวหน้าก่อนแล้วค่อยแนะนำเล็กน้อย", en: "lead with praise before a small suggestion", zh: "先表扬进步再给小建议" },
  micro_challenge:   { th: "ท้าทายสั้น ๆ ที่ทำได้แน่ (micro-challenge)",        en: "a small winnable micro-challenge",              zh: "一个稳赢的小挑战" },
  tiny_task:         { th: "ให้งานเล็กที่เสร็จได้ใน 2 นาที",                    en: "a tiny task doable in 2 minutes",               zh: "两分钟内能完成的小任务" },
  normalize_struggle:{ th: "ปลอบว่าติดตรงนี้เป็นเรื่องปกติของทุกคนแล้วให้ขั้นตอนเล็ก", en: "normalize the struggle, then give a small step", zh: "正常化困难再给小步骤" },
  encourage:         { th: "ให้กำลังใจเป็นหลัก ไม่กดดัน",                       en: "encouragement first, no pressure",              zh: "以鼓励为主不加压" },
  check_in:          { th: "ถามอาการ/ความเหนื่อยก่อนว่าพร้อมฝึกต่อไหม",          en: "check in on energy before continuing",          zh: "先关心状态再继续" },
};
function strategyLine(strategyId, modelText, lang) {
  const s = STRATEGY[strategyId];
  const line = s ? (by(s, lang) || s.en) : (strategyId || null);
  if (!line && !modelText) return null;
  return modelText ? `${line || ""} — ${modelText}` : line;
}

/* The pitch missed most often in this run (ties: the one missed first) and how many times.
   missedNotes is in play order, so missedNotes[0] is only "the first miss", not the weak spot. */
export function topMissed(missedNotes) {
  const count = {}; let top = null, n = 0;
  for (const x of missedNotes || []) { count[x] = (count[x] || 0) + 1; if (count[x] > n) { n = count[x]; top = x; } }
  return { note: top, n };
}
/* The numbers the teaching loop reads, from the run itself. Nothing invented: what the run did not
   measure stays null (pauses are not measured in Play Along; rhythm needs the report's own gate). */
export function runSignals(result, label) {
  const rp = (result && result.report) || null;
  const top = topMissed(result && result.missedNotes);
  const hard = rp && rp.hard ? (rp.hard.from === rp.hard.to ? `bar ${rp.hard.from}` : `bars ${rp.hard.from}-${rp.hard.to}`) : null;
  return {
    accuracy: result.acc,
    repeatedErrors: rp ? rp.repeat : top.n,                   // the most times ONE pitch was missed in this run
    repeatedErrorLabel: hard || (rp && rp.pitch && rp.pitch[0] ? rp.pitch[0].note : top.note) || label,
    pauses: null,
    rhythmScore: rp ? rp.rhythmScore : null,                  // share of hits within 0.14 s, null under 8 hits or on the microphone
    speedRatio: rp ? rp.tempo : null,                         // the speed button the run was played at
    weekAgoAccuracy: null,
  };
}

/* Fallback from REAL data: the same evidence and the same speed step as the result screen's
   "do this next" card (play-along-report pickNextAction / tempoAdvice), so two pieces of advice
   on one screen can never name different bars or different speeds. Without a report it still
   names the pitch missed most in this run, never just the first miss. */
export function buildSongFallback(lang, label, result) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const missed = result.missedNotes || [];
  const rp = result.report || null;
  const top = topMissed(missed).note;
  const ta = tempoAdvice(rp || { acc: result.acc, tempo: 1 });
  const x = ta ? speedLabel(ta.tempo) : "";
  const act = rp ? pickNextAction(rp, { lang }) : null;
  const specific = act && (act.kind === "bars" || act.kind === "hand" || act.kind === "note" || act.kind === "timing");
  if (!missed.length && !specific) {
    return {
      weakness: T("เล่นครบทุกโน้ตแล้ว เหลือแค่เพิ่มความมั่นใจและเสถียรภาพจังหวะ", "Every note hit — now build confidence and steadier timing", "全部弹对了 — 继续建立信心和稳定节奏"),
      steps: [
        ta && ta.dir === "up" ? T(`ลองทั้งเพลงที่ความเร็ว ${x}`, `Try the whole song at ${x} speed`, `用 ${x} 速度弹整首`) : T("เล่นอีกรอบ ตั้งเป้าให้ทุกโน้ตได้ Perfect", "Play it once more and aim for Perfect on every note", "再弹一遍，争取每个音都 Perfect"),
        T("ลองโหมดมือซ้ายเพิ่มความท้าทาย", "Try left-hand mode for a new challenge", "试试左手模式"),
      ],
      fallback: true,
    };
  }
  const weakness = specific ? act.why
    : T(`โน้ต "${top}" พลาดบ่อยที่สุด — พลาด ${missed.length} จาก ${result.total} โน้ต`, `"${top}" is the note you missed most — ${missed.length} of ${result.total} notes missed`, `“${top}” 错得最多 — ${result.total} 个音错了 ${missed.length} 个`);
  const first = specific ? act.title
    : T(`ซ้อมโน้ต "${top}" ช้า ๆ 3 ครั้ง ก่อนรวมทั้งท่อน`, `Slow-drill "${top}" 3 times, then join the whole phrase`, `慢速练 "${top}" 3 次，再连整段`);
  const then = ta && ta.dir === "down" ? T(`แล้วเล่นทั้งเพลงที่ความเร็ว ${x}`, `Then play the whole song at ${x} speed`, `然后用 ${x} 速度弹整首`)
    : ta ? T(`แล้วลองทั้งเพลงที่ความเร็ว ${x}`, `Then try the whole song at ${x} speed`, `然后试试用 ${x} 速度弹整首`)
    : T("แล้วเล่นทั้งเพลงอีกรอบที่ความเร็วเดิม", "Then play the whole song once more at the same speed", "然后用同样的速度再弹一遍整首");
  return { weakness, steps: [first, then], fallback: true };
}

/* The run's evidence for the external AI, appended to its message (plain data, like the student block):
   the hardest bars, the two hands, early / late, and the ONE speed it may name. */
export function evidenceBlock(result) {
  const rp = result && result.report;
  if (!rp) return "";
  const parts = [];
  if (rp.hard) parts.push(`hardest part: ${rp.hard.from === rp.hard.to ? "bar " + rp.hard.from : "bars " + rp.hard.from + "-" + rp.hard.to} (missed ${rp.hard.miss} of ${rp.hard.n} notes)`);
  if (rp.hands) parts.push(`right hand ${rp.hands.right.acc}%, left hand ${rp.hands.left.acc}%`);
  if (rp.pitch && rp.pitch[0]) parts.push(`most-missed note: ${rp.pitch[0].note} (${rp.pitch[0].miss} of ${rp.pitch[0].n})`);
  if (rp.confusions && rp.confusions[0]) parts.push(`pressed ${rp.confusions[0].pressed} instead of ${rp.confusions[0].due} ${rp.confusions[0].n} times`);
  if (rp.timing && (rp.timing.dir === "late" || rp.timing.dir === "early")) parts.push(`tends to play ${rp.timing.dir} by about ${Math.abs(rp.timing.medianMs)} ms`);
  if (rp.rhythmScore != null) parts.push(`${rp.rhythmScore}% of hits were on time`);
  const ta = tempoAdvice(rp);
  parts.push(`played at ${speedLabel(rp.tempo)} speed; the game's speed buttons are 0.5×, 0.75×, 1× and 1.25× only`);
  parts.push(ta ? `if you mention a speed, it must be ${speedLabel(ta.tempo)}` : "do not suggest another speed: this one fits");
  return `\n\n[Measured in this run: ${parts.join("; ")}. Use bar numbers, never clock times.]`;
}

/* Single entry point. All I/O injected:
   loopFn — optional override of tigamodel runTeachingLoopForPractice(stats)
            (headless tests pass the pure teaching-loop directly)
   askAi  — optional ({system, message}) => Promise<string> external copywriter
   Returns {weakness, steps, strategy?} — never throws; on total failure the
   caller still gets the real-data fallback so the card is never empty. */
export async function analyzeSongRun(lang, label, result, loopFn, askAi, profile) {
  // the code the model and the prompt tables are keyed by: th / zh / en. It was xl(lang, "en") for the others, which asks the CATALOG for the word "en" (Spanish answers "es"): the Spanish run indexed
  // the prompts by "es", sent the AI no system prompt and a message that began with the word "undefined", and gave the loop a language it does not know (it answers in Thai).
  const L3 = lang === "th" || lang === "zh" ? lang : "en";
  const buildSys = (stratLine) => ({
    th: `คุณคือ "ครู TiGA" ผู้เชี่ยวชาญสอนผู้เริ่มต้น ชมก่อนแล้วค่อยแนะนำ เจาะจงเสมอ ห้ามพูดกว้าง ๆ เช่น "ฝึกสม่ำเสมอ" ไม่แนะนำทฤษฎีขั้นสูง ตอบ JSON เท่านั้น {"weakness":"...","steps":["...","...","..."]} — weakness ไม่เกิน 15 คำ, steps 2-3 ข้อ ข้อละไม่เกิน 20 คำ${stratLine ? `\nกลยุทธ์ที่โมเดลสอนเลือก (ต้องทำตาม ห้ามขัด): ${stratLine}` : ""}`,
    zh: `你是"TiGA老师"，专教零基础学员。先表扬再建议，必须具体，禁止"多练习"这类空话，不提高阶乐理。只回JSON {"weakness":"...","steps":["...","...","..."]} — weakness≤15字，steps 2-3条每条≤20字${stratLine ? `\n模型已选教学策略（必须遵循）：${stratLine}` : ""}`,
    en: `You are "Teacher TiGA", specialized in absolute beginners. Praise before correcting. Always specific — never generic advice like "practice regularly". No advanced theory. Reply ONLY with JSON {"weakness":"...","steps":["...","...","..."]} — weakness ≤15 words, steps 2-3 items ≤20 words each.${stratLine ? `\nTeaching strategy chosen by the model (must follow): ${stratLine}` : ""}`,
  });
  const buildMsg = (stratLine) => {
    const missed = result.missedNotes || [];
    const okAll = result.hits === result.total && result.total > 0; // flawless run — validateTip's ≥4-char gate needs praise ≥4 chars
    const missedTxt = missed.length ? missed.slice(0, 20).join(", ") : (L3 === "th" ? "ไม่มีเลย — เล่นถูกทุกโน้ต ชมเป็นพิเศษ" : L3 === "zh" ? "无 — 全部弹对，特别表扬" : "none — every note was hit, praise specially");
    if (okAll && stratLine && /^(?:normalize_struggle|check_in)/i.test(stratLine)) stratLine = null; // wrong strategy for a flawless run
    let pastTxt = "";
    try {
      const struggles = (readMemory() && readMemory().struggles) || [];
      const past = label ? struggles.find(s => s.label === label || String(label).includes(s.label) || String(s.label).includes(label)) : null;
      if (past) pastTxt = L3 === "th" ? `\nจุดอ่อนเดิม: ${past.label} (${past.acc}%)` : L3 === "zh" ? `\n旧弱点：${past.label} (${past.acc}%)` : `\nPrior struggle: ${past.label} (${past.acc}%)`;
    } catch (e) {}
    return {
      th: `เพลง "${label}" ความแม่นยำ ${result.acc}% (ถูก ${result.hits}/${result.total}) โน้ตที่พลาด: ${missedTxt}${pastTxt}\nวิเคราะห์รูปแบบที่พลาด แล้วให้วิธีฝึกแก้ ตอบ JSON เท่านั้น`,
      zh: `歌曲"${label}"，准确率 ${result.acc}%（对 ${result.hits}/${result.total}）。错音：${missedTxt}${pastTxt}\n分析错误模式并给出练习方法，只回JSON`,
      en: `Song "${label}", accuracy ${result.acc}% (${result.hits}/${result.total} hit). Missed notes: ${missedTxt}.${pastTxt}\nAnalyze the miss pattern, give a fix. Reply JSON only.`,
    };
  };

  // ── 1) TIGA model first: teaching loop on the real run numbers ──
  let stratLine = null;
  try {
    let loop = null;
    if (typeof loopFn === "function") {
      loop = await Promise.resolve(loopFn(runSignals(result, label), { lang: L3 }));   // lang (owner plan 1.3): the strategy line must speak the app's language
    } else {
      const { runTeachingLoopForPractice } = await import("./tigamodel/web.js");
      loop = await Promise.resolve(runTeachingLoopForPractice(runSignals(result, label), { lang: L3 }));   // lang (owner plan 1.3): same — never fall back to Thai silently
    }
    if (loop && loop.response) {
      stratLine = strategyLine(loop.decision ? loop.decision.strategy_id : null, loop.response.text || "", L3);
    }
  } catch (e) { stratLine = null; }

  // ── 2) external AI renders the language — one attempt, strictly validated ──
  // (skipped entirely for guests — same silent bonus treatment as before, and
  // the injected askAi closure does its own auth gate anyway)
  if (askAi) {
    try {
      const sys = by(buildSys(stratLine), lang);   // th / en / zh: their own prompt; an extra language: the English prompt through its catalog (the catalogs hold all three prompts), so the analysis comes back in that language
      // StudentContext block (model layer spec §13): the SAME memory the
      // teaching loop and coach see now personalizes the external AI too —
      // appended to the message; empty for brand-new students (honest gap).
      const hub = tigaNow();
      const msg = by(buildMsg(stratLine), lang) + evidenceBlock(result) + (hub ? (hub.getStudentContextBlock() || "") : "");   // model lazy → empty block until loaded (same honest gap as a brand-new learner)
      // plan 3.2: content-addressed cache — the prompt bakes in label/acc/missed
      // notes, but tiny acc jitter (87% vs 88%) would bust the hash, so the key
      // quantizes acc to 5% buckets and keeps only the top-3 missed notes.
      // Distinct from the "play-along composition" exclusion in ai-cache.ts's
      // header: analysis of the SAME performance is deterministic advice, not a
      // fresh creative artifact.
      const txt = await withAiCache("songAnalysis", { label, accBucket: Math.round((result.acc || 0) / 5) * 5, missed: (result.missedNotes || []).slice(0, 3), ev: evidenceBlock(result), lang: lang || L3 }, 24 * 60 * 60 * 1000, () => askAi({ system: sys, message: msg }));
      const jm = typeof txt === "string" && txt.match(/\{[\s\S]*\}/);
      if (jm) {
        const obj = JSON.parse(jm[0]);
        obj.steps = Array.isArray(obj.steps) ? obj.steps.slice(0, 3) : [];
        delete obj.feature; // this card has no navigation feature — a stray key must not fail validation
        if (validateTip(obj, [])) {
          return { weakness: obj.weakness, steps: obj.steps, strategy: stratLine || null };
        }
      }
    } catch (e) { /* fall through to fallback */ }
  }
  // ── 3) fallback from real data (still specific, never generic) ──
  return buildSongFallback(lang, label, result);
}
