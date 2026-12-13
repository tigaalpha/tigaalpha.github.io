// Auto-generated from App.tsx — do not manually edit large data
/* ── Practice cards ──
   Play Along already holds a full set of scale, interval and chord drills that
   fall down the screen in time — and until now the only way in was a drawer
   item most people never open. These put that behind a card in the pathway
   itself, sitting in the same grid as the lessons it practises: read the
   lesson on the left, play it to a beat on the right.

   They are NOT stages: they carry no progress, no tier, no completion, and
   nothing that counts them toward a group being finished. They are doors.
   `cat` is the Play Along category the door opens on. */
export const PATHWAY_PRACTICE = {
  foundation: [
    {
      id: "play-scales", icon: "🎼", color: "#c2410c", cat: "major",
      title: { th: "ฝึกสเกลกับจังหวะ", en: "Scales with the beat", zh: "跟着节奏练音阶" },
      subtitle: { th: "โน้ตไหลลงมา เล่นตามให้ตรงจังหวะ", en: "Notes fall — play along in time", zh: "音符落下，跟着节奏弹" },
    },
    {
      id: "play-songs", icon: "🎵", color: "#d97757", cat: "songs",
      title: { th: "ฝึกเล่นเพลง", en: "Song Practice", zh: "歌曲练习" },
      /* The card is called Practice, in all three languages (owner,
         2026-10-04): it is the door to the practice itself, not a description
         of one kind of piece. The three shelves it opens are named because that
         is what is actually in the app — 1,274 classical-era pieces, a jazz
         shelf, and 100,000 originals under ./originals/ — and together they are
         more than 100,000. The word "+" sits on the TOTAL, not on any one of
         the three, because only the originals shelf is six figures: jazz is 6
         pieces today. scripts/smoke-app-boot.mjs fails if this card outruns
         public/originals/index.json. */
      subtitle: {
        th: "เพลงคลาสสิก แจ๊ส และเพลงที่เราแต่งเอง · รวมกันมากกว่า 100,000 เพลง",
        en: "Classical, jazz, and pieces we wrote ourselves — over 100,000 in all",
        zh: "古典、爵士和我们原创的曲子 · 合计超过 100,000 首",
      },
    },
    {
      /* The chord-path doors, cards 05 (Major) and 06 (Minor). The learner picks how many chords (2, 4 or 8) and a key on the
         card itself, and that opens the LESSON for that progression on the Teacher page (App.tsx learnProgression): TIGA
         explains it, the piano plays it chord by chord, Practice grades it, and "Play with the beat" on that page opens the
         same chords as a Play Along drill (PROGRESSION_SONGS). `cat` is that Play Along category; the door no longer lands
         on the drill list directly. */
      id: "play-chords-major", icon: "🎹", color: "#b45309", cat: "chords-major",
      title: { th: "คอร์ดยอดฮิต (Major)", en: "Hit Chords · Major", zh: "热门和弦 · 大调" },
      subtitle: { th: "ทางคอร์ดเมเจอร์ยอดนิยม เลือก 2/4/8 คอร์ด", en: "Popular major chord paths — pick 2/4/8 chords", zh: "流行大调和弦进行，选 2/4/8 和弦" },
    },
    {
      id: "play-chords-minor", icon: "🌙", color: "#b45309", cat: "chords-minor",
      title: { th: "คอร์ดยอดฮิต (Minor)", en: "Hit Chords · Minor", zh: "热门和弦 · 小调" },
      subtitle: { th: "ทางคอร์ดไมเนอร์ยอดนิยม เลือก 2/4/8 คอร์ด", en: "Popular minor chord paths — pick 2/4/8 chords", zh: "流行小调和弦进行，选 2/4/8 和弦" },
    },
  ],
};

/* Card order inside a group, by id, where it is not simply "the lessons, then
   the doors". Foundation puts the song door second (owner, 2026-10-01): playing
   real songs is what the app is best at, so it sits beside the very first lesson
   instead of two rows down. Card numbers follow this order. A card the list does
   not name goes after the named ones, in its natural order; a group with no
   entry keeps lessons first, doors after. */
export const PATHWAY_ORDER = {
  foundation: ["scale", "play-songs", "interval", "play-scales", "play-chords-major", "play-chords-minor"],
};

export const PATHWAY = [
  {
    id: "scale", icon: "🎼", title: { th: "สเกล (Scale)", en: "Scale", zh: "音阶 (Scale)" }, subtitle: { th: "บันไดเสียง — รากฐานของทุกอย่าง", en: "The foundation of everything", zh: "一切的基础" },
    level: 1, color: "#d97757", group: "foundation",
    demo: ["C4","D4","E4","F4","G4","A4","B4","C5"], demoMode: "scale", demoFingers: [1,2,3,1,2,3,4,5],
    learn: {
      th: "ช่วยสอนเรื่อง 'สเกล (Scale)' บนเปียโนแบบละเอียดให้หน่อยครับ อธิบาย: (1) สเกลคืออะไร (2) โครงสร้างและสูตรระยะห่าง W-W-H-W-W-W-H (3) โน้ตทุกตัวในคีย์นี้ (4) นิ้วที่ใช้ทั้งขาขึ้นและขาลง (5) เทคนิคการสอดนิ้วโป้ง (thumb under) (6) ข้อควรระวังและเคล็ดลับการฝึก ตอบเป็นภาษาไทย ระบุชื่อโน้ตทุกตัวเช่น C4 D4 E4 และยกตัวอย่างเพลงที่ใช้สเกลนี้",
      en: "Teach me 'Scales' on piano in detail: (1) what a scale is (2) structure and W-W-H-W-W-W-H formula (3) all notes in this key (4) fingering for both ascending and descending (5) thumb-under technique (6) practice tips and common mistakes. List all note names like C4 D4 E4 and give example songs using this scale.",
      zh: "详细教我钢琴'音阶'：(1)什么是音阶 (2)结构和 W-W-H-W-W-W-H 公式 (3)此调的所有音符 (4)上行和下行的指法 (5)拇指穿越技巧 (6)练习技巧和常见错误。列出所有音名如 C4 D4 E4，并举例使用此音阶的歌曲。"
    },
    /* Written in C and transposed to the chosen key at lesson time. The three
       minor forms differ only in degrees 6 and 7 — that contrast is the lesson,
       so they are separate options rather than one "minor" that silently picks one.
       Melodic minor carries the descent as well (C5 down to C4) because the
       ascending-raised / descending-natural pair IS the scale; showing only the
       way up would teach half of it. */
    scaleType: "major",
    types: [
      { id: "major", scaleType: "major", label: { th: "เมเจอร์", en: "Major", zh: "大调" }, symbol: "M",
        demo: ["C4","D4","E4","F4","G4","A4","B4","C5"], demoFingers: [1,2,3,1,2,3,4,5] },
      { id: "natural_minor", scaleType: "natural_minor", label: { th: "ไมเนอร์ (Natural)", en: "Minor · Natural", zh: "自然小调" }, symbol: "m",
        demo: ["C4","D4","Eb4","F4","G4","Ab4","Bb4","C5"], demoFingers: [1,2,3,1,2,3,4,5] },
      { id: "harmonic_minor", scaleType: "harmonic_minor", label: { th: "ไมเนอร์ (Harmonic)", en: "Minor · Harmonic", zh: "和声小调" }, symbol: "m♮7",
        demo: ["C4","D4","Eb4","F4","G4","Ab4","B4","C5"], demoFingers: [1,2,3,1,2,3,4,5] },
      { id: "melodic_minor", scaleType: "melodic_minor", label: { th: "ไมเนอร์ (Melodic)", en: "Minor · Melodic", zh: "旋律小调" }, symbol: "m♮6♮7",
        demo: ["C4","D4","Eb4","F4","G4","A4","B4","C5","Bb4","Ab4","G4","F4","Eb4","D4","C4"],
        demoFingers: [1,2,3,1,2,3,4,5,4,3,2,1,3,2,1] },
    ],
    typesInfo: {
      th: `🎼 สเกล 4 แบบที่ต้องรู้ (ตัวอย่างคีย์ C)

1️⃣ เมเจอร์ (Major) — W-W-H-W-W-W-H
C D E F G A B C · สดใส มั่นคง

2️⃣ ไมเนอร์ ธรรมชาติ (Natural Minor) — W-H-W-W-H-W-W
C D E♭ F G A♭ B♭ C · เศร้า นุ่ม (ใช้ตัวโน้ตตาม key signature ตรง ๆ ไม่มีการยก)

3️⃣ ไมเนอร์ ฮาร์โมนิก (Harmonic Minor) — ยกขั้นที่ 7 ขึ้นครึ่งเสียง
C D E♭ F G A♭ B C · ได้ leading note จริง (B→C) คอร์ด V กลายเป็นเมเจอร์
ช่องว่าง A♭→B เป็น augmented 2nd (สามครึ่งเสียง) — นั่นคือกลิ่นอายแบบตะวันออกกลางที่ได้ยิน

4️⃣ ไมเนอร์ เมโลดิก (Melodic Minor) — ขาขึ้นยกขั้นที่ 6 และ 7
ขึ้น: C D E♭ F G A B C
ลง: C B♭ A♭ G F E♭ D C (กลับเป็น natural minor)
เหตุผล: ยก 6 ด้วยเพื่อลบช่องว่าง augmented 2nd ทำให้ทำนองขาขึ้นลื่นไหล พอขาลงไม่ต้องวิ่งเข้าหาโทนิกแล้วจึงคืนค่าเดิม

💡 ทั้งสามแบบของไมเนอร์ต่างกันแค่ขั้นที่ 6 กับ 7 เท่านั้น ขั้นที่ 1-5 เหมือนกันหมด`,
      en: `🎼 The four scales to know (shown in C)

1️⃣ Major — W-W-H-W-W-W-H
C D E F G A B C · bright and settled

2️⃣ Natural minor — W-H-W-W-H-W-W
C D E♭ F G A♭ B♭ C · dark and soft; exactly the key signature, nothing raised

3️⃣ Harmonic minor — raise the 7th a semitone
C D E♭ F G A♭ B C · now there is a real leading note (B→C) and the V chord turns major.
The gap A♭→B is an augmented 2nd (three semitones) — that leap is the sound people call "Middle Eastern".

4️⃣ Melodic minor — raise the 6th AND 7th going up
Up: C D E♭ F G A B C
Down: C B♭ A♭ G F E♭ D C (reverts to natural minor)
Why: raising the 6th removes that augmented 2nd so the line climbs smoothly; coming down there is no tonic to lean into, so the notes go back.

💡 All three minors share degrees 1-5. Only the 6th and 7th ever change.`,
      zh: `🎼 必须掌握的四种音阶（以 C 为例）

1️⃣ 大调 (Major) — W-W-H-W-W-W-H
C D E F G A B C · 明亮、稳定

2️⃣ 自然小调 (Natural Minor) — W-H-W-W-H-W-W
C D E♭ F G A♭ B♭ C · 忧郁柔和；完全按调号，不升任何音

3️⃣ 和声小调 (Harmonic Minor) — 第7级升半音
C D E♭ F G A♭ B C · 有了真正的导音 (B→C)，V 级和弦变为大三和弦。
A♭→B 是增二度（三个半音）——这就是所谓"中东风味"的来源。

4️⃣ 旋律小调 (Melodic Minor) — 上行同时升第6、第7级
上行：C D E♭ F G A B C
下行：C B♭ A♭ G F E♭ D C（还原为自然小调）
原因：升第6级消除了增二度，上行更流畅；下行不需要趋向主音，所以还原。

💡 三种小调的第1-5级完全相同，只有第6、7级在变。`
    },
  },
  {
    id: "interval", icon: "📏", title: { th: "ขั้นคู่ (Interval)", en: "Interval", zh: "音程 (Interval)" }, subtitle: { th: "ระยะห่างระหว่างโน้ต 2 ตัว", en: "Distance between two notes", zh: "两个音之间的距离" },
    level: 2, color: "#d97757", group: "foundation",
    demo: ["C4","E4"], demoMode: "chord",
    learn: {
      th: "ช่วยสอนเรื่อง 'ขั้นคู่ (Interval)' บนเปียโนให้หน่อยครับ อธิบายว่าขั้นคู่คืออะไร ขั้นคู่หลักที่ต้องรู้ (3rd, 5th, octave) ความแตกต่างของ Major 3rd กับ Minor 3rd และ Perfect 5th ตอบภาษาไทยและระบุชื่อโน้ต",
      en: "Please teach me about 'Intervals' on piano. Explain what an interval is, the key intervals (3rd, 5th, octave), the difference between Major 3rd and Minor 3rd, and Perfect 5th. List note names.",
      zh: "请教我钢琴上的'音程(Interval)'。解释音程是什么、关键音程(3度、5度、八度)、大三度与小三度的区别，以及纯五度。列出音名。"
    },
    types: [
      { id: "m2", label: { th: "ไมเนอร์ 2",    en: "Minor 2nd",   zh: "小二度" }, symbol: "m2", degrees: [[1,0],[2,1]], demo: ["C4","C#4"], demoFingers: [1,2] },
      { id: "M2", label: { th: "เมเจอร์ 2",    en: "Major 2nd",   zh: "大二度" }, symbol: "M2", degrees: [[1,0],[2,2]], demo: ["C4","D4"],  demoFingers: [1,2] },
      { id: "m3", label: { th: "ไมเนอร์ 3",    en: "Minor 3rd",   zh: "小三度" }, symbol: "m3", degrees: [[1,0],[3,3]], demo: ["C4","D#4"], demoFingers: [1,3] },
      { id: "M3", label: { th: "เมเจอร์ 3",    en: "Major 3rd",   zh: "大三度" }, symbol: "M3", degrees: [[1,0],[3,4]], demo: ["C4","E4"],  demoFingers: [1,3] },
      { id: "P4", label: { th: "เพอร์เฟกต์ 4", en: "Perfect 4th", zh: "纯四度" }, symbol: "P4", degrees: [[1,0],[4,5]], demo: ["C4","F4"],  demoFingers: [1,4] },
      { id: "TT", label: { th: "ไทรโทน",       en: "Tritone",     zh: "三全音" }, symbol: "TT", degrees: [[1,0],[4,6]], demo: ["C4","F#4"], demoFingers: [1,4] },
      { id: "P5", label: { th: "เพอร์เฟกต์ 5", en: "Perfect 5th", zh: "纯五度" }, symbol: "P5", degrees: [[1,0],[5,7]], demo: ["C4","G4"],  demoFingers: [1,5] },
      { id: "m6", label: { th: "ไมเนอร์ 6",    en: "Minor 6th",   zh: "小六度" }, symbol: "m6", degrees: [[1,0],[6,8]], demo: ["C4","G#4"], demoFingers: [1,5] },
      { id: "M6", label: { th: "เมเจอร์ 6",    en: "Major 6th",   zh: "大六度" }, symbol: "M6", degrees: [[1,0],[6,9]], demo: ["C4","A4"],  demoFingers: [1,5] },
      { id: "m7", label: { th: "ไมเนอร์ 7",    en: "Minor 7th",   zh: "小七度" }, symbol: "m7", degrees: [[1,0],[7,10]], demo: ["C4","A#4"], demoFingers: [1,5] },
      { id: "M7", label: { th: "เมเจอร์ 7",    en: "Major 7th",   zh: "大七度" }, symbol: "M7", degrees: [[1,0],[7,11]], demo: ["C4","B4"],  demoFingers: [1,5] },
      { id: "P8", label: { th: "ออกเทฟ",       en: "Octave",      zh: "八度"   }, symbol: "P8", degrees: [[1,0],[8,12]], demo: ["C4","C5"],  demoFingers: [1,5] },
    ],
  },
  {
    id: "triad", icon: "🔺", title: { th: "ไทรแอด (Triad)", en: "Triad", zh: "三和弦 (Triad)" }, subtitle: { th: "คอร์ด 3 เสียง — อิฐก้อนแรก", en: "3-note chord — the first building block", zh: "三音和弦 — 第一块基石" },
    level: 3, color: "#d97757", group: "chords",
    demo: ["C4","E4","G4"], demoMode: "chord", demoFingers: [1,3,5],
    learn: {
      th: "ช่วยสอนเรื่อง 'ไทรแอด (Triad)' บนเปียโนให้หน่อยครับ อธิบายว่าไทรแอดคืออะไร ประกอบด้วย Root, 3rd, 5th ความแตกต่างของ Major/Minor/Diminished/Augmented triad และตัวอย่างคอร์ด progression ยอดฮิต ตอบภาษาไทยและระบุชื่อโน้ต",
      en: "Please teach me about 'Triads' on piano. Explain Root, 3rd, 5th, the difference between Major/Minor/Diminished/Augmented, and a popular chord progression. List note names.",
      zh: "请教我钢琴上的'三和弦(Triad)'。解释根音、三度、五度，大/小/减/增三和弦的区别，以及流行的和弦进行。列出音名。"
    },
    types: [
      { id: "major", label: { th: "เมเจอร์", en: "Major",      zh: "大三" }, symbol: "Δ",  degrees: [[1,0],[3,4],[5,7]], demo: ["C4","E4","G4"],   demoFingers: [1,3,5] },
      { id: "minor", label: { th: "ไมเนอร์", en: "Minor",      zh: "小三" }, symbol: "m",  degrees: [[1,0],[3,3],[5,7]], demo: ["C4","D#4","G4"],  demoFingers: [1,3,5] },
      { id: "dim",   label: { th: "ดิมินิช", en: "Diminished", zh: "减三" }, symbol: "°",  degrees: [[1,0],[3,3],[5,6]], demo: ["C4","D#4","F#4"], demoFingers: [1,3,5] },
      { id: "aug",   label: { th: "ออกเมนต์", en: "Augmented", zh: "增三" }, symbol: "+",  degrees: [[1,0],[3,4],[5,8]], demo: ["C4","E4","G#4"],  demoFingers: [1,3,5] },
    ],
    typesInfo: {
      th: `🔺 4 ชนิดของ Triad (ตัวอย่างคีย์ C)

1️⃣ เมเจอร์ (Major) — สูตร 1-3-5
C–E–G · เสียงสดใส มั่นคง

2️⃣ ไมเนอร์ (Minor) — 1-♭3-5
C–E♭–G · เสียงเศร้า นุ่มลึก

3️⃣ ดิมินิช (Diminished) — 1-♭3-♭5
C–E♭–G♭ · เสียงตึง อึดอัด

4️⃣ ออกเมนต์ (Augmented) — 1-3-♯5
C–E–G♯ · เสียงแปลก ลึกลับ

💡 ต่างกันแค่โน้ตตัวที่ 3 และ 5 เท่านั้น!`,
      en: `🔺 The 4 types of Triad (example in C)

1️⃣ Major — formula 1-3-5
C–E–G · bright, stable

2️⃣ Minor — 1-♭3-5
C–E♭–G · sad, soft

3️⃣ Diminished — 1-♭3-♭5
C–E♭–G♭ · tense, uneasy

4️⃣ Augmented — 1-3-♯5
C–E–G♯ · strange, mysterious

💡 Only the 3rd and 5th change between them!`,
      zh: `🔺 三和弦的4种类型（以C为例）

1️⃣ 大三和弦 (Major) — 公式 1-3-5
C–E–G · 明亮、稳定

2️⃣ 小三和弦 (Minor) — 1-♭3-5
C–E♭–G · 忧伤、柔和

3️⃣ 减三和弦 (Diminished) — 1-♭3-♭5
C–E♭–G♭ · 紧张、不安

4️⃣ 增三和弦 (Augmented) — 1-3-♯5
C–E–G♯ · 奇异、神秘

💡 区别只在第3音和第5音！`,
    },
  },
  {
    id: "seventh", icon: "7️⃣", title: { th: "เซเวนท์คอร์ด (7th Chord)", en: "7th Chord", zh: "七和弦 (7th Chord)" }, subtitle: { th: "เพิ่มมิติด้วยโน้ตตัวที่ 4", en: "Add depth with a 4th note", zh: "用第四个音增添层次" },
    level: 4, color: "#d97757", group: "chords",
    demo: ["C4","E4","G4","B4"], demoMode: "chord", demoFingers: [1,2,3,5],
    learn: {
      th: "ช่วยสอนเรื่อง 'เซเวนท์คอร์ด (7th Chord)' บนเปียโนให้หน่อยครับ อธิบาย maj7, dominant 7, min7 ความแตกต่างของอารมณ์แต่ละแบบ และการใช้ในเพลง Jazz/Soul/Funk ตอบภาษาไทยและระบุชื่อโน้ต เช่น Cmaj7 = C4 E4 G4 B4",
      en: "Please teach me about '7th Chords' on piano. Explain maj7, dominant 7, min7, their emotional differences, and usage in Jazz/Soul/Funk. List note names e.g. Cmaj7 = C4 E4 G4 B4.",
      zh: "请教我钢琴上的'七和弦(7th Chord)'。解释大七、属七、小七和弦，各自的情感差异，以及在爵士/灵魂/放克中的运用。列出音名如 Cmaj7 = C4 E4 G4 B4。"
    },
    types: [
      { id: "maj7",    label: { th: "เมเจอร์ 7",          en: "Major 7",       zh: "大七"   }, symbol: "maj7", degrees: [[1,0],[3,4],[5,7],[7,11]], demo: ["C4","E4","G4","B4"],    demoFingers: [1,2,3,5] },
      { id: "dom7",    label: { th: "โดมินันต์ 7",         en: "Dominant 7",    zh: "属七"   }, symbol: "7",    degrees: [[1,0],[3,4],[5,7],[7,10]], demo: ["C4","E4","G4","A#4"],   demoFingers: [1,2,3,5] },
      { id: "min7",    label: { th: "ไมเนอร์ 7",           en: "Minor 7",       zh: "小七"   }, symbol: "m7",   degrees: [[1,0],[3,3],[5,7],[7,10]], demo: ["C4","D#4","G4","A#4"],  demoFingers: [1,2,3,5] },
      { id: "minmaj7", label: { th: "ไมเนอร์-เมเจอร์ 7",  en: "Minor-Major 7", zh: "小大七" }, symbol: "mΔ7", degrees: [[1,0],[3,3],[5,7],[7,11]], demo: ["C4","D#4","G4","B4"],   demoFingers: [1,2,3,5] },
      { id: "halfdim", label: { th: "ฮาล์ฟดิมินิช",       en: "Half-Dim",      zh: "半减七" }, symbol: "ø7",  degrees: [[1,0],[3,3],[5,6],[7,10]], demo: ["C4","D#4","F#4","A#4"], demoFingers: [1,2,3,5] },
      { id: "dim7",    label: { th: "ดิมินิช 7",           en: "Diminished 7",  zh: "减七"   }, symbol: "°7",  degrees: [[1,0],[3,3],[5,6],[7,9]], demo: ["C4","D#4","F#4","A4"],  demoFingers: [1,2,3,5] },
      { id: "aug7",    label: { th: "ออกเมนต์ 7",          en: "Augmented 7",   zh: "增七"   }, symbol: "+7",  degrees: [[1,0],[3,4],[5,8],[7,10]], demo: ["C4","E4","G#4","A#4"],  demoFingers: [1,2,3,5] },
      { id: "augmaj7", label: { th: "ออกเมนต์-เมเจอร์ 7", en: "Aug-Major 7",  zh: "增大七" }, symbol: "+Δ7", degrees: [[1,0],[3,4],[5,8],[7,11]], demo: ["C4","E4","G#4","B4"],   demoFingers: [1,2,3,5] },
    ],
    typesInfo: {
      th: `7️⃣ 8 ชนิดของ 7th Chord (ตัวอย่างคีย์ C)

1️⃣ Major 7 (maj7) — 1-3-5-7
C–E–G–B · หรูหรา นุ่มนวล

2️⃣ Dominant 7 (7) — 1-3-5-♭7
C–E–G–B♭ · อยากเคลื่อนต่อ (บลูส์/แจ๊ส)

3️⃣ Minor 7 (m7) — 1-♭3-5-♭7
C–E♭–G–B♭ · นุ่ม เท่

4️⃣ Minor-Major 7 (mMaj7) — 1-♭3-5-7
C–E♭–G–B · ลึกลับ (สไตล์เจมส์ บอนด์)

5️⃣ Half-Diminished (m7♭5) — 1-♭3-♭5-♭7
C–E♭–G♭–B♭ · หม่นเศร้า

6️⃣ Diminished 7 (dim7) — 1-♭3-♭5-♭♭7
C–E♭–G♭–B𝄫 · ตึงสุด ใช้เชื่อมคอร์ด

7️⃣ Augmented 7 (7♯5) — 1-3-♯5-♭7
C–E–G♯–B♭ · โดมินันต์แปลกๆ

8️⃣ Aug-Major 7 (maj7♯5) — 1-3-♯5-7
C–E–G♯–B · ฝันลอย ล้ำๆ

💡 เกิดจากการผสม 3rd, 5th, 7th แบบต่างๆ`,
      en: `7️⃣ The 8 types of 7th Chord (example in C)

1️⃣ Major 7 (maj7) — 1-3-5-7
C–E–G–B · lush, smooth

2️⃣ Dominant 7 (7) — 1-3-5-♭7
C–E–G–B♭ · wants to resolve (blues/jazz)

3️⃣ Minor 7 (m7) — 1-♭3-5-♭7
C–E♭–G–B♭ · soft, cool

4️⃣ Minor-Major 7 (mMaj7) — 1-♭3-5-7
C–E♭–G–B · mysterious (James Bond)

5️⃣ Half-Diminished (m7♭5) — 1-♭3-♭5-♭7
C–E♭–G♭–B♭ · melancholy

6️⃣ Diminished 7 (dim7) — 1-♭3-♭5-♭♭7
C–E♭–G♭–B𝄫 · most tense, a connector

7️⃣ Augmented 7 (7♯5) — 1-3-♯5-♭7
C–E–G♯–B♭ · an edgy dominant

8️⃣ Aug-Major 7 (maj7♯5) — 1-3-♯5-7
C–E–G♯–B · dreamy, floating

💡 Built by mixing the 3rd, 5th and 7th.`,
      zh: `7️⃣ 七和弦的8种类型（以C为例）

1️⃣ 大七 (maj7) — 1-3-5-7
C–E–G–B · 华丽、柔顺

2️⃣ 属七 (7) — 1-3-5-♭7
C–E–G–B♭ · 渴望解决（蓝调/爵士）

3️⃣ 小七 (m7) — 1-♭3-5-♭7
C–E♭–G–B♭ · 柔和、酷

4️⃣ 小大七 (mMaj7) — 1-♭3-5-7
C–E♭–G–B · 神秘（007风格）

5️⃣ 半减七 (m7♭5) — 1-♭3-♭5-♭7
C–E♭–G♭–B♭ · 忧郁

6️⃣ 减七 (dim7) — 1-♭3-♭5-♭♭7
C–E♭–G♭–B𝄫 · 最紧张，用于连接

7️⃣ 增七 (7♯5) — 1-3-♯5-♭7
C–E–G♯–B♭ · 另类属和弦

8️⃣ 增大七 (maj7♯5) — 1-3-♯5-7
C–E–G♯–B · 梦幻、飘渺

💡 由不同的三度、五度、七度组合而成。`,
    },
  },
  {
    id: "progression", icon: "🧭", title: { th: "ทางคอร์ด (Progression)", en: "Chord Progression", zh: "和弦进行 (Progression)" }, subtitle: { th: "ลำดับคอร์ดยอดฮิต I vi ii V — เลือกทางคอร์ดแล้วไล่คีย์", en: "Hit progressions in Roman numerals — pick one, then drill the key", zh: "热门级数进行 I vi ii V — 先选进行，再练调" },
    level: 5, color: "#d97757", group: "chords",
    demo: ["C4","E4","G4","A4","C5","E5","D4","F4","A4","G4","B4","D5"], demoMode: "prog", demoFingers: [1,2,3,1,3,5,1,2,4,1,2,4],
    learn: {
      th: "ช่วยสอนเรื่อง 'ทางคอร์ด (Chord Progression)' บนเปียโนให้หน่อยครับ อธิบายว่าการเล่นคอร์ดต่อเนื่อง I vi ii V คืออะไร เหตุใดจึงเป็นทางคอร์ดยอดนิยมที่สุดในป๊อป (ดีกรีของสเกล, บทบาท Tonic/Subdominant/Dominant, การ resolve V→I) พร้อมตัวอย่างเพลงดังที่ใช้ และเปรียบเทียบกับ I V vi IV และ ii V I ตอบภาษาไทยและระบุชื่อคอร์ดทุกตัว",
      en: "Please teach me about 'Chord Progressions' on piano. Explain what playing I vi ii V means, why it is pop's most popular progression (scale degrees, Tonic/Subdominant/Dominant roles, V→I resolution), give famous song examples, and compare with I V vi IV and ii V I. Name every chord.",
      zh: "请教我钢琴上的'和弦进行(Chord Progression)'。解释 I vi ii V 是什么，为什么它是流行乐最常用的进行（音阶级、主/下属/属功能、V→I 解决），举例名曲，并对比 I V vi IV 和 ii V I。列出每个和弦名。"
    },
    types: [
      { id: "p1645", label: { th: "คลาสสิกป๊อป", en: "Classic Pop", zh: "经典流行" }, symbol: "I vi ii V", romans: ["I","vi","ii","V"], demo: ["C4","E4","G4","A4","C5","E5","D4","F4","A4","G4","B4","D5"], demoFingers: [1,2,3,1,3,5,1,2,4,1,2,4] },
      { id: "p1564", label: { th: "เพลงฮิต 4 คอร์ด", en: "4-Chord Hit", zh: "四和弦金曲" }, symbol: "I V vi IV", romans: ["I","V","vi","IV"], demo: ["C4","E4","G4","G4","B4","D5","A4","C5","E5","F4","A4","C5"], demoFingers: [1,2,3,1,2,4,1,3,5,1,3,5] },
      { id: "p251",  label: { th: "เพลงแจ๊ส", en: "Jazz Turn", zh: "爵士进行" }, symbol: "ii V I",  romans: ["ii","V","I"], demo: ["D4","F4","A4","G4","B4","D5","C4","E4","G4"], demoFingers: [1,2,4,1,2,4,1,3,5] },
      { id: "p6415", label: { th: "เศร้า 4 คอร์ด", en: "Sad 4-Chord", zh: "忧伤四和弦" }, symbol: "vi IV I V", romans: ["vi","IV","I","V"], demo: ["A4","C5","E5","F4","A4","C5","C4","E4","G4","G4","B4","D5"], demoFingers: [1,3,5,1,3,5,1,2,3,1,2,4] },
    ],
    typesInfo: {
      th: `🧭 4 ทางคอร์ดยอดฮิต (ตัวเลข = ดีกรีของสเกล)

1️⃣ I vi ii V — คลาสสิกป๊อป 50s ถึงวันนี้
C · Am · Dm · G — จบสวยด้วย V→I

2️⃣ I V vi IV — 4 คอร์ดเพลงฮิตทั่วโลก
C · G · Am · F — สดใส มีพลัง

3️⃣ ii V I — หัวใจของแจ๊ส
Dm · G · C — การไหลของเสียงที่ลื่นที่สุด

4️⃣ vi IV I V — โทนเศร้า ลึกซึ้ง
Am · F · C · G — เริ่มที่ relative minor

💡 ตัวเลขโรมันคือ "สูตรสากล" — รู้สูตรเดียว เล่นได้ทุกคีย์ 12 คีย์!`,
      en: `🧭 The 4 hit progressions (numerals = scale degrees)

1️⃣ I vi ii V — classic pop, 1950s to today
C · Am · Dm · G — resolves beautifully V→I

2️⃣ I V vi IV — the global 4-chord hit
C · G · Am · F — bright, powerful

3️⃣ ii V I — the heart of jazz
Dm · G · C — the smoothest pull in music

4️⃣ vi IV I V — melancholy flip
Am · F · C · G — starts on the relative minor

💡 Roman numerals are the universal formula — learn one shape, play all 12 keys!`,
      zh: `🧭 4 种热门进行（数字 = 音阶级）

1️⃣ I vi ii V — 经典流行，从50年代至今
C · Am · Dm · G — V→I 完美解决

2️⃣ I V vi IV — 全球四和弦金曲
C · G · Am · F — 明亮有力

3️⃣ ii V I — 爵士乐的核心
Dm · G · C — 最流畅的和声引力

4️⃣ vi IV I V — 忧伤翻转
Am · F · C · G — 从关系小调开始

💡 罗马数字是通用公式 — 学会一个形状，12个调都能弹！`,
    },
  },
  {
    id: "tension", icon: "⚡", title: { th: "เทนชั่น (Tension)", en: "Tension", zh: "张力音 (Tension)" }, subtitle: { th: "โน้ตสีสัน — โน้ตตัวที่ 9", en: "Color notes — the 9th", zh: "色彩音 — 九音" },
    level: 6, color: "#d97757", group: "advanced",
    demo: ["C4","E4","G4","B4","D5"], demoMode: "chord",
    learn: {
      th: "ช่วยสอนเรื่อง 'เทนชั่น (Tension)' บนเปียโนให้หน่อยครับ อธิบายว่า tension คืออะไร โน้ต 9th, 11th, 13th การสร้าง extended chord และการ resolve ตอบภาษาไทยและระบุชื่อโน้ต เช่น Cmaj9 = C4 E4 G4 B4 D5",
      en: "Please teach me about 'Tension' on piano. Explain 9th, 11th, 13th notes, building extended chords, and resolution. List note names e.g. Cmaj9 = C4 E4 G4 B4 D5.",
      zh: "请教我钢琴上的'张力音(Tension)'。解释9度、11度、13度音符，构建扩展和弦，以及解决。列出音名如 Cmaj9 = C4 E4 G4 B4 D5。"
    },
    /* The ten 9th-family voicings, written in C and transposed into whichever
       of the 12 keys the learner picks. No demoFingers on purpose: every one
       of these spans a major 9th (C4-D5) and the workable fingering depends on
       hand size and voicing — a blank is honest where 1-2-3-4-5 would not be.
       `degrees` spells each one through spellFromRoot like the 7th chords: the
       9th is [9, 14] — the letter of the 2nd, a major 9th above the root — so
       F♯maj9 prints F♯ A♯ C♯ E♯ G♯ and C°9 prints C E♭ G♭ B𝄫 D (the sound stays
       the transposed demo). The 11th and 13th are not taught here (yet).
       `resolve` (demo only, written in C and transposed like `demo`): the
       chord(s) a LEANING type goes to, sounded and lit right after the demo so
       it ends resolved (docs/music-and-emotion-principles.md: anticipation,
       then resolution). It is what the lesson's "Where it goes" line names
       (i18n.ts TENSION_FEEL `goes`); the resting types (maj9, m9, 6/9, m6/9)
       have none. Practice still asks for the five chord tones only. */
    types: [
      { id: "maj9",     label: { th: "เมเจอร์ 9",            en: "Major 9",         zh: "大九"   }, symbol: "Δ9",     degrees: [[1,0],[3,4],[5,7],[7,11],[9,14]], demo: ["C4","E4","G4","B4","D5"]    },
      { id: "dom9",     label: { th: "โดมินันต์ 9",           en: "Dominant 9",      zh: "属九"   }, symbol: "9",     degrees: [[1,0],[3,4],[5,7],[7,10],[9,14]], resolve: [["F4","A4","C5"]], demo: ["C4","E4","G4","A#4","D5"]   },
      { id: "min9",     label: { th: "ไมเนอร์ 9",             en: "Minor 9",         zh: "小九"   }, symbol: "m9",    degrees: [[1,0],[3,3],[5,7],[7,10],[9,14]], demo: ["C4","D#4","G4","A#4","D5"]  },
      { id: "m7b5add9", label: { th: "ไมเนอร์ 7♭5 (9)",       en: "Minor 7♭5 (9)",   zh: "半减九" }, symbol: "ø9",    degrees: [[1,0],[3,3],[5,6],[7,10],[9,14]], resolve: [["F4","A4","C5","D#5"],["A#4","C#5","F5"]], demo: ["C4","D#4","F#4","A#4","D5"] },
      { id: "ninesus4", label: { th: "ไนน์ ซัส 4",            en: "9 sus4",          zh: "九挂四" }, symbol: "9sus4", degrees: [[1,0],[4,5],[5,7],[7,10],[9,14]], resolve: [["C4","E4","G4","A#4","D5"],["F4","A4","C5"]], demo: ["C4","F4","G4","A#4","D5"]   },
      { id: "dim9",     label: { th: "ดิมินิช 9",             en: "Diminished 9",    zh: "减九"   }, symbol: "°9",    degrees: [[1,0],[3,3],[5,6],[7,9],[9,14]], resolve: [["C#4","F4","G#4","C#5"]], demo: ["C4","D#4","F#4","A4","D5"]  },
      { id: "six9",     label: { th: "เมเจอร์ 6/9",           en: "Major 6/9",       zh: "六九"   }, symbol: "6/9",   degrees: [[1,0],[3,4],[5,7],[6,9],[9,14]], demo: ["C4","E4","G4","A4","D5"]    },
      { id: "min69",    label: { th: "ไมเนอร์ 6/9",           en: "Minor 6/9",       zh: "小六九" }, symbol: "m6/9",  degrees: [[1,0],[3,3],[5,7],[6,9],[9,14]], demo: ["C4","D#4","G4","A4","D5"]   },
      { id: "aug9",     label: { th: "ออกเมนต์ 7 (9)",        en: "Augmented 7 (9)", zh: "增九"   }, symbol: "+9",    degrees: [[1,0],[3,4],[5,8],[7,10],[9,14]], resolve: [["F4","A4","C5"]], demo: ["C4","E4","G#4","A#4","D5"]  },
      { id: "minmaj9",  label: { th: "ไมเนอร์-เมเจอร์ 9",    en: "Minor-Major 9",   zh: "小大九" }, symbol: "mΔ9",   degrees: [[1,0],[3,3],[5,7],[7,11],[9,14]], resolve: [["C4","D#4","G4","A4","D5"]], demo: ["C4","D#4","G4","B4","D5"]   },
    ],
    typesInfo: {
      th: `⚡ 10 ชนิดของคอร์ดเทนชั่นตระกูล 9 (ตัวอย่างคีย์ C)

1️⃣ Major 9 (Δ9) — 1-3-5-7-9
C–E–G–B–D · หรูหรา ลอย สว่าง

2️⃣ Dominant 9 (9) — 1-3-5-♭7-9
C–E–G–B♭–D · ฟังก์ บลูส์ อยากเคลื่อนต่อ

3️⃣ Minor 9 (m9) — 1-♭3-5-♭7-9
C–E♭–G–B♭–D · นุ่ม เท่ ละมุน

4️⃣ Minor 7♭5 (9) (ø9) — 1-♭3-♭5-♭7-9
C–E♭–G♭–B♭–D · ตึง เศร้า คอร์ด ii ของ ii–V ไมเนอร์

5️⃣ 9 sus4 (9sus4) — 1-4-5-♭7-9
C–F–G–B♭–D · ค้างคา ยังไม่ตัดสินใจ

6️⃣ Diminished 9 (°9) — 1-♭3-♭5-♭♭7-9
C–E♭–G♭–B𝄫–D · มืด บีบ ใช้เป็นสะพาน

7️⃣ Major 6/9 (6/9) — 1-3-5-6-9
C–E–G–A–D · จบเพลงแบบอบอุ่น ไม่ตึง

8️⃣ Minor 6/9 (m6/9) — 1-♭3-5-6-9
C–E♭–G–A–D · ไมเนอร์ที่ไม่หม่น

9️⃣ Augmented 7 (9) (+9) — 1-3-♯5-♭7-9
C–E–G♯–B♭–D · แปลก ดันไปข้างหน้าแรง

🔟 Minor-Major 9 (mΔ9) — 1-♭3-5-7-9
C–E♭–G–B–D · ลึกลับ หนังสายลับ

💡 ทุกตัวมีโน้ต 9 (D) เหมือนกัน — ที่ต่างกันคือโน้ตตัวที่ 3, 5 และ 7!`,
      en: `⚡ The 10 tension chords of the 9th family (example in C)

1️⃣ Major 9 (Δ9) — 1-3-5-7-9
C–E–G–B–D · lush, floating, bright

2️⃣ Dominant 9 (9) — 1-3-5-♭7-9
C–E–G–B♭–D · funk and blues, wants to move

3️⃣ Minor 9 (m9) — 1-♭3-5-♭7-9
C–E♭–G–B♭–D · smooth, cool, velvety

4️⃣ Minor 7♭5 (9) (ø9) — 1-♭3-♭5-♭7-9
C–E♭–G♭–B♭–D · tense and sad, the ii of a minor ii–V

5️⃣ 9 sus4 (9sus4) — 1-4-5-♭7-9
C–F–G–B♭–D · suspended, undecided

6️⃣ Diminished 9 (°9) — 1-♭3-♭5-♭♭7-9
C–E♭–G♭–B𝄫–D · dark and squeezed, a passing bridge

7️⃣ Major 6/9 (6/9) — 1-3-5-6-9
C–E–G–A–D · a warm ending with no tension left

8️⃣ Minor 6/9 (m6/9) — 1-♭3-5-6-9
C–E♭–G–A–D · a minor that is not gloomy

9️⃣ Augmented 7 (9) (+9) — 1-3-♯5-♭7-9
C–E–G♯–B♭–D · strange, pushes hard forward

🔟 Minor-Major 9 (mΔ9) — 1-♭3-5-7-9
C–E♭–G–B–D · mysterious, spy-film

💡 Every one of them carries the 9 (D) — what changes is the 3rd, 5th and 7th!`,
      zh: `⚡ 九和弦家族的10种张力和弦（以C为例）

1️⃣ 大九和弦 (Δ9) — 1-3-5-7-9
C–E–G–B–D · 华丽、飘逸、明亮

2️⃣ 属九和弦 (9) — 1-3-5-♭7-9
C–E–G–B♭–D · 放克与蓝调，想要前进

3️⃣ 小九和弦 (m9) — 1-♭3-5-♭7-9
C–E♭–G–B♭–D · 柔和、时髦、丝滑

4️⃣ 半减九和弦 (ø9) — 1-♭3-♭5-♭7-9
C–E♭–G♭–B♭–D · 紧张忧伤，小调 ii–V 的 ii

5️⃣ 九挂四 (9sus4) — 1-4-5-♭7-9
C–F–G–B♭–D · 悬置、未决

6️⃣ 减九和弦 (°9) — 1-♭3-♭5-♭♭7-9
C–E♭–G♭–B𝄫–D · 阴暗紧缩，用作过渡

7️⃣ 大六九和弦 (6/9) — 1-3-5-6-9
C–E–G–A–D · 温暖的收尾，毫无张力

8️⃣ 小六九和弦 (m6/9) — 1-♭3-5-6-9
C–E♭–G–A–D · 不阴郁的小调

9️⃣ 增七九和弦 (+9) — 1-3-♯5-♭7-9
C–E–G♯–B♭–D · 奇异，强力推进

🔟 小大九和弦 (mΔ9) — 1-♭3-5-7-9
C–E♭–G–B–D · 神秘，谍战片风格

💡 它们都含有9音(D) — 变化的是3音、5音和7音！`,
    },
  },
  {
    id: "blockchord", icon: "🧱", title: { th: "บล็อกคอร์ดใต้ทำนอง", en: "Block Chords", zh: "块状和弦" }, subtitle: { th: "เล่นคอร์ดพร้อมเมโลดี้", en: "Block Chord Under the Melody", zh: "在旋律下弹奏块状和弦" },
    level: 7, color: "#d97757", group: "advanced",
    demo: ["C4","E4","G4"], demoMode: "chord",
    learn: {
      th: "ช่วยสอนเรื่อง 'Block Chord ใต้ทำนอง (Block Chord Under the Melody)' บนเปียโนให้หน่อยครับ อธิบายเทคนิคเล่นคอร์ดเต็มพร้อมโน้ตทำนองบนสุด สไตล์ George Shearing และการประยุกต์ใน solo piano ตอบภาษาไทยและระบุชื่อโน้ต",
      en: "Please teach me about 'Block Chords Under the Melody' on piano. Explain playing full chords with the melody on top, the George Shearing style, and solo piano application. List note names.",
      zh: "请教我钢琴上的'旋律下方的块状和弦(Block Chord)'。解释如何在旋律下方演奏完整和弦、George Shearing风格，以及独奏钢琴的应用。列出音名。"
    },
  },
  {
    id: "slashchord", icon: "➗", title: { th: "สแลชคอร์ด (Slash Chord)", en: "Slash Chord", zh: "斜杠和弦 (Slash Chord)" }, subtitle: { th: "คอร์ดที่มีเบสต่างจากราก", en: "A chord with a different bass note", zh: "低音不同于根音的和弦" },
    level: 8, color: "#ff5252", group: "advanced",
    demo: ["E4","G4","C5"], demoMode: "chord",
    learn: {
      th: "ช่วยสอนเรื่อง 'สแลชคอร์ด (Slash Chord)' บนเปียโนให้หน่อยครับ อธิบายว่า C/E คืออะไร การสร้าง bass line ที่เคลื่อนนุ่มนวล และการใช้ใน Gospel/Soul/Ballad ตอบภาษาไทยและระบุชื่อโน้ต",
      en: "Please teach me about 'Slash Chords' on piano. Explain what C/E means, creating smooth bass lines, and usage in Gospel/Soul/Ballad. List note names.",
      zh: "请教我钢琴上的'斜线和弦(Slash Chord)'。解释C/E是什么、创建流畅的低音线，以及在福音/灵魂/抒情中的运用。列出音名。"
    },
  },
  {
    id: "padchord", icon: "🌫️", title: { th: "แพดคอร์ด (Pad Chord)", en: "Pad Chord", zh: "铺底和弦 (Pad Chord)" }, subtitle: { th: "Harmony ขั้นสูง — เสียงพื้นหลังที่ลอย", en: "Advanced harmony — floating background", zh: "高级和声 — 漂浮的背景音" },
    level: 9, color: "#d97757", group: "advanced",
    demo: ["C4","G4","B4","D5","E5"], demoMode: "chord",
    learn: {
      th: "ช่วยสอนเรื่อง 'แพดคอร์ด (Pad Chord)' และ voicing ขั้นสูงบนเปียโนให้หน่อยครับ อธิบาย open voicing การกระจายโน้ตแบบ 4th/5th และการใช้ใน EDM/Ambient/Neo Soul เพื่อสร้างบรรยากาศล้ำๆ ตอบภาษาไทยและระบุชื่อโน้ต",
      en: "Please teach me about 'Pad Chords' and advanced voicing on piano. Explain open voicing, spreading notes in 4ths/5ths, and usage in EDM/Ambient/Neo Soul. List note names.",
      zh: "请教我钢琴上的'铺底和弦(Pad Chord)'和高级配置。解释开放配置、以4度/5度分散音符，以及在EDM/氛围/新灵魂乐中的运用。列出音名。"
    },
  },
  /* ───────── BENEFITS OF MUSIC — knowledge chapters (read, no key) ───────── */
  {
    id: "why-music", icon: "🌍", level: 10, color: "#d97757", group: "benefits",
    title: { th: "ประโยชน์ของดนตรี", en: "Why Music Matters", zh: "音乐的力量" },
    subtitle: { th: "ทำไมดนตรีถึงทรงพลัง", en: "The power of music", zh: "为何音乐如此重要" },
    content: {
      th: `🌍 ดนตรีไม่ใช่แค่ความบันเทิง แต่เป็นเครื่องมือที่ส่งผลต่อสมอง อารมณ์ เศรษฐกิจ และสังคม

🧠 ต่อสมองและอารมณ์
• กระตุ้นการหลั่งโดพามีน (สารแห่งความสุข) และลดฮอร์โมนความเครียด cortisol
• ช่วยความจำ สมาธิ และการเรียนรู้ — เด็กที่เล่นดนตรีมักมีพัฒนาการด้านภาษาและคณิตศาสตร์ดีขึ้น

🤝 ต่อสังคม
• สร้างความรู้สึกเป็นอันหนึ่งอันเดียวกัน ปลุกอารมณ์ร่วมของคนหมู่มาก
• เป็น "ภาษาสากล" ที่สื่อสารข้ามวัฒนธรรมและพรมแดน

ใน 5 บทถัดไป เราจะดูว่ามนุษย์ใช้ดนตรีจริงอย่างไรใน: ธุรกิจ 💼 · การทหาร 🎺 · ความเป็นชาติ 🇹🇭 · ชนชั้นสูง 👑 · และการบำบัดรักษา 💚`,
      en: `🌍 Music is not just entertainment — it shapes the brain, emotions, the economy and society.

🧠 Brain & emotion
• Triggers dopamine (the "feel-good" chemical) and lowers the stress hormone cortisol
• Boosts memory, focus and learning — kids who play music often gain language and math skills

🤝 Society
• Builds unity and stirs the shared emotion of large crowds
• A "universal language" that crosses cultures and borders

In the next 5 chapters we'll see how people really use music in: Business 💼 · the Military 🎺 · National identity 🇹🇭 · the Elite 👑 · and Healing 💚`,
      zh: `🌍 音乐不只是娱乐，它影响大脑、情绪、经济与社会。

🧠 大脑与情绪
• 促进多巴胺（快乐物质）分泌，降低压力激素皮质醇
• 提升记忆、专注与学习——学音乐的孩子常在语言和数学上更出色

🤝 社会
• 凝聚人心，激发群体共同的情感
• 是跨越文化与国界的"世界语言"

接下来5章，我们将看人类如何真正运用音乐：商业 💼 · 军事 🎺 · 国家认同 🇹🇭 · 精英阶层 👑 · 与疗愈 💚`,
    },
  },
  {
    id: "music-business", icon: "💼", level: 11, color: "#d97757", group: "benefits",
    title: { th: "ดนตรีกับธุรกิจ", en: "Music in Business", zh: "音乐与商业" },
    subtitle: { th: "เสียงที่ขายของได้", en: "Sound that sells", zh: "会卖货的声音" },
    content: {
      th: `💼 เสียงสร้างยอดขายและแบรนด์ได้จริง

🛒 เพลงในร้าน = ยอดขาย
งานวิจัยคลาสสิกของ Milliman (1982): เปิดเพลงจังหวะช้าในซูเปอร์มาร์เก็ต ทำให้ลูกค้าเดินช้าลง อยู่นานขึ้น ยอดขายเพิ่มถึง ~38% ในร้านอาหาร เพลงช้าทำให้ลูกค้านั่งนานและสั่งเครื่องดื่มมากขึ้น

🔔 Sonic Branding (โลโก้เสียง)
• Intel เสียง 4 โน้ต มูลค่าแบรนด์กว่า 200 ล้านดอลลาร์
• Mastercard สร้างเสียง 6 โน้ตที่ดังทุกครั้งที่จ่ายเงิน (2019)
• McDonald's "I'm Lovin' It" — แบรนด์ที่มี sonic logo จดจำได้สูงขึ้นถึง 8 เท่า

🌎 ระดับโลก: Coca-Cola, Apple, Spotify ใช้ดนตรีเป็นหัวใจการตลาด

🇹🇭 ไทย: วงร็อก "คาราบาว" ต่อยอดเป็นเครื่องดื่มชูกำลัง Carabao Daeng จนได้สปอนเซอร์ฟุตบอลอังกฤษ (Carabao Cup) — เปลี่ยนชื่อเสียงทางดนตรีเป็นแบรนด์ระดับโลก

🇨🇳 จีน: เพลงธีม "蜜雪冰城 (Mixue)" ปี 2021 (ดัดแปลงจาก Oh! Susanna) ไวรัลสุดขีด แฮชแท็กบน Douyin/TikTok ทะลุ 1.58 พันล้านครั้ง ดันแบรนด์ชานม-ไอศกรีมโตทั่วเอเชีย

💡 สรุป: เสียง → อารมณ์ → การตัดสินใจซื้อ`,
      en: `💼 Sound really drives sales and brand power.

🛒 In-store music = sales
The classic Milliman (1982) study: slow-tempo music in a supermarket made shoppers linger and lifted sales by ~38%. In restaurants, slow music keeps guests longer and they order more drinks.

🔔 Sonic branding (audio logos)
• Intel's 4-note tune is worth over $200 million in brand value
• Mastercard built a 6-note sound that plays on every payment (2019)
• McDonald's "I'm Lovin' It" — brands with a sonic logo are recalled up to 8× better

🌎 Global: Coca-Cola, Apple and Spotify put music at the heart of marketing.

🇹🇭 Thailand: rock band "Carabao" became the Carabao Daeng energy drink and now sponsors English football's Carabao Cup — turning musical fame into a global brand.

🇨🇳 China: the "Mixue" theme song (2021, adapted from Oh! Susanna) went viral with 1.58 billion plays under Douyin/TikTok hashtags, fueling the tea-and-ice-cream chain across Asia.

💡 Takeaway: sound → emotion → buying decision.`,
      zh: `💼 声音确实能带动销售与品牌力。

🛒 店内音乐 = 销售额
经典的 Milliman（1982）研究：超市播放慢节奏音乐让顾客停留更久，销售额提升约38%。餐厅里慢音乐让客人坐得更久、点更多饮品。

🔔 声音品牌（听觉标志）
• 英特尔的4音旋律品牌价值超2亿美元
• 万事达卡打造每次付款都会响起的6音之声（2019）
• 麦当劳"I'm Lovin' It"——拥有声音标志的品牌记忆度可高出8倍

🌎 全球：可口可乐、苹果、Spotify 都把音乐作为营销核心。

🇹🇭 泰国：摇滚乐队"Carabao（卡拉宝）"延伸成卡拉宝能量饮料，如今赞助英格兰联赛杯（Carabao Cup）——把音乐名气变成全球品牌。

🇨🇳 中国："蜜雪冰城"主题曲（2021，改编自《哦！苏珊娜》）爆红，抖音/TikTok 话题播放量超15.8亿次，推动这家茶饮冰淇淋品牌火遍亚洲。

💡 要点：声音 → 情绪 → 购买决定。`,
    },
  },
  {
    id: "music-military", icon: "🎺", level: 12, color: "#d97757", group: "benefits",
    title: { th: "ดนตรีในกองทัพ", en: "Music in the Military", zh: "军队中的音乐" },
    subtitle: { th: "สั่งการ ปลุกใจ ข่มขวัญ", en: "Command, morale, intimidation", zh: "指挥·士气·震慑" },
    content: {
      th: `🎺 กองทัพใช้ดนตรีมานานนับพันปี

📡 สื่อสารและสั่งการ
ในอดีต กลอง แตร และปี่ ใช้ส่งสัญญาณในสนามรบ เสียงเดินทางไกลและสั่งการทหารจำนวนมากให้เคลื่อนพร้อมกัน (เช่น แตรปลุก แตรโจมตี แตรถอย)

🥁 ขวัญและความสามัคคี
วงดุริยางค์ทหารและการ "นับจังหวะเดิน" (cadence) ทำให้หน่วยเดินพร้อมเพรียง ฮึกเหิม และรู้สึกเป็นหนึ่งเดียว

🎶 ปี่สก็อต (Bagpipes)
กรมทหารสก็อตเป่าปี่นำทัพเข้าสู้ สร้างขวัญฝ่ายตนและข่มขวัญศัตรู โดดเด่นมากในสงครามโลกครั้งที่ 1

🔊 สงครามจิตวิทยา
กองทัพยุคใหม่เคยเปิดเพลงเสียงดังกดดันศัตรู เช่น ปฏิบัติการกดดันนายพลโนรีเอกาที่ปานามา ปี 1989

💡 สรุป: ดนตรี = เครื่องมือบังคับบัญชา ขวัญกำลังใจ และจิตวิทยา`,
      en: `🎺 Armies have used music for thousands of years.

📡 Communication & command
Drums, bugles and fifes once carried orders across the battlefield — sound travels far and moves large numbers of troops together (wake-up, charge, retreat calls).

🥁 Morale & cohesion
Military bands and marching "cadence" calls keep units in step, fired up, and feeling as one.

🎶 Bagpipes
Scottish regiments piped their troops into battle to lift their own morale and unnerve the enemy — famously in World War I.

🔊 Psychological warfare
Modern armies have blasted loud music to pressure opponents — e.g. the operation against General Noriega in Panama, 1989.

💡 Takeaway: music = a tool of command, morale and psychology.`,
      zh: `🎺 军队使用音乐已有数千年。

📡 通信与指挥
古时鼓、号、笛在战场上传递命令——声音传得远，能让大批士兵同步行动（起床号、冲锋号、撤退号）。

🥁 士气与凝聚
军乐队和行进"口令节奏"(cadence) 让队伍步伐一致、斗志高昂、融为一体。

🎶 苏格兰风笛
苏格兰军团吹着风笛冲锋，既鼓舞己方又震慑敌人——一战中尤为著名。

🔊 心理战
现代军队曾用高音量音乐施压对手——例如1989年巴拿马针对诺列加将军的行动。

💡 要点：音乐 = 指挥、士气与心理的工具。`,
    },
  },
  {
    id: "music-nation", icon: "🇹🇭", level: 13, color: "#d97757", group: "benefits",
    title: { th: "ดนตรีกับความเป็นชาติ", en: "Music & National Identity", zh: "音乐与国家认同" },
    subtitle: { th: "เสียงที่หลอมรวมผู้คน", en: "Sound that unites a people", zh: "凝聚人民的声音" },
    content: {
      th: `🇹🇭 ดนตรีสร้าง "สำนึกร่วม" ของคนทั้งชาติ

🎵 เพลงชาติ
เครื่องมือสร้างความเป็นชาติที่ทรงพลังที่สุด ประเทศไทยเปิดเพลงชาติทุกวันเวลา 08:00 และ 18:00 ทั่วประเทศ และมีเพลงสรรเสริญพระบารมีในโรงภาพยนตร์

🔥 ปฏิวัติและรวมชาติ
• "La Marseillaise" จุดไฟการปฏิวัติฝรั่งเศส
• "Va, pensiero" ของแวร์ดี กลายเป็นเพลงปลุกใจรวมชาติอิตาลี
• "Finlandia" ของซิเบลิอุส สัญลักษณ์การต่อสู้เพื่อเอกราชของฟินแลนด์

🇨🇳 จีน: เพลงชาติ "义勇军进行曲 (March of the Volunteers)" มาจากภาพยนตร์ปี 1935 เป็นเพลงปลุกใจต้านการรุกราน

🌟 ยุคใหม่: K-pop (เช่น BTS) กลายเป็น "soft power" สร้างภาพลักษณ์และรายได้มหาศาลให้เกาหลีใต้

💡 สรุป: ดนตรีทำให้ผู้คนรู้สึกเป็น "พวกเดียวกัน"`,
      en: `🇹🇭 Music forges a shared sense of nationhood.

🎵 National anthems
The most powerful nation-building tool. Thailand plays its anthem nationwide every day at 08:00 and 18:00, and the Royal Anthem in cinemas.

🔥 Revolution & unification
• "La Marseillaise" lit the fire of the French Revolution
• Verdi's "Va, pensiero" became a rallying song for Italian unification
• Sibelius's "Finlandia" symbolized Finland's fight for independence

🇨🇳 China: the anthem "March of the Volunteers" came from a 1935 film — a song of resistance.

🌟 Today: K-pop (e.g. BTS) is "soft power," building South Korea's image and huge revenue.

💡 Takeaway: music makes people feel they belong to one another.`,
      zh: `🇹🇭 音乐铸就全民共同的"国家感"。

🎵 国歌
最有力的国家建构工具。泰国每天08:00与18:00全国播放国歌，影院里播放颂圣歌。

🔥 革命与统一
• 《马赛曲》点燃法国大革命
• 威尔第《飞吧，思想》成为意大利统一的号召之歌
• 西贝柳斯《芬兰颂》象征芬兰争取独立的抗争

🇨🇳 中国：国歌《义勇军进行曲》源自1935年电影，是抗争之歌。

🌟 当代：K-pop（如 BTS）成为"软实力"，为韩国塑造形象并带来巨大收益。

💡 要点：音乐让人们感到彼此同属一体。`,
    },
  },
  {
    id: "music-elite", icon: "👑", level: 14, color: "#d97757", group: "benefits",
    title: { th: "ดนตรีกับชนชั้นสูง", en: "Music & the Elite", zh: "音乐与精英阶层" },
    subtitle: { th: "สัญลักษณ์ของอำนาจและรสนิยม", en: "A symbol of power and taste", zh: "权力与品味的象征" },
    content: {
      th: `👑 ดนตรีเป็นเครื่องแสดงสถานะของชนชั้นสูงมาช้านาน

🎼 ระบบอุปถัมภ์ (Patronage)
ในยุโรป ขุนนางและราชสำนักเลี้ยงดูคีตกวี เช่น ไฮเดิน รับใช้ราชวงศ์ Esterházy; โมสาร์ทและเบโทเฟนพึ่งพาชนชั้นสูงเวียนนา การมีคีตกวีประจำตัวคือเครื่องแสดงรสนิยมและอำนาจ

🇫🇷 ราชสำนักฝรั่งเศส
พระเจ้าหลุยส์ที่ 14 (Sun King) ทรงเต้นบัลเลต์เอง และใช้ดนตรี-นาฏศิลป์ที่พระราชวังแวร์ซายแสดงพระราชอำนาจ

🇹🇭 ไทย
ดนตรีในราชสำนัก (วงปี่พาทย์) สืบทอดยาวนาน และในหลวงรัชกาลที่ 9 ทรงเป็นคีตกวีแจ๊สที่โลกยอมรับ พระราชนิพนธ์ เช่น "สายฝน" และ "H.M. Blues"

🇨🇳 จีน
"雅乐 (yayue)" ดนตรีพิธีในราชสำนัก และ "กู่ฉิน (guqin)" เครื่องดนตรีของปราชญ์และผู้ดีจีน ใช้ขัดเกลาจิตใจให้สูงส่ง

💡 สรุป: ดนตรี = สัญลักษณ์ของอำนาจ การศึกษา และรสนิยมชั้นสูง`,
      en: `👑 Music has long signaled the status of the elite.

🎼 The patronage system
In Europe, nobles and courts employed composers — Haydn served the Esterházy princes; Mozart and Beethoven relied on Vienna's aristocracy. Keeping a composer showed taste and power.

🇫🇷 The French court
Louis XIV, the "Sun King," danced ballet himself and used music and dance at Versailles to display royal power.

🇹🇭 Thailand
Royal court music (piphat ensembles) has a long lineage, and King Rama IX (Bhumibol) was a world-respected jazz composer — works like "Falling Rain (Saiyon)" and "H.M. Blues."

🇨🇳 China
"Yayue" ritual court music, and the "guqin" — the instrument of scholars and gentlemen, used to refine the mind.

💡 Takeaway: music = a symbol of power, education and refined taste.`,
      zh: `👑 音乐长久以来彰显精英阶层的地位。

🎼 赞助制度
在欧洲，贵族与宫廷供养作曲家——海顿为埃斯特哈齐家族服务；莫扎特、贝多芬依赖维也纳贵族。拥有专属作曲家象征品味与权力。

🇫🇷 法国宫廷
"太阳王"路易十四亲自跳芭蕾，并在凡尔赛宫以音乐舞蹈彰显王权。

🇹🇭 泰国
宫廷音乐（披帕乐团）传承悠久；泰国九世王（普密蓬）是受世界尊敬的爵士作曲家，作品如《Falling Rain（สายฝน）》与《H.M. Blues》。

🇨🇳 中国
"雅乐"为宫廷礼仪音乐；"古琴"是文人雅士的乐器，用以修身养性。

💡 要点：音乐 = 权力、教养与高雅品味的象征。`,
    },
  },
  {
    id: "music-therapy", icon: "💚", level: 15, color: "#d97757", group: "benefits",
    title: { th: "ดนตรีบำบัด", en: "Music Therapy", zh: "音乐疗法" },
    subtitle: { th: "เยียวยากาย ใจ และสมอง", en: "Healing & wellness", zh: "疗愈与健康" },
    content: {
      th: `💚 ดนตรีคือ "ยา" ที่ช่วยกาย ใจ และสมอง

🏥 เป็นวิชาชีพการแพทย์จริง
ดนตรีบำบัด (Music Therapy) มีสมาคมวิชาชีพ (เช่น AMTA) และใช้ในโรงพยาบาลทั่วโลก

🧠 ฟื้นฟูสมอง
• ผู้ป่วยหลอดเลือดสมองที่พูดไม่ได้ (aphasia) ใช้ "Melodic Intonation Therapy" ร้องเป็นทำนองเพื่อกลับมาพูด
• ผู้ป่วยพาร์กินสันใช้จังหวะดนตรีช่วยให้เดินมั่นคงขึ้น

💭 ความจำ
ผู้ป่วยอัลไซเมอร์/สมองเสื่อม มักจำเพลงเก่าได้ และตอบสนองดีขึ้นเมื่อได้ฟังเพลงในวัยหนุ่มสาว

😌 ลดเครียดและความเจ็บปวด
ดนตรีลดฮอร์โมน cortisol ความดันโลหิต และความวิตกกังวล จึงใช้ก่อน/ระหว่างผ่าตัด และดูแลทารกคลอดก่อนกำหนด (NICU)

🌟 ตัวอย่างจริง: ส.ส.สหรัฐ Gabby Giffords ฟื้นความสามารถในการพูดด้วยดนตรีบำบัดหลังถูกยิงที่ศีรษะ

💡 สรุป: ดนตรีคือยาไร้ผลข้างเคียงที่เยียวยาทั้งร่างกายและจิตใจ`,
      en: `💚 Music is "medicine" for body, mind and brain.

🏥 A real medical profession
Music therapy has professional bodies (e.g. AMTA) and is used in hospitals worldwide.

🧠 Brain recovery
• Stroke patients who can't speak (aphasia) use "Melodic Intonation Therapy" — singing words back into speech
• Parkinson's patients use musical rhythm to walk more steadily

💭 Memory
People with Alzheimer's/dementia often still remember old songs and respond better to music from their youth.

😌 Less stress & pain
Music lowers cortisol, blood pressure and anxiety — used before/during surgery and in newborn intensive care (NICU).

🌟 Real case: U.S. Congresswoman Gabby Giffords regained her speech through music therapy after being shot in the head.

💡 Takeaway: music is a side-effect-free medicine that heals body and mind.`,
      zh: `💚 音乐是身、心、脑的"良药"。

🏥 真正的医疗专业
音乐疗法有专业协会（如 AMTA），在全球医院中应用。

🧠 大脑康复
• 无法说话的中风（失语症）患者用"旋律语调疗法"，把词语唱回成语言
• 帕金森患者借助音乐节奏让步态更稳

💭 记忆
阿尔茨海默/失智患者常仍记得老歌，听到年轻时的音乐反应更好。

😌 减压与止痛
音乐降低皮质醇、血压与焦虑——用于手术前后及新生儿重症监护（NICU）。

🌟 真实案例：美国国会议员 Gabby Giffords 头部中枪后，通过音乐疗法重新恢复了说话能力。

💡 要点：音乐是没有副作用的良药，疗愈身心。`,
    },
  },
  {
    id: "music-marketing", icon: "📣", level: 16, color: "#d97757", group: "benefits",
    title: { th: "การตลาดสำหรับศิลปิน", en: "Marketing for Artists", zh: "音乐人营销" },
    subtitle: { th: "ทำเพลงให้ดังและขายได้", en: "Get heard & get paid", zh: "让作品被听见并变现" },
    content: {
      th: `📣 ยุคนี้ "เก่งอย่างเดียวไม่พอ" — ต้องทำให้คนได้ยินและรักคุณด้วย

🎯 หัวใจ 3 ข้อ
• สร้างฐานแฟน (fanbase) ที่ผูกพัน ไม่ใช่แค่ยอดวิว
• เลือกแพลตฟอร์มให้ถูก — TikTok/Reels คือเครื่องมือค้นพบเบอร์ 1 ของยุคนี้
• หารายได้หลายทาง: สตรีม + ทัวร์ + สินค้า (merch) + แฟนคลับโดยตรง

💸 ความจริงเรื่องเงิน
สตรีมมิ่งจ่ายน้อยมาก (ต่อสตรีม ~$0.003–0.005) ศิลปินยุคใหม่จึงโตด้วย "แฟนตัวจริง" ที่ยอมจ่าย — ทัวร์ เสื้อ ของสะสม และช่องทางตรงถึงแฟน

👉 แตะกรณีศึกษาด้านล่างเพื่อดูว่าศิลปินระดับโลกทำการตลาดยังไง`,
      en: `📣 Today, talent alone isn't enough — you must be heard and loved too.

🎯 Three essentials
• Build a real, bonded fanbase, not just view counts
• Pick the right platform — short video (TikTok/Reels) is today's #1 discovery engine
• Earn from many streams: streaming + touring + merch + direct-to-fan

💸 The money truth
Streaming pays very little (~$0.003–0.005 per stream), so modern artists grow on TRUE fans who pay — tours, shirts, collectibles and direct channels.

👉 Tap a case study below to see how world-class artists market themselves.`,
      zh: `📣 如今光有才华还不够——还必须被听见、被喜爱。

🎯 三大要点
• 打造真正有黏性的粉丝群，而不只是播放量
• 选对平台——短视频（TikTok/Reels）是当今头号发现引擎
• 多元收入：流媒体 + 巡演 + 周边 + 直接面向粉丝

💸 关于钱的真相
流媒体单次播放收入极低（约 $0.003–0.005），所以现代音乐人靠"真爱粉"变现——巡演、T恤、收藏品与直连渠道。

👉 点击下方案例，看看世界级音乐人如何做营销。`,
    },
  },
];
