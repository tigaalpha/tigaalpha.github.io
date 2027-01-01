import assert from "node:assert/strict";
import {build} from "esbuild";
const b=await build({stdin:{contents:["answer","check","theory","curriculum"].map(m=>'export * from "./tutor-'+m+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {directLesson,screenReply,signature,saveResult,progressHint}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
for(const [bad,expected] of [
 ["C major chord: C E G. The fifth is A.","5 = G"],
 ["คอร์ด C เมเจอร์ ประกอบด้วย C E G และมีคู่ห้าเป็น A","5 = G"],
 ["C major scale: C D E F G A B C. มีชาร์ป 3 ตัว","· 0"],
 ["Middle C is C5","C4"],
 ["Ab major has 2 flats","4 ♭"],
 ["B minor scale. The sixth is A","6 = G"],
 ["D major. ขั้นที่เจ็ดคือ F","7 = C#"]
]){
 const a=screenReply(bad,"right","th");
 assert.ok(a?.corrected&&a.text.includes(expected)&&!a.seq,bad);
}
for(const good of ["C major has 0 sharps","Bb major has 2 flats","F# major. The seventh is E#","Middle C is C4","A harmonic minor scale. The seventh is G#"])assert.ok(!screenReply(good,"right","en")?.corrected,good);
assert.deepEqual(signature("Cb",false).notes,["Cb","Db","Eb","Fb","Gb","Ab","Bb"]);
const ask=q=>directLesson("",q,"th")?.text;
assert.match(ask("C/E กับ C/G ต่างกันยังไง"),/เบส E[\s\S]*เบส G/);
assert.match(ask("F# major ขั้นที่ 7"),/E#/);
assert.match(ask("G minor มีแฟลตกี่ตัว"),/Bb Eb/);
assert.match(ask("C major vs A minor scale ปวดข้อมือ"),/หยุด/);
const map=new Map();
globalThis.localStorage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)};
const d={hand:"left",label:"C major",request:"C major scale"};
saveResult("abc",d,1,"G3",{misses:["G3"]});
assert.match(progressHint("abc",d,"th"),/G3/);
assert.equal(progressHint("xyz",d,"th"),"");
for(let i=0;i<3;i++)saveResult("abc",d,0,"");
assert.match(progressHint("abc",d,"th"),/ขั้นสูง/);
console.log("Phase 5 teaching checks passed");
