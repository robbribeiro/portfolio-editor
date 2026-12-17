// Lettering for the two portfolio signatures. Each outline uses a 100-unit cap height.
const letters = {
  R: [100, "M4 3 Q63 -4 88 5 Q102 10 98 45 Q97 56 76 58 L100 97 L60 100 L39 62 H36 V98 L3 99 Q-2 55 4 3 Z M36 15 V47 H61 Q64 32 61 15 Z"],
  O: [100, "M4 12 C11 -3 87 -3 96 11 Q104 52 96 88 C88 104 12 104 4 89 Q-4 55 4 12 Z M37 15 Q34 53 37 85 H63 Q66 50 63 15 Z"],
  B: [100, "M4 3 Q79 -5 94 10 Q100 17 98 42 Q93 47 73 49 Q93 50 99 56 Q100 80 94 89 Q82 104 4 97 Q-3 50 4 3 Z M37 15 V42 H61 Q64 29 61 15 Z M37 56 V85 H62 Q65 70 62 56 Z"],
  E: [91, "M5 3 Q48 -2 88 3 L91 16 H36 V42 H72 V56 H36 V84 H91 L89 97 Q47 102 5 97 Q-4 49 5 3 Z"],
  D: [100, "M4 3 Q85 -6 96 13 Q104 50 96 86 Q90 105 4 97 Q-2 50 4 3 Z M37 15 V85 H61 Q66 50 61 15 Z"],
  I: [37, "M3 3 L34 1 Q40 49 34 98 Q17 101 3 97 Q-2 50 3 3 Z"],
  T: [96, "M3 3 Q47 -2 93 3 L96 19 H65 Q68 62 64 98 L32 100 Q28 63 31 19 H0 Z"],
  V: [102, "M0 3 L38 1 L51 72 L65 1 L102 3 Q91 53 74 98 Q50 101 28 98 Q8 42 0 3 Z"],
  S: [98, "M96 30 H61 V15 H36 V38 Q87 39 95 50 Q101 63 95 89 Q85 105 7 97 Q1 93 1 70 H36 V85 H62 V61 Q12 60 4 49 Q-1 36 4 11 Q16 -4 88 3 Q96 5 96 30 Z"],
};
letters.Í = [37, letters.I[1] + " M3 -5 L16 -21 H44 L27 -5 Z"];

function row(text, width, height, top, spacing) {
  const path = new Path2D();
  let x = 0;
  for (const char of text) {
    if (char === " ") { x += 42; continue; }
    const [advance, outline] = letters[char];
    path.addPath(new Path2D(outline), new DOMMatrix().translate(x, 0));
    x += advance + spacing;
  }
  const result = new Path2D();
  result.addPath(path, new DOMMatrix().translate(-width / 2, top).scale(width / (x - spacing), height / 100));
  return result;
}

export function drawSignature(ctx, line) {
  const name = row("ROB", 648, 178, -188, 3);
  const role = row(line, 922, 99, 17, 8);
  const silhouette = new Path2D(name);
  silhouette.addPath(role);
  ctx.lineJoin = "round";
  function layer(shape, color, thickness, y) {
    ctx.save();
    ctx.translate(0, y);
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.fill(shape, "evenodd");
    if (thickness) {
      ctx.lineWidth = thickness;
      ctx.stroke(shape);
    }
    ctx.restore();
  }
  layer(silhouette, "#c4c8cb", 66, 10);
  layer(silhouette, "#e6e8e9", 64, 0);
  layer(silhouette, "#001b39", 44, 5);
  layer(silhouette, "#002850", 42, 0);
  // Keep the counters and word spaces solid even over a light background.
  ctx.fillStyle = "#002850";
  ctx.fillRect(-307, -162, 614, 200);
  ctx.fillRect(-450, 20, 900, 92);
  layer(silhouette, "#06172b", 7, 1);

  function bevel(shape, base, face, dx, dy) {
    layer(shape, base, 0, 0);
    ctx.save();
    ctx.clip(shape, "evenodd");
    ctx.translate(dx, dy);
    layer(shape, face, 0, 0);
    ctx.restore();
  }
  bevel(name, "#cbcdd0", "#fff", 8, -13);
  bevel(role, "#ed9500", "#ffcc00", 5, -8);
}


