import { saberMs } from "./saber-timing";
import React,{useEffect,useRef,useState} from "react";
import {mixedModels} from "./mixed-squad";
import {squadArt} from "./squad-art";
export function RaidView({model,yaw,pose="ready",guard=false,items=null,finish=null,low=false,travel=null,side="",children}){
  const blade=useRef(null),offhand=useRef(null),canvas=useRef(null),current=useRef(null);
  current.current={blade,offhand,yaw,pose,guard,travel,side};
  const [active,setActive]=useState("");
  const index=mixedModels.indexOf(model);
  const key=JSON.stringify([model,items?.map(i=>i?.id),finish,low]);
  useEffect(()=>{
    if(index<0||!window.WebGL2RenderingContext)return;
    let dead=false,stop;
    import("./raid-render").then(async mod=>{
      const attach=await mod.prepare();
      if(!dead)stop=attach(canvas.current,index,()=>current.current,items,finish,low,
        value=>{if(!dead)setActive(value?key:"")});
    }).catch(()=>{if(!dead)setActive("")});
    return ()=>{dead=true;stop?.()};
  },[key]);
  if(index<0)return children;
  const real=active===key;
  const layer={position:"absolute",height:"100%",width:"260%",maxWidth:"none",bottom:0,left:"-80%",pointerEvents:"none",filter:"drop-shadow(0 5px 4px #03041acc)"} as const;
  return <span style={{display:"block",height:"100%",position:"relative",aspectRatio:"160/416",flexShrink:0}}>
    {!real&&<img alt="" src={squadArt(model)} style={{...layer,transform:yaw>0?"scaleX(-1)":"none"}}/>}
    <canvas ref={canvas} aria-hidden="true" data-frame={real?model:undefined}
      style={{...layer,visibility:real?"visible":"hidden"}}/>
    {pose.startsWith("saber") && (pose==="saberTwin"?[blade,offhand]:[blade]).map((hand,i)=>
      <span key={pose+i} aria-hidden="true" data-cut={pose} ref={hand} className="raid-saber" style={{position:"absolute",left:i?"104%":"85%",top:i?"55%":"49%",width:"185%",height:"3%",pointerEvents:"none",filter:i?"hue-rotate(118deg)":undefined,animation:(i||pose==="saberRise"?"raidRise":pose==="saberSide"?"raidSide":"raidCut")+" "+saberMs(460)+"ms both",transformOrigin:"0 50%"}}>
      <span style={{display:"block",width:"100%",height:"100%",background:"white",borderRadius:"3px 100% 100% 3px",boxShadow:"0 0 3px 2px #2afaff,0 0 12px 4px #008aff,0 -7px 18px #00eaff"}}/>
      <span style={{position:"absolute",top:"-65%",left:"-12%",height:"230%",width:"17%",background:"linear-gradient(#c6ecff,#142342,#496480)",borderRight:"3px solid cyan"}}/>
    </span>)}
  </span>
}
