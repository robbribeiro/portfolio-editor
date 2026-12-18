import assert from "node:assert/strict";
import fs from "node:fs";
import { inventory, clothing, toggleItem, isEquipped, portraitItems } from "../src/data/visitorWardrobe.js";

const media = "public/media/";
const frames = JSON.parse(fs.readFileSync(media+"penguin/frames.json","utf8"));
const empty = {colorId:"blue",items:[],favorites:[]};
const byId = id=>inventory.find(item=>item.id===id);
const exists = file=>assert(fs.existsSync(media+file),file);
assert.equal(new Set(inventory.map(item=>item.id)).size,inventory.length);
for (const item of inventory) {
  exists("ui/wardrobe-"+item.id+".png");
  if (item.slot==="background") exists("ui/photo-"+item.id+".png");
  const worn = toggleItem(empty,item);
  assert(isEquipped(worn,item),item.en);
  if (item.slot!=="color") assert(!isEquipped(toggleItem(worn,item),item));
}
for (const {id,key} of clothing) {
  exists("ui/paper-"+id+".png");
  const path = "penguin/"+(frames[key] ? key : "clothes/"+id);
  exists(path+".png");
  const poses = frames[key] ?? JSON.parse(fs.readFileSync(media+path+".json","utf8"));
  for (let i=1;i<=30;i++) assert(poses[i+"_1"],id+" pose "+i);
}
const outfit = [481,650,357,4145,101,5209,3158,9274,7214,505,4].reduce((look,id)=>toggleItem(look,byId(id)),empty);
assert.deepEqual(outfit.items,["357","4145","3158","clapper","shades","650"]);
assert.deepEqual(portraitItems(outfit.items).map(item=>item.id),[357,4145,3158,101,650,5209]);
assert.equal(outfit.pin,505);
assert.equal(outfit.background,9274);
assert.equal(outfit.colorId,"black");
assert.deepEqual(empty.items,[]);
console.log("Visitor wardrobe OK:",inventory.length,"items,",clothing.length,"animated pieces");
