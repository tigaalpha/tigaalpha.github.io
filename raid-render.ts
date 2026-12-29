import {combatMotion} from "./raid-motion";
import {dress} from "./raid-gear";
import * as T from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import url from "./assets/raid.glb?url";
import {mixedModels,squadOf} from "./mixed-squad";

// One offscreen GL context for both fighters. The existing fight loop owns movement and hit timing.
let loading, renderer, environment, idle, users=0;
export async function prepare(){
  if(!loading) loading=new GLTFLoader().loadAsync(url).catch(e=>{loading=null;throw e});
  const {scene}=await loading;
  return (canvas,skin,read,items,finish,low,show)=>{
    const model=mixedModels[skin],group=squadOf(model)!;
    const index=group.rig;
    const variant=group.ids.indexOf(model);
    finish={...group,...Object.fromEntries(Object.entries(finish||{}).filter(([,v])=>v!=null)),variant};
    const ctx=canvas.getContext("2d");
    const robot=scene.getObjectByName(group.ids[0]).clone();
    robot.scale.x=1+(variant%3-1)*.045;
    const shop=!!canvas.closest(".shopstage-fig");
    const size=shop?448:low?212:352;
    canvas.width=canvas.height=size;
    if(!renderer){
      renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
      renderer.toneMapping=T.ACESFilmicToneMapping;
      const room=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer);
      environment=pm.fromScene(room,.04);
      room.dispose();pm.dispose();
    }
    clearTimeout(idle);
    users++;
    const world=new T.Scene();
    world.environment=environment.texture;world.environmentIntensity=.76;
    const cam=new T.OrthographicCamera(-2.23,2.23,2.23,-2.23,.1,30);
    cam.position.set(0,2.75,10);cam.lookAt(0,2.14,0);cam.updateMatrixWorld();
    function light(c,p,x,y,z){
      const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);world.add(l)
    }
    light(0xdceeff,2.25,2,4,4);light(0x16dfff,4,-4,2,-2);light(0xff247d,4,3,1,-2);
    world.add(robot);
    const get=(name,s="")=>robot.getObjectByName(name+index+s);
    const core=get("core"),head=get("head");
    core.attach(head);
    const sides=["L","R"].map(s=>{
      const arm=get("arm",s),fore=get("fore",s),leg=get("leg",s),shin=get("shin",s);
      core.attach(arm);arm.attach(fore);leg.attach(shin);
      return {arm,fore,leg,shin};
    });
    const undress=dress(robot,core,head,sides,index,items,finish);
    const fight=!!canvas.closest(".pvpfighter");
    const animate=combatMotion(robot,core,head,sides);
    let changed=0;
    const still=shop&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame,last=-100,visible=false,lastYaw,lastPose,lastGuard;
    function draw(now){
      frame=requestAnimationFrame(draw);
      if(document.hidden)return;
      if(renderer.getContext().isContextLost()){if(visible)show(false);visible=false;return}
      const {yaw,pose,guard}=read();
      if(pose!==lastPose||guard!==lastGuard||yaw!==lastYaw)changed=now;
      const active=fight&&(now-changed<540||/walk|run/.test(pose));
      if(now-last<(active?(low?31:15):shop?32:low?65:39))return;
      const t=still?0:now*.001,dir=yaw<0?-1:1;
      if(visible&&yaw===lastYaw&&(still||(low&&!active&&pose===lastPose&&guard===lastGuard)))return;
      lastPose=pose;lastGuard=guard;
      lastYaw=yaw;
      if(fight){
        animate(now,visible?now-last:64,pose,yaw,guard);
        last=now;
      }else{
        const kick=/kick|front|round|sweep/.test(pose);
        const strike=/attack|jab|hook|upper|shoot|beam|throw|punch/.test(pose);
        const block=guard||pose==="guard",hurt=pose==="hit",walk=/run|walk/.test(pose);
        const smooth=low?1:1-Math.exp(-Math.min(now-last,120)*.026);
        last=now;
        robot.rotation.y=yaw*Math.PI/180+(shop?0:dir*.18);
        core.position.y=2+.019*Math.sin(t*3);
        core.rotation.x+=((hurt?-.36:strike?.18:kick?-.2:.02)-core.rotation.x)*smooth;
        core.rotation.y=shop?0:dir*(strike?.36:.09);
        head.rotation.y=shop?.07*Math.sin(t):dir*.27;
        head.rotation.x=hurt?-.28:.04;
        sides.forEach(({arm,fore,leg,shin},i)=>{
          const sign=i?1:-1,lead=sign===-dir,step=walk?sign*Math.sin(10*t):0;
          const attack=strike&&lead,extend=kick&&lead;
          const raise=pose==="win"?-2.64:block?-.82:attack?-1.56:shop?.05:lead?-.57:.02;
          arm.rotation.x+=(raise+step*.42-arm.rotation.x)*smooth;
          arm.rotation.z=sign*(attack?.06:.215+.028*Math.sin(t*2));
          fore.rotation.x+=((block?-1.68:attack?-.06:shop?-.54:-.71)-fore.rotation.x)*smooth;
          leg.rotation.x+=((extend?-1.68:step*.58+(shop?0:lead?-.23:.09))-leg.rotation.x)*smooth;
          leg.rotation.z=sign*(shop?.138:.155);
          shin.rotation.x=extend?.08:Math.max(0,step)*.52+(shop?.02:lead?.25:.1);
        });
        if(pose==="down")robot.rotation.z=dir*.8;else robot.rotation.z=0;
      }
      if(renderer.domElement.width!==size)renderer.setSize(size,size,false);
      renderer.render(world,cam);
      ctx.clearRect(0,0,size,size);ctx.drawImage(renderer.domElement,0,0);

      if(!visible){visible=true;show(true)}
    }
    frame=requestAnimationFrame(draw);
    return ()=>{
      cancelAnimationFrame(frame);undress();
      if(--users===0)idle=setTimeout(()=>{
        environment.dispose();renderer.dispose();renderer.forceContextLoss();renderer=null;
      },8000);
    };
  };
}
