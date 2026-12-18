import fs from "node:fs";
import assert from "node:assert/strict";

const media = "assets-master-media/media/";
const out = "public/media/audio/";
const read = path => JSON.parse(fs.readFileSync(media + path + ".json", "utf8"));
fs.mkdirSync(out, { recursive: true });

// Prefer the track played by RoomScene.setMusic. The shop only declares
// its ambience in the room pack. Town has no soundtrack in either source.
const music = {};
for (const room of ["town", "coffee", "dance", "shop"]) {
  const scene = room[0].toUpperCase() + room.slice(1);
  const code = fs.readFileSync(`yukon-main/src/scenes/rooms/${room}/${scene}.js`, "utf8");
  const track = code.match(/this\.music\s*=\s*['"](\d+)['"]/)?.[1];
  const files = read(`rooms/${room}/${room}-pack`).section1.files;
  const audio = files.filter(f => f.type === "audio");
  assert(audio.length <= 1);
  const file = track ? "music/" + track + ".mp3" : audio[0]?.url[0].replace(/^assets\/media\//, "");
  music[room] = file ?? null;
  if (file) fs.copyFileSync(media + file, out + room + ".mp3");
}

const { emotes, itemSounds, items } = read("crumbs/en/sounds");
for (const sound of Object.values(emotes)) {
  fs.copyFileSync(media + "sounds/emotes/" + sound + ".mp3", out + sound + ".mp3");
}
for (const sound of Object.keys(itemSounds)) {
  fs.copyFileSync(media + "sounds/items/" + sound + ".mp3", out + sound + ".mp3");
}
const props = {};
for (const id of [194, 328, 5012, 5035]) {
  const sound = items[id];
  assert(itemSounds[sound]);
  props[sound] = { id, ...itemSounds[sound] };
}
fs.writeFileSync("src/engine/audio.json", JSON.stringify({ music, emotes, props }, null, 2) + "\n");
console.log(music, emotes, props);
