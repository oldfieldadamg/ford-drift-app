// The hood of the Dark Horse SC: the regular car's with its outlet closed, and in it the large carbon one, a frame like a U up to the windshield with two slats and the painted panel behind them. Measured from three of Ford's photos (docs/dark-horse.md). x forward, y up, z right.
import { cage, through } from './cage.mjs';


/** down(x, z): height of the regular hood, or NaN beside it. looks: { SKIN, CARBON, BLACK, DARK, BOLT }. */
export function hood(S, down, { SKIN, CARBON, BLACK, DARK, BOLT }) {
  // The old air outlet near the nose is closed: heights around it, smooth across it.
  const hx = [18.4, 23.5], hz = [-4.4, 4.4], step = 0.15, nx = Math.round((hx[1] - hx[0]) / step), nz = Math.round((hz[1] - hz[0]) / step), H = [], open = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = hx[0] + i * step, z = hz[0] + j * step, inside = x > 19.35 && x < 22.5 && Math.abs(z) < 3.6; H.push(inside ? 9.5 : down(x, z)); if (inside) open.push(i * (nz + 1) + j); }
  for (let round = 0; round < 1500; round++) for (const q of open) H[q] = (H[q - 1] + H[q + 1] + H[q - nz - 1] + H[q + nz + 1]) / 4;
  const patch = (x, z) => { const a = Math.min(nx - 1e-6, Math.max(0, (x - hx[0]) / step)), b = Math.min(nz - 1e-6, Math.max(0, (z - hz[0]) / step)), i = Math.floor(a), j = Math.floor(b), h = (p, q) => H[p * (nz + 1) + q]; return (h(i, j) * (1 - a + i) + h(i + 1, j) * (a - i)) * (1 - b + j) + (h(i, j + 1) * (1 - a + i) + h(i + 1, j + 1) * (a - i)) * (b - j); };
  const high = (x, z) => { if (x > 19 && x < 22.9 && Math.abs(z) < 3.9) return patch(x, z); for (let k = 0; k < 14; k++) { const h = down(x + k * 0.1, z * (1 - k * 0.004)); if (h > 7) return h; } return 10.4; };
  const flat = (x, z, h) => [x, high(x, z) + h, z];
  S.sheet([[19, -3.9], [19, -2.75], [20, -2.7], [20, 2.7], [19, 2.75], [19, 3.9], [22.9, 3.9], [22.9, -3.9]], [], (x, z) => [x, patch(x, z) + 0.012, z], SKIN, { step: 0.5, towards: [0, 1, 0], e: 0.35 });

  // The frame, half of it: outer edge flush with the paint, a wide slope up to its ridge, a wall down to the slats.
  const outer = [[20.45, 3.76], [18, 3.9], [15.5, 4.06], [13, 4.24], [10.9, 4.42]], ridge = [[19.75, 2.86], [18, 2.97], [15.5, 3.17], [13, 3.42], [10.9, 3.66]], lift = x => 0.13 + 0.19 * Math.max(0, Math.min(1, (x - 10) / 6)), P = {};
  const out = outer.map(([x, z]) => flat(x, z, 0.02)), top = ridge.map(([x, z]) => flat(x, z, lift(x))), foot = top.map(([x, y, z]) => [x, y - 0.55, z - 0.04]);
  Object.assign(P, { o0: out[0], o1: out[4], r0: top[0], r1: top[4], f0: foot[0], f1: foot[4], step: flat(10.45, 4.16, 0.02), o2: flat(9.5, 4.3, 0.01), r2: flat(9.5, 3.84, 0.1), f2: flat(9.5, 3.8, -0.4), m0: flat(20.92, 0, 0.02), q0: flat(20.12, 0, lift(20)), g0: [20.05, flat(20.12, 0, 0)[1] - 0.32, 0] });
  for (const s of [1, -1]) {
    const c = cage(S.add, P, s, [15, 5, 0]);
    c.edge('o0', 'o1', ...out.slice(1, 4)); c.edge('r0', 'r1', ...top.slice(1, 4)); c.edge('f0', 'f1', ...foot.slice(1, 4));
    c.edge('m0', 'o0', flat(20.88, 1.3, 0.02), flat(20.74, 2.6, 0.02), flat(20.6, 3.35, 0.02)); c.edge('q0', 'r0', flat(20.08, 1.2, lift(20)), flat(19.95, 2.2, lift(20))); c.edge('g0', 'f0');
    c.face(['m0', 'o0', 'r0', 'q0'], CARBON, { round: 0.05 }); c.face(['o0', 'o1', 'r1', 'r0'], CARBON, { round: 0.05, step: 0.9 }); c.face(['o1', 'step', 'r1'], CARBON); c.face(['step', 'o2', 'r2', 'r1'], CARBON);
    c.face(['q0', 'r0', 'f0', 'g0'], CARBON, { towards: [-1, 0.2, 0] }); c.face(['r0', 'r1', 'f1', 'f0'], CARBON, { towards: [0, 0.2, -1] }); c.face(['r1', 'r2', 'f2', 'f1'], CARBON, { towards: [0, 0.2, -1] });
    c.build();
  }
  const inner = x => { const f = through(ridge.map(([a, z]) => [a, 0, z])); let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (f(m)[0] > x) a = m; else b = m; } return x < 10.9 ? 3.66 + (10.9 - x) * 0.13 : f(a)[2]; };
  /** From side to side: each point is [x in the middle, height, how much further back it is at the sides]. */
  const across = (list, look, n = 14, soft = true) => { const rings = []; for (let i = 0; i <= n; i++) { const t = -1 + 2 * i / n; rings.push(list.map(([x, h, bow = 0]) => { const at = x - bow * t * t; return flat(at, t * (inner(at) - 0.03), h); })); } if (soft) S.loft(rings, look, { closed: false }); else for (let k = 1; k < list.length; k++) S.loft(rings.map(r => [r[k - 1], r[k]]), look, { closed: false }); };
  // Two slats, each a blade that rises to a lip at its rear edge; below them black.
  for (const [front, lip] of [[19.15, 17.62], [16.95, 15.3]]) {
    across([[front, -0.34, 0.5], [front - 0.12, -0.16, 0.5], [(front + lip) / 2, 0.04, 0.48], [lip + 0.2, 0.17, 0.45]], CARBON);
    across([[lip + 0.2, 0.17, 0.45], [lip + 0.03, 0.27, 0.45], [lip - 0.05, 0.25, 0.45], [lip - 0.05, -0.1, 0.45]], CARBON, 14, false);
  }
  S.sheet([[13.8, -3.3], [13.8, 3.3], [20.2, 2.9], [20.2, -2.9]], [], (x, z) => flat(x, z, 0.06), BLACK, { step: 1.2, towards: [0, 1, 0] });
  // The painted panel behind them.
  across([[14.5, 0.03, 0.5], [14.46, 0.13, 0.5], [14.3, 0.16, 0.48], [13, 0.14, 0.3], [11.4, 0.1, 0.1], [9.7, 0.05, 0], [9.5, 0.01, 0]], SKIN, 18);
  // The hood pins: a long oval cover with a flat top, and the button in it.
  for (const s of [1, -1]) {
    const a = [22.12, 4.92], b = [23.32, 4.64], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), u = d.map(v => v / l), w = [-u[1], u[0]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const oval = k => Array.from({ length: 24 }, (_, i) => { const t = i / 24 * Math.PI * 2, r = (Math.abs(Math.cos(t)) ** 3.2 + Math.abs(Math.sin(t)) ** 3.2) ** (-1 / 3.2), p = Math.cos(t) * r * (l / 2 - (1 - k) * 0.2), q = Math.sin(t) * r * (0.27 + 0.05 * Math.cos(t)) * k; return [mid[0] + u[0] * p + w[0] * q, s * (mid[1] + u[1] * p + w[1] * q)]; });
    const low = oval(1).map(([x, z]) => flat(x, z, -0.02)), up = oval(0.8).map(([x, z]) => flat(x, z, 0.1)), pin = Array.from({ length: 12 }, (_, i) => [mid[0] - 0.12 + Math.cos(i * Math.PI / 6) * 0.13, s * (mid[1] + 0.03) + Math.sin(i * Math.PI / 6) * 0.13]);
    S.band(low, up, DARK, { soft: true }); S.sheet(oval(0.8), [], (x, z) => flat(x, z, 0.1), DARK, { step: 1, towards: [0, 1, 0] });
    S.sheet(pin, [], (x, z) => flat(x, z, 0.115), BOLT, { step: 1, towards: [0, 1, 0] });
  }
}
