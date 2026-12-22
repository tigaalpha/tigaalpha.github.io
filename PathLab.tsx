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
import { LabSong } from "./LabSong";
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
const mix = (xs) =>
  xs
    .map((value) => ({ value, r: Math.random() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.value);
function Quiz({ topic, topics, lang, w, onAnswer, onLesson }) {
  const [minor, setMinor] = useState(false),
    [response, set] = useState(null);
  const wrong = useRef(false);
  const [choices] = useState(() =>
    mix([topic, ...mix(topics.filter((t) => t.id !== topic.id)).slice(0, 2)])
  );
  const chord = minor ? ["C4", "D#4", "G4"] : ["C4", "E4", "G4"];
  const answer = topic.read ? topic.id : minor ? "E♭" : "E";
  return (
    <div className="lv-stack">
      {topic.read ? (
        <>
          <div className="lab-art art-reader" />
          <h2>{w[29]}</h2>
          <div className="lv-panel">{topic.desc}</div>
        </>
      ) : (
        <>
          <div className="lv-row">
            {["C Major", "C Minor"].map((x, i) => (
              <button
                key={x}
                aria-pressed={minor === !!i}
                onClick={() => {
                  setMinor(!!i);
                  wrong.current = false;
                  set(null);
                  sound(["C4", i ? "D#4" : "E4", "G4"]);
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="lv-panel">
            <h2 dir="ltr">C · {minor ? "E♭" : "E"} · G</h2>
            <p dir="ltr">{minor ? "E ↓ E♭ · 1 ♭3 5" : "E♭ ↑ E · 1 3 5"}</p>
            <button onClick={() => sound(chord)}>
              <Volume2 size={17} />
              {w[2]}
            </button>
          </div>
          <LabKeyboard
            compact
            notes={["C4", "E4", "Eb4", "G4"]}
            active={chord}
            onTap={(n) => sound([n])}
          />
          <strong>{minor ? "C Minor" : "C Major"} · C → ? → G</strong>
        </>
      )}
      <div className="lv-row">
        {(topic.read ? choices : ["D", "E♭", "E"]).map((v) => {
          const key = v.id || v;
          return (
            <button
              key={key}
              aria-pressed={response === key}
              onClick={() => {
                if (key !== answer) wrong.current = true;
                set(key);
              }}
            >
              {v.title || v}
              {response === key ? (key === answer ? " ✓" : " ×") : ""}
            </button>
          );
        })}
      </div>
      {response && response !== answer && <div role="status">{w[7]}</div>}
      <button
        className="lv-main"
        disabled={response !== answer}
        onClick={() => onAnswer(minor, !wrong.current)}
      >
        ▷ {w[10]}
      </button>
      <button onClick={() => onLesson(topic.id)}>
        {w[27]} · {topic.title}
      </button>
    </div>
  );
}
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
function Result({ result: r, w, focus, retry, next, lesson }) {
  const [awards, show] = useState(!!r.challenge && !r.song && !r.boss);
  const rank = r.progress?.rank || 0;
  const targets = thresholds[Math.min(rank, 4)];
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
              : r.spread > 350
              ? w[14] + " · " + r.spread + " ms"
              : r.notes < 85
              ? w[21]
              : r.rhythm < 75
              ? w[22]
              : w[23]}
          </b>
          <h3 dir="ltr">{r.transition}</h3>
          <small dir="ltr">
            {r.delta > 0 ? "+" : ""}
            {r.delta} ms · ♩ {r.progress?.bpm || r.bpm} BPM
          </small>
        </div>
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
      {!r.boss && (
        <button className="lv-main" onClick={focus}>
          ◎ {w[25]} · 45s
        </button>
      )}
      <div className="lv-row">
        <button onClick={retry}>
          <RotateCcw size={16} />
          {w[7]}
        </button>
        <button onClick={lesson}>{w[27]} →</button>
      </div>
    </div>
  );
}
const fresh = () => ({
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
  study,
  w,
  lang,
  kind,
  allow,
  startMode,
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
  const [bpm, speed] = useState(study.bpm);
  const [mode, setMode] = useState(startMode),
    [index, show] = useState(0),
    [last, mark] = useState(""),
    [click, tick] = useState(false);
  const [countdown, setTime] = useState(45),
    [paused, pause] = useState(false),
    [playing, play] = useState(false);
  const [ear, hear] = useState(null),
    [end, setEnd] = useState(0);
  const [lights, light] = useState(true);
  const [device, listen] = useState(""),
    [error, warn] = useState("");
  const run = useRef(fresh()),
    timer = useRef(null),
    live = useRef(null),
    request = useRef(0),
    stop = useRef(null);
  const memory = mode === "memory" || mode === "challenge";
  const demo = mode === "watch" || mode === "listen";
  const hidden = mode === "listen" || memory;
  const hints = mode === "watch" || (mode === "play" && lights);
  const target = steps[index];
  function silence() {
    clearTimeout(timer.current);
    play(false);
  }
  function reset(m) {
    silence();
    pause(false);
    show(0);
    mark("");
    setMode(m);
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
    if (!click || paused || demo || playing || device === "mic") return;
    const beat = setInterval(
      () => playClickAt(getAC().currentTime, false),
      60000 / bpm
    );
    return () => clearInterval(beat);
  }, [click, bpm, paused, demo, device, playing]);
  useEffect(() => {
    if (!focus || paused || demo) return;
    const interval = setInterval(
      () => setTime((n) => Math.max(0, n - 1)),
      1000
    );
    return () => clearInterval(interval);
  }, [focus, paused, demo]);
  useEffect(() => {
    if (focus && countdown === 0) leaveFocus();
  }, [focus, countdown]);
  function hold() {
    const r = run.current;
    if (paused) r.offset += performance.now() - r.paused;
    else r.paused = performance.now();
    pause(!paused);
  }
  function tap(notes, delay = 0, external = false) {
    const r = run.current;
    if (paused || demo || playing || r.done) return;
    if (!allow()) return;
    const expected = transposeNotes(steps[r.times.length], 0);
    const now =
      performance.now() - Math.max(0, Math.min(delay, 450)) - r.offset;
    if (!r.start) r.start = now;
    if (!external) sound(notes);
    for (const n of notes) {
      if (!expected.includes(n)) {
        r.miss++;
        r.errors[r.times.length] = (r.errors[r.times.length] || 0) + 1;
        r.combo = 0;
        mark("× " + n);
        continue;
      }
      if (!r.held.size) r.first = now;
      r.held.add(n);
      mark("✓ " + steps[r.times.length][expected.indexOf(n)]);
    }
    if (r.held.size < expected.length) return;
    if (expected.length > 1)
      r.spread = Math.max(r.spread || 0, Math.round(now - r.first));
    r.hits += expected.length;
    r.held.clear();
    r.times.push(r.first);
    r.combo++;
    if (r.times.length < steps.length) {
      show(r.times.length);
      return;
    }
    if (focus) {
      reset("play");
      return;
    }
    r.done = true;
    const stats = gradeRound({
      times: r.times,
      miss: r.miss,
      bpm,
      beats,
      attacks: r.hits,
    });
    const spot = r.miss
      ? r.errors.indexOf(Math.max(...Array.from(r.errors, (x) => x || 0)))
      : stats.spot;
    done({
      ...stats,
      spot,
      spread: r.spread,
      seconds: Math.max(0, Math.round((now - r.start) / 1000)),
      bpm,
      ear,
      memory,
      lights: hints,
      challenge: mode === "challenge",
    });
  }
  live.current = { tap, chord: target.length > 1 };
  async function connect(type) {
    disconnect();
    warn("");
    if (device === type) return;
    const token = request.current;
    listen("...");
    tick(false);
    const detect = (e) => {
      if (token !== request.current || e.uncertain) return;
      const notes = (e.notes || [e.note]).filter((n) => !e.weak?.includes(n));
      if (notes.length) live.current.tap(notes, e.latencyMs, true);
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
      listen(type);
    } else {
      listen("");
      warn(type + " ×");
    }
  }
  const modes = ["watch", "listen", "play", "memory", "challenge"];
  return (
    <div className="lv-stack">
      <div className="lv-row lv-title">
        <b>{study.title}</b>
        {!study.songId && !boss && !focus && (
          <>
            <button onClick={changeKey}>{study.variant ? "G" : "C"} ↔</button>
            {kind !== "progression" && (
              <button onClick={changeHand}>
                {hand === "left" ? "L" : "R"} ↔
              </button>
            )}
          </>
        )}
      </div>
      {!boss && !focus && (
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
          {w[25]} · {countdown}s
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
          {ear != null && (ear ? "✓" : "×")}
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
      <LabKeyboard
        notes={steps.flat()}
        active={hints && !paused ? target : []}
        onTap={(n) => tap([n])}
        compact={!!game}
        labels={!hidden}
      />
      <div className="lv-row lv-controls" dir="ltr">
        <button
          aria-label="− BPM"
          disabled={bpm <= 45 || demo}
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
          disabled={bpm >= 132 || demo}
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
      {focus ? (
        <button onClick={leaveFocus}>{w[10]} →</button>
      ) : (
        <div className="lv-row">
          {!demo && (
            <>
              <button
                disabled={device === "..."}
                aria-pressed={device === "mic"}
                aria-label="Mic"
                onClick={() => connect("mic")}
              >
                <Mic size={17} />
              </button>
              <button
                disabled={device === "..."}
                aria-pressed={device === "midi"}
                onClick={() => connect("midi")}
              >
                MIDI
              </button>
              {error}
            </>
          )}
          {mode === "play" && !boss && !game && !study.songId && (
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
          {!boss && !game && <button onClick={toSong}>♫ {w[8]}</button>}
          {!boss && <button onClick={toLesson}>{w[27]} →</button>}
        </div>
      )}
    </div>
  );
}
export function PathLab({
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
  const [view, scene] = useState(entry);
  const [variant, transpose] = useState(!!data[id]?.variant);
  const [hand, switchHand] = useState(
    data[id]?.hand === "left" ? "left" : "right"
  );
  const [theory, answer] = useState(null),
    [minor, lower] = useState(false);
  const [song, arrange] = useState(null),
    [result, grade] = useState(null),
    [focus, loop] = useState(null);
  const [boss, fight] = useState(false);
  const scroll = useRef(null),
    paid = useRef("");
  const topic = topics.find((t) => t.id === id) || topics[0];
  const game = view === "game";
  const rec = data[id] || {};
  const study = song || {
    ...studyFor(id, hand, variant),
    variant,
    bpm: rec.bpm || 72,
  };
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
  if (gameTitle && id === "progression") {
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
    if (song || paid.current === id) return true;
    if (guestStart && !guestStart(game ? "lab_game" : "lab")) return false;
    paid.current = id;
    return true;
  }
  function begin(t, isBoss) {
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
          quiz: !topic.read || theory !== null,
        });
    const pass =
      boss && stats.notes >= 85 && stats.rhythm >= 75 && stats.spread <= 350;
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
    };
    const row = {
      ...stats,
      at: t,
      id,
      variant: !song && variant,
      theory,
      songId: song?.songId,
    };
    const history = readLab(owner).rounds;
    refresh(
      saveLab(owner, {
        ...(!song && !minor ? { [id]: progress } : {}),
        ...(won ? { ["boss-" + topic.group]: true } : {}),
        rounds: [...(Array.isArray(history) ? history.slice(-299) : []), row],
      })
    );
    grade({
      ...stats,
      boss,
      pass,
      won,
      transition,
      song: song || minor,
      progress: song || minor ? null : progress,
    });
  }
  function back() {
    if (focus) {
      loop(null);
      return;
    }
    if (song) {
      grade(null);
      arrange(null);
      scene("song");
      return;
    }
    if (view === "song" && entry !== "song") {
      scene(entry);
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
        {view === "song" ? (
          <LabSong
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
              !song &&
              !result &&
              !focus ? (
                <button
                  aria-label={w[0]}
                  onClick={() => scene(game ? "play" : "game")}
                >
                  <Gamepad2 size={20} />
                </button>
              ) : (
                <Gem n={medal[rec.rank || 0]} />
              )}
            </header>
            {view === "boss" ? (
              <Boss topics={topics} data={data} w={w} begin={begin} />
            ) : view === "theory" ? (
              <Quiz
                topic={topic}
                topics={topics}
                lang={lang}
                w={w}
                onLesson={onLesson}
                onAnswer={(m, first) => {
                  answer(first);
                  lower(m);
                  transpose(false);
                  scene(boss ? "game" : "play");
                }}
              />
            ) : result ? (
              <Result
                result={result}
                w={w}
                focus={() => {
                  loop(result);
                  grade(null);
                }}
                retry={() => grade(null)}
                next={() => begin(topics[topics.indexOf(topic) + 1], true)}
                lesson={() => onLesson(id)}
              />
            ) : (
              <Trainer
                key={[id, hand, variant, view, !!focus].join("-")}
                study={lesson}
                w={w}
                kind={gameTitle ? id : null}
                allow={allow}
                lang={lang}
                startMode={
                  (view === "memory" || (gameTitle && id === "interval")) &&
                  !focus
                    ? "memory"
                    : "play"
                }
                boss={boss}
                game={game && !focus}
                focus={focus}
                done={finish}
                changeKey={() => transpose(!variant)}
                changeHand={() =>
                  switchHand(hand === "right" ? "left" : "right")
                }
                leaveFocus={() => loop(null)}
                toLesson={() => onLesson(id)}
                toSong={() => {
                  arrange(null);
                  scene("song");
                }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
