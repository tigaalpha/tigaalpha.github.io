import { useEffect, useState, useMemo } from "react";
import { EXAM_GRADES, L, tr } from "./i18n";
import { pickT } from "./lang-extra";
import { onCloudPulled } from "./cloud-sync";
import { SONGS, SONG_TIMESIG } from "./songs-data";
import {
  beatsPerBarOf,
  songPlayable,
  songLengthSec,
  songLockInfo,
} from "./play-along-progress";
import { pickupBeatsOf } from "./music-engine";
import {
  dayNumber,
  localDay,
  goalWeek,
  passedRun,
  verifiedRun,
  examNotes,
  phrasesOf,
} from "./studio-repertoire";
import "./studio-repertoire.css";

const keys = [
  "tg_goal",
  "tg_event",
  "tg_studio_schedule",
  "tg_studio_goal_runs",
];
const refresh = "studio-schedule-changed";
const minutes = [3, 5, 10, 15, 20, 30, 45, 60];
function read(key, fallback = null) {
  try {
    const obj = JSON.parse(localStorage.getItem(key) || "null");
    return obj && typeof obj === "object" && !Array.isArray(obj)
      ? obj
      : fallback;
  } catch {
    return fallback;
  }
}
function update(key, data) {
  try {
    if (data) localStorage.setItem(key, JSON.stringify(data));
    else localStorage.removeItem(key);
    window.dispatchEvent(new Event(refresh));
    return true;
  } catch {
    return false;
  }
}
function readSettings() {
  const prefs = read(keys[2], {});
  return {
    minutes: minutes.includes(prefs.minutes) ? prefs.minutes : 10,
    exam:
      EXAM_GRADES.some((g) => g.id === prefs.grade) &&
      Number.isFinite(dayNumber(prefs.date))
        ? prefs
        : null,
    goal: read(keys[0]),
    event: read(keys[1]),
    runs: read(keys[3], {}),
    today: localDay(),
  };
}

// Keep evidence separate from both the user's editable calendar and the old
// rewarded manual checklist. A rerender of the result screen adds no attempt.
export function useGoalResult(meta, result, owner) {
  useEffect(() => {
    const run = verifiedRun(meta, result, owner);
    if (!run) return;
    const rows = read(keys[3], {});
    const previous = Array.isArray(rows[run.id]) ? rows[run.id] : [];
    const signature = JSON.stringify([run.day, run.bpm, run.acc, run.paused]);
    if (!previous.includes(signature))
      update(keys[3], { ...rows, [run.id]: [...previous, signature] });
  }, [meta, result, owner]);
}
function countdown(date, today, lang) {
  const left = dayNumber(date) - dayNumber(today);
  if (!Number.isFinite(left)) return "";
  if (left < 0) return pickT(lang, "ผ่านไปแล้ว", "Passed", "已过期");
  if (!left) return pickT(lang, "วันนี้", "Today", "今天");
  return left + " " + L[lang].eventDays;
}
export function useStudioGoals({ lang, owner, level, plan, premium }) {
  const [settings, setSettings] = useState(readSettings);
  useEffect(() => {
    const reload = () => setSettings(readSettings());
    reload();
    // Refresh the calendar even if a learner leaves Studio open overnight.
    let timer;
    function midnight() {
      const next = new Date();
      next.setHours(24, 0, 0, 0);
      timer = setTimeout(() => {
        reload();
        midnight();
      }, Math.max(100, next.getTime() - Date.now()));
    }
    midnight();
    const off = onCloudPulled((changed) => {
      if (changed.some((k) => keys.includes(k))) reload();
    });
    window.addEventListener(refresh, reload);
    window.addEventListener("storage", reload);
    return () => {
      clearTimeout(timer);
      off();
      window.removeEventListener(refresh, reload);
      window.removeEventListener("storage", reload);
    };
  }, [owner]);
  return useMemo(() => {
    const T = (th, en, zh) => pickT(lang, th, en, zh);
    const { today, goal, event, exam, runs } = settings;
    const mockTitle = T("ซ้อมใหญ่แบบไม่หยุด", "Nonstop rehearsal", "连续彩排");
    const gradeMock = T(
      "สอบจำลอง · เทคนิค",
      "Mock exam · technique",
      "模拟考试 · 技巧"
    );
    const makeTask = (id, title, seq, bpm, mock = false, source = null) => {
      const song = {
        ...source,
        id: "studio_" + id,
        meter: source && SONG_TIMESIG[source.id],
        diff: source?.diff || 1,
        th: title,
        en: title,
        zh: title,
        bpm,
        seq,
        custom: true,
        studioGoal: { id, owner, mock, study: !mock },
      };
      const history = [];
      for (const entry of Array.isArray(runs[id]) ? runs[id] : []) {
        try {
          const [day, speed, acc, paused] = JSON.parse(entry);
          if (
            Number.isFinite(dayNumber(day)) &&
            Number.isFinite(speed) &&
            Number.isFinite(acc)
          )
            history.push({ day, bpm: speed, acc, paused });
        } catch {}
      }
      history.sort((a, b) => b.day.localeCompare(a.day));
      const passed = history.some((run) => passedRun(run, bpm));
      return {
        song,
        title,
        id,
        minutes: Math.max(1, Math.ceil(songLengthSec(song) / 60)),
        passed,
        history,
      };
    };
    const source = SONGS.find((s) => s.id === goal?.songId);
    const original =
      source && songPlayable(source, level, plan) ? source : null;
    const songName = source ? tr(source, lang) : "";
    const speed = goal?.slow ? 0.75 : 1;
    const tempo = original ? Math.round(original.bpm * speed) : 0;
    const beats = beatsPerBarOf(original);
    const parts = original
      ? phrasesOf(
          original.seq,
          beats,
          pickupBeatsOf(original.seq, beats),
          original.diff
        )
      : [];
    const included = goal?.short
      ? parts.slice(0, Math.ceil(parts.length / 2))
      : parts;
    const songs = included.map((seq, i) =>
      makeTask(
        original.id + "_p" + i,
        songName + " · " + T("วลี", "Phrase", "乐句") + " " + (i + 1),
        seq,
        tempo,
        false,
        original
      )
    );
    const rehearsal =
      original && included.length
        ? makeTask(
            original.id + (goal.short ? "_short" : "_full"),
            songName + " · " + mockTitle,
            included.flat(),
            tempo,
            true,
            original
          )
        : null;
    const exams = premium
      ? EXAM_GRADES.map((g, i) => {
          const bpm = [72, 84, 96][i];
          const tasks = g.tasks.map((task, j) => {
            const piece =
              j === 3 && i < 2
                ? SONGS.find((s) => s.id === ["ode", "furelise"][i])
                : null;
            if (piece && !songPlayable(piece, level, plan))
              return { lock: songLockInfo(piece, level, plan) };
            const seq = piece?.seq || examNotes(g.id, j);
            if (!seq) return {};
            const broken = j === 2;
            const label =
              tr(task, lang) +
              (broken ? " · " + T("แยกโน้ต", "Broken chords", "分解和弦") : "");
            return {
              broken,
              item: makeTask(
                g.id + "_" + j,
                label,
                seq,
                piece?.bpm || bpm,
                false,
                piece
              ),
            };
          });
          const parts = tasks.filter((t) => t.item).map((t) => t.item);
          const mock = makeTask(
            g.id + "_mock",
            tr(g, lang) + " · " + gradeMock,
            tasks
              .slice(0, 3)
              .flatMap((t) => [...t.item.song.seq, ["R", 1]])
              .slice(0, -1),
            bpm,
            true
          );
          return { g, tasks, parts, mock };
        })
      : [];
    const scheduledExam = exams.find((e) => e.g.id === exam?.grade);
    const goals = [];
    if (rehearsal) {
      goals.push({ date: goal.date, parts: songs, mock: rehearsal });
      if (event)
        goals.push({ date: event.date, parts: songs, mock: rehearsal });
    }
    if (scheduledExam) goals.push({ ...scheduledExam, date: exam.date });
    const week = goalWeek(goals, today);
    const summary = (name, date) =>
      [name, countdown(date, today, lang)].filter(Boolean).join(" · ");
    const goalSubtitle = goal
      ? summary(songName, goal.date)
      : T("วางแผนซ้อมทีละวลี", "Plan one phrase at a time", "逐句安排练习");
    const eventSubtitle = event
      ? summary(String(event.name || ""), event.date)
      : L[lang].eventSet;
    return {
      settings,
      week,
      goalSubtitle,
      eventSubtitle,
      songs,
      rehearsal,
      exams,
      original,
      songName,
      nParts: parts.length,
      goalToday:
        week[0].task && week[0].task.minutes <= settings.minutes
          ? week[0].task
          : null,
    };
  }, [settings, owner, lang, level, plan, premium]);
}

function Evidence({ item, lang }) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  if (!item?.history.length) return null;
  return (
    <details className="rep-history">
      <summary>
        {item.passed
          ? "✓ " + T("ผ่านการเล่นจริง", "Passed by playing", "实弹通过")
          : T("ผลการเล่น", "Playing results", "演奏记录")}{" "}
        · {item.history[0].acc}%
      </summary>
      {item.history.map((r, i) => (
        <div key={i}>
          {r.day} · {r.acc}% · {r.bpm} BPM{" "}
          {r.paused
            ? T("หยุดกลางคัน", "Paused", "有暂停")
            : passedRun(r, item.song.bpm)
            ? "✓"
            : ""}
        </div>
      ))}
    </details>
  );
}
function Run({ item, lang, launch }) {
  if (!item) return null;
  return (
    <div>
      <button className="rep-start" onClick={() => launch(item.song)}>
        <span>▶ {item.title}</span>
        <small>{item.song.bpm} BPM</small>
      </button>
      <Evidence item={item} lang={lang} />
    </div>
  );
}
function Week({ model, lang, launch }) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const { week, settings } = model;
  return (
    <div className="rep-week">
      <b>
        {T("ตารางซ้อมร่วม", "Practice schedule", "练习计划")} ·{" "}
        {settings.minutes} {L[lang].eventMin}
      </b>
      <div>
        {T(
          "มือขวา 80% ที่ความเร็วเป้าหมายขึ้นไป ซ้อมใหญ่และสอบจำลองให้เล่นต่อเนื่องโดยไม่หยุด",
          "Score 80% with the right hand at target tempo or faster. Finish rehearsals and mock exams without pausing.",
          "右手按目标速度或更快达到80%。彩排和模拟考试不可暂停。"
        )}
      </div>
      {week.map(({ date, task, rest }, i) =>
        task || rest ? (
          <div key={date} className="rep-day">
            <small>
              {i === 0 ? T("วันนี้", "Today", "今天") : date.slice(5)}
            </small>
            {rest ? (
              T("วันพัก", "Rest day", "休息日")
            ) : (
              <button className="rep-start" onClick={() => launch(task.song)}>
                ▶ {task.title} · {task.minutes} {T("นาที", "min", "分钟")}
              </button>
            )}
          </div>
        ) : null
      )}
    </div>
  );
}
function DailyMinutes({ lang, value, onChange }) {
  return (
    <label>
      {pickT(
        lang,
        "เวลาซ้อมรวมต่อวัน",
        "Total practice time each day",
        "每天总练习时间"
      )}
      <select value={value} onChange={(e) => onChange(+e.target.value)}>
        {minutes.map((n) => (
          <option key={n} value={n}>
            {n} {L[lang].eventMin}
          </option>
        ))}
      </select>
    </label>
  );
}
export function GoalDialog({
  model,
  kind,
  lang,
  level,
  plan,
  close,
  launch,
  switchGoal,
}) {
  const { settings, original, songs, rehearsal, goalSubtitle, eventSubtitle } =
    model;
  const event = kind === "event",
    current = event ? settings.event : settings.goal;
  const [date, setDate] = useState(
    current?.date || (event ? "" : settings.event?.date) || ""
  );
  const [name, setName] = useState(String(current?.name || ""));
  const [id, setId] = useState(original?.id || "");
  const [time, setTime] = useState(settings.minutes);
  const [error, setError] = useState(false);
  const lc = L[lang],
    T = (th, en, zh) => pickT(lang, th, en, zh);
  const title = event ? lc.eventTitle : lc.goalTitle;
  const key = keys[event ? 1 : 0];
  function save() {
    const song = SONGS.find((s) => s.id === id);
    if (!event && (!song || !songPlayable(song, level, plan))) return;
    const value = event
      ? { date, name: name.trim() }
      : {
          date,
          songId: id,
          songName: tr(song, lang),
          short: id === original?.id && !!current?.short,
          slow: id === original?.id && !!current?.slow,
        };
    setError(
      !update(keys[2], { ...read(keys[2], {}), minutes: time }) ||
        !update(key, value)
    );
  }
  const left = Math.min(
    ...[settings.event?.date, settings.goal?.date]
      .map((d) => dayNumber(d) - dayNumber(settings.today))
      .filter((n) => n >= 0)
  );
  const tight =
    rehearsal &&
    (rehearsal.minutes > settings.minutes ||
      songs.filter((s) => !s.passed).length * 3 + rehearsal.minutes >
        Math.max(1, left - 1) * settings.minutes);
  return (
    <div className="modal-ov" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal-box rep-box"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-hdr">
          <span>{title}</span>
          <button className="modal-x" aria-label={lc.close} onClick={close}>
            ✕
          </button>
        </div>
        <div className="rep-grid">
          {settings.event && (
            <b>
              {eventSubtitle} · {settings.event.date}
            </b>
          )}
          {settings.goal && (
            <b>
              {goalSubtitle} · {settings.goal.date}
            </b>
          )}
          {event ? (
            <label>
              {lc.eventName}
              <input
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          ) : (
            <label>
              {lc.goalPick}
              <select value={id} onChange={(e) => setId(e.target.value)}>
                <option value="">
                  {T("เลือกเพลง", "Choose a song", "选歌")}
                </option>
                {SONGS.filter((s) => songPlayable(s, level, plan)).map((s) => (
                  <option key={s.id} value={s.id}>
                    {tr(s, lang)} {"★".repeat(s.diff)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            {event ? lc.eventDate : lc.goalDate}
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <DailyMinutes lang={lang} value={time} onChange={setTime} />
          <div className="rep-row">
            <button
              className="songbtn go"
              disabled={
                !Number.isFinite(dayNumber(date)) ||
                (event ? !name.trim() : !id)
              }
              onClick={save}
            >
              {current
                ? T("บันทึก", "Save", "保存")
                : event
                ? lc.eventSet
                : lc.goalCreate}
            </button>
            {current && (
              <button
                className="filter-chip"
                onClick={() => (update(key, null) ? close() : setError(true))}
              >
                {lc.goalClear}
              </button>
            )}
            <button className="filter-chip" onClick={switchGoal}>
              {event ? lc.goalTitle : lc.eventTitle} →
            </button>
          </div>
          {error && (
            <div role="alert">
              {T("บันทึกไม่ได้", "Could not save", "无法保存")}
            </div>
          )}
          {event && !rehearsal && (
            <div>
              {T(
                "ตั้งเป้าหมายเพลงเพื่อซ้อมการแสดง",
                "Set a song goal to rehearse this performance.",
                "设置歌曲目标以彩排。"
              )}
            </div>
          )}
          {rehearsal && (
            <>
              {tight && (
                <b>
                  {T(
                    "เวลาอาจไม่พอ ลองย่อเพลงหรือลดความเร็วเป้าหมาย",
                    "Time is tight. Try a shorter piece or a slower target.",
                    "时间有限，可缩短曲目或降低目标速度。"
                  )}
                </b>
              )}
              <div className="rep-row">
                {model.nParts > 1 && (
                  <button
                    className={
                      "filter-chip" + (settings.goal.short ? " on" : "")
                    }
                    aria-pressed={!!settings.goal.short}
                    onClick={() =>
                      setError(
                        !update(keys[0], {
                          ...settings.goal,
                          short: !settings.goal.short,
                        })
                      )
                    }
                  >
                    {T("ครึ่งแรก", "First half", "前半段")}
                  </button>
                )}
                <button
                  className={"filter-chip" + (settings.goal.slow ? " on" : "")}
                  aria-pressed={!!settings.goal.slow}
                  onClick={() =>
                    setError(
                      !update(keys[0], {
                        ...settings.goal,
                        slow: !settings.goal.slow,
                      })
                    )
                  }
                >
                  {T("ลดเป้าหมายเหลือ 75%", "75% target tempo", "目标速度 75%")}
                </button>
              </div>
              <Run item={rehearsal} lang={lang} launch={launch} />
            </>
          )}
          <Week model={model} lang={lang} launch={launch} />
          {songs.map((item) => (
            <Run key={item.id} item={item} lang={lang} launch={launch} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ExamDialog({
  owner,
  lang,
  level,
  plan,
  premium,
  progress,
  toggle,
  close,
  launch,
}) {
  const model = useStudioGoals({ owner, lang, level, plan, premium });
  const { settings } = model,
    lc = L[lang];
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const [grade, setGrade] = useState(settings.exam?.grade || "g1");
  const [date, setDate] = useState(settings.exam?.date || "");
  const [time, setTime] = useState(settings.minutes);
  const [error, setError] = useState(false);
  return (
    <div className="setov" onClick={close}>
      <div
        className="setcard pricing"
        role="dialog"
        aria-modal="true"
        aria-label={lc.exTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sethdr">
          <span>{lc.exTitle}</span>
          <button className="cbtn" onClick={close}>
            {lc.close}
          </button>
        </div>
        <div className="setbody">
          <div className="rep-grid">
            {settings.exam && (
              <b>
                {tr(
                  EXAM_GRADES.find((g) => g.id === settings.exam.grade),
                  lang
                )}{" "}
                · {settings.exam.date} ·{" "}
                {countdown(settings.exam.date, settings.today, lang)}
              </b>
            )}
            <label>
              {T("เกรด", "Grade", "等级")}
              <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                {EXAM_GRADES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {tr(g, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {T("วันสอบ", "Exam date", "考试日期")}
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <DailyMinutes lang={lang} value={time} onChange={setTime} />
            <div className="rep-row">
              <button
                className="songbtn go"
                disabled={!Number.isFinite(dayNumber(date))}
                onClick={() =>
                  setError(!update(keys[2], { grade, date, minutes: time }))
                }
              >
                {T("บันทึกวันสอบ", "Save exam date", "保存考试日期")}
              </button>
              {settings.exam && (
                <button
                  className="filter-chip"
                  onClick={() => {
                    setError(!update(keys[2], { minutes: time }));
                    setDate("");
                  }}
                >
                  {lc.goalClear}
                </button>
              )}
            </div>
            {error && (
              <div role="alert">
                {T("บันทึกไม่ได้", "Could not save", "无法保存")}
              </div>
            )}
            <Week model={model} lang={lang} launch={launch} />
            <p>
              {T(
                "สอบจำลองสามแบบฝึกแรกต่อเนื่อง คอร์ดฝึกแยกโน้ต ผลไม่ใช่ใบรับรองสอบจริง",
                "Mock exams combine the first three drills in one run. Chords are broken. These are practice scores only.",
                "模拟考试连续练习前三项，和弦为分解和弦。分数仅供练习参考。"
              )}
            </p>
            {model.exams.map(({ g, tasks, mock }) => {
              const done = Array.isArray(progress?.[g.id])
                ? progress[g.id]
                : [];
              return (
                <div className="exgrade" key={g.id}>
                  <div className="exgrade-top">
                    <b>{tr(g, lang)}</b>
                    <span>
                      {done.length}/{tasks.length}
                    </span>
                  </div>
                  <div className="wkbar">
                    <div
                      style={{
                        width: (100 * done.length) / tasks.length + "%",
                      }}
                    />
                  </div>
                  <b>{T("ทำเครื่องหมายเอง", "Marked manually", "手动勾选")}</b>
                  <div className="extasks">
                    {tasks.map(({ item, lock }, i) => (
                      <div key={i}>
                        <button
                          className={"extask" + (done.includes(i) ? " ok" : "")}
                          aria-pressed={done.includes(i)}
                          onClick={() => toggle(g.id, i)}
                        >
                          <span>{done.includes(i) ? "✓" : "○"}</span>
                          {tr(g.tasks[i], lang)}
                        </button>
                        {item && (
                          <Run item={item} lang={lang} launch={launch} />
                        )}
                        {lock && (
                          <small>
                            🔒{" "}
                            {lock.locked
                              ? T("ระดับ", "Level", "等级") + " " + lock.req
                              : "Premium"}
                          </small>
                        )}
                      </div>
                    ))}
                    <Run item={mock} lang={lang} launch={launch} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
