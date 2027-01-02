import { independentAudit } from "./tutor-integrity";
import { descends, ascends } from "./tutor-verify";
import { audit } from "./tutor-audit";
import { degreeLesson, degreeName, namedKeys } from "./tutor-degrees";
// Derive key spellings from the circle of fifths independently of the interval engine.
const major = "Cb Gb Db Ab Eb Bb F C G D A E B F# C#".split(" ");
const minor = "Ab Eb Bb F C G D A E B F# C# G# D# A#".split(" ");
const letters = "CDEFGAB";
export function signature(root: string, min: boolean) {
  const i = (min ? minor : major).indexOf(root);
  if (i < 0) return null;
  const n = i - 7,
    altered = (n < 0 ? "BEADGCF" : "FCGDAEB").slice(0, Math.abs(n));
  const key = (c: string) =>
    c + (altered.includes(c) ? (n < 0 ? "b" : "#") : "");
  const notes = Array.from({ length: 7 }, (_, j) =>
    key(letters[(letters.indexOf(root[0]) + j) % 7])
  );
  return { n, notes, signs: [...altered].map(key) };
}
export function cleanMusic(q: string) {
  const roots = {
    ซี: "C",
    ดี: "D",
    อี: "E",
    เอฟ: "F",
    จี: "G",
    เอ: "A",
    บี: "B",
    โด: "C",
    เร: "D",
    มี: "E",
    ฟา: "F",
    ซอล: "G",
    ลา: "A",
    ที: "B",
  };
  return q
    .replace(/(^|สเกล|คีย์|\s)มี(?=\s*(?:เมเจ|ไมเน|ฮาร์โม|เมโล))/g, "$1E ")
    .replace(/𝄪/g, "##")
    .replace(/𝄫/g, "bb")
    .replace(
      /([A-G])\s*double[ -]?(sharp|flat)/gi,
      (_, n, a) => n + (a.toLowerCase() === "flat" ? "bb" : "##")
    )
    .replace(/\b(\d+)(?:st|nd|rd|th)\s+(?:scale\s+)?degree/gi, "degree $1")
    .replace(
      /\b(eighth|ninth|tenth|eleventh|twelfth|thirteenth)\b(?=\s+(?:degree|is|of))/gi,
      (_, w) =>
        "degree " +
        (8 +
          "eighth ninth tenth eleventh twelfth thirteenth"
            .split(" ")
            .indexOf(w.toLowerCase()))
    )
    .replace(
      /\b(first|second|third|fourth|fifth|sixth|seventh|degree \d+)\s+of\s+([A-G][#b]?\s+(?:(?:harmonic|melodic|jazz)\s+)?(?:major|minor))\s+(?:scale\s+)?is\s+/gi,
      "$2 $1 is "
    )
    .replace(/♯/g, "#")
    .replace(/♭/g, "b")
    .replace(
      /(ซี|ดี|อี|เอฟ|จี|เอ|บี|โด|เร|ฟา|ซอล|ลา|ที)(?=\s*(?:ชาร์ป|แฟลต|เมเจ|ไมเน|ฮาร์โม|เมโล))/g,
      (_, n) => roots[n] + " "
    )
    .replace(/ฮาร์โมนิ[คก]/g, " harmonic ")
    .replace(/เมโลดิ[คก]/g, " melodic ")
    .replace(/เมเจอ(?:ร์|ร)?/g, " major ")
    .replace(/ไมเนอ(?:ร์|ร)?/g, " minor ")
    .replace(/ชาร์ป|ช้าป|ชาร์พ/g, "sharp")
    .replace(/แฟลต|แฟลท/g, "flat")
    .replace(
      /\b([A-G])\s*(sharp|flat)\b/gi,
      (_, n, a) => n + (a.toLowerCase() === "sharp" ? "#" : "b")
    )
    .replace(
      /\b(no|one|two|three|four|five|six|seven)(?=\s+(?:sharp|flat))/gi,
      (_, w) =>
        String(
          "no one two three four five six seven"
            .split(" ")
            .indexOf(w.toLowerCase())
        )
    )
    .replace(
      /(หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด)(?=\s*(?:sharp|flat|ตัว))/g,
      (_, w) => String(thai.indexOf(w) + 1)
    );
}
const context = /\b([A-G][#b]?)\s*(major|minor)\b/i;
function keyOf(s: string) {
  const m = cleanMusic(s).match(context);
  if (!m) return null;
  const root = m[1][0].toUpperCase() + m[1].slice(1);
  const min = m[2].toLowerCase() === "minor";
  const k = signature(root, min);
  return k && { ...k, label: root + (min ? " minor" : " major") };
}
function describe(k, th: boolean) {
  return (
    k.label +
    " · " +
    (th ? "เครื่องหมายประจำกุญแจ" : "Key signature") +
    " · " +
    Math.abs(k.n) +
    (k.n === 0 ? "" : k.n > 0 ? " ♯" : " ♭") +
    " " +
    k.signs.join(" ")
  );
}
const ord = "first second third fourth fifth sixth seventh".split(" ");
const thai = "หนึ่ง สอง สาม สี่ ห้า หก เจ็ด".split(" ");
export function factGuard(raw: string, lang: string) {
  const text = cleanMusic(raw.replace(/\*\*/g, "")).replace(
    /(?:\b(?:and|but)|และ)\s*(?=\d+\s*(?:sharp|flat))/gi,
    " and has "
  );

  const th = lang === "th";
  let k = null,
    modified = false,
    mode = null;
  // A direction belongs to the assertion it introduces, not the whole sentence.
  const clauses = text
    .replace(
      /(?:,?\s+\b(?:and|but)\b\s+|,\s*|\s*และ\s*|\s*แต่\s*)(?=(?:ascending|descending|on (?:the )?(?:ascent|descent)|ขาขึ้น|ขาลง|not\b|ไม่ใช่|rather than|instead of))/gi,
      ";"
    )
    .replace(/\s+(?=(?:rather than|instead of|ไม่ใช่)\s)/gi, ";")
    .split(/[.!?;\n]+/);
  for (const s of clauses) {
    if (
      /(?:middle\s*c|โดกลาง|ซีกลาง)\s*(?:is|คือ|=|:|อยู่ที่)\s*C(?!4)[0-9]/i.test(
        s
      ) &&
      !/midi software|yamaha|alternative|บางระบบ/i.test(s)
    )
      return "Middle C = C4 (Scientific Pitch Notation) · MIDI 60";
    if (/\b(?:not|rather than|instead of)\b|ไม่ใช่/i.test(s)) continue;
    const subjects = namedKeys(s);
    if (subjects.length > 1) {
      for (const [i, subject] of subjects.entries()) {
        const repaired = factGuard(
          s.slice(subject.index, subjects[i + 1]?.index),
          lang
        );
        if (repaired) return repaired;
      }
      k = null;
      mode = null;
      continue;
    }
    if (subjects.length) mode = subjects[0];
    const current = keyOf(s);
    if (mode && subjects.length && !current) {
      k = {
        label: mode.root + " " + mode.mode,
        notes: Array.from({ length: 7 }, (_, i) =>
          degreeName(mode.root, mode.mode, i + 1)
        ),
      };
      modified = true;
    }
    if (current) {
      k = current;
      modified = /harmonic|melodic|ฮาร์โมนิก|เมโลดิก/i.test(s);
    }
    if (
      !k ||
      /\b[A-G][#b]?\s*(major|minor)\b.*\b[A-G][#b]?\s*(major|minor)\b/i.test(s)
    )
      continue;
    if (
      k.signs &&
      !modified &&
      !/chord|คอร์ด|ไม่มี|\bnot\b|instead of/i.test(s)
    ) {
      for (const m of s.matchAll(/\b(\d+)\s*(sharps?|flats?)\b/gi)) {
        const sign = m[2].toLowerCase().startsWith("flat") ? "b" : "#";
        if (k.signs.filter((n) => n.endsWith(sign)).length !== Number(m[1]))
          return describe(k, th);
      }
    }
    const count = s.match(
      /(?:has|contains|มี|signature\s*[:=])\s*(\d+)\s*(sharp|flat)|(?:มี|has)\s*(sharp|flat)s?\s*(\d+)/i
    );
    if (
      count &&
      k.signs &&
      (!modified || /signature|ประจำกุญแจ/i.test(s)) &&
      !/chord|คอร์ด|ไม่มี/i.test(s)
    ) {
      const n =
        Number(count[1] || count[4]) *
        ((count[2] || count[3]).toLowerCase() === "flat" ? -1 : 1);
      const expected =
        (count[2] || count[3]).toLowerCase() === "flat"
          ? Math.min(k.n, 0)
          : Math.max(k.n, 0);
      const tail = s.slice(count.index! + count[0].length).replace(/^s\b/i, "");
      const listed = tail.match(/[A-G][#b]/g);
      if (
        n !== expected ||
        (/^\s*[:=]/.test(tail) && listed && listed.length !== Math.abs(n)) ||
        (listed &&
          (listed.some((n) => !k.signs.includes(n)) ||
            (listed.length === Math.abs(n) &&
              new Set(listed).size !== listed.length)))
      )
        return describe(k, th);
    }
    if (
      !mode ||
      /\bminor\s+(?:chord|triad).*seventh/i.test(s) ||
      /altered|augmented|diminished|raised|lowered|secondary|dominant|sus|maj7|minor seventh|ขั้นคู่/i.test(
        s
      )
    )
      continue;
    for (const m of s.matchAll(
      /(?:ขั้นที่|คู่|degree\s*|ขั้น)\s*(\d+|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด)|\b(first|second|third|fourth|fifth|sixth|seventh)\b/gi
    )) {
      const note = s
        .slice(m.index! + m[0].length)
        .match(
          /^\s*(?:scale degree|degree|note)?\s*(?:is|คือ|เป็น|=|:)\s*([A-G](?:##?|bb?)?)(?![a-zA-Z#])/
        );
      const i = m[2]
        ? ord.indexOf(m[2].toLowerCase())
        : thai.includes(m[1])
        ? thai.indexOf(m[1])
        : Number(m[1]) - 1;
      const idx = i;
      const natural = mode.mode === "melodic minor" && descends(s);
      const correct = degreeName(
        mode.root,
        natural ? "minor" : mode.mode,
        idx + 1
      );
      if (
        mode.mode === "melodic minor" &&
        note &&
        ((!descends(s) && !ascends(s)) || (descends(s) && ascends(s))) &&
        degreeName(mode.root, "minor", idx + 1) === note[1]
      )
        continue;
      if (note && correct && note[1] !== correct)
        return (
          k.label +
          " · " +
          (th ? "ขั้นที่ " : "Degree ") +
          (idx + 1) +
          " = " +
          correct
        );
    }
  }
  return null;
}
export function keyLesson(q: string, lang: string) {
  const s = cleanMusic(q),
    th = lang === "th";
  if (
    /middle\s*c|โดกลาง|ซีกลาง/i.test(s) &&
    /C\d|octave|เลข|หมายเลข|อ็อกเทฟ/i.test(s) &&
    !/(ถึง|from|interval)/i.test(s)
  )
    return "Middle C = C4 (Scientific Pitch Notation) · MIDI 60";
  const answer = degreeLesson(s, th, (root, min) => {
    const sig = signature(root, min);
    return (
      sig && describe({ ...sig, label: root + (min ? " minor" : " major") }, th)
    );
  });
  if (answer) return answer;
  if (/key signature|เครื่องหมายประจำกุญแจ/i.test(s))
    return th
      ? "ขอชื่อคีย์และชนิด เช่น G major หรือ G minor"
      : "Please specify a key, e.g. G major or G minor.";
  return null;
}
function midi(s: string) {
  const m = s.match(/^([A-G])([#b]*)([0-8])$/);
  if (!m) return NaN;
  return (
    12 * (Number(m[3]) + 1) +
    [0, 2, 4, 5, 7, 9, 11][letters.indexOf(m[1])] +
    (m[2].startsWith("b") ? -1 : 1) * m[2].length
  );
}
// Pitch-class indexed single-octave charts. Validate the proposed teaching pattern,
// never infer which finger the learner used from a key press.
const charts = {
  "right major":
    "12312345 23123412 12312345 31234123 12312345 12341234 23412312 12312345 34123123 12312345 21231234 12312345".split(
      " "
    ),
  "right minor":
    "12312345 34123123 12312345 31234123 12312345 12341234 34123123 12312345 34123123 12312345 21231234 12312345".split(
      " "
    ),
  "left major":
    "54321321 32143213 54321321 32143213 54321321 54321321 43213214 54321321 32143213 54321321 32143213 43214321".split(
      " "
    ),
  "left minor":
    "54321321 32143213 54321321 21432132 54321321 54321321 43213214 54321321 32143213 54321321 31321432 43214321".split(
      " "
    ),
};
export function scaleFingers(d) {
  const chart = charts[d.hand + " " + d.quality]?.[midi(d.root + "4") % 12];
  if (!chart || d.partner?.length) return;
  const base = chart.split("").map(Number);
  const count = d.count || 1;
  if (count > 1 && !["major", "minor"].includes(d.quality)) return;
  const up = base.slice();
  for (let i = 1; i < count; i++) {
    // RH repeats the first seven ascending fingers. LH retains the last seven.
    up[up.length - 1] = d.hand === "left" ? base[7] : base[0];
    up.push(...base.slice(1));
  }
  return d.trip
    ? up.concat(up.slice(0, -1).reverse())
    : d.down
    ? up.reverse()
    : up;
}
function registerOK(d) {
  const base = d.baseDemo || d;
  if (!base.notes?.length) return false;
  if (d.mode !== "scale") {
    if (!audit(base)) return false;
    if (!d.extra) return base.notes.join() === d.notes.join();
    return d.notes.every((n, i) => i === 0 || midi(n) > midi(d.notes[i - 1]));
  }
  const anchor = d.request?.match(
    /(?:เริ่ม(?:ต้น)?(?:ที่|จาก)|start(?:ing)? (?:at|on|from))\s*([A-G][#b♭♯]?[0-8])/i
  );
  const start = anchor
    ? midi(
        anchor[1][0].toUpperCase() +
          anchor[1].slice(1).replace("♭", "b").replace("♯", "#")
      )
    : 12 * ((base.octave ?? (d.hand === "left" ? 3 : 4)) + 1) +
      (midi(d.root + "4") % 12) +
      (d.down ? 12 : 0);
  const span = (d.count || 1) * 7;
  if (
    d.notes.length !== span * (d.trip ? 2 : 1) + 1 ||
    midi(d.notes[0]) !== start
  )
    return false;
  return d.notes.every((n, i) => {
    const j = d.trip && i > span ? 2 * span - i : i;
    const mode =
      d.trip && i > span && d.quality === "melodic minor" ? "minor" : d.quality;
    const name = degreeName(
      d.root,
      mode,
      (d.down ? (7 - (j % 7)) % 7 : j % 7) + 1
    );
    const delta = d.down ? -1 : 1;
    if (!name || name !== d.spelled[i]) return false;
    return (
      midi(n) ===
      start +
        delta *
          (12 * Math.floor(j / 7) +
            (((((midi(name + "4") - start) * delta) % 12) + 12) % 12))
    );
  });
}
export function aligned(d, f?: number[]) {
  if (!independentAudit(d) || !registerOK(d)) return false;
  if (f && d.mode === "chord") {
    const expected =
      d.hand === "left"
        ? d.turn === 2
          ? "521"
          : "531"
        : d.turn === 1
        ? "125"
        : "135";
    if (
      d.extra ||
      d.shell ||
      d.root !== "C" ||
      d.quality !== "major" ||
      f.join("") !== expected
    )
      return false;
  }
  if (f && d.mode === "scale" && scaleFingers(d)?.join() !== f.join())
    return false;
  return (
    d.notes.length > 0 &&
    d.notes.length === d.spelled.length &&
    (!f ||
      (f.length === d.notes.length &&
        f.every((v) => Number.isInteger(v) && v >= 1 && v <= 5))) &&
    (!d.partner?.length || d.partner.length === d.notes.length) &&
    d.notes.every((n, i) => {
      const p = midi(n);
      return (
        p >= 21 &&
        p <= 108 &&
        p % 12 === midi(d.spelled[i] + "4") % 12 &&
        (!d.partner?.length || (midi(d.partner[i]) === p - 12 && p >= 33))
      );
    })
  );
}
