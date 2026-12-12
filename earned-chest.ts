/* ── earned-chest.ts — the daily gift chest, earned instead of rolled (owner decision 2 of 2026-12-11) ──
   The chest used to roll dice: 5 % x5 "jackpot", 17 % x2, otherwise a random 1x-1.6x, and a spin wheel played the roll back.
   The owner's 2026-12-10 rule (no random payouts) now covers it: what the chest pays is FIXED, VISIBLE before it is opened and
   EARNED by how well the learner played today.

     base      the 7-day cycle, unchanged: day d of the chest streak (1..7, then 1 again) pays 20 x d coins and 15 x d EXP
     x1        a practice session was finished today (chestAvailable() in App.tsx still decides that the chest is open at all)
     x1.5      today's best result is 80 % or better
     x2        today's best result is 90 % or better; never more than x2

   "Today's best result" is the best accuracy the app already writes for every finished session (tg_practice_log._recent, a
   row appended by logPractice(), the same call that stamps the streak and so opens the chest), counted only for a result
   that graded at least CHEST_MIN_NOTES notes (review of 2026-12-12: an 8-question ear round, a 3-note chord drill or the
   interval ladder's streak x 5 reached x2 in a minute, which would have lifted the average above the old chest's). Such a
   row carries the same accuracy a second time as `qa` (practiceRow below). It is a separate number, not a count next to
   `acc`, because the account sync merges the rows of one day field by field with the larger value (cloud-sync
   mergePracticeLog): a count would take the larger count of one row and the larger accuracy of another and make a short
   100 % round look long. `qa` is only ever written on a long result, so its larger value is still the day's best long
   result after any merge. No counted number for the day means x1, never a guess.

   Pure: inputs in, chest out. No localStorage, no clock, no Math.random. App.tsx reads the stored inputs and writes the claim;
   scripts/verify-earned-chests.mjs checks the rules here without a browser. ── */

export type ChestTier = 0 | 1 | 2;
export type ChestTierInfo = {
  tier: ChestTier;
  mult: number;                                  // 1 | 1.5 | 2
  best: number | null;                           // the day's best accuracy the tier was read from, or null
  next: { need: number; mult: number } | null;   // what the next tier needs, null at the top
};
export type DailyChest = ChestTierInfo & { day: number; streak: number; coins: number; exp: number };

/* the three tiers, lowest first: the wheel's wedges are exactly these */
export const CHEST_TIERS: ReadonlyArray<{ tier: ChestTier; mult: number; need: number }> = [
  { tier: 0, mult: 1, need: 0 },
  { tier: 1, mult: 1.5, need: 80 },
  { tier: 2, mult: 2, need: 90 },
];
export const CHEST_MAX_MULT = 2;
/* a result counts toward the tier only when it graded at least this many notes (one octave up and down is 15) */
export const CHEST_MIN_NOTES = 15;
export const CHEST_BASE = { coins: 20, exp: 15 };   // per day of the 7-day cycle
export const CHEST_CYCLE = 7;

const pct = (v: any): number | null => {
  const n = Number(v);
  return v == null || v === "" || !Number.isFinite(n) ? null : Math.max(0, Math.min(100, Math.round(n)));
};

/* the tier a day's best accuracy earns (null = no number for the day = x1) */
export function chestTier(best: any): ChestTierInfo {
  const b = pct(best);
  let t: ChestTier = 0;
  for (const row of CHEST_TIERS) if (b != null && b >= row.need) t = row.tier;
  const up = CHEST_TIERS[t + 1];
  return { tier: t, mult: CHEST_TIERS[t].mult, best: b, next: up ? { need: up.need, mult: up.mult } : null };
}

/* the row logPractice() appends for one finished session: `notes` is how many notes (or answers) the accuracy was graded on;
   only a result of CHEST_MIN_NOTES or more carries `qa`, the number the chest reads. Without a count the row does not count. */
export function practiceRow(day: string, acc: any, notes?: any): { d: string; acc: number; qa?: number } {
  const a = Math.round(Number(acc) || 0);
  const n = Number(notes);
  return Number.isFinite(n) && n >= CHEST_MIN_NOTES ? { d: day, acc: a, qa: a } : { d: day, acc: a };
}

/* the best counted accuracy of `day` in a tg_practice_log object (the rows' `qa`), or null when that day has no finished
   session long enough to count */
export function chestBestOfDay(log: any, day: string): number | null {
  const rows = log && Array.isArray(log._recent) ? log._recent : [];
  let best: number | null = null;
  for (const r of rows) {
    if (!r || r.d !== day) continue;
    const a = pct(r.qa);
    if (a != null && (best == null || a > best)) best = a;
  }
  return best;
}

/* the day of the 7-day cycle for a chest streak (1 → 1 … 7 → 7, 8 → 1) */
export function chestCycleDay(streak: any): number {
  const s = Math.max(1, Math.floor(Number(streak) || 1));
  return ((s - 1) % CHEST_CYCLE) + 1;
}

/* everything the chest will pay: the same streak and the same best always give the same chest */
export function dailyChest({ streak = 1, best = null }: { streak?: any; best?: any } = {}): DailyChest {
  const day = chestCycleDay(streak);
  const t = chestTier(best);
  const mult = Math.min(CHEST_MAX_MULT, t.mult);
  return { ...t, mult, day, streak: Math.max(1, Math.floor(Number(streak) || 1)), coins: Math.round(CHEST_BASE.coins * day * mult), exp: Math.round(CHEST_BASE.exp * day * mult) };
}

/* The wheel (the owner's look: the same ring, colours and place) is an honest gauge now: three wedges, one per tier, lowest
   first, clockwise from the pointer at the top. Before opening the pointer rests on x1; opening moves it forward to the
   earned tier and stops there. It never passes a tier that was not earned, never spins round and never slows down past a
   bigger wedge: nothing on it suggests chance. Returns the ring's rotation in degrees for the pointer to sit on `tier`. */
export const CHEST_WEDGE_DEG = 360 / CHEST_TIERS.length;
export function chestWheelAngle(tier: any): number {
  const t = Math.max(0, Math.min(CHEST_TIERS.length - 1, Math.floor(Number(tier) || 0)));
  return -(t * CHEST_WEDGE_DEG + CHEST_WEDGE_DEG / 2);
}

/* the arithmetic of the economy guard, kept next to the rule so a change to either shows up in the check:
   the old chest's expected multiplier was 0.05 x 5 + 0.17 x 2 + 0.78 x 1.3 (the mean of a uniform 1-1.6) = 1.604 */
export const OLD_CHEST_EV_MULT = 0.05 * 5 + 0.17 * 2 + 0.78 * 1.3;
/* the new average multiplier for a learner whose best reaches 80 % on share p80 of chest days and 90 % on share p90 (p90 <= p80) */
export function chestAvgMult(p80: number, p90: number): number {
  const a = Math.max(0, Math.min(1, Number(p80) || 0)), b = Math.max(0, Math.min(a, Number(p90) || 0));
  return 1 + 0.5 * a + 0.5 * b;
}
