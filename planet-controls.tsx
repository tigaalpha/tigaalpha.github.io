import React,{useState} from "react";
import "./planet-controls.css";

export function QuickWheel({items,label}:{items:{id:string;icon:string;name:string;selected:boolean;choose:()=>void}[];label:string}){
  const [open,setOpen]=useState(false);
  return <div className="orb-wheel" onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}>
    {open && <div className="orb-arc" role="group" aria-label={label}>
      {items.map((item,i)=>{
        const angle=(i/(items.length-1))*Math.PI/2;
        return <button type="button" key={item.id} aria-label={item.name} aria-pressed={item.selected}
          style={{right:Math.round(Math.cos(angle)*123),bottom:Math.round(Math.sin(angle)*123)}}
          onClick={()=>{item.choose();setOpen(false)}}>{item.icon}</button>
      })}
    </div>}
    <button type="button" aria-expanded={open} aria-label={label} onClick={()=>setOpen(!open)}>{open?"×":"✦"}</button>
  </div>
}
