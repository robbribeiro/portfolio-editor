import wardrobe from "./wardrobe.json" with { type: "json" };
import audio from "../engine/audio.json" with { type: "json" };

const colorKeys = {1:"blue", 2:"green", 3:"pink", 4:"black", 5:"red", 6:"orange", 7:"yellow",
  8:"purple", 9:"brown", 12:"lightBlue", 13:"lime", 15:"aqua"};
export const colors = wardrobe.colors.map(([id,fill,pt,en]) =>
  ({id, key:colorKeys[id], slot:"color", fill, pt, en}));

// Retain the sprite keys already used by the NPCs and the sound engine.
const spriteKeys = {481:"headphones", 438:"beanie", 101:"shades", 5209:"clapper"};
for (const [key,prop] of Object.entries(audio.props)) spriteKeys[prop.id] = key;
export const clothing = [
  [4145,"body","Fantasia de rena","Reindeer Costume"],
  ...wardrobe.items,
  [194,"neck","Apito","Whistle"], [328,"hand","Sino","Bell"],
  [5012,"hand","Gongo","Hand gong"], [5035,"hand","Chocalho","Cowbell"],
  ...wardrobe.hair.map(([id,pt,en])=>[id,"head",pt,en,"hair"]),
].map(([id,slot,pt,en,category]) => ({id,slot,pt,en,category:category ?? slot,key:spriteKeys[id] ?? String(id)}));

const selectedBackgrounds = new Set([9274,9250,986,9199,9236,926,9210,937,9147,9182,984,9258,9054]);
const backgrounds = wardrobe.backgrounds.filter(([id])=>selectedBackgrounds.has(id))
  .map(([id,pt,en])=>({id,slot:"background",pt,en}));
export const curated = [...colors,...clothing,...backgrounds];
