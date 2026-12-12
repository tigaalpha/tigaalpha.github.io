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
   English inside an Arabic card) takes dir="auto", so its full stop stays at its own end. ── */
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

/* The three answers of the first sight, from the tip as App.tsx built it (decisionMinutes / decisionEvidence come from
   learnerSignal().nextAction, the same decision the Daily Mentor card shows). Pure: exported for the check. */
export function atipFacts(tip: any, lang: string, skillLabel?: (skill: string) => string) {
  const T = (th: string, en: string, zh: string) => pickT(lang, th, en, zh);
  const steps: string[] = (Array.isArray(tip && tip.steps) ? tip.steps : []).map(txt).filter(Boolean);
  const weakness = txt(tip && tip.weakness);
  const what = steps[0] || weakness;
  /* how long: the decision unit's minutes (5 / 10 / 15 by miss rate); with no decision, its smallest step */
  const mins = num(tip && tip.decisionMinutes);
  const m = mins && mins > 0 ? Math.round(mins) : 5;
  const how = T(`ประมาณ ${m} นาที`, `about ${m} minutes`, `大约 ${m} 分钟`);
  /* why: only numbers that came from the learner's own records */
  const ev = (tip && tip.decisionEvidence) || null;
  let why: string | null = null, measured = false;
  if (ev && ev.kind === "topic" && num(ev.n) != null && num(ev.miss) != null && ev.n > 0) {
    const n = Math.round(ev.n), ok = Math.max(0, Math.round(ev.n - ev.miss));
    why = T(`ที่ผ่านมาเล่นถูก ${ok} จาก ${n} ครั้ง`, `So far you got ${ok} of ${n} right`, `目前 ${n} 次里对了 ${ok} 次`);
    measured = true;
  } else if (ev && ev.kind === "struggle" && num(ev.acc) != null) {
    const acc = Math.round(ev.acc), d = num(ev.ageDays);
    why = d === 0 ? T(`วันนี้เล่นถูก ${acc}%`, `Today you got ${acc}% right`, `今天正确率 ${acc}%`)
      : d === 1 ? T(`เมื่อวานเล่นถูก ${acc}%`, `Yesterday you got ${acc}% right`, `昨天正确率 ${acc}%`)
      : d != null && d > 1 ? T(`${Math.round(d)} วันก่อนเล่นถูก ${acc}%`, `${Math.round(d)} days ago you got ${acc}% right`, `${Math.round(d)} 天前正确率 ${acc}%`)
      : T(`ครั้งล่าสุดเล่นถูก ${acc}%`, `Last time you got ${acc}% right`, `上次正确率 ${acc}%`);
    measured = true;
  } else if (ev && ev.kind === "skill" && num(ev.score) != null) {
    const sk = (skillLabel && ev.skill ? skillLabel(ev.skill) : "") || "";
    const sc = Math.round(ev.score);
    why = sk ? T(`คะแนน${sk}ของคุณตอนนี้ ${sc} จาก 100`, `Your ${sk} score is ${sc} out of 100`, `你的${sk}现在是 ${sc} 分（满分 100）`) : null;
    measured = !!why;
  }
  /* no measured reason: the coach's own words, but only when they carry no number (a number the model wrote is not a
     measurement); a tip the app built from the records itself (fallback) may keep its numbers */
  if (!why && weakness && weakness !== what && (tip && tip.fallback || !/\d/.test(weakness))) why = weakness;
  const note = weakness && weakness !== what && weakness !== why ? weakness : "";
  return { what, steps, how, minutes: m, why, measured, note };
}

type Props = {
  tip: any; lang: string;
  skillLabel?: (skill: string) => string;
  quiz: any;                                  // App.tsx teachQuiz: { card, picked, correct, tleft } | null
  kstats: { streak?: number } | null;         // readKnowledgeStats()
  source: { institution?: string | null; url?: string | null } | null;   // cardSourceInfo(knowledge)
  onGo: (stepText: string) => void;           // the big button and every step (goToCoachStep)
  onLater: () => void;                        // "Not now" (and the backdrop): dismiss
  onMentor: () => void;                       // the old "Details": the Daily Mentor page
  onMore?: () => void;                        // the disclosure was opened
  onQuiz: (card: any) => void;
  onAnswer: (i: number) => void;
};

export function AutoTeachCard({ tip, lang, skillLabel, quiz, kstats, source, onGo, onLater, onMentor, onMore, onQuiz, onAnswer }: Props) {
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
  const hasMore = !!(f.note || tip.visual || f.steps.length || k);
  return (
    <div className="atpopup-card atip" role="dialog" aria-modal="true" aria-labelledby="atip-what" data-decision={tip.decisionId || ""} onClick={e => e.stopPropagation()}>
      <div className="atip-hd" data-atip-who>
        <span className="atip-av" aria-hidden="true">🎹</span>
        <span className="atip-who">
          <b className="atip-name">{T("ครู TiGA", "Coach TiGA", "TiGA老师")}</b>
          <span className="atip-sub">{T("มีเคล็ดลับมาฝาก", "has a tip for you", "给你一个小建议")}</span>
        </span>
      </div>

      {/* WHAT (clamped to two lines; the whole step is under the disclosure). .atpopup-weak is the class the timing check reads. */}
      <div className="atpopup-weak atip-what" id="atip-what" data-atip-what dir="auto" title={f.what}>{f.what}</div>
      <ul className="atip-facts">
        <li data-atip-how><span className="atip-ic" aria-hidden="true">⏱</span><span>{f.how}</span></li>
        {f.why && <li data-atip-why className={f.measured ? "atip-measured" : "atip-words"}><span className="atip-ic" aria-hidden="true">{f.measured ? "📊" : "💬"}</span><span className="atip-clamp" dir={f.measured ? undefined : "auto"}>{f.why}</span></li>}
      </ul>

      <div className="atip-btns">
        <button type="button" className="atpopup-ok atip-go" data-atip-go onClick={() => onGo(f.what)}>
          <span aria-hidden="true">▶</span> {T("เริ่มฝึกเลย", "Start practising", "开始练习")}
        </button>
        <button type="button" className="atpopup-x atip-later" data-atip-later onClick={onLater}>
          {T("ไว้ทีหลัง", "Not now", "下次再说")}
        </button>
      </div>

      {hasMore && (
        <details className="atip-more" onToggle={e => { const d = e.currentTarget; if (d.open) { try { onMore && onMore(); } catch (er) {} try { d.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (er) {} } }}>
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
            {tip.visual && (
              <div className="atip-visual" dir="ltr" data-atip-visual>
                <TeachVisual type={tip.visual.type} data={tip.visual.data} lang={lang} />
              </div>
            )}
            {f.steps.length > 0 && (
              <div className="atip-sec">
                <div className="atip-lbl">{T("ทีละขั้น", "Step by step", "一步一步")}</div>
                <ol className="atpopup-steps atip-steps">
                  {f.steps.map((s, i) => (
                    <li key={i}>
                      <button type="button" className="atpopup-step" data-atip-step onClick={() => onGo(s)}>
                        <span className="atpopup-step-tx" dir="auto">{s}</span>
                        <span className="atpopup-step-go" aria-hidden="true">➜</span>
                      </button>
                    </li>
                  ))}
                </ol>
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
