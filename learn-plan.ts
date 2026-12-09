/* learn-plan.ts - the ranking brain behind "what should this learner practise now".
   PURE: no storage, no network. Callers pass the act log in and get a decision out.

   Five rules (owner request 2026-10-22, UI unchanged):
   1. one source of truth: the daily plan slots and the focus card both read rankTopics()
   2. rank by expected gain per minute: recency-weighted miss rate x confidence, plus a
      spaced-repetition nudge for topics not touched for days (never a fake number)
   3. adaptive tempo: stepTempo() moves a per-topic speed factor up after two clean
      rounds and down after a poor one, so practice stays at about 70-85 % accuracy
   4. cause of the misses: causeOf() splits "wrong notes" from "uneven rhythm" using the
      rhythm-tagged rows the practice mode already writes
   5. results close the loop: fxRecord()/fxSummary() keep before/after per method */

const DAY = 86400000;
export const PLAN_HALFLIFE_DAYS = 14;
export const PLAN_MIN_N = 4;

/* Percentage of a whole, rounded half up on WHOLE numbers. Math.round(a / b * 100) rounds an exact .5 down
   whenever the float lands a hair under it (23 / 40 * 100 = 57.49999...), so a score could read one point low. */
export function pctOf(a, b) {
  if (!(b > 0)) return 0;
  const x = Math.round(a), y = Math.round(b);
  return Math.floor((x * 200 + y) / (2 * y));
}

/* P(X >= k) for X ~ Binomial(n, p): the exact upper tail, summed in log space (no float blow-up for n up to a few thousand). */
export function binomTail(k, n, p) {
  if (k <= 0) return 1;
  if (k > n) return 0;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const lf = [0]; for (let i = 1; i <= n; i++) lf[i] = lf[i - 1] + Math.log(i);
  const lp = Math.log(p), lq = Math.log(1 - p);
  let t = 0;
  for (let i = k; i <= n; i++) t += Math.exp(lf[n] - lf[i] - lf[n - i] + i * lp + (n - i) * lq);
  return Math.min(1, t);
}
export const SIG_ALPHA = 0.01;

export function recencyW(t, now) { return Math.pow(0.5, Math.max(0, now - t) / (PLAN_HALFLIFE_DAYS * DAY)); }

/* every graded topic, ranked. A row = { key, k, id, n, miss, rate, wRate, last, idleDays, score, cause } */
export function rankTopics(log, now = Date.now(), labelOf = null) {
  const by = {};
  for (const e of Array.isArray(log) ? log : []) {
    if (!e || e.k === "voice" || !(e.ok + e.miss > 0)) continue;
    const key = e.k + "|" + e.id;
    const b = by[key] || (by[key] = { key, k: e.k, id: e.id, e, ok: 0, miss: 0, wOk: 0, wMiss: 0, last: 0, rOk: 0, rMiss: 0 });
    const w = recencyW(e.t || now, now);
    if (e.skill === "rhythm") { b.rOk += e.ok || 0; b.rMiss += e.miss || 0; continue; }
    if (e.skill === "dynamics") continue;
    b.ok += e.ok || 0; b.miss += e.miss || 0;
    b.wOk += (e.ok || 0) * w; b.wMiss += (e.miss || 0) * w;
    b.last = Math.max(b.last, e.t || 0);
  }
  const all: any[] = Object.values(by).filter((b: any) => b.ok + b.miss >= PLAN_MIN_N && b.miss > 0);
  // the learner's own overall miss rate over ALL their graded rows is the yardstick a topic is tested against
  let totMiss = 0, totN = 0; for (const b of Object.values(by) as any[]) { totMiss += b.miss; totN += b.ok + b.miss; }
  const base = Math.min(0.9, Math.max(0.05, totN ? totMiss / totN : 0.05));
  const alpha = SIG_ALPHA / Math.max(1, all.length);       // Bonferroni: the more topics we look at, the stricter each test
  return all
    .map((b: any) => {
      const n = b.ok + b.miss;
      const wRate = b.wMiss / Math.max(1e-9, b.wOk + b.wMiss);
      const conf = 1 - Math.exp(-n / 8);                     // 4 tries ~0.39, 16 tries ~0.86
      const idleDays = b.last ? Math.max(0, (now - b.last) / DAY) : 0;
      const spaced = idleDays <= 21 ? Math.min(0.25, idleDays / 56) : 0;   // review window only: up to +0.25, none once a topic is 3+ weeks stale
      const fresh = 0.5 + 0.5 * recencyW(b.last || now, now);             // a stale pile fades to half weight
      return {
        key: b.key, k: b.k, id: b.id, entry: b.e, n, miss: b.miss,
        rate: pctOf(b.miss, n), wRate: Math.round(wRate * 100),
        last: b.last, idleDays: Math.round(idleDays),
        score: wRate * conf * fresh + spaced,
        p: binomTail(b.miss, n, base), sig: binomTail(b.miss, n, base) < alpha,
        cause: causeOf(b.rOk, b.rMiss, wRate),
        label: typeof labelOf === "function" ? labelOf(b.e) : String(b.id),
      };
    })
    .sort((a, b) => (Number(b.sig) - Number(a.sig)) || (b.score - a.score) || (b.n - a.n) || String(a.label).localeCompare(String(b.label)));
}

/* 4 - why it goes wrong. Needs >= 4 rhythm-graded tries, otherwise "notes" (the honest default). */
export function causeOf(rOk, rMiss, noteMissRate) {
  const n = (rOk || 0) + (rMiss || 0);
  if (n < 4) return "notes";
  const rr = rMiss / n;
  return rr >= 0.4 && rr > noteMissRate + 0.1 ? "rhythm" : "notes";
}

/* 3 - tempo factor 0.5..1.0 of the written tempo. history = recent accuracies (0-100), newest last. */
export function stepTempo(factor, history) {
  const f = typeof factor === "number" && factor > 0 ? factor : 1;
  const h = (history || []).filter(x => typeof x === "number");
  if (!h.length) return f;
  const last = h[h.length - 1], prev = h.length > 1 ? h[h.length - 2] : null;
  if (last < 60) return Math.max(0.5, Math.round((f - 0.1) * 100) / 100);
  if (last >= 85 && prev != null && prev >= 85) return Math.min(1, Math.round((f + 0.1) * 100) / 100);
  return f;
}

/* 5 - before/after per advice method. rec = { method, before, after } (accuracy 0-100) */
export function fxSummary(list) {
  const out = {};
  for (const r of Array.isArray(list) ? list : []) {
    if (!r || r.before == null || r.after == null) continue;
    const s = out[r.method] || (out[r.method] = { n: 0, gain: 0, wins: 0 });
    s.n++; s.gain += r.after - r.before; if (r.after > r.before) s.wins++;
  }
  for (const m of Object.keys(out)) out[m].avg = Math.round(out[m].gain / out[m].n);
  return out;
}
/* one more before/after result on the list (newest last, the last `keep` kept). Returns a NEW list; a record without
   both numbers is not a result and leaves the list as it was. */
export function fxRecord(list, rec, keep = 60) {
  const cur = Array.isArray(list) ? list : [];
  if (!rec || !rec.method || typeof rec.before !== "number" || typeof rec.after !== "number" || !isFinite(rec.before) || !isFinite(rec.after)) return cur;
  return [...cur, { t: rec.t || 0, label: rec.label || "", method: String(rec.method), before: Math.round(rec.before), after: Math.round(rec.after) }].slice(-Math.max(1, keep));
}
/* the method that has worked best for this learner, only when it has >= 3 results and beats the rest */
export function bestMethod(list, fallback = "slow") {
  const s = fxSummary(list);
  const ok = Object.keys(s).filter(m => s[m].n >= 3 && s[m].avg > 0).sort((a, b) => s[b].avg - s[a].avg);
  return ok[0] || fallback;
}
