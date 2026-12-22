/* ── play-along-report.ts ──
   What ONE finished Play Along run says about the player, and the ONE thing to do next.
   Pure and headless (no React, no audio, no DOM, no localStorage, no network), the same
   convention as play-along-judge.ts, so scripts/verify-run-report.mjs imports this file
   and checks the numbers directly.

   Why it exists: the result screen used to show three or four pieces of advice that did
   not agree (three different speeds), none of them read from the run itself, and the
   evidence a run produces (which bar, which hand, which key was pressed instead, early
   or late) was thrown away. This file keeps that evidence and reads it under HONESTY
   GATES: a verdict needs enough notes behind it, and below a gate the answer is null,
   never a guess.

     bar verdict     >= 4 notes in the bar group, >= 2 misses, >= 25 % missed, and the
                     misses are unlikely under the miss rate of the REST of the run
                     (exact binomial tail, Bonferroni over the groups looked at)
     hand verdict    >= 8 notes in each hand, a gap of >= 15 points and the weaker hand's
                     misses unlikely under the other hand's rate
     note verdict    the same pitch >= 3 times, missed at least half of them (>= 2),
                     unlikely under the rest of the run; a confusion needs the same wrong
                     key for the same due note twice
     timing verdict  >= 8 hits by tap or MIDI and a median of >= 40 ms; the microphone
                     always answers "unknown" (pitch settle time and the learned delay
                     make the offset unreliable)

   The timing number is what is LEFT after the learned device delay (calibrate() in
   play-along-judge.ts): a player who is always late by the same amount on every run is
   indistinguishable from a slow device and reads as on time. ── */
import { accuracyOf } from "./play-along-judge";
import { binomTail, causeOf, pctOf } from "./learn-plan";
import { pickT } from "./lang-extra";

export const REPORT_GATES = {
  BAR_N: 4, BAR_MISS: 2, BAR_RATE: 0.25, BAR_SPAN: 4,
  HAND_N: 8, HAND_GAP: 15,
  PITCH_N: 3, PITCH_MISS: 2, CONFUSE_N: 2,
  TIMING_N: 8, TIMING_MS: 40,
  RHYTHM_N: 8, COMPARE_N: 8,
  ALPHA: 0.05,
};
/* the speed buttons Play Along really has (the ready screen); advice never names another speed */
export const TEMPO_STEPS = [0.5, 0.75, 1, 1.25];
export const SLOW_BELOW = 60;   // accuracy under this: one speed button slower
export const CLEAN_FROM = 90;   // accuracy from this (3 stars): praise and a stretch goal

const G = REPORT_GATES;
const clampRate = (miss, n) => Math.min(0.9, Math.max(0.03, n > 0 ? miss / n : 0.03));
const pcOf = (note) => String(note || "").replace(/-?\d+$/, "");

/* ── the bar a beat falls in ──
   ONE meter source: the caller passes beatsPerBar and the pickup once (beatsPerBarOf(meta)
   and pickupBeatsOf(meta.seq, beatsPerBar), the pair the run itself counts in with) and
   every bar number on the result screen comes from here. Bars count from 1; the notes of
   a pickup (lead-in) belong with bar 1, so "Bar 1" is always where the song starts. */
export function barOfBeat(beat, beatsPerBar, pickup) {
  const bpb = Math.max(1, Math.round(Number(beatsPerBar) || 4));
  const b = (Number(beat) || 0) - (Number(pickup) || 0);
  if (b < -1e-6) return 1;
  return Math.floor(b / bpb + 1e-6) + 1;
}

function median(xs) {
  const s = xs.slice().sort((a, b) => a - b);
  return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0;
}

/* notes:    the run's graded notes ({ t, beat, note, hand, hit, missed, skip, grade, off, src })
   wrongLog: the wrong presses ({ t (seconds, the notes' own clock), note (the key pressed),
             nearNote (the note that was due), nearHand, kind: "wrong" | "mash" })
   meta:     { bpm, beatsPerBar, pickup }
   opts:     { src: "tap" | "midi" | "mic", kind (kind mode), hand: "right" | "left" | "both",
               tempo, acc (the run's official accuracy; computed here when absent) }
   Returns null for a run with no notes. */
export function buildRunReport(notes, wrongLog, meta, opts) {
  const o = opts || {}, m = meta || {};
  const bpm = Number(m.bpm) > 0 ? Number(m.bpm) : 90, spb = 60 / bpm;
  const bpb = Math.max(1, Math.round(Number(m.beatsPerBar) || 4));
  const pickup = Math.max(0, Number(m.pickup) || 0);
  const list = (Array.isArray(notes) ? notes : []).filter(n => n && !n.skip && isFinite(n.t));
  const total = list.length;
  if (!total) return null;
  const kind = !!o.kind;
  const wl = (Array.isArray(wrongLog) ? wrongLog : []).filter(w => w && isFinite(w.t));
  const barOf = (n) => barOfBeat(isFinite(n.beat) ? n.beat : n.t / spb, bpb, pickup);

  // ── bars ──
  const byBar = new Map();
  const cell = (b) => { let c = byBar.get(b); if (!c) { c = { bar: b, n: 0, miss: 0, wrong: 0, rate: 0 }; byBar.set(b, c); } return c; };
  const g = { perfect: 0, great: 0, good: 0 };
  let miss = 0;
  const hand = { right: { n: 0, miss: 0, perfect: 0, great: 0, good: 0, wrong: 0 }, left: { n: 0, miss: 0, perfect: 0, great: 0, good: 0, wrong: 0 } };
  const pitch = new Map();
  const offs = []; let micHits = 0;
  for (const n of list) {
    const c = cell(barOf(n));
    c.n++;
    const h = n.hand === "left" ? hand.left : hand.right;
    h.n++;
    let p = pitch.get(n.note); if (!p) { p = { note: n.note, n: 0, miss: 0, bars: {} }; pitch.set(n.note, p); }
    p.n++;
    if (n.hit) {
      const gr = n.grade === "perfect" || n.grade === "great" || n.grade === "good" ? n.grade : "great";   // a hit always carries its grade; "great" only for a caller that did not record one
      g[gr]++; h[gr]++;
      if (n.src === "mic") micHits++;
      else if (typeof n.off === "number" && isFinite(n.off)) offs.push(n.off);
    } else {
      miss++; c.miss++; h.miss++; p.miss++;
      p.bars[c.bar] = (p.bars[c.bar] || 0) + 1;
    }
  }
  let wrong = 0, mash = 0;
  const conf = new Map();
  for (const w of wl) {
    if (w.kind === "mash") { mash++; continue; }
    wrong++;
    const b = barOfBeat(w.t / spb, bpb, pickup);
    if (byBar.has(b)) byBar.get(b).wrong++;
    if (w.nearHand === "left") hand.left.wrong++; else if (w.nearHand === "right") hand.right.wrong++;
    if (w.nearNote && w.note && pcOf(w.nearNote) !== pcOf(w.note)) {
      const k = pcOf(w.note) + ">" + w.nearNote;
      let cf = conf.get(k); if (!cf) { cf = { pressed: pcOf(w.note), due: w.nearNote, n: 0, bars: {} }; conf.set(k, cf); }
      cf.n++; cf.bars[b] = (cf.bars[b] || 0) + 1;
    }
  }
  const lastBar = Math.max(...byBar.keys());
  const bars = [];
  for (let b = 1; b <= lastBar; b++) { const c = byBar.get(b) || { bar: b, n: 0, miss: 0, wrong: 0, rate: 0 }; c.rate = pctOf(c.miss, c.n); bars.push(c); }
  const hitN = total - miss;
  const acc = typeof o.acc === "number" && isFinite(o.acc) ? Math.round(o.acc) : accuracyOf({ ...g, total, wrong, mash, kind });

  // ── the hard bars: the smallest run of bars with enough notes, tested against the rest of the run ──
  const played = bars.filter(c => c.n > 0);
  const groups = [];
  for (let i = 0; i < played.length; i++) {
    let n = 0, ms = 0, j = i;
    for (; j < played.length && j - i < G.BAR_SPAN; j++) {
      if (j > i && played[j].bar - played[j - 1].bar > 2) break;       // never bridge a long silence
      n += played[j].n; ms += played[j].miss;
      if (n >= G.BAR_N) break;
    }
    if (n < G.BAR_N || j >= played.length || j - i >= G.BAR_SPAN) continue;
    groups.push({ from: played[i].bar, to: played[j].bar, n, miss: ms });
  }
  const hardAll = [];
  for (const c of groups) {
    const restN = total - c.n, restMiss = miss - c.miss;
    if (restN < G.BAR_N || c.miss < G.BAR_MISS || c.miss / c.n < G.BAR_RATE) continue;
    const p = binomTail(c.miss, c.n, clampRate(restMiss, restN));
    if (p < G.ALPHA / groups.length) hardAll.push({ ...c, rate: pctOf(c.miss, c.n), p });
  }
  /* A slip rarely stops at a bar line: a neighbouring bar where at least half the notes were missed too belongs to the same
     hard part (it is one drill, and "Bars 5-6: missed 6 of 7" is the truer sentence). Never wider than BAR_SPAN bars. */
  const idxOf = new Map(played.map((c, k) => [c.bar, k]));
  for (const c of hardAll) {
    let lo = idxOf.get(c.from), hi = idxOf.get(c.to);
    const bad = (k) => k >= 0 && k < played.length && played[k].miss >= 1 && played[k].miss * 2 >= played[k].n;
    for (;;) {
      if (hi - lo + 1 >= G.BAR_SPAN) break;
      if (bad(hi + 1) && played[hi + 1].bar - played[hi].bar <= 2) { hi++; c.n += played[hi].n; c.miss += played[hi].miss; continue; }
      if (bad(lo - 1) && played[lo].bar - played[lo - 1].bar <= 2) { lo--; c.n += played[lo].n; c.miss += played[lo].miss; continue; }
      break;
    }
    c.from = played[lo].bar; c.to = played[hi].bar; c.rate = pctOf(c.miss, c.n);
  }
  hardAll.sort((a, b) => a.p - b.p || b.miss - a.miss || a.from - b.from);
  const hardBars = [];
  for (const c of hardAll) if (!hardBars.some(x => c.from <= x.to && c.to >= x.from)) hardBars.push(c);   // overlapping windows: the strongest one speaks
  const hard = hardBars[0] || null;

  // ── hands ──
  let hands = null;
  if (hand.right.n >= G.HAND_N && hand.left.n >= G.HAND_N) {
    const side = (h) => ({ n: h.n, miss: h.miss, acc: accuracyOf({ perfect: h.perfect, great: h.great, good: h.good, total: h.n, wrong: h.wrong, kind }) });
    const R = side(hand.right), L = side(hand.left);
    let weaker = null;
    const lo = L.acc < R.acc ? "left" : "right", W = lo === "left" ? L : R, S = lo === "left" ? R : L;
    if (S.acc - W.acc >= G.HAND_GAP && W.miss >= 2 && binomTail(W.miss, W.n, clampRate(S.miss, S.n)) < G.ALPHA) weaker = lo;
    hands = { right: R, left: L, weaker };
  }

  // ── the pitches missed most in THIS run ──
  const pitchList = [];
  for (const p of pitch.values()) {
    if (p.n < G.PITCH_N || p.miss < G.PITCH_MISS || p.miss * 2 < p.n) continue;
    const restN = total - p.n, restMiss = miss - p.miss;
    if (restN < G.BAR_N) continue;
    const pv = binomTail(p.miss, p.n, clampRate(restMiss, restN));
    if (pv >= G.ALPHA) continue;
    const bestBar = +Object.keys(p.bars).sort((a, b) => p.bars[b] - p.bars[a] || +a - +b)[0];
    pitchList.push({ note: p.note, n: p.n, miss: p.miss, rate: pctOf(p.miss, p.n), bar: bestBar, p: pv });
  }
  pitchList.sort((a, b) => b.miss - a.miss || b.rate - a.rate || String(a.note).localeCompare(String(b.note)));
  const confusions = [...conf.values()].filter(c => c.n >= G.CONFUSE_N)
    .map(c => ({ pressed: c.pressed, due: c.due, n: c.n, bar: +Object.keys(c.bars).sort((a, b) => c.bars[b] - c.bars[a] || +a - +b)[0] }))
    .sort((a, b) => b.n - a.n || String(a.due).localeCompare(String(b.due)) || String(a.pressed).localeCompare(String(b.pressed)));
  let repeat = 0; for (const p of pitch.values()) if (p.miss > repeat) repeat = p.miss;

  // ── timing: tap and MIDI only ──
  const mic = o.src === "mic" || micHits > offs.length;
  let timing = null;
  if (mic) timing = { medianMs: null, n: micHits, dir: "unknown" };
  else if (offs.length >= G.TIMING_N) {
    const ms = Math.round(median(offs) * 1000);
    timing = { medianMs: ms, n: offs.length, dir: ms >= G.TIMING_MS ? "late" : ms <= -G.TIMING_MS ? "early" : "ok" };
  }

  // ── rhythm against notes: a hit graded Good landed more than 0.14 s from its note ──
  const rOk = g.perfect + g.great, rMiss = g.good;
  const rhythmOk = !mic && rOk + rMiss >= G.RHYTHM_N;
  const rhythmScore = rhythmOk ? pctOf(rOk, rOk + rMiss) : null;
  const cause = rhythmOk ? causeOf(rOk, rMiss, miss / total) : null;

  return {
    v: 1, total, hit: hitN, miss, wrong, mash, acc, grades: g,
    beatsPerBar: bpb, pickup, bpm,
    src: o.src || "tap", kind, hand: o.hand || "right", tempo: Number(o.tempo) > 0 ? Number(o.tempo) : 1,
    bars, hard, hardBars: hardBars.slice(0, 3), hands, pitch: pitchList, confusions, repeat,
    // Median absolute deviation separates a stable device offset from inconsistent attacks.
    jitterMs: !mic && offs.length>=G.TIMING_N ? Math.round(median(offs.map(x=>Math.abs(x-timing.medianMs/1000)))*1000) : null,
    timing, cause, rhythmScore,
    /* a drill (scale, arpeggio, chord path): the next key's name and the hands already played to 3 stars (play-along-progress
       drillNextInfo), so the stretch goal is "the other hand", then "both hands", then "the next key" and never "a new song" */
    drill: o.drill && typeof o.drill === "object" ? { next: o.drill.next || null, interval: !!o.drill.interval, done: o.drill.done || {} } : null,
  };
}

/* ── the one speed advice every source repeats ──
   { tempo, dir: "down" | "up" } or null (stay at this speed). Only ever a real button. */
export function tempoAdvice(report) {
  if (!report) return null;
  const cur = Number(report.tempo) || 1;
  const i = TEMPO_STEPS.reduce((best, s, k) => Math.abs(s - cur) < Math.abs(TEMPO_STEPS[best] - cur) ? k : best, 0);
  if (report.acc < SLOW_BELOW && i > 0) return { tempo: TEMPO_STEPS[i - 1], dir: "down" };
  if (report.acc >= CLEAN_FROM && cur < 1 - 1e-9 && i < TEMPO_STEPS.length - 1) return { tempo: TEMPO_STEPS[i + 1], dir: "up" };
  return null;
}
export const speedLabel = (t) => (Number(t) === 1 ? "1" : String(Number(t))) + "×";

const barsEn = (a, b) => (a === b ? `Bar ${a}` : `Bars ${a}-${b}`);
const barsTh = (a, b) => (a === b ? `ห้องที่ ${a}` : `ห้องที่ ${a}-${b}`);
const barsZh = (a, b) => (a === b ? `第 ${a} 小节` : `第 ${a}-${b} 小节`);
/* "Bar 5" / "Bars 5-6" in the app's language */
export function barsLabel(lang, a, b) {
  return a === b ? pickT(lang, `ห้องที่ ${a}`, `Bar ${a}`, `第 ${a} 小节`) : pickT(lang, `ห้องที่ ${a}-${b}`, `Bars ${a}-${b}`, `第 ${a}-${b} 小节`);
}

/* ── the ONE thing to do next ──
   Priority: the hardest bars, then the weaker hand, then the note confused or missed
   most, then early / late, then one speed button slower, then the next challenge.
   ctx: { lang, hasNext, goal: { more, stars } | null }
   Always returns exactly one action { kind, title, why, button, launch, tempo }; the
   texts are already in ctx.lang (th / en / zh written here, the other languages through
   the catalog). launch is data for the screen: { type: "drill", from, to } |
   { type: "hand", hand } | { type: "tempo", tempo } | { type: "practice" } |
   { type: "again" } | { type: "next" }. */
export function pickNextAction(report, ctx) {
  const c = ctx || {}, lang = c.lang || "en";
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const again = T("เล่นอีกรอบ", "Play again", "再弹一遍");
  if (!report) {
    return { kind: "retry", title: T("เล่นอีกรอบ", "Play it once more", "再弹一遍"), why: T("ยิ่งเล่นซ้ำ นิ้วยิ่งจำได้", "Every run teaches your fingers the way", "每弹一遍，手指就更熟一点"), button: again, launch: { type: "again" }, tempo: null };
  }
  const r = report, ta = tempoAdvice(r);
  const out = (kind, title, why, button, launch) => ({ kind, title, why, button, launch, tempo: ta ? ta.tempo : null });
  const drillBtn = T("ซ้อมท่อนนี้", "Practise this part", "练这一段");

  // 1 · the hardest bars
  if (r.hard) {
    const { from: a, to: b, miss, n } = r.hard;
    return out("bars",
      T(`ซ้อม${barsTh(a, b)}`, a === b ? `Practise bar ${a}` : `Practise bars ${a}-${b}`, `练习${barsZh(a, b)}`),
      T(`${barsTh(a, b)}: พลาด ${miss} จาก ${n} โน้ต`, `${barsEn(a, b)}: missed ${miss} of ${n} notes`, `${barsZh(a, b)}：${n} 个音错了 ${miss} 个`),
      drillBtn, { type: "drill", from: a, to: b });
  }
  // 2 · the weaker hand
  if (r.hands && r.hands.weaker) {
    const left = r.hands.weaker === "left", L = r.hands.left.acc, R = r.hands.right.acc;
    return out("hand",
      left ? T("ซ้อมมือซ้ายอย่างเดียว", "Practise the left hand alone", "单独练左手") : T("ซ้อมมือขวาอย่างเดียว", "Practise the right hand alone", "单独练右手"),
      T(`มือขวา ${R}% · มือซ้าย ${L}%`, `Right hand ${R}% · Left hand ${L}%`, `右手 ${R}% · 左手 ${L}%`),
      left ? T("เล่นมือซ้าย", "Left hand only", "只弹左手") : T("เล่นมือขวา", "Right hand only", "只弹右手"),
      { type: "hand", hand: r.hands.weaker });
  }
  // 3 · a key pressed instead of the note, or the note missed most
  const cf = r.confusions && r.confusions[0];
  if (cf) {
    return out("note",
      T(`หาโน้ต ${cf.due} ให้เจอ`, `Find the note ${cf.due}`, `找准 ${cf.due} 这个音`),
      T(`กด ${cf.pressed} แทน ${cf.due} ไป ${cf.n} ครั้ง`, `You pressed ${cf.pressed} ${cf.n} times when the note was ${cf.due}`, `有 ${cf.n} 次该弹 ${cf.due} 却按了 ${cf.pressed}`),
      drillBtn, { type: "drill", from: cf.bar, to: cf.bar });
  }
  const pm = r.pitch && r.pitch[0];
  if (pm) {
    return out("note",
      T(`หาโน้ต ${pm.note} ให้เจอ`, `Find the note ${pm.note}`, `找准 ${pm.note} 这个音`),
      T(`โน้ต ${pm.note}: พลาด ${pm.miss} จาก ${pm.n} ครั้ง`, `Note ${pm.note}: missed ${pm.miss} of ${pm.n} times`, `${pm.note}：${pm.n} 次错了 ${pm.miss} 次`),
      drillBtn, { type: "drill", from: pm.bar, to: pm.bar });
  }
  // 4 · early or late
  if (r.timing && (r.timing.dir === "late" || r.timing.dir === "early")) {
    const ms = Math.abs(r.timing.medianMs), late = r.timing.dir === "late";
    return out("timing",
      late ? T("กดให้เร็วขึ้นนิดเดียว", "Press a little sooner", "按得再早一点点") : T("รออีกนิดแล้วค่อยกด", "Wait a little longer", "再等一点点再按"),
      late ? T(`โน้ตส่วนใหญ่กดช้าไป ประมาณ ${ms} ms`, `You were late on most notes: about ${ms} ms`, `大多数音按晚了：大约 ${ms} 毫秒`)
           : T(`โน้ตส่วนใหญ่กดเร็วไป ประมาณ ${ms} ms`, `You were early on most notes: about ${ms} ms`, `大多数音按早了：大约 ${ms} 毫秒`),
      again, { type: "again" });
  }
  // 5 · one speed button slower (or the mode that waits, at the slowest speed)
  if (r.acc < SLOW_BELOW) {
    if (ta && ta.dir === "down") {
      const x = speedLabel(ta.tempo), cur = speedLabel(r.tempo);
      return out("tempo",
        T(`ลดความเร็วเป็น ${x}`, `Slow down to ${x} speed`, `把速度降到 ${x}`),
        T(`ที่ความเร็ว ${cur} พลาด ${r.miss} จาก ${r.total} โน้ต`, `You missed ${r.miss} of ${r.total} notes at ${cur} speed`, `${cur} 速度下 ${r.total} 个音错了 ${r.miss} 个`),
        T(`เล่นที่ ${x}`, `Play at ${x}`, `用 ${x} 弹`), { type: "tempo", tempo: ta.tempo });
    }
    return out("practice",
      T("ลองโหมดฝึก เพลงจะรอเรา", "Try practice mode: the song waits for you", "试试练习模式：歌曲会等你"),
      T(`รอบนี้กดถูก ${r.hit} จาก ${r.total} โน้ต`, `You hit ${r.hit} of ${r.total} notes this time`, `这一遍 ${r.total} 个音弹对了 ${r.hit} 个`),
      T("ฝึกแบบเพลงรอ", "Practise slowly", "慢慢练"), { type: "practice" });
  }
  // 6 · the next challenge: praise first, then a real stretch goal
  if (r.acc >= CLEAN_FROM) {
    const hitWhy = T(`รอบนี้กดถูก ${r.hit} จาก ${r.total} โน้ต`, `You hit ${r.hit} of ${r.total} notes this time`, `这一遍 ${r.total} 个音弹对了 ${r.hit} 个`);
    if (ta && ta.dir === "up") {
      const x = speedLabel(ta.tempo);
      return out("stretch", T(`เก่งมาก! ลองความเร็ว ${x}`, `Great! Now try ${x} speed`, `真棒！试试 ${x} 速度`), hitWhy, T(`เล่นที่ ${x}`, `Play at ${x}`, `用 ${x} 弹`), { type: "tempo", tempo: ta.tempo });
    }
    if (r.drill) {
      /* a drill done well: the other hand first, then both hands together, then the next key of the same kind */
      const done = r.drill.done || {}, other = r.hand === "right" ? "left" : r.hand === "left" ? "right" : null;
      if (other && !done[other]) {
        return other === "left"
          ? out("stretch", T("เก่งมาก! ต่อไปมือซ้าย", "Great! Now the left hand", "真棒！接下来左手"), hitWhy, T("เล่นมือซ้าย", "Left hand", "弹左手"), { type: "hand", hand: "left" })
          : out("stretch", T("เก่งมาก! ต่อไปมือขวา", "Great! Now the right hand", "真棒！接下来右手"), hitWhy, T("เล่นมือขวา", "Right hand", "弹右手"), { type: "hand", hand: "right" });
      }
      if (r.hand !== "both" && !done.both) {
        return out("stretch", T("เก่งมาก! ลองเล่นสองมือ", "Great! Now try both hands", "真棒！试试双手一起弹"), hitWhy, T("เล่นสองมือ", "Both hands", "双手弹"), { type: "hand", hand: "both" });
      }
      const nx = r.drill.next, nm = nx ? String(pickT(lang, nx.th || nx.en, nx.en || nx.th, nx.zh || nx.en) || "") : "";
      if (c.hasNext && nm) {
        return r.drill.interval
          ? out("stretch", T(`เก่งมาก! ต่อไป: ${nm}`, `Great! Next: ${nm}`, `真棒！下一个：${nm}`), hitWhy, T("ถัดไป", "Next", "下一个"), { type: "next" })
          : out("stretch", T(`เก่งมาก! คีย์ต่อไป: ${nm}`, `Great! Next key: ${nm}`, `真棒！下一个调：${nm}`), hitWhy, T("คีย์ถัดไป", "Next key", "下一个调"), { type: "next" });
      }
    }
    if (r.hand !== "both") {
      return out("stretch", T("เก่งมาก! ลองเล่นสองมือ", "Great! Now try both hands", "真棒！试试双手一起弹"), hitWhy, T("เล่นสองมือ", "Both hands", "双手弹"), { type: "hand", hand: "both" });
    }
    if (c.hasNext) {
      return out("stretch", T("เก่งมาก! ลองเพลงใหม่", "Great! Try a new song", "真棒！试试新歌"), hitWhy, T("เพลงถัดไป", "Next song", "下一首"), { type: "next" });
    }
    if (r.tempo < 1.25 - 1e-9) {
      const x = speedLabel(1.25);
      return out("stretch", T(`เก่งมาก! ลองความเร็ว ${x}`, `Great! Now try ${x} speed`, `真棒！试试 ${x} 速度`), hitWhy, T(`เล่นที่ ${x}`, `Play at ${x}`, `用 ${x} 弹`), { type: "tempo", tempo: 1.25 });
    }
    return out("stretch", T("เก่งมาก! เล่นอีกรอบให้สนุก", "Great! Play it once more for fun", "真棒！再弹一遍玩玩"), hitWhy, again, { type: "again" });
  }
  // in between, with nothing that stands out: one more run, and what it is for
  const goal = c.goal && c.goal.more > 0 ? c.goal : null;
  return out("retry",
    T("เล่นอีกรอบ", "Play it once more", "再弹一遍"),
    goal
      ? T(`กดถูก ${r.hit} จาก ${r.total} โน้ต · แม่นอีก ${goal.more}% ได้ดาวเพิ่ม`, `You hit ${r.hit} of ${r.total} notes · ${goal.more}% more for the next star`, `${r.total} 个音弹对了 ${r.hit} 个 · 再准 ${goal.more}% 多一颗星`)
      : T(`รอบนี้กดถูก ${r.hit} จาก ${r.total} โน้ต`, `You hit ${r.hit} of ${r.total} notes this time`, `这一遍 ${r.total} 个音弹对了 ${r.hit} 个`),
    again, { type: "again" });
}

/* After a bar drill was cleared at full speed on this result screen: the same bars are not offered again, the whole song is. */
export function afterDrillAction(from, to, ctx) {
  const lang = (ctx && ctx.lang) || "en";
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  return { kind: "retry",
    title: T("ผ่านแล้ว! เล่นทั้งเพลงเลย", "Cleared! Now play the whole song", "过关了！现在弹整首"),
    why: T(`${barsTh(from, to)} ซ้อมผ่านที่ความเร็วจริงแล้ว`, `${barsEn(from, to)}: you cleared it at the song's speed`, `${barsZh(from, to)}：已经用原速练过关了`),
    button: T("เล่นอีกรอบ", "Play again", "再弹一遍"), launch: { type: "again" }, tempo: null };
}

/* ── the small lines under the hero card: each one a string, or null when its gate is shut ── */
export function reportLines(report, prev, lang) {
  const T = (th, en, zh) => pickT(lang, th, en, zh);
  const out = { hands: null, timing: null, compare: null, compareBars: null };
  if (!report) return out;
  const r = report;
  if (r.hands) out.hands = T(`มือขวา ${r.hands.right.acc}% · มือซ้าย ${r.hands.left.acc}%`, `Right hand ${r.hands.right.acc}% · Left hand ${r.hands.left.acc}%`, `右手 ${r.hands.right.acc}% · 左手 ${r.hands.left.acc}%`);
  if (r.timing && (r.timing.dir === "late" || r.timing.dir === "early")) {
    const ms = Math.abs(r.timing.medianMs);
    out.timing = r.timing.dir === "late"
      ? T(`เรามักกดช้าไปนิด ประมาณ ${ms} ms`, `You tend to play a little late: about ${ms} ms`, `你常常按得晚一点：大约 ${ms} 毫秒`)
      : T(`เรามักกดเร็วไปนิด ประมาณ ${ms} ms`, `You tend to play a little early: about ${ms} ms`, `你常常按得早一点：大约 ${ms} 毫秒`);
  }
  const cmp = compareRuns(prev, r);
  if (cmp) {
    out.compare = T(`รอบก่อน ${cmp.before}% · รอบนี้ ${cmp.after}%`, `Last time ${cmp.before}% · this time ${cmp.after}%`, `上次 ${cmp.before}% · 这次 ${cmp.after}%`);
    if (cmp.bars) {
      const { from: a, to: b, before, after } = cmp.bars;
      out.compareBars = T(`${barsTh(a, b)}: รอบก่อนพลาด ${before} · รอบนี้พลาด ${after}`, `${barsEn(a, b)}: missed ${before} last time · ${after} this time`, `${barsZh(a, b)}：上次错 ${before} 个 · 这次错 ${after} 个`);
    }
  }
  return out;
}

/* ── last time against this time ──
   compactReport() is what is kept per song (about 100 bytes); compareRuns() answers only
   when BOTH runs have enough notes and were played the same way (same hand mode, same
   speed, same note count), otherwise null. */
export function compactReport(report, now) {
  if (!report) return null;
  const r = report;
  return { v: 1, t: Number(now) || 0, acc: r.acc, n: r.total, miss: r.miss, hand: r.hand, tempo: r.tempo, hb: r.hard ? [r.hard.from, r.hard.to, r.hard.miss, r.hard.n] : null };
}
export function compareRuns(prev, report) {
  if (!prev || !report || prev.v !== 1) return null;
  if (!(prev.n >= G.COMPARE_N) || !(report.total >= G.COMPARE_N)) return null;
  if (prev.n !== report.total || prev.hand !== report.hand || Math.abs((prev.tempo || 1) - report.tempo) > 1e-6) return null;
  if (typeof prev.acc !== "number" || !isFinite(prev.acc)) return null;
  const out = { before: Math.round(prev.acc), after: report.acc, bars: null };
  if (Array.isArray(prev.hb) && prev.hb.length === 4) {
    const [a, b, before, n] = prev.hb;
    let nn = 0, ms = 0;
    for (const c of report.bars) if (c.bar >= a && c.bar <= b) { nn += c.n; ms += c.miss; }
    if (nn === n && nn >= G.BAR_N) out.bars = { from: a, to: b, before, after: ms };
  }
  return out;
}

/* ── the bar strip: one cell a bar, green / yellow / red by the share of its notes missed ── */
export function stripCells(report) {
  if (!report) return [];
  return report.bars.map(c => ({ bar: c.bar, n: c.n, miss: c.miss, level: !c.n ? "none" : c.rate >= 40 ? "bad" : c.rate >= 15 ? "mid" : "ok" }));
}
