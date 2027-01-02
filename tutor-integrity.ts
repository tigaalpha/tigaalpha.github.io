// Independent of the lesson generator, its note parser and its scale table.
function pitch(s: string) {
  const m = /^([A-G])(b{0,4}|#{1,4})([0-8])$/.exec(s);
  if (!m) return NaN;
  return (
    12 * (1 + Number(m[3])) +
    "C D EF G A B".indexOf(m[1]) +
    (m[2].startsWith("b") ? -1 : 1) * m[2].length
  );
}
const gaps: Record<string, string> = {
  major: "2212221",
  minor: "2122122",
  "natural minor": "2122122",
  "harmonic minor": "2122131",
  "melodic minor": "2122221",
  "jazz minor": "2122221",
  dorian: "2122212",
  phrygian: "1222122",
  lydian: "2221221",
  mixolydian: "2212212",
  locrian: "1221222",
};
export function independentAudit(d) {
  if (!d?.notes?.length || d.notes.length !== d.spelled?.length) return false;
  const values = d.notes.map(pitch);
  for (let i = 0; i < values.length; i++) {
    const p = values[i];
    if (!(p >= 21 && p <= 108) || p % 12 !== pitch(d.spelled[i] + "4") % 12)
      return false;
    if (d.partner?.length && pitch(d.partner[i]) !== p - 12) return false;
    if (d.mode === "scale" && i && gaps[d.quality]) {
      const falling = d.down || (d.trip && i > 7 * (d.count || 1));
      const steps =
        falling && d.quality === "melodic minor" ? gaps.minor : gaps[d.quality];
      const expected =
        Number(steps[falling ? 6 - ((i - 1) % 7) : (i - 1) % 7]) *
        (falling ? -1 : 1);
      if (p - values[i - 1] !== expected) return false;
    }
  }
  if (d.mode === "chord" && !d.extra && !d.shell) {
    const shape = {
      major: [0, 4, 7],
      minor: [0, 3, 7],
      maj7: [0, 4, 7, 11],
      m7: [0, 3, 7, 10],
      "7": [0, 4, 7, 10],
    }[d.quality];
    if (shape) {
      const root = pitch(d.root + "4");
      const actual = values
        .map((v) => (v - root + 120) % 12)
        .sort((a, b) => a - b);
      if (actual.join() !== shape.join()) return false;
    }
  }
  return true;
}

export function extraLesson(q: string, lang: string) {
  const th = lang === "th";
  const cards = [
    [
      /^(?:ฝึกฮาร์โมนี|ฝึกฮาโมนี|harmony drill)$/i,
      "tonicization",
      "ฝึกหาโดมินันท์รอง · หาโน้ตรากของคอร์ดเป้าหมาย แล้วนับขึ้นคู่ห้าเพอร์เฟกต์ (7 ครึ่งเสียง) เพื่อหารากของคอร์ดโดมินันท์เซเวนท์",
      "Find the target root, then go up a perfect fifth (7 semitones) to build its dominant seventh.",
    ],
    [
      /^(?:ช่วย)?(?:อธิบาย|สอน)?(?:จังหวะ)?\s*(?:6\/8\s*(?:กับ|and|vs\.?)\s*3\/4|3\/4\s*(?:กับ|and|vs\.?)\s*6\/8)\s*(?:ต่างกัน(?:ยังไง|อย่างไร)|difference)?[? ]*$/i,
      "compound-meters-and-time-signatures",
      "ทั้งสองแบบมีเวลาเท่ากับเขบ็ตหนึ่งชั้น 6 ตัวต่อห้องเมื่อให้ค่าเขบ็ตเท่ากัน แต่เน้นต่างกัน\n3/4 นับ 1 และ 2 และ 3 และ (2+2+2)\n6/8 โดยทั่วไปนับ 1 สอง สาม 2 สอง สาม (3+3) ลองตบมือเฉพาะต้นกลุ่ม",
      "At the same eighth-note duration both bars hold six eighths. Clap the group starts. In 3/4 group 2+2+2. In 6/8 normally group 3+3, with two dotted-quarter beats.",
    ],
    [
      /^(?:อะไรคือ|สอน)?(?:โน้ตประจุด|โน้ตจุด|dotted notes?)(?:คืออะไร|นับยังไง)?[? ]*$/i,
      "notating-rhythm",
      "จุดเดียวเพิ่มเวลาครึ่งหนึ่งของค่าเดิม เช่น ตัวดำประจุดยาวเท่ากับเขบ็ตหนึ่งชั้น 3 ตัว ลองเคาะ 3 ครั้งเท่า ๆ กัน แล้วกดคีย์ค้างตั้งแต่ครั้งแรกจนจบครั้งที่สาม",
      "One dot adds half the original duration. A dotted quarter lasts three eighths. Tap three equal eighths and sustain through all three.",
    ],
    [
      /^(?:ทำไม(?:ถึง)?(?:เล่น|ใช้)?\s*)?E7\s*(?:ก่อน|ไป|→|to)\s*Am\s*(?:ได้)?(?:ใน)?(?:คีย์|key)?\s*C(?: major| เมเจอร์)?[? ]*$/i,
      "tonicization",
      "ใน C major คอร์ด E7 (E G# B D) เป็น V7/vi ไปหา Am (A C E) ลองฟัง G# ขึ้นครึ่งเสียงไป A และ D ลงไป C การเน้น Am ชั่วคราวยังไม่พอสรุปว่าเปลี่ยนคีย์",
      "In C major, E7 (E G# B D) is V7/vi resolving to Am (A C E). Hear G# rise to A and D fall to C. This alone does not establish a change of key.",
    ],
  ] as const;
  const i = cards.findIndex(([r]) => r.test(q.trim()));
  if (i < 0) return null;
  const [, slug, thai, en] = cards[i];
  return {
    role: "ai",
    noSeq: true,
    text: th ? thai : en,
    exercise: i === 0 ? "harmony" : undefined,
    reference: {
      title: "Open Music Theory",
      url: "https://viva.pressbooks.pub/openmusictheory/chapter/" + slug + "/",
    },
  };
}
