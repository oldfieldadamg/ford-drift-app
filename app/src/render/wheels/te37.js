// A Volk Racing TE37, worked out for any rim diameter, width, offset and lug pattern. Our own shape: the section through a spoke follows RAYS' drawing of the five faces, the outline of the spokes was measured in RAYS' photos (docs/te37.md).
// No three.js here. Millimetres: the axle is z with the outside at +z and the wheel's middle at 0, one spoke points to +x and the valve is at the bottom.
import { shapeOf } from '../../physics/wheel-offset.js';

export const LIP = 17.5, OUT = 12; // how far the rim's edge stands above its diameter, and outside the bead
const TAU = Math.PI * 2, { sin, cos, hypot, atan2, sqrt, max, min, abs } = Math;
const mix = (a, b, t) => a + (b - a) * t;

/** Reads a curve given as [[x, y], ...] with x going up. */
function read(table, x) {
  if (x <= table[0][0]) return table[0][1];
  for (let k = 1; k < table.length; k++) if (x <= table[k][0]) { const [a, b] = [table[k - 1], table[k]]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])); }
  return table.at(-1)[1];
}
/** The same curve without corners: [[x, y], ...] in steps, by Catmull and Rom. */
function smooth(points, steps) {
  const out = [];
  for (let k = 0; k < points.length - 1; k++) {
    const p = [points[max(0, k - 1)], points[k], points[k + 1], points[min(points.length - 1, k + 2)]];
    for (let s = 0; s < steps; s++) { const t = s / steps; out.push([0, 1].map(i => 0.5 * (2 * p[1][i] + (p[2][i] - p[0][i]) * t + (2 * p[0][i] - 5 * p[1][i] + 4 * p[2][i] - p[3][i]) * t * t + (3 * p[1][i] - p[0][i] - 3 * p[2][i] + p[3][i]) * t ** 3))); }
  }
  return [...out, points.at(-1)];
}

/** Where the words are in the picture of letters.js, as shares of it: [left, top, right, bottom]. */
export const PLACES = { logo: [0, 0, 1, 0.54], rays: [0, 0.56, 0.5, 0.71], splus: [0.5, 0.56, 1, 0.71], forged: [0, 0.71, 0.5, 0.86], japan: [0.5, 0.71, 1, 0.86], jwl: [0, 0.86, 0.25, 1], via: [0.25, 0.86, 0.5, 1] };

/** Collects triangles: places p, directions n, corners i, and for lettering its place in the picture uv. */
export class Skin {
  p = []; n = []; i = []; uv = [];
  /** A sheet of rows of points, all equally long. flip: the other side is the front. fix(normal, row, column): corrects a direction. */
  sheet(rows, { flip = false, fix, uv } = {}) {
    const from = this.p.length / 3, w = rows[0].length, n = new Float64Array(rows.length * w * 3), at = (r, c) => r * w + c, flat = rows.flat();
    const tri = (a, b, c) => {
      const [A, B, C] = [flat[a], flat[b], flat[c]], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], size = hypot(...x);
      if (size < 1e-7) return;
      for (const k of [a, b, c]) for (let j = 0; j < 3; j++) n[k * 3 + j] += x[j];
      this.i.push(from + a, from + b, from + c);
    };
    for (let r = 0; r + 1 < rows.length; r++) for (let c = 0; c + 1 < w; c++) {
      const [a, b, d, e] = [at(r, c), at(r, c + 1), at(r + 1, c), at(r + 1, c + 1)];
      if (flip) { tri(a, b, d); tri(b, e, d); } else { tri(a, d, b); tri(b, d, e); }
    }
    flat.forEach((q, k) => {
      let m = [n[k * 3], n[k * 3 + 1], n[k * 3 + 2]];
      if (fix) m = fix(m, Math.floor(k / w), k % w, q) || m;
      const size = hypot(...m) || 1;
      this.p.push(...q);
      this.n.push(m[0] / size, m[1] / size, m[2] / size);
      if (uv) this.uv.push(...uv(Math.floor(k / w), k % w));
    });
  }
  /** A ring: section [[radius, z], ...] turned around the axle, or around another line along z. */
  turn(section, seg, { x = 0, y = 0, flip = false, from = 0, to = TAU } = {}) {
    const rows = Array.from({ length: seg + 1 }, (_, k) => { const a = mix(from, to, k / seg), c = cos(a), s = sin(a); return section.map(([r, z]) => [x + r * c, y + r * s, z]); });
    const whole = to - from > 6.28;
    let first;
    this.sheet(rows, { flip, fix: whole ? (m, r, c) => { // the seam: the direction along the section, turned
      if (r === 0) { first ||= []; first[c] = null; }
      const a = mix(from, to, r / seg), radial = m[0] * cos(a) + m[1] * sin(a);
      return [radial * cos(a), radial * sin(a), m[2]];
    } : undefined });
  }
  /** A copy of another skin, turned around the axle and mirrored first if asked. */
  add(o, angle = 0, mirror = false) {
    const from = this.p.length / 3, c = cos(angle), s = sin(angle), k = mirror ? -1 : 1;
    for (const [a, b] of [[o.p, this.p], [o.n, this.n]]) for (let i = 0; i < a.length; i += 3) { const x = a[i], y = a[i + 1] * k; b.push(x * c - y * s, x * s + y * c, a[i + 2]); }
    for (let i = 0; i < o.i.length; i += 3) this.i.push(from + o.i[i], from + o.i[i + (mirror ? 2 : 1)], from + o.i[i + (mirror ? 1 : 2)]);
  }
}

// The section, measured in RAYS' drawing of an 18 x 11 wheel. Rim: [how far inside its edge, depth behind the edge].
const FLANGE = [[8.5, 11], [4.5, 10], [1.2, 6], [0, 2.8], [0.6, 1], [2.4, 0], [4.4, 1.3], [5.9, 4.7], [8.5, 6.7], [16, 6.7], [17.6, 5], [19, 4.8], [20.4, 6.6], [22, 11], [24, 15.2], [26.5, 17]];
const SHELF = [[26.5, 17], [27.6, 19], [28.2, 26], [28.8, 34], [30, 39.5], [32.5, 43], [36, 45.8], [39.2, 48.2], [41.2, 50.6], [41.9, 54], [41.4, 60], [38, 68], [31.3, 80], [26.4, 93], [25, 110]]; // between the spokes, inwards from the groove
const POCKET = [[0, 2.4], [0.8, 9], [1.7, 13], [4.5, 19], [8, 24.5], [13, 29.5], [19, 33], [27, 35.4], [42, 36]]; // how the hollow around the hub deepens from its edge
const DEEPENS = smooth(POCKET, 6), DEEPENS_V = smooth([[0, 2], [1, 4.5], [4, 8.5], [9, 12.5], [16, 15.8], [26, 17.6], [40, 18]], 6); // the second for the TE37V
const THICK = [[80, 44], [89, 42], [121, 31.6], [161, 24], [195, 26], [201, 30], [206, 36], [210, 28], [214, 24], [222, 19]]; // of a spoke, by radius in an 18-inch wheel
const HUMP = [4.9, 4.6, 4.6, 2, 0]; // the flatter faces bulge outwards halfway along the spoke
const SHOULDER = 51.4, GROOVE = 26.5; // how far inside the rim's edge a spoke bends down, and where it ends

/**
 * d and j: rim diameter and width in inches. et: offset, mm. lugs and pcd: number of holes and the circle they are on, mm. hole: across the drilling for a nut.
 * fine: 1 for a car seen from close up, less for fewer triangles. car: with nuts and a black cap over the axle, and without the outside that the tyre hides.
 * Returns { paint, lip, dark, steel: { p, n, i }, letters: { p, n, i, uv }, shape: from shapeOf(), R: radius of the edge, edge: its z, pad: z of the mounting face, back: how far in the wheel is open for the brake, mm }.
 */
export function te37({ d, j, et, lugs = 5, pcd = 114.3, hole = lugs === 4 ? 29 : 32, fine = 1, car = true }) {
  const shape = shapeOf(d, j, et), deep = !!shape.rim, R = d * 12.7 + LIP, edge = j * 12.7 + OUT, z = depth => edge - depth, seg = n => max(6, Math.round(n * fine));
  const paint = new Skin(), lip = new Skin(), dark = new Skin(), steel = new Skin(), letters = new Skin();
  const drill = hole / 2, bore = lugs === 4 || pcd < 101 ? 32.5 : lugs > 5 ? 53 : pcd > 121 ? 42 : 36.5;
  const P = max(d < 17 ? 75 : 78, pcd / 2 + drill + 4.5); // radius of the hollow around the hub
  const floor = edge - et - shape.hub, hollow = deep ? 18 : min(d < 17 ? 25 : 36, max(12, floor - 4)), rimAt = floor - hollow; // depths: of the floor, and of the hollow's edge
  const r1 = R - (deep ? 40 : SHOULDER), r2 = R - (deep ? 36 : GROOVE), top = deep ? shape.sunk : 1.5; // where the spoke's face ends, where the spoke meets the rim, and how deep it lies there
  const bulge = deep ? 0 : max(0, min(HUMP[shape.face - 1] * min(1, (r1 - P) / 110), 1 + (rimAt - top) * 0.36)); // never past the edge of the rim
  /** Depth of the front of the disc at a radius. */
  const front = r => {
    if (r > r1) return deep ? top : top + read([[0, 0], [2.5, 0.35], [6.4, 1.9], [13.4, 7.2], [18.9, 12.5], [21.5, 14.3], [24.9, 15.4], [40, 15.4]], r - r1);
    const t = (r1 - r) / (r1 - P);
    return top + (rimAt - top) * t ** 1.45 - bulge * 4 * t * (1 - t);
  };
  const pad = edge - et, thick = r => min(read(THICK, r * mix(1, 246 / R, min(1, max(0, (r - P) / (r1 - P))))) * (deep ? 0.8 : 1), pad - front(r) - 1);

  // One half of a spoke with its share of the ring around the hub. From the middle between two spokes: along the hub, around the inner corner, out along the spoke, around the outer corner.
  const ring = P + 7, wide = r => mix(26, 20.5 + (18 - min(d, 18)) * 0.3 + max(0, d - 18) * 0.6, (r - 90) / (r1 - 90)) * (deep ? 0.95 : 1), slope = (wide(r1) - wide(90)) / (r1 - 90), lean = 1 / hypot(1, slope);
  const inner = (() => { // the corner's circle touches the ring and the side of the spoke
    let q = min(26, ring * 0.27), x = 0, y = 0;
    for (let k = 0; k < 60; k++) { y = wide(x || ring) + q / lean; x = sqrt(max(1, (ring + q) ** 2 - y * y)); if (atan2(y, x) > TAU / 12 - 0.03) q -= 0.6; }
    return { q, x, y };
  })();
  const outer = (() => { const q = deep ? 7 : 13, at = r2 - q; let x = at, y = 0; for (let k = 0; k < 30; k++) { y = wide(x) + q / lean; x = sqrt(at * at - y * y); } return { q, x, y }; })();
  const rows = [], put = (x, y, nx, ny, sx, sy) => rows.push({ x, y, nx, ny, sx, sy }); // the outline, the way out of the metal there, and the point of the middle line it is joined to
  const a0 = TAU / 12, a1 = atan2(inner.y, inner.x), n1 = seg(3), n2 = seg(9), n3 = seg(12), n4 = seg(6), along = P + 1.6;
  for (let k = 0; k < n1; k++) { const a = mix(a0, a1, k / n1); put(ring * cos(a), ring * sin(a), cos(a), sin(a), along * cos(a), along * sin(a)); }
  const side = atan2(-lean, slope * lean), turn = a1 - Math.PI; // from the ring to the spoke's side, seen from the corner's middle
  for (let k = 0; k <= n2; k++) { const t = k / n2, a = mix(turn, side, t), b = mix(a1, 0, t); put(inner.x + inner.q * cos(a), inner.y + inner.q * sin(a), -cos(a), -sin(a), along * cos(b), along * sin(b)); }
  const xa = rows.at(-1).x, xb = outer.x + outer.q * cos(side);
  for (let k = 1; k <= n3; k++) { const t = k / n3, x = mix(xa, xb, t); put(x, wide(x), -slope * lean, lean, mix(along, xb, t ** 0.9), 0); }
  const end = atan2(outer.y, outer.x);
  for (let k = 1; k <= n4; k++) { const t = k / n4, a = mix(side, end, t); put(outer.x + outer.q * cos(a), outer.y + outer.q * sin(a), -cos(a), -sin(a), mix(xb, r2, t), 0); }

  const half = new Skin(), across = fine > 0.6 ? 4 : 2, soft = deep ? 3 : 2.4, curve = fine > 0.6 ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1];
  const face = rows.map(o => {
    const out = [], ex = o.x - o.nx * soft, ey = o.y - o.ny * soft, r = hypot(o.x, o.y);
    for (let k = 0; k < across; k++) { const t = k / across, x = mix(o.sx, ex, t), y = mix(o.sy, ey, t); out.push([x, y, z(front(hypot(x, y)))]); }
    const d0 = front(hypot(ex, ey)), d1 = front(r) + thick(r), draft = 0.035;
    for (const t of curve) { const a = t * Math.PI / 2 * 0.98, w = soft * sin(a); out.push([ex + o.nx * w, ey + o.ny * w, z(d0 + soft * (1 - cos(a)))]); }
    for (const t of [0.5, 1]) { const depth = mix(d0 + soft, d1 - 4, t), w = soft + (depth - d0) * draft; out.push([ex + o.nx * w, ey + o.ny * w, z(depth)]); }
    const w = soft + (d1 - d0) * draft;
    out.push([ex + o.nx * (w - 1.2), ey + o.ny * (w - 1.2), z(d1 - 1.2)], [ex + o.nx * (w - 4), ey + o.ny * (w - 4), z(d1)], [o.sx, o.sy, z(front(hypot(o.sx, o.sy)) + thick(hypot(o.sx, o.sy)))]);
    return out;
  });
  half.sheet(face, { fix(m, r, c, [x, y]) { // both halves meet without a crease
    if (r === 0) { const a = TAU / 12, t = -m[0] * sin(a) + m[1] * cos(a); return [m[0] + t * sin(a), m[1] - t * cos(a), m[2]]; }
    if (c === 0) { const a = atan2(y, x), t = -m[0] * sin(a) + m[1] * cos(a); return [m[0] + t * sin(a), m[1] - t * cos(a), m[2]]; }
  } });
  for (let k = 0; k < 6; k++) { paint.add(half, k * TAU / 6); paint.add(half, k * TAU / 6, true); }

  // The hollow around the hub, with the drillings for the nuts.
  const pocket = r => (r >= P ? front(P + 1.6) + 2.4 * (1 - (r - P) / 1.6) ** 2 : rimAt + (deep ? read(DEEPENS_V, P - r) : read(DEEPENS, P - r) * mix(hollow / 36, 1, r > P - 1 ? 1 - (P - r) : 0)));
  const falls = r => (pocket(r + 0.6) - pocket(r - 0.6)) / 1.2, sector = TAU / lugs, half2 = sector / 2, mouth = drill + 0.8, r3 = pcd / 2 + mouth + 0.4, r4 = max(bore + 2, pcd / 2 - mouth - 0.8), wall = [1.6, 0.8, 0.2, -0.3, -0.8, -1.4, -2.2, -3.2, r3 - P].filter(v => v >= r3 - P);
  const down = (x, y) => { const r = hypot(x, y), s = falls(r); return [s * x / r, s * y / r, 1]; };
  paint.turn(wall.map(v => [P + v, z(pocket(P + v))]), seg(72));
  paint.turn([r4, (r4 + bore + 1.5) / 2, bore + 1.5].map(r => [r, z(pocket(r))]), seg(48));
  const web = new Skin(), cx = pcd / 2, corners = [atan2(r3 * sin(half2), r3 * cos(half2) - cx), atan2(r4 * sin(half2), r4 * cos(half2) - cx)], count = seg(36), angles = [];
  for (let k = 0; k < count; k++) angles.push(k / count * Math.PI);
  for (const c of corners) { let k = angles.reduce((b, a, i) => (abs(a - c) < abs(angles[b] - c) ? i : b), 0); if (k === 0) k = 1; angles[k] = c; } // the sheet has the corners of its share
  angles.push(Math.PI);
  const reach = a => { // from the hole's middle to the edge of its share of the hollow
    const c = cos(a), s = sin(a), to = r => { const b = cx * c, q = b * b - cx * cx + r * r; return q < 0 ? Infinity : -b + (r === r3 ? sqrt(q) : -sqrt(q)); };
    const across2 = s * cos(half2) - c * sin(half2), line = across2 > 1e-9 ? cx * sin(half2) / across2 : Infinity, inside = to(r4);
    return min(to(r3), line, inside > 0 ? inside : Infinity);
  };
  const steps = fine > 0.6 ? [0, 0.1, 0.22, 0.35, 0.5, 0.65, 0.82, 1] : [0, 0.3, 0.63, 1];
  const cut = angles.map(a => { const far = reach(a); return steps.map(t => { const w = mix(mouth, max(far, mouth + 0.05), t), x = cx + w * cos(a), y = w * sin(a); return [x, y, z(pocket(hypot(x, y)))]; }); });
  web.sheet(cut, { flip: true, fix: (m, r, c, [x, y]) => down(x, y) });
  const seat = min(floor + shape.hub - 7, max(floor + 7, floor + shape.hub * 0.45)), tube = angles.map(a => { const x = cx + mouth * cos(a), y = mouth * sin(a), from = pocket(hypot(x, y)); return [[x, y, z(from)], [cx + drill * cos(a), drill * sin(a), z(from + 0.9)], [cx + drill * cos(a), drill * sin(a), z(max(seat, from + 1))]]; });
  web.sheet(tube);
  for (let k = 0; k < lugs; k++) for (const mirror of [false, true]) paint.add(web, -TAU / 4 + k * sector, mirror);
  const sit = seat;
  paint.turn([[bore + 1.5, z(pocket(bore + 1.5))], [bore, z(floor + 1.5)], [bore, z(floor + 7)], [bore - 2.5, z(floor + 8)], [bore - 2.5, z(car ? min(pad - 2, floor + 26) : pad)]], seg(48));
  for (let k = 0; k < lugs; k++) {
    const a = -TAU / 4 + k * sector, x = cx * cos(a), y = cx * sin(a), h = z(sit);
    paint.turn([[drill, h], [10, h], [7.2, h - 4]], seg(18), { x, y });
    if (car) { // a nut with a hexagon and a rounded end
      steel.turn([[10.6, h], [10.6, h + 13], [9.4, h + 14.5]], 6, { x, y, flip: true, from: a, to: a + TAU });
      steel.turn([[9.4, h + 14.5], [8.6, h + 18], [5.5, h + 20.5], [0.01, h + 21.5]], seg(12), { x, y, flip: true });
    } else dark.turn([[7.2, h - 4], [7.2, z(pad)]], seg(14), { x, y });
  }
  if (car) { const h = z(max(floor + 8, pad - 14)); dark.turn([[bore - 0.5, h - 9], [bore - 5, h - 8], [bore - 6, h], [bore - 8, h + 1.8], [bore - 13, h + 2], [bore - 14, h + 0.6], [0.01, h + 0.6]], seg(28), { flip: true }); }
  // What is seen of the hub's back through the spokes: down to the mounting face.
  paint.turn([[P + 1, z(front(P) + thick(P) - 3)], [P, z(front(P) + thick(P) + 6)], [P, z(pad - 1)], [P - 1, z(pad)], ...(car ? [] : [[bore, z(pad)]])], seg(48), { flip: true });

  // The rim: its edge and the groove in front of the spokes, then the inside down to the back.
  const total = 2 * edge, back = total - 9, inside = R - 25, seat2 = car ? FLANGE.slice(1) : FLANGE, to = ([i, depth]) => [R - i, z(depth)];
  if (deep) {
    const s = shape.sunk;
    lip.turn(smooth([...seat2.slice(0, -8), [12, 8.6], [15, 13], [17.5, 17], [20, 19.5], [21.5, 24], [22.5, max(28, s - 14)], [25, s - 8], [31, s - 3.5], [36, s - 1.2], [37.5, s + 0.8]], fine > 0.6 ? 3 : 2).map(to), seg(96));
    paint.turn(smooth([[37.5, s + 0.8], [40, s + 5], [41.5, s + 14], [40.5, s + 26], [36, s + 34], [27, s + 44], [25, back - 14], [25, back - 4], [22, back], [16, back + 2.5], [6, back + 2.6]].filter(([, y], k, l) => k === 0 || y > l[k - 1][1] || k > 7), 2).map(to), seg(72));
  } else {
    paint.turn(smooth(seat2, fine > 0.6 ? 3 : 2).map(to), seg(96));
    paint.turn(smooth([...SHELF.filter(([, y]) => y < back - 24), [25, back - 14], [25, back - 4], [22, back], [16, back + 2.5], [6, back + 2.6]], 2).map(to), seg(72));
  }
  if (!car) paint.turn(smooth([[8.5, 11], [14.5, 11.4], [18, 14.7], [19, 21], [19, 34], [21, 37.5], [36, 46], [37.3, 53], [37.3, 62], [34, 70], [26.6, 82], [23.3, 94], [22.6, 110], [22.6, total - 38], [19, total - 30], [19, total - 16], [15, total - 11], [8.5, total - 11], [4.5, total - 10], [1.2, total - 6], [0, total - 2.8], [2.4, total], [6, back + 2.6]], 3).map(to), seg(96), { flip: true });

  // The valve, in the shelf at the bottom.
  const vr = R - (deep ? 22 : 33), vd = deep ? min(shape.sunk - 12, 32) : 25, axis = deep ? [0, 0.97, 0.24] : [0, 0.66, 0.75];
  {
    const [, up, fore] = axis, rod = [[7.5, -3], [7.5, 2], [6, 4], [5.2, 14], [5.4, 14.2], [5.4, 24], [4.2, 25.6], [0.01, 25.7]];
    dark.sheet(Array.from({ length: seg(12) + 1 }, (_, k) => { const a = k / seg(12) * TAU; return rod.map(([r, h]) => { const x = r * cos(a), w = r * sin(a); return [x, -vr + h * up - w * fore, z(vd) + h * fore + w * up]; }); }), { flip: false });
  }

  // Lettering lies a hair above the paint.
  const at = (place, t, up) => { const [l, o, r, u] = PLACES[place]; return [mix(l, r, t), 1 - mix(u, o, up)]; };
  if (!deep) {
    const strip = (place, turnedTo, length, high, { inside: base = 12.3, depth = 6.7, inwards = false } = {}) => { // along the rim's edge. inside: how far in the middle of the letters is. inwards: their tops point to the axle
      const n = 8, r = R - base, w = length / r, dir = inwards ? 1 : -1;
      letters.sheet(Array.from({ length: n + 1 }, (_, k) => { const a = turnedTo + dir * (k / n - 0.5) * w; return [0, 1].map(up => { const q = r + (inwards ? -1 : 1) * (up - 0.5) * high; return [q * cos(a), q * sin(a), z(depth) + 0.3]; }); }), { flip: false, uv: (k, up) => at(place, k / n, up) });
    };
    strip('rays', TAU * 0.419, 74, 11);
    strip('splus', TAU * 0.581, 66, 10.5);
    strip('forged', TAU * 0.081, 60, 9.5);
    strip('japan', TAU * 0.925, 90, 10, { inwards: true });
    for (const [place, side] of [['jwl', -1], ['via', 1]]) { // on the shelf beside the valve
      const r = R - 36.5, a = -TAU / 4 + side * 27 / r, w = 19 / r;
      letters.sheet([0, 0.5, 1].map(t => [0, 1].map(up => { const q = r - (up - 0.5) * 10, b = a + (t - 0.5) * w; return [q * cos(b), q * sin(b), z(read(SHELF, 36.5 + (up - 0.5) * 10)) + 1.2]; })), { uv: (k, up) => at(place, k / 2, up) });
    }
    const long = min(98, (r1 - ring) * 1.06), high = long * 0.27, mid = mix(ring, r1, 0.5), n = 10;
    letters.sheet(Array.from({ length: n + 1 }, (_, k) => { const x = mid + (k / n - 0.5) * long; return [0, 1].map(up => [x, (up - 0.5) * high - 0.5, z(front(x)) + 0.35]); }), { uv: (k, up) => at('logo', k / n, up) });
  }
  return { paint, lip, dark, steel, letters, shape, R, edge, pad: et, P };
}
