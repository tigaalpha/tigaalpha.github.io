import { QUESTION_SECONDS } from "./game-clock";
import { energyHold } from "./arena-training";
/* Adventure: the construction episodes (owner, 2026-10-13: "start solo mode with a spaceship-building game: robots build the ship together and we must answer music questions and
   learn music while we do; then separate episodes that build a Dyson sphere around a star, a gas-harvesting base at Jupiter and a mining base in the asteroid belt").
   One engine, four scenarios (`P.kind`: ship, dyson, gas, mine). A scenario is a list of parts. For each part the robot crew asks ONE music question; a right answer powers
   the build (the robots weld it up in a few seconds), a wrong answer teaches the answer first and then asks another question. At the end the player's "music notebook"
   lists what the crew learned. Questions come from what the learner has studied (`nextQuestion`, choice questions only) and from a small trilingual bank. DOM + SVG only. */
import { useEffect, useRef, useState } from "react";
import { createAdvSfx } from "./adventure-sfx";
import { createAdvMusic } from "./adventure-music";
import { GearButton, SettingsPopup } from "./adventure-settings";
import { nextQuestion } from "./quiz-quest";
import { enterFs } from "./pvp-arena";

import { pickT, xl } from "./lang-extra";
const T3 = (lang, th, en, zh) => pickT(lang, th, en, zh);
type L3 = [string, string, string];
type Part = { icon: string; name: L3; gain: L3; x: number; y: number };
type Scn = { icon: string; title: L3; out: L3; unit: string; per: number; parts: Part[]; sky: string[] };
// owner, 2026-10-15: the first episode a brand-new (often young) player ever sees used to ask 8-10 questions in a row —
// too long and too slow to feel like progress. Every scenario is now exactly 3 parts, a short, clear arc (body -> power
// -> payoff) instead of a long checklist, so the very first thing Adventure asks for is three easy wins, not a marathon.
export const SCENARIOS: Record<string, Scn> = {
  ship: { icon: "🚀", title: ["ยานอาณานิคม 'โพรมีเธียส'", "Colony starship 'Prometheus'", "殖民星舰“普罗米修斯”"], out: ["พลังของยาน", "Ship power", "星舰性能"], unit: "", per: 32, sky: ["#050816", "#1a1c40"], parts: [
    { icon: "🛠", name: ["โครงตัวยาน", "Hull frame", "舰体骨架"], gain: ["แข็งแรงขึ้น", "stronger hull", "舰体更坚固"], x: 110, y: 45 },
    { icon: "⚛", name: ["แกนปฏิกรณ์ฟิวชัน", "Fusion reactor core", "聚变反应堆核心"], gain: ["พลังงานเพียงพอ", "plenty of power", "电力充足"], x: 80, y: 45 },
    { icon: "🔥", name: ["เครื่องยนต์หลัก", "Main engines", "主引擎"], gain: ["เร็วขึ้น", "faster flight", "飞得更快"], x: 50, y: 45 },
  ] },
  dyson: { icon: "☀", title: ["ไดสันสเฟียร์ล้อมดาวฤกษ์", "Dyson sphere around a star", "环绕恒星的戴森球"], out: ["พลังงานที่เก็บได้", "Energy collected", "收集的能量"], unit: " PW", per: 15, sky: ["#1a0a02", "#5a2a08"], parts: Array.from({ length: 3 }, (_, i) => {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2; return { icon: i === 2 ? "📡" : "🟨", name: i === 2 ? ["สถานีส่งลำแสงกลับโลก", "Beam relay to Earth", "回传地球的光束中继站"] : ["แผงรวมแสงวงที่ " + (i + 1), "Collector ring " + (i + 1), "集光环 " + (i + 1)], gain: ["เก็บพลังงานดาวฤกษ์เพิ่ม", "more starlight collected", "收集更多星光"], x: Math.round(80 + Math.cos(a) * 52), y: Math.round(45 + Math.sin(a) * 34) } as Part; }) },
  gas: { icon: "🪐", title: ["ฐานเก็บก๊าซที่ดาวพฤหัส", "Gas-harvesting base at Jupiter", "木星气体采集基地"], out: ["ก๊าซที่เก็บได้", "Gas stored", "储存气体"], unit: " kt", per: 24, sky: ["#1a0f06", "#6a3a14"], parts: [
    { icon: "⚓", name: ["แท่นยึดลอยฟ้า", "Floating anchor platform", "悬浮锚定平台"], gain: ["ฐานมั่นคง", "a stable base", "基地稳固"], x: 110, y: 62 },
    { icon: "🌪", name: ["ปากดูดก๊าซ", "Gas intake scoop", "气体进气口"], gain: ["ดูดก๊าซเข้ามา", "gas flows in", "气体流入"], x: 80, y: 40 },
    { icon: "🚀", name: ["แท่นยิงถังก๊าซกลับโลก", "Launcher home", "返航发射台"], gain: ["ส่งก๊าซกลับโลก", "gas shipped home", "气体运回地球"], x: 50, y: 50 },
  ] },
  mine: { icon: "☄", title: ["ฐานขุดแร่ในแถบดาวเคราะห์น้อย", "Mining base in the asteroid belt", "小行星带采矿基地"], out: ["แร่ที่ผลิตได้", "Ore produced", "矿石产量"], unit: " kt", per: 19, sky: ["#07090f", "#2a2a34"], parts: [
    { icon: "📍", name: ["สมอยึดดาวเคราะห์น้อย", "Asteroid anchors", "小行星锚固"], gain: ["ไม่ลอยหลุดไป", "it will not drift away", "不会飘走"], x: 110, y: 45 },
    { icon: "⛏", name: ["แท่นเจาะแร่", "Mining rig", "采矿钻机"], gain: ["เจาะแร่ได้", "ore comes out", "开始出矿"], x: 80, y: 45 },
    { icon: "🚀", name: ["เครื่องยิงแร่กลับโลก", "Mass driver", "质量加速器"], gain: ["ส่งแร่กลับโลก", "ore sent home", "矿石运回地球"], x: 50, y: 46 },
  ] },
};

// owner, 2026-10-15: these are the very first music questions a brand-new player (often a child) ever sees — eased down to
// plain, concrete facts a beginner can actually know or guess (names, loud/soft, families, counting), with the abstract
// theory (intervals, scale-degree math, key signatures, semitone counting) moved out to where a learner already studies it.
type Q = { q: L3; o: [L3, L3, L3]; why: L3 };   // the first option is always the right one; they are shuffled when asked
const BANK: Q[] = [
  { q: ["ไตรแอดหรือคอร์ดสามเสียงมีกี่โน้ต?", "How many notes does a triad have?", "三和弦有几个音？"], o: [["3", "3", "3"], ["4", "4", "4"], ["2", "2", "2"]], why: ["ไตรแอดมีสามโน้ต เช่น C-E-G", "A triad has three notes, such as C-E-G.", "三和弦有三个音，如 C-E-G。"] },
  { q: ["จังหวะ 4/4 หมายถึงอะไร?", "What does 4/4 time mean?", "4/4 拍表示什么？"], o: [["หนึ่งห้องมี 4 จังหวะ", "Four beats in a bar", "每小节 4 拍"], ["หนึ่งห้องมี 3 จังหวะ", "Three beats in a bar", "每小节 3 拍"], ["เล่นเร็วมาก", "Play very fast", "要弹得很快"]], why: ["ตัวเลขบนบอกว่าหนึ่งห้องมีกี่จังหวะ 4/4 คือ 4 จังหวะต่อห้อง", "The top number says how many beats are in each bar — 4/4 means four.", "上面的数字表示每小节有几拍——4/4 就是每小节 4 拍。"] },
  { q: ["ไวโอลินอยู่ในตระกูลเครื่องดนตรีอะไร?", "Which instrument family is the violin in?", "小提琴属于哪一类乐器？"], o: [["เครื่องสาย", "Strings", "弦乐器"], ["เครื่องเป่าลมไม้", "Woodwinds", "木管乐器"], ["เครื่องกระทบ", "Percussion", "打击乐器"]], why: ["ไวโอลิน วิโอลา เชลโล เป็นเครื่องสายที่สีด้วยคันชัก", "Violin, viola and cello are strings, played with a bow.", "小提琴、中提琴和大提琴都是弦乐器，用琴弓演奏。"] },
  { q: ["คำว่า 'ฟอร์เต้' (forte) แปลว่า?", "What does 'forte' mean?", "“forte”是什么意思？"], o: [["เล่นดัง", "Play loudly", "强，弹得响"], ["เล่นเบา", "Play softly", "弱，弹得轻"], ["เล่นช้าลง", "Slow down", "渐慢"]], why: ["ฟอร์เต้ (f) คือดัง เปียโน (p) คือเบา", "Forte (f) means loud; piano (p) means soft.", "forte (f) 是强，piano (p) 是弱。"] },
  { q: ["บรรทัดห้าเส้นมีกี่เส้น?", "How many lines does a staff have?", "五线谱有几条线？"], o: [["5", "5", "5"], ["4", "4", "4"], ["6", "6", "6"]], why: ["บรรทัดห้าเส้นมี 5 เส้น โน้ตเขียนบนเส้นหรือในช่อง", "A staff has 5 lines; notes sit on a line or in a space.", "五线谱有 5 条线，音符写在线上或间里。"] },
  { q: ["เปียโนมีกี่คีย์?", "How many keys does a piano have?", "钢琴有多少个琴键？"], o: [["88", "88", "88"], ["52", "52", "52"], ["100", "100", "100"]], why: ["เปียโนมาตรฐานมี 88 คีย์ ขาวและดำรวมกัน", "A standard piano has 88 keys, white and black together.", "标准钢琴共有 88 个琴键，黑白键加在一起。"] },
  { q: ["คีย์สีดำบนเปียโนเรียกอีกชื่อว่า?", "Piano keys come in which two colors?", "钢琴键有哪两种颜色？"], o: [["ขาวและดำ", "White and black", "白色和黑色"], ["แดงและน้ำเงิน", "Red and blue", "红色和蓝色"], ["เหลืองและเขียว", "Yellow and green", "黄色和绿色"]], why: ["เปียโนมีคีย์สีขาวและสีดำสลับกัน", "A piano has white and black keys side by side.", "钢琴的黑白键交替排列。"] },
  { q: ["เครื่องดนตรีที่เล่นโดยการเป่าคือ?", "Which of these is played by blowing air into it?", "下面哪种乐器要靠吹气演奏？"], o: [["ฟลุต", "Flute", "长笛"], ["กลอง", "Drum", "鼓"], ["กีตาร์", "Guitar", "吉他"]], why: ["ฟลุตเป็นเครื่องเป่าลม ส่วนกลองตีและกีตาร์ดีด", "A flute is a wind instrument; a drum is struck and a guitar is plucked.", "长笛靠吹气发声，鼓靠敲击，吉他靠弹拨。"] },
  { q: ["ใครแต่งเพลง 'Für Elise'?", "Who composed 'Für Elise'?", "《致爱丽丝》的作曲家是谁？"], o: [["เบโธเฟน", "Beethoven", "贝多芬"], ["โมสาร์ท", "Mozart", "莫扎特"], ["บาค", "Bach", "巴赫"]], why: ["Für Elise เป็นผลงานเปียโนเล็ก ๆ ของลุดวิก ฟาน เบโธเฟน", "Für Elise is a small piano piece by Ludwig van Beethoven.", "《致爱丽丝》是贝多芬写的钢琴小曲。"] },
  { q: ["เสียงที่สูงมาก ๆ เรียกว่าอะไร?", "A very high-pitched sound is called?", "音调很高的声音叫什么？"], o: [["เสียงสูง", "High pitch", "高音"], ["เสียงต่ำ", "Low pitch", "低音"], ["เสียงดัง", "Loud", "强音"]], why: ["เสียงสูงและเสียงต่ำคือระดับเสียง (pitch) ไม่ใช่ความดัง", "High and low describe pitch, not how loud a sound is.", "高和低是音高（pitch），和声音大小不是一回事。"] },
  { q: ["เมโทรนอมใช้ทำอะไร?", "What does a metronome help a musician do?", "节拍器能帮助演奏者做什么？"], o: [["รักษาจังหวะให้คงที่", "Keep a steady beat", "保持稳定的节拍"], ["ปรับเสียงให้เข้าคีย์", "Tune the instrument", "给乐器调音"], ["บันทึกเสียง", "Record the sound", "录制声音"]], why: ["เมโทรนอมตีจังหวะสม่ำเสมอให้ผู้เล่นตามได้ถูกต้อง", "A metronome ticks a steady beat for the player to follow.", "节拍器以稳定的速度打拍，帮助演奏者跟上节奏。"] },
];
const rngPick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const NAMES = ["Kiko", "Bolt", "Nova", "Zed"];
const careerNow = () => { try { return localStorage.getItem("tg_adv_career") || ""; } catch (e) { return ""; } };

type Ask = { q: string; opts: { label: string; ok: boolean }[]; why: string; tier: number };
function makeAsk(lang: string, used: Set<string>): Ask {
  // half the time ask what this learner has studied (choice questions only), otherwise from the bank.
  // owner, 2026-10-15: this is the very first thing a brand-new player answers, so it is pinned to the easiest
  // level regardless of this player's own ladder — a returning player's harder level belongs in the beacons later, not here.
  for(let attempt=0;attempt<12;attempt++) { try { const r = nextQuestion(lang as any, { level: 1 }); if (r && r.q && r.q.kind === "choice" && r.q.opts && r.q.opts.length >= 2 && !used.has(r.q.id + r.q.q)) { used.add(r.q.id + r.q.q); return { q: r.q.q, opts: r.q.opts.map(o => ({ label: o.label, ok: o.ok })), why: r.q.teach.why, tier: r.q.tier }; } } catch (e) {} }
  const pool = BANK.filter((_, i) => !used.has("b" + i)); const list = pool.length ? pool : BANK; const q = rngPick(list); used.add("b" + BANK.indexOf(q));
  const li = lang === "th" ? 0 : lang === "zh" ? 2 : xl(lang, 1);
  const pk = (a: L3) => (li === 1 ? xl(lang, a[1]) : a[li as number]);   // xl(lang, 1) above never translated anything: the English entry goes through the catalog for ja ko ru hi es fr ar de (en returns it unchanged), th / zh read their own entry as before
  return { q: pk(q.q), opts: shuffle(q.o.map((o, i) => ({ label: pk(o), ok: i === 0 }))), why: pk(q.why), tier: 1 };
}

export default function AdventureBuild({ P, lang, onWin, onExit, onRetry }: any) {
  const sc: Scn = SCENARIOS[P.kind] || SCENARIOS.ship, t = (a: string, b: string, c: string) => T3(lang, a, b, c), N = sc.parts.length;
  const G = useRef<any>(null);
  if (!G.current) G.current = { built: 0, phase: "ask" as "ask" | "teach" | "build", ask: null as any, picked: -1, bp: 0, miss: 0, right: 0, used: new Set<string>(), notes: [] as string[], t: 0, ended: false, won: false, bot: 0 };
  const S = G.current; if (!S.ask) S.ask = makeAsk(lang, S.used);
  // First tutorial question is immediate. Only construction time counts toward the next one.
  const [portrait, setPortrait] = useState(() => window.innerHeight > window.innerWidth * 1.05);
  useEffect(() => { const f = () => setPortrait(window.innerHeight > window.innerWidth * 1.05); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const [, setTick] = useState(0), [gear, setGear] = useState(false), pausedRef = useRef(false);
  const [high, setHigh] = useState(() => { try { return localStorage.getItem("tg_adv_gfx") === "high"; } catch (e) { return false; } });
  const [musicOn, setMusicOn] = useState(() => { try { return localStorage.getItem("tg_adv_music") !== "0"; } catch (e) { return true; } });
  const sfxRef = useRef<any>(null), musRef = useRef<any>(null);
  const career = careerNow(), speed = career === "ship" ? 0.6 : career === "eng" ? 0.8 : 1, BUILD_S = 3.4 * speed;
  useEffect(() => {
    try { enterFs(); } catch (e) {} const sfx = createAdvSfx(); sfxRef.current = sfx; sfx.setOn(musicOn); const mus = createAdvMusic(P.id); musRef.current = mus; if (mus) { mus.setOn(musicOn); mus.start(); mus.setIntensity && mus.setIntensity(1); }
    let last = performance.now(), elapsed=0;
    const id = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000); last = now; if (document.hidden || energyHold.current || pausedRef.current || S.ended) return;
      S.t += dt;
      if (S.phase === "build") { elapsed+=dt; S.bp += dt / BUILD_S * 100; if (S.bp >= 100) { S.bp = 0; S.built++; S.bot = (S.bot + 1) % NAMES.length; sfx.play("win");
          if (S.built >= N) { S.won = true; S.ended = true; const stars = S.miss === 0 ? 3 : S.miss === 1 ? 2 : 1; setTimeout(() => { try { const b = JSON.parse(localStorage.getItem("tg_adv_built") || "[]"); if (!b.includes(P.kind)) { b.push(P.kind); localStorage.setItem("tg_adv_built", JSON.stringify(b)); } } catch (e) {} onWin({ build: { kind: P.kind, parts: N, miss: S.miss, right: S.right, stars, notes: S.notes.length }, kills: 0, cry: 8 + 4 * stars, loot: {}, mode: "build" }); }, 2600); }
          }
        if(!S.ended && elapsed>=QUESTION_SECONDS) {
          elapsed=0; S.phase="ask"; S.ask=makeAsk(lang,S.used); S.picked=-1;
        }
      }
      setTick(x => (x + 1) % 1e6);
    }, 100);
    (window as any).__advBuild = { state: () => ({ built: S.built, N, phase: S.phase, miss: S.miss, right: S.right, notes: S.notes.length, won: S.won, ended: S.ended, kind: P.kind }), answerRight: () => { const i = S.ask.opts.findIndex((o: any) => o.ok); pick(i); }, answerWrong: () => { const i = S.ask.opts.findIndex((o: any) => !o.ok); pick(i); }, tick: (sec: number) => { for (let i = 0; i < Math.round(sec / 0.1); i++) { if (S.phase === "build") { elapsed+=0.1; S.bp += 0.1 / BUILD_S * 100; if (S.bp >= 100) { S.bp = 0; S.built++; if (S.built >= N) { S.won = true; S.ended = true; return; } } if (elapsed>=QUESTION_SECONDS) { elapsed=0; S.phase = "ask"; S.ask = makeAsk(lang, S.used); S.picked = -1; } } } } };
    return () => { clearInterval(id); if (mus) mus.stop(); sfx.close(); try { delete (window as any).__advBuild; } catch (e) {} };
  }, []);
  const play = (n: string) => sfxRef.current && sfxRef.current.play(n);
  const pick = (i: number) => {
    if (S.phase !== "ask" || S.ended) return; const o = S.ask.opts[i]; if (!o) return; S.picked = i; S.notes.push(S.ask.why);
    if (o.ok) { S.right++; S.phase = "build"; play("pickup"); } else { S.miss++; S.phase = "teach"; play("hurt"); }
    setTick(x => x + 1);
  };
  const again = () => { S.phase = "build"; S.picked = -1; setTick(x => x + 1); };   // after the lesson the crew builds the part anyway: no second question
  const openGear = () => { pausedRef.current = true; setGear(true); }, closeGear = () => { pausedRef.current = false; setGear(false); };
  const cur = Math.min(S.built, N - 1), part = sc.parts[cur], out = Math.round(S.built * sc.per * 10) / 10, pct = Math.round((S.built + (S.phase === "build" ? S.bp / 100 : 0)) / N * 100);
  const stars = S.miss === 0 ? 3 : S.miss === 1 ? 2 : 1;
  return (
    <div className={"adv-farm adv-build abf" + (portrait ? " rot" : "")} data-build={P.kind}><div className="abf-in">
      <div className="adv-top">
        <button className="adv-btn" onClick={() => onExit()} aria-label="map">←</button>
        <div className="adv-hud">
          <div className="adv-lv">{sc.icon} {T3(lang, sc.title[0], sc.title[1], sc.title[2])} · {t("ชิ้นส่วน ", "Parts ", "部件 ")}{S.built}/{N} · ✓ {S.right} · ✗ {S.miss}</div>
          <div className="adv-bar adv-hp"><i style={{ width: pct + "%" }} /><b>{T3(lang, sc.out[0], sc.out[1], sc.out[2])}: {out}{sc.unit} · {pct}%</b></div>
        </div>
        <GearButton onClick={openGear} />
      </div>
      <svg className="ab-view" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid meet" role="img" aria-label="build">
        <defs>
          <linearGradient id="abg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sc.sky[0]} /><stop offset="1" stopColor={sc.sky[1]} /></linearGradient>
          <radialGradient id="abn1" cx=".25" cy=".3" r=".6"><stop offset="0" stopColor="#7a4bff" stopOpacity=".38" /><stop offset="1" stopColor="#7a4bff" stopOpacity="0" /></radialGradient>
          <radialGradient id="abn2" cx=".8" cy=".7" r=".55"><stop offset="0" stopColor="#19e6ff" stopOpacity=".3" /><stop offset="1" stopColor="#19e6ff" stopOpacity="0" /></radialGradient>
          <linearGradient id="abm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2f6fb" /><stop offset=".5" stopColor="#aab4c2" /><stop offset="1" stopColor="#5b6573" /></linearGradient>
          <radialGradient id="abp" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#ffe9b8" /><stop offset=".6" stopColor="#c98a4a" /><stop offset="1" stopColor="#5a3418" /></radialGradient>
          <radialGradient id="abs" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fffbe0" /><stop offset=".4" stopColor="#ffd25a" /><stop offset="1" stopColor="#ff9a2a" stopOpacity="0" /></radialGradient>
          <filter id="abglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <linearGradient id="absol" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a63c8" /><stop offset=".5" stopColor="#1a2f78" /><stop offset="1" stopColor="#0d1a4a" /></linearGradient>
          <pattern id="abgrid" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M8 0H0V8" fill="none" stroke="#19e6ff" strokeOpacity=".07" strokeWidth=".3" /></pattern>
        </defs>
        <rect x="-40" y="-30" width="240" height="150" fill="url(#abg)" />
        <rect x="-40" y="-30" width="240" height="150" fill="url(#abn1)" /><rect x="-40" y="-30" width="240" height="150" fill="url(#abn2)" />
        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={((i * 37) % 200) - 20} cy={((i * 53) % 120) - 15} r={0.25 + (i % 4) * 0.12} fill="#fff" opacity={0.3 + (i % 5) * 0.12}><animate attributeName="opacity" values=".25;.9;.25" dur={(2 + (i % 5)) + "s"} repeatCount="indefinite" /></circle>)}
        <rect width="160" height="90" fill="url(#abgrid)" />
        {P.kind === "dyson" && <g><circle cx="80" cy="45" r="30" fill="url(#abs)" opacity=".8" /><circle cx="80" cy="45" r="9" fill="#fff6c8" filter="url(#abglow)" /><ellipse cx="80" cy="45" rx="52" ry="34" fill="none" stroke="#ffd25a" strokeOpacity=".35" strokeDasharray="2 3" /><ellipse cx="80" cy="45" rx="38" ry="24" fill="none" stroke="#19e6ff" strokeOpacity=".25" strokeDasharray="1 3" /></g>}
        {P.kind === "gas" && <g><circle cx="80" cy="110" r="78" fill="url(#abp)" /><path d="M6 80 Q80 66 154 80 M10 88 Q80 74 150 88 M14 74 Q80 62 146 74" stroke="#f6d8a0" strokeWidth="2.2" fill="none" opacity=".55" /><ellipse cx="80" cy="45" rx="70" ry="9" fill="none" stroke="#fff" strokeOpacity=".15" /></g>}
        {P.kind === "mine" && <g><path d="M40 52 Q46 20 80 16 Q120 18 128 50 Q124 78 82 80 Q44 80 40 52Z" fill="#454552" stroke="#9a9aae" strokeWidth=".6" /><path d="M48 40 Q64 22 92 24" stroke="#fff" strokeOpacity=".22" strokeWidth="1.6" fill="none" /><circle cx="66" cy="42" r="5.5" fill="#2c2c36" /><circle cx="98" cy="60" r="8" fill="#2c2c36" /><circle cx="88" cy="32" r="3" fill="#2c2c36" /><circle cx="110" cy="46" r="2" fill="#ffb347" opacity=".9" filter="url(#abglow)" /></g>}
        {P.kind === "ship" && <g><path d="M16 45 L42 28 L122 32 L146 45 L122 58 L42 62Z" fill="url(#abm)" fillOpacity={0.12 + 0.55 * S.built / N} stroke="#7fa6ff" strokeOpacity=".7" strokeWidth=".5" strokeDasharray={S.built >= N ? "" : "2 2"} /><path d="M42 28 L122 32" stroke="#fff" strokeOpacity={0.15 + 0.5 * S.built / N} strokeWidth=".8" /></g>}
        {sc.parts.map((p, i) => { const done = i < S.built, now = i === S.built && S.phase === "build", pr = now ? S.bp / 100 : 0, ang = P.kind === "dyson" ? Math.atan2(p.y - 45, p.x - 80) * 180 / Math.PI + 90 : 0, solar = P.kind === "dyson"; return (
          <g key={i} data-part={i} className={done ? "ab-done" : now ? "ab-now" : "ab-todo"} transform={`translate(${p.x} ${p.y})`}>
            {done && <ellipse rx="13" ry="13" fill="#5affbe" opacity=".14" filter="url(#abglow)" />}
            <g transform={`rotate(${ang})`} opacity={done ? 1 : now ? 0.55 + 0.45 * pr : 0.3}>
              <ellipse cx="1.5" cy="6.5" rx="9" ry="2" fill="#000" opacity=".35" />
              {solar ? (<g>
                <rect x="-8.5" y="-5" width="17" height="10" rx="1" fill="url(#abm)" stroke="#d6a93a" strokeWidth=".7" />
                <rect x="-7.2" y="-3.8" width="14.4" height="7.6" fill="url(#absol)" />
                {[-4.8, -2.4, 0, 2.4, 4.8].map(v => <line key={v} x1={v} y1="-3.8" x2={v} y2="3.8" stroke="#a8c8ff" strokeOpacity=".5" strokeWidth=".25" />)}
                {[-1.3, 1.3].map(v => <line key={v} x1="-7.2" y1={v} x2="7.2" y2={v} stroke="#a8c8ff" strokeOpacity=".5" strokeWidth=".25" />)}
                <path d="M-7 -3.6 L2 -3.6 L-1 -1 L-7 -1Z" fill="#fff" opacity=".18" />
              </g>) : (<g>
                <rect x="-8" y="-6.5" width="16" height="13" rx="2.2" fill="url(#abm)" stroke={done ? "#5affbe" : "#7fa6ff"} strokeOpacity=".8" strokeWidth=".6" />
                <rect x="-6.2" y="-4.7" width="12.4" height="9.4" rx="1.4" fill="rgba(12,20,42,.72)" />
                <path d="M-8 -6.5 L8 -6.5 L8 -5 L-8 -5Z" fill="#fff" opacity=".45" />
                {[[-6.8, -5.4], [6.8, -5.4], [-6.8, 5.4], [6.8, 5.4]].map(([rx, ry], k) => <circle key={k} cx={rx} cy={ry} r=".55" fill="#2a3242" />)}
                <circle cx="5.2" cy="-3.2" r=".7" fill={done ? "#5affbe" : now ? "#ffe07a" : "#ff6a4a"}><animate attributeName="opacity" values=".4;1;.4" dur="1.2s" repeatCount="indefinite" /></circle>
              </g>)}
            </g>
            {now && <circle r="10.5" fill="none" stroke="#ffe07a" strokeWidth="1.2" strokeDasharray={`${pr * 66} 70`} transform="rotate(-90)" filter="url(#abglow)" />}
            <text textAnchor="middle" y="2.4" fontSize={solar ? "5.5" : "6.5"} opacity={done ? 0.95 : now ? 0.95 : 0.55}>{p.icon}</text>
          </g>); })}
        {S.phase === "build" && <g transform={`translate(${part.x + 11} ${part.y - 9})`} className="ab-bot"><text fontSize="9">🤖</text><text fontSize="6" y="-1" x="2">✨</text></g>}
        {S.phase === "build" && <line x1={part.x + 10} y1={part.y - 7} x2={part.x} y2={part.y} stroke="#ffe07a" strokeWidth=".8" strokeOpacity=".85" filter="url(#abglow)"><animate attributeName="stroke-opacity" values=".3;1;.3" dur=".5s" repeatCount="indefinite" /></line>}
      </svg>
      <div className="ab-crew">{NAMES.map((n, i) => (<span key={n} className={"ab-r" + (S.phase === "build" && i === S.bot ? " on" : "")}>🤖 {n}</span>))}<span className="ab-say">{S.phase === "build" ? t(NAMES[S.bot] + " กำลังประกอบ: ", NAMES[S.bot] + " is building: ", NAMES[S.bot] + " 正在组装：") + T3(lang, part.name[0], part.name[1], part.name[2]) : t("ลูกเรือหุ่นยนต์รอคำตอบของคุณ เพื่อเริ่มประกอบ: ", "The robot crew needs your answer before they can build: ", "机器人团队等你回答后才能开工：") + T3(lang, part.name[0], part.name[1], part.name[2])}</span></div>
      {S.phase === "build" && <div className="af-bar ab-prog"><i style={{ width: S.bp + "%" }} /></div>}
      {(S.phase === "ask" || S.phase === "teach") && !S.won && (
        <div className="ab-q" data-ask="1">
          <div className="ab-qh">🎵 {t("คำถามดนตรี", "MUSIC QUESTION", "音乐问题")} · {t("ชิ้นส่วนที่ ", "part ", "第 ")}{S.built + 1}{lang === "zh" ? " 个部件" : xl(lang, "")}</div>
          <div className="ab-qq">{S.ask.q}</div>
          <div className="ab-opts">{S.ask.opts.map((o: any, i: number) => (<button key={i} data-opt={i} className={"adv-qopt" + (S.phase === "teach" ? (o.ok ? " ok" : S.picked === i ? " no" : "") : "")} disabled={S.phase === "teach"} onClick={() => pick(i)}>{o.label}</button>))}</div>
          {S.phase === "teach" && <div className="adv-qres bad" data-teach="1"><b>{t("ยังไม่ใช่ — มาเรียนรู้กัน", "Not quite — let us learn it", "不对——我们来学一学")}</b><br />{S.ask.why}<br /><button className="adv-qgo" data-again="1" onClick={again}>{t("ต่อ — เริ่มประกอบ", "Continue — start building", "继续——开始组装")}</button></div>}
        </div>)}
      {S.phase === "build" && S.notes.length > 0 && <div className="af-fact">💡 {S.notes[S.notes.length - 1]}</div>}
      {S.ended && S.won && (<div className="adv-clear" role="status"><b>{sc.icon} {t("ก่อสร้างเสร็จสมบูรณ์!", "Construction complete!", "建造完成！")}</b>
        <span>{T3(lang, sc.out[0], sc.out[1], sc.out[2])}: {out}{sc.unit} · {"★".repeat(stars)}</span>
        <small>{t("สมุดบันทึกดนตรี: เรียนรู้แล้ว ", "Music notebook: learned ", "音乐笔记：已学 ")}{S.notes.length}{t(" ข้อ", " facts", " 条")}</small></div>)}
      {gear && <SettingsPopup lang={lang} high={high} onGfx={() => { const n = !high; setHigh(n); try { localStorage.setItem("tg_adv_gfx", n ? "high" : "standard"); } catch (e) {} }} musicOn={musicOn} onMusic={() => setMusicOn(m => { const n = !m; try { localStorage.setItem("tg_adv_music", n ? "1" : "0"); } catch (e) {} if (musRef.current && musRef.current.setOn) musRef.current.setOn(n); if (sfxRef.current) sfxRef.current.setOn(n); return n; })} online={false} onResume={closeGear} onExit={() => { pausedRef.current = false; onExit(); }} />}
    </div></div>
  );
}
