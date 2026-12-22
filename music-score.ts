// The game owns one score per run. Create it in the start gesture, then sync
// on the first attack (or supply delayMs once for a count-in). Subsequent syncs
// preserve the beat fraction across pauses and tempo changes. Finish is terminal.
import {
  audioBus,
  _accNoise,
  _micSafe,
  getSfxMuted,
  getSfxVol,
  noteToMidi,
} from "./music-engine";

type Mix = {
  bpm: number;
  combo: number;
  variant: boolean; // G major instead of C
  quiet: boolean; // a microphone is listening
  paused: boolean;
  enabled: boolean;
  delayMs?: number;
};
type Attack = {
  notes: string[];
  quality: "perfect" | "great" | "good" | "miss";
  combo: number;
  x: number;
};

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const pitches = (notes: string[]) =>
  notes.map(noteToMidi).filter((n) => n >= 21 && n <= 108);

export function createMusicScore(kind: string) {
  const echo = kind === "interval",
    boss = kind === "boss";
  const chord = kind === "blockchord",
    progression = kind === "progression";
  let ac: AudioContext, bus: AudioNode;
  try {
    ({ ac, bus } = audioBus());
  } catch {
    // A device without Web Audio can still play the game.
    return {
      sync(_: Mix) {},
      hit(_: Attack) {},
      finish(_: string[][]) {},
      dispose() {},
    };
  }

  let beat = 0.6,
    tonic = 36,
    combo = 0;
  let paused = true,
    enabled = false,
    ended = false,
    disposed = false;
  let anchor = ac.currentTime,
    frozenBeat = 0,
    next = 0;
  let timer: number | undefined;
  const voices = new Set<AudioScheduledSourceNode>();
  const audible = () =>
    enabled && !paused && !_micSafe && !getSfxMuted() && getSfxVol() > 0;

  // Short, self-terminating voices. Keep the source handles to cancel even a
  // future attack or the tail of a result melody on exit or microphone switch.
  function voice(
    source: AudioScheduledSourceNode,
    output: AudioNode,
    at: number,
    duration: number,
    level: number,
    pan: number,
    rise = 0.006
  ) {
    const env = ac.createGain();
    env.gain.value = 0;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + rise);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    output.connect(env);
    if (pan && ac.createStereoPanner) {
      const stereo = ac.createStereoPanner();
      stereo.pan.value = pan;
      env.connect(stereo);
      stereo.connect(bus);
    } else env.connect(bus);
    voices.add(source);
    source.onended = () => voices.delete(source);
    source.start(at);
    source.stop(at + duration + 0.005);
  }
  function tone(
    midi: number,
    at: number,
    duration: number,
    level: number,
    pan = 0,
    wave: OscillatorType = "sine",
    rise = 0.008
  ) {
    const osc = ac.createOscillator();
    osc.type = wave;
    osc.frequency.value = hz(midi);
    voice(osc, osc, at, duration, level, pan, rise);
  }
  function brush(
    at: number,
    frequency: number,
    level: number,
    pan: number,
    duration: number
  ) {
    const noise = ac.createBufferSource(),
      filter = ac.createBiquadFilter();
    noise.buffer = _accNoise(ac);
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 1.1;
    noise.connect(filter);
    voice(noise, filter, at, duration, level, pan, 0.003);
  }

  function pulse(index: number, at: number) {
    const slot = index % 8,
      side = slot < 4 ? -1 : 1;
    const lift = combo >= 3,
      full = combo >= 6;
    // A brushed backbeat and a soft kick. Echo stays entirely percussive
    // until the result so that even repeated notes have to be remembered.
    if (slot === 0 || slot === 4 || (slot === 5 && (lift || boss))) {
      const drum = ac.createOscillator();
      drum.frequency.setValueAtTime(boss ? 175 : 138, at);
      drum.frequency.exponentialRampToValueAtTime(54, at + 0.1);
      voice(drum, drum, at, 0.23, slot === 0 ? 0.095 : 0.068, 0);
    }
    if (slot === 2 || slot === 6)
      brush(at, chord ? 950 : 1600, 0.088, side * 0.2, 0.17);
    if (slot % 2 && (lift || boss || slot === 3 || slot === 7)) {
      brush(
        at,
        6400,
        full ? 0.032 : 0.022,
        side * 0.4,
        slot === 7 ? 0.13 : 0.066
      );
    }
    if (echo) return;

    // Open fifths leave the third to the player. Chord games instead get
    // their bass and voicing directly from the player's accepted attack.
    if (chord || progression) return;
    if (slot === 0 || slot === 4 || (boss && slot === 3)) {
      tone(
        tonic + (slot === 0 ? 0 : 7),
        at,
        beat * 1.45,
        0.052,
        0,
        "triangle",
        0.018
      );
      if (lift)
        tone(tonic + 12, at, beat * 1.85, 0.024, -side * 0.3, "sine", 0.085);
    }
    if ((lift || boss) && (slot === 3 || slot === 7 || (full && slot === 1))) {
      const offset =
        slot === 1 ? 24 : slot === 3 ? 31 : index % 16 === 7 ? 26 : 24;
      tone(tonic + offset, at, beat * 0.82, 0.022, side * 0.46, "triangle");
    }
  }

  // Only wake near the next eighth note. Web Audio, not render frames or
  // timeout punctuality, determines the onset. Never replay missed ticks.
  function schedule() {
    timer = undefined;
    if (disposed || ended || paused || !enabled) return;
    const now = ac.currentTime;
    next = Math.max(next, Math.ceil(((now - anchor - 0.04) * 2) / beat), 0);
    const at = anchor + (next * beat) / 2;
    if (at <= now + 0.075) {
      if (audible()) pulse(next, Math.max(now, at));
      next++;
    }
    const until = anchor + (next * beat) / 2 - now;
    timer = window.setTimeout(schedule, Math.max(20, (until - 0.06) * 1000));
  }
  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
    for (const source of voices) source.stop(ac.currentTime);
    voices.clear();
  }

  function sync(mix: Mix) {
    if (disposed) return;
    const now = ac.currentTime;
    const position = paused ? frozenBeat : (now - anchor) / beat;
    const tempo = 60 / Math.max(30, Math.min(200, mix.bpm || 100));
    const key = mix.variant ? 43 : 36;
    const on = mix.enabled && !mix.quiet;
    const reset = mix.delayMs != null;
    const changed =
      reset ||
      tempo !== beat ||
      key !== tonic ||
      mix.paused !== paused ||
      on !== enabled;
    combo = mix.combo;
    if (!changed) return;
    if (ended) {
      if (!on || mix.paused) stop();
      return;
    }
    stop();
    beat = tempo;
    tonic = key;
    paused = mix.paused;
    enabled = on;
    frozenBeat = reset ? -Math.max(0, mix.delayMs!) / 1000 / beat : position;
    anchor = now - frozenBeat * beat;
    next = Math.max(0, Math.ceil(frozenBeat * 2));
    schedule();
  }

  function hit(attack: Attack) {
    if (disposed || ended || !audible()) return;
    const now = ac.currentTime;
    const pan = Math.max(-1, Math.min(1, attack.x * 2 - 1)) * 0.72;
    combo = attack.combo;
    if (attack.quality === "miss") {
      brush(now, 520, 0.094, pan, 0.16);
      return;
    }
    const perfect = attack.quality === "perfect";
    brush(now, perfect ? 6200 : 3200, perfect ? 0.049 : 0.032, pan, 0.115);
    if (echo) return;
    const notes = pitches(attack.notes);
    if (!notes.length) return;
    const root = notes[0],
      top = notes[notes.length - 1];
    tone(
      top + 12,
      now,
      perfect ? 0.45 : 0.23,
      perfect ? 0.039 : attack.quality === "great" ? 0.029 : 0.019,
      pan
    );
    if (chord || progression) {
      const degree = (root - tonic + 24) % 12;
      const minor = degree === 2 || degree === 4 || degree === 9;
      const voicing = chord ? notes : [root, root + (minor ? 3 : 4), root + 7];
      tone(36 + (root % 12), now, beat * 1.15, 0.064, 0, "triangle");
      voicing.slice(0, 3).forEach((n, i) => {
        tone(
          n - 12,
          now + beat * (progression ? 0.14 * i : 0.035 * i),
          beat * 0.93,
          0.025,
          (i - 1) * 0.42,
          "sine",
          chord ? 0.072 : 0.013
        );
      });
    }
    if (combo > 0 && combo % 4 === 0) {
      tone(root + 7, now + beat * 0.15, 0.36, 0.03, -pan, "triangle");
      tone(root + 12, now + beat * 0.3, 0.52, 0.03, pan);
    }
  }

  function finish(steps: string[][]) {
    if (disposed || ended) return;
    ended = true;
    window.clearTimeout(timer);
    if (!audible()) {
      stop();
      return;
    }
    const melody = steps
      .slice(-4)
      .map((step) => pitches(step)[0])
      .filter(Boolean);
    const gap = Math.max(0.15, Math.min(0.25, beat * 0.32));
    const start = ac.currentTime + 0.16;
    melody.forEach((n, i) => {
      tone(n, start + gap * i, gap * 2.5, 0.065, (i - 1.5) * 0.27, "triangle");
    });
    const resolve = start + melody.length * gap + 0.08;
    [0, 19, 28, 36].forEach((offset, i) =>
      tone(
        tonic + offset,
        resolve + i * 0.045,
        1.35,
        0.063 - 0.008 * i,
        [0, -0.33, 0.33, 0][i],
        "sine",
        0.024
      )
    );
  }

  return {
    sync,
    hit,
    finish,
    dispose() {
      disposed = true;
      stop();
    },
  };
}
