import { DIRS } from "./geometry.js";
import sequences from "./sequences.json" with { type: "json" };
import audio from "./audio.json" with { type: "json" };
import { colors } from "../data/visitorWardrobe.js";

export const FPS = 24;
const special = { gong: audio.props.gong.frame, cowbell: audio.props.cowbell.frame };
export const actionLength = {
  wave: sequences[25].length, throw: sequences[27].length,
  gong: sequences[special.gong].length, cowbell: sequences[special.cowbell].length,
};
// The two secret actions in secret_frames.json require every other slot to be empty.
export function equippedAction(action, items) {
  if (items.length === 1) {
    if (items[0] === "gong" && action === "dance") return "gong";
    if (items[0] === "cowbell" && action === "wave") return "cowbell";
  }
  return action;
}

export function frameFor(state, dir, tick) {
  const direction = DIRS.indexOf(dir) + 1;
  const id = special[state] ?? { walk: direction + 8, sit: direction + 16, wave: 25, dance: 26,
    throw: 26 + Math.round(direction / 2) }[state] ?? direction;
  const sequence = sequences[id];
  return sequence[tick % sequence.length];
}

const base = "/media/penguin/";
const images = {};
let frames;
const loading = new Set();
const clothesCache = new Set();
async function loadSheet(key) {
  loading.add(key);
  const image = new Image();
  const clothing = /^\d+$/.test(key);
  const path = base + (clothing ? "clothes/" : "") + key;
  image.src = path + ".webp";
  const [, poses] = await Promise.all([image.decode(), clothing ? fetch(path+".json").then(r=>r.json()) : null]);
  if (clothing) {
    const pages = new Set(Object.values(poses).map(p=>p[6]).filter(Boolean));
    if (pages.size) {
      image.pages = {};
      await Promise.all([...pages].map(async index=>{
        const page = new Image();
        page.src = path+"-"+index+".webp";
        await page.decode();
        image.pages[index] = page;
      }));
    }
    frames[key] = poses;
    clothesCache.add(key);
    // Keep at most two full outfits decoded. Worn items are refreshed in layer().
    if (clothesCache.size > 12) {
      const oldest = clothesCache.values().next().value;
      clothesCache.delete(oldest);
      delete images[oldest];
      delete frames[oldest];
      for (const k of itemLoops.keys()) if (k.startsWith(oldest + ":")) itemLoops.delete(k);
    }
  }
  images[key] = image;
  loading.delete(key);
}
const spritesReady = Promise.all([
  fetch(base + "frames.json").then(r => r.json()).then(data => { frames = data; }),
  loadSheet("player"), loadSheet("base"), loadSheet("reindeer"),
]);
spritesReady.catch(error => console.error("Erro nos sprites do pinguim", error));

// Item-specific dance intro + loop ranges from crumbs/en/penguin.json (action 26).
const danceChains = {
  "752": { intro: 20, start: 17, end: 19 },
  "756": { intro: 23, start: 7, end: 23 },
  "757": { intro: 160, start: 7, end: 160 },
};
const itemLoops = new Map();
function itemFrame(item, frame, tick) {
  const poses = frames[item];
  if (!poses) return frame;
  const action = frame.split("_")[0];
  if (action === "26" && danceChains[item]) {
    const { intro, start, end } = danceChains[item];
    const n = tick < intro ? tick + 1 : start + ((tick - intro) % (end - start + 1));
    const chained = "26_" + n;
    if (poses[chained]) return chained;
  }
  const key = item + ":" + action;
  let list = itemLoops.get(key);
  if (!list) {
    const prefix = action + "_";
    list = Object.keys(poses)
      .filter(k => k.startsWith(prefix))
      .sort((a, b) => Number(a.slice(prefix.length)) - Number(b.slice(prefix.length)));
    itemLoops.set(key, list);
  }
  if (!list.length) return frame;
  if (list.length < (sequences[action]?.length ?? 0)) return list[tick % list.length];
  return poses[frame] ? frame : list[0];
}
// Only cache the small tinted body crops, not a full texture per color.
const tinted = new Map();
function bodyFor(sheet, key, color) {
  const id = color + key;
  if (tinted.has(id)) return tinted.get(id);
  const [x,y,w,h] = frames[sheet][key];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(images[sheet],x,y,w,h,0,0,w,h);
  ctx.globalCompositeOperation = "destination-atop";
  ctx.drawImage(images[sheet],x,y,w,h,0,0,w,h);
  if (tinted.size >= 420) tinted.delete(tinted.keys().next().value);
  tinted.set(id,canvas);
  return canvas;
}

export function drawPenguin(ctx, p, tick = 0) {
  if (!frames || !images.player || !images.base) return;
  let ready = true;
  const solo = p.items?.length === 1 ? p.items[0] : null;
  if (special[solo]) {
    const sheet = solo + "Action";
    if (!images[sheet] && !loading.has(sheet)) loadSheet(sheet).catch(console.error);
  }
  const active = special[p.state] && solo === p.state && images[solo + "Action"];
  const sheet = active ? solo + "Action" : "player";
  const frame = special[p.state] && !active ? "1_1" : frameFor(p.state, p.dir, tick);
  const color = colors.find(c => c.key === p.colorId) ?? colors[0];
  function layer(sheet, key) {
    if (!images[sheet]) {
      ready = false;
      if (!loading.has(sheet)) loadSheet(sheet).catch(error => console.error(sheet, error));
      return;
    }
    if (clothesCache.delete(sheet)) clothesCache.add(sheet);
    const pose = frames[sheet]?.[key];
    if (!pose) return;
    const [x,y,w,h,dx,dy,page] = pose;
    ctx.drawImage(page ? images[sheet].pages[page] : images[sheet],x,y,w,h,dx,dy,w,h);
  }
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.scale(p.scale ?? 1,p.scale ?? 1);
  layer("base","shadow");
  if (p.isPlayer || p.selected) layer("base","ring");
  const body = "body/" + frame;
  ctx.drawImage(bodyFor(sheet,body,color.fill),frames[sheet][body][4],frames[sheet][body][5]);
  layer(sheet,"penguin/" + frame);
  // Item 4145, front pose, trimmed at (160, 157) on a 400px square.
  if (frame === "1_1" && p.items?.includes("reindeer") && images.reindeer) {
    ctx.drawImage(images.reindeer, -40, -43);
  }
  for (const item of p.items ?? []) {
    if (item === "reindeer") continue;
    layer(item, itemFrame(item, frame, tick));
  }
  ctx.restore();
  return ready;
}
