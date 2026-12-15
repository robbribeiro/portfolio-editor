import fs from "node:fs";
import assert from "node:assert/strict";

// Read the generated Phaser Editor declarations as data, without executing Yukon.
const layouts = {};
for (const name of ["town","coffee","dance","shop"]) {
  const input = "assets-master-media/media/rooms/" + name + "/";
  const out = "public/media/rooms/" + name + "/";
  const read = suffix => JSON.parse(fs.readFileSync(input + name + suffix, "utf8"));
  const pack = read("-pack.json").section1.files;
  assert(pack.some(f => f.type === "multiatlas" && f.key === name));
  const atlas = read(".json");
  const frames = new Map(atlas.textures.flatMap(({image,frames}) =>
    frames.map(f => [f.filename,{...f,image}])));
  const code = fs.readFileSync("yukon-main/src/scenes/rooms/" + name + "/" +
    name[0].toUpperCase() + name.slice(1) + ".js", "utf8");
  const sorted = code.match(/const sort = \[([^\]]+)\]/)[1].split(", ");
  const objects = new Map();
  const layers = [];
  for (const [,id,type,args] of code.matchAll(/(?:const (\w+) = )?this\.add\.(image|sprite|container)\(([^)]+)\)/g)) {
    const [x,y,key,frame] = JSON.parse("[" + args + "]");
    if (id) objects.set(id,{x,y});
    const entranceLight = name === "town" && ["canopy_lights","disco_lights"].includes(id);
    if (type === "container" || (!entranceLight && id && code.includes(" "+id + ".visible = false"))) continue;
    // The portfolio contact button replaces the store catalog.
    if (name === "shop" && frame === "catalog") continue;
    assert.equal(key,name);
    assert(frames.has(frame), frame);
    const parent = code.match(new RegExp("(\\w+)\\.add\\(" + id + "\\)"))?.[1];
    const group = objects.get(parent);
    const origin = code.match(new RegExp("\\b" + id + "\\.setOrigin\\(([^)]+)\\)"))?.[1];
    const [ox,oy=ox] = origin ? origin.split(",").map(Number) : [0.5];
    const item = {frame,x: x+(group?.x??0),y:y+(group?.y??0),ox,oy};
    if (sorted.includes(parent??id)) item.depthY = group?.y??y;
    if (id && code.includes(" "+id + ".flipX = true")) item.flip = true;
    if (type === "sprite" && frame.endsWith("0001") && code.includes("new Animation("+id+")")
        && !code.includes(" "+id+"Animation.autoPlay = false")) {
      const prefix = frame.slice(0,-4);
      let count = 1;
      while (frames.has(prefix + String(count+1).padStart(4,"0"))) count++;
      if (count > 1) item.count = count;
    }
    if (entranceLight) {
      item.hover = "door-club";
      item.frame = id + "0001";
      item.count = 57;
    }
    layers.push(item);
  }
  assert.equal(layers[0].frame,"bg");
  const shapes = read("-physics.json");
  const polygons = key => shapes[key].fixtures.flatMap(f => f.vertices.map(poly=>poly.map(p=>[p.x,p.y])));
  layouts[name] = {layers, obstacles:polygons("block"), doors:(name==="town"?["coffee","dance","gift"]:["town"]).map(k=>polygons(k)[0])};
  fs.mkdirSync(out,{recursive:true});
  for (const file of [name+".json",...atlas.textures.map(t=>t.image)]) fs.copyFileSync(input+file,out+file);
  console.log(name,layers.length,layers.filter(l=>l.count).map(l=>l.frame));
}
fs.writeFileSync("src/rooms/layouts.json",JSON.stringify(layouts,null,2)+"\n");
for (const font of ["Burbank Big Regular Bold","Burbank Small Bold","Burbank Small Medium"])
  fs.copyFileSync("assets-master-fonts/fonts/"+font+".woff2","public/fonts/"+font.replaceAll(" ","-")+".woff2");
