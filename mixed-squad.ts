// Membership is cosmetic. Save IDs, combat classes and shop ownership stay unchanged.
export const squads = [
  {name:"Frost Fang",rig:0,armorA:"#e8f4ff",armorB:"#5b799d",glow:"#00eaff",
    ids:"vanguard rift phantom talon pip scout nova pixel pengu snowbun tempest nimbus kestrel bubbly honey".split(" ")},
  {name:"Hellbreaker",rig:4,armorA:"#342538",armorB:"#a31b33",glow:"#ff091e",
    ids:"magnus foundry reaper sentry pebble atlas keeper bastion forge volta acorn cocoa pudding plushy sentinel".split(" ")},
  {name:"Void Ronin",rig:3,armorA:"#582690",armorB:"#ffbf54",glow:"#d528ff",
    ids:"aurora vesper ronin envoy specter meridian halcyon mochi blossom poppy wraith saber oracle korax nyx zenith".split(" ")}
];
export const mixedModels=squads.flatMap(group=>group.ids);
export function squadOf(model:string){return squads.find(group=>group.ids.includes(model))}
