import { readPower, DRAIN_SECS } from "./game-power";

export function playTime(n = readPower()) {
  const seconds = n * DRAIN_SECS;
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export type Form = { tier:number; losses:number; clean:number };
export function nextForm(previous:Form | null, tier:number, won:boolean, correct:number, asked:number):Form {
  const same = previous?.tier === tier ? previous : null;
  return { tier, losses: won ? 0 : (same?.losses || 0) + 1,
    clean: asked > 0 && correct / asked > .85 ? (same?.clean || 0) + 1 : 0 };
}

export function recommendTier(form:Form, count:number):number | null {
  if (form.losses >= 2 && form.tier > 0) return form.tier - 1;
  if (!form.losses && form.clean >= 2 && form.tier+1 < count) return form.tier+1;
  return null;
}

// A completed pair consumes both taps so a third tap cannot queue a dash.
export function directionGesture(last:{name:string; time:number}, name:"l"|"r", time:number) {
  const twice=last.name===name && time>=last.time && time-last.time<280;
  return {name:twice?"":name,time,dash:twice?(name==="r"?1:-1):0};
}
