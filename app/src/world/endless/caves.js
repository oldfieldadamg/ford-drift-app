// The caves of the Endless Rockies on screen: tubes of rock inside the mountain, dripstone, crystals that glow, timber and lamps that miners left, and the light in them. Where they are and how wide: physics/endless-caves.js. The hole in the hillside: MOUTH_CUT in world/surface.js.
// Each is worked out bit by bit when the truck comes near and thrown away far behind it. From deep inside nothing else is drawn: the way out is a bright spot, as for an eye that is used to the dark.
import { BufferAttribute, BufferGeometry, Color, FrontSide, Mesh, MeshBasicMaterial } from 'three';
import { arch } from '../../physics/endless-caves.js';
import { clamp } from '../../physics/util.js';
import { MeshB } from '../build/mesh.js';

const METRE = 10.17, UP = 0.3, NEAR = 330, GONE = 460, WORK = 1.5; // metres to the truck at which a cave is made and thrown away; ms for that in each picture
const ROCK = 9, SHINES = 2, WOODEN = 0, STEEL = 10; // materials of world/build/mesh.js
const AROUND = 40, FLOOR = 15, INWARDS = 9, DARK = 15, SEEN = 34, FULL = 12; // points around the arch and across the floor; metres in which daylight falls to a quarter; metres from a mouth to where the eye is used to the dark; how far in single stones are drawn from outside, and how far in the truck is when all are
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), times = (c, k) => c.map(v => v * k), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const LIMESTONE = [0.5, 0.43, 0.35], PALE = [0.62, 0.56, 0.46], CLAY = [0.36, 0.29, 0.22], GRANITE = [0.35, 0.33, 0.32], RUST = [0.45, 0.28, 0.17], RUBBLE = [0.36, 0.32, 0.28], TIMBER = [0.36, 0.26, 0.17], OLD = [0.42, 0.37, 0.31], RAIL = [0.3, 0.2, 0.15];
const GEMS = [[0.25, 0.75, 1], [0.7, 0.35, 1], [0.2, 1, 0.62], [1, 0.5, 0.2], [1, 0.32, 0.62]], FLAME = [1, 0.62, 0.26];

/** Everything of one cave as points: { position, normal, tint, phase: how far under the mountain, den: daylight and the light of crystals and lamps }. A generator, so that a picture can be drawn in between. */
function* shape(cave, land) {
  const { bumps, luck } = land, { s0, s1, end, back, hall, style, seed, half, high, place, mouths } = cave, mine = style === 'mine', rnd = (k, q) => luck(seed, k, q);
  const gem = GEMS[Math.floor(rnd(0, 460) * GEMS.length)], other = GEMS[Math.floor(rnd(1, 460) * GEMS.length)], lights = []; // lights: [x, up, z, reach, colour], metres
  const daylight = s => { let v = 0; for (const m of mouths) { const d = Math.max(0, (s - m.s) * m.on); v += 1 / (1 + (d / INWARDS) ** 2 * 3); } return Math.min(1, v); };
  const spot = (s, y, up) => { const [x, z, , h] = place(s, y); return [x, h + up, z]; };
  // ---- light first: the rock around it is lit by it
  for (const o of cave.things) if (o.kind === 'crystals') lights.push([...spot(o.s, o.y, 0.8 * o.size), 2.2 + 2.6 * o.size, o.id < 0.75 ? gem : other]);
  const sets = []; if (mine) for (let s = s0 + 3; s < s1 - 2; s += 4.6 + 1.4 * rnd(Math.round(s), 461)) if (cave.open(s) < 0.25) { sets.push(s); if (sets.length % 3 === 1 && cave.depth(s) > 8) { const y = (sets.length % 2 ? 1 : -1) * (half(s) - 0.55); lights.push([...spot(s, y, 2.7), 4.2, FLAME, s, y]); } }
  const glow = (x, up, z) => { const out = [0, 0, 0]; for (const [a, b, c, reach, colour] of lights) { const d = ((x - a) ** 2 + (up - b) ** 2 + (z - c) ** 2) / reach / reach; if (d > 9) continue; const k = 0.9 / (1 + 3.2 * d) ** 2; for (let i = 0; i < 3; i++) out[i] += colour[i] * k; } return out; };
  yield;

  // ---- the tube: rings along the way, each once around over the roof and back across the floor
  const at = []; { const far = end ? hall.s : s1 + 1; for (let s = s0 - 1; s < far; s += cave.depth(s) < 9 ? 0.4 : 0.92) at.push(s); if (end) for (let k = 0; k <= 26; k++) at.push(hall.s + (back - hall.s) * Math.sin(k / 26 * 1.5708)); else at.push(far); }
  const RING = AROUND + FLOOR, n = at.length * RING, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), over = new Float32Array(n), day = new Float32Array(at.length);
  const amount = mine ? 0.3 : 0.62;
  for (let i = 0; i < at.length; i++) {
    const s = at[i], w = half(clamp(s, s0, end ? back : s1)), H = high(clamp(s, s0, end ? back : s1)), deep = cave.depth(s), rough = ease((deep - 1.5) / 5), [cx, cz, a, h] = place(s), cos = Math.cos(a), sin = Math.sin(a), rock = mix(mine ? GRANITE : LIMESTONE, mine ? RUST : PALE, ease(0.5 + bumps(s / 13, seed, 462) + 0.2)); day[i] = daylight(s);
    for (let k = 0; k < RING; k++) {
      let y, up, colour; const p = i * RING + k;
      if (k < AROUND) {
        const t = k / AROUND, [c, u] = arch(t), wave = bumps(s / 2.6, t * 7, 463 + seed) * 0.6 + bumps(s / 1.1, t * 17, 464) * 0.3 + bumps(s / 0.5, t * 37, 465) * 0.13, out = rough * amount * (0.55 + wave) * (mine ? 1 : 0.7 + 0.5 * cave.open(s)) * ease(u * 4 + 0.25) * (end && s > hall.s ? w / hall.half : 1); // only outwards: what the truck can hit is further in
        y = c * w + Math.sign(c) * Math.abs(c) ** 0.6 * out; up = u * H + u ** 0.7 * out;
        const seams = mine ? 1 + 0.12 * bumps(up / 0.9 + s / 9, s / 22, 466) : 1 + 0.16 * bumps(up / 0.55, s / 14, 466); // layers
        colour = times(rock, (0.9 + 0.22 * wave) * seams * (0.78 + 0.3 * ease(up / 1.2)));
      } else {
        const t = (k - AROUND) / FLOOR; y = -w + 2 * w * t; const e = 0.7 * rough * amount * 0.55 * 0; y -= e;
        const [x, z] = place(s, y); up = (deep > 0 ? land.floor(cave, x, z, false) ?? h : h) - h;
        const on = deep > 14 ? cave.trail.obstacles.lies(s, y) : null, wheel = Math.exp(-(((Math.abs(y) - 0.86) / 0.4) ** 2)) * (1 - cave.open(s));
        colour = times(mix(mine ? RUBBLE : CLAY, rock, 0.25 + 0.5 * ease((Math.abs(y) - w + 1.6) / 1.4)), (1 - 0.14 * wheel) * (1 + 0.14 * bumps(x / 1.2, z / 1.2, 467)));
        if (on?.rock) colour = mix(colour, times(rock, 0.75 + 0.4 * on.id), 0.8 * on.rock); if (on?.face) colour = times(colour, 1 - 0.35 * on.face);
      }
      const x = cx + -sin * y, z = cz + cos * y; P[p * 3] = x; P[p * 3 + 1] = h + up; P[p * 3 + 2] = z; C.set(colour, p * 3);
      over[p] = k > AROUND ? clamp((deep - 0.02) * 2, -1, 1) : deep < 16 ? clamp(land.drawn(x, z) - h - up + (k === 0 || k === AROUND ? 0.4 : 0.06), -1, 1) : 1;
    }
    if (i % 6 === 5) yield;
  }
  for (let i = 0; i < at.length; i++) for (let k = 0; k < RING; k++) { // which way it faces: inwards
    const a = Math.min(i + 1, at.length - 1) * RING + k, b = Math.max(i - 1, 0) * RING + k, c = i * RING + (k + 1) % RING, d = i * RING + (k + RING - 1) % RING, u = [0, 1, 2].map(q => P[a * 3 + q] - P[b * 3 + q]), v = [0, 1, 2].map(q => P[c * 3 + q] - P[d * 3 + q]);
    let q = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]; const l = Math.hypot(...q) || 1; N.set(q.map(w => w / l), (i * RING + k) * 3);
  }
  const index = [], rough = []; // all of the tube, and with half the rings far in
  const strip = (list, i, j) => { for (let k = 0; k < RING; k++) { const a = i * RING + k, b = i * RING + (k + 1) % RING, c = j * RING + k, d = j * RING + (k + 1) % RING; list.push(a, b, c, b, d, c); } };
  for (let i = 0; i < at.length - 1; i++) strip(index, i, i + 1); for (let i = 0; i < at.length - 1;) { const j = Math.min(at.length - 1, i + (cave.depth(at[i]) > 12 ? 2 : 1)); strip(rough, i, j); i = j; }
  yield;

  // ---- what stands and hangs in it
  const mesh = new MeshB(), M = METRE, roof = (s, y) => high(s) * Math.max(0, 1 - Math.min(1, Math.abs(y) / half(s)) ** (10 / 3)) ** (3 / 8);
  /** A dripstone from a foot to a tip: rings that get thinner, with bulges. */
  function drip([x, y, z], long, r, colour, down, k) {
    const sides = r > 0.25 ? 9 : 6, rows = long > 0.8 ? 6 : 4, lean = [(rnd(k, 470) - 0.5) * 0.12, (rnd(k, 471) - 0.5) * 0.12], line = Array.from({ length: rows + 1 }, (_, i) => { const t = i / rows, w = r * ((1 - t) ** 1.25 * 0.8 + 0.2 * (1 - t)) * (1 + 0.16 * Math.sin(t * 19 + k)); return Array.from({ length: sides }, (_, q) => { const a = q / sides * 6.2832, e = w * (1 + 0.16 * Math.sin(q * 2.1 + k)); return [(x + Math.cos(a) * e + lean[0] * t * long) * M, (y + (down ? -1 : 1) * t * long) * M, (z + Math.sin(a) * e + lean[1] * t * long) * M, Math.cos(a), Math.sin(a)]; }); });
    for (let i = 0; i < rows; i++) for (let q = 0; q < sides; q++) { const p = [line[i][q], line[i][(q + 1) % sides], line[i + 1][(q + 1) % sides], line[i + 1][q]], c = times(colour, (0.86 + 0.28 * i / rows) * (1 + 0.08 * Math.sin(i * 2.7 + q))); for (const j of down ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) mesh.v(p[j].slice(0, 3), [p[j][3] * 0.95, down ? -0.3 : 0.3, p[j][4] * 0.95], c, ROCK); }
  }
  /** A cluster of six-sided crystals with points. */
  function crystals(o, k0) {
    const [x, y, z] = spot(o.s, o.y, land.floor(cave, ...place(o.s, o.y).slice(0, 2), false) - place(o.s)[3] - 0.1), many = Math.round(6 + 8 * o.size), own = o.id < 0.75 ? gem : other;
    for (let k = 0; k < many; k++) {
      const q = n => rnd(k0 * 40 + k, n), a = q(472) * 6.283, tilt = 0.12 + 0.62 * q(473) * (k ? 1 : 0.2), long = o.size * (k ? 0.35 + 0.75 * q(474) ** 1.5 : 1.25), r = long * (0.085 + 0.05 * q(475)) + 0.03, way = [Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)], foot = [x + Math.cos(a) * 0.3 * o.size * q(476), y, z + Math.sin(a) * 0.3 * o.size * q(476)];
      const side = [Math.sin(a), 0, -Math.cos(a)], third = [way[1] * side[2] - way[2] * side[1], way[2] * side[0] - way[0] * side[2], way[0] * side[1] - way[1] * side[0]], ring = (t, w) => Array.from({ length: 6 }, (_, i) => { const e = i / 6 * 6.2832; return foot.map((v, j) => (v + way[j] * t * long + (side[j] * Math.cos(e) + third[j] * Math.sin(e)) * w) * M); }), low = ring(0, r * 0.8), mid = ring(0.76 - 0.1 * q(477), r), tip = foot.map((v, j) => (v + way[j] * long) * M);
      for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, face = 0.62 + 0.5 * rnd(k0 * 40 + k * 7 + i, 478), body = own.map(v => (0.12 + 0.62 * v) * face), light = own.map(v => Math.min(1, (0.35 + 0.62 * v) * face)); mesh.quad(low[i], low[j], mid[j], mid[i], body, SHINES); mesh.tri(mid[i], mid[j], tip, light, SHINES); }
    }
  }
  cave.things.forEach((o, k) => {
    const foot = land.floor(cave, ...place(o.s, o.y).slice(0, 2), false) - place(o.s)[3] - 0.12, top = roof(o.s, o.y);
    if (o.kind === 'crystals') crystals(o, k + 1);
    else if (o.kind === 'column') { drip(spot(o.s, o.y, foot), (top - foot) * 0.72, 0.75 * o.size * 0.8, PALE, false, k); drip(spot(o.s, o.y, top + 0.3), (top - foot) * 0.62, 0.8 * o.size * 0.8, PALE, true, k + 50); }
    else { drip(spot(o.s, o.y, foot), 0.6 + 1.5 * o.size, 0.42 * o.size, mix(LIMESTONE, PALE, o.id), false, k); if (top > 3.4) drip(spot(o.s, o.y, top + 0.25), 0.4 + 1.1 * o.size, 0.26 * o.size, mix(LIMESTONE, PALE, o.id), true, k + 90); }
  });
  yield;
  const long = back - s0, drops = Math.round(hall ? hall.reach * hall.half * 0.62 : 0) + Math.round(mine ? 0 : long * 0.85);
  for (let k = 0; k < drops; k++) { // stalactites
    const room = hall && k < hall.reach * hall.half * 0.62, a = rnd(k, 480) * 6.283, f = Math.sqrt(rnd(k, 481)) * 0.92, s = room ? hall.s + Math.cos(a) * f * hall.reach : s0 + 9 + (long - 14) * rnd(k, 482); if (cave.depth(s) < 7) continue;
    const y = room ? Math.sin(a) * f * hall.half * Math.sqrt(Math.max(0, 1 - ((s - hall.s) / hall.reach) ** 2)) : (rnd(k, 483) - 0.5) * 1.7 * half(s), top = roof(s, y), size = rnd(k, 484) ** 2.2, most = Math.max(0, top - 3.5); if (most < 0.12) continue;
    drip(spot(s, y, top + 0.3), 0.3 + Math.min(most, (room ? 0.3 + 2.7 * size : 0.12 + 0.75 * size)), 0.05 + (room ? 0.3 : 0.11) * size, mix(LIMESTONE, PALE, rnd(k, 485)), true, k + 200); if (k % 40 === 39) yield;
  }
  const beam = (a, b, thick, colour, wide = thick) => { // a square timber between two points
    const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), w = d.map(v => v / l), side = Math.abs(w[1]) > 0.9 ? [across[0], 0, across[1]] : [-w[2], 0, w[0]], up = [w[1] * side[2] - w[2] * side[1], w[2] * side[0] - w[0] * side[2], w[0] * side[1] - w[1] * side[0]], c = (p, i, j) => p.map((v, q) => (v + side[q] * i * wide / 2 + up[q] * j * thick / 2) * M), A = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c(a, i, j)), B = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c(b, i, j));
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = [0, 1, 2].map(q => (A[i][q] + A[j][q]) / 2 - (A[0][q] + A[2][q]) / 2), m = Math.hypot(...n); mesh.quad(A[i], A[j], B[j], B[i], times(colour, 0.85 + 0.1 * i), WOODEN, n.map(v => v / m)); }
    mesh.quad(A[0], A[1], A[2], A[3], times(colour, 1.15), WOODEN, w.map(v => -v)); mesh.quad(B[0], B[1], B[2], B[3], times(colour, 1.15), WOODEN, w);
  };
  let across = [1, 0];
  /** Two posts and a cap that hold the roof. */
  function frame(s, thick, k, w = half(s) - 0.12, H = Math.min(roof(s, w * 0.72), high(s) - 0.42)) {
    const a = place(s)[2], tone = mix(TIMBER, OLD, rnd(k, 486)); across = [-Math.sin(a), Math.cos(a)];
    for (const e of [-1, 1]) beam(spot(s, e * w, -0.2), spot(s, e * (w - 0.24), H - thick / 2), thick, times(tone, 0.9 + 0.2 * rnd(k, 487 + e)));
    beam(spot(s, -w - 0.12, H), spot(s, w + 0.12, H + (rnd(k, 489) - 0.5) * 0.1), thick * 1.1, tone);
    return tone;
  }
  sets.forEach((s, k) => { const tone = frame(s, 0.3, k); for (let b = 0; b < 4; b++) if (rnd(k * 5 + b, 490) < 0.6 && sets[k + 1] - s < 7) { const y = (b - 1.5) * 1.3; beam(spot(s, y, Math.min(high(s), high(sets[k + 1])) - 0.2), spot(sets[k + 1], y + 0.2 * (rnd(k * 5 + b, 491) - 0.5), Math.min(high(s), high(sets[k + 1])) - 0.2), 0.07, times(tone, 0.8 + 0.3 * rnd(k * 5 + b, 492)), 0.24); } });
  for (const [x, y, z, , , s, side] of lights) if (s !== undefined) { const a = place(s)[2]; mesh.box(x * M, y * M, z * M, 0.16 * M, 0.26 * M, 0.16 * M, [1, 0.78, 0.42], SHINES, -a); mesh.box(x * M, (y + 0.17) * M, z * M, 0.2 * M, 0.07 * M, 0.2 * M, [0.12, 0.1, 0.09], WOODEN, -a); mesh.box(x * M, (y - 0.16) * M, z * M, 0.2 * M, 0.06 * M, 0.2 * M, [0.12, 0.1, 0.09], WOODEN, -a); const w = spot(s, side + Math.sign(side) * 0.35, 2.95), i = [x, y + 0.22, z]; across = [Math.cos(a), Math.sin(a)]; beam(w, i, 0.05, [0.15, 0.12, 0.1]); }
  yield;
  if (mine) { // the rails of the ore carts, where they have not been taken away or buried
    const y0 = (rnd(2, 493) - 0.5) * 1.2, lies = s => bumps(s / 16, seed, 494) > -0.18 && cave.depth(s) > 5, on = (s, y, up) => { const [x, z] = place(s, y); return [x, land.floor(cave, x, z, true) + up, z]; };
    for (let s = s0 + 5; s < s1 - 5; s += 1.5) { if (!lies(s)) continue; const a = place(s)[2]; across = [-Math.sin(a), Math.cos(a)]; for (const e of [-0.32, 0.32]) beam(on(s, y0 + e, 0.05), on(s + 1.52, y0 + e, 0.05), 0.1, RAIL, 0.055); for (const q of [0.3, 1.05]) beam(on(s + q, y0 - 0.6, -0.01), on(s + q, y0 + 0.6, -0.01), 0.09, times(OLD, 0.7 + 0.3 * rnd(Math.round(s * 9 + q * 9), 495)), 0.19); }
  }
  // ---- around each mouth: a heavy frame of timber, or boulders
  for (const [j, m] of mouths.entries()) {
    if (mine) {
      const s = m.s + m.on * 0.5, a = place(s)[2], tone = TIMBER; across = [-Math.sin(a), Math.cos(a)];
      for (const q of [0, 1.3]) for (const e of [-1, 1]) beam(spot(s + m.on * q, e * (m.half + 0.12), -0.4), spot(s + m.on * q, e * (m.half - 0.05), m.high - 0.05), 0.42, times(tone, 0.95 + 0.1 * e));
      for (const q of [0, 1.3]) beam(spot(s + m.on * q, -m.half - 0.7, m.high + 0.1), spot(s + m.on * q, m.half + 0.7, m.high + 0.1), 0.46, tone);
      for (let k = 0; k < 6; k++) beam(spot(s + m.on * 0.9, -m.half - 0.5 + 0.1 * rnd(k, 496), m.high + 0.42 + k * 0.27), spot(s + m.on * 0.9, m.half + 0.5 - 0.2 * rnd(k, 497), m.high + 0.42 + k * 0.27 + 0.05 * (rnd(k, 498) - 0.5)), 0.25, times(OLD, 0.75 + 0.35 * rnd(k + 9 * j, 499)), 0.09); // planks that hold back the slope
    }
    for (let k = 0; k <= 26; k++) { // where the hole meets the slope
      const t = k / 26, [c, u] = arch(t), y = c * m.half, up = u * m.high; let q = 0; for (; q < 11; q += 0.4) { const [x, z, , h] = place(m.s + m.on * q, y); if (land.drawn(x, z) > h + up + 0.1) break; }
      if (mine && up > 1.6) continue;
      const [x, z, , h] = place(m.s + m.on * q, y * 1.03), r = (0.36 + 0.55 * rnd(k + 30 * j, 500)) * (mine ? 0.7 : 1), shade = 0.82 + 0.3 * rnd(k + 30 * j, 501); let i = 0; mesh.blob(x * M, (h + up + 0.12) * M, z * M, r * 1.15 * M, r * M, r * 1.05 * M, 7, times(mix(GRANITE, LIMESTONE, mine ? 0.2 : 0.55), shade), ROCK, () => rnd(k * 31 + j * 997 + i++, 502));
    }
    yield;
  }

  // ---- all of it in one
  const more = mesh.a.length / 12, all = n + more, out = { position: new Float32Array(all * 3), normal: new Int8Array(all * 3), tint: new Uint8Array(all * 4), phase: new Int8Array(all), den: new Uint8Array(all * 4), index: null, glow }, deep = new Float32Array(more / 3);
  const shine = (i, x, y, z, light) => { const g = glow(x, y, z); out.den[i * 4] = light * 255; for (let k = 0; k < 3; k++) out.den[i * 4 + 1 + k] = Math.min(255, g[k] * 160); };
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { out.position[i * 3 + k] = P[i * 3 + k] * M + (k === 1 ? UP : 0); out.normal[i * 3 + k] = N[i * 3 + k] * 127; out.tint[i * 4 + k] = clamp(C[i * 3 + k], 0, 1) * 255; } out.tint[i * 4 + 3] = ROCK; out.phase[i] = over[i] * 127; shine(i, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], day[Math.floor(i / RING)]); if (i % 1500 === 1499) yield; }
  for (let i = 0; i < more; i++) { const v = i * 12, j = n + i, p = [0, 1, 2].map(k => mesh.a[v + k]), x = p[0] / M, z = p[2] / M; for (let k = 0; k < 3; k++) { out.position[j * 3 + k] = p[k]; out.normal[j * 3 + k] = clamp(mesh.a[v + 3 + k], -1, 1) * 127; out.tint[j * 4 + k] = clamp(mesh.a[v + 6 + k], 0, 1) * 255; } out.tint[j * 4 + 3] = mesh.a[v + 11]; out.phase[j] = 127; const { s } = cave.at(x, z); shine(j, x, p[1] / M, z, daylight(s)); if (i % 3 === 0) deep[i / 3] = mesh.a[v + 11] === SHINES ? 0 : cave.depth(s); if (i % 1500 === 1499) yield; }
  // two lists: what is seen from outside, without stone and timber far in, while there is a mountain to draw as well, and then everything
  const own = (list, all) => { for (let k = 0; k < deep.length; k++) if (all || deep[k] <= SEEN) list.push(n + k * 3, n + k * 3 + 1, n + k * 3 + 2); }; own(rough); own(index, true);
  out.near = rough.length; out.index = new Uint32Array(rough.length + index.length); out.index.set(rough); out.index.set(index, rough.length);
  return out;
}

/** land: T.endless. materials: from trackMaterials(). mouths: { uMouthAt, uMouthIn } of surface.js. */
export function createCaves(land, materials) {
  const { cave: material, mouths: holes, deep } = materials.caves, made = new Map(), jobs = [], light = new MeshBasicMaterial({ color: new Color(1, 1, 1), side: FrontSide, transparent: true, opacity: 0, fog: false, depthWrite: true });
  const first = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(9), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(9), 3)), material); first.visible = false; // never seen: with it the shader is made behind the loading screen. Without normals three.js would make another one, which does not compile
  let group, dark = 0; const tint = [0, 0, 0];
  function finish(cave, { position, normal, tint, phase, den, index, glow, near }) {
    const g = new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3, true)).setAttribute('tint', new BufferAttribute(tint, 4)).setAttribute('phase', new BufferAttribute(phase, 1, true)).setAttribute('den', new BufferAttribute(den, 4, true)).setIndex(new BufferAttribute(index, 1)); g.computeBoundingSphere();
    const mesh = new Mesh(g, material); mesh.matrixAutoUpdate = false; mesh.renderOrder = 1.9; group.add(mesh);
    const cards = cave.mouths.map(m => { // the way out, seen from inside
      const pts = [], add = (y, up) => { const [x, z, , h] = cave.place(m.s - m.on * 0.4, y); pts.push(x * METRE, (h + up) * METRE, z * METRE); }; add(0, 1.5); for (let k = 0; k <= 24; k++) { const [c, u] = arch(k / 24); add(c * (m.half + 0.5), k % 24 ? u * (m.high + 0.5) : -0.6); }
      const at = []; for (let k = 1; k <= 24; k++) at.push(0, ...(m.on > 0 ? [k + 1, k] : [k, k + 1])); at.push(0, ...(m.on > 0 ? [1, 25] : [25, 1]));
      const card = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(pts), 3)).setIndex(at), light); card.matrixAutoUpdate = false; card.renderOrder = 2.5; card.visible = false; group.add(card); return card;
    });
    made.set(cave, { mesh, cards, glow, near });
  }
  const drop = cave => { const o = made.get(cave); made.delete(cave); for (const m of [o.mesh, ...o.cards]) { m.removeFromParent(); m.geometry.dispose(); } };
  return {
    /** How used to the dark the eye is, 0 to 1. */
    get dark() { return dark; },
    /** The light of crystals and lamps where the truck is: [r, g, b]. */
    tint,
    into(parent) { group = parent; group.add(first); },
    light(sky) { light.color.setRGB(...sky.fog.map(v => Math.min(1, v * 1.12 + 0.04))); },
    /** x, z: the truck, eye: [x, height, z] of the camera, all in metres. at once: without waiting for the next pictures. */
    update(x, z, eye, once) {
      const near = land.caves(x, z, NEAR);
      for (const cave of made.keys()) { const [a, b, c, d] = cave.box; if (Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d)) > GONE) drop(cave); }
      for (const cave of near) if (!made.has(cave) && !jobs.some(j => j.cave === cave)) jobs.push({ cave, job: shape(cave, land) });
      const { under } = land, until = performance.now() + WORK; if (under) { const own = jobs.findIndex(j => j.cave === under); if (own > 0) jobs.unshift(...jobs.splice(own, 1)); }
      while (jobs.length && (once || performance.now() < until || under === jobs[0].cave)) { const { value, done } = jobs[0].job.next(); if (done) finish(jobs.shift().cave, value); }
      // which holes the hillside has: the two nearest to the eye
      const mouths = near.flatMap(c => (made.has(c) ? c.mouths : [])).sort((p, q) => Math.hypot(p.x - eye[0], p.z - eye[2]) - Math.hypot(q.x - eye[0], q.z - eye[2]));
      for (let k = 0; k < 2; k++) { const m = mouths[k]; if (m) { holes.uMouthAt.value[k].set(m.x * METRE, m.h * METRE + UP, m.z * METRE, 1); holes.uMouthIn.value[k].set(Math.cos(m.way), Math.sin(m.way), m.half * METRE, m.high * METRE); } else holes.uMouthIn.value[k].z = 0; }
      this.mouths = mouths.slice(0, 2);
      // light: only when truck and eye are both inside
      const depth = under ? Math.min(under.depth(under.at(x, z).s) + 3, under.depth(under.at(eye[0], eye[2]).s) + 5) : 0; dark = ease((depth - 3) / DARK); deep.value = dark; light.opacity = ease((dark - 0.5) * 2.4);
      if (dark > 0 && made.has(under)) made.get(under).glow(x, under.at(x, z).h + 1.6, z).forEach((v, k) => { tint[k] = v; });
      const within = under ? under.depth(under.at(x, z).s) : 0;
      for (const [cave, { mesh, cards, near: least }] of made) { mesh.visible = dark < 0.98 || cave === under; if (cave === under && within > FULL) mesh.geometry.setDrawRange(least, Infinity); else mesh.geometry.setDrawRange(0, least); for (const c of cards) c.visible = dark > 0.5 && cave === under; }
    },
    mouths: [],
    dispose() { for (const cave of [...made.keys()]) drop(cave); light.dispose(); first.geometry.dispose(); },
  };
}
