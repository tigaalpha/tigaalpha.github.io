import assert from "node:assert/strict";
import {buildSync} from "esbuild";
const src=buildSync({entryPoints:["voice-knowledge.ts"],bundle:true,write:false,format:"esm"}).outputFiles[0].text;
const {voiceKnowledge}=await import("data:text/javascript;base64,"+Buffer.from(src).toString("base64"));
const ask="C major";
const hub={getKBContext:q=>"base "+q,getFullKBContext:async q=>"full "+q};
const never=()=>new Promise(()=>{});
assert.equal(await voiceKnowledge(ask,()=>hub,never),"full C major");
assert.equal(await voiceKnowledge(ask,()=>null,async()=>hub),"full C major");
for(const getFullKBContext of [never,async()=>{throw Error("offline")}]){
  assert.equal(await voiceKnowledge(ask,()=>({...hub,getFullKBContext}),never,10),"base C major");
}
assert.equal(await voiceKnowledge(ask,()=>null,never,10),"");
console.log("Voice knowledge OK: warm, cold, timeout, rejected, missing");
