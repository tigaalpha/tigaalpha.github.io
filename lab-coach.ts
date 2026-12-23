// All timing uses the same monotonic clock as the listeners. Save a cursor,
// never a synthetic history of hits from before a reload.
export function checkResume(value, id) {
  if (
    !value ||
    value.id !== id ||
    !["play", "game", "song"].includes(value.view) ||
    !["play", "memory", "challenge"].includes(value.mode) ||
    !Number.isInteger(value.size) ||
    !Number.isInteger(value.index) ||
    value.index < 0 ||
    value.index >= value.size ||
    !Number.isFinite(value.bpm) ||
    value.bpm < 45 ||
    value.bpm > 132 ||
    !["left", "right", "both"].includes(value.hand) ||
    (value.view === "song" && !value.song)
  )
    return null;
  return value;
}

// One calibration strike per connection establishes that the input path is
// delivering notes. Latency is corrected *per strike*, never subtracted twice.
export function readStrike(event, type) {
  const latency = event.latencyMs;
  const notes = event.uncertain
    ? []
    : [
        ...new Set(
          (event.notes || [event.note]).filter(
            (n) => n && !event.weak?.includes(n)
          )
        ),
      ];
  const delay =
    Number.isFinite(latency) &&
    latency > 0 &&
    latency <= (type === "mic" ? 450 : 100)
      ? latency
      : 0;
  return { notes, delay, incomplete: !!event.weak?.length };
}

export function coachSpot(r, stats) {
  if (r.spread > 350) return { spot: r.spreadSpot, issue: "spread" };
  if (r.miss) {
    const spot = r.errors.indexOf(
      Math.max(...Array.from(r.errors, (x) => x || 0))
    );
    return { spot, issue: "notes", played: r.wrong[spot] };
  }
  if (stats.rhythm != null && stats.rhythm < 100)
    return { spot: stats.spot, issue: stats.delta < 0 ? "early" : "late" };
  return { spot: stats.spot, issue: null };
}

// Remove one support at a time and keep all five tabs available.
export function suggestedMode(r) {
  if (r.notes < 85 || !(r.rhythm >= 75) || r.spread > 350 || r.assisted)
    return { mode: "play", lights: true };
  if (r.lights) return { mode: "play", lights: false };
  if (!r.memory) return { mode: "memory", lights: false };
  return { mode: "challenge", lights: false };
}

// Stars are retained evidence on the existing record, not a repeat payout.
// Repair means repeating the same hand/key, no extra support and no new errors.
export function skillStars(previous, stats, variant) {
  const earned = { ...previous?.stars };
  if (
    stats.notes < 85 ||
    !(stats.rhythm >= 75) ||
    stats.spread > 350 ||
    stats.assisted
  )
    return earned;
  if (stats.memory && !stats.lights) earned.memory = true;
  if (
    previous?.issue &&
    !stats.issue &&
    stats.notes === 100 &&
    stats.rhythm === 100 &&
    previous.variant === variant &&
    previous.hand === stats.hand &&
    (previous.lights || !stats.lights) &&
    (!previous.memory || stats.memory) &&
    !stats.unverified &&
    (previous.issue !== "spread" || stats.spread != null)
  )
    earned.repair = true;
  return earned;
}

export const coachCopy = {
  en: "Play one test note|Not clear yet. Try again|Keys together|Too early|Too late|Try this key|Full phrase|Start over|Lights off|Hint for this note|Finish this part, then play the full phrase for a score|Play all 8 notes|Try it in a song|Test complete|Full phrase after two clean loops|Check your input|Fixed|Play together|Skill check",
  th: "ลองกดหนึ่งโน้ตเพื่อทดสอบ|ยังได้ยินไม่ชัด ลองอีกครั้ง|กดคอร์ดพร้อมกัน|เร็วไป|ช้าไป|ลองกดโน้ตนี้|เล่นทั้งวลี|เริ่มใหม่|ปิดไฟนำทาง|ขอคำใบ้โน้ตนี้|เล่นช่วงนี้ให้จบ แล้วเล่นทั้งวลีเพื่อเก็บคะแนน|เล่นให้ครบ 8 โน้ต|ลองใช้ในเพลง|ทดสอบผ่านแล้ว|ฝึกถูก 2 รอบแล้วเล่นทั้งวลี|ตรวจสัญญาณอีกครั้ง|แก้จุดที่ติดได้แล้ว|กดพร้อมกัน|ลองฟังแล้วตอบ",
  zh: "弹一个音测试|还听不清，请重试|同时按键|太早|太晚|试试这个音|完整乐句|重新开始|关灯|提示这个音|弹完这一段后弹完整乐句来评分|弹完八个音|试着用在曲子里|测试通过|正确两遍后弹完整乐句|检查输入|已纠正|一起按|听辨练习",
  ja: "テストで1音弾こう|音が不明瞭です。もう一度|同時に押そう|早すぎ|遅すぎ|この音を試そう|フレーズ全体|最初から|ガイド消灯|この音のヒント|続きの後、全体を弾いて採点|8音弾こう|曲で試そう|テスト完了|2回成功したら全体へ|入力を確認|苦手を克服|一緒に押す|聴き取り問題",
  ko: "한 음으로 테스트|잘 안 들려요. 다시 해 보세요|동시에 누르기|너무 빨라요|너무 늦어요|이 음을 쳐 보세요|전체 프레이즈|처음부터|불 끄기|이 음 힌트|이 부분을 끝내고 전체를 연주하면 채점해요|8음 모두 연주|곡에 적용|테스트 완료|두 번 성공하면 전체 연주|입력 확인|고쳤어요|함께 누르기|듣기 문제",
  ar: "اعزف نغمة للاختبار|الصوت غير واضح، حاول مجدداً|اضغط معاً|مبكر|متأخر|جرّب هذه النغمة|الجملة كاملة|من البداية|أطفئ الأضواء|تلميح لهذه النغمة|أكمل هذا الجزء ثم اعزف الجملة كاملة للتقييم|اعزف النغمات الثماني|جرّب في أغنية|تم الاختبار|بعد نجاحين اعزف الجملة كاملة|تحقق من الإدخال|تم التصحيح|معاً|اختبار الاستماع",
  ru: "Сыграй одну ноту для теста|Плохо слышно. Попробуй ещё|Нажми вместе|Рано|Поздно|Попробуй эту ноту|Вся фраза|Сначала|Без подсветки|Подсказка для ноты|Закончи отрывок и сыграй всю фразу для оценки|Сыграй все 8 нот|Применить в песне|Тест пройден|Два точных повтора и вся фраза|Проверь вход|Исправлено|Вместе|Слуховой тест",
  es: "Toca una nota de prueba|No se oye bien. Repite|Pulsa a la vez|Muy pronto|Muy tarde|Prueba esta nota|Frase completa|Desde el inicio|Sin luces|Pista de esta nota|Termina esta parte y toca la frase completa para puntuar|Toca las 8 notas|Prueba en una canción|Prueba lista|Dos vueltas correctas y la frase completa|Comprueba la entrada|Corregido|A la vez|Prueba de oído",
  fr: "Joue une note de test|Son peu clair. Réessaie|Appuie en même temps|Trop tôt|Trop tard|Essaie cette note|Phrase entière|Recommencer|Sans lumières|Indice sur cette note|Termine cette partie puis joue toute la phrase pour le score|Joue les 8 notes|Essayer en chanson|Test réussi|Deux essais réussis puis la phrase entière|Vérifie l’entrée|Corrigé|Ensemble|Test d’écoute",
  hi: "एक सुर बजाकर जाँचें|साफ़ नहीं सुनाई दिया। फिर बजाएँ|साथ दबाएँ|बहुत जल्दी|बहुत देर|यह सुर बजाएँ|पूरी धुन|शुरू से|लाइट बंद|इस सुर का संकेत|यह भाग खत्म करके अंक के लिए पूरी धुन बजाएँ|सभी 8 सुर बजाएँ|गाने में आज़माएँ|जाँच सफल|दो सही प्रयास के बाद पूरी धुन|इनपुट जाँचें|गलती सुधरी|साथ बजाएँ|सुनकर जवाब दें",
  de: "Einen Testton spielen|Unklarer Ton. Noch mal|Gleichzeitig drücken|Zu früh|Zu spät|Versuche diesen Ton|Ganze Phrase|Von vorn|Ohne Licht|Tipp für diesen Ton|Teil beenden und ganze Phrase für die Wertung spielen|Alle 8 Töne spielen|Im Lied anwenden|Test erfolgreich|Nach zwei guten Runden die ganze Phrase|Eingang prüfen|Korrigiert|Zusammen|Höraufgabe",
};
