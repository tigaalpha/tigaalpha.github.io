/* ── pet-lab.tsx ──
   A digital pet you keep alive between practice sessions, and that fights
   beside your chassis in the arena.

   The creatures are ORIGINAL. The brief named Digimon and Pokémon as the
   feeling to aim for, and that is what they are aimed at — pocket monsters
   with a cyborg build — but they are not those characters and none of them is
   a redraw of one: those are somebody else's, and shipping copies of them in
   a paid app is not a thing to do to a customer. What is borrowed is the
   GENRE: a small creature with a strong silhouette, a type, a favourite food,
   and a body that changes as it grows.

   Twelve species from a parts system rather than twelve hand-drawn creatures.
   A build, a head, an ear, a tail, an eye and a palette combine into something
   reads as its own animal, every one of them lit by the same rig as the
   robots and the gear, so a pet standing next to a chassis looks like it came
   out of the same workshop. Hand-drawing twelve would have been twelve
   chances to drift.

   Care is time-based and computed from a timestamp, so it runs while the app
   is closed: hunger, cleanliness, coat and mood all fall, mess accumulates on
   the floor when cleanliness does, and every one of them is something you fix
   by doing the thing it is named after. ── */

import { useState, useEffect, useRef, useCallback, memo } from "react";
import { ItemArt } from "./item-art";
import { SpaceStage, prefetchSpace } from "./space-stage";


import { pickT, xl } from "./lang-extra";
/* ══════════════════════ species ══════════════════════ */

/* ── the type wheel ──
   Six elements had been declared since the pets shipped, each with a name in
   three languages and a colour, and not one of them ever decided anything: the
   type was a label on a card. It is a ring now — each element beats exactly one
   and loses to exactly one, so every pet is strong somewhere and soft somewhere
   and which one you bring is a choice rather than a skin.

     ember burns flora · flora cracks steel · steel earths volt
     volt scrambles aether · aether slips past frost · frost quenches ember */
export const TYPE_BEATS = {
  ember: "flora", flora: "steel", steel: "volt",
  volt: "aether", aether: "frost", frost: "ember",
};
/** 1 = a beats b · -1 = b beats a · 0 = neither. */
export function typeMatchup(a, b) {
  if (!a || !b || a === b) return 0;
  if (TYPE_BEATS[a] === b) return 1;
  if (TYPE_BEATS[b] === a) return -1;
  return 0;
}
/** What a type's command does when you send the pet in. */
export const TYPE_CMD = {
  volt:   { k: "stagger", th: "ช็อต",     en: "Jolt",    zh: "电击" },
  ember:  { k: "burn",    th: "เผา",      en: "Scorch",  zh: "灼烧" },
  frost:  { k: "slow",    th: "แช่แข็ง",  en: "Chill",   zh: "冰缓" },
  flora:  { k: "heal",    th: "ฟื้นฟู",   en: "Bloom",   zh: "回复" },
  steel:  { k: "guard",   th: "ตั้งเกราะ", en: "Bulwark", zh: "护盾" },
  aether: { k: "gauge",   th: "อัดพลัง",  en: "Surge",   zh: "充能" },
};

export const PET_TYPES = {
  volt:  { th: "สายไฟฟ้า", en: "Volt",  zh: "电元", c: "#ffd23f" },
  ember: { th: "สายเพลิง", en: "Ember", zh: "焰元", c: "#ff7a3c" },
  frost: { th: "สายน้ำแข็ง", en: "Frost", zh: "霜元", c: "#5ce1ff" },
  flora: { th: "สายพฤกษา", en: "Flora", zh: "草元", c: "#3ddc84" },
  steel: { th: "สายเหล็ก", en: "Steel", zh: "钢元", c: "#8fa6c8" },
  aether:{ th: "สายอีเธอร์", en: "Aether", zh: "以太", c: "#a86bff" },
};

// Keep the original inventory keys. Retired species retain their own save and path.
export const PET_SPECIES = [
  ["sparkit","Rift Tiger","volt","pf-cell","dmg","#50edff","เสือเขี้ยวดาบเกราะไทเทเนียม","Titanium sabertooth with cyan optics","钛甲剑齿虎"],
  ["cindra","Hellhound","ember","pf-coal","dmg","#ff3251","หมาป่าเกราะดำแกนพลังเพลิง","Obsidian wolf with a crimson reactor","赤焰机械狼"],
  ["nimbo","Sky Razor","frost","pf-ice","guard","#ac65ff","เหยี่ยวปีกใบมีดพลาสมา","Falcon with plasma blade wings","紫电战鹰"],
  ["bolton","Iron Rhino","steel","pf-bolt","guard","#ffaa28","แรดเกราะหนักนอพลังงาน","Heavy assault rhino with a molten horn","熔角装甲犀"],
  ["lumen","Void Fox","aether","pf-prism","sp","#ff4cda","จิ้งจอกสามหางพลังงานนีออน","Fox with three neon tails","霓虹三尾狐"],
].map(([id,en,type,food,bonus,color,dth,den,dzh],index)=>({
  id,en,th:en,zh:en,type,food,bonus,sw:[color,"#10172b"],dth,den,dzh,index,look:"cool",code:"PT-0"+(index+1)
}));
const legacyTypes = {'sparkit': 'volt', 'cindra': 'ember', 'nimbo': 'frost', 'verdle': 'flora', 'bolton': 'steel', 'lumen': 'aether', 'zapaw': 'volt', 'pyrix': 'ember', 'glacio': 'frost', 'mossel': 'flora', 'cogsy': 'steel', 'astrel': 'aether', 'bunbun': 'volt', 'puffle': 'frost', 'beepo': 'steel', 'tofu': 'flora', 'pompom': 'ember', 'cloudi': 'aether', 'mochee': 'flora', 'wobble': 'volt', 'snowpea': 'frost', 'sunnie': 'ember', 'noctis': 'aether', 'raijin': 'volt', 'obsidian': 'steel', 'vulkar': 'ember', 'zephyr': 'frost', 'thornix': 'flora', 'voidra': 'aether', 'ferrox': 'steel', 'kaisen': 'volt', 'umbrix': 'frost'};
const direct = id => PET_SPECIES.find(p=>p.id===id);
function roster(){
  const current=readPet();
  const pets=current?[current,...readBox()]:readBox();
  const slots=new Map();
  for(const pet of pets) if(direct(pet.species)) slots.set(pet.species,pet.species);
  // Reserve existing catalog IDs first. Stable order keeps bindings when switching pets.
  for(const pet of pets.sort((a,b)=>a.species.localeCompare(b.species))){
    if(slots.has(pet.species)) continue;
    const free=PET_SPECIES.filter(sp=>!Array.from(slots.values()).includes(sp.id));
    const slot=free.find(sp=>sp.type===legacyTypes[pet.species])||free[0];
    if(slot) slots.set(pet.species,slot.id);
  }
  return slots;
}
export function petById(id){
  return direct(id)||direct(roster().get(id))||PET_SPECIES.find(sp=>sp.type===legacyTypes[id])||PET_SPECIES[0];
}

/* Each species eats one thing in particular. Feeding the favourite is worth
   double bond — which is the whole reason to learn what your pet likes. */
export const PET_FOODS = [
  { id: "pf-chow",  art: "battery", cost: 30,  sw: ["#b8c2d4", "#2a3346"], th: "อาหารรวมมิตร", en: "Standard Chow", zh: "通用饲料", any: true },
  { id: "pf-cell",  art: "battery", cost: 90,  sw: ["#ffe14d", "#4a3200"], th: "เซลล์ประจุหวาน", en: "Sweet Charge Cell", zh: "甜味电芯" },
  { id: "pf-coal",  art: "torch",   cost: 90,  sw: ["#ff8a4c", "#3a0d00"], th: "ถ่านเรืองไฟ", en: "Glow Coal", zh: "辉光炭" },
  { id: "pf-ice",   art: "orb",     cost: 90,  sw: ["#8fe8ff", "#0d3a5c"], th: "ลูกอมน้ำแข็ง", en: "Frost Drop", zh: "冰霜糖" },
  { id: "pf-seed",  art: "atom",    cost: 90,  sw: ["#6fe39b", "#0d3a24"], th: "เมล็ดพลังชีวะ", en: "Bio Seed", zh: "生机种子" },
  { id: "pf-bolt",  art: "rivets",  cost: 90,  sw: ["#cdd6e6", "#3a4459"], th: "น็อตเคลือบน้ำผึ้ง", en: "Honeyed Bolts", zh: "蜜渍螺钉" },
  { id: "pf-prism", art: "orb",     cost: 90,  sw: ["#c7a6ff", "#2a1050"], th: "เศษปริซึม", en: "Prism Shard", zh: "棱镜碎片" },
  { id: "pf-feast", art: "fusion",  cost: 300, sw: ["#ffd23f", "#ff9a3c"], th: "มื้อใหญ่ประจำสัปดาห์", en: "Grand Feast", zh: "盛宴", any: true, big: true },
];
export const foodById = (id) => PET_FOODS.find(f => f.id === id);

/* What a pet is worth in the arena. Small on purpose: a pet should be a
   reason to come back daily, not a second shop that decides fights. */
export const PET_BONUS = {
  dmg:   { k: "dmg",   v: 0.10, th: "ดาเมจ +10%", en: "+10% damage", zh: "伤害 +10%" },
  guard: { k: "guard", v: 0.12, th: "รับดาเมจ -12%", en: "-12% damage taken", zh: "受伤 -12%" },
  heal:  { k: "heal",  v: 0.04, th: "ฟื้นเลือดต้นยกทุกยก", en: "Heal at the start of each wave", zh: "每波开始回血" },
  sp:    { k: "sp",    v: 0.15, th: "เกจสกิลเต็มเร็ว +15%", en: "+15% skill gauge", zh: "技能槽 +15%" },
};

/* ══════════════════════ save + decay ══════════════════════ */

const KEY = "tg_pet";
const HOUR = 3600e3;
/* Per-hour fall. Slow enough that a day away is a pet that needs looking
   after rather than a pet that has been ruined. */
const DECAY = { hunger: 4.2, clean: 3.4, coat: 2.6, mood: 3.8 };
export const PET_MAX = 100;

export function readPet() {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (!v || !v.species) return null;
  return decay(v);
}
export function writePet(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

/** Bring a saved pet up to now. Everything falls; mess appears as cleanliness
    drops, which is what makes cleaning a chore you actually have to do. */
export function decay(v) {
  const now = Date.now();
  const h = Math.max(0, (now - (v.seen || now)) / HOUR);
  if (h < 0.01) return v;
  const out = { ...v, seen: now };
  for (const k of ["hunger", "clean", "coat", "mood"]) {
    out[k] = Math.max(0, Math.min(PET_MAX, (v[k] == null ? PET_MAX : v[k]) - DECAY[k] * h));
  }
  // one mess per four hours of neglect, capped so it never looks hopeless
  const want = Math.min(6, Math.floor(h / 4) + (out.clean < 40 ? 1 : 0));
  const have = (v.mess || []).length;
  const mess = (v.mess || []).slice();
  for (let i = have; i < want; i++) {
    mess.push({ id: now + "-" + i, x: 12 + Math.random() * 74, y: 62 + Math.random() * 26 });
  }
  out.mess = mess;
  return out;
}

/* ── the stable ─────────────────────────────────────────────────────────────
   A pet used to be a single record in a single slot: hatched once, kept for
   ever, and that was the whole system. A second pet has to go somewhere, so
   the ones you are not carrying live here. The ACTIVE pet stays exactly where
   it always was, under `tg_pet`, which means every existing reader — the
   arena bonus, the profile pod, the care page — finds its pet without knowing
   the stable exists at all. */
const BOX = "tg_petbox";
export function readBox() {
  try {
    const v = JSON.parse(localStorage.getItem(BOX) || "[]");
    return Array.isArray(v) ? v.filter(x => x && x.species) : [];
  } catch (e) { return []; }
}
function writeBox(v) { try { localStorage.setItem(BOX, JSON.stringify(v)); } catch (e) {} }
function announce() { try { window.dispatchEvent(new Event("tg-pet")); } catch (e) {} }

/** Everything owned, the one being carried first. */
export function allPets() {
  const a = readPet();
  const list=(a ? [a] : []).concat(readBox().map(decay));
  const seen=new Set();
  return list.filter(p=>{
    const id=petById(p.species).id;
    if(seen.has(id))return false;
    seen.add(id);return true;
  });
}
export function ownsSpecies(id) {
  return Array.from(roster().values()).includes(id);
}
export function carriedSpecies(){ const a=readPet();return a?petById(a.species).id:null; }

/** Take on a species. It goes straight to your side if you have no pet at
    all, and into the stable if you do — buying a companion should never
    silently put down the one you already have. */
export function adoptPet(speciesId) {
  if (ownsSpecies(speciesId)) return false;
  const p = newPet(speciesId);
  if (!readPet()) writePet(p); else writeBox([...readBox(), p]);
  announce();
  return true;
}

/** Carry a different one. The pet you put down keeps everything — its name,
    its bond, how hungry it is, the mess it made — because a pet swapped out
    is not a pet thrown away, and it will still be hungry when you come back
    to it. Its decay clock keeps running: a stabled pet is a neglected one. */
export function carryPet(speciesId) {
  const cur = readPet();
  if (cur && cur.species === speciesId) return false;
  const box = readBox();
  const i = box.findIndex(p => p && (p.species === speciesId || petById(p.species).id === speciesId));
  if (i < 0) return false;
  const next = box[i];
  writeBox(cur ? box.slice(0, i).concat(box.slice(i + 1), [cur]) : box.slice(0, i).concat(box.slice(i + 1)));
  writePet(decay(next));
  announce();
  return true;
}

/* Every pet costs the same. Their arena bonuses are deliberately small and
   deliberately comparable, so a price ladder would be pricing a preference —
   and which animal you want to look after is not a thing to charge more for.
   The first one is still free out of the hatchery. */
export const PET_COST = 1500;

export function newPet(speciesId) {
  return {
    species: speciesId, name: "", born: Date.now(), seen: Date.now(),
    hunger: 80, clean: 90, coat: 85, mood: 80, bond: 0, mess: [], fed: {},
  };
}

/* Bond is the pet's own experience track: care raises it, and it is the only
   thing that grows the creature. */
export const petLevel = (bond) => {
  const lv = Math.max(1, Math.floor(Math.sqrt(Math.max(0, bond) / 26)) + 1);
  const at = (n) => 26 * (n - 1) * (n - 1);
  return { lv, into: bond - at(lv), need: at(lv + 1) - at(lv), pct: (bond - at(lv)) / (at(lv + 1) - at(lv)) };
};
/* The three named stages are just milestones on the same continuous curve —
   the body changes every level, this is only what to call it. */
/* Five named stages now, not three. The body still changes every level; these
   are the five moments worth announcing. */
export const PET_STAGES = 5;
export const petStage = (bond) => {
  const lv = petLevel(bond).lv;
  return lv >= 18 ? 5 : lv >= 13 ? 4 : lv >= 8 ? 3 : lv >= 4 ? 2 : 1;
};
export const STAGE_NAME = [
  null,
  { th: "ฟักใหม่", en: "Hatchling", zh: "初生" },
  { th: "เติบโต", en: "Youngling", zh: "成长" },
  { th: "ชำนาญ", en: "Adept", zh: "熟练" },
  { th: "แชมเปียน", en: "Champion", zh: "冠军" },
  { th: "ผู้ตื่นรู้", en: "Ascendant", zh: "觉醒" },
];
/** The level a stage begins at — used to show how far the next form is. */
export const STAGE_AT = [0, 1, 4, 8, 13, 18];
export const petHappy = (p) => Math.round(((p.hunger + p.clean + p.coat + p.mood) / 4));

/* ══════════════════════ the creature ══════════════════════ */

export const PET_ARTLV = 20;
export const nextGrowth = lv => lv>=PET_ARTLV ? null : {
  lv:lv+1, th:"พลังเรืองแสงเพิ่มขึ้น",en:"Brighter reactor glow",zh:"能量辉光增强"
};

// Source bounds in the shared transparent atlas, excluding neighbouring tails.
const frames=[[4,237,422,338],[422,185,435,390],[860,170,459,405],[1302,194,442,375],[1760,170,412,406]];
export const PetArt = memo(function PetArt({species,level=1,stage=1,mood=80,size=undefined,className="",yaw=0,travel=null,leader=false,action=""}){
  const sp=petById(species);
  const [x,y,w,h]=frames[sp.index];
  const canvas=useRef(null),current=useRef(null);
  current.current={yaw,travel,leader,action};
  const [loaded,setLoaded]=useState("");
  useEffect(()=>{
    let dead=false,stop;
    import("./companion-view").then(({mountPet})=>{
      if(!dead)stop=mountPet(canvas.current,sp.index,()=>current.current,()=>setLoaded(sp.id));
    }).catch(()=>{if(!dead)setLoaded("fallback:"+sp.id)});
    return ()=>{dead=true;stop?.()};
  },[sp.id]);
  const tilt=Math.sin(yaw*Math.PI/180);
  const glow=Math.min(7,Math.max(level,stage)*.34);
  const fallback=typeof window==="undefined" || loaded==="fallback:"+sp.id;
  return <>
    {!fallback && <canvas key={sp.id} ref={canvas} role="img" aria-label={sp.en} data-model={loaded===sp.id?sp.id:undefined}
      className={`pa companion3d ${className}`} style={{display:"block",width:size||"100%",height:size||"100%",filter:mood<35?"saturate(.6)":undefined}}/>}
    {fallback && <svg className={`pa cy-pet ${className}`} data-companion={sp.id} viewBox={`${x} ${y} ${w} ${h}`}
    width={size||"100%"} height={size||"100%"} preserveAspectRatio="xMidYMax meet" overflow="hidden"
    style={{display:"block",filter:`saturate(${mood<35?.55:1}) drop-shadow(0 0 ${glow}px ${sp.sw[0]}88)`,transform:yaw?`perspective(600px) rotateY(${tilt*22}deg)`:undefined}}
    role="img" aria-label={sp.en}>
    <svg x={x} y={y} width={w} height={h} style={{width:w,height:h}} viewBox={`${x} ${y} ${w} ${h}`} overflow="hidden">
      <image href="./img/cyber-five.png" width="2172" height="724"/>
    </svg>
  </svg>} </>;
});
export function PetThumb({species,level=1,mood=80,px}){
  return <PetArt species={species} level={level} mood={mood}/>;
}

/* ══════════════════════ the pantry ══════════════════════ */

/* Food is a CONSUMABLE, so it deliberately does not live in the shop's `owned`
   list — that list is a flat set of ids and has no notion of a count, and
   bolting quantities onto it would have broken every category that uses it.
   The pantry is its own little counter map instead. */
const BAG = "tg_petbag";
export function readPetBag() {
  try { const v = JSON.parse(localStorage.getItem(BAG) || "null"); if (v && typeof v === "object") return v; } catch (e) {}
  return { "pf-chow": 3 };   // enough to get a new pet through its first day
}
export function writePetBag(v) { try { localStorage.setItem(BAG, JSON.stringify(v)); } catch (e) {} }

/** What the pet is worth in the arena right now. A neglected pet gives
    nothing — that is the whole point of the care loop, and it is why the
    bonus is read fresh at the start of every fight rather than cached. */
/* ── branching evolution ──
   Growth was one line: every pet of a species ended up identical at level 20.
   Three times on the way up — entering stage 2, 3 and 4 — the pet asks which
   way it is going, and the two answers are genuinely different animals by the
   end. Eight endings per species instead of one, and the choice is permanent,
   which is what makes it a choice rather than a menu.

   The path is stored per species, so a stable of pets each keep their own. */
const PATH_KEY = "tg_petpath";
export const PET_PATHS = [
  { at: 2, a: { id: "swift",   th: "สายว่องไว", en: "Swift",   zh: "迅捷", dmg: 0.9,  gauge: 1.25, guard: 1.0 },
           b: { id: "sturdy",  th: "สายทนทาน", en: "Sturdy",  zh: "坚韧", dmg: 1.0,  gauge: 0.9,  guard: 1.3 } },
  { at: 3, a: { id: "wild",    th: "สายดุร้าย", en: "Wild",    zh: "狂野", dmg: 1.3,  gauge: 1.0,  guard: 0.9 },
           b: { id: "keen",    th: "สายเฉียบ",  en: "Keen",    zh: "锐敏", dmg: 1.0,  gauge: 1.3,  guard: 1.0 } },
  { at: 4, a: { id: "radiant", th: "สายรุ่งโรจน์", en: "Radiant", zh: "辉耀", dmg: 1.15, gauge: 1.15, guard: 1.0 },
           b: { id: "umbral",  th: "สายเงามืด",  en: "Umbral",  zh: "暗影", dmg: 1.25, gauge: 1.0,  guard: 1.1 } },
];
export function readPaths() {
  try { const v = JSON.parse(localStorage.getItem(PATH_KEY) || "null"); if (v && typeof v === "object") return v; } catch (e) {}
  return {};
}
export function pathsOf(speciesId) { const v = readPaths()[speciesId]; return Array.isArray(v) ? v : []; }
export function choosePath(speciesId, idx, which) {
  const all = readPaths();
  const cur = Array.isArray(all[speciesId]) ? all[speciesId].slice() : [];
  cur[idx] = which;
  all[speciesId] = cur;
  try { localStorage.setItem(PATH_KEY, JSON.stringify(all)); } catch (e) {}
  try { window.dispatchEvent(new Event("tg-pet")); } catch (e) {}
}
/** The branch this pet is standing at right now, or null if none is due. */
export function pendingPath(p) {
  if (!p) return null;
  const st = petStage(p.bond), taken = pathsOf(p.species);
  for (let i = 0; i < PET_PATHS.length; i++) {
    if (st >= PET_PATHS[i].at && !taken[i]) return { idx: i, ...PET_PATHS[i] };
  }
  return null;
}
/** Multipliers earned from the branches already taken. */
export function pathMul(speciesId) {
  const taken = pathsOf(speciesId);
  const m = { dmg: 1, gauge: 1, guard: 1 };
  taken.forEach((w, i) => {
    const P = PET_PATHS[i]; if (!P || !w) return;
    const arm = w === "b" ? P.b : P.a;
    m.dmg *= arm.dmg; m.gauge *= arm.gauge; m.guard *= arm.guard;
  });
  return m;
}
/** The names of the branches taken, for the id card. */
export function pathNames(speciesId) {
  return pathsOf(speciesId).map((w, i) => (PET_PATHS[i] ? (w === "b" ? PET_PATHS[i].b : PET_PATHS[i].a) : null)).filter(Boolean);
}

/* ── the room ──
   A pet with nowhere to live is a sprite on a background. Eight pieces, bought
   with coins and drawn rather than photographed, so they take the same light as
   everything else in the app. Owning is the whole mechanic — no placement grid,
   because a grid turns a two-second decoration into a chore. */
const ROOM_KEY = "tg_petroom";
export const FURNITURE = [
  { id: "rug",    cost: 120, th: "\u0e1e\u0e23\u0e21",        en: "Rug",         zh: "\u5730\u6bef" },
  { id: "lamp",   cost: 180, th: "\u0e42\u0e04\u0e21\u0e44\u0e1f",      en: "Lamp",        zh: "\u843d\u5730\u706f" },
  { id: "plant",  cost: 220, th: "\u0e15\u0e49\u0e19\u0e44\u0e21\u0e49",     en: "Plant",       zh: "\u76c6\u683d" },
  { id: "shelf",  cost: 260, th: "\u0e0a\u0e31\u0e49\u0e19\u0e27\u0e32\u0e07\u0e02\u0e2d\u0e07", en: "Shelf",       zh: "\u7f6e\u7269\u67b6" },
  { id: "poster", cost: 300, th: "\u0e42\u0e1b\u0e2a\u0e40\u0e15\u0e2d\u0e23\u0e4c",   en: "Poster",      zh: "\u6d77\u62a5" },
  { id: "bed",    cost: 420, th: "\u0e40\u0e15\u0e35\u0e22\u0e07\u0e19\u0e2d\u0e19",   en: "Bed",         zh: "\u5c0f\u5e8a" },
  { id: "piano",  cost: 700, th: "\u0e40\u0e1b\u0e35\u0e22\u0e42\u0e19\u0e08\u0e34\u0e4b\u0e27", en: "Toy piano",   zh: "\u73a9\u5177\u94a2\u7434" },
  { id: "window", cost: 900, th: "\u0e2b\u0e19\u0e49\u0e32\u0e15\u0e48\u0e32\u0e07\u0e40\u0e21\u0e37\u0e2d\u0e07", en: "City window", zh: "\u57ce\u5e02\u7a97\u666f" },
];
export function readRoom() {
  try { const v = JSON.parse(localStorage.getItem(ROOM_KEY) || "null"); if (Array.isArray(v)) return v; } catch (e) {}
  return [];
}
export function ownsFurniture(id) { return readRoom().indexOf(id) >= 0; }
export function buyFurniture(id) {
  const v = readRoom();
  if (v.indexOf(id) >= 0) return false;
  v.push(id);
  try { localStorage.setItem(ROOM_KEY, JSON.stringify(v)); } catch (e) {}
  try { window.dispatchEvent(new Event("tg-pet")); } catch (e) {}
  return true;
}

/** The room, drawn behind the pet. Everything owned, all at once. */
export function PetRoom({ owned }) {
  const has = (id) => owned.indexOf(id) >= 0;
  return (
    <svg className="pet-scene" viewBox="0 0 240 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="pr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#233a63" /><stop offset="100%" stopColor="#0e1728" />
        </linearGradient>
      </defs>
      {has("window") && <g>
        <rect x="150" y="14" width="66" height="46" rx="4" fill="#12203a" stroke="#3b5478" strokeWidth="2" />
        <rect x="154" y="18" width="58" height="38" fill="url(#pr-sky)" />
        {[158, 170, 182, 196].map((x, i) => <rect key={x} x={x} y={30 + (i % 2) * 6} width="9" height={26 - (i % 2) * 6} fill="#0d1728" />)}
        {[160, 173, 185, 199].map((x, i) => <rect key={"w" + x} x={x} y={34 + (i % 2) * 6} width="3" height="3" fill="#ffd23f" opacity=".8" />)}
        <path d="M150 37 H216 M183 14 V60" stroke="#3b5478" strokeWidth="2" />
      </g>}
      {has("poster") && <g>
        <rect x="26" y="16" width="42" height="30" rx="3" fill="#241a33" stroke="#6b5a8a" strokeWidth="2" />
        <path d="M34 38 L44 24 L52 34 L60 27" fill="none" stroke="#ff6bd6" strokeWidth="2.4" strokeLinecap="round" />
      </g>}
      {has("shelf") && <g>
        <rect x="20" y="56" width="56" height="5" rx="2" fill="#6b4f34" />
        <rect x="26" y="44" width="8" height="12" fill="#7fe8ff" opacity=".85" />
        <rect x="38" y="47" width="7" height="9" fill="#ffd23f" opacity=".85" />
        <rect x="49" y="42" width="9" height="14" fill="#ff7a9c" opacity=".85" />
      </g>}
      {has("lamp") && <g>
        <ellipse cx="208" cy="76" rx="30" ry="22" fill="#ffd23f" opacity=".13" />
        <rect x="206" y="66" width="4" height="44" fill="#5a6478" />
        <path d="M196 66 L220 66 L214 50 L202 50 Z" fill="#ffd8a0" />
        <ellipse cx="208" cy="112" rx="14" ry="4" fill="#5a6478" />
      </g>}
      {has("plant") && <g>
        <path d="M24 110 L36 110 L34 92 L26 92 Z" fill="#8a5a3c" />
        <path d="M30 92 C18 84 20 68 30 62 C40 68 42 84 30 92 Z" fill="#3ddc84" />
        <path d="M30 88 C20 82 22 72 30 68 C38 72 39 82 30 88 Z" fill="#2fb56c" />
      </g>}
      {has("piano") && <g>
        <rect x="86" y="88" width="56" height="16" rx="3" fill="#1b2233" stroke="#46536e" strokeWidth="1.6" />
        <rect x="90" y="96" width="48" height="8" fill="#f2f6fc" />
        {[96, 104, 112, 120, 128].map(x => <rect key={x} x={x} y="96" width="2.4" height="5" fill="#1b2233" />)}
      </g>}
      {has("bed") && <g>
        <rect x="150" y="90" width="64" height="18" rx="7" fill="#3a4a6a" />
        <rect x="150" y="86" width="24" height="14" rx="6" fill="#e8eefc" opacity=".9" />
      </g>}
      {has("rug") && <ellipse cx="120" cy="116" rx="76" ry="12" fill="#7a4a6a" opacity=".55" />}
    </svg>
  );
}

/* ── expeditions ──
   The one thing a pet in a practice app can do that the app cannot: keep
   working while the app is shut. You send it out, close the tab, and it is
   still gone when you come back — the clock is wall-clock, stored, and read on
   return, so nothing has to be running for time to pass. Longer trips pay
   better and are the only source of the rarer foods.

   One trip at a time, per pet, which is what stops it being an idle-game
   button you tap forty times. */
const EXP_KEY = "tg_petexped";
export const EXPEDITIONS = [
  { id: "park",  mins: 30,  bond: 14, coins: 40,  th: "เดินเล่นในสวน",  en: "Park stroll",   zh: "公园散步" },
  { id: "ruins", mins: 180, bond: 46, coins: 140, th: "สำรวจซากเมือง",  en: "Ruin sweep",    zh: "废墟探索" },
  { id: "deep",  mins: 480, bond: 120, coins: 380, th: "ลงลึกใต้เมือง", en: "Deep descent",  zh: "深层下潜" },
];
export function readExped() {
  try { const v = JSON.parse(localStorage.getItem(EXP_KEY) || "null"); if (v && v.id) return v; } catch (e) {}
  return null;
}
function writeExped(v) {
  try { if (v) localStorage.setItem(EXP_KEY, JSON.stringify(v)); else localStorage.removeItem(EXP_KEY); } catch (e) {}
  try { window.dispatchEvent(new Event("tg-pet")); } catch (e) {}
}
export function sendExped(id) {
  const E = EXPEDITIONS.find(x => x.id === id);
  if (!E || readExped()) return false;
  writeExped({ id, until: Date.now() + E.mins * 60000 });
  return true;
}
/** null while away, or the payout once the clock has run out. */
export function expedDone() {
  const cur = readExped();
  if (!cur) return null;
  if (Date.now() < cur.until) return null;
  return EXPEDITIONS.find(x => x.id === cur.id) || null;
}
export function claimExped() {
  const E = expedDone();
  if (!E) return null;
  writeExped(null);
  const p = readPet();
  if (p) { writePet({ ...p, bond: (p.bond || 0) + E.bond, mood: Math.min(100, (p.mood || 0) + 6) }); }
  return E;
}
/** Milliseconds left, or 0. */
export function expedLeft() {
  const cur = readExped();
  return cur ? Math.max(0, cur.until - Date.now()) : 0;
}

/* ── practice trains it ──
   The pet lived in its own room: bond came only from feeding, washing and
   brushing it, and an hour of real piano did nothing for it at all. That is
   backwards for a companion in a music app — the thing you want rewarded is
   the practising. Every session that pays EXP now pays the pet too, on a
   sliding scale so a long session is worth more than a tap, and capped per day
   so it supplements care rather than replacing it.

   It also remembers WHEN you last practised, which is what C5 reads. */
const TRAIN_KEY = "tg_pettrain";
export const TRAIN_DAILY_CAP = 60;
function readTrain() {
  try { const v = JSON.parse(localStorage.getItem(TRAIN_KEY) || "null"); if (v && typeof v === "object") return v; } catch (e) {}
  return { d: "", got: 0, last: 0 };
}
function writeTrain(v) { try { localStorage.setItem(TRAIN_KEY, JSON.stringify(v)); } catch (e) {} }
const dayKey = () => new Date().toISOString().slice(0, 10);

/** Pay the pet for a practice session. Returns the bond actually granted. */
export function trainPet(exp) {
  const p = readPet();
  if (!p || !exp) return 0;
  const t = readTrain();
  if (t.d !== dayKey()) { t.d = dayKey(); t.got = 0; }
  const want = Math.max(1, Math.min(14, Math.round(exp / 6)));
  const give = Math.max(0, Math.min(want, TRAIN_DAILY_CAP - t.got));
  t.got += give; t.last = Date.now();
  writeTrain(t);
  if (give > 0) {
    // practising also cheers it up — it was waiting for you
    const v = { ...p, bond: (p.bond || 0) + give, mood: Math.min(100, (p.mood || 0) + 4) };
    writePet(v);
    try { window.dispatchEvent(new Event("tg-pet")); } catch (e) {}
  }
  return give;
}
/** Days since you last practised, for the pet to have an opinion about. */
export function daysSincePractice() {
  const t = readTrain();
  if (!t.last) return null;
  return Math.floor((Date.now() - t.last) / 86400000);
}
/** What the pet has to say about your practising, if anything. */
export function practiceMood(lang) {
  const d = daysSincePractice();
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  if (d === null) return null;
  if (d === 0) return { good: true, text: T("วันนี้คุณซ้อมแล้ว — มันดูมีความสุขมาก", "You practised today — it is delighted", "你今天练琴了 — 它很开心") };
  if (d === 1) return { good: true, text: T("มันรอคุณซ้อมอยู่วันนี้", "It is waiting for you to practise today", "它在等你今天练琴") };
  if (d < 4) return { good: false, text: T(`ไม่ได้ซ้อมมา ${d} วันแล้ว มันเริ่มเหงา`, `${d} days without practice — it is getting lonely`, `${d} 天没练琴了 — 它有点寂寞`) };
  return { good: false, text: T(`ไม่ได้ซ้อมมา ${d} วัน มันคิดถึงคุณมาก`, `${d} days without practice — it misses you`, `${d} 天没练琴 — 它很想你`) };
}

export function petBonusOf() {
  const p = readPet();
  if (!p) return null;
  const happy = petHappy(p);
  if (happy < 50) return null;
  const sp = petById(p.species);
  const b = PET_BONUS[sp.bonus];
  if (!b) return null;
  /* a stage-three pet is worth more than a hatchling, and a merely-okay pet
     is worth less than a thriving one */
  const scale = [1, 1, 1.15, 1.4, 1.7, 2.05][petStage(p.bond)] * (happy >= 80 ? 1 : 0.7);
  // the branches it took multiply the axis they were about
  const pm = pathMul(p.species);
  const axis = b.k === "guard" ? pm.guard : b.k === "sp" ? pm.gauge : pm.dmg;
  return { k: b.k, v: b.v * scale * axis, species: sp, happy, stage: petStage(p.bond), paths: pathNames(p.species) };
}

/* ══════════════════════ the care screen ══════════════════════ */

/* Every care action raises one stat. Bond is paid on the ACTUAL rise, not on
   the tap — feeding a full pet is worth nothing — which is what stops the
   whole thing from being a button you mash a hundred times on day one. */
/* Every care action costs coins, and coins only come from practising. That is
   the point of the whole mode: the pet is a reason to go and learn something,
   not a free toy. A full round of care runs 60 coins against a 25-coin daily
   payout, so it stays a net sink — you have to keep earning to keep it well.
   Feeding is not priced here because the food itself was already paid for. */
const CARE = {
  feed:  { stat: "hunger", rise: 34, ic: "🍖", c: "#ff9a4c", cost: 0 },
  bath:  { stat: "clean",  rise: 42, ic: "🫧", c: "#5ce1ff", cost: 20 },
  brush: { stat: "coat",   rise: 40, ic: "🪮", c: "#c7a6ff", cost: 15 },
  play:  { stat: "mood",   rise: 38, ic: "🎾", c: "#3ddc84", cost: 25 },
};
const CARE_TEXT = {
  feed:  { th: "ให้อาหาร", en: "Feed", zh: "喂食" },
  bath:  { th: "อาบน้ำ", en: "Bath", zh: "洗澡" },
  brush: { th: "แปรงขน", en: "Brush", zh: "刷毛" },
  play:  { th: "เล่นด้วย", en: "Play", zh: "玩耍" },
  clean: { th: "เก็บกวาด", en: "Clean up", zh: "打扫" },
};
const STAT_TEXT = {
  hunger: { th: "ความอิ่ม", en: "Fullness", zh: "饱食" },
  clean:  { th: "ความสะอาด", en: "Clean", zh: "清洁" },
  coat:   { th: "ขน", en: "Coat", zh: "毛发" },
  mood:   { th: "อารมณ์", en: "Mood", zh: "心情" },
};

const tr3 = (o, lang) => (o ? (lang === "th" ? o.th : lang === "zh" ? o.zh : xl(lang, o.en)) : "");

/** A small burst of emoji at the pet, so a tap always produces something. */
function useCareFx() {
  const [fx, setFx] = useState([]);
  const seq = useRef(0);
  const pop = useCallback((ic, n = 6) => {
    const born = [];
    for (let i = 0; i < n; i++) {
      born.push({ id: ++seq.current, ic, x: 18 + Math.random() * 64, d: Math.random() * 260, r: (Math.random() - .5) * 46 });
    }
    setFx(f => [...f, ...born]);
    setTimeout(() => setFx(f => f.filter(o => !born.some(b => b.id === o.id))), 1500);
  }, []);
  return { fx, pop };
}

/** The pet on the profile page — a small pod beside the avatar rather than a
    row of its own. It sits where the eye already is (the character block) and
    carries only what would make somebody tap it: the animal, its level, and a
    dot when something needs doing. Everything else lives on the page. */
export const PetPod = memo(function PetPod({ lang, onOpen }) {
  const [pet, setPet] = useState(() => readPet());
  useEffect(() => {
    const sync = () => setPet(readPet());
    window.addEventListener("tg-pet", sync);
    window.addEventListener("focus", sync);
    const t = setInterval(sync, 60000);
    return () => { window.removeEventListener("tg-pet", sync); window.removeEventListener("focus", sync); clearInterval(t); };
  }, []);
  const T = (th, en, zh) => pickT(lang, th, en, zh);

  if (!pet) {
    return (
      <button className="petpod empty" onClick={onOpen} title={T("ห้องเลี้ยงสัตว์ไซบอร์ก", "Cyber Pet Lab", "赛博宠物室")}>
        <span className="pp-art egg">🥚</span>
        <b>{T("ฟักสัตว์เลี้ยง", "Hatch a pet", "孵化宠物")}</b>
      </button>
    );
  }

  const sp = petById(pet.species);
  const need = (pet.mess || []).length > 0 || ["hunger", "clean", "coat", "mood"].some(k => pet[k] < 45);
  return (
    <button className={`petpod${need ? " need" : ""}`} onClick={onOpen}
      style={{ "--pc": sp.sw[0], "--tc": (PET_TYPES[sp.type] || PET_TYPES.steel).c }}
      title={T("ห้องเลี้ยงสัตว์ไซบอร์ก", "Cyber Pet Lab", "赛博宠物室")}>
      <span className="pp-art"><PetArt species={sp.id} level={petLevel(pet.bond).lv} mood={pet.mood} /></span>
      <b>{pet.name || tr3(sp, lang)}</b>
      <i>Lv.{petLevel(pet.bond).lv}</i>
      {need && <em aria-label={T("ต้องการการดูแล", "Needs care", "需要照顾")} />}
    </button>
  );
});
/** The full care screen: hatch, then look after the thing forever. */
/* ── turning the pet ──
   Drag sideways and it turns under your finger; let go and it keeps a little
   of the spin, slowing as if it had weight. A press that never travels is a
   tap, which stays what it always was (a stroke). Renders are batched to one
   per frame, and while it turns the 3D room behind it holds still, so the
   creature always gets the whole frame budget. */
export function usePetTurn(onTap, start = -18) {
  const [yaw, setYaw] = useState(start);
  const [dragging, setDragging] = useState(false);
  const quiet = useRef(false);
  const tapRef = useRef(onTap); tapRef.current = onTap;
  const S = useRef({ down: false, drag: false, x0: 0, y0: 0, yaw0: start, yaw: start, v: 0, lx: 0, lt: 0, raf: 0, coast: 0 });
  useEffect(() => () => { cancelAnimationFrame(S.current.raf); cancelAnimationFrame(S.current.coast); }, []);
  const push = () => {
    const s = S.current;
    if (s.raf) return;
    s.raf = requestAnimationFrame(() => { s.raf = 0; setYaw(Math.round(s.yaw * 2) / 2); });
  };
  const coast = () => {
    const s = S.current;
    let last = performance.now();
    const step = (t) => {
      if (s.down) return;
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
      s.v *= Math.pow(0.035, dt);
      s.yaw += s.v * dt;
      setYaw(Math.round(s.yaw * 2) / 2);
      if (Math.abs(s.v) > 8) s.coast = requestAnimationFrame(step);
      else { quiet.current = false; setDragging(false); }
    };
    s.coast = requestAnimationFrame(step);
  };
  const handlers = {
    onPointerDown(e) {
      const s = S.current;
      cancelAnimationFrame(s.coast);
      s.down = true; s.drag = false; s.x0 = e.clientX; s.y0 = e.clientY; s.yaw0 = s.yaw; s.v = 0; s.lx = e.clientX; s.lt = performance.now();
      // a finger on the creature: the room holds still from this moment, not
      // from whenever the touch turns out to be a drag
      quiet.current = true;
    },
    onPointerMove(e) {
      const s = S.current;
      if (!s.down) return;
      const dx = e.clientX - s.x0;
      if (!s.drag) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - s.y0)) return;
        s.drag = true; quiet.current = true; setDragging(true);
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
      }
      s.yaw = s.yaw0 + dx * 0.6;
      const now = performance.now(), vdt = (now - s.lt) / 1000;
      if (vdt > 0.001) s.v = s.v * 0.55 + (((e.clientX - s.lx) * 0.6) / vdt) * 0.45;
      s.lx = e.clientX; s.lt = now;
      push();
    },
    onPointerUp() {
      const s = S.current;
      if (!s.down) return;
      s.down = false;
      if (!s.drag) { quiet.current = false; tapRef.current && tapRef.current(); return; }
      if (performance.now() - s.lt > 90) s.v = 0;
      s.v = Math.max(-900, Math.min(900, s.v));
      coast();
    },
    onPointerCancel() {
      const s = S.current;
      s.down = false;
      if (s.drag) coast(); else quiet.current = false;
    },
    onKeyDown(e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const s = S.current;
      s.yaw += e.key === "ArrowLeft" ? -20 : 20;
      setYaw(s.yaw);
    },
  };
  return { yaw, dragging, quiet, handlers };
}

export const PetPage = memo(function PetPage({ lang, coins = 0, onSpend, onReward, onBack, playUi = () => {} }) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const [pet, setPet] = useState(() => readPet());
  const [bag, setBag] = useState(() => readPetBag());
  const [tray, setTray] = useState(false);
  const [pick, setPick] = useState(null);
  const [naming, setNaming] = useState("");
  const [note, setNote] = useState(null);
  const [evo, setEvo] = useState(null);        // the evolution cutscene, when one is playing
  const [expTick, setExpTick] = useState(0);   // re-render the expedition clock
  useEffect(() => { const id = setInterval(() => setExpTick(t => t + 1), 1000); return () => clearInterval(id); }, []);
  const { fx, pop } = useCareFx();

  const save = useCallback((v) => {
    setPet(v); writePet(v);
    try { window.dispatchEvent(new Event("tg-pet")); } catch (e) {}
  }, []);
  const stash = useCallback((v) => { setBag(v); writePetBag(v); }, []);
  const say = useCallback((t) => { setNote(t); setTimeout(() => setNote(n => (n === t ? null : n)), 2200); }, []);

  /* decay keeps running while the screen is open, so a long session still
     shows the pet getting hungry */
  useEffect(() => {
    const t = setInterval(() => setPet(p => (p ? decay(p) : p)), 60000);
    return () => clearInterval(t);
  }, []);

  /* the daily "everything is fine" payout — the reason to come back tomorrow
     rather than to grind today */
  const payDaily = useCallback((v) => {
    /* local date, not toISOString — a UTC boundary would roll the day over
       at 7am in Bangkok, which is exactly when somebody is feeding it */
    const d = new Date();
    const today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    if (v.paid === today) return v;
    if (petHappy(v) < 80 || (v.mess || []).length) return v;
    if (onReward) onReward(40, 25);
    say(T("ดูแลครบวันนี้! +40 EXP +25 Coins", "Fully cared for today! +40 EXP +25 coins", "今日照顾完成！+40 EXP +25 Coins"));
    playUi("reward");
    return { ...v, paid: today };
  }, [onReward, say, playUi, lang]);   // eslint-disable-line react-hooks/exhaustive-deps

  /** One care action. Bond is paid on the real rise, so a full pet pays zero. */
  const care = useCallback((kind, food) => {
    if (!pet) return;
    const C = CARE[kind];
    const cur = pet[C.stat];
    let rise = C.rise, bondMul = 1;
    if (kind === "feed") {
      if (!food) { setTray(true); return; }
      const have = bag[food.id] || 0;
      if (have <= 0) { say(T("ไม่มีอาหารชนิดนี้แล้ว", "You are out of that food", "这种食物已用完")); playUi("wrong"); return; }
      const sp = petById(pet.species);
      const fav = food.id === sp.food;
      rise = food.big ? 100 : fav ? 46 : 30;
      bondMul = food.big ? 2.4 : fav ? 2 : 1;
      stash({ ...bag, [food.id]: have - 1 });
      setTray(false);
    }
    const next = Math.min(PET_MAX, cur + rise);
    const gained = next - cur;
    if (gained <= 1 && kind !== "play") {
      say(T("ตอนนี้ยังไม่ต้องการเลย", "It does not need that right now", "现在还不需要"));
      playUi("click"); return;
    }
    /* charged only after the action is known to do something, so a wasted tap
       never costs anything */
    if (C.cost > 0) {
      if (coins < C.cost || (onSpend && onSpend(C.cost) === false)) {
        say(T("Coins ไม่พอ — ไปฝึกซ้อมเก็บ Coins ก่อน",
              "Not enough coins — go and practise to earn some",
              "Coins 不足 —— 先去练琴赚 Coins"));
        playUi("wrong"); return;
      }
    }
    let v = { ...pet, seen: Date.now(), [C.stat]: next };
    /* playing burns a little energy, and a good meal is a little messy —
       every action having a cost is what keeps the loop from being a
       checklist you clear once */
    if (kind === "play") { v.hunger = Math.max(0, v.hunger - 6); v.mood = Math.min(PET_MAX, v.mood + 4); }
    if (kind === "feed" && Math.random() < .35) {
      v.mess = [...(v.mess || []), { id: Date.now() + "-f", x: 14 + Math.random() * 70, y: 64 + Math.random() * 22 }].slice(0, 6);
    }
    if (kind === "bath") v.coat = Math.min(PET_MAX, v.coat + 8);
    v.bond = Math.round((v.bond || 0) + Math.max(1, gained * 0.35) * bondMul);
    const before = petLevel(pet.bond).lv, after = petLevel(v.bond).lv;
    v = payDaily(v);
    save(v);
    pop(C.ic, kind === "play" ? 8 : 6);
    playUi(kind === "play" ? "reward" : "click");
    if (after > before) {
      say(T(`เลเวลอัป! Lv.${after}`, `Level up! Lv.${after}`, `升级了！Lv.${after}`));
      playUi("reward");
      if (petStage(v.bond) > petStage(pet.bond)) {
        /* A new form used to be a line of text in a feed you were not reading.
           It is the biggest thing that happens to a pet, so it gets the screen:
           the old shape holds, flares white, and the new one is standing there
           when the light drops. */
        setEvo({ from: petStage(pet.bond), to: petStage(v.bond), species: v.species, lv: after });
        playUi("reward");
      }
    }
  }, [pet, bag, coins, onSpend, save, stash, say, pop, playUi, payDaily, lang]);   // eslint-disable-line react-hooks/exhaustive-deps

  /** Picking up one mess. Cleaning is a tap on the thing itself, not a
      button — it is the one chore that should feel like a chore. */
  const sweep = useCallback((id) => {
    if (!pet) return;
    const mess = (pet.mess || []).filter(m => m.id !== id);
    let v = { ...pet, mess, seen: Date.now(), clean: Math.min(PET_MAX, pet.clean + 6), bond: (pet.bond || 0) + 2 };
    v = payDaily(v);
    save(v);
    pop("✨", 4); playUi("click");
  }, [pet, save, pop, playUi, payDaily]);

  const buy = useCallback((food) => {
    if (coins < food.cost) { say(T("Coins ไม่พอ", "Not enough coins", "Coins 不足")); playUi("wrong"); return; }
    if (onSpend && onSpend(food.cost) === false) return;
    stash({ ...bag, [food.id]: (bag[food.id] || 0) + 1 });
    playUi("reward");
    say(T(`ซื้อ ${tr3(food, lang)} แล้ว`, `Bought ${tr3(food, lang)}`, `已购买 ${tr3(food, lang)}`));
  }, [coins, bag, onSpend, stash, playUi, say, lang]);

  // the sanctuary's refs and the turn, declared before the hatch flow's early
  // return so the hooks run in the same order on every render
  const petRoot = useRef(null), petFig = useRef(null);
  const turn = usePetTurn(() => { pop("💛", 3); playUi("click"); });
  useEffect(() => { prefetchSpace(); }, []);

  /* ── hatch flow ── */
  if (!pet) {
    const sel = pick ? petById(pick) : null;
    return (
      <div className="petpage hatch x3">
        {/* the same room, still: a hatchery is chosen from once, and thirty-two
            creatures scroll better over a painted backdrop than a live one */}
        <div className="sp3 sp3-pets sp3-fixed" aria-hidden="true"><div className="sp3-bg" /></div>
        <div className="pet-top">
          <button className="pet-back" onClick={onBack}>←</button>
          <b>{T("ฟักสัตว์เลี้ยงไซบอร์ก", "Hatch a Cyber Pet", "孵化赛博宠物")}</b>
          <span />
        </div>
        <p className="pet-intro">
          {T("เลือกหนึ่งตัว มันจะอยู่กับคุณตลอด — ต้องให้อาหาร อาบน้ำ แปรงขน เล่นด้วย และเก็บกวาดให้ ยิ่งดูแลดี ยิ่งช่วยหุ่นยนต์ของคุณในสนามประลองได้มาก",
             "Pick one and it stays with you. It needs feeding, bathing, brushing, playing with and cleaning up after — and the better you look after it, the more it does for your chassis in the arena.",
             "选一只，它会一直陪着你。要喂食、洗澡、刷毛、陪玩、打扫 —— 照顾得越好，在竞技场帮你的机体就越多。")}
        </p>
        <div className="pet-grid">
          {PET_SPECIES.map(sp => {
            const ty = PET_TYPES[sp.type];
            return (
              <button key={sp.id} className={`pet-card${pick === sp.id ? " on" : ""}`} style={{ "--pc": sp.sw[0], "--tc": ty.c }}
                onClick={() => { setPick(sp.id); playUi("click"); }}>
                <span className="pc-art"><PetThumb species={sp.id} px={100} /></span>
                <b>{tr3(sp, lang)}</b>
                <i className="pc-type">{tr3(ty, lang)}</i>
                <i className="pc-code">{sp.code}</i>
              </button>
            );
          })}
        </div>
        {sel && (
          <div className="pet-confirm">
            <div className="pcf-row">
              <span className="pcf-art"><PetThumb species={sel.id} px={74} /></span>
              <div className="pcf-b">
                <b>{tr3(sel, lang)}</b>
                <p>{lang === "th" ? sel.dth : lang === "zh" ? sel.dzh : xl(lang, sel.den)}</p>
                <div className="pcf-tags">
                  <span style={{ "--tc": PET_TYPES[sel.type].c }}>{tr3(PET_TYPES[sel.type], lang)}</span>
                  <span>{T("ของโปรด", "Favourite", "最爱")}: {tr3(foodById(sel.food), lang)}</span>
                  <span>{tr3(PET_BONUS[sel.bonus], lang)}</span>
                </div>
              </div>
            </div>
            <input className="pcf-name" maxLength={14} value={naming} onChange={e => setNaming(e.target.value)}
              placeholder={T("ตั้งชื่อให้มัน (ไม่ตั้งก็ได้)", "Give it a name (optional)", "给它起个名字（可选）")} />
            <button className="pcf-go" onClick={() => {
              const v = { ...newPet(sel.id), name: naming.trim() };
              save(v); playUi("reward");
              say(T(`ยินดีต้อนรับ ${v.name || tr3(sel, lang)}!`, `Welcome, ${v.name || tr3(sel, lang)}!`, `欢迎，${v.name || tr3(sel, lang)}！`));
            }}>{T("ฟักเลย", "Hatch it", "开始孵化")}</button>
          </div>
        )}
        {note && <div className="pet-note">{note}</div>}
      </div>
    );
  }

  /* ── care flow ── */
  const sp = petById(pet.species);
  const ty = PET_TYPES[sp.type];
  const stage = petStage(pet.bond);
  const branch = pendingPath(pet);
  const lv = petLevel(pet.bond);
  const happy = petHappy(pet);
  const bonus = PET_BONUS[sp.bonus];
  const mess = pet.mess || [];
  const owned = PET_FOODS.filter(f => (bag[f.id] || 0) > 0);
  // everything owned, the carried one first — the rail below only shows when
  // there is more than one, so a single-pet player never sees a chooser
  const stable = allPets();

  return (
    <div className="petpage x3 pet3" ref={petRoot} style={{ "--pc": sp.sw[0], "--pd": sp.sw[1], "--tc": ty.c }}>
      {/* Every card below sets its own vertical-spacing margin (11px, 13px…),
          which on a wide/iPad viewport fought the page's own centering — two
          rules of equal specificity, and the later, per-card one won. One
          real centered column here sidesteps that instead of hunting down
          every card's margin. */}
      <div className="pet-inner">
      <div className="pet-top">
        <button className="pet-back" onClick={onBack}>←</button>
        <b>{T("ห้องสัตว์เลี้ยง", "Sanctuary", "宠物圣所")}</b>
        <span className="pet-coins">🪙 {coins.toLocaleString()}</span>
      </div>

      {/* ── the room ── the pet, its mess, and whatever just happened to it ── */}
      <div className="pet-room pr3">
        {/* ── the sanctuary ── the pet stands on a plinth in a real 3D room.
            The room is a progressive layer: the page is complete and usable
            before a single byte of it has loaded, and it is drawn off the
            page's thread, so turning the pet never waits on it. */}
        <SpaceStage variant="pets" anchor={petFig} scroller={petRoot} quiet={turn.quiet} />
        {/* who it is, as a thin read-out over the room rather than a row of chips */}
        <b className="pr-name">{pet.name || tr3(sp, lang)}</b>
        <div className="pet-idcard pr-hud">
          <span className="pi-code">{sp.code}</span>
          <span className="pi-type" style={{ "--tc": ty.c }}>{tr3(ty, lang)}</span>
          {/* the stage now has a NAME. "Stage 4" tells you a number; "Champion"
              tells you what your pet became, which is the half a player repeats
              to somebody else. */}
          <span className="pi-stage">{stage}. {tr3(STAGE_NAME[stage] || STAGE_NAME[1], lang)}</span>
          <span className={`pi-happy${happy < 50 ? " low" : ""}`}>{happy < 35 ? "😿" : happy < 60 ? "😐" : happy < 85 ? "🙂" : "😻"} {happy}%</span>
        </div>

        <div className="pr-floor" />
        {/* what you bought for it, behind the creature and in front of the floor */}
        <PetRoom owned={readRoom()} />
        {/* a tap on the creature is free affection — a stroke, a heart, no
            stat and no coins. Playing is the priced button below; an accidental
            tap in here must never cost anybody 25 coins. */}
        {/* drag sideways to turn it all the way round, with a little weight
            to the spin; a tap is still a stroke. Arrow keys turn it too. */}
        <div className={`pr-pet${happy < 40 ? " sad" : ""}${turn.dragging ? " turning" : ""}`} ref={petFig} data-foot="0.0705"
          role="img" tabIndex={0} aria-label={T("ลากเพื่อหมุนดูรอบตัว", "Drag to rotate", "拖动旋转")}
          {...turn.handlers}>
          <PetArt species={sp.id} level={lv.lv} mood={pet.mood} yaw={turn.yaw} />
        </div>
        {mess.map(m => (
          <button key={m.id} className="pr-mess" style={{ left: `${m.x}%`, top: `${m.y}%` }}
            onClick={() => sweep(m.id)} title={T("แตะเพื่อเก็บ", "Tap to clean up", "点击清理")}>💩</button>
        ))}
        {fx.map(f => (
          <span key={f.id} className="pr-fx" style={{ left: `${f.x}%`, animationDelay: `${f.d}ms`, "--rot": `${f.r}deg` }}>{f.ic}</span>
        ))}
        {mess.length > 0 && <div className="pr-hint">{T("แตะกองที่พื้นเพื่อเก็บ", "Tap the mess to clean it up", "点击地上的脏东西清理")}</div>}
      </div>

      {/* ── actions ── */}
      <div className="pet-acts">
        {["feed", "bath", "brush", "play"].map(k => {
          const cost = CARE[k].cost;
          return (
            <button key={k} className={`pet-act${cost > 0 && coins < cost ? " poor" : ""}`} style={{ "--ac": CARE[k].c }} onClick={() => care(k)}>
              <span>{CARE[k].ic}</span><b>{tr3(CARE_TEXT[k], lang)}</b>
              <u>{cost > 0 ? `🪙 ${cost}` : T("ใช้อาหาร", "uses food", "消耗食物")}</u>
            </button>
          );
        })}
      </div>
      {/* ── stats ── */}
      <div className="pet-stats">
        {["hunger", "clean", "coat", "mood"].map(k => {
          const c = k === "hunger" ? "#ff9a4c" : k === "clean" ? "#5ce1ff" : k === "coat" ? "#c7a6ff" : "#3ddc84";
          return (
            <div key={k} className={`ps-row${pet[k] < 35 ? " low" : ""}`}>
              <span className="ps-nm">{tr3(STAT_TEXT[k], lang)}</span>
              <span className="ps-bar"><i style={{ width: `${Math.round(pet[k])}%`, background: c }} /></span>
              <span className="ps-n">{Math.round(pet[k])}</span>
            </div>
          );
        })}
      </div>

      {/* ── bond ── */}
      <div className="pet-bond">
        <div className="pb-row"><b>{T("ความผูกพัน", "Bond", "羁绊")} · Lv.{lv.lv}</b><span>{lv.into} / {lv.need}</span></div>
        <div className="pb-bar"><i style={{ width: `${Math.round(lv.pct * 100)}%` }} /></div>
        {/* the next level is a thing you can picture, not a number */}
        <div className="pb-sub">
          {(() => {
            const nx = nextGrowth(lv.lv);
            return nx
              ? T(`Lv.${nx.lv} → ${nx.th}`, `Lv.${nx.lv} → ${nx.en}`, `Lv.${nx.lv} → ${nx.zh}`)
              : T("โตเต็มที่แล้ว — ร่างสมบูรณ์", "Fully grown — final form", "已完全长大 —— 最终形态");
          })()}
        </div>
      </div>

      {/* ── the pantry ── */}
      {tray && (
        <div className="pet-tray">
          <div className="pt-hdr">
            <b>{T("เลือกอาหาร", "Choose a food", "选择食物")}</b>
            <button onClick={() => setTray(false)}>✕</button>
          </div>
          {owned.length === 0 && <p className="pt-empty">{T("ยังไม่มีอาหารเลย — ซื้อจากร้านด้านล่าง", "Nothing in the pantry — buy some below", "食物已空 —— 请在下方购买")}</p>}
          <div className="pt-list">
            {owned.map(f => (
              <button key={f.id} className={`pt-food${f.id === sp.food ? " fav" : ""}`} onClick={() => care("feed", f)}>
                <span className="pt-ic"><ItemArt art={f.art} sw={f.sw} /></span>
                <b>{tr3(f, lang)}</b>
                <i>×{bag[f.id]}</i>
                {f.id === sp.food && <em>{T("ของโปรด ×2", "Favourite ×2", "最爱 ×2")}</em>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── C5: it has an opinion about your practising ──
          The care stats say whether you looked after it. This says whether you
          practised, which in a piano app is the thing that actually matters —
          and it is the pet, not a chart, that tells you. */}
      {(() => {
        const pm = practiceMood(lang);
        return pm ? <div className={`pet-practice${pm.good ? " good" : ""}`}>{pm.text}</div> : null;
      })()}

      {/* ── the fork ──
          A pet at a branch point stops and asks. Both answers are shown with
          what they actually do, and the choice is permanent — which is what
          makes two pets of the same species end up different animals. */}
      {branch && (
        <div className="pet-fork">
          <b>{T("มันพร้อมจะเลือกทางแล้ว", "It is ready to choose a path", "它准备好选择道路了")}</b>
          <div className="pet-fork-row">
            {["a", "b"].map(w => {
              const arm = w === "b" ? branch.b : branch.a;
              return (
                <button key={w} className="pet-fork-opt" onClick={() => { choosePath(pet.species, branch.idx, w); playUi("reward"); setPet(readPet()); }}>
                  <b>{tr3(arm, lang)}</b>
                  <i>{arm.dmg !== 1 ? `⚔ ×${arm.dmg} ` : ""}{arm.gauge !== 1 ? `✦ ×${arm.gauge} ` : ""}{arm.guard !== 1 ? `🛡 ×${arm.guard}` : ""}</i>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── the stable ──
          Buying a second pet in the shop and then finding no trace of it here
          would be a bug wearing a feature's clothes. Everything owned is on
          this rail; tapping one brings it out. The one you put down keeps
          its name, its bond and its hunger — it is waiting, not gone. */}
      {stable.length > 1 && (
        <div className="pet-stable" role="group" aria-label={T("สัตว์เลี้ยงของคุณ", "Your pets", "你的宠物")}>
          {stable.map(o => {
            const osp = petById(o.species);
            const here = o.species === pet.species;
            return (
              <button key={o.species} type="button" className={`pet-stall${here ? " on" : ""}`}
                style={{ "--sc": osp.sw[0] }}
                onClick={() => { if (!here && carryPet(o.species)) { setPet(readPet()); playUi("reward"); } }}>
                <span className="ps-art"><PetThumb species={o.species} level={petLevel(o.bond).lv} mood={here ? happy : petHappy(o)} px={74} /></span>
                <b>{o.name || tr3(osp, lang)}</b>
                <i>{here ? T("อยู่ข้างคุณ", "With you", "在你身边") : "Lv " + petLevel(o.bond).lv}</i>
              </button>
            );
          })}
        </div>
      )}

      {/* ── expeditions ──
          Sent out, then genuinely gone: the clock is wall-clock and stored, so
          it keeps running with the app shut. */}
      {(() => {
        const left = expedLeft(), done = expedDone(), out = !!readExped();
        void expTick;   // the interval above is what makes this line move
        if (done) return (
          <div className="pet-exped done">
            <b>{T("มันกลับมาแล้ว!", "It is back!", "它回来了！")}</b>
            <button onClick={() => { const E = claimExped(); if (E) { onReward && onReward(0, E.coins); say(T(`ได้ ${E.coins} Coins`, `+${E.coins} coins`, `+${E.coins} Coins`)); playUi("reward"); setPet(readPet()); } }}>
              {T("รับรางวัล", "Collect", "领取")}
            </button>
          </div>
        );
        if (out) {
          const m = Math.floor(left / 60000), sec = Math.floor((left % 60000) / 1000);
          return <div className="pet-exped"><b>{T("ออกลุยอยู่", "Out on an expedition", "外出探险中")}</b><i>{m}m {sec}s</i></div>;
        }
        return (
          <div className="pet-exped pick">
            <b>{T("ส่งไปผจญภัย", "Send it out", "派它出去")}</b>
            <div className="pet-exped-row">
              {EXPEDITIONS.map(E => (
                <button key={E.id} onClick={() => { if (sendExped(E.id)) { playUi("click"); say(T("ออกเดินทางแล้ว", "Off it goes", "出发了")); setExpTick(t => t + 1); } }}>
                  <b>{tr3(E, lang)}</b><i>{E.mins >= 60 ? `${E.mins / 60}h` : `${E.mins}m`} · +{E.bond} · 🪙{E.coins}</i>
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ── the room ── bought pieces, drawn behind the creature */}
      {(() => {
        const owned = readRoom();
        return (
          <div className="pet-shopfur">
            <b>{T("แต่งห้องให้มัน", "Furnish its room", "布置它的房间")}</b>
            <div className="pet-fur-row">
              {FURNITURE.map(F => {
                const has = owned.indexOf(F.id) >= 0;
                return (
                  <button key={F.id} className={`pet-fur${has ? " own" : ""}`} disabled={has || coins < F.cost}
                    onClick={() => { if (onSpend && onSpend(F.cost)) { buyFurniture(F.id); playUi("reward"); setExpTick(t => t + 1); } }}>
                    <b>{tr3(F, lang)}</b><i>{has ? T("มีแล้ว", "Owned", "已有") : `🪙${F.cost}`}</i>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      <div className="pet-shop">
        <div className="pt-hdr"><b>{T("ร้านอาหารสัตว์เลี้ยง", "Pet Pantry", "宠物食品店")}</b></div>
        <div className="pt-list">
          {PET_FOODS.map(f => (
            <button key={f.id} className={`pt-food buy${f.id === sp.food ? " fav" : ""}${coins < f.cost ? " poor" : ""}`} onClick={() => buy(f)}>
              <span className="pt-ic"><ItemArt art={f.art} sw={f.sw} /></span>
              <b>{tr3(f, lang)}</b>
              <i>🪙 {f.cost}</i>
              {(bag[f.id] || 0) > 0 && <u>×{bag[f.id]}</u>}
              {f.id === sp.food && <em>{T("ของโปรด ×2", "Favourite ×2", "最爱 ×2")}</em>}
            </button>
          ))}
        </div>
      </div>

      {/* ── what it does in a fight ── */}
      <div className={`pet-arena${happy < 50 ? " off" : ""}`}>
        <b>⚔ {T("ในสนามประลอง", "In the arena", "在竞技场")}</b>
        <span>{happy < 50
          ? T("ตอนนี้มันเหนื่อยเกินกว่าจะช่วยสู้ — ดูแลให้ถึง 50% ก่อน",
              "Too worn out to help right now — get it back above 50%",
              "现在太累了帮不上忙 —— 先照顾到 50% 以上")
          : `${tr3(bonus, lang)}${stage > 1 ? T(` · ขั้น ${stage} เพิ่มอีก`, ` · stage ${stage} boosts it further`, ` · 阶段 ${stage} 进一步提升`) : ""}`}</span>
      </div>

      <p className="pet-why">
        {T("ทุกอย่างในห้องนี้ใช้ Coins — Coins ได้มาจากการฝึกซ้อมและเรียนในแอปเท่านั้น",
           "Everything in here costs coins, and coins only come from practising and learning in the app.",
           "这里的一切都要花 Coins，而 Coins 只能靠在应用里练习和学习赚取。")}
      </p>

      </div>
      {/* ── the evolution ── the one moment that deserves the whole screen */}
      {evo && (
        <div className="pet-evo" onClick={() => setEvo(null)}>
          <div className="pet-evo-in">
            <div className="pet-evo-art"><PetArt species={evo.species} level={evo.lv} mood={95} /></div>
            <b>{tr3(STAGE_NAME[evo.to] || STAGE_NAME[1], lang)}</b>
            <i>{T(`ขั้น ${evo.from} → ${evo.to}`, `Stage ${evo.from} → ${evo.to}`, `阶段 ${evo.from} → ${evo.to}`)}</i>
            <button onClick={() => setEvo(null)}>{T("เยี่ยม!", "Nice!", "太好了！")}</button>
          </div>
        </div>
      )}

      {note && <div className="pet-note">{note}</div>}
    </div>
  );
});
