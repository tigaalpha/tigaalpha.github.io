import assert from "node:assert/strict";
import {build} from "esbuild";
const b=await build({stdin:{contents:["guidance","answer","check","theory","curriculum"].map(m=>'export * from "./tutor-'+m+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {demoTempo,aligned,guidedDemo,carryQuestion,rememberRound,reviewPlan,directLesson,screenReply,signature,saveResult,progressHint}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
const ask=q=>directLesson("",q,"th")?.text;
for(const [q,re] of [
 ["A harmonic minor มีชาร์ปกี่ตัวในสเกล",/· 0[\s\S]*1 ♯.*G#/],
 ["A melodic minor มีชาร์ปกี่ตัว",/↑.*2 ♯[\s\S]*↓.*0 ♯/],
 ["มีเมเจอร์มีชาร์ปกี่ตัว",/4 ♯/],
 ["C major 3rd degree",/3 = E/],
 ["C major ขั้นที่ 3 และคอร์ด G7 มีโน้ตอะไรบ้าง",/3 = E[\s\S]*G B D F/],
 ["A jazz melodic minor degree 7 descending",/7 = G#/],
 ["C4 to F#4 interval",/A4 .*6/],
 ["C4 ถึง Gb4 เป็นคู่เสียงอะไร",/d5 .*6/],
 ["G# harmonic minor ขั้นที่ 7",/F##/],
 ["Cb minor degree 3",/Ebb/],
 ["D major Roman numerals",/I · D F# A[\s\S]*vii° · C# E G/],
 ["แผนฝึก 7 วัน",/7\. /],["แผนฝึก 30 วัน",/30\. /],
 ["ฝึกฟัง",/E♭4/],["อ่านโน้ตทันที",/G4/],["ด้นสด",/C D E G A/]
])assert.match(ask(q),re,q);
for(const q of ["A melodic minor. The seventh is G on descent.","A melodic minor. The seventh is G on the way down.","A jazz melodic minor. The seventh is G# on descent.","The fifth of C major is G.","C major. The fifth is not A.","G# harmonic minor. The seventh is F##."])assert.ok(!screenReply(q,"right","en")?.corrected,q);
for(const q of ["A melodic minor. The seventh is G# on descent.","D major has 2 sharps and 1 flat.","The fifth of C major is A.","C major. The tenth is G."])assert.ok(screenReply(q,"right","en")?.corrected,q);
const m=new Map();
globalThis.localStorage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
const d=guidedDemo("F major scale","right",true);
saveResult("a",d,1,"A",{accuracy:80,misses:["A4"],bpm:70,timing:200,slowAt:"A4"});
assert.equal(demoTempo("a",d),60);
assert.match(reviewPlan("a","แผนฝึก","th").text,/A4/);
assert.match(reviewPlan("a","แผนฝึก 7 วัน","th").text,/G4 → A4 → A#4/);
console.log("Phase 7 passed");
