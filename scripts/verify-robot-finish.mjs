import assert from "node:assert/strict";
import {buildSync} from "esbuild";
import {createRequire} from "node:module";

const {outputFiles} = buildSync({
  stdin: {contents: `
    export * from "./robot-finish";
    export * from "./alpha-mecha";
    export * from "./cyber-avatar";
    export {ItemArt} from "./item-art";
  `,resolveDir:process.cwd()},
  platform:"node",format:"cjs",jsx:"automatic",bundle:true,packages:"external",write:false
});
const mod = {exports:{}};
new Function("module","exports","require",outputFiles[0].text)(mod,mod.exports,createRequire(import.meta.url));
const {robotFinish,createAlphaMecha,CHAR_MODELS,MODEL_RIG,MODEL_BUILD,MODEL_SKIN,COLORWAYS,CyberAvatar,ItemArt}=mod.exports;
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
const outfit={id:"out-dress",sw:["#ff66c4","#4a0c38"]};
for (const {id} of CHAR_MODELS) {
  const base=MODEL_SKIN[id];
  assert.ok(base,id);
  const skin=robotFinish(base,outfit,"default");
  assert.equal(skin.glow,base.glow);
  assert.equal(robotFinish(base,{id:"out-tshirt",sw:outfit.sw},"default").armorA,undefined);
  for (const dye of COLORWAYS) {
    const paint=robotFinish(base,outfit,dye.key);
    assert.equal(paint.armorA,outfit.sw[0]);
    assert.equal(paint.armorB,outfit.sw[1]);
    if(dye.key!=="default") assert.equal(paint.glow,dye.glow);
  }
  const rig=createAlphaMecha(id,skin.glow,skin.accent,skin.armorA,skin.armorB,MODEL_RIG[id],MODEL_BUILD[id],base.s[1]);
  rig.update(1.25);
  let draws=0;
  rig.root.traverse(obj=>{
    if(!obj.isMesh) return;
    draws++;
    for(const attr of Object.values(obj.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite),id);
  });
  assert.ok(draws>0 && draws<=14,id+" draw count "+draws);
  rig.dispose();
  const svg=renderToStaticMarkup(React.createElement(CyberAvatar,{...skin,model:id,pose:"ready"}));
  assert.doesNotMatch(svg,/NaN|Infinity/);
  assert.ok(svg.includes(outfit.sw[0]),id);
}
for(const art of ["out-dress","pp-2","wpn-laser","hat-cap","acc-watch"]){
  const svg=renderToStaticMarkup(React.createElement(ItemArt,{art,sw:outfit.sw}));
  assert.doesNotMatch(svg,/NaN|Infinity/);
}
console.log(CHAR_MODELS.length,"robots,",COLORWAYS.length,"dyes and item rendering passed");
