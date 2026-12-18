import { useEffect, useState } from "react";
import { pickT } from "./lang-extra";

// Keep records local and independent of rankings and rewards.
export function PersonalBest({lang,learner,track,score,chain=false}) {
  const key = "tg_pb_v1:"+learner+":"+track;
  const [before] = useState(()=>{
    try { return Math.max(0,Number(localStorage.getItem(key)) || 0); } catch { return 0; }
  });
  useEffect(()=>{
    if(score>before) try {
      localStorage.setItem(key,String(Math.max(score,Number(localStorage.getItem(key))||0)));
    } catch {}
  },[key,score,before]);
  const T = (th,en,zh)=>pickT(lang,th,en,zh);
  if(!score && !before) return null;
  const record = score>before;
  return <div data-record={track} style={{padding:"5px 12px",margin:"4px auto",borderRadius:14,
    width:"fit-content",maxWidth:"95%",font:"700 13px/1.35 system-ui",color:record?"#ffe39c":"#8efff3",
    background:"linear-gradient(110deg,#13283e,#153953)",border:"1px solid #7ce3fb66"}}>
    {record ? T("✦ สถิติใหม่","✦ New best","✦ 新纪录") : T("◇ สถิติเดิม","◇ Best","◇ 最佳")}
    {" "}{chain ? "×":""}{Math.max(score,before).toLocaleString()}
    {before>0 && (record ? "  (+"+(score-before)+")" : "  ·  "+T("อีก","Beat by","还差")+" "+(before-score+1))}
  </div>;
}
