import {factLesson,safetyLesson} from "./tutor-facts";
import {guidedDemo} from "./tutor-guidance";
import {lessonCard,referenceFor,reviewPlan} from "./tutor-curriculum";
import {topicLesson} from "./tutor-lessons";

// Evaluate each independent subquestion. Never discard an unresolved second part.
export function directLesson(user:string,q:string,lang:string){
 const safe=safetyLesson(q,lang);
 if(safe)return safe;
 const card=(s:string)=>factLesson(s,lang)||lessonCard(s,lang)||topicLesson(s,lang);
 const parts=q.split(/(?:[?？;\n]+|\s+และ\s+|\s+and\s+|\s+กับ\s+)/i).map(s=>s.trim()).filter(Boolean);
 if(parts.length>1&&parts.length<=6){
   const answers=parts.map(part=>{
     const c=card(part);
     if(c)return c;
     const d=guidedDemo(part,"right");
     if(d)return {text:d.label+" · "+d.spelled.join(" "),reference:referenceFor(d)};
     return null;
   });
   if(answers.every(Boolean))return {role:"ai",noSeq:true,
     text:answers.map((a,i)=>(i+1)+". "+a.text).join("\n"),references:answers.map(a=>a.reference).filter(Boolean)};
   if(answers.some(Boolean)&&/[?？;\n].+/.test(q))return null;
 }
 return reviewPlan(user,q,lang)||card(q);
}
