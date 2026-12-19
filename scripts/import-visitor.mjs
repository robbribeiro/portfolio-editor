import fs from "node:fs";
import assert from "node:assert/strict";
import { curated } from "../src/data/visitorBase.js";

const root = "assets-master-media/media/";
const source = root + "clothing/";
const out = "public/media/penguin/clothes/";
const ui = "public/media/ui/";
const read = file => JSON.parse(fs.readFileSync(file,"utf8"));
const items = read(root+"crumbs/en/items.json");
const colors = read(root+"crumbs/en/colors.json");
const slots = [null,"color","head","face","neck","body","hand","feet",null,"background"];
const existing = new Map(curated.map(item=>[item.id,item]));
const files = dir => new Set(fs.readdirSync(source+dir));
const paper = files("paper"), sprites = files("sprites"), icons = files("icon/120"), photos = files("photos");
const womensOutfits = {
  252:"Vestido rosa", 257:"Vestido de primavera", 279:"Jaqueta universitária rosa",
  784:"Vestido de verão amarelo", 844:"Camisa de caubói rosa", 4007:"Conjunto lavanda em camadas",
  4040:"Vestido roxo de patinação", 4066:"Vestido longo lavanda", 4070:"Conjunto de tênis rosa",
  4098:"Conjunto de estrela pop", 4099:"Vestido rosa de bolinhas", 4117:"Colete de tricô feminino",
  4134:"Casaco de inverno rosa", 4197:"Vestido com estampa de pétalas", 4210:"Túnica rústica com saia",
  4211:"Blusa e jaqueta urbana", 4312:"Vestido verde de bolinhas", 4353:"Vestido de princesa safira",
  4488:"Blusa de seda rosa", 4553:"Vestido roxo de bolinhas", 4556:"Blusa roxa com saia",
  4613:"Vestido executivo", 4660:"Vestido de praia", 4720:"Conjunto fúcsia",
  4725:"Vestido de baile de máscaras", 4801:"Vestido de festa céu noturno", 4857:"Vestido urbano",
  4877:"Conjunto de margaridas", 4881:"Conjunto punk", 4910:"Conjunto boho", 4916:"Conjunto de motociclista",
};
// Keep a mix of outfits and accessories in every slot, plus the entire puffle collection.
const additions = {
  body:[244,258,261,267,277,278,281,286,291,763,773,775,778,780,836,845,4001,4009,4016,4034,4035,4068,4076,4108,4126,4128,4259,4260,4285,4317,4369,4370,4456,4558,4559,4561,4615,4719,4755,4779,4785,4879,4981],
  head:[401,417,431,445,457,470,484,495,1016,1037,1057,1099,1148,1170,1208,1242,1272,1322,1422,1520,1698,1730,1751,1853,1914,1996],
  hair:[474,1067,1110,1139,1232,1316,1328,1340,1361,1370,1439,1478,1504,1554,1595,1632,1847,1907,1997],
  face:[102,116,122,132,136,2013,2022,2032,2044,2048,2059,2063,2069,2081,2108,2112,2121,2126,2158,2162,2174],
  neck:[167,178,187,193,306,313,3000,3006,3014,3022,3028,3034,3041,3056,3085,3091,3103,3121,3157,3177,3192,3207,3219,3249],
  hand:[338,340,345,715,729,5006,5031,5036,5043,5045,5053,5065,5111,5160,5189,5205,5212,5344,5371,5384,5420,5428,5471,5479,5487,5557],
  feet:[359,372,378,384,6002,6008,6015,6022,6031,6037,6044,6094,6101,6107,6141,6153,6167,6173,6200,6234,6259,6296],
};
const puffleColors = ["azul","rosa","preto","verde","roxo","vermelho","amarelo","branco","laranja","marrom"];
const excludedCards = new Set([1736,1947,1974]);
const puffleIds = Object.keys(items).map(Number).filter(id=>!excludedCards.has(id) && items[id].type!==8 && /puffle/i.test(items[id].name));
const ids = new Set([...existing.keys(),10,11,14,16,...Object.values(additions).flat(),
  ...Object.keys(womensOutfits).map(Number),...puffleIds]);
const extra = [], backs = [];
const copy = (file,dest) => fs.copyFileSync(source+file,dest);
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(ui,{recursive:true});

function exportSheet(id) {
  const poses = {};
  const {textures} = read(source+"sprites/"+id+".json");
  let preview;
  for (const [index,texture] of textures.entries()) {
    const {image,frames,size} = texture;
    const name = id+(index ? "-"+index : "")+".png";
    const used = frames.filter(f=>Number(f.filename.split("_")[0])<=30);
    if (!used.length) continue;
    if (id!==4145 || !fs.existsSync(out+name)) copy("sprites/"+image,out+name);
    for (const {filename,frame,sourceSize,spriteSourceSize,rotated} of used) {
      assert(!rotated);
      const {x,y,w,h} = frame;
      const pose = [x,y,w,h,spriteSourceSize.x-sourceSize.w/2,spriteSourceSize.y-sourceSize.h/2];
      if (index) pose.push(index);
      poses[filename] = pose;
      if (w*h>16 && (!preview || filename==="1_1")) preview = [name,x,y,w,h,size.w,size.h];
    }
  }
  for (let i=1;i<=30;i++) assert(poses[i+"_1"],id+" missing pose "+i);
  fs.writeFileSync(out+id+".json",JSON.stringify(poses));
  return preview;
}

const colorPt = {10:"Pêssego",11:"Verde escuro",14:"Cinza do Sensei",16:"Branco ártico"};
for (const id of [...ids].sort((a,b)=>a-b)) {
  const old = existing.get(id);
  const file = id+".png";
  const info = items[id];
  const slot = old?.slot ?? slots[info?.type];
  assert(slot,String(id));
  const data = {id,slot,en:info.name};
  if (womensOutfits[id]) {
    assert.equal(slot,"body");
    data.pt = womensOutfits[id];
    data.womenswear = true;
  }
  if (puffleColors[id-750]) data.pt = "Puffle "+puffleColors[id-750];
  if (id===5230) data.pt = "Puffle arco-íris";
  if (id===1235) data.pt = "Puffle da Cadence";
  if (id===5060) data.pt = "Puffle da EPF";
  const hasSprite = sprites.has(id+".json");
  const wearable = !["color","background"].includes(slot);
  if (wearable && !paper.has(file) && !hasSprite) continue;
  if (slot==="color") {
    if (!colors[id-1]) continue;
    data.fill = colors[id-1].replace("0x","#");
    data.pt = colorPt[id];
  }
  if (slot==="background") copy("photos/"+file,ui+"photo-"+file);
  if (wearable) {
    if (paper.has(file)) {
      if (id!==4145 || !fs.existsSync(ui+"paper-"+file)) copy("paper/"+file,ui+"paper-"+file);
      if (paper.has(id+"_back.png")) {
        copy("paper/"+id+"_back.png",ui+"paper-"+id+"_back.png");
        backs.push(id);
      }
    } else data.sceneOnly = true;
    if (!hasSprite) data.cardOnly = true;
    if (slot==="head" && (/^(The |.*\b(hair|wig|braids?|ponytail|pigtails?|mohawk|up-do)\b)/i.test(data.en) || [11381,11382].includes(id))) data.category = "hair";
    if (hasSprite && (!old || old.key===String(id))) {
      const preview = exportSheet(id);
      if (!icons.has(file) && !paper.has(file)) {
        assert(preview,String(id));
        data.preview = preview;
      }
    }
  }
  if (icons.has(file)) {
    if (id!==4145 || !fs.existsSync(ui+"wardrobe-"+file)) copy("icon/120/"+file,ui+"wardrobe-"+file);
  } else if (slot==="background") data.icon = "photo";
  else if (!data.preview) {
    assert(paper.has(file),String(id));
    data.icon = "paper";
  }
  if (!old) extra.push(data);
}
assert.equal(existing.size,curated.length);
assert.equal(curated.length+extra.length,522);
fs.writeFileSync("src/data/visitorCatalog.json",JSON.stringify({backs,extra}));
console.log("Total",curated.length+extra.length,"extra",extra.length,"back layers",backs.length);
console.log("On island only",extra.filter(i=>i.sceneOnly).length,"on card only",extra.filter(i=>i.cardOnly).length);
console.log("On a clean import run scripts/import-rob.ps1 -Visitor to restore the custom palette.");
