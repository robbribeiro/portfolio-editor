import assert from "node:assert/strict";
import fs from "node:fs";
import { RoomMotion } from "../src/engine/roomMotion.js";
import { ROOMS } from "../src/rooms/roomsConfig.js";
import layouts from "../src/rooms/layouts.json" with { type: "json" };

const ms = frame => (frame + 0.1) * 1000 / 24;
const at = (motion, layer, frame, reduced = false) => {
  motion.update(ms(frame), reduced);
  return motion.index(layer) + 1;
};

for (const [name, { layers }] of Object.entries(layouts)) {
  const atlas = JSON.parse(fs.readFileSync(`public/media/rooms/${name}/${name}.json`, "utf8"));
  const frames = new Set(atlas.textures.flatMap(t => t.frames.map(f => f.filename)));
  const clock = new RoomMotion(name);
  clock.update(0, false);
  for (const layer of layers) {
    assert(frames.has(layer.frame));
    if (!layer.count) {
      if (layer.hover) assert(frames.has(layer.frame + "-hover"));
      continue;
    }
    if (layer.hover) clock.hover(layer.hover, 0);
    if (layer.toggle) clock.click(layer.hit, 0, false);
    for (let n = 0; n < layer.count; n++) {
      const number = at(clock, layer, n);
      const key = layer.frame.slice(0, -4) + String(number).padStart(4, "0");
      assert(number > 0 && number <= layer.count, key);
      assert(frames.has(key) || layer.hidden, key);
    }
    clock.hover(null);
  }
  console.log(name, layers.filter(l => l.count).length, "animated layers");
}

const town = new RoomMotion("town");
const canopy = town.layers.find(l => l.frame === "canopy_lights0001");
assert.equal(at(town, canopy, 0), 0);
town.hover("door-club", 0);
assert.equal(at(town, canopy, 56), 57);
assert.equal(at(town, canopy, 57), 1);
town.hover(null);
assert.equal(at(town, canopy, 58), 0);

const dance = new RoomMotion("dance");
const find = name => dance.layers.find(l => l.frame === name + "0001");
const puffle = find("puffle/puffle");
dance.update(0, false);
assert.equal(at(dance, puffle, 186), 187);
assert.equal(at(dance, puffle, 187), 1);
dance.hover("puffle", 8000);
assert.equal(at(dance, puffle, 192), 188);
dance.hover(null);
assert.equal(at(dance, puffle, 220), 216);
assert.equal(at(dance, puffle, 221), 1);
dance.hover("dj-booth", 10000);
const wave = find("dj/mixer/wave/wave");
const sliders = find("dj/box/sliders/sliders");
assert.equal(at(dance, wave, 240), 1);
assert.equal(at(dance, sliders, 277), 17);
assert.equal(at(dance, wave, 281), 21);
assert.equal(at(dance, find("dj/speaker_sound"), 287), 2);
assert.equal(at(dance, find("dj/speaker_sound"), 288), 1);
dance.hover(null);
assert.equal(at(dance, sliders, 289), 1);
dance.hover("exit-club", 13000);
assert.equal(at(dance, find("door/door"), 316), 5);
dance.hover(null);
assert.equal(at(dance, find("door/door"), 317), 1);
assert.equal(at(dance, find("floor/floor"), 318, true), 1);

const coffee = new RoomMotion("coffee");
const board = coffee.layers.find(l => l.toggle);
const chalkboard = ROOMS.cafe.interactables.find(item => item.id === board.hit);
assert.ok(chalkboard && !chalkboard.overlay && !chalkboard.walkTarget);
for (const [time, expected] of [[0,[1,2,3,4,5,6,7]], [1000,[7,8,9,10,11,12,1]]]) {
  const ready = coffee.click(board.hit, time, false);
  assert(ready > time + 250);
  assert.deepEqual(expected.map((_, i) => at(coffee, board, time * .024 + i)), expected);
}

for (const id of ["speaker", "register", "phone"]) {
  const shop = new RoomMotion("shop");
  const layer = shop.layers.find(l => l.hover === id);
  assert.equal(at(shop, layer, 0), id === "speaker" ? 3 : 1);
  shop.hover(id, 0);
  shop.hover(null);
  assert.equal(at(shop, layer, 12), 13);
  assert.equal(at(shop, layer, 80), layer.count);
  shop.click(id, 4000, true);
  assert.equal(at(shop, layer, 96), 1);
  assert.equal(at(shop, layer, 160), layer.count);
  assert.equal(shop.active, null);
}
console.log("Room motion OK");
