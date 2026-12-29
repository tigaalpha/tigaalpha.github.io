// Run with Node 24. Exercise each mirrored rig at full and reduced refresh rates.
import assert from "node:assert/strict";
import {Group} from "three";
import {combatMotion} from "../raid-motion.ts";

for(const dt of [1000/60,1000/30])for(const yaw of [-26,26]){
  for(const pose of ["jab","attack","hook","upper","front","kick","round","sweep"]){
    const sides=[0,1].map(()=>({arm:new Group(),fore:new Group(),leg:new Group(),shin:new Group()}));
    const move=combatMotion(new Group(),new Group(),new Group(),sides);
    let now=0;
    const run=(name,ms)=>{
      const until=now+ms;
      while(now<until){move(now,dt,name,yaw,false);now+=dt}
    };
    run("ready",600);
    const leg=/front|kick|round|sweep/.test(pose);
    const lead=sides[yaw<0?1:0];
    const joint=leg?lead.leg:lead.arm;
    const start=joint.rotation.x;
    if(leg){
      run("wind",70);
      assert(lead.shin.rotation.x>.65);
    }
    run(pose,105);
    assert(joint.rotation.x<start-.45,pose);
    run(pose,330);
    assert(Math.abs(joint.rotation.x-start)<.06,pose);
    run("ready",450);
    assert(Math.abs(joint.rotation.x-start)<.005);
  }
}
console.log("PASS 8 attacks x 2 directions x 2 refresh rates");

// The game moves a ready fighter via its wrapper. Check that the legs follow
// distance even without a "walk" pose, then settle after a landing.
for(const hz of [30,60,90,120]) for(const yaw of [-26,26]){
  const sides=[0,1].map(()=>({arm:new Group(),fore:new Group(),leg:new Group(),shin:new Group()}));
  const move=combatMotion(new Group(),new Group(),new Group(),sides);
  const dt=1000/hz;
  const frame=(i,dx=0,air=0)=>move(i*dt,dt,"ready",yaw,false,dx,air);
  const lead=sides[yaw<0?1:0];
  for(let i=0;i<hz;i++)frame(i);
  const rest=lead.leg.rotation.x;
  const samples=[];
  for(let i=hz;i<hz*2;i++){
    frame(i,.32*Math.sign(yaw)/hz);
    samples.push(lead.leg.rotation.x);
  }
  assert(Math.max(...samples)-Math.min(...samples)>.7);
  for(let i=0;i<hz;i++)frame(2*hz+i,0,Math.sin(Math.PI*i/hz));
  assert(lead.shin.rotation.x>.3);
  for(let i=3*hz;i<hz*4;i++)frame(i);
  assert(Math.abs(lead.leg.rotation.x-rest)<.005);
}
console.log("PASS travel and landing at 30/60/90/120 Hz, both directions");
