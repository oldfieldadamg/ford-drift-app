// Plain wheels for the cars of the traffic, in the units of who asks.
import { METAL, PLAIN } from '../detailed-car.mjs';

export const BLACK = [0.05, 0.05, 0.053];

/** A plain tyre: two walls and a tread. r, rim: its radii, half: half its width. */
export function tyre(r, rim, half, ROUND = 22) {
  const across = [[-0.8, rim], [-1, (rim + r) / 2], [-0.78, r], [0.78, r], [1, (rim + r) / 2], [0.8, rim]], pos = [], nor = [], idx = [];
  for (let i = 0; i <= ROUND; i++) across.forEach(([u, d], k) => {
    const a = i / ROUND * 2 * Math.PI, side = k < 2 ? -1 : k > 3 ? 1 : 0, n = side ? [0, 0, side] : [Math.sin(a) * 0.9, Math.cos(a) * 0.9, u * 0.5], at = i * across.length + k;
    pos.push(d * Math.sin(a), d * Math.cos(a), u * half);
    nor.push(...n);
    if (i && k) { const m = at - across.length; idx.push(m - 1, at, m, m - 1, at - 1, at); }
  });
  return { mat: PLAIN, col: BLACK, pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) };
}

/** The face of a wheel from far away. */
export function disc(r, half, side) {
  const n = 12, pos = [0, 0, side * half * 0.6], idx = [];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; pos.push(r * Math.sin(a), r * Math.cos(a), side * half * 0.75); idx.push(0, i + 1, (i + 1) % n + 1); }
  return { mat: METAL, col: [0.4, 0.41, 0.43], pos: Float32Array.from(pos), nor: Float32Array.from(pos, (_, i) => (i % 3 === 2 ? side : 0)), idx: Uint32Array.from(idx) };
}
