/* ── play-along-judge.ts ──
   The Play Along scoring rules, pure and headless (no React, no audio, no
   DOM) so a verify script can import this file and check the numbers
   directly — same convention as mistake-drill.ts.

   What these rules fix: a note used to count as hit anywhere inside ±0.45 s,
   a wrong key did nothing, and stars were simply notes-hit ÷ notes. So
   mashing every key scored 42/42, a Full Combo and 3 stars, and pressing
   every note 0.4 s early was still 3 stars. Now timing grades the hit,
   a wrong key costs, and a burst of keys beyond the notes that are due is
   treated as mashing in every mode. ── */

export const RECEIVE = 0.25;       // a press further than this from the note never hits it
export const RECEIVE_KIND = 0.35;  // kind mode (beginners): a wider window
export const PERFECT = 0.07;
export const GREAT = 0.14;
export const MIC_EXTRA = 0.06;     // pitch detection needs time to settle on a note
export const MASH_WINDOW = 0.15;   // presses closer together than this are one burst
export const CALIB_HITS = 8;       // hits used to learn the device's input delay
export const CALIB_MAX = 0.12;     // the learned delay is never trusted beyond this

export const WEIGHT = { perfect: 1, great: 0.8, good: 0.5 };
export const POINTS = { perfect: 300, great: 200, good: 100 };
export const WRONG_COST = 0.5;     // a wrong key costs half a note of accuracy

export function receiveWindow(kind, src) {
  return (kind ? RECEIVE_KIND : RECEIVE) + (src === "mic" ? MIC_EXTRA : 0);
}

/* |press − note| → the grade, or null when it is outside the window. The
   Perfect/Great bands widen with the mic too, by the same amount. */
export function judgeOffset(absDt, kind, src) {
  const extra = src === "mic" ? MIC_EXTRA : 0;
  if (absDt <= PERFECT + extra) return "perfect";
  if (absDt <= GREAT + extra) return "great";
  if (absDt <= receiveWindow(kind, src)) return "good";
  return null;
}

/* Accuracy 0–100 from the graded notes and the wrong presses that count
   against it. Kind mode forgives a single wrong key; mashing costs in
   every mode (see pressIsMash). */
export function accuracyOf({ perfect = 0, great = 0, good = 0, total = 0, wrong = 0, mash = 0, kind = false }) {
  if (!total) return 0;
  // Integer arithmetic (weights x10, wrong cost x10): the float version rounded an exact .5 DOWN
  // whenever the float came out a hair under it (2.3 / 4 * 100 = 57.4999..., which is exactly 57.5),
  // so some runs showed one point less than the maths says. Round half up on whole numbers instead.
  const num = 10 * (perfect * WEIGHT.perfect + great * WEIGHT.great + good * WEIGHT.good) - 10 * WRONG_COST * ((kind ? 0 : wrong) + mash);
  const numI = Math.round(num), den = 10 * total;
  return Math.max(0, Math.min(100, Math.floor((numI * 200 + den) / (2 * den))));
}

export function starsFor(acc) {
  return acc >= 90 ? 3 : acc >= 75 ? 2 : acc >= 50 ? 1 : 0;
}

/* "Accurate 4% more for 3 stars" — the next star this player can reach from
   their best accuracy, or null at 3 stars already. */
export function nextStarGoal(bestAcc) {
  const a = Math.max(0, Math.round(Number(bestAcc) || 0));
  for (const [need, stars] of [[50, 1], [75, 2], [90, 3]]) if (a < need) return { stars, more: need - a };
  return null;
}

/* A press arriving while `recentPresses` other presses already happened in
   the last MASH_WINDOW seconds, with `dueNotes` notes due right now, is part
   of a burst larger than the music asks for. Two presses for a two-note
   chord are fine; the third is not. With nothing due, a stray key is just
   ignored (never a mash, never a wrong). */
export function pressIsMash(recentPresses, dueNotes) {
  return dueNotes > 0 && recentPresses >= dueNotes;
}

/* The input delay learned from the first CALIB_HITS hits: the median of how
   early (−) or late (+) they landed, clamped. A Bluetooth speaker or a slow
   touch screen makes every press late by the same amount; this takes that
   out so the player is graded on their timing, not their device's. */
export function calibrate(offsets) {
  if (!offsets || offsets.length < CALIB_HITS) return 0;
  const s = offsets.slice(0, CALIB_HITS).sort((a, b) => a - b);
  const med = (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2;
  return Math.max(-CALIB_MAX, Math.min(CALIB_MAX, med));
}

/* The combo multiplier: ×1 climbing to ×2 over the first 10 notes, then on up.
   The old curve was "2 + (combo − 10) × 0.01, capped at +2.9", which puts the top
   of the ladder at combo 300 — and the longest song in this game has 48 notes,
   so the best a player could ever reach was ×2.38. Measured: playing better took
   the multiplier from ×2.20 to ×2.38 across the whole back half of the longest
   song, which is not a reward anyone can feel. The climb is now steep enough to
   still be moving where a real run actually ends (×3.0 at combo 48) and it is
   capped at ×6 rather than growing without a ceiling. */
export function comboMult(combo) {
  const c = Math.max(0, Math.round(Number(combo) || 0));
  if (c <= 10) return 1 + c * 0.1;
  return Math.min(6, 2 + (c - 10) * 0.0266);
}

/* ── Boss ──
   Boss HP is 1.25 × the notes: hitting every note Great or better beats it
   before the song ends, Good on every note does not. The old floor of 30 HP
   made the two shortest songs (12–13 notes) unbeatable even all Perfect. */
export function bossHp(totalNotes) {
  return Math.max(1, Math.ceil((totalNotes || 0) * 1.25));
}
export function bossHit(grade, combo) {
  const base = grade === "perfect" ? 2 : grade === "great" ? 1.5 : 1;
  return base + (combo > 0 && combo % 10 === 0 ? 2 : 0);
}

/* ── What a run earns (batch 2) ──
   Fever and the mid-song combo bonuses scale with the song: the longest song
   has 48 notes, so fixed marks at combo 50 and 100 never happened.

   The floors on these two used to put them OUT OF REACH rather than early:
   `max(10, …)` and `max(20, …)` mean a 12-note song could never enter Mega Fever
   at all, and Mega is the loudest thing the game has — the stage, the band and
   the screen all change together. Both are now clamped to the song's own length
   so every song can reach both, and the floors only ever raise the mark on songs
   long enough to afford them. */
export function feverAt(totalNotes) {
  const n = Math.max(1, Math.round(Number(totalNotes) || 0));
  return Math.max(1, Math.min(n, Math.max(4, Math.ceil(n * 0.3))));
}
/* MEGA Fever: the combo (inside Fever) at which the stage and the band go up
   another gear — 60% of the song's notes, clamped so no song is locked out. */
export function megaAt(totalNotes) {
  const n = Math.max(1, Math.round(Number(totalNotes) || 0));
  return Math.max(1, Math.min(n, Math.max(8, Math.ceil(n * 0.6))));
}
export const COMBO_MARKS = [[0.25, 15], [0.5, 25], [0.75, 35], [1, 50]];   // [share of the notes, EXP]
/* The EXP for reaching `combo` without a miss, or 0 when it is not a mark. */
export function comboMarkExp(combo, totalNotes) {
  const n = totalNotes || 0;
  if (n < 4) return 0;
  for (const [share, exp] of COMBO_MARKS) if (combo === Math.max(1, Math.ceil(n * share))) return exp;
  return 0;
}

/* A song's medal: 1 bronze = finished with a star or more, 2 silver = 2 stars,
   3 gold = 3 stars, 4 crown = 3 stars without breaking the combo. Silver and
   up need the song's real speed (100% or faster); a slower run keeps bronze. */
export const MEDALS = ["", "bronze", "silver", "gold", "crown"];
export function medalOf({ stars = 0, fullCombo = false, tempo = 1 }) {
  if (stars < 1) return 0;
  if (tempo < 0.999) return 1;
  if (stars >= 3) return fullCombo ? 4 : 3;
  return stars >= 2 ? 2 : 1;
}
/* Paid once per song, the first time each medal is reached. */
export const MEDAL_REWARD = [null, { coins: 10, exp: 50 }, { coins: 20, exp: 100 }, { coins: 40, exp: 150 }, { coins: 60, exp: 200 }];

/* Coins for a finished run: 5 + 5 a star (10 / 15 / 20), none without a star
   — letting a song play out with nothing pressed earns nothing — and only
   for a song's first RUN_COIN_RUNS runs of the day. */
export const RUN_COIN_RUNS = 3;
export function runCoins(stars) {
  return stars >= 1 ? Math.min(20, 5 + 5 * stars) : 0;
}
/* The one chest at the end of a run (owner decision 2, 2026-12-11: no dice). It used to be a roll by stars (5 / 10 / 20 %)
   for one of five prizes (50 EXP + 5 coins, 100 + 10, 75 + 8, 150 + 15, 30 + 3: on average 81 EXP and 8.2 coins). Now it is
   paid on a deterministic achievement: the FIRST time a song is finished with three stars at the song's own speed, once ever
   per song (the medal record does not separate hands, so neither does this). Its contents are fixed to the middle one of the
   old five prizes, 75 EXP and 8 coins, just under the old average.
   "First" is the medal record (play-along-progress recordMedal, tg_medal_<id>): three stars at full speed is the gold medal
   (medalOf tier 3, the crown is 4), so the chest is due when a run takes the song's medal from below gold to gold or above.
   That record only grows and the account sync merges it with max (cloud-sync packmax), so once a device has written gold no
   merge can un-record it and the chest cannot pay again. Reading the medal and not the best-stars record (review of
   2026-12-12) gates the chest the way the medals gate silver and up: three stars at half speed does not pay it, and does
   not use it up either (the stars record would have said "already three stars" when the song was later played at full
   speed). An AI-made song (meta.custom: a fresh id each time one is made) never pays it. */
export const SONG_CHEST = { exp: 75, coins: 8, icon: "🎁" };
export const SONG_CHEST_MEDAL = 3;
export function songChestDue({ medalPrev = 0, medalNow = 0, custom = false } = {}) {
  return !custom && (Number(medalPrev) || 0) < SONG_CHEST_MEDAL && (Number(medalNow) || 0) >= SONG_CHEST_MEDAL;
}

/* ── Playing the same song again (plan 25 · D1) ──
   Coins stop after the third run of a day and a medal pays once, so from the
   fourth run of a song the ONLY thing still climbing was EXP and the personal
   best. That is not nothing, but it is the flattest possible reason to press
   Start again. This adds a reward that belongs to repetition itself and keeps
   climbing with it: EXP by how many times this player has played THIS song.

   It is EXP, never coins — EXP is progression, coins are the paid currency, and
   plan 25 rule 4 keeps paid-currency numbers out of reach without the owner's
   say-so. The first run deliberately pays nothing (a first play already pays
   40 + acc·0.4 + combo), so the reward reads as "come back", not as a tax. */
export const REPLAY_EXP = [0, 0, 15, 25, 40, 60, 90, 130];
/** EXP for the Nth played run of a song. 0 on the first, and it never decreases
 *  as N grows — that non-decreasing climb is the whole point of the feature. */
export function replayExp(playCount) {
  const n = Math.max(0, Math.round(Number(playCount) || 0));
  if (n < 2) return 0;
  return REPLAY_EXP[Math.min(n, REPLAY_EXP.length - 1)];
}
/* Whether a finished run was really played. Not when no note was hit (the
   song left to play out on its own), nor when it was mashed: more mash
   presses than notes hit and nothing left of the accuracy — a mashed run
   lands a key on a note now and then, most of all in kind mode's wider
   window. A run that was not played earns no EXP and does not count toward
   the streak, the daily quest or the weekly challenges, all of which pay. */
export function runPlayed({ hits = 0, mash = 0, acc = 0 }) {
  return hits > 0 && (mash < hits || acc > 0);
}

// Only invoke the long FFT on a fresh attack near a simultaneous group.
// Find the closest open event first so two adjacent melody notes never
// make a chord. The returned group contains no information about pitch.
export function chordNear(notes, at, windowSec) {
  let nearest = Infinity;
  for (const n of notes) {
    if (n.hit || n.skip || n.missed) continue;
    if (Math.abs(n.t - at) < Math.abs(nearest - at)) nearest = n.t;
  }
  if (Math.abs(nearest - at) > windowSec) return false;
  let count = 0;
  for (const n of notes) {
    if (!n.hit && !n.skip && !n.missed && Math.abs(n.t - nearest) <= 0.032 && ++count === 2) return true;
  }
  return false;
}

// Unstable human timing is not a device delay. Keep the last estimate
// when the middle half of a sample spans more than 80 ms.
export function stableDelay(samples, previous) {
  const s = samples.slice().sort((a,b) => a - b);
  return s.length < CALIB_HITS || s[5] - s[2] > 0.08 ? previous : calibrate(s);
}
