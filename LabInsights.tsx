import React, { useState } from "react";
import {
  Target,
  Metronome,
  Brain,
  Headphones,
  Music2,
  BookOpen,
  Layers,
  Flame,
  Play,
  Lightbulb,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { by } from "./lang-extra";
import { readLab, saveLab, day } from "./path-lab";
import { labWords } from "./PathLab";
import { learningGuide, homeInsight } from "./path-guide";
import { guideWords } from "./path-guide-copy";
import { availableTrial } from "./LabSong";
import { journeyReport } from "./music-journey";
import { journeyWords } from "./journey-copy";
import "./lab-insights.css";
import { firstAttempts } from "./studio-guide";
import { studioWords } from "./studio-words";

const copy = {
  th: "อุ่นเครื่อง|ฝึกจังหวะ|ฝึกความจำ|บทเรียนใหม่|เล่นเพลง|เริ่มฝึกวันนี้|วันนี้เราฝึก|พัฒนาการของลูก|7 วัน|30 วัน|ช่วงนี้|ช่วงก่อน|ความแม่นยำ|จังหวะ|ความจำ|การฟัง|การประยุกต์|ทฤษฎี|เทคนิค|ข้อมูลยังไม่พอ|ลองฝึก|วันละ 5 นาที|รายละเอียด|ฝึกฟังเสียง|เกมดนตรี|สถิติรายบท",
  en: "Warm up|Rhythm practice|Recall practice|New lesson|Play a song|Start today’s practice|Today’s focus|Your child’s progress|7 days|30 days|Current|Previous|Accuracy|Rhythm|Memory|Listening|Application|Theory|Technique|Not enough data|Practise|5 min a day|Details|Ear training|Music game|Lesson stats",
  zh: "热身|节奏练习|记忆练习|新课|弹歌曲|开始今天的练习|今日重点|孩子的进步|7天|30天|本期|上期|准确度|节奏|记忆|听力|应用|乐理|技巧|数据不足|建议练习|每天5分钟|详情|听力训练|音乐游戏|课程统计",
  ja: "準備運動|リズム練習|暗譜練習|新しい課題|曲を弾く|今日の練習を始める|今日の重点|お子さまの成長|7日間|30日間|今回|前回|正確さ|リズム|記憶|聴音|応用|楽典|技術|データ不足|練習のおすすめ|1日5分|詳細|耳の練習|音楽ゲーム|課題別",
  ko: "준비 운동|리듬 연습|암보 연습|새 수업|곡 연주|오늘 연습 시작|오늘의 목표|아이의 성장|7일|30일|이번 기간|지난 기간|정확도|리듬|기억력|듣기|응용|이론|기술|데이터 부족|추천 연습|하루 5분|상세 내용|청음 훈련|음악 게임|수업 기록",
  de: "Aufwärmen|Rhythmus üben|Auswendig spielen|Neue Lektion|Lied spielen|Übung starten|Heute im Fokus|Fortschritte Ihres Kindes|7 Tage|30 Tage|Aktuell|Vorher|Genauigkeit|Rhythmus|Gedächtnis|Hören|Anwendung|Theorie|Technik|Zu wenig Daten|Übungstipp|5 Min. täglich|Details|Gehörbildung|Musikspiel|Lektionen",
  fr: "Échauffement|Rythme|Mémorisation|Nouvelle leçon|Jouer un morceau|Commencer la séance|Objectif du jour|Progrès de votre enfant|7 jours|30 jours|Période actuelle|Précédente|Précision|Rythme|Mémoire|Écoute|Application|Théorie|Technique|Données insuffisantes|À travailler|5 min par jour|Détails|Oreille musicale|Jeu musical|Par leçon",
  es: "Calentar|Practicar ritmo|Tocar de memoria|Nueva lección|Tocar una canción|Empezar la práctica|Objetivo de hoy|Progreso de tu hijo|7 días|30 días|Actual|Anterior|Precisión|Ritmo|Memoria|Escucha|Aplicación|Teoría|Técnica|Faltan datos|Practicar|5 min al día|Detalles|Entrenar el oído|Juego musical|Por lección",
  ru: "Разминка|Ритм|Игра наизусть|Новый урок|Сыграть песню|Начать занятие|Цель на сегодня|Прогресс ребёнка|7 дней|30 дней|Сейчас|Ранее|Точность|Ритм|Память|Слух|Применение|Теория|Техника|Мало данных|Тренировка|5 мин в день|Подробнее|Тренировка слуха|Музыкальная игра|По урокам",
  ar: "إحماء|تمرين الإيقاع|العزف من الذاكرة|درس جديد|عزف أغنية|ابدأ تدريب اليوم|تركيز اليوم|تقدّم طفلك|7 أيام|30 يومًا|الفترة الحالية|السابقة|الدقة|الإيقاع|الذاكرة|السمع|التطبيق|النظرية|التقنية|بيانات غير كافية|تمرين|5 دقائق يوميًا|التفاصيل|تدريب السمع|لعبة موسيقية|حسب الدرس",
  hi: "वार्म अप|ताल का अभ्यास|याद से बजाएँ|नया पाठ|गीत बजाएँ|आज का अभ्यास शुरू करें|आज का लक्ष्य|बच्चे की प्रगति|7 दिन|30 दिन|अभी|पिछला|सटीकता|ताल|याददाश्त|सुनना|प्रयोग|सिद्धांत|तकनीक|पर्याप्त डेटा नहीं|अभ्यास करें|रोज़ 5 मिनट|विवरण|श्रवण अभ्यास|संगीत खेल|पाठ के आँकड़े",
};
const icons = [Target, Metronome, Brain, Headphones, Music2, BookOpen, Layers];
const swatches = ["#fb9574", "#ffb43d", "#c2807b", "#78a9a4", "#c35236"];
const medals = ["", "🥉", "🥈", "🥇", "💎", "🏆"];
const percent = (n) => (n == null ? "—" : n + "%");
const pct = (n) => Number.isFinite(n) && n >= 0 && n <= 100;
const earRate = (v) =>
  typeof v === "boolean" ? Number(v) * 100 : pct(v) ? v : null;
const ratio = (r) =>
  r.ok + r.miss > 0 ? (100 * r.ok) / (r.ok + r.miss) : null;
function weakest(scores) {
  return scores.reduce(
    (best, v, i) => (pct(v) && (best < 0 || scores[best] > v) ? i : best),
    -1
  );
}

// Compare like-for-like UTC days with the same reset as the practice log.
// Each attempt contributes once per measured skill. Never fill absent axes with zeros.
export function insightPeriod(
  log,
  rounds,
  days,
  previous = false,
  now = Date.now()
) {
  const end = (Math.floor(now / day) + 1 - (previous ? days : 0)) * day;
  const inside = (t) => t >= end - days * day && t < end && t <= now;
  const skill = icons.map(() => [] as number[]);
  const add = (i, v) => {
    if (pct(v)) skill[i].push(v);
  };
  const songs = new Set<string>();
  let seconds = 0,
    count = 0;
  for (const r of Array.isArray(log) ? log : []) {
    if (!inside(r?.t)) continue;
    if (!r.skill && (r.k === "drill" || r.k === "game")) {
      count++;
      seconds += Number.isFinite(r.sec) ? Math.max(0, r.sec) : 0;
      if (r.k === "game" && r.ok > 0) songs.add(r.id);
      add(0, ratio(r));
    } else if (r.skill === "rhythm") add(1, ratio(r));
    else if (r.k === "ear" && r.id !== "ladder") add(3, ratio(r));
    else if (r.skill === "technique") add(6, ratio(r));
  }
  for (const r of Array.isArray(rounds) ? rounds : []) {
    if (!inside(r?.at)) continue;
    if (r.songId) songs.add(r.songId);
    count++;
    seconds += Number.isFinite(r.seconds) ? Math.max(0, r.seconds) : 0;
    add(0, r.notes);
    add(1, r.rhythm);
    if (r.memory && !r.assisted && !r.helped && !r.lights) add(2, r.score);
    add(3, earRate(r.ear));
    if (r.variant || r.transfer) add(4, r.score);
    add(5, earRate(r.theory));
    if (Number.isFinite(r.spread) && r.spread >= 0)
      add(6, r.spread <= 350 ? 100 : 0);
  }
  const scores = skill.map((list) =>
    list.length
      ? Math.round(list.reduce((s, n) => s + n, 0) / list.length)
      : null
  );
  return {
    scores,
    stats: [Math.round(seconds / 60), count, scores[0], scores[1], songs.size],
  };
}
const times = [5, 10, 15, 30];
export function insightMinutes(total, primary) {
  // Every task gets a full minute. Use largest remainders to keep the sum exact.
  const weights = [2, 2, 2, 3, 3];
  weights[primary] += 3;
  const quota = weights.map((n) => ((total - 5) * n) / 15);
  const minutes = quota.map((n) => 1 + Math.floor(n));
  const left = total - minutes.reduce((a, b) => a + b);
  const order = quota
    .map((q, i) => ({ i, f: q % 1 }))
    .sort((a, b) => b.f - a.f);
  for (const { i } of order.slice(0, left)) minutes[i]++;
  return minutes;
}
function Ring({ allocation, minutes, unit }) {
  let start = 0;
  return (
    <div className="li-ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {allocation.map((n, i) => {
          const size = (n / minutes) * 100;
          const offset = -start;
          start += size;
          return (
            <circle
              key={i}
              transform="rotate(-90 60 60)"
              cx="60"
              cy="60"
              r="52"
              pathLength="100"
              fill="none"
              stroke={swatches[i]}
              strokeWidth="14"
              strokeDasharray={`${size - 0.65} 100`}
              strokeDashoffset={offset}
            />
          );
        })}
      </svg>
      <b>
        {minutes}
        <small>{unit}</small>
      </b>
    </div>
  );
}
export function LabPlan({
  lang,
  owner,
  level = 1,
  onNavigate,
  topics,
  log = [],
}) {
  const w = labWords(lang),
    t = by(copy, lang).split("|");
  const data = readLab(owner);
  const [minutes, pick] = useState(() =>
    times.includes(data.minutes) ? data.minutes : 15
  );
  const now = Date.now();
  const gw = guideWords(lang);
  const [, refresh] = useState(0);
  const guide = learningGuide(topics, data, now, (id) =>
    availableTrial(id, level, data.rounds || [])
  );
  const first = guide.pick;
  const deferred = guide.cards.filter((c) => c.deferred);
  function postpone(id, undo = false) {
    const later = { ...data.later };
    if (undo) delete later[id];
    else later[id] = (Math.floor(now / day) + 1) * day;
    saveLab(owner, { later });
    refresh((n) => n + 1);
  }
  const undoButtons = deferred.map((c) => (
    <button key={c.id} type="button" onClick={() => postpone(c.id, true)}>
      ↶ {gw.undo} · {c.topic.title}
    </button>
  ));
  if (!first) return <div className="li-wrap guide-defer">{undoButtons}</div>;
  const other = guide.cards.filter(
    (c) => !c.deferred && c !== guide.byId.get(first.id)
  );
  const practice = !first.topic.read
    ? first.topic
    : other.find((c) => !c.topic.read)?.topic || first.topic;
  const next = (other.find((c) => !c.played) || other[0] || first).topic;
  const recent = insightPeriod(log, data.rounds, 7, false, now).scores;
  const baseline = insightPeriod(log, data.rounds, 30, false, now).scores;
  const skill = weakest(recent.map((v, i) => v ?? baseline[i]));
  const focus = skill < 0 ? 0 : [0, 1, 2, 1, 4, 3, 0][skill];
  const allocation = insightMinutes(minutes, focus);
  const tasks = [
    {
      label: gw[first.reason],
      icon: Flame,
      action: first.view === "play" ? "lab_start" : "lab_" + first.view,
      target: first.topic,
    },
    skill === 3
      ? { label: t[23], icon: Headphones, action: "ear_training", target: null }
      : { label: t[1], icon: Metronome, action: "lab_game", target: practice },
    { label: t[2], icon: Brain, action: "lab_memory", target: practice },
    {
      label: guide.byId.get(next.id)?.played ? w[27] : t[3],
      icon: BookOpen,
      action: "lab_topic",
      target: next,
    },
    { label: t[4], icon: Music2, action: "lab_song", target: practice },
  ];
  const go = (task) => onNavigate(task.action, task.target?.id);
  return (
    <section className="li-wrap li-plan">
      <div className="li-head">
        <h2>
          <Sparkles size={24} aria-hidden /> AI Daily Mentor
        </h2>
        <div>
          {t[6]} · {first.topic.title}
          {skill >= 0 ? " · " + t[12 + skill] : ""}
        </div>
      </div>
      <div className="li-presets" role="group" aria-label={w[11]}>
        {times.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={minutes === m}
            onClick={() => {
              pick(m);
              saveLab(owner, { minutes: m });
            }}
          >
            {m}
          </button>
        ))}
        <span>{w[12]}</span>
      </div>
      <div className="li-body">
        <Ring minutes={minutes} unit={w[12]} allocation={allocation} />
        <div className="li-list">
          {tasks.map((task, i) => (
            <button
              key={i}
              type="button"
              className="li-task labtask"
              data-highlight={i === focus}
              onClick={() => go(task)}
            >
              <span
                className="li-task-icon"
                style={{ "--li-col": swatches[i] } as React.CSSProperties}
              >
                <task.icon size={21} aria-hidden />
              </span>
              <span>
                {task.label}
                {task.target && <small>{task.target.title}</small>}
              </span>
              <span>
                {allocation[i]} {w[12]}
              </span>
              <ChevronRight size={16} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="li-go" onClick={() => go(tasks[0])}>
        <Play size={18} fill="currentColor" aria-hidden />
        {t[5]} · {tasks[0].label}
      </button>
      <div className="guide-defer">
        <button type="button" onClick={() => postpone(first.id)}>
          {gw.later} · {first.topic.title}
        </button>
        {undoButtons}
      </div>
    </section>
  );
}

// Data and the guide grid share a center. Draw a polygon only with all axes populated.
// Partial sets get spokes and a dot per measurement, with a dashed prior-period overlay.
function axis(i, length) {
  const angle = (Math.PI * 2 * i) / icons.length;
  return [150 + Math.sin(angle) * length, 120 - Math.cos(angle) * length];
}
function Radar({ current, previous, words }) {
  const guide = (length) =>
    icons.map((_, i) => axis(i, length).join(",")).join(" ");
  const shape = (values, prior) => {
    const full = values.every(pct);
    const points = values.map((v, i) => axis(i, v));
    return (
      <g
        stroke={prior ? "var(--muted)" : "var(--li-active)"}
        strokeDasharray={prior ? "4 4" : undefined}
        strokeWidth={prior ? 1.7 : 2}
      >
        {full && (
          <polygon
            points={points.map((p) => p.join(",")).join(" ")}
            fill={prior ? "none" : "var(--li-active)"}
            fillOpacity={0.17}
          />
        )}
        {points.map(([x, y], i) =>
          !pct(values[i]) ? null : (
            <g key={i}>
              {!full && <line x1="150" y1="120" x2={x} y2={y} />}
              <circle
                cx={x}
                cy={y}
                strokeDasharray="none"
                r={prior ? 5 : 3.7}
                fill={prior ? "none" : "var(--li-active)"}
                strokeWidth={prior ? 1.7 : 1}
              />
            </g>
          )
        )}
      </g>
    );
  };
  return (
    <div className="li-radar">
      <svg aria-hidden="true" viewBox="0 0 300 238">
        {[20, 40, 60, 80, 100].map((r) => (
          <polygon
            key={r}
            fill="none"
            points={guide(r)}
            stroke="var(--li-grid)"
          />
        ))}
        {icons.map((Icon, i) => {
          const [x, y] = axis(i, 100),
            [u, v] = axis(i, 116);
          return (
            <g key={i}>
              <line x1={150} y1={120} x2={x} y2={y} stroke="var(--li-grid)" />
              <Icon x={u - 10} y={v - 10} size={20} color="var(--clay-ink)" />
            </g>
          );
        })}
        {shape(current, false)}
        {shape(previous, true)}
      </svg>
      <div className="li-legend">
        <span>{words[10]}</span>
        <span>{words[11]}</span>
      </div>
    </div>
  );
}
export function LabReport({ lang, log = [], owner, topics, onPractice=null, actionTitle=null }) {
  const w = labWords(lang),
    t = by(copy, lang).split("|"),
    data = readLab(owner);
  const [days, setDays] = useState(7);
  const now = Date.now();
  const current = insightPeriod(log, data.rounds, days, false, now);
  const previous = insightPeriod(log, data.rounds, days, true, now);
  const games = journeyReport(data.rounds, days, now);
  const q = journeyWords(lang);
  const played = topics.filter((t) => data[t.id]?.at);
  const guide = learningGuide(topics, data, now);
  const weak = guide.pick?.topic;
  const counts=firstAttempts(data.rounds,days,now);
  const family = homeInsight(data, topics, days, now);
  const gw = guideWords(lang);
  const skill = weakest(current.scores);
  const stat = (v, i) => ([2, 3].includes(i) ? percent(v) : v);
  const recommendation =
    skill < 0 ? t[19] : [t[0], t[1], t[2], t[23], t[4], w[27], w[21]][skill];
  return (
    <section className="li-wrap li-report">
      <h2>{t[7]}</h2>
      <div className="li-range">
        {[7, 30].map((d, i) => (
          <button
            key={d}
            type="button"
            aria-pressed={days === d}
            onClick={() => setDays(d)}
          >
            {t[i + 8]}
          </button>
        ))}
      </div>
      <div className="guide-family" aria-live="polite">
        {family ? (
          <>
            <h3>
              {family.topic.title} · {gw[family.state]}
            </h3>
            <div className="guide-stats">
              {(
                [
                  ["notes", w[14]],
                  ["rhythm", w[13]],
                ] as const
              ).map(([key, title]) => (
                <span key={key}>
                  {title}{" "}
                  <bdi>
                    {family.prior && <>{percent(family.prior[key])} → </>}
                    <b>{percent(family.last[key])}</b>
                  </bdi>
                </span>
              ))}
            </div>
            <small>
              {family.prior ? gw.compare : gw.noPair}
              {family.last.bpm ? " · " + family.last.bpm + " BPM" : ""}
            </small>
            <p>
              <b>{gw.home}</b> · {gw[family.issue] || gw.notes}
            </p>
          </>
        ) : (
          <p>
            {w[27]} · {t[19]}
          </p>
        )}
      </div>
      <div className="guide-family">
        <b>{studioWords(lang)[20]} · {counts.count}</b>
        <p>{gw.guided} {counts.guided} · {gw.recall} {counts.memory} · {gw.applied} {counts.applied}/{counts.transfer}</p>
        {onPractice&&<button className="st-primary" onClick={()=>onPractice(guide.pick)}>▶ {actionTitle||weak?.title||gw.intro}</button>}
      </div>
      <Radar current={current.scores} previous={previous.scores} words={t} />
      <div className="li-list">
        {icons.map((Icon, i) => {
          const value = current.scores[i];
          if (i >= 4 && value == null && previous.scores[i] == null)
            return null;
          return (
            <div key={i} className="li-metric">
              <Icon size={19} aria-hidden />
              <span>{t[12 + i]}</span>
              <span className="li-meter" aria-hidden>
                {value != null && <i style={{ width: value + "%" }} />}
              </span>
              <strong>{percent(value)}</strong>
            </div>
          );
        })}
      </div>
      <div className="li-tip">
        <Lightbulb aria-hidden size={24} />
        <span>
          {skill < 0 ? t[19] : [t[20], recommendation, t[21]].join(" · ")}
        </span>
      </div>
      <details>
        <summary>{t[22]}</summary>
        <table>
          <thead>
            <tr>
              <th>{days === 7 ? t[8] : t[9]}</th>
              <th>{t[11]}</th>
              <th>{t[10]}</th>
            </tr>
          </thead>
          <tbody>
            {icons.map((_, i) => (
              <tr key={i}>
                <th>{t[i + 12]}</th>
                <td>{percent(previous.scores[i])}</td>
                <td>{percent(current.scores[i])}</td>
              </tr>
            ))}
            {[18, 19, 14, 13, 20].map((k, i) => (
              <tr key={k}>
                <th>{w[k]}</th>
                <td>{stat(previous.stats[i], i)}</td>
                <td>{stat(current.stats[i], i)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <small>— {t[19]}</small>
      </details>
      {games.worlds.length > 0 && (
        <details className="li-games">
          <summary>
            {q[32]} · {q[34]} {games.total}
          </summary>
          <p>
            {q[18]} ×{games.best} · {w[14]} · {q[17]}
          </p>
          <table>
            <thead>
              <tr>
                <th>{q[32]}</th>
                <th>{t[11]}</th>
                <th>{t[10]}</th>
                <th>{q[34]}</th>
              </tr>
            </thead>
            <tbody>
              {[
                ...games.worlds,
                { ...games.external, name: q[31] + " · MIDI / Mic" },
                { ...games.songs, name: q[20] },
              ].map((row) => (
                <tr key={row.name}>
                  <th>{row.name}</th>
                  <td>{percent(row.before)}</td>
                  <td>{percent(row.current)}</td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <small>— {q[39]}</small>
        </details>
      )}
      {played.length > 0 && (
        <details>
          <summary>
            {t[25]} · {played.filter((t) => data[t.id]?.rank).length}/
            {topics.length}
          </summary>
          {played.map((topic) => {
            const r = data[topic.id];
            return (
              <p key={topic.id}>
                <b>
                  {medals[r.rank]} {topic.title}
                </b>
                <br />
                {w[14]} {percent(r.notes)} · {w[13]} {percent(r.rhythm)} ·{" "}
                {w[2]} {percent(earRate(r.ear))} · {w[4]}{" "}
                {r.memory ? percent(r.score) : "—"}
              </p>
            );
          })}
          {weak && (
            <p>
              {w[25]} · {weak.title}{" "}
              {data[weak.id]?.bpm && " · " + data[weak.id].bpm + " BPM"}
            </p>
          )}
        </details>
      )}
    </section>
  );
}
