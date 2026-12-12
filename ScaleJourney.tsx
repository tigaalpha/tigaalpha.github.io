/* ── ScaleJourney.tsx ──
   The small surfaces of the scale journey (round 2, 2026-12-11). The rules live in scale-progress.ts (pure) and the marks in
   scale-progress-store.ts; nothing here decides a mark or pays anything, it only shows what those two files say.

     ScaleStartTile   the one guided step of card 01 on the Pathway: "Start here: C Major", "Next: G Major",
                      "Next: C Major, lights off", "Keep it: C Major". A full-width row above the pickers, never inside
                      .keypanel (three test scripts index `.keypanel button`).
     ScaleKeyMarks    the marks of one key for the chosen scale type, on its key tile: the left hand's mark on the left
                      in orange, the right hand's on the right in blue (the colours the keyboards use for the two hands).
                      The row is direction:ltr in every language, like the keyboard it describes.
     ScalePips        "1 Listen  2 Lights on  3 Lights off" on the Teacher card, each step filled once its mark is held.

   Owner decision 4 of 2026-12-11 lives here as two device flags, both "open once, stays open on this device":
     tg_scale_pick_open     the scale type and key pickers of card 01, folded behind "Choose another scale"
     tg_teacher_tools_open  the Teacher page's record bar and octave select, folded behind "More tools"
   (cloud-sync.ts lists both as device only.)

   The CSS is this file's own string (SCALE_CSS), put into the page by the two screens that use it, the way OctaveStage.tsx
   carries OCTAVE_CSS: the app's shared stylesheet was another package's file in this round. */
import { SCALE_GLYPH, scaleLevel } from "./scale-progress";
import type { Hand, Lvl, ScaleMap, ScaleStep } from "./scale-progress";
import { scaleName } from "./scale-progress-store";
import { pickT } from "./lang-extra";

export const SCALE_PICK_KEY = "tg_scale_pick_open";
export const TEACHER_TOOLS_KEY = "tg_teacher_tools_open";
/* a fold that was opened once stays open on this device; where storage refuses, it is open for this page only */
export function foldOpened(key: string): boolean { try { return localStorage.getItem(key) === "1"; } catch (e) { return false; } }
export function rememberFold(key: string): void { try { localStorage.setItem(key, "1"); } catch (e) {} }

/* the length of a scale drill as Practice plays it: the lesson's notes up and back down (8 notes -> 15); a lesson that
   already comes back by itself (melodic minor: 15 notes, first = last) is played as written. `mirrorAll`: a build whose
   practice hook still mirrors every scale lesson (the one before this round's practice engine), where that round is 29. */
export function scaleDrillLen(notes: any, mirrorAll = false): number {
  const n = Array.isArray(notes) ? notes.length : 0;
  if (n < 2) return n;
  return !mirrorAll && n > 2 && notes[0] === notes[n - 1] ? n : n * 2 - 1;
}

/* the black keys of a scale, in the order they are met and as the lesson spells them ("F♯", "B♭"): the notes of the
   sharps-only table the synth plays (`notes`) that carry a "#", printed with the lesson's own spelling (`spelled`) */
export function scaleBlackKeys(notes: any, spelled: any): string[] {
  const out: string[] = [];
  if (!Array.isArray(notes)) return out;
  notes.forEach((n: any, i: number) => {
    if (typeof n !== "string" || n.indexOf("#") < 0) return;
    const raw = Array.isArray(spelled) && typeof spelled[i] === "string" ? spelled[i] : n;
    const name = raw.replace(/\d+$/, "").replace(/#/g, "♯").replace(/^([A-Ga-g])b$/, "$1♭");
    if (out.indexOf(name) < 0) out.push(name);
  });
  return out;
}

/* words shared by the three surfaces (and by the Teacher card in SenseiView.tsx) */
export const handWord = (hand: Hand | string, lang: string): string =>
  hand === "left" ? pickT(lang, "มือซ้าย", "left hand", "左手") : pickT(lang, "มือขวา", "right hand", "右手");
export const lightsOffWord = (lang: string): string => pickT(lang, "ปิดไฟ", "Lights off", "关灯");
export const lightsOnWord = (lang: string): string => pickT(lang, "เปิดไฟ", "Lights on", "开灯");
const markWord = (level: Lvl, lang: string): string =>
  level >= 3 ? pickT(lang, "ยังจำได้ในวันถัดมา", "Kept on a later day", "隔天还记得")
    : level === 2 ? lightsOffWord(lang)
    : pickT(lang, "เล่นตามไฟ", "With lights", "跟着灯弹");
/* "+10 🪙 the first time": the first-time reward of a mark, shown BEFORE the round (owner decision 1 of 2026-12-11). Word for word the
   line the practice screen and its result use for the same reward (firstTimeLine in PracticeOverlay.tsx, one catalogue entry), so the
   promise made before the round reads exactly like the one met after it. */
export const firstTimeWord = (amount: number, lang: string): string =>
  pickT(lang, `+${amount} 🪙 ในครั้งแรก`, `+${amount} 🪙 the first time`, `第一次 +${amount} 🪙`);

/* How many SCALES are played from memory (🌙 or ☀️ with either hand), for card 01's face: "🌙 3 from memory" counts scales, the
   unit the card names (the Thai line says "สเกล"). scaleCounts() counts scale-and-hand pairs (C Major with both hands is 2 there),
   which is the right number for the journey's own rules and the wrong one for this line. */
export function scalesFromMemory(map: ScaleMap): number {
  if (!map || typeof map !== "object") return 0;
  let n = 0;
  for (const id of Object.keys(map)) {
    const cut = id.indexOf("/");
    if (cut <= 0 || cut === id.length - 1) continue;
    const typeId = id.slice(0, cut), keyId = id.slice(cut + 1);
    if (scaleLevel(map, { typeId, keyId, hand: "right" }) >= 2 || scaleLevel(map, { typeId, keyId, hand: "left" }) >= 2) n++;
  }
  return n;
}

export const SCALE_CSS = `
.atpopup-ok.sj-tile{grid-column:1/-1;display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:12px 14px;border-radius:14px;text-align:start;letter-spacing:0;background:var(--pw-go,linear-gradient(180deg,#b85632,#a34a2a));color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 8px 16px -10px rgba(160,70,35,.8);transition:transform .15s}
.atpopup-ok.sj-tile:active{transform:scale(.985)}
.sj-tile-go{flex:0 0 auto;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.24);display:flex;align-items:center;justify-content:center;font-size:14px;line-height:1}
.sj-tile-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}
.sj-tile-t{font-size:16px;font-weight:800;line-height:1.25}
.sj-tile-s{font-size:12px;font-weight:700;line-height:1.35}
.sj-tile-r{flex:0 0 auto;max-width:42%;font-size:11px;font-weight:800;line-height:1.25;background:rgba(255,255,255,.24);border-radius:12px;padding:4px 9px;text-align:center}
.keypanel.sj-fold{grid-column:1/-1;background:transparent;border:0;padding:0;margin-top:0;overflow:visible;animation:none}
.keypanel.sj-fold::before{display:none}
.keybtn.sj-more{flex-direction:row;gap:8px;width:100%;min-height:44px;padding:8px 12px;background:transparent;border:1px dashed var(--bd4);border-radius:12px;color:var(--muted);font-family:var(--f-app);font-size:12px;font-weight:700;line-height:1.3}
.keybtn.sj-more:hover{transform:none;box-shadow:none;border-color:var(--ac,#d97757);color:var(--clay-ink,#b5532f)}
.keybtn.sj-more:hover::after{opacity:0}
.sj-marks{position:absolute;top:2px;left:3px;right:3px;display:flex;justify-content:space-between;align-items:flex-start;direction:ltr;pointer-events:none;line-height:1;z-index:1}
.sj-slot{min-width:16px;height:15px;display:flex;align-items:center;justify-content:center}
.sj-mark{display:block;font-size:11px;line-height:1;padding:1px 2px 3px;border-radius:5px}
.sj-slot[data-scale-slot="l"] .sj-mark{background:hsla(28,100%,60%,.22);box-shadow:inset 0 -2px 0 hsl(28,100%,55%)}
.sj-slot[data-scale-slot="r"] .sj-mark{background:hsla(198,100%,60%,.22);box-shadow:inset 0 -2px 0 hsl(198,100%,50%)}
.sj-legend{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:3px 8px;direction:ltr;margin:0 0 8px;font-family:var(--f-app);font-size:9.5px;font-weight:700;line-height:1.3;color:var(--muted)}
.sj-legend>span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.sj-legend-w{flex:1 0 100%;justify-content:center;white-space:normal!important;text-align:center;font-weight:600}
.sj-sw{display:inline-block;width:12px;height:9px;border-radius:3px}
.sj-sw[data-scale-slot="l"]{background:hsla(28,100%,60%,.22);box-shadow:inset 0 -2px 0 hsl(28,100%,55%)}
.sj-sw[data-scale-slot="r"]{background:hsla(198,100%,60%,.22);box-shadow:inset 0 -2px 0 hsl(198,100%,50%)}
.sj-dot{position:absolute;bottom:4px;right:5px;width:4px;height:4px;border-radius:50%;background:var(--clay-ink,#b5532f);opacity:.38;pointer-events:none}
.sj-pips{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 3px}
.sj-pip{display:inline-flex;align-items:center;gap:4px;font-family:var(--f-app);font-size:11px;font-weight:700;line-height:1.3;color:var(--muted);border:1px solid var(--bd4);border-radius:999px;padding:3px 9px;white-space:nowrap}
.sj-pip[data-done="1"]{color:var(--clay-ink,#b5532f);border-color:#d9775777;background:rgba(217,119,87,.1)}
.sj-fact{display:block;font-size:12px;line-height:1.35;color:var(--text2)}
.sj-first{display:block;font-size:12px;font-weight:700;line-height:1.35;color:var(--clay-ink,#b5532f)}
.sj-quiet{align-self:flex-start;background:none;border:0;min-height:40px;padding:6px 0 0;color:var(--clay-ink,#b5532f);font-family:var(--f-app);font-size:12.5px;font-weight:700;line-height:1.3;text-align:start;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.sj-toolsbtn{align-self:center;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:6px 14px;background:none;border:1px dashed var(--bd4);border-radius:999px;color:var(--muted);font-family:var(--f-app);font-size:12px;font-weight:700;line-height:1.3;cursor:pointer}
`;

/* The one guided step of card 01. `fresh`: no mark is held anywhere yet, so a new step reads "Start here" and not "Next".
   `notes`: the real length of the round (15). `reward`: the first-time reward that round would pay, 0 for none. */
export function ScaleStartTile({ step, lang, fresh = false, notes = 15, reward = 0, onGo }: { step: ScaleStep; lang: string; fresh?: boolean; notes?: number; reward?: number; onGo: (step: ScaleStep) => void }) {
  const name = scaleName(step.typeId, step.keyId, lang);
  const hand = handWord(step.hand, lang);
  const count = notes + " " + pickT(lang, "โน้ต", "notes", "个音");   // the word alone is in the catalogue already; a "{0} notes" pattern would catch every English string that ends in "notes"
  let title: string, sub: string;
  if (step.kind === "check") {
    title = pickT(lang, `ทบทวน: ${name}`, `Keep it: ${name}`, `巩固：${name}`);
    sub = [hand, pickT(lang, "ปิดไฟ", "lights off", "关灯"), count].join(" · ");
  } else if (step.kind === "continue") {
    title = pickT(lang, `ต่อไป: ${name} แบบปิดไฟ`, `Next: ${name}, lights off`, `下一步：${name}，关灯`);
    sub = [hand, count].join(" · ");
  } else {
    title = fresh ? pickT(lang, `เริ่มที่นี่: ${name}`, `Start here: ${name}`, `从这里开始：${name}`) : pickT(lang, `ต่อไป: ${name}`, `Next: ${name}`, `下一步：${name}`);
    sub = [hand, pickT(lang, `${notes} โน้ต ขึ้นแล้วลง`, `${notes} notes, up and back`, `${notes} 个音，上行再下行`)].join(" · ");
  }
  return (
    <button type="button" className="atpopup-ok sj-tile" data-scale-tile={step.kind} onClick={() => onGo(step)}>
      <span className="sj-tile-go" aria-hidden="true"><span className="rtlflip">▶</span></span>
      <span className="sj-tile-tx">
        <span className="sj-tile-t">{title}</span>
        <span className="sj-tile-s">{sub}</span>
      </span>
      {reward > 0 && <span className="sj-tile-r" data-scale-reward={reward}>{firstTimeWord(reward, lang)}</span>}
    </button>
  );
}

/* The marks of one key of one scale type, for its key tile: the highest mark of each hand. Draws nothing for a key that
   holds no mark. The parent tile must be position:relative (a .keybtn is). */
export function ScaleKeyMarks({ map, typeId, keyId, lang }: { map: ScaleMap; typeId: string; keyId: string; lang: string }) {
  const l = scaleLevel(map, { typeId, keyId, hand: "left" }), r = scaleLevel(map, { typeId, keyId, hand: "right" });
  if (!l && !r) return null;
  const slot = (side: "l" | "r", level: Lvl) => (
    <span className="sj-slot" data-scale-slot={side}>
      {level > 0 && <span className="sj-mark" data-scale-mark={level} role="img" aria-label={handWord(side === "l" ? "left" : "right", lang) + ": " + markWord(level, lang)}>{SCALE_GLYPH[level]}</span>}
    </span>
  );
  return <span className="sj-marks" data-scale-marks={keyId}>{slot("l", l)}{slot("r", r)}</span>;
}

/* What the marks on the key tiles mean, one small line under them, drawn only while the chosen type shows a mark: which corner is
   which hand, and the three marks in the words the rest of the journey uses. Left to right in every language, like the tiles. */
export function ScaleMarksLegend({ lang }: { lang: string }) {
  return (
    <div className="sj-legend" data-scale-legend="1">
      <span><i className="sj-sw" data-scale-slot="l" aria-hidden="true" /> {handWord("left", lang)}</span>
      <span>{handWord("right", lang)} <i className="sj-sw" data-scale-slot="r" aria-hidden="true" /></span>
      <span className="sj-legend-w">{[1, 2, 3].map(l => SCALE_GLYPH[l] + " " + markWord(l as Lvl, lang)).join(" · ")}</span>
    </div>
  );
}

/* "1 Listen  2 Lights on  3 Lights off" for the scale and hand on the Teacher page. Listening is never measured, so its
   pip is only a step; the other two fill once their mark is held (the third shows the sun once it was kept on a later day). */
export function ScalePips({ level, lang }: { level: Lvl; lang: string }) {
  const pips = [
    { n: "①", t: pickT(lang, "ฟัง", "Listen", "听"), done: false, g: "" },
    { n: "②", t: lightsOnWord(lang), done: level >= 1, g: SCALE_GLYPH[1] },
    { n: "③", t: lightsOffWord(lang), done: level >= 2, g: SCALE_GLYPH[level >= 3 ? 3 : 2] },
  ];
  return (
    <span className="sj-pips" data-scale-pips={level}>
      {pips.map((p, i) => (
        <span key={i} className="sj-pip" data-done={p.done ? "1" : "0"}>
          <span aria-hidden="true">{p.done ? p.g : p.n}</span> {p.t}
        </span>
      ))}
    </span>
  );
}
