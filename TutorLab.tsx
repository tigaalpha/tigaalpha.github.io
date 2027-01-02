import { labScore } from "./tutor-curriculum";
import { useEffect, useRef, useState } from "react";
import { playPianoNote } from "./music-engine";

const staff = ["E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5"];
const heard = ["Eb4", "E4"];
export function TutorLab({
  kind,
  learnerId,
  lang,
}: {
  learnerId: string;
  kind: "ear" | "read" | "improv" | "harmony";
  lang: string;
}) {
  const ear = kind === "ear",
    th = lang === "th";
  const [mode, change] = useState(0);
  const pool = ear
    ? mode
      ? ["minor", "major"]
      : [...heard, "G4", "C5"]
    : mode
    ? "G2 A2 B2 C3 D3 E3 F3 G3 A3".split(" ")
    : staff;
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * pool.length)
  );
  const [heardOnce, hear] = useState(false),
    [answer, setAnswer] = useState("");
  const [score, setScore] = useState({ hits: 0, rounds: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function cancel() {
    if (timer.current !== null) clearTimeout(timer.current);
  }
  useEffect(() => cancel, []);
  const correct = pool[index];
  const label = (n: string) =>
    ear && !mode
      ? ["Minor 3rd", "Major 3rd", "Perfect 5th", "Octave"][pool.indexOf(n)]
      : n;
  function listen() {
    cancel();
    hear(false);
    const major = correct === "major";
    const notes =
      mode === 2
        ? (major
            ? "C4 D4 E4 F4 G4 A4 B4 C5"
            : "C4 D4 Eb4 F4 G4 Ab4 Bb4 C5"
          ).split(" ")
        : mode === 1
        ? ["C4", major ? "E4" : "Eb4", "G4"]
        : ["C4", correct];
    function play(i: number) {
      playPianoNote(notes[i], mode === 2 ? 0.34 : 0.65);
      if (i + 1 === notes.length) hear(true);
      else
        timer.current = setTimeout(() => play(i + 1), mode === 2 ? 380 : 640);
    }
    play(0);
  }
  const y = 66 - index * 6;
  const choices = ear
    ? pool
    : pool.filter(
        (_, i) => i === index || i === (index + 2) % 9 || i === (index + 5) % 9
      );
  const [phrase, update] = useState<string[]>([]);
  if (kind === "harmony") {
    const tasks = [
      ["Am", "E7", "G# → A"],
      ["Dm", "A7", "C# → D"],
      ["G", "D7", "F# → G"],
      ["Em", "B7", "D# → E"],
      ["F", "C7", "E → F"],
    ];
    const [goal, chord, guide] = tasks[score.rounds % tasks.length];
    return (
      <section className="tutor-lab">
        <strong>
          {th ? "คอร์ดไหนเป็น V7 ของ " : "Which is V7 of "}
          {goal}?
        </strong>
        <div>
          {["A7", "B7", "C7", "D7", "E7"].map((n) => (
            <button
              key={n}
              disabled={!!answer}
              onClick={() => {
                setAnswer(n);
                labScore(learnerId, "harmony", n === chord);
                setScore({
                  hits: score.hits + Number(n === chord),
                  rounds: score.rounds,
                });
              }}
            >
              {n}
            </button>
          ))}
        </div>
        {answer && (
          <div aria-live="polite">
            {answer === chord ? "✓" : "✗"} {chord} → {goal} · {guide} ·{" "}
            {score.hits}/{score.rounds + 1}
            <button
              onClick={() => {
                setAnswer("");
                setScore({ ...score, rounds: score.rounds + 1 });
              }}
            >
              {th ? "ข้อถัดไป" : "Next"}
            </button>
          </div>
        )}
      </section>
    );
  }
  if (kind === "improv")
    return (
      <section className="tutor-lab">
        <strong>
          {th
            ? "ลองวลีตอบ 8 เสียง จบด้วย C"
            : "Answer with 8 notes ending on C"}
        </strong>
        <div>
          {["C", "D", "E", "G", "A"].map((n) => (
            <button
              key={n}
              disabled={phrase.length === 8}
              onClick={() => {
                playPianoNote(n + "4", 0.65);
                update([...phrase, n]);
                if (phrase.length === 7)
                  labScore(learnerId, "improv", n === "C");
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {phrase.join(" · ")}{" "}
          {phrase.length === 8
            ? phrase[7] === "C"
              ? "✓"
              : th
              ? "ลองจบด้วย C"
              : "Try ending on C"
            : ""}
        </div>
        <button onClick={() => update([])}>{th ? "เริ่มใหม่" : "Reset"}</button>
      </section>
    );
  return (
    <section className="tutor-lab">
      <select
        aria-label={th ? "แบบฝึก" : "Exercise"}
        value={mode}
        onChange={(e) => {
          cancel();
          change(+e.target.value);
          setAnswer("");
          hear(false);
          setScore({ hits: 0, rounds: 0 });
          setIndex(
            Math.floor(Math.random() * (ear ? (+e.target.value ? 2 : 4) : 9))
          );
        }}
      >
        {(ear
          ? th
            ? ["ฟังคู่เสียงจาก C4", "ฟังคอร์ดแยกเสียง", "ฟังสเกลธรรมชาติ"]
            : ["Intervals from C4", "Broken chords", "Major / Natural minor"]
          : th
          ? ["อ่านโน้ตกุญแจซอล", "อ่านโน้ตกุญแจฟา"]
          : ["Treble staff", "Bass staff"]
        ).map((n, i) => (
          <option key={i} value={i}>
            {n}
          </option>
        ))}
      </select>
      <small>
        {score.hits} / {score.rounds}
      </small>
      {ear ? (
        <button onClick={listen}>▶ {th ? "ฟัง" : "Listen"}</button>
      ) : (
        <svg
          viewBox="0 0 224 92"
          role="img"
          aria-label={
            th
              ? "โน้ตบนบรรทัดห้าเส้น"
              : mode
              ? "Bass staff exercise"
              : "Treble staff exercise"
          }
        >
          {[18, 30, 42, 54, 66].map((y) => (
            <path key={y} d={"M8 " + y + "H216"} stroke="#6ba6c2" />
          ))}
          {mode ? (
            <g fill="white">
              <circle cx="21" cy="30" r="4" />
              <path d="M18 30 C18 10 61 9 22 62 C48 21 24 12 21 30" />
              <circle cx="43" cy="24" r="2" />
              <circle cx="43" cy="36" r="2" />
            </g>
          ) : (
            <path
              d="M30 63C5 50 43 36 34 5C17 20 44 78 33 83Q23 89 21 78M26 62C17 54 24 43 34 48C46 54 38 73 23 65C7 57 12 43 24 34Q42 20 34 5"
              fill="none"
              stroke="white"
              strokeWidth="2.7"
            />
          )}
          <ellipse
            cx="128"
            cy={y}
            rx="8"
            ry="5.6"
            fill="#47f5ed"
            transform={"rotate(-18 128 " + y + ")"}
          />
          <path
            d={index >= 4 ? "M121 " + y + "v33" : "M135 " + y + "v-33"}
            stroke="#47f5ed"
            strokeWidth="2"
          />
        </svg>
      )}
      <div>
        {choices.map((n) => (
          <button
            key={n}
            disabled={!!answer || (ear && !heardOnce)}
            onClick={() => {
              setAnswer(n);
              labScore(learnerId, ear ? "ear" : "reading", n === correct);
              setScore((s) => ({
                hits: s.hits + Number(n === correct),
                rounds: s.rounds + 1,
              }));
              if (!ear) playPianoNote(correct, 0.7);
            }}
          >
            {label(n)}
          </button>
        ))}
      </div>
      {answer && (
        <div aria-live="polite">
          {answer === correct ? "✓ " : "✗ " + label(answer) + " → "}
          {label(correct)}
          {ear && !mode ? " · C4 → " + correct : ""}
          <button
            onClick={() => {
              cancel();
              hear(false);
              setAnswer("");
              setIndex(Math.floor(Math.random() * pool.length));
            }}
          >
            {th ? "ข้อถัดไป" : "Next"} ›
          </button>
        </div>
      )}
    </section>
  );
}
