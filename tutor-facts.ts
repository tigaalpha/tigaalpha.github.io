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
function distance(text:string,lang:string) {
 const m=text.match(interval);
 if(!m || /\d/.test(m[1])!==/\d/.test(m[2])) return null;
 const descending=/ลง|descending|downward/.test(text);
 const explicit=/\d/.test(m[1]);
 const raw=number(m[2])-number(m[1]);
 const value=explicit?Math.abs(raw):((descending?-raw:raw)+24)%12;
 const direction=explicit?"":descending?" ↓":" ↑";
 return {value,text:m[1]+" → "+m[2]+direction+" = "+value+local(lang," ครึ่งเสียง"," semitones"," 个半音")};
}
export function factLesson(q:string,lang:string) {
 const reply=(text,reference)=>({role:"ai",text,reference,noSeq:true});
 if((piano.test(q)||/เปียโนมี(ทั้งหมด)?กี่คีย์|how many keys.*piano/i.test(q))&&/คีย์|keys/i.test(q))return reply(keyboard(lang),sources.piano);
 const d=distance(q,lang);
 if(d&&/ครึ่งเสียง|semitones?/i.test(q))return reply(d.text,sources.interval);
 if(/(?:middle c|โดกลาง|ซี(?:กลาง)|โน้ตกลางของเปียโน)/i.test(q)&&/คือ|เรียก|what|which|octave/i.test(q))
   return reply(local(lang,"ระบบ Scientific Pitch Notation เรียกโดกลางว่า C4 อยู่บนเส้นน้อยใต้บรรทัดกุญแจซอล","In scientific pitch notation middle C is C4, on the ledger line below the treble staff.","科学音高记法中，中央 C 是 C4，位于高音谱表下加一线。"),sources.pitch);
 const bpm=q.match(/(\d+(?:\.\d+)?)\s*BPM/i);
 if(bpm&&Number(bpm[1])>0&&/หนึ่งจังหวะ|1 จังหวะ|one beat|per beat/i.test(q)&&/วินาที|seconds?|\bms\b/i.test(q))
   return reply(local(lang,"หนึ่งจังหวะ","One beat","一拍")+" = 60 ÷ "+bpm[1]+" ≈ "+Number((60/Number(bpm[1])).toFixed(4))+" s",sources.rhythm);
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
 return pick(local(lang,"โดกลางเขียนอย่างไรในระบบ Scientific Pitch Notation","Which note is middle C in scientific pitch notation?","科学音高记法中中央 C 是哪个音？"),["C3","C4","C5"],"C4");
}
export function wrongFact(text:string,lang:string){
 for(const line of text.split(/[\n.!?。]+/)){
  if(piano.test(line)&& !/ไม่ใช่|\bnot\b|ยกเว้น/i.test(line)){
    const count=line.match(/(?:มี(?:ทั้งหมด)?|has|with)\s*(\d+)\s*(?:คีย์|keys)/i);
    if((count&&Number(count[1])!==88)||[...line.matchAll(/(\d+)\s*(white|black) keys/gi)].some(m=>+m[1]!==(/white/i.test(m[2])?52:36))||[...line.matchAll(/คีย์(ขาว|ดำ)\s*(\d+)/g)].some(m=>+m[2]!== (m[1]==="ขาว"?52:36)))return {text:keyboard(lang),reference:sources.piano};
  }
  const d=distance(line,lang), count=line.match(/(\d+)\s*(?:ครึ่งเสียง|semitones?)/i);
  if(d&&count&&!/ไม่ใช่|\bnot\b/i.test(line)&&d.value!==Number(count[1]))return {text:d.text,reference:sources.interval};
 }
 return null;
}
