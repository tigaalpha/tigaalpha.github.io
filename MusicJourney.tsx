import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  lazy,
  Suspense,
} from "react";
import {
  ArrowLeft,
  Play,
  Map as MapIcon,
  LockKeyhole,
  Trophy,
  Settings2,
  Volume2,
  Pause,
  RotateCcw,
  Mic,
  Lightbulb,
  Star,
  ChevronRight,
  Swords,
  Piano,
  Music2,
  Check,
  Headphones,
} from "lucide-react";
import { LabKeyboard, LabHand, LabStaff } from "./LabPiano";
import { PathLab, Gem, labWords } from "./PathLab";
import {
  playPianoNote,
  getAC,
  startMicListener,
  startMidiListener,
  _practiceStop,
} from "./music-engine";
import { createMusicScore } from "./music-score";
import { readLab, saveLab, focusRange } from "./path-lab";
import {
  worlds,
  accessible,
  isBoss,
  chartFor,
  skinReady,
  recommended,
  medals,
  stageKey,
  shortNotes,
  runState,
  strike,
  scoreQuest,
} from "./music-journey";
import { journeyWords } from "./journey-copy";
import "./music-journey.css";

const Scene = lazy(() =>
  import("./MusicWorld").catch(() => ({ default: () => null }))
);
const lane = (notes) => 0.15 + 0.11 * "CDEFGAB".indexOf(notes[0][0]);
const skins = ["Pearl", "Aurora", "Solar", "Nova"];
const titles = ["Skyline", "Crystal Temple", "Ember Forge", "Neon Highway"];
const tint = ["#cd6232", "#8154bc", "#017e88", "#4d5ea5", "#982849"];
const getWorld = (id) => worlds.find((x) => x.id === id);
function Stars({ count = 0 }) {
  return (
    <span className="mq-stars" aria-label={count + "/3"}>
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          size={16}
          strokeWidth={1.5}
          fill={n <= count ? "#ffb82e" : "none"}
          opacity={n <= count ? 1 : 0.43}
        />
      ))}
    </span>
  );
}
function Sky(props) {
  const [fallback, fail] = useState(false);
  const lost = useCallback(() => fail(true), []);
  const { kind, skin, bossIndex } = props;
  return (
    <div aria-hidden="true" className={"mq-art mq-" + kind}>
      <div
        className={"mq-still mq-crest-" + bossIndex}
        style={{ filter: "hue-rotate(" + skin * 67 + "deg)" }}
      />
      {!fallback && (
        <Suspense fallback={null}>
          <Scene {...props} onFallback={lost} />
        </Suspense>
      )}
    </div>
  );
}
function WorldMap({ t, book, open }) {
  return (
    <div className="mq-map">
      {worlds.map((world, i) => {
        const id = world.id,
          levels = i === 4 ? [2, 3, 4] : [0, 1, 2, 3, 4, 5];
        const next = recommended(book, id);
        return (
          <section key={id} style={{ "--tint": tint[i] }}>
            <div className="mq-banner">
              <Gem n={world.gem} />
              <div>
                <small>
                  {i === 4
                    ? "Final · " +
                      medals(book).filter((w) => w.id !== "final").length +
                      "/4"
                    : "0" + (i + 1) + " · " + titles[i]}
                </small>
                <strong>{world.name}</strong>
              </div>
              {accessible(book, id, next) && (
                <button
                  className="mq-cta"
                  aria-label={world.name}
                  onClick={() => open(id, next)}
                >
                  <Play fill="currentColor" size={16} />
                </button>
              )}
            </div>
            <div className="mq-nodes" dir="ltr">
              {levels.map((n) => {
                const count = book.stars?.[stageKey(id, n)] || 0;
                const unlocked = accessible(book, id, n);
                return (
                  <div key={n}>
                    <button
                      className={next === n ? "mq-here" : ""}
                      disabled={!unlocked}
                      aria-label={
                        world.name +
                        " " +
                        (isBoss(n)
                          ? world.boss + " " + (n - 1)
                          : n === 5
                          ? t[3]
                          : t[2] + " " + (n + 1))
                      }
                      onClick={() => open(id, n)}
                    >
                      {!unlocked ? (
                        <LockKeyhole size={15} />
                      ) : isBoss(n) ? (
                        <>
                          <Swords size={13} />
                          {n - 1}
                        </>
                      ) : n === 5 ? (
                        <Star size={17} />
                      ) : (
                        n + 1
                      )}
                    </button>
                    <Stars count={count} />
                  </div>
                );
              })}
            </div>
            {i !== 4 && (
              <small>
                {world.boss} · {t[47]} ★★★ × 2 / {t[14]}
              </small>
            )}
          </section>
        );
      })}
    </div>
  );
}
function Collection({ t, book, equip }) {
  const [yaw, turn] = useState(0),
    point = useRef(0);
  const [preview, pick] = useState(book.skin || 0);
  const trophies = medals(book);
  return (
    <div className="mq-collection">
      <div
        className="mq-statue"
        role="slider"
        aria-label={t[1]}
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(
          ((((yaw * 180) / Math.PI) % 360) + 360) % 360
        )}
        onPointerDown={(e) => {
          point.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const dx = e.clientX - point.current;
          point.current = e.clientX;
          turn((x) => x + dx / 65);
        }}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            turn((x) => x + (e.key === "ArrowRight" ? 0.3 : -0.3));
          }
        }}
      >
        <Sky
          kind="trophy"
          yaw={yaw}
          total={5}
          index={trophies.length}
          target={["C4"]}
          combo={0}
          miss={0}
          bpm={72}
          lite={!!book.lite}
          paused={false}
          skin={preview}
        />
        <b>↔ 360°</b>
      </div>
      <h3>{skins[preview]}</h3>
      <div className="mq-flex">
        {skins.map((name, i) => (
          <button
            key={name}
            className={"mq-skin-" + i}
            aria-pressed={preview === i}
            onClick={() => pick(i)}
          >
            {skinReady(book, i) ? (
              <Gem n={[11, 5, 7, 6][i]} />
            ) : (
              <LockKeyhole size={17} />
            )}{" "}
            {name}
          </button>
        ))}
      </div>
      <button
        className="mq-cta"
        disabled={!skinReady(book, preview)}
        onClick={() => equip({ skin: preview })}
      >
        {!skinReady(book, preview) ? (
          ["", t[18] + " ×5", t[14] + " ×1", "Harmony Emperor"][preview]
        ) : (book.skin || 0) === preview ? (
          <>
            <Check size={17} />
            {t[4]}
          </>
        ) : (
          t[5]
        )}
      </button>
      <h3>
        {t[14]} · {trophies.length}/5
      </h3>
      {worlds.map((w) => (
        <div className="mq-prize" key={w.id}>
          {trophies.includes(w) ? <Gem n={7} /> : <LockKeyhole size={16} />}{" "}
          {w.boss}
          <Stars count={book.stars?.[stageKey(w.id, 4)]} />
        </div>
      ))}
    </div>
  );
}
function RoundResult({
  out,
  t,
  w,
  chart,
  again,
  next,
  practise,
  song,
  stage,
  showMap,
}) {
  const { pass, row, stars, bestSpot, unlocked, nextBpm } = out;
  const [a, b] = focusRange(chart.steps.length, bestSpot);
  return (
    <div className="mq-result">
      <Gem n={pass ? (stage === 4 ? 7 : stars + 7) : 1} />
      <strong>{pass ? (stage === 4 ? t[14] : t[38]) : t[10]}</strong>
      <Stars count={stars} />
      {unlocked.map((i) => (
        <p key={i}>
          {t[6]} · {skins[i]}
        </p>
      ))}
      <div className="mq-data">
        {[
          [t[17], row.notes + "%"],
          [t[35], row.rhythm + "%"],
          [t[18], "×" + row.combo],
        ].map(([label, value]) => (
          <div key={label}>
            <b>{value}</b>
            {label}
          </div>
        ))}
      </div>
      {pass && stage < 4 && (
        <button className="mq-cta" onClick={next}>
          <Play size={16} />
          {t[15]}
        </button>
      )}
      {pass && stage >= 4 && (
        <button className="mq-cta" onClick={showMap}>
          <MapIcon size={16} />
          {t[0]}
        </button>
      )}
      <div className="mq-insight">
        <b>
          {stage === 4 && row.helped
            ? t[19]
            : row.spread > 350
            ? t[7]
            : row.rhythm < 75
            ? w[22]
            : row.notes < 85
            ? w[21]
            : w[23]}
        </b>
        <div dir="ltr">
          {chart.steps.slice(a, b).map(shortNotes).join(" → ")}
        </div>
        <small>
          ♩ {row.bpm} → {nextBpm} BPM
        </small>
      </div>
      <div className="mq-flex">
        <button onClick={practise}>{t[30]}</button>
        <button className={pass ? "" : "mq-cta"} onClick={again}>
          <RotateCcw size={16} />
          {t[16]}
        </button>
      </div>
      <button onClick={song}>
        <Music2 size={17} />
        {t[20]}
      </button>
    </div>
  );
}
export default function MusicJourney({
  entry,
  owner,
  topics,
  onClose,
  lang,
  guestStart,
  onLesson,
  onSongs,
  level,
}) {
  const [book, update] = useState(() => readLab(owner).quest || {});
  const [id, pick] = useState(entry.id);
  const [screen, go] = useState(entry.screen || "round");
  const [stage, choose] = useState(() =>
    entry.screen ? 0 : recommended(book, entry.id)
  );
  const [lap, replay] = useState(0);
  const [practice, focus] = useState(null);
  const [origin, remember] = useState(entry.screen || "shelf");
  const paid = useRef(""),
    scroll = useRef(null);
  const t = journeyWords(lang),
    w = labWords(lang);
  const world = getWorld(id);
  const title =
    screen === "map"
      ? t[0]
      : screen === "collection"
      ? t[1]
      : isBoss(stage)
      ? world.boss
      : world.name;
  function save(patch, row = null) {
    const next = { ...book, ...patch };
    const h = readLab(owner).rounds;
    saveLab(owner, {
      quest: next,
      ...(row
        ? { rounds: [...(Array.isArray(h) ? h.slice(-299) : []), row] }
        : {}),
    });
    update(next);
  }
  function open(key, n) {
    if (!accessible(book, key, n)) return;
    if (screen === "map") {
      remember("map");
      paid.current = "";
    }
    pick(key);
    choose(n);
    focus(null);
    go("round");
    replay((x) => x + 1);
  }
  function allow() {
    const key = id + "-" + stage;
    if (paid.current === key) return true;
    if (!guestStart("lab_game")) return false;
    paid.current = key;
    return true;
  }
  function back() {
    if (practice) {
      focus(null);
      return;
    }
    if (screen === "round" && origin === "map") {
      go("map");
      return;
    }
    onClose();
  }
  useEffect(() => {
    scroll.current?.scrollTo(0, 0);
  }, [lap, practice, screen]);
  if (["drill", "song"].includes(screen)) {
    const skill = id === "final" ? "triad" : id;
    const topic = topics.find((t) => t.id === skill);
    return (
      <PathLab
        owner={owner}
        initial={skill}
        entry={screen === "song" ? "song" : "play"}
        topics={topics.filter((t) => t.group === topic.group)}
        level={level}
        lang={lang}
        onSongs={onSongs}
        onClose={() => go("round")}
        guestStart={guestStart}
        onLesson={onLesson}
      />
    );
  }
  return (
    <div className="pathpage lp3 mq-page" ref={scroll}>
      <div className="mq-shell">
        <header className="mq-top">
          <button aria-label={w[26]} onClick={back}>
            <ArrowLeft size={20} />
          </button>
          <strong>{title}</strong>
          <button
            aria-label={screen === "map" ? t[1] : t[0]}
            onClick={() => {
              focus(null);
              go(screen === "map" ? "collection" : "map");
            }}
          >
            {screen === "map" ? <Trophy size={19} /> : <MapIcon size={19} />}
          </button>
        </header>
        {screen === "map" ? (
          <WorldMap t={t} book={book} open={open} />
        ) : screen === "collection" ? (
          <Collection t={t} book={book} equip={save} />
        ) : (
          <MusicRound
            key={[id, stage, lap, !!practice].join(":")}
            {...{ id, stage, practice, t, w, book, save, allow, lang }}
            retry={() => open(id, stage)}
            next={() => open(id, stage + 1)}
            drill={() => go("drill")}
            song={() => go("song")}
            practise={focus}
            showMap={() => go("map")}
            top={() => scroll.current?.scrollTo(0, 0)}
          />
        )}
      </div>
    </div>
  );
}

function MusicRound({
  id,
  stage,
  practice,
  t,
  w,
  book,
  save,
  allow,
  lang,
  retry,
  next,
  drill,
  song,
  practise,
  showMap,
  top,
}) {
  const boss = isBoss(stage) && !practice;
  const [preset] = useState(() => book[id] || {});
  const [variant, setVariant] = useState(
    practice?.variant ?? (stage === 5 || !!preset.variant)
  );
  const [hand, setHand] = useState(practice?.hand || preset.hand || "right");
  const [bpm, speed] = useState(
    practice?.bpm || preset.bpm || (id === "blockchord" ? 62 : 72)
  );
  const [out, finish] = useState(null),
    [config, settings] = useState(false);
  const [paused, pause] = useState(false),
    [demo, show] = useState(-1);
  const [hint, reveal] = useState(false),
    [staff, notation] = useState(false);
  const [input, device] = useState(""),
    [err, error] = useState("");
  const [heard, listen] = useState(false),
    [, refresh] = useState(0);
  const [reduced] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
  const chart = React.useMemo(
    () =>
      practice?.chart ||
      chartFor(id, stage, variant, hand, preset.seed || 0, preset.weak ?? -1),
    [practice, id, stage, variant, hand, preset]
  );
  const { steps, beats } = chart;
  const r = useRef(runState()).current;
  const audio = useRef(null),
    timer = useRef(null),
    live = useRef(null),
    session = useRef(0),
    cleanup = useRef(null),
    freezeAt = useRef(null);
  const memory = !practice && (stage === 4 || id === "interval");
  const requireEcho = memory && !heard;
  const showing = demo >= 0;
  const busy = paused || config || showing;
  const i = showing ? demo : Math.min(steps.length - 1, r.index);
  const target = steps[i],
    fingers = chart.fingers?.[i];
  const help = hint || r.stuck >= 2;
  const hide = memory && !help;
  const lit = showing
    ? !(memory && !help)
    : !busy && !hide && (help || practice || (!preset.unlit && stage !== 3));
  const quality = r.feedback;
  const isMic = input === "mic" || input === "...";
  const redraw = () => refresh((n) => n + 1);
  const sound = book.sound !== false;
  const sync = (extra = {}) =>
    audio.current?.sync({
      bpm,
      variant,
      combo: r.combo,
      enabled: sound,
      paused: busy,
      quiet: isMic,
      ...extra,
    });
  function detach() {
    session.current++;
    cleanup.current?.();
    cleanup.current = null;
    device("");
  }
  function stopDemo() {
    clearTimeout(timer.current);
    show(-1);
  }
  function clear() {
    stopDemo();
    Object.assign(r, runState());
    listen(false);
    audio.current?.dispose();
    audio.current = null;
    redraw();
  }
  function togglePause() {
    if (showing) {
      stopDemo();
      return;
    }
    pause(!paused);
  }
  useEffect(() => {
    if (busy) {
      if (freezeAt.current === null) freezeAt.current = performance.now();
    } else if (freezeAt.current !== null) {
      const gap = performance.now() - freezeAt.current;
      if (r.firstAt !== null) r.firstAt += gap;
      r.times = r.times.map((n) => n + gap);
      if (r.held.size) r.first += gap;
      freezeAt.current = null;
    }
    if (!out) sync();
  }, [busy, sound, input, bpm, variant, out]);
  useEffect(() => {
    function background() {
      if (!document.hidden) return;
      clearTimeout(timer.current);
      show(-1);
      pause(true);
      detach();
      audio.current?.sync({
        bpm,
        variant,
        combo: 0,
        quiet: true,
        paused: true,
        enabled: false,
      });
    }
    document.addEventListener("visibilitychange", background);
    return () => {
      document.removeEventListener("visibilitychange", background);
      clearTimeout(timer.current);
      session.current++;
      cleanup.current?.();
      audio.current?.dispose();
    };
  }, []);
  function example() {
    if (!allow()) return;
    getAC();
    detach();
    clear();
    r.helped = hint;
    pause(false);
    const showStep = (k) => {
      if (k >= steps.length) {
        show(-1);
        listen(true);
        return;
      }
      show(k);
      steps[k].forEach((n) => playPianoNote(n, Math.min(0.72, 45 / bpm)));
      timer.current = setTimeout(
        () => showStep(k + 1),
        (beats[k] * 60000) / bpm
      );
    };
    showStep(0);
  }
  function answer(notes, source = "touch", delay = 0) {
    if (out || busy || r.index >= steps.length || document.hidden) return;
    if (requireEcho) {
      if (source === "touch") example();
      return;
    }
    if (!allow()) return;
    const now = performance.now() - Math.min(450, Math.max(0, delay || 0));
    const group = steps[r.index];
    if (source === "touch" && !isMic)
      notes.forEach((n) => playPianoNote(n, 0.5));
    if (!audio.current) {
      audio.current = createMusicScore(boss ? "boss" : id);
      sync({ delayMs: 0 });
    }
    const q = strike(r, chart, notes, now, bpm, source);
    if (!q) return;
    if (q !== "hold") {
      audio.current.hit({
        notes: group,
        quality: q,
        combo: r.combo,
        x: lane(group),
      });
      if (
        book.vibrate &&
        !reduced &&
        q !== "miss" &&
        navigator.vibrate &&
        source === "touch"
      )
        navigator.vibrate(q === "perfect" ? 14 : 7);
    }
    if (r.stuck >= 2 || hint) r.helped = true;
    if (r.index < steps.length) {
      redraw();
      return;
    }
    audio.current.finish(steps);
    detach();
    const scored = scoreQuest({
      book,
      run: r,
      chart,
      id,
      stage,
      bpm,
      memory: memory && heard,
      variant,
      now,
      at: Date.now(),
      assisted: hint || r.helped,
    });
    if (!practice) save(scored.nextBook, scored.row);
    finish(scored);
    top();
  }
  live.current = { answer, chord: target.length > 1 };
  async function connect(type) {
    detach();
    error("");
    if (input === type) return;
    getAC();
    const token = session.current;
    device("...");
    const detect = (e) => {
      if (token !== session.current || e.uncertain) return;
      const ns = (e.notes || [e.note]).filter((n) => n && !e.weak?.includes(n));
      if (ns.length) live.current.answer(ns, e.source, e.latencyMs);
    };
    let ok = false;
    try {
      ok =
        type === "mic"
          ? await startMicListener(detect, null, null, {
              chordDue: () => live.current.chord,
            })
          : await startMidiListener(detect, null);
    } catch {
      ok = false;
    }
    const stop = ok ? _practiceStop[type] : null;
    const release = () => {
      stop?.();
      if (stop && _practiceStop[type] === stop) _practiceStop[type] = null;
    };
    if (token !== session.current) {
      release();
      return;
    }
    if (ok) {
      cleanup.current = release;
      device(type);
    } else {
      device("");
      error(type === "midi" ? "MIDI ×" : "Mic ×");
    }
  }
  function pinpoint() {
    const [a, b] = focusRange(steps.length, out.bestSpot);
    const part = { ...chart };
    for (const k of ["steps", "beats", "fingers", "labels", "order"])
      part[k] = chart[k]?.slice(a, b);
    practise({ chart: part, variant, hand, bpm: Math.max(45, bpm - 10) });
  }
  if (out && practice)
    return (
      <div className="mq-result">
        <Gem n={1} />
        <b>
          {w[25]} · {out.row.notes}%
        </b>
        <div>
          {w[13]} {out.row.rhythm}%
        </div>
        <button className="mq-cta" onClick={retry}>
          {w[10]}
        </button>
        <button
          onClick={() => {
            clear();
            finish(null);
          }}
        >
          {w[7]}
        </button>
      </div>
    );
  if (out)
    return (
      <RoundResult
        {...{
          out,
          t,
          w,
          chart,
          again: retry,
          next,
          practise: pinpoint,
          song,
          stage,
          showMap,
        }}
      />
    );
  const goal =
    memory && stage === 4
      ? t[36]
      : boss && id !== "interval"
      ? target.length > 1
        ? t[7]
        : t[13]
      : t[25 + worlds.findIndex((v) => v.id === id)];
  const feedback = {
    miss: t[10],
    together: t[7],
    hold: t[7],
    early: t[8],
    late: t[9],
    perfect: "Perfect",
    great: "Great",
    good: "Good",
  };
  const colors = ["#ffcd64", "#61f5f2", "#ff9e5b", "#edacff"];
  const color = colors[book.skin || 0];
  const upcoming = steps.slice(i, i + 3);
  const explain = showing
    ? hide
      ? w[2]
      : t[42]
    : requireEcho
    ? t[12]
    : help && memory
    ? t[37]
    : !lit && !hide
    ? target.length > 1
      ? t[7]
      : t[13]
    : goal;
  // The elapsed beat belongs to the group that just sounded.
  const beatsLeft = beats[showing ? i : Math.max(0, i - 1)];
  return (
    <div
      className={"mq-round mq-skin-" + (book.skin || 0)}
      style={{ "--flare": color, "--pulse": 60000 / bpm + "ms" }}
    >
      <div className="mq-track">
        <span>
          {practice
            ? w[25]
            : boss
            ? "Boss · " + (stage - 1) + "/3"
            : stage === 5
            ? t[3]
            : t[2] + " " + (stage + 1)}
        </span>
        <div className="mq-trackbar" dir="ltr">
          <span
            style={{
              width:
                (boss ? 1 - i / steps.length : i / steps.length) * 100 + "%",
            }}
          />
        </div>
        <b>
          {i + 1}/{steps.length}
        </b>
        <button
          aria-label={t[24]}
          aria-expanded={config}
          onClick={() => {
            stopDemo();
            settings(!config);
          }}
        >
          <Settings2 size={18} />
        </button>
      </div>
      {config ? (
        <div className="mq-options">
          <h3>{t[24]}</h3>
          {[
            [t[21], "sound", sound],
            [t[22], "lite", !!book.lite],
            [t[23], "vibrate", !!book.vibrate],
          ].map(([label, key, v]) => (
            <button
              key={key}
              aria-pressed={v}
              onClick={() => save({ [key]: !v })}
            >
              {label}
              <span>{v ? "✓" : "–"}</span>
            </button>
          ))}
          <button aria-pressed={staff} onClick={() => notation(!staff)}>
            {w[14]} ♫ <span>{staff ? "✓" : "–"}</span>
          </button>
          {!practice && (
            <div className="mq-flex">
              <button
                onClick={() => {
                  clear();
                  setVariant(!variant);
                }}
              >
                {t[48]} · {variant ? "G" : "C"}
              </button>
              {id !== "progression" && (
                <button
                  onClick={() => {
                    clear();
                    setHand(hand === "left" ? "right" : "left");
                  }}
                >
                  {hand === "left" ? t[40] : t[41]} ↔
                </button>
              )}
            </div>
          )}
          <button className="mq-cta" onClick={() => settings(false)}>
            {w[10]}
          </button>
        </div>
      ) : (
        <>
          <div className={"mq-field" + (boss ? " mq-is-boss" : "")} dir="ltr">
            <Sky
              kind={boss ? "boss" : id}
              target={hide ? ["F4"] : target}
              index={i}
              total={steps.length}
              miss={r.miss}
              combo={r.combo}
              bpm={bpm}
              paused={paused}
              skin={book.skin || 0}
              lite={!!book.lite}
              bossIndex={worlds.findIndex((x) => x.id === id)}
            />
            <div className="mq-hud">
              <b>
                <Star size={14} fill={color} color={color} /> {r.perfect}
              </b>
              <b>{variant ? "G" : "C"} Major</b>
              <b className={r.combo >= 20 ? "mq-gold" : ""}>
                {r.combo >= 20 ? "★ " : ""}× {r.combo}
              </b>
            </div>
            {!paused && (
              <div className="mq-notes">
                {upcoming.map((g, n) => (
                  <span key={n + i} className={n === 0 ? "mq-current" : ""}>
                    {hide ? "♪" : chart.labels?.[i + n] || shortNotes(g)}
                    {!hide && id === "progression" && (
                      <small> · {beats[i + n]}</small>
                    )}
                  </span>
                ))}
              </div>
            )}
            {quality && !paused && (
              <div
                role="status"
                className={"mq-float mq-" + quality}
                key={r.serial}
              >
                {feedback[quality]}
                {r.combo >= 5 ? " ×" + r.combo : ""}
              </div>
            )}
            {quality &&
              !["miss", "together", "hold"].includes(quality) &&
              !paused && (
                <div
                  key={"spark" + r.serial}
                  className={
                    "mq-particles" + (r.combo >= 20 ? " mq-burst" : "")
                  }
                >
                  {Array.from(
                    { length: r.combo >= 20 ? 21 : r.combo >= 10 ? 14 : 7 },
                    (_, n) => (
                      <i key={n} style={{ "--ray": n * 51 + "deg" }} />
                    )
                  )}
                </div>
              )}
            <div
              className="mq-beat"
              key={"beat" + r.times.length + ":" + demo}
              style={{
                "--duration": (beatsLeft * 60000) / bpm + "ms",
                animationPlayState: paused ? "paused" : "running",
              }}
            />
            {paused && (
              <button
                className="mq-shade"
                aria-label={t[44]}
                onClick={togglePause}
              >
                <Play size={40} fill="currentColor" />
              </button>
            )}
          </div>
          <div className="mq-guide">
            {lit && fingers ? (
              <LabHand finger={fingers} hand={chart.hand} />
            ) : (
              <Gem n={boss ? 7 : getWorld(id).gem} />
            )}
            <div>
              <strong>
                {hide || paused ? (
                  explain
                ) : (
                  <bdi>
                    {shortNotes(target)} · {t[49]}{" "}
                    {[fingers].flat().join(" + ")}
                  </bdi>
                )}
              </strong>
              <small>
                {paused
                  ? t[43]
                  : !hide
                  ? explain
                  : t[13] + " · " + (chart.hand === "left" ? t[40] : t[41])}
              </small>
              {r.stuck >= 2 && (
                <small>
                  {id === "blockchord" ? t[7] : w[21]} · {w[1]} ↘
                </small>
              )}
            </div>
            <button
              aria-label={showing ? t[43] : w[1]}
              onClick={() => (showing ? stopDemo() : example())}
            >
              {showing ? <Pause size={18} /> : <Volume2 size={19} />}
            </button>
          </div>
          {requireEcho && !showing && !paused && (
            <button className="mq-cta" onClick={example}>
              <Headphones size={18} />
              {t[12]}
            </button>
          )}
          {staff && !hide && !paused && (
            <LabStaff steps={steps} index={i} beats={beats} hand={chart.hand} />
          )}
          <LabKeyboard
            compact
            notes={steps.flat()}
            active={lit ? target.filter((n) => !r.held.has(n)) : []}
            onTap={(n) => answer([n])}
            labels={!hide}
          />
          <div className="mq-controls" dir="ltr">
            <button
              disabled={bpm <= 45 || showing}
              aria-label="− BPM"
              onClick={() => {
                clear();
                speed(Math.max(45, bpm - 5));
              }}
            >
              −
            </button>
            <b>{bpm} BPM</b>
            <button
              disabled={bpm >= 120 || showing}
              aria-label="+ BPM"
              onClick={() => {
                clear();
                speed(Math.min(120, bpm + 5));
              }}
            >
              +
            </button>
            <button
              aria-label={t[11]}
              aria-pressed={!!help}
              onClick={() => {
                if (!help) r.helped = true;
                reveal(!help);
                r.stuck = 0;
                redraw();
              }}
            >
              <Lightbulb size={17} />
            </button>
            <button aria-label={w[7]} onClick={clear}>
              <RotateCcw size={16} />
            </button>
            <button
              className="mq-cta"
              aria-label={paused ? t[44] : t[43]}
              onClick={togglePause}
            >
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          </div>
          <div className="mq-flex mq-devices">
            <button
              aria-pressed={input === "mic"}
              disabled={showing || input === "..."}
              aria-label="Mic"
              onClick={() => connect("mic")}
            >
              <Mic size={17} />
            </button>
            <button
              aria-pressed={input === "midi"}
              disabled={showing || input === "..."}
              onClick={() => connect("midi")}
            >
              MIDI
            </button>
            <button onClick={drill}>
              <Piano size={16} />
              {w[15]}
              <ChevronRight size={14} />
            </button>
          </div>
          {err && (
            <small role="alert">
              {err} · {t[10]}
            </small>
          )}
          {boss && (
            <small>
              {t[46]} · {w[14]} ≥ 85% · {w[13]} ≥ 75%{" "}
              {stage === 4 ? " · " + t[36] : ""}
            </small>
          )}
        </>
      )}
    </div>
  );
}
