import {theoryDemo,verified} from "./tutor-theory";
import {normalQuestion} from "./tutor-language";

const both=/พร้อมกันสองมือ|ทั้งสองมือ|สองมือ|มือซ้ายและมือขวา|both hands/i;
const roundTrip=/ขาขึ้นและขาลง|ขึ้น(?:และ|แล้ว)?ลง|up (?:and |then )?down|ascending and descending/i;
const hands=/มือซ้าย|มือขวา|left hand|right hand/i;
const direction=/ขาขึ้น|ขาลง|ไล่ลง|ไล่ขึ้น|ascending|descending|\bdown\b|\bup\b/i;
const octave=/(?:octave|ออกเทฟ|อ็อกเทฟ)\s*\d/i;
function clean(s:string,re:RegExp){return s.replace(re," ").trim()}
export function carryQuestion(q:string,msgs:any[]){
 const prev=msgs.at(-1)?.seq?.request;
 if(!prev)return q;
 let tail=normalQuestion(q).replace(/^(?:คอร์ดเดิม|สเกลเดิม|เหมือนเดิม|อันเดิม|same chord|same scale)?\s*(?:แต่|เปลี่ยนเป็น|เปลี่ยน|ใช้|ด้วย|แบบ|เล่น|ขอ|again|with|using|now|the| )*/i,"").trim();
 let base=prev;
 const swap=(a:RegExp,b:RegExp)=>{
   if(!a.test(tail)&&!b.test(tail))return;
   const part=tail.match(a)?.[0]||tail.match(b)?.[0];
   base=clean(clean(base,a),b)+" "+part;
   tail=tail.replace(part,"").trim();
 };
 swap(both,hands);swap(roundTrip,direction);
 if(octave.test(tail)){base=clean(base,octave)+" "+tail.match(octave)![0];tail=clean(tail,octave)}
 return !tail&&base!==prev?base:q;
}
export function guidedDemo(raw:string,hand:string){
 const paired=both.test(raw), trip=roundTrip.test(raw);
 let q=clean(clean(raw,both),roundTrip).replace(/^(?:jazz voicing|แจ๊สวอยซิง)\s+(.+)$/i,"$1 shell voicing").replace(/\s+jazz voicing$/i," shell voicing");
 if(paired&&hands.test(q))return null;
 const slash=q.match(/^([A-G][#b]?(?:m|maj7|m7|7)?)\/([A-G][b#]?)$/);
 let d=theoryDemo(q,paired?"right":hand);
 let extra="";
 if(!d&&slash){
   d=theoryDemo(slash[1]+" chord",hand);
   extra=slash[2];
 }
 if(!d||!verified(d)||trip&&d.mode!=="scale"||trip&&d.quality==="melodic minor")return null;
 const notes=[...d.notes],spelled=[...d.spelled];
 if(extra){
   const bass=theoryDemo(extra+" major chord",hand);
   if(!bass||paired)return null;
   const pc=bass.notes[0].slice(0,-1);
   if(notes.some(n=>n.slice(0,-1)===pc))return null;
   const root=Number(notes[0].at(-1));
   const keys="C C# D D# E F F# G G# A A# B".split(" ");
   notes.unshift(pc+(root-Number(keys.indexOf(pc)>=keys.indexOf(notes[0].slice(0,-1)))));
   spelled.unshift(extra);
 }
 if(trip){notes.push(...notes.slice(0,-1).reverse());spelled.push(...spelled.slice(0,-1).reverse())}
 const partner=paired?notes.map(n=>n.slice(0,-1)+(Number(n.at(-1))-1)):[];
 if(partner.some(n=>n.endsWith("0")))return null;
 return {...d,notes,spelled,partner,trip,extra,request:raw,baseDemo:d,
   label:(extra?q:d.label)+(trip?" ↓":"")+(paired?" · LH + RH":"")};
}
