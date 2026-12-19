import React from "react";
import { House as HomeIcon, Sun, Moon, Play, Lock, UserRound, Route, Piano, Music, Trophy, Gamepad2 } from "lucide-react";
import { pickT } from "./lang-extra";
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

const gameLabels = {
  th:"เกม", en:"Games", zh:"游戏", ja:"ゲーム", ko:"게임", ru:"Игры",
  hi:"खेल", es:"Juegos", fr:"Jeux", ar:"ألعاب", de:"Spiele",
};

function destinations(lang) {
  const [, , , path, practice, songs, , profile] = (messages[lang] || messages.en).split("|");
  return [
    [Route, path, "pathway"], [Piano, practice, "today"], [Music, songs, "songs"],
    [Gamepad2, gameLabels[lang] || gameLabels.en, "pvp"], [UserRound, profile, "profile"],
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

export function RoomHero({page,studioView,lang,lc,level,night,toggle,home}) {
  const [, , , path, practice, songs, challenges, profile] = (messages[lang] || messages.en).split("|");
  const names = {
    today:practice, studio:studioView === "songs" ? lc.studioPlayAlong : lc.studioTitle,
    challenging:challenges,profile,coach:"AI Daily Mentor",blog:pickT(lang,"บล็อก","Blog","博客"),
    reading:lc.studioSight,eargym:pickT(lang,"ฝึกหู","Ear training","听力训练"),
    gamepage:pickT(lang,"เกมดนตรี","Music Games","音乐游戏"),
    insights:pickT(lang,"ผลการฝึก","Insights","练习分析"),report:lc.pdTitle,
    myclass:pickT(lang,"ห้องเรียน","My class","我的课堂"),school:"TIGA School",
  };
  const scene = page === "studio" && studioView === "songs" ? "songs"
    : ["challenging","profile","insights","report","gamepage"].includes(page) ? "awards"
    : ["studio","today","eargym","coach"].includes(page) ? "practice" : "learn";
  return <aside className="room-hero" data-scene={scene}>
    <div className="room-art" aria-hidden="true"/>
    <div className="room-actions">
        <button type="button" onClick={home} aria-label="TIGA ALPHA"><HomeIcon size={18}/><span>TIGA ALPHA</span></button>
      <button type="button" onClick={toggle} aria-label={themeLabel(lang)} aria-pressed={night}>{night ? <Sun size={18}/> : <Moon size={18}/>}</button>
    </div>
    <div className="room-caption">
      <h1>{names[page] || "TIGA ALPHA"}</h1>
      <div className="room-level"><Trophy size={15}/> Lv. {level}

      </div>
    </div>
  </aside>;
}

// The lesson card stays in the same scroll container as the course.
// The caller supplies the existing stage action, including unlock rules.
export function PearlPath({lang, title, night, toggle, parents, stage, number, done, total, resume}) {
  const [, level, play, path, , , , , parent, completed] = (messages[lang] || messages.en).split("|");
  return <section className="pearl-path" aria-label={title || path}>
    <div className="pearl-scene" aria-hidden="true" />
    <div className="pearl-heading">
      <button type="button" aria-label={parent} onClick={parents}><Lock size={18}/></button>
      <div><h1>{title || path}</h1><small>{completed} <b dir="ltr">{done} / {total}</b></small></div>
      <button type="button" onClick={toggle} aria-label={themeLabel(lang)} aria-pressed={night}>
        {night ? <Sun size={20}/> : <Moon size={20}/>}
      </button>
    </div>
    <div className="pearl-lesson">
      {stage ? <>
        <small>{level} {String(number).padStart(2,"0")}</small>
        <h2>{stage.title}</h2>
        {stage.subtitle && <p>{stage.subtitle}</p>}
        <button type="button" onClick={resume}><Play size={16} fill="currentColor"/>{play}</button>
      </> : <><Trophy size={34}/><h2>{completed} {done} / {total}</h2></>}
    </div>
  </section>;
}
