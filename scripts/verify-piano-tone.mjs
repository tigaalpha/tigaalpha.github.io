#!/usr/bin/env node
/* verify-piano-tone.mjs — the player's own piano (piano-voice.ts), rendered in a real Chromium on an OfflineAudioContext and measured.

     node scripts/verify-piano-tone.mjs            (the checks)
     DIAG=1 node scripts/verify-piano-tone.mjs     (also the per-note table PIANO_SAMPLE_K is calibrated from)

   Two voices are tested: the MODELLED one (what sounds before the samples load, offline, and what the band's 12 dB rule is measured against in
   scripts/band-audio-lab.mjs) and the SAMPLED grand (public/band-samples/acoustic_grand_piano through the real loader).

   The model: its partials are inharmonic and rise with the register; the fundamental peaks where it always has (0.33 x velocity); the decay has
   two stages; a soft key is darker, not only quieter; a note with a length is damped at its end and a held key rings out and ends by itself;
   nothing clips and nothing is NaN. The samples: every key from C2 to C8 plays; the note speaks within a few ms of the time asked for; around
   its fundamental a sampled note carries the same energy as the modelled one (within the limits below, so the band's level rule, measured on the
   model, holds for the samples too); a held sampled key ends; the release closes it.

   Nobody listens to this: it measures level, spectrum and timing, not beauty. Needs Playwright + Chromium and esbuild. */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { build } = await import(pathToFileURL(path.join(ROOT, "node_modules/esbuild/lib/main.js")).href);
const tmp = path.join(ROOT, "node_modules/.cache/piano-tone-test"); fs.mkdirSync(tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, "entry.ts"), `import * as P from ${JSON.stringify(path.join(ROOT, "piano-voice.ts"))}; import * as S from ${JSON.stringify(path.join(ROOT, "band-samples.ts"))}; (window as any).P = P; (window as any).S = S; (window as any).__ready = true;`);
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
let pwm;
try { pwm = await import("playwright"); } catch (e) {
  try { pwm = await import(pathToFileURL(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright/index.js")).href); }
  catch (e2) { console.error("Playwright is not installed: this check did NOT run."); process.exit(1); }
}
const pw = pwm.chromium ? pwm : pwm.default;
const browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined) });
const page = await browser.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
await page.goto("http://127.0.0.1:" + server.address().port + "/"); await page.waitForFunction(() => window.__ready, null, { timeout: 30000 });

const res = await page.evaluate(async () => {
  const P = window.P, S = window.S, SR = 44100, out = { rows: [], model: {}, misc: {} };
  const f0 = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const noiseOf = (ctx) => { const b = ctx.createBuffer(1, Math.floor(SR * 0.3), SR), d = b.getChannelData(0); let s = 12345; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; } return b; };
  const fft = (re, im) => { const m = re.length; for (let i = 1, j = 0; i < m; i++) { let bit = m >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= m; len <<= 1) { const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < m; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
  /* one note, rendered: returns its samples */
  async function note(m, o) {
    const ctx = new OfflineAudioContext(1, Math.round(SR * (o.secs || 2.5)), SR);
    const v = P.pianoNote(ctx, ctx.destination, f0(m), 0.1, { dur: o.dur, velocity: o.velocity == null ? 1 : o.velocity, noise: noiseOf(ctx), sampled: !!o.sampled });
    if (o.releaseAt != null) for (const { osc, g } of v) { g.gain.cancelScheduledValues(o.releaseAt); g.gain.setTargetAtTime(0.0001, o.releaseAt, 0.04); try { osc.stop(o.releaseAt + 0.3); } catch (e) {} }
    const d = (await ctx.startRendering()).getChannelData(0);
    return { d, voices: v.length };
  }
  const stats = (d, m) => {
    let peak = 0, nan = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a <= 10)) nan++; if (a > peak) peak = a; }
    let first = -1; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 0.05 * peak) { first = i; break; }
    const N = 1 << 16, re = new Float32Array(N), im = new Float32Array(N), n = Math.min(N, d.length);
    for (let i = 0; i < n; i++) re[i] = d[i];
    fft(re, im);
    const hz = SR / N, f = f0(m);
    const e = (lo, hi) => { let s = 0; for (let k = Math.max(1, Math.round(lo / hz)); k <= Math.min(N / 2 - 1, Math.round(hi / hz)); k++) s += re[k] * re[k] + im[k] * im[k]; return 10 * Math.log10(s / N + 1e-20); };
    let tot = 0, cen = 0; for (let k = 1; k < N / 2; k++) { const p = re[k] * re[k] + im[k] * im[k]; tot += p; cen += p * k * hz; }
    const rms = (a, b) => { let s = 0, c = 0; for (let i = Math.floor(a * SR); i < Math.min(d.length, Math.floor(b * SR)); i++) { s += d[i] * d[i]; c++; } return 20 * Math.log10(Math.sqrt(s / Math.max(1, c)) + 1e-9); };
    return { peak, nan, lateMs: (first / SR - 0.1) * 1000, fund: e(f / 1.0595, f * 1.0595), upper: e(f * 1.5, 12000), all: 10 * Math.log10(tot / N + 1e-20), centroid: cen / (tot || 1), rms };
  };
  // the model
  const md = P.pianoModel(f0(60), 1);
  out.model.partials = md.partials.map((p) => ({ n: p.n, ratio: p.f / f0(60), amp: p.amp }));
  out.model.B = [36, 60, 84].map((m) => P.pianoModel(f0(m), 1).B);
  out.model.bright = [0.3, 1].map((v) => P.pianoModel(f0(60), v).partials[3].amp);
  { const a = await note(60, { dur: 0.6, sampled: false }), s = stats(a.d, 60); out.model.c4 = { peak: s.peak, nan: s.nan, lateMs: s.lateMs, voices: a.voices, afterDb: s.rms(0.1 + 0.6 + 0.3, 0.1 + 0.6 + 0.6) }; }
  { const a = await note(60, { dur: null, sampled: false, secs: 16 }), s = stats(a.d, 60); out.model.held = { early: s.rms(0.1, 0.16), mid: s.rms(0.4, 0.6), late: s.rms(2.0, 2.2), end: s.rms(15.2, 15.9), nan: s.nan }; }
  { const a = await note(60, { dur: null, sampled: false, secs: 3, releaseAt: 1.0 }), s = stats(a.d, 60); out.model.released = { before: s.rms(0.8, 1.0), after: s.rms(1.35, 1.6) }; }
  { const soft = stats((await note(60, { dur: 0.6, velocity: 0.3, sampled: false })).d, 60), hard = stats((await note(60, { dur: 0.6, velocity: 1, sampled: false })).d, 60); out.model.vel = { softPeak: soft.peak, hardPeak: hard.peak, softUpper: soft.upper - soft.fund, hardUpper: hard.upper - hard.fund }; }
  { const lo = await note(36, { dur: 0.5, sampled: false }), hi = await note(108, { dur: 0.5, sampled: false }); out.model.ends = { lo: stats(lo.d, 36).peak, hi: stats(hi.d, 108).peak, nan: stats(lo.d, 36).nan + stats(hi.d, 108).nan }; }
  // a chord of four keys at full velocity: the sum the bus ceiling has to take
  { const ctx = new OfflineAudioContext(1, SR * 2, SR); for (const m of [60, 64, 67, 72]) P.pianoNote(ctx, ctx.destination, f0(m), 0.1, { dur: 0.8, velocity: 1, noise: noiseOf(ctx), sampled: false }); const d = (await ctx.startRendering()).getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); out.model.chordPeak = pk; }
  // the samples
  const c0 = new OfflineAudioContext(1, SR, SR);
  out.misc.before = P.pianoNote(c0, c0.destination, f0(60), 0, { dur: 0.3, sampled: true }).length;      // not loaded yet: the model (several voices)
  out.misc.loaded = await S.loadBandSamples(c0, [P.PIANO_SAMPLE]);
  out.misc.K = P.PIANO_SAMPLE_K;
  for (let m = 36; m <= 108; m++) {
    const a = await note(m, { dur: 0.6, sampled: false }), b = await note(m, { dur: 0.6, sampled: true });
    const sa = stats(a.d, m), sb = stats(b.d, m);
    out.rows.push({ m, mPeak: sa.peak, sPeak: sb.peak, dFund: sb.fund - sa.fund, dAll: sb.all - sa.all, lateMs: sb.lateMs, voices: b.voices, nan: sb.nan, afterDb: sb.rms(0.1 + 0.6 + 0.35, 0.1 + 0.6 + 0.6), mCen: sa.centroid, sCen: sb.centroid });
  }
  { const a = await note(60, { dur: null, sampled: true, secs: 5 }), s = stats(a.d, 60); out.misc.heldEnd = s.rms(4.2, 4.9); out.misc.heldMid = s.rms(0.3, 0.6); }
  { const a = await note(60, { dur: null, sampled: true, secs: 3, releaseAt: 1.0 }), s = stats(a.d, 60); out.misc.rel = { before: s.rms(0.8, 1.0), after: s.rms(1.35, 1.6) }; }
  { const soft = stats((await note(60, { dur: 0.6, velocity: 0.3, sampled: true })).d, 60), hard = stats((await note(60, { dur: 0.6, velocity: 1, sampled: true })).d, 60); out.misc.vel = { softPeak: soft.peak, hardPeak: hard.peak, softCen: soft.centroid, hardCen: hard.centroid }; }
  { const ctx = new OfflineAudioContext(1, SR * 2, SR); for (const m of [60, 64, 67, 72]) P.pianoNote(ctx, ctx.destination, f0(m), 0.1, { dur: 0.8, velocity: 1, sampled: true }); const d = (await ctx.startRendering()).getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); out.misc.chordPeak = pk; }
  return out;
});

const M = res.model, db = (x) => 20 * Math.log10(x + 1e-12), med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
check("model: partials are inharmonic, sharper the higher they are (a stiff string, not a drawbar)", M.partials.length >= 6 && M.partials.every((p, i) => p.n === 1 ? Math.abs(p.ratio - 1) < 0.001 : p.ratio > p.n && (p.ratio / p.n) > (M.partials[i - 1].ratio / M.partials[i - 1].n)), M.partials.map((p) => p.ratio.toFixed(3)).join(" "));
check("model: inharmonicity grows with the register", M.B[0] < M.B[1] && M.B[1] < M.B[2], M.B.map((b) => b.toExponential(1)).join(" < "));
check("model: the level is the reference it always was (a C4 at full velocity peaks between 0.33 and 0.75)", M.c4.peak >= 0.33 && M.c4.peak <= 0.75 && M.c4.nan === 0, `peak ${M.c4.peak.toFixed(3)}, ${M.c4.voices} voices`);
check("model: the note speaks at once", M.c4.lateMs > -0.5 && M.c4.lateMs < 5, M.c4.lateMs.toFixed(1) + " ms");
check("model: a note with a length is damped at its end (60 dB down 0.3 s after it)", M.c4.afterDb < db(M.c4.peak) - 55, M.c4.afterDb.toFixed(1) + " dB");
check("model: two-stage decay (the prompt sound falls faster than the aftersound)", (M.held.early - M.held.mid) / 0.4 > 2 * (M.held.mid - M.held.late) / 1.6 && M.held.mid > M.held.late && M.held.nan === 0, `${M.held.early.toFixed(1)} -> ${M.held.mid.toFixed(1)} -> ${M.held.late.toFixed(1)} dB at 0.03 / 0.4 / 2 s`);
check("model: a held key rings out and ends by itself (silent 15 s on)", M.held.end < -85, M.held.end.toFixed(1) + " dB");
check("model: letting go closes the note", M.released.after < M.released.before - 30, `${M.released.before.toFixed(1)} -> ${M.released.after.toFixed(1)} dB`);
check("model: a soft key is darker, not only quieter", M.vel.softPeak < M.vel.hardPeak * 0.45 && M.vel.softUpper < M.vel.hardUpper - 3, `upper partials against the fundamental: soft ${M.vel.softUpper.toFixed(1)} dB, hard ${M.vel.hardUpper.toFixed(1)} dB`);
check("model: the lowest and the highest key play and stay finite", M.ends.lo > 0.1 && M.ends.hi > 0.1 && M.ends.nan === 0, `C2 ${M.ends.lo.toFixed(2)}, C8 ${M.ends.hi.toFixed(2)}`);
console.log(`   info: a four-key chord at full velocity sums to a peak of ${M.chordPeak.toFixed(2)} modelled, ${res.misc.chordPeak.toFixed(2)} sampled (the bus ceiling takes it from there)`);

const R = res.rows, mid = R.filter((r) => r.m >= 48 && r.m <= 84);        // C3-C6: where the tunes of the app are
check("samples: not loaded -> the model plays; loaded through the real loader", res.misc.before > 1 && res.misc.loaded === true);
check("samples: every key from C2 to C8 plays from a sample, finite", R.length === 73 && R.every((r) => r.voices === 1 && r.nan === 0 && r.sPeak > 0.02), JSON.stringify(R.filter((r) => !(r.voices === 1 && r.sPeak > 0.02)).slice(0, 3)));
check("samples: the key speaks within 6 ms", R.every((r) => r.lateMs > -1.5 && r.lateMs < 6), "latest " + Math.max(...R.map((r) => r.lateMs)).toFixed(1) + " ms");
check("samples: around the fundamental a sampled note has the model's energy (median within 2.5 dB over C3-C6)", Math.abs(med(mid.map((r) => r.dFund))) <= 2.5, "median " + med(mid.map((r) => r.dFund)).toFixed(2) + " dB (K = " + res.misc.K + ")");
check("samples: ...and no key in C3-C6 is more than 5 dB under the model there (the band's 12 dB rule is measured on the model)", mid.every((r) => r.dFund >= -5), "lowest " + Math.min(...mid.map((r) => r.dFund)).toFixed(1) + " dB at midi " + mid.slice().sort((a, b) => a.dFund - b.dFund)[0].m);
check("samples: no single note peaks above 0.85", R.every((r) => r.sPeak < 0.85), "max " + Math.max(...R.map((r) => r.sPeak)).toFixed(2));
check("samples: a note with a length is closed after it", R.every((r) => r.afterDb < -60), "loudest tail " + Math.max(...R.map((r) => r.afterDb)).toFixed(1) + " dB");
check("samples: a held key rings and ends with the recording", res.misc.heldMid > -45 && res.misc.heldEnd < -80, `${res.misc.heldMid.toFixed(1)} dB then ${res.misc.heldEnd.toFixed(1)} dB`);
check("samples: letting go closes the note", res.misc.rel.after < res.misc.rel.before - 30, `${res.misc.rel.before.toFixed(1)} -> ${res.misc.rel.after.toFixed(1)} dB`);
check("samples: a soft key is quieter and darker", res.misc.vel.softPeak < res.misc.vel.hardPeak * 0.5 && res.misc.vel.softCen < res.misc.vel.hardCen, `centroid ${Math.round(res.misc.vel.softCen)} Hz soft, ${Math.round(res.misc.vel.hardCen)} Hz hard`);
check("no page errors", errs.length === 0, errs.slice(0, 2).join(" | "));
if (process.env.DIAG) console.table(R.filter((r) => r.m % 3 === 0).map((r) => ({ midi: r.m, modelPeak: +r.mPeak.toFixed(3), samplePeak: +r.sPeak.toFixed(3), dFund: +r.dFund.toFixed(1), dAll: +r.dAll.toFixed(1), lateMs: +r.lateMs.toFixed(1), modelCentroid: Math.round(r.mCen), sampleCentroid: Math.round(r.sCen) })));
await browser.close(); server.close();
console.log(`\n${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
