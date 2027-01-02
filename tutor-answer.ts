import { extraLesson } from "./tutor-integrity";
import { harmonyCard } from "./tutor-harmony";
import { namedKeys } from "./tutor-degrees";
import { cleanMusic } from "./tutor-check";
import { studioCard } from "./tutor-studio";
import { verified } from "./tutor-theory";
import { aligned, keyLesson } from "./tutor-check";
import { factLesson, safetyLesson } from "./tutor-facts";
import { guidedDemo } from "./tutor-guidance";
import { lessonCard, referenceFor, reviewPlan } from "./tutor-curriculum";
import { topicLesson } from "./tutor-lessons";

// Evaluate each independent subquestion. Never discard an unresolved second part.
export function directLesson(user: string, q: string, lang: string) {
  const safe = safetyLesson(q, lang);
  if (safe) return safe;
  const extra = extraLesson(q, lang);
  if (extra) return extra;
  const plan = reviewPlan(user, q, lang);
  if (plan) return plan;
  const combined = keyLesson(q, lang);
  if (
    combined &&
    !/[;?？].+/.test(q) &&
    combined.includes("\n") &&
    !/ต่างกัน|compare|versus/i.test(q)
  )
    return {
      role: "ai",
      noSeq: true,
      text: combined,
      reference: {
        title: "Open Music Theory",
        url: "https://viva.pressbooks.pub/openmusictheory/",
      },
    };
  const comparison = compare(q, lang);
  if (comparison) return comparison;
  const card = (s: string) => {
    const harmony = harmonyCard(s, lang);
    if (harmony) return harmony;
    const studio = studioCard(s, lang);
    if (studio) return studio;
    const text = keyLesson(s, lang);
    if (!text)
      return factLesson(s, lang) || lessonCard(s, lang) || topicLesson(s, lang);
    const slug = /middle|กลาง/i.test(s)
      ? "notation-of-notes-clefs-and-ledger-lines"
      : /minor|ไมเน/i.test(s)
      ? "minor-scales"
      : "major-scales";
    return {
      role: "ai",
      noSeq: true,
      text,
      reference: {
        title: "Open Music Theory",
        url:
          "https://viva.pressbooks.pub/openmusictheory/chapter/" + slug + "/",
      },
    };
  };
  const parts = q
    .split(/(?:[?？;\n]+|\s*และ\s*|\s+and\s+|\s+กับ\s+)/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length > 1 && parts.length <= 6) {
    let subject = "";
    const answers = parts.map((part) => {
      const keys = namedKeys(cleanMusic(part));
      if (keys.length === 1) subject = keys[0].root + " " + keys[0].mode;
      else if (
        subject &&
        /^(?:ขั้นที่|degree|ลำดับที่|[0-9]+(?:rd|th|st|nd) degree)/i.test(part)
      )
        part = subject + " " + part;
      const c = card(part);
      if (c) return c;
      const d = guidedDemo(
        part
          .replace(
            /(?:มีโน้ตอะไรบ้าง|มีโน้ตอะไร|มีโน๊ตอะไรบ้าง|มีอะไรบ้าง)[?？]*$/,
            ""
          )
          .trim(),
        "right"
      );
      if (d && verified(d.baseDemo) && aligned(d))
        return {
          text: d.label + " · " + d.spelled.join(" "),
          reference: referenceFor(d),
        };
      return null;
    });
    if (answers.every(Boolean))
      return {
        role: "ai",
        noSeq: true,
        text: answers.map((a, i) => i + 1 + ". " + a.text).join("\n"),
        references: answers.map((a) => a.reference).filter(Boolean),
      };
    if (
      answers.some(Boolean) &&
      (/[?？;\n].+/.test(q) ||
        (!combined && /และ| and /i.test(q) && !guidedDemo(q, "right")))
    ) {
      return {
        role: "ai",
        noSeq: true,
        nonLesson: true,
        text: answers
          .map(
            (a, i) =>
              i +
              1 +
              ". " +
              (a?.text ||
                (lang === "th"
                  ? "ขอรายละเอียดเพิ่มเติมสำหรับ "
                  : "Please clarify ") + parts[i])
          )
          .join("\n"),
      };
    }
  }
  return card(q);
}

function compare(q: string, lang: string) {
  const th = lang === "th";
  const parts = q
    .replace(/^(?:ช่วย)?(?:เปรียบเทียบ|compare)\s*/i, "")
    .replace(
      /\s*(?:ต่างกันยังไง|ต่างกันอย่างไร|ต่างกันตรงไหน|แตกต่างกันอย่างไร|ต่างกันมั้ย|ต่างกันไหม)[?？]*$/,
      ""
    )
    .split(/\s*(?:เทียบกับ|กับ|และ|\bvs\.?\s|\bversus\b|\band\b)\s*/i);
  if (
    parts.length !== 2 ||
    !/ต่างกัน|เปรียบเทียบ|เทียบกับ|compare|\bvs\b|versus/i.test(q)
  )
    return null;
  const ds = parts.map((p) => guidedDemo(p.trim(), "right"));
  const [a, b] = ds;
  if (!a || !b || !ds.every((d) => d && verified(d.baseDemo) && aligned(d)))
    return {
      role: "ai",
      noSeq: true,
      text: th
        ? "ขอชื่อคอร์ดหรือสเกลทั้งสองแบบ เช่น C/E กับ C/G"
        : "Please name both chords or scales, e.g. C/E vs C/G.",
    };
  const only = (x, y) =>
    [...new Set(x.spelled.filter((n) => !y.spelled.includes(n)))].join(" ");
  const diff = only(a, b) || only(b, a);
  return {
    role: "ai",
    noSeq: true,
    references: ds.map(referenceFor),
    text:
      ds
        .map(
          (d) =>
            d!.label +
            " · " +
            d!.spelled.join(" ") +
            (d!.mode === "chord"
              ? (th ? " · เบส " : " · bass ") + d!.spelled[0]
              : "")
        )
        .join("\n") +
      "\n" +
      (diff
        ? (th ? "โน้ตเฉพาะแต่ละชุด" : "Unique spellings") +
          " · " +
          (only(a, b) || "—") +
          " / " +
          (only(b, a) || "—")
        : th
        ? "ใช้โน้ตชุดเดียวกัน ลองเล่นทั้งสองแบบช้า ๆ แล้วฟังเสียงต่ำสุด"
        : "Same notes. Play both slowly and listen to the lowest pitch."),
  };
}
