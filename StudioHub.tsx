import React, { useState, useRef, useMemo, useEffect } from "react";
import {
  ChevronDown,
  ChevronRight,
  Play,
  Timer,
  Music2,
  Check,
  LockKeyhole,
  ArrowRight,
  CalendarDays,
  CalendarCheck,
  AudioLines,
  Piano,
  Target,
  ChartNoAxesCombined,
  Headphones,
  BookOpen,
  Music,
  Users,
  Medal,
  Hand,
  Star,
  GraduationCap,
  ScrollText,
  Trophy,
  ListMusic,
  ClipboardList,
  Pause,
} from "lucide-react";
import { readLab } from "./path-lab";
import { PathLab, labWords } from "./PathLab";
import { LabReport } from "./LabInsights";
import { guideWords } from "./path-guide-copy";
import { studioWords } from "./studio-words";
import { learningGuide } from "./path-guide";
import { availableTrial } from "./LabSong";
import {
  activeMs,
  studioGroups,
  studioMinutes,
  studioReviews,
  sessionPlan,
  firstAttempts,
  localAgenda,
} from "./studio-guide";
import { pickT } from "./lang-extra";
import { L, tr } from "./i18n";
import "./studio.css";

const clock = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const icons = [
  BookOpen,
  Music,
  Headphones,
  Hand,
  Piano,
  ListMusic,
  Music2,
  Target,
  Star,
  GraduationCap,
  Trophy,
  Users,
  ScrollText,
  Users,
  ChartNoAxesCombined,
  ClipboardList,
];
const heads = [AudioLines, Piano, Medal, ChartNoAxesCombined];

export function useStudioPlan(owner, topics, level, version) {
  const lab = useMemo(() => readLab(owner), [owner, version]);
  const minutes = studioMinutes.includes(lab.minutes) ? lab.minutes : 5;
  const guide = learningGuide(topics, lab, Date.now(), (id) =>
    availableTrial(id, level, lab.rounds || [])
  );
  const [session, open] = useState(null);
  const reviews = studioReviews(guide, minutes);
  return {
    lab,
    guide,
    reviews,
    session,
    open,
    start: (m = minutes) => {
      const plan = sessionPlan(guide, m, m === 3);
      if (plan.length) open(plan);
    },
    single: (c, view) =>
      open([{ topic: c.topic, view: view || c.view, seconds: minutes * 60 }]),
  };
}

export function StudioSession({
  owner,
  topics,
  level,
  lang,
  guestStart,
  session,
  onClose,
  onSongs,
  onLesson,
}) {
  const w = studioWords(lang),
    gw = guideWords(lang),
    l = labWords(lang);
  const [index, setIndex] = useState(0),
    [passed, update] = useState(0),
    [finished, finish] = useState(false);
  const [last, grade] = useState(null),
    [rounds, count] = useState(0);
  const active = useRef(false),
    elapsed = useRef(0),
    used = useRef(0),
    current = useRef("");
  const step = session[index],
    total = session.reduce((s, x) => s + x.seconds, 0);
  const target = session.slice(0, index + 1).reduce((s, x) => s + x.seconds, 0);
  const [overtime, extend] = useState(false);
  const ranOut = passed >= total && !overtime;
  const end = () => {
    active.current = false;
    finish(true);
  };
  useEffect(() => {
    let prev = performance.now();
    const tick = () => {
      const now = performance.now();
      if (active.current && !document.hidden && !finished && !ranOut) {
        const ms = activeMs(prev, now, true);
        elapsed.current += ms;
        used.current += ms;
        update(Math.floor(elapsed.current / 1000));
      }
      prev = now;
    };
    const reset = () => {
      prev = performance.now();
    };
    const id = setInterval(tick, 250);
    document.addEventListener("visibilitychange", reset);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [finished, ranOut]);
  function next() {
    if (index === session.length - 1) {
      end();
      return;
    }
    active.current = false;
    grade(null);
    setIndex((i) => i + 1);
  }
  const short = session.length === 3 && total === 180;
  const stage =
    short && !index && step.view !== "intro"
      ? step.topic.title
      : short
      ? [w[21], w[22], w[23]][index]
      : step.view === "memory"
      ? gw.recall
      : step.view === "song"
      ? gw.apply
      : step.topic.title;
  function pay(kind) {
    const id = kind + ":" + step.topic.id;
    if (kind !== "song" && current.current === id) return true;
    if (guestStart && !guestStart(kind)) return false;
    current.current = id;
    return true;
  }
  const gate = useRef(pay);
  gate.current = pay;
  const summary = finished || ranOut;
  if (summary)
    return (
      <div className="pathpage st-page">
        <section className="st-wrap">
          <div className="st-panel st-summary">
            <Timer size={32} />
            <h2>
              {w[11]} · <bdi>{clock(Math.floor(used.current / 1000))}</bdi>
            </h2>
            <p>
              {w[20]} · {rounds}{" "}
              {last?.notes != null && " · " + l[14] + " " + last.notes + "%"}
            </p>
            <p>{last?.issue && gw[last.issue]}</p>
            <button className="st-primary" onClick={onClose}>
              {w[17]} <Check size={18} />
            </button>
            {ranOut && (
              <button
                className="st-link"
                onClick={() => {
                  extend(true);
                  finish(false);
                }}
              >
                {w[19]}
              </button>
            )}
          </div>
        </section>
      </div>
    );
  const toolbar = (
    <div className="st-bar">
      <div>
        <Timer size={17} />
        <bdi>{clock(Math.max(0, total - passed))}</bdi>
        <small>
          {index + 1}/{session.length} · {stage}
        </small>
        {index < session.length - 1 && (
          <button
            className="st-next"
            data-ready={passed >= target || !!last}
            onClick={next}
          >
            {w[18]} <ArrowRight size={15} />
          </button>
        )}
        <button onClick={end}>{w[17]}</button>
      </div>
      <progress value={Math.min(total, passed)} max={total} />
    </div>
  );
  return (
    <PathLab
      key={index}
      owner={owner}
      lang={lang}
      guestStart={(kind) => gate.current(kind)}
      level={level}
      topics={topics.filter((t) => t.group === step.topic.group)}
      initial={step.topic.id}
      entry={step.view}
      sessionBar={toolbar}
      studioSlow={short && index === 1}
      onClock={(on) => {
        active.current = on;
      }}
      onRound={(result) => {
        active.current = false;
        grade(result);
        if (!result.partial && !result.intro) count((n) => n + 1);
      }}
      onClose={onClose}
      onLesson={onLesson}
      onSongs={onSongs}
    />
  );
}

export function StudioHub({
  owner,
  lang,
  hub,
  cards,
  goalToday,
  onPlay,
  log,
  topics,
  onQuickSongs,
  latest,
  song,
  entitled,
  event,
  onLesson,
}) {
  const { guide, lab } = hub;
  const [expanded, toggle] = useState([0]);
  const [insights, show] = useState(false);
  const lc = L[lang],
    w = studioWords(lang),
    lw = labWords(lang);
  const next = guide.pick;
  const pending =
    !!song &&
    (latest.status === "paused" || latest.status === "weak") &&
    latest.at >=
      Math.max(lab.resume?.at || 0, ...guide.cards.map((x) => x.at || 0));
  const openGroup = (i) =>
    toggle((x) => (x.includes(i) ? x.filter((n) => n !== i) : x.concat(i)));
  const cardFor = (k) => cards.find((c) => c.k === k);
  const ordered = studioGroups.flat();
  const start = () =>
    pending
      ? onPlay(song, { studio: true, noIntro: true })
      : next?.view === "lesson"
      ? onLesson(next.id)
      : next
      ? hub.start()
      : cardFor("today").fn();
  const active = next?.topic?.title;
  const title = pending ? tr(song, lang) : active || lc.navToday;
  const time = (m) => m + " " + lw[12];
  return (
    <div className="st-wrap">
      {goalToday && (
        <button className="st-goal" onClick={() => onPlay(goalToday.song)}>
          <Target size={20} />
          <span>
            {goalToday.title} · {time(goalToday.minutes)}
          </span>
          <Play size={16} />
        </button>
      )}
      {event && (
        <button className="st-goal" onClick={cardFor("event").fn}>
          <CalendarDays size={20} />
          {event}
          <ChevronRight size={18} />
        </button>
      )}
      <button type="button" className="st-link" onClick={onQuickSongs}>
        <ListMusic size={16} /> {w[16]} <ChevronRight size={15} />
      </button>
      {studioGroups.map((keys, i) => {
        // The translated group labels start at 1 (word 0 is Today).
        const Icon = heads[i];
        const open = expanded.includes(i);
        return (
          <section key={i} className="st-group">
            <button
              type="button"
              className="st-heading"
              onClick={() => openGroup(i)}
              aria-expanded={open}
              aria-controls={"st-group-" + i}
            >
              <Icon size={20} />
              <strong>{w[i + 1]}</strong>
              <small>{keys.length}</small>
              <ChevronDown size={18} />
            </button>
            <div id={"st-group-" + i} hidden={!open}>
              {keys.includes("report") && open && (
                <>
                  <button
                    className="st-link"
                    aria-expanded={insights}
                    onClick={() => show((x) => !x)}
                  >
                    <ChartNoAxesCombined size={17} /> {w[25]} · 7 / 30{" "}
                    <ChevronDown size={16} />
                  </button>
                  {insights && (
                    <LabReport
                      topics={topics}
                      owner={owner}
                      lang={lang}
                      log={log}
                      onPractice={start}
                      actionTitle={title}
                    />
                  )}
                </>
              )}
              <div className="st-list">
                {keys.map((k) => {
                  const c = cardFor(k),
                    Ic = icons[ordered.indexOf(k)];
                  const premium = [
                    "exam",
                    "parent",
                    "ai-report",
                    "analytics",
                    "maxsongs",
                  ].includes(k);
                  const label =
                    k === "reading"
                      ? w[8]
                      : k === "sight"
                      ? w[9]
                      : k === "maxsongs"
                      ? String(c.t).replace(/Max/g, "Premium")
                      : c.t;
                  const sub =
                    k === "maxsongs"
                      ? String(c.s).replace(/Max/g, "Premium")
                      : c.s;
                  return (
                    <button
                      type="button"
                      key={k}
                      className="st-row"
                      data-studio={k}
                      onClick={c.fn}
                    >
                      <span className="st-icon">
                        <Ic size={21} strokeWidth={1.8} />
                      </span>
                      <span className="st-text">
                        <strong>
                          {label}
                          {premium && !entitled && <small>Premium</small>}
                        </strong>
                        <span>{sub}</span>
                      </span>
                      {premium && !entitled ? (
                        <LockKeyhole size={17} />
                      ) : (
                        <ChevronRight className="st-arrow" size={17} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function StudioAgenda({
  lang,
  topics,
  owner,
  level,
  onNavigate,
  week = false,
}) {
  const data = readLab(owner),
    now = Date.now();
  const guide = learningGuide(topics, data, now, (id) =>
    availableTrial(id, level, data.rounds || [])
  );
  const plan = localAgenda(guide, now);
  const gw = guideWords(lang),
    w = studioWords(lang);
  const counts = firstAttempts(data.rounds, 7, now);
  if (!plan.length) return null;
  return (
    <section className="st-wrap st-agenda">
      <div className="st-top">
        <b>
          <CalendarCheck size={16} />
          {week ? w[35] : gw.today}
        </b>
        {counts.count > 0 && (
          <small>
            {w[25]} · {counts.count} {w[20]}
          </small>
        )}
      </div>
      {plan.slice(0, week ? 7 : 1).map((day, i) => (
        <button
          key={i}
          type="button"
          className="st-goal"
          onClick={() => onNavigate(day.action, day.id)}
        >
          <small>
            {week
              ? day.when.toLocaleDateString(lang, {
                  weekday: "short",
                  day: "numeric",
                })
              : gw[day.reason]}
          </small>
          <span>
            {day.title}
            {week && <small>{gw[day.reason]}</small>}
          </span>
          <Play size={16} />
        </button>
      ))}
    </section>
  );
}
