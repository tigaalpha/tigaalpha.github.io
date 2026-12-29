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
    world.environment=environment.texture;world.environmentIntensity=.53;
    const cam=new T.OrthographicCamera(-2.23,2.23,2.23,-2.23,.1,30);
    cam.position.set(0,2.75,10);cam.lookAt(0,2.14,0);cam.updateMatrixWorld();
    function light(c,p,x,y,z){
      const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);world.add(l)
    }
    light(0xe4edff,2.3,-3,5,3);
    light(0x63d8ff,5,-4,2,-3);
    light(0xff2974,4.2,3,1,-2);
    light(0xe9ecff,3.6,1,4,-1);
    // Local reactor spill on the inside edges of the breastplate and gorget.
    const spill=new T.PointLight(finish.glow,index===4?.51:.21,1.25,2);
    spill.position.set(0,2.83,index===4?1.18:.96);
    world.add(spill,robot);
    const get=(name,s="")=>robot.getObjectByName(name+index+s);
    const core=get("core"),head=get("head");
    core.attach(head);
    head.scale.setScalar(index===4?.68:.735);
    head.position.z+=.102;
    head.position.y-=.073;
    core.scale.set(index===4?1.095:1.04,1,1);
    const sides=["L","R"].map(s=>{
      const arm=get("arm",s),fore=get("fore",s),leg=get("leg",s),shin=get("shin",s);
      core.attach(arm);arm.attach(fore);leg.attach(shin);
      const sign=s==="L"?-1:1;
      arm.position.x+=sign*.05;
      leg.rotation.y=sign*.16;
      arm.scale.setScalar(index===4?1.085:1);
      leg.scale.set(1.04,1.035,1.035);
      return {arm,fore,leg,shin};
    });
    const undress=dress(robot,core,head,sides,index,items,finish);
    const fight=!!canvas.closest(".pvpfighter");
    const grip=new T.Vector3();
    const animate=combatMotion(robot,core,head,sides);
    let changed=0, lastX:number|undefined, lastAir=0;
    const still=shop&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame,last=-100,visible=false,lastYaw,lastPose,lastGuard;
    function draw(now){
      frame=requestAnimationFrame(draw);
      if(document.hidden)return;
      if(renderer.getContext().isContextLost()){if(visible)show(false);visible=false;return}
      const {yaw,pose,guard,travel,side,blade,offhand}=read();
      const x=travel?.current[side]??0, air=travel?.current[side+"Air"]??0;
      const dx=lastX===undefined?0:x-lastX;
      if(dx || air!==lastAir) changed=now;
      if(pose!==lastPose||guard!==lastGuard||yaw!==lastYaw)changed=now;
      const active=fight&&(now-changed<680||/walk|run/.test(pose));
      if(now-last<(active?(low?30:13):shop?32:low?65:39))return;
      const t=still?0:now*.001,dir=yaw<0?-1:1;
      if(visible&&yaw===lastYaw&&(still||(low&&!active&&pose===lastPose&&guard===lastGuard)))return;
      lastPose=pose;lastGuard=guard;
      lastYaw=yaw;
      if(fight){
        animate(now,visible?now-last:64,pose,yaw,guard,dx,air);
        lastX=x;lastAir=air;
        last=now;
      }else{
        const kick=/kick|front|round|sweep/.test(pose);
        const strike=/attack|jab|hook|upper|shoot|beam|throw|punch/.test(pose);
        const block=guard||pose==="guard",hurt=pose==="hit",walk=/run|walk/.test(pose);
        const smooth=low||!visible?1:1-Math.exp(-Math.min(now-last,120)*.026);
        last=now;
        robot.rotation.y=yaw*Math.PI/180+(shop?dir*.12:dir*.18);
        core.position.y=2+.019*Math.sin(t*3);
        core.rotation.x+=((hurt?-.36:strike?.18:kick?-.2:.112)-core.rotation.x)*smooth;
        core.rotation.y=shop?0:dir*(strike?.36:.09);
        head.rotation.y=shop?-.18*dir+.04*Math.sin(t):-dir*.14;
        head.rotation.x=hurt?-.28:.135;
        sides.forEach(({arm,fore,leg,shin},i)=>{
          const sign=i?1:-1,lead=sign===-dir,step=walk?sign*Math.sin(10*t):0;
          const attack=strike&&lead,extend=kick&&lead;
          const raise=pose==="win"?-2.64:block?-.82:attack?-1.56:lead?.036:.19;
          arm.rotation.x+=(raise+step*.42-arm.rotation.x)*smooth;
          arm.rotation.z=sign*(attack?.06:.313+.022*Math.sin(t*2));
          fore.rotation.x+=((block?-1.68:attack?-.06:lead?-.60:-.49)-fore.rotation.x)*smooth;
          leg.rotation.x+=((extend?-1.68:step*.58+(lead?-.29:.042))-leg.rotation.x)*smooth;
          leg.rotation.z=sign*(index===4?.304:.318);
          shin.rotation.x=extend?.08:Math.max(0,step)*.52+(lead?.345:.158);
        });
        if(pose==="down")robot.rotation.z=dir*.8;else robot.rotation.z=0;
      }
      if(renderer.domElement.width!==size)renderer.setSize(size,size,false);
      renderer.render(world,cam);
      if(blade?.current){
        for(let i=0;i<(offhand?.current?2:1);i++){
          const hand=i?offhand.current:blade.current;
          sides[i].fore.localToWorld(grip.set(i?.095:-.095,-.68,.117)).project(cam);
          hand.style.left=(50+130*grip.x)+"%";
          hand.style.top=(48.5-50*grip.y)+"%";
        }
      }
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
