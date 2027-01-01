const thai:Record<string,string>={"ซี":"C","ดี":"D","อี":"E","เอฟ":"F","จี":"G","เอ":"A","บี":"B","โด":"C","เร":"D","มี":"E","ฟา":"F","ซอล":"G","ลา":"A","ที":"B"};
export function normalQuestion(input:string) {
 return input.trim().replace(/[?？!]+$/,"").replace(/(?:ครับ|ค่ะ|คะ|ที|หน่อย|ได้ไหม|ด้วยนะ)+$/g,"").trim()
  .replace(/^(?:ช่วย|อยากรู้|ขอ|สอน|ลอง|เล่น|วิธีเล่น|วิธีกด|บอก)\s*/g,"")
  .replace(/คอร์ดส์|คอรด์|คอร์ทด|คอรด|คอร์ท|คอด|คอร์ดด/g,"คอร์ด").replace(/สเกลล์|สเกวล์|สเกลว|สเกลล|สเกล่|สเกลส์|สเกลล?์|สเกว/g,"สเกล")
  .replace(/(?:กดยังไง|กดยังงัย|จับยังไง|เล่นอย่างไร|เล่นยังไง|มีโน้ตอะไรบ้าง|กดอะไรบ้าง|มีโน๊ตอะไรบ้าง|มีตัวอะไรบ้าง)$/,"")
  .replace(/เมเจอ(?:ร์)?|เมเยอร์|เมเจ่อ/g," major ").replace(/ไมเนอร์|ไมเนอ|ไมเน่อ|มายเนอร์/g," minor ")
  .replace(/(ซี|ดี|อี|เอฟ|จี|เอ|บี|โด|เร|มี|ฟา|ซอล|ลา|ที)(?=\s|แฟล|ชาร์|ช้าป|[0-9]|$)/g,(_,n)=>thai[n])
  .replace(/([A-G])\s*(?:แฟลต|แฟล็ต|แฟลท|flat)/gi,"$1b").replace(/([A-G])\s*(?:ชาร์ป|ชาร์พ|ช้าป|sharp)/gi,"$1#")
  .replace(/ซัส(?:เพนเด็ด)?\s*/g,"sus").replace(/แอด\s*/g,"add").replace(/เซเว่น/g,"7")
  .replace(/([A-G][#b]?)\s*7\(([b#]\d+)\)/gi,"$17$2").trim();
}
export function requestOptions(input:string, fallback:string){
 const left=/มือซ้าย|left(?: hand)?/i, right=/มือขวา|right(?: hand)?/i;
 const down=/ขาลง|ไล่ลง|descending|\bdown\b|ลง$/i, up=/ขาขึ้น|ไล่ขึ้น|ascending|\bup\b|ขึ้น$/i;
 const oct=/(?:octave|อ็อกเทฟ|ออกเทฟ)\s*([0-9])/i;
 const o=input.match(oct);
 return {hand:left.test(input)?"left":right.test(input)?"right":fallback,down:down.test(input),octave:o?Number(o[1]):undefined,
 conflict:(left.test(input)&&right.test(input))||(down.test(input)&&up.test(input)),
 plain:input.replace(left," ").replace(right," ").replace(oct," ").replace(down," ").trim().replace(up," ").trim()};
}

export function clarification(input:string,lang:string){
 const q=normalQuestion(input), opt=requestOptions(q,"right");
 const ask=(th,en,zh)=>lang==="th"?th:lang==="zh"?zh:en;
 if(opt.conflict)return ask("ขอเลือกมือและทิศทางอย่างละหนึ่งแบบก่อนนะครับ","Choose one hand and one direction first.","请先选择一只手和一个方向。");
 if(/^[a-g][b#♭♯]?\s*(major|minor)?$/i.test(opt.plain))
   return ask("ต้องการสเกลหรือคอร์ดครับ เช่น C major scale หรือ C major chord","Scale or chord? Try C major scale or C major chord.","音阶还是和弦？例如 C major scale 或 C major chord。");
 if(/^(?:สเกล|คอร์ด|scale|chord)\s*(?:major|minor)?$/i.test(opt.plain))
   return ask("เริ่มจากโน้ตอะไรครับ เช่น สเกล F เมเจอร์","Which root? For example F major scale.","请指定根音，例如 F major scale。");
 if(/^[A-G][#b]?7?alt$/i.test(q))
   return ask("ต้องการแปลงเสียงใด เช่น 7b9 หรือ 7#9","Which alteration, for example 7b9 or 7#9?","需要哪种变化，例如 7b9 或 7#9？");
 if(opt.down && /melodic minor/i.test(q))
   return ask("ขาลงแบบคลาสสิกหรือแจ๊สครับ","Classical or jazz descending form?","古典还是爵士下行？");
 if(/^[A-G][#b]?\s*\/\s*[A-G][#b]?$/i.test(q)||opt.octave!==undefined||/inversion|กลับเสียง|พลิกกลับ/i.test(q))
   return ask("ยังยืนยันรูปนี้ไม่ได้ ช่วยระบุคอร์ด เสียงเบส และช่วงเสียงที่ต้องการครับ","Please specify the chord, bass and register before I demonstrate.","请指定和弦、低音和音区。");
 return null;
}

// Resolve only short follow-ups to our own clarification, never arbitrary history.
export function resolveFollowUp(q:string,previous?:string){
 if(!previous)return q;
 const answer=normalQuestion(q);
 const prior=normalQuestion(previous);
 if(/^(?:คอร์ด|สเกล|chord|scale)$/i.test(answer)&&/^[A-G][b#]?\s*(?:major|minor)?$/i.test(prior)){
   const base=/^[A-G][b#]?$/i.test(prior)?prior+" major":prior;
   return base+" "+answer;
 }
 if(/^(?:คอร์ด|สเกล|chord|scale)$/i.test(prior)&&/^[A-G][b#]?\s*(?:major|minor)?$/i.test(answer))
   return answer+(/^[A-G][b#]?$/i.test(answer)?" major ":" ")+prior;
 if(/^[A-G][#b]?7?alt$/i.test(prior)&&/^7?[b#](?:5|9|11|13)$/.test(answer))return prior.replace(/7?alt$/i,"7")+answer.replace(/^7/,"");
 if(/melodic minor/i.test(prior)&&/^(?:jazz|แจ๊ส|classical|คลาสสิก)$/i.test(answer)){
   // Descending classical uses the natural minor pitches. Jazz keeps raised 6 and 7.
   return prior.replace(/melodic minor/i,/jazz|แจ๊ส/i.test(answer)?"jazz minor":"natural minor");
 }
 return q;
}
