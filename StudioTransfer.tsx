import { useEffect, useRef, useState } from "react";
import {
  Piano,
  playPianoNote,
  staffStep,
  transposeNotes,
  startMidiListener,
  startMicListener,
  stopPracticeListeners,
} from "./music-engine";
import { L } from "./i18n";
import { by, pickT } from "./lang-extra";
import { readingPhrase } from "./studio-reading";
import type { ReadingFocus } from "./studio-reading";

const row = {
  display: "flex",
  justifyContent: "center",
  gap: 8,
  alignItems: "center",
  flexWrap: "wrap",
} as const;
const card = {
  textAlign: "center",
  fontSize: 14,
  lineHeight: 1.5,
  margin: "8px auto",
  color: "var(--text)",
  maxWidth: 490,
  width: "100%",
  boxSizing: "border-box",
  padding: 14,
} as const;
const action = {
  padding: "10px 14px",
  fontSize: 13,
  whiteSpace: "normal",
  cursor: "pointer",
} as const;

// Each key is judged once, in order and with octave. Never auto-advance or
// illuminate a target while the pupil is playing from the staff / memory.
function AnswerKeyboard({ lang, notes, onAnswer, locked = false }) {
  const [input, setInput] = useState(false);
  const [src, setSrc] = useState("");
  const [played, setPlayed] = useState([]);
  const events = useRef([]);
  const handler = useRef(null);
  const start = useRef(performance.now());
  const octaves = notes.map((n) => Number(n.slice(-1)));
  const base = Math.min(...octaves),
    top = Math.max(...octaves);
  const lc = L[lang];
  handler.current = (note) => {
    if (locked || !note || events.current.length >= notes.length) return;
    const list = [
      ...events.current,
      { note, ms: Math.round(performance.now() - start.current) },
    ];
    events.current = list;
    setPlayed(list);
    if (list.length === notes.length) {
      setInput(false);
      onAnswer({
        correct: list.filter((v, i) => v.note === notes[i]).length,
        firstMs: list[0].ms,
      });
    }
  };
  useEffect(() => {
    if (!input || locked) return;
    let alive = true;
    const detect = (d) => {
      if (alive) handler.current(d.note);
    };
    const ready = (label) => {
      if (alive) setSrc(label);
    };
    void (async () => {
      const midi = await startMidiListener(detect, () =>
        ready(lc.practiceMidi)
      );
      if (!alive) {
        if (midi) stopPracticeListeners();
        return;
      }
      if (!midi) {
        await startMicListener(
          detect,
          () => ready(lc.practiceMic),
          () => ready(lc.practiceMicErr)
        );
        if (!alive) stopPracticeListeners();
      }
    })();
    return () => {
      alive = false;
      stopPracticeListeners();
    };
  }, [input, locked]);
  return (
    <>
      <div
        dir="ltr"
        style={{ fontVariantNumeric: "tabular-nums", margin: "8px 0" }}
      >
        {notes.map((n, i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              minWidth: 29,
              color:
                locked && played[i]?.note !== n ? "var(--clay-ink)" : "inherit",
            }}
          >
            {played[i]?.note || "·"}
          </span>
        ))}
      </div>
      {!locked && (
        <>
          <div dir="ltr">
            <Piano
              baseOct={base}
              octs={top - base + 1}
              onNote={(n) => {
                if (!input) handler.current(n);
              }}
            />
          </div>
          <div style={{ ...row, marginTop: 8 }}>
            <span dir="ltr">
              C{base} – B{top}
            </span>
            <button
              className="cbtn"
              onClick={() => {
                setSrc("");
                setInput(!input);
              }}
            >
              {input
                ? pickT(lang, "แตะคีย์", "Touch keys", "触屏键盘")
                : "🎤 / MIDI"}
            </button>
            {input && <small>{src || "…"}</small>}
          </div>
        </>
      )}
    </>
  );
}

// Quarter-note heads and stems at all ledger positions, with a visible bar line.
function ReadingStaff({ notes, clef, show = false }) {
  const bars = notes.length === 8;
  const w = bars ? 368 : 156;
  return (
    <svg
      dir="ltr"
      viewBox={`0 0 ${w} 148`}
      width="100%"
      style={{ maxWidth: w, display: "block", margin: "auto" }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={5}
          x2={w - 6}
          y1={94 - i * 13}
          y2={94 - i * 13}
          stroke="currentColor"
          opacity=".52"
        />
      ))}
      <text
        x="7"
        y={clef === "bass" ? 82 : 99}
        fontFamily="Georgia,serif"
        fontSize="53"
        fill="currentColor"
      >
        {clef === "bass" ? "𝄢" : "𝄞"}
      </text>
      {bars && <path d="M204 42v52 M362 42v52" stroke="currentColor" />}
      {notes.map((note, i) => {
        const step = staffStep(note, clef),
          y = 94 - step * 6.5,
          x = 65 + i * 39 + (i > 3 ? 8 : 0),
          up = step < 4;
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            {[-6, -4, -2, 10, 12, 14]
              .filter((s) => (s < 0 ? step <= s : step >= s))
              .map((s) => (
                <line
                  key={s}
                  x1="-11"
                  x2="11"
                  y1={(step - s) * 6.5}
                  y2={(step - s) * 6.5}
                  stroke="currentColor"
                />
              ))}
            {note.includes("#") && (
              <text x="-21" y="6" fill="currentColor" fontSize="18">
                ♯
              </text>
            )}
            <ellipse
              rx="7"
              ry="5"
              fill="currentColor"
              transform="rotate(-18)"
            />
            <path
              d={up ? "M6 0v-30" : "M-6 0v30"}
              stroke="currentColor"
              strokeWidth="1.7"
            />
            {show && (
              <text
                y={143 - y}
                textAnchor="middle"
                fontSize="13"
                fill="currentColor"
              >
                {note}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ReadingReview({
  lang,
  rows,
  onStart,
  lesson = false,
}: {
  lang: string;
  rows: ReadingFocus[];
  onStart?: () => boolean;
  lesson?: boolean;
}) {
  const [focus, setFocus] = useState(null);
  const [stage, setStage] = useState("pair");
  const [result, setResult] = useState(null);
  const [initial, setInitial] = useState(null);
  const [run, setRun] = useState(0);
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const lc = L[lang];
  const name = (clef) => (clef === "treble" ? lc.sightTreble : lc.sightBass);
  function start(r) {
    if (onStart && !onStart()) return;
    setFocus({ ...r, notes: readingPhrase(r.pair) });
    setResult(null);
    setInitial(null);
    setStage("pair");
    setRun(0);
  }
  if (!focus)
    return (
      <div style={card}>
        {rows.map((r) => (
          <div key={r.clef} style={{ paddingBlock: 6 }}>
            <b>{name(r.clef)}</b>{" "}
            {r.n > 0 && (
              <>
                {r.correct}/{r.n} ·{" "}
                {T(
                  "มัธยฐานเวลาตอบครั้งแรก",
                  "Median first response",
                  "首次作答中位数"
                )}{" "}
                {r.timed ? (r.firstMs / 1000).toFixed(2) + " s" : "—"} (
                {r.timed})
              </>
            )}
            {r.slow && (
              <div>
                {T(
                  "อ่านถูกแล้ว ลองฝึกให้คล่องใน 3 วินาที",
                  "Build fluency. Aim for 3 seconds.",
                  "练习熟练度，目标为三秒。"
                )}
              </div>
            )}
            <div>
              <button className="tdgo" style={action} onClick={() => start(r)}>
                {lesson
                  ? T("ดูตำแหน่ง", "Learn positions", "学习音位")
                  : T("ฝึกคู่โน้ต", "Practise a pair", "练习两个音")}{" "}
                <bdi dir="ltr">{r.pair.join(" ↔ ")}</bdi> ·{" "}
                {T("ต่อวลี 2 ห้อง", "Then 2 bars", "再弹两小节")}
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  const pair = stage === "pair",
    notes = pair ? focus.pair : focus.notes;
  const perfect = result?.correct === notes.length;
  return (
    <div className="v12card" style={card}>
      <b>
        {name(focus.clef)} ·{" "}
        {pair
          ? T("ดูตำแหน่งแล้วเล่นตาม", "Read and copy", "看谱模仿")
          : T(
              "อ่านแล้วเล่น 2 ห้อง · 4/4",
              "Play two bars · 4/4",
              "视奏两小节 · 4/4"
            )}
      </b>
      <div>
        {pair
          ? focus.clef === "bass"
            ? T(
                "เส้นที่ 4 จากล่างคือ F3",
                "Fourth line from the bottom is F3",
                "从下往上第四线是 F3"
              )
            : T(
                "เส้นที่ 2 จากล่างคือ G4",
                "Second line from the bottom is G4",
                "从下往上第二线是 G4"
              )
          : T(
              "ตรวจโน้ตและช่วงคู่แปด เล่นช้า ๆ จังหวะละตัว",
              "Pitch and octave only. Play one note per beat.",
              "只核对音高和八度，每拍弹一个音。"
            )}
      </div>
      <ReadingStaff notes={notes} clef={focus.clef} show={pair || !!result} />
      <AnswerKeyboard
        key={stage + run}
        lang={lang}
        notes={notes}
        locked={!!result}
        onAnswer={(r) => {
          setResult(r);
          if (!pair && !initial) setInitial(r);
        }}
      />
      {result && (
        <div aria-live="polite">
          {initial && (
            <div>
              {T("ครั้งแรก", "First try", "首次")} {initial.correct}/8 · ⏱{" "}
              {(initial.firstMs / 1000).toFixed(2)} s
            </div>
          )}
          {(pair || run > 0) && (
            <div>
              {T("มีตัวช่วย", "Guided", "有提示")} {result.correct}/
              {notes.length}
            </div>
          )}
          {pair && perfect ? (
            <button
              className="tdgo"
              style={action}
              onClick={() => {
                setStage("phrase");
                setResult(null);
                setRun(0);
              }}
            >
              {T("อ่านแล้วเล่น 2 ห้อง", "Play two bars", "视奏两小节")} →
            </button>
          ) : (
            <button
              className="tdgo"
              style={action}
              onClick={() => {
                setResult(null);
                setRun(run + 1);
              }}
            >
              ↻ {lc.sightAgain}
            </button>
          )}
        </div>
      )}
      <button
        className="cbtn"
        style={{ marginTop: 8 }}
        onClick={() => setFocus(null)}
      >
        {lc.back}
      </button>
    </div>
  );
}

const earSets = {
  int: {
    a: ["C4", "F4"],
    b: ["C4", "G4"],
    alt: ["G4", "C5"],
    song: "twinkle",
    from: 1,
  },
  chord: {
    a: ["C4", "D#4", "G4"],
    b: ["C4", "E4", "G4"],
    alt: ["G4", "B4", "D5"],
    song: "jingle",
    from: 6,
  },
  cadence: {
    a: ["E4", "D4", "G4"],
    b: ["E4", "D4", "C4"],
    alt: ["G4", "F4", "E4"],
    song: "mary",
    from: 0,
  },
  echo: {
    a: ["C4", "D4", "F4", "C4"],
    b: ["C4", "D4", "E4", "C4"],
    alt: ["E4", "F4", "G4", "E4"],
    song: "tigers",
    from: 0,
  },
  melody: {
    a: ["E4", "E4", "F4", "A4"],
    b: ["E4", "E4", "F4", "G4"],
    alt: ["G4", "G4", "F4", "E4"],
    song: "ode",
    from: 0,
  },
  scale: {
    a: ["C4", "D4", "D#4"],
    b: ["C4", "D4", "E4"],
    alt: ["G4", "A4", "B4"],
    song: "tigers",
    from: 0,
  },
};

export function EarTransfer({
  lang,
  tab,
  onStart,
  songs,
  onPlaySong,
  onClose,
}) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const set = earSets[tab] || earSets.int;
  const song = songs.find((s) => s.id === set.song && !s.maxOnly && !s.custom);
  const [phase, change] = useState("listen");
  const [heard, setHeard] = useState([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [first, setFirst] = useState(null);
  const [run, setRun] = useState(0);
  const [shift, setShift] = useState(2);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const chord = tab === "chord";
  const listen = phase === "listen";
  const transfer = phase === "move";
  const songNotes = song?.seq
    .slice(set.from, set.from + set.b.length)
    .map((x) => x[0]);
  const target = transfer
    ? shift
      ? transposeNotes(set.b, shift)
      : set.alt
    : phase === "song"
    ? songNotes
    : set.b;
  function sound(notes, name) {
    if (busy) return;
    setBusy(true);
    let i = 0;
    function step() {
      if (i === notes.length) {
        setBusy(false);
        setHeard((prev) => [...new Set([...prev, name])]);
        return;
      }
      if (chord && phase !== "song") {
        for (const n of notes) playPianoNote(n, 0.8);
        i = notes.length;
      } else playPianoNote(notes[i++], 0.4);
      timer.current = setTimeout(step, chord && phase !== "song" ? 950 : 520);
    }
    step();
  }
  function next(p) {
    setHeard([]);
    change(p);
    setResult(null);
    setFirst(null);
    setRun(0);
  }
  return (
    <div className="v12card" style={card}>
      <b>
        {listen
          ? T("ฟังเทียบ A กับ B", "Compare A and B", "对比 A 和 B")
          : transfer
          ? T("โจทย์ใหม่", "New example", "新题")
          : phase === "song"
          ? by(song, lang)
          : T("เล่น B จากความจำ", "Play B from memory", "凭记忆弹 B")}
      </b>
      <div>
        {chord && phase !== "song"
          ? T(
              "ฟังเสียงกลาง แล้วเล่นทีละตัวจากต่ำไปสูง",
              "Listen for the middle note. Play low to high, one at a time.",
              "听中间音，再从低到高逐个弹。"
            )
          : T(
              "ฟังเสียงที่ต่างกัน แล้วเล่นตามลำดับ",
              "Listen for the change and play the notes in order.",
              "听出不同，然后依次弹奏。"
            )}
      </div>
      {listen ? (
        <>
          <div style={{ ...row, margin: "12px 0" }}>
            {["a", "b"].map((k) => (
              <button
                key={k}
                className="egopt"
                disabled={busy}
                style={{ width: "42%" }}
                onClick={() => sound(set[k], k)}
              >
                ♫ {k.toUpperCase()} {heard.includes(k) ? "✓" : ""}
              </button>
            ))}
          </div>
          <button
            className="tdgo"
            style={action}
            disabled={heard.length < 2 || busy}
            onClick={() => next("copy")}
          >
            {T("เล่น B จากความจำ", "Play B from memory", "凭记忆弹 B")} →
          </button>
        </>
      ) : (
        <>
          {phase !== "copy" && (
            <button
              className="egopt"
              style={action}
              disabled={busy || !!result}
              onClick={() => sound(target, "q")}
            >
              ♫ {T("ฟังโจทย์", "Listen", "听题")} {busy ? "…" : ""}
            </button>
          )}
          {(phase === "copy" || heard.length > 0) && !busy && (
            <AnswerKeyboard
              key={phase + run}
              lang={lang}
              notes={target}
              locked={!!result}
              onAnswer={(r) => {
                setResult(r);
                if (!first) setFirst(r);
              }}
            />
          )}
          {result && (
            <>
              <div aria-live="polite">
                {T("ครั้งแรก", "First try", "首次")} {first.correct}/
                {target.length}{" "}
                {run > 0 && (
                  <>
                    {" "}
                    · {T("ฝึกซ้ำ", "Retry", "重试")} {result.correct}/
                    {target.length}
                  </>
                )}
              </div>
              <div dir="ltr" style={{ marginBottom: 10 }}>
                {target.join(" → ")}
              </div>
              <div style={row}>
                {result.correct < target.length ? (
                  <button
                    className="tdgo"
                    style={action}
                    onClick={() => {
                      setRun(run + 1);
                      setResult(null);
                      sound(target, "q");
                    }}
                  >
                    ↻{" "}
                    {T(
                      "ฟังแล้วลองอีกครั้ง",
                      "Listen and retry",
                      "再听一次并重试"
                    )}
                  </button>
                ) : phase === "copy" ? (
                  <>
                    <button
                      className="tdgo"
                      style={action}
                      onClick={() => {
                        setShift(2);
                        next("move");
                      }}
                    >
                      {T("เปลี่ยนคีย์", "Change key", "换调")} · D →
                    </button>
                    <button
                      className="egopt"
                      style={action}
                      onClick={() => {
                        setShift(0);
                        next("move");
                      }}
                    >
                      {T(
                        "วลีใหม่คีย์เดิม",
                        "Same key, new phrase",
                        "同调新乐句"
                      )}
                    </button>
                  </>
                ) : (
                  song &&
                  (transfer ? (
                    <button
                      className="tdgo"
                      style={action}
                      onClick={() => next("song")}
                    >
                      ♫ {by(song, lang)}
                    </button>
                  ) : (
                    <button
                      className="tdgo"
                      style={action}
                      onClick={() => onPlaySong(song)}
                    >
                      ▶ {by(song, lang)}
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </>
      )}
      <button className="cbtn" style={{ marginTop: 12 }} onClick={onClose}>
        {L[lang].back}
      </button>
    </div>
  );
}
