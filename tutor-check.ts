// Derive key spellings from the circle of fifths independently of the interval engine.
const major="Cb Gb Db Ab Eb Bb F C G D A E B F# C#".split(" ");
const minor="Ab Eb Bb F C G D A E B F# C# G# D# A#".split(" ");
const letters="CDEFGAB";
export function signature(root:string,min:boolean){
 const i=(min?minor:major).indexOf(root);
 if(i<0)return null;
 const n=i-7, altered=(n<0?"BEADGCF":"FCGDAEB").slice(0,Math.abs(n));
 const key=(c:string)=>c+(altered.includes(c)?n<0?"b":"#":"");
 const notes=Array.from({length:7},(_,j)=>key(letters[(letters.indexOf(root[0])+j)%7]));
 return {n,notes,signs:[...altered].map(key)};
}
export function cleanMusic(q:string){
 return q.replace(/♯/g,"#").replace(/♭/g,"b").replace(/เมเจอ(?:ร์|ร)?|เมเจอร์์/g,"major").replace(/ไมเนอ(?:ร์|ร)?/g,"minor")
 .replace(/ชาร์ป|ช้าป|ชาร์พ/g,"sharp").replace(/แฟลต|แฟลท/g,"flat");
}
const context=/\b([A-G][#b]?)\s*(major|minor)\b/i;
function keyOf(s:string){
 const m=cleanMusic(s).match(context);
 if(!m)return null;
 const root=m[1][0].toUpperCase()+m[1].slice(1);
 const min=m[2].toLowerCase()==="minor";
 const k=signature(root,min);
 return k&&{...k,label:root+(min?" minor":" major")};
}
function describe(k,th:boolean){
 return k.label+" · "+(th?"เครื่องหมายประจำกุญแจ":"Key signature")+" · "+Math.abs(k.n)+(k.n===0?"":k.n>0?" ♯":" ♭")+" "+k.signs.join(" ");
}
const ord="first second third fourth fifth sixth seventh".split(" ");
const thai="หนึ่ง สอง สาม สี่ ห้า หก เจ็ด".split(" ");
export function factGuard(raw:string,lang:string){
 const text=cleanMusic(raw.replace(/\*\*/g,""));
 const th=lang==="th";
 let k=null,modified=false;
 for(const s of text.split(/[.!?;\n]+/)){
   if(/(?:middle\s*c|โดกลาง|ซีกลาง)\s*(?:is|คือ|=|:|อยู่ที่)\s*C(?!4)[0-9]/i.test(s)&&!/midi software|yamaha|alternative|บางระบบ/i.test(s))
     return "Middle C = C4 (Scientific Pitch Notation) · MIDI 60";
   const current=keyOf(s);
   if(current){k=current;modified=/harmonic|melodic|ฮาร์โมนิก|เมโลดิก/i.test(s)}
   if(!k||/\b[A-G][#b]?\s*(major|minor)\b.*\b[A-G][#b]?\s*(major|minor)\b/i.test(s))continue;
   const count=s.match(/(?:has|contains|มี|signature\s*[:=])\s*(\d+)\s*(sharp|flat)|(?:มี|has)\s*(sharp|flat)s?\s*(\d+)/i);
   if(count&&(!modified||/signature|ประจำกุญแจ/i.test(s))&&!/chord|คอร์ด|ไม่มี/i.test(s)){
     const n=Number(count[1]||count[4])*((count[2]||count[3]).toLowerCase()==="flat"?-1:1);
     if(n!==k.n)return describe(k,th);
   }
   if(modified||/\bminor\s+(?:chord|triad).*seventh/i.test(s)||/altered|augmented|diminished|raised|lowered|secondary|dominant|sus|maj7|minor seventh|ขั้นคู่/i.test(s))continue;
   for(const m of s.matchAll(/(?:ขั้นที่|คู่|degree\s*|ขั้น)\s*([1-7]|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด)|\b(first|second|third|fourth|fifth|sixth|seventh)\b/gi)){
     const note=s.slice(m.index!+m[0].length).match(/^\s*(?:scale degree|degree|note)?\s*(?:is|คือ|เป็น|=|:)\s*([A-G][#b]?)(?![a-zA-Z#])/);
     const i=m[2]?ord.indexOf(m[2].toLowerCase()):thai.includes(m[1])?thai.indexOf(m[1]):Number(m[1])-1;
     const idx=i;
     if(note&&note[1]!==k.notes[idx])return k.label+" · "+(th?"ขั้นที่ ":"Degree ")+(idx+1)+" = "+k.notes[idx];
   }
 }
 return null;
}
export function keyLesson(q:string,lang:string){
 const s=cleanMusic(q),th=lang==="th";
 if(/middle\s*c|โดกลาง|ซีกลาง/i.test(s)&&/C\d|octave|เลข|หมายเลข|อ็อกเทฟ/i.test(s)&&!/(ถึง|from|interval)/i.test(s))return "Middle C = C4 (Scientific Pitch Notation) · MIDI 60";
 const k=keyOf(s);
 if(k&&!/harmonic|melodic|ฮาร์โมนิก|เมโลดิก|chord|คอร์ด/i.test(s)){
   const m=s.match(/(?:ขั้นที่|degree)\s*([1-7]|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด)/i);
   if(m){const n=Number(m[1])||thai.indexOf(m[1])+1;return k.label+" · "+(th?"ขั้นที่ ":"Degree ")+n+" = "+k.notes[n-1]}
 }
 if(!k&&/key signature|เครื่องหมายประจำกุญแจ/i.test(s))return th?"ขอชื่อคีย์และชนิด เช่น G major หรือ G minor":"Please specify a key, e.g. G major or G minor.";
 if(k&&!/chord|คอร์ด/i.test(s)&&/signature|ประจำกุญแจ|กี่\s*(sharp|flat)|(?:sharp|flat)\s*กี่|how many (sharps|flats)|มี\s*\d+\s*(sharp|flat)/i.test(s))return describe(k,th);
 return null;
}
function midi(s:string){
 const m=s.match(/^([A-G])([#b]*)([0-8])$/);
 if(!m)return NaN;
 return 12*(Number(m[3])+1)+[0,2,4,5,7,9,11][letters.indexOf(m[1])]+(m[2].startsWith("b")?-1:1)*m[2].length;
}
export function aligned(d,f?:number[]){
 return d.notes.length>0&&d.notes.length===d.spelled.length&&(!f||f.length===d.notes.length&&f.every(v=>Number.isInteger(v)&&v>=1&&v<=5))&&
 (!d.partner?.length||d.partner.length===d.notes.length)&&d.notes.every((n,i)=>{
   const p=midi(n);
   return p>=21&&p<=108&&p%12===midi(d.spelled[i]+"4")%12&&(!d.partner?.length||midi(d.partner[i])===p-12&&p>=33);
 });
}
