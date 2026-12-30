// Bends a model with the points of its soft body. Each corner of the model hangs on the four nearest points of its own panel; each point says where it is and how the metal around it is turned and stretched.
// The graphics card does the work, so any three.js material can be bent: material.onBeforeCompile = bend.into(...).
import { DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three';
import { HOLD, NEAR, groupsOf, holders, turns } from './hang.js';

const WIDE = 128; // pixels a row
/** Rows after the points: 4 wheels, 4 hubs, the back axle, then the parts that come off. */
export const WHEEL = 0, HUB = 4, AXLE = 8, LOOSE = 9;

export function createBend(car, film) {
  const { n, rest, group } = film, bits = car.parts.map((p, i) => (p.bit ? i : -1)).filter(i => i >= 0), rows = n + LOOSE + car.parts.length;
  // ---- which points a corner hangs on
  const of = groupsOf(group);
  const at = new Uint16Array(car.count * HOLD), share = new Uint8Array(car.count * HOLD), loose = new Uint16Array(car.count);
  for (let i = 0; i < car.count; i++) {
    const id = car.part[i], { group: g, bit } = car.parts[id], m = g.match(/^(wheel|hub)(\d)$/);
    loose[i] = bit ? n + LOOSE + id : 0;
    if (m || g === 'axle') { at[i * HOLD] = n + (m ? (m[1] === 'wheel' ? WHEEL : HUB) + +m[2] : AXLE); share[i * HOLD] = 255; continue; }
    const { who, share: w } = holders(rest, of.get(g), car.pos[i * 3], car.pos[i * 3 + 1], car.pos[i * 3 + 2]);
    let left = 255; for (let k = HOLD - 1; k >= 0; k--) { const v = k ? Math.round(w[k] * 255) : left; share[i * HOLD + k] = v; left -= v; at[i * HOLD + k] = who[k]; }
  }
  // ---- neighbours of each point, and the inverse of their spread at rest
  const { near, back, weigh, lost, sides } = turns(rest, group, of, film.flat);
  const high = Math.ceil(rows * 3 / WIDE), data = new Float32Array(WIDE * high * 4), map = new DataTexture(data, WIDE, high, RGBAFormat, FloatType); map.minFilter = map.magFilter = NearestFilter; map.generateMipmaps = false;
  const now = new Float32Array(n * 3), uniforms = { uBend: { value: map } }, F = new Float64Array(9), bent = new Float32Array(n);
  /** One row triple: x' = M (x - rest) + place, kept as M and the place of 0. extra: strain, or whether a part is loose. */
  const row = (r, M, px, py, pz, x0, y0, z0, extra) => { let o = r * 12; for (let a = 0; a < 3; a++) { const [q, s, t] = [M[a * 3], M[a * 3 + 1], M[a * 3 + 2]]; data[o] = q; data[o + 1] = s; data[o + 2] = t; data[o + 3] = [px, py, pz][a] - q * x0 - s * y0 - t * z0; o += 4; } void extra; };
  const strain = new DataTexture(new Float32Array(WIDE * Math.ceil(rows / WIDE) * 4), WIDE, Math.ceil(rows / WIDE), RGBAFormat, FloatType); strain.minFilter = strain.magFilter = NearestFilter; uniforms.uStrain = { value: strain };
  const worst = new Float32Array(n); // the most a point has been bent up to the time shown: found once for each picture of the film
  const [low, right, top1] = ['engine0L', 'engine0R', 'engine1L'].map(q => film.names.indexOf(q)), block = p => frame(way(p, right, low), way(p, low, top1)); // the engine only turns
  const matrixAt = (i, p) => {
    if (group[i] === 'engine') { bent[i] = 0; return times(block(p), transpose(block(rest))); }
    F.fill(0); const o = i * 3;
    for (let k = i * NEAR; k < (i + 1) * NEAR; k++) { const j = near[k] * 3; if (j < 0) break; const w = weigh[k], a = p[j] - p[o], b = p[j + 1] - p[o + 1], c = p[j + 2] - p[o + 2], x = w * (rest[j] - rest[o]), y = w * (rest[j + 1] - rest[o + 1]), z = w * (rest[j + 2] - rest[o + 2]); F[0] += a * x; F[1] += a * y; F[2] += a * z; F[3] += b * x; F[4] += b * y; F[5] += b * z; F[6] += c * x; F[7] += c * y; F[8] += c * z; }
    const B = i * 9, M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M[r * 3 + c] = F[r * 3] * back[B + c] + F[r * 3 + 1] * back[B + 3 + c] + F[r * 3 + 2] * back[B + 6 + c];
    // what the neighbours cannot say, mostly across a flat panel, only turns with it: so at rest every corner is where the file has it
    const e = i * 6, along = [0, 3].map(q => [0, 3, 6].map(r => M[r] * sides[e + q] + M[r + 1] * sides[e + q + 1] + M[r + 2] * sides[e + q + 2])), N = times(frame(along[0], along[1]), transpose(frame(sides.subarray(e, e + 3), sides.subarray(e + 3, e + 6)))), L = times(N, lost.subarray(B, B + 9)); for (let r = 0; r < 9; r++) M[r] += L[r];
    // a point whose panel is nearly flat, or folded flat: what is missing across it is added, square to the rest
    const cols = [0, 1, 2].map(c => Math.hypot(M[c], M[c + 3], M[c + 6]));
    for (let c = 0; c < 3; c++) if (cols[c] < 0.62) { const [a, b] = [(c + 1) % 3, (c + 2) % 3], u = [M[a], M[a + 3], M[a + 6]], v = [M[b], M[b + 3], M[b + 6]], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...x) || 1, add = 0.62 - cols[c]; for (let r = 0; r < 3; r++) M[r * 3 + c] += x[r] / l * add; }
    else if (cols[c] > 1.5) for (let r = 0; r < 3; r++) M[r * 3 + c] *= 1.5 / cols[c];
    bent[i] = Math.abs(cols[0] - 1) + Math.abs(cols[1] - 1) + Math.abs(cols[2] - 1) + 0.7 * (Math.abs(M[0] * M[1] + M[3] * M[4] + M[6] * M[7]) + Math.abs(M[1] * M[2] + M[4] * M[5] + M[7] * M[8]) + Math.abs(M[0] * M[2] + M[3] * M[5] + M[6] * M[8]));
    return M;
  };
  /** Three sides of a stiff part from the way its axle points and what was up. */
  const frame = (a, up) => { let l = Math.hypot(...a) || 1; const x = [a[0] / l, a[1] / l, a[2] / l], z0 = [x[1] * up[2] - x[2] * up[1], x[2] * up[0] - x[0] * up[2], x[0] * up[1] - x[1] * up[0]]; l = Math.hypot(...z0) || 1; const z = z0.map(v => v / l), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const times = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };
  const mid = (p, a, b) => [0, 1, 2].map(k => (p[a * 3 + k] + p[b * 3 + k]) / 2), way = (p, a, b, s = 1) => [0, 1, 2].map(k => (p[b * 3 + k] - p[a * 3 + k]) * s);

  const upright = way(rest, film.floor, film.roof);

  let last = -1;
  const history = film.frames.map(() => null);
  const self = {
    uniforms, at, share, loose, now, bent, HOLD,
    /** Where the car is at a time of the film; before 0 it drives up to the obstacle. */
    show(t) {
      const { times: ts, frames } = film; let k = 0;
      if (t > 0) { let a = 0, b = ts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (ts[m] <= t) a = m; else b = m - 1; } k = a; }
      const A = frames[k], B = frames[Math.min(k + 1, frames.length - 1)], q = k + 1 < ts.length ? Math.max(0, Math.min(1, (t - ts[k]) / (ts[k + 1] - ts[k]))) : 0, early = Math.min(0, t), [vx, vy, vz] = film.v;
      for (let i = 0; i < n; i++) { const o = i * 3; now[o] = A[o] + (B[o] - A[o]) * q + vx * early; now[o + 1] = A[o + 1] + (B[o + 1] - A[o + 1]) * q + vy * early; now[o + 2] = A[o + 2] + (B[o + 2] - A[o + 2]) * q + vz * early; }
      for (let i = 0; i < n; i++) { const M = matrixAt(i, now); row(i, M, now[i * 3], now[i * 3 + 1], now[i * 3 + 2], rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]); strain.image.data[i * 4] = Math.max(0, bent[i] - 0.035); }
      // what is up for the car: from the sills and the roof
      const up = way(now, film.floor, film.roof), S = film.spins, spin = i => S[k][i] + (S[Math.min(k + 1, S.length - 1)][i] - S[k][i]) * q + early * Math.hypot(vz) / film.hubs[i].r;
      film.hubs.forEach((h, i) => {
        const c = mid(now, h.inner, h.outer), c0 = mid(rest, h.inner, h.outer), M = times(frame(way(now, h.inner, h.outer, h.side), up), transpose(frame(way(rest, h.inner, h.outer, h.side), upright))), a = spin(i), cs = Math.cos(a), sn = Math.sin(a);
        row(n + HUB + i, M, ...c, ...c0); row(n + WHEEL + i, times(M, [1, 0, 0, 0, cs, -sn, 0, sn, cs]), ...c, ...c0);
      });
      const [l, r] = [film.hubs[2], film.hubs[3]], c = mid(now, l.inner, r.inner), c0 = mid(rest, l.inner, r.inner); row(n + AXLE, times(frame(way(now, r.inner, l.inner), up), transpose(frame(way(rest, r.inner, l.inner), upright))), ...c, ...c0);
      // parts that have come off
      for (const id of bits) {
        const b = film.bits?.[id], r2 = n + LOOSE + id, o = r2 * 4; strain.image.data[o + 1] = 0; strain.image.data[o + 2] = b?.gone !== undefined && t >= b.gone ? 1 : 0; strain.image.data[o + 3] = b?.crack !== undefined && t >= b.crack ? t - b.crack : -1;
        if (!b?.path || t < b.from) continue;
        const f = Math.min(b.path.length / 7 - 1, (t - b.from) / b.step), e = Math.floor(f), g = Math.min(e + 1, b.path.length / 7 - 1), m = f - e, P = j => b.path[e * 7 + j] + (b.path[g * 7 + j] - b.path[e * 7 + j]) * m, ql = [3, 4, 5, 6].map(P), L = Math.hypot(...ql) || 1, [x, y, z, w] = ql.map(v => v / L);
        row(r2, times([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], b.turn), P(0), P(1), P(2), ...b.mid); strain.image.data[o + 1] = 1;
      }
      map.needsUpdate = strain.needsUpdate = true; last = k; void last; void history; void worst;
      return k;
    },
    /** Where a place of the car at rest is now. */
    place(x, y, z, g = 'shell') { const m = g.match(/^(wheel|hub)(\d)$/); let best = m ? n + (m[1] === 'wheel' ? WHEEL : HUB) + +m[2] : n + AXLE, d0 = 1e9; for (const p of of.get(g) || []) { const e = (rest[p * 3] - x) ** 2 + (rest[p * 3 + 1] - y) ** 2 + (rest[p * 3 + 2] - z) ** 2; if (e < d0) { d0 = e; best = p; } } const o = best * 12; return [0, 1, 2].map(a => data[o + a * 4] * x + data[o + a * 4 + 1] * y + data[o + a * 4 + 2] * z + data[o + a * 4 + 3]); },
    dispose() { map.dispose(); strain.dispose(); },
  };
  return self;
}
const transpose = M => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];

/** Shader text: what is known about a corner, and the bending itself. squash: text that moves a point p of the world out of the walls. */
export const BEND_HEAD = `
uniform highp sampler2D uBend, uStrain; attribute vec4 aAt, aShare; attribute float aLoose; varying float vStrain, vCrack; varying vec3 vRest;
mat4 bendRow(float r) { int k = int(r + 0.5) * 3; ivec2 a = ivec2(k % ${WIDE}, k / ${WIDE}), b = ivec2((k + 1) % ${WIDE}, (k + 1) / ${WIDE}), c = ivec2((k + 2) % ${WIDE}, (k + 2) / ${WIDE}); return transpose(mat4(texelFetch(uBend, a, 0), texelFetch(uBend, b, 0), texelFetch(uBend, c, 0), vec4(0.0, 0.0, 0.0, 1.0))); }
vec4 strainRow(float r) { int k = int(r + 0.5); return texelFetch(uStrain, ivec2(k % ${WIDE}, k / ${WIDE}), 0); }
float hash3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float lumps(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
  return mix(mix(mix(hash3(i), hash3(i + e.yxx), f.x), mix(hash3(i + e.xyx), hash3(i + e.yyx), f.x), f.y), mix(mix(hash3(i + e.xxy), hash3(i + e.yxy), f.x), mix(hash3(i + e.xyy), hash3(i + e.yyy), f.x), f.y), f.z) * 2.0 - 1.0; }
float fold(vec3 p) { // creases of crushed sheet metal: sharp ridges with soft hollows between them, nowhere the same twice
  float a = lumps(p * vec3(5.0, 6.0, 8.0) + 3.7), b = lumps(p * vec3(12.0, 13.0, 17.0) + a), c = lumps(p * 37.0 + 1.9 * b);
  return (0.55 - 1.5 * abs(a)) + 0.5 * (0.5 - 1.4 * abs(b)) + 0.1 * c;
}`;
export const BEND_NORMAL = `
mat4 bendM; vRest = position; vec4 looseState = vec4(0.0, 0.0, 0.0, -1.0);
bendM = bendRow(aAt.x) * aShare.x + bendRow(aAt.y) * aShare.y + bendRow(aAt.z) * aShare.z + bendRow(aAt.w) * aShare.w;
vStrain = strainRow(aAt.x).x * aShare.x + strainRow(aAt.y).x * aShare.y + strainRow(aAt.z).x * aShare.z + strainRow(aAt.w).x * aShare.w;
if (aLoose > 0.5) { looseState = strainRow(aLoose); if (looseState.y > 0.5) { bendM = bendRow(aLoose); vStrain = 0.0; } }
vCrack = looseState.w;
objectNormal = normalize(mat3(cross(bendM[1].xyz, bendM[2].xyz), cross(bendM[2].xyz, bendM[0].xyz), cross(bendM[0].xyz, bendM[1].xyz)) * objectNormal);`;
export const BEND_POINT = `
transformed = (bendM * vec4(position, 1.0)).xyz; transformed += objectNormal * fold(position) * 0.016 * smoothstep(0.08, 0.6, vStrain);
if (looseState.z > 0.5) transformed = vec3(0.0, -50.0, 0.0);
transformed = squash(transformed);`;
