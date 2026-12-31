import {build} from "esbuild";
import assert from "node:assert/strict";
const result=await build({stdin:{contents:['guidance','facts','lessons','theory','curriculum'].map(n=>'export * from "./tutor-'+n+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {guidedDemo:g,safeReview,screenReply,carryQuestion,reviewPlan,saveResult,topicLesson,wrongFact}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString("base64"));
const seq=g("C major chord","right");
const r=safeReview(null,"C major chord: C E G\n[? Which is the third? | *F | E | D]","en",10);
assert.equal(r.opts[r.answer],"E");
assert.ok(!screenReply("C major chord: C E G\n[? Which is the third? | *F | E | D]","right","en").text.includes("*F"));
assert.match(wrongFact("คีย์เปียโนมาตรฐานมี 89 คีย์","th").text,/88/);
assert.match(wrongFact("A standard piano has 89 keys","en").text,/88/);
assert.match(screenReply("C major chord: C E G\nC ถึง E ห่างกัน 3 ครึ่งเสียง","right","th").text,/4 ครึ่งเสียง/);
assert.equal(wrongFact("C to E is 4 semitones","en"),null);
assert.match(screenReply("คอร์ด C เมเจอร์ประกอบด้วย C E และ F","right","th").text,/C E G/);
const q=carryQuestion("ขอคอร์ดเดิมแต่ใช้มือซ้าย",[{seq}]);
assert.equal(g(q,"right").notes[0],"C3");
for(const name of ["สเกล C เมเจอร์ขึ้นลง สองมือ","C major scale up and down both hands"]){
 const s=g(name,"right");assert.equal(s.notes.length,15);assert.equal(s.notes[7],"C5");assert.equal(s.notes[14],"C4");assert.equal(s.partner[7],"C4");
}
for(const [name,notes] of Object.entries({"C jazz voicing":null,"Cmaj7 jazz voicing":"C E B","C minor 9 chord":"C Eb G Bb D","CM9":"C E G B D","Cm9":"C Eb G Bb D","C6/9":"C E G A D","Cm/G":"G C Eb","C/D":"D C E G"})){
 assert.equal(g(name,"right")?.spelled.join(" ")??null,notes,name);
}
for(const question of ["พอซ้อมแล้วปวดข้อมือทำยังไงดี","ฝึกอ่านโน้ตให้ทันยังไง","เพดัลขวาทำงานยังไง","มือซ้ายเสียงประกอบดังไป","ก่อนแสดงแล้วตื่นเวที","6/8 นับยังไง","โตแล้วเริ่มเปียโนได้ไหม"])assert.ok(topicLesson(question,"th"),question);
globalThis.localStorage={data:new Map(),getItem(k){return this.data.get(k)},setItem(k,v){this.data.set(k,v)}};
saveResult("a",seq,2,"E",{misses:["E4","E4"]});
assert.match(reviewPlan("a","แผนฝึก","th").text,/E4/);
assert.doesNotMatch(reviewPlan("b","แผนฝึก","th").text,/E4/);
console.log("Phase 3 regression checks passed");
