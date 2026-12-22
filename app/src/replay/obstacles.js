// Where the drone cannot fly, or would not see the car: hills, walls, buildings, trees, posts and signs.
import { v27Contact } from '../physics/collide.js';
import { elevAt } from '../physics/terrain.js';
import { v30WallHit } from '../physics/touge.js';

const ROOM = 9, CELL = 150; // units it keeps from things; the size of a square in the list of signs
const GATE = 170, UNDER = 36; // the banner hangs 52 units over the road
const LOW = 6, FENCE = 12; // it flies over fences and guard rails, which are long, thin and low

/** track: sim.track. props: sim.state.props. Returns { ground(x, y), ceiling(x, y), free(from, to) } for planFlight(). */
export function obstacles(track, props = []) {
  const ground = track.elev ? (x, y) => elevAt(track, x, y) : () => 0, signs = new Map();
  for (const p of props) {
    if (!(p.D?.h > LOW)) continue;
    const r = Math.max(p.D.hx || p.D.r, p.D.hz || p.D.r) + ROOM;
    for (let i = Math.floor((p.x - r) / CELL); i <= Math.floor((p.x + r) / CELL); i++) for (let j = Math.floor((p.y - r) / CELL); j <= Math.floor((p.y + r) / CELL); j++) {
      const key = `${i},${j}`;
      if (!signs.has(key)) signs.set(key, []);
      signs.get(key).push({ t: 1, x: p.x, z: p.y, hx: p.D.hx || p.D.r, hz: p.D.hz || p.D.r, c: Math.cos(p.yb || 0), s: Math.sin(p.yb || 0), h: p.D.h });
    }
  }
  const near = (x, y) => track.colG?.get(`${Math.floor(x / track.colC)},${Math.floor(y / track.colC)}`) || [];
  const big = o => (o.t === 1 ? Math.min(o.hx, o.hz) : o.r) >= 10, fence = o => o.t === 1 && Math.max(o.hx, o.hz) > 8 && Math.min(o.hx, o.hz) < 5;
  const gates = track.pts && !track.pad && !track.dragStrip ? [0, ...(track.open ? [Math.max(1, track.pts.length - 6)] : [])].map(i => track.pts[i]) : []; // as in world/build/road.js
  return {
    ground,
    /** How high it may fly with the car at this place: under the banner over the start, where it would not see the car from above. */
    ceiling: (x, y) => (gates.some(g => Math.hypot(g[0] - x, g[1] - y) < GATE) ? UNDER : Infinity),
    free([x0, h0, y0], [x1, h1, y1]) {
      const up = h1 - ground(x1, y1);
      if (signs.get(`${Math.floor(x1 / CELL)},${Math.floor(y1 / CELL)}`)?.some(o => o.h + ROOM > up && v27Contact(o, x1, y1, ROOM))) return false;
      if (near(x1, y1).some(o => (big(o) || (fence(o) ? up < FENCE : up < 90)) && v27Contact(o, x1, y1, ROOM))) return false;
      for (let k = 1; k <= 6; k++) {
        const f = k / 6, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, h = h0 + (h1 - h0) * f;
        if (track.elev && (ground(x, y) + 4 > h || v30WallHit(track, x, h, y))) return false;
        if (h - ground(x, y) < 60 && near(x, y).some(o => big(o) && v27Contact(o, x, y, 1))) return false;
      }
      return true;
    },
  };
}
