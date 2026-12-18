import fs from "node:fs";
import assert from "node:assert/strict";
import { clothing, inventory } from "../src/data/visitorWardrobe.js";

const source = "assets-master-media/media/clothing/";
const out = "public/media/penguin/clothes/";
const ui = "public/media/ui/";
fs.mkdirSync(out,{recursive:true});
for (const {id,slot} of inventory) {
  if (slot==="pin") fs.copyFileSync(source+"icon/120/"+id+".png",ui+"wardrobe-"+id+".png");
}
for (const {id,key} of clothing) {
  if (!fs.existsSync(ui+"wardrobe-"+id+".png")) fs.copyFileSync(source+"icon/120/"+id+".png",ui+"wardrobe-"+id+".png");
  if (!fs.existsSync(ui+"paper-"+id+".png")) fs.copyFileSync(source+"paper/"+id+".png",ui+"paper-"+id+".png");
  if (key!==String(id)) continue; // Shared sheets are already in frames.json.
  const {textures} = JSON.parse(fs.readFileSync(source+"sprites/"+id+".json","utf8"));
  assert.equal(textures.length,1);
  const {image,frames} = textures[0];
  const data = {};
  for (const {filename,frame,sourceSize,spriteSourceSize,rotated} of frames) {
    if (Number(filename.split("_")[0])>30) continue;
    assert(!rotated);
    const {x,y,w,h} = frame;
    data[filename] = [x,y,w,h,spriteSourceSize.x-sourceSize.w/2,spriteSourceSize.y-sourceSize.h/2];
  }
  for (let i=1;i<=16;i++) assert(data[i+"_1"],id+" missing pose "+i);
  fs.copyFileSync(source+"sprites/"+image,out+id+".png");
  fs.writeFileSync(out+id+".json",JSON.stringify(data));
}
for (const {id} of inventory) assert(fs.existsSync(ui+"wardrobe-"+id+".png"),String(id));
console.log(clothing.length,"wearables,",inventory.length,"total items");
console.log("Finish the silver costume with scripts/import-rob.ps1 -Visitor");
