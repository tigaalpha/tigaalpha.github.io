// Built app + landing, local-only: no real auth, referral claims, messages or social shares.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const dist = path.join(root, "dist"), land = path.join(root, "dist-landing");
const types = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".webp":"image/webp", ".woff2":"font/woff2", ".mp3":"audio/mpeg" };
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost").pathname;
  const match=/^\/landing(?:-([a-z]{2}))?\/(.*)$/.exec(u);
  const dir=match?land:dist, part=match?match[2]:u.slice(1);
  const fp=path.resolve(dir,part|| (match?"index.template.html":"index.html"));
  if (!fp.startsWith(dir+"/")||!fs.existsSync(fp)) {res.writeHead(404);res.end("missing");return;}
  res.setHeader("Content-Type",types[path.extname(fp)]||"application/octet-stream");
  if(match&&!part){const html=fs.readFileSync(fp,"utf8").replace(/<html lang="[^"]+"/, '<html lang="'+(match[1]||"th")+'"');res.end(html);}
  else fs.createReadStream(fp).pipe(res);
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox","--disable-dev-shm-usage"]});
const errors=[];
async function visitor(){
 const ctx=await browser.newContext({locale:"th-TH",viewport:{width:390,height:844},serviceWorkers:"block"});
 await ctx.route("**/*", r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await ctx.addInitScript(()=>{
  if(!sessionStorage.getItem("test-seeded")){
   sessionStorage.setItem("test-seeded","1");
   localStorage.setItem("tg_my_ref","AB3K9XZ"); // stale account from shared browser
   localStorage.setItem("tg_consent",JSON.stringify({ v:"2026-11-26",a:0,m:0,t:1 }));
   localStorage.setItem("tg_pa_intro","1");
  }
  Object.defineProperty(navigator,"share",{configurable:true,value:async d=>{window.testShared=d;}});
 });
 const p=await ctx.newPage();p.on("pageerror",e=>errors.push(String(e)));
 return {ctx,p};
}
try{
 const {ctx,p}=await visitor();
 await p.goto(base+"/landing/?ref=BC4M9XY&utm_source=share&utm_medium=copy&utm_campaign=invite");
 const cta=p.locator("[data-share-guest-cta]");
 await cta.waitFor({timeout:30000});
 assert.match(await cta.textContent(),/ทดลองเรียน/);
 await cta.click();
 await p.waitForURL(u=>u.pathname==="/");
 await p.locator(".pathpage.path-v3").waitFor({timeout:30000});
 const incoming=new URL(p.url());
 assert.equal(incoming.hash,"#pathway");
 assert.equal(incoming.searchParams.get("ref"),"BC4M9XY");
 assert.equal(incoming.searchParams.get("utm_campaign"),"invite");
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("tg_ref")).c),"BC4M9XY");
 assert.equal(await p.evaluate(()=>Number(localStorage.getItem("tg_guest_uses")||0)),0);
 assert.equal(await p.locator(".mov.neon-chat.open").count(),0);
 await p.locator(".hamb").click();
 const share=p.locator("[data-share-invite]");await share.waitFor();
 assert.match(await share.textContent(),/แชร์ TIGA ALPHA/);await share.click();
 const shared=new URL(await p.evaluate(()=>window.testShared.url));
 assert.equal(shared.origin,"https://www.tigaalpha.com");assert.equal(shared.searchParams.get("utm_medium"),"native");
 assert.equal(shared.searchParams.get("utm_campaign"),"invite");assert.equal(shared.searchParams.has("ref"),false);
 assert.equal(await p.evaluate(()=>localStorage.getItem("tg_my_ref")),null);
 await ctx.close();
 for(const [path,pattern] of [["/landing-en/",/Try a lesson/],["/landing-de/",/Vor der Registrierung/]]){
  const v=await visitor();await v.p.goto(base+path+"?utm_source=share&utm_medium=copy");const el=v.p.locator("[data-share-guest-cta]");await el.waitFor({timeout:30000});assert.match(await el.textContent(),pattern);await v.ctx.close();
 }
 const control=await visitor();await control.p.goto(base+"/landing/?utm_source=other");
 await control.p.locator(".lp-herocta").waitFor({timeout:30000});
 assert.equal(await control.p.locator("[data-share-guest-cta]").count(),0);
 await control.ctx.close();
 assert.deepEqual(errors,[]);
 console.log("PASS: TH shared landing → actual guest Pathway, ref/UTM preserved, no start consumed, native mock share no stale member code; EN/DE localized CTA; nonshare control; zero page errors.");
}finally{await browser.close();server.close();}
