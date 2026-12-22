import { strikeNote } from "./arcade-phrase";
import {
  useLayoutEffect,
  useState,
  useRef,
  useEffect,
  type ReactNode,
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

const melodies = [
  ["CDE", "EDC", "CED", "DEC"],
  ["CEG", "GEC", "EGC", "GCE"],
  ["EGC", "DCE", "GEC", "EDC", "CEG", "DEC"],
];
const keys = "CDEFG";
function playKey(key: string) {
  strikeNote([0, 2, 4, 5, 7][keys.indexOf(key)]);
}
type Score = {
  right: number;
  misses: number;
  combo: number;
  best: number;
  byRound: number[];
};

export function ArenaTraining({
  lang,
  robot,
  onExit,
  onComplete,
  backLabel,
}: {
  lang: string;
  robot: ReactNode;
  onExit: () => void;
  onComplete: () => void;
  backLabel: string;
}) {
  const T = (a: string, b: string, c: string) => pickT(lang, a, b, c);
  const [start, setStart] = useState<number | null>(null);
  const [left, setLeft] = useState(60);
  const [wrong, setWrong] = useState(false);
  const score = useRef<Score>({
    right: 0,
    misses: 0,
    combo: 0,
    best: 0,
    byRound: [0, 0, 0],
  });
  const logged = useRef(false);
  const done = left === 0,
    round = Math.min(2, Math.floor((60 - left) / 20));
  const stats = score.current;
  useEffect(() => {
    const exit = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        onExit();
      }
    };
    window.addEventListener("keydown", exit, true);
    return () => window.removeEventListener("keydown", exit, true);
  }, [onExit]);
  // Count elapsed time, including a throttled tab. The result does not
  // depend on a rendering frame or a last key press.
  useEffect(() => {
    if (start === null || done) return;
    const timer = setInterval(
      () => setLeft(Math.max(0, 60 - Math.floor((Date.now() - start) / 1000))),
      125
    );
    return () => clearInterval(timer);
  }, [start, done]);
  useEffect(() => {
    if (!done || logged.current) return;
    logged.current = true;
    if (stats.right > 0) {
      logActivity("drill", "first-battle", stats.right, stats.misses, 60);
      onComplete();
    }
  }, [done, stats, onComplete]);

  const goals = [
    T("อ่านโน้ตแล้วยิง", "Read and fire", "读谱射击"),
    T(
      "เล่นคอร์ด C ทีละตัว",
      "Play the C chord one note at a time",
      "逐音弹奏 C 和弦"
    ),
    T("ฟังแล้วเล่นตาม", "Listen and echo", "听后模仿"),
  ];
  const tips = [
    T(
      "ไล่ C D E แล้วเล่นย้อนกลับ",
      "Play C D E, then reverse it",
      "先弹 C D E，再倒着弹"
    ),
    T(
      "ข้ามคีย์ขาวทีละหนึ่งจาก C ถึง G",
      "Skip one white key at a time from C to G",
      "从 C 到 G 每次跳过一个白键"
    ),
    T(
      "ร้องตามสามเสียงก่อนกดคีย์",
      "Sing the three notes before playing",
      "先唱出三个音再弹奏"
    ),
  ];
  const weakest = stats.byRound.indexOf(Math.max(...stats.byRound));
  return (
    <div
      className="note-shade note-training"
      dir="ltr"
      role="dialog"
      aria-modal="true"
      aria-label={T("ฝึก 60 วินาที", "60s training", "60 秒训练")}
    >
      <div className="note-panel">
        <div className="note-head">
          <strong>
            ♫ {left}s · {round + 1}/3
          </strong>
          <button onClick={onExit}>‹ {backLabel}</button>
        </div>
        <div className="note-time">
          <i style={{ width: (left / 60) * 100 + "%" }} />
        </div>
        {start === null ? (
          <>
            <div className="note-duel">
              {robot}
              <span>◆◆◆</span>
            </div>
            <h2>
              {T(
                "แตะ C เพื่อเริ่มยิง",
                "Tap C to start firing",
                "按 C 开始射击"
              )}
            </h2>
            <p>
              {T(
                "3 รอบ รอบละ 20 วิ · อ่านโน้ต เล่นคอร์ด แล้วฟังเสียง",
                "3 × 20s · Read notes, play a chord, then echo",
                "每轮 20 秒 · 读谱、和弦、模仿"
              )}
            </p>
            {wrong && (
              <p aria-live="polite">
                {T("C อยู่ซ้ายสุด", "C is on the left", "C 在最左边")}
              </p>
            )}
            <div className="note-keys">
              {"CDE".split("").map((k) => (
                <button
                  key={k}
                  className={k === "C" ? "lit" : ""}
                  onClick={() => {
                    playKey(k);
                    if (k === "C") setStart(Date.now());
                    else setWrong(true);
                  }}
                >
                  {k}
                </button>
              ))}
            </div>
          </>
        ) : done ? (
          <>
            <h2>{T("ครบ 60 วินาที", "60 seconds complete", "60 秒完成")}</h2>
            <p>
              ✓ {stats.right}/{stats.right + stats.misses} ·{" "}
              {T("คอมโบสูงสุด", "Best combo", "最高连击")} ×{stats.best}
            </p>
            <p>
              {stats.misses
                ? tips[weakest]
                : stats.right
                ? T(
                    "ลองเล่น C E G แล้วกลับมาที่ C",
                    "Try C E G, then return to C",
                    "试着弹 C E G，再回到 C"
                  )
                : tips[0]}
            </p>
            <button className="note-go" onClick={onExit}>
              {backLabel}
            </button>
          </>
        ) : (
          <TrainingRound
            key={round}
            {...{ round, robot, stats, start, T }}
            goal={goals[round]}
          />
        )}
      </div>
    </div>
  );
}

function TrainingRound({
  round,
  robot,
  stats,
  start,
  T,
  goal,
}: {
  round: number;
  robot: ReactNode;
  stats: Score;
  start: number;
  T: (a: string, b: string, c: string) => string;
  goal: string;
}) {
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [hit, setHit] = useState(false);
  const [listen, setListen] = useState(round === 2 ? 0 : -1);
  const group = melodies[round],
    phrase = group[Math.floor(index / 3) % group.length];
  const pos = index % 3;
  useEffect(() => {
    if (listen < 0) return;
    playKey(phrase[listen]);
    const timer = setTimeout(
      () => setListen(listen === 2 ? -1 : listen + 1),
      480
    );
    return () => clearTimeout(timer);
  }, [listen, phrase]);
  useEffect(() => {
    if (!hit) return;
    const timer = setTimeout(() => {
      setHit(false);
      setIndex(index + 1);
      if (pos === 2 && round === 2) setListen(0);
    }, 190);
    return () => clearTimeout(timer);
  }, [hit, pos, index, round]);
  function press(key: string) {
    if (hit || listen >= 0 || Date.now() - start >= (round + 1) * 20000) return;
    playKey(key);
    const right = key === phrase[pos];
    setWrong(!right);
    if (!right) {
      stats.combo = 0;
      stats.misses++;
      stats.byRound[round]++;
      return;
    }
    stats.right++;
    stats.best = Math.max(stats.best, ++stats.combo);
    setHit(true);
  }
  return (
    <>
      <div className={"note-duel" + (hit ? " hit" : "")}>
        {robot}
        <i />
        <span>{"◆".repeat(3 - pos - Number(hit))}</span>
      </div>
      <h2>{goal}</h2>
      <div className="note-line" aria-live="polite">
        {phrase.split("").map((n, j) => (
          <b
            key={j}
            className={
              (listen >= 0 ? j === listen : j === pos) ? "current" : ""
            }
          >
            {round !== 2 ||
            listen === j ||
            j < pos ||
            (j === pos && (wrong || hit))
              ? n
              : "♪"}
          </b>
        ))}
        <span>
          ✓ {stats.right} · ×{stats.combo}
        </span>
        {round === 2 && (
          <button
            disabled={listen >= 0 || hit}
            onClick={() => setListen(0)}
            aria-label={T("ฟังอีกครั้ง", "Listen again", "再听一次")}
          >
            ↻
          </button>
        )}
      </div>
      <div className="note-keys">
        {keys
          .slice(0, round === 0 ? 3 : 5)
          .split("")
          .map((k) => (
            <button
              key={k}
              disabled={listen >= 0 || hit}
              onClick={() => press(k)}
              className={
                (
                  listen >= 0
                    ? k === phrase[listen]
                    : (wrong || hit || round === 0) && k === phrase[pos]
                )
                  ? "lit"
                  : ""
              }
            >
              {k}
            </button>
          ))}
      </div>
    </>
  );
}
