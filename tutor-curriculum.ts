// Short original teaching cards. References identify the reading or exercise, not the author of the prompt.
const book = "https://viva.pressbooks.pub/openmusictheory/chapter/";
const lessons = [
  {
    pattern:
      /^(?:นับจังหวะ|ฝึกจังหวะ|จังหวะ|count the beat|rhythm|数节拍|4\/4)$/,
    th: "ใน 4/4 หนึ่งห้องมี 4 จังหวะ โน้ตตัวดำยาว 1 จังหวะ ลองตบมือสม่ำเสมอ 1 2 3 4 แล้วแบ่งแต่ละจังหวะเป็น 1 และ 2 และ 3 และ 4 และ โดยไม่เปลี่ยนความเร็ว",
    en: "In 4/4 each quarter note lasts one beat. Clap four steady beats. Say 1 and 2 and 3 and 4 and without speeding up.",
    zh: "四四拍每小节四拍，四分音符一拍。稳定拍四下，再把每拍均分成两份。",
    ref: "notating-rhythm",
    title: "Notating Rhythm",
  },
  {
    pattern:
      /^(?:อ่านโน้ตเบื้องต้น|อ่านโน้ต|อ่านโน๊ต|read your first notes|sight reading|认识音符)$/,
    th: "ในกุญแจซอล เส้นล่างสุดคือ E4 ช่องถัดขึ้นมาคือ F4 เส้นที่สองคือ G4 ลองไล่สายตาจากเส้นไปช่องแล้วไปเส้นถัดไป จากนั้นเล่นตามช้า ๆ",
    en: "In treble clef the bottom line is E4, the space above is F4 and the next line is G4. Trace line, space, line, then play slowly.",
    zh: "高音谱号第一线为 E4，第一间 F4，第二线 G4。先看线、间、线，再慢慢弹。",
    ref: "clefs",
    title: "Clefs",
    notes: ["E4", "F4", "G4"],
  },
  {
    pattern: /^(?:ฝึกหู|ฝึกฟัง|ฝึกการฟัง|การฟัง|ear training|听音)$/,
    th: "ฟัง C4 ไป G4 เป็นคู่ 5 เพอร์เฟกต์ ห่าง 7 ครึ่งเสียง แล้วฟัง C4 ไป E4 เป็นคู่ 3 เมเจอร์ ห่าง 4 ครึ่งเสียง ลองฮัมเสียงบนก่อนกดคีย์",
    en: "Compare C4 to G4 (perfect fifth, seven semitones) with C4 to E4 (major third, four semitones). Hum the upper note before playing.",
    zh: "听 C4 到 G4 的纯五度（七个半音），再听 C4 到 E4 的大三度（四个半音）。先哼唱高音再弹。",
    ref: "intervals",
    title: "Intervals",
    notes: ["C4", "G4", "C4", "E4"],
  },
  {
    pattern:
      /^(?:วางมือและใช้นิ้ว|เทคนิคการเล่น|การวางมือ|hand position and fingering|piano technique|手型与指法)$/,
    th: "วางปลายแขนสบาย ๆ ข้อมือใกล้แนวตรง นิ้วโค้งตามธรรมชาติ มือขวาใช้นิ้วโป้ง ชี้ กลาง เล่น C4 D4 E4 เบา ๆ ปล่อยน้ำหนักระหว่างโน้ต หยุดหากเจ็บ",
    en: "Keep the wrist neutral and fingers naturally curved. With the right thumb, index and middle fingers play C4 D4 E4 softly. Release tension and stop if it hurts.",
    zh: "手腕保持自然，手指微弯。用右手拇指、食指、中指轻弹 C4 D4 E4，放松，疼痛时停止。",
    ref: "technique",
    title: "Piano technique",
    notes: ["C4", "D4", "E4"],
  },
  {
    pattern: /^(?:รู้จักคีย์เปียโน|explore the piano keys|认识琴键)$/,
    th: "มองหากลุ่มคีย์ดำ 2 ตัว คีย์ขาวที่อยู่ติดด้านซ้ายของกลุ่มคือ C ลองเล่น C4 D4 E4 แล้วหาคีย์ C ที่สูงขึ้นหนึ่งคู่แปด",
    en: "Find a pair of black keys. The white key immediately to their left is C. Play C4 D4 E4, then locate C one octave higher.",
    zh: "找到两个黑键，左侧紧挨的白键是 C。弹 C4 D4 E4，再找高一个八度的 C。",
    ref: "pitch-and-pitch-class",
    title: "Pitch and Pitch Class",
    notes: ["C4", "D4", "E4"],
  },
];
export function lessonCard(q: string, lang: string) {
  const l = lessons.find((l) =>
    l.pattern.test(
      q
        .trim()
        .toLowerCase()
        .replace(/^(ช่วยสอน|สอน|ขอ)/, "")
        .replace(/(หน่อย|ครับ|ค่ะ|\?)+$/, "")
        .trim()
    )
  );
  if (!l) return null;
  const seq = l.notes
    ? {
        notes: l.notes,
        mode: "seq",
        label: l.notes.join(" · "),
        oneWay: true,
        fingers: l.ref === "technique" ? [1, 2, 3] : [],
      }
    : null;
  return {
    role: "ai",
    text: lang === "th" ? l.th : lang === "zh" ? l.zh : l.en,
    seq,
    noSeq: !seq,
    reference:
      l.ref === "technique"
        ? null
        : { title: "Open Music Theory · " + l.title, url: book + l.ref + "/" },
  };
}
export function referenceFor(d) {
  const slug =
    d.mode === "scale"
      ? d.quality === "major"
        ? "major-scales"
        : d.quality.includes("minor")
        ? "minor-scales"
        : ""
      : d.turn
      ? d.notes.length === 3
        ? "triads"
        : "seventh-chords"
      : "chord-symbols";
  return {
    title: "Open Music Theory",
    url: slug
      ? book + slug + "/"
      : "https://viva.pressbooks.pub/openmusictheory/",
  };
}
const storageKey = (user: string) =>
  "tg_tutor_progress_v2:" + (user || "guest");
function read(user: string) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(user)) || "{}") || {};
  } catch {
    return {};
  }
}
export function saveResult(
  user: string,
  d,
  errors: number,
  missed: string,
  metrics: any = {}
) {
  const data = read(user),
    id = d.hand + "|" + d.label;
  const old = data[id] || {};
  const misses = { ...old.misses };
  for (const n of metrics.misses || []) misses[n] = (misses[n] || 0) + 1;
  const needsWork = errors > 0 || metrics.sync > 0 || metrics.timing > 120;
  const streak = needsWork ? 0 : (old.streak || 0) + 1;
  const firstMiss = metrics.misses?.[0];
  const at = d.notes?.indexOf(firstMiss) ?? -1;
  const loop =
    at < 0 ? "" : d.notes.slice(Math.max(0, at - 1), at + 2).join(" → ");
  const result = {
    velocity: metrics.velocity,
    slowAt: metrics.slowAt,
    loop,
    mode: d.mode,
    hand: d.hand,
    request: d.request,
    misses,
    streak,
    accuracy: metrics.accuracy,
    timing: metrics.timing,
    sync: metrics.sync,
    bpm: metrics.bpm,
    needsWork,
    due:
      Date.now() +
      (needsWork ? 0 : [1, 3, 7, 14, 30][Math.min(4, streak - 1)]) * 86400000,
    runs: (old.runs || 0) + 1,
    clean: (old.clean || 0) + Number(!needsWork),
    errors,
    missed,
  };
  data[id] = result;
  try {
    const key = storageKey(user) + ":log";
    const log = JSON.parse(localStorage.getItem(key) || "[]");
    log.push({
      at: Date.now(),
      mode: d.mode,
      hand: d.partner?.length ? "both" : d.hand,
      accuracy: metrics.accuracy,
      timing: metrics.timing,
      errors,
      velocity: metrics.velocity,
      slowAt: metrics.slowAt,
      missed,
    });
    localStorage.setItem(
      key,
      JSON.stringify(
        log.filter((r) => r.at > Date.now() - 30 * 86400000).slice(-2000)
      )
    );
  } catch {}
  try {
    localStorage.setItem(storageKey(user), JSON.stringify(data));
  } catch {}
  return result;
}
export function progressHint(user: string, d, lang: string) {
  const r = read(user)[d.hand + "|" + d.label];
  if (!["th", "en"].includes(lang) && !r) return "";
  const th = lang === "th";
  const tip = (a: string, b: string) => "\n" + (th ? a : b);
  if (!r) return "";
  if (r.needsWork) {
    const focus =
      Object.entries(r.misses || {}).sort(
        (a, b) => Number(b[1]) - Number(a[1])
      )[0]?.[0] || r.missed;
    if (r.sync)
      return tip(
        "ลองแยกมือ แล้วกดโน้ตคู่เดิมพร้อมกันช้า ๆ",
        "Separate the hands, then land the same pair together slowly."
      );
    if (r.errors && r.loop)
      return tip(
        "ซ้อม " + r.loop + " ที่ 60 BPM ทีละโน้ต 3 รอบ",
        "Loop " + r.loop + " at 60 BPM three times."
      );
    if (r.errors && focus)
      return tip(
        "ซ้อมช่วงก่อนถึง " + focus + " และโน้ตถัดไปช้า ๆ 3 รอบ",
        "Loop the approach to " +
          focus +
          " and the following note slowly three times."
      );
    if (r.timing > 120)
      return tip(
        "จังหวะยังคลาดเคลื่อน ลองนับออกเสียงที่ 60 BPM หนึ่งโน้ตต่อจังหวะ",
        "Count aloud at 60 BPM, one note per beat."
      );
  }
  if (r.streak >= 3)
    return tip(
      "ขั้นสูง · ลองจากความจำ แล้วเปลี่ยนน้ำหนักเสียงโดยรักษาจังหวะเดิม",
      "Advanced · Play from memory and vary dynamics at a steady pulse."
    );
  if (r.streak)
    return tip(
      "ระดับกลาง · ซ้อมให้สม่ำเสมออีกหนึ่งรอบก่อนเพิ่มความเร็ว",
      "Intermediate · Repeat evenly once before increasing the tempo."
    );
  const stats = r.clean + "/" + r.runs;
  return lang === "th"
    ? "\nเล่นถูกครบ " +
        stats +
        " รอบ" +
        (r.errors ? " · ซ้อมช้า ๆ ที่ " + r.missed : " · ลองเล่นจากความจำ")
    : lang === "zh"
    ? "\n全对 " + stats + (r.errors ? " · 慢练 " + r.missed : " · 试着背奏")
    : "\nClean runs " +
      stats +
      (r.errors ? " · Slow down at " + r.missed : " · Try from memory");
}

// Keep the last completed round per source and account. Chat cannot unlock a Pathway step.
export function rememberRound(user: string, result, fromPath: boolean) {
  if (!result || !Number.isFinite(result.accuracy) || !result.total) return;
  const key = storageKey(user) + ":rounds";
  try {
    const rounds = JSON.parse(localStorage.getItem(key) || "{}");
    rounds[fromPath ? "Pathway" : "Practice"] = {
      label: String(result.label || "").slice(0, 80),
      accuracy: Math.round(result.accuracy),
      at: Date.now(),
    };
    localStorage.setItem(key, JSON.stringify(rounds));
  } catch {}
}
function evidence(user: string, all: [string, any][], th: boolean) {
  const rows: string[] = [];
  for (const [field, label] of [
    ["scale", th ? "สเกล" : "Scales"],
    ["chord", th ? "คอร์ด" : "Chords"],
    ["left", th ? "มือซ้าย" : "Left hand"],
    ["right", th ? "มือขวา" : "Right hand"],
  ]) {
    const samples = all
      .map(([, r]) => r)
      .filter(
        (r) =>
          (r.mode === field || r.hand === field) && Number.isFinite(r.accuracy)
      );
    if (samples.length)
      rows.push(
        label +
          " " +
          Math.round(
            samples.reduce((n, r) => n + r.accuracy, 0) / samples.length
          ) +
          "%"
      );
  }
  const timing = all.map(([, r]) => r.timing).filter(Number.isFinite);
  if (timing.length)
    rows.push(
      (th ? "คลาดจังหวะเฉลี่ย " : "Mean beat error ") +
        Math.round(timing.reduce((a, b) => a + b, 0) / timing.length) +
        " ms"
    );
  try {
    const rounds = JSON.parse(
      localStorage.getItem(storageKey(user) + ":rounds") || "{}"
    );
    for (const source of ["Practice", "Pathway"]) {
      const r = rounds[source];
      if (r)
        rows.push(
          source +
            " · " +
            r.label +
            " " +
            r.accuracy +
            "%" +
            (r.accuracy < 85 ? (th ? " · ทวนช้า ๆ" : " · Repeat slowly") : "")
        );
    }
  } catch {}
  return rows;
}
export function labScore(user: string, skill: string, correct?: boolean) {
  const key = storageKey(user) + ":lab:" + skill;
  try {
    const score = JSON.parse(
      localStorage.getItem(key) || '{"hits":0,"rounds":0}'
    );
    if (correct !== undefined) {
      score.hits += Number(correct);
      score.rounds++;
      localStorage.setItem(key, JSON.stringify(score));
    }
    if (score.rounds) return score.hits + "/" + score.rounds;
  } catch {}
  return "—";
}
export function reviewPlan(user: string, q: string, lang: string) {
  if (/^(?:แผนที่ทักษะ|skill map)$/i.test(q.trim())) {
    const th = lang === "th",
      data = Object.values(read(user)) as any[];
    const priorities = ["reading", "ear", "improv", "harmony"]
      .map((k, i) => {
        const [hits, total] = labScore(user, k).split("/").map(Number);
        return {
          total,
          ratio: hits / total,
          cmd: (th
            ? ["อ่านโน้ตทันที", "ฝึกฟัง", "ด้นสด", "ฝึกฮาร์โมนี"]
            : [
                "sight reading",
                "ear training",
                "improvisation",
                "harmony drill",
              ])[i],
        };
      })
      .filter((r) => r.total >= 3 && r.ratio < 0.8)
      .sort((a, b) => a.ratio - b.ratio);
    const names = (
      th
        ? "ความแม่นโน้ต|จังหวะ|สเกล|คอร์ด|มือซ้าย|มือขวา|สองมือ|อ่านโน้ต|ฝึกฟัง|ฮาร์โมนี|ด้นสด|แรงกด MIDI"
        : "Note accuracy|Timing|Scales|Chords|Left|Right|Both hands|Reading|Ear|Harmony|Improvisation|MIDI velocity"
    ).split("|");
    const lines = [
      "all",
      "timing",
      "scale",
      "chord",
      "left",
      "right",
      "both",
      "reading",
      "ear",
      "harmony",
      "improv",
      "velocity",
    ].map((key, i) => {
      const rows = data.filter(
        (r) =>
          key === "all" ||
          key === "timing" ||
          key === "velocity" ||
          r.mode === key ||
          r.hand === key
      );
      if (["reading", "ear", "improv", "harmony"].includes(key))
        return (
          names[i] +
          (key === "improv" ? (th ? " (จบด้วย C)" : " (ends on C)") : "") +
          " · " +
          labScore(user, key)
        );
      const values = rows
        .map((r) => (key === "timing" ? r.timing : r.accuracy))
        .filter(Number.isFinite);
      const velocities = rows.flatMap((r) => r.velocity || []);
      return (
        names[i] +
        " · " +
        (key === "velocity"
          ? velocities.length
            ? Math.min(...velocities) + "–" + Math.max(...velocities)
            : "—"
          : values.length
          ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) +
            (key === "timing" ? " ms" : "%")
          : "—")
      );
    });
    return {
      role: "ai",
      noSeq: true,
      nonLesson: true,
      text: [
        th
          ? "ผลล่าสุดของแต่ละแบบฝึก · — ยังไม่มีข้อมูล"
          : "Latest per drill · — unmeasured",
        ...lines,
        priorities.length
          ? (th ? "แนะนำให้ฝึกต่อ พิมพ์ " : "Practise next — type ") +
            priorities[0].cmd
          : data.some((r) => r.needsWork)
          ? th
            ? "แนะนำให้ทวนจุดที่พลาดก่อนเพิ่มความเร็ว"
            : "Review mistakes before speeding up"
          : th
          ? "ลองพิมพ์ ฝึกฟัง"
          : "Try ear training",
      ].join("\n"),
    };
  }
  const period = q
    .trim()
    .match(
      /^(?:สรุป(?:ผล)?(?:การฝึก)?(?:ราย)?\s*(วันนี้|วัน|สัปดาห์|เดือน)|(?:my )?(daily|weekly|monthly) progress)$/i
    );
  if (period) {
    const duration = /เดือน|monthly/i.test(q)
      ? 30
      : /สัปดาห์|weekly/i.test(q)
      ? 7
      : 1;
    let log = [];
    try {
      log = JSON.parse(localStorage.getItem(storageKey(user) + ":log") || "[]");
    } catch {}
    const th = lang === "th",
      now = new Date();
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - duration + 1
    ).getTime();
    const rows = log.filter(
      (r) => r.at >= start && Number.isFinite(r.accuracy)
    );
    const lines = [
      th
        ? "สรุปการฝึกในแชต " + duration + " วัน · " + rows.length + " รอบ"
        : "Chat practice · " + duration + " days · " + rows.length + " rounds",
    ];
    for (const group of ["scale", "chord", "left", "right", "both"]) {
      const hits = rows.filter((r) => r.mode === group || r.hand === group);
      if (hits.length)
        lines.push(
          group +
            " · " +
            Math.round(hits.reduce((n, r) => n + r.accuracy, 0) / hits.length) +
            "% (" +
            hits.length +
            ")"
        );
    }
    const slow = rows.map((r) => r.slowAt).filter(Boolean);
    if (slow.length)
      lines.push(
        (th ? "จังหวะคลาดมากล่าสุดก่อน " : "Recent timing issue before ") +
          slow.at(-1)
      );
    const missed = rows.map((r) => r.missed).filter(Boolean);
    const repeated = missed.filter((n, i) => missed.indexOf(n) !== i);
    if (repeated.length)
      lines.push(
        (th ? "พลาดซ้ำ · " : "Repeated misses · ") +
          [...new Set(repeated)].join(", ")
      );
    if (!rows.length)
      lines.push(
        th
          ? "จบแบบฝึกหนึ่งรอบเพื่อเริ่มเก็บผล"
          : "Finish a practice round to start tracking."
      );
    return { role: "ai", noSeq: true, nonLesson: true, text: lines.join("\n") };
  }
  const days = q
    .trim()
    .match(
      /^(?:แผน(?:การเรียน|ฝึก)|practice plan)\s*(7|30)\s*(?:วัน|days?)(?:\s+(?:เน้น\s*)?(ฝึกฟัง|อ่านโน้ต|คอร์ด|สเกล|ear training|sight reading|chords|scales))?$/i
    );
  if (
    !days &&
    !/^(?:ทักษะของฉัน|ผลการฝึก|my skills|แผนฝึก|แผนทบทวน|ทบทวน|วันนี้ฝึกอะไรดี|review plan|practice plan|复习计划)[?？]?$/i.test(
      q.trim()
    )
  )
    return null;
  const all = Object.entries(read(user)) as [string, any][];
  const now = Date.now();
  const goal = days?.[2] || "";
  const target = /คอร์ด|chord/i.test(goal)
    ? "chord"
    : /สเกล|scale/i.test(goal)
    ? "scale"
    : "";
  const chosen = all
    .filter(([, r]) => !target || r.mode === target)
    .sort(
      ([, a], [, b]) =>
        Number(!!b.needsWork) - Number(!!a.needsWork) ||
        (a.due || 0) - (b.due || 0)
    )
    .slice(0, 3);
  const th = lang === "th";
  const stats = evidence(user, all, th);
  if (days) {
    const focus = chosen[0]?.[1],
      topic =
        focus?.request ||
        (target === "chord" ? "C major chord" : "C major scale");
    const tasks = th
      ? [
          "เล่นช้า ๆ ทีละมือ",
          "นับจังหวะออกเสียง",
          "ฝึกฟัง",
          "เล่นจากความจำ",
          "อ่านโน้ตทันที",
          "ด้นสด",
          "ทดสอบซ้ำและจดโน้ตที่พลาด",
        ]
      : [
          "Hands separately",
          "Count aloud",
          "Ear training",
          "Play from memory",
          "Sight reading",
          "Improvisation",
          "Retest and log misses",
        ];
    const rows = Array.from({ length: Number(days[1]) }, (_, i) => {
      const r =
        chosen[Math.floor(i / 7) % Math.max(1, chosen.length)]?.[1] || focus;
      const specialty = /ฟัง|ear/i.test(goal)
        ? tasks[2]
        : /อ่าน|sight/i.test(goal)
        ? tasks[4]
        : null;
      if (specialty && [0, 3, 5].includes(i % 7))
        return (
          i +
          1 +
          ". " +
          specialty +
          (th ? " · 5 ข้อ จดจำนวนที่ถูก" : " · 5 items, record correct answers")
        );
      const task = tasks[i % 7];
      return (
        i +
        1 +
        ". " +
        task +
        ([2, 4, 5].includes(i % 7)
          ? ""
          : " · " + (i % 7 === 1 && r?.loop ? r.loop : r?.request || topic))
      );
    });
    return {
      role: "ai",
      noSeq: true,
      nonLesson: true,
      text: [
        th
          ? "วันละ 10 นาที · พิมพ์ชื่อบทเพื่อเริ่ม"
          : "10 minutes daily · Type a lesson name to start",
        ...rows,
      ].join("\n"),
    };
  }
  const rows = chosen.map(([id, r], i) => {
    const focus = Object.entries(r.misses || {}).sort(
      (a, b) => Number(b[1]) - Number(a[1])
    )[0]?.[0];
    return (
      i +
      1 +
      ". " +
      (r.request || id.split("|")[1]) +
      " · " +
      r.clean +
      "/" +
      r.runs +
      (r.slowAt
        ? (th
            ? " · จังหวะคลาดมากสุดก่อน "
            : " · Largest timing error before ") + r.slowAt
        : "") +
      (r.loop
        ? " · " + r.loop + " ×3"
        : r.errors && focus
        ? (th ? " · เน้น " : " · Focus ") + focus
        : "") +
      (r.sync
        ? th
          ? " · แยกมือแล้วรวมช้า ๆ"
          : " · Hands apart, then together"
        : "") +
      (r.timing > 120
        ? (th ? " · นับจังหวะที่ " : " · Count at ") +
          Math.max(40, (r.bpm || 60) - 20) +
          " BPM"
        : "") +
      (r.streak >= 2 ? (th ? " · ลองจากความจำ" : " · Try from memory") : "") +
      (r.due > now
        ? (th ? " · อีก " : " · In ") +
          Math.ceil((r.due - now) / 86400000) +
          (th ? " วัน" : " days")
        : th
        ? " · วันนี้"
        : " · Today")
    );
  });
  return {
    role: "ai",
    noSeq: true,
    text:
      rows.length || stats.length
        ? [
            th
              ? "แผนฝึกของคุณ · พิมพ์ชื่อบทเพื่อฝึกซ้ำ"
              : "Your plan · Type a lesson to repeat it",
            ...rows,
            ...(stats.length
              ? [
                  th ? "ผลล่าสุดแต่ละแบบฝึก" : "Latest results per exercise",
                  ...stats,
                ]
              : []),
            th
              ? "ฝึกช้า ๆ ให้ถูกสองรอบ แล้วลองเล่นจากความจำ"
              : "Play two slow clean rounds, then try from memory.",
          ].join("\n")
        : th
        ? "เริ่มจากคอร์ด C เมเจอร์ กดฝึกแล้วเล่นให้จบหนึ่งรอบ เพื่อสร้างแผนทบทวน"
        : "Start with C major chord. Complete one practice round to build a review plan.",
  };
}

export function demoTempo(user: string, d) {
  const r = read(user)[d.hand + "|" + d.label];
  if (!r) return 60;
  const speed = Number(r.bpm) || 60;
  return Math.max(
    40,
    Math.min(120, speed + (r.needsWork ? -10 : r.streak >= 2 ? 5 : 0))
  );
}
