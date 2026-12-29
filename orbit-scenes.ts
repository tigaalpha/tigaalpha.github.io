import lunar from "./assets/scene-lunar.webp";
import neon from "./assets/scene-neon.webp";
import solar from "./assets/scene-solar.webp";
import cityLunar from "./assets/scene-city-lunar.webp";
import cityNeon from "./assets/scene-city-neon.webp";
import citySolar from "./assets/scene-city-solar.webp";

const scenes={ranch:{lunar,neon,solar},city:{lunar:cityLunar,neon:cityNeon,solar:citySolar}};
const cache=new Map<string,HTMLImageElement>();
export function scenery(stage:keyof typeof scenes,theme:keyof typeof scenes.city){
  const url=scenes[stage][theme];
  let img=cache.get(url);
  if(!img){
    img=new Image();
    const timer=setTimeout(()=>{if(!img.complete) img.removeAttribute("src")},10000);
    img.onload=img.onerror=()=>clearTimeout(timer);
    img.src=url;
    cache.set(url,img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

export function sceneSettled(stage:keyof typeof scenes,theme:keyof typeof scenes.city){
  scenery(stage,theme);
  return cache.get(scenes[stage][theme])!.complete;
}
