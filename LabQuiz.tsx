import React, { useEffect, useRef, useState } from "react";
import { Volume2, Check } from "lucide-react";
import { by } from "./lang-extra";
import { LabKeyboard } from "./LabPiano";
import { playPianoNote, transposeNotes } from "./music-engine";
import { bridges } from "./lab-song-data";
import { questions, prompts } from "./lab-listening";

export function LabQuiz({ topic, lang, w, onAnswer, onLesson, allow }) {
  const { id } = topic;
  const [minor, setMinor] = useState(false);
  const [response, choose] = useState<number | null>(null);
  const [listened, heard] = useState(0);
  const [playing, play] = useState<number | null>(null);
  const [flip] = useState(() => Math.random() > 0.5);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const wrong = useRef(false);
  const labels = by(prompts, lang).split("|");
  const [first, second, formula] = questions[id] || questions.scale;
  const samples = flip ? [second, first] : [first, second];
  const answer = Number(flip !== minor);
  const correct = response === answer;
  const triad = id === "triad";
  const chord = ["C4", minor ? "D#4" : "E4", "G4"];
  const hint = minor ? "C · E♭ · G" : formula;
  const topicIndex = bridges[id]?.[2] ?? 0;

  useEffect(() => () => clearTimeout(timer.current), []);
  function listen(i: number) {
    if (allow && !allow()) return;
    clearTimeout(timer.current);
    const clip = samples[i];
    play(i);
    function step(index: number) {
      if (index === clip.steps.length) {
        heard((mask) => mask | (1 << i));
        play(null);
        return;
      }
      const duration = clip.beat * (clip.lengths[index] || 1);
      const notes = clip.steps[index];
      for (const n of notes)
        playPianoNote(
          n,
          duration * 0.0009,
          clip.level / Math.sqrt(notes.length)
        );
      timer.current = setTimeout(() => step(index + 1), duration);
    }
    step(0);
  }
  return (
    <div className="lv-stack">
      {triad && (
        <div className="lv-row">
          {["C Major", "C Minor"].map((label, i) => (
            <button
              key={label}
              aria-pressed={minor === !!i}
              disabled={playing !== null}
              onClick={() => {
                if (allow && !allow()) return;
                setMinor(!!i);
                choose(null);
                heard(0);
                for (const note of ["C4", i ? "D#4" : "E4", "G4"])
                  playPianoNote(note, 0.55, 0.44);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {topic.read && <p>{topic.desc}</p>}
      <div className="lv-panel lv-stack">
        <h3>{labels[minor ? 18 : topicIndex]}</h3>
        <div className="lv-row" dir="ltr">
          {["A", "B"].map((letter, i) => (
            <button
              key={letter}
              aria-pressed={playing === i}
              disabled={playing !== null}
              onClick={() => listen(i)}
            >
              <Volume2 size={17} />
              {w[2]} {letter} {listened & (1 << i) ? <Check size={16} /> : ""}
            </button>
          ))}
        </div>
        <div role="status" aria-live="polite">
          {response === null ? (
            labels[15]
          ) : (
            <>
              <b>{correct ? "✓ " + ["A", "B"][answer] : "↻ " + labels[17]}</b>
              <p dir="ltr">{hint}</p>
            </>
          )}
        </div>
        <div className="lv-row" dir="ltr">
          {["A", "B"].map((letter, i) => (
            <button
              key={letter}
              aria-pressed={response === i}
              disabled={listened !== 3 || playing !== null || correct}
              onClick={() => {
                if (i !== answer) wrong.current = true;
                choose(i);
              }}
            >
              {labels[16]} {letter} {response === i && (correct ? "✓" : "×")}
            </button>
          ))}
        </div>
      </div>
      {triad && (
        <LabKeyboard
          compact
          notes={["C4", "E4", "Eb4", "G4"]}
          active={chord}
          onTap={(n) => {
            if (playing !== null || (allow && !allow())) return;
            playPianoNote(transposeNotes([n], 0)[0], 0.55);
          }}
        />
      )}
      <button
        className="lv-main"
        disabled={!correct || playing !== null}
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
