// Decisions use local counts only. Never infer hand, touch or pitch from missing measurements.
export function coachingStep(act, rows, now = Date.now()) {
  if (!act?.entryK || act.entryId == null) return null;
  const history = rows.filter(r => r && r.k === act.entryK && r.id === act.entryId &&
    r.t <= now && r.t >= now - 14*86400000 && !r.skill && r.ok + r.miss > 0)
    .sort((a,b) => b.t - a.t);
  const recent = history.slice(0,3);
  const n = recent.reduce((s,r) => s+r.ok+r.miss,0);
  if (n < 4) return null;
  if (act.cause === "rhythm") return "pulse";
  if (now - recent[0].t >= 3*86400000) return "recall";
  if (recent.length >= 2 && recent.slice(0,2).every(r => r.ok >= 4 && r.miss === 0)) return "transfer";
  if (recent.reduce((s,r) => s+r.miss,0) >= n*.35) return "isolate";
  return "repeat";
}

export function weekStats(log, now = new Date(), offset = 0) {
  let sessions=0, total=0, days=0;
  for (let i=offset;i<offset+7;i++) {
    const date=new Date(now);
    date.setDate(date.getDate()-i);
    const key=[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
    const row=log?.[key];
    if (!Number.isInteger(row?.n) || row.n<=0 || !Number.isFinite(row.accSum)) continue;
    sessions+=row.n; total+=row.accSum; days++;
  }
  return {days,sessions,accuracy:sessions ? Math.round(total/sessions) : null};
}
