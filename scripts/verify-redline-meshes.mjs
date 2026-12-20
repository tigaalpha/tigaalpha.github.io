import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { readFileSync } from "node:fs";
const {outputFiles}=buildSync({entryPoints:["redline-geometry.ts"],bundle:true,platform:"node",format:"cjs",write:false});
const mod={exports:{}};
new Function("module","exports",outputFiles[0].text)(mod,mod.exports);
const {machined}=mod.exports;
for (const part of Object.keys(JSON.parse(readFileSync("redline-meshes.json","utf8")))) {
  const original=machined(part), scaled=machined(part,2,3,4);
  const a=original.attributes.position,b=scaled.attributes.position;
  assert.ok(a.count>0 && a.count%3===0 && a.count<=9000);
  assert.notEqual(a.array,b.array);
  for(let i=0;i<a.array.length;i++){
    assert.ok(Math.abs(a.array[i]*(2+i%3)-b.array[i])<1e-5);
  }
  const normal=original.attributes.normal;
  for(let i=0;i<a.count;i++)assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<.001);
  console.log(part,a.count/3,"triangles OK");
  original.dispose();scaled.dispose();
}
