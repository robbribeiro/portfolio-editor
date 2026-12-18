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

const backgrounds = wardrobe.backgrounds.map(([id,pt,en]) => ({id,slot:"background",pt,en}));
// Flags and collectible pins share a single space on the card.
const countries = "CA US AU GB BE BR CN DK FI FR DE IL JP KR NL NO PL RU ES SE CH TR MX NZ IE PT ZA IN IT BZ EG HU - AR JM CL CO PR PE VE CR GT SG MY PH HT DO UY EC".split(" ");
const namesPt = new Intl.DisplayNames("pt-BR",{type:"region"});
const namesEn = new Intl.DisplayNames("en",{type:"region"});
const flags = countries.flatMap((code,index)=>code==="-" ? [] :
  [{id:500+index,slot:"pin",category:"flag",pt:namesPt.of(code),en:namesEn.of(code)}]);
const pins = [
  [7214,"Fones de ouvido","Headphones"], [7099,"Câmera","Camera"],
  [579,"Microfone","Microphone"], [551,"Nota musical","Music note"],
  [615,"Clave de sol","Treble clef"], [616,"Disco","Record"],
  [605,"Livro","Book"], [609,"Chave do Rockhopper","Rockhopper's key"],
  [7041,"Flocos de neve","Snowflakes"], [7139,"Floco de neve","Snowflake"],
  [7119,"Estrela de ouro","Gold star"], [7143,"Estrela cadente","Shooting star"],
].map(([id,pt,en])=>({id,slot:"pin",pt:"Pin de "+pt.toLowerCase(),en:en+" pin"}));
const byKey = new Map(clothing.map(item=>[item.key,item]));
const order = ["feet","body","neck","hand","face","head"];
const portraitOrder = ["feet","body","neck","face","head","hand"];
export const inventory = [...colors,...clothing,...backgrounds,...pins,...flags];
const featured = [4,4145,9274,4046,481,5209,101,650,3158,357,438,3146];
const priority = item => featured.includes(item.id) ? featured.indexOf(item.id) : featured.length;
inventory.sort((a,b)=>priority(a)-priority(b));

export function portraitItems(items) {
  const rank = item=>portraitOrder.indexOf(item.slot);
  return items.map(key=>byKey.get(key)).sort((a,b)=>rank(a)-rank(b));
}

export function isEquipped(look,item) {
  if (item.slot==="color") return look.colorId===item.key;
  if (item.slot==="background") return look.background===item.id;
  if (item.slot==="pin") return look.pin===item.id;
  return look.items.includes(item.key);
}

export function toggleItem(look,item) {
  if (item.slot==="color") return {...look,colorId:item.key};
  const active = isEquipped(look,item);
  if (item.slot==="background") return {...look,background:active ? null : item.id};
  if (item.slot==="pin") return {...look,pin:active ? null : item.id};
  const items = look.items.filter(key=>byKey.get(key).slot!==item.slot);
  if (!active) items.push(item.key);
  const rank = key=>order.indexOf(byKey.get(key).slot);
  return {...look,items:items.sort((a,b)=>rank(a)-rank(b))};
}
