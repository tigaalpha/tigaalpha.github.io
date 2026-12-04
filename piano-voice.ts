/* ── piano-voice.ts ── the player's own piano tone (owner, 2026-12-04: "the piano and the backing track must sound professional").

   Before this file a key was five sine partials at fixed harmonic ratios with one envelope shape: thin, and closer to a drawbar organ than
   to a piano. Two voices live here, and music-engine.tsx (playPianoNote / startPianoNote) plays whichever is available:

   1. SAMPLED: a real acoustic grand (FluidR3_GM, CC BY 3.0, public/band-samples/acoustic_grand_piano, every third note from C2 to C8, bent by
      at most 1.5 semitones). It is used the moment it is loaded (music-engine asks for it at the first note of a page and Play Along asks for
      it on the ready screen) and never fetched by this file.
   2. MODELLED: what sounds until the samples arrive, offline, and in any browser that cannot decode them. Not five harmonics any more, but
      what makes a struck string a piano:
        - inharmonic partials: partial n sits at n·f·sqrt(1 + B·n²), sharper the higher it is (a stiff string), B growing with the register
        - two unison strings a hair apart on the fundamental (a slow beat instead of a frozen tone) and the second partial off-centre
        - a two-stage decay: the "prompt" sound falls quickly, the "aftersound" rings on slowly, and upper partials die faster than low ones
        - a hammer: a few milliseconds of band-passed noise at the start (unpitched, so the pitch detector ignores it)
        - velocity moves the BRIGHTNESS, not only the level (a soft key is mellow, a hard key has more upper partials and more hammer)
        - a damper: letting go closes the note in about a tenth of a second instead of cutting it

   THE LEVEL IS THE REFERENCE AND DOES NOT MOVE: the fundamental peaks at PIANO_PEAK · velocity exactly as before, because the backing band
   is mixed against the player's own note (12 dB or more under it). scripts/band-audio-lab.mjs renders its melody reference with
   pianoNote() below (bundled, not copied), and scripts/verify-piano-tone.mjs holds the sampled voice to the modelled one.

   Pure Web Audio: no storage, no network, no React. Every voice it starts is returned as { osc, g } so the caller can release or stop it. */
import { sampleBuffer, sampleOnset } from "./band-samples";

export const PIANO_SAMPLE = "acoustic_grand_piano";
export const PIANO_PEAK = 0.33;            // the fundamental's peak at velocity 1 (unchanged since the first version of the app)
/* the sampled voice's gain at velocity 1: set by scripts/verify-piano-tone.mjs so that, over the melody's octaves, a sampled note carries the
   same energy around its fundamental as the modelled one (the band's 12 dB rule is measured against the model) */
export const PIANO_SAMPLE_K = 1.0;
/* The recorded notes are not equally loud and do not carry the same share of their energy in the fundamental (the soundfont's C4 is 8 dB
   stronger there than its D#4), so each kept note has its own gain: the one that gives it the modelled note's energy (the mean of "around the
   fundamental" and "the whole note", a 0.6 s note at full velocity), but never more than brings its own peak to 0.75. Measured by
   DIAG=1 node scripts/verify-piano-tone.mjs with every gain at 1; the keys between two kept notes use the nearer one's. */
const NOTE_GAIN: Record<number, number> = {
  36: 9.5, 39: 6.0, 42: 6.2, 45: 6.4, 48: 8.9, 51: 7.1, 54: 7.3, 57: 9.3, 60: 8.2, 63: 17.4, 66: 16.7, 69: 6.3, 72: 13.2,
  75: 14.4, 78: 14.4, 81: 14.4, 84: 17.4, 87: 9.5, 90: 10.1, 93: 9.7, 96: 24, 99: 28, 102: 32, 105: 23, 108: 27,
};

/* amplitude of partial n (1-based) relative to the fundamental, at full velocity */
const PARTIAL_AMP = [1, 0.5, 0.27, 0.17, 0.1, 0.07, 0.045, 0.03];
const midiOf = (f: number) => 69 + 12 * Math.log2(f / 440);
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export type PianoVoice = { osc: any; g: GainNode };
export type PianoOpts = { dur?: number | null; velocity?: number; noise?: AudioBuffer | null; sampled?: boolean };

/* what the model plays for a pitch: the numbers, apart from the nodes, so a test can read them */
export function pianoModel(f: number, velocity = 1) {
  const v = clamp(velocity, 0.001, 1), m = midiOf(f);
  const B = clamp(0.00025 * Math.pow(2, ((m - 60) / 12) * 1.5), 0.00003, 0.012);      // inharmonicity: about 0.0001 at C3, 0.00025 at C4, 0.002 at C6
  const bright = 0.62 + 0.4 * v;                                                       // each partial up is this much of the one below, on top of PARTIAL_AMP
  const high = clamp((m - 72) / 24, 0, 1);                                             // the top octaves are purer
  /* the aftersound: seconds for the fundamental to fall 60 dB, long in the bass and short at the top (C2 ≈ 22 s, C4 ≈ 12 s, C6 ≈ 5 s, C8 ≈ 1.5 s) */
  const t60 = clamp(12 * Math.pow(2, -(m - 60) / 12 * 0.62), 0.8, 22);
  const partials: { n: number; f: number; amp: number; t60: number }[] = [];
  for (let n = 1; n <= PARTIAL_AMP.length; n++) {
    const fn = n * f * Math.sqrt(1 + B * n * n);
    if (fn > 10500) break;
    const amp = PARTIAL_AMP[n - 1] * Math.pow(bright, n - 1) * (n > 1 ? 1 - 0.45 * high : 1);
    partials.push({ n, f: fn, amp, t60: t60 / (1 + 0.38 * (n - 1)) });
  }
  return { v, midi: m, B, partials, t60, detune: clamp(1.1 - 0.35 * high, 0.5, 1.2), cutoff: Math.min(11000, f * 7 + 1500 + 2600 * v) };
}

function modelled(ac: BaseAudioContext, dest: AudioNode, f: number, t0: number, o: PianoOpts): PianoVoice[] {
  const M = pianoModel(f, o.velocity == null ? 1 : o.velocity), held = o.dur == null;
  const dur = held ? 0 : Math.max(0.05, o.dur as number);
  const out: PianoVoice[] = [];
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = M.cutoff; lp.Q.value = 0.5;
  lp.connect(dest);
  const peak = PIANO_PEAK * M.v;
  const T1 = 0.16, S1 = 0.5;                        // the prompt sound: down 6 dB in 160 ms
  const REL = 0.12;                                 // the damper
  for (const p of M.partials) {
    /* the envelope of this partial: attack, prompt decay to S1, then the aftersound at this partial's own rate. A note with a length
       (`dur`) is damped at its end; a held note rings its aftersound out (and the caller's release closes it early). */
    const a = Math.max(0.0002, peak * p.amp), atk = p.n === 1 ? 0.005 : 0.003;
    const slope = Math.LN10 * 3 / p.t60;                                         // amplitude falls e^(-slope·t) in the aftersound
    const strings = p.n === 1 ? [[-M.detune, 0.5], [M.detune, 0.5]] : p.n === 2 ? [[M.detune * 0.6, 1]] : [[0, 1]];
    for (const [cents, share] of strings) {
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = "sine"; osc.frequency.value = p.f; if (cents) osc.detune.value = cents;
      const top = a * share;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(top, t0 + atk);
      let tStop: number;
      if (held) {
        const ring = Math.min(14, p.t60);                                        // how long the aftersound is followed before the voice is dropped
        g.gain.exponentialRampToValueAtTime(Math.max(0.0001, top * S1), t0 + atk + T1);
        g.gain.exponentialRampToValueAtTime(Math.max(0.00005, top * S1 * Math.exp(-slope * ring)), t0 + atk + T1 + ring);
        tStop = t0 + atk + T1 + ring + 0.05;
      } else {
        const tEnd = t0 + Math.max(atk + 0.02, dur);
        if (dur > T1 + atk + 0.02) {
          g.gain.exponentialRampToValueAtTime(Math.max(0.0001, top * S1), t0 + atk + T1);
          g.gain.exponentialRampToValueAtTime(Math.max(0.0001, top * S1 * Math.exp(-slope * (dur - T1 - atk))), tEnd);
        } else {
          g.gain.exponentialRampToValueAtTime(Math.max(0.0001, top * Math.pow(S1, (tEnd - t0 - atk) / T1)), tEnd);   // a note shorter than the prompt sound: as far down it as it gets
        }
        g.gain.exponentialRampToValueAtTime(0.0001, tEnd + REL);
        tStop = tEnd + REL + 0.03;
      }
      osc.connect(g); g.connect(lp);
      osc.start(t0); osc.stop(tStop);
      out.push({ osc, g });
    }
  }
  /* the hammer: a short burst of noise where the felt meets the string, brighter and louder the harder the key is struck */
  if (o.noise) {
    try {
      const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = o.noise;
      bp.type = "bandpass"; bp.frequency.value = clamp(f * 4.5, 1200, 5200); bp.Q.value = 0.7;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.05 * Math.pow(M.v, 1.6)), t0 + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035);
      n.connect(bp); bp.connect(g); g.connect(dest);
      n.start(t0); n.stop(t0 + 0.05);
      out.push({ osc: n, g });
    } catch (_e) { /* the note still plays without its hammer */ }
  }
  return out;
}

function sampled(ac: BaseAudioContext, dest: AudioNode, f: number, t0: number, o: PianoOpts): PianoVoice[] | null {
  const hit = sampleBuffer(PIANO_SAMPLE, Math.round(midiOf(f)));
  if (!hit) return null;
  const v = clamp(o.velocity == null ? 1 : o.velocity, 0.001, 1), held = o.dur == null;
  const src = ac.createBufferSource(), g = ac.createGain(), lp = ac.createBiquadFilter();
  src.buffer = hit.buf; src.playbackRate.value = hit.rate;
  /* a soft key is darker as well as quieter: the recording is of a firm key, so the low-pass closes as the velocity falls */
  lp.type = "lowpass"; lp.Q.value = 0.5; lp.frequency.value = Math.min(16000, f * 3 + 900 + 12000 * v * v);
  const top = Math.max(0.0002, PIANO_SAMPLE_K * (NOTE_GAIN[hit.note] || 9) * v);
  const skip = sampleOnset(hit.buf);
  const playable = (hit.buf.duration - skip) / hit.rate;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(top, t0 + 0.003);
  if (!held) {
    const tEnd = t0 + Math.min(Math.max(0.03, o.dur as number), Math.max(0.05, playable - 0.16));
    g.gain.setValueAtTime(top, tEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.14);
    try { src.stop(tEnd + 0.18); } catch (_e) { /* scheduled below */ }
  }
  src.connect(lp); lp.connect(g); g.connect(dest);
  src.start(t0, skip);
  return [{ osc: src, g }];
}

/** One piano note at frequency `f`, starting at `t0`, into `dest`. `dur` in seconds, or null / undefined for a key that is held (the caller
    releases it). Returns the voices it started; the sampled voice when it is loaded and `sampled` is not false, the modelled one otherwise. */
export function pianoNote(ac: BaseAudioContext, dest: AudioNode, f: number, t0: number, o: PianoOpts = {}): PianoVoice[] {
  if (o.sampled !== false) {
    try { const s = sampled(ac, dest, f, t0, o); if (s) return s; } catch (_e) { /* fall back to the model */ }
  }
  return modelled(ac, dest, f, t0, o);
}
