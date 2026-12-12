/* ── scale-progress.ts ──
   What a learner has shown on one scale with one hand, and what to offer next. PURE: no localStorage, no network, no React,
   no import. The only thing it reads besides its arguments is the device's time zone (a "later day" is the learner's own
   calendar day). The store that keeps the map is scale-progress-store.ts; tigamodel/scripts/smoke-scale-progress.mjs pins
   every rule below against this real file.

   Three marks, each saying only what was measured (SCALE_GLYPH):
     1 🔦 With lights   one lit round at SCALE_LIT_PASS (75%) or more
     2 🌙 Lights off    one lights-off round at SCALE_MEM_PASS (85%) or more
     3 ☀️ Kept          a lights-off pass again on a LATER calendar day
   A mark never expires and is never taken away.

   The map (localStorage tg_scale_prog, synced as "nestmax" in cloud-sync.ts: a recursive numeric max of two devices' maps):
     { "major/C": { r: { lit: 93, mem: 87, ld: 20797, kept: 1, paid: 3 }, l: { lit: 80, paid: 1 } } }
     id    Pathway type id (seq.scaleType), "/", KEYS_12 id: "major/C", "natural_minor/F#", "major/Db"
     r, l  right hand, left hand
     lit   best accuracy of a PASSED lit round          (written only at 75 or more)
     mem   best accuracy of a PASSED lights-off round   (written only at 85 or more)
     ld    the day of the last lights-off pass, as scaleDay(): a whole number of local calendar days
           (so "two days ago" is ld = scaleDay(now) - 2)
     kept  how many lights-off passes came on a later day than the one before
     paid  the highest mark whose once-ever first-time reward has been paid (0 none, 1 🔦, 2 🌙, 3 ☀️; owner, 2026-12-11)
   A round under its pass mark writes nothing. Every leaf is a number that only grows, so the cloud merge can only raise a
   mark or a paid marker, never lower one: scaleLevel() rises with lit, mem and kept and does not read ld or paid, and a
   reward is unpaid only while paid is BELOW its mark, so a merge can never un-pay a mark nor make a paid one payable again.

   First-time reward (owner decision 1, 2026-12-11): the round that EARNS a mark for the first time on a scale + hand pays
   SCALE_REWARD[event] coins and the same EXP, once ever. This file only says whether it is still unpaid
   (scaleRewardUnpaid) and records the payment (markScaleRewardPaid); scale-progress-store.ts claims it
   (claimScaleReward) and the caller pays it through the existing additive coin / EXP path.

   Known limits, on purpose:
   - ld only grows. A lights-off pass recorded while the device clock was set to a future date keeps that date, and ☀️ can
     be earned only after the real calendar has passed it.
   - Two devices that earn the SAME mark while neither has seen the other's map (both offline) each pay it once; a merge
     cannot see a payment that has not synced yet. After any merge, neither device pays that mark again. */

export type Hand = "right" | "left";
export type Guide = "full" | "off";
export type Lvl = 0 | 1 | 2 | 3;
export type ScaleEvent = "none" | "lit" | "mem" | "kept";
export type ScaleRec = { lit?: number; mem?: number; ld?: number; kept?: number; paid?: number };
export type ScaleMap = { [id: string]: { r?: ScaleRec; l?: ScaleRec } };
export type ScaleCell = { typeId: string; keyId: string; hand: Hand };
export type ScaleStep = ScaleCell & { kind: "check" | "continue" | "new"; guide: Guide; level: Lvl; gapDays: number };
export type ScaleLast = ScaleCell & { id: string; guide: Guide; accuracy: number; firstTry: number; total: number; event: ScaleEvent; level: Lvl; gapDays: number; t: number };

/* the glyph of each level; index 0 is "no mark yet" */
export const SCALE_GLYPH = ["", "🔦", "🌙", "☀️"];

/* the pass marks, in percent of the round's accuracy */
export const SCALE_LIT_PASS = 75;
export const SCALE_MEM_PASS = 85;
/* days from a lights-off pass to the next check, by the number of later-day passes so far (the last entry repeats) */
export const SCALE_GAPS = [1, 3, 7, 14, 30];

/* The once-ever first-time reward of each mark: coins, and the same number of EXP (owner decision 1, 2026-12-11).
   Fixed and visible: no chance, no multiplier, no paid-plan difference. */
export const SCALE_REWARD = { lit: 10, mem: 20, kept: 40 };

/* The default order: Major, right hand, C G D A E (one fingering, each new key adds one black key), then the same five
   with the left hand. Every other key and type stays a manual pick and earns the same marks. */
export const SCALE_PATH: ScaleCell[] = [
  { typeId: "major", keyId: "C", hand: "right" },
  { typeId: "major", keyId: "G", hand: "right" },
  { typeId: "major", keyId: "D", hand: "right" },
  { typeId: "major", keyId: "A", hand: "right" },
  { typeId: "major", keyId: "E", hand: "right" },
  { typeId: "major", keyId: "C", hand: "left" },
  { typeId: "major", keyId: "G", hand: "left" },
  { typeId: "major", keyId: "D", hand: "left" },
  { typeId: "major", keyId: "A", hand: "left" },
  { typeId: "major", keyId: "E", hand: "left" },
];

const DAY_MS = 86400000;
/* the mark each event earns */
const EVENT_LEVEL: { [e: string]: Lvl } = { lit: 1, mem: 2, kept: 3 };
const isObj = (v: any): boolean => !!v && typeof v === "object" && !Array.isArray(v);
const fin = (v: any): number => (typeof v === "number" && isFinite(v) ? v : 0);
const isHand = (h: any): h is Hand => h === "right" || h === "left";
const handKey = (h: Hand): "r" | "l" => (h === "left" ? "l" : "r");

/* "major/C": the key of one scale in the map */
export function scaleId(typeId: string, keyId: string): string { return String(typeId) + "/" + String(keyId); }

/* The learner's own calendar day as a whole number (days since 1970-01-01 on the device's wall clock). Two instants give
   the same number exactly when they fall on the same local date. This is deliberately NOT the app's fixed reset zone
   (dayKey in shared-infra.ts): "you played it again on a later day" is a claim about the learner's day, and a reset
   zone would call 06:30 and 07:30 of one Bangkok morning two days. */
export function scaleDay(now: number): number {
  const t = fin(now);
  return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY_MS);
}

function validCell(c: any): boolean {
  return !!c && typeof c.typeId === "string" && c.typeId !== "" && c.typeId.indexOf("/") < 0 && typeof c.keyId === "string" && c.keyId !== "" && isHand(c.hand);
}
function recOf(map: any, cell: ScaleCell): ScaleRec {
  if (!isObj(map) || !validCell(cell)) return {};
  const entry = map[scaleId(cell.typeId, cell.keyId)];
  const rec = isObj(entry) ? entry[handKey(cell.hand)] : null;
  return isObj(rec) ? rec : {};
}
function levelOfRec(rec: ScaleRec): Lvl {
  if (fin(rec.kept) >= 1) return 3;
  if (fin(rec.mem) >= SCALE_MEM_PASS) return 2;
  if (fin(rec.lit) >= SCALE_LIT_PASS) return 1;
  return 0;
}
/* every hand record in the map, in an order that does not depend on how the map was built (ids sorted, right before left) */
function cellsOf(map: any): Array<{ cell: ScaleCell; rec: ScaleRec }> {
  const out: Array<{ cell: ScaleCell; rec: ScaleRec }> = [];
  if (!isObj(map)) return out;
  for (const id of Object.keys(map).sort()) {
    const cut = id.indexOf("/");
    if (cut <= 0 || cut === id.length - 1 || !isObj(map[id])) continue;
    for (const hand of ["right", "left"] as Hand[]) {
      const rec = map[id][handKey(hand)];
      if (isObj(rec)) out.push({ cell: { typeId: id.slice(0, cut), keyId: id.slice(cut + 1), hand }, rec });
    }
  }
  return out;
}
/* a copy that shares nothing with the input, so a caller's map is never changed; fields this version does not know are kept */
function cloneDeep(v: any): any {
  if (Array.isArray(v)) return v.map(cloneDeep);
  if (isObj(v)) { const o: any = {}; for (const k of Object.keys(v)) o[k] = cloneDeep(v[k]); return o; }
  return v;
}
/* the record of one cell inside a map that is OURS to change (created when missing) */
function ownRec(out: ScaleMap, cell: ScaleCell): ScaleRec {
  const id = scaleId(cell.typeId, cell.keyId), hk = handKey(cell.hand);
  const entry: any = isObj(out[id]) ? out[id] : (out[id] = {});
  return isObj(entry[hk]) ? entry[hk] : (entry[hk] = {});
}

/* A copy of one scale + hand's record ({} when there is none). Changing it changes nothing in the map. */
export function scaleRec(map: ScaleMap, cell: ScaleCell): ScaleRec {
  return cloneDeep(recOf(map, cell));
}

/* the highest mark held on one scale with one hand: 0 none, 1 🔦, 2 🌙, 3 ☀️ */
export function scaleLevel(map: ScaleMap, cell: ScaleCell): Lvl {
  return levelOfRec(recOf(map, cell));
}

/* One finished FULL one-octave scale round (never a missed-notes drill or an octave run: the caller decides that).
   Returns a NEW map; the input is never changed. `event` names a mark earned by THIS round:
     "lit"   the first 🔦 on a scale and hand that held nothing
     "mem"   the first lights-off pass (🌙)
     "kept"  a lights-off pass on a later day than the last one (☀️); gapDays = whole days since that last pass
     "none"  everything else: a round under its pass mark (nothing is written), a lit pass on a scale that already
             holds a mark, another lights-off pass on the same day
   `level` is the mark held after the round; gapDays is 0 unless the event is "kept". */
export function recordScaleRound(map: ScaleMap, round: ScaleCell & { guide: Guide; accuracy: number; now: number }): { map: ScaleMap; event: ScaleEvent; level: Lvl; gapDays: number } {
  const out: ScaleMap = isObj(map) ? cloneDeep(map) : {};
  if (!validCell(round)) return { map: out, event: "none", level: 0, gapDays: 0 };
  const before = levelOfRec(recOf(out, round));
  const acc = Math.min(100, Math.max(0, fin(round.accuracy)));
  const pass = round.guide === "off" ? acc >= SCALE_MEM_PASS : round.guide === "full" ? acc >= SCALE_LIT_PASS : false;
  if (!pass) return { map: out, event: "none", level: before, gapDays: 0 };

  const rec = ownRec(out, round);
  let event: ScaleEvent = "none", gapDays = 0;
  if (round.guide === "full") {
    rec.lit = Math.max(fin(rec.lit), acc);
    if (before === 0) event = "lit";
  } else {
    rec.mem = Math.max(fin(rec.mem), acc);
    const today = scaleDay(round.now), ld = fin(rec.ld);
    if (!(ld > 0)) { rec.ld = today; event = "mem"; }
    else if (today > ld) { rec.kept = Math.floor(fin(rec.kept)) + 1; gapDays = today - ld; rec.ld = today; event = "kept"; }
    // the same day (or a clock that went backwards): the pass is real, but it is not a later day
  }
  return { map: out, event, level: levelOfRec(rec), gapDays };
}

/* The ONE older scale to play again from memory, or null. A scale and hand at 🌙 or ☀️ is ready once the days since its
   last lights-off pass reach SCALE_GAPS[min(kept, 4)] (1, 3, 7, 14, then 30). Of several, the one furthest past its day
   wins (then the one played longest ago, then map order). gapDays = whole days since that last pass. A failed check
   writes nothing, so it stays ready. */
export function scaleDue(map: ScaleMap, now: number): ScaleStep | null {
  const today = scaleDay(now);
  let best: ScaleStep | null = null, bestOver = -1;
  for (const { cell, rec } of cellsOf(map)) {
    const level = levelOfRec(rec), ld = fin(rec.ld);
    if (level < 2 || !(ld > 0)) continue;
    const days = today - ld;
    const need = SCALE_GAPS[Math.min(Math.max(0, Math.floor(fin(rec.kept))), SCALE_GAPS.length - 1)];
    if (days < need) continue;
    const over = days - need;
    if (!best || over > bestOver || (over === bestOver && days > best.gapDays)) {
      best = { typeId: cell.typeId, keyId: cell.keyId, hand: cell.hand, kind: "check", guide: "off", level, gapDays: days };
      bestOver = over;
    }
  }
  return best;
}

/* The next step to offer: the check that is ready (scaleDue), else the first SCALE_PATH step not yet at 🌙:
   nothing held -> kind "new", lights on; 🔦 held -> kind "continue", lights off. null once the whole path is at 🌙
   and nothing is ready. */
export function scaleNext(map: ScaleMap, now: number): ScaleStep | null {
  const due = scaleDue(map, now);
  if (due) return due;
  for (const cell of SCALE_PATH) {
    const level = scaleLevel(map, cell);
    if (level >= 2) continue;
    return { typeId: cell.typeId, keyId: cell.keyId, hand: cell.hand, kind: level === 0 ? "new" : "continue", guide: level === 0 ? "full" : "off", level, gapDays: 0 };
  }
  return null;
}

/* How many scale-and-hand pairs hold AT LEAST each mark (a ☀️ is also counted under mem and lit):
   lit = any mark held, mem = played from memory (🌙 or ☀️), kept = ☀️. */
export function scaleCounts(map: ScaleMap): { lit: number; mem: number; kept: number } {
  const n = { lit: 0, mem: 0, kept: 0 };
  for (const { rec } of cellsOf(map)) {
    const level = levelOfRec(rec);
    if (level >= 1) n.lit++;
    if (level >= 2) n.mem++;
    if (level >= 3) n.kept++;
  }
  return n;
}

/* ── the once-ever first-time reward (owner decision 1, 2026-12-11) ── */

/* Is the reward of the mark `event` names still unpaid on this record? `rec` is the record AFTER the round, as it stands in
   the map recordScaleRound returned (or readScaleMap() after saveScaleRound). True only when ALL of these hold:
     - the event earns a mark ("lit", "mem" or "kept"; "none" never pays);
     - the record holds that mark by its own gate, and the event is that mark's FIRST earning:
         "lit"   lit >= 75 and the record holds exactly 🔦 (a lit pass on a scale that already holds more earns nothing)
         "mem"   mem >= 85, a lights-off day is set and no later-day pass exists yet (the first 🌙)
         "kept"  exactly one later-day pass (the first ☀️; the second and later ones are the same mark again)
     - paid is below that mark: a mark is paid at most once, and a payment on any device that has merged in is seen.
   A mark that was earned before payments existed is not back-paid, because its event does not happen again. */
export function scaleRewardUnpaid(rec: ScaleRec | null | undefined, event: ScaleEvent): boolean {
  const need = EVENT_LEVEL[event as string];
  if (!need || !isObj(rec)) return false;
  const r = rec as ScaleRec;
  if (fin(r.paid) >= need) return false;
  if (event === "lit") return fin(r.lit) >= SCALE_LIT_PASS && levelOfRec(r) === 1;
  if (event === "mem") return fin(r.mem) >= SCALE_MEM_PASS && fin(r.ld) > 0 && fin(r.kept) === 0;
  return Math.floor(fin(r.kept)) === 1;
}

/* A NEW map in which the mark `event` names is paid on this cell: paid is raised to that mark (it never goes down). When
   the reward is not unpaid (scaleRewardUnpaid is false) the copy is returned unchanged. The input is never changed. */
export function markScaleRewardPaid(map: ScaleMap, cell: ScaleCell, event: ScaleEvent): ScaleMap {
  const out: ScaleMap = isObj(map) ? cloneDeep(map) : {};
  if (!validCell(cell) || !scaleRewardUnpaid(recOf(out, cell), event)) return out;
  const rec = ownRec(out, cell);
  rec.paid = Math.max(fin(rec.paid), EVENT_LEVEL[event as string]);
  return out;
}

/* What a PASSED round with this guide would pay right now, in coins (and the same EXP), or 0: for showing the reward
   BEFORE the round ("Lights off: +20 🪙 the first time"). It runs the real recordScaleRound at 100% on a copy, so it can
   never promise what the round would not pay: 0 when the mark is already held or paid, and 0 for a lights-off round on
   the same day as the last lights-off pass. */
export function scaleRewardAhead(map: ScaleMap, cell: ScaleCell, guide: Guide, now: number): number {
  if (!validCell(cell) || (guide !== "full" && guide !== "off")) return 0;
  const r = recordScaleRound(map, { typeId: cell.typeId, keyId: cell.keyId, hand: cell.hand, guide, accuracy: 100, now });
  if (r.event === "none" || !scaleRewardUnpaid(recOf(r.map, cell), r.event)) return 0;
  return SCALE_REWARD[r.event];
}
