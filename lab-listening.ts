// A question describes a verifiable acoustic difference. Listening choices
// use the same instrument and gain except where dynamics are the actual task.
// Feelings and preferences never affect the grade.
type Clip = {
  steps: string[][];
  beat: number;
  level: number;
  lengths: number[];
};
const clip = (
  notes: string,
  beat = 440,
  level = 0.72,
  lengths: number[] = []
): Clip => ({
  steps: notes.split(" ").map((s) => s.split("+")),
  beat,
  level,
  lengths,
});
type Question = [Clip, Clip, string];
export const questions: Record<string, Question> = {
  scale: [clip("E4 F4 G4 F4 E4"), clip("E4 G4 F4 D4 E4"), "E → F → G → F → E"],
  interval: [clip("D4 A4 D4", 610), clip("D4 G4 D4", 610), "D → A · P5"],
  triad: [
    clip("C4+E4+G4 C4 E4 G4 C5"),
    clip("C4+D#4+G4 C4 D#4 G4 C5"),
    "C · E · G",
  ],
  seventh: [
    clip("C4+E4+G4+B4 B4 C5", 625),
    clip("C4+E4+G4+A#4 A#4 C5", 625),
    "Cmaj7 = C E G B · C7 = C E G B♭",
  ],
  progression: [
    clip("G3 E3 A3 D3 G3", 520),
    clip("G3 A3 E3 D3 G3", 520),
    "G → Em → Am → D → G",
  ],
  tension: [
    clip("C3+E4+G4+B4 C3+E4+G4+B4+D5 D5 C5", 625),
    clip("C3+E4+G4+B4 C3+E4+G4+B4+F5 F5 C5", 625),
    "Cmaj7 + D = Cmaj9",
  ],
  blockchord: [
    clip("C4+E4+G4 F4+A4+C5 C4+E4+G4", 610),
    clip("C4 E4 G4 F4 A4 C5 C4 E4 G4", 210),
    "[C E G] → [F A C] → [C E G]",
  ],
  slashchord: [
    clip("G3 G3+C4+E4+G4 C3+C4+E4+G4", 640),
    clip("E3 E3+C4+E4+G4 C3+C4+E4+G4", 640),
    "C/G = G ↓ + [C E G]",
  ],
  padchord: [
    clip("C4+E4+G4 C4+E4+A4 C4+E4+G4", 750),
    clip("C4+E4+G4 D4+F4+A4 C4+E4+G4", 750),
    "C E [G → A → G]",
  ],
  "why-music": [
    clip("C4 D4 E4 C4", 375),
    clip("C4 D4 E4 C4", 750),
    "160 BPM > 80 BPM",
  ],
  "music-business": [
    clip("G4 E4 C4 G4 E4 C4"),
    clip("G4 E4 C4 G4 D4 C4"),
    "G E C · G E C",
  ],
  "music-military": [
    clip("C4 G4 C4 G4 C4", 510),
    clip("C4 G4 C4 G4 C4", 510, 0.72, [1, 0.5, 1.5, 1, 1]),
    "♩  ♩  ♩  ♩",
  ],
  "music-nation": [
    clip("C3+C4 E3+E4 G3+G4 C3+C4", 520),
    clip("C4 E4 G4 C4", 520),
    "C₃ + C₄ · E₃ + E₄ · G₃ + G₄",
  ],
  "music-elite": [
    clip("C3+E4+G4 F3+A4+C5 G3+B4+D5 C3+E4+C5", 550),
    clip("G4 C5 D5 C5", 550),
    "[C E G] [F A C] [G B D] [C E C]",
  ],
  "music-therapy": [
    clip("E4 D4 C4", 665, 0.32),
    clip("E4 D4 C4", 665, 0.84),
    "E D C · p < f",
  ],
};

// The numeric hint indexes in bridges[] follow the order below.
export const prompts = {
  en: "Which phrase moves only by step?|Which leap is a perfect fifth from D?|Which triad has E in the middle?|Which is Cmaj7 with a natural B?|Which bass line plays I–vi–ii–V–I in G?|Which adds D to Cmaj7?|Which plays each chord together?|Which starts on C/G with G in the bass?|Which keeps C and E as G moves to A?|Imagine a tune for running. Which version has a faster beat?|Which shop jingle repeats the same three notes?|Tap along. Which march keeps a steady beat?|At a ceremony, which tune doubles the melody an octave lower?|For a court ceremony, which arrangement adds harmony to a solo melody?|Listen at a comfortable volume. Which plays more softly?|Listen to both, then choose.|I hear|Try comparing|Hear a minor third instead. Which chord has E♭?",
  th: "ท่อนไหนไล่เสียงทีละขั้นตลอด|เริ่มจาก D ท่อนไหนกระโดดขึ้นคู่ห้าสมบูรณ์|ไทรแอดไหนมี E อยู่ตรงกลาง|คอร์ดไหนเป็น Cmaj7 ที่มี B ธรรมชาติ|ท่อนไหนเล่นเบส I–vi–ii–V–I ในคีย์ G|ท่อนไหนเติม D ลงใน Cmaj7|ท่อนไหนกดทุกเสียงของแต่ละคอร์ดพร้อมกัน|ท่อนไหนเริ่มด้วย C/G ที่มี G เป็นเบส|ท่อนไหนคง C กับ E ไว้ขณะเปลี่ยน G เป็น A|ลองนึกถึงเพลงวิ่ง ท่อนไหนมีจังหวะเร็วกว่า|เสียงประจำร้านท่อนไหนเล่นโน้ตสามตัวเดิมซ้ำ|ลองเคาะตาม เพลงเดินแถวท่อนไหนจังหวะสม่ำเสมอ|ในงานพิธี ท่อนไหนเพิ่มแนวเสียงต่ำกว่าเดิมหนึ่งคู่แปด|สำหรับงานพิธีในวัง ท่อนไหนเติมเสียงประสานให้ทำนองเดี่ยว|ปรับระดับเสียงให้สบายหู ท่อนไหนเล่นเบากว่า|ฟังทั้งสองแบบแล้วเลือกคำตอบ|เลือก|ลองฟังเทียบกัน|ลองฟังคู่สามไมเนอร์ คอร์ดไหนมี E♭",
  zh: "哪段旋律只用级进？|从 D 开始，哪个跳进是纯五度？|哪个三和弦中间是 E？|哪个是含有自然 B 的 Cmaj7？|哪段低音是 G 大调的 I–vi–ii–V–I？|哪一段给 Cmaj7 加上了 D？|哪一段把每个和弦同时弹出？|哪段以低音为 G 的 C/G 开头？|哪段保留 C 和 E，只把 G 换成 A？|想象跑步时的音乐。哪个版本更快？|哪段店铺广告曲重复相同的三个音？|跟着拍手。哪段进行曲节拍稳定？|在典礼中，哪段加了低八度的旋律？|为宫廷仪式编曲，哪段为独奏旋律加了和声？|调至舒适的音量。哪段更轻？|听完两段后再选择。|选择|再听听区别|听小三度。哪个和弦含有 E♭？",
  ja: "隣り合う音だけで進むのは？|D から完全5度上がるのは？|真ん中が E の三和音は？|B がナチュラルの Cmaj7 は？|G 調で I–vi–ii–V–I を弾くベースは？|Cmaj7 に D を加えたのは？|和音を同時に弾くのは？|低音が G の C/G で始まるのは？|C と E を保って G を A に変えるのは？|走るときの曲です。テンポが速いのは？|お店のジングルで同じ3音を繰り返すのは？|手拍子してみよう。拍が一定の行進曲は？|式典で1オクターブ下に旋律を重ねるのは？|宮廷の式典で旋律に和音を付けたのは？|聴きやすい音量にしてね。弱く弾くのは？|両方聴いて選ぼう。|選ぶ|聴き比べよう|短3度を聴こう。E♭ を含むのは？",
  ko: "어느 쪽이 한 음씩 움직이나요?|D에서 완전5도 올라가는 쪽은?|가운데 E가 있는 3화음은?|제자리 B가 있는 Cmaj7은?|G장조 I–vi–ii–V–I의 베이스는?|Cmaj7에 D를 더한 쪽은?|화음의 음들을 동시에 누르는 쪽은?|베이스가 G인 C/G로 시작하는 쪽은?|C와 E를 두고 G를 A로 바꾸는 쪽은?|달릴 때 듣는 곡이에요. 어느 쪽이 더 빠른가요?|가게 로고송에서 같은 세 음이 반복되는 쪽은?|박수를 쳐 보세요. 박자가 일정한 행진곡은?|행사에서 한 옥타브 아래에 선율을 더한 쪽은?|궁중 의식에서 독주 선율에 화음을 더한 쪽은?|편안한 음량에 맞추세요. 더 여리게 치는 쪽은?|두 가지를 모두 듣고 고르세요.|선택|비교해 보세요|단3도를 들어요. E♭이 있는 화음은?",
  fr: "Quelle phrase avance par degrés conjoints ?|Quel saut fait une quinte juste à partir de D ?|Quel accord a E au milieu ?|Quel Cmaj7 contient B naturel ?|Quelle basse suit I–vi–ii–V–I en G ?|Qui ajoute D au Cmaj7 ?|Quels accords sont plaqués ?|Quel début en C/G a G à la basse ?|Qui garde C et E en passant de G à A ?|Imagine une course. Quelle version est plus rapide ?|Quel jingle répète les trois mêmes notes ?|Tape des mains. Quelle marche a une pulsation régulière ?|À la cérémonie, qui double la mélodie à l’octave inférieure ?|À la cour, quel arrangement harmonise la mélodie solo ?|Règle le volume à ton aise. Quel extrait est plus doux ?|Écoute les deux, puis choisis.|Choisir|Compare|Écoute la tierce mineure. Quel accord contient E♭ ?",
  es: "¿Qué frase se mueve solo por grados conjuntos?|¿Cuál sube una quinta justa desde D?|¿Qué tríada tiene E en el centro?|¿Cuál es Cmaj7 con B natural?|¿Qué bajo sigue I–vi–ii–V–I en G?|¿Cuál añade D a Cmaj7?|¿Cuál toca juntas las notas de cada acorde?|¿Cuál empieza en C/G con G en el bajo?|¿Cuál mantiene C y E al cambiar G por A?|Imagina una carrera. ¿Cuál tiene un pulso más rápido?|¿Qué anuncio repite las mismas tres notas?|Marca el pulso. ¿Qué marcha lleva un ritmo constante?|En la ceremonia, ¿cuál duplica la melodía una octava abajo?|Para la corte, ¿qué versión añade armonía a la melodía sola?|Ajusta el volumen a tu gusto. ¿Cuál suena más suave?|Escucha las dos y elige.|Elegir|Compara|Escucha la tercera menor. ¿Cuál tiene E♭?",
  de: "Welche Melodie bewegt sich nur in Tonschritten?|Wo hörst du eine reine Quinte ab D?|Bei welchem Dreiklang liegt E in der Mitte?|Wo hörst du Cmaj7 mit H?|Welche Basslinie folgt I–vi–ii–V–I in G?|Wo kommt D zum Cmaj7 dazu?|Wo erklingen die Akkordtöne gleichzeitig?|Was beginnt mit C/G und G im Bass?|Wo bleiben C und E, wenn G zu A wird?|Musik zum Laufen. Welche Version ist schneller?|Welche Werbung wiederholt dieselben drei Töne?|Klopfe mit. Welcher Marsch hält den Puls?|Bei der Feier, wo wird die Melodie eine Oktave tiefer verdoppelt?|Welche höfische Fassung ergänzt die Solomelodie mit Harmonien?|Stelle die Lautstärke angenehm ein. Was klingt leiser?|Höre beides an und wähle.|Auswahl|Vergleiche|Höre die kleine Terz. Welcher Akkord hat Es?",
  ru: "Где мелодия идёт только по ступеням?|Где чистая квинта вверх от D?|В каком трезвучии E в середине?|Где Cmaj7 с нотой си без знака?|Где бас I–vi–ii–V–I в G?|Где к Cmaj7 добавили D?|Где звуки каждого аккорда взяты вместе?|Что начинается с C/G с басом G?|Где C и E остаются, а G меняется на A?|Представь музыку для бега. Какая версия быстрее?|Где в рекламе повторяются те же три ноты?|Отстучи ритм. Какой марш ровнее?|Где на церемонии мелодия дублируется октавой ниже?|Где для дворцовой церемонии к мелодии добавили гармонию?|Выбери удобную громкость. Где играют тише?|Послушай оба варианта и выбери.|Выбор|Сравни|Послушай малую терцию. Где есть E♭?",
  hi: "कौन सी धुन सिर्फ़ पास के स्वरों से चलती है?|D से शुद्ध पंचम की छलाँग कहाँ है?|किस त्रिस्वर के बीच में E है?|स्वाभाविक B वाला Cmaj7 कौन सा है?|G में I–vi–ii–V–I का बास कहाँ है?|Cmaj7 में D कहाँ जुड़ा है?|कहाँ हर कॉर्ड के स्वर साथ बजते हैं?|कौन सा अंश बास G वाले C/G से शुरू होता है?|कहाँ G से A बदलते हुए C और E बने रहते हैं?|दौड़ने की धुन सोचें। कौन सी तेज़ है?|किस विज्ञापन में वही तीन स्वर दोहराते हैं?|ताल दें। किस मार्च की लय स्थिर है?|समारोह में कौन सी धुन एक सप्तक नीचे भी बजती है?|दरबार के लिए किस धुन में स्वर संगति जोड़ी गई है?|आवाज़ आराम से सुनने लायक रखें। कौन सी धीमे स्वर में है?|दोनों सुनकर चुनें।|चुनें|तुलना करें|लघु तृतीय सुनें। किस कॉर्ड में E♭ है?",
  ar: "أي لحن يسير بالدرجات المتجاورة فقط؟|أين تسمع خامسة تامة صاعدة من D؟|أي تآلف ثلاثي فيه E في الوسط؟|أين تسمع Cmaj7 مع B طبيعية؟|أي خط جهير يعزف I–vi–ii–V–I في G؟|أين أضيفت D إلى Cmaj7؟|أين تعزف نغمات كل تآلف معًا؟|أي مقطع يبدأ بتآلف C/G مع G في الجهير؟|أين تثبت C وE بينما تتغير G إلى A؟|تخيّل موسيقى للجري. أي نسخة أسرع؟|أي إعلان يكرر النغمات الثلاث نفسها؟|صفّق مع الإيقاع. أي مسيرة نبضها ثابت؟|في الحفل، أين يتكرر اللحن على بُعد أوكتاف أخفض؟|في حفل القصر، أين أضيف الانسجام إلى اللحن المنفرد؟|اضبط الصوت بمستوى مريح. أيهما أخفت؟|استمع إلى الاثنين ثم اختر.|اختيار|قارن|اسمع الثالثة الصغيرة. أي تآلف فيه E♭؟",
};
