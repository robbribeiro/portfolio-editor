// Read-only, for preparing a future client entry without modifying the portfolio.
import {readFileSync,existsSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {decode,encode,order} from "./look.js";

process.chdir(fileURLToPath(new URL("..",import.meta.url)));
const input=process.argv[2]?.trim();
if (!input) throw Error('Informe o link ou o código do pinguim entre aspas.');
const params=new URLSearchParams(input.includes("#") ? input.split("#")[1] : {p:input});
const {catalog}=JSON.parse(readFileSync("provador/dist/catalog.json","utf8"));
const items=new Map(catalog.map(i=>[i.id,i]));
const look=decode(params.get("p") || "",items);
if (!look) throw Error("Visual inválido ou incompleto. Confira o código.");
const pieces=order.filter(key=>look[key]).map(key=>items.get(look[key]));
const root="assets-master-media/media/clothing/";
const media=pieces.filter(i=>i.slot!=="color").map(({id,label,slot,back,image})=>{
  const dir=slot==="flag"?"icon/120":slot==="photo"?"photos":"paper";
  return {id,label,slot,
    files:[back && root+dir+"/"+id+"_back.png",image && root+dir+"/"+id+".png"].filter(Boolean),
    ...(dir==="paper" && {sprite:existsSync(root+"sprites/"+id+".json")})
  };
});
const {photo:background,color:colorId,...clothes}=look;
console.log(JSON.stringify({
  name:params.get("n")||"",code:encode(look),colorId,
  outfit:{color:items.get(colorId).fill,...clothes,background},media
},null,2));
