import React, { useState, useRef, useEffect } from "react";
import {
  getAC,
  transposeNotes,
  playPianoNote,
  playClickAt,
  startMidiListener,
  startMicListener,
  _practiceStop,
} from "./music-engine";
import {
  Mic,
  RotateCcw,
  Pause,
  Play,
  Volume2,
  ArrowLeft,
  Check,
  Metronome,
  Gamepad2,
} from "lucide-react";
import {
  studyFor,
  readLab,
  saveLab,
  gradeRound,
  advance,
  mastery,
  focusRange,
  thresholds,
} from "./path-lab";
import { LabKeyboard, LabStaff, LabHand } from "./LabPiano";
import { by } from "./lang-extra";
import {
  coachCopy,
  coachSpot,
  suggestedMode,
  readStrike,
  checkResume,
  skillStars,
} from "./lab-coach";
import { LabQuiz as Quiz } from "./LabQuiz";
import { LabSong, restoreSong } from "./LabSong";
import "./path-lab.css";
const labels = {
  en: "Mission|Watch|Listen|Play|Memory|Challenge|Last note?|Again|Songs|Review|Continue|Daily plan|min|Rhythm|Notes|Practice|Last 7 days|Previous 7|Estimated minutes|Rounds|Songs played|Slow down|Steady beat|Try from memory|New key|Focus|Close|Lesson|Show notes|Match the topic",
  th: "ภารกิจ|ดูตัวอย่าง|ฟัง|เล่นตาม|จำโน้ต|ท้าทาย|โน้ตสุดท้ายคืออะไร|อีกครั้ง|เพลง|ทบทวน|เล่นต่อ|แผนวันนี้|นาที|จังหวะ|โน้ต|ฝึกซ้อม|7 วันล่าสุด|7 วันก่อนหน้า|นาทีโดยประมาณ|รอบ|เพลงที่เล่น|ลดความเร็ว|รักษาจังหวะ|ลองเล่นจากความจำ|เปลี่ยนคีย์|เน้นฝึก|ปิด|บทเรียน|แสดงโน้ต|จับคู่หัวข้อ",
  zh: "任务|示范|听|弹奏|记忆|挑战|最后一个音？|重试|歌曲|复习|继续|今日计划|分钟|节奏|音符|练习|近7天|前7天|预计分钟|次数|弹过的歌曲|慢一点|保持节奏|尝试背奏|换调|重点|关闭|课程|显示音符|匹配主题",
  ja: "ミッション|見る|聴く|弾く|暗記|挑戦|最後の音は？|もう一度|曲|復習|続ける|今日の計画|分|リズム|音符|練習|直近7日|前の7日|推定分数|回数|演奏曲|ゆっくり|拍を保つ|暗譜に挑戦|転調|重点|閉じる|レッスン|音符表示|テーマを選ぶ",
  ko: "미션|시범|듣기|연주|암기|도전|마지막 음은?|다시|곡|복습|계속|오늘의 계획|분|리듬|음표|연습|최근 7일|이전 7일|예상 시간(분)|횟수|연주한 곡|천천히|박자 유지|암보하기|조 바꾸기|집중|닫기|수업|음표 보기|주제 선택",
  fr: "Mission|Voir|Écouter|Jouer|Mémoire|Défi|Dernière note ?|Rejouer|Morceaux|Réviser|Continuer|Plan du jour|min|Rythme|Notes|Pratique|7 derniers jours|7 précédents|Minutes estimées|Tours|Morceaux joués|Ralentir|Garder le rythme|Jouer de mémoire|Transposer|Cibler|Fermer|Leçon|Afficher les notes|Choisir le thème",
  es: "Misión|Ver|Escuchar|Tocar|Memoria|Reto|¿Última nota?|Repetir|Canciones|Repasar|Continuar|Plan de hoy|min|Ritmo|Notas|Práctica|Últimos 7 días|7 anteriores|Minutos estimados|Rondas|Canciones tocadas|Más lento|Mantén el pulso|Toca de memoria|Transponer|Enfoque|Cerrar|Lección|Mostrar notas|Elige el tema",
  de: "Mission|Ansehen|Hören|Spielen|Gedächtnis|Test|Letzter Ton?|Nochmal|Lieder|Wiederholen|Weiter|Tagesplan|Min.|Rhythmus|Noten|Üben|Letzte 7 Tage|7 davor|Min. geschätzt|Runden|Gespielte Lieder|Langsamer|Takt halten|Auswendig spielen|Transponieren|Fokus|Schließen|Lektion|Noten zeigen|Thema wählen",
  ru: "Задание|Показ|Слушать|Играть|Память|Вызов|Последняя нота?|Повтор|Песни|Повторить|Далее|План дня|мин|Ритм|Ноты|Практика|Последние 7 дней|7 до этого|Примерно минут|Раунды|Сыграно песен|Медленнее|Держи ритм|По памяти|Смена тональности|Фокус|Закрыть|Урок|Показать ноты|Выбери тему",
  hi: "मिशन|देखें|सुनें|बजाएँ|याद|चुनौती|अंतिम नोट?|फिर से|गीत|दोहराएँ|जारी रखें|आज की योजना|मिनट|ताल|नोट|अभ्यास|पिछले 7 दिन|उससे पहले|अनुमानित मिनट|राउंड|बजाए गीत|धीरे|ताल रखें|याद से बजाएँ|सुर बदलें|ध्यान|बंद|पाठ|नोट दिखाएँ|विषय चुनें",
  ar: "مهمة|شاهد|استمع|اعزف|ذاكرة|تحدي|آخر نغمة؟|كرر|الأغاني|راجع|تابع|خطة اليوم|دقيقة|الإيقاع|النغمات|تدريب|آخر ٧ أيام|الأسبوع السابق|دقائق تقريبية|جولات|أغانٍ معزوفة|أبطأ|ثبت الإيقاع|اعزف من الذاكرة|تغيير السلم|تركيز|إغلاق|درس|عرض النغمات|اختر الموضوع",
};
export const labWords = (lang) => (labels[lang] || labels.en).split("|");

export function Gem({ n }) {
  return (
    <i
      className="lv-gem"
      aria-hidden="true"
      style={{
        backgroundPosition:
          ((n % 4) * 100) / 3 + "% " + (Math.floor(n / 4) * 100) / 3 + "%",
      }}
    />
  );
}
const medal = [15, 8, 9, 10, 11, 7];
const nameOf = (step) => step.map((n) => n.replace(/\d/g, "")).join(" + ");
const sound = (step) =>
  transposeNotes(step, 0).forEach((n) => playPianoNote(n, 0.55));
function Boss({ topics, data, w, begin }) {
  const unlocked = topics.every((t) => data[t.id]?.rank);
  return (
    <div className="lv-stack">
      <div className="lab-art art-boss" />
      <h2>Harmony Titan</h2>
      <div className="lv-panel">
        <b>
          {w[14]} ≥ 85% · {w[13]} ≥ 75%
        </b>
        {topics.map((t) => (
          <button
            key={t.id}
            className="lv-line"
            onClick={() => begin(t, false)}
          >
            <Gem n={medal[data[t.id]?.rank || 0]} />
            {t.title} {data[t.id]?.rank ? "✓" : "→"}
          </button>
        ))}
      </div>
      <div className="lv-row">
        <Gem n={7} />
        <b>{data["boss-" + topics[0].group] ? "✓ " : ""}Harmony Titan</b>
      </div>
      <button
        disabled={!unlocked}
        className="lv-main"
        onClick={() => begin(topics[0], true)}
      >
        ⚔ {w[5]} · {topics.filter((t) => data[t.id]?.rank).length}/
        {topics.length}
      </button>
    </div>
  );
}
function Flight({ steps, index, combo, miss, hidden, kind, held }) {
  const chord = kind === "blockchord",
    echo = kind === "interval",
    bass = kind === "progression";
  if (echo || chord || bass)
    return (
      <div className={"lab-art lv-flight lv-" + kind} dir="ltr">
        <b>
          ★ {index} / {steps.length}
        </b>
        <b>× {combo}</b>
        <div className="lv-mission" key={index}>
          <Gem n={echo ? 2 : chord ? 6 : 5} />
          {echo ? (
            <div className="lv-pulses">
              {steps.map((_, i) => (
                <i key={i} className={i < index ? "caught" : ""}>
                  {i < index ? "✓" : i === index ? "♪" : "·"}
                </i>
              ))}
            </div>
          ) : chord ? (
            <div className="lv-pulses">
              {steps[index].map((n) => (
                <i key={n} className={held.has(n) ? "caught" : ""}>
                  {held.has(n) ? "✓" : hidden ? "?" : nameOf([n])}
                </i>
              ))}
            </div>
          ) : (
            <div className="lv-pulses">
              {steps.map((k, i) => (
                <i key={i} className={i === index ? "caught" : ""}>
                  {hidden ? "?" : nameOf(k) + (i === 1 || i === 2 ? "m" : "")}
                </i>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  return (
    <Runway
      steps={steps}
      index={index}
      combo={combo}
      miss={miss}
      hidden={hidden}
    />
  );
}
function Runway({ steps, index, combo, miss, hidden }) {
  return (
    <div className="lab-art lv-flight" dir="ltr">
      <b>
        ★ {index} / {steps.length}
      </b>
      <b>× {combo}</b>
      <span
        key={index + "-" + miss}
        className="lv-ship"
        style={{ left: 15 + "CDEFGAB".indexOf(steps[index][0][0]) * 11 + "%" }}
      >
        <Gem n={12} />
      </span>
      {steps.slice(index, index + 3).map((step, i) => (
        <span
          className="lv-target"
          key={index + i}
          style={{
            left: 15 + "CDEFGAB".indexOf(step[0][0]) * 11 + "%",
            bottom: 31 + i * 21 + "%",
            transform: "translateX(-50%) scale(" + (1 - i * 0.16) + ")",
          }}
        >
          {hidden ? "♪" : nameOf(step)}
        </span>
      ))}
    </div>
  );
}
function Result({
  result: r,
  w,
  c,
  focus,
  retry,
  next,
  lesson,
  adapt,
  toggleGame,
  toSong,
}) {
  const suggestion = suggestedMode(r);
  const message = { spread: c[2], early: c[3], late: c[4], notes: c[5] }[
    r.issue
  ];
  const quizRetry = r.quizRetry;
  const canAdapt =
    !quizRetry &&
    !r.boss &&
    !r.issue &&
    !r.assisted &&
    r.rhythm != null &&
    (!r.challenge || r.lights);
  const adaptLabel =
    suggestion.mode === "memory"
      ? w[23]
      : suggestion.mode === "challenge"
      ? w[5]
      : c[8];
  const [awards, show] = useState(!!r.challenge && !r.song && !r.boss);
  const rank = r.progress?.rank || 0;
  const targets = thresholds[Math.min(rank, 4)];
  if (r.intro || r.partial) {
    return (
      <div className="lv-stack">
        <Gem n={r.intro ? 0 : 3} />
        <h2>{r.intro ? "C · D · E ✓" : "✓ " + w[10]}</h2>
        <button className="lv-main" onClick={retry}>
          ▶ {r.intro ? c[11] : c[6]}
        </button>
        {r.intro && <button onClick={next}>↻ C · D · E</button>}
      </div>
    );
  }
  return (
    <div className="lv-stack">
      {awards ? (
        <>
          <Gem n={medal[rank]} />
          <h2>
            {rank
              ? ["", "Bronze", "Silver", "Gold", "Diamond", "Master"][rank]
              : w[5]}
          </h2>
        </>
      ) : (
        <div className="lv-ring" style={{ "--mark": r.score * 3.6 + "deg" }}>
          <strong>{r.score}%</strong>
        </div>
      )}
      <div className="lv-panel">
        {[
          [w[14], r.notes, targets[0]],
          [w[13], r.rhythm, targets[1]],
          [w[5], r.score, Math.round(0.7 * targets[0] + 0.3 * targets[1])],
        ].map(([label, v, t]) => (
          <div className="lv-stat" key={label}>
            <span>{label}</span>
            <b>{v == null ? "—" : v + "%"}</b>
            <div>
              <i style={{ width: (v || 0) + "%" }} />
              {awards && <em style={{ left: t + "%" }} />}
            </div>
            {awards && <small>{t}%</small>}
          </div>
        ))}
      </div>
      {awards ? (
        <div className="lv-panel">
          {rank === 5 ? (
            "🏆"
          ) : (
            <>
              <Gem n={medal[rank + 1]} />
              {rank === 0
                ? w[22]
                : rank === 1
                ? w[28] + " −"
                : rank === 2
                ? w[23]
                : rank === 3
                ? w[2] + " + " + w[24] + " + " + w[5]
                : w[9] + " · " + new Date(r.progress.due).toLocaleDateString()}
            </>
          )}
        </div>
      ) : (
        <div className="lv-panel">
          <b>
            {r.won
              ? "🏆 Harmony Titan"
              : quizRetry
              ? c[18]
              : message ||
                (r.rhythm == null ? c[15] : r.assisted ? w[9] : w[22])}
          </b>
          {!message && <h3 dir="ltr">{r.transition}</h3>}
          <small dir="ltr">♩ {r.progress?.bpm || r.bpm} BPM</small>
        </div>
      )}
      {message && (
        <div role="status">
          {awards && <b>{message} · </b>}
          <bdi dir="ltr">
            {r.issue === "notes"
              ? `× ${r.played} → ${r.expected}`
              : r.issue === "spread"
              ? `${r.expected} · ${r.spread} ms`
              : `${r.transition} · ${Math.abs(r.delta)} ms`}
          </bdi>
        </div>
      )}
      {(r.progress?.stars?.memory || r.progress?.stars?.repair) && (
        <div className="lv-row">
          {r.progress.stars.memory && <span>⭐ {w[4]}</span>}
          {r.progress.stars.repair && <span>⭐ {c[16]}</span>}
        </div>
      )}
      {r.transferPass && <b>♫ {w[4]} ✓</b>}
      {canAdapt && (
        <button className="lv-main" onClick={() => adapt(suggestion)}>
          ▶ {adaptLabel}
        </button>
      )}
      {r.boss && r.pass && !r.won && (
        <button className="lv-main" onClick={next}>
          ⚔ {w[10]}
        </button>
      )}
      {!r.boss && !r.song && (
        <button onClick={() => show(!awards)}>
          <Gem n={medal[rank]} />
          {awards ? w[9] : w[5]} · {rank}/5
        </button>
      )}
      {(!r.boss || !r.pass) && !quizRetry && (
        <button className={r.issue ? "lv-main" : ""} onClick={focus}>
          ◎ {w[25]} · {w[1]} + {w[3]}
        </button>
      )}
      {!r.boss && !r.song && !quizRetry && (
        <div className="lv-row">
          <button onClick={toSong}>♫ {c[12]}</button>
          <button onClick={toggleGame}>
            <Gamepad2 size={17} /> {r.view === "game" ? w[15] : w[0]}
          </button>
        </div>
      )}
      <div className="lv-row">
        <button onClick={retry}>
          <RotateCcw size={16} />
          {quizRetry ? c[18] : w[7]}
        </button>
        <button onClick={lesson}>{w[27]} →</button>
      </div>
    </div>
  );
}
const fresh = (from = 0) => ({
  from,
  wrong: [],
  uncertain: new Set(),
  assisted: false,
  source: null,
  lastSource: null,
  spreadSpot: 0,
  first: 0,
  times: [],
  miss: 0,
  combo: 0,
  hits: 0,
  held: new Set(),
  spread: null,
  start: 0,
  done: false,
  errors: [],
  paused: 0,
  offset: 0,
});
function Trainer({
  onClock,
  study,
  w,
  lang,
  kind,
  allow,
  startMode,
  saved,
  intro,
  saveCursor,
  previousSpot,
  repair,
  checkpoint,
  toQuiz,
  boss,
  game,
  focus,
  done,
  leaveFocus,
  changeKey,
  changeHand,
  toSong,
  toLesson,
}) {
  const { steps, beats, fingers, hand } = study;
  const c = by(coachCopy, lang).split("|");
  const from = saved?.size === steps.length ? saved.index : 0;
  const practiced = useRef(!!from || !!saved?.practiced);
  const changed = useRef(false);
  const [bpm, speed] = useState(saved?.bpm || study.bpm);
  const [mode, setMode] = useState(saved?.mode || startMode),
    [index, show] = useState(from),
    [last, mark] = useState(""),
    [click, tick] = useState(false);
  const [countdown, setTime] = useState(45),
    [paused, pause] = useState(false),
    [playing, play] = useState(false);
  const [ear, hear] = useState(null),
    [end, setEnd] = useState(0);
  const [lights, light] = useState(saved?.lights ?? startMode === "play");
  const [reveal, hint] = useState(null);
  const [loops, complete] = useState(0);
  const calibrating = useRef(false);
  const [test, reading] = useState("");
  const [device, listen] = useState(""),
    [error, warn] = useState("");
  const run = useRef(fresh(from)),
    timer = useRef(null),
    live = useRef(null),
    request = useRef(0),
    stop = useRef(null);
  const memory = mode === "memory" || mode === "challenge";
  const demo = mode === "watch" || mode === "listen";
  const hidden = mode === "listen" || memory;
  const hints = mode === "watch" || (mode === "play" && lights);
  const target = steps[index];
  // Save once on exit/background. Each press must stay cheap even with 300 rounds.
  const cursor = useRef(null);
  cursor.current =
    !demo &&
    !focus &&
    !boss &&
    !intro &&
    (run.current.start ||
      changed.current ||
      saved ||
      bpm !== study.bpm ||
      study.songId)
      ? {
          index,
          size: steps.length,
          mode,
          bpm,
          lights,
          hand,
          practiced: practiced.current || !!run.current.start,
        }
      : null;
  useEffect(() => {
    function flush() {
      if (!run.current.done && cursor.current) {
        saveCursor(cursor.current);
        cursor.current = null;
      }
    }
    checkpoint.current = flush;
    const hide = () => {
      if (document.hidden) flush();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", flush);
      if (checkpoint.current === flush) checkpoint.current = null;
      flush();
      onClock?.(false);
    };
  }, []);
  function silence() {
    clearTimeout(timer.current);
    play(false);
  }
  function reset(m) {
    silence();
    onClock?.(false);
    pause(false);
    show(0);
    mark("");
    hint(null);
    changed.current = true;
    setMode(m);
    if (study.transfer && (m !== "memory" || run.current.start))
      practiced.current = true;
    run.current = fresh();
  }
  function example(m) {
    if (!allow()) return;
    disconnect();
    reset(m);
    play(true);
    const final =
      m === "listen"
        ? Math.floor(Math.random() * steps.length)
        : steps.length - 1;
    if (m === "listen") {
      hear(null);
      setEnd(final);
    }
    function at(i) {
      if (i > final) {
        play(false);
        show(0);
        return;
      }
      show(i);
      sound(steps[i]);
      timer.current = setTimeout(() => at(i + 1), (60000 * beats[i]) / bpm);
    }
    at(m === "listen" ? Math.max(0, final - 2) : 0);
  }
  function disconnect() {
    request.current++;
    stop.current?.();
    stop.current = null;
    listen("");
    calibrating.current = false;
    reading("");
  }
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      request.current++;
      stop.current?.();
    },
    []
  );
  useEffect(() => {
    // A focus loop first plays the exact problem span, then waits for the player.
    if (!focus) return;
    let i = 0;
    play(true);
    function at() {
      if (i >= steps.length) {
        show(0);
        play(false);
        return;
      }
      show(i);
      sound(steps[i]);
      timer.current = setTimeout(at, (60000 * beats[i++]) / bpm);
    }
    timer.current = setTimeout(at, 90);
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (!click || paused || demo || playing || device === "mic") return;
    const beat = setInterval(
      () => playClickAt(getAC().currentTime, false),
      60000 / bpm
    );
    return () => clearInterval(beat);
  }, [click, bpm, paused, demo, device, playing]);
  useEffect(() => {
    if (!focus || paused || demo || playing || !run.current.start) return;
    const interval = setInterval(
      () => setTime((n) => Math.max(0, n - 1)),
      1000
    );
    return () => clearInterval(interval);
  }, [focus, paused, demo, playing, !!run.current.start]);
  useEffect(() => {
    if (focus && countdown === 0) leaveFocus();
  }, [focus, countdown]);
  function hold() {
    if(run.current.start)onClock?.(paused);
    const r = run.current;
    if (paused) r.offset += performance.now() - r.paused;
    else r.paused = performance.now();
    pause(!paused);
  }
  function tap(notes, delay = 0, source = "touch") {
    const r = run.current;
    if (paused || demo || playing || r.done || !allow()) return;
    const pos = r.from + r.times.length;
    const expected = transposeNotes(steps[pos], 0);
    const now = performance.now() - delay - r.offset;
    if (!r.start) {r.start = now;onClock?.(true);}
    if (source === "touch") sound(notes);
    if (r.lastSource && r.lastSource !== source) {
      r.held.clear();
      r.uncertain.add(pos);
    }
    r.lastSource = source;
    r.source = r.source && r.source !== source ? "mixed" : source;
    for (const n of notes) {
      if (!expected.includes(n)) {
        r.miss++;
        r.wrong[pos] = n;
        r.errors[pos] = (r.errors[pos] || 0) + 1;
        r.combo = 0;
        mark("× " + n + " · " + r.miss);
        continue;
      }
      if (!r.held.size) r.first = now;
      r.held.add(n);
      mark("✓ " + steps[pos][expected.indexOf(n)]);
    }
    if (r.held.size < expected.length) return;
    if (expected.length > 1 && (source !== "mic" || now > r.first)) {
      // A simultaneous FFT snapshot cannot resolve individual finger times.
      const spread = Math.max(0, Math.round(now - r.first));
      if (!r.uncertain.has(pos) && (r.spread == null || spread > r.spread)) {
        r.spread = spread;
        r.spreadSpot = pos;
      }
      if (spread > 350 && !r.uncertain.has(pos)) mark(c[17]);
    }
    if (r.times.length && !r.uncertain.has(pos)) {
      const expectedGap = ((beats[pos - 1] || 1) * 60000) / bpm;
      const delta = r.first - r.times[r.times.length - 1] - expectedGap;
      if (Math.abs(delta) > expectedGap * 0.3) mark(delta < 0 ? c[3] : c[4]);
    }
    r.hits += expected.length;
    r.held.clear();
    r.times.push(r.first);
    r.combo++;
    hint(null);
    if (pos + 1 < steps.length) {
      show(pos + 1);
      return;
    }
    r.done = true;
    onClock?.(false);
    if (r.from || intro) {
      done({ partial: !!r.from, intro });
      return;
    }
    const stats = gradeRound({
      times: r.times,
      miss: r.miss,
      bpm,
      beats,
      attacks: r.hits,
      ignore: [...r.uncertain],
    });
    // At least half the expected gaps must be measurable before a
    // timing score can affect mastery, a boss, or a transfer assessment.
    const skipped = [...r.uncertain].filter((i) => i > 0).length;
    if (skipped * 2 > r.times.length - 1) {
      stats.rhythm = null;
      stats.score = stats.notes;
    }
    if (focus) {
      const clean =
        !r.miss &&
        r.spread <= 350 &&
        (steps.length === 1 || stats.rhythm >= 75);
      if (clean && loops >= 1) leaveFocus();
      else {
        complete(clean ? loops + 1 : 0);
        reset("play");
        mark(clean ? "✓" : r.miss ? c[5] : r.spread > 350 ? c[2] : w[22]);
      }
      return;
    }
    done({
      ...stats,
      ...coachSpot(r, stats),
      spread: r.spread,
      unverified: !!r.uncertain.size,
      seconds: Math.max(0, Math.round((now - r.start) / 1000)),
      bpm,
      ear,
      memory: memory && !r.assisted && !(study.transfer && practiced.current),
      source: r.source,
      hand,
      assisted: r.assisted || (study.transfer && practiced.current) || false,
      lights: hints || r.assisted,
      challenge: mode === "challenge",
    });
  }
  live.current = {
    tap,
    chord: !calibrating.current && target.length > 1,
    paused: paused || demo || playing,
  };
  async function connect(type) {
    disconnect();
    warn("");
    if (device === type) return;
    const token = request.current;
    listen("...");
    tick(false);
    const detect = (event) => {
      if (token !== request.current || live.current.paused) return;
      const { notes, delay, incomplete } = readStrike(event, type);
      const r = run.current;
      const pos = r.from + r.times.length;
      if (!notes.length) {
        // No pitch penalty, and don't count extra time spent repeating an
        // unclear signal as a late strike.
        if (!calibrating.current) r.uncertain.add(pos);
        reading(c[1]);
        return;
      }
      if (calibrating.current) {
        calibrating.current = false;
        reading(`✓ ${c[13]} · ${notes.join(" + ")} · ${Math.round(delay)} ms`);
        if (r.times.length) r.uncertain.add(pos);
        return;
      }
      reading(incomplete ? c[1] : "");
      if (incomplete && live.current.chord) r.uncertain.add(pos);
      live.current.tap(notes, delay, type);
    };
    const ok = await (type === "mic"
      ? startMicListener(detect, null, null, {
          chordDue: () => live.current.chord,
        })
      : startMidiListener(detect, null));
    const cleanup = ok && _practiceStop[type];
    if (token !== request.current) {
      if (cleanup) {
        cleanup();
        if (_practiceStop[type] === cleanup) _practiceStop[type] = null;
      }
      return;
    }
    if (ok) {
      stop.current = () => {
        cleanup?.();
        if (_practiceStop[type] === cleanup) _practiceStop[type] = null;
      };
      calibrating.current = true;
      reading(c[0]);
      listen(type);
    } else {
      listen("");
      warn(type + " · " + c[15]);
    }
  }
  const modes = ["watch", "listen", "play", "memory", "challenge"];
  return (
    <div className="lv-stack">
      <div className="lv-row lv-title">
        <b>{study.title}</b>
        {!study.songId && !boss && !focus && !intro && (
          <>
            <button
              onClick={() =>
                changeKey({ mode: demo ? "play" : mode, lights, bpm })
              }
            >
              {study.variant ? "G" : "C"} ↔
            </button>
            {kind !== "progression" && (
              <button
                onClick={() =>
                  changeHand({ mode: demo ? "play" : mode, lights, bpm })
                }
              >
                {hand === "left" ? "L" : "R"} ↔
              </button>
            )}
          </>
        )}
      </div>
      {previousSpot != null &&
        !run.current.start &&
        !demo &&
        !playing &&
        !memory &&
        !paused && (
          <button
            onClick={() => {
              if (allow()) repair(bpm);
            }}
          >
            ◎ {w[25]} ·{" "}
            <bdi>
              {steps
                .slice(
                  Math.max(0, previousSpot - 1),
                  Math.max(2, previousSpot + 1)
                )
                .map(nameOf)
                .join(" → ")}
            </bdi>
          </button>
        )}
      {study.focusSteps?.includes(index) && !hidden && !focus && (
        <small>
          ♫ {w[25]} · {nameOf(target)}
        </small>
      )}
      {run.current.from > 0 && (
        <div className="lv-row">
          <small>{c[10]}</small>
          <button onClick={() => reset(mode)}>↻ {c[7]}</button>
        </div>
      )}
      {!boss && !focus && !intro && (
        <div className="lv-tabs">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => (i < 2 ? example(m) : reset(m))}
            >
              {w[i + 1]}
            </button>
          ))}
        </div>
      )}
      {kind === "interval" && memory && !focus && (
        <button
          className="lv-main"
          disabled={playing}
          onClick={() => {
            if (!allow()) return;
            disconnect();
            reset("memory");
            play(true);
            function echo(i) {
              if (i >= steps.length) {
                play(false);
                return;
              }
              sound(steps[i]);
              timer.current = setTimeout(
                () => echo(i + 1),
                (60000 * beats[i]) / bpm
              );
            }
            echo(0);
          }}
        >
          <Volume2 size={17} /> {w[2]} · {w[4]}
        </button>
      )}
      {focus && (
        <b>
          {playing ? w[1] : c[14]} · {loops}/2 · {countdown}s
        </b>
      )}
      {game && !demo && !paused ? (
        <Flight
          kind={kind}
          held={run.current.held}
          steps={steps}
          index={index}
          combo={run.current.combo}
          miss={run.current.miss}
          hidden={hidden}
        />
      ) : hidden || paused ? (
        <div className="lv-panel">
          <Gem n={demo ? 2 : 0} />
          <h3>
            {paused
              ? "Ⅱ"
              : demo
              ? w[6]
              : w[4] + " · " + (index + 1) + " / " + steps.length}
          </h3>
        </div>
      ) : (
        <div className="lv-panel lv-sheet">
          <LabStaff steps={steps} index={index} beats={beats} hand={hand} />
        </div>
      )}
      {mode === "listen" && !playing ? (
        <div className="lv-row">
          {[...new Set(steps.map(nameOf))].map((n) => (
            <button
              key={n}
              disabled={ear !== null}
              onClick={() => hear(n === nameOf(steps[end]))}
            >
              {n}
            </button>
          ))}
          {ear != null && (
            <bdi dir="ltr">{ear ? "✓" : "× " + nameOf(steps[end])}</bdi>
          )}
        </div>
      ) : (
        <div className="lv-guide">
          {!hidden && !paused && fingers && (
            <LabHand hand={hand} finger={fingers[index]} />
          )}
          <div>
            <b dir="ltr">
              {!hidden && !paused
                ? (lang === "th" ? "กด " : "") +
                  nameOf(target) +
                  (fingers
                    ? (lang === "th" ? " · นิ้ว " : " · ") +
                      [fingers[index]].flat().join(" + ")
                    : "")
                : ""}
            </b>
            <div>
              {hand === "both"
                ? "L + R"
                : lang === "th"
                ? hand === "left"
                  ? "มือซ้าย"
                  : "มือขวา"
                : hand === "left"
                ? "L"
                : "R"}{" "}
              · {index + 1}/{steps.length} <strong role="status">{last}</strong>
            </div>
          </div>
        </div>
      )}
      {demo && !playing && (
        <div className="lv-row">
          {mode === "watch" && (
            <button onClick={() => example("listen")}>♪ {w[2]}</button>
          )}
          <button
            className="lv-main"
            onClick={() => {
              light(true);
              reset("play");
            }}
          >
            ▶ {w[3]}
          </button>
        </div>
      )}
      <LabKeyboard
        notes={steps.flat()}
        active={(hints || reveal === index) && !paused ? target : []}
        onTap={(n) => tap([n])}
        compact={!!game}
        labels={!hidden}
      />
      {!demo &&
        !paused &&
        !hints &&
        !boss &&
        reveal !== index &&
        run.current.errors[index] >= 2 && (
          <button
            onClick={() => {
              run.current.assisted = true;
              hint(index);
            }}
          >
            {c[9]}
          </button>
        )}
      {test && <div role="status">{test}</div>}
      <div className="lv-row lv-controls" dir="ltr">
        <button
          aria-label="− BPM"
          disabled={bpm <= 45 || demo || playing}
          onClick={() => {
            reset(mode);
            speed(Math.max(45, bpm - 5));
          }}
        >
          −
        </button>
        <b>{bpm} BPM</b>
        <button
          aria-label="+ BPM"
          disabled={bpm >= 132 || demo || playing}
          onClick={() => {
            reset(mode);
            speed(Math.min(132, bpm + 5));
          }}
        >
          +
        </button>
        <button
          aria-label={w[13]}
          disabled={device === "mic"}
          aria-pressed={click}
          onClick={() => {
            getAC();
            tick(!click);
          }}
        >
          <Metronome size={18} />
        </button>
        <button
          aria-label={w[7]}
          onClick={() => (demo ? example(mode) : reset(mode))}
        >
          <RotateCcw size={17} />
        </button>
        <button
          disabled={playing && !demo}
          className="lv-main"
          aria-label={w[10]}
          onClick={() => (demo ? reset("play") : hold())}
        >
          {demo || paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      </div>
      {focus && (
        <button className="lv-main" onClick={leaveFocus}>
          {c[6]} →
        </button>
      )}
      <div className="lv-row">
        {!demo && (
          <>
            <button
              disabled={device === "..." || playing}
              aria-pressed={device === "mic"}
              aria-label="Mic"
              onClick={() => connect("mic")}
            >
              <Mic size={17} />
            </button>
            <button
              disabled={device === "..." || playing}
              aria-pressed={device === "midi"}
              onClick={() => connect("midi")}
            >
              MIDI
            </button>
            {error}
          </>
        )}
        {mode === "play" && !boss && !focus && !intro && (
          <button
            aria-pressed={lights}
            onClick={() => {
              reset("play");
              light(!lights);
            }}
          >
            {w[28]}
          </button>
        )}
        {!boss && !focus && !intro && (
          <>
            {!study.songId && <button onClick={toQuiz}>♫ {c[18]}</button>}
            {!game && <button onClick={toSong}>♫ {w[8]}</button>}
            <button onClick={toLesson}>{w[27]} →</button>
          </>
        )}
      </div>
    </div>
  );
}
export function PathLab({
  sessionBar=null, onClock=null, onRound=null, studioSlow=false,
  owner,
  lang,
  topics,
  initial,
  entry,
  onClose,
  onLesson,
  onSongs = null,
  level = 1,
  guestStart = null,
  gameTitle = null,
}) {
  const w = labWords(lang);
  const [data, refresh] = useState(() => readLab(owner));
  const [id, pick] = useState(initial);
  const [initialState] = useState(() => {
    const cursor =
      entry === "resume" ? checkResume(data.resume, initial) : null;
    const song =
      cursor?.view === "song" ? restoreSong(initial, level, cursor.song) : null;
    const saved = cursor?.view === "song" && !song ? null : cursor;
    return { saved, song };
  });
  const [saved, prepare] = useState(initialState.saved);
  const [view, scene] = useState(
    entry === "resume"
      ? initialState.song
        ? "play"
        : saved?.view || "play"
      : entry
  );
  const [variant, transpose] = useState(
    entry !== "intro" && !!(saved?.variant ?? data[id]?.variant)
  );
  const [hand, switchHand] = useState(
    entry !== "intro" && (saved?.hand || data[id]?.hand) === "left"
      ? "left"
      : "right"
  );
  const [theory, answer] = useState(
      typeof saved?.theory === "boolean" ? saved.theory : null
    ),
    [minor, lower] = useState(!!saved?.minor);
  const [song, arrange] = useState(initialState.song),
    [result, grade] = useState(null),
    [focus, loop] = useState(null);
  const [boss, fight] = useState(false);
  const checkpoint = useRef(null);
  const practiceOnly = useRef(false);
  const scroll = useRef(null),
    paid = useRef("");
  const topic = topics.find((t) => t.id === id) || topics[0];
  const game = view === "game";
  const quizRequired =
    view === "theory" || (topic.read && theory === null && !song);
  const intro = view === "intro" && id === "scale";
  const rec = data[id] || {};
  const study = song || {
    ...studyFor(id, hand, variant),
    variant,
    bpm: studioSlow? Math.max(45,(rec.bpm||72)-12):rec.bpm || 72,
  };
  if (intro) {
    study.steps = study.steps.slice(0, 3);
    study.beats = study.beats.slice(0, 3);
    study.fingers = study.fingers.slice(0, 3);
    study.bpm = 60;
  }
  if (minor && id === "triad" && !song) {
    study.title = variant ? "Gm" : "Cm";
    study.steps = study.steps
      .slice(0, 3)
      .map((s, i) =>
        i === 1
          ? [
              variant
                ? "Bb" + (hand === "left" ? 3 : 4)
                : "Eb" + (hand === "left" ? 3 : 4),
            ]
          : s
      );
  }
  if (gameTitle && id === "progression" && !song) {
    const bass = studyFor(id, "left", variant);
    Object.assign(study, bass);
  }
  const range = focus ? focusRange(study.steps.length, focus.spot) : null;
  const lesson = focus
    ? {
        ...study,
        ...Object.fromEntries(
          ["steps", "beats", "fingers"].map((k) => [
            k,
            study[k]?.slice(...range),
          ])
        ),
        bpm: Math.max(45, focus.bpm - 10),
      }
    : study;
  useEffect(() => {
    scroll.current?.scrollTo(0, 0);
  }, [view, id, result, focus]);
  function allow() {
    const activity = song?.songId || id;
    if (paid.current === activity) return true;
    if (guestStart && !guestStart(song ? "song" : game ? "lab_game" : "lab"))
      return false;
    paid.current = activity;
    return true;
  }
  function saveCursor(cursor) {
    saveLab(owner, {
      resume: {
        ...cursor,
        id,
        at: Date.now(),
        variant,
        minor,
        theory,
        view: song ? "song" : game ? "game" : "play",
        song: song?.resume,
        songId: song?.songId,
      },
    });
  }
  function toggleGame() {
    grade(null);
    prepare(null);
    scene(game ? "play" : "game");
  }
  function toSong() {
    prepare(null);
    grade(null);
    arrange(null);
    scene("song");
  }
  function begin(t, isBoss) {
    prepare(null);
    pick(t.id);
    fight(isBoss);
    grade(null);
    answer(null);
    lower(false);
    transpose(false);
    switchHand("right");
    scene(t.read ? "theory" : isBoss ? "game" : "play");
  }
  function finish(stats) {
    onRound?.(stats);
    const lab = readLab(owner);
    const clear = lab.resume?.id === id ? { resume: null } : {};
    prepare(null);
    if (stats.intro || stats.partial) {
      if (stats.partial) practiceOnly.current = true;
      refresh(
        saveLab(owner, {
          ...clear,
          ...(stats.intro ? { introDone: true } : {}),
        })
      );
      grade(stats);
      return;
    }
    const t = Date.now(),
      at = stats.spot;
    const transition = study.steps
      .slice(Math.max(0, at - 1), Math.max(2, at + 1))
      .map(nameOf)
      .join(" → ");
    const rank = minor
      ? 0
      : mastery({
          ...stats,
          variant,
          previous: rec.rank || 0,
          heard: stats.ear === true,
          due: t >= rec.due,
          quiz: !topic.read || theory === true,
        });
    const pass =
      boss &&
      stats.notes >= 85 &&
      stats.rhythm >= 75 &&
      stats.spread <= 350 &&
      (!topic.read || theory === true);
    const won = pass && topic === topics[topics.length - 1];
    const progress = {
      ...advance(
        rec,
        stats.score,
        stats.bpm,
        true,
        stats.memory,
        variant,
        stats.ear,
        t,
        rank
      ),
      variant,
      hand,
      notes: stats.notes,
      rhythm: stats.rhythm,
      ear: stats.ear,
      memory: stats.memory,
      issue: stats.issue,
      spot: stats.spot,
      lights: stats.lights,
      assisted: stats.assisted,
      source: stats.source,
      stars:
        topic.read && theory !== true
          ? rec.stars
          : skillStars(rec, stats, variant),
      best: Math.max(rec.best || 0, rec.score || 0, stats.score),
    };
    const history = Array.isArray(lab.rounds) ? lab.rounds : [];
    const transfer = !!song?.transfer;
    const transferPass =
      transfer &&
      !practiceOnly.current &&
      stats.memory &&
      !stats.assisted &&
      !stats.lights &&
      stats.notes >= 85 &&
      stats.rhythm >= 75 &&
      stats.spread <= 350 &&
      !history.some(
        (r) =>
          r?.songId === song.songId &&
          (!Number.isInteger(r.firstBar) ||
            !Number.isInteger(r.endBar) ||
            (r.firstBar < song.endBar && r.endBar > song.firstBar))
      );
    const row = {
      ...stats,
      at: t,
      id,
      variant: !song && variant,
      minor: !song && minor,
      theory: song ? null : theory,
      view: song ? "song" : boss ? "boss" : game ? "game" : "play",
      songId: song?.songId,
      firstBar: song?.firstBar,
      endBar: song?.endBar,
      ...(song && { transfer, transferPass }),
    };
    refresh(
      saveLab(owner, {
        ...clear,
        ...(!song && !minor ? { [id]: progress } : {}),
        ...(won ? { ["boss-" + topic.group]: true } : {}),
        rounds: [...history.slice(-299), row],
      })
    );
    grade({
      ...row,
      expected: study.steps[at].join(" + "),
      quizRetry: topic.read && theory !== true && !song,
      boss,
      pass,
      won,
      transition,
      song: song || minor,
      progress: song || minor ? null : progress,
    });
  }
  function back() {
    checkpoint.current?.();
    if (focus) {
      loop(null);
      return;
    }
    if (song) {
      grade(null);
      prepare(null);
      arrange(null);
      scene(entry === "trial" ? "trial" : "song");
      return;
    }
    if (
      view === "song" &&
      entry !== "song" &&
      entry !== "resume" &&
      entry !== "trial"
    ) {
      scene(entry === "intro" ? "play" : entry);
      return;
    }
    if (entry === "boss" && view !== "boss") {
      grade(null);
      fight(false);
      scene("boss");
      return;
    }
    onClose();
  }
  const title = boss
    ? "Harmony Titan · " + (topics.indexOf(topic) + 1) + "/" + topics.length
    : gameTitle || topic.title;
  return (
    <div className="pathpage lp3" ref={scroll}>
      <div className="plab">
        {sessionBar}
        {view === "song" || view === "trial" ? (
          <LabSong
            trial={view === "trial"}
            owner={owner}
            id={id}
            lang={lang}
            bpm={rec.bpm}
            level={level}
            onClose={back}
            onLibrary={onSongs}
            onStart={(selection) => {
              if (
                paid.current !== selection.songId &&
                guestStart &&
                !guestStart("song")
              )
                return;
              paid.current = selection.songId;
              practiceOnly.current = false;
              prepare(null);
              arrange(selection);
              scene("play");
            }}
          />
        ) : (
          <>
            <header className="lv-head">
              <button aria-label={w[26]} onClick={back}>
                <ArrowLeft size={20} />
              </button>
              <strong>{title}</strong>
              {!gameTitle &&
              !boss &&
              view !== "boss" &&
              !quizRequired &&
              !intro &&
              !song &&
              !result &&
              !focus ? (
                <button aria-label={w[0]} onClick={toggleGame}>
                  <Gamepad2 size={20} />
                </button>
              ) : (
                <Gem n={medal[rec.rank || 0]} />
              )}
            </header>
            {view === "boss" ? (
              <Boss topics={topics} data={data} w={w} begin={begin} />
            ) : quizRequired ? (
              <Quiz
                key={id}
                allow={allow}
                topic={topic}
                topics={topics}
                lang={lang}
                w={w}
                onLesson={onLesson}
                onAnswer={(m, first) => {
                  if (!allow()) return;
                  prepare(null);
                  answer(first);
                  lower(m);
                  transpose(false);
                  scene(boss || game ? "game" : "play");
                }}
              />
            ) : result ? (
              <Result
                c={by(coachCopy, lang).split("|")}
                result={result}
                w={w}
                focus={() => {
                  loop(result);
                  grade(null);
                }}
                retry={() => {
                  if (result.intro) scene("play");
                  else if (result.quizRetry) answer(null);
                  grade(null);
                }}
                adapt={(settings) => {
                  prepare({
                    ...settings,
                    bpm: result.progress?.bpm || result.bpm,
                  });
                  grade(null);
                }}
                toggleGame={toggleGame}
                toSong={toSong}
                next={() =>
                  result.intro
                    ? grade(null)
                    : begin(topics[topics.indexOf(topic) + 1], true)
                }
                lesson={() => onLesson(id)}
              />
            ) : (
              <Trainer onClock={onClock}
                key={[id, hand, variant, view, !!focus].join("-")}
                study={lesson}
                checkpoint={checkpoint}
                saveCursor={saveCursor}
                previousSpot={
                  !intro &&
                  !song &&
                  !saved &&
                  !minor &&
                  !focus &&
                  !game &&
                  !boss &&
                  rec.issue &&
                  rec.hand === hand &&
                  rec.variant === variant &&
                  Number.isInteger(rec.spot) &&
                  study.steps[rec.spot]
                    ? rec.spot
                    : null
                }
                repair={(bpm) => loop({ spot: rec.spot, bpm })}
                saved={focus ? null : saved}
                intro={intro}
                w={w}
                kind={gameTitle ? id : null}
                allow={allow}
                lang={lang}
                startMode={
                  (view === "memory" ||
                    song?.transfer ||
                    (gameTitle && id === "interval")) &&
                  !focus
                    ? "memory"
                    : "play"
                }
                boss={boss}
                game={game && !focus}
                focus={focus}
                done={finish}
                changeKey={(settings) => {
                  prepare(settings);
                  transpose(!variant);
                }}
                changeHand={(settings) => {
                  prepare(settings);
                  switchHand(hand === "right" ? "left" : "right");
                }}
                leaveFocus={() => loop(null)}
                toLesson={() => {
                  checkpoint.current?.();
                  onLesson(id);
                }}
                toQuiz={() => scene("theory")}
                toSong={toSong}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
