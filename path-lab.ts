// Short, unaccompanied studies. Simplified melodies with one pulse per attack.
export const studies = {
  scale: ["Ode to Joy", "E E F G G F E D C C D E E D D", "1 2 3 4 5"],
  interval: ["Twinkle, Twinkle", "C C G G A A G", "C → G · 5"],
  triad: ["C · F · G", "C E G F A C5 G B D5", "1 3 5"],
  seventh: ["Cmaj7", "C E G B G E C", "1 3 5 7"],
  progression: ["I · vi · ii · V", "C A D G C", "C → Am → Dm → G → C"],
  tension: ["Cmaj9", "C E G B D5", "1 3 5 7 9"],
  blockchord: ["C · F · G", "C+E+G F+A+C5 G+B+D5 C+E+G", "1 + 3 + 5"],
  slashchord: ["C/E", "E G C5 E5 C5 G E", "E ↓ · C/E"],
  padchord: ["C → Am → F", "C+E+G C+E+A C+F+A C+E+G", "C → Am → F → C"],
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
export function gradeRound({ times, miss, bpm }) {
  const beat = 60000 / bpm;
  const gaps = times.slice(1).map((x, i) => x - times[i]);
  const errors = gaps.map((x) => Math.abs(x - beat));
  const worst = errors.indexOf(Math.max(...errors));
  const rhythm = gaps.length
    ? Math.round(
        (100 * errors.filter((x) => x <= beat * 0.3).length) / gaps.length
      )
    : null;
  const notes = Math.round(
    (100 * times.length) / Math.max(1, times.length + miss)
  );
  return {
    notes,
    rhythm,
    score: rhythm == null ? notes : Math.round(0.7 * notes + 0.3 * rhythm),
    spot: worst < 0 ? 0 : worst + 1,
    delta: worst < 0 ? 0 : Math.round(gaps[worst] - beat),
  };
}
export function advance(
  prev,
  score,
  bpm,
  full,
  memory,
  variant,
  ear,
  now = Date.now()
) {
  const pass = full && score >= 85;
  const clean = pass && score >= 95 ? (prev?.clean || 0) + 1 : 0;
  const speed = Math.min(
    132,
    Math.max(
      45,
      bpm + (score < 50 ? -15 : score < 70 ? -10 : clean >= 2 ? 5 : 0)
    )
  );
  const earned = !pass ? 0 : !memory ? 1 : !ear ? 2 : !variant ? 3 : 4;
  const due = prev?.due && now >= prev.due;
  const rank = Math.max(
    prev?.rank || 0,
    earned === 4 && prev?.rank >= 4 && due ? 5 : earned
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
