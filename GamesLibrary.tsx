import React, { useLayoutEffect, useRef } from "react";
import { Gamepad2 } from "lucide-react";
import { by } from "./lang-extra";
import { gameLabels } from "./AcademyHome";
import "./games-library.css";

const arcade = [
  { id: "alien", title: "Alien Hunt" },
  { id: "adventure", title: "Adventure" },
  { id: "arena", title: "PvP Arena" },
] as const;

const labels = {
  th: "อาร์เคด|เล่นเลย",
  en: "Arcade|Play",
  zh: "街机|开始",
  ja: "アーケード|プレイ",
  ko: "아케이드|시작",
  ru: "Аркады|Играть",
  hi: "आर्केड|खेलें",
  es: "Arcade|Jugar",
  fr: "Arcade|Jouer",
  ar: "أركيد|العب",
  de: "Arcade|Spielen",
};

export function GamesLibrary({ lang, onArena, position }) {
  const [heading, play] = by(labels, lang).split("|");
  const shelf = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = shelf.current;
    if (el) el.scrollTop = position.current;
  }, [position]);

  return (
    <div ref={shelf} aria-label={gameLabels[lang] || gameLabels.en} className="pathpage games-library">
      <section aria-label={heading}>
        <h2><Gamepad2 />{heading}<small dir="ltr">01 / NEON RAID</small></h2>
        <div className="gc-grid">
          {arcade.map(({ id, title }) => (
            <button
              type="button"
              key={id}
              className="gc-tile"
              aria-label={title + " · " + play}
              data-game={id}
              onClick={() => {
                if (shelf.current) position.current = shelf.current.scrollTop;
                onArena(id);
              }}
            >
              <span className="gc-art" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
