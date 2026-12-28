import React from "react";

// Stable chassis IDs preserve inventory, class and combat balance.
export const raidFrames = ["vanguard","sentinel","reaper","aurora","magnus","rift","foundry","vesper"];
export const raidNames = ["Vanguard","Pulse","Reaper","Prism","Titan","Rift","Foundry","Vesper"];
export const raidRig=(index:number)=>[0,1,2,3,4,2,4,3][index] ?? index;
export const raidPaint=[
  {armorA:"#b5c8dc",armorB:"#33435b",glow:"#ff1530"},
  {armorA:"#343842",armorB:"#bd6922",glow:"#ff5300"},
  {armorA:"#9255bf",armorB:"#321547",glow:"#ff0045"}
];

export function RaidHelm({frame:f,id,yaw,glow}) {
  const alloy = ["#ecf6ff","#30405e","#46203a","#ce96ff","#b28c53"][f];
  const visor = "url(#"+id+"-glass)";
  const shell = "url(#"+id+"-alloy)";
  const trim = "url(#"+id+"-bevel)";
  const x = yaw*10;
  const eye = f===4 ? "#39faff" : glow;
  return <g data-raid={raidNames[f]} strokeLinejoin="round">
    <defs>
      <linearGradient id={id+"-alloy"} x2="0.93" y2=".48">
        {["#0e1425",alloy,"#ffffff",alloy,"#30344d","#080c1d",alloy].map((c,i)=><stop key={i} offset={[0,.18,.23,.36,.59,.78,1][i]} stopColor={c}/>)}
      </linearGradient>
      <linearGradient id={id+"-bevel"} x2=".28" y2="1">
        {["#fff",alloy,"#131933",alloy,"#090d1b"].map((c,i)=><stop key={i} offset={[0,.23,.58,.62,1][i]} stopColor={c}/>)}
      </linearGradient>
      <radialGradient id={id+"-glass"} cy=".24" r=".76">
        <stop stopColor="#547499"/><stop offset=".42" stopColor="#111b30"/><stop offset="1" stopColor="#02030a"/>
      </radialGradient>
    </defs>
    <path d={f===1?"M27 39Q26 6 60 6Q94 6 93 39L85 62 68 74H52L35 62Z":"M28 30L36 13 49 7H71L84 13 92 30 88 55 70 73H50L32 55Z"} fill={shell} stroke="#9fbcde" strokeWidth=".8"/>
    {[0,1].map(i=><g key={i} transform={i?"translate(120 0) scale(-1 1)":undefined}>
      <path d="M34 19L25 26 23 46 31 56 37 51Z" fill={trim} stroke="#081221"/>
      <path d="M30 26L27 39 30 46" stroke={eye} strokeWidth="2" fill="none"/>
      {f===2&&<><path d="M42 28L9 4 19 32 38 44Z" fill={trim} stroke="#ff2864"/><path d="M13 9L22 30 36 36Z" fill="#180b1c"/><path d="M20 15L37 30 33 31Z" fill={eye}/></>}
      {f===3&&<><path d="M55 51L17 8 27 40 13 33 37 61Z" fill={shell} stroke="#ffc7ff"/><path d="M17 8L38 45 26 24Z" fill="#fbd5ff"/><path d="M27 40L13 33 40 54Z" fill="#877dff"/></>}
      {f===4&&<path d="M34 16H24L17 27V51L27 61 41 53 37 35Z" fill={shell} stroke="#ffd582" strokeWidth="1.5"/>}
    </g>)}
    <g transform={`translate(${60+x} 0) scale(${1-Math.abs(yaw)*.21} 1) translate(-60 0)`}>
      <path d={f===1?"M28 30Q60 19 92 30L88 48Q60 55 32 48Z":"M30 26L60 32 90 26 84 50 60 68 36 50Z"} fill={visor} stroke="#060816" strokeWidth="2"/>
      {f===1 ? <>
        <path d="M60 7V24M44 52L47 63 60 70 73 63 76 52" fill="none" stroke="#57ebff" strokeWidth="1.5"/>
        {[9,14,8,17,11,6,13,18,10,15,7,12,9].map((h,i)=><rect key={i} x={33+i*4.25} y={46-h} width="3.2" height={h} fill={i%3?"#ff801c":"#ffdf70"}/>)}
        <path d="M32 31Q59 21 87 30L82 33Q58 27 32 36Z" fill="#fff" opacity=".25"/>
      </> : <>
        {[0,1].map(i=><g key={i} transform={i?"translate(120 0) scale(-1 1)":undefined}>
          <path fill={trim} stroke={alloy} d={f===4?"M28 17L47 9 56 17 54 31 27 27Z":"M28 9L60 32 60 39 34 27Z"}/>
          <path fill={shell} stroke="#14172a" d="M30 42L46 52 60 49 60 75 40 63Z"/>
          <path fill="#090c20" d="M34 48L49 55 56 67 43 60Z"/>
          {f!==2&&<><path fill={eye} d={f===4?"M37 34L52 36 48 44 39 42Z":"M33 31L58 40 55 48 39 42Z"}/><path fill="white" d={f===4?"M40 36L49 37 45 40Z":"M36 34L56 41 52 43Z"}/></>}
        </g>)}
        <path fill={trim} d="M44 54L60 46 76 54 65 74H55Z" stroke="#080f24"/>
        <path d="M49 56H71M52 60H68M54 64H66" stroke="#080f24" strokeWidth="2"/>
        {f===2&&<><circle cx="60" cy="38" r="14" fill="#280719" stroke={eye}/><circle cx="60" cy="38" r="10" fill={eye}/><circle cx="60" cy="38" r="6" fill="#fff"/></>}
        {f===3&&<path d="M60 0L75 22 60 37 45 22Z" fill={shell} stroke="#ffd7ff"/>}
        {f===0&&<path d="M45 11L60 23 75 11 60 31Z" fill={eye}/>}
      </>}
    </g>
  </g>;
}

export function RaidBack({frame:f,glow}) {
  if(f===1) return null;
  return <>{[0,1].map(i=><g key={i} transform={i?"translate(120 0) scale(-1 1)":undefined}>
    {f===3 ? [0,-32,-68,-106].map((a,j)=><g key={a} transform={`rotate(${a} 42 130)`}>
      <path d="M48 144L-32 89 -58 35 9 66Z" fill={j%2?"#8551ff":"#ff54cb"} stroke="#ffc4ff" opacity=".8"/>
      <path d="M48 144L-58 35 -8 100Z" fill="#b3f6ff" opacity=".62"/>
      <path d="M40 134L-58 35" stroke={glow} strokeWidth="3"/>
    </g>) : f===4 ? <path d="M47 103L31 70 1 72 -22 109 -14 144 15 150Z" fill="#172039" stroke="#dfad61" strokeWidth="5"/> :
    <><path d={f===0?"M43 106L0 191 -41 309 9 254 39 172Z":"M46 123L-30 57 -6 114 -25 107 20 160Z"} fill="#162b50" stroke={glow} strokeWidth="3"/>
    <path d={f===0?"M15 188L-37 302 4 251Z":"M-26 61L6 106 32 115Z"} fill={glow}/></>}
  </g>)}</>;
}

export function RaidChest({frame:f,glow}) {
  const trim=f===4?"#dfad61":f===0?"#cddcf0":f===3?"#bb93ff":"#59637e";
  return <g className="ca-core" transform={f===1?"translate(60 129) scale(.88)":"translate(60 129)"}>
    <path d="M-41 -20L0 -12 41 -20 32 11 0 27 -32 11Z" fill="#0b1020" stroke={trim} strokeWidth="2"/>
    {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
      <path fill={trim} d="M7 -9L42 -24 34 -9 11 1Z"/>
      <path fill="#334059" d="M8 10L34 1 29 11 2 23Z"/>
      <path fill={glow} d="M11 4L33 -6 29 -1 12 7Z"/>
    </g>)}
    <path d="M-14 -12H14L0 21Z" fill="#080e20" stroke={trim} strokeWidth="2"/>
    <path d="M-8 -6H8L0 12Z" fill={glow}/>
  </g>;
}
