import * as T from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Landmarks stay beyond the collision boundary. Bake the static skyline into
// two draw calls so the same silhouettes are available on lower-end devices.
export function buildHorizon(scene:T.Scene, level:number, tint:number) {
  const key=level>=1 && level<=10 ? level : 0;
  const dark:T.BufferGeometry[]=[],lit:T.BufferGeometry[]=[];
  const matrix=new T.Matrix4(),scale=new T.Vector3(),point=new T.Vector3(),q=new T.Quaternion();
  const box=new T.BoxGeometry(),spire=new T.CylinderGeometry(.04,.7,1,6);
  const orb=new T.IcosahedronGeometry(1,1),ring=new T.TorusGeometry(1,.043,6,40);
  const bake=(geo:T.BufferGeometry,light:boolean,x:number,y:number,z:number,w:number,h:number,d:number,a:number,b=0)=>{
    point.set(x,y,z);scale.set(w,h,d);q.setFromEuler(new T.Euler(0,a,b,"YXZ"));
    const copy=geo.index ? geo.toNonIndexed() : geo.clone();
    copy.deleteAttribute("uv");copy.applyMatrix4(matrix.compose(point,q,scale));
    (light?lit:dark).push(copy);
  };
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,r=55+(j*13%8),x=Math.sin(a)*r,z=Math.cos(a)*r;
    const height=16+((j*29+key*11)%19);
    const part=(g:T.BufferGeometry,l:boolean,y:number,w:number,h:number,d:number,b=0)=>bake(g,l,x,y,z,w,h,d,a,b);
    switch(key){
      case 1: // spaceport cranes
        part(box,false,height/2,3,height,4);part(box,false,height,12,2,4);
        part(box,true,height+1,11,.4,3);break;
      case 2: // induction towers
        part(box,false,height/2,6,height,6);
        for(let k=0;k<3;k++)part(box,true,height-k*3,6.3,.65,6.3);break;
      case 3: // luminous arboretum
        part(box,false,height/2,1.6,height,1.6);
        part(orb,false,height,9,5,8);part(orb,true,height+3,5,2.3,5);break;
      case 4: // ice fans
        part(spire,false,14,14,height+10,13,Math.sin(j)*.48);
        part(spire,true,16,3,height+6,3,Math.sin(j)*.48);break;
      case 5: // cargo stacks
        for(let k=0;k<height/6;k++)part(box,false,k*6,13,5.6,9);
        part(box,true,Math.floor(height/6)*6+3,12,.45,9);break;
      case 6: // orbital arrays
        part(box,false,height/2,3,height,4);part(ring,true,height,6,6,6);
        part(orb,false,height,2,2,2);break;
      case 7: // hive
        part(orb,false,10,12,height*.62,12);part(orb,true,10+height*.59,3,3,3);break;
      case 8: // fractured ship fins
        part(box,false,14,6,height,8,-.65);part(box,true,14,1,height+1,8.2,-.65);break;
      case 9: // lava calderas
        part(spire,false,6,25,height+12,25);part(orb,true,height*.5+11,1.5,2,1.5);break;
      case 10: // mothership
        part(spire,false,25,11,height,9,Math.PI);part(ring,true,24,5,9,4);break;
      default:
        part(box,false,height/2,8,height,9);part(box,true,height,8,.5,9);
        part(box,false,height+3,.55,6,.55);part(orb,true,height+6,.6,.6,.6);
    }
  }
  for(const g of [box,spire,orb,ring])g.dispose();
  for(const batch of [dark,lit]){
    const geometry=mergeGeometries(batch);
    for(const g of batch)g.dispose();
    if(geometry) scene.add(new T.Mesh(geometry,batch===dark?
      new T.MeshStandardMaterial({color:0x283c59,roughness:.55,metalness:.24}):
      new T.MeshBasicMaterial({color:tint,toneMapped:false})));
  }
}
