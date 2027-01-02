import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {build} from "esbuild";
const output=await build({entryPoints:["adventure-evolution.ts"],write:false,bundle:true,format:"esm"});
const {reactors,evolution}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'));
const store=new Map();
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
globalThis.Image=class{complete=true;naturalWidth=1536};
assert.equal(new Set(Object.values(reactors)).size,10);
for(const [stage,id] of Object.entries(reactors)){
 const tag=String(id).padStart(2,"0");
 const atlas=readFileSync("public/evolution/tiger-"+tag+".webp");
 assert.equal(atlas.subarray(8,12).toString(),"WEBP");
 const start=(learner=stage,war=false)=>evolution(stage,learner,'en',false,war);
 const evo=start();
 assert.equal(evo.tick(160,0,0),undefined);
 assert.equal(evo.tick(310,120,1),undefined);
 for(const [i,x] of [310,1500,3180].entries()){
  assert.equal(evo.tick(x,0,i+2).rank,i+1);
  assert.equal(evo.tick(x,0,i+2),undefined);
 }
 const layer={classList:{contains:()=>true},dataset:{},style:{}};
 const px={dataset:{},lastElementChild:layer};
 evo.pose(px,"ready",0,0);
 assert.equal(px.dataset.form,tag);
 assert.equal(layer.dataset.rank,"3");
 assert.equal(start().tick(310,0,0).rank,3);
 assert.equal(start(stage+'2').tick(310,0,0).rank,1);
 assert.equal(start(stage,true).tick(310,0,0),undefined);
}
assert.equal(evolution('departure','a','th',false,false).tick(310,0,0),undefined);
console.log("10 forms,",Object.keys(reactors).length,"maps, collection, persistence, isolation and war exclusion passed");
