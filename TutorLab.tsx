import { useEffect, useRef, useState } from "react";
import { playPianoNote } from "./music-engine";

const staff = ["E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5"];
const heard = ["Eb4", "E4"];
export function TutorLab({
  kind,
  lang,
}: {
  kind: "ear" | "read";
  lang: string;
}) {
  const ear = kind === "ear",
    th = lang === "th";
  const pool = ear ? heard : staff;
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
    ear ? (n === "E4" ? "Major 3rd" : "Minor 3rd") : n;
  function listen() {
    cancel();
    hear(false);
    playPianoNote("C4", 0.55);
    timer.current = setTimeout(() => {
      playPianoNote(correct, 0.65);
      hear(true);
    }, 640);
  }
  const y = 66 - index * 6;
  const choices = ear
    ? pool
    : pool.filter(
        (_, i) => i === index || i === (index + 2) % 9 || i === (index + 5) % 9
      );
  return (
    <section className="tutor-lab">
      <strong>
        {ear
          ? th
            ? "ฟังคู่เสียงจาก C4"
            : "Listen from C4"
          : th
          ? "อ่านโน้ตกุญแจซอล"
          : "Read the treble staff"}
      </strong>
      <small>
        {score.hits} / {score.rounds}
      </small>
      {ear ? (
        <button onClick={listen}>▶ {th ? "ฟัง" : "Listen"}</button>
      ) : (
        <svg
          viewBox="0 0 224 92"
          role="img"
          aria-label={th ? "โน้ตบนบรรทัดห้าเส้น" : "Treble staff exercise"}
        >
          {[18, 30, 42, 54, 66].map((y) => (
            <path key={y} d={"M8 " + y + "H216"} stroke="#6ba6c2" />
          ))}
          <path
            d="M30 63C5 50 43 36 34 5C17 20 44 78 33 83Q23 89 21 78M26 62C17 54 24 43 34 48C46 54 38 73 23 65C7 57 12 43 24 34Q42 20 34 5"
            fill="none"
            stroke="white"
            strokeWidth="2.7"
          />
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
          {ear ? " · C4 → " + correct : ""}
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
