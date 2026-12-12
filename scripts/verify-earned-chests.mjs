/* verify-earned-chests.mjs — the two chests stop rolling dice (owner decision 2 of 2026-12-11).

   The daily gift chest pays a FIXED, EARNED tier (earned-chest.ts): the 7-day base x1 for a finished session, x1.5 when the
   day's best result is 80 %+, x2 at 90 %+, never more; the wheel is an honest gauge of those tiers and the pop-up shows the
   earned tier and what the next one needs BEFORE anything is paid. Play Along's end-of-run chest is paid on the FIRST
   three-star finish of a song, once ever (play-along-judge songChestDue / SONG_CHEST, on the best-stars record).

   Part 1, no browser: the REAL earned-chest.ts, play-along-judge.ts and play-along-progress.ts through esbuild (jsdom for
   localStorage), with Math.random made to throw while the rules run, and the REAL cloud-sync.ts with two simulated devices
   (scripts/cloud-sync-harness.mjs) for "a merge of two devices cannot pay it twice".
   Part 2, Chromium on dist/ (run `npm run build` first; it serves dist/ itself and answers every Supabase call with [] so
   nothing is written anywhere): the daily chest on the profile page as a fresh guest whose day is seeded (no test switch:
   only the data a finished session writes), before and after opening, in English and Thai, at 412x915, screenshots in
   node_modules/.cache/earned-chests/; then Play Along played by the bots' harness (it needs the app's test hook to press
   notes, as scripts/verify-playalong-bots.mjs does): a two-star finish pays no chest, the first three-star finish pays it
   and shows it on the result screen, the next three-star finish does not, and a second device whose stars came from the
   merge does not pay it again.

     node scripts/verify-earned-chests.mjs                    everything
     SKIP_BROWSER=1 node scripts/verify-earned-chests.mjs     part 1 only
     ONLY=daily,pa node scripts/verify-earned-chests.mjs      browser sections: daily, pa
   Exit 1 on any failure, and also when part 2 was asked for but Chromium / dist/ is missing ("this check did NOT run"). */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { JSDOM } from "/tmp/node_modules/jsdom/lib/api.js";
import { makeClock, makeServer, makeDevice } from "./cloud-sync-harness.mjs";

let pass = 0, fail = 0;
const ok = (cond, label, detail = "") => { if (cond) { pass++; console.log(`PASS  ${label}`); } else { fail++; console.log(`FAIL  ${label}${detail ? " — " + detail : ""}`); } };

/* ───────────────────────── part 1: the rules, no browser ───────────────────────── */
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://tigaalpha.github.io/" });
global.window = dom.window; global.document = dom.window.document; global.localStorage = dom.window.localStorage; global.CustomEvent = dom.window.CustomEvent;
const OUTM = "node_modules/.tmp-earned-chests";
fs.rmSync(OUTM, { recursive: true, force: true }); fs.mkdirSync(OUTM, { recursive: true });
execSync(`npx esbuild earned-chest.ts --bundle --format=esm --outfile=${OUTM}/earned-chest.mjs --log-level=silent`, { stdio: "inherit" });
execSync(`npx esbuild play-along-judge.ts --bundle --format=esm --outfile=${OUTM}/play-along-judge.mjs --log-level=silent`, { stdio: "inherit" });
execSync(`npx esbuild play-along-progress.ts --bundle --format=esm --outfile=${OUTM}/play-along-progress.mjs --log-level=silent --define:import.meta.env={}`, { stdio: "inherit" });
const EC = await import(pathToFileURL(`${OUTM}/earned-chest.mjs`).href);
const JD = await import(pathToFileURL(`${OUTM}/play-along-judge.mjs`).href);
const PG = await import(pathToFileURL(`${OUTM}/play-along-progress.mjs`).href);
const { chestTier, chestBestOfDay, dailyChest, chestCycleDay, chestWheelAngle, CHEST_TIERS, CHEST_WEDGE_DEG, CHEST_MAX_MULT, OLD_CHEST_EV_MULT, chestAvgMult } = EC;
const { SONG_CHEST, songChestDue } = JD;

/* no dice: every rule runs with Math.random replaced by a function that throws */
const realRandom = Math.random;
const noDice = (f) => { Math.random = () => { throw new Error("Math.random was called by a reward rule"); }; try { return f(); } finally { Math.random = realRandom; } };

// 1. the tiers at their thresholds
{
  const at = (b) => noDice(() => chestTier(b));
  ok(at(79).mult === 1 && at(80).mult === 1.5 && at(89).mult === 1.5 && at(90).mult === 2 && at(100).mult === 2, "daily tiers: 79% x1 · 80% x1.5 · 89% x1.5 · 90% x2 · 100% x2",
     [79, 80, 89, 90, 100].map(b => b + ":" + at(b).mult).join(" "));
  ok(at(0).mult === 1 && at(null).mult === 1 && at(undefined).mult === 1 && at("").mult === 1 && at(NaN).mult === 1 && at("abc").mult === 1, "no number for the day (null, empty, NaN, text) is x1, never a guess");
  ok(JSON.stringify(at(79).next) === JSON.stringify({ need: 80, mult: 1.5 }) && JSON.stringify(at(84).next) === JSON.stringify({ need: 90, mult: 2 }) && at(90).next === null,
     "the next tier is named: under 80% → 80% for x1.5, 80-89% → 90% for x2, at 90% none");
  ok(CHEST_TIERS.length === 3 && CHEST_TIERS.map(t => t.mult).join() === "1,1.5,2" && CHEST_TIERS.map(t => t.need).join() === "0,80,90", "exactly three tiers, lowest first: x1 / x1.5 at 80 / x2 at 90");
}
// 2. never above x2, whatever the input
{
  let worst = 0, worstCoins = 0, worstExp = 0;
  noDice(() => {
    for (let b = -50; b <= 250; b += 0.5) for (const s of [0, 1, 2, 3, 6, 7, 8, 13, 14, 15, 99, 1000, -4, NaN, "7"]) {
      const c = dailyChest({ streak: s, best: b });
      worst = Math.max(worst, c.mult); worstCoins = Math.max(worstCoins, c.coins); worstExp = Math.max(worstExp, c.exp);
    }
  });
  ok(worst === 2 && CHEST_MAX_MULT === 2, "never above x2 (best from -50% to 250%, streaks 0..1000)", "largest multiplier " + worst);
  ok(worstCoins === 20 * 7 * 2 && worstExp === 15 * 7 * 2, "the largest chest there is: day 7 at x2 = 280 coins, 210 EXP", worstCoins + " / " + worstExp);
}
// 3. the 7-day base is unchanged and the amounts are exact
{
  ok([1, 2, 3, 4, 5, 6, 7, 8, 14, 15].map(chestCycleDay).join() === "1,2,3,4,5,6,7,1,7,1", "7-day cycle: day 8 starts again at 1");
  const c = noDice(() => dailyChest({ streak: 3, best: 84 }));
  ok(c.day === 3 && c.coins === 90 && c.exp === 68 && c.tier === 1, "day 3 with a best of 84%: 20x3x1.5 = 90 coins, 15x3x1.5 = 67.5 → 68 EXP", JSON.stringify(c));
  const d = noDice(() => dailyChest({ streak: 1, best: null }));
  ok(d.coins === 20 && d.exp === 15 && d.mult === 1, "day 1 with no number: the base, 20 coins and 15 EXP");
}
// 4. the same day's play always gives the same chest
{
  const inputs = [{ streak: 1, best: 0 }, { streak: 3, best: 84 }, { streak: 7, best: 95 }, { streak: 9, best: null }, { streak: 2, best: 79.6 }];
  let same = true;
  noDice(() => { for (const inp of inputs) { const a = JSON.stringify(dailyChest(inp)); for (let i = 0; i < 500; i++) if (JSON.stringify(dailyChest(inp)) !== a) same = false; } });
  ok(same, "the same streak and the same best give the same chest, 500 times over, with Math.random forbidden");
}
// 5. today's best is read from what logPractice wrote, and only today's
{
  const log = { "2026-12-12": { n: 3, accSum: 230 }, _recent: [{ d: "2026-12-11", acc: 99 }, { d: "2026-12-12", acc: 70 }, { d: "2026-12-12", acc: 88 }, { d: "2026-12-12", acc: 72 }] };
  ok(chestBestOfDay(log, "2026-12-12") === 88, "the day's best: the highest finished session of that day (88), not yesterday's 99");
  ok(chestBestOfDay(log, "2026-12-13") === null && chestBestOfDay({}, "2026-12-12") === null && chestBestOfDay(null, "2026-12-12") === null, "a day without a session has no best");
  ok(chestBestOfDay({ _recent: [{ d: "2026-12-12", acc: 140 }, { d: "2026-12-12", acc: "x" }] }, "2026-12-12") === 100, "an out-of-range number is clamped, a broken one ignored");
}
// 6. the wheel is a gauge: the pointer lands on the earned wedge, moves forward, never a full turn, never past an unearned wedge
{
  const centreUnderPointer = (t) => { const a = ((-chestWheelAngle(t)) % 360 + 360) % 360; return Math.floor(a / CHEST_WEDGE_DEG) === t; };
  ok([0, 1, 2].every(centreUnderPointer), "each tier's angle puts that tier's wedge under the pointer");
  const a0 = chestWheelAngle(0), a1 = chestWheelAngle(1), a2 = chestWheelAngle(2);
  ok(a0 > a1 && a1 > a2 && Math.abs(a2 - a0) < 360, "opening moves the pointer forward from x1 and less than one turn (no spin)", `${a0}° → ${a1}° → ${a2}°`);
  // the pointer at the top sweeps the ring angles from -a0 to -at: everything it passes belongs to a tier <= the earned one
  let clean = true;
  for (const t of [0, 1, 2]) for (let x = -a0; x <= -chestWheelAngle(t); x += 1) if (Math.floor(x / CHEST_WEDGE_DEG) > t) clean = false;
  ok(clean, "the pointer never passes a wedge above the earned tier (no near miss)");
}
// 7. the economy guard's arithmetic
{
  ok(Math.abs(OLD_CHEST_EV_MULT - 1.604) < 1e-9, "the old chest's expected multiplier: 0.05x5 + 0.17x2 + 0.78x1.3 = 1.604");
  ok(chestAvgMult(0, 0) === 1 && chestAvgMult(1, 0) === 1.5 && chestAvgMult(1, 1) === 2 && Math.abs(chestAvgMult(0.6, 0.3) - 1.45) < 1e-9,
     "the new average: 1 + 0.5·(share of days at 80%+) + 0.5·(share at 90%+)");
  ok(chestAvgMult(1, 0.2) <= OLD_CHEST_EV_MULT && chestAvgMult(1, 0.21) > OLD_CHEST_EV_MULT, "break-even: best 80%+ every day and 90%+ on more than about 1 day in 5 pays more than the old average");
}
// 8. Play Along: the first three-star finish of a song pays, once, never on two stars
{
  ok(SONG_CHEST.coins === 8 && SONG_CHEST.exp === 75, "the end chest's contents are fixed: 8 coins + 75 EXP (the old average was 8.2 + 81)");
  localStorage.clear();
  const run = (id, stars, acc) => { const rec = PG.recordSongResult(id, stars, acc); return noDice(() => songChestDue({ stars, prevStars: rec.prevStars })); };
  const r1 = run("velvet", 2, 85), r2 = run("velvet", 3, 92), r3 = run("velvet", 3, 97), r4 = run("velvet", 2, 80), r5 = run("velvet", 3, 99);
  ok(!r1 && r2 && !r3 && !r4 && !r5, "real recordSongResult: 2 stars no chest · first 3 stars the chest · 3 stars again none · later runs none", [r1, r2, r3, r4, r5].join(" "));
  ok(run("late", 3, 100) === true && run("late", 3, 100) === false, "a song played to three stars at the first try pays once");
  ok(run("twinkle", 1, 55) === false && run("twinkle", 0, 10) === false, "one star or none never pays it");
  let same = true; for (let i = 0; i < 200; i++) if (songChestDue({ stars: 3, prevStars: 2 }) !== true || songChestDue({ stars: 3, prevStars: 3 }) !== false) same = false;
  ok(same, "the same run always gives the same answer");
}
// 9. a merge of two devices cannot pay it twice (the REAL cloud-sync.ts, two simulated devices)
{
  const clock = makeClock(), server = makeServer(clock, { maxBytes: 450000 });
  const A = await makeDevice("A", server, clock), B = await makeDevice("B", server, clock);
  const signIn = async (d) => { d.signIn("u1"); for (let i = 0; i < 30; i++) await new Promise(r => setImmediate(r)); await d.sync(); };
  await signIn(A); await signIn(B);
  const onDevice = (d, f) => { const keep = global.localStorage; global.localStorage = d.ls; try { return f(); } finally { global.localStorage = keep; } };
  const play = (d, id, stars, acc) => onDevice(d, () => { const rec = PG.recordSongResult(id, stars, acc); return songChestDue({ stars, prevStars: rec.prevStars }); });
  // B played the song to two stars, A then reaches three stars first and pays
  const b1 = play(B, "song9", 2, 80); await B.sync();
  const a1 = play(A, "song9", 3, 95); await A.sync();
  await B.sync();
  const b2 = play(B, "song9", 3, 96);
  ok(!b1 && a1 && !b2 && B.get("tg_stars_song9") === "3", "device A pays the first three stars; device B, after the merge, does not pay them again", `B before ${b1} · A ${a1} · B after merge ${b2} · B stores ${B.get("tg_stars_song9")}`);
  // a newer, lower write on one device cannot un-record the payment on merge (packmax, not last-write-wins)
  onDevice(B, () => localStorage.setItem("tg_stars_song9", "2")); clock.tick(5000);
  await B.sync(); await A.sync(); await B.sync();
  const a2 = play(A, "song9", 3, 99), b3 = play(B, "song9", 3, 99);
  ok(A.get("tg_stars_song9") === "3" && B.get("tg_stars_song9") === "3" && !a2 && !b3, "a later lower write on one device does not un-record it: both keep 3 stars, neither pays again",
     `A ${A.get("tg_stars_song9")} · B ${B.get("tg_stars_song9")} · paid ${a2} / ${b3}`);
  // the daily chest's input survives a merge the same way: the day's best is the larger of the two devices
  const day = "2026-11-05";
  A.set("tg_practice_log", { [day]: { n: 1, accSum: 84 }, _recent: [{ d: day, acc: 84 }] });
  B.set("tg_practice_log", { [day]: { n: 1, accSum: 91 }, _recent: [{ d: day, acc: 91 }] });
  await A.sync(); await B.sync(); await A.sync();
  ok(chestBestOfDay(A.json("tg_practice_log"), day) === 91 && chestBestOfDay(B.json("tg_practice_log"), day) === 91, "after a merge both devices read the same best for the day (91%), so they show the same chest");
}

/* ───────────────────────── part 2: the real app in Chromium ───────────────────────── */
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
if (process.env.SKIP_BROWSER === "1") {
  console.log(`\n${pass} PASS, ${fail} FAIL (part 1 only: SKIP_BROWSER=1, the browser checks did NOT run)`);
  process.exit(fail ? 1 : 0);
}
let pwm;
try { pwm = await import("playwright"); } catch (e) {
  try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); }
  catch (e2) { console.log(`\n${pass} PASS, ${fail} FAIL — Playwright is missing: the browser part of this check did NOT run`); process.exit(1); }
}
const pw = pwm.chromium ? pwm : pwm.default;
const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const ROOT = path.resolve(process.env.DIST || "dist");
if (!fs.existsSync(path.join(ROOT, "index.html"))) { console.log(`\n${pass} PASS, ${fail} FAIL — ${ROOT}/index.html is missing (npm run build): the browser part did NOT run`); process.exit(1); }
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".mp3": "audio/mpeg" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  let fp = path.join(ROOT, u === "/" ? "/index.html" : u);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { res.writeHead(404); return res.end("nf"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" });
  res.end(fs.readFileSync(fp));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const SHOTS = path.resolve("node_modules/.cache/earned-chests");
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await pw.chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: ["--autoplay-policy=no-user-gesture-required"] });

async function newPage({ lang = "en", ls = {}, page = "profile" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const usage = [];
  await ctx.route(/supabase\.co/, async r => {
    const req = r.request();
    if (req.method() === "POST" && req.url().includes("/rest/v1/usage_events")) { try { const b = JSON.parse(req.postData() || "{}"); (Array.isArray(b) ? b : [b]).forEach(x => usage.push(x)); } catch (e) {} }
    r.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
  await ctx.addInitScript(({ lang, ls, page }) => {
    if (sessionStorage.getItem("__seeded")) return;   // seed once; a reload keeps what the app wrote
    sessionStorage.setItem("__seeded", "1");
    if (page) sessionStorage.setItem("tiga_page", page);
    localStorage.setItem("tg_lang", lang);
    for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v);
  }, { lang, ls, page });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message.slice(0, 200)));
  await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2600);
  return { ctx, p, errs, usage };
}
/* the app's day (shared-infra dayKey: the UTC calendar day, DAY_TZ_OFFSET_MIN = 0) */
const dayOf = (ms) => { const d = new Date(ms); const z = new Date(d.getTime() + d.getTimezoneOffset() * 60000); return z.getFullYear() + "-" + String(z.getMonth() + 1).padStart(2, "0") + "-" + String(z.getDate()).padStart(2, "0"); };
const TODAY = dayOf(Date.now()), YESTERDAY = dayOf(Date.now() - 86400000);
/* what a finished session leaves behind (logPractice → tg_practice_log + tg_streak.last), on chest-streak day 3 */
const daySeed = (best, lang) => ({
  tg_guest_profile: JSON.stringify({ name: "Ploy", lang, age: "kid", level: "beginner", exp: 400 }),
  tg_streak: JSON.stringify({ count: 3, last: TODAY, freezes: 0 }),
  tg_practice_log: JSON.stringify(best == null ? { [TODAY]: { n: 0, accSum: 0, exp: 20 } } : { [TODAY]: { n: 1, accSum: best }, _recent: [{ d: YESTERDAY, acc: 100 }, { d: TODAY, acc: best }] }),
  tg_chest_date: YESTERDAY, tg_chest_streak: "2", tg_coins: "100",
  tg_charModelSet: "1",   // the one-time "choose your chassis" sheet was answered on an earlier visit (a first visit to the profile opens it over everything)
});
const coinsOf = (p) => p.evaluate(() => +(localStorage.getItem("tg_coins") || 0));
const textOf = (p, sel) => p.$eval(sel, e => e.innerText.replace(/\s+/g, " ").trim()).catch(() => "");

if (want("daily")) {
  // the chest on the profile page for each tier, English then Thai; the same seed twice must give the same chest
  const cases = [
    { lang: "en", best: 84, coins: 90, exp: 68, earned: /Your best today: 84% → ×1\.5/, next: /Get 90% today → ×2/, tier: "1" },
    { lang: "th", best: 84, coins: 90, exp: 68, earned: /คะแนนดีที่สุดวันนี้ 84% → ได้ ×1\.5/, next: /ทำได้ 90% วันนี้ → ได้ ×2/, tier: "1" },
    { lang: "en", best: 79, coins: 60, exp: 45, earned: /Your best today: 79% → ×1(?!\.)/, next: /Get 80% today → ×1\.5/, tier: "0" },
    { lang: "en", best: 95, coins: 120, exp: 90, earned: /Your best today: 95% → ×2/, next: /You reached the top level today/, tier: "2" },
    { lang: "en", best: null, coins: 60, exp: 45, earned: /You finished a session today → ×1/, next: /Get 80% today → ×1\.5/, tier: "0" },
    { lang: "en", best: 84, coins: 90, exp: 68, earned: /Your best today: 84% → ×1\.5/, next: /Get 90% today → ×2/, tier: "1", again: true },
  ];
  for (const c of cases) {
    const tag = `${c.lang}-${c.best == null ? "none" : c.best}${c.again ? "-again" : ""}`;
    const s = await newPage({ lang: c.lang, ls: daySeed(c.best, c.lang) });
    const btn = await s.p.$(".dh-chest.chestpulse");
    if (!btn) { ok(false, `daily ${tag}: the chest button is there after a finished session`, "no .dh-chest.chestpulse on the profile page"); await s.ctx.close(); continue; }
    const c0 = await coinsOf(s.p);
    await btn.click({ force: true }); await s.p.waitForTimeout(700);   // the gift button wiggles on purpose: Playwright never calls it "stable"
    const pre = await textOf(s.p, '.chestcard[data-chest="preview"]');
    const preTier = await s.p.$eval(".chestcard", e => e.getAttribute("data-tier")).catch(() => "");
    const stored0 = await s.p.evaluate(() => [localStorage.getItem("tg_chest_date"), localStorage.getItem("tg_coins")]);
    const wedges = await s.p.$$eval(".chestcard .cw-seg", els => els.map(e => e.innerText.replace(/\s+/g, "")));
    if (!c.again && (c.best === 84 || c.best === 95)) await s.p.screenshot({ path: `${SHOTS}/daily-${tag}-before.png` });
    ok(c.earned.test(pre) && c.next.test(pre) && pre.includes(`+${c.coins}`) && preTier === c.tier,
       `daily ${tag}: before opening it says the earned tier, the amount and what the next tier needs`, pre.slice(0, 220));
    ok(stored0[0] === YESTERDAY && +stored0[1] === c0 && c0 === 100, `daily ${tag}: looking pays nothing and claims nothing`, JSON.stringify(stored0));
    ok(wedges.length === 3 && /^×1🪙60$/.test(wedges[0]) && /^×1\.5🪙90$/.test(wedges[1]) && /^×2🪙120$/.test(wedges[2]), `daily ${tag}: the wheel's three wedges are the tiers with today's true amounts`, wedges.join(" | "));
    ok(!/jackpot|lucky|luck|แจ็คพอต|โชค|大奖|运气|big win/i.test(pre), `daily ${tag}: no luck or jackpot wording`);
    // open it: the pointer travels to the earned wedge, the payment is exactly the amount shown
    const angles = [];
    await s.p.click('[data-chest-open="1"]');
    for (let i = 0; i < 6; i++) { await s.p.waitForTimeout(300); angles.push(await s.p.$eval(".chestwheel-ring", e => { const m = new DOMMatrix(getComputedStyle(e).transform); return Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI); }).catch(() => null)); }
    await s.p.waitForSelector('.chestcard[data-chest="open"]', { timeout: 6000 }).catch(() => {});
    await s.p.waitForTimeout(500);
    const post = await textOf(s.p, '.chestcard[data-chest="open"]');
    const c1 = await coinsOf(s.p);
    const stored1 = await s.p.evaluate(() => [localStorage.getItem("tg_chest_date"), localStorage.getItem("tg_chest_streak")]);
    if (!c.again && (c.best === 84 || c.best === 95)) await s.p.screenshot({ path: `${SHOTS}/daily-${tag}-after.png` });
    ok(c1 - c0 === c.coins && post.includes(`+${c.coins}`) && post.includes(`+${c.exp} EXP`) && c.earned.test(post), `daily ${tag}: opening pays exactly the amount shown (+${c.coins} coins, +${c.exp} EXP)`, `coins ${c0} → ${c1} · "${post.slice(0, 160)}"`);
    ok(stored1[0] === TODAY && stored1[1] === "3", `daily ${tag}: the claim is written for today (chest streak 3)`, JSON.stringify(stored1));
    const target = -(+c.tier * 120 + 60), seen = angles.filter(a => a != null);
    const finalA = seen[seen.length - 1];
    const norm = (a) => ((a % 360) + 360) % 360;
    ok(finalA != null && Math.abs(norm(finalA) - norm(target)) <= 2, `daily ${tag}: the pointer stopped on the earned wedge`, `angles ${seen.join(", ")} · wanted ${target}`);
    // reopening the same day: nothing more (the button is gone)
    await s.p.click(".chestcard .songbtn.go").catch(() => {}); await s.p.waitForTimeout(400);
    ok(!(await s.p.$(".dh-chest.chestpulse")), `daily ${tag}: once opened, no second chest today`);
    ok(s.errs.length === 0, `daily ${tag}: no page errors`, s.errs.join(" / "));
    if (c.again) {
      const first = cases.find(x => x.lang === c.lang && x.best === c.best && !x.again);
      ok(!!first && c1 - c0 === first.coins, "daily: the same day's play on a fresh device gives the same chest");
    }
    await s.ctx.close();
  }
  // no chest without a finished session today: the button is locked and nothing can be opened
  {
    const seed = daySeed(95, "en"); seed.tg_streak = JSON.stringify({ count: 3, last: YESTERDAY, freezes: 0 });
    const s = await newPage({ lang: "en", ls: seed });
    const open = await s.p.$(".dh-chest.chestpulse"), locked = await textOf(s.p, ".dh-chest.done");
    ok(!open && /Practice to open/.test(locked), "daily: no finished session today → no chest to open (locked: 'Practice to open')", `open ${!!open} · "${locked}"`);
    ok(!(await s.p.$(".chestcard")) && (await coinsOf(s.p)) === 100, "daily: … and nothing was paid");
    await s.ctx.close();
  }
}

/* Play Along, driven like scripts/verify-playalong-bots.mjs (its test hook presses the notes) */
async function paSession(extraLS = {}, lang = "en") {
  const ls = {
    tg_guest_profile: JSON.stringify({ name: "Tester", lang, age: "adult", level: "beginner", exp: 5000 }),
    tg_orient_hint_seen: "1", tg_3d_tier: "0", tg_edu_seen: '{"firstCoins":1,"chest":1,"pet":1,"shop":1,"rich":1,"shopIntro":1}',
    tg_pa_testhook: "1", tg_guest_unlimited: "1", tg_pa_intro: "1", tg_pa_kind: "0", tg_pa_metro: "0", ...extraLS,
  };
  const s = await newPage({ lang, ls, page: "studio" });
  await s.p.evaluate(() => { try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {} });
  for (let i = 0; i < 3; i++) { const x = await s.p.$(".atpopup button"); if (!x) break; await x.click().catch(() => {}); await s.p.waitForTimeout(400); }
  return s;
}
async function openSong(p, name) {
  await (await p.$$(".songcard"))[0].click(); await p.waitForTimeout(1200);
  const want = name.toLowerCase();
  for (let round = 0; round < 40; round++) {
    for (const c of await p.$$(".songgrid .songcard")) { const nm = await c.$(".songcard-nm"); if (nm && ((await nm.textContent()) || "").trim().toLowerCase() === want) { await c.click(); await p.waitForTimeout(900); return true; } }
    const more = await p.$(".songmore"); if (!more) break; await more.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(120);
  }
  return false;
}
async function bot(p, { skipShare = 0 } = {}) {
  await p.evaluate(({ skipShare }) => {
    const T = window.__paTest;
    if (window.__botStop) window.__botStop();
    const notes0 = T.notes().filter(n => !n.skip);
    // leave out a block of notes in the middle (a run that lands on two stars), none for a clean run
    const k = Math.round(notes0.length * skipShare), from = Math.floor((notes0.length - k) / 2);
    const skipT = new Set(notes0.slice(from, from + k).map(n => n.t + ":" + n.note));
    const last = {};
    let raf;
    const tick = () => {
      const now = T.now();
      if (now != null) {
        const notes = T.notes();
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i];
          if (n.skip || n.hit || n.missed || skipT.has(n.t + ":" + n.note)) continue;
          const due = n.t + T.lead, rt = performance.now();
          if (now >= due && now < due + 0.12 && !(last[i] != null && rt - last[i] < 300)) { last[i] = rt; T.press(n.note); }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.__botStop = () => cancelAnimationFrame(raf);
  }, { skipShare });
}
async function playRun(s, { first = false, skipShare = 0 } = {}) {
  if (first) await s.p.click(".songready .songbtn.go"); else await s.p.click(".pl-again");
  await s.p.waitForTimeout(300);
  await bot(s.p, { skipShare });
  await s.p.waitForSelector(".pl-result", { timeout: 90000 }); await s.p.waitForTimeout(1500);
  await s.p.evaluate(() => window.__botStop && window.__botStop());
  return { stars: await s.p.$$eval(".pl-bigstars span.on", x => x.length), tags: await textOf(s.p, ".pl-res-tags"), chest: await textOf(s.p, "[data-pa-chest]") };
}
if (want("pa")) {
  const SONG = "Velvet Glow";
  const s = await paSession();
  const found = await openSong(s.p, SONG);
  const id = found ? await s.p.evaluate(() => window.__paTest.meta()) : "";
  if (!found || !id) ok(false, "pa: the song opens", SONG + " not found");
  else {
    const r1 = await playRun(s, { first: true, skipShare: 0.16 });
    const r2 = await playRun(s);
    await s.p.screenshot({ path: `${SHOTS}/pa-first-three-stars-en.png` });
    const r3 = await playRun(s);
    const rows = () => s.usage.filter(r => r.kind === "pa" && String(r.item_id || "").startsWith("chest:")).map(r => r.item_id);
    await s.p.waitForTimeout(600);
    ok(r1.stars === 2 && !r1.chest, "pa: a two-star finish pays no chest", `stars ${r1.stars} · "${r1.tags}"`);
    ok(r2.stars === 3 && /First 3 stars on this song \+8 🪙 \+75 EXP/.test(r2.chest), "pa: the first three-star finish pays the chest and says so on the result screen", `stars ${r2.stars} · "${r2.chest}"`);
    ok(r3.stars === 3 && !r3.chest, "pa: the next three-star finish of the same song pays nothing more", `stars ${r3.stars} · "${r3.tags}"`);
    ok(rows().length === 1 && rows()[0] === "chest:" + id, "pa: exactly one chest was paid (one usage row, written with the payment)", rows().join(" | ") || "none");
    const inSong = await s.p.evaluate(() => !!document.querySelector(".practiceov .practiceov-box") && /Mystery Chest/.test(document.body.innerText));
    ok(!inSong, "pa: no chest pop-up anywhere (the old Mystery Chest pop-up is gone)");
    ok(s.errs.length === 0, "pa: no page errors", s.errs.join(" / "));
    await s.ctx.close();
    // a second device whose stars for the song came from the merge (tg_stars_ syncs with max): a three-star finish pays nothing
    const t = await paSession({ ["tg_stars_" + id]: "3" });
    await openSong(t.p, SONG);
    const r4 = await playRun(t, { first: true });
    ok(r4.stars === 3 && !r4.chest, "pa: after a merge brought the three stars, the other device does not pay the chest again", `stars ${r4.stars} · "${r4.tags}"`);
    // Thai: the same line, on a fresh device
    await t.ctx.close();
    const u = await paSession({}, "th");
    await openSong(u.p, "เวลเวทโกลว์");   // Velvet Glow's Thai title (songs-data.ts)
    const r5 = await playRun(u, { first: true });
    await u.p.screenshot({ path: `${SHOTS}/pa-first-three-stars-th.png` });
    ok(r5.stars === 3 && /ได้ 3 ดาวครั้งแรกในเพลงนี้ \+8 🪙 \+75 EXP/.test(r5.chest), "pa: the line in Thai", `"${r5.chest}"`);
    await u.ctx.close();
  }
}

await browser.close(); server.close();
console.log(`\n${pass} PASS, ${fail} FAIL · screenshots in ${SHOTS}`);
process.exit(fail ? 1 : 0);
