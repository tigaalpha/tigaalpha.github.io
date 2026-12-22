import { build } from "esbuild";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const script = await build({
  stdin: {
    contents: `
import React from "react";
import {createRoot} from "react-dom/client";
import {PvpPage,makeQuestion} from "./pvp-arena";
import {ArcadePhrase,phraseOf} from "./arcade-phrase";
import {CSS} from "./app-css";
import {newState,answerTune} from "./ah-engine";
import {readActLog} from "./shared-infra";
import {nextQuestion} from "./quiz-quest";
const style=document.createElement("style");style.textContent=CSS;document.head.append(style);
const root = createRoot(document.getElementById('root'));
window.run=(mode="training",lang="en")=>root.render(<PvpPage key={mode} lang={lang} initialMode={mode} onBack={()=>root.render(<div id='exited'>Games</div>)}/>);
window.phrase=()=>root.render(<ArcadePhrase notes={["B4","D4","F#4"]} lang="en" onCharge={()=>window.charged++} power="Power"/>);
window.charged=0;
window.logs=()=>readActLog().filter(x=>x.id==="first-battle");
window.rules=()=>{
 let count=0;
 for(let i=0;i<100;i++){
  const q=nextQuestion('th',{}).q,r=makeQuestion('en');
  for(const data of [phraseOf(q.teach.lit,q.teach.names),phraseOf(r.teach.notes)]) {
   if(data.pads.length!==3 || !data.pads.every(x=>x.pc>=0&&x.pc<=11&&x.octave>=4&&x.octave<=6)) throw Error(JSON.stringify(data)); count++;
  }
 }
 const a=newState(),b=newState(),c=newState(); answerTune(a,true,true); answerTune(b,false,true); c.tuneStreak=2; c.p.shield=44;answerTune(c,true,true);
 return [count,a.p.shield,a.boost,a.score,b.p.shield,b.boost,b.tuneRight,c.boost,c.p.shield,c.score];
};
window.run();
`,
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  jsx: "automatic",
  bundle: true,
  plugins: [
    {
      name: "fonts",
      setup(b) {
        b.onResolve({ filter: /[?&]url$/ }, (a) => ({
          path: a.path,
          namespace: "font",
        }));
        b.onLoad({ filter: /./, namespace: "font" }, () => ({
          contents: 'export default ""',
        }));
      },
    },
  ],
  format: "esm",
  write: false,
  outfile: "test.js",
  external: ["*.woff2", "*.webp", "*.png"],
  define: { "process.env.NODE_ENV": '"production"', "import.meta.env": "{}" },
  logLevel: "error",
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 360, height: 640 } });
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", (r) =>
    r.request().url().endsWith("local/")
      ? r.fulfill({
          body: '<!doctype html><div id="root"></div>',
          contentType: "text/html",
        })
      : r.abort()
  );
  await p.goto("https://arcade.local/");
  await p.addStyleTag({
    content: script.outputFiles.find((x) => x.path.endsWith(".css")).text,
  });
  await p.addScriptTag({
    type: "module",
    content: script.outputFiles.find((x) => x.path.endsWith(".js")).text,
  });
  await p.waitForSelector(".note-training");

  assert.deepEqual(
    await p.evaluate(() => window.rules()),
    [200, 35, 0.3, 100, 10, 0.3, 0, 0.5, 50, 300]
  );
  await p.locator(".note-head button").click();
  await p.waitForSelector("#exited");
  assert.equal(await p.evaluate(() => window.logs().length), 0);
  await p.evaluate(() => window.run("training", "th"));
  await p.waitForSelector(".note-keys");
  const key = async (k) =>
    p.locator(".note-keys button").filter({ hasText: k }).click();
  await p.evaluate(() => {
    let now = Date.now;
    window.shift = 0;
    Date.now = () => now() + window.shift;
  });
  await key("C");
  await p.waitForSelector(".note-line");
  await key("E");
  for (const k of "CDE") {
    await key(k);
    await p.waitForTimeout(220);
  }
  await p.evaluate(() => (window.shift = 20000));
  await p.waitForTimeout(220);

  await key("C");
  await p.setViewportSize({ width: 640, height: 320 });
  await p.evaluate(() => (window.shift = 40000));
  await p.waitForTimeout(1800);

  const dims = await p.locator(".note-panel").boundingBox();
  assert.ok(dims.x >= 0 && dims.x + dims.width <= 640);
  await key("E");
  await p.evaluate(() => (window.shift = 60000));
  await p.waitForSelector(".note-go");

  const logs = await p.evaluate(() => window.logs());
  assert.equal(logs.length, 1);
  assert.equal(logs[0].ok, 5);
  assert.equal(logs[0].miss, 1);
  await p.locator(".note-go").click();
  await p.waitForSelector("#exited");
  await p.evaluate(() => window.run("arena"));
  await p.waitForSelector(".rl-train");
  await p.locator(".rl-train").click();
  await p.waitForSelector(".note-training");
  await p.keyboard.press("Escape");
  await p.waitForSelector(".rl-train");
  await p.evaluate(() => window.phrase());
  await p.waitForSelector(".arc-pads button");
  for (const i of [1, 0, 2, 1])
    await p.locator(".arc-pads button").nth(i).click();
  assert.equal(await p.evaluate(() => window.charged), 1);
  assert.deepEqual(errors, []);
  console.log(
    "Arcade charge, combat effects, training stages, guest exit and scores passed"
  );
} finally {
  await browser.close();
}
