// The driver's side as the dummy feels it: door with its armrest, window, center pillar, roof rail and sill as a net of triangles in the shape that is drawn (linings.js, from the models), each corner on the points of the soft body that move the picture there.
// So where the cart or the pole bends the door inward, it meets the dummy where one sees it. A flat door was up to 4 in too far out in the middle.
import { STUFF } from './cabins.js';
import { LININGS } from './linings.js';
import { nearest } from './shell.js';

const LOOK = 20, FAST = 20, NEAR = 0.04, PACK = 0.05, LOOSE = 0.35; // steps between two looks for what is near; m/s that nothing gets past; m; m that a door pressed flat is thick; m that a door gives way at most where nothing stands behind it
/** How long the net's own motion is carried on before its corners are looked up in the film again, s. */
export const FRESH = 0.0005;
/**
 * The window: tempered glass 4 mm thick, which holds until a head or shoulder pushes with this much, N, and is gone at once. Set so that the 10 lb headform of NHTSA's glazing tests reads what theirs did when it broke a tempered side window: HIC 27 at 15.2 mph and 37 at 12.3 mph, ours 29 and 37
 * (NHTSA's meeting of Feb 1, 1996 on advanced glazing).
 */
export const PANE = { k: 1.2e5, most: 1e9, up: 0, deep: 9, hard: 1, mu: 0.3, back: 2, breaks: 3050 };
const NAMES = { d: ['door', 'door'], g: ['pane', 'side window'], p: ['pillar', 'center pillar'], r: ['rail', 'roof rail'], s: ['door', 'door sill'] };

/** The net at rest: { knots: [x, y, z, group, letter], tris: [{ on, a, b, c, by: the neighbor beyond ab, bc, ca }], pane: { m, u, v } the window's middle and halfway along its height and length } */
export function netOf(id) {
  const { y: [y0, dy, ny], z: [z0, dz, nz], x, on } = LININGS[id], knots = [], at = new Int32Array(ny * nz).fill(-1), tris = [], edges = new Map();
  for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { const i = j * nz + k; if (on[i] === '-') continue; at[i] = knots.length; knots.push([x[i] / 1000, y0 + j * dy, z0 + k * dz, /[dg]/.test(on[i]) ? 'doorL' : 'shell', on[i]]); }
  for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
    const i = j * nz + k, four = [i, i + 1, i + nz, i + nz + 1]; if (four.some(q => at[q] < 0)) continue; const kinds = four.map(q => on[q]), glass = kinds.filter(q => q === 'g').length > 2, kind = glass ? 'g' : ['r', 'p', 'd', 's'].map(q => [kinds.filter(w => w === q).length, q]).sort((p, q) => q[0] - p[0])[0][1];
    for (const t of [[four[0], four[1], four[2]], [four[1], four[3], four[2]]]) tris.push({ on: kind, a: at[t[0]], b: at[t[1]], c: at[t[2]], by: [-1, -1, -1] }); // they face the middle of the car
  }
  tris.forEach((t, i) => [[t.a, t.b], [t.b, t.c], [t.c, t.a]].forEach(([p, q], e) => { const key = p < q ? `${p} ${q}` : `${q} ${p}`, other = edges.get(key); if (other) { t.by[e] = other[0]; tris[other[0]].by[other[1]] = i; } else edges.set(key, [i, e]); }));
  // the window as one flat piece: its lean from the rows of glass
  const rows = []; let front = -9, back = 9; for (let j = 0; j < ny; j++) { const l = []; for (let k = 0; k < nz; k++) if (on[j * nz + k] === 'g') { l.push(x[j * nz + k] / 1000); front = Math.max(front, z0 + k * dz); back = Math.min(back, z0 + k * dz); } if (l.length > 2) rows.push([y0 + j * dy, l.reduce((s, v) => s + v, 0) / l.length]); }
  const my = rows.reduce((s, r) => s + r[0], 0) / rows.length, mx = rows.reduce((s, r) => s + r[1], 0) / rows.length, lean = rows.reduce((s, r) => s + (r[0] - my) * (r[1] - mx), 0) / rows.reduce((s, r) => s + (r[0] - my) ** 2, 0), half = (rows.at(-1)[0] - rows[0][0] + dy) / 2;
  return { knots, tris, pane: { m: [mx, my, (front + back) / 2], u: [lean * half, half, 0], v: [0, 0, (front - back + dz) / 2], lean } };
}

/** lining: { tris, now(t): brings places and speeds up to date and returns { pos, vel, late } }; pane: the sheet of the window, whose `until` says when it is gone. Returns a step like createOutside's: (t, dt, press, told). */
export function createSide({ lining, pane, modern, backed }, balls, squeeze) {
  const { tris } = lining, all = balls.map(b => ({ b, near: [], look: -9, m: { deep: 0, F: 0 }, was: 0 })), o = [0, 0, 0], q = new Float64Array(9), stuff = Object.fromEntries(Object.entries(NAMES).map(([k, [s, name]]) => [k, { s: (!modern && STUFF[{ pillar: 'oldPillar', rail: 'oldRail' }[s]]) || STUFF[s] || PANE, name }])); let tick = 0;
  const heads = new Map(), were = new Map(); // how many round places of the head lie against the same kind of surface: they are one head and meet it once, not each for itself
  /** The corners of a triangle now, into q. */
  const corners = (t, { pos, vel, late }) => { [t.a, t.b, t.c].forEach((p, i) => { for (let a = 0; a < 3; a++) q[i * 3 + a] = pos[p * 3 + a] + vel[p * 3 + a] * late; }); };
  const gone = t => t.on === 'g' && gone.now, own = {};
  return (t, dt, press, told) => {
    const net = lining.now(t); gone.now = t >= pane.until; tick++; for (const [k, v] of heads) { were.set(k, v); heads.set(k, 0); }
    for (const e of all) {
      const { b, m } = e, [x, y, z] = b.at; if (b.away) { m.deep = m.F = 0; e.look = tick; continue; }
      if (tick >= e.look) { // which triangles are near
        const list = []; let least = 1e9; for (let i = 0; i < tris.length; i++) { const s = tris[i], p = s.a * 3, dx = x - net.pos[p], dy = y - net.pos[p + 1], dz = z - net.pos[p + 2]; if (dx * dx + dy * dy + dz * dz > 0.16 || gone(s)) continue; corners(s, net); nearest(q, 0, 3, 6, x, y, z, o); const ex = x - q[0] * o[0] - q[3] * o[1] - q[6] * o[2], ey = y - q[1] * o[0] - q[4] * o[1] - q[7] * o[2], ez = z - q[2] * o[0] - q[5] * o[1] - q[8] * o[2], l = Math.sqrt(ex * ex + ey * ey + ez * ez); if (l < least) least = l; list.push([l, s]); }
        const free = Math.min(least, 0.3) - b.r - 0.01; e.near = free > 0 ? [] : list.filter(p => p[0] < least + NEAR).map(p => p[1]); e.look = tick + Math.max(LOOK, Math.floor(free / FAST / dt)); if (!e.near.length) { m.deep = m.F = 0; e.was = 0; }
      }
      if (!e.near.length) continue;
      let best = null, l0 = 1e9, h0 = 0; // on an edge the piece that is looked at most squarely says which side one is on
      for (const s of e.near) {
        if (gone(s)) continue; corners(s, net); const edge = nearest(q, 0, 3, 6, x, y, z, o), dx = x - q[0] * o[0] - q[3] * o[1] - q[6] * o[2], dy = y - q[1] * o[0] - q[4] * o[1] - q[7] * o[2], dz = z - q[2] * o[0] - q[5] * o[1] - q[8] * o[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l > l0 + 1e-6) continue;
        const ux = q[3] - q[0], uy = q[4] - q[1], uz = q[5] - q[2], wx = q[6] - q[0], wy = q[7] - q[1], wz = q[8] - q[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, h = (nx * dx + ny * dy + nz * dz) / L; if (l > l0 - 1e-6 && Math.abs(h) <= Math.abs(h0)) continue;
        l0 = l; h0 = h; const rim = edge >= 0 && (s.by[edge] < 0 || gone(tris[s.by[edge]])); best = { s, rim, n: [nx / L, ny / L, nz / L], d: [dx, dy, dz], g: [o[0], o[1], o[2]] };
      }
      if (!best) { m.deep = m.F = 0; continue; }
      const { s, rim } = best, behind = h0 < 0 && !rim, d = behind ? b.r + l0 : b.r - l0, { s: mat, name } = stuff[s.on];
      if (d <= 0 || (behind && d > e.was + 0.03)) { e.was = 0; if (m.deep > 0) squeeze(m, 0, b.k, mat, dt); continue; } // the second: it came around an edge and is behind, not in it
      e.was = d; const n = behind || l0 < 0.01 ? best.n : best.d.map(v => v / l0), soft = mat.thick && backed ? Object.assign(own, mat, { thick: Math.max(mat.thick, Math.min(LOOSE, backed(x - n[0] * (b.r - d), y - n[1] * (b.r - d), z - n[2] * (b.r - d), t) - PACK)) }) : mat, sp = [0, 1, 2].map(a => net.vel[s.a * 3 + a] * best.g[0] + net.vel[s.b * 3 + a] * best.g[1] + net.vel[s.c * 3 + a] * best.g[2]), vn = (b.v[0] - sp[0]) * n[0] + (b.v[1] - sp[1]) * n[1] + (b.v[2] - sp[2]) * n[2], head = b.part === 'head', N = squeeze(m, d, b.k, soft, dt) * Math.max(0.2, Math.min(1.5, 1 - 0.06 * vn)) / (head ? Math.max(1, were.get(name) || 0) : 1); if (N <= 0) continue; if (head) heads.set(name, (heads.get(name) || 0) + 1);
      press(b, N, ...n, ...sp, mat.mu, x - n[0] * b.r, y - n[1] * b.r, z - n[2] * b.r); told(b, name, N, t);
      if (s.on === 'g' && N > PANE.breaks) { pane.until = t; pane.burst = [t, x - n[0] * b.r, y - n[1] * b.r, z - n[2] * b.r]; gone.now = true; }
    }
  };
}

/** The curtain airbag's grid: from its lower edge up, and from front to back. */
export const FOLDS = [5, 17];
/**
 * What pushes the curtain airbag toward the dummy: it hangs from the roof rail between them and the side, so a door, a window frame or a pole that comes in takes it along. c: its sheet; lining: the net; pane: the window, which pushes only while it is whole; pole: { x, z, r } or null.
 * Made while the car stands as at the start. Returns { by: how far each point of the grid is pushed inward, m; update(t); at(u, v): there, u and v from -1 to 1; fast: m/s at the place last asked for }.
 */
export function createDrape(c, lining, pane, pole) {
  const [NU, NV] = FOLDS, by = new Float64Array(NU * NV), old = new Float64Array(NU * NV), go = new Float64Array(NU * NV), k = [0, 0, 0], see = (net, i) => { let h = 0, u = 0, v = 0; for (let a = 0; a < 3; a++) { const d = net.pos[i * 3 + a] + net.vel[i * 3 + a] * net.late - c.at[a]; h += d * c.n[a]; u += d * c.e[a]; v += d * c.f[a]; } k[0] = h; k[1] = u / c.u; k[2] = v / c.v; };
  const start = lining.knots.map(q => { see({ pos: lining.pos, vel: lining.vel, late: 0 }, q.i); return k[0]; }); let from = -1, late = 0;
  const put = (u, v, d) => { const a = Math.max(0, Math.min(NU - 1, (u + 1) / 2 * (NU - 1))), b = Math.max(0, Math.min(NV - 1, (v + 1) / 2 * (NV - 1))); for (const i of [Math.floor(a), Math.ceil(a)]) for (const j of [Math.floor(b), Math.ceil(b)]) if (by[i * NV + j] < d) by[i * NV + j] = d; };
  return {
    by, fast: 0,
    update(t) {
      if (t < c.from) return; if (from >= 0 && t < from + FRESH) { late = t - from; return; } const net = lining.now(t), gone = t >= pane.until, T = Math.min(c.deep, (t - c.from) * 9); old.set(by); by.fill(0);
      lining.knots.forEach((q, i) => { if ((q.glass && gone) || start[i] > 0.05) return; see(net, q.i); const d = k[0] + T * Math.min(1, (1 - k[1]) * 2.5); if (d > 0 && Math.abs(k[1]) < 1.15 && Math.abs(k[2]) < 1.1) put(k[1], k[2], d); }); // at its upper edge it is sewn to the rail and thin
      if (pole) { const r = T + pole.r, mx = c.n[0], mz = c.n[2], m2 = mx * mx + mz * mz; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const u = (i / (NU - 1) * 2 - 1) * c.u, v = (j / (NV - 1) * 2 - 1) * c.v, wx = c.at[0] + u * c.e[0] + v * c.f[0] - pole.x, wz = c.at[2] + u * c.e[2] + v * c.f[2] - pole.z, wm = wx * mx + wz * mz, D = wm * wm - m2 * (wx * wx + wz * wz - r * r); if (D > 0) { const s = (Math.sqrt(D) - wm) / m2; if (s > by[i * NV + j]) by[i * NV + j] = Math.min(0.6, s); } } }
      const far = (t - (from < 0 ? c.from - FRESH : from)) * FAST; for (let i = 0; i < NU * NV; i++) { by[i] = Math.max(old[i] - far, Math.min(old[i] + far, by[i])); go[i] = from < 0 ? 0 : (by[i] - old[i]) / (t - from); } from = t; late = 0; // cloth does not jump
    },
    at(u, v) { const a = Math.max(0, Math.min(NU - 1.001, (u + 1) / 2 * (NU - 1))), b = Math.max(0, Math.min(NV - 1.001, (v + 1) / 2 * (NV - 1))), i = Math.floor(a), j = Math.floor(b), x = a - i, y = b - j, q = l => (l[i * NV + j] * (1 - y) + l[i * NV + j + 1] * y) * (1 - x) + (l[i * NV + NV + j] * (1 - y) + l[i * NV + NV + j + 1] * y) * x; this.fast = q(go); return q(by) + this.fast * late; },
  };
}
