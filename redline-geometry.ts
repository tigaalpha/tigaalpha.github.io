import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import library from "./redline-meshes.json";

// Offline Blender mesh, six bytes per vertex. Each scene owns/disposes its
// buffers. Decode only during scene construction, never in a frame callback.
const templates=new Map<string,THREE.BufferGeometry>();
export function machined(part: keyof typeof library, x=1, y=x, z=x) {
  // Cache only the seven unit-sized CPU templates, never per-instance dimensions.
  const cached=templates.get(part);
  if(cached) return cached.clone().scale(x,y,z);
  const raw=atob(library[part]);
  const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  const view=new DataView(bytes.buffer);
  const n=view.getUint16(0,true);
  const xyz=new Float32Array(n*3);
  for(let i=0;i<xyz.length;i++) xyz[i]=view.getInt16(2+i*2,true)/12000;
  const offset=2+6*n;
  const indices=new Uint16Array((bytes.length-offset)/2);
  for(let i=0;i<indices.length;i++) indices[i]=view.getUint16(offset+2*i,true);
  const source=new THREE.BufferGeometry();
  source.setAttribute("position",new THREE.BufferAttribute(xyz,3));
  source.setIndex(new THREE.BufferAttribute(indices,1));

  const geometry=toCreasedNormals(source,part==="rock" || part==="cell" ? .12 : .68);
  geometry.name="TIGA / "+part;
  templates.set(part,geometry);
  return geometry.clone().scale(x,y,z);
}
