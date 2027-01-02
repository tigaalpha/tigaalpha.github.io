import { pairOK, timingReport, pairTolerance } from "./tutor-timing";
import { saveResult } from "./tutor-curriculum";
import React, { useState, useRef } from "react";
import { explain, tutorLevel } from "./tutor-theory";

export default function TutorKeys({
  learnerId,
  d,
  lang,
  stop,
  expandButton,
  children,
}) {
  const [detail, setDetail] = useState(tutorLevel);
  const [pos, setPos] = useState(-1);
  const [wrong, setWrong] = useState("");
  const [miss, setMiss] = useState(0);
  const t = (th, en, zh) => (lang === "th" ? th : lang === "zh" ? zh : en);
  const [missed, setMissed] = useState("");
  const [focus, setFocus] = useState(-1);
  const [short, setShort] = useState(false);
  const start = short ? Math.max(0, focus - 1) : 0;
  const end = short ? Math.min(d.notes.length, focus + 2) : d.notes.length;
  const running = pos >= start && pos < end;
  const done = pos === end;
  const [partial, setPartial] = useState("");
  const [summary, setSummary] = useState("");
  const [syncHint, setSyncHint] = useState("");
  const [bpm, setBpm] = useState(d.bpm || 60);
  const log = useRef({
    held: "",
    sync: 0,
    misses: [] as string[],
    times: [] as number[],
    first: 0,
  });
  const pair = d.partner?.[pos];
  const targets = [pair, d.notes[pos]].filter(Boolean);
  const [midi, connect] = useState<MIDIAccess | null>(null);
  const [notice, notify] = useState("");
  const velocities = useRef<number[]>([]);
  const handler = useRef(press);
  React.useEffect(() => {
    handler.current = press;
  });
  React.useEffect(() => {
    if (!running || !midi) return;
    const inputs = new Set<MIDIInput>();
    function receive(e: MIDIMessageEvent) {
      const [status, key, value] = e.data || [];
      if ((status & 240) !== 144 || !value || key < 21 || key > 108) return;
      velocities.current.push(value);
      notify("MIDI · " + value);
      handler.current(
        "C C# D D# E F F# G G# A A# B".split(" ")[key % 12] +
          (Math.floor(key / 12) - 1),
        e.timeStamp
      );
    }
    function refresh() {
      for (const input of inputs)
        input.removeEventListener("midimessage", receive);
      inputs.clear();
      midi.inputs.forEach((input) => {
        if (input.state === "disconnected") return;
        inputs.add(input);
        input.addEventListener("midimessage", receive);
      });
      notify(
        inputs.size
          ? "MIDI ✓"
          : lang === "th"
          ? "MIDI · รออุปกรณ์"
          : "MIDI · waiting"
      );
    }
    refresh();
    midi.addEventListener("statechange", refresh);
    return () => {
      midi.removeEventListener("statechange", refresh);
      for (const input of inputs)
        input.removeEventListener("midimessage", receive);
    };
  }, [running, midi]);
  function press(n, now = performance.now()) {
    if (!running) return;

    const state = log.current;
    if (!targets.includes(n) || state.held === n) {
      state.held = "";
      setPartial("");
      if (!short && !state.misses.length) setFocus(pos);
      state.misses.push(targets.find((note) => note !== partial));
      setWrong(n);
      setMissed(d.spelled[pos]);
      setMiss((m) => m + 1);
      return;
    }
    setWrong("");
    if (pair && !state.held) {
      state.first = now;
      state.held = n;
      setPartial(n);
      return;
    }
    state.held = "";
    if (pair && !pairOK(state.first, now)) {
      state.sync++;
      setPartial("");
      setSyncHint(
        t("ช้าไป กดทั้งคู่ใหม่", "Retry both keys", "请同时重弹") +
          " ≤ " +
          pairTolerance +
          " ms"
      );
      return;
    }
    setSyncHint("");
    state.times.push(pair ? state.first : now);
    setPartial("");
    if (pos + 1 === end) {
      const report = timingReport(state.times, bpm);
      const timing = report?.deviation;
      const hits = (end - start) * (pair ? 2 : 1);
      const accuracy = Math.round((100 * hits) / (hits + state.misses.length));
      const errors = state.times
        .slice(1)
        .map((x, i) => Math.abs(x - state.times[i] - 60000 / bpm));
      const slowAt =
        timing > 120
          ? d.notes[start + errors.indexOf(Math.max(...errors)) + 1]
          : null;
      if (!short && !state.misses.length)
        setFocus(slowAt ? errors.indexOf(Math.max(...errors)) + 1 : -1);
      if (!short)
        saveResult(learnerId, d, state.misses.length, missed, {
          velocity: velocities.current.length
            ? [Math.min(...velocities.current), Math.max(...velocities.current)]
            : null,
          slowAt,
          accuracy,
          timing,
          bpm,
          sync: state.sync,
          misses: state.misses,
        });
      setSummary(
        (slowAt
          ? t("ซ้อมก่อนถึง ", "Practise into ", "练习到 ") + slowAt + " · "
          : "") +
          t("โน้ต ", "Notes ", "音符 ") +
          accuracy +
          "%" +
          (pair
            ? t(" · ไม่พร้อมกัน ", " · Late pairs ", " · 不同步 ") + state.sync
            : "") +
          (report
            ? " · " + report.actual + "/" + bpm + " BPM · ±" + timing + " ms"
            : "") +
          " · " +
          t("พิมพ์ แผนฝึก", "Type practice plan", "输入复习计划")
      );
    }
    setPos(pos + 1);
  }
  const expected = pair
    ? targets.filter((n) => n !== partial).join(" + ")
    : d.spelled[pos];
  const pitch = (n: string) =>
    12 * Number(n.slice(-1)) +
    "C C# D D# E F F# G G# A A# B".split(" ").indexOf(n.slice(0, -1));
  const delta =
    wrong && running && !pair ? pitch(wrong) - pitch(d.notes[pos]) : 0;
  const diagnosis =
    wrong &&
    d.quality === "maj7" &&
    !d.turn &&
    !d.shell &&
    pos === 3 &&
    d.root === "C" &&
    /^A#/.test(wrong)
      ? t(
          "B♭ เป็นเสียงของ C7 ใช้ B สำหรับ Cmaj7",
          "B♭ gives C7. Use B for Cmaj7.",
          "降B是C7，请弹B。"
        )
      : delta && delta % 12 === 0
      ? t(
          "ถูกชื่อโน้ต แต่ต่างอ็อกเทฟ",
          "Right pitch class, wrong octave",
          "八度不同"
        ) +
        " · " +
        d.notes[pos]
      : delta
      ? (delta > 0
          ? t("สูงไป ", "High by ", "偏高 ")
          : t("ต่ำไป ", "Low by ", "偏低 ")) +
        Math.abs(delta) +
        t(" ครึ่งเสียง", " semitones", " 半音")
      : "";
  const guidance = explain(d, lang, true)
    .split("\n")
    .slice(d.mode === "chord" ? -2 : -1);
  function begin(section: boolean) {
    stop();
    setSyncHint("");
    velocities.current = [];
    log.current = { held: "", sync: 0, misses: [], times: [], first: 0 };
    setPartial("");
    setWrong("");
    setMiss(0);
    setMissed("");
    setShort(section);
    setPos(section ? Math.max(0, focus - 1) : 0);
    if (!section) setFocus(-1);
  }
  return (
    <>
      {done && focus >= 0 && (
        <div className="tutor-strip">
          <button
            onClick={() => {
              setBpm((v) => Math.max(40, v - 5));
              begin(true);
            }}
          >
            {t("ฝึกเฉพาะจุด", "Focus", "局部练习")} ·{" "}
            {d.notes.slice(Math.max(0, focus - 1), focus + 2).join(" → ")}
          </button>
        </div>
      )}
      {running && typeof navigator.requestMIDIAccess === "function" && (
        <button
          aria-pressed={!!midi}
          onClick={async () => {
            if (midi) {
              connect(null);
              notify("");
              return;
            }
            try {
              connect(await navigator.requestMIDIAccess({ sysex: false }));
              notify("MIDI ✓");
            } catch {
              notify(lang === "th" ? "เปิด MIDI ไม่ได้" : "MIDI unavailable");
            }
          }}
        >
          {notice || "MIDI +"}
        </button>
      )}
      <div className="tutor-strip">
        {!running && !done && (
          <select
            aria-label="BPM"
            value={bpm}
            style={{
              background: "#072140",
              color: "#8dfaff",
              borderRadius: 6,
              height: 34,
            }}
            onChange={(e) => setBpm(Number(e.target.value))}
          >
            {Array.from({ length: 17 }, (_, i) => 40 + 5 * i).map((n) => (
              <option key={n} value={n}>
                {n} BPM
              </option>
            ))}
          </select>
        )}
        <button
          onClick={() => {
            setDetail(!detail);
            try {
              localStorage.setItem("tg_theory_detail", detail ? "0" : "1");
            } catch {}
          }}
          aria-pressed={detail}
        >
          {detail
            ? t("พื้นฐาน", "Basic", "基础")
            : t("เจาะลึก", "Deep dive", "进阶")}
        </button>
        <span aria-live="polite">
          {running
            ? (syncHint ? syncHint + " · " : "") +
              (pos - start + 1) +
              "/" +
              (end - start) +
              " · " +
              (wrong ? wrong + " → " : "") +
              t("กด ", "Play ", "弹 ") +
              expected +
              (diagnosis ? " · " + diagnosis : "")
            : done
            ? (miss || log.current.sync
                ? t("พลาด ", "Misses ", "错误 ") +
                  miss +
                  t(" · ลองช้าลง", " · Try slower", " · 慢练")
                : t(
                    "ถูกครบ ✓ ลองเล่นจากความจำ",
                    "Perfect ✓ Try from memory",
                    "全对 ✓ 试试背奏"
                  )) +
              " · " +
              summary
            : d.partner?.length
            ? t("กดคู่ใน 100 ms", "Pair within 100 ms", "双手相差不超过100 ms")
            : detail
            ? guidance.join(" · ")
            : t("ลองทีละคีย์", "Try one key at a time", "逐键练习")}
        </span>
        <button
          className="practice-toggle"
          onClick={() => {
            if (running) {
              stop();
              setPos(-1);
              setShort(false);
            } else begin(false);
          }}
        >
          {running ? t("หยุด", "Stop", "停止") : t("ฝึก", "Practise", "练习")}
        </button>
        {expandButton}
      </div>
      {children(
        running ? targets.filter((n) => n !== partial) : null,
        press,
        wrong
      )}
    </>
  );
}
