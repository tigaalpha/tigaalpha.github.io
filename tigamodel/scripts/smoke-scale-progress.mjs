// smoke-scale-progress.mjs — the shared contract of the scale journey (round 2), proven on the REAL files.
//
// scale-progress.ts is the pure rule book (three marks for one scale and one hand: 🔦 with lights, 🌙 lights off,
// ☀️ kept on a later day), scale-progress-store.ts keeps it in two localStorage keys and names a scale, and cloud-sync.ts
// carries the map as "nestmax". Three packages are written against these exports, so every rule is pinned here:
// the real sources are bundled with esbuild and imported, never a hand-mirrored copy.
//
//   1. rounds and marks      empty map -> start here; 74 / 75 with lights; 84 / 85 lights off; the same day; the next day;
//                            the input map is never changed
//   1b. warm rounds          (review 2026-12-12) a lights-off pass that was not started cold is never ☀️, never offered 40
//   2. only grows            300 random sequences: no numeric leaf ever shrinks; a recursive numeric max of two devices
//                            never lowers a mark (and the REAL cloud-sync merge is that max)
//   3. the later-day check   scaleDue at 1 / 3 / 7 / 14 / 30 days, the more overdue of two; the ten path steps and their
//                            one fingering per hand
//   4. the first-time reward 10 / 20 / 40, once ever, nothing on a replay, nothing without the mark's own gate,
//                            two devices cannot pay twice after a merge
//   5. the store             what is written, the last round, the claim, refused storage, and the name of a scale in
//                            eleven languages
//
//   Run: node tigamodel/scripts/smoke-scale-progress.mjs
import { build } from "esbuild";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { makeClock, makeServer, makeDevice } from "../../scripts/cloud-sync-harness.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "smoke-scale-"));

/* the pure module, alone */
const pureBuild = await build({
  entryPoints: [join(ROOT, "scale-progress.ts")], bundle: true, platform: "node", format: "esm",
  outfile: join(dir, "pure.mjs"), metafile: true, logLevel: "error",
});
const S = await import(pathToFileURL(join(dir, "pure.mjs")).href);

/* the store with the real data it reads, in ONE bundle (one copy of lang-extra: the catalog set below is the one scaleName reads) */
const store = new Map();
let refuseWrites = false;
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { if (refuseWrites) throw new Error("QuotaExceededError"); store.set(String(k), String(v)); },
  removeItem: (k) => { store.delete(k); },
};
await build({
  stdin: {
    contents: `
      export * from "./scale-progress-store";
      export { KEYS_12, FINGERINGS_RH, FINGERINGS_LH, MAJOR_SCALE_SONGS } from "./music-engine";
      export { PATHWAY } from "./pathway-data";
      export { setCatalog } from "./lang-extra";
      import ja from "./i18n-ja"; import ko from "./i18n-ko"; import ru from "./i18n-ru"; import hi from "./i18n-hi";
      import es from "./i18n-es"; import fr from "./i18n-fr"; import ar from "./i18n-ar"; import de from "./i18n-de";
      export const CATALOGS = { ja, ko, ru, hi, es, fr, ar, de };
    `,
    resolveDir: ROOT, loader: "ts",
  },
  bundle: true, platform: "node", format: "esm", outfile: join(dir, "store.mjs"), logLevel: "error", define: { "import.meta.env": "{}" },
});
const A = await import(pathToFileURL(join(dir, "store.mjs")).href);
rmSync(dir, { recursive: true, force: true });

let pass = 0, fail = 0;
const t = (name, cond, extra) => {
  if (cond) { pass++; console.log(`  ✅ ${name}`); }
  else { fail++; console.log(`  ❌ ${name}${extra === undefined ? "" : " — " + (typeof extra === "string" ? extra : JSON.stringify(extra))}`); }
};
const head = (s) => console.log("\n" + s);

const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const canon = (v) => (Array.isArray(v) ? v.map(canon) : isObj(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const eq = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const clone = (v) => JSON.parse(JSON.stringify(v));
const freeze = (v) => { if (v && typeof v === "object") { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };
/* every call on the pure module goes through here: the map it is given is frozen (a write would throw) and compared afterwards */
let mutated = 0;
const call = (fn, map, ...rest) => {
  const given = freeze(clone(map)), before = JSON.stringify(given);
  let out;
  try { out = fn(given, ...rest.map((x) => (x && typeof x === "object" ? freeze(clone(x)) : x))); } catch (e) { mutated++; console.log("     threw: " + e.message); throw e; }
  if (JSON.stringify(given) !== before) mutated++;
  return out;
};
const rec = (map, round) => call(S.recordScaleRound, map, round);
const claim = (map, cell, event) => call(S.settleScaleReward, map, cell, event);
/* the learner's own wall clock: day n after 11 December 2026, at h:min local time */
const at = (n, h = 12, min = 0) => new Date(2026, 11, 11 + n, h, min, 0, 0).getTime();
const C_R = { typeId: "major", keyId: "C", hand: "right" }, C_L = { typeId: "major", keyId: "C", hand: "left" };
const G_R = { typeId: "major", keyId: "G", hand: "right" };
const round = (cell, guide, accuracy, now) => ({ ...cell, guide, accuracy, now });
const leaves = (v, p = "", out = {}) => { if (isObj(v)) for (const k of Object.keys(v)) leaves(v[k], p ? p + "." + k : k, out); else out[p] = v; return out; };
/* "a recursive numeric max of two device maps", written out here as the reference; section 2 shows the real cloud-sync merge equals it */
const nestMax = (a, b) => {
  if (typeof a === "number" || typeof b === "number") return Math.max(typeof a === "number" ? a : 0, typeof b === "number" ? b : 0);
  const X = isObj(a) ? a : {}, Y = isObj(b) ? b : {}, out = { ...X };
  for (const k of Object.keys(Y)) out[k] = k in X ? nestMax(X[k], Y[k]) : Y[k];
  return out;
};
const cellsIn = (map) => { const out = []; for (const id of Object.keys(map)) { const i = id.indexOf("/"); for (const hand of ["right", "left"]) out.push({ typeId: id.slice(0, i), keyId: id.slice(i + 1), hand }); } return out; };

console.log("smoke-scale-progress — the scale journey's shared contract");

/* ═══════════ 0. the contract itself ═══════════ */
head("0. the exports the other packages are written against");
{
  const inputs = Object.keys(pureBuild.metafile.inputs);
  t("scale-progress.ts is pure: it imports nothing (one file in its bundle)", inputs.length === 1 && /scale-progress\.ts$/.test(inputs[0]), inputs);
  const fns = ["scaleLevel", "recordScaleRound", "scaleDue", "scaleNext", "scaleCounts", "scaleRewardUnpaid", "settleScaleReward", "scaleRewardOffer", "scaleId", "scaleDay"];
  t("pure module exports " + fns.join(", "), fns.every((n) => typeof S[n] === "function"), fns.filter((n) => typeof S[n] !== "function"));
  const sfns = ["readScaleMap", "saveScaleRound", "readScaleLast", "scaleName", "claimScaleReward"];
  t("store exports " + sfns.join(", "), sfns.every((n) => typeof A[n] === "function"), sfns.filter((n) => typeof A[n] !== "function"));
  t('SCALE_GLYPH is ["", "🔦", "🌙", "☀️"]', eq(S.SCALE_GLYPH, ["", "🔦", "🌙", "☀️"]), S.SCALE_GLYPH);
  t("SCALE_REWARD is exactly { lit: 10, mem: 20, kept: 40 }", eq(S.SCALE_REWARD, { lit: 10, mem: 20, kept: 40 }) && Object.keys(S.SCALE_REWARD).length === 3, S.SCALE_REWARD);
  t("pass marks 75 (with lights) and 85 (lights off), gaps 1 3 7 14 30", S.SCALE_LIT_PASS === 75 && S.SCALE_MEM_PASS === 85 && eq(S.SCALE_GAPS, [1, 3, 7, 14, 30]));
  t('a map id is "major/C": Pathway type id, then KEYS_12 id', S.scaleId("major", "C") === "major/C" && S.scaleId("natural_minor", "F#") === "natural_minor/F#");
}

/* ═══════════ 1. rounds and marks (acceptance 1) ═══════════ */
head("1. rounds and marks");
{
  const next0 = call(S.scaleNext, {}, at(0));
  t("an empty map: scaleNext = new, major/C, right hand, lights on", eq(next0, { typeId: "major", keyId: "C", hand: "right", kind: "new", guide: "full", level: 0, gapDays: 0 }), next0);
  t("an empty map holds nothing: level 0, counts 0", S.scaleLevel({}, C_R) === 0 && eq(S.scaleCounts({}), { lit: 0, mem: 0, kept: 0 }));

  const r74 = rec({}, round(C_R, "full", 74, at(0)));
  t("lights on 74%: stays level 0, event none, nothing written", r74.level === 0 && r74.event === "none" && eq(r74.map, {}) && S.scaleLevel(r74.map, C_R) === 0, r74);
  const r75 = rec({}, round(C_R, "full", 75, at(0)));
  t('lights on 75%: level 1, event "lit"', r75.level === 1 && r75.event === "lit" && r75.gapDays === 0 && S.scaleLevel(r75.map, C_R) === 1 && eq(r75.map, { "major/C": { r: { lit: 75 } } }), r75);
  const again = rec(r75.map, round(C_R, "full", 96, at(0)));
  t('a second lit pass keeps the mark and raises the best: event "none", lit 96', again.event === "none" && again.level === 1 && again.map["major/C"].r.lit === 96, again);
  const worse = rec(again.map, round(C_R, "full", 80, at(0)));
  t("a weaker lit pass never lowers the best (96 stays)", worse.map["major/C"].r.lit === 96 && worse.event === "none");
  const nx1 = call(S.scaleNext, r75.map, at(0));
  t("with 🔦 held: scaleNext = continue, the same scale, lights off", eq(nx1, { typeId: "major", keyId: "C", hand: "right", kind: "continue", guide: "off", level: 1, gapDays: 0 }), nx1);

  const o84 = rec(r75.map, round(C_R, "off", 84, at(0)));
  t("lights off 84%: not level 2 (stays 🔦), event none, nothing written", o84.level === 1 && o84.event === "none" && eq(o84.map, r75.map) && S.scaleLevel(o84.map, C_R) === 1, o84);
  const o84fresh = rec({}, round(C_R, "off", 84, at(0)));
  t("lights off 84% on a fresh scale: level 0, nothing written", o84fresh.level === 0 && o84fresh.event === "none" && eq(o84fresh.map, {}));
  const o85 = rec(r75.map, round(C_R, "off", 85, at(0, 10)));
  t('lights off 85%: level 2, event "mem", the day is written down', o85.level === 2 && o85.event === "mem" && o85.gapDays === 0 && S.scaleLevel(o85.map, C_R) === 2 && o85.map["major/C"].r.mem === 85 && o85.map["major/C"].r.ld === S.scaleDay(at(0)), o85);
  const direct = rec({}, round(C_R, "off", 85, at(0)));
  t('"I know this one": lights off 85% on a fresh scale is 🌙 at once', direct.level === 2 && direct.event === "mem" && !("lit" in direct.map["major/C"].r), direct);

  const same = rec(o85.map, round(C_R, "off", 100, at(0, 23, 50)));
  t('a second lights-off pass the same day: event "none", still 🌙, no later-day count', same.event === "none" && same.level === 2 && !("kept" in same.map["major/C"].r) && same.map["major/C"].r.mem === 100 && same.gapDays === 0, same);
  const nextDay = rec(same.map, round(C_R, "off", 90, at(1, 9)));
  t('a pass the next day: event "kept", level 3, gapDays 1', nextDay.event === "kept" && nextDay.level === 3 && nextDay.gapDays === 1 && nextDay.map["major/C"].r.kept === 1 && nextDay.map["major/C"].r.ld === S.scaleDay(at(1)), nextDay);
  t("the best lights-off accuracy is kept when a later pass is weaker (100 stays)", nextDay.map["major/C"].r.mem === 100);
  const midnight = rec(rec({}, round(C_R, "off", 90, at(0, 23, 30))).map, round(C_R, "off", 90, at(1, 0, 30)));
  t('23:30 then 00:30 is a later day for the learner: "kept", gapDays 1', midnight.event === "kept" && midnight.gapDays === 1, midnight);
  const sameDayEnds = rec(rec({}, round(C_R, "off", 90, at(0, 0, 10))).map, round(C_R, "off", 90, at(0, 23, 50)));
  t('00:10 and 23:50 of one day are the same day: "none"', sameDayEnds.event === "none" && sameDayEnds.level === 2, sameDayEnds);
  const failedCheck = rec(o85.map, round(C_R, "off", 60, at(3)));
  t("a failed later-day round stores nothing", failedCheck.event === "none" && failedCheck.level === 2 && eq(failedCheck.map, o85.map));
  const clockBack = rec(o85.map, round(C_R, "off", 95, at(-2)));
  t('a clock set back is not a later day: "none", the day does not move back', clockBack.event === "none" && clockBack.map["major/C"].r.ld === S.scaleDay(at(0)), clockBack);
  const week = rec(nextDay.map, round(C_R, "off", 88, at(8)));
  t('a pass a week later: "kept" again, gapDays 7, two later-day passes', week.event === "kept" && week.gapDays === 7 && week.map["major/C"].r.kept === 2 && week.level === 3, week);

  const left = rec(nextDay.map, round(C_L, "full", 80, at(1)));
  t("each hand has its own marks: the left hand starts at 🔦 while the right holds ☀️", left.event === "lit" && left.level === 1 && S.scaleLevel(left.map, C_R) === 3 && S.scaleLevel(left.map, C_L) === 1 && eq(Object.keys(left.map["major/C"]).sort(), ["l", "r"]));
  const manual = rec({}, round({ typeId: "natural_minor", keyId: "F#", hand: "left" }, "off", 91, at(0)));
  t('a manual pick earns the same marks under its own id ("natural_minor/F#")', manual.event === "mem" && manual.level === 2 && eq(Object.keys(manual.map), ["natural_minor/F#"]) && manual.map["natural_minor/F#"].l.mem === 91);
  t("counts are per scale and hand, each mark counted with the ones below it", eq(S.scaleCounts(left.map), { lit: 2, mem: 1, kept: 1 }) && eq(S.scaleCounts(o85.map), { lit: 1, mem: 1, kept: 0 }) && eq(S.scaleCounts(r75.map), { lit: 1, mem: 0, kept: 0 }), [S.scaleCounts(left.map), S.scaleCounts(o85.map)]);

  const odd = [
    rec({}, { ...C_R, guide: "dim", accuracy: 100, now: at(0) }),
    rec({}, { typeId: "major", keyId: "C", hand: "both", guide: "full", accuracy: 100, now: at(0) }),
    rec({}, { ...C_R, guide: "full", accuracy: NaN, now: at(0) }),
    rec({}, { typeId: "", keyId: "C", hand: "right", guide: "full", accuracy: 100, now: at(0) }),
  ];
  t("an unknown guide, an unknown hand, a non-number accuracy or an empty type writes nothing", odd.every((r) => r.event === "none" && r.level === 0 && eq(r.map, {})), odd);
  t("a damaged map (null, a list, a string) is read as empty, never thrown on", [null, [], "x", 7].every((m) => S.scaleLevel(m, C_R) === 0 && S.scaleNext(m, at(0)).kind === "new" && S.scaleDue(m, at(0)) === null && S.recordScaleRound(m, round(C_R, "full", 80, at(0))).level === 1));
  t("the input map was never changed by any call above (every map was frozen)", mutated === 0, mutated);
}

/* ═══════════ 1b. a round that was not started cold (review 2026-12-12) ═══════════
   ☀️ is "one lights-off round started cold: no demo, no lit warm-up" (spec section 4, step 4). The practice engine says so with the
   optional `warm` flag; without it every call behaves exactly as the contract first shipped. */
head("1b. warm rounds: no ☀️ from a lights-off pass that came straight after the lights or the demo");
{
  const held = { "major/C": { r: { lit: 90, mem: 90, ld: S.scaleDay(at(0)), paid: 2 } } };
  const warm = rec(held, { ...round(C_R, "off", 92, at(3)), warm: true });
  t("a warm lights-off pass three days later: event none, level stays 2, ld and kept unchanged, mem raised", warm.event === "none" && warm.level === 2 && warm.gapDays === 0 && eq(warm.map, { "major/C": { r: { lit: 90, mem: 92, ld: S.scaleDay(at(0)), paid: 2 } } }), warm);
  t("so the check is still ready afterwards (scaleDue names it)", (() => { const d = call(S.scaleDue, warm.map, at(3)); return !!d && d.kind === "check" && d.gapDays === 3; })());
  const cold = rec(held, { ...round(C_R, "off", 92, at(3)), warm: false });
  const plain = rec(held, round(C_R, "off", 92, at(3)));
  t("warm: false, and no flag at all, behave as before: kept, gapDays 3", cold.event === "kept" && cold.gapDays === 3 && eq(cold, plain), [cold.event, plain.event]);
  const firstMem = rec({ "major/C": { r: { lit: 95 } } }, { ...round(C_R, "off", 88, at(0)), warm: true });
  t("a warm FIRST lights-off pass still earns 🌙 (that mark never asked for a cold start)", firstMem.event === "mem" && firstMem.level === 2 && firstMem.map["major/C"].r.ld === S.scaleDay(at(0)), firstMem);
  const warmLit = rec({}, { ...round(C_R, "full", 80, at(0)), warm: true });
  t("a warm lit round is unchanged: 🔦", warmLit.event === "lit" && warmLit.level === 1);
  const offerWarm = call(S.scaleRewardOffer, held, { ...C_R, guide: "off", warm: true }, at(3));
  const offerCold = call(S.scaleRewardOffer, held, { ...C_R, guide: "off" }, at(3));
  t("scaleRewardOffer never promises the ☀️ 40 to a warm round; a cold one is still offered it", eq(offerWarm, { event: "none", amount: 0 }) && eq(offerCold, { event: "kept", amount: 40 }), [offerWarm, offerCold]);
  t("a warm pass then settles nothing (no mark, no payment)", call(S.settleScaleReward, warm.map, C_R, warm.event).amount === 0);
  t("the input maps were never changed", mutated === 0, mutated);
}

/* ═══════════ 2. only grows (acceptance 2) ═══════════ */
head("2. every numeric leaf only grows; a merge never lowers a mark");
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const TYPES = ["major", "natural_minor", "harmonic_minor", "melodic_minor"], KEYIDS = A.KEYS_12.map((k) => k.id);
/* one device's history: rounds on a few scales (any guide, any accuracy, the clock moving forward, standing still or set back),
   each followed by the claim package A will make, with stray claims in between */
function play(R, map, pool, steps, startDay, log) {
  let day = startDay, minute = 0;
  for (let i = 0; i < steps; i++) {
    const cell = pool[Math.floor(R() * pool.length)];
    const jump = R(); day += jump < 0.45 ? 0 : jump < 0.75 ? 1 : jump < 0.87 ? 2 : jump < 0.95 ? 9 : -1; minute = Math.floor(R() * 1380);
    const now = at(day, 0, minute), prev = map;
    let paid = 0, offer = null, passed = false;
    if (R() < 0.8) {
      const guide = R() < 0.5 ? "full" : "off", acc = R() < 0.25 ? 100 : 55 + Math.floor(R() * 46);
      offer = S.scaleRewardOffer(map, { ...cell, guide }, now);
      const r = rec(map, round(cell, guide, acc, now));
      passed = acc >= (guide === "off" ? 85 : 75);
      const c = claim(r.map, cell, r.event);
      map = c.map; paid = c.amount;
      if (paid !== (passed ? offer.amount : 0)) log.offerMismatch++;
      if (paid && paid !== S.SCALE_REWARD[r.event]) log.badAmount++;
    } else {
      const ev = ["lit", "mem", "kept", "none"][Math.floor(R() * 4)];
      const c = claim(map, cell, ev); map = c.map; paid = c.amount;   // a stray claim: at most it settles a reward whose mark is really held
    }
    if (paid) { const k = S.scaleId(cell.typeId, cell.keyId) + "." + cell.hand + "." + paid; log.pays[k] = (log.pays[k] || 0) + 1; }
    const a = leaves(prev), b = leaves(map);
    for (const k of Object.keys(a)) if (!(k in b) || !(typeof b[k] === "number" && isFinite(b[k])) || b[k] < a[k]) log.shrunk.push([k, a[k], b[k]]);
    for (const k of Object.keys(b)) if (!(typeof b[k] === "number" && isFinite(b[k]) && b[k] >= 0)) log.notNumber.push([k, b[k]]);
    for (const c2 of cellsIn(map)) if (S.scaleLevel(map, c2) < S.scaleLevel(prev, c2)) log.levelDown++;
    log.steps++;
  }
  return map;
}
const pickPool = (R) => Array.from({ length: 2 + Math.floor(R() * 4) }, () => ({ typeId: TYPES[Math.floor(R() * (R() < 0.6 ? 1 : 4))], keyId: KEYIDS[Math.floor(R() * (R() < 0.6 ? 3 : 12))], hand: R() < 0.5 ? "right" : "left" }));
const newLog = () => ({ steps: 0, shrunk: [], notNumber: [], levelDown: 0, offerMismatch: 0, badAmount: 0, pays: {} });
const mergeCases = [];
{
  const log = newLog(); let sequences = 0, twice = 0, marks = 0;
  for (let s = 1; s <= 300; s++) {
    const R = rng(s * 7919), seqLog = newLog();
    const map = play(R, {}, pickPool(R), 6 + Math.floor(R() * 40), Math.floor(R() * 5), seqLog);
    sequences++;
    for (const k of ["steps", "levelDown", "offerMismatch", "badAmount"]) log[k] += seqLog[k];
    log.shrunk.push(...seqLog.shrunk); log.notNumber.push(...seqLog.notNumber);
    twice += Object.values(seqLog.pays).filter((n) => n > 1).length;
    marks += S.scaleCounts(map).lit;
  }
  t(`${sequences} random sequences (${log.steps} rounds and claims, ${marks} marks earned): no numeric leaf ever shrank or disappeared`, sequences >= 200 && log.shrunk.length === 0 && marks > 300, log.shrunk.slice(0, 5));
  t("every leaf is a finite number, never negative", log.notNumber.length === 0, log.notNumber.slice(0, 5));
  t("no mark of any scale and hand ever went down inside a sequence", log.levelDown === 0, log.levelDown);
  t("in those sequences no mark of one scale and hand was paid twice, and every payment was 10, 20 or 40 for its own mark", twice === 0 && log.badAmount === 0, { twice, bad: log.badAmount });
  t("the offer shown before each round was exactly what a passed round then paid (0 for a failed one)", log.offerMismatch === 0, log.offerMismatch);

  // two devices: a shared past, then each goes its own way
  let pairs = 0, lowered = 0, leafLow = 0, notComm = 0, notIdem = 0, paidLost = 0, repaid = 0, cellsSeen = 0;
  for (let s = 1; s <= 300; s++) {
    const R = rng(s * 104729 + 17), pool = pickPool(R), base = play(R, {}, pool, Math.floor(R() * 12), 0, newLog());
    const a = play(R, base, pool.concat(pickPool(R)), 4 + Math.floor(R() * 25), 3, newLog());
    const b = play(R, base, pool.concat(pickPool(R)), 4 + Math.floor(R() * 25), 3, newLog());
    const m = nestMax(a, b);
    pairs++; if (s <= 14) mergeCases.push([a, b, m]);
    if (!eq(m, nestMax(b, a))) notComm++;
    if (!eq(nestMax(m, a), m) || !eq(nestMax(b, m), m) || !eq(nestMax(m, m), m)) notIdem++;
    const lm = leaves(m);
    for (const side of [a, b]) for (const [k, v] of Object.entries(leaves(side))) if (!(lm[k] >= v)) leafLow++;
    for (const c of cellsIn(m)) {
      cellsSeen++;
      const la = S.scaleLevel(a, c), lb = S.scaleLevel(b, c), lv = S.scaleLevel(m, c);
      if (lv < la || lv < lb) lowered++;
      const id = S.scaleId(c.typeId, c.keyId), h = c.hand === "left" ? "l" : "r";
      const pa = ((a[id] || {})[h] || {}).paid || 0, pb = ((b[id] || {})[h] || {}).paid || 0, pm = ((m[id] || {})[h] || {}).paid || 0;
      if (pm !== Math.max(pa, pb)) paidLost++;
      for (const [ev, mark] of [["lit", 1], ["mem", 2], ["kept", 3]]) if (Math.max(pa, pb) >= mark && S.settleScaleReward(m, c, ev).amount !== 0) repaid++;
    }
  }
  t(`${pairs} pairs of devices (${cellsSeen} scale-and-hand records): the recursive numeric max never lowers scaleLevel for any cell`, pairs >= 200 && lowered === 0 && cellsSeen > 1000, lowered);
  t("the merged map holds every leaf at least as high as either device", leafLow === 0, leafLow);
  t("the merge is the same from either side and changes nothing when repeated", notComm === 0 && notIdem === 0, { notComm, notIdem });
  t("the merged payment mark is the larger of the two, and a reward either device has paid is never paid from the merged map", paidLost === 0 && repaid === 0, { paidLost, repaid });
}

/* the REAL cloud-sync.ts: tg_scale_prog is registered "nestmax", and that merge is the recursive numeric max used above */
{
  const signIn = async (dev, uid) => { dev.signIn(uid); for (let i = 0; i < 30; i++) await new Promise((r) => setImmediate(r)); await dev.sync(); };
  const clock = makeClock("2026-12-11T10:00:00"), server = makeServer(clock);
  const probe = await makeDevice("P", server, clock);
  const REG = probe.mod.SYNC_REGISTRY.STRATEGY;
  t('cloud-sync.ts: tg_scale_prog is "nestmax", tg_scale_last is "lww", both travel with the account', REG.tg_scale_prog === "nestmax" && REG.tg_scale_last === "lww" && probe.mod.classify("tg_scale_prog") === "synced" && probe.mod.classify("tg_scale_last") === "synced", [REG.tg_scale_prog, REG.tg_scale_last]);
  let same = 0, low = 0, n = 0;
  for (const [a, b, m] of mergeCases) {
    const uid = "u" + (++n), X = await makeDevice("A" + n, server, clock), Y = await makeDevice("B" + n, server, clock);
    X.set("tg_scale_prog", a); Y.set("tg_scale_prog", b);
    await signIn(X, uid); await signIn(Y, uid);
    await X.sync(); await Y.sync(); await X.sync(); await Y.sync();
    const mx = X.json("tg_scale_prog"), my = Y.json("tg_scale_prog");
    if (eq(mx, m) && eq(my, m) && eq(server.cloud(uid, "tg_scale_prog"), m)) same++;
    for (const c of cellsIn(m)) if (S.scaleLevel(mx, c) < Math.max(S.scaleLevel(a, c), S.scaleLevel(b, c))) low++;
  }
  t(`the real sync of ${mergeCases.length} device pairs ends with the recursive numeric max on both devices and in the cloud`, mergeCases.length >= 10 && same === mergeCases.length, { same, of: mergeCases.length });
  t("after the real sync no scale and hand holds a lower mark than it had on either device", low === 0, low);

  // the payment itself, through the real sync
  const X = await makeDevice("X", server, clock), Y = await makeDevice("Y", server, clock);
  let mapA = rec({}, round(C_R, "full", 90, at(0))).map;
  await signIn(X, "pay"); X.set("tg_scale_prog", mapA); await X.sync();
  await signIn(Y, "pay"); await Y.sync();
  t("a second device signing in receives the marks", eq(Y.json("tg_scale_prog"), mapA), Y.json("tg_scale_prog"));
  // offline on both: A is paid for 🔦 and earns and is paid for 🌙; B only plays one more lit round
  let c = claim(X.json("tg_scale_prog"), C_R, "lit"); let got = c.amount;
  const o = rec(c.map, round(C_R, "off", 92, at(0))); c = claim(o.map, C_R, o.event); got += c.amount; X.set("tg_scale_prog", c.map);
  Y.set("tg_scale_prog", rec(Y.json("tg_scale_prog"), round(C_R, "full", 100, at(0))).map);
  await X.sync(); await Y.sync(); await X.sync(); await Y.sync();
  const onB = Y.json("tg_scale_prog"), onA = X.json("tg_scale_prog");
  t("real sync, two devices: A was paid 10 + 20; both devices end with the best marks and paid 2", got === 30 && eq(onA, onB) && eq(onB["major/C"].r, { lit: 100, mem: 92, ld: S.scaleDay(at(0)), paid: 2 }), onB);
  t("real sync: device B can claim neither 🔦 nor 🌙 again", claim(onB, C_R, "lit").amount === 0 && claim(onB, C_R, "mem").amount === 0);
  // the last round: newest wins
  X.set("tg_scale_last", { ...C_R, id: "major/C", guide: "full", accuracy: 90, firstTry: 13, total: 15, event: "lit", level: 1, gapDays: 0, t: 1 });
  await X.sync(); await Y.sync();
  clock.tick(60000);
  Y.set("tg_scale_last", { ...C_R, id: "major/C", guide: "off", accuracy: 92, firstTry: 14, total: 15, event: "mem", level: 2, gapDays: 0, t: 2 });
  await Y.tick(); await Y.sync(); await X.sync();
  t("real sync: tg_scale_last follows the newest round", X.json("tg_scale_last") && X.json("tg_scale_last").guide === "off" && eq(X.json("tg_scale_last"), Y.json("tg_scale_last")), X.json("tg_scale_last"));
  // an explicit Sign out leaves nothing of the account's marks in the browser, and the next sign-in brings them back
  const kept = X.json("tg_scale_prog");
  X.signOut(); X.mod.wipeAfterSignOut();
  t("after Sign out neither key stays in the browser (the next guest starts with an empty map)", X.get("tg_scale_prog") === null && X.get("tg_scale_last") === null, [X.get("tg_scale_prog"), X.get("tg_scale_last")]);
  await signIn(X, "pay"); await X.sync();
  t("signing in again brings the marks, the payment marks and the last round back", eq(X.json("tg_scale_prog"), kept) && X.json("tg_scale_prog")["major/C"].r.paid === 2 && X.json("tg_scale_last") && X.json("tg_scale_last").guide === "off", X.json("tg_scale_prog"));
}

/* ═══════════ 3. the later-day check and the path (acceptance 3) ═══════════ */
head("3. the later-day check (scaleDue) and the path");
{
  const D = S.scaleDay(at(0));
  t("scaleDue is null on an empty map", call(S.scaleDue, {}, at(0)) === null);
  t("a scale at 🔦 only is never due", call(S.scaleDue, { "major/C": { r: { lit: 99 } } }, at(40)) === null);
  const gaps = [1, 3, 7, 14, 30];
  for (let kept = 0; kept <= 4; kept++) {
    const g = gaps[kept], map = { "major/C": { r: kept ? { mem: 90, ld: D, kept } : { mem: 90, ld: D } } };
    const before = []; for (let d = 0; d < g; d++) before.push(call(S.scaleDue, map, at(d, 23, 59)));
    const due = call(S.scaleDue, map, at(g, 0, 1));
    t(`kept ${kept}: null before the gap, exactly one check once ${g} day${g === 1 ? " has" : "s have"} passed`,
      before.every((x) => x === null) && eq(due, { typeId: "major", keyId: "C", hand: "right", kind: "check", guide: "off", level: kept ? 3 : 2, gapDays: g }), { before: before.filter(Boolean), due });
  }
  const far = { "major/C": { r: { mem: 90, ld: D, kept: 9 } } };
  t("after the fifth later-day pass the gap stays 30 days", call(S.scaleDue, far, at(29)) === null && call(S.scaleDue, far, at(30)).gapDays === 30);

  // two ready: C was due 4 days ago (🌙, gap 1, 5 days old), G 2 days ago (two later-day passes, gap 7, 9 days old)
  const two = { "major/G": { r: { mem: 90, ld: D - 9, kept: 2 } }, "major/C": { r: { mem: 88, ld: D - 5 } } };
  const twoSwapped = { "major/C": two["major/C"], "major/G": two["major/G"] };
  const pick = call(S.scaleDue, two, at(0)), pick2 = call(S.scaleDue, twoSwapped, at(0));
  t("of two ready scales the more overdue one is picked (not the older one)", pick.keyId === "C" && pick.gapDays === 5 && pick.level === 2 && eq(pick, pick2), [pick, pick2]);
  const tie = { "major/G": { r: { mem: 90, ld: D - 4 } }, "major/C": { l: { mem: 90, ld: D - 4 }, r: { mem: 90, ld: D - 4 } } };
  const tieSwapped = { "major/C": { r: tie["major/C"].r, l: tie["major/C"].l }, "major/G": tie["major/G"] };
  t("an exact tie is settled the same way whatever the order of the map (id order, right hand first)", eq(call(S.scaleDue, tie, at(0)), call(S.scaleDue, tieSwapped, at(0))) && call(S.scaleDue, tie, at(0)).keyId === "C" && call(S.scaleDue, tie, at(0)).hand === "right");
  const equalOver = { "major/G": { r: { mem: 90, ld: D - 9, kept: 2 } }, "major/C": { r: { mem: 90, ld: D - 3 } } };   // both 2 days past their day
  t("equally overdue: the one played longer ago", call(S.scaleDue, equalOver, at(0)).keyId === "G");

  const failed = rec(two, round(C_R, "off", 70, at(0)));
  t("a failed check stores nothing, so it stays ready", eq(failed.map, two) && call(S.scaleDue, failed.map, at(0)).keyId === "C");
  const passed = rec(two, round(C_R, "off", 92, at(0)));
  const after = call(S.scaleDue, passed.map, at(0));
  t("a passed check is ☀️ with the real gap, and the next ready scale comes up", passed.event === "kept" && passed.gapDays === 5 && passed.level === 3 && after && after.keyId === "G", [passed.event, passed.gapDays, after]);
  t("scaleNext offers the ready check before any path step", call(S.scaleNext, two, at(0)).kind === "check" && call(S.scaleNext, two, at(0)).keyId === "C");

  // the path, one step at a time, on one day (so nothing becomes due)
  const P = S.SCALE_PATH;
  t("SCALE_PATH has 10 cells: Major, right hand C G D A E, then the left hand", P.length === 10 && P.every((c) => c.typeId === "major") && eq(P.map((c) => c.keyId), ["C", "G", "D", "A", "E", "C", "G", "D", "A", "E"]) && P.slice(0, 5).every((c) => c.hand === "right") && P.slice(5).every((c) => c.hand === "left"), P);
  let map = {}, walked = true, seen = [];
  for (let i = 0; i < P.length; i++) {
    const a = call(S.scaleNext, map, at(0));
    if (!(a && a.kind === "new" && a.guide === "full" && a.typeId === P[i].typeId && a.keyId === P[i].keyId && a.hand === P[i].hand)) walked = false;
    map = rec(map, round(P[i], "full", 90, at(0))).map;
    const b = call(S.scaleNext, map, at(0));
    if (!(b && b.kind === "continue" && b.guide === "off" && b.keyId === P[i].keyId && b.hand === P[i].hand && b.level === 1)) walked = false;
    map = rec(map, round(P[i], "off", 90, at(0))).map;
    seen.push(a && a.keyId + "/" + a.hand);
  }
  t("scaleNext walks the ten steps in order: new with lights, then continue with the lights off", walked, seen);
  t("once the whole path is at 🌙 and nothing is ready, scaleNext is null", call(S.scaleNext, map, at(0)) === null && eq(S.scaleCounts(map), { lit: 10, mem: 10, kept: 0 }));
  t("the next day the path is finished and the tile offers only checks", call(S.scaleNext, map, at(1)).kind === "check");

  const types = (A.PATHWAY.find((s) => s.id === "scale") || {}).types || [];
  t("every path cell is a real Pathway scale type and a real KEYS_12 key", P.every((c) => types.some((x) => x.id === c.typeId && x.scaleType === c.typeId) && A.KEYS_12.some((k) => k.id === c.keyId)));
  const row = (c) => (c.hand === "left" ? A.FINGERINGS_LH : A.FINGERINGS_RH)[c.keyId.toLowerCase() + " major scale"];
  t("each of the 10 cells has a row in FINGERINGS_RH / FINGERINGS_LH", P.every((c) => Array.isArray(row(c)) && row(c).length === 8), P.filter((c) => !Array.isArray(row(c))));
  const rh = P.filter((c) => c.hand === "right").map(row), lh = P.filter((c) => c.hand === "left").map(row);
  t("one identical fingering per hand: right " + JSON.stringify(rh[0]) + ", left " + JSON.stringify(lh[0]), rh.every((f) => eq(f, rh[0])) && lh.every((f) => eq(f, lh[0])) && eq(rh[0], [1, 2, 3, 1, 2, 3, 4, 5]) && eq(lh[0], [5, 4, 3, 2, 1, 3, 2, 1]), { rh, lh });
  t("no call in this section changed its input map", mutated === 0, mutated);
}

/* ═══════════ 4. the first-time reward (owner decision 1 of 2026-12-11) ═══════════ */
head("4. the first-time reward: 10 / 20 / 40, once ever");
{
  // 🔦
  const r74 = rec({}, round(C_R, "full", 74, at(0)));
  t("no 🔦 reward under the gate: 74% pays 0, and a claim with no mark behind it pays 0", claim(r74.map, C_R, r74.event).amount === 0 && claim(r74.map, C_R, "lit").amount === 0 && claim({}, C_R, "lit").amount === 0);
  const r75 = rec({}, round(C_R, "full", 75, at(0)));
  t("before the claim the 🔦 reward is unpaid", S.scaleRewardUnpaid(r75.map["major/C"].r, "lit") === true && S.scaleRewardUnpaid(r75.map["major/C"].r, "mem") === false && S.scaleRewardUnpaid(r75.map["major/C"].r, "kept") === false && S.scaleRewardUnpaid(r75.map["major/C"].r, "none") === false);
  const p1 = claim(r75.map, C_R, r75.event);
  t("🔦 at 75% pays exactly 10, and the payment is written next to the mark (paid 1)", p1.amount === 10 && p1.map["major/C"].r.paid === 1 && p1.map["major/C"].r.lit === 75 && !("paid" in r75.map["major/C"].r), p1);
  t("the same claim again pays 0", claim(p1.map, C_R, "lit").amount === 0 && S.scaleRewardUnpaid(p1.map["major/C"].r, "lit") === false);
  const replay = rec(p1.map, round(C_R, "full", 100, at(0)));
  t('replaying the lit round: event "none", pays 0', replay.event === "none" && claim(replay.map, C_R, replay.event).amount === 0 && claim(replay.map, C_R, "lit").amount === 0);

  // 🌙
  const o84 = rec(p1.map, round(C_R, "off", 84, at(0)));
  t("no 🌙 reward under the gate: lights off 84% pays 0, also when the claim names it", claim(o84.map, C_R, o84.event).amount === 0 && claim(o84.map, C_R, "mem").amount === 0);
  const o85 = rec(p1.map, round(C_R, "off", 85, at(0)));
  const p2 = claim(o85.map, C_R, o85.event);
  t("🌙 at 85% lights off pays exactly 20 (paid 2)", o85.event === "mem" && p2.amount === 20 && p2.map["major/C"].r.paid === 2, p2);
  const sameDay = rec(p2.map, round(C_R, "off", 100, at(0, 20)));
  t('replaying lights off the same day: event "none", pays 0, and ☀️ cannot be claimed without a later day', sameDay.event === "none" && claim(sameDay.map, C_R, sameDay.event).amount === 0 && claim(sameDay.map, C_R, "mem").amount === 0 && claim(sameDay.map, C_R, "kept").amount === 0);

  // ☀️
  const d1 = rec(sameDay.map, round(C_R, "off", 90, at(1)));
  const p3 = claim(d1.map, C_R, d1.event);
  t("☀️ on a later day pays exactly 40 (paid 3)", d1.event === "kept" && p3.amount === 40 && p3.map["major/C"].r.paid === 3, p3);
  const d4 = rec(p3.map, round(C_R, "off", 90, at(4)));
  t('every later check is "kept" again, and pays 0', d4.event === "kept" && d4.map["major/C"].r.kept === 2 && claim(d4.map, C_R, d4.event).amount === 0);
  t("nothing more can be claimed on a fully paid scale and hand", ["lit", "mem", "kept", "none"].every((e) => claim(d4.map, C_R, e).amount === 0));
  t("the other hand and the other scales have their own rewards", S.scaleRewardOffer(d4.map, { ...C_L, guide: "full" }, at(4)).amount === 10 && S.scaleRewardOffer(d4.map, { ...G_R, guide: "off" }, at(4)).amount === 20);

  // the gate is read from the record itself, not taken from the caller's word
  const D0 = S.scaleDay(at(0)), cellOf = (keyId) => ({ typeId: "major", keyId, hand: "right" });
  const under = { "major/C": { r: { lit: 60 } }, "major/G": { r: { mem: 60, ld: D0 } }, "major/D": { r: { mem: 60, ld: D0 - 3, kept: 1 } }, "major/A": { r: { mem: 95, ld: D0 } } };
  t("a record that does not hold the mark is never paid for it, whatever the claim says (lit 60 · lights off 60 · a later day on 60 · 🔦 claimed where only 🌙 is held)",
    claim(under, cellOf("C"), "lit").amount === 0 && claim(under, cellOf("G"), "mem").amount === 0 && claim(under, cellOf("D"), "kept").amount === 0 && claim(under, cellOf("A"), "lit").amount === 0 && claim(under, cellOf("A"), "mem").amount === 20,
    ["C", "G", "D", "A"].map((k) => ["lit", "mem", "kept"].map((e) => claim(under, cellOf(k), e).amount)));

  // one scale and hand, a long history, always claiming the round's own event
  let map = {}, total = 0, paid = [];
  for (let d = 0; d < 60; d++) for (const [g, acc] of [["full", 60], ["full", 90], ["off", 70], ["off", 95], ["off", 99], ["full", 100]]) {
    const r = rec(map, round(G_R, g, acc, at(d, 8 + paid.length % 3)));
    const c = claim(r.map, G_R, r.event);
    map = c.map; total += c.amount; if (c.amount) paid.push(c.amount);
  }
  t("360 rounds over 60 days on one scale and hand pay 10 + 20 + 40 = 70 in all, each once", total === 70 && eq(paid, [10, 20, 40]) && map["major/G"].r.kept === 59, { total, paid });

  // straight to lights off
  let m2 = {}, tot2 = 0;
  for (const [g, acc, d] of [["off", 90, 0], ["full", 100, 0], ["full", 100, 1], ["off", 90, 1], ["off", 90, 2], ["full", 100, 3]]) {
    const r = rec(m2, round(C_R, g, acc, at(d))); const c = claim(r.map, C_R, r.event); m2 = c.map; tot2 += c.amount;
  }
  t("a learner who starts with the lights off is paid 20 + 40; the skipped 🔦 is closed, never paid later", tot2 === 60 && m2["major/C"].r.paid === 3 && claim(m2, C_R, "lit").amount === 0, { tot2, rec: m2["major/C"].r });

  // a mark that was already held is never back-paid
  const old = { "major/C": { r: { lit: 90, mem: 95, ld: S.scaleDay(at(0)), kept: 2 } } };
  const oldNext = rec(old, round(C_R, "off", 95, at(5)));
  t("a ☀️ already held with no payment written down is not back-paid, now or at its next check", claim(old, C_R, "kept").amount === 0 && oldNext.event === "kept" && claim(oldNext.map, C_R, oldNext.event).amount === 0 && S.scaleRewardOffer(old, { ...C_R, guide: "off" }, at(5)).amount === 0);

  // the offer shown before the round is what the claim then pays
  const off0 = S.scaleRewardOffer({}, { ...C_R, guide: "full" }, at(0)), off1 = S.scaleRewardOffer({}, { ...C_R, guide: "off" }, at(0));
  t("the offer before a first round: with lights +10 (lit), lights off +20 (mem)", eq(off0, { event: "lit", amount: 10 }) && eq(off1, { event: "mem", amount: 20 }), [off0, off1]);
  t("after 🔦 is paid: with lights offers nothing, lights off still +20", eq(S.scaleRewardOffer(p1.map, { ...C_R, guide: "full" }, at(0)), { event: "none", amount: 0 }) && S.scaleRewardOffer(p1.map, { ...C_R, guide: "off" }, at(0)).amount === 20);
  t("after 🌙: nothing more the same day, +40 (kept) from the next day, nothing once ☀️ is paid", S.scaleRewardOffer(p2.map, { ...C_R, guide: "off" }, at(0, 22)).amount === 0 && eq(S.scaleRewardOffer(p2.map, { ...C_R, guide: "off" }, at(1)), { event: "kept", amount: 40 }) && S.scaleRewardOffer(p3.map, { ...C_R, guide: "off" }, at(9)).amount === 0);
  t("an offer changes nothing and an unknown cell is offered nothing", eq(S.scaleRewardOffer({}, { typeId: "major", keyId: "C", hand: "both", guide: "full" }, at(0)), { event: "none", amount: 0 }) && mutated === 0);

  // two devices
  const devA = p2.map;                                   // device A: 🔦 and 🌙 earned and paid
  const stale = r75.map;                                 // device B: an older copy, 🔦 held, nothing paid there
  const merged = nestMax(stale, devA), merged2 = nestMax(devA, stale);
  t("merge of two devices: the payment written on one device is kept (paid 2), whichever side merges", merged["major/C"].r.paid === 2 && eq(merged, merged2), merged);
  t("after the merge device B cannot be paid again for 🔦 or 🌙", claim(merged, C_R, "lit").amount === 0 && claim(merged, C_R, "mem").amount === 0);
  const bSame = rec(merged, round(C_R, "off", 100, at(0, 21)));
  const bNext = rec(merged, round(C_R, "off", 100, at(1)));
  const bPaid = claim(bNext.map, C_R, bNext.event);
  t('device B playing it lights off after the merge: the same day "none" pays 0; the next day is the account\'s first ☀️ and pays 40 once', bSame.event === "none" && claim(bSame.map, C_R, bSame.event).amount === 0 && bNext.event === "kept" && bPaid.amount === 40 && claim(bPaid.map, C_R, "kept").amount === 0);
  const backOnA = nestMax(devA, bPaid.map);
  const aNext = rec(backOnA, round(C_R, "off", 100, at(2)));
  t("back on device A after the next merge: the ☀️ paid on B is settled there too (0 at A's next check)", backOnA["major/C"].r.paid === 3 && aNext.event === "kept" && claim(aNext.map, C_R, aNext.event).amount === 0);
  const unpaidCopy = { "major/C": { r: { lit: 99, mem: 99, ld: S.scaleDay(at(0)) } } };
  t("a better unpaid copy merged over a paid one keeps the best marks AND the payment", eq(nestMax(unpaidCopy, devA)["major/C"].r, { lit: 99, mem: 99, ld: S.scaleDay(at(0)), paid: 2 }) && claim(nestMax(unpaidCopy, devA), C_R, "mem").amount === 0);
  t("no reward call changed its input map", mutated === 0, mutated);
}

/* ═══════════ 5. the store ═══════════ */
head("5. the store: two keys, the claim, and the name of a scale");
{
  const RealNow = Date.now; let clockNow = at(0, 9);
  Date.now = () => clockNow;
  const raw = (k) => (store.has(k) ? store.get(k) : null);
  try {
    store.clear();
    t("nothing stored: readScaleMap() is {}, readScaleLast() is null", eq(A.readScaleMap(), {}) && A.readScaleLast() === null);
    store.set("tg_scale_prog", "not json"); store.set("tg_scale_last", "[1,2]");
    t("damaged storage is read as empty, never thrown on", eq(A.readScaleMap(), {}) && A.readScaleLast() === null);
    store.clear();

    const low = A.saveScaleRound({ ...C_R, guide: "full", accuracy: 60, firstTry: 9, total: 15 });
    t("a round under its pass mark: the map is not written, the last round is", raw("tg_scale_prog") === null && low.event === "none" && low.level === 0 && eq(A.readScaleLast(), low), [raw("tg_scale_prog"), low]);
    const lit = A.saveScaleRound({ ...C_R, guide: "full", accuracy: 87, firstTry: 13, total: 15 });
    t("saveScaleRound returns a ScaleLast with exactly the contract's fields", eq(lit, { typeId: "major", keyId: "C", hand: "right", id: "major/C", guide: "full", accuracy: 87, firstTry: 13, total: 15, event: "lit", level: 1, gapDays: 0, t: clockNow }), lit);
    t("it writes tg_scale_prog (the map) and tg_scale_last (the same record)", eq(JSON.parse(raw("tg_scale_prog")), { "major/C": { r: { lit: 87 } } }) && eq(JSON.parse(raw("tg_scale_last")), lit) && eq(A.readScaleLast(), lit) && eq(A.readScaleMap(), { "major/C": { r: { lit: 87 } } }));
    t("claimScaleReward(last, last.event) pays 10 once and writes it down", A.claimScaleReward(lit, lit.event) === 10 && JSON.parse(raw("tg_scale_prog"))["major/C"].r.paid === 1 && A.claimScaleReward(lit, lit.event) === 0);
    const before = raw("tg_scale_prog");
    const again = A.saveScaleRound({ ...C_R, guide: "full", accuracy: 80, firstTry: 12, total: 15 });
    t("a replay that changes no mark leaves tg_scale_prog untouched and claims 0", raw("tg_scale_prog") === before && again.event === "none" && A.claimScaleReward(again, again.event) === 0);
    clockNow = at(0, 10);
    const mem = A.saveScaleRound({ ...C_R, guide: "off", accuracy: 93, firstTry: 14, total: 15 });
    t("lights off 93%: 🌙, claim 20, then 0", mem.event === "mem" && mem.level === 2 && mem.guide === "off" && A.claimScaleReward(mem, mem.event) === 20 && A.claimScaleReward(mem, mem.event) === 0 && A.claimScaleReward(mem, "kept") === 0);
    clockNow = at(2, 17);
    const warmPass = A.saveScaleRound({ ...C_R, guide: "off", accuracy: 100, firstTry: 15, total: 15, warm: true });
    t("saveScaleRound({ ..., warm: true }) two days later: event none, the day is not moved, claim 0 (the cold check stays ready)", warmPass.event === "none" && warmPass.level === 2 && A.readScaleMap()["major/C"].r.ld === S.scaleDay(at(0)) && !("kept" in A.readScaleMap()["major/C"].r) && A.claimScaleReward(warmPass, warmPass.event) === 0, A.readScaleMap());
    clockNow = at(2, 18);
    const kept = A.saveScaleRound({ ...C_R, guide: "off", accuracy: 100, firstTry: 15, total: 15 });
    t("two days later: ☀️ with gapDays 2, claim 40, then 0", kept.event === "kept" && kept.level === 3 && kept.gapDays === 2 && kept.t === clockNow && A.claimScaleReward(kept, kept.event) === 40 && A.claimScaleReward(kept, kept.event) === 0);
    t("the stored map now reads { lit 87, mem 100, ld, kept 1, paid 3 }", eq(A.readScaleMap(), { "major/C": { r: { lit: 87, mem: 100, ld: S.scaleDay(at(2)), kept: 1, paid: 3 } } }), A.readScaleMap());
    t("a claim for a scale that holds nothing pays 0 and writes nothing", A.claimScaleReward(G_R, "lit") === 0 && A.claimScaleReward(G_R, "mem") === 0 && !("major/G" in A.readScaleMap()));

    // storage refused (private mode, quota)
    store.clear(); refuseWrites = true; clockNow = at(5);
    const r1 = A.saveScaleRound({ ...G_R, guide: "full", accuracy: 90, firstTry: 14, total: 15 });
    const r2 = A.saveScaleRound({ ...G_R, guide: "full", accuracy: 90, firstTry: 14, total: 15 });
    t("storage refused: the round is kept for the page, so the next one is not \"the first\" again", r1.event === "lit" && r2.event === "none" && r2.level === 1 && A.readScaleLast() && A.readScaleLast().keyId === "G" && A.readScaleMap()["major/G"].r.lit === 90);
    t("storage refused: no reward is claimed (a payment that cannot be written down is not made)", A.claimScaleReward(r1, "lit") === 0 && raw("tg_scale_prog") === null);
    refuseWrites = false;
    const r3 = A.saveScaleRound({ ...G_R, guide: "off", accuracy: 90, firstTry: 14, total: 15 });
    t("storage back: the page's map is written with the next mark and its reward can be claimed", r3.event === "mem" && eq(JSON.parse(raw("tg_scale_prog")), { "major/G": { r: { lit: 90, mem: 90, ld: S.scaleDay(at(5)) } } }) && A.claimScaleReward(r3, r3.event) === 20);
  } finally { Date.now = RealNow; refuseWrites = false; store.clear(); }

  // the name: the key as its Pathway tile prints it + the type as its Pathway tile prints it
  const types = A.PATHWAY.find((s) => s.id === "scale").types;
  t('scaleName("major", "C", "en") is "C Major"; th "C เมเจอร์"; zh "C大调"', A.scaleName("major", "C", "en") === "C Major" && A.scaleName("major", "C", "th") === "C เมเจอร์" && A.scaleName("major", "C", "zh") === "C大调", [A.scaleName("major", "C", "en"), A.scaleName("major", "C", "th"), A.scaleName("major", "C", "zh")]);
  let combos = 0, wrong = [];
  for (const ty of types) for (const k of A.KEYS_12) {
    combos++;
    const got = [A.scaleName(ty.id, k.id, "en"), A.scaleName(ty.id, k.id, "th"), A.scaleName(ty.id, k.id, "zh")];
    if (!eq(got, [k.name + " " + ty.label.en, k.name + " " + ty.label.th, k.name + ty.label.zh])) wrong.push(got);
  }
  t(`all ${combos} scales (4 Pathway types x 12 keys): the key tile's own name and the type tile's own label, th / en / zh`, combos === 48 && wrong.length === 0, wrong.slice(0, 3));
  t('black keys are printed as on the key tiles: "F♯ Major", "D♭ Major", "B♭ Minor · Natural"', A.scaleName("major", "F#", "en") === "F♯ Major" && A.scaleName("major", "Db", "en") === "D♭ Major" && A.scaleName("natural_minor", "Bb", "en") === "B♭ Minor · Natural", [A.scaleName("major", "F#", "en"), A.scaleName("natural_minor", "Bb", "en")]);
  const PC = { Db: "C#", Ab: "G#", Eb: "D#", Bb: "A#" };
  const drill = (k) => A.MAJOR_SCALE_SONGS.find((s) => s.id === "sc_major_" + (PC[k.id] || k.id));
  t("for every Major key the name is the one its Play Along scale drill already carries (th / en / zh)", A.KEYS_12.every((k) => { const d = drill(k); return d && A.scaleName("major", k.id, "en") === d.en && A.scaleName("major", k.id, "th") === d.th && A.scaleName("major", k.id, "zh") === d.zh; }), A.KEYS_12.map((k) => [A.scaleName("major", k.id, "zh"), drill(k) && drill(k).zh]).filter(([x, y]) => x !== y));
  t("a key id in lower case, an unknown key or an unknown type never throws and still gives a name", A.scaleName("major", "db", "en") === "D♭ Major" && A.scaleName("major", "C#", "en") === "C♯ Major" && A.scaleName("blues", "C", "en") === "C blues" && typeof A.scaleName(undefined, undefined, undefined) === "string" && A.scaleName("major", "C", undefined) === "C Major");

  const EXTRA = ["ja", "ko", "ru", "hi", "es", "fr", "ar", "de"];
  t("before a language's catalogue is loaded the name shows its English (never blank)", EXTRA.every((l) => A.scaleName("major", "C", l) === "C Major"));
  for (const l of EXTRA) A.setCatalog(l, A.CATALOGS[l]);
  const want = { ja: "Cメジャー", ko: "C 메이저", ru: "C мажор", hi: "C मेजर", es: "C mayor", fr: "C majeur", ar: "C ماجور", de: "C-Dur" };
  t("with the generated catalogues: " + EXTRA.map((l) => l + " " + A.scaleName("major", "C", l)).join(" · "), EXTRA.every((l) => A.scaleName("major", "C", l) === want[l]));
  let untranslated = [];
  for (const l of EXTRA) for (const ty of types) for (const k of A.KEYS_12) { const n = A.scaleName(ty.id, k.id, l); if (n === A.scaleName(ty.id, k.id, "en") || n.indexOf(k.name) < 0 || /\{\d\}/.test(n)) untranslated.push(l + ":" + n); }
  t("all 48 scales are translated in all eight languages and keep the key's own name", untranslated.length === 0, untranslated.slice(0, 6));
  t('German reads "F♯-Dur" and "A-Moll · natürlich"', A.scaleName("major", "F#", "de") === "F♯-Dur" && A.scaleName("natural_minor", "A", "de") === "A-Moll · natürlich", [A.scaleName("major", "F#", "de"), A.scaleName("natural_minor", "A", "de")]);
  const cat = JSON.parse(readFileSync(join(ROOT, "i18n-src", "catalog.json"), "utf8")), keep = JSON.parse(readFileSync(join(ROOT, "i18n-src", "keep-keys.json"), "utf8"));
  const pats = types.map((ty) => "{0} " + ty.label.en);
  t("i18n-src/catalog.json has the four name patterns in all eight languages, and keep-keys.json protects them from a prune", pats.every((p) => cat[p] && EXTRA.every((l) => typeof cat[p][l] === "string" && cat[p][l].includes("{0}")) && keep.includes(p)), pats.filter((p) => !cat[p] || !keep.includes(p)));
  t("th, en and zh are not touched by the catalogues", A.scaleName("major", "G", "en") === "G Major" && A.scaleName("major", "G", "th") === "G เมเจอร์" && A.scaleName("major", "G", "zh") === "G大调");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
