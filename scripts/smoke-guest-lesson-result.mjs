// Guest finishes a practice drill on a phone-sized screen: the D3 save-progress
// card is visible in the result body, Restart/Exit stay tappable, and the older
// Premium trial sheet does not cover them.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
for (const p of ["playwright", "/opt/node22/lib/node_modules/playwright", "/usr/lib/node_modules/playwright"]) {
  try { chromium = require(p).chromium; break; } catch (e) {}
}
if (!chromium) { console.error("playwright not found"); process.exit(1); }

const ROOT = path.resolve(process.env.DIST || "dist");
const SHOT = process.env.SHOT || "/workspace/reports/guest-lesson-result";
fs.mkdirSync(SHOT, { recursive: true });

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || "/").split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end("nf"); return; }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const exe = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath: exe });

let fail = 0;
const ok = (n, c, d = "") => { console.log((c ? "PASS " : "FAIL ") + n + (d ? " — " + d : "")); if (!c) fail++; };

const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  serviceWorkers: "block",
  locale: "th-TH",
});
await ctx.route((u) => !/127\.0\.0\.1/.test(u.hostname) && !/supabase\.co/.test(u.hostname), (r) => r.abort());
await ctx.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
await ctx.addInitScript(() => {
  localStorage.setItem("tg_consent", JSON.stringify({ v: "2026-11-26", a: 1, m: 0, t: 1 }));
  localStorage.setItem("tg_ga", "1");
  localStorage.setItem("tg_lang", "th");
  localStorage.setItem("tg_lang_hint", "th");
  localStorage.setItem("tg_guest_unlimited", "1");
  sessionStorage.setItem("tiga_page", "sensei");
  // Keep first-coins / chest tips quiet so the result screen itself is what we measure.
  localStorage.setItem("tg_edu_seen", JSON.stringify({ firstCoins: 1, chest: 1, pet: 1, shop: 1, rich: 1, shopIntro: 1 }));
});
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e.message || e).slice(0, 200)));
await page.goto("http://127.0.0.1:" + port + "/", { waitUntil: "load" });
await page.waitForTimeout(2500);
for (let i = 0; i < 4; i++) {
  const x = await page.$(".atpopup button, .ghero-x, [data-guest-hero-close], .apkpop-ok, .permprimer-btn");
  if (!x) break;
  await x.click().catch(() => {});
  await page.waitForTimeout(200);
}

const octSel = await page.$(".octsel select");
ok("octave selector is on screen (Sensei practice entry)", !!octSel);
if (octSel) {
  await octSel.selectOption("2");
  await page.waitForTimeout(300);
  const prac = await page.$(".ost-prac");
  ok("Practice button present", !!prac);
  if (prac) await prac.click();
}
await page.waitForSelector(".practiceov", { timeout: 8000 }).catch(() => {});
ok("practice overlay opened", !!(await page.$(".practiceov")));

// Play the 2-octave C major scale up and down on the on-screen white keys (15 up, 14 down).
const up = 15;
const order = [...Array(up).keys(), ...[...Array(up - 1).keys()].reverse()];
for (const k of order) {
  await page.evaluate((i) => {
    const el = document.querySelectorAll(".practiceov .pk.w")[i];
    if (!el) return;
    for (const t of ["pointerdown", "pointerup"]) el.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1 }));
  }, k);
  await page.waitForTimeout(40);
}
await page.waitForSelector(".practiceov .presultwrap, .practiceov .prhero", { timeout: 8000 }).catch(() => {});
await page.waitForTimeout(800);

// Dismiss any leftover celebration overlay one at a time (badge / first-coins).
for (let i = 0; i < 4; i++) {
  const ov = await page.$(".lvup, .atpopup, [data-guest-value]");
  if (!ov) break;
  await page.screenshot({ path: path.join(SHOT, `overlay-${i}.png`) });
  await ov.click({ position: { x: 20, y: 20 } }).catch(() => {});
  await page.waitForTimeout(400);
}

const shot = path.join(SHOT, "result.png");
await page.screenshot({ path: shot, fullPage: false });

const info = await page.evaluate(() => {
  const card = document.querySelector("[data-guest-save]");
  const sheet = document.querySelector(".prsheet");
  const cardInSheet = !!(sheet && sheet.contains(card));
  const sheetHidden = sheet ? getComputedStyle(sheet).display === "none" : true;
  const value = document.querySelector("[data-guest-value]");
  const foot = document.querySelector(".practicefoot");
  const restart = foot && foot.querySelector(".practicerestart");
  const exit = foot && foot.querySelector(".practiceexit");
  const overlap = (a, b) => {
    if (!a || !b) return false;
    const r = a.getBoundingClientRect(), s = b.getBoundingClientRect();
    return r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top;
  };
  const visible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
  };
  return {
    cardText: card ? card.textContent.trim().slice(0, 80) : "",
    cardVisible: visible(card),
    cardInSheet,
    sheetHidden,
    valuePresent: !!value,
    valueOverlapsFoot: overlap(value, foot),
    footVisible: visible(foot),
    restartVisible: visible(restart),
    exitVisible: visible(exit),
    restartText: restart ? restart.textContent.trim() : "",
    exitText: exit ? exit.textContent.trim() : "",
    bodyHasResult: /เก่งมาก|ใกล้แล้ว|ลองอีก|100%/.test(document.body.innerText),
  };
});
console.log("RESULT", JSON.stringify(info));
ok("result screen shown", info.bodyHasResult);
ok("D3 save-progress card visible on the result screen", info.cardVisible, info.cardText);
ok("save card is not trapped in the hidden tips sheet", !info.cardInSheet);
ok("Premium trial sheet is not shown over the practice result", !info.valuePresent);
ok("Restart is visible and not covered", info.restartVisible && !info.valueOverlapsFoot, info.restartText);
ok("Exit is visible and not covered", info.exitVisible && !info.valueOverlapsFoot, info.exitText);
ok("no page errors", errs.length === 0, errs.join(" | "));

await browser.close();
server.close();
console.log(`screenshots: ${SHOT}`);
console.log(`\n${fail ? fail + " failed" : "all passed"}`);
process.exit(fail ? 1 : 0);
