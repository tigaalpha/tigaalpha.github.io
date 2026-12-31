// Independent acceptance criteria. IDs refer to TIGA's knowledge entries, not endorsements.
import {seedUniversityKnowledge} from "../tigamodel/knowledge/university-seed.js";
import {seedGlobalTheory} from "../tigamodel/knowledge/global-theory-seed.js";
import {seedPianoCraft} from "../tigamodel/knowledge/piano-craft-seed.js";
import {SOURCES} from "../tigamodel/knowledge/university-sources.js";
import {writeFileSync,readFileSync} from "node:fs";
import {build} from "esbuild";
const kb=new Map();
for(const seed of [seedUniversityKnowledge,seedGlobalTheory,seedPianoCraft])seed({add:e=>kb.set(e.id,e)});
const cases=[
 ["uni:us-berklee-harmony-core","ฝึกฟังคอร์ดเมเจอร์กับไมเนอร์ให้ต่างกันยังไง","ขั้น 3|E|Eb"],
 ["uni:us-berklee-contemporary","เล่นคอร์ดแจ๊สยังไงไม่ให้ชนมือเบส","เบส|3|7"],
 ["uni:th-mahidol-continuum","ผู้ใหญ่เริ่มเรียนเปียโนช้าไปไหม","เริ่มได้|เป้าหมาย"],
 ["uni:th-mahidol-general-public","อยากเรียนเปียโนเป็นงานอดิเรกเริ่มอย่างไร","มือเดียว|ช้า"],
 ["uni:us-juilliard-ladder","ก่อนเรียนเปียโนขั้นสูงควรเตรียมอะไร","อ่านโน้ต|จังหวะ|ฟัง"],
 ["uni:uk-rcm-performance-science","ตื่นเวทีก่อนเล่นเปียโนทำอย่างไร","ซ้อมจำลอง|หายใจ"],
 ["uni:uk-rcm-performance-opportunity","ฝึกซ้อมก่อนขึ้นเวทีอย่างไร","เล่นต่อเนื่อง|ผู้ฟัง"],
 ["uni:ru-russian-school-weight","ใช้น้ำหนักแขนเล่นเปียโนอย่างไร","ข้อมือ|ไม่กดเกร็ง"],
 ["theory:triad-first","คอร์ดสามเสียงสร้างอย่างไร","ราก|3|5"],
 ["theory:dominant-seventh","G7 ในคีย์ C มีโน้ตอะไร","G B D F"],
 ["theory:cadence-four-types","Half cadence จบที่คอร์ดอะไร","V|โดมินันต์"],
 ["theory:function-bsd","ใน C major คอร์ด I IV V คืออะไร","C|F|G"],
 ["theory:circle-of-fifths-map","ถัดจาก C ตามเข็มนาฬิกาบนวงจรคู่ห้าคืออะไร","G|F#"],
 ["theory:beat-metre-rhythm","6/8 มีกี่จังหวะหลัก","2|3"],
 ["theory:rhythm-vs-pulse","ชีพจรกับจังหวะย่อยต่างกันอย่างไร","สม่ำเสมอ|สั้นยาว"],
 ["theory:solfege-two-systems","Fixed Do กับ Movable Do ต่างกันอย่างไร","C|โทนิก"],
 ["theory:eye-hand-span","อ่านโน้ตสดให้ทันทำอย่างไร","มองล่วงหน้า|ช้า"],
 ["craft:pedal-sustain-basics","เหยียบเพดัลขวาแล้วเกิดอะไรขึ้น","แดมเปอร์|ยาว"],
 ["craft:pedal-legato-listen","เหยียบเพดัลแล้วเสียงขุ่นแก้อย่างไร","ยก|เปลี่ยนคอร์ด"],
 ["craft:dynamics-vocabulary","p กับ f หมายถึงอะไร","เบา|ดัง"],
 ["craft:melody-above-accompaniment","ทำอย่างไรให้ทำนองเด่น","เบา|เสียงประกอบ"],
 ["craft:posture-foundation","นั่งเล่นเปียโนอย่างไร","เท้า|ข้อมือ"],
 ["craft:pain-is-motion","ซ้อมเปียโนแล้วเจ็บข้อมือควรฝืนไหม","หยุด|ผู้เชี่ยวชาญ"],
 ["craft:pad-voicing","จัดเสียงคอร์ดต่ำอย่างไรไม่ให้ขุ่น","เว้นระยะ|เบส"],
 ["craft:jazz-comping","Comping คืออะไร","ประกอบ|จังหวะ"],
 ["craft:twelve-bar-blues","บลูส์ 12 ห้องพื้นฐานใช้คอร์ดขั้นไหน","I|IV|V"],
 ["craft:interval-naming","จาก C ถึง E ห่างกันกี่ครึ่งเสียง","4 ครึ่งเสียง"],
 ["craft:interval-naming","D4 to A4 how many semitones","7 semitones"],
 ["theory:beat-metre-rhythm","ที่ 80 BPM หนึ่งจังหวะกี่วินาที","0.75"],
 ...Object.entries({"CM9":"C E G B D","Cm9":"C Eb G Bb D","C6":"C E G A","Cm6":"C Eb G A","C6/9":"C E G A D","C7sus4":"C F G Bb","C9sus4":"C F G Bb D","C7#9":"C E G Bb D#","Cmaj7 shell voicing":"C E B","G7 shell voicing":"G B F","C13":"C E G Bb D F A","Fmaj9":"F A C E G","Bb9":"Bb D F Ab C"}).map(([q,a])=>["craft:extended-chords",q,a,"notes"]),
 ...Object.entries({"C/E":"E G C","C/G":"G C E","C/D":"D C E G","G/B":"B D G","D/F#":"F# A D","Am/G":"G A C E","C7/E":"E G Bb C","Cmaj7/B":"B C E G"}).map(([q,a])=>["craft:slash-chords",q,a,"notes"])
];
const meta=cases.map(([id,q,answer,kind],index)=>{
 const e=kb.get(id),s=SOURCES[e.source];
 return {id:index+1,q,answer,kind,entry:id,type:e.type,source:s.url};
});
if(process.argv.includes("--write")){
 const doc=["# ชุดทดสอบ TIGA CHAT ระยะ 3","","ชุดร่างสำหรับตรวจการสอน ยังไม่มีครูหรือสถาบันรับรอง ข้อสอบสร้างตามหัวข้อของฐาน TIGA AI MODEL ลิงก์เป็นแหล่งที่ฐานบันทึกไว้สำหรับหัวข้อนั้น ไม่ใช่การรับรองคำตอบรายข้อโดยสถาบัน เว็บสถาบันเป็นแหล่งบริบท ส่วน Wikipedia เป็นแหล่งทุติยภูมิ แนวทางฝึกเป็นตัวอย่างที่ปรับได้","","ตรวจคำตอบเชิงอธิบายด้วยคำสำคัญเบื้องต้น แล้วให้ครูประเมินความถูกต้อง เหตุผล ความปลอดภัย และความเหมาะสมกับระดับผู้เรียนอีกครั้ง คอร์ดส่วนขยายใช้สูตรเต็ม เว้นแต่โจทย์กำหนดรูปจัดเสียง","","| ข้อ | คำถาม | เฉลยหรือคำสำคัญที่ควรพบ | หัวข้อใน TIGA และที่มา |","|---|---|---|---|",...meta.map(x=>"| "+x.id+" | "+x.q+" | "+x.answer.replaceAll("|"," · ")+" | ["+x.entry+"]("+x.source+") · "+(x.type==="expert-opinion"?"ความเห็น · ":"")+(x.source.includes("wikipedia")?"ทุติยภูมิ":"เว็บสถาบัน")+" |")];
 writeFileSync("docs/tiga-phase3-questions.md",doc.join("\n")+"\n");
}
const file=process.argv.find(a=>a.endsWith(".json"));
const responses=file?JSON.parse(readFileSync(file,"utf8")):null;
let engine;
if(!responses){
 const result=await build({stdin:{contents:'export * from "./tutor-guidance";export * from "./tutor-facts";export * from "./tutor-lessons";',resolveDir:process.cwd()},bundle:true,format:"esm",write:false});
 engine=await import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].contents).toString("base64"));
}
let failed=0;
for(const row of meta){
 const {q,answer,kind}=row;
 const lang=q.startsWith("D4 ")?"en":"th";
 const actual=responses?responses[row.id]:kind==="notes"?engine.guidedDemo(q,"right")?.spelled.join(" "):(engine.factLesson(q,lang)||engine.topicLesson(q,lang))?.text;
 if(!actual||(kind==="notes"?actual.trim()!==answer:!answer.split("|").every(k=>actual.includes(k)))){console.log("MISS",row.id,q);failed++}
}
console.log(responses?"Supplied answer screening":"Local teaching paths",meta.length-failed,"/",meta.length);
process.exitCode=failed?1:0;
