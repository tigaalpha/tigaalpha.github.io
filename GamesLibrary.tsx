import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import {
  Gamepad2,
  Music2,
  Play,
  Crosshair,
  Swords,
  Orbit,
  Shield,
  Map as MapIcon,
  Trophy,
  Star,
} from "lucide-react";
import { by } from "./lang-extra";
import { gameLabels } from "./AcademyHome";
import { journeyWords } from "./journey-copy";
import { readLab } from "./path-lab";
import { worlds, stageKey, medals } from "./music-journey";
import { Gem, labWords } from "./PathLab";
import "./games-library.css";

// The catalogue owns order, preview artwork and routing. Keep game engines off the shelf.
const MusicJourney = React.lazy(() => import("./MusicJourney"));
type GameCard = {
  id: string;
  title: string;
  art: string;
  gem?: number;
  journey?: boolean;
};
const arcade: GameCard[] = [
  { id: "alien", title: "Alien Hunt", art: "alien" },
  { id: "robot", title: "Robot Adventure 3D", art: "robot" },
  { id: "adventure", title: "Adventure", art: "adventure" },
  { id: "arena", title: "PvP Arena", art: "arena" },
];
const music: GameCard[] = [
  { id: "training", title: "60s", art: "training", gem: 3 },
  ...worlds.slice(0, 4).map(({ id, name, art }) => ({
    id,
    title: name,
    art,
    journey: true,
  })),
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
      {item.id === "training" && <Gem n={item.gem} />}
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
  level,
  onSongs,
}) {
  const [game, select] = useState(null);

  const w = labWords(lang);
  const t = journeyWords(lang);
  const book = React.useMemo(() => readLab(owner).quest || {}, [owner, game]);
  function launch(item) {
    position.current = shelf.current.scrollTop;
    select(item);
  }
  const text = by(labels, lang).split("|");
  const sections = [
    { id: "arcade", title: text[1], Icon: Gamepad2, items: arcade },
    { id: "music", title: text[0], Icon: Music2, items: music },
  ];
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
      <React.Suspense
        fallback={
          <div className="room-loading" role="status">
            •••
          </div>
        }
      >
        <MusicJourney
          key={owner}
          {...{ owner, lang, guestStart, topics, onLesson, level, onSongs }}
          entry={game}
          onClose={() => select(null)}
        />
      </React.Suspense>
    );
  return (
    <div
      ref={shelf}
      aria-label={gameLabels[lang] || gameLabels.en}
      className="pathpage games-library"
    >
      {sections.map(({ id, title, Icon, items }) => (
        <section key={id} aria-label={title}>
          <h2>
            <Icon />
            {title}
            {id === "music" && (
              <span className="gc-world-links">
                <button
                  onClick={() => launch({ screen: "map" })}
                  aria-label={t[0]}
                >
                  <MapIcon size={17} />
                  {t[0]}
                </button>
                <button
                  onClick={() => launch({ screen: "collection" })}
                  aria-label={t[1]}
                >
                  <Trophy size={17} />
                  {medals(book).length}/5
                </button>
              </span>
            )}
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
                  item.journey ? select(item) : onArena(item.id);
                }}
              >
                <Clip item={item} />
                {item.journey && book.stars?.[stageKey(item.id, 0)] > 0 && (
                  <span className="gc-earned">
                    <Star size={11} fill="#ffbb4b" />{" "}
                    {Array.from(
                      { length: 6 },
                      (_, n) => book.stars?.[stageKey(item.id, n)] || 0
                    ).reduce((a, b) => a + b, 0)}
                  </span>
                )}
                <strong>
                  {item.title}
                  {item.id === "training" ? " · " + w[15] : ""}
                </strong>
                {item.journey && (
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
