import React,{useEffect,useRef,useState} from "react";
import {raidFrames,raidRig} from "./raid-shell";
import v from "./assets/frame-Vanguard.webp";
import s from "./assets/frame-Pulse.webp";
import r from "./assets/frame-Reaper.webp";
import a from "./assets/frame-Prism.webp";
import m from "./assets/frame-Titan.webp";
const frames=[v,s,r,a,m];
export function RaidView({model,yaw,pose="ready",guard=false,items=null,finish=null,low=false,children}){
  const canvas=useRef(null),current=useRef(null);
  current.current={yaw,pose,guard};
  const [active,setActive]=useState("");
  const index=raidFrames.indexOf(model);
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
    {!real&&<img alt="" src={frames[raidRig(index)]} style={{...layer,transform:yaw>0?"scaleX(-1)":"none"}}/>}
    <canvas ref={canvas} aria-hidden="true" data-frame={real?model:undefined}
      style={{...layer,visibility:real?"visible":"hidden"}}/>
  </span>
}
