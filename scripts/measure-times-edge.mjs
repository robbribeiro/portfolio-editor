// Read the supplied masthead's existing ink boundary for the CSS crop.
// No asset is rewritten. Run with node scripts/measure-times-edge.mjs.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const pixels = execFileSync("ffmpeg", [
  "-v","error","-i","public/media/ui/times-frame.webp",
  "-f","rawvideo","-pix_fmt","rgb24","-"
], { maxBuffer: 4e6 });
const width = 1047, height = 706;
if (pixels.length !== width * height * 3) throw Error("Unexpected Times cover dimensions");
const edge = [];
for (let x = 24; x <= 1030; x++) {
  let y = 0;
  for (; y < 46; y++) {
    const p = (y * width + x) * 3;
    if (Math.max(pixels[p], pixels[p+1], pixels[p+2]) < 65) break;
  }
  if (y === 46) throw Error("Missing outline at column " + x);
  edge.push([x + .5, y + .75]);
}

// Discard redundant samples along each straight run of the scan.
function simplify(start, end) {
  const [x, y] = edge[start];
  const slope = (edge[end][1] - y) / (end - start);
  let worst = .98, split;
  for (let i = start + 1; i < end; i++) {
    const error = Math.abs(edge[i][1] - y - slope * (i - start));
    if (error > worst) { worst = error; split = i; }
  }
  return split ? [...simplify(start, split), ...simplify(split, end)] : [[x, y]];
}
const points = [...simplify(0, edge.length - 1), edge.at(-1)]
  .map(([x,y]) => (100*x/width).toFixed(3) + "% " + (100*y/height).toFixed(3) + "%");
writeFileSync("src/components/TimesCrop.css", [
  "/* Measured from times-frame.webp by scripts/measure-times-edge.mjs */",
  ".times-sheet::before {",
  "  clip-path:polygon(",
  ...points.map(point => "    " + point + ","),
  "    100% 100%, 0 100%);",
  "}", ""
].join("\n"));
