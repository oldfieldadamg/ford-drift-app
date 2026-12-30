// What gives way around the dummy in the picture: seat foam, door padding, console, carpet and dash close around whatever is pressed into them, instead of running through it.
// ride.js works out how deep the dummy goes in, against flat pieces and a coarse net. Here each corner of the drawn car that would lie inside the dummy goes along a fixed way of its own, away from the middle of the driver, until it is out.
// The graphics card does it (GIVE); giving() is the same in JavaScript, for the checks.
import { GLASS, LACQUER, LENS } from '../../../app/src/crash/car-file.js';
import { seating } from '../../../app/src/crash/dummy/cabins.js';

/** The drawn dummy as rods with round ends, fitted to its shape (on average within 9 mm): [part, a, b, radius at a, radius at b], in the part's own axes. */
const both = l => l.flatMap(([part, a, b, r, r2]) => [[part + 'L', a, b, r, r2], [part + 'R', [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], r, r2]]);
const RODS = [
  ['head', [0, 0.037, -0.019], [0, 0.012, 0.020], 0.077, 0.082], ['head', [0, -0.030, 0.043], [0, -0.070, 0.044], 0.055, 0.034], ['head', [0, -0.035, -0.010], [0, -0.070, -0.012], 0.050, 0.035], ['neck2', [0, -0.05, 0], [0, 0.05, 0], 0.045, 0.045],
  ['thorax', [-0.059, 0.045, 0.014], [0.059, 0.045, 0.014], 0.112, 0.112], ['thorax', [-0.058, -0.05, 0.013], [0.058, -0.05, 0.013], 0.108, 0.108], ['thorax', [0.003, 0.17, -0.005], [0.150, 0.116, -0.018], 0.042, 0.046], ['thorax', [-0.003, 0.17, -0.005], [-0.150, 0.116, -0.018], 0.042, 0.046],
  ['abdomen', [-0.048, 0, 0.004], [0.048, 0, 0.004], 0.112, 0.112], ['pelvis', [-0.087, -0.018, -0.007], [0.087, -0.018, -0.007], 0.103, 0.103],
  ...both([['thigh', [0, 0.123, -0.005], [0, -0.096, 0.001], 0.077, 0.066], ['thigh', [0, -0.096, 0.001], [0, -0.199, 0.004], 0.066, 0.058]]),
  ...both([['upperarm', [0, 0.115, 0], [0, -0.115, 0], 0.047, 0.043], ['forearm', [0, 0.095, 0], [0, -0.118, 0], 0.041, 0.031], ['hand', [0, 0.077, 0], [0, -0.010, 0.002], 0.028, 0.040], ['hand', [0, -0.010, 0.002], [0.004, -0.090, 0.012], 0.042, 0.022],
    ['shin', [0, 0.165, -0.002], [0, 0.0, -0.007], 0.048, 0.052], ['shin', [0, 0.0, -0.007], [0, -0.215, 0.002], 0.052, 0.034],
    ['foot', [0, -0.018, -0.075], [0.003, -0.024, 0.02], 0.043, 0.040], ['foot', [0.003, -0.024, 0.02], [0.005, -0.028, 0.110], 0.040, 0.044], ['foot', [0, 0.02, -0.045], [0, -0.01, -0.06], 0.040, 0.050]]),
];
export const COUNT = RODS.length, TRUNK = 10;
/** The most anything gives way in the picture, m. */
export const DEEP = 0.32;
/** GAP: between the dummy and what gives way, m. PULL: how steep the sides of a dent are: what is beside the dummy is pulled along like cloth. PAST: how far beyond a surface the near side of an arm or a leg may be, m, until it counts as being on the other side; over the next FADE it lets go. */
const GAP = 0.006, PULL = 1.3, PAST = 0.06, FADE = 0.04, TURNS = 3, TIP = Math.sqrt(1 + PULL * PULL);

/** All rods where they are now, for the shader and for giving(): { a, b: [x, y, z, radius] }. parts: name -> { elements } of its matrix. sunk: how far the ribs are in. away: names of parts that have left the car, which push nothing in it. */
export function bulk(parts, sunk, away, to = { a: RODS.map(() => new Float32Array(4)), b: RODS.map(() => new Float32Array(4)) }) {
  const put = (o, e, [x, y, z], r) => { o[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; o[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; o[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; o[3] = r; };
  RODS.forEach(([part, a, b, r, r2], i) => { const e = parts[part].elements, off = away?.has(part) ? -1 : 0, in1 = part === 'thorax' && i === 5 ? sunk / 2 : 0; put(to.a[i], e, a, off || r - in1); put(to.b[i], e, b, off || r2 - in1); });
  return to;
}
/** How far a place of the world is outside the dummy, m; many: of its first rods only, TRUNK for head to hips. */
export function far(all, x, y, z, many = COUNT) { let d = 9; for (let i = 0; i < many; i++) { const a = all.a[i], b = all.b[i]; if (a[3] < 0) continue; const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); d = Math.min(d, Math.hypot(px - bx * h, py - by * h, pz - bz * h) - a[3] - (b[3] - a[3]) * h); } return d; }
/**
 * How far a corner at p goes along w, m, so that it lies behind every rod that is pressed into its surface, or on the slope of the dent beside it: over all places b of the rods the most of (how far b is along w) - PULL x (how far b is beside that line).
 * For a round end of radius R in the depth T and r beside the line that is T + sqrt(R^2 - r^2) in the middle and T + TIP R - PULL r on the slope, which starts at r = R PULL / TIP; where along the rod it is most follows from its derivative. layer: the fourth number of `into`; below 0 only the first TRUNK rods count, from the head to the pelvis.
 */
export function giving(all, p, w, layer) {
  if (!layer) return 0; const gap = GAP + (1 - Math.abs(layer)) * 0.03, many = layer < 0 ? TRUNK : COUNT; let s = 0;
  for (let turn = 0; turn < TURNS; turn++) { const was = s; for (let i = 0; i < many; i++) { const a = all.a[i], b = all.b[i]; if (a[3] < 0) continue;
    const q = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], T0 = q[0] * w[0] + q[1] * w[1] + q[2] * w[2], dT = d[0] * w[0] + d[1] * w[1] + d[2] * w[2], l = q.map((v, k) => v - w[k] * T0), e = d.map((v, k) => v - w[k] * dT), L = Math.max(1e-4, Math.hypot(...e)), g = (dT + TIP * (b[3] - a[3])) / L, u0 = (l[0] * e[0] + l[1] * e[1] + l[2] * e[2]) / L, m = Math.sqrt(Math.max(0, l[0] ** 2 + l[1] ** 2 + l[2] ** 2 - u0 * u0));
    const u = Math.abs(g) < PULL * 0.999 ? m * g / Math.sqrt(PULL * PULL - g * g) : g > 0 ? 9 : -9, h = Math.max(0, Math.min(1, (u - u0) / L)), T = T0 + dT * h, r = Math.hypot(l[0] + e[0] * h, l[1] + e[1] * h, l[2] + e[2] * h), R = a[3] + (b[3] - a[3]) * h + gap, past = T - R - s - PAST; if (past >= FADE) continue;
    const to = (r < R * PULL / TIP ? T + Math.sqrt(R * R - r * r) : T + TIP * R - PULL * r) * (past > 0 ? 1 - past / FADE : 1); if (to > s) s = to; } if (s === was) break; }
  return Math.min(s, DEEP);
}
const f = v => v.toFixed(4);
export const GIVE = `
uniform vec4 uRodA[${COUNT}], uRodB[${COUNT}]; uniform mat3 uAxes; attribute vec4 aInto;
float giving(vec3 p, vec3 w, float gap, int many) { float s = 0.0;
  for (int turn = 0; turn < ${TURNS}; turn++) { float was = s; for (int i = 0; i < many; i++) { vec4 a = uRodA[i], b = uRodB[i]; if (a.w < 0.0) continue;
    vec3 q = a.xyz - p, d = b.xyz - a.xyz; float T0 = dot(q, w), dT = dot(d, w); vec3 l = q - w * T0, e = d - w * dT; float L = max(1e-4, length(e)), g = (dT + ${f(TIP)} * (b.w - a.w)) / L, u0 = dot(l, e) / L, m = sqrt(max(0.0, dot(l, l) - u0 * u0));
    float u = abs(g) < ${f(PULL * 0.999)} ? m * g / sqrt(${f(PULL * PULL)} - g * g) : g > 0.0 ? 9.0 : -9.0, h = clamp((u - u0) / L, 0.0, 1.0), T = T0 + dT * h, r = length(l + e * h), R = mix(a.w, b.w, h) + gap, past = T - R - s - ${f(PAST)}; if (past >= ${f(FADE)}) continue;
    s = max(s, (r < R * ${f(PULL / TIP)} ? T + sqrt(max(0.0, R * R - r * r)) : T + ${f(TIP)} * R - ${f(PULL)} * r) * (1.0 - clamp(past / ${f(FADE)}, 0.0, 1.0))); } if (s == was) break; }
  return min(s, ${f(DEEP)}); }
/** Moves p, and turns n, the way its surface faces, as the dent does. */
void give(inout vec3 p, inout vec3 n) {
  if (aInto.w == 0.0) return; vec3 w = normalize(uAxes * aInto.xyz); int many = aInto.w < 0.0 ? ${TRUNK} : ${COUNT}; float gap = ${f(GAP)} + (1.0 - abs(aInto.w)) * 0.03, s = giving(p, w, gap, many); if (s <= 0.0) return;
  vec3 x = normalize(cross(n, abs(n.y) < 0.8 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), y = cross(n, x); const float e = 0.008; vec3 X = x * e + w * (giving(p + x * e, w, gap, many) - s), Y = y * e + w * (giving(p + y * e, w, gap, many) - s), m = cross(X, Y); float l = length(m); if (l > 1e-9) { m /= l; n = dot(m, n) < 0.0 && dot(m, w) * dot(n, w) < 0.0 ? -m : m; }
  p += w * s; }`;

/** The middle of the seated driver, from the toes over ankles, knees and hip to the head: what gives way goes away from it. Each: [x, y, z, half as wide as the driver is there]; both legs count as one that is broad. flat, ground: up to where the floor is flat, and its height. */
export function spine(cab) {
  const sits = seating(cab), [, hy, hz] = sits.hip, [, ay, az] = sits.feet.L, [, sy, sz] = sits.soles.L, lean = cab.lean[1] * Math.PI / 180, up = (l, wide) => [cab.x, hy + 0.03 + l * Math.cos(lean), hz - 0.02 - l * Math.sin(lean), wide];
  const y = ay - hy, z = az - hz, l = Math.hypot(y, z), p = (LEG[0] ** 2 - LEG[1] ** 2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, LEG[0] ** 2 - p * p)); // the knee, above the line from hip to ankle
  const [[flat, ground]] = cab.fixed.filter(f => f[0] === 'floor').at(-1)[2];
  return Object.assign([[cab.x, ay + sy * 0.13, az + sz * 0.13, 0.2], [cab.x, ay, az, 0.16], [cab.x, hy + (y * p + z * h) / l, hz + (z * p - y * h) / l, 0.14], [cab.x, hy + 0.06, hz, 0.12], up(0.42, 0.12), [cab.x, hy + 0.66, up(0.6)[2] + 0.05, 0]], { flat, ground });
}
const LEG = [0.389, 0.407]; // m: hip to knee, knee to ankle, as in figure.js
/** Which way a corner of the car at rest gives way: against the way its surface faces (n: squares of the parts of its direction), on the side of the driver that it is on. So a floor goes down and a dash forward. Fourth: how far it is from the middle of the driver, m. */
export function into(line, x, y, z, n = [1 / 3, 1 / 3, 1 / 3], what = '') {
  let best = 1e9, w = [0, -1, 0]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], ay = b[1] - a[1], az = b[2] - a[2], h = Math.max(0, Math.min(1, ((y - a[1]) * ay + (z - a[2]) * az) / (ay * ay + az * az))), dx = x - a[0], wide = a[3] + (b[3] - a[3]) * h, e = [Math.max(0, Math.abs(dx) - wide), y - a[1] - ay * h, z - a[2] - az * h], l = Math.hypot(...e); if (l < best) { best = l; w = e; w[0] *= dx < 0 ? -1 : 1; if (!w[0]) w[0] = dx < 0 ? -1e-6 : 1e-6; } }
  const knee = line[2], hip = line[3], x0 = line[0][0], low = z < knee[2] - 0.05 && y < hip[1] + 0.3, out = (...v) => { const l = Math.hypot(...v); return [...v.map(q => q / l), best]; }, aside = x < x0 ? -1 : 1;
  // neighbors have to go the same way, or what lies between them is pulled across the dummy, so where the cabin has many small faces the way is one for all:
  if (what === 'door' && x > x0) return out(1, 0, 0);
  if (what === 'seat') { const back = z > hip[2] ? 0 : Math.max(0, Math.min(1, (y - hip[1] + 0.08) / 0.16)); const skirt = z < hip[2] + 0.2 ? 0 : Math.max(0, Math.min(1, (hip[1] - 0.13 - y) / 0.08)); return out(aside * 0.25 * Math.max(0, Math.min(1, (Math.abs(x - x0) - 0.12) / 0.1)), Math.max(back, skirt) - 1.1, -Math.max(back, skirt)); } // the cushion down, the backrest back, and what is under the cushion's front edge, where the calves are, back too
  if (z < hip[2] - 0.28 && y > hip[1] && y < hip[1] + 0.58 && Math.abs(x - x0) < 0.3) return out(0, 0, -1); // a wall behind the seats
  if (y < line.ground + 0.05 && z < line.flat) return out(0, -1, 0); // the floor
  if (low && x < x0 - 0.14) return out(-0.6, -0.8, 0); // the console aside and down
  if (z > knee[2] - 0.05 && y > hip[1] + 0.1) return out(0, 0, 1); // the dash forward
  if (z > knee[2] - 0.05 && x < x0 - 0.14 && y > line.ground + 0.08) return out(-1, 0, 0.3); // what is beside the shins, to the middle of the car
  if (low && x > x0 + 0.2 && y > hip[1] - 0.2) w[1] = 0; else if (low) w[1] = -Math.abs(w[1]); // the door outward only, armrest and all
  if (z > knee[2] - 0.05) w[2] = Math.abs(w[2]); // the dash and what is under it never toward the seat
  w = w.map((v, k) => Math.sign(v) * (Math.abs(v) + 0.02) ** 2 * (0.03 + n[k])); const l = Math.hypot(...w) || 1; return [...w.map(v => v / l), best];
}

/** Splits the coarse triangles around the driver, so that a dent has corners to bend at, and says for each corner which way it gives way (`into`, four numbers; the fourth: 1 what lies inside, less the paint behind it, which stays a little farther out). Both triangles of an edge split it at the same place, so nothing tears open. */
export function refine(car, cab, { fine = 0.042, near = 0.40, wide = 0.1 } = {}) {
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
  if (cab.well) { // the footwell goes on to where the feet stand
    const { from, wall } = cab.well, [[z0, y0], [z1, y1]] = fixed.filter(f => f[0] === 'floor').at(-1)[2], ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    for (let i = 0; i < kind.length; i++) { const p = i * 3, x = Math.abs(pos[p] - cab.x), y = pos[p + 1], z = pos[p + 2]; if (held[i] || kind[i] === LACQUER || hard(kind[i]) || x > 0.34 || y < lo[1] || y > y1 + 0.08 || z < from || z > wall + 0.05) continue; const to = z0 + (z1 - z0) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) + 0.012 - Math.max(0, wall - z) * 0.15; if (to > z) pos[p + 2] += (to - z) * (1 - ease((x - 0.28) / 0.06)) * (1 - ease((y - y1) / 0.08)); }
  }
  const n = kind.length, ways = new Int8Array(n * 4), at = new Map(), mine = [], faces = []; // corners at one place go one way, whatever their surfaces face, or an edge would open
  for (let i = 0; i < n; i++) if (!hard(kind[i]) && held[i] !== 2 && inside(i)) { const p = i * 3, key = (Math.round((pos[p] + 4) * 4000) * 32768 + Math.round((pos[p + 1] + 4) * 4000)) * 65536 + Math.round((pos[p + 2] + 4) * 4000); let k = at.get(key); if (k === undefined) { k = faces.length; at.set(key, k); faces.push([0, 0, 0]); } mine.push(i, k); const f = faces[k], l = nor[p] ** 2 + nor[p + 1] ** 2 + nor[p + 2] ** 2 || 1; for (let a = 0; a < 3; a++) f[a] += nor[p + a] ** 2 / l; }
  for (let j = 0; j < mine.length; j += 2) { const i = mine[j], f = faces[mine[j + 1]], l = f[0] + f[1] + f[2] || 1, w = into(line, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], f.map(v => v / l), held[i] === 1 || held[i] === 4 ? 'seat' : doors[part[i]] ? 'door' : ''); for (let a = 0; a < 3; a++) ways[i * 4 + a] = Math.round(w[a] * 127); ways[i * 4 + 3] = kind[i] === LACQUER ? 89 : (held[i] === 1 || held[i] === 4) && pos[i * 3 + 1] > line[3][1] + 0.08 ? -127 : 127; } // an arm beside the backrest does not push it back
  for (let i = 0; i < n; i++) if (held[i] === 2) { for (let a = 0; a < 3; a++) ways[i * 4 + a] = Math.round(cab.wheel.axis[a] * -127); ways[i * 4 + 3] = -127; } // the wheel's rim bends away from chest and head, not from the hands that hold it
  return { ...car, count: n, pos: Float32Array.from(pos), nor: Int8Array.from(nor), col: Uint8Array.from(col), kind: Uint8Array.from(kind), part: car.part.constructor.from(part), held: Uint8Array.from(held), idx: Uint32Array.from(idx), into: ways };
}
