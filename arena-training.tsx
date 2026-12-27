import { strikeNote } from "./arcade-phrase";
import {
  useLayoutEffect,
  useState,
  useRef,
  useEffect,
} from "react";
import { pickT } from "./lang-extra";
import { logActivity } from "./shared-infra";
import { playTime } from "./arena-rules";
import { readPower } from "./game-power";
import "./arena-training.css";

export const energyHold = { current: false };
export function NoteBreak({
  lang,
  onResume,
  onExit,
}: {
  lang: string;
  onResume: () => void;
  onExit: () => void;
}) {
  useLayoutEffect(() => {
    energyHold.current = true;
    return () => {
      energyHold.current = false;
    };
  }, []);
  useEffect(() => {
    const block = (e: KeyboardEvent) => {
      if (e.key !== "Tab" && e.key !== "Enter" && e.key !== " ")
        e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", block, true);
    return () => window.removeEventListener("keydown", block, true);
  }, []);
  const T = (a, b, c) => pickT(lang, a, b, c);
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [hit, setHit] = useState(false);
  const [notes] = useState(() => {
    const start = Math.floor(Math.random() * 3);
    return [start, (start + 1) % 3, (start + 2) % 3];
  });
  const started = useRef(Date.now()),
    misses = useRef(0),
    lock = useRef(false);
  useEffect(() => {
    if (!hit) return;
    const timer = setTimeout(() => {
      setStep((n) => n + 1);
      lock.current = false;
      setHit(false);
    }, 550);
    return () => clearTimeout(timer);
  }, [hit]);
  const target = notes[step] ?? 0;
  function answer(i: number) {
    if (lock.current || step >= 3) return;
    strikeNote(i * 2);
    if (target !== i) {
      misses.current++;
      setWrong(true);
      return;
    }
    lock.current = true;
    setWrong(false);
    setHit(true);
    if (step === 2)
      logActivity(
        "drill",
        "arena-recharge",
        3,
        misses.current,
        Math.round((Date.now() - started.current) / 1000)
      );
  }
  return (
    <div
      className="note-shade"
      role="dialog"
      aria-modal="true"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="note-panel">
        <div className="note-head">
          <strong>
            <span className="note-guide" />⚡ {playTime()}
          </strong>
          <button onClick={onExit}>{T("ออก", "Exit", "退出")}</button>
        </div>
        <h2>
          {step === 3
            ? T("สำเร็จแล้ว!", "Well played!", "成功！")
            : T(
                "พักเกมไว้แล้ว · ฝึกเติมพลัง",
                "Paused · Practise to recharge",
                "暂停 · 练习充能"
              )}
        </h2>
        {step === 3 ? (
          <>
            <p>✓ 3 / 3　⚡ {playTime()}</p>
            {readPower() > 0 ? (
              <button className="note-go" onClick={onResume}>
                {T("เล่นต่อ", "Resume", "继续")}
              </button>
            ) : (
              <p>
                {T(
                  "วันนี้เติมพลังครบแล้ว",
                  "Daily energy limit reached",
                  "已达今日上限"
                )}
              </p>
            )}
          </>
        ) : (
          <>
            <p aria-live="polite">
              {" "}
              {wrong
                ? T("ลองอีกครั้งตามแสง", "Follow the light", "跟随亮光")
                : step + 1 + " / 3"}
              　♪ {["C · Do", "D · Re", "E · Mi"][target]}
            </p>
            <div className="note-keys">
              {["C", "D", "E"].map((key, i) => (
                <button
                  key={key}
                  onClick={() => answer(i)}
                  className={(wrong || hit) && target === i ? "lit" : ""}
                >
                  {key}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
