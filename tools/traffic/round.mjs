// Plain wheels for the cars of the traffic, in the units of who asks.
import { HUB, PLATE } from '../../app/src/render/skin-tiles.js';

export const BLACK = [0.05, 0.05, 0.053];

/** A wheel whose face comes from the car's skin (app/src/render/skins.js): tread, both walls and a face that lies a little deeper in the middle. r, rim: its radii, half: half its width, side: where its face looks, ROUND: corners. few: for far away, without the inner wall. */
export function wheel(r, rim, half, side, ROUND = 22, few = false) {
  const across = few ? [[-1, r, 0], [0.9, r, 0], [0.9, r, 1], [0.72, 0, 1]] // how far out, how far from the middle, whether it looks sideways
    : [[-1, rim * 0.8, -1], [-1, r * 0.92, -1], [-0.8, r, 0], [0.8, r, 0], [1, r * 0.93, 0.8], [0.92, rim * 1.03, 1], [0.72, rim * 0.94, 1], [0.6, rim * 0.3, 1], [0.66, 0, 1]];
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= ROUND; i++) across.forEach(([u, d, out], k) => {
    const a = i / ROUND * 2 * Math.PI, at = i * across.length + k, flat = Math.abs(out), rest = Math.sqrt(1 - flat * flat);
    pos.push(d * Math.sin(a), d * Math.cos(a), side * u * half);
    nor.push(Math.sin(a) * rest, Math.cos(a) * rest, Math.sign(out) * flat * side);
    if (!i || !k || (few && k === 2)) return;
    const m = at - across.length;
    if (across[k - 1][1]) idx.push(m - 1, at - 1, m);
    if (d) idx.push(at - 1, at, m);
  });
  return { mat: HUB, col: BLACK, pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) };
}

/** Two plates close behind the front and the rear of a car: they show the skin where a grille of many thin bars has become too simple, instead of a hole. part: a body from less(), dims: of the car, across, up: how many squares. In game units. */
export function plates(part, { wid, h }, across = 12, up = 7) {
  const pos = [], nor = [], idx = [], W = wid * 0.34, LOW = h * 0.17, HIGH = h * 0.52, BACK = 0.6, STEEP = 1.6, wide = across + 3; // STEEP: no plate where the body leans back further than that from one square to the next, such as a hood
  const dz = 2 * W / across, dy = (HIGH - LOW) / up, cell = (u, w) => (w + 1) * wide + u + 1;
  for (const end of [1, -1]) {
    const most = new Array(wide * (up + 3)).fill(-1e9), from = pos.length / 3;
    // points on every triangle, close enough for the squares; one row of squares more on each side
    for (let t = 0; t < part.idx.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map(j => [0, 1, 2].map(k => part.pos[part.idx[t + j] * 3 + k] * part.sc + part.c[k])), apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), n = Math.min(40, 1 + Math.ceil(Math.max(apart(a, b), apart(a, c), apart(b, c)) / 0.5));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const [x, y, z] = a.map((v, k) => v + (b[k] - v) * i / n + (c[k] - v) * j / n), u = Math.round((z + W) / dz), w = Math.round((y - LOW) / dy); if (u >= -1 && u <= across + 1 && w >= -1 && w <= up + 1) most[cell(u, w)] = Math.max(most[cell(u, w)], x * end); }
    }
    const deep = [];
    for (let w = 0; w <= up; w++) for (let u = 0; u <= across; u++) {
      const near = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near.push(most[cell(u + a, w + b)]);
      const least = Math.min(...near); deep.push(least > 0 && Math.max(...near) - least < STEEP * 2 ? least : undefined);
      pos.push((Math.max(0, least) - BACK) * end, LOW + w * dy, u * dz - W); nor.push(end, 0, 0);
      const at = w * (across + 1) + u, m = at - across - 1;
      if (u && w && [at, at - 1, m, m - 1].every(i => deep[i] !== undefined)) idx.push(...[at, at - 1, m, m, at - 1, m - 1].map(i => i + from));
    }
  }
  return { mat: PLATE, col: BLACK, pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) };
}

/** Two parts in the form of readPart() as one. */
export function together(a, b) {
  const n = a.mat.length, at = [a, b].map(p => Float32Array.from(p.pos, (v, i) => v * p.sc + p.c[i % 3])), sc = Math.max(...at.map(l => l.reduce((m, v) => Math.max(m, Math.abs(v)), 0))) / 32767, join = k => { const o = new a[k].constructor(a[k].length + b[k].length); o.set(a[k]); o.set(b[k], a[k].length); return o; };
  const pos = new Int16Array(at[0].length + at[1].length); at[0].forEach((v, i) => { pos[i] = Math.round(v / sc); }); at[1].forEach((v, i) => { pos[at[0].length + i] = Math.round(v / sc); });
  const idx = new Uint32Array(a.idx.length + b.idx.length); idx.set(a.idx); idx.set(b.idx.map(i => i + n), a.idx.length);
  return { name: a.name, c: [0, 0, 0], sc, pos, nor: join('nor'), col: join('col'), mat: join('mat'), idx };
}
