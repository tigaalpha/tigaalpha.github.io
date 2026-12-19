/* ── MentorCard.tsx — the Daily Mentor's ONE card (round 2, spec §3; the top of CoachPage in App.tsx) ──
   One card, one answer, one button. Which of the seven states it is in comes from mentorView() (mentor-day.ts, pure);
   this file only draws the words and wires the buttons.

     done      "Done for today ✓" · "{topic}: {ok} of {n} right today." · "Before: …" (only with 8+ tries on each side, never
               for a drill) · for a scale: "C Major, right hand: {f} of 15 first try, lights off." and "Still there after {d}
               days." when that round earned ☀️ · "Next time: …" (a scale only)            [🎵 Play a song]
     skipped   "Skipped for today — come back tomorrow"                                   [Show today's focus again] (un-skips)
     mission   the live decision, exactly as before: "Today's focus" · title · minutes · why · the measured before/after line
                                                                                          [🎹 Practice now] [Skip today]
     keep      "Keep it" · "C Major · right hand" · "15 notes · lights off · you played it from memory 2 days ago"
                                                                                          [▶ Play it from memory] [Skip today]
     path      "Next on your path" · "G Major · right hand" · "15 notes" (" · lights off" for a continue step)
                                                                                          [▶ Start] [Skip today]
     little    "Not enough practice yet" (unchanged)                                      [🎵 Go play a song]   data-coach-go="songs"
     new       the same words                                                             [🎹 Start the first lesson] data-coach-go="first"

   ONE mentor loop: the mission button goes where the Auto Teaching pop-up's button goes for the same decision (decisionGo(),
   which App.tsx atipGo uses too), with the same minutes. "keep" and "path" are the card's own fallbacks when the loop has no
   answer; they start a scale step through onNavigate("scale_step", step) and never reach the pop-up or the chat.
   No chest, no streak words, no AI call. Every string reaches JSX as a string (React #31): the caller hands in labels already
   made text, and the words go through pickT (th / en / zh) and the catalog (the other languages). Hooks are unconditional. */
import { useEffect, useState } from "react";
import { pickT } from "./lang-extra";
import { logUsage } from "./shared-infra";
import { track } from "./analytics";
import { TOPIC_MIN_N } from "./learner-signal";
import { scaleNext, scaleRewardOffer } from "./scale-progress";
import { readScaleMap, readScaleLast, scaleName } from "./scale-progress-store";
import { mentorView, decisionGo, readMentorDay, saveMentorDay, skippedToday, skipToday, unskipToday, SCALE_ROUND_NOTES } from "./mentor-day";

type Props = {
  lang: string;
  act: any;                                   // learnerSignal().nextAction (the live decision), or null
  actTitle: string | null;                    // its title, already text
  actWhy: string | null;                      // its reason with the real numbers, already text (actWhyText in App.tsx)
  proof: { good: boolean; text: string } | null;   // the measured before/after line of the last advice, already text
  log: any[];                                 // the activity log (tg_act_log)
  labelOf: (e: any) => string;                // actTopicLabel(e, lang)
  skillLabel: (skill: string) => string;      // tr(SKILL_LABELS[skill], lang)
  onNavigate: (key: string, arg?: any) => void;
  onGoStep: (text: string, feature: string, opts?: any) => void;
};

const BOX = { marginBottom: 14, padding: 18, borderRadius: 22, border: "1px solid var(--rim)", background: "var(--glass)", boxShadow: "var(--sh2)" };
const KICKER = { fontSize: 13, color: "var(--muted)", marginBottom: 4 };
const TITLE = { fontSize: 17, color: "var(--text)", fontWeight: 700, lineHeight: 1.4 };
const LINE = { fontSize: 12.5, color: "var(--text2)", marginTop: 6, lineHeight: 1.7 };
const QUIET = { fontSize: 12, color: "var(--muted)", marginTop: 4, lineHeight: 1.6 };

import { coachingStep } from "./learning-feedback";

export function MentorCard({ lang, act, actTitle, actWhy, proof, log, labelOf, skillLabel, onNavigate, onGoStep }: Props) {
  const T = (th: string, en: string, zh: string) => pickT(lang, th, en, zh);
  const [, setTick] = useState(0);   // bumped after Skip / Show again write localStorage
  const now = Date.now();
  const rows = Array.isArray(log) ? log : [];
  let scaleMap: any = {}, scaleLast: any = null;
  try { scaleMap = readScaleMap(); scaleLast = readScaleLast(); } catch (e) { scaleMap = {}; scaleLast = null; }
  const view = mentorView({ now, stored: readMentorDay(), act, skipped: skippedToday(), scaleMap, scaleLast, log: rows, labelOf });
  const { state, mission, progress, write, step } = view;

  /* the baseline is written when a mission is shown (and replaced when the live decision changes before Done); the day's
     doneAt is written once, the first time the card sees the mission finished */
  const writeKey = write ? write.d + "|" + write.id + "|" + (write.doneAt ? "done" : "base") : "";
  useEffect(() => {
    if (!write) return;
    const saved = saveMentorDay(write);
    if (saved && write.doneAt) {
      try { logUsage("mentor", "done:" + write.kind); } catch (e) {}
      try { track("mentor_done", { kind: write.kind }); } catch (e) {}
    }
  }, [writeKey]);
  useEffect(() => { try { logUsage("mentor", "show:" + state); } catch (e) {} }, [state]);

  const go = (name: string, f: () => void) => { try { logUsage("mentor", "go:" + name); } catch (e) {} f(); };
  const skip = () => { skipToday(); setTick(t => t + 1); };
  const unskip = () => { unskipToday(); try { logUsage("mentor", "unskip"); } catch (e) {} setTick(t => t + 1); };
  /* the one route of a decision (the pop-up's button takes the same one: App.tsx atipGo) */
  const startDecision = () => {
    if (!act) return;
    const g = decisionGo(act);
    if (g.step) onGoStep(g.step, g.feature, { tab: g.tab, nextLesson: g.nextLesson });
    else onNavigate(g.feature, g.tab);
    try { logUsage("nav", "coach-action"); } catch (e) {}   // the row the admin dashboard has always counted for this button
  };

  const handWord = (h: any) => (h === "left" ? T("มือซ้าย", "left hand", "左手") : T("มือขวา", "right hand", "右手"));
  const lightsOff = T("ปิดไฟ", "lights off", "关灯");
  const cellName = (c: any) => { try { return scaleName(c.typeId, c.keyId, lang); } catch (e) { return String((c && c.keyId) || ""); } };
  const cellTitle = (c: any) => cellName(c) + " · " + handWord(c.hand);
  const N = SCALE_ROUND_NOTES;
  const missionTitle = (m: any): string => {
    try {
      if (m.kind === "skill") return String(skillLabel(m.label) || m.label);
      if (m.kind === "topic" && m.k && m.eid != null) return String(labelOf({ k: m.k, id: m.eid }) || m.label);
    } catch (e) {}
    return String(m.label || "");
  };
  const reward = (s: any): number => { try { return s ? scaleRewardOffer(scaleMap, { typeId: s.typeId, keyId: s.keyId, hand: s.hand, guide: s.guide }, now).amount : 0; } catch (e) { return 0; } };
  const skipBtn = <button className="songbtn ghost" data-mentor-skip onClick={skip}>{T("ข้ามวันนี้", "Skip today", "今天跳过")}</button>;

  let body = null;
  if (state === "done" && mission) {
    const isScale = mission.kind === "check" || mission.kind === "path";
    const L: any = progress.last;
    let lines: string[] = [];
    let next: string | null = null;
    const keptLine = (gd: number) => (gd === 1
      ? T("ผ่านไป 1 วันก็ยังจำได้", "Still there after 1 day.", "过了1天依然记得。")
      : T(`ผ่านไป ${gd} วันก็ยังจำได้`, `Still there after ${gd} days.`, `过了${gd}天依然记得。`));
    if (isScale && mission.cell) {
      if (L) {
        const nm = cellName(mission.cell), hd = handWord(mission.cell.hand);
        lines.push(L.guide === "off"
          ? T(`${nm} ${hd}: ปิดไฟเล่นถูกตั้งแต่ครั้งแรก ${progress.ok} จาก ${progress.n} โน้ต`, `${nm}, ${hd}: ${progress.ok} of ${progress.n} first try, lights off.`, `${nm}，${hd}：关灯弹，${progress.n}个音中${progress.ok}个一次弹对。`)
          : T(`${nm} ${hd}: เปิดไฟเล่นถูกตั้งแต่ครั้งแรก ${progress.ok} จาก ${progress.n} โน้ต`, `${nm}, ${hd}: ${progress.ok} of ${progress.n} first try, with the lights.`, `${nm}，${hd}：开灯弹，${progress.n}个音中${progress.ok}个一次弹对。`));
        const gd = Math.floor(Number(L.gapDays) || 0);
        if (L.event === "kept" && gd >= 1) lines.push(keptLine(gd));
      } else {
        // a finished scale step whose round is not the last one any more (another scale was played since, or it is on another
        // device): its name, and for a check the gap the marks map recorded; never an invented count
        lines.push(cellTitle(mission.cell));
        const kd = Math.floor(Number(progress.keptDays) || 0);
        if (kd >= 1) lines.push(keptLine(kd));
      }
      let nx: any = null;
      try { nx = scaleNext(scaleMap, now); } catch (e) { nx = null; }
      const sameAsDone = nx && nx.typeId === mission.cell.typeId && nx.keyId === mission.cell.keyId && nx.hand === mission.cell.hand && !!L && nx.guide === L.guide;
      if (nx && !sameAsDone) {
        const what = cellTitle(nx) + (nx.guide === "off" ? " · " + lightsOff : "");
        next = T(`ครั้งหน้า: ${what}`, `Next time: ${what}.`, `下次：${what}。`);
      }
    } else {
      const title = missionTitle(mission);
      lines.push(T(`${title}: วันนี้ถูก ${progress.ok} จาก ${progress.n}`, `${title}: ${progress.ok} of ${progress.n} right today.`, `${title}：今天${progress.n}次中对了${progress.ok}次。`));
      if (progress.before) lines.push(T(`ก่อนหน้านี้: ถูก ${progress.before.ok} จาก ${progress.before.n}`, `Before: ${progress.before.ok} of ${progress.before.n}.`, `之前：${progress.before.n}次中对了${progress.before.ok}次。`));
    }
    body = (
      <>
        <div style={TITLE} data-mentor-title>{T("วันนี้เสร็จแล้ว ✓", "Done for today ✓", "今天完成了 ✓")}</div>
        {lines.map((l, i) => <div key={i} style={i === 0 ? LINE : QUIET}>{l}</div>)}
        {next && <div style={QUIET}>{next}</div>}
        <button className="songbtn go" data-mentor-go="done" style={{ marginTop: 12, width: "100%" }} onClick={() => go("done", () => onNavigate("play_along"))}>
          🎵 {T("เล่นเพลงกัน", "Play a song", "弹首曲子")}
        </button>
      </>
    );
  } else if (state === "skipped") {
    body = (
      <>
        <div style={{ fontSize: 13, color: "var(--text)", fontWeight: 600 }}>
          {T("ข้ามวันนี้แล้ว — พรุ่งนี้มาดูใหม่ได้เลย", "Skipped for today — come back tomorrow", "今天已跳过——明天再来看看")}
        </div>
        <button className="songbtn ghost" data-mentor-unskip style={{ marginTop: 10 }} onClick={unskip}>
          {T("ดูคำแนะนำวันนี้อยู่ดี", "Show today's focus again", "重新显示今日建议")}
        </button>
      </>
    );
  } else if (state === "mission" && act) {
    const stepKey = coachingStep(act, rows, now);
    const drill = stepKey && {
      pulse: T("ตบจังหวะ 4 ครั้ง แล้วเล่นช้าลงหนึ่งรอบก่อนเพิ่มความเร็ว","Clap four beats. Play one slow round before speeding up.","先拍四拍，再慢练一遍，然后提速。"),
      isolate: T("แยกจุดที่พลาด ฝึกช้า ๆ ให้ถูก 2 ครั้ง แล้วลองทั้งช่วง","Isolate the tricky part. Get it right twice slowly, then try the whole phrase.","先慢练难点，连续弹对两次再练整句。"),
      recall: T("ลองทำจากความจำก่อน 1 รอบ แล้วเปิดคำใบ้เฉพาะจุดที่ติด","Try once from memory. Use hints only where you get stuck.","先凭记忆练一次，只在卡住时看提示。"),
      transfer: T("สองรอบล่าสุดถูกทั้งหมด ลองอีกครั้งโดยไม่ดูคำใบ้","Two clean rounds. Try once without hints.","最近两轮全对。试试不看提示。"),
      repeat: T("ทำซ้ำ 2 รอบ รักษาความเร็วเดิมแล้วเทียบจำนวนครั้งที่พลาด","Try two rounds at the same pace and compare mistakes.","保持速度练两轮，比较错误次数。"),
    }[stepKey];
    body = (
      <>
        <div style={KICKER}>{T("วันนี้ควรฝึก", "Today's focus", "今日重点")}</div>
        <div style={TITLE} data-mentor-title>{actTitle}</div>
        <div style={LINE}>
          <b style={{ color: "var(--clay-ink)" }}>{act.minutes} {T("นาที", "min", "分钟")}</b>
          {" · "}
          {/* the reason always has its evidence (UX rule 4 of plan 18): no number, no line */}
          {actWhy}
          {drill && <div data-drill={stepKey} style={LINE}>{drill}</div>}
        </div>
        {/* the measured before/after of the last advice (plan 18 §P4): one line, only when it was really measured */}
        {proof && (
          <div style={{ fontSize: 12, color: proof.good ? "var(--clay-ink)" : "#ff5252", marginTop: 6 }}>▸ {proof.text}</div>
        )}
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="songbtn go" data-mentor-go="mission" style={{ flex: 1 }} onClick={() => go("mission", startDecision)}>
            🎹 {T("ฝึกเลย", "Practice now", "立即练习")}
          </button>
          {skipBtn}
        </div>
      </>
    );
  } else if ((state === "keep" || state === "path") && step) {
    const gd = Math.floor(Number(step.gapDays) || 0);
    const amt = reward(step);
    const detail = state === "keep"
      ? (gd === 1
        ? T(`${N} โน้ต · ปิดไฟ · คุณเล่นได้จากความจำเมื่อวาน`, `${N} notes · lights off · you played it from memory yesterday`, `${N}个音 · 关灯 · 你昨天凭记忆弹过`)
        : T(`${N} โน้ต · ปิดไฟ · คุณเล่นได้จากความจำเมื่อ ${gd} วันก่อน`, `${N} notes · lights off · you played it from memory ${gd} days ago`, `${N}个音 · 关灯 · 你${gd}天前凭记忆弹过`))
      : step.guide === "off"
        ? T(`${N} โน้ต · ปิดไฟ`, `${N} notes · lights off`, `${N}个音 · 关灯`)
        : T(`${N} โน้ต`, `${N} notes`, `${N}个音`);
    body = (
      <>
        <div style={KICKER}>{state === "keep" ? T("ทบทวนให้ยังจำได้", "Keep it", "温习一下") : T("ก้าวต่อไปบนเส้นทางของคุณ", "Next on your path", "你的下一步")}</div>
        <div style={TITLE} data-mentor-title>{cellTitle(step)}</div>
        <div style={LINE}>{detail}</div>
        {/* the once-ever first-time reward of the mark this round can earn (owner decision 1, 2026-12-11), shown before the effort; 0 = no line */}
        {amt > 0 && <div style={QUIET} data-mentor-reward>{T(`+${amt} 🪙 ในครั้งแรก`, `+${amt} 🪙 the first time`, `第一次 +${amt} 🪙`)}</div>}
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="songbtn go" data-mentor-go={state} style={{ flex: 1 }} onClick={() => go(state, () => onNavigate("scale_step", step))}>
            ▶ {state === "keep" ? T("เล่นจากความจำ", "Play it from memory", "凭记忆弹") : T("เริ่ม", "Start", "开始")}
          </button>
          {skipBtn}
        </div>
      </>
    );
  } else {
    body = (
      <>
        <div style={{ fontSize: 14, color: "var(--text)", fontWeight: 700, marginBottom: 4 }}>
          {T("ยังซ้อมไม่พอให้บอกได้", "Not enough practice yet", "练习还不够，暂时无法判断")}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--text2)", lineHeight: 1.7 }}>
          {/* the number is the decision unit's own minimum (TOPIC_MIN_N tries on one thing), not a guess: the card used to say "2 more rounds" */}
          {T(`เล่นบทเรียนหรือเพลงเดียวกันให้ได้อย่างน้อย ${TOPIC_MIN_N} โน้ต แล้วกลับมาดู — ครูจะบอกได้ตรง ๆ ว่าให้ฝึกอะไร เพราะอะไร`,
            `Play at least ${TOPIC_MIN_N} notes of one lesson or song, then come back — the tutor will tell you exactly what to practise, and why.`,
            `同一课或同一首曲子至少弹 ${TOPIC_MIN_N} 个音后回来——老师会明确告诉你该练什么、为什么。`)}
        </div>
        {/* ONE button. A brand-new learner (nothing in the activity log) is taken into the first lesson of the Pathway (card 01);
            a learner who has played but not enough for a verdict goes on to the songs, as before. */}
        {state === "little" ? (
          <button className="songbtn go" data-coach-go="songs" style={{ marginTop: 12, width: "100%" }} onClick={() => go("little", () => onNavigate("play_along"))}>
            🎵 {T("ไปเล่นเพลง", "Go play a song", "去弹首曲子")}
          </button>
        ) : (
          <button className="songbtn go" data-coach-go="first" style={{ marginTop: 12, width: "100%" }} onClick={() => go("new", () => onNavigate("first_lesson"))}>
            🎹 {T("เริ่มบทเรียนแรก", "Start the first lesson", "开始第一课")}
          </button>
        )}
      </>
    );
  }

  return (
    <div style={BOX} data-mentor-card data-mentor-state={state}>
      {body}
    </div>
  );
}

export default MentorCard;
