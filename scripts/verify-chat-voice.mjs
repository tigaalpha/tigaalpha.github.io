/* TIGA CHAT, from React speaker click to Web Audio start. This is a repeatable
   browser simulation, not a measurement of the provider or speaker hardware.
   Run with node scripts/verify-chat-voice.mjs (Playwright + Chromium). */
import { build } from "esbuild";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const stubs = {
  "./music-engine": `export const extractNotes=()=>null; export let _ac;
    export function getAC(){ _ac ||= new AudioContext(); _ac.resume(); return _ac; }`,
  "./native-stt": "export const nativeSTTAvailable=()=>false; export class NativeSpeechRecognition {}",
  "./ai-backend": 'export const TTS_URL="/tts", apiHeaders=()=>({});',
  "@capacitor-community/text-to-speech": "export const TextToSpeech={};",
  "@capacitor/core": "export const Capacitor={isNativePlatform:()=>false};",
  "./i18n": "export const L={th:{},en:{}};",
  "./shared-infra": "export function logUsage(){}",
  "./chat-coach": "export const askQuestionOf=()=>null, splitAskLine=()=>null, nextActionOf=()=>null;",
  "./chat-store": "export const CATS=[], CAT_ICON={}, catLevel=()=>0, readKnow=()=>({}), catPoints=()=>0, BADGES=[], readBadges=()=>({}), QUEST_GOAL=0, QUEST_EXP=0, readQuest=()=>({});",
};
const app = await build({
  stdin: { loader: "tsx", resolveDir: process.cwd(), contents: `
    import { useState } from "react";
    import { createRoot } from "react-dom/client";
    import { Msg } from "./chat-ui";
    const root = createRoot(document.querySelector("#chat"));
    const at = Date.now();
    function Feed({text, streaming, kind}) {
      const [active, set] = useState(null);
      const m = {role:"ai", text, streaming, ...(
          kind === "history" ? {live:true} :
          kind === "lesson" ? {freshLesson: at+1} : {live:true, fresh:at}
      )};
      const bubble = <Msg lang="th" m={m} idx={1} speakMode={kind==="locked"?"locked":"on"}
        activeSpk={active} setActiveSpk={set} onMore={streaming?null:()=>{}}/>;
      return <>{bubble}{bubble}</>;
    }
    window.show=(text,streaming,kind)=>root.render(<Feed {...{text,streaming,kind}}/>);`
  }, logLevel: "silent", jsx: "automatic", bundle: true, write: false, define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "stub", setup(b) {
    b.onResolve({ filter: /.*/ }, a => stubs[a.path] ? { path: a.path, namespace: "stub" } : null);
    b.onLoad({ filter: /.*/, namespace:"stub" }, a => ({ contents: stubs[a.path] }));
  }}],
});
// An audible 800 ms tone. Enough queued playback to cover a 1 second server
// wait for clip four after the first three clips have been prepared.
const sr = 16000, n = sr * 0.8, wav = Buffer.alloc(44 + n * 2);
wav.write("RIFF"); wav.writeUInt32LE(wav.length - 8, 4); wav.write("WAVEfmt ",8);
wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
wav.writeUInt32LE(sr,24); wav.writeUInt32LE(sr * 2,28); wav.writeUInt16LE(2,32);
wav.writeUInt16LE(16,34); wav.write("data",36); wav.writeUInt32LE(n * 2,40);
for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(3000 * Math.sin(i * Math.PI / 20)), 44 + i * 2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined) });
const text = "ลองกดโน้ตโดกับโน้ตซอลพร้อมกันอย่างช้า ๆ ก่อน จากนั้นค่อยฝึกเปลี่ยนคอร์ดด้วยมือขวา ให้สังเกตว่าเสียงเปลี่ยนไปอย่างไร แล้วลองเล่นใหม่อีกสองรอบ";
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  const page = await browser.newPage({ viewport: {width:390, height:800}, hasTouch: true });
  const errors = [], calls = [];
  page.on("pageerror", e => errors.push(String(e)));
  await page.route("**/*", async r => {
    if (r.request().isNavigationRequest()) return r.fulfill({contentType:"text/html",body:'<div id="chat"></div>'});
    if (!r.request().url().endsWith("/tts")) return r.abort();
    if (r.request().method() === "POST") {
      calls.push(r.request().postDataJSON().text);
      await delay(1000);
    }
    return r.fulfill({json:{audio:wav.toString("base64")}});
  });
  await page.goto("https://voice.test/");
  await page.addScriptTag({ content: app.outputFiles[0].text });
  await page.evaluate(() => {
    window.events = [];
    window.addEventListener("click", () => { window.tapAt = performance.now(); }, true);
    const orig = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when, offset, length) {
      const ac = this.context;
      window.events.push({ when, end:when + length / this.playbackRate.value,
        wait:performance.now() - window.tapAt + Math.max(0, when - ac.currentTime) * 1000 });
      return orig.call(this,when,offset,length);
    };
  });
  for (const kind of ["locked","history","lesson"]) {
    await page.evaluate(([t,k]) => window.show(t,false,k), [text, kind]);
    await page.waitForTimeout(310);
    assert.equal(calls.length,0,kind + " must not pay on display");
  }
  await page.evaluate(t => window.show(t.slice(0,-12), true), text);
  await page.waitForTimeout(2020);
  const prepared = calls.length;
  assert.equal(await page.locator(".bspk").count(),0,"a partial reply is never presented as a complete recording");
  await page.evaluate(t => window.show(t,false), text);
  await page.locator(".bspk").first().tap();
  await page.waitForFunction(() => window.events.length > 0, undefined, {timeout:6000});
  await page.waitForFunction(() => !document.querySelector(".bspk.on"), undefined, {timeout:12000});
  const events = await page.evaluate(() => window.events);
  const gap = Math.max(0, ...events.slice(1).map((ev,i) => ev.when - events[i].end));
  const uttered = calls.map(x => x.split('"')[1]).join("").replace(/\s/g,"");
  console.log({ simulatedNetworkMs:1000, prepared, clips:events.length, requests:calls.length, firstScheduledMs:Math.round(events[0].wait), maxJoinGapMs:Math.round(gap*1000) });
  assert.deepEqual(errors, []);
  assert.equal(prepared,3);
  assert.equal(new Set(calls).size,calls.length);
  assert.equal(events.length,calls.length);
  assert.ok(events.length>3);
  assert.equal(uttered,text.replace(/\s/g,""));
  assert.ok(events[0].wait<180,"a prepared voice starts quickly");
  assert.ok(gap<0.001,"sample-clock joins");
  const count = calls.length;
  await page.locator(".bspk").first().tap();
  await page.waitForFunction(n=>window.events.length>n,events.length);
  await page.locator(".bspk").first().tap();
  await page.waitForTimeout(500);
  assert.equal(calls.length,count,"replay is free of cloud requests");
  assert.equal(await page.locator(".bspk.on").count(),0);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.tg_tts_round).n),2);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.tg_tts_pf_day).n),1);
  // A signed-in local lesson is prepared only for a recent listener, using
  // one of the same daily slots. Simulate the next day's free rounds.
  await page.evaluate(() => {
    localStorage.removeItem("tg_tts_round");
    window.show("วันนี้ฝึกจับคอร์ดซีกัน ลองวางนิ้วหัวแม่มือลงก่อน",false,"lesson");
  });
  await page.waitForTimeout(1350);
  assert.ok(calls.length>count && calls.length<=count+3);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.tg_tts_pf_day).n),2);
  assert.equal(await page.evaluate(()=>localStorage.getItem("tg_tts_round")),null);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
