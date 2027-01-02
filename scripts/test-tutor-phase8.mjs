import assert from "node:assert/strict";
import {build} from "esbuild";
const b=await build({stdin:{contents:["guidance","answer","check","theory","curriculum"].map(m=>'export * from "./tutor-'+m+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {drillFingers,demoTempo,aligned,guidedDemo,carryQuestion,rememberRound,reviewPlan,directLesson,screenReply,signature,saveResult,progressHint}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
const ask=q=>directLesson("",q,"th")?.text;
const correct=["C major has 0 sharps, not 2.","A melodic minor: ascending seventh is G#, descending seventh is G.","A melodic minor: ascending seventh is G#. Descending seventh is G."];
const wrong=["C major has 3 sharps, not 2.","A melodic minor: ascending seventh is G, descending seventh is G.","A melodic minor: ascending seventh is G#, descending seventh is G#."];
for(const q of correct)assert.ok(!screenReply(q,"right","en")?.corrected,q);
for(const q of wrong)assert.ok(screenReply(q,"right","en")?.corrected,q);
for(const [q,re] of [
 ["C4 ถึง E4 เป็นคู่เสียงอะไร กี่ครึ่งเสียง",/M3 .*4 ครึ่งเสียง/],
 ["C major ขั้นที่ 3 และขั้นที่ 5 และคอร์ด G7 มีโน้ตอะไรบ้าง",/3 = E[\s\S]*5 = G[\s\S]*G B D F/],
 ["C4 to C5 interval descending",/C5 → C4/],
 ["voice leading C to F",/F\/C/],
 ["แผนฝึก 7 วัน เน้นคอร์ด",/C major chord/]
])assert.match(ask(q),re,q);
assert.doesNotMatch(ask("C major Roman numerals I IV V มีโน้ตอะไรบ้าง"),/ii ·/);
for(const [q,exercise] of [["ฝึกฟัง","ear"],["อ่านโน้ตทันที","read"]])assert.equal(directLesson("",q,"th").exercise,exercise);
const d=guidedDemo("C major scale two octaves","left",true);
const next=guidedDemo(carryQuestion("แล้วถ้าเป็นคีย์ G ล่ะ",[{seq:d}]),"right",true);
assert.equal(next.notes.length,29);assert.equal(next.hand,"left");assert.equal(next.notes[0],"G3");
const f=drillFingers(next,[5,4,3,2,1,3,2,1]);assert.equal(f.length,29);assert.ok(aligned(next,f));
const map=new Map();globalThis.localStorage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
for(let i=0;i<2;i++)saveResult("a",d,1,"G",{misses:["G3"],accuracy:90,slowAt:"B3"});
for(const q of ["สรุปวันนี้","สรุปรายสัปดาห์","สรุปรายเดือน"]){
 assert.match(reviewPlan("a",q,"th").text,/พลาดซ้ำ · G/);
 assert.doesNotMatch(reviewPlan("b",q,"th").text,/พลาดซ้ำ/);
}
console.log("Phase 8 checks passed");
