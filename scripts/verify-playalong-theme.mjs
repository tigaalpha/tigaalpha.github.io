/* Play Along follows the app's own light / dark theme (owner, 2026-12-12: "make Play Along more minimal and more modern but
   LESS cyberpunk, in the colours of the main mode: white when the app is white, dark when it is dark ... clean, elegant,
   easy to look at and easy to understand").

   Headless Chromium on the built app (dist/), a fresh guest, as the other Play Along scripts do. In light AND dark mode, on a
   phone held upright (412x915) and on its side (915x412), with a song running:
     - the stage's ground (read from the canvas pixels, not from a class name) is light in light mode and dark in dark mode
     - every piece of HUD text reads at 4.5:1 or more against the HUD behind it
     - the falling bars read at 3:1 or more against the stage (a pixel inside each bar against the stage's ground)
     - nothing of the old night palette is drawn by default: the share of violet / magenta / night-navy pixels on the stage
     - the overlay is the clean look (.pl-clean), the header and HUD grounds follow the mode
     - the key to play next is lit in its hand's colour (saturated, apart from the plain white keys) in light AND dark mode
   and then:
     - "Night stages" chosen in the ready screen's "More options" still gives a night place (one of the ten), drawn in the
       night palette, and the choice is remembered on the device (tg_pa_look)
     - switching the app's mode while a song is open re-colours it: the stage re-bakes once for the colours (a graphics-tier
       step under load may add one bake of its own, counted apart), its ground and the HUD follow
       (the switch is what App.tsx does: document.documentElement.dataset.theme)
     - Arabic keeps the stage and the keyboard left to right
   It must FAIL on a build from before the clean look (DIST=<old dist> node scripts/verify-playalong-theme.mjs).

     npm run build && node scripts/verify-playalong-theme.mjs
     ONLY=light-412,switch node scripts/verify-playalong-theme.mjs     # a subset: light-412 dark-412 light-915 dark-915 night switch ar
     DIST=/path/to/old/dist node scripts/verify-playalong-theme.mjs    # another build

   Supabase is blocked, nothing is written anywhere. Screenshots land in node_modules/.cache/pa-theme/ (OUT=... to move them).
   Needs Playwright + Chromium (preinstalled in the cloud containers): without them it exits 1 saying it did NOT run. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";

let pwm;
try { pwm = await import("playwright"); } catch (e) {
  try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); }
  catch (e2) { console.error("Playwright is not installed: this check did NOT run."); process.exit(1); }
}
const pw = pwm.chromium ? pwm : pwm.default;
const EXE = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const ROOT = path.resolve(process.env.DIST || "dist");
if (!fs.existsSync(path.join(ROOT, "index.html"))) { console.error(`${ROOT}/index.html is missing — run npm run build first. This check did NOT run.`); process.exit(1); }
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
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const OUT = process.env.OUT || path.resolve("node_modules/.cache/pa-theme");
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const rec = (name, ok, detail) => { results.push({ name, ok, detail }); console.log((ok ? "PASS " : "FAIL ") + name + " — " + detail); };
let browser;
try { browser = await pw.chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: ["--autoplay-policy=no-user-gesture-required"] }); }
catch (e) { console.error("Chromium did not start: this check did NOT run. " + String(e.message || e).slice(0, 200)); server.close(); process.exit(1); }

async function session({ w, h, mode = "light", lang = "en", extraLS = {} }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  await ctx.addInitScript(({ mode, lang, extraLS }) => {

    localStorage.setItem("tg_guest_profile", JSON.stringify({ name: "Tester", lang, age: "adult", level: "beginner", exp: 5000 }));
    localStorage.setItem("tg_lang", lang); localStorage.setItem("tg_orient_hint_seen", "1"); localStorage.setItem("tg_3d_tier", "0");
    localStorage.setItem("tg_edu_seen", '{"firstCoins":1,"chest":1,"pet":1,"shop":1,"rich":1,"shopIntro":1}');
    localStorage.setItem("tg_pa_testhook", "1");
    localStorage.setItem("tg_guest_unlimited", "1");   // the guest's 3 free starts are pinned by smoke-guest-trial
    if (!localStorage.getItem("tg_pa_intro")) localStorage.setItem("tg_pa_intro", "1");
    if (mode === "dark" && !localStorage.getItem("tg_mode")) localStorage.setItem("tg_mode", "dark");
    for (const [k, v] of Object.entries(extraLS)) if (!localStorage.getItem(k)) localStorage.setItem(k, v);
    try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("no mic")); } catch (e) {}
    try { Object.defineProperty(navigator, "requestMIDIAccess", { value: () => Promise.reject(new Error("no midi")), configurable: true }); } catch (e) {}
  }, { mode, lang, extraLS });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message.slice(0, 200)));
  await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2500);
  for (let i = 0; i < 3; i++) { const x = await p.$(".atpopup button"); if (!x) break; await x.click().catch(() => {}); await p.waitForTimeout(400); }
  await p.locator(".room-dock button").nth(2).click();
  await p.waitForSelector(".songcard");
  return { ctx, p, errs };
}
async function openTwinkle(p) {
  await p.waitForSelector(".songgrid .songcard");
  for (const c of await p.$$(".songgrid .songcard")) {
    const nm = await c.$(".songcard-nm"); const t = nm ? ((await nm.textContent()) || "").trim() : "";
    if (/^Twinkle Twinkle$|^ดาวน้อยกะพริบแสง$|小星星/.test(t)) { await c.click(); await p.waitForTimeout(900); return true; }
  }
  const any = await p.$(".songgrid .songcard:not(.locked)"); if (any) { await any.click(); await p.waitForTimeout(900); return true; }
  return false;
}
async function bot(p) {
  await p.evaluate(() => {
    const T = window.__paTest; const last = {};
    if (window.__botStop) window.__botStop();
    let raf;
    const tick = () => { const now = T.now(); if (now != null) { const ns = T.notes(); for (let i = 0; i < ns.length; i++) { const n = ns[i]; if (n.hit || n.missed || n.skip) continue; const due = n.t + T.lead; const rt = performance.now(); if (now >= due && now < due + 0.12 && !(last[i] != null && rt - last[i] < 300)) { last[i] = rt; T.press(n.note); } } } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    window.__botStop = () => cancelAnimationFrame(raf);
  });
}

/* Everything measured in the page: the canvas's pixels, the HUD's colours. Contrast is WCAG's. */
const probe = (p) => p.evaluate(() => {
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const L = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const parse = (s) => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(s || ""); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  // the colour an element's text sits on: the first ancestor with a background that is not transparent, blended over the page
  const groundOf = (el) => { const stack = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 0.99) break; } } let base = [255, 255, 255]; for (let i = stack.length - 1; i >= 0; i--) { const c = stack[i]; base = [0, 1, 2].map(k => c[k] * c[3] + base[k] * (1 - c[3])); } return base; };
  const hsl = (c) => { const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const cv = document.querySelector(".songcanvas"), T = window.__paTest;
  if (!cv || !T) return null;
  const ctx = cv.getContext("2d"), box = cv.getBoundingClientRect(), k = cv.width / Math.max(1, cv.clientWidth);
  const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
  const px = (x, y) => { const X = Math.max(0, Math.min(cv.width - 1, Math.round(x * k))), Y = Math.max(0, Math.min(cv.height - 1, Math.round(y * k))), i = (Y * cv.width + X) * 4; return [img[i], img[i + 1], img[i + 2]]; };
  // the stage's ground: the commonest colour of a grid over the upper four fifths (bars are narrow; the ground is everywhere else)
  const tally = new Map(); let n = 0, night = 0;
  const W = cv.clientWidth, H = cv.clientHeight;
  for (let gy = 4; gy < H * 0.97; gy += H / 64) for (let gx = 3; gx < W - 3; gx += W / 40) {
    const c = px(gx, gy); n++;
    const [hh, ss, ll] = hsl(c);
    if (hh >= 235 && hh <= 335 && ss > 0.3 && ll > 0.03 && ll < 0.9) night++;   // violet, magenta, night navy: the neon city's palette
    if (gy < H * 0.8) { const key = c.map(v => v >> 3).join(","); tally.set(key, (tally.get(key) || 0) + 1); }
  }
  const top = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
  const ground = top ? top[0].split(",").map(v => (+v << 3) + 4) : [0, 0, 0];
  // the bars the last frame drew (not held, fully on the stage): a pixel a third of the way down each, against the ground
  const bars = (T.laneX() || []).filter(g => !g.held).map(g => {
    const x = g.x - box.left, bottom = g.bottom - box.top, topY = bottom - g.h;
    if (topY < 6 || bottom > H - 6 || g.h < 24) return null;
    const c = px(x, topY + Math.max(8, g.h * 0.3));
    return { note: g.note, hand: g.hand, c, cr: +cr(c, ground).toFixed(2) };
  }).filter(Boolean);
  // the HUD: every visible text node's colour against what it sits on
  const hud = document.querySelector(".songhud"), hudItems = [];
  if (hud) for (const el of hud.querySelectorAll("span, b, small")) {
    if (!el.textContent.trim() || !el.getClientRects().length) continue;
    const fg = parse(getComputedStyle(el).color), bg = groundOf(el);
    if (fg) hudItems.push({ t: el.textContent.trim().slice(0, 18), cr: +cr(over(fg, bg), bg).toFixed(2) });
  }
  function over(a, b) { return [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])); }
  const hdr = document.querySelector(".songhdr");
  // the key to play next: lit in its hand's colour (saturated), the other white keys plain — in BOTH modes (a dark-mode key rule
  // once outweighed the lit one and the lit key showed plain white in dark mode)
  const litEl = document.querySelector(".gpwrap .gpw.lit, .gpwrap .gpb.lit"), plainEl = document.querySelector(".gpwrap .gpw:not(.lit):not(.pressed)");
  const keyBg = (el) => { const c = el ? parse(getComputedStyle(el).backgroundColor) : null; return c && c[3] > 0 ? c : null; };
  const litC = keyBg(litEl), plainC = keyBg(plainEl);
  const keys = { lit: litC ? litC.slice(0, 3).map(Math.round) : null, litSat: litC ? +hsl(litC)[1].toFixed(2) : null, plain: plainC ? plainC.slice(0, 3).map(Math.round) : null, plainSat: plainC ? +hsl(plainC)[1].toFixed(2) : null, cr: litC && plainC ? +cr(litC, plainC).toFixed(2) : null, note: litEl ? litEl.textContent.trim().slice(0, 4) : null };
  return {
    keys,
    cls: document.querySelector(".songov").className, look: T.look ? T.look() : null, bake: T.bake(),
    ground, groundL: +L(ground).toFixed(3), nightShare: +(night / Math.max(1, n)).toFixed(3), samples: n,
    bars, hud: hudItems, hudGroundL: hud ? +L(groundOf(hud)).toFixed(3) : null, hdrGroundL: hdr ? +L(groundOf(hdr)).toFixed(3) : null,
    dir: { stage: getComputedStyle(document.querySelector(".songstage")).direction, keys: getComputedStyle(document.querySelector(".gpwrap") || document.body).direction },
  };
});

// ── 1. light and dark, upright and on its side: the default look ──
for (const [mode, w, h] of [["light", 412, 915], ["dark", 412, 915], ["light", 915, 412], ["dark", 915, 412]]) {
  const tag = `${mode}-${w}`;
  if (!want(tag)) continue;
  const s = await session({ w, h, mode });
  if (!await openTwinkle(s.p)) { rec(`${tag}-song`, false, "no song to open"); await s.ctx.close(); continue; }
  await s.p.click(".songready .songbtn.go"); await bot(s.p);
  await s.p.waitForTimeout(3600);
  let r = await probe(s.p);
  for (let i = 0; i < 6 && r && r.bars.length < 2; i++) { await s.p.waitForTimeout(350); r = await probe(s.p); }
  await s.p.screenshot({ path: `${OUT}/theme-${tag}.png` });
  await s.p.evaluate(() => window.__botStop && window.__botStop());
  if (!r) { rec(`${tag}-stage`, false, "no canvas / no test hook"); await s.ctx.close(); continue; }
  const dark = mode === "dark";
  const groundOk = dark ? r.groundL < 0.06 : r.groundL > 0.75;
  rec(`${tag}-stage-follows-mode`, groundOk && /pl-clean/.test(r.cls) && !/pl-night/.test(r.cls), `stage ground rgb(${r.ground.join(",")}) luminance ${r.groundL} (${dark ? "must be under 0.06" : "must be over 0.75"}) · overlay "${r.cls}"`);
  const chrome = r.hdrGroundL != null && r.hudGroundL != null && (dark ? r.hdrGroundL < 0.06 && r.hudGroundL < 0.06 : r.hdrGroundL > 0.75 && r.hudGroundL > 0.75);
  rec(`${tag}-chrome-follows-mode`, chrome, `header ground luminance ${r.hdrGroundL} · HUD ground ${r.hudGroundL}`);
  const worstHud = r.hud.length ? Math.min(...r.hud.map(x => x.cr)) : 0;
  rec(`${tag}-hud-contrast`, r.hud.length >= 3 && worstHud >= 4.5, `${r.hud.length} HUD texts, the weakest at ${worstHud}:1 (${r.hud.map(x => `"${x.t}" ${x.cr}`).join(", ")})`);
  const worstBar = r.bars.length ? Math.min(...r.bars.map(x => x.cr)) : 0;
  rec(`${tag}-bars-contrast`, r.bars.length >= 1 && worstBar >= 3, `${r.bars.length} bars sampled, the weakest at ${worstBar}:1 against the stage (${r.bars.slice(0, 4).map(b => `${b.note}/${b.hand} rgb(${b.c.join(",")}) ${b.cr}`).join(", ")})`);
  rec(`${tag}-no-night-palette`, r.nightShare < 0.01 && r.bake && r.bake.look === "clean" && !r.bake.fx, `violet / magenta / night-navy pixels: ${(r.nightShare * 100).toFixed(1)}% of ${r.samples} samples (must be under 1%) · stage look ${r.bake && r.bake.look} · moving backdrop ${r.bake && r.bake.fx}`);
  const k = r.keys || {};
  rec(`${tag}-lit-key`, k.lit != null && k.plain != null && k.litSat >= 0.4 && k.plainSat <= 0.25 && k.cr >= 1.4, `lit key "${k.note}" rgb(${k.lit}) saturation ${k.litSat} · a plain white key rgb(${k.plain}) saturation ${k.plainSat} · ${k.cr}:1 between them (the lit key must wear its hand's colour)`);
  rec(`${tag}-no-page-errors`, s.errs.length === 0, s.errs.join(" | ") || "none");
  await s.ctx.close();
}

// ── 2. "Night stages" (More options) still gives a night place, remembered on the device ──
if (want("night")) {
  const s = await session({ w: 412, h: 915 });
  await openTwinkle(s.p);
  const before = await s.p.evaluate(() => localStorage.getItem("tg_pa_look"));
  await s.p.click(".songready [aria-expanded]"); await s.p.waitForTimeout(250);
  const btn = await s.p.$('.songready .pl-lookseg button[data-look="night"]');
  if (btn) { await btn.click(); await s.p.waitForTimeout(250); }
  const saved = await s.p.evaluate(() => localStorage.getItem("tg_pa_look"));
  await s.p.click(".songready .songbtn.go"); await bot(s.p); await s.p.waitForTimeout(3600);
  const r = await probe(s.p);
  await s.p.screenshot({ path: `${OUT}/theme-night.png` });
  await s.p.evaluate(() => window.__botStop && window.__botStop());
  rec("night-opt-in", !!btn && before == null && saved === "night" && !!r && /pl-night/.test(r.cls) && r.bake && r.bake.look === "night" && r.bake.place >= 0 && r.bake.place <= 9 && r.groundL < 0.06,
    `switch in More options ${!!btn} · saved before "${before}", after "${saved}" · overlay "${r && r.cls}" · stage look ${r && r.bake && r.bake.look}, place ${r && r.bake && r.bake.place} of 0-9 (one at random per song) · a night ground (luminance ${r && r.groundL}) while the app is in light mode · night-palette pixels ${r && (r.nightShare * 100).toFixed(1)}%`);
  // back to the clean look: the same switch
  await s.p.click(".pl-pausebtn").catch(() => {}); await s.p.waitForTimeout(300);
  await s.p.evaluate(() => window.__paTest.setLook && window.__paTest.setLook("clean"));
  rec("night-no-page-errors", s.errs.length === 0, s.errs.join(" | ") || "none");
  await s.ctx.close();
}

// ── 3. the app's mode switched while a song is open: the stage re-bakes once and follows, and so do the HUD and header ──
if (want("switch")) {
  const s = await session({ w: 412, h: 915, mode: "light" });
  await openTwinkle(s.p);
  await s.p.click(".songready .songbtn.go"); await bot(s.p); await s.p.waitForTimeout(2600);
  const a = await probe(s.p);
  await s.p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });   // what App.tsx does when the mode changes
  await s.p.waitForTimeout(1200);
  const b = await probe(s.p);
  await s.p.screenshot({ path: `${OUT}/theme-switch-dark.png` });
  await s.p.waitForTimeout(800);
  const b2 = await s.p.evaluate(() => window.__paTest.bake());
  await s.p.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  await s.p.waitForTimeout(1200);
  const c = await probe(s.p);
  await s.p.evaluate(() => window.__botStop && window.__botStop());
  const ok = a && b && c && a.groundL > 0.75 && b.groundL < 0.06 && c.groundL > 0.75 && b.bake.dark === true && c.bake.dark === false
    && b.bake.palBakes === a.bake.palBakes + 1 && b2.palBakes === b.bake.palBakes && b2.bakes - a.bake.bakes <= 3 && b.hudGroundL < 0.06 && c.hudGroundL > 0.75 && b.bars.every(x => x.cr >= 3);
  rec("switch-mode-recolours", !!ok, `light: ground ${a && a.groundL}, bakes ${a && a.bake && a.bake.bakes} → dark: ground ${b && b.groundL}, HUD ${b && b.hudGroundL}, colour bakes ${a && a.bake && a.bake.palBakes} → ${b && b.bake && b.bake.palBakes} (still ${b2 && b2.palBakes} a moment later; all bakes ${a && a.bake && a.bake.bakes} → ${b2 && b2.bakes}, a graphics-tier step under load may add one), bars ${b && b.bars.map(x => x.cr).join("/")} → light again: ground ${c && c.groundL}, HUD ${c && c.hudGroundL}`);
  rec("switch-no-page-errors", s.errs.length === 0, s.errs.join(" | ") || "none");
  await s.ctx.close();
}

// ── 4. Arabic is written right to left; the stage and the keyboard stay left to right ──
if (want("ar")) {
  const s = await session({ w: 412, h: 915, lang: "ar" });
  await openTwinkle(s.p);
  await s.p.click(".songready .songbtn.go"); await bot(s.p); await s.p.waitForTimeout(2600);
  const r = await probe(s.p);
  await s.p.screenshot({ path: `${OUT}/theme-ar.png` });
  await s.p.evaluate(() => window.__botStop && window.__botStop());
  const docDir = await s.p.evaluate(() => document.documentElement.dir || getComputedStyle(document.documentElement).direction);
  rec("ar-stage-ltr", !!r && r.dir.stage === "ltr" && r.dir.keys === "ltr" && /pl-clean/.test(r.cls), `document ${docDir} · stage ${r && r.dir.stage} · keys ${r && r.dir.keys} · overlay "${r && r.cls}"`);
  rec("ar-no-page-errors", s.errs.length === 0, s.errs.join(" | ") || "none");
  await s.ctx.close();
}

await browser.close();
server.close();
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed` + (failed.length ? " · failed: " + failed.map(f => f.name).join(", ") : "") + ` · screenshots in ${OUT}`);
process.exit(failed.length || !results.length ? 1 : 0);
