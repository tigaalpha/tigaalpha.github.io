import { agrees, descends, ascends } from "./tutor-verify";
// Diatonic offsets relative to the major scale. Spell each degree by letter.
const changes: Record<string, number[]> = {
  major: [],
  ionian: [],
  minor: [3, 6, 7],
  aeolian: [3, 6, 7],
  "natural minor": [3, 6, 7],
  "harmonic minor": [3, 6],
  "melodic minor": [3],
  "jazz minor": [3],
  dorian: [3, 7],
  phrygian: [2, 3, 6, 7],
  lydian: [-4],
  mixolydian: [7],
  locrian: [2, 3, 5, 6, 7],
};
const modes =
  /\b([A-G](?:##?|bb?)?)\s*((?:jazz\s+melodic\s+|(?:natural|harmonic|melodic|jazz)\s*)?minor|major|ionian|aeolian|dorian|lydian|phrygian|mixolydian|locrian)\b/gi;
const offsets = [0, 2, 4, 5, 7, 9, 11],
  letters = "CDEFGAB";
const names =
  "หนึ่ง สอง สาม สี่ ห้า หก เจ็ด แปด เก้า สิบ สิบเอ็ด สิบสอง สิบสาม".split(" ");
export function degreeName(root: string, mode: string, n: number) {
  const i = (n - 1) % 7,
    r = letters.indexOf(root[0]),
    j = (r + i) % 7;
  const alteration = changes[mode];
  if (!alteration || r < 0 || !Number.isSafeInteger(n) || n < 1) return null;
  const delta =
    offsets[r] +
    (root.length - 1) * (root[1] === "#" ? 1 : -1) +
    offsets[i] -
    Number(alteration.includes(i + 1)) +
    Number(alteration.includes(-i - 1)) -
    offsets[j] -
    (j < r ? 12 : 0);
  const note = letters[j] + (delta < 0 ? "b" : "#").repeat(Math.abs(delta));
  return agrees(root, mode, n, note) ? note : null;
}
export function namedKeys(text: string) {
  return [...text.matchAll(modes)].map((m) => ({
    root: m[1][0].toUpperCase() + m[1].slice(1),
    mode: m[2]
      .toLowerCase()
      .replace(/jazz\s+melodic/, "jazz")
      .replace(/(\w)minor$/, "$1 minor"),
    index: m.index!,
  }));
}
export function degreeLesson(
  text: string,
  th: boolean,
  describe: (root: string, min: boolean) => string | null
) {
  const keys = namedKeys(text);
  const hasSign = /signature|ประจำกุญแจ|sharp|flat/i.test(text);
  const ask = /ขั้นที่|\bdegrees?\b|ลำดับที่/i.test(text);
  if (!keys.length || (!ask && !hasSign) || /chord|คอร์ด|ขั้นคู่/i.test(text))
    return null;
  const lines: string[] = [];
  const shared = !/ขั้นที่|degrees?|sharp|flat|signature/i.test(
    text.slice(0, keys.at(-1)!.index)
  );
  for (const [i, k] of keys.entries()) {
    const s =
      shared || keys.length === 1
        ? text
        : text.slice(k.index, keys[i + 1]?.index);
    if (
      hasSign &&
      (shared ||
        keys.length === 1 ||
        /sharp|flat|signature|ประจำกุญแจ/i.test(s) ||
        !ask)
    ) {
      const sig = describe(
        k.root,
        k.mode.includes("minor") || k.mode === "aeolian"
      );
      if (sig && /minor|major|aeolian|ionian/.test(k.mode)) {
        lines.push(sig);
        if (/harmonic|melodic|jazz/.test(k.mode)) {
          const melodic = k.mode === "melodic minor";
          for (const down of melodic ? [false, true] : [false]) {
            const ns = Array.from(
              { length: 7 },
              (_, j) => degreeName(k.root, down ? "minor" : k.mode, j + 1)!
            );
            const altered = ns.filter(
              (n) => n.includes("#") || n.includes("b")
            );
            lines.push(
              k.root +
                " " +
                k.mode +
                (melodic ? (down ? " ↓" : " ↑") : "") +
                " · " +
                (th ? "ในสเกล " : "In scale ") +
                altered.filter((n) => n.includes("#")).length +
                " ♯, " +
                altered.filter((n) => n.includes("b")).length +
                " ♭ · " +
                (altered.join(" ") || "—")
            );
          }
        }
      } else {
        const notes = Array.from(
          { length: 7 },
          (_, j) => degreeName(k.root, k.mode, j + 1)!
        );
        const signs = notes.filter((n) => n.length > 1);
        if (
          signs.some((n) => n.length > 2) ||
          new Set(signs.map((n) => n[1])).size > 1
        )
          lines.push(
            th
              ? "ยังยืนยันเครื่องหมายประจำกุญแจไม่ได้"
              : "Unverified key signature"
          );
        else {
          const order = signs[0]?.endsWith("b") ? "BEADGCF" : "FCGDAEB";
          signs.sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0]));
          lines.push(
            k.root +
              " " +
              k.mode +
              " · " +
              (th ? "เครื่องหมายประจำกุญแจ" : "Key signature") +
              " · " +
              signs.length +
              " " +
              signs.join(" ")
          );
        }
      }
    }
    const degs = [
      ...s.matchAll(
        /(?:ขั้นที่|ลำดับที่|\bdegrees?\s*|(?:และ|กับ|,|and)\s*(?=\d))\s*(\d+|สิบเอ็ด|สิบสอง|สิบสาม|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ)/gi
      ),
    ];
    if (!ask) continue;
    for (const m of degs) {
      const n = Number(m[1]) || names.indexOf(m[1]) + 1;
      const downward = descends(s);
      const note = degreeName(
        k.root,
        k.mode === "melodic minor" && downward ? "minor" : k.mode,
        n
      );
      if (!note)
        return th
          ? "ระบุขั้นเสียงตั้งแต่ 1 ขึ้นไป"
          : "Specify a positive degree.";
      const other =
        k.mode === "melodic minor" && !downward && !ascends(s)
          ? degreeName(k.root, "minor", n)
          : null;
      lines.push(
        k.root +
          " " +
          k.mode +
          " · " +
          (th ? "ขั้นที่ " : "Degree ") +
          n +
          " = " +
          note +
          (other && other !== note ? " ↑ / " + other + " ↓" : "")
      );
    }
  }
  return lines.length ? lines.join("\n") : null;
}
