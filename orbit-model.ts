import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Group, Mesh } from "three";
import type { climate } from "./planet-theme";

const files = import.meta.glob("./assets/orbit-*.glb", { eager:true, query:"?url", import:"default" });
export function orbitModel(kind:"hub"|"ship", theme:keyof typeof climate, ready:(model:Group)=>void){
  let closed = false, settled = false;
  const timer=setTimeout(()=>{settled=true},10000);
  let source:Group | undefined;
  function release(root:Group){
    root.traverse(node=>{
      const mesh = node as Mesh;
      if(!mesh.isMesh) return;
      mesh.geometry.dispose();
      for(const mat of [mesh.material].flat()) mat.dispose();
    });
  }
  const url = files[`./assets/orbit-${kind}-${theme}.glb`] as string;
  new GLTFLoader().load(url, ({scene})=>{
    if(closed || settled) return release(scene);
    clearTimeout(timer); settled=true;
    source = scene;
    scene.traverse(o=>{o.castShadow = o.receiveShadow = true});
    ready(scene);
  }, undefined, err=>{clearTimeout(timer);settled=true;console.warn("Using built-in orbit model",err)});
  return Object.assign(()=>{ clearTimeout(timer);closed=true;if(source) release(source) },{ready:()=>settled});
}
