// Run with node scripts/check-companions.mjs. No browser or GPU required.
import assert from "node:assert/strict";
import {buildSync} from "esbuild";
import {Vector3} from "three";
import {createRequire} from "node:module";
const out=buildSync({entryPoints:["companion-rig.ts"],write:false,bundle:true,format:"cjs",external:["three"]});
const mod={exports:{}};
new Function("module","require",out.outputFiles[0].text)(mod,createRequire(import.meta.url));
const {companionRig,strideLengths}=mod.exports;
for(const [id,stride] of strideLengths.entries()){
  const {pose,root,dispose}=companionRig(id);
  const feet=root.children.slice(1).map(leg=>leg.children[0].children[0]);
  assert.equal(feet.length,id===2?2:4);
  const foot=new Vector3();
  for(const period of [1.5,.55]){
    const lows=feet.map(()=>Infinity),highs=feet.map(()=>-Infinity);
    for(let k=0;k<180;k++){
      pose(7200+k*period/90,period/90,stride/90,0,"");
      if(k<90)continue;
      feet.forEach((f,j)=>{
        const y=f.getWorldPosition(foot).y;
        assert.ok(Number.isFinite(y)&&y>.13,"Foot below ground");
        lows[j]=Math.min(lows[j],y);highs[j]=Math.max(highs[j],y);
      });
    }
    for(let j=0;j<feet.length;j++){
      assert.ok(lows[j]<.15,"Missing ground contact");
      assert.ok(highs[j]>.24,"Missing swing");
    }
  }
  const wing=id===2?root.children[0].children.find(c=>c.isGroup&&c.position.z===.25):null;
  for(let k=0;k<=60;k++){
    const prev=wing?.rotation.x;
    pose(9000+k/60,1/60,0,Math.sin(k*Math.PI/60),"");
    if(wing)assert.ok(Math.abs(wing.rotation.x-prev)<.32,"Wing snapped");
    if(k===30)for(const f of feet)assert.ok(f.getWorldPosition(foot).y>.45);
  }
  dispose();
  console.log("PASS",id,feet.length,"legs");
}
