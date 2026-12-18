import layouts from "../rooms/layouts.json" with { type: "json" };

export const roomArt = new Map();
const pending = new Set();
export const failedRooms = new Set();

// Build the alpha hit area once from the unscaled sprite, not the rendered
// canvas (which may contain other layers, text or a penguin).
function hitArea(layer, sprite) {
  const { image, frame, spriteSourceSize: trim, sourceSize: size } = sprite;
  const x = Math.round(layer.x - size.w * layer.ox);
  const y = Math.round(layer.y - size.h * layer.oy);
  if (!layer.pixel) return (px, py) => px >= x && px < x + size.w && py >= y && py < y + size.h;
  const canvas = document.createElement("canvas");
  canvas.width = frame.w;
  canvas.height = frame.h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, frame.x, frame.y, frame.w, frame.h, 0, 0, frame.w, frame.h);
  const pixels = ctx.getImageData(0, 0, frame.w, frame.h).data;
  return (px, py) => {
    const u = Math.floor(px - x - trim.x);
    const v = Math.floor(py - y - trim.y);
    return u >= 0 && v >= 0 && u < frame.w && v < frame.h && pixels[4 * (v * frame.w + u) + 3] > 0;
  };
}

function prepareLayer(layer, frames) {
  const sequence = Array.from({ length: layer.count ?? (layer.hover ? 2 : 1) }, (_, index) => {
    const name = layer.count
      ? layer.frame.slice(0,-4) + String(index + 1).padStart(4,"0")
      : layer.frame + (index ? "-hover" : "");
    // The two Town light tracks intentionally omit unlit frames.
    if (layer.hidden && !frames.has(name)) return null;
    const { image, frame, spriteSourceSize: trim, sourceSize: size } = frames.get(name);
    const x = layer.x - size.w * layer.ox;
    const y = layer.y - size.h * layer.oy;
    return [image, frame.x, frame.y, frame.w, frame.h,
      Math.round(layer.flip ? -x - size.w + trim.x : x + trim.x),
      Math.round(y + trim.y), frame.w, frame.h];
  });
  return {
    depthY: layer.depthY,
    target: layer.hit,
    contains: layer.hit && hitArea(layer, frames.get(layer.frame)),
    draw(ctx, motion) {
      const args = sequence[motion.index(layer)];
      if (!args) return;
      if (layer.flip) {
        ctx.save();
        ctx.scale(-1, 1);
      }
      ctx.drawImage(...args);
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
    const { layers, zones } = layouts[name];
    const prepared = layers.map(layer => prepareLayer(layer, frames));
    const background = prepared.filter(layer => layer.depthY == null);
    const props = prepared.filter(layer => layer.depthY != null);
    const targets = prepared.filter(layer => layer.target).reverse();
    roomArt.set(name, {
      hitTest(x, y) {
        for (const zone of zones) {
          if (x >= zone.x && y >= zone.y && x < zone.x + zone.w && y < zone.y + zone.h) return zone.target;
        }
        return targets.find(layer => layer.contains(x, y))?.target;
      },
      drawBackground(ctx, motion) {
        for (const layer of background) layer.draw(ctx, motion);
      },
      props(ctx, motion) {
        return props.map(layer => ({ depthY: layer.depthY, draw: () => layer.draw(ctx, motion) }));
      },
    });
  } catch (error) {
    failedRooms.add(name);
    console.error("Falha ao carregar sala " + name, error);
  } finally {
    pending.delete(name);
  }
}
