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
    const note = beat === 0 ? line[0] : beat === 2 ? line[1] : null;
    let low = note ? [note] : [];
    if (note && topic === "slashchord" && note === "C3" && barIndex === 0)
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
      if (topic === "slashchord" && barIndex === 0) low = ["E3", "G3"];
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
