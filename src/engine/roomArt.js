import layouts from "../rooms/layouts.json";

export const roomArt = new Map();
const pending = new Set();
export const failedRooms = new Set();

const doorIds = {
  coffee_door: "door-cafe", gift_door: "door-loja", disco: "door-club",
  "door/door0001": "exit-club",
};

function prepareLayer(layer, frames, room) {
  const door = layer.frame === "door" ? (room === "shop" ? "exit-loja" : "exit-cafe") : doorIds[layer.frame];
  const animated = door === "exit-club";
  let progress = 0, lastTick = 0;
  if (animated) layer = { ...layer, count: 5 };
  const sequence = Array.from({ length: layer.count ?? (door ? 2 : 1) }, (_, index) => {
    const name = layer.count
      ? layer.frame.slice(0,-4) + String(index + 1).padStart(4,"0")
      : layer.frame + (index ? "-hover" : "");
    if (layer.hover && !frames.has(name)) return null;
    const { image, frame, spriteSourceSize: trim, sourceSize: size } = frames.get(name);
    const x = layer.x - size.w * layer.ox;
    const y = layer.y - size.h * layer.oy;
    return [image, frame.x, frame.y, frame.w, frame.h,
      Math.round(layer.flip ? -x - size.w + trim.x : x + trim.x),
      Math.round(y + trim.y), frame.w, frame.h];
  });
  let started = null;
  return {
    depthY: layer.depthY,
    draw(ctx, tick, active) {
      if (layer.flip) {
        ctx.save();
        ctx.scale(-1, 1);
      }
      let index = tick % sequence.length;
      if (layer.hover) {
        if (active !== layer.hover) {
          started = null;
          return;
        }
        started ??= tick;
        index = (tick - started) % sequence.length;
        if (!sequence[index]) return;
      }
      if (door) {
        const delta = Math.min(1, tick - lastTick);
        lastTick = tick;
        progress = animated ? Math.max(0, Math.min(4, progress + (active === door ? delta : -delta))) : Number(active === door);
        index = progress;
      }
      ctx.drawImage(...sequence[index]);
      if (layer.flip) ctx.restore();
    },
  };
}

export async function loadRoomArt(name) {
  if (roomArt.has(name) || pending.has(name)) return;
  failedRooms.delete(name);
  pending.add(name);
  try {
    const base = "/media/rooms/" + name + "/";
    const response = await fetch(base + name + ".json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const atlas = await response.json();
    const frames = new Map();
    await Promise.all(atlas.textures.map(async texture => {
      const image = new Image();
      image.src = base + texture.image;
      await image.decode();
      for (const frame of texture.frames) frames.set(frame.filename, { ...frame, image });
    }));
    const layers = layouts[name].layers.map(layer => prepareLayer(layer, frames, name));
    const background = layers.filter(layer => layer.depthY == null);
    const props = layers.filter(layer => layer.depthY != null);
    let activeDoor;
    roomArt.set(name, {
      drawBackground(ctx, now, active) {
        const tick = Math.floor(now * 0.012);
        activeDoor = active;
        for (const layer of background) layer.draw(ctx, tick, active);
      },
      props(ctx, now) {
        const tick = Math.floor(now * 0.012);
        return props.map(layer => ({ depthY: layer.depthY, draw: () => layer.draw(ctx, tick, activeDoor) }));
      },
    });
  } catch (error) {
    failedRooms.add(name);
    console.error("Falha ao carregar sala " + name, error);
  } finally {
    pending.delete(name);
  }
}
