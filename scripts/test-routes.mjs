import {ROOMS} from "../src/rooms/roomsConfig.js";
import {walkRoute,isWalkable,pointInPolygon} from "../src/engine/geometry.js";
import assert from "node:assert/strict";
for(const r of Object.values(ROOMS)){
 let count=0, turns=0;
 const destinations = r.interactables.filter(i=>i.walkTarget);
 for(const start of [r.defaultSpawn,...Object.values(r.spawnFrom??{}),...destinations.map(i=>i.walkTarget)]){
  for(const item of [...r.triggers,...destinations]){
   const goal=item.walkTarget, route=walkRoute(r,start,goal);
   assert.deepEqual(route.at(-1),goal,r.id+" "+item.id);
   let a=start;
   for(const b of route){
    for(let i=0;i<=500;i++){
     const x=a.x+(b.x-a.x)*i/500,y=a.y+(b.y-a.y)*i/500;
     assert(isWalkable(x,y,r.walkPolygon,r.obstacles),item.id);
     for(const door of r.triggers) if(door!==item) assert(!pointInPolygon([x,y],door.polygon),item.id+" crosses "+door.id);
    }
    a=b;
   }
   count++;turns+=route.length-1;
  }
 }
 console.log(r.id,count,turns);
}
const detours = {plaza:[90,500], "dance-club":[1290,700], cafe:[1190,740], loja:[1340,620]};
for (const [id,[x,y]] of Object.entries(detours)) {
  const room = ROOMS[id];
  let start = room.defaultSpawn;
  const path = walkRoute(room,start,{x,y});
  assert(path.length > 1,id);
  assert.deepEqual(path.at(-1),{x,y});
  for (const p of path) {
    for (let k = 0; k <= 1000; k++) {
      const px = start.x + (p.x-start.x)*k/1000;
      const py = start.y + (p.y-start.y)*k/1000;
      assert(isWalkable(px,py,room.walkPolygon,room.obstacles),id);
    }
    start = p;
  }
  console.log(id,"detour OK");
}
