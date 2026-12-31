import {saveResult} from "./tutor-curriculum";
import React, {useState} from "react";
import {explain, tutorLevel} from "./tutor-theory";

export default function TutorKeys({learnerId,d, lang, stop, children}) {
  const [detail,setDetail]=useState(tutorLevel);
  const [pos,setPos]=useState(-1);
  const [wrong,setWrong]=useState("");
  const [miss,setMiss]=useState(0);
  const t=(th,en,zh)=>lang==="th"?th:lang==="zh"?zh:en;
  const [missed,setMissed]=useState("");
  const running=pos>=0 && pos<d.notes.length;
  const done=pos===d.notes.length;
  function press(n) {
    if(!running) return;
    if(n!==d.notes[pos]) {setWrong(n);setMissed(d.spelled[pos]);setMiss(m=>m+1);return}
    if(pos+1===d.notes.length)saveResult(learnerId,d,miss,missed);
    setWrong("");setPos(pos+1);
  }
  const expected=d.spelled[pos];
  const guidance=explain(d,lang,true).split("\n").slice(d.mode==="chord"?-2:-1);
  return <>
    <div className="tutor-strip">
      <button onClick={()=>{setDetail(!detail);try{localStorage.setItem("tg_theory_detail",detail?"0":"1")}catch{}}}
        aria-pressed={detail}>{detail?t("พื้นฐาน","Basic","基础"):t("เจาะลึก","Deep dive","进阶")}</button>
      <span aria-live="polite">{running ?
        (pos+1)+"/"+d.notes.length+" · "+(wrong?wrong+" → ":"")+t("กด ","Play ","弹 ")+expected :
        done ? (miss?t("พลาด ","Misses ","错误 ")+miss+t(" · ลองช้าลง"," · Try slower"," · 慢练"):t("ถูกครบ ✓ ลองเล่นจากความจำ","Perfect ✓ Try from memory","全对 ✓ 试试背奏")) :
        detail?guidance.join(" · "):t("ลองทีละคีย์","Try one key at a time","逐键练习")}</span>
      <button onClick={()=>{stop();setWrong("");setMiss(0);setMissed("");setPos(running?-1:0)}}>
        {running?t("หยุด","Stop","停止"):t("ฝึก","Practise","练习")}</button>
    </div>
    {children(running?[d.notes[pos]]:null,press)}
  </>;
}
