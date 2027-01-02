import { degreeName, namedKeys } from "./tutor-degrees";
import { cleanMusic } from "./tutor-check";
import { intervalName } from "./tutor-verify";
const book = "https://viva.pressbooks.pub/openmusictheory/chapter/";
export function studioCard(raw: string, lang: string) {
  const th = lang === "th",
    q = cleanMusic(raw);
  const card = (text: string, title: string, slug: string) => ({
    role: "ai",
    text,
    noSeq: true,
    reference: {
      title: "Open Music Theory · " + title,
      url: book + slug + "/",
    },
  });
  if (/voice leading|เดินแนวเสียง|นำแนวเสียง/i.test(q)) {
    if (
      !/\bC\s*(?:major)?\s*(?:ไป|ถึง|to|→)\s*F\s*(?:major)?(?![a-z0-9#])/i.test(
        q
      )
    )
      return {
        role: "ai",
        noSeq: true,
        nonLesson: true,
        text: th
          ? "ลองตัวอย่างสามเสียง C ไป F ด้วยคำว่า voice leading C to F"
          : "Try the three-voice example: voice leading C to F.",
      };
    return card(
      th
        ? "C เมเจอร์ → F เมเจอร์ · ค้าง C4 ไว้ เลื่อน E4 ขึ้น F4 และ G4 ขึ้น A4 จะได้ C4 F4 A4 ซึ่งเป็น F/C ลองฟังแต่ละแนวแยกกันก่อนกดพร้อมกัน"
        : "C major → F major · Hold C4. Move E4 to F4 and G4 to A4. The result C4 F4 A4 is F/C. Hear each voice before playing the chord.",
      "Triads",
      "triads"
    );
  }
  const iv = intervalName(q, th);
  if (iv) return card(iv, "Intervals", "intervals");
  if (/roman numeral|เลขโรมัน|คอร์ดในคีย์|diatonic triads/i.test(q)) {
    const keys = namedKeys(q);
    if (
      keys.length !== 1 ||
      !/^(major|minor|natural minor|harmonic minor)$/.test(keys[0].mode) ||
      /seventh|7th|คอร์ด 7/i.test(q)
    )
      return {
        role: "ai",
        noSeq: true,
        nonLesson: true,
        text: th
          ? "ขอคีย์สำหรับวิเคราะห์คอร์ดสามเสียง เช่น D major หรือ A harmonic minor"
          : "Specify one triad key, e.g. D major or A harmonic minor.",
      };
    const { root, mode } = keys[0];
    const labels = (
      mode === "major"
        ? "I ii iii IV V vi vii°"
        : mode === "harmonic minor"
        ? "i ii° III+ iv V VI vii°"
        : "i ii° III iv v VI VII"
    ).split(" ");
    const rows = labels.map(
      (l, i) =>
        l +
        " · " +
        [1, 3, 5].map((n) => degreeName(root, mode, i + n)).join(" ")
    );
    const requested = q.match(/\b(?:vii|vi|iv|v|iii|ii|i)\b/gi) || [];
    const selected = requested
      .map((token) =>
        labels.findIndex(
          (n) => n.replace(/[°+]/g, "").toLowerCase() === token.toLowerCase()
        )
      )
      .filter((n) => n >= 0);
    return card(
      [
        root + " " + (mode === "minor" ? "natural minor" : mode),
        ...(selected.length ? selected.map((i) => rows[i]) : rows),
        th
          ? "ลองกดคอร์ด I หรือ i ทีละตัว แล้วกดพร้อมกัน ฟังว่าโน้ตตัวกลางทำให้สีเสียงต่างกันอย่างไร"
          : "Play the tonic one note at a time, then together. Listen to the third.",
      ].join("\n"),
      "Triads",
      "triads"
    );
  }
  if (
    /^(?:ฝึกฟัง|ear training|ฝึกหู|อ่านโน้ตทันที|sight reading|ด้นสด|improvisation|อิมโพรไวส์)[?！!]*$/i.test(
      raw.trim()
    )
  ) {
    const ear = /ฟัง|หู|ear/i.test(q),
      read = /อ่าน|sight/i.test(q);
    const text = ear
      ? th
        ? "ฝึกฟังคู่เสียง · กด C4 แล้ว E4 จากนั้นลอง C4 แล้ว E♭4 ฟังว่าคู่ไหนแคบกว่า ลองให้เพื่อนสุ่มเล่น 5 ครั้งโดยไม่ดูมือ แล้วตรวจคำตอบ คู่สามเมเจอร์กว้าง 4 ครึ่งเสียง คู่สามไมเนอร์กว้าง 3"
        : "Compare C4–E4 (major third, 4 semitones) and C4–Eb4 (minor third, 3). Ask a partner to choose either five times while you look away. Check each guess."
      : read
      ? th
        ? "อ่านโน้ตทันที · เปิดโน้ตกุญแจซอลที่ยังไม่เคยเล่น 2 ห้องใน 4/4 หาตำแหน่ง G4 ที่เส้นที่สองจากล่าง ดูทิศทางก่อนเล่น นับ 1–2–3–4 ที่ 60 BPM เล่นต่อโดยไม่หยุด แล้วค่อยย้อนตรวจ"
        : "Pick two unfamiliar bars in 4/4. Locate G4 on the second line of the treble staff. Scan the contour, count in at 60 BPM, play without stopping and check afterward."
      : th
      ? "ด้นสด · ใช้ C D E G A สร้างวลีสองห้องใน 4/4 ที่ 60 BPM เว้นช่องว่าง 1 จังหวะ แล้วตอบด้วยวลีใหม่ที่จบด้วย C ลองซ้ำโดยเปลี่ยนเฉพาะจังหวะ"
      : "Improvise two bars in 4/4 at 60 BPM with C D E G A. Leave one beat silent. Answer with a new phrase ending on C, then vary only the rhythm.";
    return {
      exercise: ear ? "ear" : read ? "read" : undefined,
      ...card(
        text,
        ear ? "Intervals" : read ? "Notation" : "Major scales",
        ear
          ? "intervals"
          : read
          ? "notation-of-notes-clefs-and-ledger-lines"
          : "major-scales"
      ),
    };
  }
}
