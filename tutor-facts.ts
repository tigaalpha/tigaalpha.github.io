import {audit} from "./tutor-audit";

export const sources={
 piano:{title:"Yamaha · 88 keys",url:"https://www.yamaha.com/en/musical_instrument_guide/piano/trivia/trivia007.html"},
 interval:{title:"Open Music Theory · Intervals",url:"https://viva.pressbooks.pub/openmusictheory/chapter/intervals/"},
 pitch:{title:"Open Music Theory · Pitch",url:"https://viva.pressbooks.pub/openmusictheory/chapter/pitch-and-pitch-class/"},
 rhythm:{title:"Open Music Theory · Meter",url:"https://viva.pressbooks.pub/openmusictheory/chapter/simple-meter-and-time-signatures/"}
};
const local=(lang,th,en,zh)=>lang==="th"?th:lang==="zh"?zh:en;
const piano=/เปียโน(?:อะคูสติก)?(?:มาตรฐาน|เต็มขนาด)|(?:standard|full[- ]size) (?:acoustic )?piano/i;
const keyboard=(lang)=>local(lang,"เปียโนมาตรฐานมี 88 คีย์ เป็นคีย์ขาว 52 และคีย์ดำ 36 ช่วง A0 ถึง C8","A standard piano has 88 keys, 52 white and 36 black, from A0 to C8.","标准钢琴有88键，52白键、36黑键，音域从 A0 至 C8。");
const interval=/([A-G][#b♯♭]?[0-8]?)\s*(?:ไป(?:ยัง)?|ถึง|to|→)\s*([A-G][#b♯♭]?[0-8]?)(?![a-z])/;
function number(n:string){
 const p="C D EF G A B".indexOf(n[0])+Number(n.at(-1)?.match(/\d/)?.[0]||0)*12;
 return p+(/[#♯]/.test(n)?1:/[b♭]/.test(n)?-1:0);
}
export function safetyLesson(q:string,lang:string){
 if(!/(?:เจ็บ|ปวด|อาการชา|นิ้วชา|มือชา|ข้อมือชา|นิ้วล็อก|บาดเจ็บ|\b(?:pain|painful|hurt|hurts|numb|numbness|tingling|injury)\b|疼痛|麻木)/i.test(q))return null;
 return {role:"ai",noSeq:true,nonLesson:true,text:local(lang,
 "หยุดเล่นและพักก่อน อย่าฝืนซ้อมผ่านความเจ็บหรือชา หากยังปวด เป็นซ้ำ มีอาการชา หรืออ่อนแรง ให้ปรึกษาผู้เชี่ยวชาญด้านสุขภาพก่อนกลับมาซ้อม ผมวินิจฉัยอาการผ่านแชตไม่ได้",
 "Stop playing and rest. Do not play through pain or numbness. For persistent or recurring pain, numbness or weakness, consult a healthcare professional before resuming. Chat cannot diagnose an injury.",
 "先停止练琴并休息。不要忍痛练习。若疼痛持续、复发或出现麻木、无力，请先咨询医生。聊天无法诊断。")};
}
export function distances(q:string,lang:string){
 const hits=[...q.matchAll(new RegExp(interval.source,"g"))];
 return hits.map((m,i)=>{
   const rest=q.slice(m.index!+m[0].length,hits[i+1]?.index??q.length);
   const prefix=q.slice(i?hits[i-1].index!+hits[i-1][0].length:0,m.index);
   const context=(prefix.match(/(?:ลง|descending|downward|ขึ้น|ascending)\s*(?:จาก|from)?\s*$/i)?.[0]||"")+rest;
   const down=/ลง|descending|downward/i.test(context),up=/ขึ้น|ascending|upward/i.test(context);
   const explicit=/\d/.test(m[1]),raw=number(m[2])-number(m[1]);
   const oct=context.match(/(หนึ่ง|สอง|สาม|one|two|three|\d+)\s*(?:อ็อกเทฟ|ออกเทฟ|octaves?)/i);
   const n=oct?({หนึ่ง:1,สอง:2,สาม:3,one:1,two:2,three:3}[oct[1].toLowerCase()]??Number(oct[1])):0;
   const value=explicit?Math.abs(raw):((down?-raw:raw)+24)%12+n*12;
   if(explicit!==/\d/.test(m[2])||(explicit&&((down&&raw>0)||(up&&raw<0)))||(up&&down)||
      (oct&&(value!==12*n||raw%12!==0)))
     return {value:null,rest,text:local(lang,"โปรดยืนยันโน้ตเริ่มและจบพร้อมเลขอ็อกเทฟ เช่น C5 ลงถึง E4","Please confirm the start and end pitches, e.g. C5 down to E4.","请确认起止音高，例如 C5 下行到 E4。")};
   const outside=explicit&&[m[1],m[2]].some(k=>number(k)<9||number(k)>96);
   return {value,rest,text:m[1]+" → "+m[2]+(explicit?"":down?" ↓":" ↑")+" = "+value+local(lang," ครึ่งเสียง"," semitones"," 个半音")+(outside?local(lang," (นอกช่วงเปียโนมาตรฐาน)"," (outside standard piano range)","（超出标准钢琴音域）"):"")};
 });
}
export function factLesson(q:string,lang:string,part=false) {
 const safe=safetyLesson(q,lang);
 if(safe)return safe;
 const parts=q.split(/(?:[?？;\n]+|\s+และ\s+|\s+and\s+)/i).map(x=>x.trim()).filter(Boolean);
 if(!part && parts.length>1 && parts.length<=6){
   const all=parts.map(x=>factLesson(x,lang,true));
   if(all.every(Boolean))return {role:"ai",noSeq:true,text:all.map((x,i)=>(i+1)+". "+x.text).join("\n"),references:all.map(x=>x.reference)};
 }

 const reply=(text,reference)=>({role:"ai",text,reference,noSeq:true});
 if((piano.test(q)||/เปียโนมี(ทั้งหมด)?กี่คีย์|how many keys.*piano/i.test(q))&&/คีย์|keys/i.test(q))return reply(keyboard(lang),sources.piano);
 const pairs=distances(q,lang);
 if(pairs.length&&/ครึ่งเสียง|semitones?/i.test(q))return {...reply(pairs.map(x=>x.text).join("\n"),sources.interval),nonLesson:pairs.every(x=>x.value===null)};
 if(/(?:middle c|โดกลาง|ซี(?:กลาง)|โน้ตกลางของเปียโน)/i.test(q)&&/คือ|เรียก|what|which|octave/i.test(q))
   return reply(local(lang,"ระบบ Scientific Pitch Notation เรียกโดกลางว่า C4 อยู่บนเส้นน้อยใต้บรรทัดกุญแจซอล","In scientific pitch notation middle C is C4, on the ledger line below the treble staff.","科学音高记法中，中央 C 是 C4，位于高音谱表下加一线。"),sources.pitch);
 const bpm=q.match(/(\d+(?:\.\d+)?)\s*BPM/i);
 const beats=q.match(/(\d+(?:\.\d+)?)\s*(?:จังหวะ|beats?)/i);
 const count=beats?Number(beats[1]):1;
 if(bpm&&Number(bpm[1])>0&&count>0&&(beats||/หนึ่งจังหวะ|one beat|per beat/i.test(q))&&/วินาที|seconds?|\bms\b/i.test(q)){
   const ms=/มิลลิวินาที|milliseconds?|\bms\b/i.test(q);
   const duration=60*count/Number(bpm[1])*(ms?1000:1);
   return reply(count+local(lang," จังหวะ"," beat(s)"," 拍")+" ≈ "+Number(duration.toFixed(4))+(ms?" ms":" s"),sources.rhythm);
 }
 return null;
}
// Reject unsupported answer markers. Quiz correctness comes from the lesson or a fixed fact.
export function safeReview(seq,text:string,lang:string,idx:number) {
 const pick=(q,choices,correct)=>{
   const opts=choices.slice();
   for(let j=0;j<idx%3;j++)opts.push(opts.shift());
   const answer=opts.indexOf(correct);
   return answer<0||new Set(opts).size!==3?null:{id:"verified-"+idx,q,opts,answer,source:"note" as const};
 };
 if(seq?.trainer&&!seq.extra&&audit(seq.baseDemo||seq)){
   const names=(seq.baseDemo||seq).spelled.slice(0,3);
   return pick(local(lang,"โน้ตตัวที่สองในตัวอย่างนี้คืออะไร","Which note comes second in this example?","示例中的第二个音是什么？"),names,names[1]);
 }
 if(piano.test(text)||/88\s*(คีย์|keys)/i.test(text))return pick(local(lang,"เปียโนมาตรฐานมีกี่คีย์","How many keys does a standard piano have?","标准钢琴有多少个键？"),["76","88","61"],"88");
 if(/4\/4/.test(text))return pick(local(lang,"ใน 4/4 ตัวดำกี่ตัวรวมกันยาวหนึ่งห้อง","How many quarter notes fill a 4/4 bar?","四四拍每小节有几个四分音符？"),["3","4","6"],"4");
 if(/(?:C major chord|คอร์ด C เมเจอร์)/i.test(text))return pick(local(lang,"โน้ตขั้น 3 ของคอร์ด C เมเจอร์คืออะไร","What is the third of C major?","C 大三和弦的三音是什么？"),["D","E","F"],"E");
 if(/เพดัลขวา|sustain pedal/i.test(text))return pick(local(lang,"เพดัลขวามีผลต่อเสียงอย่างไร","What does the sustain pedal do?","延音踏板的作用是什么？"),lang==="th"?["ช่วยให้เสียงยาว","เพิ่มความเร็ว","ยกเสียงหนึ่งคู่แปด"]:["Sustains sound","Changes tempo","Raises pitch"],lang==="th"?"ช่วยให้เสียงยาว":"Sustains sound");
 if(/6\/8/.test(text))return pick(local(lang,"6/8 โดยทั่วไปมีกี่จังหวะหลัก","How many main beats in standard 6/8?","6/8 通常有几个主拍？"),["2","4","8"],"2");
 if(/กุญแจซอล.*E4|treble clef.*E4/i.test(text))return pick(local(lang,"เส้นล่างสุดในกุญแจซอลคือโน้ตใด","Which note is on the lowest treble line?","高音谱表第一线是什么音？"),["C4","E4","G4"],"E4");
 if(/คู่ 5 เพอร์เฟกต์|perfect fifth/i.test(text))return pick(local(lang,"คู่ห้าเพอร์เฟกต์มีกี่ครึ่งเสียง","Semitones in a perfect fifth?","纯五度有几个半音？"),["5","7","8"],"7");
 if(!/middle C|โดกลาง|中央 C/i.test(text))return null;
 return pick(local(lang,"โดกลางเขียนอย่างไรในระบบ Scientific Pitch Notation","Which note is middle C in scientific pitch notation?","科学音高记法中中央 C 是哪个音？"),["C3","C4","C5"],"C4");
}
export function wrongFact(text:string,lang:string){
 for(const line of text.split(/[\n.!?。]+/)){
  if(piano.test(line)&& !/ไม่ใช่|\bnot\b|ยกเว้น/i.test(line)){
    const count=line.match(/(?:มี(?:ทั้งหมด)?|has|with)\s*(\d+)\s*(?:คีย์|keys)/i);
    if((count&&Number(count[1])!==88)||[...line.matchAll(/(\d+)\s*(white|black) keys/gi)].some(m=>+m[1]!==(/white/i.test(m[2])?52:36))||[...line.matchAll(/คีย์(ขาว|ดำ)\s*(\d+)/g)].some(m=>+m[2]!== (m[1]==="ขาว"?52:36)))return {text:keyboard(lang),reference:sources.piano};
  }
  const pairs=distances(line,lang);
  if(pairs.some(d=>{
    const m=d.rest.match(/(\d+)\s*(?:ครึ่งเสียง|semitones?)/i);
    return m&&!/ไม่ใช่|\bnot\b/i.test(d.rest)&&d.value!==Number(m[1]);
  }))return {text:pairs.map(d=>d.text).join("\n"),reference:sources.interval};
 }
 return null;
}

// Only draw on completed lessons in this review window. Decline to invent a quiz.
export function recentReview(messages:any[],idx:number,lang:string) {
 let left=10;
 for(let i=idx;i>=0&&left>0;i--){
   const m=messages[i];
   if(m.role!=="ai"||m.error||m.nonLesson||m.streaming||m.upsell||!m.text)continue;
   left--;
   const ask=safeReview(m.seq,m.text.split("\n").filter(l=>!/^\s*\[\?/.test(l)).join("\n"),lang,idx);
   if(!ask)continue;
   if(i!==idx&&m.seq?.trainer)ask.q=m.seq.label+" · "+ask.q;
   return ask;
 }
 return null;
}
