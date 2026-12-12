// smoke-scale-progress.mjs — pins the scale marks (🔦 with lights, 🌙 lights off, ☀️ kept on a later day), the later-day
// check, the default path and the once-ever first-time reward of each mark (owner decision 1, 2026-12-11) against the REAL
// scale-progress.ts and scale-progress-store.ts, transpiled with esbuild and imported (never a hand-mirrored copy).
// The two-device part also runs the REAL cloud-sync.ts (scripts/cloud-sync-harness.mjs: two simulated devices, an
// in-memory sync RPC, no network) to prove that its "nestmax" merge is the recursive numeric max this file assumes.
//
//   node tigamodel/scripts/smoke-scale-progress.mjs        exits 1 on any failed check
import { build } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { makeClock, makeServer, makeDevice } from "../../scripts/cloud-sync-harness.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "smoke-scale-"));
const assetStub = { name: "asset-stub", setup(b) {
  b.onResolve({ filter: /\?(url|raw|worker&url|worker)$/ }, (a) => ({ path: a.path, namespace: "asset" }));
  b.onLoad({ filter: /.*/, namespace: "asset" }, () => ({ loader: "js", contents: "export default '';" }));
} };
// the pure module on its own: it must bundle with nothing else in it
await build({ entryPoints: [join(ROOT, "scale-progress.ts")], bundle: true, platform: "node", format: "esm", outfile: join(dir, "sp.mjs"), logLevel: "error" });
// the store, with the ONE copy of lang-extra (its catalog) and music-engine (KEYS_12, the fingering tables) it uses
writeFileSync(join(dir, "entry.ts"), [
  `export * from ${JSON.stringify(join(ROOT, "scale-progress-store.ts"))};`,
  `export { setCatalog } from ${JSON.stringify(join(ROOT, "lang-extra.ts"))};`,
  `export { FINGERINGS_RH, FINGERINGS_LH, KEYS_12 } from ${JSON.stringify(join(ROOT, "music-engine.tsx"))};`,
  `export { PATHWAY } from ${JSON.stringify(join(ROOT, "pathway-data.ts"))};`,
].join("\n"));
// (React is bundled in rather than left external: the bundle lives in a temp folder with no node_modules beside it)
await build({ entryPoints: [join(dir, "entry.ts")], bundle: true, platform: "node", format: "esm", outfile: join(dir, "store.mjs"), logLevel: "error",
  plugins: [assetStub], define: { "import.meta.env": "{}", "process.env.NODE_ENV": '"production"' } });
const S = await import(pathToFileURL(join(dir, "sp.mjs")).href);
const ST = await import(pathToFileURL(join(dir, "store.mjs")).href);
rmSync(dir, { recursive: true, force: true });

let pass = 0, fail = 0;
const t = (name, cond, extra) => { if (cond) { pass++; console.log(`  ✅ ${name}`); } else { fail++; console.log(`  ❌ ${name}` + (extra === undefined ? "" : "  " + JSON.stringify(extra))); } };
const J = (v) => JSON.stringify(v);
const deepFreeze = (o) => { if (o && typeof o === "object") { Object.freeze(o); for (const k of Object.keys(o)) deepFreeze(o[k]); } return o; };

// a fixed local clock: every instant below is built from LOCAL date parts, so the checks hold in any time zone
const at = (y, mo, d, h = 12, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();
const D0 = at(2026, 12, 12);                       // a Saturday noon, local
const dayAfter = (n, h = 12) => at(2026, 12, 12 + n, h);
const C_R = { typeId: "major", keyId: "C", hand: "right" };
const round = (map, cell, guide, accuracy, now) => S.recordScaleRound(map, { ...cell, guide, accuracy, now });
const recOf = (map, cell) => S.scaleRec(map, cell);

console.log("smoke-scale-progress — scale marks, the later-day check, the path and the first-time reward\n");

/* ── 1. the pure rules (acceptance 1) ── */
console.log("1. marks and events");
{
  t("scale-progress.ts imports nothing (pure)", !/^\s*import\s/m.test(readFileSync(join(ROOT, "scale-progress.ts"), "utf8")));
  t("SCALE_GLYPH is exactly ['', 🔦, 🌙, ☀️]", J(S.SCALE_GLYPH) === J(["", "🔦", "🌙", "☀️"]));
  const n0 = S.scaleNext({}, D0);
  t("an empty map: scaleNext = new, major/C, right hand, lights on (full), level 0",
    n0 && n0.kind === "new" && n0.typeId === "major" && n0.keyId === "C" && n0.hand === "right" && n0.guide === "full" && n0.level === 0 && n0.gapDays === 0, n0);
  t("an empty map: scaleDue is null", S.scaleDue({}, D0) === null);
  t("scaleNext / scaleDue / scaleCounts / scaleLevel accept garbage without throwing",
    S.scaleNext(null, D0) && S.scaleDue("x", D0) === null && J(S.scaleCounts(undefined)) === J({ lit: 0, mem: 0, kept: 0 }) && S.scaleLevel([], C_R) === 0);

  const empty = deepFreeze({});
  const r74 = round(empty, C_R, "full", 74, D0);
  t("lights on 74%: level 0, event none, nothing written", r74.level === 0 && r74.event === "none" && J(r74.map) === "{}", r74);
  const r75 = round(empty, C_R, "full", 75, D0);
  t("lights on 75%: level 1 (🔦), event lit", r75.level === 1 && r75.event === "lit" && S.scaleLevel(r75.map, C_R) === 1, r75);
  t("…the left hand of the same scale is untouched", S.scaleLevel(r75.map, { ...C_R, hand: "left" }) === 0);
  const r75b = round(deepFreeze(r75.map), C_R, "full", 92, D0);
  t("a second lit pass: event none, the best accuracy kept (92)", r75b.event === "none" && r75b.level === 1 && recOf(r75b.map, C_R).lit === 92, r75b);

  const lit = deepFreeze(r75.map);
  const r84 = round(lit, C_R, "off", 84, D0);
  t("lights off 84%: not level 2, event none, map unchanged", r84.level !== 2 && r84.event === "none" && J(r84.map) === J(lit), r84);
  const r85 = round(lit, C_R, "off", 85, D0);
  t("lights off 85%: level 2 (🌙), event mem", r85.level === 2 && r85.event === "mem" && S.scaleLevel(r85.map, C_R) === 2, r85);
  t("…ld is today's local calendar day", recOf(r85.map, C_R).ld === S.scaleDay(D0), recOf(r85.map, C_R));
  const mem = deepFreeze(r85.map);
  const same = round(mem, C_R, "off", 100, at(2026, 12, 12, 23, 50));
  t("a second lights-off pass the same day (23:50): event none, level 2", same.event === "none" && same.level === 2, same);
  const next = round(mem, C_R, "off", 90, at(2026, 12, 13, 0, 10));
  t("a pass the next day (00:10): event kept, level 3 (☀️), gapDays 1", next.event === "kept" && next.level === 3 && next.gapDays === 1, next);
  t("…kept 1, ld moves to that day", recOf(next.map, C_R).kept === 1 && recOf(next.map, C_R).ld === S.scaleDay(at(2026, 12, 13, 0, 10)));
  const late = round(deepFreeze(next.map), C_R, "off", 88, dayAfter(5));
  t("another later-day pass: kept 2, gapDays 4, still level 3", late.event === "kept" && late.gapDays === 4 && recOf(late.map, C_R).kept === 2 && late.level === 3, late);
  const failCheck = round(deepFreeze(next.map), C_R, "off", 60, dayAfter(5));
  t("a failed check stores nothing", failCheck.event === "none" && J(failCheck.map) === J(next.map));
  const direct = round(empty, C_R, "off", 85, D0);
  t("lights off first, with no lit round (\"I know this one\"): event mem, level 2", direct.event === "mem" && direct.level === 2);
  const litAfter = round(deepFreeze(direct.map), C_R, "full", 100, D0);
  t("a lit pass on a scale that holds 🌙: event none, level stays 2", litAfter.event === "none" && litAfter.level === 2);
  t("a lights-off round of 80% writes no 🔦 (a lights-off round is not \"with lights\")", round(empty, C_R, "off", 80, D0).level === 0);
  t("an unknown guide or a bad cell changes nothing",
    round(empty, C_R, "half", 100, D0).event === "none" && round(empty, { typeId: "major/x", keyId: "C", hand: "right" }, "full", 100, D0).event === "none"
    && round(empty, { typeId: "major", keyId: "C", hand: "both" }, "full", 100, D0).event === "none");
  t("accuracy over 100 is read as 100, a NaN as 0", recOf(round(empty, C_R, "full", 140, D0).map, C_R).lit === 100 && round(empty, C_R, "full", NaN, D0).level === 0);
  t("the input map is never mutated (deep-frozen inputs, every call above)", J(empty) === "{}" && Object.isFrozen(lit));
  const counts = S.scaleCounts(late.map);
  t("scaleCounts counts AT LEAST each mark: a ☀️ counts as lit, mem and kept", J(counts) === J({ lit: 1, mem: 1, kept: 1 }), counts);
  const keep = { "major/C": { r: { lit: 90, zz: 7 } }, "new/field": { x: 1 } };
  t("fields this version does not know are kept", J(round(keep, C_R, "full", 95, D0).map["new/field"]) === J({ x: 1 }) && round(keep, C_R, "full", 95, D0).map["major/C"].r.zz === 7);
  t("a local day: 23:59 and 00:01 are two days, 00:01 and 23:59 of one date are one", S.scaleDay(at(2026, 12, 12, 23, 59)) + 1 === S.scaleDay(at(2026, 12, 13, 0, 1)) && S.scaleDay(at(2026, 12, 13, 0, 1)) === S.scaleDay(at(2026, 12, 13, 23, 59)));
}

/* ── 2. leaves only grow; a merge never lowers a mark (acceptance 2) ── */
console.log("\n2. 200 random sequences: every numeric leaf only grows, a merge never lowers a mark");
let seed = 20261212;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const CELLS = [C_R, { ...C_R, hand: "left" }, { typeId: "major", keyId: "G", hand: "right" }, { typeId: "natural_minor", keyId: "A", hand: "right" }];
const ACCS = [40, 60, 74, 75, 80, 84, 85, 90, 100];
// a leaf's path is a list of keys (an id such as "major/C" holds a slash itself)
const leaves = (v, p = [], out = []) => { if (typeof v === "number") out.push([p, v]); else if (v && typeof v === "object") for (const k of Object.keys(v)) leaves(v[k], [...p, k], out); return out; };
const getAt = (v, p) => p.reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), v);
// the merge cloud-sync.ts runs for "nestmax" (mergeNestMax); section 5 checks this copy against the real module
const num = (v) => (typeof v === "number" ? (isFinite(v) ? v : 0) : typeof v === "string" && v.trim() !== "" && isFinite(+v) ? +v : 0);
const isO = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function nestmax(a, b) {
  if (typeof a === "number" || typeof b === "number") return Math.max(num(a), num(b));
  const A = isO(a) ? a : {}, B = isO(b) ? b : {}, out = { ...A };
  for (const k of Object.keys(B)) out[k] = k in A ? nestmax(A[k], B[k]) : B[k];
  return out;
}
const allCells = (...maps) => { const ids = new Set(); for (const m of maps) for (const id of Object.keys(m || {})) ids.add(id); const out = []; for (const id of ids) { const c = id.indexOf("/"); for (const hand of ["right", "left"]) out.push({ typeId: id.slice(0, c), keyId: id.slice(c + 1), hand }); } return out; };
const randomRun = (map, now, steps) => {
  for (let i = 0; i < steps; i++) {
    now += Math.floor(rnd() * 60) * 3600000 * (rnd() < 0.5 ? 0 : 1) + Math.floor(rnd() * 5) * 3600000;
    const prev = map;
    const snap = J(prev);
    const r = round(prev, pick(CELLS), pick(["full", "off"]), pick(ACCS), now);
    if (J(prev) !== snap) return { bad: "input mutated" };
    for (const [p, v] of leaves(prev)) { const w = getAt(r.map, p); if (!(typeof w === "number" && w >= v)) return { bad: "leaf " + p.join(" > ") + " " + v + " -> " + w }; }
    map = r.map;
  }
  return { map, now };
};
{
  let growBad = null, mergeBad = null, mergedPairs = [];
  for (let s = 0; s < 200 && !growBad && !mergeBad; s++) {
    const common = randomRun({}, D0, Math.floor(rnd() * 6));
    if (common.bad) { growBad = common.bad; break; }
    const A = randomRun(common.map, common.now, 1 + Math.floor(rnd() * 12));
    const B = randomRun(common.map, common.now + Math.floor(rnd() * 3) * 86400000, 1 + Math.floor(rnd() * 12));
    if (A.bad || B.bad) { growBad = A.bad || B.bad; break; }
    const M = nestmax(A.map, B.map);
    for (const c of allCells(A.map, B.map)) {
      const lv = S.scaleLevel(M, c);
      if (lv < S.scaleLevel(A.map, c) || lv < S.scaleLevel(B.map, c)) { mergeBad = { c, M, A: A.map, B: B.map }; break; }
    }
    if (s % 20 === 0) mergedPairs.push([A.map, B.map]);
  }
  t("200 random sequences: every numeric leaf only grows and no input is mutated", !growBad, growBad);
  t("…a recursive numeric max of two devices' maps never lowers scaleLevel for any cell", !mergeBad, mergeBad);
  globalThis.__pairs = mergedPairs;
}

/* ── 3. the later-day check and the path (acceptance 3) ── */
console.log("\n3. scaleDue and SCALE_PATH");
{
  const memDay = S.scaleDay(D0);
  const withRec = (rec, cell = C_R) => ({ [S.scaleId(cell.typeId, cell.keyId)]: { [cell.hand === "left" ? "l" : "r"]: rec } });
  t("SCALE_GAPS is 1, 3, 7, 14, 30", J(S.SCALE_GAPS) === J([1, 3, 7, 14, 30]));
  for (let kept = 0; kept <= 5; kept++) {
    const need = [1, 3, 7, 14, 30][Math.min(kept, 4)];
    const rec = kept ? { lit: 90, mem: 90, ld: memDay, kept } : { lit: 90, mem: 90, ld: memDay };
    const m = deepFreeze(withRec(rec));
    const before = S.scaleDue(m, dayAfter(need - 1, 23));
    const due = S.scaleDue(m, dayAfter(need, 8));
    t(`kept ${kept}: null on day ${need - 1}, exactly one check on day ${need}`,
      before === null && due && due.kind === "check" && due.guide === "off" && due.keyId === "C" && due.hand === "right" && due.gapDays === need && due.level === (kept ? 3 : 2), { before, due });
  }
  t("a scale at 🔦 only is never due", S.scaleDue(withRec({ lit: 90 }), dayAfter(400)) === null);
  t("a level-2 record without a lights-off day is never due", S.scaleDue(withRec({ mem: 90 }), dayAfter(400)) === null);
  const two = deepFreeze({
    "major/C": { r: { lit: 90, mem: 90, ld: memDay, kept: 2 } },      // due at 7 days: 8 days ago -> 1 day over
    "major/G": { r: { lit: 90, mem: 90, ld: memDay + 3 } },          // due at 1 day: 5 days ago -> 4 days over
  });
  const pickTwo = S.scaleDue(two, dayAfter(8));
  t("of two ready checks the more overdue one wins (G: 4 days over, C: 1 day over)", pickTwo && pickTwo.keyId === "G" && pickTwo.gapDays === 5, pickTwo);
  const tie = deepFreeze({ "major/C": { r: { mem: 90, ld: memDay } }, "major/D": { l: { mem: 90, ld: memDay + 1 } } });
  const sameOver = S.scaleDue(tie, dayAfter(3));
  t("…equally overdue: the one played longest ago", sameOver && sameOver.keyId === "C" && sameOver.gapDays === 3, sameOver);
  t("scaleNext returns the ready check before the path", S.scaleNext(two, dayAfter(8)).kind === "check");

  t("SCALE_PATH has 10 cells: major C G D A E right hand, then the same five left hand",
    S.SCALE_PATH.length === 10 && J(S.SCALE_PATH.map((c) => c.typeId + "/" + c.keyId + ":" + c.hand)) === J(["C", "G", "D", "A", "E"].map((k) => "major/" + k + ":right").concat(["C", "G", "D", "A", "E"].map((k) => "major/" + k + ":left"))));
  const rows = S.SCALE_PATH.map((c) => (c.hand === "left" ? ST.FINGERINGS_LH : ST.FINGERINGS_RH)[c.keyId.toLowerCase() + " " + c.typeId + " scale"]);
  t("every SCALE_PATH cell has a row in FINGERINGS_RH / FINGERINGS_LH", rows.every((r) => Array.isArray(r) && r.length === 8), rows);
  const rh = new Set(rows.slice(0, 5).map(J)), lh = new Set(rows.slice(5).map(J));
  t("…one identical fingering per hand (RH " + [...rh][0] + ", LH " + [...lh][0] + ")", rh.size === 1 && lh.size === 1);
  t("every SCALE_PATH key is a KEYS_12 key and its type a Scale stage type", S.SCALE_PATH.every((c) => ST.KEYS_12.some((k) => k.id === c.keyId))
    && S.SCALE_PATH.every((c) => ST.PATHWAY.find((s) => s.id === "scale").types.some((ty) => ty.id === c.typeId)));

  // walking the path
  let m = {}, now = D0;
  const steps = [];
  for (let i = 0; i < 10; i++) {
    const a = S.scaleNext(m, now); steps.push(a.keyId + a.hand[0] + ":" + a.kind);
    m = round(m, a, "full", 90, now).map;
    const b = S.scaleNext(m, now); steps.push(b.keyId + b.hand[0] + ":" + b.kind + ":" + b.guide);
    m = round(m, b, "off", 90, now).map;
  }
  t("the path offers new (lights on) then continue (lights off) for each of the 10 steps in order",
    J(steps.slice(0, 4)) === J(["Cr:new", "Cr:continue:off", "Gr:new", "Gr:continue:off"]) && steps[10] === "Cl:new" && steps.length === 20, steps);
  t("…then null the same day (the whole path is at 🌙, nothing is ready yet)", S.scaleNext(m, now) === null);
  t("…and the next day the checks come back one at a time", S.scaleNext(m, dayAfter(1)).kind === "check");
  t("scaleCounts after the path: 10 at 🔦 or more, 10 from memory, 0 kept", J(S.scaleCounts(m)) === J({ lit: 10, mem: 10, kept: 0 }));
}

/* ── 4. the once-ever first-time reward (owner decision 1) ── */
console.log("\n4. first-time reward: 10 / 20 / 40, once ever, gated, merge-safe");
{
  t("SCALE_REWARD is exactly { lit: 10, mem: 20, kept: 40 }", J(S.SCALE_REWARD) === J({ lit: 10, mem: 20, kept: 40 }));
  // one device, the whole journey
  let m = {};
  const pay = (r, cell = C_R) => {
    const due = S.scaleRewardUnpaid(recOf(r.map, cell), r.event);
    const before = J(r.map);
    const next = S.markScaleRewardPaid(r.map, cell, r.event);
    if (J(r.map) !== before) throw new Error("markScaleRewardPaid mutated its input");
    m = next;
    return due ? S.SCALE_REWARD[r.event] : 0;
  };
  t("ahead of the first round: lights on would pay 10, lights off 20", S.scaleRewardAhead(m, C_R, "full", D0) === 10 && S.scaleRewardAhead(m, C_R, "off", D0) === 20);
  t("lights on 74%: no mark, pays 0", pay(round(m, C_R, "full", 74, D0)) === 0);
  t("lights on 75%: 🔦 pays 10", pay(round(m, C_R, "full", 75, D0)) === 10);
  t("…paid marker 1 on that record", recOf(m, C_R).paid === 1, recOf(m, C_R));
  t("replaying lights on (96%): pays 0", pay(round(m, C_R, "full", 96, D0)) === 0);
  t("a forged \"lit\" claim on the paid record: still unpaid = false", S.scaleRewardUnpaid(recOf(m, C_R), "lit") === false);
  t("ahead now: lights on 0, lights off 20", S.scaleRewardAhead(m, C_R, "full", D0) === 0 && S.scaleRewardAhead(m, C_R, "off", D0) === 20);
  t("lights off 84%: pays 0", pay(round(m, C_R, "off", 84, D0)) === 0);
  t("lights off 85%: 🌙 pays 20", pay(round(m, C_R, "off", 85, D0)) === 20);
  t("lights off again the same day: pays 0, and nothing is promised ahead", pay(round(m, C_R, "off", 100, D0)) === 0 && S.scaleRewardAhead(m, C_R, "off", D0) === 0);
  t("ahead tomorrow: lights off would pay 40", S.scaleRewardAhead(m, C_R, "off", dayAfter(1)) === 40);
  t("a failed check tomorrow (70%): pays 0", pay(round(m, C_R, "off", 70, dayAfter(1))) === 0);
  t("a pass tomorrow: ☀️ pays 40", pay(round(m, C_R, "off", 90, dayAfter(1))) === 40);
  t("a second later-day pass (kept 2): pays 0", pay(round(m, C_R, "off", 90, dayAfter(4))) === 0);
  t("paid marker 3, and nothing more is promised ahead", recOf(m, C_R).paid === 3 && S.scaleRewardAhead(m, C_R, "off", dayAfter(30)) === 0 && S.scaleRewardAhead(m, C_R, "full", dayAfter(30)) === 0);
  t("the other hand of the same scale still has all three ahead", S.scaleRewardAhead(m, { ...C_R, hand: "left" }, "full", D0) === 10);

  // no payment without the mark's own gate
  t("gate: lit 74 with a forged \"lit\" event is not payable", S.scaleRewardUnpaid({ lit: 74 }, "lit") === false);
  t("gate: mem 84 with a forged \"mem\" event is not payable", S.scaleRewardUnpaid({ lit: 90, mem: 84, ld: 20000 }, "mem") === false);
  t("gate: no later-day pass (kept 0) with a forged \"kept\" event is not payable", S.scaleRewardUnpaid({ lit: 90, mem: 90, ld: 20000 }, "kept") === false);
  t("gate: \"none\" never pays, a missing record never pays", S.scaleRewardUnpaid({ lit: 90 }, "none") === false && S.scaleRewardUnpaid(null, "lit") === false && S.scaleRewardUnpaid({}, "mem") === false);
  t("not back-paid: a ☀️ earned before payments existed (kept 2, paid 0) is not paid at its next pass", S.scaleRewardUnpaid({ lit: 90, mem: 90, ld: 20000, kept: 2 }, "kept") === false);
  t("lights off first (no lit round): 🌙 pays 20, and the skipped 🔦 is never paid later", (() => {
    m = {}; const a = pay(round(m, C_R, "off", 90, D0)); const b = pay(round(m, C_R, "full", 100, D0)); return a === 20 && b === 0;
  })());
  t("markScaleRewardPaid on an unpaid-false event returns an unchanged copy", J(S.markScaleRewardPaid({ "major/C": { r: { lit: 90, paid: 1 } } }, C_R, "lit")) === J({ "major/C": { r: { lit: 90, paid: 1 } } }));

  // two devices
  const A0 = round({}, C_R, "full", 90, D0); const A1 = S.markScaleRewardPaid(A0.map, C_R, "lit");
  const A2r = round(A1, C_R, "off", 90, D0); const A2 = S.markScaleRewardPaid(A2r.map, C_R, "mem");
  // B was synced after A's 🔦 and is offline: it earns 🌙 itself but has not claimed it when the merge with A arrives
  const B1r = round(A1, C_R, "off", 95, D0 + 3600000);
  t("device B earns 🌙 offline (still unpaid on B alone)", B1r.event === "mem" && S.scaleRewardUnpaid(recOf(B1r.map, C_R), "mem") === true);
  const merged = nestmax(A2, B1r.map);
  t("after the merge with A (which paid 🌙), B's claim pays 0", S.scaleRewardUnpaid(recOf(merged, C_R), "mem") === false && recOf(merged, C_R).paid === 2);
  t("…and the merge keeps the best of both (mem 95, paid 2, level 2)", recOf(merged, C_R).mem === 95 && S.scaleLevel(merged, C_R) === 2);
  const Bnext = round(merged, C_R, "off", 90, dayAfter(1));
  t("…the next day B earns ☀️ and that is payable once (40)", Bnext.event === "kept" && S.scaleRewardUnpaid(recOf(Bnext.map, C_R), "kept") === true);
  const Bpaid = S.markScaleRewardPaid(Bnext.map, C_R, "kept");
  const Aagain = round(nestmax(A2, {}), C_R, "off", 90, dayAfter(1) + 3600000);   // A, offline, also passes that day
  const both = nestmax(Aagain.map, Bpaid);
  t("…once A has merged B's payment, A's ☀️ claim pays 0", S.scaleRewardUnpaid(recOf(both, C_R), "kept") === false);

  // the property: over random two-device histories with random merges, a device never pays a mark it has seen paid
  let bad = null, paidTotal = 0, payments = 0, gateBad = null;
  const amounts = new Set();
  for (let s = 0; s < 200 && !bad && !gateBad; s++) {
    const dev = [{ map: {}, seen: new Set(), now: D0 }, { map: {}, seen: new Set(), now: D0 }];
    for (let i = 0; i < 40 && !bad && !gateBad; i++) {
      if (rnd() < 0.15) {                                   // a merge: both devices end with the recursive max
        const M = nestmax(dev[0].map, dev[1].map), seen = new Set([...dev[0].seen, ...dev[1].seen]);
        for (const d of dev) { d.map = M; d.seen = new Set(seen); }
        for (const tag of seen) { const [id, hand, ev] = tag.split("|"); const c = id.indexOf("/"); const cell = { typeId: id.slice(0, c), keyId: id.slice(c + 1), hand };
          if (S.scaleRewardUnpaid(recOf(M, cell), ev)) { bad = { tag, rec: recOf(M, cell) }; break; } }
        continue;
      }
      const d = dev[rnd() < 0.5 ? 0 : 1];
      d.now += Math.floor(rnd() * 40) * 3600000;
      const cell = pick(CELLS), guide = pick(["full", "off"]), acc = pick(ACCS);
      const r = round(d.map, cell, guide, acc, d.now);
      d.map = r.map;
      if (S.scaleRewardUnpaid(recOf(d.map, cell), r.event)) {
        const tag = S.scaleId(cell.typeId, cell.keyId) + "|" + cell.hand + "|" + r.event;
        if (d.seen.has(tag)) { bad = { tag, why: "paid twice on one device" }; break; }
        const okGate = r.event === "lit" ? guide === "full" && acc >= 75 : r.event === "mem" ? guide === "off" && acc >= 85 : guide === "off" && acc >= 85 && r.gapDays >= 1;
        if (!okGate) { gateBad = { tag, guide, acc, r }; break; }
        d.map = S.markScaleRewardPaid(d.map, cell, r.event);
        d.seen.add(tag); payments++; paidTotal += S.SCALE_REWARD[r.event]; amounts.add(S.SCALE_REWARD[r.event]);
      }
    }
  }
  t(`200 random two-device histories (${payments} payments): no device pays a mark it has paid or merged in as paid`, !bad, bad);
  t("…every payment passed its own gate (75% lit / 85% lights off / a later day for ☀️)", !gateBad, gateBad);
  t("…every amount paid is 10, 20 or 40", [...amounts].every((a) => a === 10 || a === 20 || a === 40) && amounts.size === 3, [...amounts]);
}

/* ── 5. the store (a fake localStorage) and scaleName ── */
console.log("\n5. scale-progress-store.ts");
{
  const mem = new Map();
  let failWrites = false;
  const ls = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { if (failWrites) throw new Error("QuotaExceededError"); mem.set(k, String(v)); }, removeItem: (k) => mem.delete(k) };
  Object.defineProperty(globalThis, "localStorage", { value: ls, configurable: true, writable: true });
  const realNow = Date.now; let clock = D0; Date.now = () => clock;
  try {
    t("readScaleMap: {} with nothing stored", J(ST.readScaleMap()) === "{}");
    mem.set("tg_scale_prog", "not json"); t("readScaleMap: {} for garbage", J(ST.readScaleMap()) === "{}");
    mem.set("tg_scale_prog", "[1,2]"); t("readScaleMap: {} for an array", J(ST.readScaleMap()) === "{}");
    mem.delete("tg_scale_prog");
    t("readScaleLast: null with nothing stored", ST.readScaleLast() === null);

    let last = ST.saveScaleRound({ ...C_R, guide: "full", accuracy: 60, firstTry: 9, total: 15 });
    t("a lit round under 75%: tg_scale_prog is not written, tg_scale_last is", mem.get("tg_scale_prog") === undefined && JSON.parse(mem.get("tg_scale_last")).accuracy === 60);
    t("…the ScaleLast: id major/C, guide full, firstTry 9 of 15, event none, level 0, t now",
      last.id === "major/C" && last.guide === "full" && last.firstTry === 9 && last.total === 15 && last.event === "none" && last.level === 0 && last.t === D0 && last.hand === "right", last);
    t("…a claim for it pays 0", ST.claimScaleReward(last) === 0);
    last = ST.saveScaleRound({ ...C_R, guide: "full", accuracy: 80, firstTry: 12, total: 15 });
    t("a lit round at 80%: event lit, tg_scale_prog written", last.event === "lit" && last.level === 1 && JSON.parse(mem.get("tg_scale_prog"))["major/C"].r.lit === 80);
    t("readScaleLast returns that round", J(ST.readScaleLast()) === J(last));
    t("claimScaleReward pays 10 once", ST.claimScaleReward(last) === 10);
    t("…and 0 the second time (paid 1 is stored)", ST.claimScaleReward(last) === 0 && JSON.parse(mem.get("tg_scale_prog"))["major/C"].r.paid === 1);
    const replay = ST.saveScaleRound({ ...C_R, guide: "full", accuracy: 100, firstTry: 15, total: 15 });
    t("a replay with lights on: event none, pays 0", replay.event === "none" && ST.claimScaleReward(replay) === 0);
    t("a forged claim (event lit again) pays 0", ST.claimScaleReward({ ...C_R, event: "lit" }) === 0);
    last = ST.saveScaleRound({ ...C_R, guide: "off", accuracy: 90, firstTry: 14, total: 15 });
    t("lights off 90%: event mem, claim pays 20", last.event === "mem" && last.guide === "off" && ST.claimScaleReward(last) === 20);
    const sameDay = ST.saveScaleRound({ ...C_R, guide: "off", accuracy: 100, firstTry: 15, total: 15 });
    t("lights off again the same day: event none, pays 0", sameDay.event === "none" && ST.claimScaleReward(sameDay) === 0);
    clock = dayAfter(2);
    last = ST.saveScaleRound({ ...C_R, guide: "off", accuracy: 87, firstTry: 13, total: 15 });
    t("two days later: event kept, gapDays 2, level 3", last.event === "kept" && last.gapDays === 2 && last.level === 3, last);
    failWrites = true;
    t("a claim whose payment cannot be recorded pays 0 (no reward that a replay could pay again)", ST.claimScaleReward(last) === 0);
    failWrites = false;
    t("…and once storage works again it pays 40, once", ST.claimScaleReward(last) === 40 && ST.claimScaleReward(last) === 0);
    const odd = ST.saveScaleRound({ ...C_R, guide: "full", accuracy: 99, firstTry: 22, total: 15 });
    t("firstTry is clamped to the round's length", odd.firstTry === 15);
    mem.set("tg_scale_last", J({ typeId: "major", keyId: "C", hand: "both", t: 5 }));
    t("readScaleLast: null for a malformed record", ST.readScaleLast() === null);
    failWrites = true;
    let threw = false; try { ST.saveScaleRound({ ...C_R, guide: "full", accuracy: 99, firstTry: 15, total: 15 }); } catch (e) { threw = true; }
    t("saveScaleRound never throws when storage fails", !threw);
    failWrites = false;
    const lastBefore = mem.get("tg_scale_last"), progBefore = mem.get("tg_scale_prog");
    let threw2 = false, junk = null; try { junk = ST.saveScaleRound(null); ST.saveScaleRound({ typeId: "major", keyId: "C", hand: "both", guide: "full", accuracy: 99, firstTry: 15, total: 15 }); } catch (e) { threw2 = true; }
    t("a round that names no real scale and hand: no throw, event none, nothing stored", !threw2 && junk && junk.event === "none" && mem.get("tg_scale_last") === lastBefore && mem.get("tg_scale_prog") === progBefore);
  } finally { Date.now = realNow; }

  console.log("\n   scaleName");
  t("scaleName(major, C, en) = \"C Major\"", ST.scaleName("major", "C", "en") === "C Major", ST.scaleName("major", "C", "en"));
  t("scaleName(major, C, th) = \"C เมเจอร์\"", ST.scaleName("major", "C", "th") === "C เมเจอร์", ST.scaleName("major", "C", "th"));
  t("scaleName(major, C, zh) = \"C大调\"", ST.scaleName("major", "C", "zh") === "C大调", ST.scaleName("major", "C", "zh"));
  t("the key tile's own name: F♯ Major, D♭ Major", ST.scaleName("major", "F#", "en") === "F♯ Major" && ST.scaleName("major", "Db", "en") === "D♭ Major");
  t("the type tile's own label: A Minor · Natural, E♭旋律小调, A ไมเนอร์ (Harmonic)",
    ST.scaleName("natural_minor", "A", "en") === "A Minor · Natural" && ST.scaleName("melodic_minor", "Eb", "zh") === "E♭旋律小调" && ST.scaleName("harmonic_minor", "A", "th") === "A ไมเนอร์ (Harmonic)");
  t("an extra language before its catalog has loaded shows the English, never a blank", ST.scaleName("major", "G", "ja") === "G Major");
  const cat = JSON.parse(readFileSync(join(ROOT, "i18n-src", "catalog.json"), "utf8"));
  const EXTRA = ["ar", "ja", "ru", "es", "fr", "hi", "ko", "de"];
  const labels = ST.PATHWAY.find((s) => s.id === "scale").types.map((ty) => ty.label.en);
  t("every Scale type label has a catalog entry in all 8 extra languages", labels.every((l) => cat[l] && EXTRA.every((x) => typeof cat[l][x] === "string" && cat[l][x])), labels);
  for (const x of EXTRA) ST.setCatalog(x, Object.fromEntries(labels.map((l) => [l, cat[l][x]])));
  t("with the catalogs loaded: C + the type tile's translation in each extra language (de \"C " + cat.Major.de + "\")",
    EXTRA.every((x) => ST.scaleName("major", "C", x) === "C " + cat.Major[x] && ST.scaleName("natural_minor", "A", x) === "A " + cat["Minor · Natural"][x]));
  t("an unknown key or type is named from its id, never blank", ST.scaleName("major", "C#", "en") === "C# Major" && ST.scaleName("dorian", "D", "en") === "D dorian");
}

/* ── 6. the REAL cloud-sync.ts: registry and merge ── */
console.log("\n6. cloud-sync.ts: tg_scale_prog \"nestmax\", tg_scale_last \"lww\" (real module, two simulated devices)");
{
  const clock = makeClock("2026-12-12T10:00:00"), server = makeServer(clock);
  const R = await makeDevice("R", server, clock);
  const { classify, SYNC_REGISTRY } = R.mod;
  t("tg_scale_prog is synced with \"nestmax\" (the existing recursive numeric max, reused)", classify("tg_scale_prog") === "synced" && SYNC_REGISTRY.STRATEGY.tg_scale_prog === "nestmax");
  t("tg_scale_last is synced with \"lww\"", classify("tg_scale_last") === "synced" && SYNC_REGISTRY.STRATEGY.tg_scale_last === "lww");
  const pairs = [
    [S.markScaleRewardPaid(round({}, C_R, "full", 90, D0).map, C_R, "lit"), round({}, C_R, "off", 95, D0).map],
    ...globalThis.__pairs,
  ];
  let i = 0, bad = null;
  for (const [a, b] of pairs) {
    const ck = makeClock("2026-12-12T10:00:00"), sv = makeServer(ck);
    const A = await makeDevice("A", sv, ck), B = await makeDevice("B", sv, ck);
    const signIn = async (d) => { d.signIn("u1"); for (let k = 0; k < 30; k++) await new Promise((r) => setImmediate(r)); await d.sync(); };
    await signIn(A); await signIn(B);
    A.set("tg_scale_prog", a); B.set("tg_scale_prog", b);       // offline edits on both
    await A.sync(); await B.sync(); await A.sync(); await B.sync();
    const ma = A.json("tg_scale_prog"), mb = B.json("tg_scale_prog"), want = nestmax(a, b);
    const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
    if (J(canon(ma)) !== J(canon(mb)) || J(canon(ma)) !== J(canon(want))) { bad = { i, ma, mb, want }; break; }
    for (const c of allCells(a, b)) {
      if (S.scaleLevel(ma, c) < Math.max(S.scaleLevel(a, c), S.scaleLevel(b, c)) || (recOf(ma, c).paid || 0) < Math.max(recOf(a, c).paid || 0, recOf(b, c).paid || 0)) { bad = { i, c }; break; }
    }
    if (bad) break;
    i++;
  }
  t(`${pairs.length} device pairs through the real sync: both devices converge on the recursive numeric max`, !bad && i === pairs.length, bad);
  t("…no mark and no paid marker is ever lowered by the real merge", !bad);
  // tg_scale_last: the newer round wins on both devices
  {
    const ck = makeClock("2026-12-12T10:00:00"), sv = makeServer(ck);
    const A = await makeDevice("A", sv, ck), B = await makeDevice("B", sv, ck);
    const signIn = async (d) => { d.signIn("u1"); for (let k = 0; k < 30; k++) await new Promise((r) => setImmediate(r)); await d.sync(); };
    await signIn(A); await signIn(B);
    A.set("tg_scale_last", { ...C_R, id: "major/C", guide: "full", accuracy: 80, firstTry: 12, total: 15, event: "lit", level: 1, gapDays: 0, t: ck.now });
    await A.sync(); ck.tick(60000);
    B.set("tg_scale_last", { ...C_R, id: "major/C", guide: "off", accuracy: 90, firstTry: 14, total: 15, event: "mem", level: 2, gapDays: 0, t: ck.now });
    await B.sync(); await A.sync();
    t("tg_scale_last: the newer round (B's lights-off) is on both devices", A.json("tg_scale_last").guide === "off" && B.json("tg_scale_last").guide === "off", A.json("tg_scale_last"));
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
