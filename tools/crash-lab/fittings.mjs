// What the game's models do not have because nobody sees it there: engine, firewall, rails, radiator and strut towers, floor, seats and dash. In a crash the hood folds up and the doors tear off, so here it shows.
// Drawn from simple shapes, about the right size and in the right place; not a copy of the real parts. Metres: x forward from the middle between the axles, y up, z to the right.
import { insideOf } from '../../app/src/cockpit/interiors/outside.js';
import { Kit, METAL as SHINY, SOFT } from '../../app/src/cockpit/interiors/kit.js';

const TRIM = 1, METAL = 2, RUBBER = 5, CLOTH = 6;
const ALU = [0.58, 0.59, 0.61], CAST = [0.40, 0.41, 0.43], BLACK = [0.07, 0.07, 0.075], STEEL = [0.24, 0.25, 0.27], HOSE = [0.045, 0.045, 0.05], RUST = [0.32, 0.27, 0.23], COAT = [0.13, 0.135, 0.145];

/**
 * nose: x of the bumper beam; wall: x of the firewall, its height and half width; rail: z, y of the front rails; tower: strut towers [z, top]; belt: height of the inner wings at the wall and at the lamps; floor: [from x, to x, y, half width].
 * card: the linings of the front doors, which move with them: from which width on, [.., from x, to x].
 * engine: middle of the block [x, y], its length; blue: colour of the covers; box: the gearbox [from x, to x, y].
 */
const CARS = {
  mustang: { card: [0.76, -0.86, 0.66], len: 47.93, wid: 19, h: 13.7, nose: 2.04, beam: 0.48, wall: [0.80, 0.86, 0.72], rail: [0.52, 0.46], tower: [0.60, 0.84], belt: [0.86, 0.70], floor: [-1.0, 0.8, 0.22, 0.76], tray: [2.05, 0.85, 0.16, 0.5], trunk: [-2.2, -1.0, 0.45, 0.62, 0.85], front: 1.359, engine: [1.32, 0.46], long: 0.60, wide: 0.24, covers: [0.05, 0.08, 0.20], blower: [0.70, 0.13], box: [0.95, 0.15, 0.36], radiator: [1.94, 0.45, 0.34, 0.21] },
  f150_raptor_r: { card: [0.85, 0.0, 1.0], len: 63, wid: 22, h: 20.5, nose: 2.55, beam: 0.60, wall: [1.42, 1.32, 0.80], rail: [0.46, 0.62], tower: [0.64, 1.10], belt: [1.32, 1.18], floor: [-1.05, 1.42, 0.72, 0.88], front: 1.8465, engine: [1.76, 0.86], long: 0.62, wide: 0.26, covers: [0.09, 0.09, 0.095], blower: [1.12, 0.15], box: [1.38, 0.35, 0.72], radiator: [2.38, 0.92, 0.42, 0.36] },
  ford_gt_2017: { nose: 2.04, beam: 0.46, wall: [1.02, 0.68, 0.66], rail: [0.42, 0.33], tower: [0.60, 0.60], belt: [0.66, 0.52], floor: [-0.5, 1.02, 0.14, 0.72], front: 1.355, engine: [-0.90, 0.42], long: 0.52, wide: 0.24, covers: [0.10, 0.10, 0.11], plenum: 0.66, box: [-1.18, -1.92, 0.34], radiator: [1.92, 0.30, 0.40, 0.14], tray: [-0.5, -2.1, 0.12, 0.55], back: [-0.52, 0.84, 0.70], tub: true },
};
CARS.ford_mustang_dark_horse_2024 = { ...CARS.mustang, blower: undefined, intake: [0.70, 0.10] }; // no supercharger, a plastic manifold

export function fittings(id, { S, mid, game }) {
  const c = CARS[id], out = [], X = x => x / S + mid;
  /** Shapes in metres into the file. mats: what the numbers of the kit's materials become. */
  const put = (group, draw, turn) => { const k = new Kit(); draw(k); out.push({ group, bit: '', list: triangles(k.a, p => { const q = turn ? turn(p) : p; return [X(q[0]), q[1] / S, q[2] / S]; }, n => (turn ? turn(n, true) : n)) }); };
  const tilt = (y, z, a) => (p, way) => { const s = Math.sin(a), q = Math.cos(a), [b, d] = way ? [p[1], p[2]] : [p[1] - y, p[2] - z], [e, f] = [b * q - d * s, b * s + d * q]; return way ? [p[0], e, f] : [p[0], e + y, f + z]; };
  const ribbed = (k, x0, x1, y, z, w, h, n, col) => { for (let i = 0; i < n; i++) k.box(x0 + (i + 0.5) / n * (x1 - x0), y, z, Math.abs(x1 - x0) / n * 0.45, h, w, col, SHINY); };

  // ---- cabin: the game's own drawing of what is seen through the windows
  if (c.len) { const q = insideOf({ id, len: c.len, wid: c.wid, h: c.h }); for (const [group, list] of doorCards(triangles(q.solid, p => p, n => n, CLOTH), [c.card[0] / S, X(c.card[1]), X(c.card[2])], 0.04 / S)) out.push({ group, bit: '', list }); const [cs, sn] = [Math.cos(q.tilt), Math.sin(q.tilt)]; if (!game) out.push({ group: 'shell', bit: '', list: triangles(q.wheel, ([x, y, z]) => [q.at[0] + x * cs - y * sn, q.at[1] + x * sn + y * cs, q.at[2] + z], ([x, y, z]) => [x * cs - y * sn, x * sn + y * cs, z]) }); }

  // ---- structure in front
  const [wx, wy, ww] = c.wall, [rz, ry] = c.rail, [tz, ty] = c.tower, [b0, b1] = c.belt, [fx0, fx1, fy, fw] = c.floor;
  put('shell', k => {
    k.box((fx0 + fx1) / 2, fy, 0, fx1 - fx0, 0.03, fw * 2, COAT, SOFT); k.box((fx0 + fx1) / 2, fy + 0.09, 0, fx1 - fx0, 0.16, 0.24, COAT, SOFT); // floor and tunnel
    k.box(wx, (fy + wy) / 2, 0, 0.03, wy - fy, ww * 2, COAT, SOFT); k.box(wx + 0.03, wy - 0.12, 0.28, 0.05, 0.16, 0.3, BLACK, SOFT); k.box(wx + 0.12, wy - 0.10, -0.42, 0.20, 0.13, 0.13, BLACK, SOFT); // firewall, brake booster
    for (const s of [-1, 1]) {
      for (const [x0, x1, h] of [[c.nose - 0.02, c.front + 0.30, 0.11], [c.front + 0.30, c.front - 0.1, 0.12], [c.front - 0.1, wx - 0.1, 0.12]]) k.box((x0 + x1) / 2, ry, s * rz, x0 - x1, h, 0.085, STEEL, SOFT); // rail
      const inner = (x, y0, y1, z) => [[x, y0, s * z], [x, y1, s * (z + 0.05)], [x, y1 + 0.015, s * (z + 0.16)]], arch = c.front, rows = [inner(wx, ry, b0, rz + 0.06), inner(arch - 0.24, ry, b0 - 0.02, rz + 0.05), inner(arch - 0.02, ry, (b0 + b1) / 2, rz + 0.02), inner(arch + 0.24, ry, b1 + 0.03, rz + 0.04), inner(c.nose - 0.18, ry, b1, rz + 0.05)]; k.loft(s > 0 ? rows : rows.reverse(), COAT);
      k.cyl(arch, ry + 0.05, s * tz, 0.085, ty - ry - 0.05, 16, COAT, SOFT); k.cyl(arch, ty, s * tz, 0.05, 0.02, 12, ALU, SHINY);
      k.tube([[arch, ry + 0.02, s * (tz + 0.05)], [arch, ry - 0.12, s * (tz + 0.12)]], 0.035, STEEL, SHINY, { sides: 10 }); // the strut's foot
      k.tube([[arch + 0.18, ry - 0.12, s * (rz - 0.12)], [arch, ry - 0.16, s * (tz + 0.14)], [arch - 0.2, ry - 0.12, s * (rz - 0.12)]], 0.022, STEEL, SOFT, { sides: 6 }); // lower arm
    }
    if (c.tray) k.box((c.tray[0] + c.tray[1]) / 2, c.tray[2], 0, Math.abs(c.tray[0] - c.tray[1]), 0.012, c.tray[3] * 2, BLACK, SOFT); // the shield under the engine
    k.box(c.front, ry - 0.12, 0, 0.16, 0.07, rz * 2 - 0.1, STEEL, SOFT); // crossmember
    k.box(c.nose + 0.02, ry + 0.02, 0, 0.09, 0.12, c.beam * 2, ALU, SHINY); // bumper beam
    const [qx, qy, qw, qh] = c.radiator; k.box(qx, qy, 0, 0.05, qh * 2, qw * 2, [0.10, 0.10, 0.11], SOFT); ribbed(k, qx + 0.028, qx + 0.034, qy, 0, qw * 1.9, qh * 1.8, 1, CAST); k.box(qx, qy + qh + 0.03, 0, 0.09, 0.05, (rz + 0.12) * 2, COAT, SOFT); k.box(qx, qy - qh - 0.02, 0, 0.07, 0.04, (rz + 0.05) * 2, COAT, SOFT);
    if (!c.tub) { for (const s of [-1, 1]) { k.tube(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [qx - 0.05, qy + Math.sin(a) * qw * 0.44, s * qw * 0.48 + Math.cos(a) * qw * 0.44]; }), 0.014, BLACK, SOFT, { closed: true, up: [1, 0, 0], sides: 5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.tube([[qx - 0.05, qy, s * qw * 0.48], [qx - 0.05, qy + Math.sin(a) * qw * 0.42, s * qw * 0.48 + Math.cos(a) * qw * 0.42]], 0.016, BLACK, SOFT, { sides: 5 }); } } // fans
      k.box(wx + 0.22, b0 - 0.22, ww - 0.22, 0.26, 0.19, 0.17, BLACK, SOFT); k.box(c.nose - 0.42, b1 - 0.10, -(rz - 0.02), 0.30, 0.18, 0.20, BLACK, SOFT); k.box(wx + 0.20, b0 - 0.14, 0.42 - ww, 0.14, 0.13, 0.12, [0.72, 0.70, 0.62], SOFT); } // battery, air box, coolant
    else { k.box((wx + c.nose) / 2 - 0.04, ry + 0.06, 0, c.nose - wx - 0.36, 0.16, rz * 2 - 0.12, BLACK, SOFT); const [ax, ay, aw] = c.back; k.box(ax, (fy + ay) / 2, 0, 0.03, ay - fy, aw * 2, BLACK, SOFT); for (const s of [-1, 1]) k.tube([[ax - 0.02, ry, s * 0.46], [ax - 0.9, ry, s * 0.42], [-2.1, ry, s * 0.40]], 0.04, STEEL, SOFT, { sides: 8 }); k.box(-2.16, 0.42, 0, 0.07, 0.12, 1.1, ALU, SHINY); }
    if (c.trunk) { const [x0, x1, y, w, high] = c.trunk; k.box((x0 + x1) / 2, y, 0, x1 - x0, 0.03, w * 2, [0.06, 0.06, 0.065], SOFT); for (const s of [-1, 1]) k.box((x0 + x1) / 2, (y + high) / 2, s * w, x1 - x0, high - y, 0.02, [0.06, 0.06, 0.065], SOFT); k.box(x0, (y + high) / 2 - 0.05, 0, 0.02, high - y - 0.1, w * 2, [0.06, 0.06, 0.065], SOFT); }
  });

  // ---- engine and gearbox: cast iron and aluminium, which never bend
  const [ex, ey] = c.engine, L = c.long, W = c.wide, V = Math.PI / 4;
  put('engine', k => {
    k.box(ex, ey - 0.04, 0, L, 0.24, W * 1.25, CAST, SHINY); k.box(ex - 0.03, ey - 0.20, 0, L * 0.86, 0.11, W * 0.9, STEEL, SHINY); // block, oil pan
    const front = ex + L / 2; for (const [y, z, r] of [[ey - 0.09, 0, 0.08], [ey + 0.10, 0.10, 0.045], [ey + 0.10, -0.12, 0.05], [ey - 0.02, 0.20, 0.045], [ey - 0.02, -0.20, 0.04]]) { const ring = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [front + 0.05, y + Math.sin(a) * r, z + Math.cos(a) * r]; }); k.tube(ring, 0.012, BLACK, SOFT, { closed: true, up: [1, 0, 0], sides: 5 }); k.tube([[front, y, z], [front + 0.055, y, z]], r * 0.8, CAST, SHINY, { sides: 14 }); } // pulleys
    k.tube([[front + 0.05, ey - 0.17, 0], [front + 0.05, ey - 0.06, 0.24], [front + 0.05, ey + 0.13, 0.14], [front + 0.05, ey + 0.15, -0.14], [front + 0.05, ey - 0.04, -0.24]], 0.009, HOSE, SOFT, { closed: true, up: [1, 0, 0], sides: 4 }); // belt
    const [g0, g1, gy] = c.box, way = Math.sign(g1 - g0), end = ex + way * L / 2, rows = [[end, 0.20], [g0, 0.19], [g0 + way * 0.18, 0.13], [g1 - way * 0.12, 0.11], [g1, 0.06]].map(([x, r], j) => Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI * 2 * way; return [x, gy + (j < 2 ? 0.03 : 0) + Math.sin(a) * r, Math.cos(a) * r]; })); k.loft(rows, CAST, SHINY); for (let i = 0; i < 5; i++) { const x = g0 + way * (0.24 + i * (Math.abs(g1 - g0) - 0.42) / 4), a = Array.from({ length: 14 }, (_, j) => [x, gy + Math.sin(j / 14 * 6.2832) * 0.122, Math.cos(j / 14 * 6.2832) * 0.122]); k.tube(a, 0.01, CAST, SHINY, { closed: true, up: [1, 0, 0], sides: 4 }); } // gearbox
    if (c.blower) { const [by, bh] = c.blower; k.box(ex, by, 0, L * 0.92, bh, W * 1.15, CAST, SHINY); ribbed(k, ex - L * 0.43, ex + L * 0.43, by + bh / 2 + 0.008, 0, W * 0.95, 0.022, 11, ALU); k.tube([[front - 0.06, by, 0], [front + 0.06, by, 0]], 0.06, ALU, SHINY, { sides: 16 }); k.tube([[front - 0.05, by + 0.02, -W * 0.45], [front + 0.10, by + 0.03, -W * 0.9], [front + 0.16, by - 0.02, -W * 1.5]], 0.045, HOSE, SOFT, { sides: 10 }); }
    if (c.intake) { const [iy, ih] = c.intake; k.box(ex, iy, 0, L * 0.80, ih, W * 1.05, BLACK, SOFT); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.tube([[ex + (i - 1.5) * L * 0.2, iy + ih * 0.4, 0], [ex + (i - 1.5) * L * 0.2, iy + ih * 0.7, s * W * 0.4], [ex + (i - 1.5) * L * 0.2, iy - ih * 0.3, s * W * 0.72]], 0.03, BLACK, SOFT, { sides: 7 }); }
    if (c.plenum) { k.box(ex, c.plenum, 0, L * 0.86, 0.085, 0.24, STEEL, SHINY); ribbed(k, ex - L * 0.40, ex + L * 0.40, c.plenum + 0.045, 0, 0.21, 0.016, 7, CAST); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) k.tube([[ex + (i - 1) * 0.15, c.plenum, s * 0.10], [ex + (i - 1) * 0.15, c.plenum - 0.02, s * 0.19], [ex + (i - 1) * 0.15, ey + 0.10, s * 0.15]], 0.024, ALU, SHINY, { sides: 8 }); k.tube([[ex + L * 0.4, c.plenum, s * 0.06], [ex + L * 0.62, c.plenum - 0.04, s * 0.22], [ex + L * 0.5, ey - 0.02, s * 0.42], [ex, ey - 0.06, s * 0.44]], 0.034, HOSE, SOFT, { sides: 9 }); k.tube([[ex - 0.08, ey - 0.08, s * 0.40], [ex + 0.10, ey - 0.08, s * 0.40]], 0.075, RUST, SHINY, { sides: 14 }); } } // V6: plenum, intake pipes, turbochargers
    for (const s of [-1, 1]) { const n = c.plenum ? 3 : 4; for (let i = 0; i < n; i++) { const x = ex + (i - (n - 1) / 2) * L * 0.23; k.tube([[x, ey + 0.05, s * W * 1.02], [x - 0.02, ey - 0.03, s * W * 1.28], [x - 0.07, ey - 0.10, s * W * 1.22]], 0.02, RUST, SHINY, { sides: 7 }); } k.tube([[ex + L * 0.36, ey - 0.11, s * W * 1.2], [ex - L * 0.5, ey - 0.13, s * W * 1.15], [ex - L * 0.5 - 0.14, ey - 0.22, s * W * 0.8]], 0.03, RUST, SHINY, { sides: 8 }); } // exhaust
  });
  for (const s of [-1, 1]) put('engine', k => { k.box(ex, ey + 0.21, 0, L * 0.94, 0.17, 0.16, CAST, SHINY); k.box(ex, ey + 0.325, 0, L * 0.96, 0.07, 0.17, c.covers, SOFT); for (let i = 0; i < (c.plenum ? 3 : 4); i++) k.box(ex + (i - (c.plenum ? 1 : 1.5)) * L * 0.22, ey + 0.365, 0, 0.07, 0.025, 0.05, BLACK, SOFT); }, tilt(ey, 0, s * V)); // heads and covers of the V
  return out;

  /** The kit's points as triangles for cars.mjs. */
  function triangles(a, at, way, cloth) {
    const list = []; for (let i = 0; i < a.length; i += 36) { const q = [0, 12, 24].map(o => i + o), m = a[i + 11], c = [a[i + 6], a[i + 7], a[i + 8]].map(v => Math.round(Math.min(1, v) * 255)); list.push({ p: q.map(o => at([a[o], a[o + 1], a[o + 2]])), n: q.map(o => way([a[o + 3], a[o + 4], a[o + 5]])), look: [m === SHINY ? METAL : cloth ?? (Math.max(...c) < 13 ? RUBBER : TRIM), ...c] }); }
    return list;
  }
}

/** The linings of the doors belong to the doors. Cut small first, because they go on behind them. */
function doorCards(list, [z0, x0, x1], small) {
  const out = new Map([['shell', []], ['doorL', []], ['doorR', []]]), half = (a, b) => a.map((v, i) => (v + b[i]) / 2);
  const sort = t => {
    const far = t.p.every(p => Math.abs(p[2]) > z0) && t.p.some(p => p[0] > x0) && t.p.some(p => p[0] < x1);
    if (!far) return out.get('shell').push(t);
    const long = [0, 1, 2].map(i => Math.abs(t.p[i][0] - t.p[(i + 1) % 3][0])), i = long.indexOf(Math.max(...long)), j = (i + 1) % 3, k = (i + 2) % 3;
    if (long[i] < small || t.p.every(p => p[0] > x0 && p[0] < x1)) return out.get(t.p[0][0] + t.p[1][0] + t.p[2][0] < 3 * x0 ? 'shell' : t.p[0][2] < 0 ? 'doorL' : 'doorR').push(t);
    const p = half(t.p[i], t.p[j]), n = half(t.n[i], t.n[j]); sort({ ...t, p: [t.p[i], p, t.p[k]], n: [t.n[i], n, t.n[k]] }); sort({ ...t, p: [p, t.p[j], t.p[k]], n: [n, t.n[j], t.n[k]] });
  };
  list.forEach(sort); return out;
}
