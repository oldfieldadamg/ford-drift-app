// The hood lies on what is under it: engine, strut towers, radiator. Without this the hood would fall through them, because beams only join points and know nothing of the surface between them.
// Seen along the car's own up: wherever something reaches higher than the hood above it, both are pushed apart, square to the hood, with the same force. docs/crash.md, "Hood on engine".
import { RATE } from './soft.js';
import { shares } from './run.js';

const LOOK = 10, NEAR = 0.05, DEEP = 0.3, AIR = 0.03, PANE = 0.045, BACK = 0.6; // steps between two looks; m: how close counts, how deep is still taken for a touch, room between them, and above the points around the windshield, whose glass bulges; m/s: speed it gives back at most

/** Takes built (coupe.js) and its body at rest. Returns press(), which adds the forces of one step. */
export function createLid(car, built, body) {
  const { group, by } = built, { x, v, f, w } = body, hood = i => by(`hood.${i}`) * 3, tri = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 5; b++) { const [p, q, r, s] = [hood(`${a}${b}`), hood(`${a + 1}${b}`), hood(`${a}${b + 1}`), hood(`${a + 1}${b + 1}`)]; if (Math.min(p, q, r, s) >= 0) tri.push([p, q, r], [q, s, r]); }
  // ---- the highest places under the hood, in cells of 6 cm on the engine, 9 cm elsewhere
  const tops = new Map();
  for (let i = 0; i < car.count; i++) {
    const p = car.parts[car.part[i]], g = p.group, X = car.pos[i * 3], y = car.pos[i * 3 + 1], z = car.pos[i * 3 + 2]; if (!(g === 'engine' || g === 'shell') || z < 0.78 || z > 1.9 || Math.abs(X) > 0.56 || y < 0.5) continue;
    const s = g === 'engine' ? 0.06 : 0.09, key = `${g} ${Math.round(X / s)} ${Math.round(z / s)}`; if (!(tops.get(key)?.[1] > y)) tops.set(key, [X, y, z, g]);
  }
  const of = { engine: [], shell: [] }; group.forEach((g, i) => { if (of[g] && (g !== 'engine' || !/[45]/.test(built.names[i]))) of[g].push(i); });
  const spots = [...tops.values()].map(([X, y, z, g]) => {
    const near = of[g].map(i => [Math.hypot(x[i * 3] - X, x[i * 3 + 1] - y, x[i * 3 + 2] - z), i]).sort((a, b) => a[0] - b[0]).slice(0, g === 'engine' ? 8 : 6).map(p => p[1]), share = shares(x, near, X, y, z);
    return { at: near.map(i => i * 3), share, room: AIR, soft: g === 'engine' ? 1 / 40 : share.reduce((s, h, k) => s + h * h * w[near[k]], 0), list: [], touch: false }; // soft: 1 / mass that is felt there
  });
  const [s1, s2, s3, s4] = ['sill1L', 'sill1R', 'sill3L', 'sill3R'].map(n => by(n) * 3), up = [0, 1, 0], ahead = [0, 0, 1], left = [1, 0, 0], busy = new Float32Array(x.length / 3); let step = 0, awake = [];
  const unit = a => { const l = Math.hypot(...a) || 1; a[0] /= l; a[1] /= l; a[2] /= l; }, cross = (o, a, b) => { const [p, q, r] = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; o[0] = p; o[1] = q; o[2] = r; };
  function axes() { for (let a = 0; a < 3; a++) { ahead[a] = x[s1 + a] + x[s2 + a] - x[s3 + a] - x[s4 + a]; left[a] = x[s1 + a] - x[s2 + a] + x[s3 + a] - x[s4 + a]; } unit(ahead); cross(up, ahead, left); unit(up); cross(left, up, ahead); }
  const P = [0, 0, 0], hit = { y: 0, a: 0, b: 0, c: 0 };
  const where = s => { P[0] = P[1] = P[2] = 0; for (let k = 0; k < s.at.length; k++) { const p = s.at[k], h = s.share[k]; P[0] += h * x[p]; P[1] += h * x[p + 1]; P[2] += h * x[p + 2]; } };
  /** How far a triangle of the hood is above P along the car's up; false if it is not above or below it. wide: how far beside it still counts. */
  function above([p, q, r], wide) {
    const flat = (o, a) => (x[o] - P[0]) * a[0] + (x[o + 1] - P[1]) * a[1] + (x[o + 2] - P[2]) * a[2], px = flat(p, left), pz = flat(p, ahead), qx = flat(q, left) - px, qz = flat(q, ahead) - pz, rx = flat(r, left) - px, rz = flat(r, ahead) - pz, d = qx * rz - rx * qz;
    if (Math.abs(d) < 1e-5) return false;
    const b = (-px * rz + rx * pz) / d, c = (-qx * pz + px * qz) / d; if (b < -wide || c < -wide || b + c > 1 + wide) return false;
    hit.b = b; hit.c = c; hit.a = 1 - b - c; const py = flat(p, up); hit.y = py + b * (flat(q, up) - py) + c * (flat(r, up) - py); return true;
  }
  /** Which places could touch the hood before the next look, and with which triangles. */
  function look() {
    axes(); awake = []; busy.fill(0);
    for (const s of spots) {
      where(s); s.list.length = 0; let top = -1e9;
      for (const t of tri) if (above(t, 0.25)) { if (hit.y > -DEEP && hit.y < 0.25) s.list.push(t); if (hit.y > top) top = hit.y; }
      if (!s.list.length || top > NEAR + s.room) continue;
      awake.push(s); for (const t of s.list) for (const p of t) busy[p / 3]++;
    }
  }
  if (tri.length) { axes(); for (const s of spots) { where(s); let top = 1; for (const t of tri) if (above(t, 0)) top = Math.min(top, hit.y); s.room = Math.min(AIR, Math.max(-0.02, top - 0.004)); } } // as close as it is on the whole car is fine
  // ---- the windshield, as triangles between the points around it: the hood slides up on it and does not go through
  const half = [['cowl', 'apron4', 'pillarA'], ['cowl', 'pillarA', 'screen'], ['screen', 'pillarA', 'roofA'], ['screen', 'roofA', 'top0']], panes = ['L', 'R'].flatMap(q => half.map(t => t.map(n => by(/apron|pillar|roof/.test(n) ? n + q : n) * 3))), sheet = group.flatMap((g, i) => (g === 'hood' ? [i * 3] : [])); let close = false;
  function glass() {
    for (const [p, q, r] of panes) {
      const ux = x[q] - x[p], uy = x[q + 1] - x[p + 1], uz = x[q + 2] - x[p + 2], vx = x[r] - x[p], vy = x[r + 1] - x[p + 1], vz = x[r + 2] - x[p + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; if (nx * up[0] + ny * up[1] + nz * up[2] < 0) l = -l; nx /= l; ny /= l; nz /= l;
      const uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, D = uu * vv - uv * uv || 1;
      for (const o of sheet) {
        const px = x[o] - x[p], py = x[o + 1] - x[p + 1], pz = x[o + 2] - x[p + 2], d = px * nx + py * ny + pz * nz; if (d > PANE || d < -DEEP) continue;
        const pu = px * ux + py * uy + pz * uz, pv = px * vx + py * vy + pz * vz, b = (pu * vv - pv * uv) / D, c = (pv * uu - pu * uv) / D, a = 1 - b - c; if (a < 0 || b < 0 || c < 0) continue;
        const mass = 1 / (w[o / 3] + a * a * w[p / 3] + b * b * w[q / 3] + c * c * w[r / 3]), k = Math.min(1e5, mass * RATE * RATE * 0.06), speed = (v[o] - a * v[p] - b * v[q] - c * v[r]) * nx + (v[o + 1] - a * v[p + 1] - b * v[q + 1] - c * v[r + 1]) * ny + (v[o + 2] - a * v[p + 2] - b * v[q + 2] - c * v[r + 2]) * nz, depth = Math.min(PANE - d, 0.05);
        const N = speed < 0 ? k * depth - 0.5 * Math.sqrt(k * mass) * speed : k * depth * Math.max(0, 1 - speed / BACK); if (!(N > 0)) continue;
        f[o] += N * nx; f[o + 1] += N * ny; f[o + 2] += N * nz; for (const [e, h] of [[p, a], [q, b], [r, c]]) { f[e] -= N * h * nx; f[e + 1] -= N * h * ny; f[e + 2] -= N * h * nz; }
      }
    }
  }
  const self = {
    spots: spots.length, deepest: 0,
    press() {
      if (step++ % LOOK === 0) { look(); const m = panes[0][0]; close = sheet.some(o => (x[o] - x[m]) * ahead[0] + (x[o + 1] - x[m + 1]) * ahead[1] + (x[o + 2] - x[m + 2]) * ahead[2] < 0.03); }
      if (close) glass();
      for (const s of awake) {
        where(s); let best = null, y = -1e9, a = 0, b = 0, c = 0;
        for (const t of s.list) if (above(t, 0) && hit.y > y) { best = t; y = hit.y; a = hit.a; b = hit.b; c = hit.c; } // the highest layer of a folded hood
        if (!best || y >= s.room || y < -DEEP) continue;
        const [p, q, r] = best, ux = x[q] - x[p], uy = x[q + 1] - x[p + 1], uz = x[q + 2] - x[p + 2], vx = x[r] - x[p], vy = x[r + 1] - x[p + 1], vz = x[r + 2] - x[p + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, rise = (nx * up[0] + ny * up[1] + nz * up[2]) / l; if (rise < 0) { l = -l; rise = -rise; }
        nx /= l; ny /= l; nz /= l;
        const depth = (s.room - y) * rise, crowd = Math.max(1, busy[p / 3] * a, busy[q / 3] * b, busy[r / 3] * c) , mass = 1 / (s.soft + (a * a * w[p / 3] + b * b * w[q / 3] + c * c * w[r / 3])), k = Math.min(1e6, mass * RATE * RATE * 0.5 / crowd);
        let speed = 0; for (const [o, h] of [[p, a], [q, b], [r, c]]) speed += h * (v[o] * nx + v[o + 1] * ny + v[o + 2] * nz); for (let j = 0; j < s.at.length; j++) { const o = s.at[j], h = s.share[j]; speed -= h * (v[o] * nx + v[o + 1] * ny + v[o + 2] * nz); } // apart is +
        const N = speed < 0 ? k * depth - 0.5 * Math.sqrt(k * mass / crowd) * speed : k * depth * Math.max(0, 1 - speed / BACK); if (!(N > 0)) continue;
        if (depth > self.deepest) self.deepest = depth;
        for (const [o, h] of [[p, a], [q, b], [r, c]]) { f[o] += N * h * nx; f[o + 1] += N * h * ny; f[o + 2] += N * h * nz; }
        for (let j = 0; j < s.at.length; j++) { const o = s.at[j], h = s.share[j] * N; f[o] -= h * nx; f[o + 1] -= h * ny; f[o + 2] -= h * nz; }
      }
    },
  };
  return self;
}
