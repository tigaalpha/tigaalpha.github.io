// These short, public-domain arrangements in songs-data are in C and 4/4.
// Each entry below supplies one bass attack per bar. A slash changes bass
// note on beat 3, only where the source melody also attacks on that beat.
const bass = {
  ode: "C3 G3/C3 C3/G3 C3/G3 C3 G3/C3 C3/G3 G3/C3",
  mary: "C3 C3 G3 C3 C3 C3 G3 C3",
  twinkle: "C3 F3/C3 F3/C3 G3/C3 C3/F3 C3/G3 C3/F3 C3/G3 C3 F3/C3 F3/C3 G3/C3",
  skip_lou: "C3 C3 F3/C3 C3 F3 F3 C3/G3 C3",
  tigers: "C3 C3 C3 C3 G3/C3 G3/C3 C3 C3",
  jingle: "C3 C3 C3 C3 F3 F3/C3 G3 G3",
};

// Topic, preferred piece and a level-1 alternative where needed.
// The index also picks a listening cue grounded in the actual arrangement.
export const bridges: Record<string, [string, string, number]> = {
  scale: ["ode", "mary", 0],
  interval: ["twinkle", "twinkle", 1],
  triad: ["twinkle", "twinkle", 2],
  seventh: ["twinkle", "twinkle", 3],
  progression: ["twinkle", "twinkle", 4],
  tension: ["mary", "mary", 5],
  blockchord: ["skip_lou", "skip_lou", 6],
  slashchord: ["twinkle", "twinkle", 7],
  padchord: ["tigers", "mary", 8],
  "why-music": ["tigers", "mary", 9],
  "music-business": ["jingle", "skip_lou", 10],
  "music-military": ["jingle", "twinkle", 11],
  "music-nation": ["ode", "twinkle", 12],
  "music-elite": ["ode", "mary", 13],
  "music-therapy": ["tigers", "twinkle", 14],
};

export type SongBar = { steps: string[][]; beats: number[] };
export const hands = ["right", "left", "both"] as const;

// Use the library's exact durations, including eighth notes, dotted notes and
// Mary's shorter last bar. The two-hand version merges coinciding attacks into
// one chord. Timing is measured between attacks, not as extra bass beats.
export function lessonBars(
  topic: string,
  song: { id: string; seq: (string | number)[][] },
  difficulty: number
): SongBar[] {
  const pattern = bass[song.id].split(" ");
  const bars: SongBar[] = [];
  let clock = 0;
  for (const [pitch, length] of song.seq) {
    const barIndex = Math.floor(clock / 4);
    const beat = clock % 4;
    const bar = bars[barIndex] ?? (bars[barIndex] = { steps: [], beats: [] });
    const line = pattern[barIndex].split("/");
    // Twinkle starts C C G G. The chord is first complete on beat 3.
    // Mary has D as a passing tone over C. Sustain the harmony on that D.
    const note =
      topic === "triad" && beat === 2 && pitch === "G4"
        ? "C3"
        : topic === "tension" && line[0] === "C3" && pitch === "D4"
        ? "C3"
        : beat === 0
        ? line[0]
        : beat === 2
        ? line[1]
        : null;
    let low = note ? [note] : [];
    if (topic === "padchord" && song.id === "mary" && barIndex === 4 && note)
      low = ["E3"];
    if (note && topic === "slashchord" && note === "C3" && pitch === "C4")
      low = ["E3"];
    if (difficulty === 2 && note) {
      // Coinciding notes demonstrate C major, the G7 guide tones, and C/E.
      if (topic === "blockchord")
        low =
          note === "C3"
            ? ["C3", "E3"]
            : note === "F3"
            ? ["F3", "A3"]
            : ["G3", "B3"];
      if (topic === "triad" && note === "C3" && pitch === "G4")
        low = ["C3", "E3"];
      if (topic === "seventh" && note === "G3") low = ["F3", "B3"];
      if (topic === "slashchord" && note === "C3" && pitch === "C4")
        low = ["E3", "G3"];
    }
    if (difficulty === 1 && !note) {
      bar.beats[bar.beats.length - 1] += Number(length);
    } else {
      const melody = String(pitch);
      bar.steps.push(
        difficulty === 0 ? [melody] : difficulty === 1 ? low : [...low, melody]
      );
      bar.beats.push(Number(length));
    }
    clock += Number(length);
  }
  return bars;
}

export function phrase(bars: SongBar[], first = 0, end = bars.length): SongBar {
  const part = bars.slice(first, end);
  return {
    steps: part.flatMap((bar) => bar.steps),
    beats: part.flatMap((bar) => bar.beats),
  };
}

// [recommended hand, study start, different test start, bar count]. Zero based.
// A study is a contiguous excerpt. Its timing always comes from the score.
const windows: Record<string, number[]> = {
  scale: [0, 0, 2, 2],
  interval: [0, 0, 3, 2],
  triad: [2, 0, 3, 2],
  seventh: [2, 2, 4, 2],
  progression: [1, 0, 4, 4],
  tension: [2, 0, 4, 2],
  blockchord: [2, 0, 4, 2],
  slashchord: [2, 0, 2, 2],
  padchord: [1, 0, 4, 4],
  "why-music": [0, 0, 4, 4],
  "music-business": [0, 0, 4, 2],
  "music-military": [0, 0, 4, 2],
  "music-nation": [0, 0, 2, 2],
  "music-elite": [0, 0, 4, 4],
  "music-therapy": [0, 0, 2, 2],
};
export function excerpt(id: string, transfer = false) {
  const [difficulty, study, test, count] = windows[id] || windows.scale;
  const firstBar = transfer ? test : study;
  return { difficulty, firstBar, endBar: firstBar + count, transfer };
}

// Index only notes actually performed. Changing hands can hide the target:
// e.g. guide tones from the left hand are absent from a melody-only excerpt.
export function focusSteps(id: string, part: SongBar) {
  const marked = new Set<number>();
  part.steps.forEach((notes, i) => {
    const prev = part.steps[i - 1];
    const melody = notes[notes.length - 1];
    const bass = notes[0];
    if (id === "scale" || id === "interval") {
      const degrees = "CDEFGAB";
      if (
        !prev ||
        !melody.endsWith("4") ||
        !prev[prev.length - 1].endsWith("4")
      )
        return;
      const prior = prev[prev.length - 1][0];
      const match =
        id === "scale"
          ? Math.abs(degrees.indexOf(prior) - degrees.indexOf(melody[0])) === 1
          : prior === "C" && melody === "G4";
      if (match) {
        marked.add(i - 1);
        marked.add(i);
      }
      return;
    }
    const match = {
      triad: notes.join() === "C3,E3,G4",
      seventh: notes.includes("F3") && notes.includes("B3"),
      progression: bass.endsWith("3") && bass !== prev?.[0],
      tension: bass === "C3" && melody === "D4",
      blockchord: notes.length >= 3,
      slashchord: notes.join() === "E3,G3,C4",
      padchord: bass.endsWith("3"),
    }[id];
    if (match ?? (i === 0 || i === Math.floor(part.steps.length / 2)))
      marked.add(i);
  });
  return [...marked];
}

// Prefer the test excerpt, then look for another section with the same skill.
// Matching a copy of an earlier verse would inflate transfer estimates.
export function freshWindow(id: string, song, rounds = []) {
  const spec = excerpt(id, true);
  const bars = lessonBars(id, song, spec.difficulty);
  const span = spec.endBar - spec.firstBar;
  const used = (Array.isArray(rounds) ? rounds : []).filter(
    (r) => r?.songId === song.id
  );
  const known = new Set<string>();
  const fingerprint = (start: number) =>
    JSON.stringify(phrase(bars, start, start + span));
  const blocked = new Set<number>();
  for (const row of used) {
    // Older results lack bar positions. Conservatively retire that song.
    if (
      !Number.isInteger(row.firstBar) ||
      !Number.isInteger(row.endBar) ||
      row.firstBar < 0 ||
      row.endBar > bars.length ||
      row.endBar <= row.firstBar
    )
      return null;
    for (let i = row.firstBar; i < row.endBar; i++) {
      blocked.add(i);
      if (i + span <= row.endBar) known.add(fingerprint(i));
    }
  }
  // Reserve the guided example even for someone arriving from a different lesson.
  known.add(fingerprint(excerpt(id).firstBar));
  const starts = [spec.firstBar, ...bars.map((_, i) => i)];
  for (const firstBar of starts) {
    const endBar = firstBar + span;
    if (endBar > bars.length || known.has(fingerprint(firstBar))) continue;
    if (bars.slice(firstBar, endBar).some((_, i) => blocked.has(firstBar + i)))
      continue;
    const focus = focusSteps(id, phrase(bars, firstBar, endBar));
    if (!focus.length || (id === "progression" && focus.length < 3)) continue;
    return { ...spec, firstBar, endBar };
  }
  return null;
}
