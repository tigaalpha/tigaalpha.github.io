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

   The map (localStorage tg_scale_prog, synced as "nestmax"):
     { "major/C": { r: { lit: 93, mem: 87, ld: 20797, kept: 1, paid: 3 }, l: { lit: 80, paid: 1 } } }
     id    Pathway type id (seq.scaleType), "/", KEYS_12 id: "major/C", "natural_minor/F#", "major/Db"
     r, l  right hand, left hand
     lit   best accuracy of a PASSED lit round          (written only at 75 or more)
     mem   best accuracy of a PASSED lights-off round   (written only at 85 or more)
     ld    the day of the last lights-off pass, as scaleDay(): a whole number of local calendar days
           (so "two days ago" is ld = scaleDay(now) - 2)
     kept  how many lights-off passes came on a later day than the one before
     paid  the highest mark whose first-time reward is settled: 1 🔦, 2 🌙, 3 ☀️ (see "The first-time reward" below)
   A round under its pass mark writes nothing. Every leaf is a number that only grows, so the cloud merge (a recursive
   numeric max of the two devices' maps) can only raise a mark, never lower one: scaleLevel() rises with lit, mem and kept
   and does not read ld or paid. The same merge can only raise `paid`, so a reward can never be un-paid by another device.

   Known limit, on purpose: ld only grows. A lights-off pass recorded while the device clock was set to a future date
   keeps that date, and ☀️ can be earned only after the real calendar has passed it. */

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

/* The first-time reward of each mark (owner, 2026-12-11): coins, and the same number of EXP. Fixed, shown before the
   round, earned by playing; no chance, no multiplier, no plan difference. Paid once ever per mark of one scale and hand. */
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
const isObj = (v: any): boolean => !!v && typeof v === "object" && !Array.isArray(v);
const fin = (v: any): number => (typeof v === "number" && isFinite(v) ? v : 0);
const whole = (v: any): number => Math.max(0, Math.floor(fin(v)));
const isHand = (h: any): h is Hand => h === "right" || h === "left";
const handKey = (h: Hand): "r" | "l" => (h === "left" ? "l" : "r");
/* the mark an event earns: 1 🔦, 2 🌙, 3 ☀️, and 0 for "none" or anything else */
const markOf = (e: any): Lvl => (e === "lit" ? 1 : e === "mem" ? 2 : e === "kept" ? 3 : 0);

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
             holds a mark, another lights-off pass on the same day, and a WARM lights-off pass on a later day (below)
   `level` is the mark held after the round; gapDays is 0 unless the event is "kept".
   `warm` (optional, added after the contract shipped; absent = false, the contract's first behaviour): the round was NOT
   started cold, because the same scale was played with the lights or its demo was heard just before it. The later-day
   check is "one lights-off round started cold" (spec section 4, step 4), so a warm pass on a later day is recorded like a
   pass on the same day: mem may rise, ld and kept stay as they are (the check stays ready), and no ☀️ is earned. A warm
   FIRST lights-off pass still earns 🌙: that mark never asked for a cold start. */
export function recordScaleRound(map: ScaleMap, round: ScaleCell & { guide: Guide; accuracy: number; now: number; warm?: boolean }): { map: ScaleMap; event: ScaleEvent; level: Lvl; gapDays: number } {
  const out: ScaleMap = isObj(map) ? cloneDeep(map) : {};
  if (!validCell(round)) return { map: out, event: "none", level: 0, gapDays: 0 };
  const before = levelOfRec(recOf(out, round));
  const acc = Math.min(100, Math.max(0, fin(round.accuracy)));
  const pass = round.guide === "off" ? acc >= SCALE_MEM_PASS : round.guide === "full" ? acc >= SCALE_LIT_PASS : false;
  if (!pass) return { map: out, event: "none", level: before, gapDays: 0 };

  const id = scaleId(round.typeId, round.keyId), hk = handKey(round.hand);
  const entry: any = isObj(out[id]) ? out[id] : (out[id] = {});
  const rec: ScaleRec = isObj(entry[hk]) ? entry[hk] : (entry[hk] = {});
  let event: ScaleEvent = "none", gapDays = 0;
  if (round.guide === "full") {
    rec.lit = Math.max(fin(rec.lit), acc);
    if (before === 0) event = "lit";
  } else {
    rec.mem = Math.max(fin(rec.mem), acc);
    const today = Math.max(1, scaleDay(round.now)), ld = fin(rec.ld);
    if (!(ld > 0)) { rec.ld = today; event = "mem"; }
    else if (today > ld && round.warm !== true) { rec.kept = whole(rec.kept) + 1; gapDays = today - ld; rec.ld = today; event = "kept"; }
    // the same day (or a clock that went backwards), or a warm round: the pass is real, but it is not the later-day check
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
    const need = SCALE_GAPS[Math.min(whole(rec.kept), SCALE_GAPS.length - 1)];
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
   lit = any mark held, mem = played from memory (🌙 or ☀️), kept = ☀️. C Major with each hand counts twice. */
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

/* ── The first-time reward (owner decision 1 of 2026-12-11) ──
   Each mark of one scale and hand pays SCALE_REWARD once, ever: at the round that earns it. The payment is written down
   next to the mark as `paid` (1 🔦, 2 🌙, 3 ☀️: the highest mark settled). It is a number that only grows, so the cloud
   merge keeps the larger one and a second device can neither un-pay a reward nor pay it again.
   What this file decides is only "is it still to be paid" and "write it down"; the coins and EXP themselves go through
   the additive path a finished practice session already uses (use-practice-mode.ts), with its daily limits.
   Rules, all pinned by the smoke script:
     - no payment without the mark's own gate: the record must really hold the mark (75% lit, 85% lights off, a later-day pass);
     - ☀️ pays at the FIRST later-day pass only (kept = 1): the event "kept" comes back at every later check, the reward does not,
       and a ☀️ that was already held is never back-paid;
     - a learner who starts lights off earns 🌙 without 🔦: the 🔦 reward is then closed with it (paid = 2), never paid later;
     - a round recordScaleRound() calls "none" pays nothing. */

/* Would a claim for this event pay now? `rec` is the hand record AFTER the round that returned `event`. */
export function scaleRewardUnpaid(rec: ScaleRec | null | undefined, event: ScaleEvent): boolean {
  const mark = markOf(event);
  if (!mark || !isObj(rec)) return false;
  const r = rec as ScaleRec;
  if (whole(r.paid) >= mark) return false;   // settled already, on this device or on another one
  if (mark === 1) return fin(r.lit) >= SCALE_LIT_PASS;
  if (mark === 2) return fin(r.mem) >= SCALE_MEM_PASS && fin(r.ld) > 0;
  return fin(r.mem) >= SCALE_MEM_PASS && whole(r.kept) === 1;
}

/* Writes the payment down and says how much to pay NOW: SCALE_REWARD[event], or 0 when nothing is due (already paid,
   the mark is not held, the event is "none"). Returns a NEW map; the input is never changed. Calling it again with the
   map it returned gives 0. */
export function settleScaleReward(map: ScaleMap, cell: ScaleCell, event: ScaleEvent): { map: ScaleMap; amount: number } {
  const out: ScaleMap = isObj(map) ? cloneDeep(map) : {};
  if (!validCell(cell)) return { map: out, amount: 0 };
  const entry: any = out[scaleId(cell.typeId, cell.keyId)];
  const rec: any = isObj(entry) ? entry[handKey(cell.hand)] : null;
  if (!scaleRewardUnpaid(rec, event)) return { map: out, amount: 0 };
  rec.paid = Math.max(whole(rec.paid), markOf(event));
  return { map: out, amount: fin((SCALE_REWARD as any)[event]) };
}

/* What a PASSED round of this scale, hand and guide, played now, would pay for the first time: for the line shown before
   the round ("Lights off: +20 the first time"). { event: "none", amount: 0 } when that round would earn no new mark or
   its reward is settled. It plays the round on a copy and asks the two functions above, so the offer can never
   promise something the claim then refuses. `warm` as in recordScaleRound: a round that will not start cold is
   never offered the ☀️ reward. */
export function scaleRewardOffer(map: ScaleMap, round: ScaleCell & { guide: Guide; warm?: boolean }, now: number): { event: ScaleEvent; amount: number } {
  if (!validCell(round)) return { event: "none", amount: 0 };
  const played = recordScaleRound(map, { typeId: round.typeId, keyId: round.keyId, hand: round.hand, guide: round.guide, accuracy: 100, now, warm: round.warm === true });
  const amount = played.event === "none" ? 0 : settleScaleReward(played.map, round, played.event).amount;
  return amount > 0 ? { event: played.event, amount } : { event: "none", amount: 0 };
}
