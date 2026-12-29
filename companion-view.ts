import * as T from "three";
import {companionRig} from "./companion-rig";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";

let renderer:T.WebGLRenderer, env:T.WebGLRenderTarget, users=0, timer;
const resolution=512;
function init(){
  if(renderer)return;
  renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(resolution,resolution,false);
  const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
  env=pm.fromScene(room,.03);pm.dispose();room.dispose();
}

export function mountPet(canvas:HTMLCanvasElement,id:number,read,ready){
  const ctx=canvas.getContext("2d");if(!ctx)return;
  init();clearTimeout(timer);users++;
  const scene=new T.Scene(),rig=companionRig(id);
  scene.environment=env.texture;scene.environmentIntensity=.78;
  scene.add(rig.root);
  for(const [c,x,y,z,i] of [[0xfff3ed,4,6,3,2.6],[0x65cfff,-3,3,-4,4],[0xff559f,1,2,-5,2.4]]){
    const lamp=new T.DirectionalLight(c,i);
    lamp.position.set(x,y,z);scene.add(lamp);
  }
  const cam=new T.OrthographicCamera(-2,2,3,-.4,.1,30);
  cam.position.set(0,1.55,10);cam.lookAt(0,0,0);
  const arena=canvas.closest<HTMLElement>(".pvppage");
  const reduced=matchMedia("(prefers-reduced-motion:reduce)");
  let visible=true,last=0,previousX,angle,raf=0,scale=1;
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting});
  observer.observe(canvas);
  const resize=new ResizeObserver(([e])=>{
    const {width:w,height:h}=e.contentRect;
    if(w<1||h<1)return;
    const ratio=w/h;
    const span=Math.max(id===2?3.6:2.85,(id===3?4.75:4.45)/ratio);
    scale=w/(span*ratio);
    cam.left=-span*ratio/2;cam.right=-cam.left;cam.bottom=-.34;cam.top=span+cam.bottom;
    cam.updateProjectionMatrix();
    const k=Math.min(2,resolution/Math.max(w,h));
    canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);last=0;
  });
  resize.observe(canvas);
  function frame(now:number){
    raf=requestAnimationFrame(frame);
    if(!visible||document.hidden)return;
    const {yaw,travel,leader,action}=read(),D=travel?.current;
    if(last && yaw===angle && (reduced.matches&&!D || now-last<(D?25:canvas.width<200?94:48)))return;
    const dt=Math.max(.001,Math.min(.1,(now-last)/1000));
    const x=D?.[leader?"me":"pet"]??0;
    // Account for projected stride and the arena companion’s CSS scale.
    const projection=Math.max(.55,Math.abs(Math.cos((yaw-29)*Math.PI/180)));
    const dx=previousX==null||!last||now-last>250?0:
      (x-previousX)*(arena?.clientWidth||0)/(scale*projection*(leader?1:1.18));
    previousX=x;angle=yaw;
    rig.root.rotation.y=(yaw-(D?29:14))*Math.PI/180;
    rig.pose(reduced.matches?0:now*.001,dt,dx,D?.meAir||0,action);
    const w=canvas.width,h=canvas.height;
    renderer.setViewport(0,0,w,h);
    renderer.setScissor(0,0,w,h);renderer.setScissorTest(true);
    renderer.render(scene,cam);
    ctx.clearRect(0,0,w,h);ctx.drawImage(renderer.domElement,0,resolution-h,w,h,0,0,w,h);
    if(!last)ready();
    last=now;
  }
  raf=requestAnimationFrame(frame);
  return ()=>{
    cancelAnimationFrame(raf);resize.disconnect();observer.disconnect();rig.dispose();
    if(--users===0)timer=setTimeout(()=>{
      env.dispose();renderer.dispose();renderer.forceContextLoss();renderer=null;
    },3000);
  };
}
