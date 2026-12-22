import React, { useId, useRef, useState } from "react";
import "./lab-piano.css";

// Preserve the written letter for engraving. Piano events use the engine's
// sharp spelling, so an E-flat shown on the score sounds the D# key.
const classes = "C C# D D# E F F# G G# A A# B".split(" ");
const letters = "CDEFGAB";
function pitch(note: string) {
  const parts = /^([A-G])([b#♭♯]?)(-?\d+)$/i.exec(note);
  if (!parts) return null;
  const letter = parts[1].toUpperCase(),
    octave = Number(parts[3]);
  const alter = parts[2] ? (/b|♭/.test(parts[2]) ? -1 : 1) : 0;
  const midi = 12 * (octave + 1) + classes.indexOf(letter) + alter;
  if (midi < 0 || midi > 127) return null;
  return {
    midi,
    step: octave * 7 + letters.indexOf(letter),
    alter,
    name: letter + (alter === 1 ? "♯" : alter === -1 ? "♭" : ""),
  };
}
const spelling = (midi: number) =>
  classes[midi % 12] + (Math.floor(midi / 12) - 1);
const isBlack = (midi: number) => classes[midi % 12].length > 1;
const shortcuts = [..."awsedftgyhujkolp;']"];
type KeysProps = {
  notes: string[];
  active?: string[];
  onTap?: (note: string) => void;
  compact?: boolean;
  labels?: boolean;
};

export function LabKeyboard({
  notes,
  active = [],
  onTap,
  compact = false,
  labels = true,
}: KeysProps) {
  const names = new Map<number, string>();
  for (const name of notes) {
    const p = pitch(name);
    if (p) names.set(p.midi, p.name);
  }
  const lit = new Set(active.map((n) => pitch(n)?.midi));
  const pitches = [...names.keys()];
  const first = pitches.length ? Math.min(...pitches) : 60;
  const last = pitches.length ? Math.max(...pitches) : 72;
  // Keep a full octave of context. If all notes are above F, allow a
  // G-to-G window to preserve large touch targets on small screens.
  const lo =
    first -
    (first % 12) +
    (first % 12 >= 7 && last % 12 >= 7 && last - first >= 5 ? 7 : 0);
  const hi = Math.max(lo + 12, last + (isBlack(last) ? 1 : 0));
  const keys = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const whiteCount = keys.filter((n) => !isBlack(n)).length;
  let white = 0;
  const presses = useRef(new Map<number, number>());
  const [down, setDown] = useState<number[]>([]);
  function push(pointer: number, key: number) {
    if (presses.current.get(pointer) === key) return;
    presses.current.set(pointer, key);
    setDown([...presses.current.values()]);
    onTap?.(spelling(key));
  }
  function lift(pointer: number) {
    if (presses.current.delete(pointer)) setDown([...presses.current.values()]);
  }
  return (
    <div
      className={"lab-keyboard" + (compact ? " lp-compact" : "")}
      dir="ltr"
      onPointerUp={(e) => lift(e.pointerId)}
      onPointerCancel={(e) => lift(e.pointerId)}
      onLostPointerCapture={(e) => lift(e.pointerId)}
      onPointerMove={(e) => {
        if (!presses.current.has(e.pointerId)) return;
        const key = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest<HTMLElement>("[data-lp-midi]");
        if (key && e.currentTarget.contains(key))
          push(e.pointerId, Number(key.dataset.lpMidi));
      }}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        const n = Number((e.target as HTMLElement).dataset.lpMidi);
        const arrow =
          e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
        if (arrow) {
          e.preventDefault();
          e.currentTarget
            .querySelector<HTMLButtonElement>(
              '[data-lp-midi="' + (n + arrow) + '"]'
            )
            ?.focus();
          return;
        }
        const i = shortcuts.indexOf(e.key.toLowerCase());
        if (i >= 0 && i < keys.length) {
          e.preventDefault();
          if (!e.repeat) push(-1 - i, lo + i);
        }
      }}
      onKeyUp={(e) => {
        const i = shortcuts.indexOf(e.key.toLowerCase());
        if (i >= 0) lift(-1 - i);
      }}
      onBlur={() => {
        for (const pointer of presses.current.keys())
          if (pointer < 0) lift(pointer);
      }}
    >
      {keys.map((m) => {
        const black = isBlack(m),
          width = black ? 0.61 : 1;
        const offset = black ? white - width / 2 : white++;
        const name = names.get(m) || classes[m % 12].replace("#", "♯");
        return (
          <button
            type="button"
            key={m}
            data-lp-midi={m}
            data-note={spelling(m)}
            aria-label={spelling(m)}
            aria-pressed={down.includes(m)}
            className={
              "lp-key " +
              (black ? "lp-black" : "lp-white") +
              (lit.has(m) ? " lp-lit" : "")
            }
            style={{
              left: (100 * offset) / whiteCount + "%",
              width: (100 * width) / whiteCount + "%",
            }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              push(e.pointerId, m);
            }}
            onClick={(e) => {
              if (!e.detail) onTap?.(spelling(m));
            }}
          >
            {labels && (!black || lit.has(m)) && <span>{name}</span>}
          </button>
        );
      })}
    </div>
  );
}

// Both clefs use paths because many mobile system fonts lack musical glyphs.
// One staff space is 12 units. The curl encircles G4 or the dots flank F3.
function Clef({ bass, base }: { bass: boolean; base: number }) {
  return bass ? (
    <g transform={"translate(16 " + (base - 36) + ")"} fill="currentColor">
      <path d="M1 2C0-6 5-12 13-12C22-12 28-6 27 2C26 15 11 22 1 25C13 18 20 10 20 1C20-7 17-10 12-10C7-10 4-6 3-2C9-6 14 0 11 5C8 10 2 8 1 2Z" />
      <circle cx="32" cy="-6" r="2.1" />
      <circle cx="32" cy="6" r="2.1" />
    </g>
  ) : (
    <g transform={"translate(15 " + (base - 12) + ")"} fill="currentColor">
      <path d="M13 8 C0 3 5-13 18-13 C34-14 38 9 21 13 C11 16 0 9 0-1 C-1-14 14-22 20-31 C24-37 23-43 20-47 C16-45 12-38 13-30 L22 19 C24 30 14 35 7 29 C2 25 5 17 11 19 C16 21 14 28 9 28 C14 32 22 28 20 19 L11-30 C9-40 12-50 19-54 C27-48 28-34 22-25 C15-15 4-10 4 0 C4 10 14 14 22 11 C34 7 30-9 18-8 C9-7 7 2 13 8 Z" />
    </g>
  );
}
type StaffProps = {
  steps: string[][];
  index: number;
  hand?: string;
  beats?: number[];
};
export function LabStaff({ steps, index, hand = "right", beats }: StaffProps) {
  const count = Math.min(8, steps.length);
  const first = Math.max(0, Math.min(steps.length - count, index - 3));
  const visible = steps.slice(first, first + count);
  const all = steps.flat().map(pitch).filter(Boolean);
  // Retain a stable staff as the window advances. Split two-hand voicings at middle C.
  const grand =
    hand === "both" &&
    all.some((p) => p.midi < 60) &&
    all.some((p) => p.midi >= 60);
  const bass = all.length
    ? all.reduce((sum, n) => sum + n.midi, 0) / all.length < 60
    : hand === "left";
  const staves = grand ? [false, true] : [bass];
  const width = 360;
  const values = visible.map((_, i) => beats?.[first + i] || 1);
  const weights = values.map((v) => Math.max(0.82, Math.sqrt(v)));
  const unit = Math.min(
    59,
    (width - 68) / weights.reduce((sum, n) => sum + n, 0)
  );
  const xs = weights.map(
    (v, i) =>
      58 + unit * (weights.slice(0, i).reduce((a, b) => a + b, 0) + v / 2)
  );
  const low = grand ? 169 : 77;
  const divisions = beats?.slice(0, first).reduce((a, b) => a + b, 0) || 0;
  const label = (group: string[]) => group.map((k) => pitch(k)?.name).join("·");
  return (
    <svg
      className="lab-staff"
      dir="ltr"
      viewBox={"0 0 " + width + " " + (low + 48)}
      role="img"
      aria-label={visible.map((g) => g.join("+")).join(" ")}
    >
      <rect
        x="1"
        y="1"
        width="358"
        height={low + 46}
        rx="17"
        className="lp-paper"
      />
      {xs.map(
        (x, i) =>
          first + i === index && (
            <rect
              key={i}
              x={x - 14}
              width="28"
              rx="11"
              y="10"
              height={low + 29}
              fill="#ea7e43"
              fillOpacity=".17"
            />
          )
      )}
      {staves.map((isBass, s) => {
        const base = 77 + s * 92;
        const y = (n: number) => base - n * 6;
        return (
          <g key={s}>
            {[0, 2, 4, 6, 8].map((step) => (
              <line
                key={step}
                x1="10"
                x2="350"
                y1={y(step)}
                y2={y(step)}
                stroke="currentColor"
                strokeOpacity=".68"
              />
            ))}
            <Clef bass={isBass} base={base} />
            {visible.map((group, i) => {
              const x = xs[i],
                duration = values[i];
              const bar =
                beats &&
                i > 0 &&
                (divisions + values.slice(0, i).reduce((a, b) => a + b, 0)) %
                  4 ===
                  0;
              const heads = group
                .map(pitch)
                .filter((n) => n && (!grand || isBass === n.midi < 60))
                .map((n) => ({ ...n, line: n.step - (isBass ? 18 : 30) }))
                .sort((a, b) => a.line - b.line);
              const lowest = heads[0]?.line,
                highest = heads.at(-1)?.line;
              const up = lowest + highest < 8;
              const ledgers: number[] = [];
              for (let l = -2; l >= lowest; l -= 2) ledgers.push(l);
              for (let l = 10; l <= highest; l += 2) ledgers.push(l);
              const stemX = x + (up ? 6.2 : -6.2),
                stemY = y(up ? highest : lowest) + (up ? -31 : 31);
              return (
                <g key={i}>
                  {bar && (
                    <line
                      x1={x - (unit * weights[i]) / 2}
                      x2={x - (unit * weights[i]) / 2}
                      y1={y(0)}
                      y2={y(8)}
                      stroke="currentColor"
                      opacity=".5"
                    />
                  )}
                  <g className={first + i === index ? "lp-current" : ""}>
                    {ledgers.map((l) => (
                      <line
                        key={l}
                        x1={x - 10}
                        x2={x + 10}
                        y1={y(l)}
                        y2={y(l)}
                        stroke="currentColor"
                      />
                    ))}
                    {heads.map((n, j) => {
                      const shift = (
                        up
                          ? heads[j - 1]?.line === n.line - 1
                          : heads[j + 1]?.line === n.line + 1
                      )
                        ? up
                          ? 12
                          : -12
                        : 0;
                      return (
                        <g
                          key={j}
                          transform={
                            "translate(" + (x + shift) + " " + y(n.line) + ")"
                          }
                        >
                          {n.alter !== 0 && (
                            <text
                              x="-12"
                              y="5.5"
                              textAnchor="middle"
                              fontSize="16"
                              fill="currentColor"
                            >
                              {n.alter > 0 ? "♯" : "♭"}
                            </text>
                          )}
                          <ellipse
                            transform="rotate(-20)"
                            rx="6.1"
                            ry="4.2"
                            strokeWidth={duration >= 2 ? 2.3 : 1.2}
                            stroke="currentColor"
                            fill={
                              duration >= 2 ? "var(--lp-sheet)" : "currentColor"
                            }
                          />
                          {[0.75, 1.5, 3].includes(duration) && (
                            <circle
                              cx="10"
                              cy={n.line % 2 ? 0 : -4}
                              r="1.65"
                              fill="currentColor"
                            />
                          )}
                        </g>
                      );
                    })}
                    {!!heads.length && duration < 4 && (
                      <line
                        x1={stemX}
                        x2={stemX}
                        y1={y(up ? lowest : highest)}
                        y2={stemY}
                        stroke="currentColor"
                        strokeWidth="1.65"
                      />
                    )}
                    {!!heads.length && duration < 1 && (
                      <path
                        d="M-.7 0Q1 6 6 10Q11 15 8 21Q9 15 3 12L-.7 10Z"
                        transform={
                          "translate(" +
                          stemX +
                          " " +
                          stemY +
                          ") scale(1 " +
                          (up ? 1 : -1) +
                          ")"
                        }
                        fill="currentColor"
                      />
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        );
      })}
      {visible.map((group, i) => (
        <text
          key={i}
          x={xs[i]}
          y={low + 36}
          textAnchor="middle"
          fill="currentColor"
          className={first + i === index ? "lp-current" : ""}
          fontSize={group.length > 1 ? 11 : 14}
          fontWeight="700"
        >
          {label(group)}
        </text>
      ))}
    </svg>
  );
}

const tips = [
  [17, 69],
  [48, 29],
  [73, 17],
  [98, 26],
  [123, 45],
];
type HandProps = { finger?: number | number[]; hand?: string };
export function LabHand({ finger, hand = "right" }: HandProps) {
  const id = "lp" + useId().replace(/[^a-z0-9]/gi, "");
  const marked = Array.isArray(finger) ? finger : [finger];
  const left = hand === "left";
  const silhouette =
    "M54 131L52 122Q50 115 42 108L12 78C3 67 14 58 23 66L41 82Q44 85 43 79L38 35C36 23 52 21 54 33L60 69Q61 72 62 68L63 22C63 10 80 10 80 22L81 68Q81 71 83 68L89 31C91 19 107 22 105 34L101 71Q101 76 104 71L114 47C119 37 132 42 129 53L119 90Q116 101 105 115L102 131Z";
  return (
    <svg aria-hidden="true" viewBox="0 0 142 133" className="lab-hand">
      <defs>
        <linearGradient id={id + "skin"} x2=".95" y2=".55">
          <stop stopColor="#ffca9d" />
          <stop offset=".35" stopColor="#ffe2c8" />
          <stop offset=".7" stopColor="#fbc19a" />
          <stop offset="1" stopColor="#d88964" />
        </linearGradient>
        <radialGradient id={id + "light"} cx=".48" cy=".53" r=".56">
          <stop stopColor="#fff2df" stopOpacity=".96" />
          <stop offset="1" stopColor="#ffcc9d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "fade"} x2="0" y2="1">
          <stop offset=".77" stopColor="white" />
          <stop offset=".99" stopColor="black" />
        </linearGradient>
        <mask id={id + "mask"}>
          <rect width="142" height="133" fill={"url(#" + id + "fade)"} />
        </mask>
      </defs>
      <g
        transform={left ? "translate(142 0) scale(-1 1)" : undefined}
        mask={"url(#" + id + "mask)"}
      >
        <path
          d={silhouette}
          fill={"url(#" + id + "skin)"}
          stroke="#d59777"
          strokeWidth=".85"
        />
        <path d={silhouette} fill={"url(#" + id + "light)"} />
        <g fill="none" strokeLinecap="round">
          <path
            d="M14 72L35 91 M44 35L49 69 M69 21V64 M95 35L89 69 M120 51L108 80"
            stroke="#fffaf0"
            opacity=".48"
            strokeWidth="4.5"
          />
          <path
            d="M43 84Q49 86 55 101M60 70V76 M81 68L80 77 M102 73L98 80"
            stroke="#bc6645"
            opacity=".32"
            strokeWidth="1.25"
          />
          <path
            d="M44 54L52 53M68 43H76M91 51L99 52M113 62L120 65"
            stroke="#c9734e"
            opacity=".31"
          />
        </g>
      </g>
      {tips.map(([x, y], i) => {
        const on = marked.includes(i + 1);
        return (
          <g
            key={i}
            transform={
              "translate(" + (left ? 142 - x : x) + " " + (y - 4) + ")"
            }
          >
            {on && <circle r="13" fill="#eb793c" opacity=".22" />}
            <circle
              r="10.4"
              strokeWidth="1.2"
              stroke={on ? "#a83921" : "#dca280"}
              fill={on ? "#b94424" : "#fffaf3"}
            />
            <text
              y="4.7"
              textAnchor="middle"
              fontWeight="750"
              fontSize="13.5"
              fill={on ? "#fff" : "#662b1a"}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
