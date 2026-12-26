/* Local practice material. A date from a date input is a civil day at the
   venue, not an instant at midnight GMT. Arithmetic is on whole days so even
   DST weekends have exactly one rehearsal day. */
export function localDay(now = new Date()) {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
export function dayNumber(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NaN;
  const ms = Date.parse(date + "T00:00:00Z");
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === date
    ? ms / 86400000
    : NaN;
}
export const civilDay = (n: number) =>
  new Date(n * 86400000).toISOString().slice(0, 10);
export type Note = [string, number];
export function phrasesOf(
  seq: Note[],
  beats: number,
  pickup: number,
  difficulty: number
) {
  // Keep the pickup with the first phrase. Never cut a held note in half.
  const phrases: Note[][] = [];
  let current: Note[] = [],
    at = 0,
    count = 0;
  let boundary = pickup + beats;
  for (const entry of seq) {
    current.push(entry);
    at += entry[1];
    if (entry[0] !== "R") count++;
    if (at + 1e-6 < boundary) continue;
    const nBars = Math.round((boundary - pickup) / beats);
    do {
      boundary += beats;
    } while (boundary <= at + 1e-6);
    if (count >= 5 && (difficulty >= 3 || count >= 10 || nBars % 2 === 0)) {
      phrases.push(current);
      current = [];
      count = 0;
    }
  }
  if (current.length) {
    if (count < 4 && phrases.length)
      phrases[phrases.length - 1].push(...current);
    else if (count) phrases.push(current);
  }
  return phrases;
}

// Assign one playable task per day. Rotate study time between active goals,
// reserving checkpoints and the day before each performance. Replan only
// unfinished phrases. History lives separately from all the deadlines.
export function goalWeek(goals, today: string) {
  const first = dayNumber(today);
  const active = goals
    .filter((g) => dayNumber(g.date) >= first && g.mock && g.parts.length)
    .sort((a, b) => a.date.localeCompare(b.date));
  const cursors = active.map(() => 0);
  let turn = 0;
  return Array.from({ length: 7 }, (_, offset) => {
    const day = first + offset;
    const date = civilDay(day);
    const pending = active.filter((g) => g.date >= date);
    const nearest = pending[0];
    if (!nearest) return { date, task: null, rest: false };
    const left = dayNumber(nearest.date) - day;
    if (left === 0 || left === 2)
      return { date, task: nearest.mock, rest: false };
    if (left === 1 || (day + 4) % 7 === 0)
      return { date, task: null, rest: true };
    const goal = pending[turn++ % pending.length];
    const unfinished = goal.parts.filter((p) => !p.passed);
    const task = unfinished.length
      ? unfinished[cursors[active.indexOf(goal)]++ % unfinished.length]
      : goal.mock;
    return { date, task, rest: false };
  });
}

export function verifiedRun(meta, result, owner, today = localDay()) {
  const goal = meta?.studioGoal,
    report = result?.report;
  if (
    !goal ||
    goal.owner !== owner ||
    !report ||
    result.practice ||
    result.retryMic ||
    result.battle ||
    !(result.hits > 0)
  )
    return null;
  if (
    !Number.isFinite(report.acc) ||
    report.acc < 0 ||
    report.acc > 100 ||
    !(report.tempo > 0) ||
    !Number.isFinite(report.tempo)
  )
    return null;
  const notes = meta.seq.filter(([n]) => n !== "R").length;
  if (report.hand !== "right" || report.total !== notes || notes < 1)
    return null;
  const bpm = Math.round(meta.bpm * report.tempo);
  if (!Number.isFinite(bpm) || bpm <= 0) return null;
  return {
    id: goal.id,
    day: today,
    bpm,
    acc: report.acc,
    paused: goal.mock && result.pauses !== 0,
  };
}
export function passedRun(run, target: number) {
  return !run.paused && run.acc >= 80 && run.bpm >= target;
}

const scaleC = "C4 D4 E4 F4 G4 A4 B4 C5";
const scaleG = "G4 A4 B4 C5 D5 E5 F#5 G5";
const upDown = (s: string) => {
  const up = s.split(" ");
  return up.concat(up.slice(0, -1).reverse()).join(" ");
};
// Only a task we can test as written gets a measured pass. Triads and
// inversions are useful broken-chord drills, not evidence of blocked chords.
export function examNotes(grade: string, index: number): Note[] | null {
  const scales = {
    g1: [upDown(scaleC), upDown(scaleG), "C4 E4 G4 F4 A4 C5 G4 B4 D5 C5"],
    g2: [
      [scaleC, scaleG, "F4 G4 A4 A#4 C5 D5 E5 F5"].map(upDown).join(" "),
      upDown("A4 B4 C5 D5 E5 F5 G5 A5"),
      "C4 E4 G4 E4 G4 C5 G4 C5 E5 C5",
    ],
    g3: [
      upDown(scaleC + " D5 E5 F5 G5 A5 B5 C6"),
      "C4 E4 G4 C5 E5 G5 C6 G5 E5 C5 G4 E4 C4",
      "C4 E4 G4 B4 D4 F4 A4 C5 G4 B4 D5 F5 E5 D5 C5",
    ],
  };
  const line = scales[grade]?.[index];
  return line ? line.split(" ").map((note: string) => [note, 1]) : null;
}

export const composeKeys = ["C", "G", "F", "D", "Am", "Dm"];
export function keyLabel(key: string) {
  return key.endsWith("m") ? key.slice(0, -1) + " minor" : key + " major";
}
const chroma = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
export function keyboardOf(key: string) {
  const root = chroma.indexOf(key[0]);
  const steps = key.endsWith("m")
    ? [0, 2, 3, 5, 7, 8, 10, 12]
    : [0, 2, 4, 5, 7, 9, 11, 12];
  return steps.map(
    (step) => chroma[(step + root) % 12] + (4 + Math.floor((step + root) / 12))
  );
}
export function localMelody(key: string, mood: string, style: string): Note[] {
  const keyboard = keyboardOf(key);
  const opening =
    mood === "happy"
      ? [0, 2, 4, 5, 4, 2, 1, 0]
      : mood === "sad"
      ? [0, 2, 3, 2, 1, 0, 2, 1]
      : mood === "energetic"
      ? [0, 4, 2, 4, 5, 4, 2, 0]
      : [0, 1, 2, 4, 3, 2, 1, 0];
  const beats =
    style === "rhythmic"
      ? [1.5, 0.5, 1, 1]
      : style === "flowing"
      ? [0.5, 0.5, 1, 2]
      : [1, 1, 1, 1];
  return [...opening, 2, 3, 4, 5, 4, 2, 1, 0].map((degree, i) => [
    keyboard[degree],
    beats[i % 4],
  ]);
}
export function validMelody(
  key: string,
  seq: Note[],
  detectKey,
  fromAI = false
) {
  if (
    !composeKeys.includes(key) ||
    !Array.isArray(seq) ||
    seq.length < (fromAI ? 24 : 16) ||
    seq.length > 32
  )
    return false;
  const pitches = keyboardOf(key).map((x) => x.slice(0, -1));
  if (
    !seq.every(
      (e) =>
        Array.isArray(e) &&
        e.length === 2 &&
        [0.5, 1, 1.5, 2].includes(e[1]) &&
        (e[0] === "R" ||
          (typeof e[0] === "string" &&
            /^[A-G]#?[45]$/.test(e[0]) &&
            pitches.includes(e[0].slice(0, -1))))
    )
  )
    return false;
  const played = seq.filter(([n]) => n !== "R");
  if (
    played.length < (fromAI ? 24 : 8) ||
    !played.some(([n]) => n.slice(0, -1) === pitches[2])
  )
    return false;
  const detected = detectKey({ seq });
  return (
    detected.root === chroma.indexOf(key[0]) &&
    detected.minor === key.endsWith("m")
  );
}
