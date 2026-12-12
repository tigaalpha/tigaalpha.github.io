/* ── scale-progress-store.ts ──
   Where the scale marks live, and what a scale is called. The rules are in scale-progress.ts (pure); this file only reads
   and writes two localStorage keys and builds one name:
     tg_scale_prog   the map of marks (cloud-sync.ts "nestmax": every leaf is a number that only grows)
     tg_scale_last   the last finished full scale round, a ScaleLast (cloud-sync.ts "lww"); the result screen and the
                     Daily Mentor read it
   Nothing here pays anything: claimScaleReward() writes down that a first-time reward is settled and returns the amount,
   and the caller pays it through the path a finished practice session already uses.
   Where the browser refuses storage, the map and the last round are kept in memory for the page (so a round is not
   "the first" again and again), and no reward is ever claimed: a payment that cannot be written down is not made. */
import { recordScaleRound, settleScaleReward, scaleId } from "./scale-progress";
import type { Guide, ScaleCell, ScaleEvent, ScaleLast, ScaleMap } from "./scale-progress";
import { PATHWAY } from "./pathway-data";
import { KEYS_12 } from "./music-engine";
import { pickT } from "./lang-extra";

export const SCALE_PROG_KEY = "tg_scale_prog";
export const SCALE_LAST_KEY = "tg_scale_last";

/* The round that is on the practice screen right now. The practice engine (use-practice-mode.ts) writes it on every render and PracticeOverlay reads it
   wherever PianoApp does not hand it the matching prop: `guide` ("off" = lights off), `cell` (the scale of a full scale round of the scale card, null for
   every other drill) and `resumeScale` (the way back to the whole scale after a missed-notes drill). There is one practice screen at a time, so one record
   is enough. It is plain memory: nothing here is stored or synced. (A property hung on one of the hook's refs would do the same in a production build and
   throw in a development build, where React seals the object useRef returns.) `warm` (added after the contract shipped): the round on screen was not started
   cold (see recordScaleRound), so its live screen never promises the ☀️ reward. */
export const scaleOnScreen: { guide: Guide; cell: { typeId: string; keyId: string } | null; resumeScale: ((guide?: Guide) => boolean) | null; warm: boolean } = { guide: "full", cell: null, resumeScale: null, warm: false };

const isObj = (v: any): boolean => !!v && typeof v === "object" && !Array.isArray(v);
let memMap: ScaleMap | null = null;     // only used while storage refuses a write
let memLast: ScaleLast | null = null;

function readRaw(key: string): string | null { try { return localStorage.getItem(key); } catch (e) { return null; } }
/* true only when the value can be read back exactly as written */
function writeRaw(key: string, raw: string): boolean {
  try { localStorage.setItem(key, raw); return localStorage.getItem(key) === raw; } catch (e) { return false; }
}
function parseObj(raw: string | null): any { try { const v = JSON.parse(raw || "null"); return isObj(v) ? v : null; } catch (e) { return null; } }

/* the map of marks: { "major/C": { r: { lit, mem, ld, kept, paid }, l: { ... } } }; {} when nothing is stored */
export function readScaleMap(): ScaleMap {
  const stored = parseObj(readRaw(SCALE_PROG_KEY));
  if (stored) return stored;
  return memMap ? JSON.parse(JSON.stringify(memMap)) : {};
}
function writeScaleMap(map: ScaleMap): boolean {
  const ok = writeRaw(SCALE_PROG_KEY, JSON.stringify(map));
  memMap = ok ? null : map;
  return ok;
}

/* One finished FULL one-octave scale round (the caller never sends a missed-notes drill, an octave run or a chord drill).
   Records it (a round under its pass mark changes no mark, and the map is then not rewritten), stores the round as
   tg_scale_last and returns it: `event` is the mark THIS round earned ("none" for most rounds), `level` the mark held now,
   `gapDays` the days since the last lights-off pass when the event is "kept". `warm` (optional): the round was not started cold, so a lights-off pass on
   a later day is not the later-day check (recordScaleRound). */
export function saveScaleRound(round: ScaleCell & { guide: Guide; accuracy: number; firstTry: number; total: number; warm?: boolean }): ScaleLast {
  const now = Date.now();
  const before = readScaleMap();
  const res = recordScaleRound(before, { typeId: round.typeId, keyId: round.keyId, hand: round.hand, guide: round.guide, accuracy: round.accuracy, now, warm: round.warm === true });
  if (JSON.stringify(res.map) !== JSON.stringify(before)) writeScaleMap(res.map);
  const last: ScaleLast = {
    typeId: round.typeId, keyId: round.keyId, hand: round.hand, id: scaleId(round.typeId, round.keyId),
    guide: round.guide, accuracy: round.accuracy, firstTry: round.firstTry, total: round.total,
    event: res.event, level: res.level, gapDays: res.gapDays, t: now,
  };
  memLast = writeRaw(SCALE_LAST_KEY, JSON.stringify(last)) ? null : last;
  return last;
}

/* the last finished full scale round, or null */
export function readScaleLast(): ScaleLast | null {
  const v = parseObj(readRaw(SCALE_LAST_KEY)) || memLast;
  if (!v || typeof v.typeId !== "string" || typeof v.keyId !== "string" || (v.hand !== "right" && v.hand !== "left")) return null;
  return v;
}

/* The first-time reward of a mark (SCALE_REWARD: 10 / 20 / 40 coins, and the same EXP). Call it once, right after
   saveScaleRound(), with that round's cell and event: claimScaleReward(last, last.event). It writes the payment down in
   tg_scale_prog and returns the amount to pay NOW; 0 when the event is "none", the reward was settled before (on this
   device or on another one), the mark is not held, or the payment could not be written down. */
export function claimScaleReward(cell: ScaleCell, event: ScaleEvent): number {
  const res = settleScaleReward(readScaleMap(), cell, event);
  if (!(res.amount > 0)) return 0;
  return writeRaw(SCALE_PROG_KEY, JSON.stringify(res.map)) ? res.amount : 0;
}

/* What the Pathway calls a scale, in the learner's language: the key as its tile prints it (KEYS_12 name: "C", "F♯",
   "D♭") and the type as its tile prints it (the scale card's own labels in pathway-data.ts): "C Major", "C เมเจอร์",
   "C大调", "A Minor · Natural". Thai and English put a space between the two and Chinese does not, exactly as the
   scale drills of Play Along are named. The other languages translate the English name through the catalogue
   ("{0} Major" -> "{0}-Dur"); a name with no entry shows its English. */
const SCALE_STAGE: any = (PATHWAY as any[]).find((s: any) => s && s.id === "scale") || null;
function typeLabel(typeId: string): any {
  const types: any[] = SCALE_STAGE && Array.isArray(SCALE_STAGE.types) ? SCALE_STAGE.types : [];
  const t = types.find((x: any) => x && x.id === typeId);
  return t && isObj(t.label) ? t.label : null;
}
function keyName(keyId: string): string {
  const id = String(keyId == null ? "" : keyId), low = id.toLowerCase();
  const k = (KEYS_12 as any[]).find((x: any) => x.id === id) || (KEYS_12 as any[]).find((x: any) => String(x.id).toLowerCase() === low);
  return k ? k.name : id.replace(/#/g, "♯").replace(/^([A-Ga-g])b$/, "$1♭");
}
export function scaleName(typeId: string, keyId: string, lang: string): string {
  const key = keyName(keyId), lab = typeLabel(typeId);
  if (!lab) return (key + " " + String(typeId == null ? "" : typeId).replace(/_/g, " ")).trim();
  return pickT(lang, key + " " + lab.th, key + " " + lab.en, key + lab.zh);
}
