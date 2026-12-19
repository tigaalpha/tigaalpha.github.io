import {useEffect, useRef, useState} from "react";
import { MODEL_BUILD, MODEL_RIG, MODEL_SKIN } from "./cyber-avatar";
import {pickT} from "./lang-extra";

// The layered avatar sizes the stage but is visible only in the explicit gear view.
export function AlphaDisplay({model,glow,accent,armorA,armorB,lang,high=false,children=null,battle=false,pose="idle",held=null,hat=null,acc=null,previewYaw=undefined}) {
  const mount=useRef<HTMLDivElement>(null);
  const [mode,choose]=useState<"armor"|"gear"|"fallback">("armor");
  const [ready,setReady]=useState(false);
  const rotation=useRef(.32);
  if(previewYaw!=null) rotation.current=previewYaw*Math.PI/180;
  const action=useRef(pose);
  action.current=pose;
  const weapon=useRef<SVGSVGElement>(null), helmet=useRef<SVGSVGElement>(null), accessory=useRef<SVGSVGElement>(null);
  const drag=useRef<number|null>(null);
  useEffect(()=>{
    const host=mount.current;
    if (!host || mode!=="armor") return;
    let stopped=false, dispose=()=>{};
    const fail=()=>{if(!stopped) choose("fallback");};
    Promise.all([import("three"),import("./alpha-mecha"),import("three/examples/jsm/environments/RoomEnvironment.js")]).then(([T,{createAlphaMecha},{RoomEnvironment}])=>{
      if(stopped) return;
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
      const canvas=renderer.domElement;
      dispose=()=>renderer.dispose();
      const rig=createAlphaMecha(model,glow,accent,armorA,armorB,MODEL_RIG[model],MODEL_BUILD[model],MODEL_SKIN[model]?.s[1]);
      const scene=new T.Scene(), camera=new T.PerspectiveCamera(31,1,.1,30);
      scene.add(rig.root);
      const pm=new T.PMREMGenerator(renderer), room=new RoomEnvironment();
      const env=pm.fromScene(room,.04);
      room.dispose();pm.dispose();
      scene.environment=env.texture;
      scene.environmentIntensity=.78;
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.03;
      const key=new T.DirectionalLight(0xffecd9,2.35);
      key.position.set(4,6,4);
      const edge=new T.DirectionalLight(0x5efaff,3.9);
      edge.position.set(-3,2,-3);
      const kicker=new T.DirectionalLight(0xffb68c,2.15);
      kicker.position.set(3,2,-4);
      scene.add(key,edge,kicker,new T.HemisphereLight(0xe4f6ff,0x4b6699,1.1));
      const bounds=new T.Box3().setFromObject(rig.root);
      const height=bounds.max.y-bounds.min.y;
      camera.position.set(0,height*.54+bounds.min.y,height*2.03);
      camera.lookAt(0,height*.5+bounds.min.y,0);
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,high?2:1.5));
      const size=()=>{const w=Math.max(1,host.clientWidth), h=Math.max(1,host.clientHeight);
        renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
      const resize=new ResizeObserver(size);resize.observe(host);size();
      host.appendChild(canvas);
      const reduced=matchMedia("(prefers-reduced-motion: reduce)");
      let frame=0, prev=-Infinity, visible=true, slow=0, yaw=rotation.current;
      const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});
      observer.observe(host);
      canvas.addEventListener("webglcontextlost",fail);
      dispose=()=>{
        cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();
        canvas.removeEventListener("webglcontextlost",fail);canvas.remove();
        env.dispose();rig.dispose();renderer.dispose();
      };
      const point=new T.Vector3();
      function anchor(el,bone,x,y,z){
        if(!el)return;
        point.set(x,y,z).applyMatrix4(bone.matrixWorld).project(camera);
        el.style.left=(50+50*point.x)+"%";
        el.style.top=(50-50*point.y)+"%";
      }
      const draw=(now:number)=>{
        if(stopped) return;
        frame=requestAnimationFrame(draw);
        if(!visible || document.hidden || now-prev<(drag.current!==null?16:high?32:49))return;
        const elapsed=now-prev;prev=now;
        if(elapsed>125 && elapsed<500) slow++; else slow=Math.max(0,slow-1);
        if(slow>25 && renderer.getPixelRatio()>1) {renderer.setPixelRatio(1);size();slow=0;}
        const time=reduced.matches?0:now*.001;
        rig.update(time,action.current,rotation.current<0?-1:1,battle?1-Math.exp(-elapsed/42):1);
        yaw += Math.atan2(Math.sin(rotation.current-yaw),Math.cos(rotation.current-yaw))*(reduced.matches ? 1 : 1-Math.exp(-elapsed/47));
        rig.root.rotation.y=yaw+.09*Math.sin(time*.86);
        renderer.render(scene,camera);
        if(battle){
          anchor(weapon.current,rig.wrist,-5,-47,14);
          anchor(helmet.current,rig.head,0,hat?.at==="face"?33:64,19);
          anchor(accessory.current,rig.spine,-32,acc?.at==="hip"?0:56,14);
        }
      };
      draw(performance.now());setReady(true);
    }).catch(fail);
    return ()=>{stopped=true;dispose();setReady(false)};
  },[mode,model,glow,accent,armorA,armorB,high,battle,hat?.at,acc?.at]);
  const active=ready && mode==="armor";
  return <>
    <div ref={mount} className="alpha-model" data-pose={pose} data-model={model} data-ready={active} data-view={mode} aria-busy={mode==="armor" && !ready}
      onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(drag.current!==null){rotation.current+=(e.clientX-drag.current)*.022;drag.current=e.clientX}}}
      onLostPointerCapture={()=>{drag.current=null}}>
      {battle && active && <>
        {held && <svg ref={weapon} className="alpha-item weapon" viewBox="0 0 64 64"><g transform={`translate(32 32) rotate(${(pose==="ready"?-52:-12)-(held.ax??-90)}) translate(${-(held.g?.[0]??32)} ${-(held.g?.[1]??44)})`}>{held.node}</g></svg>}
        {hat && <svg ref={helmet} className="alpha-item helmet" viewBox="0 0 64 64">{hat.node}</svg>}
        {acc && <svg ref={accessory} className="alpha-item accessory" viewBox="0 0 64 64">{acc.node}</svg>}
      </>}
      {mode==="fallback" && <button type="button" className="alpha-retry" onClick={()=>choose("armor")}>
        {pickT(lang,"โหลดโมเดล 3D อีกครั้ง","Retry 3D model","重新加载 3D 模型")}
      </button>}
    </div>
    {children}
    {previewYaw==null && (active || mode==="gear") && <button className="alpha-switch" type="button"
      aria-label={pickT(lang,"สลับภาพหุ่นและชุดอุปกรณ์","Switch robot and equipment view","切换机甲和装备视图")}
      onClick={()=>choose(mode==="armor"?"gear":"armor")}>{active?"⚙":"3D"}</button>}
  </>;
}
