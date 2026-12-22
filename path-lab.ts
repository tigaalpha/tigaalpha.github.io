// Short, unaccompanied studies. Simplified melodies with one pulse per attack.
export const studies = {
  scale: ["C Major", "C D E F G A B C5", "1 2 3 1 2 3 4 5"],
  interval: ["Twinkle, Twinkle", "C C G G A A G", "C → G · 5"],
  triad: ["C · F · G", "C E G F A C5 G B D5", "1 3 5"],
  seventh: ["Cmaj7", "C E G B G E C", "1 3 5 7"],
  progression: ["I · vi · ii · V", "C A D G C", "C → Am → Dm → G → C"],
  tension: ["Cmaj9", "C E G B D5", "1 3 5 7 9"],
  blockchord: ["C · F · G", "C+E+G F+A+C5 G+B+D5 C+E+G", "1 + 3 + 5"],
  slashchord: ["C/E", "E G C5 E5 C5 G E", "E ↓ · C/E"],
  padchord: ["C → Am → F", "C+E+G C+E+A C+F+A C+E+G", "C → Am → F → C"],
  "why-music": ["A · A · B", "C D E C C D E C E F G", "A · A · B"],
  "music-business": ["♫", "G E C G E C", "G E C"],
  "music-military": ["4/4", "C C G G C5 G E C", "1 2 3 4"],
  "music-nation": ["C G", "C E G C5 B A G", "1 3 5"],
  "music-elite": ["3/4", "C E G D F A E G C5", "1 2 3"],
  "music-therapy": ["♩", "C D E G E D C", "1 2 3 5"],
  benefits: ["Frère Jacques", "C D E C C D E C E F G", "A · A · B"],
};
export const day = 86400000;
export function readLab(owner) {
  try {
    return JSON.parse(localStorage.getItem("tg_lab2:" + owner) || "{}") || {};
  } catch {
    return {};
  }
}
export function saveLab(owner, update) {
  const data = { ...readLab(owner), ...update };
  try {
    localStorage.setItem("tg_lab2:" + owner, JSON.stringify(data));
  } catch {}
  return data;
}
// Elapsed times are between attacks. A dotted note and a quaver have different targets.
export function gradeRound({
  times,
  miss,
  bpm,
  beats = [],
  attacks = times.length,
  ignore = [],
}) {
  const gaps = times.slice(1).flatMap((t, i) => {
    if (ignore.includes(i + 1)) return [];
    const expected = ((beats[i] || 1) * 60000) / bpm,
      delta = t - times[i] - expected;
    return [{ i: i + 1, delta, ratio: Math.abs(delta) / expected }];
  });
  const worst = gaps.reduce((a, b) => (a.ratio >= b.ratio ? a : b), {
    i: 0,
    ratio: 0,
    delta: 0,
  });
  const rhythm = gaps.length
    ? Math.round(
        (100 * gaps.filter((x) => x.ratio <= 0.3).length) / gaps.length
      )
    : null;
  const notes = Math.round((100 * attacks) / Math.max(1, attacks + miss));
  return {
    notes,
    rhythm,
    score: rhythm == null ? notes : Math.round(0.7 * notes + 0.3 * rhythm),
    spot: worst.i,
    delta: Math.round(worst.delta),
  };
}
export const thresholds = [
  [75, 60],
  [85, 75],
  [90, 85],
  [95, 90],
  [95, 90],
];
export function mastery({
  notes,
  rhythm,
  spread,
  lights,
  memory,
  variant,
  challenge,
  heard,
  due,
  previous,
  quiz = true,
}) {
  if (rhythm == null || !quiz || spread > 350) return 0;
  let rank = 0;
  for (const [n, r] of thresholds) {
    if (notes < n || rhythm < r) break;
    rank++;
  }
  if (lights) rank = Math.min(1, rank);
  if (!memory) rank = Math.min(2, rank);
  if (!variant || !challenge || !heard) rank = Math.min(3, rank);
  if (!due || previous < 4) rank = Math.min(4, rank);
  return rank;
}
export function studyFor(id, hand, variant) {
  const [title, line, formula] = studies[id] || studies.benefits;
  const keys = "C D E F G A B".split(" ");
  const steps = line.split(" ").map((group) =>
    group.split("+").map((short) => {
      const n =
        keys.indexOf(short[0]) +
        (short.endsWith("5") ? 7 : 0) +
        (variant ? 4 : 0);
      return (
        keys[n % 7] +
        (variant && keys[n % 7] === "F" ? "#" : "") +
        ((hand === "left" ? 3 : 4) + Math.floor(n / 7))
      );
    })
  );
  const fingerMap = {
    scale: [
      [1, 2, 3, 1, 2, 3, 4, 5],
      [5, 4, 3, 2, 1, 3, 2, 1],
    ],
    interval: [
      [1, 1, 4, 4, 5, 5, 4],
      [5, 5, 2, 2, 1, 1, 2],
    ],
    triad: [
      [1, 3, 5, 1, 3, 5, 1, 3, 5],
      [5, 3, 1, 5, 3, 1, 5, 3, 1],
    ],
    seventh: [
      [1, 2, 3, 5, 3, 2, 1],
      [5, 3, 2, 1, 2, 3, 5],
    ],
    tension: [
      [1, 2, 3, 4, 5],
      [5, 4, 3, 2, 1],
    ],
    slashchord: [
      [1, 2, 4, 5, 4, 2, 1],
      [5, 4, 2, 1, 2, 4, 5],
    ],
    blockchord: [Array(4).fill([1, 3, 5]), Array(4).fill([5, 3, 1])],
    padchord: [
      [
        [1, 3, 5],
        [1, 3, 5],
        [1, 4, 5],
        [1, 3, 5],
      ],
      [
        [5, 3, 1],
        [5, 3, 1],
        [5, 2, 1],
        [5, 3, 1],
      ],
    ],
    progression: [
      [1, 5, 2, 4, 1],
      [5, 1, 4, 2, 5],
    ],
  };
  return {
    title: variant
      ? title.replace(
          /[A-G](?=[m/ ·→]|$)/g,
          (x) =>
            ({ C: "G", D: "A", E: "B", F: "C", G: "D", A: "E", B: "F#" }[x])
        )
      : title,
    formula,
    steps,
    beats: steps.map(() => 1),
    hand,
    fingers: fingerMap[id]?.[hand === "left" ? 1 : 0],
  };
}
export function focusRange(size, spot) {
  const first = Math.max(0, Math.min(size - 3, spot - 1));
  return [first, Math.min(first + 3, size)];
}
export function advance(
  prev,
  score,
  bpm,
  full,
  memory,
  variant,
  ear,
  now = Date.now(),
  awarded?: number
) {
  const pass = full && (awarded == null ? score >= 85 : awarded > 0);
  const clean = pass && score >= 95 ? (prev?.clean || 0) + 1 : 0;
  const speed = Math.min(
    132,
    Math.max(
      45,
      bpm +
        (score < 50 ? -15 : score < 70 ? -10 : !pass ? -5 : clean >= 2 ? 5 : 0)
    )
  );
  const earned = !pass ? 0 : !memory ? 1 : !ear ? 2 : !variant ? 3 : 4;
  const due = prev?.due && now >= prev.due;
  const rank = Math.max(
    prev?.rank || 0,
    awarded ?? (earned === 4 && prev?.rank >= 4 && due ? 5 : earned)
  );
  const step = !pass ? 0 : Math.min(5, (prev?.step ?? -1) + 1);
  return {
    score,
    clean,
    bpm: speed,
    rank,
    step,
    due:
      pass && prev?.due > now
        ? prev.due
        : now + [1, 2, 3, 7, 16, 30][step] * day,
    ...(pass && prev?.due > now ? { step: prev.step } : {}),
    at: now,
  };
}
export function weekly(rows, now = new Date(), offset = 0) {
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 6 - offset);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 7);
  const list = rows.filter((x) => x.t >= +start && x.t < +end);
  const pct = (xs) => {
    const n = xs.reduce((s, x) => s + x.ok + x.miss, 0);
    return n ? Math.round((xs.reduce((s, x) => s + x.ok, 0) * 100) / n) : null;
  };
  const main = list.filter((x) => !x.skill && ["game", "drill"].includes(x.k));
  return [
    Math.round(main.reduce((s, x) => s + (x.sec || 0), 0) / 60),
    main.length,
    pct(main),
    pct(list.filter((x) => x.skill === "rhythm")),
    new Set(main.filter((x) => x.k === "game" && x.ok > 0).map((x) => x.id))
      .size,
  ];
}
