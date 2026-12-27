// Run after npm run build. Exercise the app with a synthetic video and a
// deterministic local detector. No personal footage, sign-in or network.
import { chromium } from "playwright";
import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";

const root = resolve("dist");
const origin = "https://www.tigaalpha.com";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const errors = [];
const fakeModel = `
export const FilesetResolver = { forVisionTasks: () => ({}) };
export const HandLandmarker = {
  createFromOptions: () => ({
    close() { window.probe.closed++; },
    detectForVideo() {
      window.probe.frames++;
      const pts = Array.from({length:21}, (_,i)=>({x:.2+(i%5)*.13,y:.24+Math.floor(i/5)*.1,z:0}));
      pts[0] = {x:.5,y:.78,z:0};
      return {landmarks:[pts]};
    }
  })
}`;
async function open(lang, age, width = 390, height = 844, realModel = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  const network = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    network.push({ method: route.request().method(), url: url.href });
    if (url.origin !== origin) return route.abort();
    if (!realModel && url.pathname === "/mediapipe/vision_bundle.mjs")
      return route.fulfill({ contentType: "text/javascript", body: fakeModel });
    const path = resolve(
      root,
      url.pathname === "/" ? "index.html" : "." + url.pathname
    );
    if (!path.startsWith(root + sep) || !existsSync(path)) return route.abort();
    return route.fulfill({ path });
  });
  await page.addInitScript(
    ({ lang, age }) => {
      if (location.origin !== "https://www.tigaalpha.com") return;
      localStorage.tg_guest_profile = JSON.stringify({ lang, age });
      const probe = (window.probe = {
        calls: [],
        closed: 0,
        frames: 0,
        tracks: [],
        mode: "ok",
      });
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: {
          async getUserMedia(opts) {
            probe.calls.push(opts);
            if (probe.mode === "deny")
              throw new DOMException("Denied", "NotAllowedError");
            if (probe.mode === "wait")
              await new Promise((resolve) => {
                probe.grant = resolve;
              });
            const c = document.createElement("canvas");
            c.width = 320;
            c.height = 240;
            const ctx = c.getContext("2d");
            const stream = c.captureStream(30);
            const track = stream.getVideoTracks()[0];
            probe.tracks.push(track);
            const draw = () => {
              if (track.readyState === "ended") return;
              ctx.fillStyle = "#929292";
              ctx.fillRect(0, 0, c.width, c.height);
              requestAnimationFrame(draw);
            };
            draw();
            return stream;
          },
        },
      });
    },
    { lang, age }
  );
  await page.goto(origin);
  await page.locator(".room-dock button").nth(1).tap();
  await page.locator('[data-studio="camera"]').tap();
  await page.locator(".hand-notice").waitFor();
  assert.equal(await page.evaluate(() => window.probe.calls.length), 0);
  assert.equal(
    network.some((r) => r.url.includes("/mediapipe/")),
    false
  );
  return { page, network };
}
const button = (page, key) => page.locator('[data-hand="' + key + '"]');
async function allow(page) {
  const consent = button(page, "allow");
  assert.ok(await consent.isDisabled());
  await page.locator(".hand-age input").check();
  await consent.tap();
}
async function shot(page, name) {
  if (!process.env.SHOT) return;
  await page.waitForTimeout(400);
  await page.screenshot({ path: process.env.SHOT + "/" + name + ".png" });
}
async function ended(page) {
  await page.waitForFunction(() =>
    window.probe.tracks.every((t) => t.readyState === "ended")
  );
}
try {
  for (const [lang, width, height] of [
    ["th", 390, 844],
    ["en", 320, 568],
    ["ar", 740, 360],
  ]) {
    const { page } = await open(lang, "adult", width, height);
    await shot(page, "notice-" + lang);
    assert.equal(
      await page
        .locator(".hand-scroll")
        .evaluate((e) => e.scrollWidth > e.clientWidth + 1),
      false
    );
    await button(page, "manual").tap();
    await button(page, "options").tap();
    assert.equal(await page.evaluate(() => window.probe.calls.length), 0);
    await page.keyboard.press("Escape");
    await page.locator(".camov").waitFor({ state: "detached" });
    await page.close();
    console.log("PASS notice, manual practice and close", lang);
  }
  const minor = await open("th", 15);
  assert.equal(await button(minor.page, "allow").count(), 0);
  await button(minor.page, "manual").tap();
  assert.equal(await button(minor.page, "options").count(), 0);
  assert.equal(await minor.page.evaluate(() => window.probe.calls.length), 0);
  await minor.page.close();
  console.log("PASS minor profile stays camera-free");
  const { page, network } = await open("en", "adult");
  await page.keyboard.press("Escape");
  assert.equal(
    await page.evaluate(() => Number(localStorage.tg_guest_uses || 0)),
    0
  );
  await page.locator('[data-studio="camera"]').tap();
  await page.evaluate(() => (window.probe.mode = "deny"));
  await allow(page);
  await page.locator(".camoverlay.err button").tap();
  assert.equal(
    await page.evaluate(() => Number(localStorage.tg_guest_uses || 0)),
    0
  );
  await page.evaluate(() => (window.probe.mode = "wait"));
  await allow(page);
  await page.waitForFunction(() => !!window.probe.grant);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.probe.grant());
  await page.waitForFunction(() => window.probe.tracks.length === 1);
  await ended(page);
  console.log("PASS denied, retry requires consent, late grant stopped");
  await page.locator('[data-studio="camera"]').tap();
  await page.evaluate(() => (window.probe.mode = "ok"));
  await allow(page);
  await page.waitForFunction(() => window.probe.frames > 12);
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await ended(page);
  await page.locator(".hand-notice").waitFor();
  assert.ok(await page.evaluate(() => window.probe.closed === 1));
  await allow(page);
  await page.waitForFunction(() => window.probe.frames > 65);
  await page.locator(".camfoot-btns .ghost").tap();
  await ended(page);
  await button(page, "discard").waitFor();
  await shot(page, "recap-en");
  assert.equal(
    await page.evaluate(() => localStorage.tg_camhistory),
    undefined
  );
  await button(page, "discard").tap();
  assert.equal(
    await page.evaluate(() => localStorage.tg_posture_streak),
    undefined
  );
  assert.equal(
    await page.evaluate(() =>
      window.probe.calls.every((o) => o.audio === false)
    ),
    true
  );
  assert.equal(await page.evaluate(() => window.probe.closed), 2);
  // The chat widget can warm a connection using a bodyless OPTIONS request.
  assert.deepEqual(
    network.filter(
      (r) =>
        !(r.method === "OPTIONS" && r.url.endsWith("/piano-tts")) &&
        /piano-(chat|jev|tts)|storage.googleapis.com\/mediapipe|jsdelivr.net.*mediapipe/.test(
          r.url
        )
    ),
    []
  );
  const real = await open("th", "adult", 390, 844, true);
  await allow(real.page);
  await real.page.locator(".cammsg").waitFor({ timeout: 20000 });
  assert.ok(
    real.network.some((r) => r.url.endsWith("/mediapipe/hand_landmarker.task"))
  );
  await real.page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await ended(real.page);
  await real.page.locator(".hand-notice").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS audio off, local model, background revoke, live stop and discard"
  );
} catch (e) {
  const page = browser.contexts().at(-1)?.pages().at(-1);
  if (page) await shot(page, "failed");
  console.error(errors);
  throw e;
} finally {
  await browser.close();
}
