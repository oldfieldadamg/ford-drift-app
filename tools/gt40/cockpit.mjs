// The GT40's cabin at full detail, for the driver's seat: a file of its own (app/data/cabins/), with fine surfaces (looks.mjs). Shapes and materials after 14 photos of real cars (docs/gt40.md).
// Large shapes and places are those of cabin.mjs, which stays in the car as it is seen from outside. In metres, x to the left, y up, z forward; the driver sits at x = -0.25.
import { CircleGeometry, Matrix4 } from 'three';
import { DIALS, SIZE } from '../../app/src/cockpit/gt40-dials.js';
import { BACK, FLOOR, FRONT, SILL, WHEEL, along, base, both as pair, face, lip, lying, on, reach, soft, sunk } from './cabin.mjs';
import { LOOK, clad, laid, placed, spun, wound } from './looks.mjs';
import { ball, circle, moved, pad, piece, pipe, plate, ring, round, rounded, sheet, stand } from './kit.mjs';

/** A piece, or lists of them, and the same on the other side. */
const both = (...list) => pair(list.flat(9));
const NONE = [0, [1, 1, 1]], PLAIN = 0, PICTURE = 11, LENS = 4;
const DARK = [PLAIN, [0.012, 0.012, 0.013]], TAN = [PLAIN, [0.42, 0.35, 0.27]], AMBER = [PLAIN, [0.95, 0.42, 0.06]], BLUE = [PLAIN, [0.06, 0.16, 0.62]];
const show = (name, col = [1, 1, 1]) => [PICTURE, col, name];
const shift = (m, x, y, z) => m.clone().multiply(new Matrix4().makeTranslation(x, y, z)), turned = (m, axis, a) => m.clone().multiply(new Matrix4()[`makeRotation${axis}`](a));
/** What throws no shadow of its own: too small, or lying flat on something. */
const flat = list => [list].flat(2).map(p => ({ ...p, casts: false }));
let seed = 11;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** A soft curve through points, n between each two. */
function curve(points, n) {
  const out = [], P = i => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n; out.push(P(i).map((v, j) => { const [a, c, d] = [P(i - 1)[j], P(i + 1)[j], P(i + 2)[j]]; return v + 0.5 * t * (c - a + t * (2 * a - 5 * v + 4 * c - d + t * (3 * (v - c) + d - a))); })); }
  return [...out, points.at(-1)];
}
const length = l => l.slice(1).reduce((s, q, i) => s + Math.hypot(...q.map((v, j) => v - l[i][j])), 0);
/** A sheet in one of the looks; how wide and high it is comes from its rows. */
const skin = (node, look, rows, o = {}) => { const p = sheet(node, NONE, rows, o); return o.squares ? placed(p, look, q => o.squares(q)) : laid(p, look, length(rows[rows.length >> 1]), length(rows.map(r => r[r.length >> 1]))); };
const tube = (node, look, points, r, o = {}) => pipe(node, NONE, points, r, o).map((p, i) => (i ? clad(p, look) : wound(p, look, length(points), r, o.across)));
const lathe = (node, look, m, profile, seg = 24, R) => spun(round(node, NONE, m, profile, seg), look, m, R || Math.max(...profile.map(q => q[0])));
const slab = (node, look, m, outline, thick, o) => clad(plate(node, NONE, m, outline, thick, o), look, m, o?.turn);
const block = (node, look, m, size, r, steps = 2) => clad(pad(node, NONE, m, size, r, steps), look, m);
/** A ribbon: a flat band with thick edges, through points. half: its width, way: across it, up: away from what it lies on. */
const ribbon = (node, look, points, half, way = [1, 0, 0]) => {
  const long = length(points), rows = points.map((q, i) => { const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], t = b.map((v, j) => v - a[j]), w = Array.isArray(way[0]) ? way[i] : way, n = [w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]], l = Math.hypot(...n) || 1; return [[-1, -0.0012], [-1, 0.0006], [-0.93, 0.0012], [0, 0.0009], [0.93, 0.0012], [1, 0.0006], [1, -0.0012]].map(([s, h]) => q.map((v, j) => v + w[j] * half * s + n[j] / l * h)); });
  return placed(sheet(node, NONE, rows, { uv: (r, c) => [[0, 0.01, 0.05, 0.5, 0.95, 0.99, 1][Math.round(c * 6)], r] }), look, ([u, v]) => [u, v * long / look.tile]);
};
/** The head of a screw or bolt. six: with a hexagon instead of a slot. */
function bolt(node, m, r, { look = LOOK.steel, six = false, washer = true, socket = false } = {}) {
  const out = [];
  if (washer) out.push(lathe(node, look, m, [[r * 1.55, 0], [r * 1.55, r * 0.22], [r * 0.9, r * 0.24]], 12));
  if (six) out.push(slab(node, look, shift(m, 0, 0, r * 0.55), circle(r, 6), r * 0.75, { bevel: r * 0.12 }));
  else if (socket) out.push(lathe(node, look, m, [[r, 0], [r, r * 1.1], [r * 0.86, r * 1.28], [r * 0.5, r * 1.28], [r * 0.5, r * 0.55], [0, r * 0.5]], 12));
  else out.push(lathe(node, look, m, [[r, r * 0.2], [r * 0.92, r * 0.42], [r * 0.6, r * 0.62], [0, r * 0.68]], 10));
  return flat(out);
}

// ---- Tub: floor with mats, sills with the fuel tanks, bulkheads
/** The sill's outline across, seen from the front: the wall beside the seat, a round edge, two pressed ribs, the step for the door. */
const SILL_LINE = [[0.468, FLOOR], [0.469, 0.25], [0.47, 0.345], [0.4715, 0.362], [0.476, 0.374], [0.484, 0.3815], [0.495, SILL], [0.6, SILL + 0.0015], [0.7, SILL], [0.706, SILL + 0.0045], [0.715, SILL + 0.0065], [0.724, SILL + 0.0045], [0.73, SILL - 0.0005], [0.742, SILL - 0.0005], [0.748, SILL + 0.0045], [0.757, SILL + 0.0062], [0.766, SILL + 0.004], [0.772, SILL - 0.002], [0.792, SILL - 0.004], [0.802, SILL - 0.007], [0.808, SILL - 0.016], [0.815, 0.35]];
function tub() {
  const zs = [BACK, -0.47, -0.455, -0.3, -0.1, 0.1, 0.3, 0.47, 0.49, 0.6, 0.72], ends = z => soft((z + 0.47) / 0.05) * soft((0.49 - z) / 0.05); // the ribs run out before the ends
  const sill = skin('sill', LOOK.satin, zs.map(z => SILL_LINE.map(([x, y]) => [x, x > 0.703 && x < 0.77 ? SILL - 0.0005 + (y - SILL + 0.0005) * ends(z) : y, z])));
  const seam = z => skin('sill', LOOK.satin, [[0, 0], [0.0012, 0.004], [0.0012, 0.018], [0, 0.021]].map(([h, d]) => SILL_LINE.slice(3, 9).map(([x, y]) => [x - (x < 0.49 ? h : 0), y + h, z + d]))); // sheets that overlap
  const m = stand([0.625, SILL + 0.003, -0.2], [0, 1, 0], [0, 0, 1]);
  const cover = [
    slab('sill', LOOK.alu, m, circle(0.087, 40), 0.006, { bevel: 0.0012, steps: 2 }), flat(lathe('sill', LOOK.dull, shift(m, 0, 0, -0.003), [[0.092, 0], [0.0905, 0.0016], [0.087, 0.0022]], 32)), // sealant squeezed out around it
    circle(0.0745, 12).map(([x, y]) => bolt('sill', shift(m, x, y, 0.003), 0.0042, { six: true })),
  ];
  // Cloth over the inner edge of the sill, stuffed, with a double seam along it
  const quilt = (z0, z1) => {
    const line = curve([[0.4655, 0.318], [0.4615, 0.345], [0.4635, 0.374], [0.476, 0.3935], [0.5, 0.3985], [0.528, 0.3965], [0.541, 0.3895], [0.5435, 0.3835]], 3), n = Math.round((z1 - z0) / 0.028);
    const rows = along(z0, z1, n).map((z, i) => { const end = Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, (z - z0) / (z1 - z0)))) * 5), puff = 0.0012 * Math.sin(i * 2.1) + 0.001 * Math.sin(i * 3.7 + 1); return line.map(([x, y], j) => { const k = Math.sin(j / (line.length - 1) * Math.PI); return [x - puff * k, SILL - 0.001 + (y - SILL + 0.001) * (y > SILL ? 0.35 + 0.65 * end : 1) + puff * k * end, z]; }); });
    return skin('sill cloth', LOOK.pucker, rows, { squares: ([u, v]) => [v * (z1 - z0) / LOOK.pucker.tile, 0.04 + u * 0.92] });
  };
  const floor = skin('floor', LOOK.mat, along(BACK, 0.8, 9).map(z => along(-0.47, 0.47, 8).map(x => [x, FLOOR + 0.0015 * Math.sin(x * 21 + z * 13), z])));
  const mats = [[-0.25, 0.19], [0.24, 0.21]].flatMap(([x, w]) => { // rubber with ribs along the car
    const cols = along(-w, w, 26), rows = [0.24, 0.25, 0.5, 0.71, 0.722].map((z, i) => cols.map((u, c) => [x + u, FLOOR + (i % 4 ? 0.007 + (c % 2 ? 0.0022 : 0) : 0.001), z]));
    return [skin('floor', LOOK.mat, rows)];
  });
  const toe = skin('floor', LOOK.satin, [[0.8, FLOOR], [0.88, 0.2], [0.95, 0.36], [FRONT, 0.7]].map(([z, y]) => along(-0.47, 0.47, 6).map(x => [x, y, z])));
  const strips = [-0.42, -0.36, -0.3, -0.24, -0.18].map(x => skin('floor', LOOK.grit, [[0.815, 0.17], [0.872, 0.2], [0.905, 0.27]].map(([z, y]) => [-0.012, 0.012].map(u => [x + u, y + 0.004, z - 0.004]))));
  // Beside the feet: the box around the front wheel, with holes that make it lighter
  const cheek = [
    skin('floor', LOOK.satin, [0.49, 0.6, 0.8, FRONT].map(z => [FLOOR, 0.3, 0.5, 0.7].map(y => [0.468 - 0.05 * soft((z - 0.6) / 0.3), y, z]))),
    skin('floor', LOOK.satin, [0.7, 0.55, 0.38].map(y => [0.42, 0.55, 0.68, 0.8].map(x => [x, y, 0.725 - 0.06 * soft((x - 0.45) / 0.35)]))),
  ];
  const brace = stand([0.625, 0.5, 0.5], [0, 0.12, -1]), hole = (x, y, r) => circle(r, 18, [x, y]).reverse(); // a plate under the end of the dash
  const holed = [slab('dash', LOOK.satin, brace, [[-0.155, 0.075], [-0.155, -0.06], [-0.11, -0.112], [0.15, -0.112], [0.165, 0.075]], 0.0035, { holes: [hole(-0.075, 0.0, 0.046), hole(0.045, -0.03, 0.035), hole(0.118, 0.022, 0.024)], bevel: 0.0008 }),
    ...[[-0.075, 0.0, 0.046], [0.045, -0.03, 0.035], [0.118, 0.022, 0.024]].map(([x, y, r]) => lathe('dash', LOOK.satin, shift(brace, x, y, -0.001), [[r + 0.007, 0.0028], [r + 0.0045, 0.0045], [r + 0.001, 0.003], [r - 0.0005, -0.007]], 22)), [[-0.135, 0.05], [-0.135, -0.05], [0.14, -0.095]].flatMap(([x, y]) => bolt('dash', shift(brace, x, y, 0.0018), 0.0045, { six: true }))];
  const rear = [
    skin('bulkhead', LOOK.satin, [[FLOOR, BACK + 0.02], [0.3, BACK + 0.01], [0.45, BACK], [0.62, BACK], [0.79, BACK]].map(([y, z]) => along(-0.735, 0.735, 8).map(x => [x, y, z]))),
    tube('bulkhead', LOOK.pads, along(-0.62, 0.62, 6).map(x => [x, 0.797, BACK + 0.004]), 0.019, { seg: 12, smooth: 3 }),
    both([skin('bulkhead', LOOK.satin, [[0.79, 0.5, 0.735], [0.88, 0.49, 0.655], [0.975, 0.45, 0.52]].map(([y, a, b]) => [[a, y, BACK], [b, y, BACK]])), ...[-0.02, 0.18, 0.36, 0.55].flatMap(u => bolt('bulkhead', stand([0.02 + u, 0.735, BACK + 0.001], [0, 0, 1]), 0.0045))]),
  ];
  return [floor, mats, toe, flat(strips), both([sill, seam(-0.43), seam(0.42), ...cover.flat(3), quilt(-0.46, 0.0), ...cheek, ...holed.flat()]), rear];
}

// ---- Seats: quilted nylon between two rolls, brass eyelets through it, back and base sewn together at the hips
const HIP = 0.44, LONG = reach.at(-1), HALF = 0.152; // where back and base meet along the seat, its whole length, half the flat part's width
const EYELETS = [...[0.135, 0.185, 0.235, 0.285, 0.335, 0.385].map(s => [s, 0]), ...[0.5, 0.552, 0.604, 0.656, 0.708, 0.76, 0.812, 0.864].map(s => [s, 1])], APART = 0.0415;
/** How far the cloth between the eyelets is puffed up at a place on the flat part. */
function puff(s, u, x0) {
  const near = EYELETS.reduce((m, [e]) => Math.min(m, Math.abs(s - e)), 9), row = Math.min(1, near / 0.026), col = Math.abs(((u / APART + 0.5) % 1 + 1) % 1 - 0.5) * 2, in6 = Math.abs(u) < 3 * APART;
  const quilt = near < 0.034 && in6 ? 0.0052 * (1 - (1 - row ** 1.5) * (1 - (1 - col) ** 1.6 * 0.85)) : 0.0042;
  const fold = 0.0026 * Math.sin(u * 31 + s * 47 + x0 * 9) * Math.sin(s * 90 + 2.4 * Math.sin(u * 18 + x0 * 5)) + 0.0014 * Math.sin(s * 151 + u * 60);
  return quilt + fold * (near < 0.034 && in6 ? 0.45 : 1);
}
function half(x0, s0, s1, wing) {
  const n = Math.round((s1 - s0) / 0.014), ss = along(s0, s1, n), end = s => Math.min(1, Math.sqrt(Math.max(0, Math.min((s - s0) / 0.02, (s1 - s) / 0.02))) * 1), wide = s => HALF * (1 - 0.06 * soft((s - 0.75) / 0.35)), us = along(-1, 1, 24), out = [];
  const flatPart = ss.map(s => us.map(u => { const w = wide(s), edge = Math.min(1, (1 - Math.abs(u)) / 0.16); return lying(s, x0 - u * w, -0.012 + 0.012 * end(s) + puff(s, u * w, x0) * edge * end(s) - 0.004 * (1 - edge) - 0.006 * (1 - u * u)); }));
  out.push(skin('seat', LOOK.pucker, flatPart, { squares: ([u, v]) => [v * (s1 - s0) / 0.2, 0.03 + u * 0.94] }));
  for (const side of [-1, 1]) { // the rolls; on the back they grow into wings
    const line = [[0, -0.004], [0.004, 0.012], [0.014, 0.026], [0.029, 0.035], [0.045, 0.035], [0.058, 0.026], [0.065, 0.011], [0.066, -0.01], [0.06, -0.034]], m = curve(line, 2);
    const rows = ss.map((s, i) => { const w = wide(s), high = 0.62 + 0.38 * soft((s - s0) / 0.16) + wing * (0.35 + 1.15 * soft((s - 0.55) / 0.2) * (1 - 0.55 * soft((s - 0.95) / 0.2))), e = end(s), crease = 0.0016 * Math.sin(i * 1.7 + x0 * 7 + side) + 0.0012 * Math.sin(i * 0.9 + side * 2); return m.map(([u, h]) => { const up = h > 0 ? h * high * (0.35 + 0.65 * e) : h, k = Math.max(0, h) / 0.035; return lying(s, x0 - side * (w + u * (0.8 + 0.2 * e) + wing * 0.25 * up), up + crease * k); }); });
    out.push(skin('seat', LOOK.pucker, side > 0 ? rows : rows.map(r => [...r].reverse()), { squares: ([u, v]) => [v * (s1 - s0) / LOOK.pucker.tile + side * 0.37, 0.03 + (side > 0 ? u : 1 - u) * 0.94] }));
  }
  // Hems: a rolled edge where the cloth is folded over its wire
  for (const s of [s0, s1]) out.push(tube('seat', LOOK.rolled, us.filter((_, i) => i % 3 === 0).map(u => lying(s + (s === s0 ? 0.006 : -0.006), x0 + u * (HALF + 0.03), 0.0015 * Math.sin(u * 19 + s * 5))), 0.0075, { seg: 8, smooth: 2 }));
  return out;
}
function seat(x0) {
  const out = [half(x0, 0.02, HIP, 0), half(x0, HIP + 0.012, LONG, 1)];
  for (const [s, back] of EYELETS) for (let c = 0; c < 6; c++) {
    const u = (c - 2.5) * APART, h = puff(s, u, x0) - 0.0068 * (1 - (u / HALF) ** 2) + 0.0042, a = lying(s, x0 + u, h), b = lying(s, x0 + u, h + 1), m = turned(turned(stand(a, b.map((v, j) => v - a[j])), 'X', (chance() - 0.5) * 0.22), 'Y', (chance() - 0.5) * 0.22);
    out.push(flat([lathe('eyelet', LOOK.brass, m, [[0.0128, -0.0022], [0.0112, 0.0018], [0.008, 0.0014], [0.0066, -0.003]], 11), round('eyelet', back || (c + Math.round(s * 100)) % 3 ? DARK : TAN, shift(m, 0, 0, -0.0026), [[0, 0], [0.0066, 0]].reverse(), 9)]));
  }
  return out;
}
/** Harness: over the shoulders with pads, round the hips, into a round buckle. */
function harness(x0, look, pads) {
  const out = [], buckle = stand(lying(0.36, x0, 0.026), [0, 0.92, -0.38]);
  for (const s of [-1, 1]) {
    const line = curve([[LONG + 0.02, 0.045], [1.06, 0.03], [0.95, 0.024], [0.82, 0.021], [0.7, 0.024], [0.58, 0.032], [0.48, 0.045], [0.41, 0.043], [0.375, 0.032]].map(([d, h], i, l) => lying(Math.min(d, LONG), x0 + s * (0.082 - 0.064 * (i / (l.length - 1)) ** 1.3), h + (d > LONG ? 0.02 : 0))), 4);
    out.push(ribbon('belt', look, line, 0.0245));
    if (pads) { // stuffed pads around the straps, with seams along their edges
      const at = along(1.07, 0.74, 16), rows = at.map((d, i) => { const e = Math.sqrt(Math.min(1, Math.min(i, 16 - i) / 1.5)), c = x0 + s * (0.079 - 0.014 * i / 16); return [[-1, 0], [-0.96, 0.6], [-0.8, 0.95], [-0.4, 1.06], [0, 1.0], [0.4, 1.06], [0.8, 0.95], [0.96, 0.6], [1, 0]].map(([u, h]) => lying(d, c - u * 0.038, 0.014 + 0.024 * h * (0.3 + 0.7 * e) + 0.0008 * Math.sin(i * 2.3 + u * 3))); });
      out.push(skin('belt', LOOK.fleece, rows));
      for (const u of [-0.032, 0.032]) out.push(flat(tube('belt', LOOK.fleece, at.filter((_, i) => i % 2 === 0).map((d, i) => lying(d, x0 + s * (0.079 - 0.014 * i / 8) + u, 0.0365)), 0.0012, { seg: 5, smooth: 1 })));
    }
    const a = lying(0.56, x0 + s * 0.041, 0.036), b = lying(0.56, x0 + s * 0.041, 1), m = stand(a, b.map((v, j) => v - a[j])); // the adjuster
    out.push(slab('belt', LOOK.bright, m, rounded(0.058, 0.04, 0.005, 3), 0.003, { bevel: 0.0008, holes: [rounded(0.05, 0.009, 0.002, 2, [0, 0.0105]).reverse(), rounded(0.05, 0.009, 0.002, 2, [0, -0.0105]).reverse()] }), flat(tube('belt', LOOK.bright, [on(m, [-0.026, 0, 0.004]), on(m, [0.026, 0, 0.004])], 0.0042, { seg: 8, smooth: 1 })));
    const lap = curve([[x0 + s * 0.226, 0.21, -0.26], [x0 + s * 0.205, 0.275, -0.215], [x0 + s * 0.165, 0.296, -0.175], [x0 + s * 0.1, 0.276, -0.135], [x0 + s * 0.045, 0.262, -0.108], [x0 + s * 0.018, 0.258, -0.1]], 3);
    out.push(ribbon('belt', look, s > 0 ? lap : lap.map(q => q), 0.0245, [0, 0.42, 0.91]));
    out.push(slab('belt', LOOK.bright, turned(stand([x0 + s * 0.044, 0.266, -0.105], [0, 0.92, -0.38]), 'Z', 0), rounded(0.03, 0.052, 0.004, 2), 0.003, { bevel: 0.0008 }));
  }
  out.push(lathe('belt', LOOK.bright, buckle, [[0.031, -0.004], [0.031, 0.006], [0.0295, 0.0085], [0.0245, 0.0095], [0.024, 0.013], [0.0225, 0.0145], [0, 0.0148]], 30), slab('belt', LOOK.red, turned(shift(buckle, 0, 0, 0.0175), 'Z', 0.5), rounded(0.034, 0.0085, 0.003, 3), 0.005, { bevel: 0.0012 }), bolt('belt', shift(buckle, 0, 0, 0.019), 0.0035, { washer: false }));
  return out;
}
/** Between the seats: a padded tunnel, and in front of it the folded bracket that holds the handbrake's cable. */
function middle() {
  const edge = 0.038, rows = curve([[0.2, 0.255], [0.13, 0.278], [0.0, 0.268], [-0.15, 0.262], [-0.27, 0.3], [-0.35, 0.39], [-0.42, 0.52], [-0.5, 0.68]], 4).map(([z, y], i) => { const p = 0.001 * Math.sin(i * 1.9); return [[-edge, -0.1], [-edge - 0.002, -0.03], [-edge + 0.001, -0.008], [-edge + 0.01, 0.002 + p], [0, 0.006 + p], [edge - 0.01, 0.002 + p], [edge - 0.001, -0.008], [edge + 0.002, -0.03], [edge, -0.1]].map(([x, h]) => [-x, y + h, z + (z < -0.2 ? -h * 0.7 : 0)]); });
  const fold = curve([[0.232, 0.152], [0.212, 0.29], [0.205, 0.336]], 2).concat(curve([[0.196, 0.347], [0.18, 0.352], [0.16, 0.349]], 2), curve([[0.1, 0.302], [0.045, 0.262]], 3)).map(([z, y]) => [-0.037, -0.034, 0.034, 0.037].map((x, i) => [-x, y - (i % 3 ? 0 : 0.0025), z]));
  const sides = both([skin('bracket', LOOK.satin, [[0.232, 0.152], [0.212, 0.29], [0.197, 0.344], [0.16, 0.346], [0.1, 0.3], [0.045, 0.26]].map(([z, y]) => [[0.0372, y, z], [0.0372, Math.max(0.152, y - 0.06), z - 0.004]]))]);
  const bolts = both([[0.223, 0.2], [0.213, 0.26], [0.17, 0.315]].flatMap(([z, y]) => bolt('bracket', stand([0.0375, y, z - 0.012], [1, 0, 0]), 0.0042, { six: true })));
  return [skin('tunnel', LOOK.pads, rows), skin('bracket', LOOK.satin, fold), sides, bolts, both([flat(tube('tunnel', LOOK.pads, rows.filter((_, i) => i % 3 === 0).map(r => r[2].map((v, j) => v + (j === 1 ? 0.001 : 0))), 0.0011, { seg: 5, smooth: 1 }))])];
}

// ---- Dash
const inPlane = x => lip(x) + sunk(x), at = (x, y, h = 0) => stand([x, y, face(x, y) - h], [0, 0.1, -1]);
const nut = m => [slab('toggle', LOOK.bright, shift(m, 0, 0, 0.0022), circle(0.0088, 6), 0.0036, { bevel: 0.0006 }), lathe('toggle', LOOK.bright, m, [[0.0118, 0], [0.0116, 0.0006], [0.006, 0.0007]], 16), lathe('toggle', LOOK.bright, m, [[0.0062, 0.0038], [0.0062, 0.0085], [0.0055, 0.0094], [0.003, 0.0096]], 14)];
/** A flat black paddle over the lever of a toggle switch. */
const paddle = (m, lean) => { const t = turned(m, 'X', lean); return [flat(nut(m)), tube('toggle', LOOK.bright, [on(t, [0, 0, 0.006]), on(t, [0, 0, 0.018])], 0.0024, { seg: 8, smooth: 1 }), slab('toggle', LOOK.grit, turned(shift(t, 0, 0, 0.0275), 'X', Math.PI / 2), [[-0.0045, -0.0145], [0.0045, -0.0145], [0.0068, -0.004], [0.0072, 0.011], [0.005, 0.0145], [-0.005, 0.0145], [-0.0072, 0.011], [-0.0068, -0.004]].map(([x, y]) => [x, -y]).reverse(), 0.0052, { bevel: 0.0014, steps: 2 })]; };
const lever = (m, lean, long = 1) => { const t = turned(m, 'X', lean); return [flat(nut(m)), lathe('toggle', LOOK.bright, t, [[0.0021, 0.005], [0.0026, 0.012 * long], [0.0037, 0.0215 * long], [0.0036, 0.025 * long], [0.0024, 0.0268 * long], [0, 0.0272 * long]], 12)]; };
const label = (name, m, w, h) => ({ ...sheet('label', show(name), [[[-w / 2, h / 2, 0], [w / 2, h / 2, 0]], [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0]]].map(r => r.map(q => on(m, q)))), casts: false });
const lens = (m, r, bulge = 0.0022) => ({ ...round('lens', [LENS, [1, 1, 1]], m, [[r, 0], [r * 0.8, bulge * 0.36], [r * 0.5, bulge * 0.75], [0, bulge]], 24), casts: false });

function dash() {
  const xs = [-0.778, -0.765, -0.74, -0.71, -0.68, -0.64, -0.6, -0.57, -0.55, -0.54, -0.53, -0.52, -0.51, -0.5, -0.49, -0.48, -0.47, -0.44, -0.4, -0.35, -0.3, -0.25, -0.2, -0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15, 0.2, 0.207, 0.214, 0.222, 0.23, 0.238, 0.246, 0.254, 0.262, 0.29, 0.32, 0.36, 0.4, 0.45, 0.5, 0.55, 0.6, 0.64, 0.68, 0.71, 0.74, 0.765, 0.778];
  const lines = xs.map(x => {
    const b = Math.max(base(x), lip(x) + 0.05), l = lip(x), low = 0.6 - 0.035 * soft((x - 0.24) / 0.08), k = inPlane(x), wave = 0.0008 * Math.sin(x * 17) + 0.0005 * Math.sin(x * 41);
    const top = curve([[b, 0.718], [b * 0.6 + l * 0.4, 0.7455], [l + 0.07, 0.7525], [l + 0.035, 0.7525], [l + 0.016, 0.7495], [l + 0.005, 0.7435], [l, 0.7345], [l + 0.0015, 0.7265], [l + 0.007, 0.7205]], 2).map(([z, y]) => [z, y + wave]);
    return [...top, [l + 0.004 + sunk(x), 0.7175], [k + 0.0014, 0.713], [face(x, 0.7), 0.7], [face(x, 0.664), 0.664], [face(x, low + 0.02), low + 0.02], [face(x, low + 0.003), low + 0.003], [face(x, low) + 0.004, low - 0.004], [face(x, low) + 0.012, low - 0.012], [face(x, low) + 0.12, low - 0.02]].map(([z, y]) => [x, y, z]);
  });
  const out = [skin('dash', LOOK.satin, lines.map(l => l.slice(0, 19)), { crease: {} }), skin('dash', LOOK.satin, lines.map(l => l.slice(18)))];
  // A strip along the windscreen: the slot for its warm air
  out.push(tube('dash', LOOK.grit, along(-0.5, 0.5, 10).map(x => [x, 0.7265 + 0.0008 * Math.sin(x * 17), Math.max(base(x), lip(x) + 0.05) - 0.022]), 0.0048, { seg: 7, smooth: 2 }));
  // The switch box under the dials: a sloped plate, painted olive grey, in a black housing whose left end is round
  const LEFT = 0.212, RIGHT = -0.162, top = [0.606, 0.475], low = [0.552, 0.418], under = [[0.5475, 0.416], [0.542, 0.417], [0.537, 0.423], [0.528, 0.47], [0.52, 0.53]], wide = LEFT - RIGHT;
  const plane = stand([(LEFT + RIGHT) / 2, (top[0] + low[0]) / 2, (top[1] + low[1]) / 2], [0, top[1] - low[1], low[0] - top[0]], [0, 1, 0]), high = Math.hypot(top[0] - low[0], top[1] - low[1]);
  out.push(slab('switches', LOOK.olive, shift(plane, 0, 0, -0.0005), rounded(wide - 0.004, high - 0.002, 0.003, 2), 0.003, { bevel: 0.0007 }));
  out.push(skin('dash', LOOK.satin, along(LEFT + 0.002, RIGHT, 6).map(x => [[top[0] + 0.004, top[1] + 0.012], [top[0], top[1] + 0.002], [low[0], low[1] + 0.002], [low[0] - 0.002, low[1] - 0.0015], ...under].map(([y, z]) => [x, y, z]))));
  out.push(slab('dash', LOOK.satin, stand([RIGHT - 0.001, 0.56, 0.47], [-1, 0, 0]), [[-(top[1] - 0.47), top[0] - 0.56], [-(low[1] - 0.47), low[0] - 0.56], [0.05, 0.537 - 0.56], [-0.06, 0.52 - 0.56], [-0.06, 0.06]].map(([z, y]) => [-z, y]).reverse(), 0.003, { bevel: 0.0008 }));
  const bow = along(0, Math.PI / 2, 14).map(a => { const x = LEFT + 0.095 * Math.sin(a), k = Math.cos(a), back = face(x, 0.6) - 0.001; return [[top[0] + 0.02 * (1 - k), Math.min(back, top[1])], low, ...under.slice(0, 3)].map(([y, z], i) => [x, i ? y + (0.585 - y) * (1 - k) * 0.8 : y, i ? z + (back - z) * (1 - k) : z]).concat([[x, 0.52 + 0.045 * (1 - k), 0.53]]); });
  out.push(skin('dash', LOOK.satin, bow));
  const spot = (u, v, h = 0.0012) => shift(plane, (u - 0.5) * wide, v, h);
  [[0.1, -0.34], [0.265, -0.42], [0.43, -0.3]].forEach(([u, a]) => out.push(paddle(spot(u, 0.009), a)));
  out.push(lever(spot(0.595, 0.009), -0.3), paddle(spot(0.76, 0.009), -0.38), paddle(spot(0.92, 0.009), -0.33));
  ['lights', 'wiper', 'fan', 'turn', 'fog'].forEach((n, i) => out.push(label(n, spot([0.1, 0.265, 0.43, 0.595, 0.76][i] + 0.004, -0.0225 + (i % 2) * 0.001, 0.0016), [0.047, 0.041, 0.03, 0.036, 0.03][i], 0.0098)));
  for (const [u, v] of [[0.022, 0.03], [0.978, 0.03], [0.022, -0.03], [0.978, -0.03]]) out.push(bolt('switches', spot(u, v), 0.0034, { washer: false }));
  // Dials: a black tube with a rounded edge, the face a little inside it, under a glass
  const Y = 0.664, dial = (name, x, y, r, t) => {
    const m = at(x, y), [cx, cy, cr] = DIALS[name], disc = piece('dial', [PICTURE, [0.02, 0.02, 0.02]], new CircleGeometry(r, 36), shift(m, 0, 0, t - 0.0075));
    disc.uv = disc.uv.map(([u, v]) => [(cx + (u * 2 - 1) * cr) / SIZE[0], 1 - (cy + (v * 2 - 1) * cr) / SIZE[1]]);
    return [flat(lathe('bezel', LOOK.grit, m, [[r * 1.17, 0], [r * 1.165, 0.0012], [r * 1.1, 0.0015]], 40)), lathe('bezel', LOOK.gloss, m, [[r * 1.1, -0.004], [r * 1.1, t - 0.005], [r * 1.085, t - 0.0016], [r * 1.05, t], [r * 1.015, t - 0.0008], [r * 0.995, t - 0.0035], [r * 0.99, t - 0.0076]], 44), { ...disc, part: 'gauges', casts: false }, lens(shift(m, 0, 0, t - 0.0036), r * 0.996, 0.0016)];
  };
  out.push(dial('amps', 0.165, Y, 0.0262, 0.024), dial('fuel', 0.09, Y, 0.0262, 0.026), dial('oil', 0.012, Y, 0.0262, 0.024), dial('water', -0.118, Y + 0.002, 0.0262, 0.024), dial('revs', -0.206, Y - 0.002, 0.0445, 0.026), dial('pressure', -0.3, Y + 0.002, 0.0262, 0.022));
  out.push(lathe('dash', LOOK.satin, at(0.262, Y, 0.004), [[0.053, -0.012], [0.053, 0.0008], [0.0522, 0.0021], [0.0508, 0.0026], [0, 0.0026]], 40, 0.05)); // the hole of the speedometer, blanked: a race car needs none
  // The fire handle: a red cup to pull, with an E beside it
  out.push(lathe('knob', LOOK.knob, at(-0.054, 0.676), [[0.0175, 0], [0.019, 0.004], [0.0215, 0.0195], [0.0226, 0.0235], [0.0222, 0.0252], [0.0208, 0.0252], [0.0196, 0.0215], [0.0168, 0.0068], [0.0105, 0.0058], [0.0098, 0.0125], [0.0085, 0.0155], [0.0055, 0.0168], [0, 0.0172]], 36));
  out.push({ ...piece('label', show('exit'), new CircleGeometry(0.0165, 28), at(-0.026, 0.633, 0.0012)), casts: false });
  const lamp = (x, y, look, r = 0.0062) => [lathe('lamp', LOOK.bright, at(x, y), [[r + 0.0036, 0], [r + 0.0036, 0.0018], [r + 0.0026, 0.0045], [r, 0.0058], [r - 0.0004, 0.004]], 18), { ...round('lamp', look, at(x, y), [[r, 0.004], [r * 0.86, 0.0072], [r * 0.5, 0.0092], [0, 0.0098]], 14), casts: false }, { ...lens(at(x, y, 0.0041), r * 0.95, 0.0061) }];
  out.push(lamp(-0.142, 0.626, AMBER), lamp(-0.262, 0.627, BLUE));
  const button = (x, y, look) => [lathe('button', LOOK.bright, at(x, y), [[0.0118, 0], [0.0118, 0.0052], [0.0108, 0.0066], [0.0086, 0.0072], [0.0086, 0.0125], [0.0079, 0.0134], [0.0066, 0.0134], [0.0066, 0.011]], 20), lathe('button', look, at(x, y), [[0.0064, 0.011], [0.0064, 0.0158], [0.0056, 0.0176], [0.0035, 0.0186], [0, 0.0189]], 16)];
  out.push(button(-0.375, 0.69, LOOK.grit), button(-0.412, 0.695, LOOK.knob), button(-0.448, 0.7, LOOK.ivory), label('wash', at(-0.378, 0.668, 0.0012), 0.036, 0.0098), label('horn', at(-0.446, 0.676, 0.0012), 0.036, 0.0098), button(-0.468, 0.618, LOOK.grit), label('start', at(-0.468, 0.598, 0.0012), 0.04, 0.0098));
  // The plate with the ignition switches beside the column
  const ign = stand([-0.385, 0.583, 0.436], [0, 0.38, -0.92]), corner = along(0, Math.PI / 2, 12).map(a => [0.012 + 0.066 * Math.sin(a), -0.022 + 0.066 * Math.cos(a)]);
  out.push(slab('switches', LOOK.alu, ign, [[-0.075, 0.044], [-0.078, 0.041], [-0.078, -0.041], [-0.075, -0.044], [0.075, -0.044], [0.078, -0.041], ...corner.reverse()], 0.0032, { bevel: 0.0008, steps: 2 }));
  out.push(skin('dash', LOOK.satin, [[-0.083, 0.05], [0.03, 0.05], [0.066, 0.03], [0.083, -0.01], [0.083, -0.05], [-0.083, -0.05], [-0.083, 0.05]].map(([x, y]) => [[x * 0.93, y * 0.93, -0.0025], [x, y, -0.004], [x * 1.05, y * 1.05 + 0.01, -0.06]].map(q => on(ign, q)))));
  for (const x of [-0.036, -0.012, 0.018]) out.push(lever(shift(ign, x, 0.006, 0.0016), 0.45));
  for (const [x, y] of [[-0.068, 0.034], [-0.068, -0.034], [0.066, -0.034], [0.02, 0.036], [-0.024, 0.036]]) out.push(bolt('switches', shift(ign, x, y, 0.0016), 0.0036, { washer: false }));
  out.push(label('ign', shift(ign, 0.014, -0.02, 0.0019), 0.026, 0.0095));
  // Air: a ball in a ring at each end, its valve yellow
  for (const x of [0.655, -0.6]) {
    const m = stand([x, 0.645, inPlane(x) - 0.004], [-Math.sign(x) * 0.25, 0.05, -1]);
    out.push(lathe('vent', LOOK.gloss, m, [[0.047, -0.004], [0.0465, 0.001], [0.044, 0.0045], [0.04, 0.0062], [0.036, 0.0058], [0.0335, 0.003], [0.0325, -0.002]], 36), spun(moved(ball('vent', NONE, undefined, 0.0335, [28, 14]), m), LOOK.grit, m, 0.03), { ...round('vent', DARK, m, [[0.02, 0.0272], [0.0185, 0.0205], [0, 0.0205]], 20), casts: false }, lathe('vent', LOOK.grit, m, [[0.0215, 0.0258], [0.0212, 0.0286], [0.0196, 0.0292], [0.0186, 0.026]], 26), lathe('vent', LOOK.yellow, m, [[0.007, 0.02], [0.0076, 0.031], [0.0066, 0.0336], [0.004, 0.0346], [0, 0.0348]], 18));
  }
  // The passenger's hatch, with its quarter-turn screws
  const lid = stand([0.46, 0.648, inPlane(0.46) + 0.0035], [0, 0.09, -1]);
  out.push(slab('dash', LOOK.gloss, lid, rounded(0.21, 0.098, 0.007, 4), 0.005, { bevel: 0.0014, steps: 2 }), ...[-1, 1].map(s => bolt('dash', shift(lid, s * 0.07, 0.034, 0.0025), 0.006)));
  // Under it: the red box of the fire system, cables and hoses that run to the front
  const redBox = stand([0.555, 0.545, 0.44], [-0.12, 0.35, -1], [0.35, 1, 0]);
  out.push(block('box', LOOK.red, redBox, [0.05, 0.105, 0.03], 0.004, 3), label('extinguisher', shift(redBox, 0, 0.006, 0.0156), 0.034, 0.05), bolt('box', shift(redBox, 0, -0.04, 0.015), 0.005));
  const hose = (r, look, ...q) => out.push(tube('hose', look, q, r, { seg: 7, smooth: 5 }));
  hose(0.0055, LOOK.grit, [0.555, 0.5, 0.46], [0.54, 0.44, 0.52], [0.45, 0.36, 0.66], [0.42, 0.25, 0.78]);
  hose(0.0065, LOOK.grit, [0.3, 0.53, 0.5], [0.33, 0.44, 0.56], [0.32, 0.3, 0.72], [0.36, 0.22, 0.84]); hose(0.0065, LOOK.grit, [0.28, 0.53, 0.5], [0.315, 0.43, 0.57], [0.3, 0.29, 0.73], [0.33, 0.22, 0.84]);
  hose(0.004, LOOK.steel, [0.12, 0.52, 0.52], [0.17, 0.42, 0.6], [0.16, 0.32, 0.74], [0.14, 0.24, 0.86]); hose(0.0035, LOOK.red, [-0.1, 0.525, 0.5], [-0.13, 0.48, 0.53], [-0.24, 0.5, 0.55], [-0.36, 0.53, 0.52]); hose(0.003, LOOK.grit, [-0.06, 0.525, 0.5], [-0.12, 0.465, 0.54], [-0.25, 0.485, 0.57], [-0.4, 0.52, 0.53]);
  return out;
}

// ---- Steering wheel: leather sewn on along the inside, bare spokes, a turned plate with six bolts
function steering() {
  const m = stand(WHEEL.at, WHEEL.way), out = [], r = WHEEL.R, thick = 0.0142;
  out.push(wound(ring('steering', NONE, m, r, thick, [16, 84]), LOOK.worn, 2 * Math.PI * r, thick));
  const EVERY = 132, inner = a => { const t = a + 0.004, c = r - thick * 1.01; return [c * Math.cos(t), c * Math.sin(t)]; };
  for (let i = 0; i < EVERY; i++) { // two rows of thread that cross the seam
    const a = i / EVERY * 2 * Math.PI, [x, y] = inner(a), way = [-Math.sin(a), Math.cos(a)], s = i % 2 ? 1 : -1, q = d => on(m, [x + way[0] * 0.0022 * d, y + way[1] * 0.0022 * d, 0.0008 + 0.0032 * d * s + 0.0016]);
    out.push(flat(pipe('steering', [PLAIN, [0.5, 0.49, 0.46]], [q(-1), q(1)], 0.0007, { seg: 4, smooth: 1 })));
  }
  for (const a of [0.12, Math.PI - 0.12, -Math.PI / 2]) {
    const t = turned(m, 'Z', a);
    out.push(slab('steering', LOOK.alu, shift(t, 0, 0, -0.012), [[0.02, 0.023], [0.02, -0.023], [0.045, -0.0205], [0.065, -0.0165], [0.09, -0.0142], [r - 0.012, -0.013], [r - 0.012, 0.013], [0.09, 0.0142], [0.065, 0.0165], [0.045, 0.0205]], 0.005, { bevel: 0.0011, steps: 2 }));
    const collar = curve([[0.1225, 0.0136, 0.0044], [0.126, 0.0152, 0.0062], [0.134, 0.0157, 0.0074], [0.143, 0.0172, 0.0098], [r - 0.012, 0.0205, 0.0128], [r - 0.003, 0.0265, 0.0143]], 2).map(([x, w, h], i) => along(0, 2 * Math.PI, 18).map(q => [x, (w + 0.0004 * Math.sin(i * 2.2 + q * 3)) * Math.cos(q), h * Math.sin(q) - 0.0115 * (1 - soft((x - 0.13) / 0.032))]));
    out.push(moved(skin('steering', LOOK.worn, collar), t)); // leather drawn over the end of the spoke
  }
  out.push(lathe('steering', LOOK.alu, m, [[0.045, -0.024], [0.045, -0.0062], [0.0442, -0.0048], [0.0425, -0.0042], [0.0292, -0.0042], [0.0288, -0.0008], [0.0278, 0.0004], [0.0262, 0.0006]], 48, 0.032));
  out.push(lathe('steering', LOOK.bright, m, [[0.0264, 0.0006], [0.025, -0.0004], [0.012, -0.0011], [0.0045, -0.0013], [0.0038, -0.0021], [0, -0.0021]], 48, 0.032));
  for (const [x, y] of circle(0.0366, 6, [0, 0], 0.26)) out.push(bolt('steering', shift(m, x, y, -0.0042), 0.0046, { look: LOOK.bright, socket: true }));
  return out;
}
function controls() {
  const m = stand(WHEEL.at, WHEEL.way), out = [], behind = d => on(m, [0, 0, -d]);
  out.push(tube('column', LOOK.satin, [behind(0.05), behind(0.24)], 0.0215, { seg: 20, smooth: 1, ends: true }), tube('column', LOOK.steel, [behind(0.0235), behind(0.055)], 0.0155, { seg: 18, smooth: 1 }), block('column', LOOK.grit, shift(m, 0.012, -0.004, -0.088), [0.062, 0.052, 0.058], 0.009, 3), lathe('column', LOOK.dull, shift(m, 0, 0, -0.128), [[0.0235, -0.008], [0.0255, -0.006], [0.0255, 0.006], [0.0235, 0.008]], 20));
  const root = on(m, [-0.02, 0, -0.085]), far = [root[0] + 0.15, root[1] - 0.014, root[2] - 0.02];
  out.push(tube('stalk', LOOK.bright, [root, [root[0] + 0.06, root[1] - 0.004, root[2] - 0.004], far], 0.0029, { seg: 9, smooth: 3 }));
  out.push(lathe('stalk', LOOK.grit, stand(far, [0.93, -0.13, -0.2]), [[0.0031, -0.012], [0.0046, -0.009], [0.0052, 0.01], [0.0048, 0.017], [0.003, 0.0195], [0, 0.0198]], 12));
  // Gear lever, right of the driver, in a cast gate with three slots
  const gate = stand([-0.555, SILL + 0.006, 0.09], [0, 1, 0], [0, 0, 1]), slot = (x, y, w, h) => rounded(w, h, w * 0.42, 3, [x, y]).reverse();
  out.push(slab('gate', LOOK.bright, gate, rounded(0.084, 0.132, 0.007, 4), 0.005, { holes: [slot(-0.0225, 0, 0.0125, 0.098), slot(0, 0, 0.0125, 0.098), slot(0.0225, 0, 0.0125, 0.098)], bevel: 0.0011, steps: 2 }), { ...sheet('gate', DARK, [[-1, 1], [1, 1]].map(([x]) => [-1, 1].map(y => on(gate, [x * 0.036, y * 0.055, -0.004])))), casts: false }, block('gate', LOOK.bright, shift(gate, 0.011, 0, 0.0005), [0.026, 0.012, 0.0044], 0.0008, 1), block('gate', LOOK.steel, shift(gate, -0.03, 0.052, 0.0055), [0.016, 0.03, 0.006], 0.0015));
  for (const [x, y] of [[-0.035, 0.058], [0.035, 0.058], [-0.035, -0.058], [0.035, -0.058]]) out.push(bolt('gate', shift(gate, x, y, 0.0025), 0.0036, { washer: false }));
  const foot = [-0.555, SILL - 0.01, 0.085], head = [-0.54, SILL + 0.122, 0.066], up = head.map((v, j) => v - foot[j]), rod = stand(foot, up), long = Math.hypot(...up);
  out.push(lathe('lever', LOOK.chrome, rod, [[0.0078, 0], [0.0076, 0.03], [0.0066, 0.07], [0.0056, long - 0.018], [0.0056, long - 0.012], [0.0082, long - 0.0115], [0.0082, long - 0.0035], [0.007, long - 0.002]], 18));
  const top = stand(head, up), profile = curve([[0.0074, -0.003], [0.0095, 0.0005], [0.0132, 0.01], [0.0172, 0.0215], [0.0196, 0.0325], [0.0198, 0.0405], [0.0178, 0.048], [0.0125, 0.0522], [0.006, 0.0535], [0, 0.0537]], 2);
  out.push(clad(round('lever', NONE, top, profile, 28), LOOK.wood, turned(top, 'Y', 0.5), false));
  // Handbrake under the middle of the dash, its grip wrapped in tape
  const hinge = [0.02, 0.5, 0.5], end = [0.062, 0.335, 0.25], mix = t => hinge.map((v, j) => v + (end[j] - v) * t), way = end.map((v, j) => v - hinge[j]);
  out.push(tube('handbrake', LOOK.satin, [hinge, mix(0.55)], 0.0108, { seg: 14, smooth: 1 }), block('handbrake', LOOK.satin, stand(mix(0.02), [0, 0, 1]), [0.04, 0.07, 0.05], 0.006, 2), slab('handbrake', LOOK.steel, stand(mix(0.12), [1, 0, 0]), rounded(0.05, 0.085, 0.01, 3), 0.004, { bevel: 0.0008 }), bolt('handbrake', stand(mix(0.1).map((v, j) => v + (j ? 0 : 0.013)), [1, 0, 0]), 0.006, { six: true }));
  out.push(lathe('handbrake', LOOK.grit, stand(mix(0.5), way), along(0, 0.142, 44).map((h, i) => [[0.0149, 0.0162, 0.0168, 0.0163][i % 4], h]), 18), lathe('handbrake', LOOK.bright, stand(mix(0.965), way), [[0.0135, 0], [0.0135, 0.0045], [0.0122, 0.0072], [0.0078, 0.0105], [0.0072, 0.0165], [0.006, 0.019], [0, 0.0198]], 18), tube('handbrake', LOOK.steel, [[0.015, 0.45, 0.49], [0.012, 0.36, 0.42], [0.005, 0.27, 0.27], [0, 0.24, 0.18]], 0.0032, { seg: 6, smooth: 4 }));
  // Pedals: hinged at the floor, drilled and grooved
  const pedal = (x, w, h, lean) => {
    const p = stand([x, 0.17 + h / 2, 0.815 - lean / 2], [0, lean, -h]), y0 = h / 2 - 0.037;
    return [slab('pedal', LOOK.alu, p, rounded(w, 0.075, 0.009, 4, [0, y0]), 0.0065, { bevel: 0.0013, steps: 2, holes: [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => circle(0.0052, 10, [i * w * 0.3, y0 + j * 0.0225]).reverse())) }), ...[-1, 1].map(j => block('pedal', LOOK.grit, shift(p, 0, y0 + j * 0.0115, 0.0034), [w - 0.012, 0.0028, 0.0026], 0.0008, 1)), slab('pedal', LOOK.steel, shift(p, 0, -0.03, -0.0075), [[-0.011, -h / 2 + 0.03], [0.011, -h / 2 + 0.03], [0.0075, h / 2 + 0.02], [-0.0075, h / 2 + 0.02]], 0.009, { bevel: 0.0012 }), lathe('pedal', LOOK.steel, stand([x - 0.018, 0.172, 0.825], [1, 0, 0]), [[0, 0], [0.0145, 0], [0.0155, 0.0015], [0.0155, 0.0345], [0.0145, 0.036], [0, 0.036]].reverse(), 18)];
  };
  out.push(pedal(-0.15, 0.058, 0.2, 0.05), pedal(-0.245, 0.062, 0.2, 0.05), pedal(-0.345, 0.045, 0.17, 0.06), tube('pedal', LOOK.steel, [[-0.42, 0.172, 0.825], [-0.09, 0.172, 0.825]], 0.009, { seg: 14, smooth: 1 }), ...[-0.4, -0.295, -0.2, -0.105].map(x => block('pedal', LOOK.dull, [x, 0.163, 0.826], [0.014, 0.034, 0.034], 0.003)));
  out.push(tube('pedal', LOOK.steel, [[0.1, 0.24, 0.84], [0.42, 0.24, 0.84]], 0.011, { seg: 12, smooth: 1 }), ...[0.12, 0.4].map(x => block('pedal', LOOK.dull, [x, 0.2, 0.85], [0.02, 0.1, 0.012], 0.002)));
  return out;
}

// ---- Roll cage, mirror, extinguisher
function fixed() {
  const bar = (points, o = {}) => tube('cage', LOOK.pads, points, 0.0215, { seg: 16, smooth: 4, tension: 0.35, ...o }), wrap = (p, way, look, w = 0.013) => lathe('cage', look, stand(p, way), [[0.0216, -w], [0.0228, -w + 0.001], [0.0229, w - 0.001], [0.0216, w]], 18);
  const place = [0.52, 0.42, 0.63];
  return [
    bar([[0.7, 0.385, -0.47], [0.665, 0.6, -0.47], [0.585, 0.82, -0.465], [0.5, 0.93, -0.46], [0.38, 0.963, -0.46], [0, 0.968, -0.46], [-0.38, 0.963, -0.46], [-0.5, 0.93, -0.46], [-0.585, 0.82, -0.465], [-0.665, 0.6, -0.47], [-0.7, 0.385, -0.47]]),
    both([bar([[0.49, 0.935, -0.45], [0.497, 0.95, -0.1], [0.5, 0.935, 0.12], [0.555, 0.85, 0.3], [0.645, 0.74, 0.475]]), wrap([0.498, 0.9485, -0.02], [0, -0.02, 1], LOOK.dull, 0.02), wrap([0.499, 0.9395, 0.1], [0, -0.09, 1], LOOK.grit), wrap([0.493, 0.943, -0.3], [0.01, 0.03, 1], LOOK.grit), wrap([0.576, 0.823, 0.339], [0.42, -0.5, 0.76], LOOK.grit)]),
    // Mirror over the windscreen, turned to the driver
    [stand([-0.02, 0.897, 0.27], [-0.1, -0.02, -1])].flatMap(m => [slab('mirror', LOOK.gloss, m, rounded(0.264, 0.072, 0.021, 6), 0.02, { bevel: 0.005, steps: 3 }), { ...plate('mirror glass', [LENS, [1, 1, 1]], shift(m, 0, 0, 0.0103), rounded(0.25, 0.06, 0.017, 5), 0.0008), mirror: true, casts: false }]),
    tube('mirror', LOOK.bright, [[-0.02, 0.905, 0.283], [-0.01, 0.945, 0.3]], 0.006, { seg: 10, smooth: 1 }), spun(ball('mirror', NONE, stand([-0.02, 0.903, 0.281]), 0.0105, [14, 8]), LOOK.bright, stand([-0.02, 0.903, 0.281]), 0.01),
    lathe('extinguisher', LOOK.red, stand(place, [0.1, 0.94, 0.25]), [[0, -0.075], [0.022, -0.075], [0.0255, -0.072], [0.027, -0.066], [0.027, 0.05], [0.0255, 0.06], [0.0195, 0.071], [0.011, 0.0765], [0.0095, 0.082]], 26), lathe('extinguisher', LOOK.bright, stand([0.528, 0.495, 0.65], [0.1, 0.94, 0.25]), [[0.0095, 0], [0.0125, 0.004], [0.0125, 0.018], [0.009, 0.021], [0, 0.0215]], 14),
    ribbon('extinguisher', LOOK.bright, [[0.552, 0.42, 0.62], [0.545, 0.42, 0.604], [0.52, 0.42, 0.6], [0.495, 0.42, 0.612], [0.49, 0.42, 0.63]], 0.007, [0, 1, 0]),
  ];
}

/** The inner side of the left door: a black moulding with a deep pocket and a rounded ridge around it. */
function door() {
  const zs = [-0.515, -0.507, -0.49, -0.45, -0.41, -0.385, -0.365, -0.345, -0.325, -0.305, -0.285, -0.26, -0.15, 0, 0.13, 0.235, 0.255, 0.275, 0.295, 0.315, 0.335, 0.355, 0.38, 0.43, 0.49, 0.507, 0.515], ys = [0.392, 0.402, 0.42, 0.434, 0.447, 0.458, 0.469, 0.481, 0.496, 0.52, 0.55, 0.58, 0.603, 0.616, 0.628, 0.64, 0.652, 0.664, 0.68, 0.694, 0.704, 0.71, 0.714];
  const body = y => (y < 0.55 ? 0.812 + (y - 0.39) * 0.09 : 0.8264 - (y - 0.55) * 0.23), far = (z, y) => Math.hypot(Math.max(0, Math.abs(z + 0.015) - 0.255), Math.max(0, Math.abs(y - 0.553) - 0.03)); // metres outside the pocket's floor
  const card = skin('door card', LOOK.gloss, zs.map(z => ys.map(y => { const edge = soft((0.5165 - Math.abs(z)) / 0.022), top = soft((y - 0.688) / 0.026), low = soft((y - 0.39) / 0.02), d = far(z, y), inside = 1 - soft((d - 0.012) / 0.05), ridge = Math.exp(-(((d - 0.074) / 0.011) ** 2)); return [body(y) - 0.045 * edge * low * (1 - top * 0.9) + 0.04 * inside - 0.0045 * ridge, y, z]; })));
  const pull = tube('door card', LOOK.bright, curve([[0.768, 0.655, 0.2], [0.75, 0.657, 0.212], [0.746, 0.657, 0.25], [0.75, 0.657, 0.288], [0.768, 0.655, 0.3]], 2), 0.0038, { seg: 10, smooth: 1 });
  return [card, pull, tube('door card', LOOK.grit, along(-0.5, 0.5, 6).map(z => [0.789, 0.7135, z]), 0.005, { seg: 8, smooth: 1 }), [[-0.48, 0.42], [-0.48, 0.66], [0.47, 0.42], [0.47, 0.66], [0, 0.41]].flatMap(([z, y]) => bolt('door card', stand([body(y) - 0.0445, y, z], [-1, 0, 0]), 0.0045))];
}

/** All pieces. part: gauges or steer where they are not the cabin's; tiles: their places are those of a pattern. */
export const cockpit = () => {
  const of = (list, more) => list.flat(9).map(p => ({ part: 'cabin', ...p, ...more }));
  return [...of([tub(), seat(0.245), seat(-0.25), harness(0.245, LOOK.blue, false), harness(-0.25, LOOK.belt, true), middle(), dash(), controls(), fixed(), both(door().flat(9))]), ...of(steering(), { part: 'steer' })];
};
/** Steering wheel's middle and axis, as cabin.mjs has them. */
export { WHEEL };
