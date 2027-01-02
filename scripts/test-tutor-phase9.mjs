import assert from "node:assert/strict";
import {build} from "esbuild";
const b=await build({stdin:{contents:["guidance","answer","check","theory","curriculum"].map(m=>'export * from "./tutor-'+m+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {drillFingers,demoTempo,aligned,guidedDemo,carryQuestion,rememberRound,reviewPlan,directLesson,screenReply,signature,saveResult,progressHint}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
const ask=q=>directLesson("",q,"th")?.text;
for (const [q,expected] of [
 ["C major V7","G7 · G B D F"],
 ["A minor V7","E7 · E G# B D"],
 ["C major V/vi","E · E G# B → Am"],
 ["C major V7/vi","E7 · E G# B D → Am"],
 ["C major V7/ii","A7 · A C# E G → Dm"],
 ["C major V7/V","D7 · D F# A C → G"],
 ["C major viiø7","Bm7b5 · B D F A"],
 ["C major V7/xyz","ระบุเป้าหมาย"],
 ["V7/vi","ระบุคีย์"],
 ["voice leading G to C","C/G"],
 ["G7 tritone substitution","Db7 · Db F Ab Cb"],
 ["Cmaj7 Drop 2","G C E B"],
 ["แผนที่ทักษะ","แรงกด MIDI · —"]
]) assert.ok(ask(q)?.includes(expected),q+" → "+ask(q));
console.log("Phase 9 checks passed");
