// Keep the most recent completed set for each clef, never an audio sample.
// A timeout is a missed opportunity, not a response or an invented latency.
export type Clef = "treble" | "bass";
type Attempt = {
  clef: Clef;
  target: string;
  played: string | null;
  ms: number | null;
  ok: boolean;
};
export type ReadingFocus = {
  clef: Clef;
  pair: string[];
  n: number;
  correct: number;
  timed: number;
  firstMs: number | null;
  slow: boolean;
};
const prefix = "tg_studio_reading_v1:";
const usable = (n: string, clef: Clef) =>
  (clef === "bass" ? /^[A-G]#?[23]$|^[C-F]#?4$/ : /^[A-G]#?[45]$/).test(n);

export function readingFocus(attempts: Attempt[]): ReadingFocus[] {
  const result: ReadingFocus[] = [];
  for (const clef of ["treble", "bass"] as const) {
    const rows = attempts.filter(
      (a) => a.clef === clef && usable(a.target, clef)
    );
    if (!rows.length) continue;
    const times = rows
      .flatMap((a) => (a.ms == null ? [] : [a.ms]))
      .sort((a, b) => a - b);
    const i = times.length >> 1;
    const firstMs = times.length
      ? Math.round((times[i] + times[(times.length - 1) >> 1]) / 2)
      : null;
    const correct = rows.filter((a) => a.ok).length;
    // Prefer a recurring confusion in either direction, then the slowest correct note.
    const confusions = new Map<string, number>();
    for (const r of rows) {
      if (
        !r.ok &&
        r.played &&
        r.target !== r.played &&
        usable(r.played, clef)
      ) {
        const key = [r.target, r.played].sort().join(" ");
        confusions.set(key, (confusions.get(key) || 0) + 1);
      }
    }
    const most = [...confusions].sort((a, b) => b[1] - a[1])[0];
    const target = (
      rows.find((a) => !a.ok) ||
      rows.slice().sort((a, b) => (b.ms || 0) - (a.ms || 0))[0]
    ).target;
    const neighbor =
      { C: "D", D: "E", E: "D", F: "E", G: "A", A: "G", B: "A" }[target[0]] +
      target.slice(-1);
    const pair = most ? most[0].split(" ") : [target, neighbor];
    result.push({
      clef,
      pair,
      n: rows.length,
      correct,
      timed: times.length,
      firstMs,
      slow: correct >= 0.8 * rows.length && firstMs != null && firstMs > 3000,
    });
  }
  return result;
}

export function previousReading(owner: string): ReadingFocus[] {
  if (!owner) return [];
  try {
    const data = JSON.parse(localStorage.getItem(prefix + owner) || "[]");
    return data
      .filter(
        (r) =>
          r &&
          ["treble", "bass"].includes(r.clef) &&
          Array.isArray(r.pair) &&
          r.pair.length === 2 &&
          r.pair.every((n) => typeof n === "string" && usable(n, r.clef)) &&
          [r.n, r.correct, r.timed].every(Number.isInteger) &&
          r.n > 0 &&
          (r.firstMs === null || Number.isFinite(r.firstMs))
      )
      .slice(0, 2);
  } catch {
    return [];
  }
}

export function saveReading(owner: string, rows: ReadingFocus[]) {
  if (!owner || !rows.length) return;
  const kept = previousReading(owner).filter(
    (r) => !rows.some((n) => n.clef === r.clef)
  );
  try {
    localStorage.setItem(prefix + owner, JSON.stringify([...rows, ...kept]));
  } catch {}
}

export function readingPhrase(pair: string[], random = Math.random) {
  const [a, b] = random() < 0.5 ? pair : pair.slice().reverse();
  // Two 4/4 bars. Include both trained notes in each, plus a step away.
  const options = "CDEFGAB"
    .split("")
    .map((n) => n + a.slice(-1))
    .filter((n) => !pair.includes(n));
  const c = options.sort(
    (x, y) =>
      Math.abs(x.charCodeAt(0) - a.charCodeAt(0)) -
      Math.abs(y.charCodeAt(0) - a.charCodeAt(0))
  )[0];
  return random() < 0.5 ? [a, b, c, b, c, a, b, a] : [a, c, b, a, b, c, a, b];
}
