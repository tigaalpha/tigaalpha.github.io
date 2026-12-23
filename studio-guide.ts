// Local decisions only. Opening Studio never spends a guest use or advances a review.
export const studioMinutes = [3, 5, 10, 15, 30];
export const studioGroups = [
 ["today","quick","srs","ai-plan"],
 ["reading","sight","eargym","camera"],
 ["songs","maxsongs","compose"],
 ["goal","event","exam","challenging","battle"],
 ["report","parent","analytics","ai-report"],
];

export function studioReviews(guide, minutes) {
 return guide.cards.filter(c=>!c.deferred && !c.legacy && (c.review || c.trial))
   .sort((a,b)=>(a.due??Infinity)-(b.due??Infinity))
   .slice(0,Math.max(1,Math.floor(minutes/2)))
   .map(c=>({...c,view: c.trial && guide.pick?.id===c.id && guide.pick.reason==='transfer'?'trial':'memory'}));
}

export function sessionPlan(guide, minutes, quick = false) {
 const first=guide.pick;
 if(!first) return [];
 const weakest=guide.cards.filter(c=>!c.deferred && !c.topic.read && c.needsHelp).sort((a,b)=>a.last-b.last)[0];
 const pick=quick && weakest && !first.pending ? weakest:first;
 const start=pick.view || 'play';
 const practice=pick.topic.read? guide.cards.find(c=>!c.deferred && !c.topic.read) || pick:pick;
 const next=guide.cards.find(c=>!c.deferred && !c.played && c.id!==practice.id && !c.topic.read) || practice;
 const parts = minutes===3 ? [[pick,start,30],[practice,'play',90],[practice,'memory',60]] :
  minutes===5 ? [[pick,start,120],[practice,'memory',120],[practice,'song',60]]:
  [[pick,start,minutes*18],[practice,'game',minutes*12],[practice,'memory',minutes*12],[next,'play',minutes*6],[practice,'song',minutes*12]];
 return parts.map(([c,view,seconds])=>({topic:c.topic,view:view==='lesson'?'play':view,seconds}));
}

export function activeMs(prev, now, running) {
 // A suspended tab or stalled main thread is never a minute of practice.
 return running ? Math.max(0, Math.min(1500, now-prev)):0;
}

export function duetPart(song,player,amount) {
 // A fresh one-hand score; no borrowed accompaniment or solo leaderboard identity.
 const half = Math.ceil(song.seq.length/2);
 const start=player===1 ? 0 : half;
 const seq=song.seq.slice(start,start+Math.min(amount,half));
 return {id:'duet-'+song.id+'-'+player, custom:true, en:song.en,th:song.th,zh:song.zh,
  diff:song.diff,bpm:song.bpm,seq};
}

export function firstAttempts(rounds,days,now) {
 const valid = (Array.isArray(rounds)?rounds:[]).filter(r=>r?.at>=now-days*86400000 && r.at<=now && !r.intro && !r.partial && !r.minor && !r.focus && !r.game && Number.isFinite(r.notes));
 const transfer=valid.filter(r=>r.transfer);
 const memory=valid.filter(r=>r.memory && !r.assisted && !r.lights && !r.transfer);
 return {count:valid.length, guided:valid.filter(r=>r.lights||r.assisted).length, memory:memory.length, applied:transfer.filter(r=>r.transferPass).length,transfer:transfer.length};
}
