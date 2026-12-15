import fs from "node:fs";
import assert from "node:assert/strict";

const root = "assets-master-media/media/";
const out = "public/media/penguin/";
fs.mkdirSync(out, { recursive: true });
const read = path => JSON.parse(fs.readFileSync(root + path + ".json", "utf8"));
const atlases = {
  base: "penguin/penguin_base",
  player: "penguin/penguin",
  headphones: "clothing/sprites/481",
  shades: "clothing/sprites/101",
  beanie: "clothing/sprites/438",
  clapper: "clothing/sprites/5209",
};
const frames = {};
for (const [key, path] of Object.entries(atlases)) {
  const { textures } = read(path);
  assert.equal(textures.length, 1);
  const { image, frames: entries } = textures[0];
  fs.copyFileSync(root + path.slice(0, path.lastIndexOf("/") + 1) + image, out + key + ".png");
  frames[key] = {};
  for (const { filename, frame, sourceSize, spriteSourceSize, rotated } of entries) {
    assert(!rotated);
    if (Number(filename.split("_")[0]) > 30) continue;
    const { x, y, w, h } = frame;
    frames[key][filename] = [x, y, w, h, spriteSourceSize.x - sourceSize.w/2, spriteSourceSize.y - sourceSize.h/2];
  }
}
const actions = read("crumbs/en/penguin");
const sequences = {};
for (let id = 1; id <= 30; id++) {
  const action = actions[id];
  const list = sequences[id] = [];
  for (const part of [action, ...(action.chain ?? [])]) {
    for (let repeat = 0; repeat <= Math.max(0, part.repeat ?? 0); repeat++) {
      for (let i = part.start ?? 1; i <= part.end; i++) {
        const frame = id + "_" + i;
        assert(frames.player["body/" + frame] && frames.player["penguin/" + frame], frame);
        for (const key of ["headphones","shades","beanie","clapper"]) {
          assert(frames[key][frame] || (key === "clapper" && id >= 26 && frames[key][id+"_1"]), key + frame);
        }
        list.push(frame);
      }
    }
  }
}
fs.writeFileSync(out+"frames.json", JSON.stringify(frames));
fs.writeFileSync("src/engine/sequences.json", JSON.stringify(sequences,null,2)+"\n");
console.log("Validated", Object.values(sequences).flat().length, "animation steps");
