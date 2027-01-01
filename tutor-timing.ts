// Touch onset tolerance is a training setting, not a clinical or acoustic measurement.
export const pairTolerance=100;
export function pairOK(first:number,second:number){
 return Number.isFinite(first)&&second>=first&&second-first<=pairTolerance;
}
export function timingReport(times:number[],bpm:number){
 const gaps=times.slice(1).map((t,i)=>t-times[i]);
 if(!gaps.length||bpm<=0||gaps.some(n=>n<=0))return null;
 const target=60000/bpm;
 const average=gaps.reduce((a,b)=>a+b,0)/gaps.length;
 return {target,actual:Math.round(60000/average),deviation:Math.round(gaps.reduce((a,b)=>a+Math.abs(b-target),0)/gaps.length)};
}
