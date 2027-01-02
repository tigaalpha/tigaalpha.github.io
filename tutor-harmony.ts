import { degreeName, namedKeys } from "./tutor-degrees";
import { cleanMusic } from "./tutor-check";

// Original, offline reference cards. Retrieve the matching concept before composing an example.
const library = [
  [
    /secondary dominant|applied dominant|โดมินันท์รอง|\bV7?\//i,
    "tonicization",
    "Secondary dominants",
    "หาคอร์ดเป้าหมายก่อน แล้วสร้างคอร์ดเมเจอร์หรือโดมินันท์เซเวนท์จากขั้นที่ห้าของคอร์ดนั้น",
    "Find the target first, then build a major triad or dominant seventh a fifth above its root.",
  ],
  [
    /modal (?:mixture|interchange)|borrowed chord|ยืมคอร์ด|คอร์ดยืม/i,
    "modal-mixture",
    "Modal mixture",
    "ยืมคอร์ดจากโหมดที่มีโน้ตหลักเดียวกัน เช่น ใน C major ยืม iv = Fm (F Ab C) จาก C minor",
    "Borrow from a parallel mode. In C major, iv is F minor (F Ab C), borrowed from C minor.",
  ],
  [
    /modulation|เปลี่ยนบันไดเสียง|การเปลี่ยนคีย์/i,
    "extended-tonicization-and-modulation-to-closely-related-keys",
    "Modulation",
    "การเน้นคอร์ดชั่วคราวไม่พอยืนยันการเปลี่ยนคีย์ ลองหาโน้ตนำ จุดจบวลี และการคงอยู่ของศูนย์กลางเสียงใหม่",
    "A temporary tonicization alone does not prove modulation. Look for a new leading tone, a confirming cadence and a sustained new tonal center.",
  ],
  [
    /tritone sub|แทนด้วยไทรโทน/i,
    "substitutions",
    "Tritone substitution",
    "แทนโดมินันท์เซเวนท์ด้วยโดมินันท์เซเวนท์ที่รากห่าง 6 ครึ่งเสียง ฟังการเคลื่อนของเบสเข้าหาคอร์ดเป้าหมาย",
    "Replace a dominant seventh with another six semitones away. Listen to the bass approach the target by semitone.",
  ],
  [
    /drop\s*2|rootless|jazz voicings?|shell voicing คือ/i,
    "jazz-voicings",
    "Jazz voicings",
    "Drop 2 ลดเสียงอันดับสองจากบนลงหนึ่งอ็อกเทฟ ส่วน Rootless ละราก และ Shell มักเน้นราก คู่สามและคู่เจ็ด",
    "Drop the second-highest voice one octave for Drop 2. Rootless omits the root. Shells often retain root, third and seventh.",
  ],
  [
    /altered dominant|altered scale/i,
    "altered-and-extended-dominant-chords",
    "Altered dominants",
    "รักษาคู่สามและคู่เจ็ดของโดมินันท์ แล้วเลือกสีเสียง เช่น G7(b9) มี G B D F Ab สัญลักษณ์ alt ไม่ได้กำหนดการจัดเสียงแบบเดียว",
    "Retain the third and seventh and choose alterations. G7(b9) contains G B D F Ab. The alt symbol does not specify one voicing.",
  ],
  [
    /cadence|เคเดนซ์|จบวลี/i,
    "intro-to-harmony",
    "Cadences",
    "ดูคอร์ดท้ายวลี เช่น V–I แบบ authentic, IV–I แบบ plagal, V–vi แบบ deceptive หรือจบที่ V แบบ half cadence การแยก PAC กับ IAC ต้องดูเบสและเสียงบนด้วย",
    "At a phrase ending, compare authentic V–I, plagal IV–I, deceptive V–vi and a half cadence ending on V. Bass and soprano distinguish PAC from IAC.",
  ],
  [
    /harmonic function|chord function|หน้าที่คอร์ด|หน้าที่ของคอร์ด/i,
    "performing-harmonic-analysis-using-the-phrase-model",
    "Harmonic functions",
    "ในคีย์เมเจอร์ I มักเป็น tonic, ii หรือ IV เป็น predominant และ V เป็น dominant ให้ดูคอร์ดก่อนและหลังประกอบ",
    "In major, I often acts as tonic, ii or IV as predominant and V as dominant. Check the surrounding chords.",
  ],
  [
    /voice leading|เดินแนวเสียง|นำแนวเสียง/i,
    "triads",
    "Voice leading",
    "ตัวอย่างสามแนวเสียง เก็บเสียงร่วมและเลือกการเคลื่อนที่รวมน้อยที่สุดโดยไม่ไขว้แนว",
    "Three voices, retaining common tones and minimizing total movement without crossing.",
  ],
] as const;
const letters = "CDEFGAB";
const pitch = (n: string) =>
  ([0, 2, 4, 5, 7, 9, 11][letters.indexOf(n[0])] +
    (n[1] === "b" ? 1 - n.length : n.length - 1) +
    12) %
  12;
const degree = (root: string, mode: string, i: number) =>
  degreeName(root, mode, i)!;
const triad = (r: string, minor = false) =>
  [1, 3, 5].map((i) => degree(r, minor ? "minor" : "major", i));
function dominant(target: string, seventh: boolean) {
  const root = degree(target, "major", 5);
  const notes = triad(root);
  if (seventh) notes.push(degree(root, "mixolydian", 7));
  return root + (seventh ? "7" : "") + " · " + notes.join(" ");
}
const roman = ["I", "II", "III", "IV", "V", "VI", "VII"];
function voice(a: string[], b: string[]) {
  const start = a.map((n) => 60 + pitch(n) + (pitch(n) < pitch(a[0]) ? 12 : 0));
  let best = Infinity,
    chosen: string[] = [];
  for (let j = 0; j < 3; j++)
    for (let oct = -1; oct <= 1; oct++) {
      const names = b.slice(j).concat(b.slice(0, j));
      const values = names.map(
        (n) => 60 + pitch(n) + 12 * (oct + Number(pitch(n) < pitch(names[0])))
      );
      const cost = values.reduce((v, n, i) => v + Math.abs(n - start[i]), 0);
      if (cost < best) {
        best = cost;
        chosen = names.map(
          (n, i) => a[i] + " → " + n + " (" + (values[i] - start[i]) + ")"
        );
      }
    }
  return chosen.join(" · ");
}
export function harmonyCard(raw: string, lang: string) {
  const q = cleanMusic(raw).trim(),
    th = lang === "th";
  const topic = library.find((t) => t[0].test(q));
  const keys = namedKeys(q),
    k = keys[0];
  const answer = (
    text: string,
    slug = topic?.[1] || "roman-numerals",
    title = topic?.[2] || "Roman numerals"
  ) => ({
    role: "ai",
    noSeq: true,
    text,
    reference: {
      title: "Open Music Theory · " + title,
      url: "https://viva.pressbooks.pub/openmusictheory/chapter/" + slug + "/",
    },
  });
  const help = (msg: string) => ({
    role: "ai",
    noSeq: true,
    nonLesson: true,
    text: msg,
  });
  const description = topic?.[th ? 3 : 4] || "";
  if (topic?.[2] === "Voice leading") {
    const m = q.match(
      /\b([A-G][#b]?)\s*(minor|major|m)?\s*(?:ไป|ถึง|to|→)\s*([A-G][#b]?)\s*(minor|major|m)?(?![A-Za-z0-9#])/i
    );
    if (!m)
      return help(
        th
          ? "ขอชื่อคอร์ดสามเสียงสองตัว เช่น G ไป C"
          : "Name two triads, e.g. G to C."
      );
    const [a, b] = [1, 3].map((i) =>
      triad(
        m[i][0].toUpperCase() + m[i].slice(1),
        /^m(inor)?$/i.test(m[i + 1] || "")
      )
    );
    const lines = voice(a, b),
      bass = lines.split(" → ")[1].split(" ")[0];
    return answer(
      description +
        "\n" +
        m[1] +
        (m[2] || "") +
        " → " +
        m[3] +
        (m[4] || "") +
        (bass !== b[0] ? "/" + bass : "") +
        "\n" +
        lines +
        (th ? " ครึ่งเสียง" : " semitones")
    );
  }
  if (topic?.[2] === "Tritone substitution") {
    const r = q.match(/\b([A-G][#b]?)7\b/)?.[1];
    if (!r) return answer(description);
    const replacement = degree(r, "locrian", 5);
    return answer(
      r +
        "7 → " +
        replacement +
        "7 · " +
        [1, 3, 5, 7]
          .map((i) => degree(replacement, "mixolydian", i))
          .join(" ") +
        "\n" +
        description
    );
  }
  if (topic?.[2] === "Jazz voicings") {
    const m = q.match(/\b([A-G][#b]?)(maj7|m7|7)\b/);
    if (!m) return /shell voicing$/i.test(q) ? null : answer(description);
    const mode =
      m[2] === "maj7" ? "major" : m[2] === "7" ? "mixolydian" : "minor";
    const tones = [1, 3, 5, 7].map((i) => degree(m[1], mode, i));
    const order = /drop\s*2/i.test(q)
      ? [2, 0, 1, 3]
      : /rootless/i.test(q)
      ? [1, 2, 3]
      : [0, 1, 3];
    return answer(
      m[0] + " · " + order.map((i) => tones[i]).join(" ") + "\n" + description
    );
  }
  if (/\bV7?\/(?!((?:vii|vi|iv|v|iii|ii|i)\b))/i.test(q))
    return help(
      th ? "ระบุเป้าหมาย เช่น V7/vi" : "Specify a target, e.g. V7/vi"
    );
  const hasRoman =
    /roman numeral|เลขโรมัน|คอร์ดในคีย์|\bV7?\/|\b(?:V|ii|iii|iv|vi|vii|IV|I)(?:maj|ø|°)?7\b/i.test(
      q
    );
  const tokens = [
    ...q.matchAll(
      /(?<![a-zA-Z0-9])([b#]?(?:vii|vi|iv|v|iii|ii|i)(?:maj7|ø7|°7|7|°|\+)?(?:\/(?:vii|vi|iv|v|iii|ii|i))?)(?![a-zA-Z0-9])/gi
    ),
  ]
    .map((m) => m[1])
    .filter((n) => n !== "i" || !/^i /i.test(q));
  if (
    !hasRoman ||
    (!tokens.some((x) => /[7/]/.test(x)) && !/seventh|7th|คอร์ด 7/i.test(q))
  ) {
    if (topic && topic[2] === "Secondary dominants" && k && /V\//.test(q))
      return help(
        th ? "โปรดระบุคอร์ดเป้าหมาย เช่น V/vi" : "Specify the target, e.g. V/vi"
      );
    return topic ? answer(description) : null;
  }
  if (
    keys.length !== 1 ||
    !["major", "minor", "natural minor", "harmonic minor"].includes(k.mode)
  )
    return help(
      th
        ? "ระบุคีย์เดียว เช่น C major V7/vi"
        : "Specify one key, e.g. C major V7/vi."
    );
  const all7 = !tokens.length;
  const rows: string[] = [];
  for (const token of all7 ? roman.map((n) => n + "7") : tokens) {
    const [prefix, target] = token.split("/");
    const num =
      roman.indexOf(prefix.replace(/maj7|[7ø°+]/gi, "").toUpperCase()) + 1;
    if (!num || (target && !/^V7?$/i.test(prefix)))
      return help(
        th
          ? "ขอเลขโรมันที่ชัดเจน เช่น V7/ii"
          : "Please specify the Roman numeral, e.g. V7/ii."
      );
    if (target) {
      const n = roman.indexOf(target.toUpperCase()) + 1,
        root = degree(k.root, k.mode, n);
      const minor = target === target.toLowerCase();
      rows.push(
        token +
          " · " +
          dominant(root, /7/.test(prefix)) +
          " → " +
          root +
          (minor ? "m" : "")
      );
      continue;
    }
    const mode =
      !all7 && /^V7?$/.test(prefix) && k.mode.includes("minor")
        ? "harmonic minor"
        : k.mode;
    const tones = [0, 2, 4, 6]
      .slice(0, prefix.endsWith("7") ? 4 : 3)
      .map((j) => degree(k.root, mode, num + j));
    const formula = tones
      .map((n) => (pitch(n) - pitch(tones[0]) + 12) % 12)
      .join();
    const suffix = {
      "0,4,7": "",
      "0,3,7": "m",
      "0,3,6": "dim",
      "0,4,8": "aug",
      "0,4,7,11": "maj7",
      "0,4,7,10": "7",
      "0,3,7,10": "m7",
      "0,3,6,10": "m7b5",
      "0,3,6,9": "dim7",
      "0,3,7,11": "mMaj7",
      "0,4,8,11": "augMaj7",
    }[formula];
    if (suffix === undefined)
      return help(th ? "ยังยืนยันรูปคอร์ดนี้ไม่ได้" : "Unverified chord form.");
    const label =
      (["m", "dim", "dim7", "m7b5", "m7", "mMaj7"].includes(suffix)
        ? roman[num - 1].toLowerCase()
        : roman[num - 1]) +
      (/dim/.test(suffix)
        ? "°"
        : suffix === "m7b5"
        ? "ø"
        : suffix.startsWith("aug")
        ? "+"
        : "") +
      (tones.length === 4 ? "7" : "");
    rows.push(label + " · " + tones[0] + suffix + " · " + tones.join(" "));
  }
  return answer(
    [k.root + " " + k.mode, ...rows, description].filter(Boolean).join("\n"),
    topic?.[1] || "seventh-chords",
    topic?.[2] || "Seventh chords"
  );
}
