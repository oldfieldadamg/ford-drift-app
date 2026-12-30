// Lets one soft body fit every car. All its points and rules are written for the AE86 coupe ("home"); a mould stretches home onto another car and back, landmark by landmark: bumpers, axles, windshield, pillars, belt line, roof.
// So the same points stand at the same parts of every car, and whatever asks "is this part of the front rail?" can go on asking it in home. Forces, lengths and masses are always those of the real car.
import { LACQUER, TRIM } from './car-file.js';

/** The coupe's panels: [least, most] of x (one side), y and z, as found by measure() on it. */
const HOME = {
  hood: [[0, 0.65], [0.63, 0.92], [0.74, 1.96]], trunk: [[0, 0.65], [0.85, 0.98], [-2.05, -1.58]], bumperF: [[0, 0.79], [0.27, 0.59], [1.40, 2.06]], bumperR: [[0, 0.80], [0.31, 0.58], [-2.14, -1.47]],
  fender: [[0, 0.82], [0.21, 0.90], [0.65, 1.92]], door: [[0, 0.81], [0.28, 1.29], [-0.65, 0.69]],
};
const AXLES = [-1.2, 1.194], BELT = 0.85;

/** Straight between knots, and on in the same direction beyond the last. */
function line(from, to) {
  return v => { let i = 1; while (i < from.length - 1 && v > from[i]) i++; return to[i - 1] + (v - from[i - 1]) * (to[i] - to[i - 1]) / (from[i] - from[i - 1]); };
}
const rising = (a, b) => (a[0] <= a.at(-1) ? [a, b] : [[...a].reverse(), [...b].reverse()]);
/** Both ways between two lists of knots. */
function axis(home, car) { const back = rising(car, home); return { to: line(home, car), back: line(...back) }; }

/** The size of each panel, without the outermost half percent of its corners. */
function measure(car) {
  const all = new Map();
  for (let i = 0; i < car.count; i++) { const p = car.parts[car.part[i]], k = car.kind[i]; if (p.bit || !(k === LACQUER || k === TRIM)) continue; const g = p.group.replace(/^(door|fender)[LR]$/, '$1'); if (!HOME[g]) continue; if (!all.has(g)) all.set(g, [[], [], []]); const l = all.get(g); l[0].push(Math.abs(car.pos[i * 3])); l[1].push(car.pos[i * 3 + 1]); l[2].push(car.pos[i * 3 + 2]); }
  return Object.fromEntries([...all].map(([g, l]) => [g, l.map(v => { v.sort((a, b) => a - b); return [v[Math.floor(v.length * 0.005)], v[Math.floor(v.length * 0.995)]]; })]));
}

/** plan: of plans.js. Returns { to(group, [x, y, z] at home) and home(group, x, y, z) of the car: both a new place }. */
export function createMould(car, plan) {
  if (!plan.mould) return { same: true, to: (g, p) => [...p], home: (g, x, y, z) => [x, y, z] };
  const { z, y, x, belt } = plan.mould, size = measure(car), maps = new Map(), sign = v => (v < 0 ? -1 : 1);
  const long = axis(z.map(q => q[0]), z.map(q => q[1])), high = axis(y.map(q => q[0]), y.map(q => q[1])), wide = line(x.map(q => q[0]), x.map(q => q[1])); // wide: how much broader, by height at home
  const frame = { to: ([a, b, c]) => [a * wide(b), high.to(b), long.to(c)], home: (a, b, c) => { const h = high.back(b); return [a / wide(h), h, long.back(c)]; } };
  for (const g in HOME) {
    const [hx, hy, hz] = HOME[g], [cx, cy, cz] = size[g], s = cx[1] / hx[1];
    if (g === 'trunk' && plan.gate) { // a tailgate hangs upright: what is the front edge of a lid is its foot, what is on top of a lid faces back
      const up = axis([hz[1], hz[0]], cy), out = axis(hy, [cz[1], cz[0]]); maps.set(g, { to: ([a, b, c]) => [a * s, up.to(c), out.to(b)], home: (a, b, c) => [a / s, out.back(c), up.back(b)] }); continue;
    }
    const v = g === 'door' ? axis([hy[0], BELT, hy[1]], [cy[0], belt, cy[1]]) : axis(hy, cy), l = g === 'fender' ? axis([hz[0], AXLES[1], hz[1]], [cz[0], long.to(AXLES[1]), cz[1]]) : axis(hz, cz);
    maps.set(g, { to: ([a, b, c]) => [a * s, v.to(b), l.to(c)], home: (a, b, c) => [a / s, v.back(b), l.back(c)] });
  }
  const of = g => maps.get(g.replace(/^(door|fender)[LR]$/, '$1')) || frame; void sign;
  return { same: false, size, to: (g, p) => of(g).to(p), home: (g, a, b, c) => of(g).home(a, b, c) };
}
