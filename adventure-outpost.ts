import * as THREE from "three";
import packed from "./assets/outpost.b64?raw";

// Blender export: name[12], vertex and triangle counts, then XYZ (int16)
// in 1/10000 plot units, sRGB bytes and triangular uint16 indices.
const bytes = Uint8Array.from(atob(packed), c=>c.charCodeAt(0));
const data = new DataView(bytes.buffer);
const offsets = new Map<string,number>();
for(let p=0; p<bytes.length;) {
  const name = new TextDecoder().decode(bytes.subarray(p,p+12)).replace(/\0/g,"");
  offsets.set(name,p+12);
  p += 16 + 9*data.getUint16(p+12,true) + 6*data.getUint16(p+14,true);
}

export function outpostGeometry(id:string) {
  let p=offsets.get(id);
  if(p===undefined) return null;
  const n=data.getUint16(p,true), count=data.getUint16(p+2,true)*3;
  p+=4;
  const positions=new Float32Array(3*n), colors=new Float32Array(3*n);
  const color=new THREE.Color();
  for(let i=0;i<n;i++,p+=9){
    for(let j=0;j<3;j++) positions[3*i+j]=data.getInt16(p+2*j,true)/10000;
    color.setRGB(bytes[p+6]/255,bytes[p+7]/255,bytes[p+8]/255,THREE.SRGBColorSpace).toArray(colors,3*i);
  }
  const indices=new Uint16Array(count);
  for(let i=0;i<count;i++,p+=2) indices[i]=data.getUint16(p,true);
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(positions,3));
  g.setAttribute("color",new THREE.BufferAttribute(colors,3));
  g.setIndex(new THREE.BufferAttribute(indices,1));
  g.computeVertexNormals();
  return g;
}
