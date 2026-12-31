import assert from "node:assert/strict";
import {build} from "esbuild";
const bundle=await build({entryPoints:["chat-coach.ts"],bundle:true,write:false,format:"esm",plugins:[{
 name:"mock-i18n",setup(b){b.onResolve({filter:/^\.\/i18n$/},()=>({path:"tr",namespace:"mock"}));b.onLoad({filter:/.*/,namespace:"mock"},()=>({contents:"export const tr=(o,l)=>o[l]"}))}
}]});
const {reviewSchedule,splitAskLine,reviewPrompt}=await import("data:text/javascript;base64,"+Buffer.from(bundle.outputFiles[0].contents).toString("base64"));
const msgs=[{role:"ai",text:"hello"}];
const text="Lesson\n[? Middle C | C1 | C3 | *C4]";
assert.equal(splitAskLine(text).text,"Lesson");
for(let i=1;i<=21;i++){
 msgs.push({role:"user",text:"Teach me"});
 assert.equal(reviewPrompt(msgs).includes("milestone"),i%10===0);
 for(const flag of ["streaming","retrying","error","nonLesson","upsell"]){
  msgs.push({role:"ai",text,[flag]:true});
  assert.equal(reviewSchedule(msgs).due.has(msgs.length-1),false);
 }
 msgs.push({role:"ai",text});
 assert.equal(reviewSchedule(msgs).due.has(msgs.length-1),i%10===0);
}
assert.equal(reviewSchedule(JSON.parse(JSON.stringify(msgs))).due.size,2);
assert.equal(reviewSchedule([]).next,false);
console.log("Review schedule passed");
