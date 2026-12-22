// Render the actual score, effects bus and limiter in Chromium. Simulate the
// game clock so this test needs neither speakers nor real-time delays.
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const { outputFiles } = await build({
  stdin: {
    contents: `import { createMusicScore } from "./music-score";
      import { setSfxMuted } from "./music-engine";
      Object.assign(window, { createMusicScore, setSfxMuted });`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
  minify: true,
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage();
  page.on("pageerror", console.error);
  await page.addScriptTag({ type: "module", content: outputFiles[0].text });
  await page.waitForFunction(() => window.createMusicScore, null, {
    timeout: 3000,
  });
  const result = await page.evaluate(async () => {
    const rate = 44100,
      ctx = new OfflineAudioContext(2, rate * 20, rate);
    let t = 0,
      wake = Infinity,
      run;
    window.setTimeout = (f, ms) => {
      run = f;
      wake = t + ms / 1000;
      return 1;
    };
    window.clearTimeout = () => {
      wake = Infinity;
    };
    window.requestIdleCallback = (f) => f();
    window.AudioContext = function () {
      return new Proxy(ctx, {
        get(target, key) {
          if (key === "currentTime") return t;
          if (key === "state") return "running";
          const value = target[key];
          return typeof value === "function" ? value.bind(target) : value;
        },
      });
    };
    function advance(to) {
      while (wake < to) {
        t = wake;
        wake = Infinity;
        run();
      }
      t = to;
    }
    const base = {
      enabled: true,
      quiet: false,
      paused: false,
      variant: false,
      bpm: 120,
      combo: 0,
    };
    const hit = {
      notes: ["C4", "E4", "G4"],
      x: 0,
      quality: "perfect",
      combo: 1,
    };
    const score = window.createMusicScore("scale");
    score.sync({ ...base, quiet: true });
    score.hit(hit);
    advance(1);
    window.setSfxMuted(true);
    score.sync(base);
    score.hit(hit);
    advance(2);
    window.setSfxMuted(false);
    score.sync({ ...base, delayMs: 500 });
    advance(2.625);
    score.sync({ ...base, paused: true });
    advance(4);
    score.sync({ ...base, bpm: 60 });
    advance(5);
    score.dispose();
    const an = [];
    for (const [i, kind] of [
      "interval",
      "blockchord",
      "progression",
      "boss",
    ].entries()) {
      advance(6 + i * 2);
      const game = window.createMusicScore(kind);
      game.sync({ ...base, variant: true, combo: 6, delayMs: 400 });
      game.hit({ ...hit, x: i % 2 });
      advance(t + 1.6);
      game.hit({ ...hit, quality: "miss" });
      game.finish([["G4"], ["B4"], ["D5"], ["G5"]]);
      if (i !== 3) game.dispose();
      an.push(wake === Infinity);
    }
    advance(17);
    const end = window.createMusicScore("scale");
    end.sync(base);
    end.finish([["C4"]]);
    end.dispose();
    const audio = await ctx.startRendering();
    const channels = [0, 1].map((c) => audio.getChannelData(c));
    function rms(start, stop, ch = 0) {
      const data = channels[ch].subarray(
        Math.round(start * rate),
        Math.round(stop * rate)
      );
      return Math.sqrt(data.reduce((s, n) => s + n * n, 0) / data.length);
    }
    return {
      silent: rms(0, 2.49),
      kick: rms(2.5, 2.6),
      pause: rms(3.8, 3.99),
      before: rms(4.55, 4.74),
      resumed: rms(4.75, 4.81),
      left: rms(6, 6.1),
      right: rms(6, 6.1, 1),
      games: [6, 8, 10, 12].map((start) => rms(start, start + 1.5)),
      finish: rms(14.3, 14.8),
      disposed: rms(17, 20),
      peak: Math.max(
        ...channels.map((d) => d.reduce((s, n) => Math.max(s, Math.abs(n)), 0))
      ),
      timersOff: an.every(Boolean) && wake === Infinity,
    };
  });
  console.log(result);
  assert.equal(result.silent, 0);
  assert.ok(result.disposed < 1e-6); // residual tail from the shared room
  assert.ok(result.kick > 0.005 && result.pause < 0.0001);
  assert.ok(result.resumed > result.before * 5 && result.resumed > 0.001);
  assert.ok(result.left > 2 * result.right);
  assert.ok(result.games.every((x) => x > 0.001));
  assert.ok(result.finish > 0.003 && result.peak < 0.35 && result.timersOff);
} finally {
  await browser.close();
}
