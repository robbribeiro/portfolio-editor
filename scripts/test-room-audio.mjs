import assert from "node:assert/strict";
import fs from "node:fs";
import { setImmediate as flush } from "node:timers/promises";
import audio from "../src/engine/audio.json" with { type: "json" };
import sequences from "../src/engine/sequences.json" with { type: "json" };
import { sfx } from "../src/utils/sfx.js";

async function verifyModule(name) {
  const mod = await import(`../src/utils/roomAudio/${name}.js`);
  assert.equal(typeof mod.default, "string", `${name} export`);
  const bytes = Buffer.from(mod.default, "base64");
  assert(bytes.length > 0, `${name} non-empty`);
  return bytes.length;
}

const lengths = {};
for (const [room, path] of Object.entries(audio.music)) {
  if (path) lengths[room] = await verifyModule(room);
}
for (const name of Object.values(audio.emotes)) {
  lengths[name] = await verifyModule(name);
}
for (const [name, { frame, start = 1 }] of Object.entries(audio.props)) {
  lengths[name] = await verifyModule(name);
  assert.equal(sequences[frame][start - 1], frame + "_" + start);
}

// Simulate a slow Coffee decode. Its music cannot start once we are in Dance.
const playing = new Set();
let paused = false;
let resolveCoffee;
const slowCoffee = new Promise(resolve => { resolveCoffee = resolve; });
globalThis.document = new EventTarget();
globalThis.window = { AudioContext: class {
  async resume() { paused = false; }
  async suspend() { paused = true; }
  decodeAudioData(bytes) {
    const len = bytes.byteLength;
    if (len === lengths.coffee) return slowCoffee.then(() => ({ name: "coffee", len }));
    const match = Object.entries(lengths).find(([, v]) => v === len)?.[0] ?? "unknown";
    return Promise.resolve({ name: match, len });
  }
  createGain() { return { gain: {}, connect() {}, disconnect() {} }; }
  createBufferSource() {
    return {
      connect(gain) { return gain; },
      disconnect() {},
      start() { playing.add(this); },
      stop() { playing.delete(this); this.onended(); },
    };
  }
} };
sfx.unlock();
const leaveTown = sfx.enter("town");
await flush();
assert.equal(playing.size, 0);
await sfx.effect("whistle");
assert.equal([...playing][0].loop, false);
leaveTown();
assert.equal(playing.size, 0);
const leaveCoffee = sfx.enter("coffee");
leaveCoffee();
const leaveDance = sfx.enter("dance");
resolveCoffee();
await flush();
assert.deepEqual(
  [...playing].map(s => [s.buffer.name, s.loop]),
  [["dance", true]],
);
sfx.setVideoActive(true);
assert(paused);
document.hidden = true;
sfx.setVideoActive(false);
assert(paused);
document.hidden = false;
document.dispatchEvent(new Event("visibilitychange"));
assert(!paused);
leaveDance();
assert(paused);
await sfx.effect("bell");
assert.equal(playing.size, 0);
console.log("Room audio OK");
