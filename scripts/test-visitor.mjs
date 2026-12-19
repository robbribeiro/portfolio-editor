import assert from "node:assert/strict";
import fs from "node:fs";
import { inventory, puffles, inCategory, clothing, toggleItem, isEquipped, portraitItems, portraitLayers, sceneItems, colors, iconUrl } from "../src/data/visitorWardrobe.js";

const media = "public/media/";
const frames = JSON.parse(fs.readFileSync(media+"penguin/frames.json","utf8"));
const empty = {colorId:"blue",items:[],favorites:[]};
const byId = id=>inventory.find(item=>item.id===id);
const exists = file=>assert(fs.existsSync(media+file),file);
assert.equal(new Set(inventory.map(item=>item.id)).size,inventory.length);
for (const item of inventory) {
  if (item.preview) exists("penguin/clothes/"+item.preview[0]);
  else exists(iconUrl(item).slice("/media/".length));
  if (item.slot==="background") exists("ui/photo-"+item.id+".png");
  const worn = toggleItem(empty,item);
  assert(isEquipped(worn,item),item.en);
  if (item.slot!=="color") assert(!isEquipped(toggleItem(worn,item),item));
}
assert.equal(colors.length,16);
assert.equal(new Set(clothing.map(item=>item.key)).size,clothing.length);
assert.equal(inventory.length,518);
assert(!inventory.some(i=>[1736,1974,1947,1235,9285,9295,9238].includes(i.id) || i.category==="portrait"));
assert(!inventory.some(i=>i.id>=5408 && i.id<=5413));
assert.equal(inventory.filter(i=>i.slot==="background").length,21);
assert(!inventory.some(i=>i.slot==="pin" || i.category==="flag"));
assert.equal(clothing.length,481);
const womenswear = inventory.filter(i=>inCategory(i,"womenswear"));
assert.equal(womenswear.length,36);
assert(womenswear.every(i=>inCategory(i,"body") && !i.cardOnly && !i.sceneOnly));
assert.deepEqual(puffles.map(i=>i.id),[750,751,752,753,754,755,756,757,758,759,5230,5060]);
const categories = inventory.map(i=>i.category);
assert.deepEqual(categories.filter((c,i)=>c!==categories[i-1]),
  ["body","head","face","neck","hand","feet","hair","puffles","color","background"]);
assert.equal(inventory.filter(i=>inCategory(i,"accessories")).length,197);
for (const puffle of puffles) {
  assert(!inCategory(puffle,"accessories"));
  assert(!inCategory(puffle,"hand"));
}
for (const [id,category] of [[205,"body"],[1120,"head"],[5564,"hand"],[6283,"feet"],[9258,"background"]]) {
  assert(inCategory(byId(id),category));
}
for (const {id,key,sceneOnly,cardOnly} of clothing) {
  const layers = portraitLayers([key]);
  assert.equal(layers.includes(id),!sceneOnly);
  for (const layer of layers) exists("ui/paper-"+layer+".png");
  assert.equal(sceneItems([key]).includes(key),!cardOnly);
  if (cardOnly) continue;
  const path = "penguin/"+(frames[key] ? key : "clothes/"+id);
  exists(path+".webp");
  const poses = frames[key] ?? JSON.parse(fs.readFileSync(media+path+".json","utf8"));
  for (const page of new Set(Object.values(poses).map(p=>p[6]).filter(Boolean))) exists(path+"-"+page+".webp");
  for (let i=1;i<=30;i++) assert(poses[i+"_1"],id+" pose "+i);
}
const outfit = [481,650,357,4145,101,5209,3158,9274,4].reduce((look,id)=>toggleItem(look,byId(id)),empty);
assert.deepEqual(outfit.items,["357","4145","3158","clapper","shades","650"]);
assert.deepEqual(portraitItems(outfit.items).map(item=>item.id),[357,4145,3158,101,650,5209]);
assert.equal(outfit.background,9274);
assert.equal(outfit.colorId,"black");
assert.deepEqual(empty.items,[]);
console.log("Visitor wardrobe OK:",inventory.length,"items,",clothing.filter(i=>!i.cardOnly).length,"animated pieces");
