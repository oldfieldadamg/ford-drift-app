// Who works beside a real circuit: marshals with their flags behind the barriers at the corners, photographers beside them, and at the start the crew at the wall, medics and a fire marshal.
import { inPolygon, pairs } from '../../physics/circuit.js';
import { roadQuery } from '../../physics/track.js';
import { mulberry } from '../../physics/util.js';

const APART = 3600, FAR = 620, BEHIND = 17, OPEN = 330; // game units: between two posts, how far a barrier may be from the middle of the road, how far behind its face they stand, and from the edge where there is none

/** X: from scene.js, with X.map and everything solid of buildCircuit() in X.rec. lane: from laneEdge(). */
export function placePosts(X, lane) {
  const { T, person, at, facing, hw, n, rec } = X, luck = mulberry(n * 31 + 5), walls = [];
  for (const [kind, flat] of X.map.walls) { if (kind === 2) continue; const p = pairs(flat); for (let i = 1; i < p.length; i++) walls.push([p[i - 1], p[i]]); }
  const buildings = X.map.buildings.map(b => pairs(b[2]));
  /** How far from the middle of the road the first barrier stands on side s, or nothing. */
  const barrier = (i, along, s) => {
    const a = at(i, along, s * hw), b = at(i, along, s * FAR), dx = b[0] - a[0], dz = b[1] - a[1];
    let first = 1;
    for (const [p, q] of walls) {
      const ex = q[0] - p[0], ez = q[1] - p[1], det = dx * ez - dz * ex;
      if (Math.abs(det) < 1e-6) continue;
      const u = ((p[0] - a[0]) * ez - (p[1] - a[1]) * ex) / det, v = ((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / det;
      if (u > 0 && u < first && v > -0.02 && v < 1.02) first = u;
    }
    return first < 1 ? hw + first * (FAR - hw) : 0;
  };
  const free = ([x, z], room) => roadQuery(null, T, x, z, 600).d > hw + 14 && lane(x, z, 60) > room && !buildings.some(b => inPolygon(b, x, z))
    && !rec.b.some(([bx, bz, l, w, a]) => { const c = Math.cos(a), s = Math.sin(a), dx = x - bx, dz = z - bz; return Math.abs(dx * c - dz * s) < l + 3 && Math.abs(dx * s + dz * c) < w + 3; });
  const stand = (i, along, s, job, turn, more = 0, pits) => {
    const d = barrier(i, along, s) || (pits ? 0 : hw + OPEN), spot = at(i, along, s * (d + BEHIND + more));
    return d > 0 && free(spot, pits ? -14 : 5) ? person(...spot, 0, facing(i, s) + turn, false, job) : undefined;
  };
  let along = 0, last = -APART, posts = 0;
  for (let i = 1; i < n; i++) {
    along += Math.hypot(T.pts[i][0] - T.pts[i - 1][0], T.pts[i][1] - T.pts[i - 1][1]);
    const k = Math.abs(T.kap[i]);
    if (k < 1 / 1600 || k < Math.abs(T.kap[i - 1]) || k < Math.abs(T.kap[(i + 1) % n]) || along - last < APART || i < 10 || i > n - 10) continue;
    for (const s of T.kap[i] > 0 ? [-1, 1] : [1, -1]) { // outside of the corner, or else inside
      if (!stand(i, 0, s, 'marshal', (luck() - 0.5) * 0.4)) continue;
      last = along; posts++;
      stand(i, 14, s, 'post', (luck() - 0.5) * 0.6, 3);
      if (posts % 2) for (const a of [-30, -41].slice(0, 1 + (luck() < 0.5))) { const p = stand(i, a, s, 'photo', (luck() - 0.5) * 0.4); if (p) p.does = 'photo2'; } // standing, or the wall would hide them
      break;
    }
  }
  const side = [1, -1].map(s => ({ s, d: barrier(0, 0, s) })).filter(v => v.d).sort((a, b) => a.d - b.d)[0]?.s || 1; // the pit wall
  [[-24, 'crew'], [-13, 'crew'], [-5, 'crew'], [7, 'crew'], [16, 'crew'], [29, 'photo'], [44, 'medic'], [52, 'medic'], [66, 'fire'], [-44, 'guard'], [96, 'crew'], [107, 'crew'], [-86, 'crew'], [-97, 'photo']].forEach(([a, job], k) => { const p = stand(0, a, side, job, (luck() - 0.5) * 0.6, k % 3 * 2, true); if (p && job === 'photo') p.does = 'photo2'; });
}
