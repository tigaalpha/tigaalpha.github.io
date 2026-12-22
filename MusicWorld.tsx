import React, { useEffect, useRef } from "react";
import * as T from "three";
import models from "./music-world-models.json";

export interface MusicWorldProps {
  kind: "scale" | "interval" | "blockchord" | "progression" | "boss" | "trophy";
  yaw?: number;
  bossIndex?: number;
  index: number;
  total: number;
  target: string[];
  combo: number;
  miss: number;
  bpm: number;
  paused: boolean;
  skin: number;
  lite: boolean;
  onFallback: () => void;
}

const TAU = Math.PI * 2;
const { sin, cos, min, max } = Math;
const fov = 48;
const halfFrustum = Math.tan((fov * Math.PI) / 360);
const lane = (p: MusicWorldProps) => {
  const i = "CDEFGAB".indexOf(p.target[0]?.[0]?.toUpperCase() || "F");
  return i >= 0 ? 0.15 + i * 0.11 : 0.5;
};

function canvasMap(
  w: number,
  h: number,
  paint: (ctx: CanvasRenderingContext2D) => void
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// Paint the distant atmosphere just once. Nearby landmarks are actual depth-tested meshes.
function sky(kind: MusicWorldProps["kind"], rand: () => number) {
  const day = kind === "scale";
  const forge = kind === "blockchord";
  const lake = kind === "interval";
  const night = kind === "progression";
  const tones = {
    scale: ["#251d60", "#826db4", "#fc8e83", "#ffdb93", "#975788", "#312052"],
    progression: [
      "#050726",
      "#241957",
      "#742e99",
      "#fa638b",
      "#361966",
      "#080829",
    ],
    interval: [
      "#051539",
      "#145477",
      "#42b8b5",
      "#fff6b6",
      "#158b9f",
      "#061c42",
    ],
    blockchord: [
      "#180b20",
      "#401522",
      "#a22718",
      "#ff8829",
      "#591119",
      "#230d21",
    ],
    trophy: ["#0e123d", "#2d4d8b", "#ce9f74", "#fff2af", "#402966", "#080621"],
    boss: ["#060322", "#31115e", "#b13884", "#ff836e", "#42145e", "#0f0833"],
  }[kind];
  return canvasMap(960, 512, (c) => {
    const ramp = c.createLinearGradient(0, 0, 0, 512);
    [0, 0.21, 0.36, 0.48, 0.68, 1].forEach((stop, i) =>
      ramp.addColorStop(stop, tones[i])
    );
    c.fillStyle = ramp;
    c.fillRect(0, 0, 960, 512);
    function bloom(
      x: number,
      y: number,
      radius: number,
      color: string,
      stretch = 1
    ) {
      c.save();
      c.translate(x, y);
      c.scale(1, stretch);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + "00");
      c.fillStyle = g;
      c.fillRect(-radius, -radius, 2 * radius, 2 * radius);
      c.restore();
    }
    const sx = day ? 614 : 480;
    bloom(sx, 194, 350, lake ? "#a2fff788" : "#ff955fb3");
    if (lake || forge) {
      for (let i = 0; i < 13; i++) {
        const x = rand() * 1200 - 80;
        c.beginPath();
        c.moveTo(520, -200);
        c.lineTo(x, 380);
        c.lineTo(x + rand() * 130, 380);
        c.fillStyle = lake ? "#b4ffff0c" : "#ff674409";
        c.fill();
      }
    }
    if (!forge && !lake && kind !== "trophy") {
      bloom(sx, 194, 140, day ? "#ffe37e" : "#ff72af");
      c.save();
      c.beginPath();
      c.arc(sx, 194, day ? 48 : 83, 0, TAU);
      c.clip();
      const disc = c.createLinearGradient(0, 107, 0, 273);
      disc.addColorStop(0, day ? "#fffef0" : "#ffe4af");
      disc.addColorStop(1, day ? "#ffeb9d" : "#ff3766");
      c.fillStyle = disc;
      if (night) {
        c.fillRect(0, 105, 960, 78);
        for (let j = 0; j < 8; j++) c.fillRect(0, 184 + j * 13, 960, 11 - j);
      } else c.fillRect(0, 99, 960, 185);
      if (!day && !night) {
        c.fillStyle = "#270835";
        c.beginPath();
        c.arc(sx, 194, 78, 0, TAU);
        c.fill();
      }
      c.restore();
    }
    for (let i = 0; i < 230; i++) {
      const x = rand() * 960,
        y = rand() * 175;
      const size = rand() ** 4 * 1.6 + 0.5;
      c.fillStyle = "#fffbccaa";
      c.fillRect(x, y, size, size);
      if (size > 1.8) bloom(x, y, 9, "#fff2c18a");
    }
    // Horizon silhouettes and broken bands of backlit cloud.
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#44295432", "#32204f43", "#271b4e70"][j];
      for (let i = 0; i < 130; i++) {
        const x = rand() * 960,
          top = 248 + j * 25 - rand() ** 3 * (40 + Math.abs(x - 480) * 0.17);
        c.fillRect(x, top, rand() * 23 + 3, 340 - top);
      }
      if (day || lake || forge) {
        for (let i = 0; i < 65; i++) {
          const x = rand() * 960,
            y = 249 + j * 63 + sin(x * 0.029) * 14 + rand() * 37,
            r = 18 + rand() * 84;
          bloom(
            x,
            y,
            r,
            forge ? "#ff532578" : lake ? "#afffffb5" : "#ffdfb7d9",
            0.42
          );
          bloom(
            x,
            y + r * 0.15,
            r,
            forge ? "#280d16bc" : lake ? "#1665879c" : "#874580b5",
            0.44
          );
        }
      }
    }
    if (day)
      for (let j = 0; j < 28; j++) {
        bloom(
          rand() * 960,
          70 + rand() * 155,
          rand() * 180 + 45,
          "#ffb3b64a",
          0.025 + rand() * 0.049
        );
      }
    const edge = c.createRadialGradient(480, 235, 117, 480, 235, 566);
    edge.addColorStop(0, "#09042100");
    edge.addColorStop(1, "#0904219b");
    c.fillStyle = edge;
    c.fillRect(0, 0, 960, 512);
  });
}

// Blender export: uint16 vertex count, xyz + palette index, then triangles.
// Flat normals preserve the small bevels and the jewel's cut facets.
function model(
  key: keyof typeof models,
  paint: number,
  light: number,
  environment: number
) {
  const bytes = Uint8Array.from(atob(models[key]), (c) => c.charCodeAt(0));
  const packed = new Int16Array(bytes.buffer);
  const n = packed[0];
  const vertices = new Float32Array(3 * n);
  const groups = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++)
      vertices[3 * i + j] = packed[i * 4 + 1 + j] / 10000;
    groups[i] = packed[i * 4 + 4];
  }
  const indexed = new T.BufferGeometry();
  indexed.setAttribute("position", new T.BufferAttribute(vertices, 3));
  indexed.setAttribute("finish", new T.BufferAttribute(groups, 1));
  indexed.setIndex(
    new T.BufferAttribute(new Uint16Array(bytes.buffer, 2 + n * 8), 1)
  );
  const geo = indexed.toNonIndexed();
  geo.computeVertexNormals();
  indexed.dispose();
  // Analytic reflection bands avoid an environment map and a bloom pass.
  const mat = new T.ShaderMaterial({
    uniforms: {
      paint: { value: new T.Color(paint) },
      light: { value: new T.Color(light) },
      sky: { value: new T.Color(environment) },
      energy: { value: 0 },
      error: { value: 0 },
    },
    vertexShader: `
      attribute float finish;
      varying vec3 normalV, eye;
      varying float panel;
      void main() {
        vec4 p=modelViewMatrix*vec4(position,1.);
        normalV=normalMatrix*normal; eye=-p.xyz; panel=finish;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform vec3 paint,light,sky;
      uniform float energy,error;
      varying vec3 normalV, eye;
      varying float panel;
      void main(){
        vec3 N=normalize(normalV),V=normalize(eye),R=reflect(-V,N);
        float f=pow(1.-clamp(dot(V,N),0.,1.),3.);
        float spec=pow(max(0.,dot(R,normalize(vec3(-.55,.61,.58)))),25.);
        float sun=pow(max(0.,dot(R,normalize(vec3(.41,.68,-.65)))),8.);
        float stripe=smoothstep(.84,1.,cos(R.y*12.+R.x*3.));
        float horizon=1.-smoothstep(.0,.22,abs(R.y+.19));
        float rim=smoothstep(.68,1.,dot(R,normalize(vec3(.88,.15,-.46))));
        float shade=.125+.61*max(0.,dot(N,normalize(vec3(-.34,.86,.43))));
        vec3 base=panel<.5?vec3(.99,.77,.49):panel<1.5?vec3(.029,.023,.057):
          panel<2.5?vec3(.89,.36,.064):panel<3.5?vec3(.017,.084,.16):paint;
        vec3 c=base*shade+sky*(.09+.38*f)+vec3(.32,.57,1.)*f*.42;
        c+=base*(spec*3.+stripe*.49)+vec3(1.,.75,.49)*sun*1.5;
        if(abs(panel-4.)<.5) c=light*2.5+vec3(.47);
        if(panel>5.5){
          float shard=.17+.55*sin(R.y*12.+R.x*7.)+.38*cos(R.z*16.);
          c=paint*(.55+shard)+light*(.13+f*2.)+vec3(.91,.99,1.)*(spec+stripe*.42+f*.54);
        }
        c+=horizon*(.06+.44*f)*vec3(.69,.83,1.)+rim*light*.62;
        c+=light*energy*.42;
        gl_FragColor=vec4(mix(c,vec3(1.,.09,.045),error*.55),1.);
        #include <colorspace_fragment>
      }`,
  });
  return new T.Mesh(geo, mat);
}

function buildWorld(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  p: MusicWorldProps
) {
  const day = p.kind === "scale",
    road = p.kind === "progression";
  const forge = p.kind === "blockchord",
    boss = p.kind === "boss";
  const moving = day || road,
    trophy = p.kind === "trophy";
  let seed = 1719;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const accent = [0x58faff, 0xffb744, 0x9b83ff, 0x49ffad][p.skin] ?? 0x58faff;
  const light = forge
    ? 0xff6f1a
    : boss
    ? [0xff3157, 0x2bf2ff, 0x82ff38, 0xff9d00, 0xde55ff][p.bossIndex || 0]
    : trophy
    ? 0xffca46
    : road
    ? 0xff2883
    : accent;
  const paint = forge
    ? 0xff052c
    : boss
    ? [0x551794, 0x1963a9, 0x306038, 0xb63426, 0x6c38dd][p.bossIndex || 0]
    : moving
    ? [road ? 0x20b7ed : 0x155d86, 0xf0552d, 0x9941f4, 0x19dba5][p.skin]
    : trophy
    ? accent
    : 0x167ffc;
  const fog = day
    ? 0xffb69e
    : forge
    ? 0xad3724
    : road
    ? 0x642779
    : boss
    ? 0x8e2362
    : 0x3596b2;
  scene.background = sky(p.kind, rand);
  scene.fog = new T.Fog(fog, 5, day ? 54 : 44);
  const spriteMap = canvasMap(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.14, "#ffffffa8");
    g.addColorStop(0.45, "#ffffff35");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
  });
  function glow(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    color: number,
    size: number,
    opacity = 1
  ) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: spriteMap,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        fog: false,
      })
    );
    sprite.position.set(x, y, z);
    sprite.scale.set(size, size, 1);
    parent.add(sprite);
    return sprite;
  }
  function hoop(
    parent: T.Object3D,
    r: number,
    w: number,
    color: number,
    y = 0,
    horizontal = false
  ) {
    const mesh = new T.Mesh(
      new T.TorusGeometry(r, w, 5, p.lite ? 40 : 72),
      new T.MeshBasicMaterial({ color })
    );
    if (horizontal) mesh.rotation.x = Math.PI / 2;
    mesh.position.y = y;
    parent.add(mesh);
    return mesh;
  }
  // Batch architecture, guide lights and portal teeth into a handful of draw calls.
  function batch(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    count: number,
    lit = true
  ) {
    const mat = lit ? new T.MeshLambertMaterial() : new T.MeshBasicMaterial();
    const mesh = new T.InstancedMesh(geo, mat, count);
    mesh.count = 0;
    parent.add(mesh);
    const transform = new T.Object3D();
    const tint = new T.Color();
    return (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: number,
      angle = 0,
      tilt = 0
    ) => {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.rotation.set(0, angle, tilt);
      transform.updateMatrix();
      mesh.setMatrixAt(mesh.count, transform.matrix);
      mesh.setColorAt(mesh.count++, tint.setHex(color));
    };
  }
  const cube = new T.BoxGeometry();
  scene.add(
    new T.HemisphereLight(
      day ? 0xe5cbff : 0x9dc2ff,
      forge ? 0xff4200 : 0xff6961,
      1.45
    )
  );
  const sun = new T.DirectionalLight(day ? 0xffce91 : light, 2.5);
  sun.position.set(6, 6, -4);
  scene.add(sun);
  const hero = model(
    day
      ? "falcon"
      : road
      ? "coupe"
      : boss
      ? "sentinel"
      : trophy
      ? "medal"
      : "prism",
    paint,
    light,
    fog
  );
  const crests = ["echo", "titan", "dragon", "emperor"] as const;
  const crest = boss && crests[(p.bossIndex || 0) - 1];
  if (crest) {
    const ornament = model(crest, paint, light, fog);
    ornament.material.dispose();
    ornament.material = hero.material;
    hero.add(ornament);
  }
  scene.add(hero);
  const flare = glow(scene, 0, 0, 0, light, 4, 0.78);
  const engines: T.Sprite[] = [];
  const city = new T.Group();
  const portals: T.Group[] = [];
  const orbit = new T.Group();
  scene.add(orbit);
  const playerZ = 3.15,
    playerY = road ? -1.31 : -1.06;
  let ripple: T.Mesh | undefined;
  let surface: T.Mesh<T.PlaneGeometry, T.ShaderMaterial> | undefined;
  if (moving) {
    scene.add(city);
    // Two repeating streets of towers. Long thin strips represent floors
    // and facade accents without thousands of individual window meshes.
    // Repeated facade pattern in local building coordinates. Derivatives
    // suppress window shimmer on distant blocks and narrow phone screens.
    const facades = new T.InstancedMesh(
      cube,
      new T.ShaderMaterial({
        uniforms: {
          fogTone: { value: new T.Color(fog) },
          sunlit: { value: day ? 1 : 0 },
        },
        vertexShader: `
        varying vec2 pane;
        varying float depth,seed,side;
        varying vec3 glass;
        void main(){
          vec4 p=instanceMatrix*vec4(position,1.);
          vec4 v=modelViewMatrix*p;
          depth=-v.z;
          side=abs(normal.x);
          pane=vec2(mix(p.x,p.z,side)*3.6,position.y*46.);
          seed=instanceMatrix[3].x;
          glass=instanceColor;
          gl_Position=projectionMatrix*v;
        }`,
        fragmentShader: `
        uniform vec3 fogTone;
        uniform float sunlit;
        varying vec2 pane;
        varying float depth,seed,side;
        varying vec3 glass;
        void main(){
          vec2 grid=fract(pane);
          float fade=smoothstep(5.,48.,depth);
          float windowLight=fract(sin(dot(floor(pane),vec2(11.73,7.86))+seed)*826.73);
          float cell=smoothstep(.17,.24,grid.x)*(1.-smoothstep(.84,.92,grid.x))*
            smoothstep(.21,.32,grid.y)*(1.-smoothstep(.66,.79,grid.y));
          float shine=smoothstep(.68,.94,windowLight)*cell*(1.-smoothstep(.3,1.45,length(fwidth(pane))));
          vec3 dark=mix(vec3(.008,.003,.032),vec3(.054,.026,.097),sunlit);
          vec3 tint=dark+glass*(.019+.047*side+.025*sin(pane.x*1.4)+.42*shine);
          tint+=vec3(.21,.062,.047)*sunlit*(.29+.71*side)*smoothstep(1.,23.,pane.y);
          tint+=glass*.13*step(.96,grid.y);
          gl_FragColor=vec4(mix(tint,fogTone,fade),1.);
          #include <colorspace_fragment>
        }`,
      }),
      96
    );
    city.add(facades);
    const transform = new T.Object3D();
    const glass = new T.Color();
    const blocks = batch(city, cube, 196);
    const strips = batch(city, cube, 300, false);
    for (let tile = 0; tile < 2; tile++) {
      const pattern = seed;
      for (const s of [-1, 1])
        for (let j = 0; j < 24; j++) {
          const x = s * (4.8 + rand() * 7),
            z = 7 - j * 1.85 - tile * 44.4;
          const w = 1 + rand() * 2.05,
            d = 1 + rand() * 2;
          const top = (day ? -0.85 : 3) + rand() ** 2 * (day ? 7 : 12);
          const base = day ? 0x4a355f : 0x0c0a2c;
          const trim = day
            ? rand() > 0.5
              ? 0xffb267
              : 0x8efaff
            : rand() > 0.45
            ? 0xf1229c
            : 0x0fdafa;
          transform.position.set(x, top - 10, z);
          transform.scale.set(w, 20, d);
          transform.updateMatrix();
          const id = tile * 48 + (s === 1 ? 24 : 0) + j;
          facades.setMatrixAt(id, transform.matrix);
          facades.setColorAt(id, glass.setHex(trim));
          blocks(x, top + 0.18, z, w * 0.72, 0.4, d * 0.8, base);
          blocks(x, top + 0.91, z, 0.051, 1.16, 0.051, base);
          strips(x, top + 1.51, z, 0.095, 0.12, 0.095, trim);
          strips(x, top - 0.12, z, w + 0.025, 0.061, d + 0.02, trim);
          strips(
            x - s * w * 0.5,
            top - 4,
            z + d * 0.46,
            0.05,
            7.87,
            0.056,
            trim
          );
        }
      seed = pattern;
    }
    if (day) {
      const mist = canvasMap(384, 144, (c) => {
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 30; k++) {
            const x = 50 + rand() * 284,
              y = 52 + rand() * 30 + j * 6;
            const r = 12 + rand() * 37;
            const g = c.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, j < 2 ? "#fff4cbdb" : "#ca87a8ce");
            g.addColorStop(0.71, j < 2 ? "#ffb4894f" : "#a47cb960");
            g.addColorStop(1, "#b777a000");
            c.fillStyle = g;
            c.fillRect(x - r, y - r, 2 * r, 2 * r);
          }
      });
      const vapor = new T.MeshBasicMaterial({
        map: mist,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      });
      const plane = new T.PlaneGeometry(18, 6.75);
      for (let i = 0; i < 6; i++) {
        const cloud = new T.Mesh(plane, vapor);
        cloud.position.set(i % 2 ? 4.5 : -4.5, -4.53 - i * 0.78, -4 - i * 3.4);
        cloud.rotation.z = 0.062 * (i - 3);
        scene.add(cloud);
      }
      for (let i = 0; i < 3; i++) {
        const portal = new T.Group();
        portals.push(portal);
        scene.add(portal);
        hoop(portal, 2.6, 0.101, 0x473052);
        hoop(portal, 2.49, 0.047, 0xfff3b7);
        hoop(portal, 2.8, 0.024, accent);
        const teeth = batch(portal, cube, 40, false);
        for (let j = 0; j < 40; j++) {
          const a = (j * TAU) / 40;
          teeth(
            2.67 * cos(a),
            2.67 * sin(a),
            0.07,
            j % 5 ? 0.16 : 0.42,
            0.109,
            0.12,
            j % 5 ? 0xffb55d : 0xefffff,
            0,
            a
          );
        }
        if (!p.lite || i === 0)
          for (const s of [-1, 1]) glow(portal, s * 2.58, 0, 0.28, accent, 2);
      }
      for (const s of [-1, 1])
        engines.push(glow(hero, 0.404 * s, 0, 1.06, accent, 1.28));
    } else {
      const rails = batch(scene, cube, 12, false);
      for (const s of [-1, 1]) {
        rails(s * 3.64, -1.27, -20, 0.09, 0.11, 58, accent);
        rails(s * 3.27, -1.48, -20, 0.12, 0.052, 58, light);
        const jet = glow(hero, s * 0.44, 0.29, 1.24, light, 1.35);
        jet.scale.y = 0.53;
        engines.push(jet);
      }
    }
  } else {
    const tower = batch(
      scene,
      new T.CylinderGeometry(0.46, 0.52, 1, forge ? 10 : 8),
      260
    );
    const bands = batch(
      scene,
      new T.CylinderGeometry(0.5, 0.5, 1, 16),
      240,
      false
    );
    const ribs = batch(scene, cube, 340);
    const inlay = batch(scene, cube, 220, false);
    const base = forge ? 0x422333 : boss ? 0x231748 : 0x3d6880;
    for (const s of [-1, 1])
      for (let i = 0; i < 11; i++) {
        const x = s * (3.32 + rand() * 2.37 + i * 0.52),
          z = 1 - i * 2.3;
        const top = rand() * 5 + 2.3,
          w = 0.91 + rand() * 1.4;
        tower(x, top - 6, z, w, 12, w, base);
        for (const h of [-1.2, -0.9, 0.74, top - 0.24, top]) {
          tower(x, h, z, w * 1.29, 0.21, w * 1.29, base);
          bands(x, h + 0.123, z, w * 1.22, 0.057, w * 1.22, light);
        }
        for (let j = 0; j < 10; j++) {
          const a = (TAU * j) / 10;
          const px = x + sin(a) * w * 0.493,
            pz = z + cos(a) * w * 0.493;
          ribs(px, 1, z + cos(a) * w * 0.493, w * 0.096, 12, 0.12, base, a);
          if (j % 2 === 0)
            inlay(
              px + sin(a) * 0.068,
              0.12,
              pz + cos(a) * 0.068,
              0.033,
              0.98,
              0.027,
              light,
              a
            );
        }
        if (forge) {
          bands(x, 1, z + w * 0.48, 0.24, 12, 0.24, 0xff731c);
          glow(scene, x, -1.3, z + 0.73, light, 3);
        } else {
          tower(x, top + 1, z, 0.23, 2, 0.23, base);
        }
      }
    for (let i = 0; i < 4; i++) {
      const w = 4.47 - i * 0.58,
        y = -1.77 + i * 0.145;
      tower(0, y, 0, w, 0.15, w, base);
      bands(0, y + 0.049, 0, w * 1.017, 0.023, w * 1.017, light);
    }
    const altar = new T.Group();
    scene.add(altar);
    altar.position.set(0, 0.3, -3.4);
    hoop(altar, 2.87, 0.048, forge ? 0xfd9d4e : 0xffe2a7);
    hoop(altar, 3.11, 0.021, light);
    const stones = batch(altar, cube, 64, false);
    for (let i = 0; i < 64; i++) {
      const a = (TAU * i) / 64;
      stones(
        3 * cos(a),
        3 * sin(a),
        0.04,
        i % 8 ? 0.11 : 0.48,
        i % 8 ? 0.045 : 0.13,
        0.11,
        i % 8 ? light : 0xffe787,
        0,
        a
      );
    }
    if (!boss && !trophy) {
      // Organ pipes for Echo and molten ingots for the Forge. Let the peaks
      // respond to each note of the melody or to the chord's three voices.
      const metal = new T.CylinderGeometry(0.5, 0.5, 1, forge ? 6 : 12);
      const pipes = batch(orbit, metal, 12);
      const caps = batch(orbit, metal, 12, false);
      for (let i = 0; i < 12; i++) {
        const a = (TAU * i) / 12,
          r = 2.46;
        const x = r * cos(a),
          z = r * sin(a);
        const h =
          (forge ? 0.25 : 0.51) +
          (0.52 + 0.46 * cos(3 * a)) * (forge ? 0.32 : 0.67);
        pipes(
          x,
          -1.43 + h / 2,
          z,
          0.175,
          h,
          0.175,
          forge ? 0x924321 : 0xb4cbef
        );
        caps(x, -1.43 + h, z, 0.19, 0.056, 0.19, light);
      }
      for (let i = 0; i < 2; i++) {
        const ring = hoop(orbit, 1.22 + i * 0.25, 0.016, i ? 0xffdf89 : light);
        ring.rotation.set(1.14, 0, i * 0.7);
        ring.rotateY(i ? 0.51 : -0.53);
      }
      for (let i = 0; i < 3; i++) {
        const small = hero.clone();
        small.position.set(
          1.74 * cos((TAU * i) / 3),
          -0.47,
          1.74 * sin((TAU * i) / 3)
        );
        small.scale.setScalar(0.31);
        orbit.add(small);
      }
    }
    ripple = hoop(scene, 1, 0.018, light, -1.244, true);
    glow(scene, 0, -1.1, 0.61, light, 3);
  }
  if (!day) {
    const material = new T.ShaderMaterial({
      uniforms: {
        t: { value: 0 },
        color: { value: new T.Color(light) },
        mist: { value: new T.Color(fog) },
      },
      defines: { ROAD: road ? 1 : 0 },
      vertexShader: `
        varying vec2 ground;
        void main(){
          ground=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 ground;
        uniform vec3 color,mist;
        uniform float t;
        void main(){
          float x=ground.x, z=ground.y;
          float depth=clamp((z+26.)/46.,0.,1.);
          vec3 c=vec3(.007,.006,.027)+mist*.065;
          #if ROAD
            float y=z+t*6.;
            float seam=abs(fract(y*.46)-.5);
            float rail=abs(fract(x*.54+.5)-.5);
            float lane=1.-smoothstep(.0,.014,rail);
            float stripe=1.-smoothstep(.005,.013,seam);
            c+=vec3(.1,.31,.95)*stripe*.57+color*lane*.78;
            c+=color*.53*exp(-abs(abs(x)-3.24)*3.);
            c+=vec3(.05,.21,.44)*exp(-abs(x)*1.5)*depth;
          #else
            float shimmer=.5+.5*sin(z*21.+sin(x*9.+sin(8.*z+t))+t);
            c+=color*(.13+.16*shimmer)*exp(-abs(x)*.63);
            c+=color*.12*exp(-abs(abs(x)-4.)*.91)*shimmer;
          #endif
          gl_FragColor=vec4(mix(c,mist,depth*depth),1.);
          #include <colorspace_fragment>
        }`,
    });
    surface = new T.Mesh(new T.PlaneGeometry(88, 54), material);
    surface.rotation.x = -Math.PI / 2;
    surface.position.set(0, road ? -1.48 : -1.85, -20);
    scene.add(surface);
  }
  const particles = new T.BufferGeometry();
  const points = new Float32Array((p.lite ? 55 : 138) * 3);
  for (let i = 0; i < points.length; i += 3) {
    points[i] = (rand() - 0.5) * 22;
    points[i + 1] = (rand() - 0.5) * 13;
    points[i + 2] = rand() * 21 - 16;
  }
  const position = new T.BufferAttribute(points, 3).setUsage(
    T.DynamicDrawUsage
  );
  particles.setAttribute("position", position);
  const motes = new T.Points(
    particles,
    new T.PointsMaterial({
      color: forge ? 0xffc54b : 0xfff2b6,
      size: forge ? 0.098 : 0.052,
      map: spriteMap,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  motes.frustumCulled = false;
  scene.add(motes);

  let current = lane(p),
    hit = 0,
    miss = 0;
  let lastCombo = p.combo,
    lastMiss = p.miss,
    lastIndex = p.index;
  let time = 0,
    beats = 0,
    distance = 0;
  return (next: MusicWorldProps, dt: number, still: boolean) => {
    if (next.miss > lastMiss) miss = 1;
    else if (next.combo > lastCombo || next.index > lastIndex) hit = 1;
    lastCombo = next.combo;
    lastMiss = next.miss;
    lastIndex = next.index;
    if (still) {
      hit = 0;
      miss = 0;
      current = lane(next);
    }
    time += dt;
    beats += dt * max(0.65, min(3, next.bpm / 60));
    const pulse = (1 + cos(TAU * beats)) * 0.5;
    const progress = min(1, next.index / max(1, next.total));
    // Only a completed attack advances the track. Converge on the next
    // checkpoint even if several attacks arrive between rendered frames.
    const checkpoint = next.index * (day ? 13 : 6);
    if (still || checkpoint < distance) distance = checkpoint;
    const speed =
      (checkpoint - distance) *
      (1 - Math.exp(-dt * (4.3 + min(20, next.combo) * 0.065)));
    distance += speed;
    hit = max(0, hit - dt * 1.83);
    miss = max(0, miss - dt * 2.5);
    hero.material.uniforms.energy.value = hit;
    hero.material.uniforms.error.value = miss;
    if (surface) surface.material.uniforms.t.value = road ? distance / 6 : time;
    if (moving) {
      const dx = lane(next) - current;
      current += dx * (1 - Math.exp(-dt * 10));
      const halfWidth = (8 - playerZ) * halfFrustum * camera.aspect;
      const scale =
        min(1, halfWidth / 3.22) *
        (1 - 0.16 * max(0, 1 - min(current, 1 - current) / 0.32));
      const x = (2 * current - 1) * halfWidth;
      hero.position.set(
        x,
        playerY + (day ? sin(time * 2.8) * 0.063 + 0.085 * hit : 0),
        playerZ
      );
      hero.scale.setScalar(scale * (day ? 0.48 : 0.72));
      hero.rotation.set(
        day ? 0.414 : 0.027,
        -x * 0.046 - dx * 0.45,
        day ? -dx * 0.98 + sin(time * 1.9) * 0.042 : -0.11 * dx
      );
      flare.position.set(x, playerY - 0.03, playerZ - 0.44);
      flare.scale.set(3.24 * scale, 1.61 * scale, 1);
      flare.material.opacity = 0.37 + 0.4 * hit;
      for (const jet of engines) jet.material.opacity = 0.78 + 0.21 * pulse;
      city.position.z = distance % 44.4;
      for (let i = 0; i < portals.length; i++) {
        const portal = portals[i];
        const z = 7 - ((i * 13 + 9 - (distance % 39) + 39) % 39);
        portal.position.set(
          x * max(0, 1 + z / 18) * min(1, max(0, (6 - z) / 4)),
          -0.52 + z * -0.035,
          z
        );
        portal.rotation.z = 0.082 * time + i + 0.11 * hit;
      }
    } else {
      const turn = trophy
        ? (next.yaw ?? 0) + sin(time * 0.71) * 0.25
        : boss
        ? sin(time * 0.83) * 0.31
        : time * 0.48;
      hero.rotation.set(
        0.063 * sin(time) + 0.105 * hit,
        turn,
        boss ? sin(time * 0.41) * 0.095 + miss * 0.13 : sin(time * 1.13) * 0.035
      );
      hero.position.set(
        0,
        0.16 + sin(time * 1.8) * 0.094 + 0.15 * hit,
        boss ? miss * 0.62 - 0.74 * hit : 0
      );
      hero.scale.setScalar(
        (boss ? (crest ? 1.19 : 1.38) : trophy ? 1.23 : 1.37) * (1 + 0.07 * hit)
      );
      orbit.rotation.y = time * 0.73 + progress * TAU;
      orbit.position.y = hero.position.y;
      flare.position.set(0, 0.27, -1.33);
      flare.scale.setScalar(6.8 + hit * 1.7);
      flare.material.opacity = 0.6 + 0.19 * pulse + 0.17 * hit;
      ripple!.scale.setScalar(1.33 + 0.09 * pulse + 0.76 * hit);
      camera.position.x = sin(time * 0.39) * 0.24;
      camera.lookAt(0, 0, 0);
    }
    for (let i = 0; i < points.length; i += 3) {
      if (moving) {
        points[i + 2] += speed * 1.16;
        if (points[i + 2] > 5) points[i + 2] -= 21;
      } else {
        points[i + 1] += dt * (forge ? 1.87 : 0.48) * (1 + 0.17 * (i % 5));
        if (points[i + 1] > 6.5) points[i + 1] -= 13;
      }
    }
    position.needsUpdate = true;
  };
}

function release(scene: T.Scene) {
  const geometries = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  const textures = new Set<T.Texture>();
  if (scene.background instanceof T.Texture) textures.add(scene.background);
  scene.traverse((object) => {
    const mesh = object as T.Mesh;
    if (mesh.geometry && !(object instanceof T.Sprite))
      geometries.add(mesh.geometry);
    if (mesh.material) materials.add(mesh.material as T.Material);
  });
  for (const mat of materials) {
    const map = (mat as T.MeshBasicMaterial).map;
    if (map) textures.add(map);
    mat.dispose();
  }
  for (const texture of textures) texture.dispose();
  for (const geometry of geometries) geometry.dispose();
  scene.clear();
}

export default function MusicWorld(props: MusicWorldProps) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const invalidate = useRef<(() => void) | null>(null);
  useEffect(() => {
    const prev = latest.current;
    latest.current = props;
    if (
      prev.paused !== props.paused ||
      prev.index !== props.index ||
      prev.yaw !== props.yaw ||
      prev.target[0] !== props.target[0] ||
      prev.combo !== props.combo ||
      prev.miss !== props.miss
    )
      invalidate.current?.();
  }, [props]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(fov, 1, 0.08, 90);
    camera.position.z = 8;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: T.WebGLRenderer | undefined;
    let resize: ResizeObserver | undefined,
      visibility: IntersectionObserver | undefined;
    let frame = 0,
      last = 0,
      due = 0,
      slow = 0,
      visible = true,
      stopped = false,
      dirty = true;
    let economize = props.lite;
    const canvas = document.createElement("canvas");
    function dispose() {
      if (stopped) return;
      stopped = true;
      invalidate.current = null;
      cancelAnimationFrame(frame);
      resize?.disconnect();
      visibility?.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", wake);
      reduced.removeEventListener?.("change", wake);
      canvas.removeEventListener("webglcontextlost", fallback);
      release(scene);
      renderer?.dispose();
      renderer?.forceContextLoss();
      canvas.remove();
    }
    function fallback() {
      if (stopped) return;
      dispose();
      latest.current.onFallback();
    }
    function measure() {
      if (!renderer || stopped) return;
      const w = max(1, el!.clientWidth),
        h = max(1, el!.clientHeight);
      const dpr = min(
        window.devicePixelRatio || 1,
        economize ? 1.1 : 1.85,
        Math.sqrt((economize ? 180000 : 510000) / (w * h))
      );
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false);
      wake();
    }
    function wake() {
      if (stopped) return;
      dirty = true;
      if ((!visible || document.hidden) && frame) {
        cancelAnimationFrame(frame);
        last = due = frame = 0;
      }
      if (visible && !document.hidden && !frame)
        frame = requestAnimationFrame(draw);
    }
    let update: ReturnType<typeof buildWorld>;
    function draw(now: number) {
      frame = 0;
      if (stopped || !visible || document.hidden) return;
      const still = latest.current.paused || reduced.matches;
      if (!still) frame = requestAnimationFrame(draw);
      if (!dirty && now + 1 < due) return;
      dirty = false;
      const period = 1000 / (economize ? 30 : 60);
      due = now - due > period ? now + period : due + period;
      const elapsed = last ? now - last : 0;
      last = still ? 0 : now;
      if (!economize) {
        slow = elapsed > 38 ? slow + 1 : max(0, slow - 1);
        if (slow >= 10) {
          economize = true;
          measure();
        }
      }
      try {
        update(latest.current, still ? 0 : min(0.08, elapsed * 0.001), still);
        renderer!.render(scene, camera);
      } catch {
        fallback();
      }
    }
    try {
      const context = canvas.getContext("webgl2", {
        alpha: false,
        antialias: !props.lite,
        powerPreference: "low-power",
      });
      if (!context) {
        fallback();
        return;
      }
      renderer = new T.WebGLRenderer({ canvas, context });
      canvas.style.cssText = "display:block;width:100%;height:100%";
      el.appendChild(canvas);
      canvas.addEventListener("webglcontextlost", fallback);
      update = buildWorld(scene, camera, latest.current);
      invalidate.current = wake;
      if (typeof ResizeObserver !== "undefined") {
        resize = new ResizeObserver(measure);
        resize.observe(el);
      } else window.addEventListener("resize", measure);
      if (typeof IntersectionObserver !== "undefined") {
        visibility = new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
          wake();
        });
        visibility.observe(el);
      }
      document.addEventListener("visibilitychange", wake);
      reduced.addEventListener?.("change", wake);
      measure();
    } catch {
      fallback();
    }
    return dispose;
  }, [props.kind, props.skin, props.lite, props.bossIndex]);
  return (
    <div
      aria-hidden="true"
      ref={host}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        direction: "ltr",
        overflow: "hidden",
      }}
    />
  );
}
