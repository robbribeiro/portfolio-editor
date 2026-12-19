import { build } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { CONTACT } from "../src/data/portfolio.js";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
if (!fs.existsSync("dist/catalog.json")) throw Error("Execute node provador/prepare.mjs primeiro.");
const ui=["card-bg-player","card-photo","profile-inventory-bg","profile-large-box","large-box-hover",
  "profile-badge-star","paperdoll-body","paperdoll-paperdoll","folio-window-button","folio-window-button-hover",
  "profile-inventory-sort-button","profile-tab-arrow","profile-blue-x","blue-button","blue-button-hover"];
fs.mkdirSync("dist/ui",{recursive:true});
for (const name of ui) fs.copyFileSync("../public/media/ui/"+name+".png","dist/ui/"+name+".png");
for (const name of ["Burbank-Big-Regular-Bold","Burbank-Small-Bold","Burbank-Small-Medium"]) {
  fs.copyFileSync("../public/fonts/"+name+".woff2","dist/ui/"+name+".woff2");
}
fs.copyFileSync("../public/media/hero/dock.webp","dist/ui/dock.webp");
fs.copyFileSync("../assets/favicon-puffle.png","dist/ui/puffle.png");
fs.copyFileSync("style.css","dist/style.css");
fs.copyFileSync("index.html","dist/index.html");
await build({configFile:false,publicDir:false,plugins:[react()],build:{
  emptyOutDir:false,lib:{entry:"main.jsx",name:"Provador",formats:["iife"],fileName:()=>"app.js"}
},define:{"process.env.NODE_ENV":JSON.stringify("production"),WHATSAPP_URL:JSON.stringify(CONTACT.whatsappUrl)}});
