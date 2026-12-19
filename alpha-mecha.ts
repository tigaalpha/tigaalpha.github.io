import * as THREE from "three";

// Coordinates below are in centimetres. Each pivot batches its plates into
// two vertex-coloured surfaces so detailing the shell costs no extra draws.
type XY = [number, number];
type XYZ = [number, number, number];
type Paint = THREE.Color;

export function createAlphaMecha(model: string, glow: string, accent: string, armorA?: string, armorB?: string,
  rig?: {bw:number; hs:number; bh?:number; chibi?:boolean},
  build?: {core:string; back:string; pa:string}, factoryPaint?:string) {
  const root = new THREE.Group();
  root.name = "Tiga / " + model;
  const frame = new THREE.Group();
  frame.scale.set(.01 * (1 + ((rig?.bw ?? 1) - 1)*.72), .01 * (rig?.bh ?? 1), .01);
  root.add(frame);

  const heavy = /^(atlas|sentinel|magnus|keeper|bastion|forge|sentry)$/.test(model);
  const stealth = /^(wraith|specter|phantom|reaper|nyx|korax)$/.test(model);
  const racing = /^(ronin|saber|talon|tempest|scout)$/.test(model);
  const tiny = rig?.chibi || /^(pixel|mochi|pip|pebble|pudding|acorn|cocoa|blossom|pengu|bubbly|poppy|honey|snowbun|plushy)$/.test(model);
  const navy = new THREE.Color(armorB || "#101b31"), black = new THREE.Color("#050c19");
  const steel = new THREE.Color("#496282"), edge = new THREE.Color("#9ebbd1");
  const white = new THREE.Color("#f3faff"), gold = new THREE.Color("#ffbb4e");
  const stripe = new THREE.Color(accent || "#435ee6");
  const neon = new THREE.Color(glow || "#0ae8ff").multiplyScalar(1.8);
  const ice = new THREE.Color("#ebffff");
  const primary = new THREE.Color(armorA || factoryPaint || accent);
  const shell = armorA ? primary.clone().lerp(white, stealth ? .06 : .18)
    : stealth ? steel.clone().lerp(primary,.45) : white.clone().lerp(primary, tiny ? .7 : heavy ? .58 : .32);
  const trim = racing ? stripe : gold.clone().lerp(stripe, .18);
  const enamel = new THREE.MeshStandardMaterial({vertexColors:true, metalness:.48, roughness:.255});
  const light = new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false});
  const parts: THREE.BufferGeometry[] = [];
  const pivots = new Map<THREE.Group,XYZ>([[frame,[0,0,0]]]);
  function joint(parent: THREE.Group, name: string, x:number, y:number, z:number) {
    const p = pivots.get(parent)!;
    const bone = new THREE.Group();
    bone.name=name;
    bone.position.set(x-p[0],y-p[1],z-p[2]);
    parent.add(bone);
    pivots.set(bone,[x,y,z]);
    return bone;
  }

  function batch(bone: THREE.Group) {
    const [ox,oy,oz]=pivots.get(bone)!;
    const surfaces = [enamel,light].map(material=>({material, pos:[] as number[], rgb:[] as number[]}));
    function face(a:XYZ,b:XYZ,c:XYZ,col:Paint,shade=1) {
      const buf=surfaces[col===neon || col===ice ? 1 : 0];
      buf.pos.push(a[0]-ox,a[1]-oy,a[2]-oz,b[0]-ox,b[1]-oy,b[2]-oz,c[0]-ox,c[1]-oy,c[2]-oz);
      for(let i=0;i<3;i++) buf.rgb.push(col.r*shade,col.g*shade,col.b*shade);
    }
    // A solid shell with a recessed back, folded edges and a raised centre.
    function plate(col:Paint, z:number, depth:number, points:XY[], rise=1, side=1) {
      const n=points.length;
      let x=0,y=0,area=0;
      const ring=points.map(([a,b])=>[a*side,b] as XY);
      for(let i=0;i<n;i++) {
        const a=ring[i], b=ring[(i+1)%n];
        x+=a[0]/n; y+=a[1]/n; area+=a[0]*b[1]-a[1]*b[0];
      }
      if(area<0) ring.reverse();
      const bevel=Math.min(depth*.28,3.8);
      const front=ring.map(([a,b]):XYZ=>[x+(a-x)*.84,y+(b-y)*.84,z]);
      const lip=ring.map(([a,b]):XYZ=>[a,b,z-bevel]);
      const back=ring.map(([a,b]):XYZ=>[x+(a-x)*.86,y+(b-y)*.86,z-depth]);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        face(front[i],front[j],[x,y,z+rise],col);
        face(lip[i],lip[j],front[j],col,.80); face(lip[i],front[j],front[i],col,.80);
        face(back[i],back[j],lip[j],col,.52); face(back[i],lip[j],lip[i],col,.52);
        face(back[j],back[i],[x,y,z-depth],col,.61);
      }
    }
    function hub(col:Paint,x:number,y:number,z:number,r:number,depth:number,sides=12) {
      const points:XY[]=[];
      for(let i=0;i<sides;i++){
        const t=i*Math.PI*2/sides;
        points.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);
      }
      plate(col,z,depth,points,.2);
    }
    function finish(){
      for(const b of surfaces){
        if(!b.pos.length) continue;
        const geo=new THREE.BufferGeometry();
        geo.setAttribute("position",new THREE.Float32BufferAttribute(b.pos,3));
        geo.setAttribute("color",new THREE.Float32BufferAttribute(b.rgb,3));
        geo.computeVertexNormals();
        parts.push(geo);
        const mesh=new THREE.Mesh(geo,b.material);
        mesh.castShadow=b.material===enamel;
        mesh.receiveShadow=mesh.castShadow;
        bone.add(mesh);
      }
    }
    return {plate,hub,finish};
  }
  const legs=batch(frame);
  legs.plate(navy,17,40,[[-32,150],[32,150],[30,131],[12,115],[-12,115],[-30,131]],3);
  legs.plate(steel,24,9,[[-23,148],[23,148],[14,128],[0,120],[-14,128]],2);
  legs.plate(trim,27,5,[[-12,145],[12,145],[0,132]],1);
  legs.finish();
  const hips:THREE.Group[]=[];
  for(const side of [-1,1]){
    const hip=joint(frame,"Hip",side*25,130,0);
    hips.push(hip);
    const legs=batch(hip);
    const armor=(c:Paint,z:number,d:number,p:XY[],rise=1)=>legs.plate(c,z,d,p,rise,side);
    // Two-piece boots, toe guards and insulated soles.
    armor(black,36,58,[[12,0],[55,0],[55,9],[44,19],[18,19],[12,10]]);
    armor(steel,36,57,[[13,5],[55,5],[54,12],[42,22],[22,23],[13,14]],2);
    armor(shell,39,36,[[13,10],[55,10],[51,20],[35,27],[19,22]],3);
    armor(trim,40,3,[[14,8],[55,8],[54,11],[14,11]]);
    armor(navy,42,3,[[19,14],[48,14],[39,20],[23,20]]);
    armor(neon,43,1,[[23,15],[45,15],[40,17],[26,17]],0);
    armor(navy,15,32,[[14,23],[45,20],[42,81],[18,82]],3);
    armor(steel,18,41,[[14,66],[19,80],[42,77],[52,58],[46,29],[30,23],[15,37]],3);
    armor(shell,24,19,[[13,65],[29,75],[48,62],[43,36],[33,22],[20,34]],5);
    armor(navy,29,6,[[26,69],[38,64],[34,37],[30,33],[26,46]],1);
    armor(neon,30,2,[[29,62],[34,60],[32,43],[29,48]],0);
    armor(trim,24,9,[[42,64],[50,59],[45,40],[39,36]],2);
    legs.hub(black,side*28,79,16,16,37);
    armor(navy,23,13,[[13,85],[26,95],[42,87],[41,74],[30,63],[15,71]],2);
    armor(edge,27,7,[[15,86],[29,93],[41,86],[39,75],[29,68],[17,74]],3);
    armor(steel,31,5,[[18,83],[30,88],[38,83],[29,74]],1);
    armor(trim,33,3,[[20,83],[29,85],[36,83],[29,80]],0);
    armor(steel,14,34,[[7,133],[36,137],[46,100],[34,84],[15,86]],2);
    armor(shell,20,24,[[7,127],[34,135],[42,102],[32,92],[15,96]],4);
    armor(navy,24,7,[[12,132],[28,123],[32,101],[25,106]],2);
    armor(shell,24,38,[[22,147],[40,148],[50,124],[42,110],[28,118]],3);
    armor(trim,28,6,[[28,128],[47,123],[43,118],[30,122]]);
    legs.finish();
  }
  const spine=joint(frame,"Upper chassis",0,145,0);
  const chest=batch(spine);
  chest.plate(navy,20,47,[[-25,143],[25,143],[45,194],[48,218],[32,234],[-32,234],[-48,218],[-45,194]],3);
  chest.plate(black,14,31,[[-17,223],[17,223],[15,255],[-15,255]],2);
  for(let i=0;i<3;i++){
    const h=145+i*12,w=25+i*4;
    chest.plate(i===0?steel:edge,25+i,12,[[-w,h+11],[0,h+5],[w,h+11],[w-4,h],[0,h-5],[-w+4,h]],2);
  }
  for(const side of [-1,1]){
    const armor=(c:Paint,z:number,d:number,p:XY[],rise=1)=>chest.plate(c,z,d,p,rise,side);
    // Silhouette and light piping follow each frame's original equipment class.
    const back=build?.back;
    if(back && back!=="none"){
      const count=back==="array"?3:back==="wing"?2:1;
      for(let i=0;i<count;i++){
        const x=(back==="wing"?118:back==="fin"?94:back==="array"?77:61)+i*13;
        const y=(back==="thruster"?260:back==="wing"?280:287)-i*21;
        const w=back==="thruster"?22:back==="wing"?17:10;
        const z=-32-i*4;
        armor(navy,z,15,[[23,188],[28,226],[x-w,y],[x,y+5],[x-6,y-33],[47,193]],2);
        armor(shell,z+4,6,[[32,216],[x-w+1,y-1],[x-1,y+3],[x-7,y-29]],2);
        armor(neon,z+7,2,[[x-w*.72,y-4],[x-3,y-1],[x-7,y-19]],0);
        armor(neon,z-14,3,[[32,212],[x-w*.75,y-3],[x-5,y],[43,209]],0);
      }
    }
    armor(steel,-21,21,[[16,183],[39,168],[56,200],[50,242],[19,238]],3);
    armor(trim,-18,12,[[27,222],[51,239],[heavy?57:67,heavy?242:257],[43,210]],1);
    armor(navy,27,17,[[6,204],[47,222],[42,188],[21,175],[0,179]],3);
    armor(trim,31,11,[[7,210],[47,226],[40,200],[14,187]],3);
    armor(shell,37,32,[[2,223],[33,235],[51,220],[42,207],[13,199],[3,206]],5);
    armor(navy,42,5,[[14,215],[44,225],[38,217],[19,211]],1);
    armor(neon,44,2,[[17,215],[39,222],[35,218],[19,213]],0);
    armor(trim,43,2,[[21,224],[33,232],[47,220],[33,228]],.4);
    armor(neon,35,2,[[17,191],[36,197],[29,192],[20,189]],0);
    armor(white,31,14,[[12,190],[42,199],[34,184],[10,172]],2);
    armor(steel,33,6,[[12,184],[29,191],[22,185],[13,181]]);
  }
  // Recessed turbine with concentric ceramic, gold and illuminated rings.
  for(const [i,c] of [navy,trim,black,steel,neon,ice].entries())
    chest.hub(c,0,201,40+i*1.55,[19,16,13,11,8.5,4.6][i],i?3:25,i<3?8:16);
  const glyph=build?.core || "orb";
  chest.hub(black,0,201,50,7.3,2,12);
  const bars = glyph==="cross"?2:glyph==="slit"?1:0;
  if(bars){
    chest.plate(ice,51,2,[[-6,199],[6,199],[6,203],[-6,203]]);
    if(bars===2) chest.plate(ice,51.4,2,[[-2,195],[2,195],[2,207],[-2,207]]);
  } else {
    const n=({diamond:4,star:10,tri:3,hex:6})[glyph] || 16;
    chest.plate(ice,51,2,Array.from({length:n},(_,i):XY=>{
      const r=glyph==="star" && i%2 ? 3.1 : 6.4;
      return [r*Math.sin(i*2*Math.PI/n),201+r*Math.cos(i*2*Math.PI/n)];
    }));
  }
  chest.finish();

  const head=joint(spine,"Tiger helm",0,235,0);
  head.scale.setScalar(tiny ? 1.24 : 1+((rig?.hs ?? 1.15)-1.15)*.5);
  const helm=batch(head);
  helm.plate(steel,19,48,[[-31,275],[-25,286],[-13,293],[13,293],[25,286],[31,275],[28,250],[14,239],[-14,239],[-28,250]],5);
  helm.plate(shell,24,38,[[-29,274],[-21,288],[0,296],[21,288],[29,274],[19,266],[-19,266]],4);
  helm.plate(black,30,15,[[-28,272],[-19,279],[0,274],[19,279],[28,272],[25,257],[9,246],[-9,246],[-25,257]],2);
  const ear=heavy?293:tiny?306:302;
  for(const side of [-1,1]){
    const armor=(c:Paint,z:number,d:number,p:XY[],rise=1)=>helm.plate(c,z,d,p,rise,side);
    armor(trim,11,23,[[12,284],[34,ear],[36,277],[26,267]],3);
    armor(navy,14,7,[[19,283],[32,ear-6],[32,273]],1);
    armor(neon,16,3,[[23,283],[30,ear-10],[30,278]],.4);
    helm.hub(navy,side*30,264,12,10,23);
    helm.hub(trim,side*30,264,14,8,5);
    helm.hub(neon,side*30,264,16,4,3);
    armor(shell,31,14,[[5,276],[17,288],[29,277],[25,270],[10,270]],2);
    armor(navy,34,4,[[10,278],[26,282],[19,277],[12,276]],0);
    armor(navy,34,4,[[14,273],[28,277],[24,273],[16,271]],0);
    armor(trim,33,5,[[0,266],[22,274],[27,271],[8,263]],1);
    armor(neon,35,4,[[3,264],[23,269],[20,261],[11,257],[5,258]],1);
    armor(ice,36.5,2,[[6,263],[20,267],[16,263],[8,261]],0);
    armor(shell,31,20,[[24,264],[31,257],[24,244],[11,238],[9,249]],3);
    armor(navy,35,5,[[17,250],[30,258],[26,251]],0);
    armor(steel,35,5,[[16,246],[25,249],[23,245]],0);
  }
  helm.plate(steel,34,10,[[-13,254],[0,259],[13,254],[11,239],[0,235],[-11,239]],4);
  helm.plate(shell,38,9,[[-11,251],[0,257],[11,251],[7,240],[0,238],[-7,240]],3);
  helm.plate(navy,42,6,[[-8,254],[0,257],[8,254],[0,249]],1);
  helm.plate(trim,32,12,[[0,295],[9,285],[6,272],[0,265],[-6,272],[-9,285]],3);
  helm.plate(neon,36,5,[[0,290],[4,281],[0,273],[-4,281]],1);
  helm.finish();

  const arms: {side:number; upper:THREE.Group; lower:THREE.Group}[]=[];
  for(const side of [-1,1]){
    const upper=joint(spine,"Shoulder",side*54,216,0);
    const lower=joint(upper,"Elbow",side*64,173,0);
    arms.push({side,upper,lower});
    const arm=batch(upper);
    const pauldron=(c:Paint,z:number,d:number,p:XY[],rise=1)=>arm.plate(c,z,d,p,rise,side);
    arm.hub(black,side*54,211,17,19,34);
    pauldron(steel,15,30,[[41,215],[67,221],[78,181],[54,170]],3);
    pauldron(edge,19,11,[[49,203],[71,210],[73,190],[59,180],[50,188]],3);
    pauldron(navy,22,7,[[51,197],[69,201],[67,194],[55,191]],1);
    const tip=build?.pa==="bare"?78:build?.pa==="spike"?103:heavy?99:racing?95:90;
    pauldron(stripe,10,31,[[45,228],[tip-6,racing?254:241],[tip,213],[80,203]],2);
    pauldron(trim,19,37,[[42,226],[61,239],[tip-8,230],[tip,201],[75,193],[48,209]],3);
    pauldron(shell,26,33,[[42,226],[61,242],[tip-8,232],[tip,207],[73,201],[49,211]],5);
    pauldron(navy,31,8,[[50,218],[68,226],[tip-5,217],[tip-5,210],[69,216],[55,211]],1);
    pauldron(neon,33,4,[[55,217],[68,222],[tip-9,216],[69,218],[57,215]],0);
    pauldron(steel,30,6,[[60,211],[70,214],[80,209],[72,206]],.5);
    // Swept twin stabilisers, lit vents and a bright chamfer on the shoulder.
    const fin = heavy ? 246 : tiny ? 240 : stealth ? 261 : 254;
    pauldron(navy,6,13,[[58,228],[tip-4,fin],[tip-9,226],[73,218]],2);
    pauldron(trim,9,5,[[65,230],[tip-6,fin-4],[tip-11,231]],1);
    pauldron(neon,11,2,[[71,232],[tip-9,fin-7],[tip-13,233]],0);
    pauldron(white,31,2,[[45,226],[61,241],[tip-9,231],[61,237]],0);
    for(let j=0;j<3;j++){
      const x=61+5*j;
      pauldron(navy,33,2,[[x,228],[x+3,228],[x+6,233],[x+3,233]],0);
    }
    arm.finish();
    const fore=batch(lower);
    const cuff=(c:Paint,z:number,d:number,p:XY[],rise=1)=>fore.plate(c,z,d,p,rise,side);
    fore.hub(black,64*side,173,16,13,32);
    fore.hub(trim,64*side,173,17,8,4);
    fore.hub(steel,64*side,173,19,5,4);
    cuff(navy,15,32,[[49,166],[78,174],[82,141],[69,122],[52,129]],3);
    cuff(shell,21,31,[[49,161],[62,169],[80,180],[85,147],[75,131],[53,135]],4);
    cuff(steel,26,12,[[52,151],[57,161],[79,172],[76,146],[69,139],[58,142]],2);
    cuff(neon,29,4,[[60,158],[75,166],[71,154],[61,148]],1);
    cuff(ice,30,2,[[63,155],[71,160],[68,156],[63,153]],.4);
    cuff(trim,21,33,[[52,135],[75,132],[76,125],[54,128]]);
    cuff(navy,14,27,[[52,128],[76,126],[79,107],[69,100],[51,108]],3);
    for(let i=0;i<4;i++){
      const x=52+6*i;
      cuff(steel,19,10,[[x,118],[x+5,118],[x+5,105],[x,107]]);
    }
    cuff(edge,21,9,[[48,121],[56,124],[61,113],[54,108],[48,114]],2);
    fore.finish();
  }

  function update(seconds:number,pose="idle",direction=1,blend=1){
    const kick=/^(kick|front|sweep|round)$/.test(pose);
    const strike=/^(attack|jab|hook|upper|shoot|beam|throw)$/.test(pose);
    const guard=pose==="guard", hit=pose==="hit", down=pose==="down";
    const ease=(a:number,b:number)=>a+(b-a)*blend;
    hips.forEach((h,i)=>{
      const lead=(i===0?-1:1)===direction;
      h.rotation.x=ease(h.rotation.x,kick&&lead?(pose==="sweep"?-.84:-1.45):down?-.92:0);
    });
    spine.rotation.x=ease(spine.rotation.x,down?.76:hit?-.39:kick?-.22:guard?.23:strike?.15:0);
    const breath=Math.sin(seconds*2.1);
    spine.position.y=145+breath*.85;
    spine.rotation.y=ease(spine.rotation.y,.035*Math.sin(seconds*.97)+direction*(strike?.48:pose==="wind"?-.44:0));
    head.rotation.y=.12*Math.sin(seconds*.93+.4);
    head.rotation.x=.025*Math.sin(seconds*1.7);
    for(const {side,upper,lower} of arms){
      upper.rotation.z=side*(.025+breath*.018);
      const punch=strike && (side===-direction || pose==="beam");
      upper.rotation.x=ease(upper.rotation.x,punch?(pose==="upper"?-1.7:-1.32):guard?-.55:pose==="win"?-2.38:pose==="wind"?.58:side*.085+.02*breath);
      lower.rotation.x=ease(lower.rotation.x,guard?-1.86:punch?(pose==="hook"?-.84:-.2):pose==="ready"?-.69:-.27-.08*side+.032*Math.sin(seconds*1.7+side));
      lower.rotation.z=-side*.055;
    }
    light.color.setScalar(.93+.07*breath);
  }
  update(0);
  return { root, update, head, wrist:arms[0].lower, spine, dispose() {
    for(const geo of parts) geo.dispose();
    enamel.dispose(); light.dispose();
  }};
}
