import assert from "node:assert/strict";
import {build} from "esbuild";
const b=await build({stdin:{contents:["guidance","answer","check","theory","curriculum"].map(m=>'export * from "./tutor-'+m+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {aligned,guidedDemo,carryQuestion,rememberRound,reviewPlan,directLesson,screenReply,signature,saveResult,progressHint}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
const ask=q=>directLesson("",q,"th")?.text;
for(const [q,re] of [
 ["D major ขั้นที่ 10",/10 = F#/],["ซีเมเจอร์มีชาร์ปกี่ตัว",/· 0/],
 ["C major ขั้นที่ 3 และขั้นที่ 5 คือโน้ตอะไร",/3 = E[\s\S]*5 = G/],
 ["G major มีชาร์ปกี่ตัว แล้ว D major ล่ะ",/1 ♯ F#[\s\S]*2 ♯ F# C#/],
 ["G major มีชาร์ปกี่ตัว และขั้นที่ 7 คืออะไร",/1 ♯ F#[\s\S]*7 = F#/],
 ["D harmonic minor ขั้นที่ 7",/7 = C#/],["D melodic minor ขั้นที่ 7",/C# ↑ \/ C ↓/],
 ["D dorian degree 6",/6 = B/],["E mixolydian degree 7",/7 = D/],
 ["F lydian degree 4",/4 = B/],["C major degree 13",/13 = A/]
])assert.match(ask(q),re,q);
for(const q of ["D major has 2 sharps: C# and G#.","C major has three sharps.","C major. The fifth is G flat.","D harmonic minor. The seventh is C."])assert.ok(screenReply(q,"right","th")?.corrected,q);
for(const q of ["G major has 0 flats.","D major has two sharps: F# and C#."])assert.ok(!screenReply(q,"right","th")?.corrected,q);
const d=guidedDemo("C major scale","right");
assert.equal(aligned(d,Array(8).fill(1)),false);
assert.equal(aligned({...d,notes:d.notes.map(n=>n.slice(0,-1)+"3")}),false);
assert.equal(aligned(d,[1,2,3,1,2,3,4,5]),true);
assert.match(ask(carryQuestion("แล้วขั้นที่ 10",[{seq:d}])),/10 = E/);
for(const mode of ["major","minor","melodic minor","harmonic minor","jazz minor","dorian","mixolydian"])
 for(const root of ["C","F#","Bb","A"])for(const hand of ["left","right"]){
  const seq=guidedDemo(root+" "+mode+" scale 2 octaves",hand,true);
  assert.ok(seq&&aligned(seq),root+mode+hand);
 }
const store=new Map();
globalThis.localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)};
for(const days of [1,3,7,14,30,30]){
 const r=saveResult("a",d,0,"",{accuracy:100});
 assert.equal(Math.round((r.due-Date.now())/86400000),days);
}
saveResult("a",d,1,"E",{accuracy:88,misses:["E4"]});
rememberRound("a",{label:"Demo",accuracy:90,total:10},true);
rememberRound("a",{label:"Demo",accuracy:80,total:10},false);
const text=reviewPlan("a","แผนฝึก","th").text;
for(const phrase of ["D4 → E4 → F4","Pathway · Demo 90%","Practice · Demo 80%"])assert.ok(text.includes(phrase),text);
assert.ok(!reviewPlan("b","แผนฝึก","th").text.includes("Demo"));
console.log("Phase 6 teaching checks passed");
