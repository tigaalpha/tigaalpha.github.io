import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {squads,mixedModels} from "../mixed-squad.ts";
const roster=readFileSync("cyber-avatar.tsx","utf8").split("export const CHAR_MODELS = [")[1].split("];")[0];
assert.deepEqual([...mixedModels].sort(),Array.from(roster.matchAll(/id:\s*"([^"]+)"/g),m=>m[1]).sort());
const glb=readFileSync("assets/raid.glb");
const {nodes}=JSON.parse(glb.toString("utf8",20,20+glb.readUInt32LE(12)));
for(const {rig,ids,name} of squads){
  const root=nodes.find(n=>n.name===ids[0]);
  const names=root.children.map(i=>nodes[i].name);
  for(const joint of ["head","core","arm","fore","leg","shin"]){
    for(const side of ["head","core"].includes(joint)?[""]:["L","R"]){
      assert(names.includes(joint+rig+side),joint+rig+side);
    }
  }
  console.log(name,ids.length);
}
