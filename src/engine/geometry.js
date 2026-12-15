// 2D Geometry & Walk-Mesh Math for 1:1 Club Penguin Movement (1520x960 virtual space)

export function pointInPolygon(pt, poly) {
  const [px, py] = pt;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isWalkable(x, y, walkPolygon, obstacles = []) {
  if (!walkPolygon || walkPolygon.length < 3) return true;
  if (!pointInPolygon([x, y], walkPolygon)) return false;
  for (const obs of obstacles) {
    if (obs.length >= 3 && pointInPolygon([x, y], obs)) return false;
  }
  return true;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return [ax, ay];
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return [ax + t * dx, ay + t * dy];
}

export function closestWalkablePoint(tx, ty, sx, sy, walkPolygon, obstacles = []) {
  if (isWalkable(tx, ty, walkPolygon, obstacles)) return { x: tx, y: ty };

  // Step backwards along the ray from target toward start (authentic CP wall-stop feel)
  const steps = 48;
  for (let i = 1; i <= steps; i++) {
    const t = 1 - i / steps;
    const cx = sx + (tx - sx) * t;
    const cy = sy + (ty - sy) * t;
    if (isWalkable(cx, cy, walkPolygon, obstacles)) {
      return { x: cx, y: cy };
    }
  }

  // Fallback: closest point on walkPolygon edges nudged slightly inward
  let best = { x: sx, y: sy };
  let bestDist = Infinity;
  for (let i = 0; i < walkPolygon.length; i++) {
    const [ax, ay] = walkPolygon[i];
    const [bx, by] = walkPolygon[(i + 1) % walkPolygon.length];
    const [cx, cy] = closestPointOnSegment(tx, ty, ax, ay, bx, by);
    const d = Math.hypot(tx - cx, ty - cy);
    if (d < bestDist) {
      bestDist = d;
      best = { x: cx, y: cy };
    }
  }
  return best;
}

/**
 * 8-direction index matching Club Penguin's 8 angles:
 * 0: S (down-front)
 * 1: SW (down-left)
 * 2: W (left)
 * 3: NW (up-left)
 * 4: N (up-back)
 * 5: NE (up-right)
 * 6: E (right)
 * 7: SE (down-right)
 */
export const DIRS = ["S", "SW", "W", "NW", "N", "NE", "E", "SE"];

export function angleToDir(dx, dy) {
  if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return "S";
  // atan2: 0 = E, 90 = S, 180/-180 = W, -90 = N
  const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
  if (deg >= 67.5 && deg < 112.5) return "S";
  if (deg >= 112.5 && deg < 157.5) return "SW";
  if (deg >= 157.5 && deg < 202.5) return "W";
  if (deg >= 202.5 && deg < 247.5) return "NW";
  if (deg >= 247.5 && deg < 292.5) return "N";
  if (deg >= 292.5 && deg < 337.5) return "NE";
  if (deg >= 337.5 || deg < 22.5) return "E";
  return "SE";
}

// Test the full segment against each polygon, including thin obstacles.
export function clearSegment(a, b, room) {
  const dx = b.x - a.x, dy = b.y - a.y;
  for (const poly of [room.walkPolygon, ...room.obstacles]) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [x,y] = poly[j];
      const ex = poly[i][0] - x, ey = poly[i][1] - y;
      const det = dx * ey - dy * ex;
      if (!det) continue;
      const t = ((x-a.x)*ey - (y-a.y)*ex) / det;
      const u = ((x-a.x)*dy - (y-a.y)*dx) / det;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) return false;
    }
  }
  return true;
}

const navigation = new WeakMap();
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);

function buildGraph(room) {
  const nodes = [];
  const edges = [];
  for (const [x,y] of room.obstacles.flat()) {
    for (const dx of [-9,9]) for (const dy of [-9,9]) {
      const p = { x:x+dx, y:y+dy };
      if (!isWalkable(p.x,p.y,room.walkPolygon,room.obstacles) ||
          nodes.some(q => distance(p,q)<4)) continue;
      const links = [];
      nodes.forEach((q,i) => {
        if (clearSegment(p,q,room)) {
          links.push(i);
          edges[i].push(nodes.length);
        }
      });
      nodes.push(p);
      edges.push(links);
    }
  }
  navigation.set(room,{ nodes, edges });
  return { nodes, edges };
}

export function walkRoute(room, start, goal) {
  const end = closestWalkablePoint(goal.x,goal.y,start.x,start.y,room.walkPolygon,room.obstacles);
  if (clearSegment(start,end,room)) return [end];
  const { nodes, edges } = navigation.get(room) ?? buildGraph(room);
  const cost = nodes.map(p => clearSegment(start,p,room) ? distance(start,p) : Infinity);
  const previous = nodes.map(() => -1);
  const visited = new Set();
  // A* on the cached visibility graph. Start and end can change on every click.
  while (visited.size < nodes.length) {
    let best = Infinity, i = -1;
    nodes.forEach((p,k) => {
      if (visited.has(k)) return;
      const score = cost[k] + distance(p,end);
      if (score < best) { best = score; i = k; }
    });
    if (i < 0) break;
    if (clearSegment(nodes[i],end,room)) {
      const route = [end];
      for (let k=i; k>=0; k=previous[k]) route.unshift(nodes[k]);
      return route;
    }
    visited.add(i);
    for (const k of edges[i]) {
      const next = cost[i] + distance(nodes[i],nodes[k]);
      if (next < cost[k]) { cost[k] = next; previous[k] = i; }
    }
  }
  return [];
}
