// One decision for Home and the Daily Mentor. Never edit the certificate,
// wallet or review clocks just because someone opened a recommendation.
import { day } from "./path-lab";
import { checkResume } from "./lab-coach";

const pct = (n) => Number.isFinite(n) && n >= 0 && n <= 100;
const realRound = (r) =>
  r?.id && !r.game && !r.minor && !r.focus && !r.intro && Number.isFinite(r.at);
const unaided = (r) =>
  r.memory === true && !r.lights && !r.assisted && !r.helped;
const passed = (r) =>
  pct(r.notes) &&
  pct(r.rhythm) &&
  r.notes >= 85 &&
  r.rhythm >= 75 &&
  !(r.spread > 350);
const proven = (r) => passed(r) && unaided(r);
const validRows = (lab, now) =>
  (Array.isArray(lab.rounds) ? lab.rounds : [])
    .filter((r) => realRound(r) && r.at <= now)
    .sort((a, b) => a.at - b.at);

// The most recent attempt owns its review clock. Taking the earlier of
// both clocks would keep a completed review permanently overdue.
export function learningGuide(topics, lab, now = Date.now(), hasTrial = null) {
  const rows = validRows(lab, now);
  const cards = topics.map((topic) => {
    const id = topic.id,
      labRec = lab[id];
    const legacy =
      (topic.lastAt || 0) > (labRec?.at || 0) || (!labRec && pct(topic.last));
    const due = legacy ? topic.due : labRec?.due ?? topic.due;
    const full = rows.filter((r) => r.id === id && !r.songId);
    const last = legacy ? topic.last : labRec?.score;
    const at = legacy ? topic.lastAt : labRec?.at;
    const best = legacy
      ? topic.best
      : Math.max(
          -1,
          ...full.map((r) => r.score).filter(pct),
          pct(last) ? last : -1,
          pct(labRec?.best) ? labRec.best : -1
        );
    const lastFull = full[full.length - 1];
    const songs = rows.filter((r) => r.id === id && r.songId);
    const memory = full.find(
      (r) => proven(r) && (!topic.read || r.theory === true)
    );
    const skill = songs.some((r) => r.transferPass === true && proven(r))
      ? "applied"
      : memory
      ? "recall"
      : full.some((r) => passed(r))
      ? "guided"
      : null;
    const deferred = lab.later?.[id] > now;
    const pending = !!checkResume(lab.resume, id) && lab.resume.at >= (at || 0);
    const trial =
      !topic.read &&
      memory &&
      now >= memory.at + 6 * day &&
      !songs.some((r) => r.transfer && r.at >= memory.at + 6 * day);
    return {
      topic,
      id,
      pending,
      legacy,
      deferred,
      skill,
      at,
      due,
      trial,
      review: Number.isFinite(due) && due <= now,
      played: topic.done || !!labRec?.rank || !!memory,
      last: pct(last) ? last : null,
      best: pct(best) ? best : null,
      issue: !legacy && lastFull?.issue,
      needsHelp:
        pct(last) && (last < 85 || (!legacy && lastFull && !passed(lastFull))),
    };
  });
  const byId = new Map(cards.map((c) => [c.id, c]));
  const trials = new Map();
  function offerTrial(id) {
    if (!trials.has(id)) trials.set(id, Boolean(hasTrial?.(id)));
    return trials.get(id);
  }
  function choose(group = "") {
    const all = group ? cards.filter((c) => c.topic.group === group) : cards;
    const active = all.filter((c) => !c.deferred);
    if (!active.length) return null;
    const due = active.filter((c) => c.review).sort((a, b) => a.due - b.due);
    const weak = active
      .filter((c) => c.needsHelp)
      .sort((a, b) => a.last - b.last);
    const pending = active.find((c) => c.pending);
    const trial =
      !pending && hasTrial && active.find((c) => c.trial && offerTrial(c.id));
    const target =
      pending ||
      trial ||
      due[0] ||
      weak[0] ||
      active.find((c) => !c.played) ||
      [...active].sort((a, b) => (a.at || 0) - (b.at || 0))[0];
    const intro =
      target.id === "scale" &&
      !lab.introDone &&
      !lab["pick-scale"] &&
      !cards.some((c) => c.played || c.at || c.pending) &&
      !rows.length;
    const reason = pending
      ? "resume"
      : trial
      ? "transfer"
      : target.review
      ? "review"
      : target.needsHelp
      ? "repair"
      : intro
      ? "intro"
      : target.played
      ? "recall"
      : "new";
    const view = pending
      ? "resume"
      : trial
      ? "trial"
      : intro
      ? "intro"
      : target.legacy &&
        (target.review || target.needsHelp) &&
        lab["pick-" + target.id]
      ? "lesson"
      : target.topic.read || (target.id === "triad" && !target.played)
      ? "theory"
      : target.played && !target.needsHelp
      ? "memory"
      : "play";
    return { ...target, reason, view };
  }
  return { cards, byId, choose, pick: choose() };
}

export function practiceToday(lab, log, today) {
  const done = new Set<string>();
  for (const row of Array.isArray(log) ? log : []) {
    if (!row || row.k !== "game" || row.skill || !(row.ok > 0) || !today(row.t))
      continue;
    if (/^sc_/.test(row.id)) done.add("play-scales");
    else if (/^pg_(major|minor)_/.test(row.id))
      done.add("play-chords-" + row.id.split("_")[1]);
    else if (row.id && !/^(iv|ch)_/.test(row.id)) done.add("play-songs");
  }
  for (const id of ["play-chords-major", "play-chords-minor"]) {
    if (lab.doors?.[id]?.finished && today(lab.doors[id].finished))
      done.add(id);
  }
  if (
    Array.isArray(lab.rounds) &&
    lab.rounds.some((r) => r?.songId && r.notes > 0 && today(r.at))
  )
    done.add("play-songs");
  return done;
}

// Compare only the same exercise, range, hand, mode, assistance and tempo.
// A slower run or a lit-key pass is useful, but not evidence of a gain.
export function homeInsight(lab, topics, days, now = Date.now()) {
  const start = (Math.floor(now / day) + 1 - days) * day;
  const rows = validRows(lab, now).filter(
    (r) => r.at >= start && pct(r.notes) && topics.some((t) => t.id === r.id)
  );
  if (!rows.length) return null;
  const last = rows[rows.length - 1];
  const prior = rows
    .slice(0, -1)
    .reverse()
    .find(
      (r) =>
        [
          "id",
          "songId",
          "firstBar",
          "endBar",
          "hand",
          "variant",
          "bpm",
          "memory",
          "lights",
          "assisted",
          "source",
          "view",
          "challenge",
          "transfer",
        ].every((k) => r[k] === last[k]) &&
        !!last.hand &&
        !!last.bpm &&
        pct(r.rhythm) &&
        pct(last.rhythm)
    );
  const issue =
    (["notes", "spread", "early", "late"].includes(last.issue)
      ? last.issue
      : null) ||
    (last.spread > 350
      ? "spread"
      : last.notes < 85
      ? "notes"
      : pct(last.rhythm) && last.rhythm < 75
      ? "beat"
      : proven(last)
      ? "apply"
      : "hide");
  const state =
    last.theory === false
      ? "working"
      : last.transferPass === true && proven(last)
      ? "applied"
      : proven(last)
      ? "recall"
      : passed(last)
      ? "guided"
      : "working";
  return {
    last,
    prior,
    issue,
    state,
    topic: topics.find((t) => t.id === last.id),
  };
}
