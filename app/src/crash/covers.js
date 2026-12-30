// The outer panels lie on what is under them: the hood on engine and strut towers, fenders on the frame behind them, bumpers and trunk lid on the body. Without this they would pass through each other, because beams only join points and know nothing of the surface between them.
// Seen along the way a panel faces: wherever something reaches further out than the panel over it, both are pushed apart, square to the panel, with the same force. docs/crash.md, "Panels on what is under them".
import { RATE } from './soft.js';
import { shares } from './run.js';
import { drawnFrom, groupsOf, holders, turns } from './hang.js';

const LOOK = 10, NEAR = 0.05, PANE = 0.045, BACK = 0.6; // steps between two looks; m: how close counts, and the room above the points around the windshield, whose glass bulges; m/s: speed it gives back at most

/** Takes built (coupe.js) and its body at rest. Returns press(), which adds the forces of one step. */
export function createCovers(car, built, body) {
  const { group, by } = built, { x, v, f, w } = body;
  const up = [0, 1, 0], ahead = [0, 0, 1], left = [1, 0, 0], right = [-1, 0, 0], behind = [0, 0, -1], [s1, s2, s3, s4] = ['sill1L', 'sill1R', 'sill3L', 'sill3R'].map(n => by(n) * 3), of = groupsOf(group), hung = turns(x, group, of, built.plan.flat); let step = 0;
  const unit = a => { const l = Math.hypot(...a) || 1; a[0] /= l; a[1] /= l; a[2] /= l; }, cross = (o, a, b) => { const [p, q, r] = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; o[0] = p; o[1] = q; o[2] = r; };
  function axes() { for (let a = 0; a < 3; a++) { ahead[a] = x[s1 + a] + x[s2 + a] - x[s3 + a] - x[s4 + a]; left[a] = x[s1 + a] - x[s2 + a] + x[s3 + a] - x[s4 + a]; } unit(ahead); cross(up, ahead, left); unit(up); cross(left, up, ahead); for (let a = 0; a < 3; a++) { right[a] = -left[a]; behind[a] = -ahead[a]; } }
  const straight = way => way.map(v => Math.round(v)); // the car stands straight at the start
  /** A net over the panel as it is drawn, twice as fine as its points: { place: the points each knot hangs on, share, tri }. rows: how many points it has across. */
  function sheetOf(g, columns, rows, way) {
    const at = (a, b) => by(`${g}.${a}${b}`), knots = new Map(), place = [], share = [], tri = [], skin = []; for (let i = 0; i < car.count; i++) if (car.kind[i] < 2 && car.parts[car.part[i]].group === g) skin.push([car.pos[i * 3], car.pos[i * 3 + 1], car.pos[i * 3 + 2]]);
    const dir = straight(way), [d, e] = [0, 1, 2].filter(a => !dir[a]), out = dir.findIndex(a => a), knot = (a, b) => { // a, b: in half points
      const key = `${a} ${b}`; if (knots.has(key)) return knots.get(key);
      const four = [[a >> 1, b >> 1], [(a + 1) >> 1, b >> 1], [a >> 1, (b + 1) >> 1], [(a + 1) >> 1, (b + 1) >> 1]].map(q => at(...q)), P = [0, 1, 2].map(k => four.reduce((s, p) => s + x[p * 3 + k], 0) / 4); let most = null;
      for (const q of skin) if ((q[d] - P[d]) ** 2 + (q[e] - P[e]) ** 2 < 0.0016 && Math.abs(q[out] - P[out]) < 0.08 && (most === null || (q[out] - most) * dir[out] > 0)) most = q[out]; // out to the skin
      if (most !== null) P[out] = most;
      const from = drawnFrom(x, hung, holders(x, of.get(g), ...P), ...P), sum = from.reduce((s, p) => s + p[1], 0); place.push(from.map(p => p[0] * 3)); share.push(from.map(p => p[1] / sum)); knots.set(key, place.length - 1); return place.length - 1;
    };
    for (const a of columns) for (let b = 0; b < rows - 1; b++) { if ([at(a, b), at(a + 1, b), at(a, b + 1), at(a + 1, b + 1)].some(q => q < 0)) continue; for (const u of [0, 1]) for (const v of [0, 1]) { const q = [knot(2 * a + u, 2 * b + v), knot(2 * a + u + 1, 2 * b + v), knot(2 * a + u, 2 * b + v + 1), knot(2 * a + u + 1, 2 * b + v + 1)]; tri.push([q[0], q[1], q[2]], [q[1], q[3], q[2]]); } }
    return { place, share, tri };
  }
  /** The engine never bends, so its eight nearest points say where a place on it is. */
  const block = of.get('engine').filter(i => !/[45]/.test(built.names[i])), solid = (X, y, z) => { const near = block.map(i => [Math.hypot(x[i * 3] - X, x[i * 3 + 1] - y, x[i * 3 + 2] - z), i]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(p => p[1]), s = shares(x, near, X, y, z); return near.map((i, k) => [i, s[k]]); };
  /** net: of the panel. way: which way it faces, side1 and side2: the two directions square to it. under: { group: size of the cells in which the outermost place is looked for }. where: what of them can come to lie under it. air: room between them, deep: how deep is still taken for a touch, m. */
  function cover({ id, net, way, side1, side2, under, where: inside, air = 0.012, deep = 0.12 }) {
    const tops = new Map(), dir = straight(way), { place, share: parts, tri } = net, K = new Float64Array(place.length * 3), flatK = new Float64Array(place.length * 3), used = new Float64Array(x.length / 3), soft = new Float64Array(place.length); let awake = [];
    for (let i = 0; i < car.count; i++) {
      const g = car.parts[car.part[i]].group; if (!under[g]) continue; const X = car.pos[i * 3], y = car.pos[i * 3 + 1], z = car.pos[i * 3 + 2]; if (!inside(...built.mould.home(id, X, y, z), g)) continue;
      const s = under[g], out = X * dir[0] + y * dir[1] + z * dir[2], key = `${g} ${[X, y, z].map((c, a) => (dir[a] ? 0 : Math.round(c / s))).join()}`; if (!(tops.get(key)?.[4] > out)) tops.set(key, [X, y, z, g, out]);
    }
    let spots = [...tops.values()].map(([X, y, z, g]) => { const from = g === 'engine' ? solid(X, y, z) : drawnFrom(x, hung, holders(x, of.get(g), X, y, z), X, y, z), sum = from.reduce((s, p) => s + p[1], 0); return { at: from.map(p => p[0] * 3), share: from.map(p => p[1] / sum), room: air, engine: g === 'engine', soft: 1 / 40, list: [] }; }); // soft: 1 / mass that is felt there; the engine is felt as 40 kg
    const P = [0, 0, 0], hit = { y: 0, a: 0, b: 0, c: 0 }, sum = (o, x, at, h) => { let a = 0, b = 0, c = 0; for (let k = 0; k < at.length; k++) { const p = at[k], q = h[k]; a += q * x[p]; b += q * x[p + 1]; c += q * x[p + 2]; } o[0] = a; o[1] = b; o[2] = c; }, T = [0, 0, 0];
    /** Where the knots are, all or those of the list. */
    const knots = list => { for (const i of list) { sum(T, x, place[i], parts[i]); K[i * 3] = T[0]; K[i * 3 + 1] = T[1]; K[i * 3 + 2] = T[2]; flatK[i * 3] = T[0] * side1[0] + T[1] * side1[1] + T[2] * side1[2]; flatK[i * 3 + 1] = T[0] * way[0] + T[1] * way[1] + T[2] * way[2]; flatK[i * 3 + 2] = T[0] * side2[0] + T[1] * side2[1] + T[2] * side2[2]; } }, all = place.map((_, i) => i); let busy = [];
    let P1 = 0, PW = 0, P2 = 0; const where = s => { sum(P, x, s.at, s.share); P1 = P[0] * side1[0] + P[1] * side1[1] + P[2] * side1[2]; PW = P[0] * way[0] + P[1] * way[1] + P[2] * way[2]; P2 = P[0] * side2[0] + P[1] * side2[1] + P[2] * side2[2]; };
    /** How far a triangle is outside P; false if it does not lie over or under it. wide: how far beside it still counts. */
    function above([p, q, r], wide) {
      const px = flatK[p * 3] - P1, pz = flatK[p * 3 + 2] - P2, qx = flatK[q * 3] - P1 - px, qz = flatK[q * 3 + 2] - P2 - pz, rx = flatK[r * 3] - P1 - px, rz = flatK[r * 3 + 2] - P2 - pz, d = qx * rz - rx * qz;
      if (Math.abs(d) < 1e-6) return false;
      const b = (-px * rz + rx * pz) / d, c = (-qx * pz + px * qz) / d; if (b < -wide || c < -wide || b + c > 1 + wide) return false;
      hit.b = b; hit.c = c; hit.a = 1 - b - c; hit.y = hit.a * flatK[p * 3 + 1] + b * flatK[q * 3 + 1] + c * flatK[r * 3 + 1] - PW; return true;
    }
    // as close as it is on the whole car is fine; what stands outside there does not lie under the panel
    knots(all); spots = spots.filter(s => { where(s); let top = 1; for (const t of tri) if (above(t, 0)) top = Math.min(top, hit.y); let beside = 1; if (top === 1 && !built.mould.same) for (const t of tri) if (above(t, 0.6)) beside = Math.min(beside, hit.y); // stands beside the panel and higher than it, as the edge of the roof beside an engine cover: does not get under it either
      s.room = Math.min(air, Math.max(-0.02, top - 0.004)); return top > -0.04 && beside > -0.004; });
    return {
      spots: spots.length,
      /** Which places could touch the panel before the next look, and with which triangles. */
      look() {
        awake = []; used.fill(0); knots(all); const set = new Set();
        for (const s of spots) {
          where(s); s.list.length = 0; let least = 1e9;
          for (const t of tri) if (above(t, 0.5)) if (hit.y > -deep && hit.y < 0.25) { s.list.push(t); if (hit.y < least) least = hit.y; }
          if (least > NEAR + s.room) continue;
          awake.push(s); s.at.forEach((p, k) => { used[p / 3] += Math.abs(s.share[k]); }); for (const t of s.list) for (const i of t) { set.add(i); place[i].forEach((p, k) => { used[p / 3] += Math.abs(parts[i][k]) / (3 * s.list.length); }); }
        }
        busy = [...set]; const felt = (at, h) => at.reduce((q, p, k) => q + h[k] * h[k] * w[p / 3] * Math.max(1, used[p / 3]), 0); for (const i of busy) soft[i] = felt(place[i], parts[i]); for (const s of awake) if (!s.engine) s.soft = felt(s.at, s.share);
      },
      press() {
        if (!awake.length) return; knots(busy);
        for (const s of awake) {
          where(s); let best = null, y = -1e9, a = 0, b = 0, c = 0;
          for (const t of s.list) if (above(t, 0) && hit.y > y) { best = t; y = hit.y; a = hit.a; b = hit.b; c = hit.c; } // the outermost layer of a folded panel
          if (!best || y >= s.room || y < -deep) continue;
          const [i, j, m] = best, p = i * 3, q = j * 3, r = m * 3, ux = K[q] - K[p], uy = K[q + 1] - K[p + 1], uz = K[q + 2] - K[p + 2], vx = K[r] - K[p], vy = K[r + 1] - K[p + 1], vz = K[r + 2] - K[p + 2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, rise = (nx * way[0] + ny * way[1] + nz * way[2]) / l; if (rise < 0) { l = -l; rise = -rise; }
          nx /= l; ny /= l; nz /= l;
          const depth = (s.room - y) * rise, mass = 1 / (s.soft + a * a * soft[i] + b * b * soft[j] + c * c * soft[m]), k = Math.min(1e6, mass * RATE * RATE * 0.4), corners = [[i, a], [j, b], [m, c]];
          let speed = 0; for (const [o, h] of corners) { sum(T, v, place[o], parts[o]); speed += h * (T[0] * nx + T[1] * ny + T[2] * nz); } sum(T, v, s.at, s.share); speed -= T[0] * nx + T[1] * ny + T[2] * nz; // apart is +
          const N = speed < 0 ? k * depth - 0.5 * Math.sqrt(k * mass) * speed : k * depth * Math.max(0, 1 - speed / BACK); if (!(N > 0)) continue;
          const push = (at, h, F) => { for (let k = 0; k < at.length; k++) { const o = at[k], g = h[k] * F; f[o] += g * nx; f[o + 1] += g * ny; f[o + 2] += g * nz; } };
          for (const [o, h] of corners) push(place[o], parts[o], N * h); push(s.at, s.share, -N);
        }
      },
    };
  }
  axes();
  const list = [{ id: 'hood', net: sheetOf('hood', [0, 1, 2, 3], 6, up), way: up, side1: left, side2: ahead, under: { engine: 0.06, shell: 0.09 }, where: (a, y, z) => z > 0.78 && z < 1.9 && Math.abs(a) < 0.56 && y > 0.5, air: 0.03, deep: 0.3 }];
  for (const [q, way, s] of [['L', left, 1], ['R', right, -1]]) {
    list.push({ id: 'hood', net: list[0].net, way: up, side1: left, side2: ahead, under: { [`fender${q}`]: 0.09 }, where: (a, y) => y > 0.6 });
    list.push({ id: `fender${q}`, net: sheetOf(`fender${q}`, [0, 1, 2, 3, 4], 3, way), way, side1: up, side2: ahead, under: { shell: 0.09, [`door${q}`]: 0.09 }, where: (a, y, z) => a * s > 0.4 && y > 0.3 && z > 0.2 });
    list.push({ id: 'bumperF', net: sheetOf('bumperF', s > 0 ? [7] : [0], 2, way), way, side1: up, side2: ahead, under: { shell: 0.09, [`fender${q}`]: 0.09 }, where: (a, y, z) => a * s > 0.4 && z > 1.2 && y < 0.65 });
    list.push({ id: 'bumperR', net: sheetOf('bumperR', s > 0 ? [7] : [0], 2, way), way, side1: up, side2: ahead, under: { shell: 0.09 }, where: (a, y, z) => a * s > 0.4 && z < -1.3 && y < (built.mould.same ? 0.65 : 0.85), ...(!built.mould.same && { deep: 0.3 }) });
  }
  list.push({ id: 'bumperF', net: sheetOf('bumperF', [1, 2, 3, 4, 5, 6], 2, ahead), way: ahead, side1: left, side2: up, under: { shell: 0.09, fenderL: 0.09, fenderR: 0.09, hood: 0.09 }, where: (a, y, z) => z > 1.5 && y < 0.72 });
  list.push({ id: 'bumperR', net: sheetOf('bumperR', [1, 2, 3, 4, 5, 6], 2, behind), way: behind, side1: left, side2: up, under: { shell: 0.09, trunk: 0.09 }, where: (a, y, z) => z < -1.7 && y < 0.72 });
  const lid = built.plan.gate ? behind : up;
  list.push({ id: 'trunk', net: sheetOf('trunk', [0, 1, 2], 3, lid), way: lid, side1: left, side2: built.plan.gate ? up : ahead, under: { shell: 0.09, ...(built.plan.behind && { engine: 0.06 }) }, where: (a, y, z) => z < -1.55 && Math.abs(a) < 0.6 && y > 0.5 });
  const covers = list.filter(c => c.net.tri.length).map(cover);
  // ---- the windshield, as triangles between the points around it: the hood slides up on it and does not go through
  const half = [['cowl', 'apron4', 'pillarA'], ['cowl', 'pillarA', 'screen'], ['screen', 'pillarA', 'roofA'], ['screen', 'roofA', 'top0']], panes = ['L', 'R'].flatMap(q => half.map(t => t.map(n => by(/apron|pillar|roof/.test(n) ? n + q : n) * 3))), sheet = group.flatMap((g, i) => (g === 'hood' ? [i * 3] : [])); let close = false;
  function glass() {
    for (const [p, q, r] of panes) {
      const ux = x[q] - x[p], uy = x[q + 1] - x[p + 1], uz = x[q + 2] - x[p + 2], vx = x[r] - x[p], vy = x[r + 1] - x[p + 1], vz = x[r + 2] - x[p + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; if (nx * up[0] + ny * up[1] + nz * up[2] < 0) l = -l; nx /= l; ny /= l; nz /= l;
      const uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, D = uu * vv - uv * uv || 1;
      for (const o of sheet) {
        const px = x[o] - x[p], py = x[o + 1] - x[p + 1], pz = x[o + 2] - x[p + 2], d = px * nx + py * ny + pz * nz; if (d > PANE || d < -0.3) continue;
        const pu = px * ux + py * uy + pz * uz, pv = px * vx + py * vy + pz * vz, b = (pu * vv - pv * uv) / D, c = (pv * uu - pu * uv) / D, a = 1 - b - c; if (a < 0 || b < 0 || c < 0) continue;
        const mass = 1 / (w[o / 3] + a * a * w[p / 3] + b * b * w[q / 3] + c * c * w[r / 3]), k = Math.min(1e5, mass * RATE * RATE * 0.06), speed = (v[o] - a * v[p] - b * v[q] - c * v[r]) * nx + (v[o + 1] - a * v[p + 1] - b * v[q + 1] - c * v[r + 1]) * ny + (v[o + 2] - a * v[p + 2] - b * v[q + 2] - c * v[r + 2]) * nz, depth = Math.min(PANE - d, 0.05);
        const N = speed < 0 ? k * depth - 0.5 * Math.sqrt(k * mass) * speed : k * depth * Math.max(0, 1 - speed / BACK); if (!(N > 0)) continue;
        f[o] += N * nx; f[o + 1] += N * ny; f[o + 2] += N * nz; for (const [e, h] of [[p, a], [q, b], [r, c]]) { f[e] -= N * h * nx; f[e + 1] -= N * h * ny; f[e + 2] -= N * h * nz; }
      }
    }
  }
  return {
    spots: covers.map(c => c.spots),
    /** The nets of bumpers and fenders, for the wheels. */
    nets: list.filter(c => /^(bumper|fender)/.test(c.id)).map(c => c.net),
    press() {
      if (step++ % LOOK === 0) { axes(); for (const c of covers) c.look(); const m = panes[0][0]; close = sheet.some(o => (x[o] - x[m]) * ahead[0] + (x[o + 1] - x[m + 1]) * ahead[1] + (x[o + 2] - x[m + 2]) * ahead[2] < 0.03); }
      if (close) glass();
      for (const c of covers) c.press();
    },
  };
}
