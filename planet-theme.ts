// One shuffled deck per player, shared by all renderers. Keep existing saves independent.
const decks = [
  ["lunar","neon","solar"], ["lunar","solar","neon"], ["neon","lunar","solar"],
  ["neon","solar","lunar"], ["solar","lunar","neon"], ["solar","neon","lunar"]
] as const;
let seed:number;
export function biome(id:string) {
  if(seed===undefined){
    seed=Math.floor(Math.random()*decks.length);
    try {
      const old=localStorage.getItem("tg_biome_v1");
      if(old && /^[0-5]$/.test(old)) seed=Number(old);
      else localStorage.setItem("tg_biome_v1",String(seed));
    } catch {}
  }
  const order=["colmoon","spaceranch","colmars","ranchmars","coltitan","ranchtitan","colproxima","ranchproxima","arkfarm","arkherd"];
  return decks[seed][Math.max(0,order.indexOf(id))%3];
}
export const climate={
  lunar:{sky:"#271c29",soil:"#ad632d",light:"#ffdcab",rim:"#ff9444",filter:"sepia(.32) contrast(1.08)",paint:[0x302c39,0xeadab9,0xff9900,0x31425b,0xe78b38]},
  neon:{sky:"#120d34",soil:"#462284",light:"#87caff",rim:"#ff28ca",filter:"hue-rotate(38deg) saturate(1.45) brightness(.84)",paint:[0x101128,0x332952,0x00fff5,0x115181,0xff18b0]},
  solar:{sky:"#074d5e",soil:"#298763",light:"#fff9d9",rim:"#65ffcf",filter:"saturate(1.22) brightness(1.09)",paint:[0x387981,0xfffbeb,0xffc045,0x40ccdb,0x60bf36]}
};
