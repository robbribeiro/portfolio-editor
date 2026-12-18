import fs from "node:fs";
import assert from "node:assert/strict";

// Read the generated Phaser Editor declarations as data, without executing Yukon.
const layouts = {};
// Yukon connects these sprites to a different object's pointer events.
const controls = {
  town: { coffee_door:"door-cafe", gift_door:"door-loja", canopy:"door-club", disco:"door-club" },
  coffee: { door:"exit-cafe", board:"cafe-chalkboard", stairs:"stairs", beans:"beans" },
  dance: { door:"exit-club", stairs:"stairs", boiler_door:"boiler", dj_box:"dj-booth" },
  shop: { door:"exit-loja", speaker:"speaker", catalog:"shop-catalog" },
};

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
  const dj = code.match(/const animate = \[([^\]]+)\]/)?.[1].split(", ") ?? [];
  const zones = [];
  for (const [,id,x,y,w,h] of code.matchAll(/const (\w+) = this\.add\.rectangle\((\d+), (\d+), (\d+), (\d+)\)/g)) {
    const target = {zone:"puffle",registerZone:"register",phoneZone:"phone"}[id];
    assert(target, id);
    zones.push({target,x:x-w/2,y:y-h/2,w:+w,h:+h});
  }
  const clips = {};
  if (fs.existsSync(input + name + "-anims.json")) {
    for (const clip of read("-anims.json").anims) {
      assert.equal(clip.frameRate,24);
      clips[clip.key] = clip.frames.map(f => {
        assert(frames.has(f.frame) && !f.duration, f.frame);
        return Number(f.frame.slice(-4));
      });
    }
  }
  const objects = new Map();
  const layers = [];
  for (const [,id,type,args] of code.matchAll(/(?:const (\w+) = )?this\.add\.(image|sprite|container)\(([^)]+)\)/g)) {
    const [x,y,key,frame] = JSON.parse("[" + args + "]");
    if (id) objects.set(id,{x,y});
    const entranceLight = name === "town" && ["canopy_lights","disco_lights"].includes(id);
    if (type === "container" || (!entranceLight && id && code.includes(" "+id + ".visible = false"))) continue;
    assert.equal(key,name);
    assert(frames.has(frame), frame);
    const parent = code.match(new RegExp("(\\w+)\\.add\\(" + id + "\\)"))?.[1];
    const group = objects.get(parent);
    const origin = code.match(new RegExp("\\b" + id + "\\.setOrigin\\(([^)]+)\\)"))?.[1];
    const [ox,oy=ox] = origin ? origin.split(",").map(Number) : [0.5];
    const item = {frame,x: x+(group?.x??0),y:y+(group?.y??0),ox,oy};
    if (sorted.includes(parent??id)) item.depthY = group?.y??y;
    if (id && code.includes(" "+id + ".flipX = true")) item.flip = true;
    const control = controls[name][id];
    // The shop book is drawn in the scene, with an accessible button over it.
    if (control && id !== "disco" && id !== "catalog") {
      item.hit = control;
      if (code.includes(id+"SimpleButton.pixelPerfect = true") || code.includes(id+"Button.pixelPerfect = true")) item.pixel = true;
    }
    if (frames.has(frame+"-hover")) {
      assert(control, id);
      item.hover = control;
    }
    if (type === "sprite") {
      const settings = Object.fromEntries(Array.from(code.matchAll(
        new RegExp("\\b"+id+"Animation\\.(\\w+) = ([^;]+);","g")
      ), ([,key,value]) => [key,JSON.parse(value)]));
      if (settings.key) {
        assert.equal(settings.key,frame.slice(0,-4));
        item.count = settings.end;
        if (settings.autoPlay === false) {
          item.hover = entranceLight ? "door-club" : dj.includes(id) ? "dj-booth" : control ?? id;
          if (settings.repeat === 0) item.once = true;
          if (settings.stopOnOut === false) item.finish = true;
          if (entranceLight) item.hidden = true;
        }
        if (settings.repeatDelay) item.delay = settings.repeatDelay;
      } else if (id === "board") {
        // The initial boardToggle determines which side turns over first.
        item.toggle = code.includes("this.boardToggle = true")
          ? [clips.board1, clips.board2] : [clips.board2, clips.board1];
        item.count = Math.max(...item.toggle.flat());
      } else {
        // Preserve the non-repeating intro or jump without duplicating the atlas.
        const key = {puffle:"puffle",dj_box_sliders:"sliders",dj_mixer_wave:"wave"}[id];
        assert(key,id);
        const first = clips["dj_"+key+(id==="puffle"?"_idle":"_on")];
        const second = clips["dj_"+key+(id==="puffle"?"_jump":"_move")];
        item.count = first.length + second.length;
        assert.deepEqual([...first,...second],Array.from({length:item.count},(_,i)=>i+1));
        if (id === "puffle") {
          item.hover = "puffle";
          item.idleCount = first.length;
        } else {
          item.hover = "dj-booth";
          item.intro = first.length;
        }
      }
      assert(item.count > 0,id);
      for (let n=1;n<=item.count;n++) {
        const label = frame.slice(0,-4) + String(n).padStart(4,"0");
        assert(frames.has(label) || entranceLight, label);
      }
    }
    layers.push(item);
  }
  assert.equal(layers[0].frame,"bg");
  const shapes = read("-physics.json");
  const polygons = key => shapes[key].fixtures.flatMap(f => f.vertices.map(poly=>poly.map(p=>[p.x,p.y])));
  layouts[name] = {layers, zones, obstacles:polygons("block"), doors:(name==="town"?["coffee","dance","gift"]:["town"]).map(k=>polygons(k)[0])};
  fs.mkdirSync(out,{recursive:true});
  for (const file of [name+".json",...atlas.textures.map(t=>t.image)]) fs.copyFileSync(input+file,out+file);
  console.log(name,layers.length,layers.filter(l=>l.count).map(l=>l.frame));
}
fs.writeFileSync("src/rooms/layouts.json",JSON.stringify(layouts,null,2)+"\n");
for (const font of ["Burbank Big Regular Bold","Burbank Small Bold","Burbank Small Medium"])
  fs.copyFileSync("assets-master-fonts/fonts/"+font+".woff2","public/fonts/"+font.replaceAll(" ","-")+".woff2");
