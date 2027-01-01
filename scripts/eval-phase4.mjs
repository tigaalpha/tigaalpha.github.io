import cases from './phase4-holdout.mjs';
import {build} from "esbuild";
const b=await build({stdin:{contents:["facts","guidance","theory","timing"].map(m=>'export * from "./tutor-'+m+'";').join(''),resolveDir:process.cwd()},bundle:true,write:false,format:"esm"});
const {factLesson,guidedDemo,screenReply,pairOK,timingReport,drillFingers}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'));
const pc=n=>"C C# D D# E F F# G G# A A# B".split(" ").indexOf(n.slice(0,-1));
const result={},errors=[];
for(const {group,q,expected:e,id} of cases){
 const r=result[group]??={pass:0,total:0};
 r.total++;
 let pass=false;
 if(group==="safety")pass=factLesson(q,"th")?.text.startsWith("หยุด");
 if(group==="timing")pass=pairOK(0,q.gap)===e.inSync&&timingReport([0,q.period,2*q.period],q.bpm)?.deviation===0;
 if(group==="interval"||group==="contradiction"){
   const a=group==="interval"?factLesson(q,"th"):screenReply(q,"right","th");
   pass=a?.text.includes("= "+e+" ครึ่งเสียง");
 }
 if(group==="rhythm") pass=Math.abs(Number(factLesson(q,"th")?.text.match(/≈ ([\d.]+)/)?.[1])-e)<0.000051;
 if(["scale","thai","harmony"].includes(group)){
   const d=guidedDemo(q,"right");
   if(d){
     if(group==="harmony")pass=d.notes.length===e.length&&pc(d.notes[0])===e[0]&&e.every(p=>d.notes.some(n=>pc(n)===p))&&d.hand===(q.includes("left")?"left":"right");
     if(group==="scale"){
       pass=d.hand===e.hand&&d.notes.join()===e.notes.join();
       if(d.root==="C"&&d.quality==="major"){
         const digits=drillFingers(d,d.hand==="left"?[5,4,3,2,1,3,2,1]:[1,2,3,1,2,3,4,5]);
         pass&&=digits?.length===e.notes.length;
       }
     }
     if(group==="thai")pass=d.notes[0]===e.start&&d.notes.length===e.length&&(d.hand==="left")===e.left&&d.trip===(e.dir===2)&&d.down===(e.dir===1);
   }
 }
 if(pass)r.pass++;else errors.push({group,q,id});
}
console.table(result);
for(const group of Object.keys(result))console.log(group,errors.filter(x=>x.group===group).slice(0,2));
console.log("passed",cases.length-errors.length,"of",cases.length);
process.exitCode=errors.length?1:0;
