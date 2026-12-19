import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {base,example,decode,encode,equip,linkFor,layers} from "./look.js";

process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const {catalog,packs}=JSON.parse(readFileSync("dist/catalog.json","utf8"));
const items=new Map(catalog.map(i=>[i.id,i]));
assert.equal(items.size,catalog.length);
const chunks=packs.map(file=>readFileSync("dist/media/"+file));
assert.equal(catalog.filter(i=>i.slot==="color").length,16);
for (const item of catalog) {
  assert.ok(item.icon && (item.fill || item.image || item.back),item.label);
  for (const [pack,offset,length] of [item.icon,item.image,item.back].filter(Boolean)) {
    const data=chunks[pack].subarray(offset,offset+length);
    assert.equal(data.length,length);
    assert.equal(data.readUInt32BE(),0x89504e47);
    assert.equal(data.toString("ascii",length-8,length-4),"IEND");
  }
  const next=equip(base,item);
  assert.deepEqual(decode(encode(next),items),next);
  if (item.slot!=="color") assert.deepEqual(equip(next,item),base);
}
assert.equal(decode("4-481-1066",items),null);
assert.equal(decode("4-1235",items),null);
assert.equal(decode("123456",items),null);
assert.equal(decode("481",items),null);
assert.ok(layers({color:1,neck:309},items).length);
assert.equal(equip(example,items.get(1066)).head,1066);
const full={...example,neck:309,face:101,hand:752,flag:500};
const params=new URLSearchParams(new URL(linkFor("https://example.org/",full,"João & Cia")).hash.slice(1));
assert.equal(params.get("n"),"João & Cia");
assert.deepEqual(decode(params.get("p"),items),full);
console.log(catalog.length,"opções validadas. Imagens, troca de peças e links OK.");
