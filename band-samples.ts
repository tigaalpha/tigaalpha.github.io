/* band-samples.ts — a small sampler for the Play Along backing band (owner, 2026-10-31: the backing track has to stand beside a
   produced backing track).

   A band built only from oscillators and noise sounds like a synthesiser, whatever the arrangement; a produced backing track plays
   recorded or sampled instruments. This module plays real instrument samples (recordings of players from VSCO-2 Community Edition,
   CC0, and a few instruments of the FluidR3_GM soundfont, CC BY 3.0: see public/band-samples/CREDITS.md and
   scripts/build-band-samples.mjs) through the band's own bus: a note is kept every second to fourth semitone, and the nearest kept
   note is bent to the pitch asked for with playbackRate (by at most the manifest's `bend`).

   Rules this file obeys:
   - NOTHING is fetched from a third party: the files are the app's own (public/band-samples/), fetched when a song with a backing track is
     opened, never before, and a failure just means the band keeps its synthesised voice (every caller asks `sampleReady()` first);
     a STRING voice has no synthesised voice any more (2026-12-12): its part rests until its recording is there (play-along-band.ts).
   - It is an addition: a song with no style, or a browser that cannot use it, plays the old synthesised band exactly.
   - The caller owns mic-safety: a pitched sample is a pitched sound, so the band blacklists its pitch for the mic exactly as it does for the
     synthesised voices (this file only plays what it is told to).
   - Nothing allocates per frame: buffers are decoded once per instrument and shared. */

export const BAND_SAMPLES_CREDIT = "Instrument samples: VSCO-2 Community Edition (Versilian Studios), CC0 1.0; FluidR3_GM soundfont via gleitz/midi-js-soundfonts, CC BY 3.0";
export type SampleInst = "acoustic_bass" | "electric_bass_finger" | "electric_piano_1" | "acoustic_guitar_nylon" | "acoustic_grand_piano" | "drum_kit"
  | "flute_vib" | "glockenspiel" | "timpani" | "timpani_rr"
  | "strings_ens" | "strings_reg" | "strings_trem" | "strings_pizz" | "strings_pizz_rr" | "horn_sus" | "oboe_vib" | "brass_stab" | "harp_real";
/* 2026-12-10: RECORDINGS of real players (VSCO-2 Community Edition, CC0, see CREDITS.md): a flute with vibrato, a glockenspiel, timpani
   in two round-robin takes. They are sampled as the players were recorded (every third or fourth note), so the manifest gives each a
   `bend`: how many semitones the nearest kept note may be moved.
   2026-12-12 (owner: "use REAL string sounds, not synthesised synthesizer sounds"): the strings. `strings_ens` is the string section
   of the band, cellos, violas and violins LAYERED on every note and crossed over by register; `strings_reg` is the same notes read
   the other way, ONE section per note; `strings_trem` a tremolo the players bowed; `strings_pizz` / `strings_pizz_rr` pizzicato in
   two takes. With them a recorded French horn, oboe, concert harp and staccato brass. The soundfont's string ensemble, pizzicato,
   brass, harp and flute and the two separate section sets of 2026-12-10 are gone. */
/* THE STRING SECTION, in ONE place. Every sustained string voice of the band (the pad, the bed, the drone, the pedal, the counter-line,
   the cello answer, the practice hold) plays this set and no other. "strings_reg" is the other reading (the owner is auditioning
   both): changing this one word is the whole swap. The two sets have the same notes, the same length and the same level. */
export const STRING_SET: SampleInst = "strings_ens";
/* 2026-12-04: two more sets live here. `acoustic_grand_piano` is the PLAYER's own piano (piano-voice.ts plays it; the modelled voice there is what
   sounds until it is loaded). `drum_kit` is the soundfont's standard kit as one-shots, one file per General MIDI drum key (36 kick, 37 side stick,
   38 snare, 39 clap, 41 / 45 / 48 toms, 42 / 46 hats, 49 crash, 51 ride, 54 tambourine): a drum is asked for by its exact key and never bent
   unless the caller passes `rate`. */

type Inst = { notes: number[]; bufs: Map<number, AudioBuffer>; bend: number };
const BASE = "band-samples/";
let _manifest: Promise<Record<string, { notes: number[]; bend?: number }> | null> | null = null;
declare const __GRAND_KEYS__: string[];
const grandKeys = typeof __GRAND_KEYS__ === "undefined" ? null : __GRAND_KEYS__;
const _insts = new Map<string, Inst>();
const _loading = new Map<string, Promise<boolean>>();

function manifest(): Promise<Record<string, { notes: number[]; bend?: number }> | null> {
  if (!_manifest) {
    const p: Promise<Record<string, { notes: number[]; bend?: number }> | null> = (typeof fetch === "function" ? fetch(BASE + "manifest.json").then((r) => (r.ok ? r.json() : null)).then((j) => (j && j.instruments) || null) : Promise.resolve(null))
      .catch(() => null)
      /* a request that failed (no connection when the first song was opened) is not remembered: the next song asks again. It used to keep
         the null for the whole session, and every sampled instrument, the player's own grand included, stayed synthesised until a reload. */
      .then((m) => { if (!m && _manifest === p) _manifest = null; return m; });
    _manifest = p;
  }
  return _manifest;
}
/* "Nothing is fetched while a song is running" (the Play Along rule). The app gives this module a probe that says a run is on
   (use-play-along.ts: a run that is not paused). An instrument that is ASKED FOR while it says so (the player switches the metronome
   to the backing track in the middle of a song: about a hundred files) waits, and is fetched at the pause, the result screen or the
   next ready screen. A set that was already being fetched when the run began (Start pressed before the ready screen had finished) is
   left to land, as it always was: holding it back would keep that song on the synthesised band to its last bar. The probe is asked
   again twice a second while something waits (one timer for all of them, never per frame), so a state the app forgot to clear cannot
   lock the samples out. Without a probe nothing here changes. */
let _busy: (() => boolean) | null = null;
export function setSampleBusyProbe(fn: (() => boolean) | null) { _busy = typeof fn === "function" ? fn : null; }
function busyNow(): boolean { try { return !!(_busy && _busy()); } catch (_e) { return false; } }
const _idleWait: Array<() => void> = [];
let _idleTimer: any = null;
function idle(): Promise<void> {
  if (!busyNow()) return Promise.resolve();
  return new Promise((ok) => {
    _idleWait.push(ok);
    if (_idleTimer == null) _idleTimer = setInterval(() => {
      if (busyNow()) return;
      clearInterval(_idleTimer); _idleTimer = null;
      for (const f of _idleWait.splice(0)) { try { f(); } catch (_e) { /* a waiter that was dropped */ } }
    }, 500);
  });
}
/* One file. A request that never answers gives up after two minutes (long enough for the whole set on a slow phone connection, where
   every request shares the line), so the instrument's "loading" mark is cleared and the next ready screen can try again; it used to
   stay pending for ever, and a later song that needed the instrument waited on the same dead promise. */
let _fetchMs = 120000;
export function _setSampleTimeoutMs(ms: number) { _fetchMs = ms > 0 ? ms : 120000; }
async function fetchBytes(url: string): Promise<ArrayBuffer | null> {
  const AC: any = typeof AbortController === "function" ? AbortController : null;
  const ac = AC ? new AC() : null;
  const timer = ac ? setTimeout(() => { try { ac.abort(); } catch (_e) { /* already done */ } }, _fetchMs) : null;
  try {
    const res = await (ac ? fetch(url, { signal: ac.signal }) : fetch(url));
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } finally { if (timer) clearTimeout(timer); }
}
/* Fetches and decodes every kept note of the given instruments (about 150-330 KB each). Resolves true when ALL of them are ready; an instrument that fails
   stays unavailable and the rest still load. Safe to call again: a loaded or loading instrument is not fetched twice. */
/* `after` (2026-12-12 review): the instruments are ASKED FOR now (a run that starts later lets them land, as above) but nothing of them is
   requested before `after` settles: preloadBandSamples() gives the string section the line to itself first. */
export function loadBandSamples(ctx: BaseAudioContext, insts: string[], after: Promise<unknown> | null = null): Promise<boolean> {
  const jobs = insts.map((name) => {
    if (_insts.has(name)) return Promise.resolve(true);
    const run = _loading.get(name);
    if (run) return run;
    const p = (async () => {
      // Bundled samples need no network or backing-track idle slot.
      const local = name === "acoustic_grand_piano" && grandKeys;
      if (!local) await idle();
      if (!local && after) { try { await after; } catch (_e) { /* the head start is over either way */ } }
      const mf = local ? { [name]: { notes: local.map((_, i) => 36 + i * 3), bend: 1.5 } } : await manifest();
      const spec = mf && mf[name];
      if (!spec || !spec.notes || !spec.notes.length) return false;
      const bufs = new Map<number, AudioBuffer>();
      /* every note of the instrument at once (2026-12-04): fetched one after another, an instrument of thirteen notes took thirteen round trips and
         the first bars of a song on a slow connection played the synthesiser. The browser's own per-host connection limit paces the requests. */
      const got = await Promise.all(spec.notes.map(async (n) => {
        const data = local ? Uint8Array.from(atob(local[(n - 36) / 3]), c => c.charCodeAt(0)).buffer : await fetchBytes(BASE + name + "/" + n + ".mp3");
        if (!data) return false;
        // callback form too: old Safari has no promise-returning decodeAudioData
        const buf: AudioBuffer = await new Promise((ok, no) => { const r = (ctx as any).decodeAudioData(data, ok, no); if (r && r.then) r.then(ok, no); });
        bufs.set(n, buf);
        return true;
      }));
      if (!got.every(Boolean)) return false;
      _insts.set(name, { notes: [...spec.notes].sort((a, b) => a - b), bufs, bend: spec.bend && spec.bend > 0 ? spec.bend : 1.5 });
      return true;
    })().catch(() => false).finally(() => { _loading.delete(name); });
    _loading.set(name, p);
    return p;
  });
  return Promise.all(jobs).then((r) => r.every(Boolean));
}
export function sampleReady(name: string): boolean { return _insts.has(name); }
/* One song's instruments are kept decoded, not every song's of the session: decoded audio is large (a song's set is about 100 MB of
   PCM on a phone), and nothing used to release it until the page closed. Called when a song is opened with the names it needs; the
   player's grand, the drum kit and the string section always stay (every styled song uses them; the strings are asked for first and,
   once a session has them, the next song's string part does not have to wait). A note that is still sounding keeps its buffer
   through its own source node. Never while a run is on. */
const KEEP_ALWAYS: string[] = ["acoustic_grand_piano", "drum_kit", STRING_SET];
export function trimBandSamples(keep: string[]) {
  if (busyNow() || !keep || !keep.length) return 0;
  let n = 0;
  for (const name of [..._insts.keys()]) if (keep.indexOf(name) < 0 && KEEP_ALWAYS.indexOf(name) < 0) { _insts.delete(name); n++; }
  return n;
}
/* The lowest and highest note an instrument can play without bending a sample by more than 1.5 semitones: callers keep their notes inside. */
export function sampleRange(name: string): [number, number] | null { const i = _insts.get(name); return i ? [i.notes[0] - 1, i.notes[i.notes.length - 1] + 1] : null; }
/* how long the recording of the note nearest `midi` lasts once it is bent there, in seconds (0 when the instrument is not loaded): a caller that
   holds a note longer than the recording bows it again */
export function sampleSeconds(name: string, midi: number): number { const r = sampleBuffer(name, midi, 99); return r ? r.buf.duration / r.rate : 0; }
/* The buffer for a pitch and the playback rate that bends it there (null when the instrument is not loaded or the pitch is more than `maxBend`
   semitones from every kept note): for a caller that needs its own envelope (the player's piano). */
export function sampleBuffer(name: string, midi: number, maxBend = 0): { buf: AudioBuffer; rate: number; note: number } | null {
  const inst = _insts.get(name);
  if (!inst) return null;
  let best = inst.notes[0], d = 1e9;
  for (const n of inst.notes) { const dd = Math.abs(n - midi); if (dd < d) { d = dd; best = n; } }
  const buf = d <= (maxBend || inst.bend) ? inst.bufs.get(best) : null;
  return buf ? { buf, rate: Math.pow(2, (midi - best) / 12), note: best } : null;
}
/* Where the sound of a decoded file really begins, in seconds: an MP3 decodes with a few milliseconds of silence in front of the first sample
   (the encoder's priming), and a drum or the player's own key that speaks 20 ms late is heard as late. Found once per buffer (the first sample
   above 2 % of the peak of the first 120 ms, less 1 ms) and remembered. */
const _onset = typeof WeakMap === "function" ? new WeakMap<object, number>() : null;
export function sampleOnset(buf: AudioBuffer): number {
  const hit = _onset && _onset.get(buf);
  if (hit != null) return hit;
  let at = 0;
  try {
    const d = buf.getChannelData(0), n = Math.min(d.length, Math.floor(buf.sampleRate * 0.12));
    let peak = 0; for (let i = 0; i < n; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; }
    if (peak > 0) for (let i = 0; i < n; i++) if (Math.abs(d[i]) > 0.02 * peak) { at = Math.max(0, i / buf.sampleRate - 0.001); break; }
  } catch (_e) { at = 0; }
  if (_onset) _onset.set(buf, at);
  return at;
}
/* For tests: put already decoded buffers in (name -> midi -> buffer) without any fetch. */
export function _setBandSamples(name: string, bufs: Map<number, AudioBuffer>, bend = 1.5) { _insts.set(name, { notes: [...bufs.keys()].sort((a, b) => a - b), bufs, bend }); }
export function _clearBandSamples() { _insts.clear(); _loading.clear(); _manifest = null; _fetchMs = 120000; }
/* For tests: forget one instrument, so a run can measure what each one adds. */
export function _unloadBandSample(name: string) { _insts.delete(name); }

/** for the tests: how many notes were played from a sample (and which instrument) */
/* (`notes`: a test may put an array here; every note played from a sample is then noted in it: [instrument, midi, when]) */
export const _stats: { played: number; by: Record<string, number>; notes: Array<[string, number, number]> | null } = { played: 0, by: {}, notes: null };
export type SampleNote = { stop: (when?: number) => void; nodes: AudioNode[] };
/* One note: `midi` pitch, starting at `when` on the audio clock, held for `dur` seconds, `vel` 0..1 loudness (linear gain), sent to `dest`.
   attack / release in seconds. Returns null when the instrument is not loaded or the pitch is out of reach. */
/* o.rate: play the nearest kept note at this rate instead of bending it to `midi` (a drum tuned up or down a little);
   o.trim: start at the sound's own onset (sampleOnset) instead of the first decoded sample;
   o.shelf: [Hz, dB], a high shelf between the sample and its gain: what is above the corner is turned down (or up) by that much. It is
   how a softer note is made a darker one without its level moving much (the corner sits above the note's first partials);
   o.hp: a high-pass corner in Hz (12 dB an octave, no peak): what a cymbal is given so that nothing of it lies where a pitch is read;
   o.from: start this many seconds into the recording (a sustained set holds one level from its first sample: two voices that hold the
   same pitch at the same moment, the drone under the pad, are then two different stretches of the bow and not one waveform twice). */
export function playSample(ctx: BaseAudioContext, dest: AudioNode, name: string, midi: number, when: number, dur: number, vel = 0.8, o: { attack?: number; release?: number; rate?: number; trim?: boolean; detune?: AudioNode | null; lp?: number; shelf?: [number, number] | null; hp?: number; from?: number } = {}): SampleNote | null {
  const inst = _insts.get(name);
  if (!inst) return null;
  let best = inst.notes[0], d = 1e9;
  for (const n of inst.notes) { const dd = Math.abs(n - midi); if (dd < d) { d = dd; best = n; } }
  if (d > inst.bend) return null;
  const buf = inst.bufs.get(best);
  if (!buf) return null;
  _stats.played++; _stats.by[name] = (_stats.by[name] || 0) + 1; if (_stats.notes) _stats.notes.push([name, midi, when]);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = o.rate && o.rate > 0 ? o.rate : Math.pow(2, (midi - best) / 12);
  const on0 = o.trim ? sampleOnset(buf) : 0, skip = on0 + (o.from && o.from > 0 ? Math.min(o.from, Math.max(0, buf.duration - on0 - 1)) : 0);
  const g = ctx.createGain();
  const atk = Math.max(0.002, o.attack == null ? 0.006 : o.attack), rel = Math.max(0.02, o.release == null ? 0.12 : o.release);
  const t0 = Math.max(when, ctx.currentTime), hold = Math.max(atk + 0.01, dur);
  const playable = (buf.duration - skip) / src.playbackRate.value;                       // a sample ends by itself; it is faded out before it runs dry
  const tEnd = Math.min(t0 + hold, t0 + Math.max(atk + 0.05, playable - rel - 0.02));
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(Math.max(0.0001, vel), t0 + atk);
  g.gain.setValueAtTime(Math.max(0.0001, vel), tEnd);
  g.gain.linearRampToValueAtTime(0.0001, tEnd + rel);
  /* o.detune: a node (an LFO through a gain, in cents) that bends the note while it sounds: a vibrato for a sample that has none.
     o.lp: a low-pass corner in Hz between the sample and its gain: a softer hit is a darker one. */
  if (o.detune && (src as any).detune) { try { o.detune.connect((src as any).detune); } catch (_e) { /* no detune on this source */ } }
  let tail: AudioNode = src;
  if (o.hp && o.hp > 20 && (ctx as any).createBiquadFilter) { const hp = (ctx as any).createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = o.hp; hp.Q.value = -3; tail.connect(hp); tail = hp; }
  if (o.lp && o.lp < 18000 && (ctx as any).createBiquadFilter) { const lp = (ctx as any).createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = o.lp; lp.Q.value = -3;   /* a browser reads a low-pass's Q in dB: -3 is a plain roll-off with no peak under the corner (0.5 was a +1.6 dB bump) */ tail.connect(lp); tail = lp; }
  if (o.shelf && Math.abs(o.shelf[1]) >= 0.25 && o.shelf[0] < 16000 && (ctx as any).createBiquadFilter) { const sh = (ctx as any).createBiquadFilter(); sh.type = "highshelf"; sh.frequency.value = Math.max(60, o.shelf[0]); sh.gain.value = Math.max(-24, Math.min(18, o.shelf[1])); tail.connect(sh); tail = sh; }
  tail.connect(g);
  g.connect(dest);
  if (skip > 0) src.start(t0, skip); else src.start(t0);
  try { src.stop(tEnd + rel + 0.05); } catch (_e) { /* already scheduled */ }
  const stop = (at?: number) => {
    const t = Math.max(at == null ? ctx.currentTime : at, ctx.currentTime);
    try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || vel), t); g.gain.linearRampToValueAtTime(0.0001, t + 0.05); src.stop(t + 0.08); } catch (_e) { /* ended */ }
  };
  return { stop, nodes: [src, g] };
}
