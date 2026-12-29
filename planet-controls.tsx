import React,{useState} from "react";
import {tileStyle} from "./orbit-art";
import "./planet-controls.css";

export function QuickWheel({items,label}:{items:{id:string;icon:string;name:string;selected:boolean;choose:()=>void}[];label:string}){
  const [open,setOpen]=useState(true);
  const step=154/items.length;
  return <div className="orb-wheel" onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}>
    {open && <div className="orb-arc" role="group" aria-label={label}>
      {items.map((item,i)=>{
        const angle=-77+step*(i+.5);
        return <button type="button" key={item.id} aria-label={item.name} aria-pressed={item.selected}
          style={{transform:"rotate("+angle+"deg)"}}
          onClick={()=>{item.choose();setOpen(false)}}>
          <i style={{...tileStyle(item.id),transform:"rotate("+(-angle)+"deg)"}}/>
        </button>
      })}
    </div>}
    <button type="button" aria-expanded={open} aria-label={label} onClick={()=>setOpen(!open)}>{open?"×":"⚒"}</button>
  </div>
}
