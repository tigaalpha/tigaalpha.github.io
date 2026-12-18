import React, { useState } from "react";
import { Globe, Sun, Moon, Lock, UserRound, Route, Piano, Music, Trophy, Play, Menu, Check } from "lucide-react";
import { ALL_LANGS, LANG_META } from "./lang-extra";
import dayArt from "./home-art/day.webp";
import nightArt from "./home-art/night.webp";
import "./academy.css";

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

export function AcademyHome({lang, setLang, stage, title, subtitle, count, total, go, resume, parents, menu}) {
  const [night, setNight] = useState(() => {
    try { return localStorage.getItem("tiga-academy-theme") === "dark"; } catch { return false; }
  });
  const [languages, level, play, path, practice, songs, challenges, profile, parent, completed, theme, more] =
    (messages[lang] || messages.en).split("|");
  const nav = [
    [Route, path, "pathway"], [Piano, practice, "today"], [Music, songs, "studio"],
    [Trophy, challenges, "challenging"], [UserRound, profile, "profile"],
  ] as const;
  function toggle() {
    setNight(!night);
    try { localStorage.setItem("tiga-academy-theme", night ? "light" : "dark"); } catch {}
  }
  return <main className="academy" data-night={night} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <svg className="ac-art" aria-hidden="true" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice">
      {/* Both scenes share the exact face, in the original illustration coordinates. */}
      <defs><clipPath id="academy-face">
        <path d="M520 402 Q520 365 570 361 Q614 292 690 321 L732 296 Q771 297 777 340 L799 377 Q837 397 815 443 Q799 474 754 483 L677 503 Q591 508 575 443 Q526 451 520 402Z"/>
      </clipPath></defs>
      <image href={night ? nightArt : dayArt} width="1536" height="1024"/>
      {night && <image href={dayArt} width="1536" height="1024" clipPath="url(#academy-face)"/>}
    </svg>
    <header>
      <button aria-label={more} onClick={menu}><Menu/></button>
      <strong dir="ltr">TIGA ALPHA</strong>
      <label><Globe size={18}/>{LANG_META[lang].name} · {ALL_LANGS.length} {languages}
        <select aria-label={languages} value={lang} onChange={e => setLang(e.target.value)}>
          {ALL_LANGS.map(code => <option key={code} value={code}>{LANG_META[code].name}</option>)}
        </select>
      </label>
      <button aria-label={theme} aria-pressed={night} onClick={toggle}>{night ? <Sun/> : <Moon/>}</button>
      <button aria-label={parent} onClick={parents}><Lock size={18}/><span>{parent}</span></button>
      <button aria-label={profile} onClick={() => go("profile")}><UserRound/></button>
    </header>
    <section>
      <b>{stage ? level + " " + stage : completed}</b>
      <h1>{title}</h1>
      <div>{subtitle}</div>
      <button className="ac-play" onClick={stage ? resume : () => go("pathway")}><Play fill="currentColor"/>{stage ? play : path}</button>
      <small><Check size={18}/> {completed} {count} / {total}</small>
      <progress aria-label={completed} value={count} max={total}/>
    </section>
    <nav>{nav.map(([Icon, name, page]) => <button key={page} onClick={() => go(page)}><Icon/>{name}</button>)}</nav>
  </main>;
}
