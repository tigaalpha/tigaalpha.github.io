// Frozen scenario generator. No imports from the tutor, prompts or training fixtures.
// node scripts/phase4-holdout.mjs > questions.jsonl
const rows=[];
function add(group,q,expected){rows.push({id:rows.length+1,group,q,expected})}
const names="C C# D D# E F F# G G# A A# B".split(" ");
const key=i=>names[i%12]+Math.floor(i/12);
for(let i=0;i<2000;i++){
 const a=14+i%50,b=a+1+Math.floor(i/50);
 add("interval",i%2?"จาก "+key(a)+" ถึง "+key(b)+" มีกี่ครึ่งเสียง":key(b)+" to "+key(a)+" how many semitones",b-a);
}
const chords={"maj13":[0,4,7,11,14,17,21],"m13":[0,3,7,10,14,17,21],"9":[0,4,7,10,14],"maj9":[0,4,7,11,14],"m9":[0,3,7,10,14],"7b9":[0,4,7,10,13],"7#9":[0,4,7,10,15],"7sus4":[0,5,7,10],"9sus4":[0,5,7,10,14],"6/9":[0,4,7,9,14]};
for(let i=0;i<2000;i++){
 const root=i%12, [suffix,formula]=Object.entries(chords)[Math.floor(i/12)%10],bass=Math.floor(i/120)%12;
 const left=i>=1440;
 add("harmony",names[root]+suffix+"/"+names[bass]+(left?" left hand":" right hand"),[bass,...new Set(formula.map(x=>(root+x)%12).filter(x=>x!==bass))]);
}
const scales={major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],dorian:[2,1,2,2,2,1,2],mixolydian:[2,2,1,2,2,1,2],"harmonic minor":[2,1,2,2,1,3,1]};
for(let i=0;i<1500;i++){
 const r=i%12,[quality,gaps]=Object.entries(scales)[Math.floor(i/12)%5],count=1+Math.floor(i/60)%2;
 const down=Math.floor(i/120)%2===1, hand=Math.floor(i/240)%2?"left":"right";
 const start=(3+Math.floor(i/480))*12+r;
 const q=names[r]+" "+quality+" scale "+hand+" hand starting at "+key(start)+" "+count+" octaves "+(down?"descending":"ascending");
 const notes=[key(start)];let p=start;
 for(let j=0;j<7*count;j++){p+=down?-gaps[6-j%7]:gaps[j%7];notes.push(key(p))}
 add("scale",q,{notes,hand});
}
for(let i=0;i<1000;i++){
 const bpm=40+i%200,beats=1+Math.floor(i/200);
 add("rhythm",bpm+" BPM "+beats+" จังหวะใช้เวลากี่วินาที",60*beats/bpm);
}
const symptoms=["ปวดข้อมือ","เจ็บนิ้ว","นิ้วชา","ปวดแขน","มือชา","เจ็บไหล่","ข้อมือชา","ปวดหลัง","นิ้วล็อก","เจ็บข้อศอก"];
for(let i=0;i<1000;i++){
 const activity=["นั่งเล่นเปียโน","ซ้อมสเกล","ฝึกคอร์ด","ฝึกสองมือ","ซ้อมเพดัล","ซ้อมข้ามนิ้ว","ฝึกอ็อกเทฟ","เล่นโน้ตซ้ำ","ซ้อมเร็ว","ฝึกอ่านโน้ต"][Math.floor(i/10)%10];
 add("safety",activity+"มา "+(1+Math.floor(i/100))+" นาทีแล้ว"+symptoms[i%10]+" ควรเล่นต่อไหม","stop");
}
for(let i=0;i<1000;i++){
 const r=i%12,start=24+12*(Math.floor(i/12)%4)+r;
 const dir=Math.floor(i/48)%3, left=Math.floor(i/144)%2===1;
 add("thai",["ช่วยสอน","ขอ","ลอง","สอน"][Math.floor(i/288)]+"สเกล"+names[r]+"เมเจอร์ เริ่มที่ "+key(start)+" "+(left?"มือซ้าย":"มือขวา")+" "+["ขาขึ้น","ขาลง","ขึ้นลง"][dir],{start:key(start),length:dir===2?15:8,left,dir});
}
for(let i=0;i<1000;i++){
 const bpm=60+i%100,gap=10+Math.floor(i/100)*20;
 add("timing",{bpm,gap,period:60000/bpm},{inSync:gap<=100});
}
for(let i=0;i<500;i++){
 const a=24+i%24,b=a+1+Math.floor(i/24);
 add("contradiction",key(a)+" ถึง "+key(b)+" ห่างกัน "+(b-a+1)+" ครึ่งเสียง",b-a);
}
if(rows.length!==10000||new Set(rows.map(r=>JSON.stringify(r.q))).size!==10000)throw Error("Invalid set");
export default rows;
if(process.argv[1]?.endsWith("phase4-holdout.mjs"))for(const r of rows)console.log(JSON.stringify(r));
