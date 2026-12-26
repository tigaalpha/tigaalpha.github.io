import { useEffect, useRef, useState } from "react";
import { L } from "./i18n";
import { pickT } from "./lang-extra";
import {
  detectSongKey,
  playPianoNote,
  getAC,
  songTechniqueProfile,
  estimateSongDifficulty,
} from "./music-engine";
import {
  composeKeys,
  keyboardOf,
  localMelody,
  validMelody,
  type Note,
} from "./studio-repertoire";

const moods = ["happy", "sad", "calm", "energetic"];
const styles = ["simple", "flowing", "rhythmic"];
const tempos = [106, 74, 80, 120];
export function StudioComposer({ open, close, lang, generate, launch, start }) {
  const lc = L[lang],
    T = (th, en, zh) => pickT(lang, th, en, zh);
  const [mood, setMood] = useState("calm");
  const [style, setStyle] = useState("simple");
  const [key, setKey] = useState("C");
  const [draft, setDraft] = useState(null);
  const [edits, setEdits] = useState<Note[] | null>(null);
  const [cursor, setCursor] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState("");
  const timers = useRef([]);
  const entered = useRef(false);
  function stopAudio() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  function stop() {
    stopAudio();
    setPlaying("");
  }
  useEffect(() => {
    if (!open) {
      setPlaying("");
      entered.current = false;
    }
    return stopAudio;
  }, [open]);
  if (!open) return null;
  const original: Note[] = draft?.seq || localMelody(key, mood, style);
  const edited = edits || original;
  const bpm = draft?.bpm || tempos[moods.indexOf(mood)];
  const valid = validMelody(key, edited, detectSongKey, !!draft);
  const ending = edited.slice(-8);
  function begin() {
    if (!entered.current && !start()) return false;
    entered.current = true;
    return true;
  }
  function reset() {
    stop();
    setDraft(null);
    setEdits(null);
    setCursor(0);
    setError(false);
  }
  function replaceNote(note: string) {
    if (!begin()) return;
    stop();
    const next = edited.slice();
    const index = next.length - 8 + cursor;
    next[index] = [note, next[index][1]];
    setEdits(next);
    setCursor((cursor + 1) % 8);
    playPianoNote(note, 0.36, 0.65);
  }
  function listen(which: string) {
    if (!begin()) return;
    stop();
    if (which === playing) return;
    getAC();
    setPlaying(which);
    const seq = which === "original" ? original : edited;
    let beat = 0;
    seq.forEach(([n, d]) => {
      if (n !== "R")
        timers.current.push(
          setTimeout(
            () => playPianoNote(n, (d * 54) / bpm, 0.65),
            (beat * 60000) / bpm
          )
        );
      beat += d;
    });
    timers.current.push(setTimeout(stop, (beat * 60000) / bpm));
  }
  async function request() {
    if (busy) return;
    stop();
    setError(false);
    setBusy(true);
    try {
      const song = await generate(mood, style, key);
      if (song) {
        setDraft(song);
        setEdits(null);
        setCursor(0);
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  function play() {
    if (!valid) return;
    stop();
    const name = draft?.name || lc.composeTitle + " · " + key;
    const diff = estimateSongDifficulty(songTechniqueProfile({ seq: edited }));
    launch({
      id: "compose_" + key + "_" + mood + "_" + style,
      custom: true,
      studioCompose: true,
      th: name,
      en: name,
      zh: name,
      bpm,
      diff,
      seq: edited,
    });
  }
  const dismiss = () => {
    if (!busy) {
      stop();
      close();
    }
  };
  return (
    <div className="modal-ov" onClick={dismiss}>
      <div
        className="modal-box rep-box"
        role="dialog"
        aria-modal="true"
        aria-label={lc.composeTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-hdr">
          <span>{lc.composeTitle}</span>
          <button
            className="modal-x"
            aria-label={lc.close}
            disabled={busy}
            onClick={dismiss}
          >
            ✕
          </button>
        </div>
        <div className="rep-grid">
          <div className="rep-row">
            {composeKeys.map((k) => (
              <button
                disabled={busy}
                key={k}
                className={"filter-chip" + (key === k ? " on" : "")}
                aria-pressed={key === k}
                onClick={() => {
                  if (key !== k) {
                    reset();
                    setKey(k);
                  }
                }}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="rep-row">
            <select
              disabled={busy}
              aria-label={lc.composeMood}
              value={mood}
              onChange={(e) => {
                reset();
                setMood(e.target.value);
              }}
            >
              {moods.map((m, i) => (
                <option key={m} value={m}>
                  {lc.composeMoods[i]}
                </option>
              ))}
            </select>
            <select
              disabled={busy}
              aria-label={lc.composeStyle}
              value={style}
              onChange={(e) => {
                reset();
                setStyle(e.target.value);
              }}
            >
              {styles.map((s, i) => (
                <option key={s} value={s}>
                  {lc.composeStyles[i]}
                </option>
              ))}
            </select>
          </div>
          <b>
            {draft?.name || T("ตัวอย่างในเครื่อง", "Local example", "本地示例")}{" "}
            · {key} · {bpm} BPM
          </b>
          <div>
            {T(
              "เปลี่ยน 2 ห้องสุดท้าย เลือกโน้ตด้านบนแล้วกดคีย์แทน ลองจบที่โน้ตแรกของสเกล",
              "Change the final two bars. Select a note, then play its replacement. Try ending on the first key.",
              "改写最后两小节。先选音符，再按键替换，试着在主音结束。"
            )}
          </div>
          <div className="rep-keys" dir="ltr">
            {ending.map(([n], i) => (
              <button
                disabled={busy}
                key={i}
                aria-pressed={cursor === i}
                onClick={() => setCursor(i)}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="rep-keys rep-piano" dir="ltr">
            {keyboardOf(key).map((note) => (
              <button
                disabled={busy}
                key={note}
                className={note.includes("#") ? "rep-sharp" : ""}
                onClick={() => replaceNote(note)}
              >
                {note.replace("A#", "B♭")}
              </button>
            ))}
          </div>
          <div className="rep-row">
            {[
              ["original", T("ต้นฉบับ", "Original", "原版")],
              ["edited", T("ฉบับแก้", "Edited", "改写版")],
            ].map(([id, label]) => (
              <button
                key={id}
                className="filter-chip"
                disabled={busy}
                aria-pressed={playing === id}
                onClick={() => listen(id)}
              >
                {playing === id ? "■ " : "▶ "}
                {label}
              </button>
            ))}
            <button
              disabled={busy || !edits}
              className="filter-chip"
              onClick={() => {
                stop();
                setEdits(null);
                setCursor(0);
              }}
            >
              {T("คืนค่า", "Reset", "重置")}
            </button>
          </div>
          {!valid && (
            <div role="alert">
              {T(
                "คีย์เปลี่ยนไป ลองจบที่",
                "Key changed. Try ending on",
                "调性改变了，试着结束在"
              )}{" "}
              {keyboardOf(key)[0]}
            </div>
          )}
          <button
            className="songbtn go"
            disabled={busy || !valid}
            onClick={play}
          >
            ▶ {T("เล่นเพลงของฉัน", "Play my song", "演奏我的曲子")}
          </button>
          {draft && (
            <button className="filter-chip" disabled={busy} onClick={reset}>
              {T("กลับไปใช้ตัวอย่าง", "Use local example", "使用本地示例")}
            </button>
          )}
          <button className="filter-chip" disabled={busy} onClick={request}>
            {busy
              ? lc.composeGenning
              : T(
                  "ขอให้ AI สร้างเพลงใหม่",
                  "Ask AI for a new melody",
                  "请 AI 创作新旋律"
                )}
          </button>
          {error && <div role="alert">{lc.composeErrMsg}</div>}
        </div>
      </div>
    </div>
  );
}
