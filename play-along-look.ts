/* ── play-along-look.ts ──
   ONE source of colour for Play Along (owner, 2026-12-12: "make Play Along more minimal and more modern but LESS cyberpunk,
   in the colours of the main mode: white when the app is white, dark when it is dark, easy to look at and easy to
   understand"). The learners are 8 to 20 years old.

   Two looks, one choice per device (tg_pa_look, the ready screen's "More options"):
     clean  (the default) — the app's own surface and ink: the stage, the HUD, the keys, the pause sheet and the result
            read the same tokens the Learning Pathway does (--bg --card --card2 --text --text2 --muted --bd* --clay*),
            so light mode is a light stage and dark mode a dark one, and a change of mode while a song is open re-colours
            it (the canvas re-bakes once; nothing is computed per frame).
     night  — the neon city and the nine futuristic places of play-along-stage.ts / future-scenes.ts (owner, 2026-10-12:
            "ten backdrops, a different one at random for each song"), exactly as they were.

   The hand colours stay the owner's (music-engine HAND_HUE: right hand blue 198, left hand orange 28); on the clean stage
   they are TUNED per mode so a bar reads at 3:1 or more against the stage and its letter inside it: a deep shade on the
   light stage (white letters), the bright one on the dark stage (deep-ink letters). Everything here is plain computation
   on strings, so the theme check and the hook use the same numbers. ── */

export type PaLook = "clean" | "night";
export const LOOK_LS = "tg_pa_look";
export function readLookPref(): PaLook {
  try { return localStorage.getItem(LOOK_LS) === "night" ? "night" : "clean"; } catch (e) { return "clean"; }
}
export function writeLookPref(v: PaLook) { try { localStorage.setItem(LOOK_LS, v === "night" ? "night" : "clean"); } catch (e) {} }
/* the app's mode, as App.tsx sets it (document.documentElement.dataset.theme = "dark" | "light") */
export function appIsDark(): boolean { try { return document.documentElement.dataset.theme === "dark"; } catch (e) { return false; } }

/* ── colour arithmetic (strings in, strings out) ── */
export function rgbOf(s: string): number[] | null {
  const t = String(s || "").trim();
  let m = /^#([0-9a-f]{3,8})$/i.exec(t);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map(c => c + c).join("");
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), a];
  }
  m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/i.exec(t);
  if (m) { const a = m[4] == null ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]); return [+m[1], +m[2], +m[3], a]; }
  m = /^hsla?\(\s*([\d.]+)[,\s]+([\d.]+)%[,\s]+([\d.]+)%/i.exec(t);
  if (m) return [...hslToRgb(+m[1], +m[2], +m[3]), 1];
  return null;
}
export function hslToRgb(h: number, s: number, l: number): number[] {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}
const lin = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
export function luminance(c: number[]): number { return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]); }
export function contrast(a: number[], b: number[]): number { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
/* a over b (a's alpha), as an opaque rgb */
export function over(a: number[], b: number[]): number[] { const al = a[3] == null ? 1 : a[3]; return [0, 1, 2].map(i => Math.round(a[i] * al + b[i] * (1 - al))); }
export function mix(a: number[], b: number[], t: number): number[] { return [0, 1, 2].map(i => Math.round(a[i] * (1 - t) + b[i] * t)); }
export const rgba = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${+a.toFixed(3)})`;
export const hexOf = (c: number[]) => "#" + c.slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

/* ── the hands, tuned per mode ── */
export function handInk(hue: number, dark: boolean): string {
  const warm = hue < 100;   // 28: the left hand's orange; 198: the right hand's blue
  if (dark) return warm ? `hsl(${hue},100%,60%)` : `hsl(${hue},100%,62%)`;
  return warm ? `hsl(${hue - 6},85%,40%)` : `hsl(${hue + 1},90%,36%)`;
}
/* what is written INSIDE a bar of that colour: white on the deep light-mode shade, deep ink on the bright dark-mode one */
export const handLabel = (dark: boolean) => (dark ? "#0b1620" : "#ffffff");
export const handColorFor = (hand: string, dark: boolean) => handInk(hand === "left" ? 28 : 198, dark);

/* ── the palette the clean stage is painted from: the app's tokens, read once per bake ──
   el: anything inside the app root (.tg), where the tokens live (--clay* and --sh* are set on .tg itself). */
export type StagePal = {
  dark: boolean; key: string;
  bg: number[]; card: number[]; card2: number[]; ink: number[]; ink2: number[]; muted: number[]; accent: number[]; accentInk: number[];
  stageTop: string; stageBot: string; shelf: string; lane: string; blackLane: string; octave: string; grid: string; gridBar: string; hit: string;
  hand: (hue: number) => string; label: string;
};
const FALLBACK = {
  light: { bg: "#faf9f5", card: "#ffffff", card2: "#f5f4f0", text: "#141413", text2: "#4a463f", muted: "#6e6a60", clay: "#d97757", clayInk: "#a8502f" },
  dark: { bg: "#0d0d0c", card: "#171615", card2: "#1e1c1a", text: "#faf9f5", text2: "#c9c6bd", muted: "#928f86", clay: "#d97757", clayInk: "#e8957a" },
};
export function readStagePalette(el?: Element | null, darkIn?: boolean): StagePal {
  const dark = darkIn != null ? !!darkIn : appIsDark();
  const fb = dark ? FALLBACK.dark : FALLBACK.light;
  let cs: CSSStyleDeclaration | null = null;
  try { const root = el || document.querySelector(".tg") || document.documentElement; cs = getComputedStyle(root as Element); } catch (e) {}
  const tok = (name: string, d: string) => { let v = ""; try { v = cs ? cs.getPropertyValue(name).trim() : ""; } catch (e) {} const c = rgbOf(v); return c ? over(c, rgbOf(d)) : rgbOf(d); };
  const bg = tok("--bg", fb.bg), card = tok("--card", fb.card), card2 = tok("--card2", fb.card2);
  const ink = tok("--text", fb.text), ink2 = tok("--text2", fb.text2), muted = tok("--muted", fb.muted);
  const accent = tok("--clay", fb.clay), accentInk = tok("--clay-ink", fb.clayInk);
  // one very soft gradient, baked once: the page's own ground, a breath darker toward the keys (lighter in dark mode)
  const stageTop = hexOf(bg), stageBot = hexOf(mix(bg, ink, dark ? 0.035 : 0.028));
  const pal: StagePal = {
    dark, key: "",
    bg, card, card2, ink, ink2, muted, accent, accentInk,
    stageTop, stageBot,
    shelf: hexOf(mix(card2, ink, dark ? 0.04 : 0.03)),
    lane: rgba(ink, dark ? 0.08 : 0.07), blackLane: rgba(ink, dark ? 0.03 : 0.022), octave: rgba(ink, dark ? 0.15 : 0.13),
    grid: rgba(ink, dark ? 0.07 : 0.06), gridBar: rgba(ink, dark ? 0.13 : 0.11), hit: hexOf(accent),
    hand: (hue: number) => handInk(hue, dark), label: handLabel(dark),
  };
  pal.key = ["c", dark ? 1 : 0, stageTop, stageBot, pal.hit, hexOf(ink)].join("|");
  return pal;
}

/* ── the reading staff in the clean look (music-engine PlayAlongStaff `pal`): printed ink on the app's card, the note to play
   in the accent; a hit note green, a missed one red (the sheet view's verdicts) ── */
export function staffPalette(dark: boolean) {
  if (dark) return {
    line: "rgba(250,249,245,.38)", ink: "rgba(250,249,245,.85)", label: "rgba(250,249,245,.55)", labelSoft: "rgba(250,249,245,.42)", brace: "rgba(250,249,245,.6)",
    bar: "rgba(250,249,245,.5)", ledgerPast: "rgba(250,249,245,.2)",
    past: "rgba(250,249,245,.28)", current: "#f0a184", future: "rgba(250,249,245,.9)", hit: "#4fd39a", miss: "#ff8a7a",
    curBg: "rgba(217,119,87,.2)", curMark: "#e8957a", finger: "#e8957a", fingerPast: "rgba(232,149,122,.35)",
  };
  return {
    line: "rgba(20,20,19,.34)", ink: "rgba(20,20,19,.82)", label: "rgba(20,20,19,.55)", labelSoft: "rgba(20,20,19,.42)", brace: "rgba(20,20,19,.6)",
    bar: "rgba(20,20,19,.45)", ledgerPast: "rgba(20,20,19,.2)",
    past: "rgba(20,20,19,.28)", current: "#c4623f", future: "rgba(20,20,19,.86)", hit: "#2f9e6b", miss: "#d0453a",
    curBg: "rgba(217,119,87,.14)", curMark: "#d97757", finger: "#a8502f", fingerPast: "rgba(168,80,47,.35)",
  };
}
