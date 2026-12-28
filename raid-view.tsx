import React, {useEffect,useRef,useState} from "react";
import {raidFrames} from "./raid-shell";

export function RaidView({model,yaw,pose="ready",guard=false,items=null,children}) {
  const canvas=useRef(null), mounts=useRef([]), current=useRef(null);
  current.current={yaw,pose,guard};
  const [active,setActive]=useState("");
  useEffect(()=>{
    const index=raidFrames.indexOf(model);
    if(index<0 || !window.WebGL2RenderingContext) return;
    let dead=false,stop;
    setActive("");
    import("./raid-render").then(async m=>{
      const attach=await m.prepare();
      if(!dead) stop=attach(canvas.current,index,()=>current.current,mounts.current,
        value=>{if(!dead)setActive(value?model:"")});
    }).catch(()=>{if(!dead)setActive("")});
    return ()=>{dead=true;stop?.()};
  },[model]);
  if(!raidFrames.includes(model))return children;
  const real=active===model;
  return <span style={{display:"flex",height:"100%",position:"relative",aspectRatio:"160/416",alignItems:"end",justifyContent:"center",flexShrink:0}}>
    {!real && children}
    <canvas ref={canvas} aria-hidden="true" data-frame={real?model:undefined}
      style={{position:"absolute",height:"100%",width:"260%",maxWidth:"none",bottom:0,left:"-80%",pointerEvents:"none",visibility:real?"visible":"hidden",filter:"drop-shadow(0 5px 4px #03041acc)"}}/>
    {items?.map((item,i)=>item&&<span key={i} ref={el=>{mounts.current[i]=el}}
      style={{display:real?"block":"none",position:"absolute",width:i===0?"56%":"45%",aspectRatio:"1",pointerEvents:"none",transform:"translate(-50%,-50%)"}}>{item.node}</span>)}
  </span>
}
