import * as T from "three";
import {holdOf,hatMountOf,accMountOf} from "./item-art";

// Local coordinates in Blender joint space after glTF's Y-up conversion.
export function dress(robot,core,head,sides,index,items,finish) {
  const [weapon,hat,accessory]=items||[];
  const resources=new Set<any>();
  const own=o=>{resources.add(o);return o};
  const metal=c=>own(new T.MeshStandardMaterial({color:c,roughness:.26,metalness:.75}));
  const steel=metal(0x66758f),black=metal(0x12182b);
  const primary=finish?.glow||[0x17eaff,0xff8615,0xff1249,0xff48ed,0x0bffe1][index];
  const colors=item=>{
    const c=item.sw?.[0]||primary;
    return [metal(item.sw?.[1]||0x34405b),own(new T.MeshBasicMaterial({color:c,toneMapped:false}))];
  };
  robot.traverse(o=>{
    const m=o.material;
    if(!m)return;
    const c=m.name.endsWith(" alloy")?finish?.armorA:m.name.endsWith(" trim")?finish?.armorB:null;
    if(c)o.material=metal(c);
    if(finish?.glow&&m.name.endsWith(" plasma")){
      o.material=own(m.clone());o.material.emissive.set(primary);o.material.color.set(primary);
    }
  });
  function add(parent,geometry,m,x,y,z){
    const mesh=new T.Mesh(own(geometry),m);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const box=(p,m,x,y,z,w,h,d)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
  if(finish?.variant){
    const energy=own(new T.MeshBasicMaterial({color:primary,toneMapped:false}));
    const shell=metal(finish.armorA);
    sides.forEach(({fore},i)=>{
      const sign=i?1:-1;
      if(finish.variant==="foundry"){
        box(fore,black,sign*.24,-.34,0,.27,.6,.51);
        for(let j=0;j<3;j++)box(fore,energy,sign*.25,-.19-j*.14,.26,.21,.055,.025);
      }else{
        const blade=finish.variant==="vesper";
        const edge=add(fore,new T.ConeGeometry(.115,blade?1.06:.78,4),blade?energy:shell,sign*.27,-.72,.035);
        edge.rotation.z=Math.PI+sign*.12;
        box(fore,shell,sign*.245,-.29,0,.18,.32,.22);
        if(blade){
          const horn=add(head,new T.TorusGeometry(.24,.046,6,16,2.25),shell,sign*.205,.39,0);
          horn.rotation.z=i?-.8:Math.PI-1.45;
        }else{
          for(let j=0;j<3;j++)box(core,shell,sign*.29,.52-j*.142,.32,.39,.045,.095).rotation.z=sign*.32;
        }
      }
    });
  }
  const tube=(p,m,x,y,z,r,h,r2=r)=>add(p,new T.CylinderGeometry(r,r2,h,10),m,x,y,z);
  const ring=(p,m,x,y,z,r,t)=>add(p,new T.TorusGeometry(r,t,6,20),m,x,y,z);
  if(hat){
    const [shell,lit]=colors(hat),art=hat.art,at=hatMountOf(art).at;
    if(at==="face"){
      const y=art==="sigil"?.6:art==="mask"?.21:.38;
      for(const s of [-1,1]){
        const x=s*(art==="sigil"?.074:index===2?.265:.176);
        const z=index===1||index===2?.504:.455;
        const w=art==="sigil"?.146:index===2?.174:.373;
        box(head,black,x,y,z,w,.132,.095).rotation.z=s*.27;
        box(head,lit,x,y,z+.051,w*.86,.057,.018).rotation.z=s*.27;
        if(art!=="sigil")box(head,shell,s*.35,y+.037,.28,.075,.102,.38);
      }
    }else if(at==="ears"){
      for(const s of [-1,1]){
        tube(head,black,s*.46,.37,0,.206,.16).rotation.z=Math.PI/2;
        tube(head,lit,s*.547,.37,0,.13,.022).rotation.z=Math.PI/2;
      }
    }else if(at==="cap"||at==="band"||at==="ring"){
      tube(head,shell,0,.624,0,.387,.149,.461);
      tube(head,lit,0,.598,0,.453,.025);
      for(const s of [-1,0,1])tube(head,steel,s*.22,.742,.208,.022,.2+(s===0?.095:0),.112).rotation.z=-s*.44;
    }else{
      tube(head,steel,0,.785,0,.127,.11,.17);
      tube(head,lit,0,.883,0,.03,.18);
      if(at==="float")ring(head,lit,0,.94,0,.31,.026).rotation.x=1.57;
      else tube(head,shell,0,.89,0,.026,.21,.11);
    }
  }
  if(weapon){
    const [shell,lit]=colors(weapon),art=weapon.art;
    const {kind,k}=holdOf(art);
    const hand=new T.Group();sides[0].fore.add(hand);
    hand.position.set(-.095,-.68,.117);
    tube(hand,steel,0,0,0,.066,.53).rotation.x=1.57;
    if(kind==="gun"){
      box(hand,black,-.132,.15,.21,.209,.25,.66);
      box(hand,shell,-.169,.19,.22,.219,.17,.52);
      box(hand,lit,-.282,.18,.25,.022,.043,.39);
      for(let j=0;j<(art==="railgun"?2:1);j++){
        const len=k*.29;
        tube(hand,steel,-.135,.164+j*.14,.43,.108,len).rotation.x=1.57;
        tube(hand,lit,-.135,.164+j*.14,.44+len/2,.083,.043).rotation.x=1.57;
      }
    }else if(kind==="palm"){
      add(hand,new T.IcosahedronGeometry(.19,1),shell,0,0,.28);
      ring(hand,lit,0,0,.369,.155,.031);
    }else{
      const shaft=new T.Group();hand.add(shaft);shaft.rotation.x=1.39;
      tube(shaft,black,0,0,0,.054,.73);
      box(shaft,steel,0,.26,0,.44,.085,.113);
      if(art==="hammer"||art==="pw-5"){
        tube(shaft,steel,0,.52,0,.048,.59);
        box(shaft,shell,0,.83,0,.56,.27,.21);box(shaft,lit,0,.83,.11,.41,.046,.02);
      }else{
        tube(shaft,lit,0,.29+k*.208,0,.012,k*.42,.104);
        tube(shaft,shell,0,.29+k*.15,0,.038,k*.3,.082);
      }
    }
  }
  if(accessory){
    const [shell,lit]=colors(accessory),at=accMountOf(accessory.art);
    if(at==="arm"){
      const arm=sides[1].fore,x=index===4?.33:.255;
      box(arm,steel,x,-.31,0,.19,.29,.21);
      const shape=new T.Shape();
      shape.moveTo(0,.405);for(const [a,b] of [[.31,.264],[.255,-.12],[0,-.437],[-.255,-.12],[-.31,.264],[0,.405]])shape.lineTo(a,b);
      for(const [j,m] of [steel,shell,lit,black].entries()){
        const mesh=add(arm,new T.ExtrudeGeometry(shape,{depth:.042,bevelThickness:.014,bevelSize:.014,bevelSegments:1}),m,x*.85,-.35,.12+j*.061);
        mesh.rotation.y=.56;mesh.scale.setScalar([1,.91,.64,.53][j]);
      }
    }else{
      const x=at==="hip"?.381:at==="back"?0:.58;
      const y=at==="hip"?.03:at==="back"?.7:.94;
      const z=at==="hip"?.225:-.483;
      box(core,shell,x,y,z,.294,.382,.29);
      ring(core,lit,x,y,z+(z>0?.16:-.16),.1,.026);
      if(at==="float")box(core,steel,x*.68,y,z,.398,.083,.107);
      if(at==="back")for(const s of [-1,1])tube(core,lit,s*.135,y-.145,z,.088,.334);
    }
  }
  return ()=>resources.forEach(x=>x.dispose());
}
