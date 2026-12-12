/* ── scale-progress-store.ts ──
   Where the scale marks live on this device, and the learner-facing name of a scale. Every rule is in the pure
   scale-progress.ts; this file only reads and writes localStorage around it.
     tg_scale_prog   the ScaleMap (cloud-sync.ts: "nestmax", a recursive numeric max, so no mark and no paid marker regresses)
     tg_scale_last   the last finished full scale round, a ScaleLast (cloud-sync.ts: "lww", the newer round wins)
   Every storage failure is silent: a read gives an empty map / null, a failed write changes nothing. A guest's marks stay
   on this device (a guest has no account to sync to); an explicit Sign out removes both keys with the rest of the
   synced keys (wipeAfterSignOut in cloud-sync.ts).

   Only a full one-octave scale round may be saved here (never a missed-notes drill, an octave run or a chord drill):
   the caller (use-practice-mode.ts) decides that, because only it knows what the round was. */
import { KEYS_12 } from "./music-engine";
import { PATHWAY } from "./pathway-data";
import { by } from "./lang-extra";
import {
  recordScaleRound, scaleId, scaleRewardUnpaid, markScaleRewardPaid, scaleRec, SCALE_REWARD,
  type ScaleMap, type ScaleCell, type Guide, type ScaleLast, type ScaleEvent,
} from "./scale-progress";

const PROG_KEY = "tg_scale_prog";
const LAST_KEY = "tg_scale_last";
const isObj = (v: any): boolean => !!v && typeof v === "object" && !Array.isArray(v);
const fin = (v: any): number => (typeof v === "number" && isFinite(v) ? v : 0);

function readJson(key: string): any {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
/* true only when the value is really in storage afterwards */
function writeJson(key: string, v: any): boolean {
  try { const s = JSON.stringify(v); localStorage.setItem(key, s); return localStorage.getItem(key) === s; } catch (e) { return false; }
}

/* the learner's scale map ({} when there is none or it cannot be read) */
export function readScaleMap(): ScaleMap {
  const m = readJson(PROG_KEY);
  return isObj(m) ? m : {};
}

/* Record one finished FULL one-octave scale round and return what the result screen says about it. tg_scale_prog is
   written only when the round changed it (a round under its pass mark stores nothing); tg_scale_last always holds the
   round. firstTry = notes played with no wrong press (from wrongByIdx, never worked back from the percentage). */
export function saveScaleRound(round: ScaleCell & { guide: Guide; accuracy: number; firstTry: number; total: number }): ScaleLast {
  const rd: any = round || {};
  const now = Date.now();
  const before = readScaleMap();
  const guide: Guide = rd.guide === "off" ? "off" : "full";
  const accuracy = Math.min(100, Math.max(0, fin(rd.accuracy)));
  const r = recordScaleRound(before, { typeId: rd.typeId, keyId: rd.keyId, hand: rd.hand, guide, accuracy, now });
  if (JSON.stringify(r.map) !== JSON.stringify(before)) writeJson(PROG_KEY, r.map);
  const total = Math.max(0, Math.floor(fin(rd.total)));
  const last: ScaleLast = {
    typeId: rd.typeId, keyId: rd.keyId, hand: rd.hand, id: scaleId(rd.typeId, rd.keyId), guide, accuracy,
    firstTry: Math.min(total, Math.max(0, Math.floor(fin(rd.firstTry)))), total,
    event: r.event, level: r.level, gapDays: r.gapDays, t: now,
  };
  // a round that names no real scale and hand is returned (event "none") but never stored
  if (typeof rd.typeId === "string" && rd.typeId && typeof rd.keyId === "string" && rd.keyId && (rd.hand === "right" || rd.hand === "left")) writeJson(LAST_KEY, last);
  return last;
}

/* the last finished full scale round on this device (or from the account), or null */
export function readScaleLast(): ScaleLast | null {
  const v = readJson(LAST_KEY);
  if (!isObj(v) || typeof v.typeId !== "string" || typeof v.keyId !== "string" || (v.hand !== "right" && v.hand !== "left") || !(fin(v.t) > 0)) return null;
  return v as ScaleLast;
}

/* The once-ever first-time reward of the mark this round earned (owner decision 1, 2026-12-11): marks it paid in
   tg_scale_prog FIRST, then returns the amount to pay now — SCALE_REWARD[event] coins and the same number of EXP — or 0
   when the event earns no mark, the mark is already paid (on this device or on one merged in), or the payment cannot be
   recorded (a reward that cannot be recorded would be paid again on the next replay, so it is not paid at all).
   Pass the ScaleLast saveScaleRound returned. The caller pays through the existing additive coin / EXP path. */
export function claimScaleReward(round: ScaleCell & { event: ScaleEvent }): number {
  if (!round || (round.event !== "lit" && round.event !== "mem" && round.event !== "kept")) return 0;
  const cell: ScaleCell = { typeId: round.typeId, keyId: round.keyId, hand: round.hand };
  const map = readScaleMap();
  if (!scaleRewardUnpaid(scaleRec(map, cell), round.event)) return 0;
  const next = markScaleRewardPaid(map, cell, round.event);
  if (!writeJson(PROG_KEY, next)) return 0;
  return SCALE_REWARD[round.event];
}

/* What the Pathway calls the scale, in the learner's language: the key tile's name (KEYS_12) and the type tile's label
   (the Scale stage's `types` in pathway-data.ts), "C Major", "F♯ Minor · Natural", "C เมเจอร์", "C大调". The other
   languages take the type label's catalog translation (by()), the same text the type tile shows. */
export function scaleName(typeId: string, keyId: string, lang: string): string {
  const stage: any = PATHWAY.find((s: any) => s.id === "scale");
  const type: any = stage && Array.isArray(stage.types) ? stage.types.find((t: any) => t.id === typeId) : null;
  const key: any = KEYS_12.find((k: any) => k.id === keyId);
  const keyName = key ? key.name : String(keyId || "");
  const typeName = type ? (by(type.label, lang) || type.label.en) : String(typeId || "").replace(/_/g, " ");
  return lang === "zh" ? keyName + typeName : keyName + " " + typeName;
}
