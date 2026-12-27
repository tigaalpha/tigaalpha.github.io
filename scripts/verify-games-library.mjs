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

try {
  const p = await openShelf(390, 844);
  for (const [id, entry, back] of [
    ["alien", ".ah-root .ah-sky", ".ah-x"],
    ["adventure", ".adv-menu", '.adv-menu [aria-label="back"]'],
  ]) {
    await p.locator('[data-game="' + id + '"]').click();
    if (id === "adventure") {
      await p.waitForSelector(".ac-skip, .adv-menu");
      if (await p.locator(".ac-skip").isVisible()) await p.locator(".ac-skip").click();
    }
    await p.waitForSelector(entry);
    await p.locator(back).first().click();
    await p.waitForSelector(".games-library");
    console.log("PASS open and return", id);
  }
  await p.evaluate(() => sessionStorage.setItem("tiga_page", "gamepage"));
  await p.reload();
  await p.waitForSelector(".games-library");
  await p.close();
  for (const [width, height, lang] of [[390,844,"th"], [844,390,"en"], [320,568,"en"]]) {
    const arena = await openShelf(width, height, lang);
    await arena.locator('[data-game="arena"]').click();
    await arena.waitForSelector(".rl-go");
    const back = arena.locator(".rl-back");
    const logo = await arena.locator(".rl-brand").boundingBox();
    const rect = await back.boundingBox();
    assert.ok(rect.y >= logo.y + logo.height && rect.x < logo.x + logo.width && rect.width >= 44);
    await back.click();
    await arena.waitForSelector(".games-library");
    await arena.locator('[data-game="arena"]').click();
    await arena.waitForSelector(".rl-go");
    assert.equal(await arena.locator(".rl-modes, .pvpadv, .rl-train, .note-training").count(), 0);
    await arena.locator(".rl-difficulty input").press("Home");
    assert.equal(await arena.locator(".rl-difficulty b").innerText(), "1/10");
    await arena.locator(".rl-difficulty input").press("ArrowRight");
    assert.equal(await arena.locator(".rl-difficulty b").innerText(), "2/10");
    await arena.evaluate(() => document.fonts.ready);
    await arena.waitForTimeout(350);
    for (const selector of [".rl-difficulty", ".rl-go"]) {
      const box = await arena.locator(selector).boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1,
        selector + " at " + width + ": " + JSON.stringify(box));
    }
    if (process.env.SHOT) await arena.screenshot({path:process.env.SHOT + "/arena-" + width + ".png"});
    if (width === 844) {
      await arena.locator(".rl-go").click();
      await arena.waitForSelector(".pvpfighter");
    } else {
      await arena.locator(".rl-brand").click();
      await arena.waitForSelector(".games-library");
    }
    await arena.close();
    console.log("PASS PvP", width, height);
  }
  // Every Path card is a single native control, including the space around its text.
  const home = await openHome(390, 844, "en");
  const uses = () => home.evaluate(() => Number(localStorage.tg_guest_uses || 0));
  const cards = home.locator(".path-v3 button.pcard");
  assert.equal(await cards.count(), 19);
  assert.equal(await cards.locator(".pcardgo, .lab-launch, button").count(), 0);
  const tapPadding = async card => {
    const {width, height} = await card.boundingBox();
    await card.tap({position: {x: width / 2, y: height - 6}});
  };
  for (const card of await cards.and(home.locator("[aria-expanded]")).all()) {
    const id = await card.getAttribute("id");
    await tapPadding(card);
    const panel = home.locator("#choices-" + id.slice("pcard-".length));
    await panel.waitFor();
    assert.equal(await card.getAttribute("aria-expanded"), "true");
    await card.press("Enter");
    await panel.waitFor({state: "detached"});
  }
  await home.locator("#pcard-play-scales .lv-gem").tap();
  await home.waitForSelector('.drillcard[data-drill="sc_major_C"]');
  await home.locator(".songtop .studioback").click();
  for (const target of ["title", "padding"]) {
    const songCard = home.locator("#pcard-play-songs");
    if (target === "title") await songCard.locator(".pcardtitle").tap();
    else await tapPadding(songCard);
    await home.waitForSelector(".songtop .studioback");
    const picker = home.locator(".song-category");
    assert.equal(await picker.inputValue(), "genre:all");
    assert.equal(await picker.locator("optgroup").count(), 2);
    await picker.selectOption("major");
    await home.waitForSelector('.drillcard[data-drill="sc_major_C"]');
    await picker.selectOption("genre:baroque");
    await home.waitForSelector(".erainfo");
    await picker.selectOption("genre:all");
    await home.locator(".songcard:not(.locked)").first().waitFor();
    assert.equal(await uses(), 0);
    if (target === "title") {
      await home.locator(".songtop .studioback").click();
      await home.waitForSelector("#pcard-play-songs");
    }
  }
  if (process.env.SHOT) await home.screenshot({path:process.env.SHOT + "/song-picker.png"});
  await home.locator(".songcard:not(.locked)").first().click();
  await home.waitForSelector(".songready");
  console.log("PASS Song Practice opens Play Along, back to Path, pick and open song");
  await home.close();
  assert.deepEqual(errors, []);
} catch(error) {
  if (process.env.SHOT) await browser.contexts().at(-1)?.pages().at(-1)?.screenshot({path:process.env.SHOT+"/failed.png"});
  console.error(errors);
  throw error;
} finally {
  await browser.close();
}
