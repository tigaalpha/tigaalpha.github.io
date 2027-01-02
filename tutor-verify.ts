// Independent chromatic reference, checked against the letter-based engine.
const steps: Record<string, string> = {
  major: "2212221",
  minor: "2122122",
  "natural minor": "2122122",
  "harmonic minor": "2122131",
  "melodic minor": "2122221",
  "jazz minor": "2122221",
  dorian: "2122212",
  mixolydian: "2212212",
  ionian: "2212221",
  aeolian: "2122122",
  phrygian: "1222122",
  lydian: "2221221",
  locrian: "1221222",
};
const letters = "CDEFGAB";
const pc = (s: string) =>
  "C D EF G A B".indexOf(s[0]) +
  [...s.slice(1)].reduce((n, c) => n + (c === "#" ? 1 : -1), 0);
export function agrees(
  root: string,
  mode: string,
  degree: number,
  note: string
) {
  const cycle = steps[mode],
    index = (degree - 1) % 7;
  return (
    !!cycle &&
    note[0] === letters[(letters.indexOf(root[0]) + index) % 7] &&
    (pc(root) +
      [...cycle.slice(0, index)].reduce((n, x) => n + Number(x), 0) -
      pc(note)) %
      12 ===
      0
  );
}
export const descends = (s: string) =>
  /ขาลง|ไล่ลง|ลงจาก|descending|descent|downward|way down|going down|下行/i.test(
    s
  );
export const ascends = (s: string) =>
  /ขาขึ้น|ไล่ขึ้น|ascending|ascent|upward|way up|going up|上行/i.test(s);
export function intervalName(q: string, th: boolean) {
  if (!/interval|คู่เสียง|ขั้นคู่|เป็นคู่|คู่ไหน/i.test(q)) return;
  const matches = [
    ...q.matchAll(
      /([A-G](?:##?|bb?)?)([0-8]?)\s*(?:ไป|ถึง|กับ|to|→|–|-)\s*([A-G](?:##?|bb?)?)([0-8]?)(?![a-z])/g
    ),
  ];
  if (matches.length !== 1) return;
  const [, a, x, b, y] = matches[0];
  const clarify = th
    ? "ขอเลขอ็อกเทฟทั้งสองโน้ต เช่น C4 ถึง E4"
    : "Give both octave numbers, e.g. C4 to E4.";
  if (!!x !== !!y) return clarify;
  const letter = letters.indexOf(b[0]) - letters.indexOf(a[0]);
  const oct = x
    ? Number(y) - Number(x)
    : descends(q)
    ? -Number(letter > 0)
    : Number(letter < 0);
  const distance = letter + 7 * oct;
  const half = pc(b) - pc(a) + 12 * oct;
  if (
    (descends(q) && half > 0) ||
    (ascends(q) && half < 0) ||
    distance * half < 0
  )
    return x && y
      ? (th ? "ทิศทางไม่ตรงกัน " : "The direction conflicts with the notes. ") +
          a +
          x +
          " → " +
          b +
          y +
          (half > 0 ? " ↑" : " ↓") +
          (th ? " ต้องการสลับเป็น " : " Reverse to ") +
          b +
          y +
          " → " +
          a +
          x +
          "?"
      : clarify;
  const i = Math.abs(distance) % 7;
  const offset =
    Math.abs(half) -
    Math.floor(Math.abs(distance) / 7) * 12 -
    [0, 2, 4, 5, 7, 9, 11][i];
  const perfect = [0, 3, 4].includes(i);
  const quality =
    offset === 0
      ? perfect
        ? "P"
        : "M"
      : offset === 1
      ? "A"
      : offset === -1
      ? perfect
        ? "d"
        : "m"
      : offset === -2 && !perfect
      ? "d"
      : null;
  if (!quality) return clarify;
  const label = {
    P: "Perfect",
    M: "Major",
    m: "Minor",
    A: "Augmented",
    d: "Diminished",
  }[quality];
  return (
    a +
    x +
    " → " +
    b +
    y +
    " · " +
    quality +
    (Math.abs(distance) + 1) +
    " (" +
    label +
    ") · " +
    Math.abs(half) +
    (th ? " ครึ่งเสียง" : " semitones")
  );
}
