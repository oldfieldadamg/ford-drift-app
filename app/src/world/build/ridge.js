// The look of Timber Ridge, the wooded and snowy east of the off-road park: forest floor, creek bed and snow, logs and roots across the trails, fallen trees, stumps, the trailhead and the Snow Lab. What they are made of and how big: physics/east.js.
import { loose } from './capture.js';
import { alongOf, barsOn, FIELD, LANES, SQUEEZE } from '../../physics/east.js';
import { ROCKIES_FROM } from '../../physics/rockies.js';
import { chance, noise } from '../../physics/rock-trail.js';
import { clamp } from '../../physics/util.js';
import { board } from './proving-ground.js';

const METRE = 10.17, UP = 0.3; // UP: as high above the measured ground as measured.js draws it
export const FROM = 1262; // m: here the east begins
const SOFT = [0.75, 0.775, 0.815], PACKED = [0.71, 0.74, 0.785], ICE = [0.56, 0.66, 0.74], TREAD = [0.63, 0.645, 0.665], NEEDLES = [0.29, 0.22, 0.15], MOSS = [0.24, 0.33, 0.13], DORMANT = [0.39, 0.345, 0.235], LOAM = [0.35, 0.265, 0.185], WET = [0.2, 0.185, 0.165], COBBLE = [0.37, 0.36, 0.34], RUT = [0.24, 0.175, 0.12];
export const BARK = [0.36, 0.27, 0.2], GREY = [0.47, 0.44, 0.4], CUT = [0.72, 0.56, 0.37];
const ORANGE = [0.95, 0.42, 0.08], WOOD = [0.4, 0.28, 0.17];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), times = (c, k) => c.map(v => v * k), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/** Colour of the ground without its rock, trail and snow. */
export const floorOf = (x, z, wood) => mix(mix([0.31, 0.37, 0.17], [0.44, 0.43, 0.24], clamp(0.4 + 0.5 * noise(x / 20, z / 20, 61), 0, 1)), mix(NEEDLES, MOSS, clamp(0.35 + 0.7 * noise(x / 5, z / 5, 62) + 0.4 * noise(x / 1.4, z / 1.4, 63), 0, 1)), 0.9 * ease(wood * 1.6 - 0.2));
/** The ground on and beside a trail of the east. on: from lies() of park.js. way: 0 to 1, how much it is road. */
export function trailOf(colour, p, on, way) {
  const wheel = Math.exp(-(((Math.abs(p.y) - 0.86) / 0.36) ** 2));
  let c = mix(colour, times(LOAM, (1 - 0.16 * wheel) * (1 + 0.12 * noise(p.s / 2, p.y, 64))), way);
  if (on?.bed) c = mix(c, mix(WET, COBBLE, clamp(0.45 + 0.6 * noise(p.s / 0.9, p.y / 0.7, 65) + 0.3 * noise(p.s / 4, p.y / 3, 66), 0, 1)), on.bed * ease((4.6 - p.d) / 1.6));
  if (on?.rutted) c = mix(c, RUT, on.rutted * 0.8);
  return c;
}
/** Snow over it. */
export function whiten(colour, park, x, z, p, on) {
  const snow = park.snow(x, z, p, on);
  if (!snow) return colour;
  colour = mix(colour, DORMANT, 0.65);
  const { soil, deep } = snow, lies = soil === 'ice' ? 1 : ease((deep - 0.035 + 0.05 * noise(x / 1.6, z / 1.6, 67) + 0.04 * noise(x / 5, z / 5, 68)) / 0.07 + (soil === 'packed' ? 0.5 : 0));
  const wheel = p.trail && soil === 'packed' ? Math.exp(-(((Math.abs(p.y) - 0.86) / 0.42) ** 2)) : 0, shade = 1 + 0.02 * noise(x / 9, z / 9, 69);
  const own = soil === 'ice' ? mix(ICE, PACKED, clamp(0.25 + 0.5 * noise(x / 2.2, z / 2.2, 70), 0, 0.7)) : mix(soil === 'packed' ? mix(PACKED, TREAD, wheel * 0.75) : mix(PACKED, SOFT, ease(deep / 0.15)), [0.6, 0.56, 0.5], soil === 'packed' ? 0.16 * clamp(noise(x / 1.1, z / 1.1, 71), 0, 1) : 0);
  return mix(colour, times(own, shade), lies);
}

/** A round stick through these points, metres. r: at both ends. cap: colour of its cut ends. */
export function tube(mesh, pts, r0, r1, colour, { sides = 8, cap, m = 9, top } = {}) {
  const rings = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1, u = t.map(v => v / l), flat = Math.hypot(u[0], u[2]) || 1, side = [-u[2] / flat, 0, u[0] / flat], up = [side[1] * u[2] - side[2] * u[1], side[2] * u[0] - side[0] * u[2], side[0] * u[1] - side[1] * u[0]], sign = up[1] < 0 ? -1 : 1, r = r0 + (r1 - r0) * i / (pts.length - 1);
    return Array.from({ length: sides }, (_, k) => { const w = k / sides * 6.28319, n = side.map((v, q) => v * Math.cos(w) + sign * up[q] * Math.sin(w)); return { p: p.map((v, q) => (v + n[q] * r) * METRE), n, c: top && n[1] > 0.45 ? top : times(colour, 0.9 + 0.2 * chance(k * 7 + i, 91)) }; });
  });
  const put = v => mesh.v(v.p, v.n, v.c, m);
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < sides; k++) { const q = (k + 1) % sides, [a, b, c, d] = [rings[i][k], rings[i][q], rings[i + 1][q], rings[i + 1][k]]; put(a); put(b); put(c); put(a); put(c); put(d); }
  if (cap) for (const [i, e] of [[0, 1], [rings.length - 1, pts.length - 2]]) { const n = [0, 1, 2].map(q => pts[i][q] - pts[e][q]), l = Math.hypot(...n), out = n.map(v => v / l), mid = pts[i].map(v => v * METRE); for (let k = 0; k < sides; k++) for (const v of [mid, rings[i][k].p, rings[i][(k + 1) % sides].p]) mesh.v(v, out, cap, m); }
}

/** X: as in park.js. far(x, z): metres to the next trail. put: plants a tree. */
export function buildRidge(X, { boards, far, trunk }) {
  const { T, flat, rnd } = X, { park } = T, drawn = (x, z) => T.survey.drawn(x * METRE, z * METRE) / METRE + UP / METRE, place = (id, s, y) => { const [a, b, way] = park.placeAt(id, s, y); return [a / METRE, b / METRE, way]; };
  for (const id of ['wagon', 'creek', 'snowline', 'down']) for (const l of barsOn(id)) { // logs and roots of the trails: they lie as physics/east.js says
    const n = l.root ? 7 : 5, white = park.grows('snow', ...place(id, l.s, 0)) > 0.3;
    const pts = Array.from({ length: n }, (_, k) => { const y = l.mid + l.long * (k / (n - 1) - 0.5), [x, z] = place(id, alongOf(l, y), y), end = l.root ? Math.min(k, n - 1 - k) : 9; return [x, drawn(x, z) + l.r - l.sunk - (end === 0 ? l.r * 1.4 : 0), z]; });
    if (l.root) tube(flat, pts, l.r * 0.9, l.r * 0.65, mix(BARK, GREY, 0.3 * chance(Math.round(l.s * 10), 5)), { sides: 6 });
    else { // a log does not bend: straight through its height where the wheels cross it, its ends in the banks or in the air
      const h = [-1, 1].map(y => drawn(...place(id, alongOf(l, y), y).slice(0, 2)) + l.r - l.sunk); pts.forEach((p, k) => { const y = l.mid + l.long * (k / (n - 1) - 0.5); p[1] = h[0] + (h[1] - h[0]) * (y + 1) / 2; });
      tube(flat, pts, l.r, l.r * 0.92, mix(BARK, GREY, chance(Math.round(l.s * 10), 6) * 0.8), { sides: 10, cap: CUT, top: white ? SOFT : undefined });
    }
  }
  for (const { trail, s, room, r } of SQUEEZE) for (const side of [-1, 1]) trunk(...place(trail, s + side * 0.4, side * (room / 2 + r)), r);

  const woods = (x, z) => x > FROM && x < ROCKIES_FROM && park.grows('trees', x, z) > 0.4, spots = (n, tries, wanted, then) => { for (let k = 0, placed = 0; placed < n && k < tries; k++) { const x = FROM + rnd() * (ROCKIES_FROM - FROM), z = rnd() * T.wh / METRE; if (!wanted(x, z)) continue; placed++; then(x, z); } };
  spots(260, 30000, (x, z) => { const d = far(x, z); return woods(x, z) && d > 2.5 && d < 45; }, (x, z) => { // fallen trees between the others
    const long = 4 + rnd() * 9, r = 0.16 + rnd() * 0.24, a = rnd() * 6.283, ends = [-1, -0.4, 0.2, 1].map(k => [x + Math.cos(a) * long / 2 * k, z + Math.sin(a) * long / 2 * k]);
    if (ends.some(([u, v]) => far(u, v) < 1.6 || park.depth(u, v) > 0)) return;
    const h = ends.map(([u, v]) => drawn(u, v)), line = k => Math.max(h[0] + (h[3] - h[0]) * k, h[1] * 0.5 + h[2] * 0.5 - 0.1), deep = park.grows('snow', x, z);
    tube(X.small, ends.map(([u, v], i) => [u, Math.max(h[i] - 0.1, line(i / 3) - 0.3) + r * 0.6, v]), r, r * 0.6, rnd() < 0.5 ? BARK : GREY, { sides: 7, cap: CUT, top: deep > 0.25 ? SOFT : rnd() < 0.6 ? MOSS : undefined });
  });
  spots(150, 30000, (x, z) => { const d = far(x, z); return woods(x, z) && d > 1.2 && d < 30 && park.depth(x, z) === 0; }, (x, z) => { const r = 0.2 + rnd() * 0.35, h = drawn(x, z), tall = 0.4 + rnd() * 0.6; tube(X.small, [[x, h - 0.4, z], [x + 0.02, h + tall, z]], r * 1.15, r, BARK, { sides: 8 }); disc(X.small, x + 0.02, h + tall, z, r, park.grows('snow', x, z) > 0.2 ? SOFT : CUT); }); // stumps
  const creek = park.trails.find(t => t.id === 'creek');
  for (let k = 0; k < 900; k++) { // stones along the creek, from fists to boulders, beside the way of the wheels
    const s = rnd() * (creek.length - 2), y = (rnd() < 0.5 ? -1 : 1) * (2.3 + rnd() * rnd() * 4.5), [x, z] = place('creek', s, y), r = 0.09 + rnd() ** 3 * 0.8;
    if (r > 0.3 && Math.abs(y) < 3) continue;
    if (r < 0.2) { // four triangles do for a fist
      const w = r * METRE, h = drawn(x, z) * METRE, turn = rnd() * 6.283, c = times([0.31, 0.3, 0.285], 0.7 + rnd() * 0.5), ring = [0, 1, 2, 3].map(q => { const a = turn + q * 1.571, l = w * (0.9 + rnd() * 0.7); return [x * METRE + Math.cos(a) * l, h - w * 0.3, z * METRE + Math.sin(a) * l]; }), top = [x * METRE + (rnd() - 0.5) * w, h + w * 0.45, z * METRE + (rnd() - 0.5) * w];
      for (let q = 0; q < 4; q++) X.small.tri(ring[(q + 1) % 4], ring[q], top, times(c, 0.9 + 0.2 * (q % 2)), 9);
      continue;
    }
    X.small.blob(x * METRE, (drawn(x, z) + r * 0.15) * METRE, z * METRE, r * 1.25 * METRE, r * 0.75 * METRE, r * METRE, r > 0.25 ? 7 : 5, mix([0.43, 0.42, 0.4], [0.27, 0.27, 0.27], rnd()), 9, rnd);
  }
  trailhead(X, boards, drawn, place);
  snowLab(X, boards, drawn);
}
function disc(mesh, x, y, z, r, colour) { for (let k = 0; k < 8; k++) { const a = k * 0.7854, b = a + 0.7854; for (const p of [[x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r]]) mesh.v(p.map(v => v * METRE), [0, 1, 0], colour, 9); } }

/** Walls of logs, a roof and a chimney. x, z: its middle, metres. snow: how deep it lies on the roof. */
function cabin({ flat, rec }, x, z, way, floor, snow = 0) {
  const c = Math.cos(way), s = Math.sin(way), at = (a, y, b) => [(x + a * c - b * s) * METRE, (floor + y) * METRE, (z + a * s + b * c) * METRE], long = 3.4, wide = 2.6, tall = 2.4, ridge = 1.9, R = 0.13;
  const m = (a, y, b) => at(a, y, b).map(v => v / METRE);
  for (let k = 0; k * 2 * R < tall; k++) { const y = R + k * 2 * R; for (const e of [-1, 1]) { tube(flat, [m(-long - 0.25, y, e * wide), m(long + 0.25, y, e * wide)], R, R, times(BARK, 1.25), { sides: 6, cap: CUT }); tube(flat, [m(e * long, y + R, -wide - 0.25), m(e * long, y + R, wide + 0.25)], R, R, times(BARK, 1.2), { sides: 6, cap: CUT }); } }
  for (const e of [-1, 1]) { flat.tri(at(e * long, tall, -wide), at(e * long, tall, wide), at(e * long, tall + ridge, 0), times(BARK, 1.1), 0, [e * c, 0, e * s]); flat.tri(at(e * long, tall, wide), at(e * long, tall, -wide), at(e * long, tall + ridge, 0), times(BARK, 1.1), 0, [e * c, 0, e * s]); }
  for (const [up, colour, over] of [[0, [0.3, 0.2, 0.14], 0.55], ...(snow ? [[snow, SOFT, 0.5]] : [])]) for (const e of [-1, 1]) { // the roof, and the snow on it
    const p = (a, b, h) => at(a, tall + ridge * (1 - Math.abs(b) / wide) + up * h + 0.12, e * Math.abs(b)), A = long + over, B = wide + over, n = [-s * e * 0.55, 0.83, c * e * 0.55];
    flat.quad(p(-A, B, 1), p(A, B, 1), p(A, 0, 1), p(-A, 0, 1), colour, up ? 9 : 0, n);
    flat.quad(p(-A, B, up ? 0 : -0.3), p(A, B, up ? 0 : -0.3), p(A, B, 1), p(-A, B, 1), colour, up ? 9 : 0, [-s * e, 0, c * e]);
    for (const q of [-A, A]) flat.quad(p(q, B, 0), p(q, 0, 0), p(q, 0, 1), p(q, B, 1), colour, 0, [Math.sign(q) * c, 0, Math.sign(q) * s]);
  }
  const door = [[-0.45, 0.45, 0.1, 2, [0.24, 0.13, 0.08]], [1.3, 2.3, 1, 1.8, [0.95, 0.75, 0.42]], [-2.3, -1.3, 1, 1.8, [0.95, 0.75, 0.42]]];
  for (const [a, b, lo, hi, colour] of door) for (const e of [1, -1]) flat.quad(at(a, lo, e * (wide + 0.15)), at(b, lo, e * (wide + 0.15)), at(b, hi, e * (wide + 0.15)), at(a, hi, e * (wide + 0.15)), colour, 6, [-s * e, 0, c * e]);
  const [px, py, pz] = at(1.8, tall + 0.6, 0.9); flat.box(px, py + 9, pz, 6, 22, 6, [0.42, 0.4, 0.38], 9, -way);
  rec.b.push([x * METRE, z * METRE, long * METRE, wide * METRE, -way]);
}

/** Where the Timber Road ends: a map board, a cabin, picnic tables and parked trucks. */
function trailhead(X, boards, drawn, place) {
  const { flat, T } = X, [x, z, way] = place('timber', 374, -11), c = Math.cos(way), s = Math.sin(way);
  cabin(X, x, z, way, drawn(x, z) - 0.05);
  boards.push(board(X, ...place('timber', 340, 5.6).map((v, i) => (i < 2 ? v * METRE : v)), ['TIMBER RIDGE', 'WAGON ROAD, CREEK AND SNOW'], 1));
  for (const [a, b] of [[-9, 3], [-13, 1]]) { const px = x + a * c - b * s, pz = z + a * s + b * c, h = drawn(px, pz); loose(X, 'table', -way, () => { flat.box(px * METRE, (h + 0.75) * METRE, pz * METRE, 18, 0.8, 8, WOOD, 0, -way); for (const e of [-1, 1]) flat.box((px - s * e * 0.75) * METRE, (h + 0.45) * METRE, (pz + c * e * 0.75) * METRE, 18, 0.7, 2.6, WOOD, 0, -way); for (const e of [-0.6, 0.6]) flat.box((px + c * e) * METRE, (h + 0.37) * METRE, (pz + s * e) * METRE, 1.2, 7.4, 14, times(WOOD, 0.8), 0, -way); }, { own: true }); }
  X.guests = [['f150_raptor_r', 352, -8.5, 0.5, [0.35, 0.4, 0.3]], ['ford_bronco_4dr_2022', 346, -8.8, 0.35, [0.7, 0.72, 0.74]]].map(([id, along, y, turn, colour]) => { const [a, b, w] = place('timber', along, y); return { id, x: a * METRE, y: b * METRE, a: w + 1.57 + turn, colour, steer: 0.2 }; });
}

/** Six lanes of snow: a board at both ends, orange stakes along them, and striped rods that show how deep it is. */
function snowLab(X, boards, drawn) {
  const { flat, T } = X, [x0, z0, x1, z1] = FIELD, put = (x, z, way, text, size) => boards.push(board(X, x * METRE, z * METRE, way, text, size));
  for (const { name, sign, x, z, long, wide, deep } of LANES) {
    for (const [end, way] of [[x - 1, 0], [x + long + 1, Math.PI]]) put(end, z - wide / 2 - 0.9, way, [name.toUpperCase(), sign], 0.55);
    for (const side of [-1, 1]) for (let k = 0; k <= long; k += 7) { const a = x + k, b = z + side * (wide / 2 + 0.25), h = drawn(a, b); loose(X, 'stake', 0, () => { X.small.box(a * METRE, (h + 0.55) * METRE, b * METRE, 0.45, 13, 0.45, ORANGE, 0); X.small.box(a * METRE, (h + 1.12) * METRE, b * METRE, 0.5, 1.2, 0.5, [0.95, 0.95, 0.95], 0); }); }
    if (deep > 0.1) for (const k of [0.35, 0.65]) { const a = x + long * k, b = z + wide / 2 - 0.35, h = drawn(a, b); loose(X, 'stake', 0, () => { for (let q = 0; q < Math.ceil(deep / 0.1524) + 4; q++) X.small.box(a * METRE, (h - deep + (q + 0.5) * 0.1524) * METRE, b * METRE, 1.1, 1.55, 1.1, q % 2 ? [0.95, 0.95, 0.93] : [0.8, 0.16, 0.12], 0); }); }
  }
  put(x0 - 5, z0 + 26, 0, ['SNOW LAB', '6 KINDS OF SNOW, SIDE BY SIDE'], 0.8);
  cabin(X, x0 - 4, z0 + 1, -0.25, drawn(x0 - 4, z0 + 1) - 0.15, 0.45);
  X.guests.push({ id: 'ford_bronco_4dr_2022', x: (x0 - 1) * METRE, y: (z1 - 12) * METRE, a: -1.2, colour: [0.86, 0.42, 0.1], steer: 0 });
}
