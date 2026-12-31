// Cross-check generated notes against independently encoded MIDI distances.
// Each case has a distinct question, including hand, register and wording.
import assert from "node:assert/strict";
import {build} from "esbuild";
async function load(file){
 const b=await build({entryPoints:[file],bundle:true,format:"esm",write:false});
 return import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
}
const {theoryDemo:t,verified:v,screenReply:screen}=await load("tutor-theory.ts");
const {clarification,resolveFollowUp}=await load("tutor-language.ts");
const {saveResult,progressHint,lessonCard}=await load("tutor-curriculum.ts");
const roots="C C# Db D D# Eb E F F# Gb G G# Ab A A# Bb B Cb B# E# Fb".split(" ");
const pitches=[0,1,1,2,3,3,4,5,6,6,7,8,8,9,10,10,11,11,0,5,4];
const keys="C C# D D# E F F# G G# A A# B".split(" ");
const shapes={
 major:[4,3],minor:[3,4],dim:[3,3],aug:[4,4],sus2:[2,5],sus4:[5,2],add9:[4,3,7],
 7:[4,3,3],maj7:[4,3,4],m7:[3,4,3],m7b5:[3,3,4],dim7:[3,3,3],
 9:[4,3,3,4],11:[4,3,3,4,3],13:[4,3,3,4,3,4],maj9:[4,3,4,3],m9:[3,4,3,4],
 "7b9":[4,3,3,3],"7#9":[4,3,3,5],"7b5":[4,2,4],"7#5":[4,4,2],"7#11":[4,3,3,8],"7b13":[4,3,3,10]
};
const cases=new Set();
function run(q,hand,steps,start,down){
 const d=t(q);
 assert.ok(d&&v(d),q);
 assert.equal(d.hand,hand,q);
 let x=start;
 const notes=[x,...steps.map(i=>x+=i)].map(i=>keys[i%12]+Math.floor(i/12));
 assert.deepEqual(d.notes,down?notes.reverse():notes,q);
 cases.add(q);
}
for(const [i,r] of roots.entries())for(const hand of ["left","right"])for(const oct of [1,2,3,4,5]){
 const th=hand==="left"?"มือซ้าย":"มือขวา";
 const start=pitches[i]+12*oct;
 for(const [s,steps] of Object.entries(shapes)){
  const names=[r,r.replace("#","♯").replace("b","♭"),r.toLowerCase()];
  for(const n of names)for(const q of [
    n+" "+s+" chord", "คอร์ด "+n+" "+s, "สอนคอร์ด"+n+" "+s+" หน่อย",
    "Play "+n+" "+s+" chord","ขอคอร์ด "+n+" "+s+" กดยังไง","คอรด์ "+n+" "+s
  ]) {
   run(q+" "+hand+" hand octave "+oct,hand,steps,start,false);
   run(q+" "+th+" ออกเทฟ "+oct,hand,steps,start,false);
  }
 }
 for(const [s,steps] of Object.entries({major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],"harmonic minor":[2,1,2,2,1,3,1],dorian:[2,1,2,2,2,1,2],mixolydian:[2,2,1,2,2,1,2]})){
   for(const down of [true,false]){
     run(r+" "+s+" scale "+hand+" octave "+oct+(down?" descending":" ascending"),hand,steps,start,down);
     run("สเกล "+r+" "+s+" "+th+" ออกเทฟ "+oct+(down?" ขาลง":" ขาขึ้น"),hand,steps,start,down);
   }
 }
}
assert.ok(cases.size>=100000);
for(const [q,notes] of Object.entries({"คอร์ดซีเมเจอร์กดยังไง":"C E G","สเกลบีแฟลตเมเจอร์":"Bb C D Eb F G A Bb","C7(#9)":"C E G Bb D#","Csus2":"C D G","C13":"C E G Bb D F A","คอร์ดเอไมเนอร์":"A C E"}))assert.equal(t(q)?.spelled.join(" "),notes,q);
const c=t("C major chord");
for(const change of [{notes:["C4","E3","G4"]},{notes:["C4","E4","F4"],spelled:["C","E","F"]},{hand:"left"},{turn:1},{notes:["C4","G4","E4"],spelled:["C","G","E"]}])assert.ok(!v({...c,...change}));
for(const q of ["C major","C7alt","C/D","C chord 4th inversion","C major scale left hand right hand"])assert.ok(!t(q)&&clarification(q,"th"),q);
assert.equal(screen("C major chord: E G C","right","en").seq.notes.join(" "),"E4 G4 C5");
assert.equal(screen("C major chord: C E G C","right","en").corrected,false);
assert.equal(screen("คอร์ด C เมเจอร์ ประกอบด้วย C E F\nตัวสุดท้าย F","right","th").text,"C major chord · C E G");
assert.ok(screen("C major chord: C, E, F (together)","right","en").corrected);
globalThis.localStorage={data:new Map(),getItem(k){return this.data.get(k)},setItem(k,v){this.data.set(k,v)}};
saveResult("a",c,1,"E"); assert.match(progressHint("a",c,"th"),/E/);assert.equal(progressHint("b",c,"th"),"");
for(const topic of ["นับจังหวะ","อ่านโน้ตเบื้องต้น","ฝึกหู","วางมือและใช้นิ้ว"])assert.ok(lessonCard(topic,"th"));
console.log(cases.size,"distinct questions and regression checks passed");
assert.equal(t(resolveFollowUp("คอร์ด","C major")).notes.join(),"C4,E4,G4");
assert.equal(t(resolveFollowUp("สเกล","D minor")).notes[0],"D4");
assert.equal(t(resolveFollowUp("แจ๊ส","C melodic minor scale ลง")).spelled[1],"B");
assert.equal(t(resolveFollowUp("คลาสสิก","C melodic minor scale ลง")).spelled[1],"Bb");
