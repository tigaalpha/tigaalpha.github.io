// Run the actual listener against a deterministic Web Audio clock. No network.
import assert from "node:assert/strict";
import { build } from "esbuild";
import { loadEngine, SR, rng, mtof, pianoNote, level, polySnapshot } from "./mic-lab.mjs";
const ME = await loadEngine("local-listening");
const { outputFiles } = await build({ entryPoints: ["play-along-judge.ts"], write: false, format: "esm" });
const { chordNear, stableDelay } = await import("data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64"));
assert.equal(chordNear([{t:1},{t:1.02}],1.1,.31),true);
assert.equal(chordNear([{t:1},{t:1.1}],1.05,.31),false);
assert.equal(chordNear([{t:1},{t:1,skip:true}],1,.31),false);
assert.equal(stableDelay([-.2,-.2,-.1,0,.1,.1,.14,.16],.04),.04);
assert.equal(stableDelay(Array(8).fill(.03),.04),.03);
assert.equal(ME.inputDelay(100,136,90),36);
assert.equal(ME.inputDelay(100,600,90),0);
const gate = ME.roomGate();
for(let i=0;i<200;i++) gate(.009);
assert.ok(gate(.009)>.019);
for(let i=0;i<60;i++) gate(.002);
assert.ok(gate(.002)<.009);
ME._accMarkSuppress(440,45,Date.now()+3000,Date.now()+2000);
assert.equal(ME._accIsSuppressed(440),false);
ME._accMarkSuppress(440,45,Date.now()+1000);
assert.equal(ME._accIsSuppressed(440),true);
const input = {}, midi = [];
navigator.requestMIDIAccess = async () => ({inputs:new Map([[1,input]])});
assert.ok(await ME.startMidiListener(d=>midi.push(d)));
for(const data of [[176,64,127],[144,60,90],[128,60,0],[145,60,80],[176,64,0],[144,60,85]]) input.onmidimessage({data});
assert.deepEqual(midi.map(n=>n.sustain),[true,false,false]);
ME.stopPracticeListeners();
let time = 0, tick, reads = 0;
const sig = new Float32Array(SR*2), random = rng(7);
for(const t of [.48,1.14]) for(const m of [60,64,67]) pianoNote(sig,mtof(m),t,t+.34,1,random);
level(sig,.48,300,.045,.002,23);
class Context {
  sampleRate = SR;
  createMediaStreamSource(){return {connect(){},disconnect(){}}}
  createAnalyser(){return {
    get frequencyBinCount(){return this.fftSize/2},
    getFloatTimeDomainData(buf){
      const end = Math.round(time*SR/1000);
      for(let i=0;i<buf.length;i++) buf[i]=sig[end-buf.length+i]||0;
    },
    getFloatFrequencyData(db){
      db.fill(-160);
      if (db.length===8192) {
        reads++;
        polySnapshot({read(mag){mag.forEach((v,i)=>db[i]=20*Math.log10(v));}},sig,time/1000,"read");
      }
    }
  }}
}
globalThis.window = {AudioContext:Context};
globalThis.performance = {now:()=>time};
globalThis.requestAnimationFrame = fn => {tick=fn;return 1};
globalThis.cancelAnimationFrame = ()=>{};
navigator.mediaDevices = {getUserMedia:async()=>({getTracks:()=>[]})};
for(const opts of [{poly:true},{chordDue:()=>true}]){
  const events = [];
  reads = 0;
  assert.ok(await ME.startMicListener(d=>events.push(d),null,e=>{throw e},opts));
  for(time=0;time<1850;time+=1000/60)tick();
  ME.stopPracticeListeners();
  assert.equal(reads,4);
  assert.deepEqual(events.map(e=>e.notes),Array(2).fill(["C4","E4","G4"]));
  assert.ok(events.every(e=>e.latencyMs>=230 && e.latencyMs<250));
}
console.log("Passed: local room gate, delays, scheduled suppression, MIDI pedal, repeated chords in both modes.");
