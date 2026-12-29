import frost from "./assets/frame-Vanguard.webp";
import ronin from "./assets/frame-Prism.webp";
import hell from "./assets/frame-Titan.webp";
import {squadOf} from "./mixed-squad";

export function squadArt(id:string){
  const rig=squadOf(id)?.rig;
  return rig===4?hell:rig===3?ronin:frost;
}
