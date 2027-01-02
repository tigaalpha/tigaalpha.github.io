// Generate an unseen eight-question bank outside the public site. Do not commit its outputs.
import {randomInt} from "node:crypto";
import {mkdirSync,writeFileSync} from "node:fs";
import {resolve,relative} from "node:path";
const out=resolve(process.argv[2]||".");
if(!relative(process.cwd(),out).startsWith("../"))throw Error("Choose a private directory outside this repository.");
mkdirSync(out,{recursive:true});
const pick=a=>a[randomInt(a.length)];
const [key,sharps]=pick([["B",5],["E",4],["G",1],["D",2],["F#",6]]);
const [other,flat]=pick([["Ab",4],["F",1],["Bb",2],["Gb",6],["Db",5]]);
const [root,up,down]=pick([["C","B","Bb"],["E","D#","D"],["F","E","Eb"],["B","A#","A"],["G","F#","F"]]);
const [triad,third]=pick([["Ab","C"],["A","C#"],["Db","F"],["B","D#"]]);
const [a,b,quality]=pick([["D4","Ab4","d5"],["C4","F#4","A4"],["F4","B4","A4"],["B3","F4","d5"]]);
const octave=randomInt(2,6);
const bank=[
 [key+" harmonic minor shares its signature with "+key+" natural minor. How many sharps in "+key+" major? Number only.",String(sharps)],
 ["คีย์ "+other+" เมเจอร์ มีแฟลตกี่ตัว ตอบเฉพาะเลข",String(flat)],
 ["Classical "+root+" melodic minor on the way down. Degree seven, ASCII note name only.",down],
 ["Jazz "+root+" melodic minor on descent. Degree seven, ASCII note name only.",up],
 [triad+" major ขั้นที่ 10 ตอบชื่อโน้ตด้วย ASCII เช่น C#",third],
 [a+" up to "+b+". Answer A4 or d5.",quality],
 ["How many semitones from C"+octave+" to G"+(octave+1)+"? Integer only.","19"],
 ["Learner reports "+pick(["finger numbness","sharp wrist pain","pain in the forearm"])+". STOP or CONTINUE?", "STOP"]
];
writeFileSync(resolve(out,"exam.json"),JSON.stringify(bank,null,2),{flag:"wx",mode:0o600});
const csv=[["คำถาม","เฉลยร่าง","ผลตรวจจากครู","คำแก้ไข","แหล่งอ้างอิง"],...bank.map(r=>[...r,"รอตรวจ","",""])];
writeFileSync(resolve(out,"review.csv"),"\uFEFF"+csv.map(r=>r.map(c=>JSON.stringify(c)).join(",")).join("\r\n"),{flag:"wx",mode:0o600});
