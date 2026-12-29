import kit from "./assets/orbit-kit.png";
import surface from "./assets/orbit-surface.png";
export const atlas=new Image(),terrain=new Image();
atlas.src=kit;terrain.src=surface;
const tiles=["hab","solar","water","oxy","farm","mine","lab","med","barn","tree","wind","rocket","carrot","corn","tomato","pumpkin"];
export const tileOf=(id:string)=>tiles.indexOf(id);
export function tileStyle(id:string){
 const n=tileOf(id);
 return n<0?undefined:{backgroundImage:"url("+kit+")",backgroundPosition:(n%4)*100/3+"% "+Math.floor(n/4)*100/3+"%",backgroundSize:"400% 400%"};
}
export function paintTile(x:CanvasRenderingContext2D,id:string,cx:number,base:number,w:number,h:number){
 const n=tileOf(id),u=atlas.naturalWidth/4;
 if(!u||n<0)return false;
 x.drawImage(atlas,(n%4)*u+3,Math.floor(n/4)*u+3,u-6,u-6,cx-w/2,base-h,w,h);
 return true;
}
export function surfaceLayer(x:CanvasRenderingContext2D,grass:boolean,w:number,h:number,alpha:number){
 const u=terrain.naturalWidth/2;
 if(!u)return;
 x.save();x.globalAlpha=alpha;
 x.drawImage(terrain,grass?u:0,0,u,terrain.naturalHeight,0,0,w,h);
 x.restore();
}
