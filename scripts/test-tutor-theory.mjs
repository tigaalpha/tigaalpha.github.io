// Independent interval oracle: stack major/minor thirds, walk whole/half steps.
import {build} from "esbuild";
import assert from "node:assert/strict";
const b=await build({entryPoints:["tutor-theory.ts"],bundle:true,format:"esm",write:false});
const {theoryDemo,verified,checkClaim,explain}=await import("data:text/javascript;base64,"+Buffer.from(b.outputFiles[0].contents).toString("base64"));
const letters="CDEFGAB", chroma="C C# D D# E F F# G G# A A# B".split(" ");
const pc=n=>chroma.indexOf(n[0])+[...n.slice(1)].reduce((v,c)=>v+({b:-1,"#":1}[c]),0);
let count=0;
for (const l of letters) for(const a of ["","b","#"]) for(const hand of ["left","right"]){
 const root=l+a;
 function test(q,indices,scale=false) {
   const d=theoryDemo(q,hand);
   assert.ok(verified(d),q);
   assert.equal(d.mode,scale?"scale":"chord",q);
   assert.equal(d.notes.length,indices.length,q);
   let prev=-1;
   for(const [j,[degree,p]] of indices.entries()){
     const n=d.spelled[j], k=d.notes[j];
     assert.equal(n[0],letters[(letters.indexOf(l)+degree)%7],q);
     const pitch=(pc(root)+p+24)%12;
     assert.equal((pc(n)+24)%12,pitch,q);
     assert.equal(k.slice(0,-1),chroma[pitch],q);
     const abs=Number(k.at(-1))*12+pitch;
     if(!j) assert.equal(abs,(hand==="left"?36:48)+pitch,q);
     else assert.ok(abs>prev && abs-prev===p-indices[j-1][1],q);
     prev=abs;
   }
   assert.ok(explain(d,"th",true).includes(d.spelled.join(" · ")));
   assert.ok(!verified(d,["X",...d.spelled.slice(1)]));
   count++;
 }
 for(const [quality,pattern] of Object.entries({major:"43",minor:"34",diminished:"33",augmented:"44",maj7:"434",m7:"343",7:"433",dim7:"333",m7b5:"334"})){
   let p=0;
   const tones=[[0,0],...[...pattern].map((v,i)=>[2*i+2,p+=Number(v)])];
   for(let i=0;i<tones.length;i++){
     const arr=tones.slice(i).concat(tones.slice(0,i).map(([k,v])=>[k,v+12]));
     const en=[""," first inversion"," second inversion"," third inversion"][i];
     const th=i?" กลับเสียงครั้งที่ "+i:"";
     for(const name of [root,a?root.replace("#","♯").replace("b","♭"):l.toLowerCase()]){
       for(const q of [name+" "+quality+" chord"+en, "คอร์ด "+name+" "+quality+th,
          "Play "+name+" "+quality+" chord"+en+"?", "สอนคอร์ด "+name+" "+quality+th+" หน่อย"])test(q,arr);
     }
   }
   if(tones.length===4)test(root+" "+quality+" shell voicing",[tones[0],tones[1],tones[3]]);
 }
 for(const [quality,pattern] of Object.entries({major:"2212221",minor:"2122122","harmonic minor":"2122131","melodic minor":"2122221",dorian:"2122212",mixolydian:"2212212"})){
   let p=0;
   const arr=[[0,0],...[...pattern].map((v,i)=>[i+1,p+=Number(v)])];
   for(const q of [root+" "+quality+" scale","สเกล "+root+" "+quality, "Play "+root+" "+quality+" scale","สอนสเกล "+root+" "+quality+" หน่อย"]) test(q,arr,true);
 }
}
for(const [q,expected] of Object.entries({"C/E":"E G C","C/G":"G C E","C7":"C E G Bb","Cm7":"C Eb G Bb","F major scale":"F G A Bb C D E F","Cmaj7 shell voicing":"C E B","คอร์ด C เมเจอร์ พลิกกลับครั้งที่ 1":"E G C"}))assert.equal(theoryDemo(q)?.spelled.join(" "),expected,q);
for(const q of ["C/D","C chord third inversion","C7 and G7","C major","C major chord vs C minor chord","C major scale first inversion"])assert.equal(theoryDemo(q),null,q);
assert.equal(checkClaim("C major chord: C E F").corrected,true);
assert.equal(checkClaim("C major chord: C E G").corrected,false);
console.log(count,"matrix cases passed plus targeted checks");
