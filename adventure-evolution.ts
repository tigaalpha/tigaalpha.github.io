// Each biome awards its own reactor. These modifiers never replace inventory.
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
export const reactors: Record<string, number> = {
  moonhe3: 9,
  moonbase: 1,
  marscolony: 3,
  mercury: 6,
  titanassault: 7,
  titancolony: 1,
  luma: 2,
  ferro: 3,
  jovia: 5,
  kryo: 7,
  pyra: 6,
  nexa: 8,
  cobalt: 9,
  helios: 4,
  dyson: 10,
  ashfall: 1,
  kindred: 5,
  darkforge: 10,
};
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
export function evolution(
  stage: string,
  learner: string,
  lang: string,
  survival: boolean,
  war: boolean
) {
  const id = war ? 0 : reactors[stage] || 0;
  const [name, color, type, boost] = forms[(id || 1) - 1];
  const tag = String(id).padStart(2, "0");
  const url = "/evolution/tiger-" + tag + ".webp";
  const key =
    "tg_adv_evo_v1:" + encodeURIComponent(learner || "guest") + ":" + id;
  let rank = 0,
    pulse = -5;
  const pickups = id ? (survival ? [315, 590, 850] : [310, 1500, 3180]) : [];
  const art = id ? new Image() : null;
  if (art) art.src = url;
  const reduced =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  function bonus(stat: string) {
    return type === stat ? rank * boost : 0;
  }
  function tick(x: number, y: number, time: number) {
    const index = pickups.findIndex((p) => Math.abs(x - p) <= 42 && y < 82);
    if (index < 0) return;
    pickups.splice(index, 1);
    const first = !rank;
    let saved = rank;
    try {
      saved = Math.max(
        saved,
        Math.min(
          3,
          Math.max(0, parseInt(localStorage.getItem(key) || "0", 10) || 0)
        )
      );
    } catch {}
    rank = Math.min(3, first ? Math.max(1, saved) : saved + 1);
    try {
      localStorage.setItem(key, String(rank));
    } catch {}
    pulse = time;
    if (rank === 3) pickups.length = 0;
    return { name, rank, color };
  }
  function draw(
    ctx: CanvasRenderingContext2D,
    ground: number,
    time: number,
    x: number,
    y: number
  ) {
    if (!id) return;
    ctx.save();
    ctx.lineWidth = 2;
    ctx.textAlign = "center";
    ctx.font = "bold 10px system-ui";
    for (const pos of pickups) {
      ctx.save();
      ctx.translate(pos, ground - 48 + (reduced ? 0 : Math.sin(time * 3) * 4));
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 9;
      ctx.fillStyle = "#061429";
      ctx.beginPath();
      for (let i = 0; i < 6; i++)
        ctx.lineTo(
          20 * Math.sin((i * Math.PI) / 3),
          20 * Math.cos((i * Math.PI) / 3)
        );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.fillText(rank ? "↑" : tag, 0, 4);
      ctx.font = "bold 11px system-ui";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#08121f";
      const title = rank ? "Lv " + (rank + 1) : name;
      ctx.strokeText(title, 0, -26);
      ctx.fillText(title, 0, -26);
      ctx.restore();
    }
    const age = time - pulse;
    if (rank && age < 2.2) {
      ctx.translate(x, ground - y - 65);
      if (!reduced && age < 0.7) {
        ctx.globalAlpha = 1 - age / 0.7;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 26 + age * 104, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = Math.min(1, (2.2 - age) * 3);
      const stat = labels[type][lang === "th" ? 0 : lang === "zh" ? 2 : 1];
      const text =
        stat +
        " +" +
        (type === "drill" ? rank : Math.round(boost * rank * 100) + "%");
      ctx.fillStyle = "#051029ec";
      ctx.translate(0, y + 165);
      ctx.fillRect(-60, -88, 120, 32);
      ctx.fillStyle = color;
      ctx.fillText(name + " · Lv " + rank, 0, -75);
      ctx.fillStyle = "white";
      ctx.fillText(text, 0, -62);
    }
    ctx.restore();
  }
  function pose(
    px: HTMLElement,
    action: string,
    distance: number,
    swing: number
  ) {
    if (!rank || !art?.complete || !art.naturalWidth) return;
    const layer = px.lastElementChild as HTMLElement;
    if (!layer.classList.contains("adv-evolved")) return;
    if (!px.dataset.form) {
      layer.style.backgroundImage = 'url("' + url + '")';
      px.dataset.form = tag;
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
    if(layer.dataset.rank!==String(rank)){
      layer.dataset.rank = String(rank);
      layer.style.filter="drop-shadow(0 1px 2px #021728a6) drop-shadow(0 0 "+rank+"px "+color+"88)";
    }
  }
  return { tick, draw, bonus, pose };
}
