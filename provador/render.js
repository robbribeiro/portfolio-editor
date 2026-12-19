import { layers } from "./look.js";

// The catalog uses [pack, offset, length] references. Keep a bounded cache
// and reuse in-flight requests when several cells share the same pack.
export function artwork(packs) {
  const cache=new Map();
  async function source(ref) {
    if (typeof ref==="string") return "./ui/"+ref+".png";
    const [num,start,length]=ref;
    if (!cache.has(num)) {
      const request=fetch("./media/"+packs[num]).then(async response=>{
        if (!response.ok) throw Error(response.status);
        return response.blob();
      }).catch(error=>{cache.delete(num);throw error;});
      cache.set(num,request);
      if (cache.size>36) cache.delete(cache.keys().next().value);
    }
    const pack=await cache.get(num);
    return URL.createObjectURL(pack.slice(start,start+length,"image/png"));
  }
  return async ref=>{
    const img=new Image();
    img.src=await source(ref);
    try { await img.decode(); return img; }
    finally { if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src); }
  };
}

// Same 600px paper doll, offsets, depth order and pin position as the player card.
export async function portrait(look,items,load) {
  const selected=layers(look,items);
  const [bg,body,outline,pin,...clothes]=await Promise.all([
    load(items.get(look.photo)?.image || "card-photo"),load("paperdoll-body"),
    load("paperdoll-paperdoll"),look.flag && load(items.get(look.flag).icon),
    ...selected.map(load),
  ]);
  const card=document.createElement("canvas");
  card.width=card.height=840;
  const ctx=card.getContext("2d");
  ctx.scale(2,2);
  ctx.translate(-90,-103);
  ctx.drawImage(body,0,0,600,600);
  ctx.globalCompositeOperation="multiply";
  ctx.fillStyle=items.get(look.color).fill;
  ctx.fillRect(0,0,600,600);
  ctx.globalCompositeOperation="destination-in";
  ctx.drawImage(body,0,0,600,600);
  ctx.globalCompositeOperation="destination-over";
  ctx.drawImage(bg,90,103,420,420);
  ctx.globalCompositeOperation="source-over";
  ctx.drawImage(outline,0,0,600,600);
  for (const image of clothes) ctx.drawImage(image,0,0,600,600);
  if (pin) ctx.drawImage(pin,107,140,80,80);
  return card;
}
