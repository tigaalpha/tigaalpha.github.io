import React, { useState } from "react";
import { SONGS } from "./songs-data";
import { songPlayable } from "./play-along-progress";
import { by } from "./lang-extra";
import { LabStaff } from "./LabPiano";
import { Library } from "lucide-react";
import { readLab, saveLab } from "./path-lab";
import {
  bridges,
  hands,
  lessonBars,
  phrase,
  focusSteps,
  excerpt,
  freshWindow,
} from "./lab-song-data";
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
const extra = {
  en: "Study|Memory test|Study the score, then play without hints.|Skill|Try with the recommended hand|Show four bars",
  th: "ฝึกท่อนนี้|ทดสอบความจำ|ดูโน้ตให้พร้อม แล้วเล่นเองโดยไม่มีคำใบ้|จุดฝึก|ลองใช้มือที่แนะนำ|ดูสี่ห้อง",
  zh: "练习片段|记忆测试|看好乐谱，再无提示演奏。|重点|试用推荐的手|显示四小节",
  ja: "練習|暗譜テスト|楽譜を確認し、ヒントなしで弾こう。|ポイント|おすすめの手を使う|4小節を見る",
  ko: "연습|기억 테스트|악보를 익힌 뒤 힌트 없이 연주해요.|핵심|추천 손으로 시도|네 마디 보기",
  ru: "Разучить|Наизусть|Изучи ноты и сыграй без подсказок.|Акцент|Сыграть указанной рукой|Четыре такта",
  hi: "अभ्यास|याद से|स्वर देखें, फिर बिना संकेत के बजाएँ।|कौशल|सुझाए गए हाथ से बजाएँ|चार बार देखें",
  es: "Practicar|De memoria|Estudia la partitura y toca sin pistas.|Enfoque|Usar la mano sugerida|Ver cuatro compases",
  fr: "Étudier|De mémoire|Lis la partition, puis joue sans aide.|À travailler|Essayer la main proposée|Voir quatre mesures",
  ar: "تدرّب|اختبار الذاكرة|اقرأ النوتة ثم اعزف دون تلميحات.|التركيز|جرّب اليد المقترحة|أربع موازير",
  de: "Üben|Auswendig|Schau dir die Noten an und spiele ohne Hilfe.|Fokus|Empfohlene Hand nutzen|Vier Takte",
};
function playable(id, level) {
  return [...new Set(bridges[id]?.slice(0, 2) || [])]
    .map((s) => SONGS.find((x) => x.id === s))
    .filter((s) => s && !s.maxOnly && songPlayable(s, level, ""));
}

// Rebuild from the local score instead of trusting saved notes or timing.
export function restoreSong(id, level, resume) {
  if (!resume || !bridges[id]) return null;
  const { songId, difficulty, firstBar, endBar, bpm, transfer } = resume;
  const song = playable(id, level).find((s) => s.id === songId);
  if (
    !song ||
    !Number.isInteger(difficulty) ||
    !hands[difficulty] ||
    !Number.isInteger(firstBar) ||
    !Number.isInteger(endBar) ||
    firstBar < 0 ||
    endBar <= firstBar ||
    !Number.isFinite(bpm) ||
    bpm < 45 ||
    bpm > 132
  )
    return null;
  const bars = lessonBars(id, song, difficulty);
  if (endBar > bars.length) return null;
  const part = phrase(bars, firstBar, endBar);
  const focus = focusSteps(id, part);
  const rec = excerpt(id);
  if (
    transfer &&
    (difficulty !== rec.difficulty ||
      endBar - firstBar !== rec.endBar - rec.firstBar ||
      !focus.length)
  )
    return null;
  return {
    ...part,
    title: song.en,
    songId,
    hand: hands[difficulty],
    bpm,
    firstBar,
    endBar,
    transfer: transfer === true,
    focusSteps: focus,
    resume: {
      songId,
      difficulty,
      firstBar,
      endBar,
      bpm,
      transfer: transfer === true,
    },
  };
}
export function availableTrial(id, level, rounds) {
  for (const song of playable(id, level)) {
    const section = freshWindow(id, song, rounds);
    if (section)
      return restoreSong(id, level, { ...section, songId: song.id, bpm: 72 });
  }
  return null;
}

export function LabSong({
  id,
  lang,
  bpm,
  level = 1,
  owner,
  trial = false,
  onStart,
  onClose,
  onLibrary,
}) {
  const w = by(words, lang).split("|");
  const x = by(extra, lang).split("|");
  const [lab] = useState(() => readLab(owner));
  const [test] = useState(() => availableTrial(id, level, lab.rounds));
  const [song] = playable(id, level);
  const preferred = excerpt(id);
  const saved =
    lab.songChoice?.id === id ? restoreSong(id, level, lab.songChoice) : null;
  const [range, setRange] = useState(() =>
    trial && test
      ? test.resume
      : saved?.resume || {
          ...preferred,
          songId: song?.id,
          bpm: Math.min(132, Math.max(45, bpm || 72)),
        }
  );
  const selection = restoreSong(id, level, range);
  if (!selection) return <button onClick={onClose}>← {w[11]}</button>;
  const { firstBar, endBar, difficulty, bpm: tempo, transfer } = range;
  const piece = SONGS.find((s) => s.id === range.songId);
  const title = by(piece, lang);
  const composer =
    { ode: "Beethoven", mary: "Lowell Mason", jingle: "J. L. Pierpont" }[
      piece.id
    ] || w[12];
  const length = lessonBars(id, piece, difficulty).length;
  const base = Math.min(length - 4, Math.floor(firstBar / 4) * 4);
  const isExample =
    !transfer &&
    song?.id === piece.id &&
    firstBar === preferred.firstBar &&
    endBar === preferred.endBar &&
    difficulty === preferred.difficulty;
  function guide() {
    setRange({ ...preferred, songId: song.id, bpm: tempo });
  }
  function chooseBar(start, count) {
    setRange({
      ...range,
      transfer: false,
      firstBar: start,
      endBar: start + count,
    });
  }
  function play(full) {
    const selected = full
      ? restoreSong(id, level, {
          ...range,
          transfer: false,
          firstBar: 0,
          endBar: length,
        })
      : selection;
    if (!selected) return;
    if (!selected.transfer && owner)
      saveLab(owner, { songChoice: { id, ...selected.resume } });
    onStart(selected);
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
          disabled={!onLibrary}
          onClick={() => onLibrary("study:" + selection.title)}
        >
          <Library size={21} />
        </button>
      </div>
      <div className="lsong-info">
        <h2>
          <bdi>{title}</bdi>
        </h2>
        <div>
          {composer} · <bdi>C Major</bdi>
        </div>
        {transfer ? (
          <b>{x[2]}</b>
        ) : selection.focusSteps.length ? (
          <b>♫ {by(cues, lang).split("|")[bridges[id][2]]}</b>
        ) : (
          <button onClick={guide}>
            {x[4]} · {w[4 + preferred.difficulty]}
          </button>
        )}
      </div>
      <div className="lv-row">
        <button aria-pressed={isExample} onClick={guide}>
          {x[0]} ·{" "}
          <bdi>
            {preferred.firstBar + 1}–{preferred.endBar}
          </bdi>
        </button>
        {test && (
          <button
            aria-pressed={transfer}
            onClick={() => setRange({ ...test.resume, bpm: tempo })}
          >
            {x[1]} ·{" "}
            <bdi>
              {test.firstBar + 1}–{test.endBar}
            </bdi>
          </button>
        )}
      </div>
      {!transfer && (
        <div className="lsong-pick">
          {w.slice(1, 4).map((l, i) => (
            <button
              key={i}
              aria-pressed={difficulty === i}
              onClick={() => setRange({ ...range, difficulty: i })}
            >
              {l}
            </button>
          ))}
        </div>
      )}
      <div className="lsong-notes">
        <div className="lsong-range" dir="ltr">
          {!transfer && (
            <button
              aria-label={w[7] + " " + Math.max(1, base - 3)}
              disabled={base === 0}
              onClick={() => chooseBar(Math.max(0, base - 4), 4)}
            >
              ‹
            </button>
          )}
          <b>
            {w[7]}{" "}
            <bdi>
              {firstBar + 1}
              {endBar > firstBar + 1 ? "–" + endBar : ""}
            </bdi>
          </b>
          {!transfer && (
            <button
              aria-label={w[7] + " " + (base + 5)}
              disabled={base + 4 >= length}
              onClick={() => chooseBar(Math.min(length - 4, base + 4), 4)}
            >
              ›
            </button>
          )}
        </div>
        <div dir="ltr">
          {transfer ? (
            // Show all measures before a first attempt, including the last
            // notes that would be clipped by the staff's eight-note window.
            Array.from(
              { length: Math.ceil(selection.steps.length / 8) },
              (_, i) => (
                <LabStaff
                  key={i}
                  steps={selection.steps.slice(i * 8, i * 8 + 8)}
                  beats={selection.beats.slice(i * 8, i * 8 + 8)}
                  index={-1}
                  hand={selection.hand}
                />
              )
            )
          ) : (
            <LabStaff
              steps={selection.steps}
              beats={selection.beats}
              index={selection.focusSteps[0] || 0}
              hand={selection.hand}
            />
          )}
          {!transfer && (
            <div className="lsong-score" aria-label={x[3]}>
              {selection.steps.map((group, i) => (
                <span
                  key={i}
                  className={
                    !transfer && selection.focusSteps.includes(i)
                      ? "lsong-focus"
                      : ""
                  }
                >
                  {group.map((n) => n.slice(0, -1)).join("+")}
                </span>
              ))}
            </div>
          )}
        </div>
        {!transfer && (
          <div className="lsong-chips" dir="ltr">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                aria-label={w[7] + " " + (base + i + 1)}
                aria-pressed={firstBar === base + i && endBar === firstBar + 1}
                onClick={() => chooseBar(base + i, 1)}
              >
                {base + i + 1}
              </button>
            ))}
            <button
              title={x[5]}
              aria-label={x[5]}
              aria-pressed={firstBar === base && endBar === base + 4}
              onClick={() => chooseBar(base, 4)}
            >
              {base + 1}–{base + 4}
            </button>
          </div>
        )}
      </div>
      <div className="lsong-tempo">
        <b>{w[4 + difficulty]}</b>
        <div dir="ltr">
          <button
            aria-label="− BPM"
            disabled={tempo <= 45}
            onClick={() => setRange({ ...range, bpm: Math.max(45, tempo - 1) })}
          >
            −
          </button>
          <b>{tempo} BPM</b>
          <button
            aria-label="+ BPM"
            disabled={tempo >= 132}
            onClick={() =>
              setRange({ ...range, bpm: Math.min(132, tempo + 1) })
            }
          >
            +
          </button>
        </div>
      </div>
      <div className="lsong-actions">
        <button className="lv-main" onClick={() => play(false)}>
          ▷ {transfer ? x[1] : w[8]}
        </button>
        {!transfer && <button onClick={() => play(true)}>▷ {w[9]}</button>}
      </div>
    </div>
  );
}
