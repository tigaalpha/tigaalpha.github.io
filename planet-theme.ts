// The controls and the 3D environment always use the same stage identity.
const stages:Record<string,keyof typeof climate>={
  colmoon:"lunar", spaceranch:"solar", colmars:"lunar", ranchmars:"neon",
  coltitan:"neon", ranchtitan:"lunar", colproxima:"solar", ranchproxima:"solar",
  arkfarm:"solar", arkherd:"neon"
};
export function biome(id:string){return stages[id] || "lunar"}
export const climate={
  lunar:{sky:"#271c29",soil:"#ad632d",light:"#ffdcab",rim:"#ff9444",filter:"sepia(.32) contrast(1.08)",paint:[0x302c39,0xeadab9,0xff9900,0x31425b,0xe78b38]},
  neon:{sky:"#120d34",soil:"#462284",light:"#87caff",rim:"#ff28ca",filter:"hue-rotate(38deg) saturate(1.45) brightness(.84)",paint:[0x101128,0x332952,0x00fff5,0x115181,0xff18b0]},
  solar:{sky:"#074d5e",soil:"#298763",light:"#fff9d9",rim:"#65ffcf",filter:"saturate(1.22) brightness(1.09)",paint:[0x387981,0xfffbeb,0xffc045,0x40ccdb,0x60bf36]}
};
