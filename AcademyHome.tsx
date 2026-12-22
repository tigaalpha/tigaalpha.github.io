import React from "react";
import { UserRound, Route, Piano, Music, Gamepad2 } from "lucide-react";
import "./aurora.css";
import "./rose-pearl.css";

const messages = {
  th: "ภาษา|ด่าน|เล่นต่อ|เส้นทาง|ฝึกซ้อม|เพลง|ท้าทาย|โปรไฟล์|ผู้ปกครอง|บทที่ผ่าน|สลับธีม|เมนู",
  en: "languages|Stage|Continue|Path|Practice|Songs|Challenges|Profile|Parents|Completed|Switch theme|Menu",
  zh: "种语言|关卡|继续|路线|练习|歌曲|挑战|我的|家长|已完成|切换主题|菜单",
  ja: "言語|ステージ|続ける|コース|練習|曲|挑戦|自分|保護者|完了|テーマ切替|メニュー",
  ko: "개 언어|단계|계속|학습|연습|곡|도전|프로필|보호자|완료|테마 변경|메뉴",
  ru: "языков|Этап|Далее|Путь|Практика|Песни|Вызовы|Профиль|Родителям|Пройдено|Сменить тему|Меню",
  hi: "भाषाएँ|चरण|जारी रखें|मार्ग|अभ्यास|गीत|चुनौती|प्रोफ़ाइल|अभिभावक|पूर्ण|थीम बदलें|मेन्यू",
  es: "idiomas|Etapa|Continuar|Ruta|Práctica|Canciones|Retos|Perfil|Familia|Completado|Cambiar tema|Menú",
  fr: "langues|Étape|Continuer|Parcours|Exercices|Titres|Défis|Profil|Parents|Terminé|Changer le thème|Menu",
  ar: "لغة|المرحلة|متابعة|المسار|تدريب|أغانٍ|تحديات|حسابي|الوالدان|مكتمل|تغيير المظهر|القائمة",
  de: "Sprachen|Stufe|Weiter|Lernweg|Üben|Lieder|Aufgaben|Profil|Eltern|Abgeschlossen|Design wechseln|Menü",
};

export const themeLabel = lang => (messages[lang] || messages.en).split("|")[10];

export const gameLabels = {
  th:"เกม", en:"Games", zh:"游戏", ja:"ゲーム", ko:"게임", ru:"Игры",
  hi:"खेल", es:"Juegos", fr:"Jeux", ar:"ألعاب", de:"Spiele",
};

function destinations(lang) {
  const [, , , path, practice, songs, , profile] = (messages[lang] || messages.en).split("|");
  return [
    [Route, path, "pathway"], [Piano, practice, "today"], [Music, songs, "songs"],
    [Gamepad2, gameLabels[lang] || gameLabels.en, "games"], [UserRound, profile, "profile"],
  ] as const;
}

// The same five destinations remain within reach from every learning room.
export function AcademyDock({lang, page, studioView, go}) {
  const active = page === "studio" && studioView === "songs" ? "songs"
    : ["today","studio","eargym","reading","myclass"].includes(page) ? "today" : page;
  return <nav className="room-dock">
    {destinations(lang).map(([Icon,name,target]) =>
      <button key={target} type="button" aria-current={active === target ? "page" : undefined}
        onClick={() => go(target)}><Icon size={22}/><span>{name}</span></button>)}
  </nav>;
}
