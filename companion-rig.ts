import * as T from "three";

export const strideLengths=[1.54,1.69,.94,1.28,1.32];

// Local +X is forward. Bake the armour into one coloured mesh per moving joint.
export function companionRig(id:number){
  const tiger=id===0,wolf=id===1,bird=id===2,rhino=id===3,fox=id===4;
  const root=new T.Group(),metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.34,flatShading:true});
  const plasma=new T.MeshBasicMaterial({vertexColors:true});
  const alloy=[0xb8c9df,0x2e273d,0x524777,0x595557,0xba99d1][id],trim=[0x70869c,0xae1836,0xac71fb,0xcb8b42,0xa52e94][id];
  const light=[0x00efff,0xff1238,0xe777ff,0xff9207,0xff24d5][id],ink=0x111926,steel=0x374253;
  const joints:T.Group[]=[];
  function joint(parent:T.Group,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);joints.push(g);return g;
  }
  const shell=new T.IcosahedronGeometry(1,1),facet=new T.IcosahedronGeometry(1,0);
  const cone=new T.ConeGeometry(1,1,7).toNonIndexed(),axle=new T.CylinderGeometry(1,1,1,10).toNonIndexed();
  function plate(g:T.Group,c:number,x:number,y:number,z:number,a:number,b:number,d:number,angle=0,shape=shell){
    const m=new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(a,b,d)).setPosition(x,y,z);
    const batch=c===light||c===0xffffff?"lit":"body";
    const buf=g.userData[batch]??={p:[],c:[]};
    const v=new T.Vector3(),rgb=new T.Color(c),pos=shape.attributes.position;
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(m);
      buf.p.push(v.x,v.y,v.z);buf.c.push(rgb.r,rgb.g,rgb.b);
    }
  }
  const sides=[-1,1],bulk=rhino?1.24:fox?.79:1;
  const body=joint(root),neck=joint(body,bird?.16:.81,bird?.63:rhino?.04:.34);
  const head=joint(neck,bird?.14:.37,bird?.14:rhino?-.12:.06);
  plate(body,ink,0,.04,0,bird?.49:1.11,.44*bulk,.42*bulk);
  for(let i=0;i<5;i++){
    const x=(i-2)*(bird?.13:.34),r=(1-.075*i)*bulk;
    plate(body,i===1?trim:alloy,x,.19,0,bird?.3:.46,.44*r,.48*r,bird?.85:.28);
    for(const s of sides){
      plate(body,steel,x,.09,s*.415*r,.22,.27,.06,.57,facet);
      plate(body,i%2?light:trim,x,.1,s*.46*r,.038,.19,.033,.57,facet);
    }
  }
  plate(neck,steel,.1,0,0,.44,.4,.38);
  for(let j=0;j<3;j++){
    plate(head,j===1?trim:steel,-.03+j*.12,.447-j*.034,0,.034,.034,.156,-.28);
  }
  const muzzle=rhino?.52:wolf?.44:bird?.26:.32;
  plate(head,ink,0,0,0,.485,.395,.385);
  plate(head,alloy,0,.145,0,.48,.32,.4,-.22);
  plate(head,steel,muzzle,-.15,0,.295,.165,rhino?.36:.24);
  plate(head,bird?trim:ink,muzzle+.21,-.135,0,.135,.105,.175,-.35,facet);
  plate(head,trim,.26,.255,0,.32,.105,.13,-.52,facet);
  for(const s of sides){
    plate(head,ink,.31,.042,.288*s,.225,.145,.105,-.39);
    plate(head,light,.36,.04,.365*s,.194,.068,.055,-.36,facet);
    plate(head,0xffffff,.396,.031,.405*s,.05,.028,.02);
    plate(head,alloy,.22,.167,.348*s,.32,.082,.097,-.4,facet);
    plate(head,alloy,.045,-.136,.329*s,.28,.117,.108,.34,facet);
    plate(head,steel,-.13,.037,.38*s,.129,.129,.039);
    plate(head,light,-.13,.037,.417*s,.061,.061,.02);
    plate(head,ink,-.13,.037,.432*s,.042,.042,.016);
    for(let j=0;j<3;j++)plate(head,ink,.044+j*.048,-.145+j*.015,.433*s,.013,.059,.015,.58);
    if(tiger||wolf)plate(head,alloy,.46,-.34,.165*s,.055,tiger?.37:.23,.061,3.03,cone);
    if(!bird){
      const h=tiger||rhino?.25:fox?.63:.51;
      plate(head,alloy,-.18,.385,.245*s,.155,h,.114,.38,tiger?shell:cone);
      plate(head,light,-.14,.4,.322*s,.065,h*.65,.028,.38,cone);
    }
    if(wolf||bird||tiger)for(let i=0;i<4;i++)
      plate(neck,i%2?trim:alloy,-.17,.29-i*.148,s*.325,.11,wolf?.68:.45,.112,1.05+i*.25,cone);
  }
  if(rhino)for(let i=0;i<2;i++){
    plate(head,trim,.49+i*.22,.27,0,.156,.42+i*.42,.16,-.29,cone);
    plate(head,light,.55+i*.22,.41+i*.14,0,.089,.29+i*.32,.1,-.29,cone);
  }
  if(bird)plate(head,trim,.51,-.21,0,.14,.27,.12,Math.PI,cone);
  const tails:T.Group[][]=[];
  for(let k=fox?-1:0;k<=(fox?1:0);k++){
    const parts:T.Group[]=[];let base=joint(body,bird?-.22:-.78,.14,k*.19);
    base.rotation.y=k*.68;
    for(let i=0;i<(rhino?3:7);i++){
      base=joint(base,i?-.212:0,0,0);parts.push(base);
      const r=fox?.072+.118*Math.sin(i*.51):bird?.109:tiger?.072:.108;
      if(fox&&i>1)plate(base,trim,-.09,r*.65,0,.11,.4,.09,1.23,cone);
      plate(base,i===6?light:i%2?trim:alloy,-.108,0,0,.202,r,r*1.12);
      plate(base,light,-.1,r*.92,0,.116,.018,.04);
    }
    tails.push(parts);
  }
  const wings=bird?sides.map(s=>{
    const shoulder=joint(body,0,.3,.25*s),tip=joint(shoulder,0,0,.74*s);
    for(let i=0;i<12;i++){
      const parent=i<5?shoulder:tip,z=s*(i<5?i*.155:(i-5)*.135);
      const len=.44+.32*Math.sin(i*.28);
      plate(parent,i%2?trim:alloy,-.19,0,z,len,.121,.17,.37,facet);
      plate(parent,light,-len*.91,-len*.27,z,.31,.049,.085,.37,facet);
    }
    return {s,shoulder,tip};
  }):[];
  const legs=sides.flatMap(s=>(bird?[0]:[1,-1]).map(front=>{
    const upper=joint(root),lower=joint(upper),foot=joint(lower);
    const r=bird?.52:bulk;
    plate(upper,ink,0,-.31,0,.244*r,.485,.215*r);
    plate(upper,alloy,0,-.19,0,.317*r,.431,.26*r,-.19);
    for(let j=0;j<3;j++)
      plate(upper,j===1?trim:alloy,-.06,.102-j*.108,s*.21*r,.33*r,.122,.101,.32,facet);
    plate(upper,light,.11,-.136,s*.303*r,.113,.031,.024,.32);
    for(let i=0;i<3;i++){
      plate(upper,ink,-.08+i*.064,-.265,s*.248*r,.016,.107,.023,.48);
      plate(lower,steel,.039,-.29-i*.058,s*.151*r,.12,.017,.021,.24);
    }
    plate(upper,steel,-.05,.045,s*.304*r,.092,.092,.023);
    plate(upper,light,-.05,.045,s*.322*r,.044,.044,.02);
    plate(lower,steel,0,0,0,.17*r,.164,.18*r);
    plate(lower,light,0,0,s*.165*r,.093,.093,.028);
    plate(lower,ink,0,0,s*.19*r,.065,.065,.02);
    plate(lower,alloy,0,0,s*.21*r,.034,.034,.022);
    plate(lower,ink,0,-.29,0,.118*r,.39,.127*r);
    plate(lower,alloy,.04,-.33,0,.167*r,.305,.17*r,-.08);
    plate(lower,trim,0,-.51,0,.164*r,.092,.162*r,0,axle);
    plate(foot,steel,.062,0,0,.236*r,.133,.185*r);
    for(let i=-1;i<=1;i++){
      plate(foot,alloy,.184*r,-.04,i*.107*r,.13,.094,.074*r);
      plate(foot,bird?trim:ink,.29*r,-.086,i*.107*r,.044,.174,.043,-1.83,cone);
    }
    // Recessed knee bearing, piston and luminous shin trace.
    const hub=joint(lower,0,0,s*.18*r);
    hub.rotation.x=Math.PI/2;
    for(const [c,rad,depth] of [[ink,.132,.045],[trim,.112,.058],[steel,.085,.066],[light,.046,.073]])
      plate(hub,c,0,0,0,rad*r,depth,rad*r,0,axle);
    plate(lower,steel,-.101*r,-.274,0,.052*r,.44,.052*r,0,axle);
    plate(lower,trim,-.101*r,-.362,0,.066*r,.208,.066*r,0,axle);
    plate(lower,light,.114*r,-.327,s*.139*r,.017,.12,.025,-.12,facet);
    return {front,s,upper,lower,foot};
  }));
  const geometries:T.BufferGeometry[]=[];
  for(const g of joints)for(const key of ["body","lit"]){
    const batch=g.userData[key];if(!batch)continue;
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(batch.p,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(batch.c,3));
    geo.computeVertexNormals();geometries.push(geo);
    g.add(new T.Mesh(geo,key==="lit"?plasma:metal));delete g.userData[key];
  }
  for(const geo of [shell,facet,cone,axle])geo.dispose();
  const {sin,cos,PI}=Math;
  const stride=strideLengths[id],weight=[1,.86,.56,1.46,.72][id];
  let phase=0,speed=0,air=0,landing=0,run=0,wingPhase=0,attack=0,recoil=0;
  let initialized=false;
  function pose(t:number,dt:number,dx:number,jump:number,action:string){
    const blend=1-Math.exp(-dt*14);
    speed+=(Math.min(1,Math.abs(dx)/dt/2.1)-speed)*blend;
    run+=(Math.min(1,Math.max(0,(speed-.4)*2))-run)*blend;
    phase=(phase+dx*(1-jump)/stride)%1;
    attack+=((action==="cast"?1:0)-attack)*blend;
    recoil+=((action==="flinch"?1:0)-recoil)*blend;
    landing=landing*Math.exp(-dt*11)+Math.max(0,air-jump);
    air=jump;
    const fly=bird?Math.min(1,air+attack*.32):0;
    // Integrate angular velocity. Multiplying elapsed time by a changing
    // frequency makes a late jump snap to a random part of the wing stroke.
    if(initialized) wingPhase=(wingPhase+dt*(4+4*speed+5*fly))%(2*PI);
    else {wingPhase=t*4;initialized=true}
    const bob=sin(phase*4*PI)*speed*(.047/weight)*(1-air);
    const h=(bird?.88:rhino?1.06:1.165)+.024*sin(t*3)+bob-.23*landing-.15*recoil;
    body.position.y=h;
    body.rotation.z=.023*sin(t*2)+.06*speed*sin(phase*2*PI)-.12*recoil+.1*attack;
    body.rotation.x=.047*speed*sin(phase*2*PI)*(1-air);
    neck.rotation.z=.055*sin(t*3.1)-body.rotation.z+.13*attack;
    head.rotation.y=.18*sin(t*1.36)*(1-speed);
    for(const [k,parts] of tails.entries())parts.forEach((p,i)=>{
      p.rotation.y=.105*sin(t*3-i*.53+k);
      p.rotation.z=(fox?(i===0?-.91+k*.45:-.19):bird?(i===0?.65:0):i===0?.8:-.176)+.052*sin(t*4-i*.51);
    });
    for(const {s,shoulder,tip} of wings){
      const beat=sin(wingPhase);
      shoulder.rotation.x=-s*(.91+.18*beat+fly*(.85*beat-.34));
      tip.rotation.x=-s*(.36+.52*sin(wingPhase-.7));
    }
    for(const {upper,lower,foot,front,s} of legs){
      const offset=(s>0?.5:0)+(front>0?.25+(rhino?.15:.25)*run:0);
      const f=((phase+offset)%1+1)%1,stance=(rhino?.71:.66)-(rhino?.12:.17)*run;
      const u=Math.max(0,(f-stance)/(1-stance));
      const lift=sin(PI*u)**2*Math.min(1,speed*2.6)*(1-air);
      const reach=(f<=stance?stance/2-f:stance*(u*u*(3-2*u)-.5))*stride;
      const tuck=jump;
      const x=front*(rhino?.69:.641);
      upper.position.set(x,h+x*sin(body.rotation.z),s*(bird?.182:.321*bulk));
      const tx=front*.083+Math.min(1,speed*3)*reach+tuck*(front*.24-.15);
      const ty=upper.position.y-.14-lift*(.19+run*.12)/Math.sqrt(weight)-tuck*.37;
      const len=bird?.492:.663;
      const bend=Math.acos(Math.min(1,Math.hypot(tx,ty)/(2*len)))*(front===1?-1:1);
      upper.rotation.z=Math.atan2(tx,ty)+bend;
      lower.position.y=foot.position.y=-len;
      lower.rotation.z=-2*bend;
      foot.rotation.z=-upper.rotation.z-lower.rotation.z-.38*lift*cos(PI*u)-.53*tuck;
    }
  }
  return {root,pose,dispose(){for(const g of geometries)g.dispose();metal.dispose();plasma.dispose()}};
}
