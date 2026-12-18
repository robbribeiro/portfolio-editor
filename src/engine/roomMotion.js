import layouts from "../rooms/layouts.json" with { type: "json" };

// The room scenes and their named atlas clips both use 24 frames per second.
const frameMs = 1000 / 24;
const tick = ms => Math.floor(Math.max(0, ms) / frameMs);

// One clock per visit. Images can stay cached without carrying over a hover,
// a half-open door or a board click from a previous room.
export class RoomMotion {
  entered = null;
  active = null;
  starts = new Map();
  boardSide = 0;
  boardStart = null;
  touchUntil = 0;

  constructor(atlas) {
    this.layers = layouts[atlas].layers;
  }

  hover(id, now) {
    if (id === this.active) return;
    this.active = id;
    this.touchUntil = 0;
    if (id) this.starts.set(id, now);
  }

  click(id, now, touch) {
    if (!id) return now;
    if (touch) {
      // A tap also starts hover-only effects on devices with no pointer hover.
      this.starts.set(id, now);
      this.active = id;
      this.touchUntil = now + 1500;
    }
    // Let the flip or a tapped shop prop finish before a portfolio dialog covers it.
    const layer = this.layers.find(l => l.hit === id || l.hover === id);
    if (layer?.toggle) {
      this.boardSide = this.boardStart == null ? 0 : 1 - this.boardSide;
      this.boardStart = now;
      if (!this.reduced) return now + layer.toggle[this.boardSide].length * frameMs;
    }
    if (touch && layer?.finish && !this.reduced) return now + layer.count * frameMs;
    return now;
  }

  update(now, reduced, pendingDoor) {
    this.entered ??= now;
    if (this.touchUntil && now >= this.touchUntil) this.hover(null, now);
    this.now = now;
    this.reduced = reduced;
    this.target = pendingDoor || this.active;
    if (pendingDoor && !this.starts.has(pendingDoor)) this.starts.set(pendingDoor, now);
  }

  // Returns a zero-based sprite index, or -1 when the layer is invisible.
  index(layer) {
    const { count, hover, intro = 0, delay = 0 } = layer;
    if (!count) return Number(!!hover && this.target === hover);
    if (layer.toggle) {
      if (this.boardStart == null) return 0;
      const clip = layer.toggle[this.boardSide];
      const last = clip.length - 1;
      return clip[this.reduced ? last : Math.min(last, tick(this.now - this.boardStart))] - 1;
    }

    const start = this.starts.get(hover);
    const elapsed = this.now - (start ?? this.entered);
    if (layer.idleCount) {
      if (this.reduced) return 0;
      const jump = start == null ? 0 : count - layer.idleCount;
      const frame = tick(elapsed);
      return frame < jump ? layer.idleCount + frame : (frame - jump) % layer.idleCount;
    }
    if (hover && this.target !== hover && !(layer.finish && start != null)) {
      return layer.hidden ? -1 : Number(layer.frame.slice(-4)) - 1;
    }
    if (this.reduced) return layer.once ? count - 1 : 0;
    if (layer.once) return Math.min(count - 1, tick(elapsed));

    // Sliders and waveform play a startup clip only once. The speaker holds
    // its last frame during the repeat delay.
    if (tick(elapsed) < intro) return tick(elapsed);
    const cycle = (count - intro) * frameMs + delay;
    return Math.min(count - 1, intro + tick((elapsed - intro * frameMs) % cycle));
  }
}
