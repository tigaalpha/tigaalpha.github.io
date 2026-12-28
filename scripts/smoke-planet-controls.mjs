// Run after npm run build. Exercise the real home, Games shelf and game entry points offline.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";

const dist = resolve("dist");
const origin = "https://www.tigaalpha.com";
const browser = await chromium.launch({args:["--enable-unsafe-swiftshader"], executablePath: process.env.CHROMIUM_PATH });
const errors = [];
async function openHome(width, height, lang) {
  const p = await browser.newPage({
    viewport: { width, height }, serviceWorkers: "block", hasTouch: true,
  });
  p.setDefaultTimeout(30000);
  p.on("pageerror", (error) => errors.push(error.message));
  await p.route("**/*", route => {
    const url = new URL(route.request().url());
    const path = resolve(dist, url.pathname === "/" ? "index.html" : "." + url.pathname);
    return url.origin === origin && path.startsWith(dist + sep) && existsSync(path)
      ? route.fulfill({ path })
      : route.abort();
  });
  if (lang) await p.addInitScript(l => localStorage.tg_guest_profile = JSON.stringify({lang:l}), lang);
  await p.goto(origin);
  await p.waitForSelector(".path-v3 .pcard");
  const essentials = p.getByRole("button",{name:/เฉพาะที่จำเป็น|necessary only|essential only|only necessary/i});
  if (await essentials.first().isVisible()) await essentials.first().click();
  return p;
}
async function openShelf(width, height, lang) {
  const p = await openHome(width, height, lang);
  await p.locator(".room-dock button").nth(3).click();
  const shelf = p.locator(".games-library");
  await shelf.waitFor();
  assert.equal(await shelf.locator("section").count(), 1);
  assert.deepEqual(await shelf.locator("button").evaluateAll(nodes => nodes.map(n => n.dataset.game)),
    ["alien", "adventure", "arena"]);
  assert.equal(await shelf.evaluate(e => e.scrollWidth > e.clientWidth), false);
  await p.waitForTimeout(480);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + "/games-" + width + ".png" });
  return p;
}
try{
for(const [title,style] of [["Space Ranch","solar"],["Titan Colony","neon"],["Mars Ranch","neon"],["Moon Colony","lunar"],["Proxima b Colony","solar"],["Titan Ranch","lunar"]]){
const p=await openShelf(844,390,"en");
await p.evaluate(()=>Object.assign(localStorage,{tg_adv_sector:"all",tg_adv_unlockall:"1",tg_adv_gfx:"standard"}))
await p.locator('[data-game="adventure"]').click();
await p.locator(".adv-planet").filter({hasText:title}).first().evaluate(b=>b.click());
await p.waitForSelector('[data-orbit="'+style+'"]');
await p.waitForTimeout(550);
if(title.includes("Colony")){await p.locator("[data-career]").first().click();await p.waitForTimeout(250)}
console.log(title,style)
if(style==="neon"){
await p.locator(".orb-wheel>button[aria-expanded=true]").waitFor();
await p.locator(".orb-arc button").nth(1).click({timeout:3000});
await p.waitForSelector(title.includes("Colony")?'[data-build=solar].on':'[data-seed=corn].on',{timeout:2000})
console.log('wheel pass')
}
if(title.includes("Colony")){
  const count=await p.locator(".ac2-cell.has").count();
  await p.locator(".confirm-site").click();
  await p.locator(".cancel-site").waitFor();
  assert.equal(await p.locator(".ac2-cell.has").count(),count);
  await p.locator(".cancel-site").click();
  assert.equal(await p.locator(".ac2-cell.has").count(),count);
  await p.locator(".confirm-site").click();
  await p.locator(".confirm-site").click();
  await p.waitForFunction(n=>document.querySelectorAll(".ac2-cell.has").length===n+1,count);
  await p.locator('.orb-build select').selectOption("tech");
}
else {await p.locator('[data-seed=tomato]').click({timeout:3000});await p.locator('[data-zoom=in]').click({timeout:3000});}
await p.close();
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
