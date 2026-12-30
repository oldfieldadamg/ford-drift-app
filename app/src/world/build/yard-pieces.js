// The Burn Yard's large pieces, in metres from measured sizes and photos (docs/burn-yard.md): shipping containers with every rib, the raised flatbed trailer, three old motorhomes, the bleachers, the forklift. Called by burnyard.js.
import { mulberry } from '../../physics/util.js';

export const M = 10.17;
const PLAIN = 0, LAMP = 2, FLAT = 6, METAL = 10, PICTURE = 5;
const tint = (c, k) => c.map(v => v * k);
const BLACK = [0.105, 0.108, 0.115], DARK = [0.05, 0.05, 0.055], STEEL = [0.4, 0.41, 0.42], ZINC = [0.6, 0.61, 0.62], WHITE = [0.86, 0.86, 0.84], RED = [0.66, 0.06, 0.05], RUBBER = [0.045, 0.045, 0.05], GLASS = [0.1, 0.12, 0.14];

/** A thing with a place of its own: u along it, v to its right, h up, all in metres. turn: from east to north. mesh: MeshB or a list with 12 numbers a corner. */
export function frame(mesh, x, z, y, turn) {
  const c = Math.cos(turn), s = Math.sin(turn), P = (u, v, h) => [x + (u * c + v * s) * M, y + h * M, z + (v * c - u * s) * M], N = (a, b, d) => [a * c + b * s, d, b * c - a * s];
  return {
    P, N, mesh, turn, x, z, y,
    /** Four corners [u, v, h], with a normal [u, v, h]. */
    face: (q, col, m = PLAIN, n) => mesh.quad(...q.map(p => P(...p)), col, m, n && N(...n)),
    /** From u0 to u1, v0 to v1, h0 to h1. */
    block: (u0, u1, v0, v1, h0, h1, col, m = PLAIN) => { const p = P((u0 + u1) / 2, (v0 + v1) / 2, (h0 + h1) / 2); mesh.box(p[0], p[1], p[2], Math.abs(u1 - u0) * M, Math.abs(h1 - h0) * M, Math.abs(v1 - v0) * M, col, m, turn); },
    /** A round bar between two points, thick: its diameter in metres. */
    bar(a, b, thick, col, m = METAL, seg = 5) {
      const A = P(...a), B = P(...b), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1, w = d.map(v => v / l), e = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      let p = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]]; const k = Math.hypot(...p); p = p.map(v => v / k); const q = [w[1] * p[2] - w[2] * p[1], w[2] * p[0] - w[0] * p[2], w[0] * p[1] - w[1] * p[0]], r = thick / 2 * M;
      const ring = Array.from({ length: seg }, (_, i) => { const t = i / seg * 6.28319; return p.map((v, j) => v * Math.cos(t) + q[j] * Math.sin(t)); }), at = (o, n) => [o[0] + n[0] * r, o[1] + n[1] * r, o[2] + n[2] * r];
      for (let i = 0; i < seg; i++) { const n = ring[i], o = ring[(i + 1) % seg]; mesh.v(at(A, n), n, col, m); mesh.v(at(A, o), o, col, m); mesh.v(at(B, o), o, col, m); mesh.v(at(A, n), n, col, m); mesh.v(at(B, o), o, col, m); mesh.v(at(B, n), n, col, m); }
    },
    /** A wheel whose axle lies across: r in metres, wide. side: the side its hub shows on, 1 right, -1 left. */
    wheel(u, v, h, r, wide, side, rim = ZINC, seg = 16) {
      const ring = (q, o) => Array.from({ length: seg }, (_, i) => { const t = i / seg * 6.28319; return [u + Math.cos(t) * q, v + o, h + Math.sin(t) * q]; }), radial = i => { const t = (i + 0.5) / seg * 6.28319; return [Math.cos(t), 0, Math.sin(t)]; };
      const band = (a, b, col, m, n) => { for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; mesh.quad(P(...a[i]), P(...a[j]), P(...b[j]), P(...b[i]), col, m, N(...n(i))); } }, half = wide / 2, out = side * half, face = () => [0, side, 0];
      band(ring(r, -half), ring(r, half), RUBBER, PLAIN, radial); band(ring(r, out), ring(r * 0.66, out + side * 0.01), tint(RUBBER, 1.4), PLAIN, face); band(ring(r, -out), ring(0.01, -out), RUBBER, PLAIN, () => [0, -side, 0]);
      band(ring(r * 0.66, out), ring(r * 0.6, out - side * 0.05), rim, METAL, face); band(ring(r * 0.6, out - side * 0.05), ring(r * 0.24, out - side * 0.1), tint(rim, 0.7), METAL, face); band(ring(r * 0.24, out - side * 0.1), ring(r * 0.2, out + side * 0.03), tint(rim, 0.8), METAL, radial); band(ring(r * 0.2, out + side * 0.03), ring(0.004, out + side * 0.03), tint(rim, 0.55), METAL, face);
    },
  };
}

const PITCH = 0.278, DEEP = 0.036, WAVE = [[0, 0], [0.072, 0], [0.14, 1], [0.21, 1], [PITCH, 0]]; // the side wall of a dry box container, ISO 1496: ribs 36 mm deep, 278 mm apart
/** A ribbed wall. at(a, out, h): a along the wall, out of it. holes: [a0, a1, h0, h1]. paint(a, h): gives [u, v] of a picture, then the wall goes into art. */
function ribbed(F, at, normal, from, to, h0, h1, col, { holes = [], art, paint, pitch = PITCH, deep = DEEP } = {}) {
  const long = to - from, n = Math.max(1, Math.round(long / pitch)), p = long / n, k = p / PITCH, slope = deep / (0.068 * k), l = Math.hypot(1, slope);
  for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) {
    const a = from + (i + WAVE[q][0] / PITCH) * p, b = from + (i + WAVE[q + 1][0] / PITCH) * p, oa = -WAVE[q][1] * deep, ob = -WAVE[q + 1][1] * deep, dir = Math.sign(ob - oa), N = normal(-dir * slope / l, 1 / l), mid = (a + b) / 2, cut = holes.filter(w => mid > w[0] && mid < w[1]), levels = [h0, ...cut.flatMap(w => [w[2], w[3]]).sort((x, y) => x - y), h1];
    for (let j = 0; j < levels.length; j += 2) { const y0 = levels[j], y1 = levels[j + 1]; if (y1 - y0 < 0.01) continue; const c = [at(a, oa, y0), at(b, ob, y0), at(b, ob, y1), at(a, oa, y1)];
      if (paint && art) { const w = c.map(e => F.P(...e)), uv = [paint(a, y0), paint(b, y0), paint(b, y1), paint(a, y1)], g = F.N(...N); for (const e of [0, 1, 2, 0, 2, 3]) art.push(...w[e], ...g, 1, 1, 1, ...uv[e], PICTURE); } else F.face(c, q === 2 ? tint(col, 0.82) : col, PLAIN, N); }
  }
}

/** A dry box container on the ground at (x, z), y: under its castings. opt: { art, near: MeshB for what is only seen from close by, paint: { left, right: (a, h) => uv }, holes: { left, right }, doors: 1 at the end toward +u, -1 the other, colour, rust: 0 to 1 }. left is -v. */
export function container(main, near, x, z, y, turn, feet, opt = {}) {
  const F = frame(main, x, z, y, turn), S = frame(near, x, z, y, turn), L = feet === 40 ? 12.192 : feet === 20 ? 6.058 : 2.991, W = 2.438, H = 2.591, a = L / 2, b = W / 2, col = opt.colour || BLACK, ends = tint(col, 0.9), { doors = 1 } = opt, rnd = mulberry(Math.round(x * 7 + z * 3 + feet));
  // the frame: corner posts, castings with their holes, rails
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    F.block(s * a, s * (a - 0.16), t * b, t * (b - 0.12), 0.118, H - 0.118, ends);
    for (const h of [0, H - 0.118]) { F.block(s * (a + 0.004), s * (a - 0.178), t * (b + 0.004), t * (b - 0.162), h, h + 0.118, tint(col, 0.72)); S.block(s * (a - 0.052), s * (a - 0.126), t * (b + 0.006), t * b, h + 0.027, h + 0.09, [0.015, 0.015, 0.015], FLAT); S.block(s * (a + 0.006), s * a, t * (b - 0.05), t * (b - 0.112), h + 0.027, h + 0.09, [0.015, 0.015, 0.015], FLAT); }
  }
  for (const t of [-1, 1]) { F.block(-a + 0.16, a - 0.16, t * (b - 0.004), t * (b - 0.06), 0.03, 0.19, tint(col, 0.8)); F.block(-a + 0.16, a - 0.16, t * b, t * (b - 0.06), H - 0.075, H - 0.012, ends);
    if (feet === 40) for (const s of [-1.03, 1.03]) S.block(s - 0.18, s + 0.18, t * (b + 0.002), t * (b - 0.01), 0.045, 0.16, [0.012, 0.012, 0.012], FLAT); } // pockets for a forklift
  // floor and roof: the roof is pressed into shallow ribs across
  F.face([[-a, -b, 0.15], [a, -b, 0.15], [a, b, 0.15], [-a, b, 0.15]], DARK, PLAIN, [0, 0, -1]);
  const roof = opt.roof || tint(col, 1.35), n = Math.round((L - 0.3) / 0.42); F.face([[-a + 0.02, b - 0.02, H - 0.03], [a - 0.02, b - 0.02, H - 0.03], [a - 0.02, -b + 0.02, H - 0.03], [-a + 0.02, -b + 0.02, H - 0.03]], roof, METAL, [0, 0, 1]);
  if (!opt.deck) for (let i = 0; i < n; i++) { const u = -a + 0.15 + (i + 0.5) * (L - 0.3) / n; S.face([[u - 0.1, b - 0.08, H - 0.012], [u + 0.1, b - 0.08, H - 0.012], [u + 0.1, -b + 0.08, H - 0.012], [u - 0.1, -b + 0.08, H - 0.012]], tint(roof, 0.92 + rnd() * 0.1), METAL, [0, 0, 1]); }
  // the sides
  for (const [side, t] of [['left', -1], ['right', 1]]) {
    const holes = opt.holes?.[side] || [], paint = opt.paint?.[side], at = (u, o, h) => [u, t * (b - 0.012 + o), h];
    ribbed(paint ? F : S, at, (e, o) => [e, t * o, 0], -a + 0.16, a - 0.16, 0.18, H - 0.07, col, { holes, art: opt.art, paint });
    if (!paint) { // the plain wall behind the ribs is what is seen from far away
      const cuts = [-a + 0.16, ...holes.flatMap(w => [w[0], w[1]]), a - 0.16]; for (let i = 0; i < cuts.length; i += 2) F.face([[cuts[i], t * (b - 0.055), 0.18], [cuts[i + 1], t * (b - 0.055), 0.18], [cuts[i + 1], t * (b - 0.055), H - 0.07], [cuts[i], t * (b - 0.055), H - 0.07]], tint(col, 0.88), PLAIN, [0, t, 0]);
      for (const w of holes) for (const [h0, h1] of [[0.18, w[2]], [w[3], H - 0.07]]) if (h1 - h0 > 0.05) F.face([[w[0], t * (b - 0.055), h0], [w[1], t * (b - 0.055), h0], [w[1], t * (b - 0.055), h1], [w[0], t * (b - 0.055), h1]], tint(col, 0.88), PLAIN, [0, t, 0]);
    }
  }
  // the closed end: ribs 45 mm deep; the doors: four locking bars with their cams, handles, hinges and seals
  const e = -doors; F.face([[e * (a - 0.06), -b + 0.1, 0.16], [e * (a - 0.06), b - 0.1, 0.16], [e * (a - 0.06), b - 0.1, H - 0.1], [e * (a - 0.06), -b + 0.1, H - 0.1]], tint(col, 0.86), PLAIN, [e, 0, 0]);
  ribbed(S, (v, o, h) => [e * (a - 0.012 + o), v, h], (g, o) => [e * o, g, 0], -b + 0.12, b - 0.12, 0.16, H - 0.1, col, { pitch: 0.25, deep: 0.045 }); F.block(e * a, e * (a - 0.06), -b + 0.1, b - 0.1, 0.03, 0.17, ends); F.block(e * a, e * (a - 0.06), -b + 0.1, b - 0.1, H - 0.11, H - 0.012, ends);
  const D = doors, d = a - 0.05; F.face([[D * d, -b + 0.1, 0.15], [D * d, b - 0.1, 0.15], [D * d, b - 0.1, H - 0.12], [D * d, -b + 0.1, H - 0.12]], col, PLAIN, [D, 0, 0]); F.block(D * a, D * (a - 0.08), -b + 0.1, b - 0.1, 0.02, 0.14, ends); F.block(D * a, D * (a - 0.08), -b + 0.1, b - 0.1, H - 0.13, H - 0.01, ends);
  for (const t of [-1, 1]) {
    for (let k = 0; k < 3; k++) { const h = 0.34 + k * 0.72; S.block(D * (d + 0.012), D * d, t * 0.05, t * (b - 0.13), h, h + 0.5, tint(col, 0.86)); } // pressed fields of the door leaf
    for (const v of [0.24, 0.84]) { S.bar([D * (d + 0.045), t * v, 0.1], [D * (d + 0.045), t * v, H - 0.08], 0.034, tint(col, 1.7)); for (const h of [0.1, H - 0.12]) S.block(D * (d + 0.075), D * d, t * v - 0.06, t * v + 0.06, h - 0.03, h + 0.05, tint(col, 1.3), METAL); for (const h of [0.62, 1.25, 1.9]) S.block(D * (d + 0.07), D * d, t * v - 0.045, t * v + 0.045, h, h + 0.05, tint(col, 1.2), METAL); S.bar([D * (d + 0.08), t * v, 1.08], [D * (d + 0.08), t * (v + 0.42), 1.04], 0.026, tint(col, 1.8)); }
    for (const h of [0.35, 0.95, 1.6, 2.2]) S.block(D * (d + 0.05), D * d, t * (b - 0.02), t * (b - 0.15), h - 0.07, h + 0.07, tint(col, 0.75), METAL);
  }
  S.block(D * (d + 0.02), D * d, -0.02, 0.02, 0.15, H - 0.13, [0.02, 0.02, 0.02], FLAT); // the seal between the leaves
  S.block(D * (d + 0.016), D * d, 0.42, 0.98, 2.05, 2.16, tint(WHITE, 0.55), FLAT); S.block(D * (d + 0.016), D * d, 0.5, 0.9, 1.9, 1.96, tint(WHITE, 0.45), FLAT); // number and weights, painted over
  return { F, S, L, W, H };
}

/** The 40 ft flatbed, its front end jacked up on the landing legs so that cars pass under it. ground: height under it. Returns the height of its deck at u, in metres above y. */
export const DECK = { L: 12.19, W: 2.59, rear: 1.5, front: 2.62, legs: 3.3, axles: [-4.35, -5.62] };
export function flatbed(main, near, x, z, y, turn) {
  const F = frame(main, x, z, y, turn), S = frame(near, x, z, y, turn), { L, W, rear, front } = DECK, a = L / 2, b = W / 2, top = u => rear + (u + a) / L * (front - rear), wood = [0.3, 0.27, 0.235], steel = [0.075, 0.078, 0.085];
  const plate = (u0, u1, v0, v1, o0, o1, col, m = PLAIN, G = F) => { // a beam that follows the slope of the deck: o0, o1 below its top
    const q = (u, v, o) => [u, v, top(u) - o]; G.face([q(u0, v1, o0), q(u1, v1, o0), q(u1, v0, o0), q(u0, v0, o0)], col, m, [0, 0, 1]); G.face([q(u0, v0, o1), q(u1, v0, o1), q(u1, v1, o1), q(u0, v1, o1)], tint(col, 0.8), m, [0, 0, -1]);
    for (const [v, n] of [[v0, -1], [v1, 1]]) G.face([q(u0, v, o1), q(u1, v, o1), q(u1, v, o0), q(u0, v, o0)], col, m, [0, n * Math.sign(v1 - v0), 0]); for (const [u, n] of [[u0, -1], [u1, 1]]) G.face([q(u, v0, o1), q(u, v1, o1), q(u, v1, o0), q(u, v0, o0)], col, m, [n, 0, 0]); };
  const rnd = mulberry(4012);
  for (let k = 0; k < 14; k++) { const v = -b + 0.12 + k * (W - 0.24) / 14, w = (W - 0.24) / 14; let u = -a + 0.1; while (u < a - 0.11) { const l = Math.min(a - 0.1 - u, 2.4 + rnd() * 2.6); plate(u + 0.004, u + l - 0.004, v + 0.006, v + w - 0.006, 0, 0.03, tint(wood, 0.72 + rnd() * 0.45)); u += l; } } // planks, worn grey
  for (const s of [-1, 1]) {
    plate(-a, a, s * b, s * (b - 0.11), -0.012, 0.16, steel); plate(-a, a, s * (b + 0.045), s * (b + 0.035), 0.05, 0.1, tint(STEEL, 0.6), METAL); // side rail and rub rail
    for (let u = -a + 0.3; u < a - 0.1; u += 0.61) plate(u, u + 0.07, s * (b + 0.045), s * b, 0.03, 0.13, tint(STEEL, 0.5), METAL, S); // stake pockets
    for (let u = -a + 0.15, k = 0; u < a - 0.35; u += 0.46, k++) plate(u, u + 0.28, s * (b + 0.052), s * (b + 0.046), 0.052, 0.1, k % 2 ? [0.92, 0.92, 0.9] : [0.82, 0.07, 0.06], FLAT, S); // reflecting tape
    for (const [u0, u1, d] of [[-a + 0.3, -1.5, 0.56], [-1.5, 1.2, 0.46], [1.2, 2.7, 0.34], [2.7, a - 0.4, 0.24]]) { plate(u0, u1, s * 0.5, s * 0.34, 0.12, 0.14, steel); plate(u0, u1, s * 0.43, s * 0.41, 0.12, d, steel); plate(u0, u1, s * 0.5, s * 0.34, d - 0.02, d, steel); } // two beams along it, deep over the axles and shallow in front
    for (let u = -a + 0.9; u < a - 1; u += 1.22) S.block(u - 0.06, u + 0.06, s * (b - 0.02), s * (b - 0.16), top(u) - 0.27, top(u) - 0.16, tint(STEEL, 0.55), METAL); // winches for straps
  }
  for (let u = -a + 0.25; u < a - 0.1; u += 0.305) plate(u, u + 0.045, -b + 0.1, b - 0.1, 0.03, 0.13, tint(steel, 1.1), PLAIN, S); // cross members
  plate(-a, -a + 0.12, -b, b, 0, 0.3, steel); plate(a - 0.12, a, -b, b, 0, 0.26, steel); plate(a - 1.6, a - 0.5, -0.55, 0.55, 0.24, 0.26, tint(STEEL, 0.5), METAL); F.bar([a - 0.95, 0, top(a - 0.95) - 0.26], [a - 0.95, 0, top(a - 0.95) - 0.36], 0.09, STEEL); // the plate and pin for a tractor
  for (const v of [-0.62, -0.5, -0.38, 0.38, 0.5, 0.62, -1.08, 1.08]) S.block(-a - 0.012, -a, v - 0.045, v + 0.045, rear - 0.2, rear - 0.11, Math.abs(v) > 1 ? [0.9, 0.42, 0.05] : [0.72, 0.03, 0.03], FLAT); // lamps at the back
  for (const s of [-1, 1]) { F.bar([-a + 0.1, s * 0.5, rear - 0.3], [-a + 0.05, s * 0.5, 0.52], 0.09, steel, PLAIN, 4); for (let k = 0; k < 8; k++) S.block(-a - 0.004, -a, s * 0.12 * (k + 0.1), s * 0.12 * (k + 0.95), 0.5, 0.6, k % 2 ? WHITE : [0.82, 0.07, 0.06], FLAT); } F.block(-a, -a + 0.1, -0.98, 0.98, 0.48, 0.62, steel); // the bumper no car can slip under
  // the axles: four wheels each, springs, air tanks, mudflaps, half torn
  for (const u of DECK.axles) { for (const s of [-1, 1]) { F.wheel(u, s * 1.13, 0.51, 0.51, 0.27, s, ZINC, 18); F.wheel(u, s * 0.8, 0.51, 0.51, 0.27, s, ZINC, 12); S.bar([u - 0.52, s * 0.52, 0.72], [u, s * 0.52, 0.58], 0.09, steel); S.bar([u, s * 0.52, 0.58], [u + 0.52, s * 0.52, 0.72], 0.09, steel); F.block(u - 0.6, u - 0.5, s * 0.44, s * 0.58, 0.66, 1.05, steel); F.block(u + 0.5, u + 0.6, s * 0.44, s * 0.58, 0.66, 1.05, steel); } F.bar([u, -1.2, 0.51], [u, 1.2, 0.51], 0.13, steel); }
  S.bar([-2.9, -0.55, 1.3], [-2.9, 0.55, 1.3], 0.26, steel, METAL, 10); for (const s of [-1, 1]) S.face([[-a + 0.02, s * 1.28, 0.36 + (s > 0 ? 0.18 : 0)], [-a + 0.02, s * 0.66, 0.34], [-a + 0.02, s * 0.66, 1.02], [-a + 0.02, s * 1.28, 1.02]], tint(WHITE, 0.72), PLAIN, [-1, 0, 0]);
  // the landing legs, wound all the way out, on their feet, with braces and the crank
  const g = DECK.legs, h = top(g) - 0.3; for (const s of [-1, 1]) { F.block(g - 0.075, g + 0.075, s * 0.72, s * 0.87, 0.95, h + 0.05, steel); F.block(g - 0.055, g + 0.055, s * 0.74, s * 0.85, 0.06, 0.96, tint(STEEL, 0.55), METAL); F.block(g - 0.16, g + 0.16, s * 0.66, s * 0.93, 0, 0.06, steel); S.bar([g + 0.05, s * 0.8, 1.15], [g + 0.95, s * 0.46, top(g + 0.95) - 0.26], 0.05, steel, PLAIN, 4); S.bar([g - 0.05, s * 0.8, 1.15], [g - 0.95, s * 0.46, top(g - 0.95) - 0.36], 0.05, steel, PLAIN, 4); }
  F.bar([g, -0.8, 1.9], [g, 0.8, 1.9], 0.05, steel, PLAIN, 4); S.bar([g, -0.8, 1.05], [g, 0.8, 1.85], 0.045, steel, PLAIN, 4); S.bar([g, 0.87, 1.7], [g, 1.26, 1.7], 0.03, STEEL); S.bar([g, 1.26, 1.7], [g, 1.26, 1.45], 0.03, STEEL);
  S.bar([a - 0.4, -0.3, top(a) - 0.35], [a - 1.8, -0.1, top(a - 1.8) - 0.75], 0.03, [0.6, 0.08, 0.06], PLAIN, 4); S.bar([a - 1.8, -0.1, top(a - 1.8) - 0.75], [g, 0.1, 1.5], 0.03, [0.08, 0.12, 0.4], PLAIN, 4); // air hoses hanging down
  return { F, top };
}

/** An old motorhome sprayed black, built flat at (x, z) for capEnd(). kind: smooth, with a slanted windshield; ribbed, in worn sheet metal; awning: ribbed, its awning half torn off, the door open. */
export function motorhome(mesh, x, z, turn, kind) {
  const F = frame(mesh, x, z, 0, turn), L = 7.6, a = L / 2, b = 1.17, floor = 0.62, top = 2.72, smooth = kind === 'smooth', rnd = mulberry(kind.length * 77), body = smooth ? [0.165, 0.165, 0.168] : [0.17, 0.17, 0.174], old = [0.6, 0.585, 0.54], frameC = [0.36, 0.37, 0.38];
  const nose = smooth ? [[a, floor], [a + 0.06, 1.3], [a - 0.62, top - 0.18], [a - 0.86, top]] : [[a, floor], [a + 0.03, 1.32], [a - 0.2, 2.22], [a - 0.05, 2.36], [a - 0.35, top]], u1 = nose.at(-1)[0];
  // the sides follow the nose: a strip for each step of the height
  const levels = smooth ? [0.42, floor, 1.0, 1.3, 1.55, 2.0, top - 0.18, top] : [0.42, ...Array.from({ length: 15 }, (_, i) => floor + (top - floor) * i / 14)], edge = h => { if (h <= floor) return a; for (let i = 1; i < nose.length; i++) if (h <= nose[i][1] + 1e-6) { const p = nose[i - 1], q = nose[i]; return p[0] + (q[0] - p[0]) * (h - p[1]) / (q[1] - p[1]); } return u1; };
  const back = h => -a + (smooth ? 0.05 * Math.max(0, h - 1.4) : 0);
  const windows = kind === 'smooth' ? { 1: [[-3.0, -1.3, 1.45, 2.1], [0.5, 1.9, 1.5, 2.1], [2.35, 2.95, 1.42, 2.05]], '-1': [[-2.6, -1.2, 1.45, 2.1], [0.6, 2, 1.5, 2.1], [2.35, 2.95, 1.42, 2.05]] } : { 1: [[-3.2, -1.9, 1.5, 2.08], [1.1, 2.2, 1.5, 2.08], [2.7, 3.35, 1.45, 2.1]], '-1': [[-3.1, -1.8, 1.5, 2.08], [-0.4, 0.9, 1.5, 2.08], [2.7, 3.35, 1.45, 2.1]] };
  const wheels = [[2.55, 0.37], [-1.75, 0.37]];
  for (const s of [-1, 1]) {
    for (let i = 1; i < levels.length; i++) {
      const h0 = levels[i - 1], h1 = levels[i], col = tint(body, (0.92 + rnd() * 0.18) * (h0 < floor ? 0.75 : 1)), cuts = h0 < 0.7 ? wheels.map(([u]) => [u - 0.48, u + 0.48]) : [], lap = smooth || h0 < floor ? 0 : 0.022;
      const spans = []; let u = back(h0); for (const c of [...cuts].sort((p, q) => p[0] - q[0])) { spans.push([u, c[0]]); u = c[1]; } spans.push([u, null]);
      for (const [p, q] of spans) { const e0 = q ?? edge(h0), e1 = q ?? edge(h1); F.face([[p, s * (b + lap), h0], [e0, s * (b + lap), h0], [e1, s * b, h1], [p === back(h0) ? back(h1) : p, s * b, h1]], col, PLAIN, [0, s, lap * 8]); if (lap) F.face([[p, s * (b + lap + 0.002), h0 + 0.004], [e0, s * (b + lap + 0.002), h0 + 0.004], [e0, s * (b + lap - 0.001), h0 + 0.022], [p, s * (b + lap - 0.001), h0 + 0.022]], tint(body, 1.25), PLAIN, [0, s, 0.5]); if (lap) F.face([[p, s * b, h0], [e0, s * b, h0], [e0, s * (b + lap), h0], [p, s * (b + lap), h0]], tint(body, 0.35), PLAIN, [0, 0, -1]); }
    }
    for (const [u0, u, h0, h1] of windows[s]) { F.block(u0 - 0.05, u + 0.05, s * (b + 0.035), s * (b - 0.02), h0 - 0.05, h1 + 0.05, frameC, METAL); F.block(u0, u, s * (b + 0.04), s * b, h0, h1, rnd() < 0.25 ? [0.45, 0.46, 0.45] : GLASS, METAL); F.block((u0 + u) / 2 - 0.015, (u0 + u) / 2 + 0.015, s * (b + 0.05), s * b, h0, h1, frameC, METAL); }
    for (const [u, r] of wheels) { F.wheel(u, s * (b - 0.17), r, r, 0.24, s, tint(ZINC, 0.55), 14); for (let k = 0; k < 7; k++) { const t0 = k / 7 * Math.PI, t1 = (k + 1) / 7 * Math.PI, R = 0.48, P = (t, v) => [u + Math.cos(t) * R, s * v, 0.36 + Math.sin(t) * R * 0.86]; F.face([P(t0, b + 0.03), P(t1, b + 0.03), P(t1, b - 0.35), P(t0, b - 0.35)], [0.05, 0.05, 0.05], PLAIN); if (smooth) { const p = P(t0, b), q = P(t1, b); F.face([p, q, [q[0], q[1], 1], [p[0], p[1], 1]], tint(body, 0.97), PLAIN, [0, s, 0]); } } }
    F.block(-a + 0.05, a - 0.1, s * (b + 0.012), s * b, 1.2, 1.26, tint(body, 0.6)); // a line of trim
  }
  F.block(-a + 0.1, a - 0.1, -b + 0.37, b - 0.37, 0.46, 1.1, [0.03, 0.03, 0.03]); // dark behind the wheels
  // the end walls, the roof with its rounded edge
  const across = (p, q, col, m, n) => F.face([[p[0], -b, p[1]], [p[0], b, p[1]], [q[0], b, q[1]], [q[0], -b, q[1]]], col, m, n);
  across([-a, 0.42], [back(1.4), 1.4], tint(body, 0.9), PLAIN, [-1, 0, 0]); across([back(1.4), 1.4], [back(top), top], body, PLAIN, [-1, 0, 0]); across([a, 0.42], [a, floor], tint(body, 0.7), PLAIN, [1, 0, 0]);
  for (let i = 1; i < nose.length; i++) { const [p, q] = [nose[i - 1], nose[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); across(p, q, body, PLAIN, [(q[1] - p[1]) / l, 0, -(q[0] - p[0]) / l]); }
  const crown = 0.09; F.face([[back(top), b, top], [u1, b, top], [u1, b - 0.18, top + crown], [back(top), b - 0.18, top + crown]], old, PLAIN, [0, 0.45, 0.9]); F.face([[back(top), -b + 0.18, top + crown], [u1, -b + 0.18, top + crown], [u1, -b, top], [back(top), -b, top]], old, PLAIN, [0, -0.45, 0.9]); F.face([[back(top), b - 0.18, top + crown], [u1, b - 0.18, top + crown], [u1, -b + 0.18, top + crown], [back(top), -b + 0.18, top + crown]], tint(old, 1.5), PLAIN, [0, 0, 1]);
  for (const [u, n] of [[back(top), -1], [u1, 1]]) F.face([[u, -b, top], [u, b, top], [u, b - 0.18, top + crown], [u, -b + 0.18, top + crown]], old, PLAIN, [n, 0, 0]);
  // windshield in two halves, grille, lamps, bumpers
  { const [p, q] = smooth ? [nose[1], nose[2]] : [nose[1], nose[2]], n = [q[1] - p[1], 0, p[0] - q[0]], l = Math.hypot(n[0], n[2]), N = n.map(v => v / l), at = (k, v, o) => [p[0] + (q[0] - p[0]) * k + N[0] * o, v, p[1] + (q[1] - p[1]) * k + N[2] * o]; for (const [v0, v1] of [[-1.05, -0.03], [0.03, 1.05]]) { F.face([at(0.08, v0 - 0.03, 0.012), at(0.08, v1 + 0.03, 0.012), at(0.93, v1 + 0.03, 0.012), at(0.93, v0 - 0.03, 0.012)], tint(frameC, 0.5), PLAIN, N); F.face([at(0.12, v0, 0.02), at(0.12, v1, 0.02), at(0.89, v1, 0.02), at(0.89, v0, 0.02)], GLASS, METAL, N); F.bar(at(0.13, v0 + 0.5, 0.04), at(0.6, v0 + 0.85, 0.04), 0.02, DARK, PLAIN, 4); } }
  F.block(a + 0.01, a + 0.05, -0.62, 0.62, 0.72, 1.08, [0.03, 0.03, 0.03]); for (let k = 0; k < 5; k++) F.block(a + 0.05, a + 0.065, -0.6, 0.6, 0.75 + k * 0.066, 0.772 + k * 0.066, tint(frameC, 0.6), METAL);
  for (const s of [-1, 1]) { F.block(a + 0.03, a + 0.07, s * 0.72, s * 1.0, 0.78, 1.02, [0.6, 0.61, 0.58], METAL); F.block(a + 0.03, a + 0.07, s * 1.03, s * 1.13, 0.8, 0.98, [0.75, 0.35, 0.05], FLAT); F.block(-a - 0.03, -a, s * 0.95, s * 1.1, 0.85, 1.2, [0.42, 0.03, 0.03], FLAT); F.bar([a - 0.45, s * (b + 0.02), 1.5], [a - 0.2, s * (b + 0.26), 1.62], 0.025, frameC, METAL, 4); F.block(a - 0.24, a - 0.18, s * (b + 0.16), s * (b + 0.32), 1.5, 1.86, DARK); }
  F.block(a + 0.05, a + 0.18, -1.12, 1.12, 0.45, 0.62, tint(frameC, 0.5), METAL); F.block(-a - 0.16, -a - 0.04, -1.12, 1.12, 0.45, 0.6, tint(frameC, 0.45), METAL); F.block(-a + 0.3, a - 0.4, -0.5, 0.5, 0.32, 0.45, DARK);
  F.block(-a - 0.02, -a, -0.62, 0.62, 1.5, 2.1, GLASS, METAL); for (const v of [0.72, 1.02]) F.bar([-a - 0.09, v, 0.75], [-a - 0.06, v, top + 0.12], 0.028, frameC, METAL, 4); for (let h = 0.95; h < top; h += 0.3) F.bar([-a - 0.08, 0.72, h], [-a - 0.08, 1.02, h], 0.024, frameC, METAL, 4); // the ladder at the back
  // on the roof: air conditioner, vents, a rack
  F.block(-0.55, 0.35, -0.36, 0.36, top + 0.08, top + 0.36, [0.44, 0.44, 0.42]); F.block(-0.5, -0.1, -0.3, 0.3, top + 0.36, top + 0.38, [0.12, 0.12, 0.12]); for (const u of [-2.6, 1.7]) F.block(u, u + 0.4, -0.2, 0.2, top + 0.08, top + 0.2, [0.4, 0.4, 0.38]); F.bar([-3, 0.6, top + 0.08], [-3, 0.6, top + 0.42], 0.05, frameC);
  // the door on the right, which is the yard's side, with its step, vents and hatches
  const s = 1, d0 = smooth ? -0.85 : -0.95, d1 = d0 + 0.62; F.block(d0 - 0.04, d1 + 0.04, s * (b + 0.036), s * b, 0.52, 2.3, tint(body, 0.55)); F.block(d0, d1, s * (b + 0.045), s * b, 0.56, 2.26, kind === 'awning' ? [0.025, 0.025, 0.028] : tint(body, 1.15)); F.block(d0 + 0.12, d1 - 0.12, s * (b + 0.055), s * b, 1.5, 2.05, kind === 'awning' ? [0.03, 0.03, 0.03] : [0.4, 0.41, 0.4], METAL); F.block(d0 + 0.05, d1 - 0.05, s * (b + 0.32), s * (b + 0.02), 0.34, 0.38, tint(frameC, 0.7), METAL);
  if (kind === 'awning') { const w = 0.62; F.block(d1, d1 + 0.04, s * (b + w), s * b, 0.56, 2.26, tint(body, 1.2)); F.block(d1 - 0.006, d1 + 0.046, s * (b + w - 0.12), s * (b + 0.12), 1.5, 2.05, [0.35, 0.36, 0.36], METAL); } // it stands open
  for (const [u, h, w, k] of [[0.25, 0.75, 0.55, 0.4], [-2.9, 0.72, 0.5, 0.42], [1.4, 1.02, 0.3, 0.24]]) { F.block(u, u + w, s * (b + 0.03), s * b, h, h + k, tint(body, 0.7)); for (let i = 0; i < 5; i++) F.block(u + 0.04, u + w - 0.04, s * (b + 0.045), s * b, h + 0.04 + i * (k - 0.06) / 5, h + 0.06 + i * (k - 0.06) / 5, tint(body, 1.5), METAL); }
  if (kind === 'awning') { // the rolled awning, one arm gone, its cloth in rags
    F.bar([-2.6, s * (b + 0.1), top - 0.05], [2.35, s * (b + 0.16), top - 0.28], 0.11, tint(ZINC, 0.7), METAL, 7); F.bar([2.3, s * (b + 0.05), 0.72], [2.35, s * (b + 0.16), top - 0.28], 0.04, ZINC, METAL, 4);
    for (let k = 0; k < 9; k++) { const u = -2.4 + k * 0.52 + rnd() * 0.2, w = 0.2 + rnd() * 0.3, h = top - 0.08 - (u + 2.6) * 0.046, l = 0.18 + rnd() * 0.55; F.face([[u, s * (b + 0.12), h], [u + w, s * (b + 0.12), h - 0.01], [u + w * (0.4 + rnd() * 0.5), s * (b + 0.17), h - l], [u + w * 0.1, s * (b + 0.15), h - l * (0.5 + rnd() * 0.4)]], tint([0.32, 0.31, 0.3], 0.7 + rnd() * 0.5), PLAIN, [0, s, 0]); }
  }
  for (let k = 0; k < 16; k++) { const t = rnd() < 0.5 ? -1 : 1, u = -a + 0.3 + rnd() * (L - 1.4), h = 0.75 + rnd() * 1.6, w = 0.05 + rnd() * 0.3, g = 0.02 + rnd() * 0.09; F.block(u, u + w, t * (b + 0.026), t * b, h, h + g, rnd() < 0.5 ? [0.3, 0.29, 0.27] : [0.24, 0.17, 0.12]); } // scratches down to the sheet metal and rust
  return F;
}

/** Aluminium bleachers with the front edge from a to b (units), rising away from the yard. y: ground. sit(u, v, h): offers a seat. banners(F, w, v, h): along the top. */
export function bleachers(main, near, a, b, y, deep, { sit, banners }) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), turn = -Math.atan2(dz, dx), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; // u along the front, v away from the yard or toward it
  const F = frame(main, mx, mz, y, turn), S = frame(near, mx, mz, y, turn), w = l / M / 2, rows = 15, tread = (deep - 1.4) / rows, rise = 0.285, walk = 1.15, alu = [0.47, 0.475, 0.48], dark = [0.32, 0.325, 0.33], end = 1.4 + rows * tread, high = walk + rows * rise;
  const s = 1; // v grows away from the yard: the caller hands a and b over in that order
  F.block(-w, w, 0, s * 1.3, walk - 0.05, walk, alu, METAL); // the walkway in front
  const aisle = w > 4 ? 0 : -w + 0.75;
  for (let r = 0; r < rows; r++) {
    const v = 1.4 + r * tread, h = walk + r * rise, parts = [[-w, aisle - 0.6], [aisle + 0.6, w]].filter(([p, q]) => q - p > 0.5);
    for (const [p, q] of parts) { F.block(p, q, v + tread - 0.28, v + tread - 0.02, h + 0.4, h + 0.44, tint(alu, 0.94 + 0.08 * (r % 2)), METAL); F.block(p, q, v + 0.02, v + 0.3, h - 0.03, h, dark, METAL); S.block(p, q, v + tread - 0.05, v + tread - 0.02, h + 0.02, h + 0.2, dark, METAL); for (let u = p + 0.4; u < q - 0.2; u += 0.52) sit(F.P(u, v + tread - 0.16, h + 0.44), h); }
    for (const k of [0, 0.5]) F.block(aisle - 0.55, aisle + 0.55, v + tread * k, v + tread * (k + 0.5), h + rise * k - 0.03, h + rise * k, tint(alu, 0.85), METAL);
    S.bar([aisle, v, h + 0.02], [aisle, v, h + 0.92], 0.04, alu, METAL, 4); S.bar([aisle, v, h + 0.92], [aisle, v + tread, h + rise + 0.92], 0.04, alu, METAL, 4);
  }
  // under it: a frame every 1.8 m with posts, braces
  const n = Math.max(2, Math.round(2 * w / 1.83)); for (let i = 0; i <= n; i++) {
    const u = -w + 2 * w * i / n; F.bar([u, 1.4, walk - 0.08], [u, end, high - 0.08], 0.075, dark, METAL, 4); F.bar([u, 0.05, walk - 0.08], [u, 1.4, walk - 0.08], 0.07, dark, METAL, 4);
    for (let k = 0; k <= 5; k++) { const v = 0.1 + (end - 0.1) * k / 5, h = v < 1.4 ? walk : walk + (v - 1.4) / tread * rise; F.bar([u, v, 0], [u, v, h - 0.08], 0.05, dark, METAL, 4); S.block(u - 0.14, u + 0.14, v - 0.14, v + 0.14, 0, 0.05, [0.3, 0.24, 0.18]); if (k) { const v0 = 0.1 + (end - 0.1) * (k - 1) / 5; S.bar([u, v0, 0.1], [u, v, h - 0.15], 0.035, dark, METAL, 4); } }
    if (i) for (const k of [2, 5]) { const v = 0.1 + (end - 0.1) * k / 5, h = walk + (v - 1.4) / tread * rise, p = -w + 2 * w * (i - 1) / n; S.bar([p, v, 0.15], [u, v, h - 0.15], 0.032, dark, METAL, 4); S.bar([u, v, 0.15], [p, v, h - 0.15], 0.032, dark, METAL, 4); }
  }
  // railings: in front with uprights, at the sides, along the top
  const rail = (p, q, h0, h1, gap) => { const len = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(len / gap)); for (const t of [0.55, 1.05]) S.bar([p[0], p[1], h0 + t], [q[0], q[1], h1 + t], 0.04, alu, METAL, 4); for (let k = 0; k <= m; k++) { const f = k / m; S.bar([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, h0 + (h1 - h0) * f], [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, h0 + (h1 - h0) * f + 1.05], k % 5 ? 0.02 : 0.045, alu, METAL, 4); } };
  rail([-w, 0.04], [w, 0.04], walk, walk, 0.16); rail([-w, end], [w, end], high, high, 0.6); for (const e of [-w, w]) { rail([e, 0.04], [e, 1.4], walk, walk, 0.3); rail([e, 1.4], [e, end], walk, high, 0.85); }
  for (let k = 0; k < 6; k++) S.block(w - 1.3, w - 0.2, -0.1 - (5 - k) * 0.27, -0.1 - (4 - k) * 0.27, (k + 1) * walk / 6 - 0.03, (k + 1) * walk / 6, alu, METAL); // the steps up
  banners?.(F, w, end, high);
  return { F, w, end, high };
}

/** The yellow forklift behind the gate, built flat for capEnd(). */
export function forklift(mesh, x, z, turn) {
  const F = frame(mesh, x, z, 0, turn), Y = [0.86, 0.6, 0.05], G = [0.09, 0.09, 0.1];
  F.block(-1.35, 0.75, -0.55, 0.55, 0.32, 0.86, Y); F.block(-1.45, -0.85, -0.57, 0.57, 0.3, 1.2, tint(G, 1.2)); F.block(-0.85, -0.1, -0.42, 0.42, 0.86, 1.08, G); F.block(-0.75, -0.62, -0.25, 0.25, 1.08, 1.55, G); F.block(-0.62, -0.15, -0.25, 0.25, 1.06, 1.16, G);
  for (const s of [-1, 1]) { F.wheel(0.45, s * 0.52, 0.33, 0.33, 0.22, s, Y, 12); F.wheel(-1.0, s * 0.48, 0.26, 0.26, 0.18, s, Y, 12); F.bar([0.5, s * 0.48, 0.86], [0.15, s * 0.46, 2.08], 0.05, G, PLAIN, 4); F.bar([-1.05, s * 0.48, 1.2], [-0.95, s * 0.46, 2.08], 0.05, G, PLAIN, 4); F.block(0.82, 0.92, s * 0.34, s * 0.44, 0.08, 2.12, G); F.block(0.95, 2.05, s * 0.22, s * 0.34, 0.1, 0.15, STEEL, METAL); }
  F.block(-0.98, 0.18, -0.48, 0.48, 2.06, 2.12, G); for (let k = 0; k < 6; k++) F.bar([-0.8 + k * 0.18, -0.46, 2.13], [-0.8 + k * 0.18, 0.46, 2.13], 0.03, G, PLAIN, 4); for (const h of [0.3, 0.62, 2]) F.block(0.84, 0.95, -0.44, 0.44, h, h + 0.08, G); F.bar([0.38, 0, 0.9], [0.18, 0, 1.36], 0.03, G, PLAIN, 4);
  F.block(-0.86, -0.78, -0.4, 0.4, 2.12, 2.2, [0.95, 0.45, 0.05], LAMP);
}
export const COLOURS = { BLACK, STEEL, ZINC, WHITE, RED, RUBBER, DARK };
