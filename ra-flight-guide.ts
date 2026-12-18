import type { Gate, V3 } from "./ra-ship";

// Gates count only from the negative side of their plane. After a miss,
// fly to a point on the entry side before turning to line up another pass.
export function nextWaypoint(gates: Gate[], p: V3, recovering: Gate | null) {
  let gate: Gate | null = null, distance = Infinity;
  for (const g of gates) {
    if (g.done || g.cd > 0) continue;
    const d = Math.hypot(g.x-p.x,g.y-p.y,g.z-p.z);
    if (d < distance) { gate=g; distance=d; }
  }
  if (!gate) return null;
  const {x,y,z,nx,ny,nz,r}=gate;
  const side=(p.x-x)*nx+(p.y-y)*ny+(p.z-z)*nz;
  const retry=side>=0 || (gate===recovering && side > -r*5);
  const back=retry ? r*6 : 0;
  return {gate, retry, x:x-back*nx, y:y-back*ny, z:z-back*nz, distance:Math.round(distance)};
}

// Input axes: positive yaw points left, positive pitch points up. A rotated
// portrait cockpit's local right points down the physical display.
export function stickAxes(dx:number, dy:number, portrait:boolean) {
  const axis=(v:number)=>Math.max(-1,Math.min(1,v/60));
  return {sx:axis(portrait ? -dy : -dx),sy:axis(portrait ? dx : -dy)};
}
