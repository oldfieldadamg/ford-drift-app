// What gives way around the dummy in the picture: seat foam, door padding, console, carpet and dash close around whatever is pressed into them, instead of running through it.
// ride.js works out how deep the dummy goes in, against flat pieces and a coarse net. Here each corner of the drawn car that would lie inside the dummy goes along a fixed way of its own, away from the middle of the driver, until it is out.
// The graphics card does it (GIVE); giving() is the same in JavaScript, for the checks.
import { SKIN, outside } from '../../../app/src/crash/dummy/skin.js';
import { GLASS, LACQUER, LENS } from '../../../app/src/crash/car-file.js';
import { seatAt } from '../../../app/src/crash/dummy/cabins.js';

/** The drawn dummy as round bodies: those of skin.js that fit its shape, and others for head, hands, thighs, shins and feet, fitted to it (on average within 8 mm). Rods: [part, a, b, radius at a, radius at b]. */
const both = l => l.flatMap(([part, a, b, r, r2]) => [[part + 'L', a, b, r, r2], [part + 'R', [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], r, r2]]);
const ODD = /^(head|hand|thigh)/, RODS = [
  ...SKIN.filter(s => !s.half && !ODD.test(s.part)).map(s => [s.part, s.a, s.b, s.r, s.r2 ?? s.r]),
  ['head', [0, 0.037, -0.019], [0, 0.012, 0.020], 0.077, 0.082], ['head', [0, -0.030, 0.043], [0, -0.070, 0.044], 0.055, 0.034], ['head', [0, -0.035, -0.010], [0, -0.070, -0.012], 0.050, 0.035],
  ...both([['hand', [0, 0.077, 0], [0, -0.010, 0.002], 0.028, 0.040], ['hand', [0, -0.010, 0.002], [0.004, -0.090, 0.012], 0.042, 0.022], ['hand', [-0.026, 0.0, 0.030], [-0.026, -0.06, 0.042], 0.022, 0.016],
    ['thigh', [0, 0.123, -0.005], [0, -0.096, 0.001], 0.077, 0.066], ['thigh', [0, -0.096, 0.001], [0, -0.199, 0.004], 0.066, 0.058],
    ['shin', [0, 0.165, -0.002], [0, 0.0, -0.007], 0.048, 0.052], ['shin', [0, 0.0, -0.007], [0, -0.215, 0.002], 0.052, 0.034],
    ['foot', [0, -0.018, -0.075], [0.003, -0.024, 0.02], 0.043, 0.040], ['foot', [0.003, -0.024, 0.02], [0.005, -0.028, 0.110], 0.040, 0.044], ['foot', [0, 0.02, -0.045], [0, -0.01, -0.06], 0.040, 0.050]]),
], BOXES = SKIN.filter(s => s.half);
export const COUNT = RODS.length;
/** The most anything gives way in the picture, m. */
export const DEEP = 0.3;
/** Layers of the skin of the dummy and of what lies on it, m; how soft the edge of a dent is, m; the most steps toward the outside. */
const GAP = 0.005, SOFT = 0.007, STEPS = 11;

/** All bodies where they are now, for the shader and for giving(): rods a, b: [x, y, z, radius]; boxes to: the world into the box's axes, columns of a 4 x 4; half: half its size without the round edge, and that. parts: name -> { elements } of its matrix. sunk: how far the ribs are in. */
export function bulk(parts, sunk, to = { a: RODS.map(() => new Float32Array(4)), b: RODS.map(() => new Float32Array(4)), to: BOXES.map(() => new Float32Array(16)), half: BOXES.map(({ half, round }) => new Float32Array([...half.map(h => h - round), round])) }) {
  const put = (o, e, [x, y, z], r) => { o[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; o[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; o[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; o[3] = r; };
  RODS.forEach(([part, a, b, r, r2], i) => { const e = parts[part].elements; put(to.a[i], e, a, r); put(to.b[i], e, b, r2); });
  BOXES.forEach(({ part, at, half, round, front }, i) => { const e = parts[part].elements, m = to.to[i], in1 = front ? sunk : 0, c = [at[0], at[1], at[2] - in1 / 2]; to.half[i][2] = half[2] - round - in1 / 2; for (let k = 0; k < 3; k++) { for (let a = 0; a < 3; a++) m[a * 4 + k] = e[k * 4 + a]; m[12 + k] = -(e[k * 4] * e[12] + e[k * 4 + 1] * e[13] + e[k * 4 + 2] * e[14]) - c[k]; m[k * 4 + 3] = 0; } m[15] = 1; });
  return to;
}
const o = [0, 0, 0], rod = { a: null, b: null, r: 0, r2: 0 }, box = { at: [0, 0, 0], half: [0, 0, 0], round: 0 };
/** How far a place of the world is outside the dummy, m. */
export function far(all, x, y, z) {
  let d = 9; for (let i = 0; i < RODS.length; i++) { rod.a = all.a[i]; rod.b = all.b[i]; rod.r = rod.a[3]; rod.r2 = rod.b[3]; d = Math.min(d, outside(rod, x, y, z, o)); }
  for (let i = 0; i < BOXES.length; i++) { const m = all.to[i], h = all.half[i]; box.round = h[3]; for (let a = 0; a < 3; a++) box.half[a] = h[a] + h[3]; d = Math.min(d, outside(box, m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], o)); }
  return d;
}
/** How far a corner at p goes along w, m. layer: the fourth number of `into`. */
export function giving(all, p, w, layer) {
  const d0 = far(all, ...p); if (d0 > 0.03 || layer <= 0) return 0; const gap = GAP + (1 - layer) * 0.03, want = gap + SOFT * Math.log(1 + Math.exp((d0 - gap) / SOFT)); let s = 0;
  for (let i = 0; i < STEPS && s < DEEP; i++) { const d = i ? far(all, p[0] + w[0] * s, p[1] + w[1] * s, p[2] + w[2] * s) : d0; if (d > want - 0.0008) break; s += Math.max(0.0015, want - d); } return Math.min(s, DEEP);
}
export const GIVE = `
uniform vec4 uRodA[${COUNT}], uRodB[${COUNT}], uBoxHalf[${BOXES.length}]; uniform mat4 uBoxTo[${BOXES.length}]; uniform mat3 uAxes; attribute vec4 aInto;
float bulk(vec3 p) { float d = 9.0;
  for (int i = 0; i < ${COUNT}; i++) { vec3 a = uRodA[i].xyz, ab = uRodB[i].xyz - a, q = p - a; float h = clamp(dot(q, ab) / dot(ab, ab), 0.0, 1.0); d = min(d, length(q - ab * h) - mix(uRodA[i].w, uRodB[i].w, h)); }
  for (int i = 0; i < ${BOXES.length}; i++) { vec3 q = abs((uBoxTo[i] * vec4(p, 1.0)).xyz) - uBoxHalf[i].xyz; d = min(d, length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - uBoxHalf[i].w); }
  return d; }
/** xyz: which way is out of the dummy; w: how far the corner went. */
vec4 give(inout vec3 p) {
  if (aInto.w <= 0.0) return vec4(0.0); float d0 = bulk(p); if (d0 > 0.03) return vec4(0.0);
  vec3 w = normalize(uAxes * aInto.xyz), p0 = p; float gap = ${GAP} + (1.0 - aInto.w) * 0.03, want = gap + ${SOFT} * log(1.0 + exp((d0 - gap) / ${SOFT})), s = 0.0, d = d0;
  for (int i = 0; i < ${STEPS}; i++) { if (d > want - 0.0008 || s >= ${DEEP}) break; s += max(0.0015, want - d); d = bulk(p0 + w * s); }
  s = min(s, ${DEEP}); p = p0 + w * s; const float e = 0.004; float b = bulk(p); return vec4(normalize(vec3(bulk(p + vec3(e, 0.0, 0.0)) - b, bulk(p + vec3(0.0, e, 0.0)) - b, bulk(p + vec3(0.0, 0.0, e)) - b) + 1e-6), s); }`;

/** The middle of the seated driver, from the feet over knees and hip to the head: what gives way goes away from it. */
export function spine(cab) {
  const { hip: [hy, hz] } = seatAt(cab), lean = cab.lean[1] * Math.PI / 180, floor = cab.fixed.filter(f => f[0] === 'floor').at(-1)[2][0], up = l => [cab.x, hy + 0.03 + l * Math.cos(lean), hz - 0.02 - l * Math.sin(lean)];
  return [[cab.x, floor[1] + 0.16, floor[0] + 0.02], [cab.x, hy + 0.14, hz + 0.40], [cab.x, hy + 0.06, hz + 0.06], up(0.42), [cab.x, hy + 0.66, up(0.6)[2] + 0.05]];
}
/** Which way a corner of the car at rest gives way: mostly along that axis of the car along which it is farthest from the middle of the driver, so that a door goes outward and a floor down also in their corners. Fourth: how far it is from there, m. */
export function into(line, x, y, z) {
  let best = 1e9, w = [0, -1, 0]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], ab = line[i].map((v, k) => v - a[k]), q = [x - a[0], y - a[1], z - a[2]], h = Math.max(0, Math.min(1, (q[0] * ab[0] + q[1] * ab[1] + q[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2))), e = q.map((v, k) => v - ab[k] * h), l = Math.hypot(...e); if (l < best) { best = l; w = e; } }
  if (best < 1e-4) return [0, -1, 0, 0]; w = w.map(v => (v / best) ** 3); const l = Math.hypot(...w); return [...w.map(v => v / l), best];
}

/** Splits the coarse triangles around the driver, so that a dent has corners to bend at, and says for each corner which way it gives way (`into`, four numbers; the fourth: 1 what lies inside, less the paint behind it, which stays a little farther out). Both triangles of an edge split it at the same place, so nothing tears open. */
export function refine(car, cab, { fine = 0.042, near = 0.42, wide = 0.1 } = {}) {
  const line = spine(cab), { door, floor, fixed, rail } = cab, top = rail.y + 0.12, lo = [-door.x - 0.3, floor - 0.03, cab.pillar.z - 0.15], hi = [door.x + 0.3, top, Math.max(...fixed.flatMap(f => f[2].map(p => p[0]))) + 0.1];
  const inside = i => { for (let a = 0; a < 3; a++) { const v = pos[i * 3 + a]; if (v < lo[a] || v > hi[a]) return false; } return true; }, hard = k => k === GLASS || k === LENS;
  const pos = Array.from(car.pos), nor = Array.from(car.nor), col = Array.from(car.col), kind = Array.from(car.kind), part = Array.from(car.part), held = Array.from(car.held); let idx = Array.from(car.idx);
  const doors = car.parts.map(p => p.group === 'doorL'), mids = new Map(), long = (a, b) => { const l = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]); if (l < fine) return 0; const m = [0, 1, 2].map(k => (pos[a * 3 + k] + pos[b * 3 + k]) / 2); if (m.some((v, k) => v < lo[k] - l / 2 || v > hi[k] + l / 2)) return 0; const d = into(line, ...m)[3] - l / 2; return l > (d < near ? fine : wide + Math.max(0, d - near) * 0.3) ? l : 0; };
  const mid = (a, b) => { const key = a < b ? a * 4194304 + b : b * 4194304 + a; let m = mids.get(key); if (m !== undefined) return m; m = kind.length; mids.set(key, m); for (let k = 0; k < 3; k++) pos.push((pos[a * 3 + k] + pos[b * 3 + k]) / 2); const q = [0, 1, 2].map(k => nor[a * 3 + k] + nor[b * 3 + k]), l = Math.hypot(...q) || 1; for (let k = 0; k < 3; k++) nor.push(Math.round(q[k] / l * 127)); for (let k = 0; k < 3; k++) col.push(Math.round((col[a * 3 + k] + col[b * 3 + k]) / 2)); kind.push(kind[a]); part.push(part[a]); held.push(held[a]); return m; };
  for (let turn = 0; turn < 7; turn++) {
    const next = []; let split = 0;
    for (let t = 0; t < idx.length; t += 3) {
      let a = idx[t], b = idx[t + 1], c = idx[t + 2]; if (hard(kind[a]) || (kind[a] === LACQUER && !doors[part[a]]) || held[a] === 2) { next.push(a, b, c); continue; } let ab = long(a, b), bc = long(b, c), ca = long(c, a); const many = !!ab + !!bc + !!ca; if (!many) { next.push(a, b, c); continue; } split++;
      if (many === 3) { const p = mid(a, b), q = mid(b, c), r = mid(c, a); next.push(a, p, r, p, b, q, r, q, c, p, q, r); continue; }
      while (many === 1 ? !ab : ab && bc ? false : true) { [a, b, c] = [b, c, a]; [ab, bc, ca] = [bc, ca, ab]; }
      if (many === 1) { const p = mid(a, b); next.push(a, p, c, p, b, c); } else { const p = mid(a, b), q = mid(b, c); next.push(p, b, q); if (Math.hypot(pos[a * 3] - pos[q * 3], pos[a * 3 + 1] - pos[q * 3 + 1], pos[a * 3 + 2] - pos[q * 3 + 2]) < Math.hypot(pos[p * 3] - pos[c * 3], pos[p * 3 + 1] - pos[c * 3 + 1], pos[p * 3 + 2] - pos[c * 3 + 2])) next.push(a, p, q, a, q, c); else next.push(a, p, c, p, q, c); }
    }
    idx = next; if (!split) break;
  }
  const n = kind.length, ways = new Int8Array(n * 4); for (let i = 0; i < n; i++) if (!hard(kind[i]) && held[i] !== 2 && inside(i)) { const w = into(line, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); for (let a = 0; a < 3; a++) ways[i * 4 + a] = Math.round(w[a] * 127); ways[i * 4 + 3] = kind[i] === LACQUER ? 89 : 127; }
  return { ...car, count: n, pos: Float32Array.from(pos), nor: Int8Array.from(nor), col: Uint8Array.from(col), kind: Uint8Array.from(kind), part: car.part.constructor.from(part), held: Uint8Array.from(held), idx: Uint32Array.from(idx), into: ways };
}
