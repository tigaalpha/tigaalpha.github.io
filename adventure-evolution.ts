// Shared campaign progression. Existing equipment and skill trees remain separate.
const forms = [
  ["Vanguard", "#48eaff", "power", 0.06],
  ["Saber", "#00ffdb", "speed", 0.06],
  ["Titan", "#70cdff", "guard", 0.07],
  ["Seraph", "#ffe691", "jump", 0.05],
  ["Phantom", "#57ffef", "crit", 0.04],
  ["Inferno", "#ff903f", "rocket", 0.13],
  ["Glacier", "#9fdaff", "guard", 0.09],
  ["Eclipse", "#df87ff", "haste", 0.08],
  ["Prospector", "#77ffaf", "drill", 1],
  ["Solar King", "#ffd35b", "power", 0.09],
] as const;
const labels = {
  power: ["พลังโจมตี", "Damage", "攻击"],
  speed: ["ความเร็ว", "Speed", "速度"],
  guard: ["ลดดาเมจ", "Guard", "防御"],
  jump: ["แรงกระโดด", "Jump", "跳跃"],
  crit: ["คริติคอล", "Critical", "暴击"],
  rocket: ["รีโหลดจรวด", "Rocket reload", "火箭装填"],
  haste: ["เร่งสกิล", "Cooldown rate", "冷却速度"],
  drill: ["แรงขุด", "Dig", "挖掘"],
};
function progress(learner:string){
  const id = encodeURIComponent(learner || "guest");
  const key = "tg_adv_evolution_v3:" + id;
  const limit = 3 * (forms.length - 1);
  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      const raw = saved?.total ?? localStorage.getItem("tg_adv_evolution_v2:" + id);
      const total = Math.min(limit, Math.max(0, Math.floor(Number(raw) || 0)));
      const stages: string[] = Array.isArray(saved?.stages) ? saved.stages : [];
      return {total, stages};
    } catch {
      return {total: 0, stages: [] as string[]};
    }
  };
  return {key,limit,read};
}
function atlas(i:number){
 return "/evolution/tiger-"+String(i+1).padStart(2,"0")+".webp?v=3";
}
export function firstTiger(learner:string){
 return atlas(Math.floor(progress(learner).read().total/3));
}
export function evolution(
  stage: string,
  learner: string,
  lang: string,
  survival: boolean,
  war: boolean, initial?: HTMLImageElement
) {
  const {key,limit,read}=progress(learner);
  const saved = read();
  let claimed = saved.stages.includes(stage);
  let total = war ? 0 : saved.total,
    pulse = -10,
    transformed = false;
  const level = () => Math.floor(total / 3);
  const tag = () => String(level() + 1).padStart(2, "0");
  const shards: { x: number; birth: number; count: number }[] = [];
  const images = new Map<number, HTMLImageElement>();
  if(initial && !war && initial.getAttribute("src")===atlas(level())) images.set(level(),initial);
  function preload() {
    if (war) return;
    for (const i of images.keys()) if (i < level()) images.delete(i);
    for (const i of [level(), level() + 1]) {
      if (i >= forms.length || images.has(i)) continue;
      const art = new Image();
      art.src = atlas(i);
      images.set(i, art);
    }
  }
  preload();
  if (!war && !claimed && total < limit)
    for (const x of survival ? [310, 595, 850] : [310, 1500, 3180])
      shards.push({ x, birth: -1, count: 1 });
  const reduced =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  function bonus(stat: string) {
    if (war) return 0;
    let sum = 0;
    for (let i = 0; i <= level(); i++)
      if (forms[i][2] === stat) sum += forms[i][3];
    return sum;
  }
  function drop(x: number, time: number, boss = false) {
    if (war || claimed || total >= limit) return;
    const at = Math.min(5130, Math.max(55, x));
    const near = shards.find((s) => s.birth >= 0 && Math.abs(s.x - at) < 24);
    if (near) near.count += boss ? 3 : 1;
    else shards.push({ x: at, birth: time, count: boss ? 3 : 1 });
  }
  function tick(x: number, y: number, time: number) {
    if (war || claimed || total >= limit || y >= 82) return;
    const i = shards.findIndex(
      (s) => Math.abs(s.x - x) < 42 && (s.birth < 0 || time - s.birth >= 0.32)
    );
    if (i < 0) return;
    const before = level();
    const latest = read();
    if (latest.stages.includes(stage) || latest.total >= limit) {
      total = latest.total;
      claimed = true;
      shards.length = 0;
      preload();
      return;
    }
    // Never carry excess boss shards into a second form on the same map.
    const base = Math.max(total, latest.total);
    const next = (Math.floor(base / 3) + 1) * 3;
    total = Math.min(next, base + shards.splice(i, 1)[0].count);
    claimed = total === next;
    if (claimed) latest.stages.push(stage);
    try {
      localStorage.setItem(key, JSON.stringify({total, stages: latest.stages}));
    } catch {}
    pulse = time;
    transformed = level() > before;
    if (transformed) preload();
    if (claimed) shards.length = 0;
    return { form: level() + 1, total, transformed };
  }
  function draw(
    ctx: CanvasRenderingContext2D,
    ground: number,
    time: number,
    x: number,
    y: number
  ) {
    if (war) return;
    const [name, color, type, boost] = forms[level()];
    ctx.save();
    ctx.font = "bold 11px system-ui";
    ctx.textAlign = "center";
    for (const s of shards) {
      const age = time - s.birth;
      const hop =
        s.birth >= 0 && age < 0.45 ? Math.sin((age / 0.45) * Math.PI) * 45 : 0;
      ctx.save();
      ctx.translate(
        s.x,
        ground - 42 - (reduced ? 0 : hop + 4 * Math.sin(time * 3))
      );
      ctx.strokeStyle = s.birth < 0 ? "#62faff" : "#ffcf54";
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 7;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let j = 0; j < 6; j++)
        ctx.lineTo(
          15 * Math.sin((j * Math.PI) / 3),
          15 * Math.cos((j * Math.PI) / 3)
        );
      ctx.closePath();
      ctx.fillStyle = "#071223";
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillText("◆", 0, 4);
      if (s.count > 1) ctx.fillText("×" + s.count, 0, -19);
      ctx.restore();
    }
    const age = time - pulse;
    if (transformed && age < 0.7 && !reduced) {
      ctx.save();
      ctx.globalAlpha = 1 - age / 0.7;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, ground - y - 62, 22 + age * 115, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const info =
      tag() +
      " · " +
      name +
      "   ◆ " +
      (total === limit ? "MAX" : claimed ? (lang === "th" ? "ด่านอื่น" : lang === "zh" ? "换关" : "Next map") : (total % 3) + "/3");
    ctx.translate(x, ground + 10);
    ctx.fillStyle = "#051029ea";
    ctx.fillRect(-74, 0, 148, transformed && age < 2 ? 34 : 18);
    ctx.fillStyle = color;
    ctx.fillText(info, 0, 13, 142);
    if (transformed && age < 2) {
      ctx.fillStyle = "white";
      ctx.fillText(
        labels[type][lang === "th" ? 0 : lang === "zh" ? 2 : 1] +
          " +" +
          (type === "drill" ? 1 : Math.round(boost * 100) + "%"),
        0,
        28
      );
    }
    ctx.restore();
  }
  function pose(
    px: HTMLElement,
    action: string,
    distance: number,
    swing: number
  ) {
    const art = images.get(level());
    if (!art?.complete || !art.naturalWidth) return;
    const layer = px.lastElementChild as HTMLElement;
    if (!layer.classList.contains("adv-evolved")) return;
    if (px.dataset.form !== tag()) {
      layer.style.backgroundImage = 'url("' + art.src + '")';
      px.dataset.form = tag();
      layer.style.filter =
        "drop-shadow(0 1px 2px #021728a6) drop-shadow(0 0 2px " +
        forms[level()][1] +
        "88)";
    }
    const frame = /front|round|sweep|kick/.test(action)
      ? 5
      : /jab|hook|upper|attack|shoot|fire/.test(action) || swing > 0
      ? 4
      : action === "jump"
      ? 3
      : /walk|run/.test(action)
      ? [1, 0, 2, 0][Math.floor(distance / 19) % 4]
      : 0;
    layer.style.backgroundPosition = frame * 20 + "% center";
    layer.style.transform =
      action === "down" ? "translateY(28%) rotate(74deg)" : "";
  }
  return { tick, draw, bonus, pose, drop };
}
