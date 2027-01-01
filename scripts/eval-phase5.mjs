// Deterministic component matrix. Cases include perturbations, not independent learner questions.
import {build} from "esbuild";
const b=await build({stdin:{contents:["answer","facts","guidance","theory","timing","check"].map(m=>'export * from "./tutor-'+m+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {screenReply,aligned,guidedDemo,carryQuestion,pairOK,timingReport,factLesson,theoryDemo,drillFingers}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
const roots="C C# Db D D# Eb E F F# Gb G G# Ab A A# Bb B Cb B# E# Fb".split(" ");
const pitches=[0,1,1,2,3,3,4,5,6,6,7,8,8,9,10,10,11,11,0,5,4];
const keys="C C# D D# E F F# G G# A A# B".split(" ");
const shapes={
 major:[4,3],minor:[3,4],dim:[3,3],aug:[4,4],sus2:[2,5],sus4:[5,2],add9:[4,3,7],
 7:[4,3,3],maj7:[4,3,4],m7:[3,4,3],m7b5:[3,3,4],dim7:[3,3,3],
 9:[4,3,3,4],11:[4,3,3,4,3],13:[4,3,3,4,3,4],maj9:[4,3,4,3],m9:[3,4,3,4],
 "7b9":[4,3,3,3],"7#9":[4,3,3,5],"7b5":[4,2,4],"7#5":[4,4,2],"7#11":[4,3,3,8],"7b13":[4,3,3,10]
};
function test(group,n,fn){
 let errors=0;
 for(let i=0;i<n;i++)try{if(!fn(i))throw Error("unexpected result")}catch(e){if(errors++<2)console.error(group,i,e.message)}
 console.log(group,n-errors,n);
 if(errors)process.exitCode=1;
}
test("duration",50000,i=>{
 const tempo=40+i%250,beats=1+Math.floor(i/250);
 const s=factLesson(tempo+" BPM "+beats+" จังหวะใช้เวลากี่วินาที","th")?.text;
 return Math.abs(Number(s?.match(/≈ ([\d.]+)/)?.[1])-60*beats/tempo)<.000051;
});
const key=n=>keys[n%12]+Math.floor(n/12);
function chord(i,thai){
 const r=i%21, [quality,gaps]=Object.entries(shapes)[Math.floor(i/21)%23];
 const oct=1+Math.floor(i/483)%5,left=Math.floor(i/2415)%2;
 const variant=Math.floor(i/4830);
 const name=roots[r]+" "+quality;
 const q=(thai?["คอรด ","คอรด์ ","คอร์ด ","คอร์ท ","คอด ","สอนคอร์ด ","ขอคอร์ด "][variant]+name:
 ["","Play ","play ","PLAY ","คอร์ด ","สอนคอร์ด "][variant%6]+name+" chord")+
 (thai||variant>=6?(left?" มือซ้าย":" มือขวา")+" ออกเทฟ ":(left?" left":" right")+" hand octave ")+oct;
 const d=theoryDemo(q);
 let x=pitches[r]+12*oct;
 return d&&aligned(d)&&d.hand===(left?"left":"right")&&d.notes.join()===[x,...gaps.map(g=>x+=g)].map(key).join();
}
test("harmony",50000,i=>chord(i,false));
test("Thai",30000,i=>chord(i,true));
const scale=i=>{
 const r=i%12,start=(2+Math.floor(i/12)%4)*12+r;
 const left=Math.floor(i/48)%2,down=Math.floor(i/96)%2;
 const request=keys[r]+" major scale "+(left?"left":"right")+" hand starting at "+key(start)+(down?" descending":" ascending");
 return guidedDemo(request,"right");
};
const cache=Array.from({length:192},(_,i)=>scale(i));
test("scale and finger validation",40000,i=>{
 const d=cache[i%192],f=Array.from({length:8},(_,j)=>1+(Math.floor(i/192/5**j)%5));
 const j=Math.floor(i/192)%8;
 if(i%3)f[j]=i%2?6:0;
 // A digit in 1..5 alone does not make a scale fingering valid.
 const patterns=d.hand==="left"
   ? ["54321321","32143213","54321321","32143213","54321321","54321321","43213214","54321321","32143213","54321321","32143213","43214321"]
   : ["12312345","23123412","12312345","31234123","12312345","12341234","23412312","12312345","34123123","12312345","21231234","12312345"];
 const base=[...patterns[i%12]].map(Number),expected=d.down?[...base].reverse():base;
 return drillFingers(d,base)?.join()===expected.join()&&aligned(d,expected)
   &&!!drillFingers(d,f)===(f.join()===base.join())&&aligned(d,f)===(f.join()===expected.join());
});
test("technique timing",20000,i=>{
 const gap=i%200,bpm=40+Math.floor(i/200);
 return pairOK(10,10+gap)===(gap<=100)&&timingReport([0,60000/bpm+gap],bpm).deviation===gap;
});
test("contradictions",30000,i=>{
 const a=10+i%60,n=1+Math.floor(i/60)%25,b=a+n;
 const q=key(a)+" → "+key(b)+" ↑ = "+(n+1+Math.floor(i/1500))+" ครึ่งเสียง";
 return screenReply(q,"right","th")?.text.includes("= "+n+" ครึ่งเสียง");
});
test("context",20000,i=>{
 const r=roots[i%21],quality=Object.keys(shapes)[Math.floor(i/21)%23],oct=1+Math.floor(i/483)%5;
 const left=Math.floor(i/2415)%2,request=r+" "+quality+" chord octave "+oct;
 const tail=["","again ","now ","using ","with "][Math.floor(i/4830)]+(left?"left":"right")+" hand";
 const d=guidedDemo(carryQuestion(tail,[{seq:{request}}]),"right");
 return d?.hand===(left?"left":"right")&&d.notes[0]===key(pitches[i%21]+oct*12)&&d.quality===theoryDemo(request)?.quality;
});
test("sampler key mapping",10000,i=>{
 const d=cache[i%192],notes=[...d.notes],j=Math.floor(i/192)%8;
 notes[j]=keys[(keys.indexOf(notes[j].slice(0,-1))+Math.floor(i/1536)+1)%12]+notes[j].slice(-1);
 return aligned(d)&&!aligned({...d,notes});
});
