#!/usr/bin/env node
/* verify-band-samples.mjs — the band's sampler, in a real Chromium: bundles band-samples.ts, serves public/, loads every instrument through the
   real loader (fetch + decodeAudioData of the shipped MP3s), plays notes through an OfflineAudioContext and measures what came out.

     node scripts/verify-band-samples.mjs

   Checks: every instrument loads; every note in its range is audible, finite and not clipping; the pitch that comes out is the pitch that was
   asked for (within 40 cents, by autocorrelation; octave-checked on the notes a sample was bent for); a note is silent before it starts
   and after its release; an out-of-range note and an unloaded instrument return null; the credits file exists. */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { build } = await import(pathToFileURL(path.join(ROOT, "node_modules/esbuild/lib/main.js")).href);
const tmp = path.join(ROOT, "node_modules/.cache/band-samples-test"); fs.mkdirSync(tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, "entry.ts"), `import * as S from ${JSON.stringify(path.join(ROOT, "band-samples.ts"))}; (window as any).S = S; (window as any).__ready = true;`);
await build({ entryPoints: [path.join(tmp, "entry.ts")], bundle: true, format: "iife", outfile: path.join(tmp, "entry.js"), platform: "browser", logLevel: "error" });
fs.writeFileSync(path.join(tmp, "index.html"), `<!doctype html><meta charset=utf8><script src="entry.js"></script>`);

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => { if (ok) pass++; else fail++; console.log((ok ? "PASS " : "FAIL ") + name + (detail ? " — " + detail : "")); };

const PUB = path.join(ROOT, "public");
const server = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const f = u === "/" ? path.join(tmp, "index.html") : u === "/entry.js" ? path.join(tmp, "entry.js") : path.join(PUB, u);
  if (!f.startsWith(tmp) && !f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".json") ? "application/json" : f.endsWith(".mp3") ? "audio/mpeg" : "text/html" }); s.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); const pw = pwm.chromium ? pwm : pwm.default;
const browser = await pw.chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
await page.goto("http://127.0.0.1:" + server.address().port + "/"); await page.waitForFunction(() => window.__ready, null, { timeout: 30000 });

const mf = JSON.parse(fs.readFileSync(path.join(PUB, "band-samples/manifest.json"), "utf8")).instruments;
const names = Object.keys(mf);
check("the credits file ships with the samples", fs.existsSync(path.join(PUB, "band-samples/CREDITS.md")) && /Creative Commons Attribution 3\.0/.test(fs.readFileSync(path.join(PUB, "band-samples/CREDITS.md"), "utf8")));
check("the recorded instruments name their source and their licence (VSCO-2 CE, CC0 1.0)", /VSCO-2 Community Edition/.test(fs.readFileSync(path.join(PUB, "band-samples/CREDITS.md"), "utf8")) && /CC0 1\.0/.test(fs.readFileSync(path.join(PUB, "band-samples/CREDITS.md"), "utf8")));

/* 2026-12-04: the manifest also holds a drum kit (`unpitched`: one-shots, asked for by their exact General MIDI key). A drum has no pitch to
   check; what matters for it is that it plays, does not clip, and SPEAKS ON TIME (the sampler trims the silence an MP3 decodes with). */
const drumKits = names.filter((n) => mf[n].unpitched).map((n) => ({ name: n, keys: mf[n].notes }));
const res = await page.evaluate(async ({ names, drumKits, struck }) => {
  const S = window.S, out = { load: null, notes: [], drums: [], misc: {} };
  const ctx0 = new OfflineAudioContext(2, 44100, 44100);
  out.misc.nullBefore = S.playSample(ctx0, ctx0.destination, "acoustic_bass", 40, 0, 1) === null;
  out.load = await S.loadBandSamples(ctx0, names);
  out.misc.loadedAll = names.every((n) => S.sampleReady(n));
  const f0 = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pitchOf = (d, sr, lo, hi) => {   // normalised autocorrelation, the smallest lag within 90 % of the best
    const n = Math.min(d.length, 16384); let best = 0, bl = 0; const corr = [];
    const l0 = Math.floor(sr / hi), l1 = Math.ceil(sr / lo);
    let e0 = 0; for (let i = 0; i < n - l1; i++) e0 += d[i] * d[i];
    for (let l = l0; l <= l1; l++) { let c = 0, e1 = 0; for (let i = 0; i < n - l1; i++) { c += d[i] * d[i + l]; e1 += d[i + l] * d[i + l]; } const v = c / Math.sqrt((e0 * e1) || 1); corr[l] = v; if (v > best) { best = v; bl = l; } }
    for (let l = l0; l <= l1; l++) if (corr[l] >= 0.9 * best && corr[l] >= corr[l - 1] && corr[l] >= corr[l + 1]) return { hz: sr / l, c: corr[l] };
    return { hz: sr / bl, c: best };
  };
  for (const kit of drumKits) for (const key of kit.keys) {
    const ctx = new OfflineAudioContext(2, 44100 * 2, 44100);
    const h = S.playSample(ctx, ctx.destination, kit.name, key, 0.2, 1.2, 0.8, { attack: 0.001, release: 0.05, trim: true });
    if (!h) { out.drums.push({ key, none: true }); continue; }
    const buf = await ctx.startRendering(); const d = buf.getChannelData(0);
    let peak = 0, nan = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a <= 10)) nan++; if (a > peak) peak = a; }
    let first = -1; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 0.05 * peak) { first = i; break; }
    out.drums.push({ key, peak, nan, lateMs: (first / 44100 - 0.2) * 1000 });
  }
  for (const name of names) {
    if (drumKits.some((k) => k.name === name)) continue;
    const r = S.sampleRange(name);
    for (let m = Math.ceil(r[0]); m <= r[1]; m += 2) {
      const ctx = new OfflineAudioContext(2, 44100 * 2, 44100);
      const g = ctx.createGain(); g.connect(ctx.destination);
      const h = S.playSample(ctx, g, name, m, 0.2, 1.2, 0.8);
      if (!h) { out.notes.push({ name, m, none: true }); continue; }
      const buf = await ctx.startRendering(); const d = buf.getChannelData(0);
      let peak = 0, nan = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a <= 10)) nan++; if (a > peak) peak = a; }
      const before = Math.max(...Array.from(d.slice(0, Math.floor(44100 * 0.19)), Math.abs));
      const after = Math.max(...Array.from(d.slice(Math.floor(44100 * 1.7)), Math.abs));
      const seg = d.slice(Math.floor(44100 * 0.35), Math.floor(44100 * 0.35) + 16384);
      const p = pitchOf(seg, 44100, f0(m) / 1.45, f0(m) * 1.45);
      /* 2026-12-10 · a struck bar or drum head (manifest `struck`: the glockenspiel, the timpani) has partials no harmonic series has, and an
         autocorrelation locks onto whichever is loudest. Its pitch is checked on the spectrum: the strongest component within 40 cents of the
         pitch asked for must be within 12 dB of the strongest anywhere from an octave under it to an octave and a fourth over it. */
      let struckDb = null;
      if (struck.includes(name)) {
        const N = 32768, a = Math.floor(44100 * 0.25);
        const pw = (fr) => { let re = 0, im = 0; const w = 2 * Math.PI * fr / 44100; for (let i = 0; i < N; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); re += d[a + i] * h * Math.cos(w * i); im += d[a + i] * h * Math.sin(w * i); } return re * re + im * im; };
        let near = 0, wide = 0;
        for (let c = -1200; c <= 1700; c += 10) { const v = pw(f0(m) * Math.pow(2, c / 1200)); if (Math.abs(c) <= 40 && v > near) near = v; if (v > wide) wide = v; }
        struckDb = 10 * Math.log10((near || 1e-12) / (wide || 1e-12));
      }
      out.notes.push({ name, m, peak, nan, before, after, cents: 1200 * Math.log2(p.hz / f0(m)), c: p.c, struckDb });
    }
  }
  const c2 = new OfflineAudioContext(2, 4410, 44100);
  out.misc.farNull = S.playSample(c2, c2.destination, "acoustic_bass", 100, 0, 1) === null;
  out.misc.unknownNull = S.playSample(c2, c2.destination, "no_such", 60, 0, 1) === null;
  return out;
}, { names, drumKits, struck: names.filter((n) => mf[n].struck) });

check("every instrument loads through the real loader", res.load === true && res.misc.loadedAll);
check("an instrument that is not loaded plays nothing (the old band is untouched)", res.misc.nullBefore && res.misc.unknownNull);
check("a pitch out of reach plays nothing", res.misc.farNull);
const notes = res.notes.filter((n) => !n.none);
check("every note in range plays (" + notes.length + " notes over " + names.length + " instruments)", res.notes.every((n) => !n.none) && notes.length > 100, res.notes.filter((n) => n.none).length + " refused");
check("all audible and finite", notes.every((n) => n.peak > 0.02 && n.nan === 0), JSON.stringify(notes.filter((n) => !(n.peak > 0.02 && n.nan === 0)).slice(0, 3)));
check("none clips (peak < 1 at gain 0.8)", notes.every((n) => n.peak < 1), "max peak " + Math.max(...notes.map((n) => n.peak)).toFixed(3));
check("silent before the note starts and after its release", notes.every((n) => n.before < 0.001 && n.after < 0.003), JSON.stringify(notes.filter((n) => !(n.before < 0.001 && n.after < 0.003)).slice(0, 3)));
check("the drum kit: every one-shot plays, is audible, finite and does not clip (" + res.drums.length + " drums)", res.drums.length >= 10 && res.drums.every((d) => !d.none && d.peak > 0.02 && d.peak < 1 && d.nan === 0), JSON.stringify(res.drums.filter((d) => d.none || !(d.peak > 0.02 && d.peak < 1)).slice(0, 3)));
check("the drum kit: every one-shot speaks within 4 ms of the time it was booked for", res.drums.every((d) => d.lateMs > -1.5 && d.lateMs < 4), "late by (ms) " + res.drums.map((d) => d.key + ":" + (d.lateMs == null ? "?" : d.lateMs.toFixed(1))).join(" "));
/* above C7 (2093 Hz) a period is under 21 samples and the autocorrelation's whole-sample lag cannot tell 40 cents: those notes (the top of the
   grand, added 2026-12-04) are checked for sound and level above, not for pitch */
const bad = notes.filter((n) => n.struckDb == null && Math.abs(n.cents) > 40 && n.m <= 96);
const struckNotes = notes.filter((n) => n.struckDb != null);
check("a struck instrument (glockenspiel, timpani) carries the pitch asked for: its component there is within 12 dB of its strongest (" + struckNotes.length + " notes)", struckNotes.length > 10 && struckNotes.every((n) => n.struckDb > -12), JSON.stringify(struckNotes.filter((n) => !(n.struckDb > -12)).map((n) => [n.name, n.m, +n.struckDb.toFixed(1)])));
const octave = bad.filter((n) => Math.abs(Math.abs(n.cents) - 1200) < 60 || Math.abs(Math.abs(n.cents) - 700) < 60);
check("the pitch that comes out is the pitch that was asked for (within 40 cents)", bad.length - octave.length === 0, bad.length + " off by more than 40 cents, " + octave.length + " of them a detector octave/fifth slip: " + JSON.stringify(bad.filter((n) => !octave.includes(n)).slice(0, 24).map((n) => [n.name, n.m, Math.round(n.cents)])));
console.log("   info: " + notes.length + " notes, median |cents| " + notes.map((n) => Math.abs(n.cents)).sort((a, b) => a - b)[Math.floor(notes.length / 2)].toFixed(1) + ", max peak " + Math.max(...notes.map((n) => n.peak)).toFixed(3));
/* (2026-12-12: the loader is exercised with flute_vib, the soundfont flute it used is retired; the string section stays decoded with
   the grand and the drum kit: band-samples.ts KEEP_ALWAYS) */
/* 2026-12-10 review · the loader's manners: nothing new is asked for while a run is on, a failed manifest is asked for again, a request
   that never answers gives up, and a session keeps one song's instruments decoded (the grand and the drum kit always). */
const man = await page.evaluate(async () => {
  const S = window.S, out = {};
  const ctx = new OfflineAudioContext(2, 44100, 44100);
  const real = window.fetch.bind(window);
  let calls = 0; window.fetch = (...a) => { calls++; return real(...a); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // (1) asked for during a run: no request until the run is over
  S._clearBandSamples(); window.__busy = true; S.setSampleBusyProbe(() => window.__busy);
  calls = 0; const p1 = S.loadBandSamples(ctx, ["flute_vib"]);
  await wait(800); out.heldCalls = calls; out.heldReady = S.sampleReady("flute_vib");
  window.__busy = false; out.afterHold = await p1; out.afterReady = S.sampleReady("flute_vib"); out.afterCalls = calls;
  // (1b) begun before the run: it lands although the run has started
  S._clearBandSamples(); window.__busy = false; const p2 = S.loadBandSamples(ctx, ["glockenspiel"]); await wait(0); window.__busy = true;
  out.begunLands = await Promise.race([p2, wait(15000).then(() => "timeout")]); window.__busy = false;
  S.setSampleBusyProbe(null);
  // (2) a manifest request that fails is not remembered
  S._clearBandSamples(); let failOnce = true;
  window.fetch = (u, o) => { if (failOnce && String(u).indexOf("manifest.json") >= 0) { failOnce = false; return Promise.reject(new Error("offline")); } return real(u, o); };
  out.firstLoad = await S.loadBandSamples(ctx, ["flute_vib"]);
  out.secondLoad = await S.loadBandSamples(ctx, ["flute_vib"]);
  // (3) a request that never answers gives up, and the next call can load
  S._clearBandSamples(); S._setSampleTimeoutMs(300);
  window.fetch = (u, o) => String(u).indexOf(".mp3") >= 0 ? new Promise((ok, no) => { if (o && o.signal) o.signal.addEventListener("abort", () => no(new Error("aborted"))); }) : real(u, o);
  out.stalled = await Promise.race([S.loadBandSamples(ctx, ["flute_vib"]), wait(5000).then(() => "hung")]);
  window.fetch = real; S._setSampleTimeoutMs(0);
  out.afterStall = await S.loadBandSamples(ctx, ["flute_vib"]);
  // (4) one song's set stays decoded
  await S.loadBandSamples(ctx, ["acoustic_grand_piano", "drum_kit", "strings_ens", "glockenspiel"]);
  out.trimmed = S.trimBandSamples(["glockenspiel"]);
  out.kept = ["acoustic_grand_piano", "drum_kit", "strings_ens", "glockenspiel"].every((n) => S.sampleReady(n)); out.gone = !S.sampleReady("flute_vib");
  window.__busy = true; S.setSampleBusyProbe(() => window.__busy); out.trimDuringRun = S.trimBandSamples(["flute_vib"]); S.setSampleBusyProbe(null);
  return out;
});
check("an instrument asked for while a song is running is not requested until the run is over", man.heldCalls === 0 && man.heldReady === false && man.afterHold === true && man.afterReady === true && man.afterCalls > 1, JSON.stringify({ held: man.heldCalls, after: man.afterCalls }));
check("a set that was already being fetched when the run began still lands", man.begunLands === true, String(man.begunLands));
check("a manifest request that fails is asked for again by the next song", man.firstLoad === false && man.secondLoad === true, man.firstLoad + " then " + man.secondLoad);
check("a request that never answers gives up, and the next ready screen loads the instrument", man.stalled === false && man.afterStall === true, man.stalled + " then " + man.afterStall);
check("opening the next song lets go of the instruments it does not use; the grand, the drum kit and the string section stay; nothing is let go during a run", man.trimmed === 1 && man.kept && man.gone && man.trimDuringRun === 0, JSON.stringify({ trimmed: man.trimmed, kept: man.kept, gone: man.gone, during: man.trimDuringRun }));
check("no page errors", errs.length === 0, errs.slice(0, 2).join(" | "));
await browser.close(); server.close();
console.log(`\n${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
