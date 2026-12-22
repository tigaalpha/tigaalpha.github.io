import React, { useState, useEffect, useRef } from "react";
import { getAC, playPianoNote, noteToMidi } from "./music-engine";
import {
  studies,
  readLab,
  saveLab,
  gradeRound,
  advance,
  weekly,
} from "./path-lab";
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
const medals = ["", "🥉", "🥈", "🥇", "💎", "🏆"];
const keyboard = "C D E F G A B C5 D5 E5 F5 G5 A5 B5".split(" ");
const tone = (key, hand) =>
  key.replace("5", "") +
  ((key.endsWith("5") ? 5 : 4) - (hand === "left" ? 1 : 0));
export function PathLab({
  owner,
  lang,
  topics,
  initial,
  onClose,
  onSongs,
  onLesson,
}) {
  const w = labWords(lang);
  const [data, setData] = useState(() => readLab(owner));
  const [id, select] = useState(initial);
  const [boss, battle] = useState(false);
  const bossKey = "boss-" + topics[0].group;
  const bossIndex = topics.findIndex((t) => t.id === id);

  const rec = data[id] || {};
  const base = studies[id] || studies.benefits;
  const [bpm, speed] = useState(rec.bpm || 72);
  const [hand, side] = useState(data.hand || "right");
  const [midi, connect] = useState(null);
  const [device, status] = useState("");
  const [phase, set] = useState(0);
  const song = (topicId) =>
    ({
      scale: "study:Ode to Joy",
      interval: "study:Twinkle",
      triad: "triad",
      seventh: "seventh",
      progression: "chords-major",
      tension: "seventh",
      blockchord: "triad",
      slashchord: "triad",
      padchord: "chords-minor",
    }[topicId] || "study:Frère Jacques");
  const [index, point] = useState(-1);
  const [feedback, say] = useState("");
  const [variant, transpose] = useState(!!rec.variant);
  const [result, finish] = useState(null);
  const [focus, narrow] = useState(rec.score < 50);
  const [heard, ear] = useState(false);
  const [earEnd, endAt] = useState(0);
  const [quiz, answer] = useState(false);
  const [question, ask] = useState(() =>
    Math.floor(Math.random() * topics.length)
  );
  const [help, guide] = useState(rec.score < 85 || !rec.rank);
  const dialog = useRef(null),
    timer = useRef(null),
    run = useRef(null);
  const board = keyboard.map((k) => (variant && k === "F5" ? "F#5" : k));
  const notes = base[1]
    .split(" ")
    .map((ch) =>
      ch.split("+").map((k) => board[keyboard.indexOf(k) + (variant ? 4 : 0)])
    );
  const start = focus ? Math.max(0, (rec.spot || 1) - 1) : 0;
  const seq = focus ? notes.slice(start, start + 3) : notes;
  const topic = topics.find((t) => t.id === id);
  function stop() {
    clearInterval(timer.current);
    point(-1);
    run.current = null;
    say("");
  }
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => {
      clearInterval(timer.current);
      el.close();
    };
  }, []);
  const won = boss && bossIndex === topics.length - 1 && result?.score >= 85;
  function change(next, challenge = false) {
    battle(challenge);
    stop();
    select(next);
    ask(Math.floor(Math.random() * topics.length));
    speed(data[next]?.bpm || 72);
    set(0);
    finish(null);
    transpose(!!data[next]?.variant);
    narrow(false);
    ear(false);
    answer(false);
    guide(!(data[next]?.rank >= 2));
  }
  function demo(mode) {
    stop();
    try {
      getAC();
    } catch {}
    set(mode);
    finish(null);
    const length =
      mode === 1
        ? Math.min(
            seq.length,
            2 + Math.floor(Math.random() * Math.max(1, seq.length - 1))
          )
        : seq.length;
    if (mode === 1) {
      endAt(length - 1);
      ear(false);
    }
    let i = 0;
    function tick() {
      if (i >= length) {
        clearInterval(timer.current);
        point(-1);
        return;
      }
      (mode === 1 ? seq[i].slice(0, 1) : seq[i]).forEach((k) =>
        playPianoNote(tone(k, hand), 0.45)
      );
      point(i++);
    }
    tick();
    timer.current = setInterval(tick, 60000 / bpm);
  }
  function begin(mode) {
    stop();
    try {
      getAC();
    } catch {}
    set(mode);
    point(0);
    finish(null);
    run.current = {
      i: 0,
      times: [],
      miss: 0,
      held: new Set(),
      spreads: [],
      bad: [],
    };
  }
  function tap(k) {
    const r = run.current;
    if (!r) return;
    const now = performance.now();
    playPianoNote(tone(k, hand), 0.38);
    const chord = seq[r.i];
    if (
      phase === 4 &&
      !r.held.size &&
      r.times.length &&
      Math.abs(now - r.times.at(-1) - 60000 / bpm) > (60000 / bpm) * 0.3
    )
      r.bad.push(r.i);
    if (!chord.includes(k)) {
      r.miss++;
      r.bad.push(r.i);
      say("✕ " + k + (phase === 2 ? " → " + chord.join("+") : ""));
      return;
    }
    if (r.held.has(k)) return;
    if (!r.held.size) r.first = now;
    r.held.add(k);
    if (r.held.size < chord.length) {
      say("✓ " + [...r.held].join("+"));
      return;
    }
    if (chord.length > 1) r.spreads.push(now - r.first);
    r.held.clear();
    r.times.push(r.first);
    const g = gradeRound({ ...r, bpm });
    const diff =
      r.times.length > 1
        ? Math.round(r.first - r.times.at(-2) - 60000 / bpm)
        : 0;
    say(
      Math.abs(diff) > 180 ? "⏱ " + (diff > 0 ? "+" : "") + diff + " ms" : "✓"
    );
    if (++r.i < seq.length) {
      point(r.i);
      return;
    }
    run.current = null;
    point(-1);
    const spread = r.spreads.length ? Math.round(Math.max(...r.spreads)) : null;
    const score =
      spread > 350 ||
      g.notes < 80 ||
      (boss && (phase !== 4 || (topic.read && !quiz)))
        ? Math.min(84, g.score)
        : g.score;

    const next = advance(
      rec,
      score,
      bpm,
      !focus,
      phase >= 3,
      variant && phase === 4,
      heard && (!topic.read || quiz)
    );
    const spot = r.bad[0] ?? g.spot;
    if (!focus) {
      setData(
        saveLab(owner, {
          ...(boss && bossIndex === topics.length - 1 && score >= 85
            ? { [bossKey]: true }
            : {}),
          [id]: {
            ...next,
            variant,
            spot,
            notes: g.notes,
            rhythm: g.rhythm,
            ear: heard,
            memory: phase >= 3,
          },
          hand,
        })
      );
      speed(next.bpm);
      guide(score < 85);
    }
    finish({ ...g, score, spot, spread, timingAt: g.spot });
    say(phase === 4 && score >= 85 && !focus ? "★ ★ ★" : "");
  }
  // Attach only after the learner requests MIDI. Do not replace the app's listeners.
  useEffect(() => {
    if (!midi) return;
    const inputs = Array.from(midi.inputs.values()) as MIDIInput[];
    function message(e) {
      const [cmd, n, v] = e.data;
      if ((cmd & 240) !== 144 || !v || !run.current) return;
      const key = keys.find((k) => noteToMidi(tone(k, hand)) === n);
      if (key) tap(key);
      else {
        run.current.miss++;
        say("✕ MIDI " + n);
      }
    }
    inputs.forEach((input) => input.addEventListener("midimessage", message));
    return () =>
      inputs.forEach((input) =>
        input.removeEventListener("midimessage", message)
      );
  });
  const last = (seq[earEnd] || seq[0])[0];
  const keys = board.filter((k) => seq.flat().includes(k));
  const clear = topics.every((t) => data[t.id]?.rank >= 1);
  const other = topics.find((t) => !data[t.id]?.rank && t.id !== id);
  return (
    <dialog className="plab" ref={dialog} onCancel={onClose}>
      <header>
        <b>
          ⚡ {w[0]} {medals[rec.rank] || ""} {clear ? "🏅" : ""}
        </b>
        <button aria-label={w[26]} onClick={onClose}>
          ✕
        </button>
      </header>
      <select
        aria-label={w[27]}
        disabled={boss}
        value={id}
        onChange={(e) => change(e.target.value)}
      >
        {topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title} {medals[data[t.id]?.rank] || ""}
          </option>
        ))}
      </select>
      {clear && (
        <div className="labrow">
          <button
            aria-pressed={boss}
            onClick={() => change(boss ? id : topics[0].id, !boss)}
          >
            {boss ? "✕" : "⚔"} BOSS {data[bossKey] ? "🏆" : ""}{" "}
            {boss && bossIndex + 1 + " / " + topics.length}
          </button>
        </div>
      )}
      <p>{topic.desc}</p>
      {topic.read && !quiz && (
        <div>
          {w[29]} · {topics[question].desc}
          <div className="labrow">
            {topics
              .filter(
                (t, i) =>
                  i === question ||
                  i === (question + 1) % topics.length ||
                  i === (question + 2) % topics.length
              )
              .map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    answer(t === topics[question]);
                    say(t === topics[question] ? "✓" : "✕");
                  }}
                >
                  {t.title}
                </button>
              ))}
          </div>
        </div>
      )}
      <b>
        {variant
          ? base[0].replace(
              /[A-G](?=[m/ ·→]|$)/g,
              (x) =>
                ({ C: "G", D: "A", E: "B", F: "C", G: "D", A: "E", B: "F#" }[x])
            )
          : base[0]}
      </b>{" "}
      · {variant ? "C → G" : base[2]}
      {rec.due && (
        <small style={{ display: "block" }}>
          ↻ {w[9]} · {new Date(rec.due).toLocaleDateString(lang)} · {rec.score}%
        </small>
      )}
      <div className="labranks">
        {["🥉", "🥈", "🥇", "💎", "🏆"].map((m, i) => (
          <span key={m} style={{ opacity: rec.rank > i ? 1 : 0.65 }}>
            {m}{" "}
            {[w[3], w[4], w[2] + " + " + w[4], w[24] + " + " + w[5], w[9]][i]}
          </span>
        ))}
      </div>
      <div className="labrow">
        {[1, 2, 3, 4, 5].map((n, i) => (
          <button
            key={n}
            disabled={
              boss && (i === 2 || i === 3 || (i === 4 && topic.read && !quiz))
            }
            aria-pressed={phase === i}
            onClick={() => (i < 2 ? demo(i) : begin(i))}
          >
            {w[n]}
          </button>
        ))}
      </div>
      {phase >= 2 && !result && (
        <div
          className="labbeat"
          style={{ "--beat": 60 / bpm + "s" } as React.CSSProperties}
        >
          <i /> {bpm} BPM · {phase === 4 ? "★ ≥ 85%" : w[13]} · {index + 1}/
          {seq.length}
        </div>
      )}
      <div className="labscore" dir="ltr">
        {phase === 1
          ? w[6]
          : phase >= 3 || (!help && phase === 2)
          ? index < 0
            ? "♪"
            : index + 1 + " / " + seq.length
          : seq.map((ch, i) => (
              <span key={i} className={i === index ? "lit" : ""}>
                {ch.join("+")}
              </span>
            ))}
      </div>
      {phase === 1 && index < 0 && !heard && (
        <div className="labrow">
          {board
            .slice(
              Math.max(0, board.indexOf(last) - 2),
              board.indexOf(last) + 3
            )
            .map((k) => (
              <button
                key={k}
                onClick={() => {
                  ear(k === last);
                  say(k === last ? "✓" : "✕");
                }}
              >
                {k}
              </button>
            ))}
        </div>
      )}
      {phase === 1 && heard && <p>✓ {last}</p>}
      {phase >= 2 && !result && (
        <div className="labkeys" dir="ltr">
          {keys.map((k) => (
            <button
              key={k}
              className={
                phase === 2 && help && seq[index]?.includes(k) ? "lit" : ""
              }
              onPointerDown={(e) => {
                if (e.button === 0) tap(k);
              }}
              onClick={(e) => {
                if (!e.detail) tap(k);
              }}
            >
              {k}
            </button>
          ))}
        </div>
      )}
      {phase >= 2 && !result && (
        <progress
          max={seq.length}
          value={Math.max(0, index)}
          style={{ width: "100%", accentColor: "#bb482c" }}
        />
      )}
      <div role="status">{feedback}</div>
      {result && (
        <section>
          <strong>
            {result.score}% · {focus ? w[25] : medals[rec.rank]}
          </strong>
          <p>
            {w[14]} {result.notes}% · {w[13]} {result.rhythm}%{" "}
            {result.spread != null && " · ↔ " + result.spread + " ms"}
          </p>
          {Math.abs(result.delta) > 100 && (
            <p>
              ⏱ {seq[result.timingAt]?.join("+")} ·{" "}
              {result.delta > 0 ? "+" : ""}
              {result.delta} ms
            </p>
          )}
          <p>
            {result.score < 70
              ? w[21]
              : result.score < 85
              ? w[22]
              : rec.rank >= 3
              ? w[24]
              : w[23]}{" "}
            · {bpm} BPM
          </p>
          {won && (
            <p>
              🏆 BOSS · {topics.length}/{topics.length}
            </p>
          )}
          {boss && !won && result.score >= 85 && (
            <button onClick={() => change(topics[bossIndex + 1].id, true)}>
              ⚔ → {topics[bossIndex + 1].title}
            </button>
          )}
          {!boss && !focus && result.score >= 85 && other && (
            <button onClick={() => change(other.id)}>→ {other.title}</button>
          )}
          <div className="labrow">
            <button
              onClick={() => {
                if (!boss && !focus && result.score < 70) {
                  narrow(true);
                  finish(null);
                  set(0);
                  guide(true);
                  ear(false);
                } else begin(phase);
              }}
            >
              {w[7]}
            </button>
            {!boss && !focus && (
              <button
                onClick={() => {
                  stop();
                  narrow(true);
                  finish(null);
                  set(0);
                  guide(true);
                  ear(false);
                }}
              >
                {w[25]} · {notes[result.spot].join("+")}
              </button>
            )}
            <button onClick={() => onSongs(song(id))}>♫ {w[8]}</button>
          </div>
        </section>
      )}
      <div className="labrow">
        <button
          onClick={() => {
            stop();
            set(0);
            finish(null);
            narrow(false);
            transpose(!variant);
            ear(false);
          }}
        >
          {variant ? "G → C" : "C → G"}
        </button>
        <button
          onClick={() => {
            stop();
            set(0);
            finish(null);
            side(hand === "right" ? "left" : "right");
          }}
        >
          {hand === "left" ? "LH" : "RH"}
        </button>
        {focus && (
          <button
            onClick={() => {
              change(id);
            }}
          >
            ↩ {w[0]}
          </button>
        )}
        <button onClick={() => onLesson(id)}>{w[27]} →</button>
        {!result && <button onClick={() => onSongs(song(id))}>♫ {w[8]}</button>}
      </div>
      {typeof navigator.requestMIDIAccess === "function" && (
        <button
          onClick={async () => {
            if (midi) {
              connect(null);
              status("");
              return;
            }
            try {
              const m = await navigator.requestMIDIAccess();
              if (m.inputs.size) connect(m);
              status(m.inputs.size ? "✓" : "—");
            } catch {
              status("✕");
            }
          }}
        >
          MIDI {device}
        </button>
      )}
      <label>
        {bpm} BPM{" "}
        <input
          type="range"
          min="45"
          max="132"
          value={bpm}
          onChange={(e) => {
            stop();
            set(0);
            finish(null);
            speed(+e.target.value);
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={help}
          onChange={(e) => guide(e.target.checked)}
        />{" "}
        {w[28]} · {w[3]}
      </label>
    </dialog>
  );
}

export function LabPlan({ lang, owner, onNavigate, topics }) {
  const w = labWords(lang);
  const [minutes, pick] = useState(() => readLab(owner).minutes || 15);
  const data = readLab(owner);
  const now = Date.now();
  const due = topics
    .filter((x) => x.due <= now || data[x.id]?.due <= now)
    .sort(
      (a, b) =>
        Math.min(a.due || Infinity, data[a.id]?.due || Infinity) -
        Math.min(b.due || Infinity, data[b.id]?.due || Infinity)
    )[0];
  const weak = topics
    .filter((x) => x.last != null || data[x.id])
    .sort(
      (a, b) =>
        Math.min(a.last ?? 100, data[a.id]?.score ?? 100) -
        Math.min(b.last ?? 100, data[b.id]?.score ?? 100)
    )[0];
  const next = topics.find((t) => !t.done) || topics[0];
  const tasks = [
    [w[9], due || weak || topics[0], "lab_topic"],
    [w[27], next, "lab_topic"],
    [w[2], null, "ear_training"],
    [w[8], null, "play_along"],
    [w[5], null, "challenging"],
  ];
  return (
    <section className="labbox">
      <b>
        {w[11]} · {minutes} {w[12]}
      </b>
      <div className="labrow">
        {[5, 10, 15, 30].map((m) => (
          <button
            key={m}
            aria-pressed={m === minutes}
            onClick={() => {
              pick(m);
              saveLab(owner, { minutes: m });
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {tasks.map(([label, t, action], i) => (
        <button
          key={i}
          className="labtask"
          onClick={() => onNavigate(action, t?.id)}
        >
          <span>
            {label} {t?.title}{" "}
            {i === 0 && t.last != null ? " · " + t.last + "%" : ""}
          </span>
          <b>
            {minutes / 5} {w[12]} ›
          </b>
        </button>
      ))}
    </section>
  );
}

export function LabReport({ lang, log, owner, topics }) {
  const w = labWords(lang),
    now = new Date(),
    a = weekly(log, now),
    b = weekly(log, now, 7);
  const value = (v, i) =>
    v == null ? "—" : v + ([2, 3].includes(i) ? "%" : "");
  const data = readLab(owner);
  const played = topics.filter((t) => data[t.id]?.at);
  const weak = topics
    .filter((t) => data[t.id] || t.last != null)
    .sort(
      (t, u) => (data[t.id]?.score ?? t.last) - (data[u.id]?.score ?? u.last)
    )[0];
  return (
    <section className="labbox">
      <table>
        <thead>
          <tr>
            <th>♫</th>
            <th>{w[17]}</th>
            <th>{w[16]}</th>
          </tr>
        </thead>
        <tbody>
          {[18, 19, 14, 13, 20].map((k, i) => (
            <tr key={k}>
              <th>{w[k]}</th>
              <td>{value(b[i], i)}</td>
              <td>{value(a[i], i)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {played.length > 0 && (
        <details>
          <summary>
            ⚡ {w[0]} · {played.filter((t) => data[t.id].rank).length}/
            {topics.length}
          </summary>
          {played.map((t) => {
            const r = data[t.id];
            return (
              <p key={t.id}>
                {medals[r.rank]} {t.title} · {w[14]} {r.notes}% · {w[13]}{" "}
                {r.rhythm}% · {w[2]} {r.ear ? "✓" : "—"} · {w[4]}{" "}
                {r.memory ? r.score + "%" : "—"}
              </p>
            );
          })}
        </details>
      )}
      {weak && (
        <p>
          {w[25]} · {weak.title} · {data[weak.id]?.bpm || 60} BPM ·{" "}
          {a[3] != null && a[3] < 80 ? w[22] : w[23]}
        </p>
      )}
    </section>
  );
}
