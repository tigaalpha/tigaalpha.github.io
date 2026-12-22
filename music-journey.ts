// Offline campaign. The score book never grants coins, XP, or Path lesson credit.
import { gradeRound, studyFor, focusRange } from "./path-lab";

export const worlds = [
  {
    id: "scale",
    name: "Scale Rush",
    boss: "Scale Guardian",
    art: "rush",
    gem: 12,
  },
  {
    id: "interval",
    name: "Echo Quest",
    boss: "Echo Phantom",
    art: "echo",
    gem: 2,
  },
  {
    id: "blockchord",
    name: "Chord Forge",
    boss: "Chord Titan",
    art: "forge",
    gem: 6,
  },
  {
    id: "progression",
    name: "Bass Trail",
    boss: "Rhythm Dragon",
    art: "trail",
    gem: 5,
  },
  {
    id: "final",
    name: "Harmony Emperor",
    boss: "Harmony Emperor",
    gem: 7,
    art: "crown",
  },
];
export const isBoss = (stage: number) => stage >= 2 && stage <= 4;
export const stageKey = (id: string, stage: number) => id + "-" + stage;
export const medals = (book) =>
  worlds.filter((x) => book?.stars?.[stageKey(x.id, 4)] > 0);
export function accessible(book, id, stage) {
  if (
    id === "final" &&
    (stage < 2 ||
      stage > 4 ||
      !worlds.slice(0, 4).every((w) => book?.stars?.[stageKey(w.id, 4)] > 0))
  )
    return false;
  if (stage === 5)
    return (
      book?.stars?.[stageKey(id, 4)] > 0 ||
      [0, 1].every((s) => book?.stars?.[stageKey(id, s)] === 3)
    );
  if (stage < 0 || stage > 4) return false;
  return (
    stage === (id === "final" ? 2 : 0) ||
    book?.stars?.[stageKey(id, stage - 1)] > 0
  );
}
export function recommended(book, id) {
  for (let i = id === "final" ? 2 : 0; i <= 4; i++)
    if (!book?.stars?.[stageKey(id, i)]) return i;
  return id === "final" ? 4 : 5;
}
export function skinReady(book, n) {
  if (n === 0) return true;
  if (n === 1) return (book?.combo || 0) >= 5;
  if (n === 2) return medals(book).length >= 1;
  return !!book?.stars?.["final-4"];
}

export function chartFor(
  id,
  stage,
  variant = false,
  hand = "right",
  seed = 0,
  weak = -1
) {
  const base = studyFor(
    id === "final" ? "scale" : id,
    id === "progression" ? "left" : hand,
    variant
  );
  const source = base.steps;
  let order = source.map((_, i) => i),
    beat = 1;
  const reverse = [...order].reverse();
  let labels: string[] = [];
  if (id === "scale") {
    // A related pair of fragments with a complete turn on the summit.
    if (stage === 1 || stage === 2) order = [...order, ...reverse.slice(1)];
    if (stage === 3) order = reverse;
    if (stage === 4) order = [...order, ...reverse.slice(1)];
    if (stage === 5) order = [...order, ...reverse.slice(1), ...order.slice(1)];
  } else if (id === "interval") {
    // Ask for a new echo each round; do not give away the next answer.
    const motif = [
      [0, 2, 4, 2],
      [2, 0, 2, 4],
      [4, 2, 0, 2],
      [0, 4, 2, 0],
    ][seed % 4];
    order =
      stage === 0
        ? motif.slice(0, 3)
        : stage === 1
        ? motif
        : [
            ...motif,
            ...(stage === 2
              ? [0]
              : motif.slice(0, stage === 3 ? 2 : 4).reverse()),
          ];
    if (stage === 5) order = [...motif, ...motif, ...motif.slice().reverse()];
  } else if (id === "blockchord") {
    beat = 2;
    order = stage === 0 ? [0, 1, 2, 0] : [0, 1, 0, 2, 1, 2, 0];
    if (stage === 3 || stage === 4) order = [0, 2, 1, 0, 1, 2, 0];
    if (stage === 5) order = Array(3).fill(order).flat();
    labels = order.map((i) => (variant ? ["G", "C", "D"] : ["C", "F", "G"])[i]);
  } else if (id === "progression") {
    if (stage === 1 || stage === 3) order = [0, 1, 3, 2, 0, 1, 2, 3, 0];
    if (stage === 2 || stage === 4) order = [0, 1, 2, 3, 0, 1, 2, 3, 0];
    if (stage === 5) order = [...Array(5).fill([0, 1, 2, 3]).flat(), 0];
    labels = order.map(
      (i) =>
        (variant ? ["G", "Em", "Am", "D", "G"] : ["C", "Am", "Dm", "G", "C"])[i]
    );
  } else if (id === "final") {
    const chords = studyFor("blockchord", hand, variant);
    const indices =
      stage === 2
        ? [0, 1, 2, 0, 2, 4, 0]
        : stage === 3
        ? [0, 2, 4, 3, 5, 7, 4, 3, 2]
        : [0, 2, 4, 3, 1, 2, 0];
    const steps = indices.map((n, i) =>
      i === indices.length - 1 || i === 0
        ? chords.steps[i === 0 ? 0 : stage === 3 ? 2 : 0]
        : source[n]
    );
    return {
      ...base,
      steps,
      beats: steps.map((s) => (s.length > 1 ? 2 : 1)),
      fingers: indices.map((n, i) =>
        steps[i].length === 3 ? chords.fingers[0] : base.fingers[n]
      ),
      labels,
    };
  }
  // Revisit the most frequently missed pitch in the next practice, away from tests.
  if (weak >= 0 && stage === 1 && id !== "interval") {
    const spot = order.findIndex((i) => i === weak);
    if (spot >= 0) {
      const [a, b] = focusRange(order.length, spot);
      order = [...order.slice(a, b), ...order];
      if (labels.length) labels = [...labels.slice(a, b), ...labels];
    }
  }
  if (stage === 1 && id === "interval" && weak >= 0 && [0, 2, 4].includes(weak))
    order[0] = weak;
  const beats = order.map((_, i) =>
    id === "progression" && stage > 0 ? [1, 1, 2, 2][i % 4] : beat
  );
  return {
    ...base,
    steps: order.map((i) => source[i]),
    beats,
    fingers: order.map((i) => base.fingers?.[i]),
    labels,
    order,
  };
}
export const shortNotes = (group) =>
  group.map((n) => n.replace(/\d/g, "")).join(" · ");
export const runState = () => ({
  index: 0,
  times: [] as number[],
  miss: 0,
  held: new Set<string>(),
  first: 0,
  spread: null as number | null,
  combo: 0,
  best: 0,
  errors: [] as number[],
  stuck: 0,
  helped: false,
  perfect: 0,
  attacks: 0,
  feedback: "",
  source: "",
  firstAt: null as number | null,
  serial: 0,
});

// One attack per expected group. Repeated pitches and slow rolls cannot fake a chord.
export function strike(r, chart, pitches, now, bpm, source) {
  const group = chart.steps[r.index];
  if (!group || !pitches.length) return null;
  if (r.firstAt == null) r.firstAt = now;
  r.serial++;
  if (!r.source) r.source = source;
  else if (r.source !== source) r.source = "mixed";
  const windowMs = Math.min(350, (60000 / bpm) * 0.55);
  const spread = r.held.size ? Math.max(0, now - r.first) : 0;
  const rolled = spread > windowMs;
  const extras = [...new Set(pitches)].filter((k) => !group.includes(k));
  if (rolled || extras.length) {
    r.miss += Math.max(1, extras.length);
    r.errors[r.index] = (r.errors[r.index] || 0) + 1;
    r.stuck++;
    r.combo = 0;
    r.held.clear();
    r.feedback = rolled ? "together" : "miss";
    if (rolled) r.spread = Math.max(r.spread || 0, Math.round(spread));
    return "miss";
  }
  if (!r.held.size) r.first = now;
  for (const p of pitches) r.held.add(p);
  if (r.held.size < group.length) {
    r.feedback = "hold";
    return "hold";
  }
  if (group.length > 1) r.spread = Math.max(r.spread || 0, Math.round(spread));
  const expected = (60000 / bpm) * (chart.beats[r.index - 1] || 1);
  const delta = r.index
    ? (r.first - r.times[r.index - 1] - expected) / expected
    : 0;
  const quality =
    Math.abs(delta) <= 0.12 && spread <= 90
      ? "perfect"
      : Math.abs(delta) <= 0.3 && spread <= 200
      ? "great"
      : "good";
  r.feedback = delta < -0.3 ? "early" : delta > 0.3 ? "late" : quality;
  if (quality === "perfect") r.perfect++;
  r.times.push(r.first);
  r.held.clear();
  r.index++;
  r.stuck = 0;
  r.attacks += group.length;
  r.combo = Math.abs(delta) <= 0.3 ? r.combo + 1 : 1;
  r.best = Math.max(r.best, r.combo);
  return quality;
}
export function scoreQuest({
  book,
  run: r,
  chart,
  id,
  stage,
  bpm,
  memory,
  variant,
  now,
  at,
  assisted,
}) {
  const grades = gradeRound({
    times: r.times,
    miss: r.miss,
    bpm,
    beats: chart.beats,
    attacks: r.attacks,
  });
  const bestSpot = r.miss
    ? r.errors.indexOf(Math.max(...Array.from(r.errors, (x) => x || 0)))
    : grades.spot;
  const boss = isBoss(stage);
  const pass =
    grades.notes >= (boss ? 85 : 75) &&
    grades.rhythm >= (boss ? 75 : 60) &&
    !(stage === 4 && assisted);
  const stars = pass
    ? grades.notes >= 95 && grades.rhythm >= 90 && !assisted
      ? 3
      : grades.notes >= 85 && grades.rhythm >= 75
      ? 2
      : 1
    : 0;
  const key = stageKey(id, stage);
  const previous = book?.stars?.[key] || 0;
  const fast = grades.notes >= 92 && grades.rhythm >= 85 && pass;
  const nextBpm = Math.max(45, Math.min(120, bpm + (fast ? 4 : pass ? 0 : -6)));
  const nextBook = {
    ...book,
    stars: { ...book?.stars, [key]: Math.max(stars, previous) },
    combo: Math.max(r.best, book?.combo || 0),
    [id]: {
      bpm: nextBpm,
      seed: ((book?.[id]?.seed || 0) + 1) % 1000,
      weak: r.miss || grades.rhythm < 75 ? chart.order?.[bestSpot] ?? -1 : -1,
      variant,
      hand: chart.hand,
      unlit: fast && !assisted,
    },
  };
  const row = {
    at,
    id,
    game: id,
    stage,
    bpm,
    stars,
    source: r.source,
    combo: r.best,
    ...grades,
    spread: r.spread,
    variant,
    memory: memory && !assisted,
    ear: id === "interval" && !assisted ? grades.notes : null,
    seconds: Math.max(1, Math.round((now - r.firstAt) / 1000)),
    helped: assisted,
    spot: bestSpot,
  };
  return {
    nextBook,
    row,
    pass,
    stars,
    nextBpm,
    bestSpot,
    unlocked: [1, 2, 3].filter(
      (n) => skinReady(nextBook, n) && !skinReady(book, n)
    ),
  };
}

// One result per completed session. Song comparisons use real follow-up performances,
// not the level, time spent or a guessed transfer of a game's score to a song.
export function journeyReport(history, days, now) {
  const end = (Math.floor(now / 86400000) + 1) * 86400000;
  const duration = days * 86400000;
  const rows = (Array.isArray(history) ? history : []).filter(
    (r) =>
      r &&
      Number.isFinite(r.notes) &&
      r.at <= now &&
      r.at < end &&
      r.at >= end - 2 * duration
  );
  const average = (list) =>
    list.length
      ? Math.round(list.reduce((s, r) => s + r.notes, 0) / list.length)
      : null;
  const result = (test) => {
    const subset = rows.filter(test);
    const current = subset.filter((x) => x.at >= end - duration);
    return {
      current: average(current),
      count: current.length,
      before: average(subset.filter((x) => x.at < end - duration)),
    };
  };
  const games = rows.filter((r) => r.game && r.at >= end - duration);
  const songs = result(
    (r) => r.songId && rows.some((game) => game.game === r.id && game.at < r.at)
  );
  return {
    total: games.length,
    best: games.reduce((v, r) => Math.max(v, r.combo || 0), 0),
    worlds: worlds
      .map((w) => ({ name: w.name, ...result((r) => r.game === w.id) }))
      .filter((w) => w.count || w.before != null),
    external: result(
      (r) => r.game && (r.source === "midi" || r.source === "mic")
    ),
    songs,
  };
}
