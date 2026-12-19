export const COLORWAYS = [
  { key: "default", cost: 0,  glow: "#00b8d4", accent: "#7c4dff", th: "มาตรฐาน", en: "Standard", zh: "标准" },
  { key: "inferno", cost: 30, glow: "#ff5a1f", accent: "#ffd23f", th: "อัคคี",    en: "Inferno",  zh: "烈焰" },
  { key: "toxic",   cost: 30, glow: "#3ddc84", accent: "#c8ff3d", th: "พิษเขียว", en: "Toxic",    zh: "剧毒" },
  { key: "royal",   cost: 45, glow: "#b98cff", accent: "#ff66c4", th: "ราชวงศ์",  en: "Royal",    zh: "皇室" },
  { key: "arctic",  cost: 45, glow: "#7fe8ff", accent: "#e9f6ff", th: "อาร์กติก", en: "Arctic",   zh: "极地" },
  { key: "crimson", cost: 60, glow: "#ff2d55", accent: "#0b0d14", th: "เลือดเข้ม", en: "Crimson",  zh: "赤红" },
  /* The trials pay out roughly 129 Valor once, which would have bought the
     five above outright and left the currency with nothing to be for. These
     three are the sink that one-time payout is aimed at — priced so a full
     trial sweep is a real head start on them and not a purchase of them. */
  { key: "solaris", cost: 90,  glow: "#ffd23f", accent: "#ff8a3c", th: "สุริยะ",   en: "Solaris",  zh: "耀阳" },
  { key: "abyss",   cost: 120, glow: "#2b6cff", accent: "#00f0ff", th: "เหวลึก",  en: "Abyss",    zh: "深渊" },
  { key: "prism",   cost: 160, glow: "#ff66c4", accent: "#7fe8ff", th: "ปริซึม",  en: "Prism",    zh: "棱镜" },
];
export const COLORWAY_KEY = "tg_pvp_colorway";
export function readColorwayKey() { try { return localStorage.getItem(COLORWAY_KEY) || "default"; } catch (e) { return "default"; } }
export const colorwayOf = (key) => COLORWAYS.find(c => c.key === key) || COLORWAYS[0];

export type RobotFinish = { glow:string; accent:string; armorA?:string; armorB?:string };

// A plating owns both armour colours. Valor dyes only change the illuminated inlays.
export function robotFinish(factory: RobotFinish, outfit?: {id?:string; sw?: string[]}, key = readColorwayKey()): RobotFinish {
  const dye = colorwayOf(key);
  const [armorA, armorB] = outfit?.id === "out-tshirt" ? [] : outfit?.sw || [];
  const base = dye.key === "default" ? factory : dye;
  return { armorA, armorB, glow: base.glow, accent: base.accent };
}
