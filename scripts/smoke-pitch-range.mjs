// Check the shared Practice and Play Along detector beyond the C3–C6 benchmark.
import assert from "node:assert/strict";
import {loadEngine, mtof, rng} from "./mic-lab.mjs";
const {autoCorrelateV2} = await loadEngine("pitch-range");
for (const rate of [44100, 48000]) {
  const rand = rng(rate);
  const frame = new Float32Array(2048);
  for (const m of [36, 38, 41, 45, 48, 60, 69, 84, 96]) {
    for (const cents of [-18, 0, 18]) {
      const f = mtof(m) * 2 ** (cents / 1200);
      for (let i = 0; i < frame.length; i++) {
        const t = 2 * Math.PI * f * i / rate;
        frame[i] = 0.01 + 0.08 * (Math.sin(t) + 0.55 * Math.sin(2*t) + 0.2 * Math.sin(3*t)) + 0.006 * (rand() - 0.5);
      }
      const hit = autoCorrelateV2(frame, rate);
      assert.ok(Math.abs(1200 * Math.log2(hit.f / f)) < 5, rate + " Hz: expected " + f + ", got " + hit.f);
    }
  }
  for (const dc of [0, 0.02]) {
    assert.equal(autoCorrelateV2(frame.fill(dc), rate).f, -1);
    for (let i = 0; i < frame.length; i++) frame[i] = dc + 0.1 * (rand() - 0.5);
    assert.equal(autoCorrelateV2(frame, rate).f, -1);
  }
}
console.log("54 pitch checks plus silence, DC and noise passed");
