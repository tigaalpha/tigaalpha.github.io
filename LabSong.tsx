import React, { useState } from "react";
import { SONGS } from "./songs-data";
import { songPlayable } from "./play-along-progress";
import { by } from "./lang-extra";
import { LabStaff } from "./LabPiano";
import { bridges, hands, lessonBars, phrase } from "./lab-song-data";
import "./lab-song.css";

const words = {
  th: "จากบทเรียนสู่เพลง|ง่าย|ปกติ|ยาก|มือขวา|มือซ้าย · เบส|สองมือ|ห้องที่|เล่นท่อนนี้|เล่นทั้งเพลง|คลังเพลง|กลับ|ทำนองพื้นบ้าน",
  en: "From lesson to song|Easy|Normal|Hard|Right hand|Left hand · Bass|Both hands|Bars|Play section|Full song|Library|Back|Traditional",
  zh: "从课堂到乐曲|简单|普通|困难|右手|左手低音|双手|小节|演奏片段|演奏全曲|曲库|返回|传统民谣",
  ja: "レッスンから曲へ|かんたん|ふつう|むずかしい|右手|左手・低音|両手|小節|部分練習|全曲演奏|曲一覧|戻る|伝承曲",
  ko: "수업에서 곡으로|쉬움|보통|어려움|오른손|왼손 베이스|양손|마디|구간 연주|전체 연주|곡 목록|뒤로|민요",
  ru: "От урока к песне|Легко|Средне|Сложно|Правая рука|Левая · Бас|Обе руки|Такты|Фрагмент|Вся песня|Библиотека|Назад|Народная",
  hi: "पाठ से गीत तक|आसान|सामान्य|कठिन|दायाँ हाथ|बायाँ हाथ · बास|दोनों हाथ|बार|यह भाग बजाएँ|पूरा गीत|गीत सूची|वापस|पारंपरिक",
  es: "De la clase a la canción|Fácil|Normal|Difícil|Derecha|Izquierda · Bajo|Ambas manos|Compases|Tocar parte|Pieza entera|Biblioteca|Atrás|Tradicional",
  fr: "Du cours au morceau|Facile|Normal|Difficile|Main droite|Gauche · Basse|Deux mains|Mesures|Extrait|Morceau entier|Bibliothèque|Retour|Traditionnel",
  ar: "من الدرس إلى الأغنية|سهل|عادي|صعب|اليد اليمنى|اليسرى · الباص|كلتا اليدين|الموازير|اعزف المقطع|كامل الأغنية|المكتبة|رجوع|تراثي",
  de: "Vom Kurs zum Lied|Leicht|Normal|Schwer|Rechts|Links · Bass|Beide Hände|Takte|Abschnitt|Ganzes Lied|Bibliothek|Zurück|Traditionell",
};
const cues = {
  th: "ไล่เสียงทีละขั้น|ฟังคู่ห้า C → G|หาเสียง C E G|ฟัง F และ B ใน G7|ตามเบส C F G|ฟัง D บนเบส C|กดคอร์ดพร้อมกัน|ฟังเบส E ใน C/E|ลากเบสให้เต็มจังหวะ|ร้องตามวลีที่ซ้ำ|ท่อนไหนติดหูที่สุด|นับจังหวะให้พร้อมกัน|ชวนเพื่อนร้องพร้อมกัน|สังเกตท่อนที่เปลี่ยนไป|ลองเล่นเบา ๆ แล้วฟัง",
  en: "Move by step|Hear the fifth C → G|Find C E G|Hear F and B in G7|Follow C F G in the bass|Hear D over C|Land the chord together|Hear E below C/E|Sustain the bass|Sing the repeated phrase|Find the hook|Count in unison|Sing with a friend|Spot the variation|Try playing softly",
  zh: "级进旋律|聆听五度 C → G|找出 C E G|听 G7 的 F 和 B|低音 C F G|在低音 C 上听 D|同时弹和弦|聆听 C/E 的低音 E|保持低音|唱出重复乐句|找出最难忘的旋律|一起数拍|与朋友合唱|找出旋律变化|尝试轻弹",
  ja: "順次進行|5度 C → G|C E G を探そう|G7 の F と B|低音 C F G|C の上に D|和音を同時に|C/E の低音 E|低音を伸ばす|反復を歌う|耳に残る部分は？|一緒に数える|友達と歌う|変化を探す|小さな音で",
  ko: "한 음씩 이동|5도 C → G|C E G 찾기|G7의 F와 B|베이스 C F G|C 위의 D|화음을 동시에|C/E의 저음 E|베이스를 길게|반복 구절 부르기|기억에 남는 부분은?|함께 박자 세기|친구와 노래하기|변화 찾기|부드럽게 연주하기",
  ru: "Игра по ступеням|Квинта C → G|Найди C E G|F и B в G7|Бас C F G|D над C|Аккорд одновременно|Бас E в C/E|Держи бас|Пропой повтор|Найди мотив|Считайте вместе|Спойте вдвоём|Найди изменение|Сыграй тихо",
  hi: "एक-एक स्वर|पंचम C → G|C E G खोजें|G7 में F और B|बास C F G|C के ऊपर D|साथ में कॉर्ड|C/E में बास E|बास थामें|दोहराया अंश गाएँ|यादगार धुन खोजें|साथ गिनें|मित्र के साथ गाएँ|अंतर खोजें|धीमे स्वर में बजाएँ",
  es: "Por grados conjuntos|Quinta C → G|Busca C E G|F y B en G7|Bajo C F G|D sobre C|Acorde al unísono|Bajo E en C/E|Sostén el bajo|Canta la repetición|Busca el gancho|Contad juntos|Canta en pareja|Busca la variación|Toca suave",
  fr: "Par degrés conjoints|Quinte C → G|Trouve C E G|F et B dans G7|Basse C F G|D sur C|Accord simultané|Basse E dans C/E|Tiens la basse|Chante la reprise|Quel motif retient-on ?|Comptez ensemble|Chantez à deux|Repère la variation|Joue doucement",
  ar: "تحرّك بالتدرج|الخامسة C → G|ابحث عن C E G|اسمع F وB في G7|الباص C F G|نغمة D فوق C|اعزف التآلف معًا|الباص E في C/E|مدّ الباص|غنّ الجملة المكررة|ما اللحن اللافت؟|عدّوا معًا|غنّ مع صديق|لاحظ التغيير|اعزف برفق",
  de: "Schritt für Schritt|Quinte C → G|Finde C E G|F und H in G7|Bass C F G|D über C|Akkord gleichzeitig|Bass E in C/E|Halte den Bass|Singe die Wiederholung|Finde den Ohrwurm|Zählt zusammen|Singt zu zweit|Was ändert sich?|Spiele leise",
};
export function LabSong({
  id,
  lang,
  bpm,
  level = 1,
  onStart,
  onClose,
  onLibrary,
}) {
  const w = by(words, lang).split("|");
  const [first, alt, hint] = bridges[id] || bridges["why-music"];
  const [difficulty, pick] = useState(0);
  const [page, turn] = useState(0);
  const [measure, zoom] = useState<number | null>(null);
  const [tempo, speed] = useState(Math.min(132, Math.max(45, bpm || 72)));
  const song = [first, alt]
    .map((s) => SONGS.find((x) => x.id === s))
    .find((s) => s && !s.maxOnly && songPlayable(s, level, ""));
  if (!song)
    return (
      <button type="button" onClick={onClose}>
        ← {w[11]}
      </button>
    );
  const title = song.en;
  const composer =
    { ode: "Beethoven", mary: "Lowell Mason", jingle: "J. L. Pierpont" }[
      song.id
    ] || w[12];
  const hand = hands[difficulty];
  const bars = lessonBars(id, song, difficulty);
  const base = Math.min(bars.length - 4, page * 4);
  const firstBar = measure ?? base;
  const end = measure == null ? base + 4 : measure + 1;
  const selection = phrase(bars, firstBar, end);
  function play(full) {
    onStart({
      ...(full ? phrase(bars) : selection),
      songId: song.id,
      title,
      hand,
      bpm: tempo,
    });
  }
  return (
    <div className="lsong">
      <div className="lsong-head">
        <button aria-label={w[11]} onClick={onClose}>
          ←
        </button>
        <strong>{w[0]}</strong>
        <button
          aria-label={w[10]}
          title={w[10]}
          onClick={() => onLibrary("study:" + title)}
        >
          <svg
            viewBox="0 0 24 24"
            height="22"
            width="22"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 5h9M3 10h6M3 15h4M16 17V4l5 2v3l-5-2" />
            <ellipse cx="12.5" cy="17.5" rx="3.5" ry="2.5" />
          </svg>
        </button>
      </div>
      <div className="lab-art art-piano" aria-hidden="true" />
      <div className="lsong-info">
        <h2 dir="ltr">{title}</h2>
        <div>
          {composer} · <bdi>C Major</bdi>
        </div>
        <b>♫ {by(cues, lang).split("|")[hint]}</b>
      </div>
      <div className="lsong-pick">
        {w.slice(1, 4).map((l, i) => (
          <button
            key={i}
            aria-pressed={difficulty === i}
            onClick={() => pick(i)}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="lsong-notes">
        <div className="lsong-range" dir="ltr">
          <button
            aria-label={w[7] + " " + (base - 3)}
            disabled={base === 0}
            onClick={() => {
              turn(page - 1);
              zoom(null);
            }}
          >
            ‹
          </button>
          <button onClick={() => zoom(null)} aria-pressed={measure == null}>
            {w[7]}{" "}
            <bdi>
              {base + 1}–{base + 4}
            </bdi>
          </button>
          <button
            aria-label={w[7] + " " + (base + 5)}
            disabled={base + 4 >= bars.length}
            onClick={() => {
              turn(page + 1);
              zoom(null);
            }}
          >
            ›
          </button>
        </div>
        <div dir="ltr">
          <LabStaff
            steps={selection.steps}
            beats={selection.beats}
            index={0}
            hand={hand}
          />
        </div>
        <div className="lsong-chips" dir="ltr">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              aria-label={w[7] + " " + (base + i + 1)}
              aria-pressed={measure === base + i}
              onClick={() => zoom(measure === base + i ? null : base + i)}
            >
              {base + i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="lsong-tempo">
        <b>{w[4 + difficulty]}</b>
        <div dir="ltr">
          <button
            aria-label="− BPM"
            disabled={tempo <= 45}
            onClick={() => speed(Math.max(45, tempo - 1))}
          >
            −
          </button>
          <b>{tempo} BPM</b>
          <button
            aria-label="+ BPM"
            disabled={tempo >= 132}
            onClick={() => speed(Math.min(132, tempo + 1))}
          >
            +
          </button>
        </div>
      </div>
      <div className="lsong-actions">
        <button onClick={() => play(false)}>▷ {w[8]}</button>
        <button onClick={() => play(true)}>▷ {w[9]}</button>
      </div>
    </div>
  );
}
