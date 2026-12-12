// smoke-mentor-day.mjs — pins the Daily Mentor's day (mentor-day.ts, round 2 spec §3) against the REAL module, transpiled
// with esbuild and imported (never a hand-mirrored copy), together with the REAL learner-signal.ts and scale-progress.ts it reads.
//
// What it proves:
//   1. Done comes only from rows logged AFTER the mission was shown: the five-row fixture of scripts/verify-mentor-card.mjs stays
//      a mission; 4 graded tries of the same k|id after the baseline finish it; rows tagged rhythm or dynamics and rows of another
//      topic do not (exactly what rankTopics leaves out), technique-tagged rows do (the Camera hand coach's drill|hand_coach
//      decision, taken from the real learnerSignal, can be finished); a struggle by its label; a skill at 8.
//   2. "Before" only with n0 >= 8, n >= 8 and k not "drill".
//   3. A check is done only by a ScaleLast of the same scale and hand, lights off, after the baseline; a path step by the same
//      scale and hand with any guide. When another scale was played since (tg_scale_last is no longer that round) the marks map
//      still finishes it: a passed check (with its "Still there after N days" gap), a raised mark; a failed round does not.
//      Once done, a scale step keeps the round that finished it (a later slip of the same scale does not replace its numbers).
//   4. The day: once doneAt is set the state is "done" for that day whatever the live decision is; a record of another day is
//      ignored; a changed live decision id replaces an unfinished baseline; the same id keeps it.
//   5. The seven states in their order, and "Keep it" / "Next on your path" only when learnerSignal() has no answer (for those
//      fixtures the pure learnerSignal returns nextAction null, so nothing new reaches the pop-up or the chat).
//   6. One route for a decision (decisionGo), used by the Mentor card AND App.tsx atipGo; the four learnerSignal call sites all
//      pass signalInputs(lang); My Class's button takes decisionGo too; the lists and the AI report prompt say what their order
//      is; tg_mentor_day is synced "lww" by the REAL cloud-sync.ts; the store and the un-skip, which holds through the REAL
//      cloud sync of a signed-in member on two devices (a removed lww key used to come back from the cloud within seconds).
//
//   node tigamodel/scripts/smoke-mentor-day.mjs        exits 1 on any failed check
import { build } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { makeClock, makeServer, makeDevice } from "../../scripts/cloud-sync-harness.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "smoke-mentor-day-"));
writeFileSync(join(dir, "entry.ts"), [
  `export * from ${JSON.stringify(join(ROOT, "mentor-day.ts"))};`,
  `export { learnerSignal } from ${JSON.stringify(join(ROOT, "learner-signal.ts"))};`,
  `export { scaleDay, scaleDue, scaleNext, recordScaleRound, scaleLevel } from ${JSON.stringify(join(ROOT, "scale-progress.ts"))};`,
].join("\n"));
await build({ entryPoints: [join(dir, "entry.ts")], bundle: true, platform: "node", format: "esm", outfile: join(dir, "md.mjs"), logLevel: "error" });
const M = await import(pathToFileURL(join(dir, "md.mjs")).href);
rmSync(dir, { recursive: true, force: true });

let pass = 0, fail = 0;
const t = (name, cond, extra) => { if (cond) { pass++; console.log(`  ✅ ${name}`); } else { fail++; console.log(`  ❌ ${name}` + (extra === undefined ? "" : "  " + JSON.stringify(extra).slice(0, 400))); } };
const src = (f) => readFileSync(join(ROOT, f), "utf8");

console.log("smoke-mentor-day — the Daily Mentor's day: done, before, scale steps, the seven states, one route\n");

// a fixed local clock (local date parts, so every check holds in any time zone)
const at = (y, mo, d, h = 12, mi = 0, s = 0) => new Date(y, mo - 1, d, h, mi, s).getTime();
const NOW = at(2026, 12, 12, 15, 0);
const MIN = 60000, DAY = 86400000;
const dkey = (ms) => { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const row = (k, id, ok, miss, t, skill = null) => { const e = { t, d: dkey(t), k, id, ok, miss, sec: 60 }; if (skill) e.skill = skill; return e; };
const labelOf = (e) => e.k === "ear" ? "Ear gym · " + e.id : e.k + ":" + e.id;   // the shape actTopicLabel gives the ear gym
const signal = (log, extra = {}) => M.learnerSignal({ now: NOW, log, struggles: [], labelOf, ...extra });
const view = (o) => M.mentorView({ now: NOW, stored: null, act: null, skipped: false, scaleMap: {}, scaleLast: null, log: [], labelOf, ...o });
// verify-mentor-card's fixture: five ear-gym chord rounds, 6 right 4 wrong each, the newest at the moment it was seeded
const fiveRows = (t0) => [0, 1, 2, 3, 4].map((i) => row("ear", "chord", 6, 4, t0 - i * MIN));

/* ── 1. Done only from rows after the baseline ── */
console.log("1. what finishes a mission");
{
  const log = fiveRows(NOW - 1000);
  const act = signal(log).nextAction;
  t("the five-row fixture makes a topic decision carrying entryK / entryId (ear, chord)", act && act.kind === "topic" && act.entryK === "ear" && act.entryId === "chord", act);
  const v = view({ act, log });
  t("shown now: state mission, and a NEW baseline is to be written (t = now, n0 = 50, miss0 = 20)",
    v.state === "mission" && v.write && v.write.t === NOW && v.write.k === "ear" && v.write.eid === "chord" && v.write.n0 === 50 && v.write.miss0 === 20 && v.write.kind === "topic", v.write);
  t("rows stamped before the baseline never finish it (the fixture stays a mission: 0 tries counted)", v.progress.done === false && v.progress.n === 0);
  const base = v.write;
  const again = view({ act, log, stored: base });
  t("the same live decision keeps the stored baseline (nothing written again)", again.state === "mission" && again.write === null && again.mission.t === NOW);
  const eqT = M.missionProgress(base, [row("ear", "chord", 9, 1, NOW)], labelOf);
  t("a row stamped AT the baseline instant is not after it", eqT.n === 0 && !eqT.done);
  const three = M.missionProgress(base, [row("ear", "chord", 2, 1, NOW + MIN)], labelOf);
  t("3 graded tries after the baseline: not done yet (TOPIC_MIN_N is 4)", three.n === 3 && !three.done, three);
  const four = M.missionProgress(base, [row("ear", "chord", 2, 1, NOW + MIN), row("ear", "chord", 1, 0, NOW + 2 * MIN)], labelOf);
  t("4 graded tries of the same k|id after the baseline: done, 3 of 4 right", four.done && four.n === 4 && four.ok === 3, four);
  const tagged = M.missionProgress(base, [row("ear", "chord", 5, 0, NOW + MIN, "rhythm"), row("ear", "chord", 5, 0, NOW + MIN, "dynamics")], labelOf);
  t("rows tagged rhythm or dynamics are not graded tries of the topic (rankTopics leaves them out of its count too)", !tagged.done && tagged.n === 0, tagged);
  const tech = M.missionProgress(base, [row("ear", "chord", 3, 1, NOW + MIN, "technique")], labelOf);
  t("technique-tagged rows of the same k|id ARE graded tries (rankTopics counts them): 4 tries finish it", tech.done && tech.n === 4 && tech.ok === 3, tech);
  // the Camera hand coach (use-camera-coach.ts): logActivity("drill", "hand_coach", ok, 10 - ok, 0, "technique") for every round
  const hc = Array.from({ length: 3 }, (_, i) => row("drill", "hand_coach", 4, 6, NOW - (i + 1) * MIN, "technique"));
  const hcAct = signal(hc).nextAction;
  t("(fixture) 30 hand-coach tries make the real learnerSignal decision a topic on drill|hand_coach", hcAct && hcAct.kind === "topic" && hcAct.entryK === "drill" && hcAct.entryId === "hand_coach", hcAct && { id: hcAct.id, k: hcAct.entryK, e: hcAct.entryId });
  const hcBase = view({ act: hcAct, log: hc }).write;
  const hcMore = [...hc, row("drill", "hand_coach", 7, 3, NOW + MIN, "technique")];
  const hcView = view({ act: signal(hcMore, { now: NOW + 2 * MIN }).nextAction, log: hcMore, stored: hcBase, now: NOW + 2 * MIN });
  t("…and one more hand-coach round after it was shown finishes that mission: Done, 7 of 10 (it never could: every row has a skill tag)", hcView.state === "done" && hcView.progress.n === 10 && hcView.progress.ok === 7, { state: hcView.state, p: hcView.progress });
  const other = M.missionProgress(base, [row("ear", "int", 9, 1, NOW + MIN), row("game", "chord", 9, 1, NOW + MIN), row("read", "chord", 9, 1, NOW + MIN)], labelOf);
  t("rows of another topic (another id, another kind with the same id) do not", !other.done && other.n === 0, other);
  const zero = M.missionProgress(base, [row("ear", "chord", 0, 0, NOW + MIN), row("ear", "chord", 0, 0, NOW + 2 * MIN), row("ear", "chord", 0, 0, NOW + 3 * MIN), row("ear", "chord", 0, 0, NOW + 4 * MIN)], labelOf);
  t("rows with nothing graded (0 right, 0 wrong) do not count", !zero.done && zero.n === 0);
  const junk = M.missionProgress(base, [null, "x", 5, { t: NOW + MIN }, { t: NOW + MIN, k: "ear", id: "chord", ok: "4" }], labelOf);
  t("junk rows are ignored, never a crash", !junk.done && junk.n === 0);
  // a struggle, by its label
  const st = M.missionFromDecision({ id: "struggle:Ear gym · chord", kind: "topic", label: "Ear gym · chord", stepText: "Ear gym · chord", feature: "pathway", evidence: [{ kind: "struggle", acc: 40, count: 3 }] }, NOW);
  t("a struggle decision becomes kind struggle, no k|id, no n0", st.kind === "struggle" && st.k === null && st.eid === null && st.n0 === null);
  const stDone = M.missionProgress(st, [row("ear", "chord", 3, 1, NOW + MIN)], labelOf);
  const stNot = M.missionProgress(st, [row("ear", "int", 3, 1, NOW + MIN), row("ear", "chord", 3, 1, NOW - MIN)], labelOf);
  t("a struggle is done by 4 tries whose label is the struggle's label, logged after the baseline", stDone.done && stDone.n === 4 && !stNot.done && stNot.n === 0);
  // a skill, at 8
  const sk = M.missionFromDecision({ id: "skill:ear_training", kind: "skill", skill: "ear_training", label: "ear_training", stepText: null, feature: "ear_training", evidence: [{ kind: "skill", skill: "ear_training", score: 33, n: 12 }] }, NOW);
  t("a skill decision keeps its tries as n0 and never works its misses back from the score (miss0 null)", sk.kind === "skill" && sk.label === "ear_training" && sk.n0 === 12 && sk.miss0 === null);
  const sk7 = M.missionProgress(sk, [row("ear", "int", 5, 2, NOW + MIN)], labelOf);
  const sk8 = M.missionProgress(sk, [row("ear", "int", 5, 2, NOW + MIN), row("ear", "chord", 1, 0, NOW + MIN)], labelOf);
  const skOther = M.missionProgress(sk, [row("read", "x", 9, 9, NOW + MIN)], labelOf);
  t("a skill is done at 8 tries that read that skill (7 is not), other skills do not count", !sk7.done && sk7.n === 7 && sk8.done && sk8.n === 8 && !skOther.done && skOther.n === 0, [sk7, sk8]);
}

/* ── 2. Before ── */
console.log("\n2. \"Before: {ok0} of {n0}\"");
{
  const mk = (k, n0, miss0) => ({ d: dkey(NOW), id: "topic:x", kind: "topic", k, eid: "x", label: "x", n0, miss0, cell: null, t: NOW, doneAt: null });
  const rows8 = [row("game", "x", 6, 2, NOW + MIN)], rows7 = [row("game", "x", 5, 2, NOW + MIN)];
  const b = M.missionProgress(mk("game", 8, 3), rows8, labelOf);
  t("n0 = 8 and n = 8: Before is the baseline's own numbers (5 of 8)", b.before && b.before.ok === 5 && b.before.n === 8, b);
  t("n0 = 7: no Before", M.missionProgress(mk("game", 7, 3), rows8, labelOf).before === null);
  t("n = 7: no Before", M.missionProgress(mk("game", 20, 3), rows7, labelOf).before === null);
  t("a drill: never a Before (the hand and the lights may differ)", M.missionProgress(mk("drill", 30, 3), [row("drill", "x", 7, 1, NOW + MIN)], labelOf).before === null);
  t("no miss0 (a skill): no Before", M.missionProgress(mk("game", 30, null), rows8, labelOf).before === null);
}

/* ── 3. scale steps ── */
console.log("\n3. a scale check and a path step");
{
  const C_R = { typeId: "major", keyId: "C", hand: "right" };
  const check = M.missionFromStep({ ...C_R, kind: "check", guide: "off", level: 2, gapDays: 2 }, NOW);
  const path = M.missionFromStep({ typeId: "major", keyId: "G", hand: "right", kind: "new", guide: "full", level: 0, gapDays: 0 }, NOW);
  t("ids: check:major/C:r and path:major/G:r", check.id === "check:major/C:r" && check.kind === "check" && path.id === "path:major/G:r" && path.kind === "path");
  const last = (o) => ({ ...C_R, id: "major/C", guide: "off", accuracy: 93, firstTry: 14, total: 15, event: "kept", level: 3, gapDays: 2, t: NOW + MIN, ...o });
  const ok = M.missionProgress(check, [], labelOf, last());
  t("a check: a ScaleLast of the same scale and hand, lights off, after the baseline → done, 14 of 15", ok.done && ok.ok === 14 && ok.n === 15 && ok.last && ok.last.event === "kept", ok);
  t("…not with the lights on", !M.missionProgress(check, [], labelOf, last({ guide: "full" })).done);
  t("…not before the baseline (or at it)", !M.missionProgress(check, [], labelOf, last({ t: NOW - MIN })).done && !M.missionProgress(check, [], labelOf, last({ t: NOW })).done);
  t("…not the other hand, another key or another type", !M.missionProgress(check, [], labelOf, last({ hand: "left" })).done && !M.missionProgress(check, [], labelOf, last({ keyId: "G" })).done && !M.missionProgress(check, [], labelOf, last({ typeId: "natural_minor" })).done);
  t("…and never by the act log (a check reads the scale round only)", !M.missionProgress(check, [row("drill", "scale", 15, 0, NOW + MIN)], labelOf, null).done);
  const G = (o) => last({ keyId: "G", event: "lit", level: 1, guide: "full", ...o });
  t("a path step: the same scale and hand with the lights → done", M.missionProgress(path, [], labelOf, G()).done);
  t("a path step: …or lights off → done", M.missionProgress(path, [], labelOf, G({ guide: "off" })).done);
  t("a path step: not another key, not before the baseline", !M.missionProgress(path, [], labelOf, last({ guide: "full" })).done && !M.missionProgress(path, [], labelOf, G({ t: NOW - 1 })).done);

  // another scale played since: the marks map (the REAL recordScaleRound writes it) still knows a pass
  const today = M.scaleDay(NOW);
  const play = (map, cell, guide, accuracy, now) => M.recordScaleRound(map, { ...cell, guide, accuracy, now });
  const G_R = { typeId: "major", keyId: "G", hand: "right" };
  const map0 = { "major/C": { r: { lit: 90, mem: 93, ld: today - 2 } } };
  const shown = M.mentorView({ now: NOW, stored: null, act: null, skipped: false, scaleMap: map0, scaleLast: null, log: [], labelOf });
  t("(fixture) Keep it: check major/C right, 2 days, and its baseline keeps the cell's state (s0: level 2, ld two days ago, kept 0)", shown.state === "keep" && shown.write && shown.write.id === "check:major/C:r" && shown.write.s0 && shown.write.s0.level === 2 && shown.write.s0.ld === today - 2 && shown.write.s0.kept === 0, shown.write);
  const passC = play(map0, C_R, "off", 93, NOW + 2 * MIN);
  t("(fixture) the C check passes lights off: event kept after 2 days", passC.event === "kept" && passC.gapDays === 2, passC);
  const roundG = play(passC.map, G_R, "full", 88, NOW + 8 * MIN);
  const lastG = { ...G_R, id: "major/G", guide: "full", accuracy: 88, firstTry: 12, total: 15, event: roundG.event, level: roundG.level, gapDays: 0, t: NOW + 8 * MIN };
  const back = M.mentorView({ now: NOW + 9 * MIN, stored: shown.write, act: null, skipped: false, scaleMap: roundG.map, scaleLast: lastG, log: [], labelOf });
  t("check C → C passes → 'Next scale: G' with the lights → back to the Mentor: Done for today (it used to offer G as a new step)", back.state === "done" && back.mission.id === "check:major/C:r" && back.justDone && back.write && back.write.doneAt === NOW + 9 * MIN, { state: back.state, id: back.mission && back.mission.id });
  t("…with no invented count (no round, n 0) and the gap the map recorded: Still there after 2 days", back.progress.last === null && back.progress.n === 0 && back.progress.keptDays === 2 && back.write.res && back.write.res.keptDays === 2 && !back.write.res.guide, { p: back.progress, res: back.write && back.write.res });
  const later = M.mentorView({ now: NOW + 30 * MIN, stored: back.write, act: null, skipped: false, scaleMap: roundG.map, scaleLast: lastG, log: [], labelOf });
  t("…and it stays: the stored finish says the same later (no 0 of 0 round is made up from it)", later.state === "done" && later.progress.last === null && later.progress.keptDays === 2, later.progress);
  const failC = play(map0, C_R, "off", 70, NOW + 2 * MIN);
  const afterFail = M.mentorView({ now: NOW + 9 * MIN, stored: shown.write, act: null, skipped: false, scaleMap: play(failC.map, G_R, "full", 88, NOW + 8 * MIN).map, scaleLast: lastG, log: [], labelOf });
  t("a FAILED check (it writes nothing) then G: not done, the card offers the same check with the same baseline", afterFail.state === "keep" && afterFail.mission.id === "check:major/C:r" && afterFail.write === null && afterFail.mission.t === NOW, { state: afterFail.state, w: afterFail.write });
  const noS0 = { ...shown.write }; delete noS0.s0;
  t("a baseline without s0 (written before this rule) finishes only by its own round, as before", !M.missionProgress(noS0, [], labelOf, lastG, roundG.map).done);
  const yesterdayPass = { "major/C": { r: { lit: 90, mem: 93, ld: today - 1, kept: 1 } } };
  t("a check whose day moved to a day BEFORE the mission's day (a stale sync) is not done", !M.missionProgress(shown.write, [], labelOf, lastG, yesterdayPass).done);
  // a path step: G new → G with the lights (🔦) → D → back
  const pmap = { "major/C": { r: { lit: 90, mem: 93, ld: today } } };
  const pshown = M.mentorView({ now: NOW, stored: null, act: null, skipped: false, scaleMap: pmap, scaleLast: null, log: [], labelOf });
  const gLit = play(pmap, G_R, "full", 88, NOW + 2 * MIN);
  const dRound = play(gLit.map, { typeId: "major", keyId: "D", hand: "right" }, "full", 60, NOW + 6 * MIN);
  const lastD = { typeId: "major", keyId: "D", hand: "right", id: "major/D", guide: "full", accuracy: 60, firstTry: 8, total: 15, event: "none", level: 0, gapDays: 0, t: NOW + 6 * MIN };
  const pback = M.mentorView({ now: NOW + 7 * MIN, stored: pshown.write, act: null, skipped: false, scaleMap: dRound.map, scaleLast: lastD, log: [], labelOf });
  t("path G (new) → G passes with the lights → D → back: Done (its mark rose from 0), no invented count", pshown.write && pshown.write.id === "path:major/G:r" && !!pshown.write.s0 && pshown.write.s0.level === 0 && pback.state === "done" && pback.mission.id === "path:major/G:r" && pback.progress.n === 0 && pback.progress.last === null && pback.progress.keptDays === 0, { state: pback.state, p: pback.progress });
  const gUnder = play(pmap, G_R, "full", 60, NOW + 2 * MIN);
  t("…a G round under 75% (no mark) then D: not done by the map", !M.missionProgress(pshown.write, [], labelOf, lastD, play(gUnder.map, { typeId: "major", keyId: "D", hand: "right" }, "full", 60, NOW + 6 * MIN).map).done);
}

/* ── 4. the day ── */
console.log("\n4. the day: done stays, another day is ignored, a changed decision replaces the baseline");
{
  const log = fiveRows(NOW - 10 * MIN);
  const act = signal(log).nextAction;
  const base = view({ act, log }).write;
  const doneRec = { ...base, t: NOW - 5 * MIN, doneAt: NOW - MIN };
  const otherLog = [...log, ...Array.from({ length: 6 }, (_, i) => row("game", "ode", 1, 9, NOW - 2 * MIN))];
  const otherAct = signal(otherLog).nextAction;
  t("(fixture) another topic now leads the live decision", otherAct && otherAct.id !== act.id, [act && act.id, otherAct && otherAct.id]);
  const d1 = view({ act: otherAct, log: otherLog, stored: doneRec });
  t("doneAt set today → state done whatever the live decision is, nothing written", d1.state === "done" && d1.mission.id === act.id && d1.write === null, d1.state);
  t("…even with no live decision, and even when Skip today was tapped", view({ act: null, log, stored: doneRec }).state === "done" && view({ act, log, stored: doneRec, skipped: true }).state === "done");
  const tomorrow = view({ act: otherAct, log: otherLog, stored: doneRec, now: NOW + DAY });
  t("a record of another day is ignored: tomorrow the live decision is a fresh mission with a fresh baseline", tomorrow.state === "mission" && tomorrow.write && tomorrow.write.id === otherAct.id && tomorrow.write.d === dkey(NOW + DAY));
  const unfinished = { ...base, t: NOW - 5 * MIN };
  const replaced = view({ act: otherAct, log: otherLog, stored: unfinished });
  t("a changed live decision id replaces an unfinished baseline (the card shows the live decision)", replaced.state === "mission" && replaced.write && replaced.write.id === otherAct.id && replaced.write.t === NOW && replaced.mission.id === otherAct.id);
  // finishing: two later rows, 10 tries, 8 right (verify-mentor-card's "done" section)
  const later = [...log, row("ear", "chord", 4, 1, NOW - 4 * MIN), row("ear", "chord", 4, 1, NOW - 3 * MIN)];
  const fin = view({ act: signal(later).nextAction, log: later, stored: unfinished });
  t("rows after the baseline finish it: state done, 8 of 10, and doneAt is written now (justDone)", fin.state === "done" && fin.progress.ok === 8 && fin.progress.n === 10 && fin.justDone && fin.write && fin.write.doneAt === NOW && fin.write.t === unfinished.t, fin.progress);
  t("…the unfinished baseline is checked BEFORE it could be replaced (a new live decision cannot hide a finished mission)",
    view({ act: otherAct, log: [...otherLog, row("ear", "chord", 4, 1, NOW - 4 * MIN)], stored: unfinished }).state === "done");
  t("…and doneAt carries the numbers it was finished with (res: 8 of 10, Before 30 of 50)", fin.write && fin.write.res && fin.write.res.ok === 8 && fin.write.res.n === 10 && fin.write.res.before && fin.write.res.before.n === 50, fin.write && fin.write.res);
  const kept = view({ act: null, log: [], stored: fin.write });
  t("a finished day whose rows are gone from the (capped) log still says what it was finished with", kept.state === "done" && kept.progress.ok === 8 && kept.progress.n === 10 && kept.progress.before && kept.progress.before.ok === 30);
  const C_R = { typeId: "major", keyId: "C", hand: "right" };
  const chk = M.missionFromStep({ ...C_R, kind: "check", guide: "off", level: 2, gapDays: 2 }, NOW - 5 * MIN);
  const lastC = { ...C_R, id: "major/C", guide: "off", accuracy: 93, firstTry: 13, total: 15, event: "kept", level: 3, gapDays: 2, t: NOW - MIN };
  const chkDone = view({ stored: chk, scaleLast: lastC }).write;
  const afterG = view({ stored: chkDone, scaleLast: { ...lastC, keyId: "G", event: "lit", t: NOW } });
  t("a finished scale check keeps its round (13 of 15, lights off, kept after 2 days) after another scale is played", afterG.state === "done" && afterG.progress.ok === 13 && afterG.progress.n === 15 && afterG.progress.last && afterG.progress.last.guide === "off" && afterG.progress.last.event === "kept" && afterG.progress.last.gapDays === 2 && afterG.progress.last.keyId === "C", afterG.progress);
  const slip = view({ stored: chkDone, scaleLast: { ...lastC, firstTry: 7, accuracy: 60, event: "none", level: 3, gapDays: 0, t: NOW + MIN } });
  t("…and after a later SLIP of the same scale and hand (7 of 15): still the round that finished it, 13 of 15 and the ☀️ gap", slip.state === "done" && slip.progress.ok === 13 && slip.progress.n === 15 && slip.progress.last && slip.progress.last.event === "kept" && slip.progress.last.gapDays === 2, slip.progress);
  const topicLater = view({ act: null, log: [...later, row("ear", "chord", 5, 0, NOW - MIN)], stored: fin.write });
  t("…while a topic keeps counting today's tries live (8 of 10 → 13 of 15)", topicLater.state === "done" && topicLater.progress.ok === 13 && topicLater.progress.n === 15, topicLater.progress);
  const sk = view({ act, log, skipped: true });
  t("skipped (not done): state skipped and no baseline is written", sk.state === "skipped" && sk.write === null);
  t("a stored record of junk is ignored", view({ act, log, stored: { d: dkey(NOW), id: 5 } }).state === "mission" && view({ act, log, stored: "x" }).state === "mission");
}

/* ── 5. the seven states and the card's own scale fallbacks ── */
console.log("\n5. the states, in order; Keep it and Next on your path never reach the decision unit");
{
  const today = M.scaleDay(NOW);
  const clean = Array.from({ length: 6 }, (_, i) => row("game", "twinkle", 10, 0, NOW - (i + 1) * 3 * MIN));   // a graded log with no miss
  const keepMap = { "major/C": { r: { mem: 93, ld: today - 2 } } };
  const pathMap = { "major/C": { r: { mem: 93, ld: today } } };
  t("(fixture) the clean log gives learnerSignal nextAction null", signal(clean).nextAction === null);
  const keep = view({ log: clean, scaleMap: keepMap });
  t("keep: no decision and scaleDue has major/C right hand, 2 days since the lights-off pass", keep.state === "keep" && keep.step && keep.step.kind === "check" && keep.step.keyId === "C" && keep.step.hand === "right" && keep.step.gapDays === 2 && keep.write && keep.write.id === "check:major/C:r", keep.step);
  t("…for the keep fixture the pure learnerSignal still returns nextAction null (nothing new reaches the pop-up or the chat)", signal(clean, { now: NOW }).nextAction === null);
  const path = view({ log: clean, scaleMap: pathMap });
  t("path: no decision, no check, a mark held → G Major right hand, kind new", path.state === "path" && path.step && path.step.keyId === "G" && path.step.kind === "new" && path.step.guide === "full" && path.write && path.write.id === "path:major/G:r", path.step);
  t("…and for the path fixture learnerSignal returns nextAction null too", signal(clean).nextAction === null);
  const contin = view({ log: clean, scaleMap: { ...pathMap, "major/G": { r: { lit: 80 } } } });
  t("path: a scale with 🔦 only is the continue step, lights off", contin.state === "path" && contin.step.keyId === "G" && contin.step.kind === "continue" && contin.step.guide === "off");
  t("no mark held: no path step (the little-data card, exactly as before)", view({ log: clean, scaleMap: {} }).state === "little");
  t("a held 🔦 that is not 🌙 on the first step: path C continue", view({ log: clean, scaleMap: { "major/C": { r: { lit: 80 } } } }).step.keyId === "C");
  t("empty log, no marks → new", view({ log: [], scaleMap: {} }).state === "new");
  const act = signal(fiveRows(NOW - MIN)).nextAction;
  t("a live decision beats a ready check (the loop's answer first)", view({ act, log: fiveRows(NOW - MIN), scaleMap: keepMap }).state === "mission");
  t("skip beats a ready check", view({ log: clean, scaleMap: keepMap, skipped: true }).state === "skipped");
  t("a check beats the path", view({ log: clean, scaleMap: { ...keepMap, "major/G": { r: { lit: 80 } } } }).state === "keep");
  t("the whole path at 🌙 and nothing due: no path card", view({ log: clean, scaleMap: Object.fromEntries(["C", "G", "D", "A", "E"].map((k) => ["major/" + k, { r: { mem: 90, ld: today }, l: { mem: 90, ld: today } }])) }).state === "little");
}

/* ── 6. one route, one input helper, the sync key, the store ── */
console.log("\n6. one route for a decision, one helper for the inputs, the store");
{
  const topic = { id: "topic:Ear gym · chord", kind: "topic", stepText: "Ear gym · chord", feature: "ear_training", tab: "chord" };
  const g = M.decisionGo(topic);
  t("decisionGo: a topic goes through its step text with its own tab, 'the Pathway' means the next lesson", g.step === "Ear gym · chord" && g.feature === "ear_training" && g.tab === "chord" && g.nextLesson === true);
  const s = M.decisionGo({ id: "skill:ear_training", kind: "skill", stepText: null, feature: "ear_training", tab: undefined });
  t("decisionGo: a skill has no step text and goes to its page", s.step === null && s.feature === "ear_training" && s.tab === undefined);
  t("decisionGo: junk is never a crash (the Pathway)", M.decisionGo(null).feature === "pathway" && M.decisionGo(null).step === null);
  const app = src("App.tsx"), chat = src("use-chat.ts"), card = src("MentorCard.tsx");
  const atip = (app.match(/function atipGo\(tip\) \{[\s\S]*?\n  \}/) || [""])[0];
  t("App.tsx atipGo takes the decision's route from decisionGo (the Mentor card's route)", /const g = decisionGo\(d\)/.test(atip) && /goToCoachStep\(viaStep \? step : g\.step, g\.feature, \{ words: agrees \? step : null, tab: g\.tab, nextLesson: g\.nextLesson \}\)/.test(atip) && /handleCoachNavigate\(g\.feature, g\.tab\)/.test(atip));
  t("MentorCard.tsx's mission button takes the same route", /const g = decisionGo\(act\)/.test(card) && /onGoStep\(g\.step, g\.feature, \{ tab: g\.tab, nextLesson: g\.nextLesson \}\)/.test(card) && /onNavigate\(g\.feature, g\.tab\)/.test(card));
  const myStart = (app.match(/const MyClassPage = memo\(function MyClassPage[\s\S]*?\n  const start = \(\) => \{[^\n]*\n/) || [""])[0].split("\n").filter((l) => /const start = /.test(l))[0] || "";
  t("…and My Class's Play button (the home card) takes it too: the three buttons of one decision go to one place", /const g = decisionGo\(act\)/.test(myStart) && /onGoStep\(g\.step, g\.feature, \{ tab: g\.tab, nextLesson: g\.nextLesson \}\)/.test(myStart) && /onNavigate\(g\.feature, g\.tab\)/.test(myStart) && !/act\.stepText/.test(myStart), myStart.trim().slice(0, 160));
  t("the lists and the AI report prompt no longer claim a miss-rate order (they follow rankTopics)", !/Spots to polish \(miss rate\)/.test(app) && !/Weakest topics by miss rate/.test(app) && /Weakest topics \(in the order the mentor picks from/.test(app));
  const calls = [...app.split("\n"), ...chat.split("\n")].filter((l) => /learnerSignal\(/.test(l) && !/^\s*(\/\/|\/\*|\*)/.test(l) && !/learnerSignal\(\)/.test(l.replace(/learnerSignal\(\{\}\)/g, "")));
  const real = calls.filter((l) => /learnerSignal\((?!\{\})/.test(l));
  t("the four learnerSignal call sites (My Class, the Mentor card, the pop-up, the chat) all pass signalInputs(lang)", real.length === 4 && real.every((l) => /learnerSignal\(signalInputs\(lang\)\)/.test(l)), real.map((l) => l.trim().slice(0, 90)));
  t("signalInputs returns the three inputs and nothing more", /export function signalInputs\(lang\) \{\s*return \{ log: readActLog\(\), struggles: \(readMemory\(\) \|\| \{\}\)\.struggles \|\| \[\], labelOf: e => actTopicLabel\(e, lang\) \};\s*\}/.test(app));
  t("mentor-day.ts and MentorCard.tsx never read tg_memory.mastered", !/mastered/.test(src("mentor-day.ts").replace(/\/\*[\s\S]*?\*\//g, "")) && !/mastered/.test(card.replace(/\/\*[\s\S]*?\*\//g, "")));
  t("MentorCard.tsx calls no model (no piano-chat / piano-tts / fetchChatCompletion / streamChatCompletion)", !/piano-chat|piano-tts|ChatCompletion|callClaude|cloudTTS/i.test(card.replace(/\/\*[\s\S]*?\*\//g, "")));

  // the store, with an in-memory localStorage
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const rec = view({ act: signal(fiveRows(NOW - MIN)).nextAction, log: fiveRows(NOW - MIN) }).write;
  t("saveMentorDay writes tg_mentor_day and readMentorDay reads it back", M.saveMentorDay(rec) === true && JSON.stringify(M.readMentorDay()) === JSON.stringify(rec) && mem.has("tg_mentor_day"));
  t("saveMentorDay refuses a record it could not use later", M.saveMentorDay({ id: "x" }) === false && JSON.stringify(M.readMentorDay()) === JSON.stringify(rec));
  mem.set("tg_mentor_day", "{broken");
  t("a broken stored value reads as null, never a throw", M.readMentorDay() === null);
  M.skipToday();
  t("Skip today writes tg_coach_skip_day = today's toDateString() (the value My Class reads)", mem.get("tg_coach_skip_day") === new Date().toDateString() && M.skippedToday() === true);
  M.unskipToday();
  t("Show today's focus again un-skips: a value that is not today's date (\"shown <date>\"), so this card and My Class read 'not skipped'", mem.get("tg_coach_skip_day") === "shown " + new Date().toDateString() && M.skippedToday() === false && mem.get("tg_coach_skip_day") !== new Date().toDateString());
  t("My Class still reads the skip as 'the value is today's toDateString()' (so 'shown <date>' is not skipped there either)", /localStorage\.getItem\(COACH_SKIP_KEY\) === new Date\(\)\.toDateString\(\)/.test(app));
  M.skipToday();
  t("…and Skip today after it skips again", M.skippedToday() === true);
  globalThis.localStorage = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); }, removeItem: () => { throw new Error("denied"); } };
  let threw = false;
  try { M.readMentorDay(); M.saveMentorDay(rec); M.skipToday(); M.unskipToday(); M.skippedToday(); } catch (e) { threw = true; }
  t("storage refused: no throw anywhere in the store", !threw);
  delete globalThis.localStorage;

  // the REAL cloud-sync.ts registry
  const clock = makeClock("2026-12-12T10:00:00"), server = makeServer(clock);
  const R = await makeDevice("R", server, clock);
  const { classify, SYNC_REGISTRY } = R.mod;
  t("tg_mentor_day is synced with \"lww\" (cloud-sync.ts)", classify("tg_mentor_day") === "synced" && SYNC_REGISTRY.STRATEGY.tg_mentor_day === "lww");

  // a signed-in member on two devices, through the REAL cloud-sync.ts: skip, sync, un-skip, sync, the next pulls
  const signIn = async (dev, uid) => { dev.signIn(uid); for (let i = 0; i < 30; i++) await new Promise((r) => setImmediate(r)); await dev.sync(); };
  const A = await makeDevice("A", server, clock), B = await makeDevice("B", server, clock);
  await signIn(A, "m1"); await signIn(B, "m1");
  const on = (dev) => { globalThis.localStorage = dev.ls; };
  on(A); M.skipToday(); await A.tick(); await A.sync(); await B.sync();
  on(B); const bSkipped = M.skippedToday();
  t("(sync) Skip today on device A reaches device B", bSkipped === true, B.get("tg_coach_skip_day"));
  clock.tick(60000);
  on(A); M.unskipToday(); await A.tick(); await A.sync();
  on(A); const aRight = M.skippedToday();
  clock.tick(25000); await A.tick(); await A.sync(); clock.tick(25000); await A.tick(); await A.sync();
  on(A); const aLater = M.skippedToday();
  await B.sync(); await B.tick(); await B.sync();
  on(B); const bLater = M.skippedToday();
  t("(sync) Show today's focus again holds on A after the next pulls (the removal used to be undone by the cloud copy within ~20 s)", aRight === false && aLater === false, A.get("tg_coach_skip_day"));
  t("(sync) …and reaches device B: B is un-skipped too", bLater === false && B.get("tg_coach_skip_day") === "shown " + new Date().toDateString(), B.get("tg_coach_skip_day"));
  delete globalThis.localStorage;
}

console.log(`\n${pass} passed · ${fail} failed`);
process.exit(fail ? 1 : 0);
