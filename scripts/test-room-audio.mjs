import assert from "node:assert/strict";
import fs from "node:fs";
import { setImmediate as flush } from "node:timers/promises";
import audio from "../src/engine/audio.json" with { type: "json" };
import sequences from "../src/engine/sequences.json" with { type: "json" };
import { sfx } from "../src/utils/sfx.js";

const original = "assets-master-media/media/";
function verify(name, path) {
  const bytes = fs.readFileSync("public/media/audio/" + name + ".mp3");
  assert(bytes.length > 0);
  if (fs.existsSync(original)) assert(bytes.equals(fs.readFileSync(original + path)), name);
}
for (const [room, path] of Object.entries(audio.music)) if (path) verify(room, path);
for (const name of Object.values(audio.emotes)) verify(name, "sounds/emotes/" + name + ".mp3");
for (const [name, { frame, start = 1 }] of Object.entries(audio.props)) {
  verify(name, "sounds/items/" + name + ".mp3");
  assert.equal(sequences[frame][start - 1], frame + "_" + start);
}

// Simulate a slow Coffee load. Its music cannot start once we are in Dance.
const playing = new Set();
let paused = false;
let resolveCoffee;
const slow = new Promise(resolve => { resolveCoffee = resolve; });
globalThis.document = new EventTarget();
globalThis.fetch = async url => ({
  ok: true, arrayBuffer: () => url.endsWith("/coffee.mp3") ? slow : url,
});
globalThis.window = { AudioContext: class {
  async resume() { paused = false; }
  async suspend() { paused = true; }
  decodeAudioData(bytes) { return bytes; }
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
resolveCoffee("/media/audio/coffee.mp3");
await flush();
assert.deepEqual([...playing].map(s => [s.buffer, s.loop]), [["/media/audio/dance.mp3", true]]);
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
