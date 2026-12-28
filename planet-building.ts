import * as THREE from "three";
import meshes from "./planet-habitats.json";
import {climate} from "./planet-theme";

// Baked Blender meshes, in millimetres. Each building owns its disposable buffers.
export function habitat(theme:keyof typeof climate,size=1){
  const group=new THREE.Group();
  for(const [slot,[xyz,faces]] of Object.entries(meshes[theme])){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));
    geometry.setIndex(faces);
    geometry.scale(.001,.001,.001);
    geometry.computeVertexNormals();
    const color=climate[theme].paint[+slot];
    const glass=slot==="3";
    const mat=new THREE.MeshStandardMaterial({color,roughness:glass?.15:.42,metalness:glass?.45:.26,
      emissive:slot==="2" || (theme==="neon" && slot==="4") ? color : 0,emissiveIntensity:1.6});
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  group.scale.setScalar(size);
  return group;
}
