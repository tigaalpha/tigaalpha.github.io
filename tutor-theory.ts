import {factGuard,aligned} from "./tutor-check";
import {wrongFact} from "./tutor-facts";
import {audit} from "./tutor-audit";
import {normalQuestion,requestOptions} from "./tutor-language";
// Keep diatonic spelling separate from the sampler's sharp-only key IDs.
const letters = "CDEFGAB";
const natural = [0,2,4,5,7,9,11];
const keys = "C C# D D# E F F# G G# A A# B".split(" ");
const chords = new Map(Object.entries({
  maj13:[0,4,7,11,14,17,21],m13:[0,3,7,10,14,17,21],maj11:[0,4,7,11,14,17],m11:[0,3,7,10,14,17],
  "6":[0,4,7,9],m6:[0,3,7,9],"69":[0,4,7,9,14],"7sus4":[0,5,7,10],"9sus4":[0,5,7,10,14],
  sus2:[0,2,7],sus4:[0,5,7],add9:[0,4,7,14],"9":[0,4,7,10,14],"11":[0,4,7,10,14,17],"13":[0,4,7,10,14,17,21],
  maj9:[0,4,7,11,14],m9:[0,3,7,10,14],"7b9":[0,4,7,10,13],"7#9":[0,4,7,10,15],"7b5":[0,4,6,10],"7#5":[0,4,8,10],"7#11":[0,4,7,10,18],"7b13":[0,4,7,10,20],
  major:[0,4,7], minor:[0,3,7], diminished:[0,3,6], augmented:[0,4,8],
  maj7:[0,4,7,11], m7:[0,3,7,10], "7":[0,4,7,10], dim7:[0,3,6,9], m7b5:[0,3,6,10]
}));
const scales = new Map(Object.entries({
  "jazz minor":[0,2,3,5,7,9,11], major:natural, minor:[0,2,3,5,7,8,10], "harmonic minor":[0,2,3,5,7,8,11],
  "melodic minor":[0,2,3,5,7,9,11], dorian:[0,2,3,5,7,9,10], mixolydian:[0,2,4,5,7,9,10]
}));
const aliases = new Map(Object.entries({
  "minor 7 flat 5":"m7b5","half diminished":"m7b5","major 13":"maj13","minor 13":"m13",
  "major 9":"maj9","minor 9":"m9","major9":"maj9","minor9":"m9","dominant 9":"9","major 6":"6","minor 6":"m6",maj:"major",m:"minor",min:"minor",dim:"diminished",aug:"augmented",
  "major 7":"maj7","minor 7":"m7","major seventh":"maj7","minor seventh":"m7",
  "dominant seventh":"7","dominant 7":"7","natural minor":"minor"
}));
function pitch(s:string) {
  return natural[letters.indexOf(s[0])] + [...s.slice(1)].reduce((a,c)=>a+(c==="#"?1:-1),0);
}
const normalize = (s:string) => s.replace(/♭/g,"b").replace(/♯/g,"#").trim();

export function theoryDemo(raw:string, hand="right") {
  if (typeof raw!=="string" || !raw || raw.length>160) return null;
  const first=["เล่นคอร์ดแรก","Play your first chord","弹奏第一个和弦"].includes(raw.trim());
  const options=requestOptions(normalQuestion(normalize(first?"C major chord":raw)),hand);
  if(options.conflict)return null;
  hand=options.hand;
  const {octave,down}=options;
  let q = normalQuestion(options.plain).replace(/[?？!]+$/,"").replace(/^(?:show me |play |what notes are in (?:an? )?|สอน|ขอ|ช่วยสอน)\s*/i,"")
    .replace(/(?:มีโน้ตอะไรบ้าง|มีโน้ตอะไร|เล่นยังไง|กดอะไรบ้าง|ทำยังไง|คืออะไร|หน่อย)$/,"").trim()
    .replace(/เมเจอร์/g," major ").replace(/ไมเนอร์/g," minor ").replace(/\bM7\b|(?<=[A-Gb#])M7/g,"maj7");
  const scale = /\bscale\b|สเกล|บันไดเสียง/i.test(q);
  const chord = /\b(chord|triad)\b|คอร์ด/i.test(q);
  if (scale && chord) return null;
  const inv = q.match(/(?:first|1st|second|2nd|third|3rd) inversion|(?:พลิกกลับ|กลับเสียง|อินเวอร์ชัน)\s*(?:ครั้งที่|ที่)?\s*[123]/i);
  const rotation = inv ? (/first|1/i.test(inv[0])?1:/second|2/i.test(inv[0])?2:3) : 0;
  const shell = /shell voicing/i.test(q);
  q=q.replace(inv?.[0] || "","").replace(/shell voicing|\b(?:scale|chord|triad)\b|สเกล|บันไดเสียง|คอร์ด/gi," ").trim().replace(/\s+/g," ");
  q=q.replace("6/9","69");
  const match=q.match(/^([A-Ga-g][#b]?)\s*([a-zA-Z0-9# ]*?)(?:\s*\/\s*([A-Ga-g][#b]?))?$/);
  if (!match || (q==="am" && !chord && !rotation)) return null;
  const [,r,suffix,bass]=match;
  const root=r[0].toUpperCase()+r.slice(1);
  if (!suffix && !chord && !bass && !rotation) return null;
  const token=suffix==="M"?"major":/^M(9|11|13)$/.test(suffix)?"maj"+suffix.slice(1):suffix.toLowerCase().replace(/7th$/,"7").replace(/^(minor|major)7$/,"$1 7");
  const quality=aliases.get(token)||token.replace(/^(sus|add) /,"$1")||"major";
  if (!scale && !chord && !bass && !rotation && !shell && (!chords.has(quality) || /^(major|minor)$/.test(token))) return null;
  const steps=(scale?scales:chords).get(quality);
  if (!steps || (shell && ["6","m6","7sus4"].includes(quality)) || (!scale&&down) || (down&&quality==="melodic minor") || (shell&&quality==="add9") || (scale && (bass||rotation||shell)) || (shell && (steps.length!==4||rotation||bass)) || rotation>=steps.length) return null;
  const start=letters.indexOf(root[0]);
  const tones=steps.map((delta,i)=>{
    const degree=start+((quality==="6"||quality==="69"||quality==="m6")&&i===3?5:
      quality.endsWith("sus4")&&i===1?3:quality==="sus2"?[0,1,4][i]:quality==="sus4"?[0,3,4][i]:
      quality==="add9"&&i===3?8:quality==="7#11"&&i===4?10:quality==="7b13"&&i===4?12:i*(scale?1:2));
    const offset=pitch(root)+delta-natural[degree%7]-12*Math.floor(degree/7);
    return letters[degree%7]+(offset<0?"b":"#").repeat(Math.abs(offset));
  });
  const turn=bass?tones.findIndex(t=>t.toLowerCase()===bass.toLowerCase()):rotation;
  if((turn && steps[steps.length-1]>=12) || turn<0 || (rotation && turn!==rotation)) return null;
  const order=steps.map((_,i)=>(i+turn)%steps.length).filter(i=>!shell||i!==2);
  const spelled=order.map(i=>tones[i]);
  const offsets=order.map(i=>steps[i]+(i<turn?12:0));
  if(scale){spelled.push(root); offsets.push(12)}
  const low=(pitch(root)+offsets[0]+12)%12+12*(octave??(hand==="left"?3:4));
  const notes=offsets.map(d=>{const p=low+d-offsets[0];return keys[p%12]+Math.floor(p/12)});
  if(down){notes.reverse();spelled.reverse()}
  const label=root+" "+quality+(scale?(down?" scale ↓":" scale ↑"):shell?" shell":turn?" / "+spelled[0]:" chord");
  const demo={notes,spelled,label,mode:scale?"scale":"chord",turn,shell,quality,root,hand,octave,down,trainer:true};
  return audit(demo)?demo:null;
}

// Validate every spelled tone against its physical key and reject mismatched claims.
export function verified(d:ReturnType<typeof theoryDemo>, claim?:string[]) {
  return !!d && audit(d) && d.notes.length===d.spelled.length && (!claim || claim.length===d.notes.length) &&
    d.spelled.every((n,i)=>keys[(pitch(n)+12)%12]===d.notes[i].slice(0,-1) &&
      (!claim || normalize(claim[i])===n));
}
export function checkClaim(text:string, hand="right"): {seq:ReturnType<typeof theoryDemo>,text:string,corrected:boolean}|null {
  if (text.includes("\n")) {
    const rows=text.split("\n");
    const facts=rows.map(line=>checkClaim(line,hand));
    const demos=facts.filter(Boolean);
    if(!demos.length) return null;
    return {seq:demos.length===1?demos[0].seq:null,
      text:rows.map((line,i)=>facts[i]?.text??line).join("\n"),corrected:demos.some(f=>f.corrected)};
  }
  const numbered=text.match(/^(.*?[:=]\s*)((?:[A-G][#♯♭b]?[0-8][ ,·–-]+){2,}[A-G][#♯♭b]?[0-8])$/);
  if(numbered){
    const stripped=numbered[1]+numbered[2].replace(/[0-8]/g,"");
    const check=checkClaim(stripped,hand);
    if(!check||check.corrected)return check;
    const ids=numbered[2].split(/[ ,·–-]+/).map(n=>normalize(n));
    const same=check.seq?.notes.every((n,i)=>n===ids[i]);
    return {text,seq:same?check.seq:null,corrected:false};
  }
  const row=text.replace(/\*+/g,"").replace(/([A-G][b#♯♭]?)\s+(?:และ|and)\s+([A-G])/g,"$1 $2").trim().match(/^([^:=\n]+?)\s*(?:[:=]|ประกอบด้วย|ประกอบไปด้วย|มีโน้ต|คือ|consists of|contains|is made of)\s*((?:[A-G][#♯♭b]{0,2}[ ,·–-]+){2,}[A-G][#♯♭b]{0,2})(?=$|[ (.,!])/);
  if(!row) return null;
  const demo=theoryDemo(row[1].replace(/^[-•]\s*/,""),hand);
  if(!demo || !verified(demo)) return null;
  const claim=normalize(row[2]).split(/[ ,·–-]+/);
  if(demo.mode==="chord"){
    const degree=text.match(/(?:ขั้น(?:ที่)?\s*(?:3|สาม)|(?:the )?third)\s*(?:คือ|เป็น|is|=)\s*([A-G][#b♯♭]?)(?![a-z])/i);
    const third=demo.spelled.find(n=>"CDEFGAB".indexOf(n[0])===("CDEFGAB".indexOf(demo.root[0])+2)%7);
    if(degree&&third&&normalize(degree[1])!==third)return {seq:demo,text:demo.label+" · "+demo.spelled.join(" "),corrected:true};
  }
  if(verified(demo,claim)) return {seq:demo,text,corrected:false};
  // A reordered chord or doubled tone is not a false claim. Keep the voicing.
  if(demo.mode==="chord" && (!demo.turn || claim[0]===demo.spelled[0]) &&
     claim.every(n=>demo.spelled.includes(n)) && demo.spelled.every(n=>claim.includes(n))) {
    const inv=theoryDemo(demo.root+" "+demo.quality+" chord/"+claim[0],hand);
    return {seq:inv && verified(inv,claim)?inv:null,text,corrected:false};
  }
  if(demo.mode==="scale" && claim.length===7 && claim.every((n,i)=>n===demo.spelled[i]))
    return {seq:demo,text,corrected:false};
  return {seq:demo,text:demo.label+" · "+demo.spelled.join(" "),corrected:true};
}

export function screenReply(text:string,hand:string,lang:string) {
  text=text.split("\n").filter(l=>!/^\s*\[\?/.test(l)).join("\n").trim();
  const correction=factGuard(text,lang);
  if(correction)return {text:correction,seq:null,corrected:true};
  const fact=wrongFact(text,lang);
  if(fact)return {...fact,seq:null,corrected:true};
  const result=checkClaim(text,hand);
  if(result?.corrected){
    // Don't leave follow-up prose or a quiz that might depend on the incorrect claim.
    const facts=text.split("\n").map(l=>checkClaim(l,hand)).filter(Boolean);
    return {...result,text:facts.map(f=>f!.text).join("\n")};
  }
  if(result?.seq&&!aligned(result.seq))return {text:lang==="th"?"ยังยืนยันโน้ตไม่ได้ กรุณาระบุคีย์อีกครั้ง":"Please specify the key to verify the notes.",seq:null,corrected:true};
  if(result)return result;
  const list=/(?:^|[\s:=(])(?:[A-G][b#♭♯]{0,2}\d?[ ,·–-]+){2,}[A-G][b#♭♯]{0,2}\d?(?=$|[ ,.)\n])/m;
  if(list.test(text))return {seq:null,corrected:false,text:text+"\n"+(lang==="th"?"ยังยืนยันชุดโน้ตนี้ไม่ได้ กรุณาระบุชื่อคอร์ดหรือสเกลเพื่อเช็กอีกครั้ง":lang==="zh"?"音符尚未验证，请指定和弦或音阶。":"Unverified notes. Specify the chord or scale to check them.")};
  return null;
}
// Read the exercise result on this device only. The user can override the suggested level.
export function tutorLevel() {
  try {return localStorage.getItem("tg_theory_detail")==="1"} catch {return false}
}
export function explain(d:NonNullable<ReturnType<typeof theoryDemo>> & {trip?:boolean,partner?:string[],extra?:string,equivalent?:string},lang:string,detail:boolean,fingers?:number[]) {
  const t=(th:string,en:string,zh:string)=>lang==="th"?th:lang==="zh"?zh:en;
  const names=d.spelled;
  const steps=d.notes.map(n=>keys.indexOf(n.slice(0,-1))+12*Number(n.slice(-1)));
  const lines=[d.label+"\n"+names.join(" · ")];
  if(d.trip){
    const peak=(names.length-1)/2;
    lines.splice(0,1,d.label,
      t("ขาขึ้น ","Up ","上行 ")+d.notes[0]+" → "+d.notes[peak]+"\n"+names.slice(0,peak+1).join(" · "),
      t("ขาลง ","Down ","下行 ")+d.notes[peak]+" → "+d.notes.at(-1)+"\n"+names.slice(peak).join(" · "),
      t("ไล่ขึ้นแล้วลง ไม่ซ้ำตัวบน","Up then down, play the top note once","上下行，最高音只弹一次"));
  }
  else if(d.mode==="scale") lines.push((d.down?t("ไล่ลงจาก ","Descend from ","向下弹 "):t("ไล่ขึ้นจาก ","Ascend from ","向上弹 "))+names[0]+" · "+d.notes[0]+" → "+d.notes.at(-1));
  else lines.push(t("ซ้อมทีละตัวจากต่ำไปสูง แล้วกดพร้อมกัน เสียงต่ำสุดคือ ","Practise low to high, then play together. Lowest note: ","从低到高练，再同时弹。最低音是 ")+names[0]);
  if(d.mode==="chord" && d.notes.length>1 && steps[steps.length-1]-steps[0]>12)
    lines[1]=t("โครงสร้างเต็ม ฝึกทีละตัวจากต่ำไปสูง ไม่ต้องฝืนกางมือ","Full formula. Play one note at a time without stretching.","完整结构。逐音弹奏，不要勉强伸展。");
  if(d.turn) lines.push(t("กลับเสียงครั้งที่ ","Inversion ","转位 ")+d.turn+t(" ใช้โน้ตชุดเดิม เปลี่ยนเสียงเบส"," keeps the chord tones but changes the bass.","，和弦音不变，低音改变。"));
  if(d.shell) lines.push(t("แจ๊สแบบ Shell นี้ใช้ราก ขั้น 3 และ 7 ละขั้น 5","This jazz shell uses root, third and seventh, omitting the fifth.","爵士外壳和弦保留根音、三音和七音，省略五音。"));
  if(d.extra) lines.push(t("เล่นเบส ","Bass ","低音 ")+d.extra);
  if(d.equivalent) lines.push(d.extra+" = "+d.equivalent+t(" บนเปียโนคีย์เดียวกัน แต่ในสูตรคอร์ดสะกดว่า "," on the same piano key. Chord spelling: "," 为同一琴键，和弦拼写为 ")+d.equivalent);
  if(d.trip && d.quality==="melodic minor") lines.push(t("แบบคลาสสิก ขาลงใช้เนเชอรัลไมเนอร์","Classical form, natural minor on descent","古典下行采用自然小调"));
  if(d.partner?.length)lines.push(t("สองมือ เล่นคู่กันห่างหนึ่งอ็อกเทฟ เริ่ม ","Both hands, an octave apart. Start ","双手相隔八度 ")+d.partner[0]+" + "+d.notes[0]);
  else if(!fingers?.length) lines.push(d.hand==="left"?t("มือซ้าย","Left hand","左手"):t("มือขวา","Right hand","右手"));
  if(fingers?.length===names.length) lines.push((d.hand==="left"?t("มือซ้าย","Left hand","左手"):t("มือขวา","Right hand","右手"))+" · "+fingers.join("–")+t(" (1 = นิ้วโป้ง)"," (1 = thumb)"," (1 = 拇指)"));
  if(d.mode==="chord" && !d.extra && !d.shell && names.length===4 && !["6","m6","7sus4","add9"].includes(d.quality))
    lines.push(t("ลองพิมพ์เพื่อฝึกการจัดเสียงแจ๊ส: ","Try this jazz voicing prompt: ","试试爵士排列：")+d.root+" "+d.quality+" shell voicing");
  if(detail) {
    lines.push(t("ระยะห่างทีละคู่ (ครึ่งเสียง) ","Adjacent intervals in semitones: ","相邻半音数 ")+steps.slice(1).map((s,i)=>s-steps[i]).map(Math.abs).join("–"));
    if(d.mode==="chord" && steps[steps.length-1]-steps[0]<=12) lines.push(t("ฟังสีของคอร์ดโดยย้ายเสียงบนขึ้นหนึ่งคู่แปด แล้วเทียบกับแบบชิด","Try an open voicing by moving the top note up an octave. Compare it with the close voicing.","将最高音移高八度，对比开放与密集排列。"));
  }
  return lines.join("\n");
}
