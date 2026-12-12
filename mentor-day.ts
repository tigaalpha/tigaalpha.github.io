/* ── mentor-day.ts — the Daily Mentor's day (round 2, spec §3) ──
   The Daily Mentor is ONE card with ONE button. This file decides which of its seven states the card is in, and when
   today's mission counts as done. Everything below the store marker is PURE (no localStorage, no network, no React), so
   tigamodel/scripts/smoke-mentor-day.mjs pins every rule against this real file; MentorCard.tsx draws the words.

   The states, the first that matches wins:
     done      today's mission was finished AFTER it was shown (tg_mentor_day.doneAt, or the rows logged after its baseline)
     skipped   "Skip today" was tapped (tg_coach_skip_day, the key My Class reads too)
     mission   learnerSignal().nextAction exists: the live decision, the one the Auto Teaching pop-up and the chat get
     keep      no decision, and scaleDue() has an older scale to play again from memory
     path      no decision, no check, at least one scale mark held, and scaleNext() has a step
     little    the activity log is not empty, none of the above
     new       the activity log is empty
   "keep" and "path" are the card's OWN fallbacks for when the loop has no answer: they never become a learnerSignal()
   decision (no new branch there), so they never reach the pop-up or the chat.

   tg_mentor_day (cloud-sync.ts "lww") holds the baseline of the mission the card showed today:
     { d, id, kind, k, eid, label, n0, miss0, cell, t, doneAt }
     d      the learner's local calendar day it belongs to ("2026-12-12"); a record of another day is ignored
     id     the decision id ("topic:Ear gym · chord", "skill:ear_training") or the scale step ("check:major/C:r", "path:major/G:r")
     kind   topic | struggle | skill | check | path
     k, eid the act-log rows a topic is made of (nextAction.entryK / entryId), null otherwise
     label  the topic / struggle label, the skill id, or "major/C" for a scale step
     n0, miss0  the decision's own evidence when it was shown (a topic's tries and misses; a skill's tries, misses null)
     cell   the scale and hand of a scale step, null otherwise
     t      when the mission was first shown today: only rows logged AFTER it can finish it
     doneAt when the card first saw it done; from then on the card says "Done for today" whatever the live decision is
     res    (with doneAt) the numbers it was finished with: { n, ok, before } and, for a scale, { guide, event, gapDays } of the
            round that finished it, or { keptDays } when only the marks map saw it finished (see s0)
     s0     (a scale step) the cell's record in tg_scale_prog when the step was shown: { level, ld, kept }. tg_scale_last holds
            ONE round, so a learner who passes the check and then plays the next scale before coming back would lose the finish;
            the marks map keeps it: a check is done when its lights-off day (ld) moved to the mission's day, a path step when
            its mark rose above level. Without the round's own numbers the card then says only the name (and, for a check,
            "Still there after {ld - ld0} days", which is the gap the map itself recorded), never an invented count.
   Until done the card shows the live decision: a baseline whose id is no longer the live one is replaced, so the card,
   the pop-up and the chat stay one loop.

   Honesty (spec §8): Done comes only from rounds logged after the mission was shown. A topic is done at TOPIC_MIN_N (4)
   graded tries of the same k|id (the rows rankTopics counts for it: a row tagged rhythm or dynamics is not a graded try
   of the topic, a technique-tagged row is), a struggle the same by its label, a skill at SKILL_MIN_N (8) tries that read that skill. A scale
   check is done by a ScaleLast of the same scale and hand played lights off after the baseline; a path step by the same
   scale and hand with or without the lights. "Before: {ok0} of {n0}" needs 8 or more tries on each side and is never
   shown for a drill (the hand and the lights may differ between the two). tg_memory.mastered is never read. */
import { skillsOfActivity, asText, TOPIC_MIN_N, SKILL_MIN_N } from "./learner-signal";
import { scaleDue, scaleNext, scaleCounts, scaleDay, scaleLevel, type ScaleMap, type ScaleLast, type ScaleCell, type ScaleStep } from "./scale-progress";

export const MENTOR_DAY_KEY = "tg_mentor_day";
export const COACH_SKIP_KEY = "tg_coach_skip_day";
/* the notes of one full scale round: every scale type of card 01 (major and the three minors) is 8 notes up and 7 down */
export const SCALE_ROUND_NOTES = 15;
/* "Before: {ok0} of {n0}" needs this many tries on each side */
export const BEFORE_MIN_N = 8;

export type MentorKind = "topic" | "struggle" | "skill" | "check" | "path";
export type MentorState = "done" | "skipped" | "mission" | "keep" | "path" | "little" | "new";
export type MentorMission = {
  d: string; id: string; kind: MentorKind; k: string | null; eid: string | null; label: string;
  n0: number | null; miss0: number | null; cell: ScaleCell | null; t: number; doneAt: number | null;
  s0?: { level: number; ld: number; kept: number };
  res?: { n: number; ok: number; before: { ok: number; n: number } | null; guide?: "full" | "off"; event?: string; gapDays?: number; keptDays?: number };
};
/* keptDays: a check finished by a later-day lights-off pass that only the marks map saw (no round on this device any more):
   the days between the two passes, as the map recorded them; 0 otherwise */
export type MentorProgress = { done: boolean; n: number; ok: number; before: { ok: number; n: number } | null; last: ScaleLast | null; keptDays: number };
export type MentorView = {
  state: MentorState;
  mission: MentorMission | null;     // the baseline in effect (done / mission / keep / path), null otherwise
  progress: MentorProgress;
  write: MentorMission | null;       // what to store now (a new baseline, or the doneAt of a mission that just finished), null = nothing
  justDone: boolean;                 // the mission finished in this view (write carries its doneAt)
  step: ScaleStep | null;            // the scale step of keep / path
};

const KINDS: MentorKind[] = ["topic", "struggle", "skill", "check", "path"];
const isObj = (v: any): boolean => !!v && typeof v === "object" && !Array.isArray(v);
const fin = (v: any): number => (typeof v === "number" && isFinite(v) ? v : 0);
const isNum = (v: any): v is number => typeof v === "number" && isFinite(v);
const whole = (v: any): number => Math.max(0, Math.floor(fin(v)));
const NO_PROGRESS: MentorProgress = { done: false, n: 0, ok: 0, before: null, last: null, keptDays: 0 };
/* one hand's record of one scale in the marks map ({ lit, mem, ld, kept, paid }), or null */
function cellRec(map: any, c: ScaleCell): any {
  const e = isObj(map) ? map[c.typeId + "/" + c.keyId] : null;
  const r = isObj(e) ? e[c.hand === "left" ? "l" : "r"] : null;
  return isObj(r) ? r : null;
}

/* The learner's own calendar day, "2026-12-12" (the device's wall clock, like the skip key and scale-progress.ts's scaleDay) */
export function mentorDayOf(now: number): string {
  const d = new Date(fin(now));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function validCell(c: any): boolean {
  return isObj(c) && typeof c.typeId === "string" && !!c.typeId && typeof c.keyId === "string" && !!c.keyId && (c.hand === "right" || c.hand === "left");
}
/* a stored record this version can use, or null (junk, an older shape, a broken cell) */
export function validMission(v: any): MentorMission | null {
  if (!isObj(v) || typeof v.d !== "string" || typeof v.id !== "string" || !v.id || KINDS.indexOf(v.kind) < 0 || !(fin(v.t) > 0)) return null;
  if ((v.kind === "check" || v.kind === "path") && !validCell(v.cell)) return null;
  if (v.doneAt != null && !(fin(v.doneAt) > 0)) return null;
  return v as MentorMission;
}

/* The baseline of a live decision (learnerSignal().nextAction) shown at `now`, or null when there is no decision. */
export function missionFromDecision(act: any, now: number): MentorMission | null {
  if (!isObj(act) || typeof act.id !== "string" || !act.id) return null;
  const ev = Array.isArray(act.evidence) && isObj(act.evidence[0]) ? act.evidence[0] : {};
  const kind: MentorKind = act.kind === "skill" ? "skill" : /^struggle:/.test(act.id) ? "struggle" : "topic";
  const topic = kind === "topic" && typeof act.entryK === "string" && act.entryId != null;
  return {
    d: mentorDayOf(now), id: act.id, kind,
    k: topic ? act.entryK : null, eid: topic ? String(act.entryId) : null,
    label: kind === "skill" ? asText(act.skill || act.label) : asText(act.label),
    n0: kind !== "struggle" && isNum(ev.n) ? ev.n : null,
    miss0: kind === "topic" && isNum(ev.miss) ? ev.miss : null,   // a skill's misses are never worked back from its score
    cell: null, t: now, doneAt: null,
  };
}

/* The baseline of a scale step the card offers itself (a check from scaleDue, a path step from scaleNext). With the marks map
   it also keeps the cell's state at that moment (s0), so a finish is still seen after another scale was played. */
export function missionFromStep(step: any, now: number, map?: any): MentorMission | null {
  if (!validCell(step)) return null;
  const kind: MentorKind = step.kind === "check" ? "check" : "path";
  const cell: ScaleCell = { typeId: step.typeId, keyId: step.keyId, hand: step.hand };
  const label = cell.typeId + "/" + cell.keyId;
  const m: MentorMission = { d: mentorDayOf(now), id: kind + ":" + label + ":" + (cell.hand === "left" ? "l" : "r"), kind, k: null, eid: null, label, n0: null, miss0: null, cell, t: now, doneAt: null };
  if (isObj(map)) {
    const r = cellRec(map, cell) || {};
    m.s0 = { level: scaleLevel(map, cell), ld: whole(r.ld), kept: whole(r.kept) };
  }
  return m;
}

/* How far today's mission has come, counted ONLY from what was logged after it was shown (mission.t).
   log = the activity log rows ({t, k, id, ok, miss, skill?}); labelOf(row) = the label a struggle is matched by;
   scaleLast = readScaleLast(); scaleMap = readScaleMap() (a scale step whose round is no longer the last one). */
export function missionProgress(mission: any, log: any, labelOf?: any, scaleLast?: any, scaleMap?: any): MentorProgress {
  const m = validMission(mission);
  if (!m) return { ...NO_PROGRESS };
  if (m.kind === "check" || m.kind === "path") {
    const L = scaleLast;
    const same = isObj(L) && validCell(m.cell) && L.typeId === m.cell!.typeId && L.keyId === m.cell!.keyId && L.hand === m.cell!.hand
      && fin(L.t) > m.t && (m.kind === "path" || L.guide === "off");
    if (same) return { done: true, n: Math.max(0, Math.floor(fin(L.total))), ok: Math.max(0, Math.floor(fin(L.firstTry))), before: null, last: L as ScaleLast, keptDays: 0 };
    // the round is not the last one any more (another scale was played since): the marks map still knows. Only a PASS moves
    // it (a failed round writes nothing), so this finds a passed check or a raised mark, never a number it did not record.
    const s0: any = (m as any).s0;
    if (!isObj(s0) || !isObj(scaleMap) || !validCell(m.cell)) return { ...NO_PROGRESS };
    const r = cellRec(scaleMap, m.cell!) || {};
    if (m.kind === "check") {
      const ld = whole(r.ld), ld0 = whole(s0.ld);
      // a lights-off pass on the mission's own day, after the day it was due from
      if (!(ld > ld0 && ld >= scaleDay(m.t))) return { ...NO_PROGRESS };
      return { ...NO_PROGRESS, done: true, keptDays: ld0 > 0 && whole(r.kept) > whole(s0.kept) ? ld - ld0 : 0 };
    }
    return scaleLevel(scaleMap, m.cell!) > whole(s0.level) ? { ...NO_PROGRESS, done: true } : { ...NO_PROGRESS };
  }
  let n = 0, ok = 0;
  for (const r of Array.isArray(log) ? log : []) {
    if (!isObj(r) || !(fin(r.t) > m.t)) continue;
    const tries = fin(r.ok) + fin(r.miss);
    if (!(tries > 0)) continue;
    if (m.kind === "skill") {
      if (skillsOfActivity(r).indexOf(m.label) < 0) continue;
    } else {
      // exactly the rows rankTopics (learn-plan.ts) leaves out of a topic's own count: a rhythm or dynamics reading. A
      // technique-tagged row IS a graded try of its topic there (the Camera hand coach logs every round as one), so it is here.
      if (r.skill === "rhythm" || r.skill === "dynamics") continue;
      if (m.kind === "topic") { if (r.k !== m.k || String(r.id) !== m.eid) continue; }
      else {
        let lab = "";
        try { lab = typeof labelOf === "function" ? asText(labelOf(r)) : ""; } catch (e) { lab = ""; }
        if (!lab || lab !== m.label) continue;
      }
    }
    n += tries; ok += fin(r.ok);
  }
  const need = m.kind === "skill" ? SKILL_MIN_N : TOPIC_MIN_N;
  const before = isNum(m.n0) && isNum(m.miss0) && m.n0 >= BEFORE_MIN_N && n >= BEFORE_MIN_N && m.k !== "drill"
    ? { ok: Math.max(0, m.n0 - m.miss0), n: m.n0 } : null;
  return { done: n >= need, n, ok, before, last: null, keptDays: 0 };
}

/* What the card saw when the mission finished, kept in the record (res): a later round of ANOTHER scale replaces
   tg_scale_last, and the act log is a capped list, so a finished day must not lose the numbers it was finished with. */
function resOf(p: MentorProgress): any {
  const L: any = p.last;
  return { n: p.n, ok: p.ok, before: p.before, ...(L ? { guide: L.guide === "off" ? "off" : "full", event: L.event, gapDays: Math.floor(fin(L.gapDays)) } : {}), ...(p.keptDays > 0 ? { keptDays: p.keptDays } : {}) };
}
function resProgress(rec: any): MentorProgress {
  const r = isObj(rec.res) ? rec.res : null;
  if (!r) return { ...NO_PROGRESS, done: true };
  const isScale = rec.kind === "check" || rec.kind === "path";
  // a round only when one was recorded (a finish the marks map saw has no guide and no count: the card then says the name)
  const last = isScale && validCell(rec.cell) && (r.guide === "off" || r.guide === "full")
    ? ({ ...rec.cell, id: rec.label, guide: r.guide, accuracy: 0, firstTry: Math.floor(fin(r.ok)), total: Math.floor(fin(r.n)), event: typeof r.event === "string" ? r.event : "none", level: 0, gapDays: Math.floor(fin(r.gapDays)), t: fin(rec.doneAt) } as ScaleLast)
    : null;
  const b = isObj(r.before) && isNum(r.before.ok) && isNum(r.before.n) ? { ok: r.before.ok, n: r.before.n } : null;
  return { done: true, n: Math.floor(fin(r.n)), ok: Math.floor(fin(r.ok)), before: b, last, keptDays: isScale && !last ? whole(r.keptDays) : 0 };
}

/* Which state the card is in, and what to store. Pure: the caller reads storage and hands everything in.
   input: { now, stored (tg_mentor_day as read), act (learnerSignal().nextAction), skipped, scaleMap, scaleLast, log, labelOf } */
export function mentorView(input: any = {}): MentorView {
  const inp = isObj(input) ? input : {};
  const now = isNum(inp.now) ? inp.now : 0;
  const log = Array.isArray(inp.log) ? inp.log : [];
  const map: ScaleMap = isObj(inp.scaleMap) ? inp.scaleMap : {};
  const today = mentorDayOf(now);
  const stored = validMission(inp.stored);
  const rec = stored && stored.d === today ? stored : null;
  const out = (state: MentorState, mission: MentorMission | null, progress: MentorProgress, write: MentorMission | null, step: ScaleStep | null = null, justDone = false): MentorView =>
    ({ state, mission, progress, write, justDone, step });

  // 1. done: stays for the day, whatever the live decision is now
  if (rec) {
    const prog = missionProgress(rec, log, inp.labelOf, inp.scaleLast, map);
    // the numbers the card first saw stay with the day (res). A scale step always shows the round that FINISHED it: a later
    // round of the same scale and hand (a slip after the pass) must not replace "13 of 15" or the ☀️ line. A topic, a
    // struggle or a skill keeps counting today's tries live.
    if (rec.doneAt) {
      if ((rec.kind === "check" || rec.kind === "path") && isObj((rec as any).res)) return out("done", rec, resProgress(rec), null);
      return out("done", rec, prog.done ? prog : resProgress(rec), null);
    }
    if (prog.done) { const fin2 = { ...rec, doneAt: now, res: resOf(prog) }; return out("done", fin2, prog, fin2, null, true); }
  }
  // 2. skipped: no baseline is written while the day is skipped
  if (inp.skipped) return out("skipped", null, { ...NO_PROGRESS }, null);
  // 3-5. the live decision, else the card's own scale fallbacks
  let cand: MentorMission | null = null, state: MentorState = "little", step: ScaleStep | null = null;
  if (inp.act) { cand = missionFromDecision(inp.act, now); state = "mission"; }
  if (!cand) {
    const due = scaleDue(map, now);
    if (due) { step = due; cand = missionFromStep(due, now, map); state = "keep"; }
    else if (scaleCounts(map).lit > 0) {
      const nx = scaleNext(map, now);
      if (nx) { step = nx; cand = missionFromStep(nx, now, map); state = "path"; }
    }
  }
  if (cand) {
    // the same mission as the stored baseline keeps its baseline; a changed live decision replaces an unfinished one
    const mission = rec && rec.id === cand.id ? rec : cand;
    return out(state, mission, missionProgress(mission, log, inp.labelOf, inp.scaleLast, map), mission === rec ? null : cand, step);
  }
  // 6-7. nothing to offer: the honest cards
  return out(log.length > 0 ? "little" : "new", null, { ...NO_PROGRESS }, null);
}

/* Where the card's ONE button takes a decision. The Auto Teaching pop-up's button (App.tsx atipGo) goes exactly here for the
   same decision too, so the two can never send the learner to different places: a decision with a step text goes through
   goToCoachStep (a song, a lesson, else its page with its own tab, and "the Pathway" means the next lesson on it); a skill
   goes to its page with its tab. */
export function decisionGo(d: any): { step: string | null; feature: string; tab: string | undefined; nextLesson: boolean } {
  const o = isObj(d) ? d : {};
  return {
    step: typeof o.stepText === "string" && o.stepText ? o.stepText : null,
    feature: typeof o.feature === "string" && o.feature ? o.feature : "pathway",
    tab: typeof o.tab === "string" && o.tab ? o.tab : undefined,
    nextLesson: true,
  };
}

/* ── the small store (NOT pure: localStorage, every failure silent) ── */

/* tg_mentor_day as stored (validated by mentorView), or null */
export function readMentorDay(): any {
  try { const raw = localStorage.getItem(MENTOR_DAY_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
/* true only when the record is really in storage afterwards */
export function saveMentorDay(m: MentorMission): boolean {
  if (!validMission(m)) return false;
  try { const s = JSON.stringify(m); localStorage.setItem(MENTOR_DAY_KEY, s); return localStorage.getItem(MENTOR_DAY_KEY) === s; } catch (e) { return false; }
}
/* "Skip today": the same key and value My Class reads (new Date().toDateString()) */
export function skippedToday(): boolean {
  try { return localStorage.getItem(COACH_SKIP_KEY) === new Date().toDateString(); } catch (e) { return false; }
}
export function skipToday(): void {
  try { localStorage.setItem(COACH_SKIP_KEY, new Date().toDateString()); } catch (e) {}
}
/* "Show today's focus again" un-skips the day (it used to call skipToday() again, so the card stayed skipped).
   It WRITES a value rather than removing the key: tg_coach_skip_day is synced "lww" and is not a key whose deletion travels
   (cloud-sync.ts TOMBSTONE_OK), so a removal was never pushed and the next pull brought the cloud's "skipped" back within
   seconds for every signed-in member. "shown <date>" is a newer value that lww carries to every device, and it is not
   today's toDateString(), so this card and My Class both read it as not skipped. */
export const UNSKIP_PREFIX = "shown ";
export function unskipToday(): void {
  try { localStorage.setItem(COACH_SKIP_KEY, UNSKIP_PREFIX + new Date().toDateString()); } catch (e) {}
}
