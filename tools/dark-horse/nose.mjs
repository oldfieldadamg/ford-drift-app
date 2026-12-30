// The nose of the Dark Horse SC: painted up to the lamps, with sharp edges, five openings and a splitter. Its corners were measured from five of Ford's photos at once (docs/dark-horse.md). x forward, y up, z right.
import { cage, plane, through } from './cage.mjs';
import { dense } from './panels.mjs';

/** Corners of the right half. */
const AT = {
  T0: [25.62, 5.86, 0], T1: [24.66, 5.95, 5.0], B1: [23.36, 6.66, 6.2], B3: [20.62, 6.85, 8.98], tip: [19.0, 7.86, 9.6],
  C0: [25.86, 5.37, 0], C1: [24.97, 5.42, 5.31], cor: [21.74, 6.32, 9.12], Q: [24.1, 5.66, 6.34],
  L0: [25.66, 4.6, 0], L1: [24.86, 4.6, 5.32], LM: [24.6, 2.62, 4.98], top: [21.7, 5.86, 9.09], low: [21.62, 2.98, 9.06],
  in: [24.2, 2.1, 6.0], out: [22.25, 2.32, 8.5],
  m1: [23.1, 4.4, 6.42], m2: [21.42, 5.42, 8.84], m3: [21.4, 3.26, 8.86], m4: [21.62, 3.0, 8.5], m5: [22.8, 2.95, 6.8], m6: [23.2, 3.24, 6.24],
  A1: [17.34, 7.28, 9.93], A2: [18.8, 5.88, 9.81], A3: [19.12, 5.25, 9.76], A4: [19.54, 3.06, 9.58], A5: [19.58, 1.9, 9.5], F: [24.36, 1.9, 5.95], M: [22.3, 1.9, 8.62],
};
const LIP = through([[25.62, 0], [25.48, 1.6], [25.25, 3.4], [24.95, 5]].map(([x, z]) => [x, 0, z])); // the outline of the middle from above
const X = z => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (LIP(m)[2] < Math.abs(z)) a = m; else b = m; } return LIP(a)[0]; };

/** S: sheetMaker(). looks: { SKIN, GREY, NET, DARK, BLACK, SPLIT, AMBER, PONY }. */
export function nose(S, { SKIN, GREY, NET, DARK, BLACK, SPLIT, AMBER, PONY }) {
  const on = (z, y, d = 0) => [X(z) + d, y, z], ring = list => dense(list, 0.5), flat = d => ([z, y]) => on(z, y, d);
  for (const s of [1, -1]) {
    const c = cage(S.add, AT, s, [16, 4.5, 3], 0.2), turn = list => (s > 0 ? list : list.map(([z, y]) => [-z, y]));
    c.edge('T0', 'T1', [25.5, 5.87, 1.6], [25.2, 5.9, 3.4]); c.edge('C0', 'C1', [25.74, 5.38, 1.6], [25.46, 5.4, 3.4]); c.edge('L0', 'L1', [25.53, 4.6, 1.6], [25.27, 4.6, 3.4]);
    c.edge('B1', 'B3', [22.95, 6.67, 6.7], [22.13, 6.72, 7.58], [21.45, 6.78, 8.3]); c.edge('B3', 'tip', [20.1, 7.05, 9.3]);
    c.edge('A1', 'tip', [18.04, 7.52, 9.85], [18.51, 7.69, 9.74]); c.edge('A1', 'A2', [18.14, 6.66, 9.87]); c.edge('A3', 'A4', [19.42, 4.3, 9.69]); c.edge('A4', 'A5'); c.edge('F', 'M', [23.45, 1.9, 7.5]); c.edge('M', 'A5', [21.0, 1.9, 9.18]);
    c.edge('A2', 'cor', [20.3, 6.1, 9.6]); c.edge('A3', 'top', [20.4, 5.55, 9.52]); c.edge('A4', 'low', [20.6, 3.0, 9.36]);
    // Below the grille and below the lamp, up to the edge that runs around the whole nose; the band under it.
    c.face(['T0', 'T1', 'C1', 'C0'], SKIN); c.face(['T1', 'B1', 'Q', 'C1'], SKIN); c.face(['B1', 'B3', 'cor', 'Q'], SKIN, { bulge: 0.03 }); c.face(['B3', 'tip', 'cor'], SKIN);
    c.face(['C0', 'C1', 'L1', 'L0'], SKIN); c.face(['C1', 'Q', [23.98, 5.02, 6.38], 'L1'], SKIN); c.edge([23.98, 5.02, 6.38], 'top'); c.face(['Q', 'cor', 'top', [23.98, 5.02, 6.38]], SKIN);
    // The side intake: a funnel of four walls and a floor.
    c.edge('L1', 'top', [23.98, 5.02, 6.38]);
    c.face(['L1', 'top', 'm2', 'm1'], SKIN, { towards: [1, -1, 0] }); c.face(['L1', 'm1', 'm6', 'LM'], SKIN, { towards: [1, 0, 1] }); c.face(['LM', 'm6', 'm5', 'in'], SKIN, { towards: [1, 1, 0.4] }); c.face(['in', 'm5', 'm4', 'out'], SKIN, { towards: [0.5, 1, 0] }); c.face(['out', 'm4', 'm3', 'low'], SKIN, { towards: [0.6, 1, -0.6] }); c.face(['low', 'm3', 'm2', 'top'], SKIN, { towards: [0.5, 0, -1] });
    // The side, from there to the wheel.
    c.face(['A1', 'tip', 'cor', 'A2'], SKIN, { round: [0.09, 0.5] }); c.face(['A2', 'cor', 'top', 'A3'], SKIN, { round: [0.09, 0.25] }); c.face(['A3', 'top', 'low', 'A4'], SKIN, { bulge: 0.02 }); c.face(['A4', 'low', 'M', 'A5'], SKIN, { round: 0.3 }); c.face(['low', 'out', 'M'], SKIN); c.face(['out', 'in', 'F', 'M'], SKIN);
    c.face(['LM', 'in', 'F'], SKIN, { towards: [1, 0, 0.3] });
    c.build();
    const arch = ['A1', [18.14, 6.66, 9.87], 'A2', 'A3', [19.42, 4.3, 9.69], 'A4', 'A5'].map(p => (typeof p === 'string' ? AT[p] : p)), at = ([x, y, z], d = 0, e = 0) => [x + e, y, s * (z - d)];
    S.band(arch.map(p => at(p)), arch.map(p => at(p, 0.5, 0.06)), SKIN, { open: true, soft: true });
    // Its mesh lies deep in it.
    const eye = plane([22.3, 4.1, 7.6], [-0.57, 0, 0.82], [0, 1, 0]), low = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].map(n => eye.of(AT[n])), eyeAt = (a, b, d = 0) => { const p = eye.at(a, b, d * -Math.sign(eye.out[0] * -1)); return [p[0], p[1], s * p[2]]; };
    S.mesh(low, eyeAt, NET, { cell: [0.235, 0.14], bar: 0.075, deep: 0.22, walls: BLACK }); S.sheet(low, [], (a, b) => eyeAt(a, b, -0.75), BLACK, { step: 2, towards: [1, 0, 0] }); S.band(low.map(([a, b]) => eyeAt(a, b, 0.02)), low.map(([a, b]) => eyeAt(a, b, -0.75)), DARK);
    // Beside the upper grille a duct, and the grey blade between it and the lamp.
    const g = cage(S.add, { dT: [24.62, 7.56, 5.52], dB: AT.T1, iT: [23.9, 7.56, 5.9], iB: AT.B1, eT: [24.66, 7.5, 5.34], eB: [24.72, 6.08, 4.9] }, s, [16, 4.5, 3]);
    g.face(['dT', 'iT', 'iB', 'dB'], GREY, { towards: [0.6, 0, 1] }); g.face(['dT', 'dB', 'eB', 'eT'], GREY, { towards: [1, 0, 0], round: 0.02 }); g.build();
    const f = 0.02, bar = turn([[3.86, 7.56], [4.1, 7.56], [4.0, 6.0], [3.72, 6.0]]), sill = turn([[3.72, 5.98], [4.98, 6.08], [4.98, 5.94], [3.72, 5.86]]);
    S.sheet(bar, [], (z, y) => on(z, y, -f), GREY, { step: 1, towards: [1, 0, 0] }); S.sheet(sill, [], (z, y) => on(z, y, -f), GREY, { step: 1, towards: [1, 0, 0] });
    const duct = turn([[4.1, 7.56], [5.36, 7.56], [4.92, 6.06], [4.0, 6.0]]); S.band(duct.map(flat(-f)), duct.map(([z, y]) => on(z * 0.97, y, -2)), DARK, { corner: 1 }); S.sheet(duct.map(([z, y]) => [z * 0.97, y]), [], (z, y) => on(z, y, -2), BLACK, { step: 2, towards: [1, 0, 0] });
    // Around the lower grille grey bars that run out in a foot on the splitter.
    const post = turn([[5.32, 4.6], [4.98, 2.62], [4.56, 2.62], [4.86, 4.46]]), foot = turn([[4.98, 2.62], [5.95, 1.92], [4.5, 1.92], [4.05, 2.42], [4.56, 2.5]]);
    S.sheet(post, [], (z, y) => on(z, y, -0.02), GREY, { step: 1, towards: [1, 0, 0] }); S.sheet(foot, [], (z, y) => [X(Math.min(5, Math.abs(z))) - Math.max(0, Math.abs(z) - 5) * 0.62 + (2.62 - y) * 0.1, y, z], GREY, { step: 1, towards: [1, 0.3, 0] });
    S.quad(...[[X(4.98) - 0.02, 2.62, 4.98], [X(5) - 0.59 + 0.07, 1.92, 5.95], AT.F, AT.LM].map(([x, y, z]) => [x, y, s * z]), GREY);
    const inner = turn([[4.86, 4.46], [4.56, 2.5]]); S.band(inner.map(flat(-0.02)), inner.map(([z, y]) => on(z * 0.98, y, -1)), GREY, { open: true });
    // The side marker.
    const mark = [[19.42, 5.42], [19.72, 5.46], [20.2, 4.12], [20.02, 3.98], [19.84, 4.1]], z = (x, y) => { const t = (x - 19.3) / 2.4; return 9.75 - 0.34 * t - 0.33 * t * t - Math.max(0, 5 - y) * 0.055; };
    S.sheet(mark, [], (x, y) => [x, y, s * (z(x, y) + 0.07)], AMBER, { step: 1, towards: [0, 0, s] }); S.band(mark.map(([x, y]) => [x, y, s * (z(x, y) + 0.07)]), mark.map(([x, y]) => [19.8 + (x - 19.8) * 1.12, 4.7 + (y - 4.7) * 1.04, s * (z(x, y) - 0.05)]), DARK);
  }
  // The two grilles: hexagons between dark walls.
  for (const [half, deep] of [[[[0, 7.56], [3.86, 7.56], [3.72, 5.98], [0, 5.86]], 1.1], [[[0, 4.6], [4.88, 4.6], [4.56, 2.5], [0, 2.44]], 1.1]]) {
    const edge = [...half, ...half.filter(p => p[0]).map(([z, y]) => [-z, y]).reverse()], hole = ring(edge);
    S.mesh(edge, (z, y, d) => on(z, y, d - 0.06), NET, { cell: [0.55, 0.185], bar: 0.085, deep: 0.3, walls: BLACK }); S.band(hole.map(flat(-0.02)), hole.map(flat(-deep)), DARK); S.sheet(hole, [], (z, y) => on(z, y, -deep), BLACK, { step: 1.5, towards: [1, 0, 0] });
  }
  // A running horse in the upper grille, drawn by hand (from the muzzle over the back to the tail, then the legs) and rounded like a casting: it rises with the distance from its outline.
  const HORSE = [[0.02, 0.5], [0.06, 0.58], [0.2, 0.7], [0.26, 0.8], [0.31, 0.73], [0.44, 0.75], [0.56, 0.7], [0.66, 0.61], [0.9, 0.57], [1.1, 0.62], [1.24, 0.6], [1.44, 0.67], [1.64, 0.66], [1.8, 0.73], [1.95, 0.7], [1.84, 0.62], [1.68, 0.57], [1.48, 0.57], [1.33, 0.5], [1.29, 0.34], [1.43, 0.25], [1.51, 0.1], [1.43, 0.07], [1.34, 0.18], [1.2, 0.22], [1.12, 0.24], [1.16, 0.13], [1.01, 0], [0.95, 0.05], [1.04, 0.14], [0.98, 0.28], [0.84, 0.28], [0.7, 0.26], [0.67, 0.17], [0.77, 0.06], [0.7, 0], [0.56, 0.13], [0.5, 0.21], [0.3, 0.16], [0.14, 0.23], [0.18, 0.3], [0.31, 0.26], [0.42, 0.34], [0.42, 0.42], [0.34, 0.52], [0.24, 0.55], [0.12, 0.46]], N = HORSE.length;
  const horse = HORSE.flatMap((b, i) => { const [a, c, d] = [HORSE[(i + N - 1) % N], HORSE[(i + 1) % N], HORSE[(i + 2) % N]]; return [0, 0.5].map(t => [0, 1].map(j => b[j] + t * (c[j] - a[j]) / 2 + t * t * (a[j] - 2.5 * b[j] + 2 * c[j] - d[j] / 2) + t * t * t * (1.5 * (b[j] - c[j]) + (d[j] - a[j]) / 2))); }).map(([a, b]) => [0.82 - a, 6.42 + b]);
  const far = (z, y) => Math.min(...horse.map(([a, b], i) => { const [c, d] = horse[(i + 1) % horse.length], l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((z - a) * (c - a) + (y - b) * (d - b)) / l)); return Math.hypot(z - a - t * (c - a), y - b - t * (d - b)); })), high = (z, y) => on(z, y, 0.06 + 0.42 * Math.sqrt(0.0009 + Math.min(far(z, y), 0.13) * 0.13));
  S.sheet(horse, [], high, PONY, { step: 0.05, towards: [1, 0, 0], e: 0.012 }); S.band(horse.map(([z, y]) => high(z, y)), horse.map(([z, y]) => on(z, y, -0.12)), PONY);
  // Under the lower grille a thin painted lip on a grey ground.
  const sill = [...[-5, -3.4, -1.7, 0, 1.7, 3.4, 5]], row = (y, d, k = 1) => sill.map(z => on(z * k, y, d));
  S.loft([row(2.46, -0.02, 0.9), row(2.4, 0.02, 0.88)].map(r => r), GREY, { closed: false }); S.loft([row(2.4, 0.02, 0.88), row(2.36, 0.12, 0.86), row(2.14, 0.16, 0.9), row(2.08, 0.0, 0.92)], SKIN, { closed: false }); S.loft([row(2.1, 0.02, 0.98), row(1.9, 0.06, 1.05)], GREY, { closed: false });
  // The splitter: as wide as the car, longer in front, with a step where the feet stand.
  const outline = through([[26.2, 0], [26.08, 1.6], [25.85, 3.4], [25.62, 4.7], [25.5, 5.6]].map(([x, z]) => [x, 0, z])), side = through([[25.18, 5.72], [24.3, 7.0], [23.2, 8.05], [21.9, 8.95], [20.6, 9.48], [19.58, 9.72]].map(([x, z]) => [x, 0, z])), wall = through([[25.3, 0], [24.95, 3.4], [24.4, 5.6], [22.3, 8.3], [21, 8.9], [19.58, 9.2]].map(([x, z]) => [x, 0, z])), points = [];
  const steps = [...Array.from({ length: 9 }, (_, i) => [outline(i / 8), 0.3 * Math.max(0, i - 6) / 2]), ...Array.from({ length: 13 }, (_, i) => [side(i / 12), 0])];
  steps.forEach(([p, up], i) => { const w = wall(i < 9 ? i / 8 * 0.52 : 0.52 + (i - 9) / 12 * 0.48); points.push([[w[0], 1.95, w[2]], [p[0] - (p[0] - w[0]) * 0.35, 1.86 + up * 0.3, p[2] - (p[2] - w[2]) * 0.35], [p[0] - 0.03, 1.8 + up, p[2]], [p[0], 1.74 + up, p[2]], [p[0] - 0.03, 1.6, p[2]], [w[0], 1.5, w[2]]]); });
  const whole = [...points.map(r => r.map(([x, y, z]) => [x, y, -z])).reverse(), ...points.slice(1)]; S.loft(whole, SPLIT, { closed: false });
}

/** Which of the regular car's body the new nose takes the place of: whatever lies ahead of the seam behind the lamp, below the hood's edge and the lamps. */
export const wasNose = ([x, y, z]) => x > Math.max(16.4, 17.28 + (y - 7.28) * 3.04) && y < 7.93 && !(x > 23.6 && y > 7.56) && !(x > 18.9 && x < 23.9 && Math.abs(z) < 9.3 && y > 7.6);
