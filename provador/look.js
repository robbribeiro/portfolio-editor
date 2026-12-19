export const order=["color","photo","feet","body","neck","face","head","hand","flag"];
export const base={color:12};
export const example={color:12,head:481,body:4046,feet:6044,photo:9250};

export function equip(look,item) {
  const next={...look};
  if (next[item.slot]===item.id && item.slot!=="color") delete next[item.slot];
  else next[item.slot]=item.id;
  return next;
}
export function encode(look) {
  return order.map(slot=>look[slot]).filter(Boolean).join("-");
}
export function decode(code, items) {
  if (!/^\d{1,5}(-\d{1,5}){0,8}$/.test(code)) return null;
  const result={};
  for (const id of code.split("-")) {
    const item=items.get(Number(id));
    if (!item || result[item.slot]) return null;
    result[item.slot]=item.id;
  }
  return result.color ? result : null;
}
export function linkFor(url,look,name) {
  const link=new URL(url);
  link.search="";
  const params=new URLSearchParams({p:encode(look)});
  if (name.trim()) params.set("n",name.trim());
  link.hash=params;
  return link.href;
}
export function layers(look,items) {
  const pieces=order.slice(2,-1).map(slot=>items.get(look[slot])).filter(Boolean);
  const back=pieces.findLast(piece=>piece.back);
  return [back?.back,...pieces.map(piece=>piece.image)].filter(Boolean);
}
