/* Device-only continuation. Never use a shared fallback while the account is
   loading. One small bookmark per owner, no song content or recorded audio. */
import { barOfBeat, TEMPO_STEPS } from "./play-along-report";
import { slowerDrillTempo } from "./mistake-drill";

type Hand = "left" | "right" | "both";
export type Spot = {
  bar: number;
  note: string;
  isolate: Hand;
  first: number;
  // Ordinals within the bar, not pitch classes: two Cs in the same bar
  // are different opportunities to repeat an error.
  failed: number[];
  count: number;
  signature: string;
};
export type StudioPlay = {
  songId: string;
  hand: Hand;
  tempo: number;
  bar: number;
  at: number;
  status: "paused" | "weak" | "complete";
  scope: "section" | "song";
  acc?: number;
  misses?: number;
  spot?: Spot;
  blind?: boolean;
  waiting?: boolean;
  comparison?: { before: number; after: number; repeat: number };
};

const key = (owner: string) => "studio.play.v1:" + owner;
const hands = ["left", "right", "both"];
const integer = (x: number) => Number.isInteger(x) && x >= 0;
export function readStudioPlay(owner: string): StudioPlay | null {
  if (!owner) return null;
  try {
    const x = JSON.parse(localStorage.getItem(key(owner)) || "null");
    if (
      !x ||
      !Number.isFinite(x.at) ||
      x.at <= 0 ||
      !x.songId ||
      typeof x.songId !== "string" ||
      !["paused", "weak", "complete"].includes(x.status) ||
      !["section", "song"].includes(x.scope) ||
      !integer(x.bar) ||
      !x.bar ||
      !hands.includes(x.hand) ||
      !TEMPO_STEPS.includes(x.tempo)
    )
      return null;
    if (x.acc != null && (!integer(x.acc) || x.acc > 100)) return null;
    if (x.misses != null && !integer(x.misses)) return null;
    const s = x.spot;
    if (x.status === "weak" && !s) return null;
    if (
      s &&
      (!integer(s.bar) ||
        s.bar < 1 ||
        !hands.includes(s.isolate) ||
        !integer(s.count) ||
        typeof s.signature !== "string" ||
        typeof s.note !== "string" ||
        !Array.isArray(s.failed) ||
        !s.failed.length ||
        s.first !== s.failed[0] ||
        !s.failed.every((i) => integer(i) && i < s.count))
    )
      return null;
    return x;
  } catch {
    return null;
  }
}
export function saveStudioPlay(owner: string, entry: Omit<StudioPlay, "at">) {
  if (!owner || !entry.songId) return;
  try {
    localStorage.setItem(
      key(owner),
      JSON.stringify({ ...entry, at: Date.now() })
    );
  } catch {}
}

export const noteBar = (n, meter) =>
  barOfBeat(n.beat, meter.beatsPerBar, meter.pickup);
const signature = (notes) =>
  notes.map((n) => n.beat + "/" + n.hand + "/" + n.note).join(",");
export function spotNotes(spot: Spot, notes, meter) {
  const group = notes.filter((n) => noteBar(n, meter) === spot.bar);
  return group.length === spot.count && signature(group) === spot.signature
    ? group
    : [];
}

// Prefer the report's statistically supported bar, pitch or hand. A plain
// observation ("you missed these notes") is also useful on shorter songs;
// it is not evidence that this hand or pitch is generally weak.
export function selectSpot(report, notes): Spot | null {
  if (
    !report ||
    !report.hit ||
    report.total < 4 ||
    report.miss < 1 ||
    report.mash
  )
    return null;
  const hard = report.hard;
  const weak = report.hand === "both" && report.hands?.weaker;
  const pitch = report.pitch?.[0];
  const candidates = report.bars.filter(
    (c) => c.miss && (!hard || (c.bar >= hard.from && c.bar <= hard.to))
  );
  const byHand = new Set(
    notes
      .filter((n) => !n.skip && !n.hit && n.hand === weak)
      .map((n) => noteBar(n, report))
  );
  const priority = (c) =>
    (byHand.has(c.bar) ? 2 : 0) + (c.bar === pitch?.bar ? 1 : 0);
  candidates.sort(
    (a, b) =>
      priority(b) - priority(a) ||
      b.miss - a.miss ||
      b.rate - a.rate ||
      a.bar - b.bar
  );
  const bar = candidates[0]?.bar;
  if (!bar) return null;
  const group = notes.filter((n) => noteBar(n, report) === bar);
  if (group.some((n) => n.skip)) return null; // partial opening bar
  const failed = group.map((_, i) => i).filter((i) => !group[i].hit);
  if (!failed.length) return null;
  const isolate = byHand.has(bar) ? weak : report.hand;
  const first =
    failed.find(
      (i) =>
        (isolate === "both" || group[i].hand === isolate) &&
        group[i].note === pitch?.note
    ) ??
    failed.find((i) => isolate === "both" || group[i].hand === isolate) ??
    failed[0];
  return {
    bar,
    note: group[first].note,
    isolate,
    first,
    failed: [first, ...failed.filter((i) => i !== first)],
    count: group.length,
    signature: signature(group),
  };
}

export function compareSpot(spot: Spot, notes, meter, tempo, originalTempo) {
  if (tempo !== originalTempo) return null;
  const group = spotNotes(spot, notes, meter);
  if (!group.length || group.some((n) => n.skip)) return null;
  return {
    before: spot.failed.length,
    after: group.filter((n) => !n.hit).length,
    repeat: spot.failed.filter((i) => !group[i].hit).length,
  };
}

export type Recovery = {
  stage: "demo" | "focus" | "context" | "check" | "resume";
  spot?: Spot;
  tempo: number;
  slow: number;
  streak: number;
  fails: number;
  shortened: boolean;
  bar: number;
};
export function initialRecovery(
  bar: number,
  tempo: number,
  spot?: Spot
): Recovery {
  return {
    stage: spot ? "demo" : "resume",
    spot,
    bar,
    tempo,
    slow: Math.min(0.75, slowerDrillTempo(tempo)),
    streak: 0,
    fails: 0,
    shortened: false,
  };
}

export function recoveryWindow(r: Recovery, notes, meter) {
  const focus = r.stage === "demo" || r.stage === "focus";
  const resume = r.stage === "resume";
  const b = r.bar,
    s = r.spot;
  const from = focus || resume ? b : Math.max(1, b - 1);
  const to = resume ? Infinity : focus ? b : b + 1;
  const group = s ? spotNotes(s, notes, meter) : [];
  if (s && !group.length) return null;
  const short = focus && r.shortened;
  let active = notes.filter((n) => {
    if (focus && s && s.isolate !== "both" && n.hand !== s.isolate)
      return false;
    const bar = noteBar(n, meter);
    return bar >= from && bar <= to;
  });
  if (!active.length) return null;
  if (short && s) {
    const target = group[s.first];
    // Halve the phrase around the target without splitting simultaneous notes.
    const beats = [...new Set(active.map((n) => n.beat))];
    const size = Math.ceil(beats.length / 2);
    const start = Math.max(
      0,
      Math.min(
        beats.length - size,
        beats.indexOf(target.beat) - Math.floor(size / 2)
      )
    );
    active = active.filter(
      (n) => n.beat >= beats[start] && n.beat <= beats[start + size - 1]
    );
  }
  const first = active[0],
    last = active[active.length - 1];
  return {
    active: new Set(active),
    start: first.t,
    end: last.t,
    bars: [noteBar(first, meter), noteBar(last, meter)],
    tempo: resume || r.stage === "check" ? r.tempo : r.slow,
    hand: focus && s ? s.isolate : null,
  };
}

// A demonstration never counts. Two consecutive good passes earn the next
// step. Failure first narrows the problem, only then slows the tempo again.
export function advanceRecovery(
  r: Recovery,
  good: boolean,
  unclear: boolean
): Recovery {
  if (r.stage === "demo") return { ...r, stage: "focus" };
  if (unclear || r.stage === "resume" || r.stage === "check") return r;
  if (good) {
    if (r.stage === "context") return { ...r, stage: "check", fails: 0 };
    if (r.streak < 1) return { ...r, streak: 1, fails: 0 };
    return { ...r, stage: "context", shortened: false, streak: 2, fails: 0 };
  }
  if (r.fails < 1) return { ...r, fails: 1, streak: 0 };
  return {
    ...r,
    stage: "focus",
    shortened: true,
    streak: 0,
    fails: 0,
    slow: r.shortened ? slowerDrillTempo(r.slow) : r.slow,
  };
}
