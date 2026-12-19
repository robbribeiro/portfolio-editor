import { curated } from "./visitorBase.js";
import catalog from "./visitorCatalog.json" with {type:"json"};
const order = ["feet","body","neck","hand","face","head"];
const backs = new Set(catalog.backs);
export const inventory = [...curated,...catalog.extra.map(item=>({
  ...item, pt:item.pt || item.en, key:String(item.id)
}))];
export const colors = inventory.filter(item=>item.slot==="color");
export const clothing = inventory.filter(item=>order.includes(item.slot));
const byKey = new Map(clothing.map(item=>[item.key,item]));
export const byId = new Map(inventory.map(item=>[item.id,item]));
export const sceneItems = items=>items.filter(key=>!byKey.get(key)?.cardOnly);
export const iconUrl = item=>"/media/ui/"+(item.icon || "wardrobe")+"-"+item.id+".png";
const portraitOrder = ["feet","body","neck","face","head","hand"];

const featured = [4,4145,9274,4046,481,5209,101,650,3158,357,438,3146];
const priority = item => featured.includes(item.id) ? featured.indexOf(item.id) : featured.length;
inventory.sort((a,b)=>priority(a)-priority(b));

const companions = [750,751,752,753,754,755,756,757,758,759,5230,1235,5060];
export const puffles = [
  ...companions.map(id=>byId.get(id)),
  ...inventory.filter(item=>/puffle/i.test(item.en) && !companions.includes(item.id)),
];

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
  if (item.slot==="portrait") return look.portrait===item.id;
  return look.items.includes(item.key);
}

export function toggleItem(look,item) {
  if (item.slot==="color") return {...look,colorId:item.key,portrait:null};
  const active = isEquipped(look,item);
  if (item.slot==="portrait") return {...look,portrait:active ? null : item.id};
  if (item.slot==="background") return {...look,background:active ? null : item.id,portrait:null};
  const items = look.items.filter(key=>byKey.get(key).slot!==item.slot);
  if (!active) items.push(item.key);
  const rank = key=>order.indexOf(byKey.get(key).slot);
  return {...look,portrait:null,items:items.sort((a,b)=>rank(a)-rank(b))};
}
