import { curated } from "./visitorBase.js";
import catalog from "./visitorCatalog.json" with {type:"json"};
const order = ["feet","body","neck","hand","face","head"];
const backs = new Set(catalog.backs);
const companions = [750,751,752,753,754,755,756,757,758,759,5230,5060,1235];
const sections = ["body","head","face","neck","hand","feet","hair","puffles","color","background"];
const accessories = ["head","face","neck","hand"];
// Display categories are independent of the slots used by the room animations.
function categorize(item) {
  let category = item.category ?? item.slot;
  if (companions.includes(item.id)) category = "puffles";
  return {...item,category};
}
export function inCategory(item,group) {
  if (group==="womenswear") return item.category==="body" && (item.womenswear || /\bdress\b/i.test(item.en));
  return group==="accessories" ? accessories.includes(item.category) : item.category===group;
}

// Keep variants together even when their original IDs span different catalogs.
const families = {
  body:[/^(black|pink|green|purple|blue|red|orange|yellow) hoodie$/i,/hoodie/i,/pullover|sweater/i,/jacket|coat|parka/i,
    /love my/i,/heart my/i,/pixel/i,/shirt|tee|top/i,
    /jersey|shorts|tennis/i,/skirt|blouse/i,/polka-dot dress/i,/dress|kimono|gown/i,/tuxedo|black suit/i,/uniform|apron|groomer|medic|trainer|wrangler/i,/puffle costume/i,/costume/i],
  head:[/headphone|headset|earpiece|earmuff/i,/toque|chullo/i,/propeller/i,/puffle cap/i,/cap/i,/puffle hat/i,/hat|fedora|sombrero/i,/helmet/i,/crown/i,/ears/i],
  face:[/sunglasses|shades|aviator/i,/glasses|spectacles|monocle/i,/goggles|snorkel/i,/mask|eyepatch|helmet/i,/eyes/i],
  neck:[/scarf|bandana/i,/tie/i,/necklace|lei|chain|bling/i,/camera/i,/wings/i,/cloak|cape/i,/pack/i],
  hand:[/clapboard|camera|laptop|joystick/i,/microphone|megaphone/i,/guitar|bass/i,/bell|gong|drum|tambourine/i,
    /board|stick|basketball/i,/watch|bracelet|mittens/i,/stuffie|teddy/i,/balloon/i],
  feet:[/sneakers|hightops|trainers/i,/running shoes/i,/dress shoes/i,/shoes/i,/boots/i,/skates/i,/flips|flippers|sandals/i,/slippers/i],
};
function family(item) {
  if (item.category==="puffles") return companions.indexOf(item.id);
  if (item.category==="background") return Number(/puffle/i.test(item.en));
  const patterns = families[item.category];
  if (!patterns) return 0;
  const index = patterns.findIndex(pattern=>pattern.test(item.en));
  return index===-1 ? patterns.length : index;
}
export const inventory = [...curated,...catalog.extra.map(item=>({
  ...item, pt:item.pt || item.en, key:String(item.id)
}))].map(categorize).sort((a,b)=>sections.indexOf(a.category)-sections.indexOf(b.category)
  || family(a)-family(b) || a.id-b.id);
export const colors = inventory.filter(item=>item.slot==="color");
export const clothing = inventory.filter(item=>order.includes(item.slot));
const byKey = new Map(clothing.map(item=>[item.key,item]));
export const byId = new Map(inventory.map(item=>[item.id,item]));
export const sceneItems = items=>items.filter(key=>!byKey.get(key)?.cardOnly);
export const iconUrl = item=>"/media/ui/"+(item.icon || "wardrobe")+"-"+item.id+".png";
const portraitOrder = ["feet","body","neck","face","head","hand"];

export const puffles = inventory.filter(item=>item.category==="puffles");

export function portraitItems(items) {
  const rank = item=>portraitOrder.indexOf(item.slot);
  return items.map(key=>byKey.get(key)).sort((a,b)=>rank(a)-rank(b));
}

export function portraitLayers(items) {
  const worn = portraitItems(items).filter(item=>!item.sceneOnly);
  const back = worn.findLast(item=>backs.has(item.id));
  return worn.flatMap(item=>item===back ? [item.id+"_back",item.id] : [item.id]);
}

export function isEquipped(look,item) {
  if (item.slot==="color") return look.colorId===item.key;
  if (item.slot==="background") return look.background===item.id;
  return look.items.includes(item.key);
}

export function toggleItem(look,item) {
  if (item.slot==="color") return {...look,colorId:item.key};
  const active = isEquipped(look,item);
  if (item.slot==="background") return {...look,background:active ? null : item.id};
  const items = look.items.filter(key=>byKey.get(key).slot!==item.slot);
  if (!active) items.push(item.key);
  const rank = key=>order.indexOf(byKey.get(key).slot);
  return {...look,items:items.sort((a,b)=>rank(a)-rank(b))};
}
