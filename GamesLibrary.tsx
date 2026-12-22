import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import {
  Gamepad2,
  Music2,
  Play,
  Crosshair,
  Swords,
  Orbit,
  Shield,
} from "lucide-react";
import { by } from "./lang-extra";
import { gameLabels } from "./AcademyHome";
import { Gem, labWords, PathLab } from "./PathLab";
import "./games-library.css";

// The catalogue owns order, preview artwork and routing. Keep game engines off the shelf.
const music = [
  { id: "scale", title: "Scale Rush", art: "rush", gem: 12 },
  { id: "interval", title: "Echo Quest", art: "echo", gem: 2 },
  { id: "blockchord", title: "Chord Forge", art: "forge", gem: 6 },
  { id: "progression", title: "Bass Trail", art: "trail", gem: 5 },
];
const arcade = [
  { id: "alien", title: "Alien Hunt", art: "alien" },
  { id: "robot", title: "Robot Adventure 3D", art: "robot" },
  { id: "adventure", title: "Adventure", art: "adventure" },
  { id: "arena", title: "PvP Arena", art: "arena" },
  { id: "training", title: "60s", art: "training", gem: 3 },
];
const labels = {
  th: "เกมดนตรี|อาร์เคด|เล่นเลย",
  en: "Music games|Arcade|Play",
  zh: "音乐游戏|街机|开始",
  ja: "音楽ゲーム|アーケード|プレイ",
  ko: "음악 게임|아케이드|시작",
  ru: "Музыкальные игры|Аркады|Играть",
  hi: "संगीत खेल|आर्केड|खेलें",
  es: "Juegos de música|Arcade|Jugar",
  fr: "Jeux musicaux|Arcade|Jouer",
  ar: "ألعاب الموسيقى|أركيد|العب",
  de: "Musikspiele|Arcade|Spielen",
};
const examples = {
  rush: ["C", "D", "E"],
  echo: ["♪", "♪", "♫"],
  forge: ["C", "E", "G"],
  trail: ["C", "Am", "Dm", "G"],
  training: ["1", "2", "3", "4"],
};
const sights = {
  alien: Crosshair,
  arena: Swords,
  robot: Shield,
  adventure: Orbit,
};
function Clip({ item }) {
  const Sight = sights[item.art];
  const notes = examples[item.art];
  return (
    <span className={"gc-clip gc-" + item.art} aria-hidden="true">
      <span className="gc-scene" />
      {item.gem != null && <Gem n={item.gem} />}
      {notes ? (
        <span className="gc-preview">
          {notes.map((note, i) => (
            <b style={{ animationDelay: i * 0.55 + "s" }} key={i}>
              {note}
            </b>
          ))}
        </span>
      ) : (
        <>
          <span className="gc-streak" />
          {Sight && <Sight className="gc-sight" strokeWidth={1.6} />}
        </>
      )}
    </span>
  );
}
export function GamesLibrary({
  owner,
  lang,
  topics,
  onLesson,
  onArena,
  guestStart,
  position,
}) {
  const [game, select] = useState(null);

  const w = labWords(lang);
  const text = by(labels, lang).split("|");
  const shelf = useRef(null);
  useLayoutEffect(() => {
    if (shelf.current) shelf.current.scrollTop = position.current;
  }, [game]);
  useEffect(() => {
    if (!shelf.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries)
        target.classList.toggle("gc-still", !isIntersecting);
    });
    shelf.current
      .querySelectorAll(".gc-clip")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [game]);
  if (game)
    return (
      <PathLab
        guestStart={guestStart}
        owner={owner}
        lang={lang}
        initial={game.id}
        entry="game"
        gameTitle={game.title}
        topics={topics.filter((t) => t.id === game.id)}
        onLesson={onLesson}
        onClose={() => select(null)}
      />
    );
  return (
    <div
      ref={shelf}
      aria-label={gameLabels[lang] || gameLabels.en}
      className="pathpage games-library"
    >
      {[music, arcade].map((items, index) => (
        <section key={index}>
          <h2>
            {index ? <Gamepad2 /> : <Music2 />}
            {text[index]}
          </h2>
          <div className="gc-grid">
            {items.map((item) => (
              <button
                type="button"
                key={item.id}
                className="gc-tile"
                data-game={item.id}
                onClick={() => {
                  position.current = shelf.current.scrollTop;
                  index ? onArena(item.id) : select(item);
                }}
              >
                <Clip item={item} />
                <strong>
                  {item.title}
                  {item.id === "training" ? " · " + w[15] : ""}
                </strong>
                {!index && (
                  <small>{topics.find((t) => t.id === item.id)?.title}</small>
                )}
                <span className="gc-play">
                  <Play size={13} fill="currentColor" />
                  {text[2]}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
