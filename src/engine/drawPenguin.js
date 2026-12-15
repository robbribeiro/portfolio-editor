import { DIRS } from "./geometry.js";
import sequences from "./sequences.json" with { type: "json" };

export const CP_COLORS = [
  ["blue","Azul","#003366"], ["red","Vermelho","#CC0000"],
  ["pink","Rosa","#FF3399"], ["black","Preto","#333333"],
  ["green","Verde","#009900"], ["orange","Laranja","#FF6600"],
  ["yellow","Amarelo","#FFCC00"], ["purple","Roxo","#660099"],
  ["aqua","Aqua","#02A797"], ["lime","Lima","#8AE302"],
].map(([id,name,fill]) => ({ id, name, fill }));

export const CP_ITEMS = {
  headphones: { id: "headphones", namePt: "Fones de ouvido", nameEn: "Headphones", slot: "head" },
  beanie: { id: "beanie", namePt: "Touca Azul", nameEn: "Blue Toque", slot: "head" },
  shades: { id: "shades", namePt: "Óculos Escuros", nameEn: "Cool Shades", slot: "face" },
  clapper: { id: "clapper", namePt: "Claquete", nameEn: "Clapperboard", slot: "hand" },
};

export const FPS = 24;
export const actionLength = { wave: sequences[25].length, throw: sequences[27].length };
export function frameFor(state, dir, tick) {
  const direction = DIRS.indexOf(dir) + 1;
  const id = { walk: direction + 8, sit: direction + 16, wave: 25, dance: 26,
    throw: 26 + Math.round(direction / 2) }[state] ?? direction;
  const sequence = sequences[id];
  return sequence[tick % sequence.length];
}

const base = "/media/penguin/";
const images = {};
let frames;
const loading = new Set();
async function loadSheet(key) {
  loading.add(key);
  const image = new Image();
  image.src = base + key + ".png";
  await image.decode();
  images[key] = image;
  loading.delete(key);
}
const spritesReady = Promise.all([
  fetch(base + "frames.json").then(r => r.json()).then(data => { frames = data; }),
  loadSheet("player"), loadSheet("base"), loadSheet("headphones"),
]);
spritesReady.catch(error => console.error("Erro nos sprites do pinguim", error));

// Only cache the small tinted body crops, not a full texture per color.
const tinted = new Map();
function bodyFor(key, color) {
  const id = color + key;
  if (tinted.has(id)) return tinted.get(id);
  const [x,y,w,h] = frames.player[key];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(images.player,x,y,w,h,0,0,w,h);
  ctx.globalCompositeOperation = "destination-atop";
  ctx.drawImage(images.player,x,y,w,h,0,0,w,h);
  if (tinted.size >= 420) tinted.delete(tinted.keys().next().value);
  tinted.set(id,canvas);
  return canvas;
}

export function drawPenguin(ctx, p, tick = 0) {
  if (!frames || !images.player || !images.base) return;
  const frame = frameFor(p.state, p.dir, tick);
  const color = CP_COLORS.find(c => c.id === p.colorId) ?? CP_COLORS[0];
  function layer(sheet, key) {
    if (!images[sheet]) {
      if (!loading.has(sheet)) loadSheet(sheet).catch(error => console.error(sheet, error));
      return;
    }
    const [x,y,w,h,dx,dy] = frames[sheet][key];
    ctx.drawImage(images[sheet],x,y,w,h,dx,dy,w,h);
  }
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.scale(p.scale ?? 1,p.scale ?? 1);
  layer("base","shadow");
  if (p.isPlayer || p.selected) layer("base","ring");
  const body = "body/" + frame;
  ctx.drawImage(bodyFor(body,color.fill),frames.player[body][4],frames.player[body][5]);
  layer("player","penguin/" + frame);
  for (const item of ["clapper","shades","headphones","beanie"]) {
    // The clapboard has no hand tracking for these actions.
    if (item === "clapper" && (p.state === "dance" || p.state === "throw")) continue;
    if (p.items?.includes(item)) layer(item,frame);
  }
  if (p.name) {
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "white";
    ctx.strokeText(p.name,0,35);
    ctx.fillStyle = "#101825";
    ctx.fillText(p.name,0,35);
  }
  ctx.restore();
}
