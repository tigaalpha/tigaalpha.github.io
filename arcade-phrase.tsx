import { useRef, useState } from "react";
import { pickT } from "./lang-extra";
import { playPianoNote } from "./music-engine";

const tones = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export function strikeNote(pc: number, octave = 4) {
  playPianoNote(tones[pc] + octave, 0.42, 0.72);
}

// Adventure supplies C#4 and its written spelling separately. Arena supplies Db.
// Keep that spelling on the pads, and lift wrapped pitches into the next octave.
export function phraseOf(notes: string[], names: Record<number, string> = {}) {
  const pads: { pc: number; label: string; octave: number }[] = [];
  function add(pc: number, label: string) {
    if (pads.some((p) => p.pc === pc)) return;
    const prev = pads[pads.length - 1];
    const octave = prev ? prev.octave + Number(pc < prev.pc) : 4;
    pads.push({
      pc,
      octave,
      label: label.replace(/#/g, "♯").replace(/b/g, "♭"),
    });
  }
  for (const raw of notes) {
    const m = /^([A-G])([#b]*)\d*$/.exec(
      raw.replace(/♯/g, "#").replace(/♭/g, "b")
    );
    if (!m) continue;
    const pc =
      (tones.indexOf(m[1]) +
        (m[2].startsWith("b") ? -1 : 1) * m[2].length +
        12) %
      12;
    add(pc, names[pc] || m[1] + m[2]);
    if (pads.length === 3) break;
  }
  if (!pads.length) add(0, "C");
  const count = pads.length;
  for (const offset of [2, 4, 7]) {
    if (pads.length === 3) break;
    const pc = (pads[pads.length - 1].pc + offset) % 12;
    add(pc, tones[pc]);
  }
  return { pads, order: count === 3 ? [0, 2, 1] : [0, 1, 0] };
}

// A voluntary play-through on the existing reveal. This never changes the
// original grade, awards currency, or blocks the normal Continue button.
export function ArcadePhrase({
  lang,
  notes,
  names,
  power,
  onCharge,
}: {
  lang: string;
  notes: string[];
  names?: Record<number, string>;
  power?: string;
  onCharge?: () => void;
}) {
  const T = (a: string, b: string, c: string) => pickT(lang, a, b, c);
  const { pads, order } = phraseOf(notes, names);
  const [step, setStep] = useState(0);
  const [hint, setHint] = useState(false);
  const complete = useRef(false);
  const done = step === order.length;
  function tap(i: number) {
    if (complete.current) return;
    strikeNote(pads[i].pc, pads[i].octave);
    if (i !== order[step]) {
      setHint(true);
      return;
    }
    setHint(false);
    setStep(step + 1);
    if (step + 1 === order.length) {
      complete.current = true;
      onCharge?.();
    }
  }
  return (
    <div className="arc-phrase" dir="ltr">
      <div aria-live="polite">
        {done
          ? "✓ "
          : hint
          ? T("ลองอีกครั้ง", "Try again", "再试一次") + " · "
          : T("เล่นตามลำดับ", "Play in order", "依次弹奏") + " · "}
        {order.map((i, j) => (
          <strong
            key={j}
            className={j < step ? "played" : j === step ? "target" : ""}
          >
            {pads[i].label}
          </strong>
        ))}
        {power && " → " + power}
      </div>
      {!done && (
        <div className="arc-pads">
          {pads.map((p, i) => (
            <button
              type="button"
              key={p.pc}
              onClick={() => tap(i)}
              className={hint && i === order[step] ? "lit" : ""}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
