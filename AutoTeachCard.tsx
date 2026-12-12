/* ── AutoTeachCard.tsx — the Auto Teaching pop-up card (owner, 2026-12-12) ──
   "The UI / UX of the card in Auto Teaching mode is hard to understand. Please improve it so it looks simple and is easy
    to understand." The learners are 8 to 20. The card used to stack a header, a weakness line in coach language, a data
   chart, a "Did you know" block (a diagram, a concept, a why, a 30 s quiz button for gems, a streak counter, a source
   link), a numbered list of steps that were each a button, then "Details" and a second go button: six buttons and no
   single answer.

   Now it follows the Daily Mentor card's rule: on first sight it answers three questions in plain words, WHAT to
   practise (the tip's first step), HOW LONG (the decision unit's own minutes) and WHY (the learner's own number from
   learnerSignal()'s evidence, never one the model wrote; no number at all when there is none), with ONE big button that
   starts exactly that practice and a quiet "Not now". Everything else the card had is still there, folded under ONE
   disclosure ("More about this"): what the coach noticed, the learner's chart, every step (each still a way in), the
   "Did you know" fact with its diagram, the quiz (its rules and its reward untouched) and the source, and the way to the
   Daily Mentor page (the old "Details").

   Presentational only: no hooks, no storage, no network. App.tsx owns WHEN it shows (atipDelivery / isRestPoint), what it
   says (fetchAutoTeachTip → generateCoachTip), and every action (recordTipAction / logUsage / goToCoachStep / the quiz).
   Words: T(th, en, zh) through pickT, so the extra languages come from i18n-src/catalog.json. Arabic is right to left,
   but the chart and the diagram stay direction:ltr; text that comes from the model or a knowledge card (which may be
   English inside an Arabic card) takes dir="auto", so its full stop stays at its own end.

   After the review (same day): the card speaks for the DECISION (learnerSignal().nextAction, copied onto the tip as
   tip.decision by App.tsx on every path, the model's tip and both fallbacks). WHAT is the model's first step only when
   App.tsx found it is about that decision (tip.stepAgrees: it leads to the same song / lesson, or names the decision and
   leads nowhere else); otherwise the decision itself in plain words ("Practise "C Major"", "Let's practise Ear Training"),
   so the button (App.tsx atipGo) always starts what the card says. WHY names its subject and what was counted ("C Major:
   6 of 10 notes right", answers for the ear gym), and says today / yesterday by the calendar, not by 24-hour windows.
   Opening "More about this" no longer scrolls the card; the level donut (not about this practice) is left out, and the
   steps under it are the ones not already shown as WHAT. ── */
import TeachVisual from "./TeachVisual";
import { pickT, by } from "./lang-extra";

/* a model field that should be a string but might arrive as an object / array (React #31 guard, like App.tsx safeStr) */
function txt(v: any): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return v.map(txt).filter(Boolean).join(", ");
  if (typeof v === "object") { try { return Object.values(v).map(txt).filter(Boolean).join(", "); } catch (e) { return ""; } }
  return "";
}
const num = (v: any) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/* The hand and the speed a coach's step names ("with your left hand, slowly" -> { hand: "left", tempo: 0.75 }), for the song's ready screen
   (owner 2026-12-12 review: the card said "left hand, slowly" and the button opened Right hand at 1x). Only what the words say: nothing
   named, nothing changed; both hands named apart ("right hand, then left hand") is not a choice of one; a percentage counts only next to a
   speed word ("70% speed", not "until 80% accuracy"), rounded to the ready screen's own speeds (0.5 / 0.75 / 1 / 1.25). */
export function stepPlayWords(text: any): { hand: string | null; tempo: number | null } {
  const s = String(text || "").toLowerCase();
  if (!s) return { hand: null, tempo: null };
  const both = /both hands|two hands|hands together|ทั้งสองมือ|สองมือ|双手|两只手|両手|كلتا اليدين|باليدين|обеими руками|двумя руками|ambas manos|las dos manos|deux mains|beiden händen|beide hände|दोनों हाथ|양손/.test(s);
  const left = /left[- ]hand|มือซ้าย|左手|اليسرى|левой рук|mano izquierda|main gauche|linken hand|linke hand|बाएँ हाथ|बाएं हाथ|왼손/.test(s);
  const right = /right[- ]hand|มือขวา|右手|اليمنى|правой рук|mano derecha|main droite|rechten hand|rechte hand|दाएँ हाथ|दाएं हाथ|오른손/.test(s);
  const hand = both ? "both" : left && !right ? "left" : right && !left ? "right" : null;
  const SPEED = "speed|tempo|ความเร็ว|速度|سرعة|скорост|velocidad|vitesse|geschwindigkeit|गति|속도";
  const pm = s.match(new RegExp("(\\d{2,3})\\s*%\\s*(?:of\\s+)?(?:the\\s+)?(?:" + SPEED + ")")) || s.match(new RegExp("(?:" + SPEED + ")\\D{0,12}?(\\d{2,3})\\s*%"));
  let tempo: number | null = null;
  if (pm) { const p = +pm[1] / 100; if (p > 0.2 && p < 2) tempo = [0.5, 0.75, 1, 1.25].reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a)); }
  else if (/very slow|ช้ามาก|ช้า ๆ มาก|很慢|非常慢|とてもゆっくり|ببطء شديد|очень медленно|muy lento|très lentement|sehr langsam|बहुत धीरे|아주 천천히|매우 천천히/.test(s)) tempo = 0.5;
  else if (/\bslow|ช้า|慢|ゆっくり|ببطء|медленн|lento|lentement|langsam|धीरे|천천히/.test(s)) tempo = 0.75;
  return { hand, tempo };
}

/* Calendar days between `then` and `now` in the learner's own time zone: 0 = the same day, 1 = yesterday. null when unknown.
   (learnerSignal's ageDays is a rolling 24-hour count: at 9 am, last night's session is "0 days" old, and the card used to say "Today".) */
export function calendarDaysAgo(then: any, now: number): number | null {
  if (typeof then !== "number" || !Number.isFinite(then) || typeof now !== "number" || !Number.isFinite(now)) return null;
  const a = new Date(then), b = new Date(now);
  const d = Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  return d >= 0 ? d : null;
}

/* The three answers of the first sight, from the tip as App.tsx built it. tip.decision / decisionMinutes / decisionEvidence come from
   learnerSignal().nextAction, the same decision the Daily Mentor card shows; tip.stepAgrees says whether the model's first step is about it.
   Pure: exported for the check (`now` too, so the calendar-day rule can be pinned across midnight). */
export function atipFacts(tip: any, lang: string, skillLabel?: (skill: string) => string, now: number = Date.now()) {
  const T = (th: string, en: string, zh: string) => pickT(lang, th, en, zh);
  const steps: string[] = (Array.isArray(tip && tip.steps) ? tip.steps : []).map(txt).filter(Boolean);
  const weakness = txt(tip && tip.weakness);
  const d = tip && tip.decision && typeof tip.decision === "object" ? tip.decision : null;
  const ev = (tip && tip.decisionEvidence) || null;
  const sk = (d && d.kind === "skill") || (ev && ev.kind === "skill") ? txt(skillLabel ? skillLabel((d && d.skill) || (ev && ev.skill) || "") : "") : "";
  /* the subject of the decision, in words: a topic's label ("C Major") or a skill's name ("Ear Training") */
  const subj = (d && d.kind === "skill") || (ev && ev.kind === "skill") ? sk : (txt(ev && ev.label) || txt(d && d.label));
  /* WHAT: the model's first step when it is about the decision, else the decision itself (so the button starts what the card says) */
  let what = steps[0] || weakness, fromDecision = false;
  if (d && !(tip && tip.stepAgrees) && subj) {
    what = d.kind === "skill" ? T(`มาฝึก${subj}กัน`, `Let's practise ${subj}`, `来练练${subj}`) : T(`ฝึก "${subj}"`, `Practise "${subj}"`, `练“${subj}”`);
    fromDecision = true;
  }
  /* how long: the decision unit's minutes (5 / 10 / 15 by miss rate); with no decision, its smallest step */
  const mins = num(d && d.minutes) != null ? num(d.minutes) : num(tip && tip.decisionMinutes);
  const m = mins && mins > 0 ? Math.round(mins) : 5;
  const how = T(`ประมาณ ${m} นาที`, `about ${m} minutes`, `大约 ${m} 分钟`);
  /* why: only numbers that came from the learner's own records, with the thing they are about and what was counted */
  let why: string | null = null, measured = false;
  if (ev && ev.kind === "topic" && subj && num(ev.n) != null && num(ev.miss) != null && ev.n > 0) {
    const n = Math.round(ev.n), ok = Math.max(0, Math.round(ev.n - ev.miss));
    /* a play-along run, a drill and a reading round count NOTES; the ear gym counts ANSWERS (use-play-along / the ear gym's logActivity) */
    const answers = !!(d && d.feature === "ear_training");
    why = answers
      ? T(`${subj}: ตอบถูก ${ok} จาก ${n} ข้อ`, `${subj}: ${ok} of ${n} answers right`, `${subj}：${n} 道题答对了 ${ok} 道`)
      : T(`${subj}: เล่นถูก ${ok} จาก ${n} โน้ต`, `${subj}: ${ok} of ${n} notes right`, `${subj}：${n} 个音弹对了 ${ok} 个`);
    measured = true;
  } else if (ev && ev.kind === "struggle" && subj && num(ev.acc) != null) {
    const acc = Math.round(ev.acc), cd = calendarDaysAgo(ev.last, now);
    why = cd === 0 ? T(`${subj}: วันนี้เล่นถูก ${acc}%`, `${subj}: today you got ${acc}% right`, `${subj}：今天正确率 ${acc}%`)
      : cd === 1 ? T(`${subj}: เมื่อวานเล่นถูก ${acc}%`, `${subj}: yesterday you got ${acc}% right`, `${subj}：昨天正确率 ${acc}%`)
      : cd != null && cd <= 6 ? T(`${subj}: ไม่กี่วันก่อนเล่นถูก ${acc}%`, `${subj}: a few days ago you got ${acc}% right`, `${subj}：几天前正确率 ${acc}%`)
      : T(`${subj}: ครั้งล่าสุดเล่นถูก ${acc}%`, `${subj}: last time you got ${acc}% right`, `${subj}：上次正确率 ${acc}%`);
    measured = true;
  } else if (ev && ev.kind === "skill" && sk && num(ev.score) != null) {
    const sc = Math.round(ev.score);
    why = T(`คะแนน${sk}ของคุณตอนนี้ ${sc} จาก 100`, `Your ${sk} score is ${sc} out of 100`, `你的${sk}现在是 ${sc} 分（满分 100）`);
    measured = true;
  }
  /* no measured reason: the coach's own words, but only when they carry no number (a number the model wrote is not a
     measurement); a tip the app built from the records itself (fallback) may keep its numbers */
  if (!why && weakness && weakness !== what && (tip && tip.fallback || !/\d/.test(weakness))) why = weakness;
  const note = weakness && weakness !== what && weakness !== why ? weakness : "";
  /* the steps under the disclosure: the ones not already on the first sight */
  const rest = !fromDecision && steps[0] === what ? steps.slice(1) : steps;
  return { what, fromDecision, steps, rest, how, minutes: m, why, measured, note };
}

type Props = {
  tip: any; lang: string;
  skillLabel?: (skill: string) => string;
  quiz: any;                                  // App.tsx teachQuiz: { card, picked, correct, tleft } | null
  kstats: { streak?: number } | null;         // readKnowledgeStats()
  source: { institution?: string | null; url?: string | null } | null;   // cardSourceInfo(knowledge)
  onGo: () => void;                           // the big button: starts the decision the card names (App.tsx atipGo)
  onStep: (stepText: string) => void;         // a step under the disclosure (goToCoachStep)
  onLater: () => void;                        // "Not now" (and the backdrop, and Escape): dismiss
  onMentor: () => void;                       // the old "Details": the Daily Mentor page
  onMore?: () => void;                        // the disclosure was opened
  onQuiz: (card: any) => void;
  onAnswer: (i: number) => void;
};

export function AutoTeachCard({ tip, lang, skillLabel, quiz, kstats, source, onGo, onStep, onLater, onMentor, onMore, onQuiz, onAnswer }: Props) {
  const T = (th: string, en: string, zh: string) => pickT(lang, th, en, zh);
  const f = atipFacts(tip, lang, skillLabel);
  const k = tip && tip.knowledge ? tip.knowledge : null;
  const q = k && k.quiz ? k.quiz : null;
  const KC = by({
    th: { knowIt: "รู้ไว้ใช่ว่า", quiz: "ควิซ 30 วิ +5💎", ok: "ถูกต้อง! +5 Gems", no: "เกือบแล้ว! คำตอบคือ", streak: "สตรีคความรู้", days: "วัน", timeUp: "หมดเวลา!", source: "ที่มา" },
    en: { knowIt: "Did you know", quiz: "30s quiz +5💎", ok: "Correct! +5 gems", no: "Close! The answer is", streak: "Knowledge streak", days: "days", timeUp: "Time's up!", source: "Source" },
    zh: { knowIt: "你知道吗", quiz: "30秒问答 +5💎", ok: "答对了！+5 Gems", no: "就差一点！答案是", streak: "知识连续", days: "天", timeUp: "时间到！", source: "来源" },
  }, lang) || {};
  const tr3 = (o: any) => txt(by(o, lang)) || txt(o && o.th);
  const quizHere = !!(q && quiz && quiz.card && k && quiz.card.id === k.id);
  /* the learner's own chart, but not the level donut: "38% · Lv 3" right under this practice read as a score for it */
  const visual = tip && tip.visual && tip.visual.type && tip.visual.type !== "donut" ? tip.visual : null;
  const hasMore = !!(f.note || visual || f.rest.length || k);
  return (
    <div className="atpopup-card atip" role="dialog" aria-modal="true" aria-labelledby="atip-what" tabIndex={-1} data-decision={tip.decisionId || ""} onClick={e => e.stopPropagation()}>
      <div className="atip-hd" data-atip-who>
        <span className="atip-av" aria-hidden="true">🎹</span>
        <span className="atip-who">
          <b className="atip-name">{T("ครู TiGA", "Coach TiGA", "TiGA老师")}</b>
          <span className="atip-sub">{T("มีเคล็ดลับมาฝาก", "has a tip for you", "给你一个小建议")}</span>
        </span>
      </div>

      {/* WHAT (clamped to two lines; the whole step is under the disclosure). .atpopup-weak is the class the timing check reads. */}
      <div className="atpopup-weak atip-what" id="atip-what" data-atip-what data-from={f.fromDecision ? "decision" : "step"} dir={f.fromDecision ? undefined : "auto"} title={f.what}>{f.what}</div>
      <ul className="atip-facts">
        <li data-atip-how><span className="atip-ic" aria-hidden="true">⏱</span><span>{f.how}</span></li>
        {f.why && <li data-atip-why className={f.measured ? "atip-measured" : "atip-words"}><span className="atip-ic" aria-hidden="true">{f.measured ? "📊" : "💬"}</span><span className="atip-clamp" dir={f.measured ? undefined : "auto"}>{f.why}</span></li>}
      </ul>

      <div className="atip-btns">
        <button type="button" className="atpopup-ok atip-go" data-atip-go onClick={() => onGo()}>
          <span aria-hidden="true">▶</span> {T("เริ่มฝึกเลย", "Start practising", "开始练习")}
        </button>
        <button type="button" className="atpopup-x atip-later" data-atip-later onClick={onLater}>
          {T("ไว้ทีหลัง", "Not now", "下次再说")}
        </button>
      </div>

      {/* Opening it does not scroll the card: the card grows (up to the screen) from where it is, so who is talking, WHAT, WHY and the
          button stay where the learner was reading (it used to scroll the whole <details> into view and cut the button at the top). */}
      {hasMore && (
        <details className="atip-more" onToggle={e => {
          const det = e.currentTarget;
          /* open: WHAT shows its whole text in place (it is clamped to two lines on first sight and not repeated below) */
          try { const c = det.closest(".atip"); if (c) c.toggleAttribute("data-open", det.open); } catch (er) {}
          if (det.open) { try { onMore && onMore(); } catch (er) {} }
        }}>
          <summary className="atip-sum">
            <span>{T("ดูเพิ่มเติมเรื่องนี้", "More about this", "了解更多")}</span>
            <span className="atip-chev" aria-hidden="true">▾</span>
          </summary>
          <div className="atip-body">
            {f.note && (
              <div className="atip-sec">
                <div className="atip-lbl">{T("ครู TiGA สังเกตว่า", "Coach TiGA noticed", "TiGA老师注意到")}</div>
                <div className="atip-note" dir="auto">{f.note}</div>
              </div>
            )}
            {f.rest.length > 0 && (
              <div className="atip-sec">
                {/* the step already shown as WHAT is not repeated here */}
                <div className="atip-lbl">{f.fromDecision ? T("ทีละขั้น", "Step by step", "一步一步") : T("ขั้นต่อไป", "Next steps", "接下来")}</div>
                <ol className="atpopup-steps atip-steps">
                  {f.rest.map((s, i) => (
                    <li key={i}>
                      <button type="button" className="atpopup-step" data-atip-step onClick={() => onStep(s)}>
                        <span className="atpopup-step-tx" dir="auto">{s}</span>
                        <span className="atpopup-step-go" aria-hidden="true">➜</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {visual && (
              <div className="atip-visual" dir="ltr" data-atip-visual={visual.type}>
                <TeachVisual type={visual.type} data={visual.data} lang={lang} />
              </div>
            )}
            {k && (
              <div className="atip-fact" data-atip-fact>
                <div className="atip-fact-hd">
                  <b>💡 {KC.knowIt}</b>
                  {kstats && kstats.streak > 0 && <span>🔥 {KC.streak} {kstats.streak} {KC.days}</span>}
                </div>
                {k.diagram && <div className="atip-visual" dir="ltr"><TeachVisual type={k.diagram.type} data={k.diagram} lang={lang} /></div>}
                <div className="atip-concept" dir="auto">{tr3(k.concept)}</div>
                <div className="atip-why2" dir="auto">{tr3(k.why)}</div>
                {q && !quizHere && (
                  <button type="button" className="atip-quiz" data-atip-quiz onClick={() => onQuiz(k)}>🧠 {KC.quiz}</button>
                )}
                {q && quizHere && (
                  <div className="atip-q">
                    <div className="atip-q-hd">
                      <b dir="auto">{tr3(q.q)}</b>
                      {quiz.picked === null && <span className="atip-q-t">{quiz.tleft}s</span>}
                    </div>
                    <div className="atip-q-list">
                      {(q.choices || []).map((ch, i) => {
                        const revealed = quiz.picked !== null;
                        const cls = "atip-choice" + (revealed && i === q.correct ? " right" : revealed && quiz.picked === i ? " wrong" : "");
                        return (
                          <button key={i} type="button" className={cls} data-atip-choice disabled={revealed} onClick={() => onAnswer(i)}>
                            {String.fromCharCode(65 + i)}. {tr3(ch)}
                          </button>
                        );
                      })}
                    </div>
                    {quiz.picked !== null && (
                      <div className={"atip-q-res " + (quiz.correct ? "ok" : "no")} data-atip-result>
                        {quiz.picked === -1 ? KC.timeUp : quiz.correct ? KC.ok : `${KC.no} ${tr3(q.choices[q.correct])}`}
                      </div>
                    )}
                  </div>
                )}
                {source && source.institution && (
                  <a className="atip-src" data-atip-source href={source.url || undefined} target="_blank" rel="noreferrer noopener">📚 {KC.source}: {source.institution}</a>
                )}
              </div>
            )}
            <button type="button" className="atip-mentor" data-atip-mentor onClick={onMentor}>
              {T("ดูหน้า Daily Mentor", "Open Daily Mentor", "查看 Daily Mentor")} <span aria-hidden="true">➜</span>
            </button>
          </div>
        </details>
      )}
    </div>
  );
}

export default AutoTeachCard;
