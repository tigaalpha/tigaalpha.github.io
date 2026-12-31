import {outpostGeometry} from "./adventure-outpost";
import * as T from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Bake the lobes, fruit and foliage into one shared draw per plant.
export function garden(){
  const library=new Map<string,T.Mesh>();
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
  return (id:string)=>{
    const g=new T.Group();
    let model=library.get(id);
    if(!model){
      const mesh=outpostGeometry(id);
      if(mesh){
        model=new T.Mesh(mesh,material);
        model.castShadow=model.receiveShadow=true;
        library.set(id,model);
      }
    }
    if(!model){
      const parts:T.BufferGeometry[]=[];
      function oval(color:number,x:number,y:number,z:number,w:number,h:number,d:number,angle=0,tilt=0){
        const geo=new T.SphereGeometry(1,8,5).scale(w,h,d).rotateZ(tilt).rotateY(angle).translate(x,y,z);
        const c=new T.Color(color), colors=[];
        for(let i=0;i<geo.attributes.position.count;i++) colors.push(c.r,c.g,c.b);
        geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
        parts.push(geo);
      }
      const tree=id==="tree", corn=id==="corn";
      const height=tree?1.32:corn?.44:id==="tomato"?.25:.17;
      const radius=tree?.073:.013;
      oval(tree?0x77432a:0x43812b,0,height/2,0,radius,height*.56,radius);
      for(let i=0;i<(tree?14:7);i++){
        const a=i*2.4, x=Math.sin(a), z=Math.cos(a);
        const color=[0x246831,0x6eac24,0x3a9132,0xa5cb42][i%4];
        if(tree){
          const r=.37-i*.022;
          oval(color,x*r,.79+i*.05,z*r,.29,.36,.31,a);
          if(i%2)oval(0xff9c46,x*(r+.25),.76+i*.05,z*(r+.25),.08,.09,.08);
        }else{
          const y=corn?.085+i*.042:id==="carrot"?.19:.09+i*.016;
          oval(color,x*.053,y,z*.053,.035,.096,.022,a-Math.PI/2,corn?.6:1);
          if(id==="pumpkin")oval(i%2?0xf47a0b:0xff9c12,x*.052,.081,z*.052,.063,.082,.063);
          if(id==="tomato" && i%2)oval(0xfd2d13,x*.091,y+.02,z*.091,.051,.05,.051);
        }
      }
      if(corn)oval(0xffc333,.038,.31,.02,.038,.088,.042,0,-.3);
      if(id==="carrot")oval(0xff7711,0,.057,0,.062,.092,.061);
      model=new T.Mesh(mergeGeometries(parts),material);
      model.castShadow=model.receiveShadow=true;
      library.set(id,model);
    }
    g.add(model.clone());
    return g;
  };
}
