// Run after npm run build. Exercise the real home, Games shelf and game entry points offline.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";

const dist = resolve("dist");
const origin = "https://www.tigaalpha.com";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
async function openHome(width, height, lang) {
  const p = await browser.newPage({
    viewport: { width, height }, serviceWorkers: "block", hasTouch: true,
  });
  p.setDefaultTimeout(12000);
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

// No prologue or map films, even with the old "show films" preference.
try {
  for (const scenario of ["new","returning","finale"]) {
    const p=await openShelf(900,450,"en");
    const films=[];
    p.on("request",req=>{if(req.url().includes("adventure-cine"))films.push(req.url())});
    await p.evaluate(mode=>{
      if(mode==="returning"){
        localStorage.tg_adv_nocine="0";
        localStorage.tg_adv_sector="solar";
        localStorage.tg_adv_done=JSON.stringify(["shipbuild"]);
      }
      if(mode==="finale")localStorage.tg_adv_done=JSON.stringify(["kindred","darkforge","shadow"]);
    },scenario);
    await p.locator('[data-game="adventure"]').click();
    if(scenario==="finale"){
      await p.locator(".ac-skip").click();
      await p.waitForSelector(".adv-menu");
      assert.equal(await p.evaluate(()=>localStorage.tg_adv_finale),"1");
    }else{
      await p.waitForSelector(".adv-menu");
      assert.equal(await p.locator(".adv-nocine,.adv-cine").count(),0);
      assert.equal(await p.locator(".adv-planet").count(),16);
      assert.equal(await p.locator(".adv-cta").getAttribute("data-continue"),"departure");
      await p.locator(scenario==="returning"?".adv-cta":".adv-planet:not(.lock)").first().evaluate(button=>button.click());
      await p.waitForSelector(".adv-ship");
      assert.deepEqual(films,[]);
    }
    console.log("PASS",scenario);
    await p.close();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
