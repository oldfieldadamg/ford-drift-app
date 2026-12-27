// What lies around the real circuits instead of the city blocks of urban.js: woods and hills of the region. Only for tracks with our own scenery (render/dressing.js); `country` in their file says which kind.
// It draws its numbers from its own generator, so everything else on the track stays where it was.
import { clamp, mulberry } from '../../physics/util.js';
import { MeshB } from './mesh.js';
import { addUrban } from './urban.js';

const GREEN = [0.2, 0.33, 0.13], PINE = [0.12, 0.23, 0.13], BUSH = [0.29, 0.36, 0.19];
/** hills: how high, in game units (10 to a metre). near: how far beyond the edge of the map they begin. tone: their colours, foot and top. woods: how many trees. pine: how many of them are conifers. alps: a second, far row with snow. */
export const COUNTRY = {
  suzuka: { hills: 760, near: 1500, tone: [[0.27, 0.37, 0.19], [0.17, 0.29, 0.14]], woods: 900, pine: 0.3 },
  kanto: { hills: 520, near: 2300, tone: [[0.29, 0.38, 0.2], [0.19, 0.31, 0.16]], woods: 700, pine: 0.35 }, // the plain around Tokyo
  fukushima: { hills: 1500, near: 900, tone: [[0.2, 0.31, 0.15], [0.14, 0.25, 0.12]], woods: 1000, pine: 0.6 },
  kent: { hills: 600, near: 1300, tone: [[0.33, 0.43, 0.2], [0.22, 0.34, 0.15]], woods: 900, pine: 0.08 },
  ardennes: { hills: 1400, near: 1100, tone: [[0.21, 0.32, 0.16], [0.11, 0.21, 0.12]], woods: 1300, pine: 0.85 },
  eifel: { hills: 1000, near: 1300, tone: [[0.24, 0.35, 0.17], [0.13, 0.24, 0.13]], woods: 1100, pine: 0.7 },
  styria: { hills: 1700, near: 1300, tone: [[0.27, 0.41, 0.18], [0.12, 0.23, 0.13]], woods: 1000, pine: 0.85, alps: 3600 },
  dunes: { hills: 260, near: 500, tone: [[0.4, 0.42, 0.26], [0.66, 0.6, 0.42]], woods: 500, pine: 0.1, low: true, rough: true },
  monterey: { hills: 1300, near: 900, tone: [[0.56, 0.47, 0.27], [0.5, 0.43, 0.25]], woods: 420, pine: 0, oak: true },
  georgia: { hills: 620, near: 1300, tone: [[0.25, 0.34, 0.17], [0.13, 0.24, 0.13]], woods: 1500, pine: 0.75 },
};
const SOLID = 1300; // trees farther from the road than this cannot be hit: nobody gets there

/** Runs urban.js for its random numbers and throws its blocks away. Returns which solid things were the city's: { b: [from, to], c: [from, to] }. */
export function leaveOutCity(X) {
  const { main, rec } = X, from = [rec.b.length, rec.c.length];
  X.main = new MeshB(rec);
  addUrban(X);
  X.main = main;
  return { b: [from[0], rec.b.length], c: [from[1], rec.c.length] };
}

/** Returns the trees a car can hit: [[x, y, r]]. */
export function addCountryside(X, name) {
  const { T, main, farFromTrack, rec } = X, C = COUNTRY[name], rnd = mulberry(name.length * 7001 + T.pts.length), cx = T.ww / 2, cz = T.wh / 2, hit = [];
  const wave = Array.from({ length: 6 }, (_, k) => [2 + k * 2 + Math.floor(rnd() * 2), rnd() * 6.28, 1 / (1 + k * 0.55)]), all = wave.reduce((v, w) => v + w[2], 0);
  const rolling = a => clamp(0.5 + 0.85 * wave.reduce((v, [f, p, s]) => v + s * Math.sin(a * f + p), 0) / all, 0.12, 1), mix = (a, b, f) => a.map((v, k) => v + (b[k] - v) * f);
  const ring = (a, out) => { const c = Math.cos(a), s = Math.sin(a), r = 1 / (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** 0.25; return [cx + c * r * (cx + out), cz + s * r * (cz + out)]; }; // around the map, a square with round corners
  rec.off++;
  const row = (near, deep, high, tones, shift, snow) => {
    const N = 120, M = 6, at = (i, j) => {
      const a = (i % N) / N * 6.28319, f = j / M, [x, z] = ring(a, near + deep * f), bump = 0.72 * rolling(a + shift) + 0.28 * rolling(a * 3 + shift + f * 0.8), up = Math.sin(Math.min(1, f * 1.15) * Math.PI / 2) ** 1.4;
      return { p: [x, farFromTrack(x, z, 420) ? high * bump * up - 3 : -30, z], f: up, w: bump };
    }, grid = Array.from({ length: N }, (_, i) => Array.from({ length: M + 1 }, (_, j) => at(i, j)));
    const normal = (i, j) => { const l = grid[(i + N - 1) % N][j].p, r = grid[(i + 1) % N][j].p, b = grid[i][Math.max(0, j - 1)].p, t = grid[i][Math.min(M, j + 1)].p, u = r.map((v, k) => v - l[k]), w = t.map((v, k) => v - b[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], s = (n[1] < 0 ? -1 : 1) / (Math.hypot(...n) || 1); return n.map(v => v * s); };
    const point = (i, j) => { const g = grid[i % N][j], patch = 0.88 + 0.24 * (0.5 + 0.5 * Math.sin(i * 2.7 + j * 1.9) * Math.sin(i * 0.9 - j * 2.3)); let c = mix(tones[0], tones[1], g.f).map(v => v * patch); if (snow) c = mix(c, [0.86, 0.9, 0.96], clamp((g.p[1] / high - 0.42) * 5, 0, 1)); main.v(g.p, normal(i % N, j), c, snow ? 9 : 11); };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { point(i, j); point(i + 1, j); point(i + 1, j + 1); point(i, j); point(i + 1, j + 1); point(i, j + 1); }
  };
  row(C.near, 2600, C.hills, C.tone, 0);
  if (C.rough) row(150, 700, C.hills * 0.6, C.tone, 2.1); // dunes come right up to the circuit
  if (C.alps) row(C.near + 3400, 3200, C.alps, [[0.2, 0.3, 0.24], [0.45, 0.48, 0.52]], 1.3, true);
  X.flushWide();
  // woods: trees in groups, thicker towards the hills
  const groups = Array.from({ length: Math.ceil(C.woods / 12) }, (_, k) => {
    if (k % 5 < 2) return [-1500 + rnd() * (T.ww + 3000), -1500 + rnd() * (T.wh + 3000), 120 + rnd() * 420];
    const i = Math.floor(rnd() * T.pts.length), out = (rnd() < 0.5 ? 1 : -1) * (T.width / 2 + 330 + rnd() * 300); // most of them beside the road, where they are seen
    return [T.pts[i][0] + T.nrm[i][0] * out, T.pts[i][1] + T.nrm[i][1] * out, 90 + rnd() * 160];
  });
  for (let k = 0, placed = 0; placed < C.woods && k < C.woods * 8; k++) {
    const [gx, gz, gr] = groups[k % groups.length], a = rnd() * 6.28, r = Math.sqrt(rnd()) * gr, x = gx + Math.cos(a) * r, z = gz + Math.sin(a) * r, g = 0.75 + rnd() * 0.5;
    if (!farFromTrack(x, z, 240)) continue;
    placed++;
    const pine = rnd() < C.pine, high = (C.low ? 22 : pine ? 95 : 70) + rnd() * (C.low ? 22 : 70), tint = (C.low ? BUSH : C.oak ? [0.17, 0.24, 0.12] : pine ? PINE : GREEN).map(v => v * g);
    if (pine) for (let l = 0; l < 2; l++) main.cone(x, high * (0.12 + l * 0.34), z, high * (0.24 - l * 0.07), high * 0.56, 6, tint, 0);
    else main.blob(x, high * (C.low ? 0.35 : 0.56), z, high * (C.oak ? 0.5 : 0.36), high * 0.42, high * (C.oak ? 0.5 : 0.36), 6, tint, 0, rnd, true);
    if (!C.low) main.box(x, high * 0.1, z, high * 0.05, high * 0.24, high * 0.05, [0.26, 0.18, 0.11], 0);
    if (!C.low && !farFromTrack(x, z, SOLID)) hit.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, 3]);
  }
  rec.off--;
  return hit;
}
