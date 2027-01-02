import { scaleFingers } from "./tutor-check";
import { theoryDemo, verified } from "./tutor-theory";
import { normalQuestion } from "./tutor-language";

const both = /พร้อมกันสองมือ|ทั้งสองมือ|สองมือ|มือซ้ายและมือขวา|both hands/i;
const roundTrip =
  /(?:ทั้ง)?ขาขึ้น\s*(?:และ)?\s*ขาลง|ขึ้น(?:และ|แล้ว)?ลง|up (?:and |then )?down|ascending and descending/i;
const hands = /มือซ้าย|มือขวา|left hand|right hand/i;
const direction =
  /ขาขึ้น|ขาลง|ไล่ลง|ไล่ขึ้น|ascending|descending|\bdown\b|\bup\b/i;
const octave = /(?:octave|ออกเทฟ|อ็อกเทฟ)\s*\d/i;
function clean(s: string, re: RegExp) {
  return s.replace(re, " ").trim();
}
const spanPattern = /(\d+)\s*(?:octaves?|อ็อกเทฟ|ออกเทฟ)/i;
function normalizeSpan(q: string) {
  const numbers = ["หนึ่ง", "สอง", "สาม", "สี่", "one", "two", "three", "four"];
  return q
    .replace(
      /(?:เอา\s*)?(หนึ่ง|สอง|สาม|สี่|\bone|\btwo|\bthree|\bfour|\d+)\s*(?:อ็?อก(?:เต|เท)ฟ|อ็?อค(?:เต|เท)ฟ|octaves?)/i,
      (_, n) =>
        " " +
        (/^\d+$/.test(n) ? n : (numbers.indexOf(n.toLowerCase()) % 4) + 1) +
        " octaves "
    )
    .trim();
}
export function spanOnly(q: string) {
  return /^\d+ octaves$/i.test(normalQuestion(normalizeSpan(q)));
}
export function carryQuestion(q: string, msgs: any[]) {
  const last = msgs.at(-1);
  const prev =
    last?.seq?.request ||
    (!last?.error &&
      !last?.nonLesson &&
      msgs
        .slice(-10)
        .reverse()
        .find((m) => m.seq?.request)?.seq.request);
  if (!prev || typeof prev !== "string") return q;
  if (/^(?:แล้ว)?(?:ขั้นที่|degree)\s*\d+/i.test(q)) {
    const previous = guidedDemo(prev, "right");
    if (previous?.mode === "scale")
      return previous.root + " " + previous.quality + " " + q;
  }
  const follow = q
    .trim()
    .replace(/(?:หน่อย|ด้วย|ครับ|ค่ะ|คะ|นะ|ที|[?？! ])+$/g, "")
    .replace(/^แล้ว(?:ถ้า)?(?:ขอ|เอา|ลอง)?/, "")
    .replace(/^(?:เอา|ขอ|ลอง|เปลี่ยนเป็น)?(?:ข้าง)?ซ้าย$/, "มือซ้าย")
    .replace(/^(?:เอา|ขอ|ลอง|เปลี่ยนเป็น)?(?:ข้าง)?ขวา$/, "มือขวา")
    .replace(/^(?:เอา|ขอ)?(?:ขา)?กลับ$/, "ขาลง");
  const change = q
    .trim()
    .match(
      /^(?:แล้ว)?(?:ถ้าเป็น|เปลี่ยนเป็น|เปลี่ยนไป|ย้ายไป|เปลี่ยน|what about|switch to)\s*(?:คีย์|key)?\s*([A-G][#b♭♯]?)\s*(?:ล่ะ|ละ|ครับ|ค่ะ|\?)?$/i
    );
  if (change) {
    const prior =
      last?.seq?.request === prev ? last.seq : guidedDemo(prev, "right", true);
    if (prior?.notes?.length && !prior.turn && !prior.extra && !prior.shell) {
      const root = change[1],
        reg = prior.notes[0].slice(-1);
      const range =
        prior.mode === "scale"
          ? " " +
            prior.count +
            " octaves starting at " +
            root +
            reg +
            (prior.trip
              ? " up and down"
              : prior.down
              ? " descending"
              : " ascending")
          : " octave " + reg;
      return (
        root +
        " " +
        prior.quality +
        " " +
        prior.mode +
        range +
        (prior.partner?.length ? " both hands" : " " + prior.hand + " hand")
      );
    }
  }
  let tail = normalQuestion(normalizeSpan(follow))
    .replace(
      /^(?:คอร์ดเดิม|สเกลเดิม|เหมือนเดิม|อันเดิม|same chord|same scale)?\s*(?:แต่|เปลี่ยนเป็น|เปลี่ยน|ใช้|ด้วย|แบบ|เล่น|ขอ|again|with|using|now|the| )*/i,
      ""
    )
    .trim();
  let base = normalizeSpan(prev);
  const span = tail.match(spanPattern)?.[0];
  if (span) {
    base = clean(base, spanPattern) + " " + span;
    tail = clean(tail, spanPattern);
  }
  const swap = (a: RegExp, b: RegExp) => {
    if (!a.test(tail) && !b.test(tail)) return;
    const part = tail.match(a)?.[0] || tail.match(b)?.[0];
    base = clean(clean(base, a), b) + " " + part;
    tail = tail.replace(part, "").trim();
  };
  swap(both, hands);
  swap(roundTrip, direction);
  if (octave.test(tail)) {
    base = clean(base, octave) + " " + tail.match(octave)![0];
    tail = clean(tail, octave);
  }
  return !tail && base !== prev ? base : q;
}
const chromatic = "C C# D D# E F F# G G# A A# B".split(" ");
const pc = (note: string) => chromatic.indexOf(note.slice(0, -1));
const shift = (note: string, n: number) =>
  note.slice(0, -1) + (Number(note.at(-1)) + n);
const inRange = (n: string) =>
  /^[A-G]#?[1-7]$/.test(n) ||
  n === "A0" ||
  n === "A#0" ||
  n === "B0" ||
  n === "C8";
export function guidedDemo(raw: string, hand: string, teachBoth = false) {
  raw = normalizeSpan(raw)
    .replace(/jazz melodic minor/gi, "jazz minor")
    .replace(/(สเกล|คอร์ด|^)(\s*)มี(?=\s*(?:เมเจ|ไมเน))/g, "$1$2E")
    .replace(
      /(?:on (?:the )?descent|on the way down|going down)/gi,
      "descending"
    );

  const paired = both.test(raw);
  let trip = roundTrip.test(raw);
  let q = clean(clean(raw, both), roundTrip)
    .replace(/^(?:jazz voicing|แจ๊สวอยซิง)\s+(.+)$/i, "$1 shell voicing")
    .replace(/\s+jazz voicing$/i, " shell voicing");
  if (paired && hands.test(q)) return null;
  const anchor = q.match(
    /(?:เริ่ม(?:ต้น)?(?:ที่|จาก)|starting (?:at|on|from)|start (?:at|on|from))\s*([A-G][b#♭♯]?)([0-8])/i
  );
  const span = q.match(spanPattern);
  const count = span ? Number(span[1]) : 1;
  if (count < 1 || count > 4) return null;
  q = q
    .replace(anchor?.[0] || "", " ")
    .replace(span?.[0] || "", " ")
    .trim();
  const explicitHand = q.match(hands)?.[0] || "";
  const slash = clean(q, hands)
    .replace(/♭/g, "b")
    .replace(/♯/g, "#")
    .match(/^([A-G][#b]?[A-Za-z0-9#b]*(?:6\/9)?)\s*\/\s*([A-G][b#]?)$/);
  const side = paired ? "right" : hand;
  let d = theoryDemo(q, side);
  let extra = "",
    equivalent = "";
  if (!d && slash) {
    d = theoryDemo(slash[1] + " chord " + explicitHand, side);
    extra = slash[2];
  }
  if (
    !d ||
    !verified(d) ||
    ((trip || anchor || span) && d.mode !== "scale") ||
    (trip && d.down)
  )
    return null;
  if (
    teachBoth &&
    d.mode === "scale" &&
    !d.down &&
    !direction.test(q) &&
    !q.endsWith("ขึ้น")
  )
    trip = true;
  const notes = [...d.notes],
    spelled = [...d.spelled];
  if (extra) {
    const bass = theoryDemo(extra + " major chord", d.hand);
    if (!bass || paired) return null;
    const bottom = bass.notes[0];
    const i = notes.findIndex((n) => pc(n) === pc(bottom));
    if (i >= 0) {
      if (spelled[i] !== extra) equivalent = spelled[i];
      notes.splice(i, 1);
      spelled.splice(i, 1);
    }
    notes.unshift(shift(bottom, -Number(pc(bottom) >= pc(notes[0]))));
    spelled.unshift(extra);
  }
  if (d.mode === "scale") {
    const start = anchor
      ? anchor[1].replace("♭", "b").replace("♯", "#").toUpperCase()
      : null;
    if (start && start !== d.root.toUpperCase()) return null;
    const delta = anchor
      ? Number(anchor[2]) -
        Number(notes[0].at(-1)) +
        (d.root === "B#" ? 1 : d.root === "Cb" ? -1 : 0)
      : 0;
    const unit = notes.map((n) => shift(n, delta));
    notes.splice(0, notes.length, ...unit);
    for (let k = 1; k < count; k++) {
      notes.push(...unit.slice(1).map((n) => shift(n, d.down ? -k : k)));
      spelled.push(...d.spelled.slice(1));
    }
  }
  if (trip) {
    if (d.quality === "melodic minor") {
      const natural = theoryDemo(d.root + " natural minor scale", d.hand);
      if (!natural || !verified(natural)) return null;
      const top = Number(notes.at(-1)!.at(-1));
      for (let i = 0; i < count; i++) {
        notes.push(
          ...natural.notes
            .slice(0, -1)
            .reverse()
            .map((n) =>
              shift(n, top - i - Number(natural.notes.at(-1)!.at(-1)))
            )
        );
        spelled.push(...natural.spelled.slice(0, -1).reverse());
      }
    } else {
      notes.push(...notes.slice(0, -1).reverse());
      spelled.push(...spelled.slice(0, -1).reverse());
    }
  }
  const partner = paired ? notes.map((n) => shift(n, -1)) : [];
  if (![...notes, ...partner].every(inRange)) return null;
  return {
    ...d,
    notes,
    spelled,
    partner,
    trip,
    extra,
    equivalent,
    request: raw,
    baseDemo: d,
    count,
    label:
      (extra ? q : d.label) +
      (trip ? " ↓" : "") +
      (paired ? " · LH + RH" : "") +
      (anchor || span ? " · " + notes[0] + " × " + count : ""),
  };
}

// Single-octave finger charts must never silently repeat an end finger at a crossing.
export function drillFingers(d: any, base?: number[]) {
  if (
    !base ||
    d.partner?.length ||
    d.extra ||
    !base.every((f) => Number.isInteger(f) && f >= 1 && f <= 5)
  )
    return;
  if (d.mode === "scale") {
    const expected = scaleFingers(d);
    const single = scaleFingers({ ...d, count: 1, trip: false, down: false });
    return expected?.length === d.notes.length && base.join() === single?.join()
      ? expected
      : undefined;
  }
  return base.length === d.notes.length ? base : undefined;
}
