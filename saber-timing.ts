// Keep contact, pose recovery and the energy blade on the same time scale.
export const SABER_SPEED=1.2;
export const saberMs=(base:number)=>Math.round(base/SABER_SPEED);
