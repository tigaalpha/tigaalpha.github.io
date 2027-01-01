// Independent reference: degrees and alterations, not the generator's semitone tables.
const chord:Record<string,string>={
 maj13:"1 3 5 7 9 11 13",m13:"1 b3 5 b7 9 11 13",maj11:"1 3 5 7 9 11",m11:"1 b3 5 b7 9 11",
 "6":"1 3 5 6",m6:"1 b3 5 6","69":"1 3 5 6 9","7sus4":"1 4 5 b7","9sus4":"1 4 5 b7 9",
 major:"1 3 5",minor:"1 b3 5",augmented:"1 3 #5",diminished:"1 b3 b5",
 "7":"1 3 5 b7",maj7:"1 3 5 7",m7:"1 b3 5 b7",dim7:"1 b3 b5 bb7",m7b5:"1 b3 b5 b7",
 sus2:"1 2 5",sus4:"1 4 5",add9:"1 3 5 9","9":"1 3 5 b7 9","11":"1 3 5 b7 9 11","13":"1 3 5 b7 9 11 13",
 m9:"1 b3 5 b7 9",maj9:"1 3 5 7 9","7b9":"1 3 5 b7 b9","7#9":"1 3 5 b7 #9","7b5":"1 3 b5 b7","7#5":"1 3 #5 b7",
 "7#11":"1 3 5 b7 #11","7b13":"1 3 5 b7 b13"
};
const scale:Record<string,string>={
 "jazz minor":"1 2 b3 4 5 6 7 8",major:"1 2 3 4 5 6 7 8",minor:"1 2 b3 4 5 b6 b7 8","harmonic minor":"1 2 b3 4 5 b6 7 8",
 "melodic minor":"1 2 b3 4 5 6 7 8",dorian:"1 2 b3 4 5 6 b7 8",mixolydian:"1 2 3 4 5 6 b7 8"
};
const abc="CDEFGAB";
function absolute(name:string) {
 const base="C D EF G A B".indexOf(name[0]);
 return base+name.slice(1).split("").reduce((v,s)=>v+(s==="b"?-1:1),0);
}
export function audit(d:any) {
 if(!d || !/^[A-G][b#]?$/.test(d.root)||!["left","right"].includes(d.hand)||!["scale","chord"].includes(d.mode)) return false;
 const isScale=d.mode==="scale";
 const ref=(isScale?scale:chord)[d.quality];
 if(typeof ref!=="string" || (d.down&&!isScale)) return false;
 const degrees=ref.split(" ");
 if(!Number.isInteger(d.turn)||d.turn<0||d.turn>=degrees.length||(isScale&&d.turn))return false;
 if(d.shell){if(isScale||degrees.length!==4||d.turn)return false; degrees.splice(2,1)}
 const expected=degrees.map(s=>{
   const i=Number(s.replace(/[#b]/g,""))-1;
   const delta=[0,2,4,5,7,9,11][i%7]+12*Math.floor(i/7)+(s.startsWith("#")?1:s.startsWith("bb")?-2:s.startsWith("b")?-1:0);
   return {letter:abc[(abc.indexOf(d.root[0])+i)%7],delta};
 });
 const order=expected.slice(d.turn).concat(expected.slice(0,d.turn).map(x=>({...x,delta:x.delta+12})));
 const bass=order[0].delta;
 const octave=d.octave??(d.hand==="left"?3:4);
 if(!Number.isInteger(octave)||octave<1||octave>6)return false;
 const start=12*octave+(absolute(d.root)+bass+12)%12;
 if(d.down)order.reverse();
 return order.length===d.notes.length && d.spelled.length===order.length && order.every(({letter,delta},i)=>{
   const n=d.spelled[i], key=d.notes[i], p=start+delta-bass;
   return /^[A-G](?:b{1,3}|#{1,3})?$/.test(n) && n[0]===letter && (absolute(n)+12)%12===p%12 &&
     /^[A-G]#?[1-7]$/.test(key) && absolute(key.slice(0,-1))+12*Number(key.at(-1))===p;
 });
}
