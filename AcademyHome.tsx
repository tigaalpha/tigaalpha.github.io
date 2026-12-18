import React from "react";
import { House as HomeIcon, ChevronDown, Sun, Moon, Lock, UserRound, Route, Piano, Music, Trophy, Gamepad2, Play, Menu, Check } from "lucide-react";
import { ALL_LANGS, LANG_META, pickT } from "./lang-extra";
import dayArt from "./home-art/day.webp";
import nightArt from "./home-art/night.webp";
import "./academy.css";
import "./aurora.css";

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
    [Gamepad2, gameLabels[lang] || gameLabels.en, "gamepage"], [UserRound, profile, "profile"],
  ] as const;
}

export function AcademyHome({lang, setLang, stage, title, subtitle, count, total, go, resume, parents, menu, night, toggle}) {
  const [languages, level, play, path, , , , profile, parent, completed, theme, more] =
    (messages[lang] || messages.en).split("|");
  return <main className="academy" data-night={night} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <svg className="ac-art" aria-hidden="true" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice">
      {/* Both scenes share the exact face, in the original illustration coordinates. */}
      <defs><clipPath id="academy-face">
        <path d="M550 426 Q535 410 541 377 L562 332 L609 322 Q650 299 713 307 L733 301 L773 335 L808 381 Q842 409 804 448 Q763 490 684 492 L607 495 Q554 486 550 426Z"/>
      </clipPath></defs>
      <image href={night ? nightArt : dayArt} width="1536" height="1024"/>
      {night && <image href={dayArt} width="1536" height="1024" clipPath="url(#academy-face)"/>}
    </svg>
    <header>
      <button aria-label={more} onClick={menu}><Menu/></button>
      <strong dir="ltr">TIGA ALPHA</strong>
      <button aria-label={theme} aria-pressed={night} onClick={toggle}>{night ? <Sun/> : <Moon/>}</button>
      <button aria-label={parent} onClick={parents}><Lock size={18}/><span>{parent}</span></button>
      <button className="ac-profile" aria-label={profile} onClick={() => go("profile")}><UserRound/></button>
      <label className="ac-flag" title={LANG_META[lang].name}>
        <span aria-hidden="true">{LANG_META[lang].flag}</span><ChevronDown size={13} aria-hidden="true"/>
        <select aria-label={ALL_LANGS.length + " " + languages} value={lang} onChange={e => setLang(e.target.value)}>
          {ALL_LANGS.map(code => <option key={code} value={code} lang={code}>{LANG_META[code].flag} {LANG_META[code].name}</option>)}
        </select>
      </label>
    </header>
    <section>
      <b>{stage ? level + " " + stage : completed}</b>
      <h1>{title}</h1>
      <div>{subtitle}</div>
      <button className="ac-play" onClick={stage ? resume : () => go("pathway")}><Play fill="currentColor"/>{stage ? play : path}</button>
      <small><Check size={18}/> {completed} {count} / {total}</small>
      <progress aria-label={completed} value={count} max={total}/>
    </section>
    <nav>{destinations(lang).map(([Icon, name, page]) => <button key={page} onClick={() => go(page)}><Icon/>{name}</button>)}</nav>
  </main>;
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

export function RoomHero({page,studioView,lang,lc,level,done,total,night,toggle,home}) {
  const [, , , path, practice, songs, challenges, profile] = (messages[lang] || messages.en).split("|");
  const names = {
    pathway:lc.navPath || path, today:practice, studio:studioView === "songs" ? lc.studioPlayAlong : lc.studioTitle,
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
        {page === "pathway" && <><progress value={done} max={total} aria-label={path}/><b>{done} / {total}</b></>}
      </div>
    </div>
  </aside>;
}
