import { machined } from "./redline-geometry";
import { nextWaypoint, stickAxes } from "./ra-flight-guide";
import { PersonalBest } from "./personal-best";
/* Robot Adventure 3D cockpit (plan 39 P4): the Adventure's ship episodes flown in first person. The rules are ra-ship.ts; this is the picture, the controls and the music-question card
   (a gate, ring or ♪ relay that counts asks ONE question; the flight freezes while it is answered, like the tune-up on foot). */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createHiFx } from "./hi-fx";
import { newShip, stepShip, shipAnswerAny, shipStats, type Ship, type SInput } from "./ra-ship";
import type { ShipDef } from "./ra-factory";
import { nextQuestion, judgeKeys, recordAnswer, readDone, type Question } from "./quiz-quest";
import * as AU from "./ah-audio";
import { NoteBreak } from "./arena-training";
import { usePlayDrain } from "./game-power-ui";
import { gfxHigh } from "./adv-gfx";
import { addRpgExp } from "./pvp-rpg";
import { logUsage } from "./shared-infra";

import { pickT } from "./lang-extra";
const T3 = (lang, th, en, zh) => pickT(lang, th, en, zh);
const prettyN = (n: string) => n.replace(/##/g, "𝄪").replace(/bb/g, "𝄫").replace(/#/g, "♯").replace(/b/g, "♭");   // spelled name with real signs
const PCN = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const WHITE = [0, 2, 4, 5, 7, 9, 11], BLACK: [number, number][] = [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5]];
const hexc = (s: string) => parseInt(String(s || "#88aaff").replace("#", ""), 16);
const addCrystals = (n: number) => { try { localStorage.setItem("tg_adv_crystals", String(Math.max(0, (parseInt(localStorage.getItem("tg_adv_crystals") || "0", 10) || 0) + n))); } catch (e) {} };
type Quiz = { q: Question; phase: "gate" | "ask" | "done"; ok: boolean | null; sel: number[]; armed: boolean; lit: number };
const parseNote = (n: string) => { const m = /^([A-G])([#b♯♭]?)(-?\d)/.exec(n); if (!m) return -1; const pc = ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as any)[m[1]] + (m[2] === "#" || m[2] === "♯" ? 1 : m[2] ? -1 : 0); return ((pc % 12) + 12) % 12; };

export function RaShipPage({ learner="guest", lang, me, skin, adminTier = 0, def, onWin, onBack, net = null }: { learner?:string; lang: string; me: string; skin?: import("./robot-finish").RobotFinish; adminTier?: number; def: ShipDef; onWin: () => void; onBack: () => void; net?: any }) {
  const t = (th: string, en: string, zh: string) => T3(lang, th, en, zh);
  const host = useRef<HTMLDivElement>(null), S = useRef<Ship>(newShip(def.kind, def.P.hard || 2, (Date.now() & 0xffff) | 1)), inp = useRef<SInput>({ sx: 0, sy: 0, fire: false, boost: false });
  const [hud, setHud] = useState<any>({}), [quiz, setQuiz] = useState<Quiz | null>(null), [res, setRes] = useState<any>(null), [paused, setPaused] = useState(false), [powerNeed, setPowerNeed] = useState<number | null>(null), [banner, setBanner] = useState("");
  const quizRef = useRef<Quiz | null>(null); quizRef.current = quiz; const pausedRef = useRef(false); pausedRef.current = paused || !!powerNeed; const log = useRef<{ topic: string; ok: boolean }[]>([]);
  if (!(S.current as any)._m) { (S.current as any)._m = 1; S.current.auto = false; }   // autopilot starts OFF; the AUTOPILOT button turns it on
  const stick = useRef({ id: -1, x0: 0, y0: 0 }); const [portrait, setPortrait] = useState(() => window.innerHeight > window.innerWidth); const doneRef = useRef(false);
  usePlayDrain(!res && !paused && !powerNeed && !quiz, adminTier, () => { if (!doneRef.current) { pausedRef.current = true; setPowerNeed(1); } });

  useEffect(() => {
    const onR = () => setPortrait(window.innerHeight > window.innerWidth); window.addEventListener("resize", onR);
    const high = gfxHigh(), el = host.current!; let raf = 0, last = performance.now(), disposed = false, bn = 0;
    const tint = (def.P.c || ["#1c2a55", "#5a7aff", "#9be8ff"]).map(hexc);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02040a); scene.fog = new THREE.FogExp2(0x02040a, 0.0016);
    const cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.5, 4000); const rd = new THREE.WebGLRenderer({ antialias: high, powerPreference: "high-performance" }); rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 2 : 1)); el.appendChild(rd.domElement); rd.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    const hifx = high ? createHiFx(rd, scene, () => cam, { bloom: 0.7, radius: 0.6, threshold: 0.75 }) : null; const fit = () => { const w = el.clientWidth || 640, h = el.clientHeight || 360; rd.setSize(w, h, false); if (hifx) hifx.setSize(w, h, Math.min(window.devicePixelRatio || 1, 2)); cam.aspect = w / h; cam.updateProjectionMatrix(); }; fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    const hemi = new THREE.HemisphereLight(0xaac8ff, 0x20243a, 1.1); scene.add(hemi); const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(-200, 120, 80); scene.add(sun);
    // A cool rim separates hulls from the sky even on Lite. No shadow maps.
    const rimLight = new THREE.DirectionalLight(0x69ddff,1.7);
    rimLight.position.set(180,45,-170); scene.add(rimLight);
    const accent = new THREE.Color(tint[2]).lerp(new THREE.Color(0x62dfff),.38);
    const haze = new THREE.Color(tint[1]).lerp(new THREE.Color(0x31134e),.47);
    // A single baked backdrop keeps the flight horizon readable on Lite devices.
    const sky=document.createElement("canvas"); sky.width=1024; sky.height=512;
    const paint=sky.getContext("2d")!;
    const horizon=paint.createLinearGradient(0,0,256,512);
    horizon.addColorStop(0,"#05091f"); horizon.addColorStop(.48,"#15305c");
    horizon.addColorStop(.63,"#30205c"); horizon.addColorStop(1,"#03061a");
    paint.fillStyle=horizon; paint.fillRect(0,0,1024,512);
    for(let i=0;i<52;i++){
      const x=(i*137)%1024,y=200+.16*x+55*Math.sin(i*3.4);
      const neb=paint.createRadialGradient(x,y,0,x,y,46+i%9*10);
      neb.addColorStop(0,"#"+(i%2?accent:haze).getHexString()+"35");neb.addColorStop(1,"#7687ff00");
      paint.fillStyle=neb;paint.fillRect(x-140,y-140,280,280);
    }
    const backdrop=new THREE.CanvasTexture(sky);backdrop.colorSpace=THREE.SRGBColorSpace;
    scene.background=backdrop;
    // stars: a shell that rides with the camera, so there is always depth to fly through
    const sp = new Float32Array(1400 * 3); for (let i = 0; i < 1400; i++) { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), r = 3200 + Math.random() * 300; sp[i * 3] = Math.sin(b) * Math.cos(a) * r; sp[i * 3 + 1] = Math.cos(b) * r; sp[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, fog: false })); scene.add(stars);
    // The near-field fog normally blacks out the planet on Lite. Bake cloud
    // belts and turbulence once, leaving the original High painter intact.
    const surface=document.createElement("canvas"); surface.width=256; surface.height=128;
    const stripe=surface.getContext("2d")!;
    stripe.fillStyle="#"+new THREE.Color(tint[1]).lerp(accent,.23).getHexString();
    stripe.fillRect(0,0,256,128);
    for(let i=0;i<115;i++){
      stripe.beginPath();
      const y=(i*23)%128;
      for(let x=0;x<=256;x+=4){
        const phase=Math.PI*x/128;
        stripe.lineTo(x,y+3*Math.sin(phase*2+y*.05)+.9*Math.cos(phase*7+y*.3));
      }
      stripe.strokeStyle=i%3?"#f4edff32":"#14133850";stripe.lineWidth=1+i%4;stripe.stroke();
    }
    const worldTex=new THREE.CanvasTexture(surface); worldTex.colorSpace=THREE.SRGBColorSpace;
    const planetMat=new THREE.MeshStandardMaterial({map:worldTex,roughness:.9,emissive:tint[0],emissiveIntensity:.22,fog:false});
    const planet = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20),planetMat);
    planet.position.set(-900,-200,-2200);scene.add(planet);
    const ring = new THREE.Mesh(new THREE.RingGeometry(380, 520, 64), new THREE.MeshBasicMaterial({ color: tint[2], transparent: true, opacity: 0.3, side: THREE.DoubleSide, fog: false })); ring.position.copy(planet.position); ring.rotation.x = 1.2; scene.add(ring);
    // High only (plan 40 C): atmosphere rim on the planet, far nebula clouds, speed-streak dust; Lite keeps none of it
    let dust: THREE.LineSegments | null = null; const DN = 260, dpos = new Float32Array(DN * 6), dbase = new Float32Array(DN * 3), oldNeb: THREE.Object3D[] = []; let oldAtmo: THREE.Object3D | null = null;
    if (high) {
      try {
        const atmo = new THREE.Mesh(new THREE.SphereGeometry(318, 32, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, uniforms: { c: { value: new THREE.Color(tint[2]) } }, vertexShader: "varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }", fragmentShader: "uniform vec3 c; varying vec3 vN; void main(){ float f = pow(1.0 - abs(vN.z), 3.0); gl_FragColor = vec4(c * f * 1.4, f * 0.8); }" })); atmo.position.copy(planet.position); scene.add(atmo); oldAtmo = atmo;
        const gc = document.createElement("canvas"); gc.width = gc.height = 128; const g = gc.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(0.5, "rgba(255,255,255,.16)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const nt = new THREE.CanvasTexture(gc);
        for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: nt, color: tint[i % 3], transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); const a1 = i * 1.05 + 0.5; m.position.set(Math.cos(a1) * 1500, (i % 3 - 1) * 380, Math.sin(a1) * 1500 - 600); m.scale.setScalar(1100 + (i % 3) * 400); m.lookAt(0, 0, 0); scene.add(m); oldNeb.push(m); }
        for (let i = 0; i < DN; i++) { dbase[i * 3] = (Math.random() - 0.5) * 400; dbase[i * 3 + 1] = (Math.random() - 0.5) * 400; dbase[i * 3 + 2] = (Math.random() - 0.5) * 400; }
        const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dpos, 3)); dust = new THREE.LineSegments(dg, new THREE.LineBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.35, fog: false })); dust.frustumCulled = false; scene.add(dust);
      } catch (e) { dust = null; }
    }
    /* High (owner 2026-11-17): round soft stars, a nebula sky, a painted planet with an atmosphere and rocks with relief, from ra-cockpit-hi.ts (its own chunk, fetched only here) */
    let hi: any = null, nRock = 0; const gRock = machined("rock");
    const M = (c: number, e = 0.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.4, metalness: 0.3 });
    const gGate = high ? machined("portal",15) : new THREE.TorusGeometry(15,.68,8,48), gBolt = new THREE.SphereGeometry(0.55, 6, 6), gPick = machined("cell",1.8), gRelay = high ? machined("portal",16,16,23) : new THREE.TorusGeometry(16,1.1,8,32), gRing = new THREE.TorusGeometry(1, 0.06, 8, 40);
    const mGate = M(0x5affc8, 0.9), mGateDone = M(0x335544, 0.1), mRock = new THREE.MeshStandardMaterial({ color: 0x6a625a, roughness: 1, flatShading: true }), mFoe = M(0xff4466, 0.7), mBoss = M(0xff2288, 0.8), mBolt = M(0xffee88, 2), mEBolt = M(0xff5533, 2), mOre = M(0xffc84a, 0.9), mSol = M(0x66ccff, 0.9), mRelay = M(0xb06aff, 1.2), mRing = M(0x66ffcc, 0.8);
    // Share geometry across gates and interceptors, including the low quality path.
    const rim = new THREE.TorusGeometry(17,.38,6,48);
    const chevron = new THREE.ConeGeometry(1.25,3.3,4);
    const quizGate = M(0xc899ff, 1.2), futureGate=M(0x4089b4,.26);
    const viewDir=new THREE.Vector3(), inverseView=new THREE.Quaternion();
    let recovering: Ship["gates"][number] | null = null;
    // Shared faceted interceptor with swept wings and a luminous inset canopy.
    // Two draws per interceptor, including the larger elite variant.
    const hull = new THREE.BufferGeometry();
    const panels:number[]=[];
    for(const side of [-1,1]) {
      const nose=[0,3.8,0], spine=[0,-1,1.5], belly=[0,-1,-.85];
      const tip=[4.6*side,-2.8,.85], root=[1.35*side,.45,0], tail=[1.5*side,-2.6,0];
      panels.push(...nose,...root,...spine, ...nose,...belly,...root,
        ...root,...tail,...spine, ...root,...belly,...tail, ...spine,...tail,...belly,
        ...root,...tip,...tail, ...tip,...root,2.5*side,-1.5,.9);
    }
    hull.setAttribute("position",new THREE.Float32BufferAttribute(panels,3));
    hull.computeVertexNormals();
    const shell=new THREE.MeshStandardMaterial({color:0x95b7dd,metalness:.62,roughness:.27,side:THREE.DoubleSide});
    const visor=machined("cell");
    const makeFoe=(f: Ship["foes"][number])=>{
      const body=new THREE.Mesh(hull,shell);
      const canopy=new THREE.Mesh(visor,f.boss?mBoss:mFoe);
      canopy.position.set(0,.72,.92);
      canopy.scale.set(f.boss?2.7:1.32,1.75,.73);
      body.add(canopy);
      if(f.boss){
        // Twin swept outriggers and a command halo distinguish the flagship.
        const halo=new THREE.Mesh(rim,mBoss); halo.rotation.x=Math.PI/2;
        halo.scale.setScalar(.245); halo.position.y=-1.1; body.add(halo);
        for(const side of [-1,1]){
          const pylon=new THREE.Mesh(visor,armor);
          pylon.position.set(side*3,-.45,.64);pylon.scale.set(.8,3.55,.73);
          pylon.rotation.z=-side*.18;body.add(pylon);
          const lamp=new THREE.Mesh(visor,beacon);
          lamp.position.set(side*3.56,2.65,.64);lamp.scale.set(.4,.85,.45);body.add(lamp);
        }
      }
      body.scale.setScalar(f.boss?5:1);
      return body;
    };
    const armor = new THREE.MeshStandardMaterial({color:0x6e9cce,metalness:.55,roughness:.3});
    const beacon = M(0xffcb66,1.35);
    const makeGate = () => {
      const ring = new THREE.Mesh(gGate,mGate);
      const guide = new THREE.Mesh(rim,armor);
      ring.add(guide);
      for (let j=0;j<4;j++) {
        const arrow=new THREE.Mesh(chevron,beacon);
        const a=j*Math.PI/2;
        arrow.position.set(Math.cos(a)*17,Math.sin(a)*17,0);
        arrow.rotation.z=a+Math.PI/2;
        guide.add(arrow);
      }
      return ring;
    };
    const ents = new Map<any, THREE.Object3D>(); const grp = new THREE.Group(); scene.add(grp);
    const sync = <T,>(list: T[], make: (o: T) => THREE.Object3D, upd: (m: THREE.Object3D, o: T) => void) => { const seen = new Set<any>(); for (const o of list) { seen.add(o); let m = ents.get(o); if (!m) { m = make(o); ents.set(o, m); grp.add(m); } upd(m, o); } };
    let bh: THREE.Group | null = null; if (S.current.bh) { bh = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(32, 24, 16), new THREE.MeshBasicMaterial({ color: 0x000000 })); const disc = new THREE.Mesh(new THREE.RingGeometry(40, 110, 64), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.7, side: THREE.DoubleSide })); disc.rotation.x = 1.25; bh.add(core, disc); bh.position.set(S.current.bh.x, S.current.bh.y, S.current.bh.z); scene.add(bh); }
    const flashes: { m: THREE.Mesh; t: number }[] = []; let netT = 0; const mateShips = new Map<string, THREE.Group>();
    const mateGeo = new THREE.ConeGeometry(1.6, 5, 6);
    const boom = (x: number, y: number, z: number, r: number) => { if (hi) { try { if (hi.boom(x, y, z, r)) return; } catch (e) { /* the flat flash below */ } } const m = new THREE.Mesh(new THREE.SphereGeometry(Math.max(2, r), 12, 10), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.9, fog: false })); m.position.set(x, y, z); scene.add(m); flashes.push({ m, t: 0 }); };
    const askNow = () => { inp.current.fire = false; inp.current.sx = 0; inp.current.sy = 0; stick.current.id = -1; AU.setDucked(true); const nq = nextQuestion(lang as any, { done: readDone() }); setQuiz({ q: nq.q, phase: "gate", ok: null, sel: [], armed: false, lit: 0 }); setTimeout(() => setQuiz(c => (c && c.phase === "gate" ? { ...c, armed: true } : c)), 900); };
    if (high) {
      const swapRocks = () => { grp.children.forEach((c: any) => { if (c.userData && c.userData.rock !== undefined) { const g = hi ? hi.rockGeo(c.userData.rock) : null; c.geometry = g || gRock; c.material = g ? hi.rockMat() : mRock; } }); };
      import("./ra-cockpit-hi").then(m => { if (disposed) return; try { hi = m.createCockpitHi(scene, rd, { id: def.id, tint, planet, ring, bhDisc: bh ? (bh.children[1] as THREE.Mesh) : null, oldStars: stars, oldNebula: oldNeb, oldAtmo, sunDir: new THREE.Vector3(-110, 90, 140).normalize() }); if (hi) { hi.onRocks(swapRocks); hemi.intensity = 0.8; sun.position.set(-110, 90, 140); } } catch (e) { hi = null; } }).catch(() => {});
    }
    try { AU.warm(); AU.musicStart(); } catch (e) {}
    setBanner(T3(lang, ...(def.brief as [string, string, string]))); bn = 4.5;
    const frame = (now: number) => {
      if (disposed) return; raf = requestAnimationFrame(frame); const rawMs = now - last, dt = Math.min(0.05, rawMs / 1000); last = now; const s = S.current;
      if (!pausedRef.current && !quizRef.current) stepShip(s, dt, inp.current);
      for (const e of s.ev.splice(0)) { try { if (e.k === "shot") AU.sfx("shot", "pistol" as any); else if (e.k === "boom") { boom(e.x!, e.y!, e.z!, (e.n || 4) * 0.8); AU.sfx("boom" as any); } else if (e.k === "pick" || e.k === "gate") AU.sfx("tuneok"); else if (e.k === "hurt") AU.sfx("hurt" as any); else if (e.k === "ask") askNow(); else if (e.k === "win" || e.k === "lose") { /* handled below */ } else if (e.k === "warn") AU.sfx("horn" as any); } catch (x) {} }
      const p = s.p; cam.position.set(p.x, p.y, p.z); cam.rotation.order = "YXZ"; cam.rotation.set(p.pitch, p.yaw, p.roll); stars.position.copy(cam.position);
      if (dust) { const sp2 = Math.min(1.6, (p.speed || 0) / 60), fw = new THREE.Vector3(0, 0, -1).applyEuler(cam.rotation), L = 0.4 + sp2 * 5; for (let i = 0; i < DN; i++) { let x = dbase[i * 3] - p.x, y = dbase[i * 3 + 1] - p.y, z = dbase[i * 3 + 2] - p.z; x = ((x % 400) + 600) % 400 - 200; y = ((y % 400) + 600) % 400 - 200; z = ((z % 400) + 600) % 400 - 200; const k = i * 6; dpos[k] = p.x + x; dpos[k + 1] = p.y + y; dpos[k + 2] = p.z + z; dpos[k + 3] = dpos[k] - fw.x * L; dpos[k + 4] = dpos[k + 1] - fw.y * L; dpos[k + 5] = dpos[k + 2] - fw.z * L; } (dust.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; }
      planet.rotation.y += dt * 0.02; if (bh) bh.children[1].rotation.z += dt * 0.5;
      if (hi) { try { hi.update(dt, now / 1000, cam, p.speed || 0); hi.perf(rawMs); } catch (e) { try { hi.dispose(); } catch (e2) {} hi = null; } }
      grp.children.forEach(c => ((c as any).__keep = false));
      const live = new Set<any>();
      const waypoint=nextWaypoint(s.gates,p,recovering);
      recovering=waypoint?.retry ? waypoint.gate : null;
      sync(s.gates, makeGate, (m, g) => { live.add(g);
        m.children[0].visible=g===waypoint?.gate;
        m.children[0].rotation.z=s.t*.32;
        m.position.set(g.x, g.y, g.z); m.lookAt(g.x + g.nx, g.y + g.ny, g.z + g.nz); (m as THREE.Mesh).material = g.done ? mGateDone : g===waypoint?.gate ? (g.ask ? quizGate : mGate) : futureGate; m.visible = !g.done || Math.hypot(g.x - p.x, g.z - p.z) < 200; m.scale.setScalar(g.cd > 0 ? 0.6 : 1); });
      sync(s.rocks.filter(r => !r.dead), r => { const m = new THREE.Mesh(gRock, mRock); m.userData.rock = nRock++; if (hi) { const g = hi.rockGeo(m.userData.rock); if (g) { m.geometry = g; m.material = hi.rockMat(); } } return m; }, (m, r) => { live.add(r); m.position.set(r.x, r.y, r.z); m.scale.setScalar(r.r); m.rotation.x += dt * 0.2; m.rotation.y += dt * 0.15; });
      sync(s.foes.filter(f => !f.dead), makeFoe, (m, f) => { live.add(f); m.position.set(f.x, f.y, f.z); m.lookAt(p.x, p.y, p.z); m.rotateX(Math.PI / 2); m.rotateY(.26*Math.sin(s.t*1.5+f.id)); });
      sync(s.bolts, b => new THREE.Mesh(gBolt, mBolt), (m, b) => { live.add(b); m.position.set(b.x, b.y, b.z); });
      sync(s.ebolts, b => new THREE.Mesh(gBolt, mEBolt), (m, b) => { live.add(b); m.position.set(b.x, b.y, b.z); m.scale.setScalar(1.6); });
      sync(s.items.filter(q => !q.got), q => new THREE.Mesh(gPick, M(q.kind === "cell" ? 0xffd24a : q.kind === "h2" ? 0x4ad0ff : 0x7dff4a, 1)), (m, q) => { live.add(q); m.position.set(q.x, q.y, q.z); m.scale.setScalar(2); m.rotation.y += dt * 3; });
      sync(s.picks.filter(q => !q.got), q => new THREE.Mesh(gPick, q.kind === "ore" ? mOre : mSol), (m, q) => { live.add(q); m.position.set(q.x, q.y, q.z); m.rotation.y += dt * 2; });
      sync(s.relays.filter(r => !r.got), r => new THREE.Mesh(gRelay, mRelay), (m, r) => { live.add(r); m.position.set(r.x, r.y, r.z); m.lookAt(p.x, p.y, p.z); m.scale.setScalar(1 + Math.sin(s.t * 4) * 0.08); });
      sync(s.rings.filter(r => !r.done), r => new THREE.Mesh(gRing, mRing), (m, r) => { live.add(r); m.position.set(r.x, r.y, r.z); m.scale.setScalar(r.r); m.lookAt(p.x, p.y, p.z + 1e4 * 0); (m as THREE.Mesh).rotation.x = Math.PI / 2; const k = 1 + r.p * 0.4; m.scale.setScalar(r.r * k); });
      for (const [o, m] of ents) if (!live.has(o)) { grp.remove(m); ents.delete(o); }
      if (net) { netT += dt; if (netT > 0.2) { netT = 0; try { net.sendPos(p.x, p.z, p.yaw, Math.round(p.hp)); (net as any).__y = p.y; } catch (e) {} } }
      if (net) { const live2 = new Set<string>(); for (const q of net.peers.values()) { if (q.tx === undefined) continue; live2.add(q.id); let g = mateShips.get(q.id); if (!g) { g = new THREE.Group(); const col = parseInt(String(q.glow || "#7fe8ff").replace("#", ""), 16) || 0x7fe8ff; const m = new THREE.Mesh(mateGeo, M(col, 1.2)); m.rotation.x = -Math.PI / 2; g.add(m); g.position.set(q.tx, p.y, q.ty); scene.add(g); mateShips.set(q.id, g); } g.position.x += (q.tx - g.position.x) * Math.min(1, dt * 6); g.position.z += (q.ty - g.position.z) * Math.min(1, dt * 6); g.position.y += (p.y - g.position.y) * Math.min(1, dt * 2); g.rotation.y = q.face || 0; } for (const [id, g] of mateShips) if (!live2.has(id)) { scene.remove(g); mateShips.delete(id); } }
      for (let i = flashes.length - 1; i >= 0; i--) { const f = flashes[i]; f.t += dt; f.m.scale.setScalar(1 + f.t * 3); (f.m.material as any).opacity = Math.max(0, 0.9 - f.t * 1.6); if (f.t > 0.6) { scene.remove(f.m); flashes.splice(i, 1); } }
      if (hifx && hifx.ok()) hifx.render(dt); else rd.render(scene, cam);
      if (bn > 0) { bn -= dt; if (bn <= 0) setBanner(""); }
      if ((frame as any)._h = ((frame as any)._h || 0) + dt, (frame as any)._h > 0.1) { (frame as any)._h = 0; let guide=null;
        if(waypoint) {
          const {x,y,z}=viewDir.set(waypoint.x-p.x,waypoint.y-p.y,waypoint.z-p.z)
            .applyQuaternion(inverseView.copy(cam.quaternion).invert());
          const behind=z>=0;
          const linedUp=!behind && Math.hypot(x,y)<Math.min(waypoint.gate.r*.65,-z*.075);
          // Directly aft: suggest a horizontal turn rather than an impossible climb.
          const angle=behind ? (x<0?-90:90) : Math.round(Math.atan2(x,y)*180/Math.PI);
          guide={angle,linedUp,retry:waypoint.retry,ask:waypoint.gate.ask,distance:waypoint.distance};
        }
        setHud({guide, speed: Math.round(p.speed || 0), hp: Math.round(p.hp), max: p.max, sh: Math.round(p.shield), prog: s.prog, goal: s.goal || s.secs, t: s.t, kills: s.kills, ore: s.ore, ans: s.answers, need: s.needAnswers, boss: s.foes.find(f => f.boss && !f.dead), boost: p.boost, pw: { ...s.pw }, form: s.form ? s.form.kind : "", auto: s.auto, kind: s.kind, secs: s.secs }); }
      if (s.done && !doneRef.current) { doneRef.current = true; AU.setDucked(false); const st = shipStats(s); const cry = s.won ? 8 + Math.round((def.P.hard || 2) * 4) : 0; if (s.won) { addCrystals(cry); try { onWin(); } catch (e) {} } try { logUsage("ra", `ship:${def.id}:${s.won ? "win" : "lose"}:${Math.round(s.t)}s`); } catch (e) {} setRes({ ...st, won: s.won, cry, per: log.current.reduce((a: any, x) => { a[x.topic] = a[x.topic] || [0, 0]; a[x.topic][1]++; if (x.ok) a[x.topic][0]++; return a; }, {}) }); }
    };
    raf = requestAnimationFrame(frame);
    (window as any).__raShip = { hi: () => hi, scene: () => scene, planet: () => planet, S: () => S.current, quiz: () => quizRef.current, setBot: (v: boolean) => { S.current.auto = v; }, step: (sec: number) => { for (let i = 0; i < sec * 30 && !S.current.frozen && !S.current.done; i++) { S.current.p.hp = Math.max(S.current.p.hp, 60); stepShip(S.current, 1 / 30, inp.current); } } };
    return () => { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); try { if (hi) hi.dispose(); } catch (e) {} hi = null; window.removeEventListener("resize", onR); try { AU.musicStop(); AU.setDucked(false); } catch (e) {} backdrop.dispose(); worldTex.dispose(); planetMat.dispose(); rim.dispose(); chevron.dispose(); hull.dispose(); visor.dispose(); shell.dispose(); quizGate.dispose(); futureGate.dispose(); armor.dispose(); beacon.dispose(); rd.dispose(); if (rd.domElement.parentNode) rd.domElement.parentNode.removeChild(rd.domElement); delete (window as any).__raShip; };
  }, []);

  // keyboard: arrows / WASD steer, space fires, shift boosts
  useEffect(() => {
    const k: Record<string, boolean> = {}; const upd = () => { inp.current.sx = (k.ArrowLeft || k.a ? 1 : 0) - (k.ArrowRight || k.d ? 1 : 0); inp.current.sy = (k.ArrowUp || k.w ? 1 : 0) - (k.ArrowDown || k.s ? 1 : 0); inp.current.fire = !!k[" "]; inp.current.boost = !!k.Shift; };
    const dn = (e: KeyboardEvent) => { k[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; upd(); if (e.key === "Escape" || e.key === "p") setPaused(v => !v); }; const up = (e: KeyboardEvent) => { k[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; upd(); };
    window.addEventListener("keydown", dn); window.addEventListener("keyup", up); return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); };
  }, []);
  const pd = (e: React.PointerEvent) => { if (stick.current.id < 0 && e.pointerType !== "mouse") { stick.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY }; try { (e.currentTarget as any).setPointerCapture(e.pointerId); } catch (x) {} } };
  const pm = (e: React.PointerEvent) => { if (e.pointerId === stick.current.id) { Object.assign(inp.current,stickAxes(e.clientX-stick.current.x0,e.clientY-stick.current.y0,portrait)); } };
  const pu = (e: React.PointerEvent) => { if (e.pointerId === stick.current.id) { stick.current.id = -1; inp.current.sx = 0; inp.current.sy = 0; } };
  
  const hold = (f: (v: boolean) => void) => ({ onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); try { (e.currentTarget as any).setPointerCapture(e.pointerId); } catch (x) {} f(true); }, onPointerUp: () => f(false), onPointerCancel: () => f(false) });

  /* the question card (same flow as the tune-up on foot: HANDS OFF, ask, verdict) */
  const q = quiz && quiz.q;
  const answer = (ok: boolean, patch?: Partial<Quiz>) => { const c = quizRef.current; if (!c || c.phase !== "ask") return; recordAnswer(ok, c.q.topic); log.current.push({ topic: c.q.topic, ok }); AU.sfx(ok ? "tuneok" : "tunebad"); if (ok) { try { addRpgExp(me, 10 + 6 * c.q.tier); } catch (e) {} } setQuiz({ ...c, ...patch, phase: "done", ok, lit: ok ? c.q.teach.lit.length : 0 }); if (!ok) { const n = c.q.teach.lit.length; let i = 0; const id = setInterval(() => { i++; setQuiz(z => (z ? { ...z, lit: Math.min(n, i) } : z)); if (i >= n) clearInterval(id); }, 450); } };
  const resume = (skipped = false) => { const c = quizRef.current; if (!c) return; shipAnswerAny(S.current, skipped ? false : !!c.ok); AU.setDucked(false); setQuiz(null); try { logUsage("ra", `tune:${c.q.topic}:${skipped ? "skip" : c.ok ? "ok" : "bad"}`); } catch (e) {} };
  const tap = (pc: number) => { const c = quizRef.current; if (!c || c.phase !== "ask") return; if (c.q.kind === "key") answer(judgeKeys(c.q, [pc]), { sel: [pc] }); else setQuiz({ ...c, sel: c.sel.includes(pc) ? c.sel.filter(x => x !== pc) : [...c.sel, pc] }); };
  const litPcs = q ? q.teach.lit.map(parseNote).filter(x => x >= 0) : [];
  const objective = () => { const h = hud, k = def.kind; if (k === "launch" || k === "skim" || k === "warp") return t(`บินผ่านประตู ${h.prog || 0}/${h.goal || 0} · ตอบคำถามที่ประตูสีเขียว`, `Fly through the gates ${h.prog || 0}/${h.goal || 0} · answer at the green ones`, `飞过关口 ${h.prog || 0}/${h.goal || 0} · 在绿色关口答题`); if (k === "harvest") return t(`ค้างในวงแหวน ${h.prog || 0}/${h.goal || 0}`, `Hold the rings ${h.prog || 0}/${h.goal || 0}`, `停留在光环内 ${h.prog || 0}/${h.goal || 0}`); if (k === "belt") return t(`ยิงหิน เก็บแร่ ${h.prog || 0}/${h.goal || 0}`, `Shoot rocks, collect ore ${h.prog || 0}/${h.goal || 0}`, `击碎岩石收集矿石 ${h.prog || 0}/${h.goal || 0}`); if (k === "solar") return t(`เก็บแผงโซลาร์ ${h.prog || 0}/${h.goal || 0}`, `Collect solar panels ${h.prog || 0}/${h.goal || 0}`, `收集太阳能板 ${h.prog || 0}/${h.goal || 0}`); if (k === "dogfight") return t(`ล้มศัตรู ${h.kills || 0}/${h.goal || 0} แล้วสู้กับเรือแม่`, `Down ${h.kills || 0}/${h.goal || 0} fighters, then the mothership`, `击落 ${h.kills || 0}/${h.goal || 0} 架，然后打母舰`); return t(`รอดให้ได้ ${Math.max(0, Math.round((h.secs || 0) - (h.t || 0)))} วินาที`, `Survive ${Math.max(0, Math.round((h.secs || 0) - (h.t || 0)))} s`, `坚持 ${Math.max(0, Math.round((h.secs || 0) - (h.t || 0)))} 秒`); };
  return (
    <div className={"rs-root" + (portrait ? " rot" : "")} data-rs={def.kind} data-rs-id={def.id}>
      <style>{CSS}</style>
      {powerNeed != null && <NoteBreak lang={lang} onResume={()=>setPowerNeed(null)} onExit={onBack}/>}
      <div className="rs-host" ref={host} onPointerDown={pd} onPointerMove={pm} onPointerUp={pu} onPointerCancel={pu} />
      <div className="rs-cockpit" style={{"--shell":skin?.armorA,"--under":skin?.armorB,"--pulse":skin?.glow} as any} aria-hidden="true"><i className="l" /><i className="r" /><i className="b" /></div>
      {hud.guide && !paused && !quiz && !res && !powerNeed && (
        <div className="rs-guide" data-rs-guide={hud.guide.retry?"return":hud.guide.ask?"quiz":"gate"}>
          <i className={hud.guide.linedUp?"aligned":""} style={{transform:"rotate("+hud.guide.angle+"deg)"}}/>
          <b>{hud.guide.retry ? t("↶ วนกลับ","↶ Return","↶ 返回") : hud.guide.ask ? "♪ " : "◇ "}{hud.guide.distance} m</b>
        </div>
      )}
      <div className="flight-meter" aria-hidden="true">
        <span>SPD {hud.speed || 0}</span>
        <i style={{width:Math.min(100,Math.abs(hud.speed||0))+"%"}}/>
      </div>
      <div className="rs-hud">
        <div className="rs-bars"><span className="hp"><i style={{ width: Math.max(0, (hud.hp || 0) / (hud.max || 100) * 100) + "%" }} /><b>{t("ตัวยาน", "HULL", "船体")} {hud.hp ?? 100}</b></span>{hud.sh > 0 && <span className="sh"><i style={{ width: Math.min(100, hud.sh * 2) + "%" }} /><b>{t("โล่", "SHIELD", "护盾")}</b></span>}</div>
        <div className="rs-obj" data-rs-obj="1">{objective()}{hud.need > 0 && def.kind !== "launch" && <em> · ♪ {hud.ans || 0}/{hud.need}</em>}</div>
        {hud.boss && <div className="rs-boss"><i style={{ width: (hud.boss.hp / hud.boss.max * 100) + "%" }} /></div>}
        {banner && <div className="rs-banner" data-rs-banner="1">{banner}</div>}
      </div>
      <button className="rs-x" data-rs-gear="1" onClick={() => setPaused(true)} aria-label="pause">⚙</button>
      <div className="rs-pad">
        <button className="fire" data-rs-fire="1" {...hold(v => (inp.current.fire = v))}>{t("ยิง", "FIRE", "开火")}</button>
        <button className="boost" data-rs-boost="1" data-light="1" {...hold(v => { inp.current.boost = v; inp.current.light = v; })}>⚡</button>
      </div>
      <div className="rs-pw">
        {([["cell", "☀", "solar"], ["h2", "H₂", "hydrogen"], ["nuke", "☢", "nuclear"]] as const).map(([k, ic]) => <button key={k} data-rs-power={k} className={"pw-" + k + (hud.form === k ? " on" : "")} onPointerDown={e => { e.stopPropagation(); inp.current.power = k; }}>{ic}<i>{hud.pw ? (hud.pw as any)[k] : 0}</i></button>)}
      </div>
      <div className="rs-dpad" data-rs-dpad="1">
        {([["u", "▲", 0, 1], ["l", "◀", 1, 0], ["r", "▶", -1, 0], ["d", "▼", 0, -1]] as const).map(([k, ic, dx, dy]) => <button key={k} data-rs-dir={k} className={"d-" + k} {...hold(v => { if (dx) inp.current.sx = v ? dx : 0; if (dy) inp.current.sy = v ? dy : 0; })}>{ic}</button>)}
      </div>
      <button className={"rs-auto" + (hud.auto ? " on" : "")} data-rs-auto="1" onPointerDown={e => { e.stopPropagation(); S.current.auto = !S.current.auto; }}>{t("ออโต้ไพลอต", "AUTOPILOT", "自动驾驶")}{hud.auto ? " ✓" : ""}</button>
      {paused && !quiz && !res && <div className="rs-card" data-rs-pause="1"><h2>{t("พักเกม", "PAUSED", "暂停")}</h2><button className="rs-go" onClick={() => setPaused(false)}>{t("เล่นต่อ", "RESUME", "继续")}</button><button className="rs-ghost" onClick={() => { S.current.auto = !S.current.auto; setHud((h: any) => ({ ...h })); }}>{t("นักบินอัตโนมัติ: ", "Auto-pilot: ", "自动驾驶：")}{S.current.auto ? "ON" : "OFF"}</button><button className="rs-ghost" data-rs-back="1" onClick={onBack}>{t("กลับแผนที่", "Back to the map", "回到地图")}</button></div>}
      {quiz && q && (
        <div className="rs-quiz" data-rs-quiz="1">
          {quiz.phase === "gate" ? (
            <div className="rs-card"><em>{t("ภารกิจ · ยานหยุดอยู่", "MISSION · FLIGHT FROZEN", "任务 · 飞行暂停")}</em><h2>✋ {t("ยกมือออกก่อน", "HANDS OFF", "先放开手")}</h2><p>{t("ตอบคำถามดนตรีเพื่อทำภารกิจต่อ", "Answer a music question to carry out the mission.", "回答音乐问题来完成任务。")}</p><button className={"rs-go" + (quiz.armed ? "" : " dim")} data-ready="1" disabled={!quiz.armed} onClick={() => setQuiz({ ...quiz, phase: "ask" })}>{quiz.armed ? t("พร้อมแล้ว", "I'M READY", "我准备好了") : "…"}</button></div>
          ) : (
            <div className="rs-card wide"><em>{q.topic.toUpperCase()}</em><b className="rs-q" data-q="1">{q.q}</b>
              {q.kind === "choice" && q.opts && <div className="rs-opts">{q.opts.map((o, i) => <button key={i} disabled={quiz.phase === "done"} data-opt={o.ok ? "ok" : "no"} className={quiz.phase === "done" && o.ok ? "good" : ""} onClick={() => answer(o.ok)}>{o.label}</button>)}</div>}
              {q.kind !== "choice" && <div className="rs-piano" data-piano="1">{[0, 1].flatMap(o => WHITE.map((pc, i) => { const k = o * 12 + pc; const lit = quiz.phase === "done" && (quiz.ok ? litPcs.includes(pc) : litPcs.slice(0, quiz.lit).includes(pc)); return <button key={k} className={"w" + (quiz.sel.includes(pc) ? " sel" : "") + (lit ? " lit" : "")} data-pc={pc} data-k={k} style={{ left: (o * 7 + i) * (100 / 14) + "%" }} onClick={() => tap(pc)}><span>{((q.teach as any).names && (q.teach as any).names[pc] ? prettyN((q.teach as any).names[pc]) : PCN[pc])}</span></button>; }))}{[0, 1].flatMap(o => BLACK.map(([pc, wi]) => { const k = o * 12 + pc; const lit = quiz.phase === "done" && (quiz.ok ? litPcs.includes(pc) : litPcs.slice(0, quiz.lit).includes(pc)); return <button key={k} className={"b" + (quiz.sel.includes(pc) ? " sel" : "") + (lit ? " lit" : "")} data-pc={pc} data-k={k} style={{ left: (o * 7 + wi + 0.65) * (100 / 14) + "%" }} onClick={() => tap(pc)}><span>{((q.teach as any).names && (q.teach as any).names[pc] ? prettyN((q.teach as any).names[pc]) : PCN[pc])}</span></button>; }))}</div>}
              {quiz.phase === "ask" && q.kind === "keys" && <button className="rs-go" data-check="1" disabled={!quiz.sel.length} onClick={() => answer(judgeKeys(q, quiz.sel))}>{t("ตรวจ", "CHECK", "检查")}</button>}
              {quiz.phase === "done" && <div className={"rs-verdict " + (quiz.ok ? "good" : "bad")} data-verdict={quiz.ok ? "good" : "bad"}><b>{quiz.ok ? t("ถูก! ภารกิจก้าวหน้า", "RIGHT! The mission moves on", "答对！任务推进") : t("ยังไม่ใช่ — ดูคีย์ที่ถูก", "Not quite — watch the right keys", "不对——看正确的键")}</b>{!quiz.ok && <span>{q.teach.why}</span>}<button className="rs-go" data-continue="1" onClick={() => resume(false)}>{t("บินต่อ", "FLY ON", "继续飞行")}</button></div>}
            </div>
          )}
        </div>
      )}
      {res && (
        <div className="rs-quiz" data-result="1"><div className="rs-card"><em>{res.won ? t("ภารกิจสำเร็จ", "MISSION COMPLETE", "任务完成") : t("ภารกิจล้มเหลว", "MISSION FAILED", "任务失败")}</em><h2>{"★".repeat(res.stars)}{"☆".repeat(3 - res.stars)}</h2>
          <PersonalBest lang={lang} learner={learner} track={"flight:"+def.id} score={res.score}/>
          <div className="rs-stats"><span><b>{res.right}/{res.tunes}</b>{t("ตอบถูก", "answers right", "答对")}</span><span><b>{res.kills}</b>{t("ศัตรู", "enemies", "击杀")}</span><span><b>{res.ore}</b>{t("แร่", "ore", "矿石")}</span><span><b>{res.score}</b>{t("คะแนน", "score", "得分")}</span></div>
          <p>+{res.cry} ◆</p>{res.won && <p data-radio="1">📡 {T3(lang, ...(def.win as [string, string, string]))}</p>}
          <button className="rs-go" data-ra-map="1" onClick={onBack}>{t("กลับแผนที่", "Back to the map", "回到地图")}</button></div></div>
      )}
    </div>
  );
}
export default RaShipPage;

const CSS = `
.rs-root{position:fixed;inset:0;z-index:2460;background:#02040a;color:#eaf6ff;font-family:system-ui,-apple-system,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.rs-root.rot{inset:auto;top:0;left:100%;width:100vh;height:100vw;transform-origin:0 0;transform:rotate(90deg)}
.rs-host{position:absolute;inset:0}
.rs-guide{position:absolute;top:50%;left:50%;pointer-events:none;translate:-50% -50%;color:#7bffde;text-shadow:0 1px 3px #000;display:grid;place-items:center}
.rs-guide[data-rs-guide=quiz]{color:#ecc0ff}
.rs-guide[data-rs-guide=return]{color:#ffe19a}
.rs-guide i{width:34px;height:34px;border:1px solid currentColor;border-radius:50%;box-shadow:0 0 4px #001b43,inset 0 0 4px #001b43;position:relative}
.rs-guide i:before{content:"";position:absolute;left:50%;top:-12px;transform:translateX(-50%);width:16px;height:10px;background:currentColor;clip-path:polygon(50% 0,100% 100%,50% 69%,0 100%)}
.rs-guide i.aligned:before{width:7px;height:7px;top:50%;transform:translate(-50%,-50%);border-radius:50%;clip-path:none}
.rs-guide b{position:absolute;top:calc(100% + 12px);white-space:nowrap;font:700 12px system-ui;padding:2px 7px;border-radius:12px;background:#001325cf}
.rs-root .rs-bars{width:min(190px,21%)}
.rs-root .rs-obj{max-width:48%;box-sizing:border-box}
@media (max-height:360px),(max-width:360px){.rs-root .rs-banner{bottom:12%;font-size:11px;padding:4px 8px;max-width:34%}.rs-root .rs-obj{font-size:11px;padding:3px 7px}}
.flight-meter{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);background:#011b32da;border:1px solid #73fff5aa;pointer-events:none;width:min(24vw,180px);text-align:center;letter-spacing:2px;font:700 12px monospace;color:#aafff5;padding:5px 8px;clip-path:polygon(0 0,100% 0,92% 100%,8% 100%)}
.flight-meter i{display:block;height:5px;background:repeating-linear-gradient(90deg,#61ffee 0 6px,transparent 6px 8px);transition:width .12s}
.rs-cockpit i.l,.rs-cockpit i.r{background:linear-gradient(115deg,var(--shell,#334464),var(--under,#070d1e) 44%,var(--shell,#40658b) 70%,#142741)}
.rs-cockpit i:before{content:"";position:absolute;inset:6% 38%;background:repeating-linear-gradient(0deg,var(--pulse,#74fcff) 0 2px,transparent 2px 14px);opacity:.65}
.rs-cockpit i.b:before{inset:15% 12%;background:linear-gradient(90deg,var(--pulse,#3affff),transparent 28% 72%,var(--pulse,#3affff));height:3px}
.rs-cockpit{position:absolute;inset:0;pointer-events:none}
.rs-cockpit i{position:absolute;background:linear-gradient(#0b1220,#05080f);box-shadow:0 0 24px #000}
.rs-cockpit .l{left:-3%;top:0;bottom:0;width:11%;clip-path:polygon(0 0,70% 0,100% 100%,0 100%);opacity:.92}
.rs-cockpit .r{right:-3%;top:0;bottom:0;width:11%;clip-path:polygon(30% 0,100% 0,100% 100%,0 100%);opacity:.92}
.rs-cockpit .b{left:8%;right:8%;bottom:-2%;height:13%;clip-path:polygon(0 100%,6% 0,94% 0,100% 100%);border-top:2px solid #5affc866}
.rs-hud{position:absolute;left:0;right:0;top:0;padding:8px 56px 0 12px;pointer-events:none}
.rs-bars{display:flex;gap:8px;flex-direction:column;width:190px}.rs-bars span{position:relative;height:14px;border-radius:7px;background:#0007;border:1px solid #ffffff33;overflow:hidden}.rs-bars i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#ff5577,#ffcc55)}.rs-bars .sh i{background:linear-gradient(90deg,#46b6ff,#9be8ff)}.rs-bars b{position:relative;font-size:10px;padding-left:8px;line-height:14px}
.rs-obj{position:absolute;left:50%;top:8px;transform:translateX(-50%);background:#06121ccc;border:1px solid #5affc855;border-radius:16px;padding:5px 14px;font-weight:800;font-size:13px;text-align:center;max-width:60%}.rs-obj em{font-style:normal;color:#c79bff}
.rs-boss{position:absolute;left:30%;right:30%;top:44px;height:10px;border-radius:5px;background:#0008;border:1px solid #ff5599;overflow:hidden}.rs-boss i{display:block;height:100%;background:linear-gradient(90deg,#ff2288,#ffaa66)}
.rs-banner{position:fixed;left:50%;bottom:21%;width:max-content;transform:translateX(-50%);max-width:min(46vw,480px);text-align:center;background:#061633dc;border-radius:14px;padding:10px 16px;font-size:14px;font-weight:700}
.rs-x{position:absolute;right:10px;top:8px;width:38px;height:38px;border-radius:50%;border:1px solid #ffffff44;background:#0b1a24cc;color:#fff;font-size:18px;cursor:pointer;z-index:3}
.rs-pad{position:absolute;right:16px;bottom:16px;display:flex;gap:12px;align-items:flex-end;z-index:3}
.rs-pad button{border-radius:50%;border:2px solid #ffffff55;background:#0b1a24bb;color:#fff;font-weight:900;cursor:pointer}.rs-pad .fire{width:84px;height:84px;background:#d0224488;font-size:14px}.rs-pad .boost{width:56px;height:56px;font-size:20px;background:#2266dd88}
.rs-dpad{position:absolute;left:22px;bottom:22px;width:150px;height:150px;z-index:4;touch-action:none}.rs-dpad button{position:absolute;width:50px;height:50px;border-radius:50%;border:2px solid #ffffff66;background:#0b1a24cc;color:#fff;font-size:20px}.rs-dpad .d-u{left:50px;top:0}.rs-dpad .d-d{left:50px;bottom:0}.rs-dpad .d-l{left:0;top:50px}.rs-dpad .d-r{right:0;top:50px}.rs-dpad button:active{background:#2a8fd0aa}
.rs-auto{position:absolute;right:16px;bottom:184px;z-index:4;height:40px;padding:0 18px;border-radius:999px;border:2px solid #ffffff66;background:#0b1a24cc;color:#fff;font-weight:900;font-size:13px;letter-spacing:.06em}.rs-auto.on{background:#1b8f5a;border-color:#7dffb0;box-shadow:0 0 14px #3f9}
.rs-joy{position:absolute;left:22px;bottom:22px;width:120px;height:120px;border-radius:50%;border:2px solid #ffffff66;background:radial-gradient(#ffffff18,#0b1a24aa);z-index:4;touch-action:none;display:flex;align-items:center;justify-content:center}.rs-joy i{width:50px;height:50px;border-radius:50%;background:radial-gradient(#9fe8ff,#2a8fd0);box-shadow:0 0 14px #5cf;pointer-events:none}
.rs-pw{position:absolute;right:16px;bottom:116px;display:flex;gap:10px;z-index:4}.rs-pw button{position:relative;width:52px;height:52px;border-radius:50%;border:2px solid #ffffff66;background:#0b1a24cc;color:#fff;font-weight:900;font-size:16px}.rs-pw i{position:absolute;right:-4px;top:-4px;min-width:18px;height:18px;border-radius:9px;background:#fff;color:#000;font-size:11px;font-style:normal;line-height:18px}.rs-pw .pw-cell{border-color:#ffd24a}.rs-pw .pw-h2{border-color:#4ad0ff}.rs-pw .pw-nuke{border-color:#7dff4a}.rs-pw .on{box-shadow:0 0 16px currentColor;background:#ffffff33}
.rs-quiz{position:absolute;inset:0;z-index:5;background:#000b;display:flex;align-items:center;justify-content:center;padding:10px;overflow:auto}
.rs-card{background:#0b1620;border:1px solid #5affc866;border-radius:18px;padding:14px 18px;max-width:92%;display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center}.rs-card.wide{width:min(760px,96%)}
.rs-card h2{margin:0;font-size:22px}.rs-card em{font-style:normal;font-size:11px;letter-spacing:1.5px;color:#5affc8;font-weight:800}.rs-q{font-size:16px}
.rs-go{min-height:44px;padding:0 24px;border-radius:22px;border:0;background:linear-gradient(#5affc8,#2ab890);color:#022;font-weight:900;font-size:15px;cursor:pointer}.rs-go.dim,.rs-go:disabled{opacity:.45}
.rs-ghost{min-height:38px;padding:0 16px;border-radius:19px;border:1px solid #ffffff44;background:transparent;color:#cfe;font-weight:700;cursor:pointer}
.rs-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}.rs-opts button{min-height:42px;border-radius:12px;border:1px solid #ffffff44;background:#13212c;color:#fff;font-weight:700;cursor:pointer;padding:4px 8px}.rs-opts .good{background:#1a6a4a}
.rs-piano{position:relative;width:100%;height:96px;background:#111;border-radius:6px}.rs-piano button{position:absolute;border:1px solid #333;cursor:pointer;padding:0;font-size:9px}
.rs-piano .w{top:0;height:100%;width:7.14%;background:#f4f4f4;color:#444;border-radius:0 0 5px 5px;display:flex;align-items:flex-end;justify-content:center}.rs-piano .b{top:0;height:58%;width:4.4%;background:#161616;color:#aaa;z-index:2;border-radius:0 0 4px 4px;margin-left:-1.5%;display:flex;align-items:flex-end;justify-content:center}
.rs-piano .sel{outline:3px solid #ffcc33}.rs-piano .lit{background:#ff9d33!important;color:#000}
.rs-verdict{display:flex;flex-direction:column;gap:6px;align-items:center}.rs-verdict.good b{color:#7affb0}.rs-verdict.bad b{color:#ffb070}.rs-verdict span{font-size:12px;opacity:.85}
.rs-stats{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}.rs-stats span{display:flex;flex-direction:column;font-size:11px}.rs-stats b{font-size:18px}
`;
