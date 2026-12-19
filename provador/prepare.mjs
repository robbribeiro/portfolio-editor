// Assemble a stand-alone wardrobe from the original Club Penguin assets.
import fs from "node:fs";
import { inflateSync } from "node:zlib";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { byId } from "../src/data/visitorWardrobe.js";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const root = "assets-master-media/media/";
const read = path => JSON.parse(fs.readFileSync(path, "utf8"));
const definitions = read(root+"crumbs/en/items.json");
const colors = read(root+"crumbs/en/colors.json");
const dest = "provador/dist/";
fs.mkdirSync(dest+"media",{recursive:true});
const dir = name => new Map(fs.readdirSync(root+"clothing/"+name).filter(f=>f.endsWith(".png"))
  .map(f=>[f.slice(0,-4),root+"clothing/"+name+"/"+f]));
const paper = dir("paper"), photos = dir("photos"), icons = dir("icon/120");
const slots = ["","color","head","face","neck","body","hand","feet","flag","photo"];
const extras = {
  11381:"head",11382:"head",1271:"head",13116:"neck",14552:"body",14553:"body",
  15067:"hand",1542:"head",16109:"feet",16110:"feet",2033:"face",2067:"face",
  3196:"neck",4380:"body",4554:"body",4776:"body",5582:"hand",6077:"feet",6195:"feet",
};
const names = {
  11381:"Cabelo loiro com faixa",11382:"Tranças castanhas",1271:"Chapéu de pirata",
  13116:"Cachecol verde",14552:"Camiseta branca",14553:"Saia roxa",15067:"Guitarra roxa",
  1542:"Gorro roxo",16109:"Sapatos verdes",16110:"Sandálias azuis",2033:"Barba de pirata",
  2067:"Máscara verde",3196:"Avental vermelho",4380:"Jaqueta preta",4554:"Traje de pirata",
  4776:"Fantasia de pinguim",5582:"Luvas vermelhas",6077:"Sapatos pretos",6195:"Sapatos amarelos",
};
const companions = new Set([750,751,752,753,754,755,756,757,758,759,5060,5230]);
const dinos = ["azul","preto","rosa","vermelho","roxo","amarelo"];
for (let id=5408;id<=5413;id++) {
  extras[id]="hand"; names[id]="Puffle dinossauro "+dinos[id-5408]; companions.add(id);
}
for (let id=5300;id<=5331;id++) {
  extras[id]="hand"; names[id]="Celular "+(id-5299);
}

// Original indexed PNGs use filter 0. Inspect the transparency of the palette
// instead of relying on file size (some capes have only a visible back).
function inspect(file) {
  if (!file) return null;
  const png=fs.readFileSync(file), width=png.readUInt32BE(16), height=png.readUInt32BE(20);
  const chunks=[];
  let alpha;
  for (let i=8;i<png.length;) {
    const length=png.readUInt32BE(i), type=png.toString("ascii",i+4,i+8);
    const data=png.subarray(i+8,i+8+length);
    if (type==="IDAT") chunks.push(data);
    if (type==="tRNS") alpha=data;
    i+=length+12;
  }
  const raw=inflateSync(Buffer.concat(chunks));
  if (png[24]!==8 || png[28]!==0) throw Error(file);
  if (png[25]===6 && /^.*paper\x2f75\d\.png$/.test(file)) {
    // Ten original puffles are RGBA, with the leash above the face.
    if (raw.length!==height*(4*width+1)) throw Error(file);
    return {visible:true,box:[333,340,128,148]};
  }
  if (png[25]!==3 || raw.length!==height*(width+1)) throw Error(file);
  let l=width,r=-1,t=height,b=-1,count=0;
  const opacity=Buffer.alloc(256,255);
  alpha?.copy(opacity);
  for (let y=0,i=0;y<height;y++) {
    if (raw[i++]!==0) throw Error(file);
    for (let x=0;x<width;x++) {
      if (opacity[raw[i++]]<32) continue;
      count++; l=Math.min(l,x); r=Math.max(r,x); t=Math.min(t,y); b=y;
    }
  }
  if (count<8) return null;
  return {count,box:[l,t,r-l+1,b-t+1]};
}
const catalog=[], excluded=[], stats=[];
const candidates=new Set([...Object.keys(definitions),...paper.keys(),...photos.keys()]);
for (const key of candidates) {
  if (!/^\d+$/.test(key)) continue;
  const id=Number(key), def=definitions[id], old=byId.get(id);
  const slot=extras[id] || (photos.has(key)?"photo":slots[def?.type]);
  const en=def?.name || names[id] || "Fundo "+id;
  const reject=reason=>excluded.push({id,en,reason});
  if (def?.type===10 || /^Remove .* Item$/i.test(en)) continue;
  const color=slot==="color" && id<=colors.length;
  const icon=icons.get(key);
  const front=color || slot==="flag" ? icon : slot==="photo" ? photos.get(key) : paper.get(key);
  const rear=paper.get(key+"_back");
  const art=inspect(front), back=inspect(rear);
  if (!art && !back) { reject("Sem imagem visível no cartão"); continue; }
  if (art && paper.has(key)) stats.push([id,art.count,...art.box]);
  if (!slot || slot==="color" && !color || (paper.has(key) && art?.count>140000)) {
    reject("Cartão completo ou personagem fixo"); continue;
  }
  const hair=slot==="head" && (old?.category==="hair" || /^(The |.*\b(hair|wig|braids?|ponytail|pigtails?|mohawk|up-do)\b)/i.test(en) || [11381,11382].includes(id));
  const group=companions.has(id)?"puffles":hair?"hair":slot;
  const label=old?.pt || names[id] || en;
  const item={id,slot,group,label};
  if (en!==label) item.en=en;
  if (color) item.fill=colors[id-1].replace("0x","#");
  if (back) item.back=rear;
  if (art && !color) item.image=front;
  if (icon && (icon===front || inspect(icon))) item.icon=icon;
  else {
    item.icon=item.image || item.back;
    if (slot!=="photo") item.crop=(art||back).box;
  }
  catalog.push(item);
}
fs.writeFileSync("provador/audit.json",JSON.stringify({excluded,stats}));
console.log("Catálogo",catalog.length, Object.fromEntries(Object.entries(Object.groupBy(catalog,i=>i.group)).map(([key,list])=>[key,list.length])));

// Group small PNGs in cacheable, content-addressed packs. Only requested
// thumbnails and the selected outfit need to be decoded by the browser.
const priority=[4046,224,4016,294,279,244,258,291,4066,4007,4958,267,4068,4040,277,278,481,1066,657,438,407,1555,101,3158,6044,5209,752,9236];
const rank=id=>priority.includes(id)?priority.indexOf(id):id+priority.length;
catalog.sort((a,b)=>rank(a.id)-rank(b.id));
const refs=new Map(), packs=[];
let parts=[],length=0;
function flush() {
  if (!length) return;
  const data=Buffer.concat(parts);
  const file=createHash("sha256").update(data).digest("hex").slice(0,18)+".bin";
  fs.writeFileSync(dest+"media/"+file,data);
  packs.push(file); parts=[]; length=0;
}
for (const field of ["icon","image","back"]) {
  for (const item of catalog) {
    const path=item[field];
    if (!path) continue;
    if (!refs.has(path)) {
      const bytes=fs.readFileSync(path);
      if (length+bytes.length>245760) flush();
      refs.set(path,[packs.length,length,bytes.length]);
      parts.push(bytes); length+=bytes.length;
    }
    item[field]=refs.get(path);
  }
  flush();
}
fs.writeFileSync(dest+"catalog.json",JSON.stringify({catalog,packs}));
console.log(packs.length,"pacotes de imagens");
