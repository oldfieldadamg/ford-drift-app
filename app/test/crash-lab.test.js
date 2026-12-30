// The crash model (src/crash/, tools/crash-lab/): every test runs to its end with sound numbers, and the wall test stays near real cars. docs/crash.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { readCar } from '../src/crash/car-file.js';
import { crash } from '../src/crash/run.js';
import { TESTS } from '../src/crash/tests.js';

const car = readCar(new Uint8Array(gunzipSync(readFileSync(new URL('../../tools/crash-lab/public/coupe.bin', import.meta.url))))), films = {};
const film = id => films[id] ??= crash(car, id);

for (const id of Object.keys(TESTS)) test(`${id}: runs to its end and makes no energy`, () => {
  const f = film(id), { start, end, bent, shaken } = f.energy;
  assert.ok(f.frames.every(p => p.every(Number.isFinite)), 'a point has no place any more');
  assert.ok(end <= start * 1.02, `more moving energy at the end: ${start} to ${end}`);
  assert.ok(bent > 0 && shaken > 0);
  assert.ok(f.told.peak > 5 && f.told.peak < 75, `peak ${f.told.peak} g`);
  assert.ok(f.told.last <= f.told.most + 1e-6);
});

test('wall at 35 mph: crush, bounce and load as in real tests of small cars', () => {
  const d = film('wall').told;
  assert.ok(d.most > 0.66 && d.most < 0.94, `crushed ${d.most} m, real ones 0.71 to 0.94`);
  assert.ok(d.peak > 24 && d.peak < 46, `peak ${d.peak} g, a real van 35`);
  const bounce = d.change / d.start - 1; assert.ok(bounce > 0.05 && bounce < 0.22, `bounce ${bounce}, real vans 0.11 to 0.19`);
});

test('a faster crash crushes more', () => { assert.ok(crash(car, 'wall', { mph: 20, long: 0.3 }).told.most < 0.75 * film('wall').told.most); });

test('the flip goes over at least once, and the door stays on in the side test', () => {
  const f = film('flip'), y = n => f.names.indexOf(n) * 3 + 1, sill = y('sill2L'), roof = f.names.findIndex(n => /^roof/.test(n)) * 3 + 1; let was = false, turned = false;
  for (const p of f.frames) { if (p[roof] < p[sill]) was = true; else if (was && p[roof] > p[sill] + 0.8) turned = true; }
  assert.ok(roof > 0 && sill > 0 && turned, 'it never came back onto its wheels');
  const torn = film('side').torn.filter(q => /doorHinge/.test(q.joint || '')).length; assert.ok(torn < 5, `${torn} of the door's 10 hinge beams tore`);
});

test('the engine never bends, and the wall pushes it back', () => {
  for (const id of ['wall', 'krail', 'flip']) {
    const f = film(id), e = f.group.flatMap((g, i) => (g === 'engine' ? [i] : [])), far = (p, i, j) => Math.hypot(...[0, 1, 2].map(a => p[i * 3 + a] - p[j * 3 + a]));
    for (const p of [f.frames[60], f.frames.at(-1)]) for (const i of e) assert.ok(Math.abs(far(p, e[0], i) - far(f.rest, e[0], i)) < 1e-4, `${id}: the engine bends`);
  }
  const f = film('wall'), gap = p => p[f.names.indexOf('engine2L') * 3 + 2] - p[f.names.indexOf('floor2L') * 3 + 2]; assert.ok(gap(f.rest) - gap(f.frames.at(-1)) > 0.12, 'it stayed where it was');
});

test('panels come to rest after the crash', () => {
  const f = film('wall'), sill = f.names.indexOf('sill2L') * 3, from = f.times.findIndex(t => t > 0.4), to = f.times.findIndex(t => t > 0.8), hood = f.names.flatMap((n, i) => (/^hood/.test(n) ? [i * 3] : []));
  const high = hood.map(i => f.frames.slice(from, to).map((p, k, all) => (k && k < all.length - 1 ? Math.abs(p[i + 1] - p[sill + 1] - (all[k - 1][i + 1] - all[k - 1][sill + 1] + all[k + 1][i + 1] - all[k + 1][sill + 1]) / 2) : 0)).reduce((a, b) => Math.max(a, b), 0));
  assert.ok(Math.max(...high) < 0.002, `the hood still shakes by ${Math.max(...high)} m from one picture to the next`);
});

test('engine and strut towers stay under the hood', async () => {
  const { createBend } = await import('../src/crash/bend.js'), group = i => car.parts[car.part[i]].group, tris = []; for (let q = 0; q < car.idx.length; q += 3) if (group(car.idx[q]) === 'hood') tris.push([0, 1, 2].map(k => car.idx[q + k]));
  const under = []; for (let i = 0; i < car.count; i += 3) { const [x, y, z] = [0, 1, 2].map(a => car.pos[i * 3 + a]); if (y > 0.6 && z > 0.8 && z < 1.6 && Math.abs(x) < 0.55 && /engine|shell/.test(group(i))) under.push(i); }
  for (const [id, limit] of [['wall', 12], ['offset', 12], ['rear', 12]]) { // corners that may still be seen through the hood, of thousands; before there were up to 2,700 on the engine alone
    const f = film(id), b = createBend(car, f), D = b.uniforms.uBend.value.image.data, P = new Map();
    const at = i => { let v = P.get(i); if (v) return v; v = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = b.share[i * 4 + k] / 255, o = b.at[i * 4 + k] * 12; if (w) for (let a = 0; a < 3; a++) v[a] += w * (D[o + a * 4] * car.pos[i * 3] + D[o + a * 4 + 1] * car.pos[i * 3 + 1] + D[o + a * 4 + 2] * car.pos[i * 3 + 2] + D[o + a * 4 + 3]); } P.set(i, v); return v; };
    for (const t of [0.085, 0.3, 0.6]) {
      P.clear(); b.show(t); const S = 0.04, cells = new Map(); let seen = 0;
      for (const q of tris) { const c = q.map(at), [x0, x1, z0, z1] = [[0, Math.min], [0, Math.max], [2, Math.min], [2, Math.max]].map(([a, m]) => Math.floor(m(...c.map(v => v[a])) / S)); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = `${x} ${z}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(c); } }
      for (const i of under) {
        const v = at(i); let over = false, below = false;
        for (const [p, q, r] of cells.get(`${Math.floor(v[0] / S)} ${Math.floor(v[2] / S)}`) || []) { const d = (q[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (q[2] - p[2]); if (Math.abs(d) < 1e-10) continue; const m = ((v[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (v[2] - p[2])) / d, n = ((q[0] - p[0]) * (v[2] - p[2]) - (v[0] - p[0]) * (q[2] - p[2])) / d; if (m < 0 || n < 0 || m + n > 1) continue; const h = p[1] + m * (q[1] - p[1]) + n * (r[1] - p[1]) - v[1]; if (h >= 0) over = true; else if (h > -0.35) below = true; }
        if (below && !over) seen++;
      }
      assert.ok(seen <= limit, `${id}, ${t} s: ${seen} corners come through the hood`);
    }
  }
});

test('bumpers and fenders fold around the wheels, not into them', async () => {
  const { createBend } = await import('../src/crash/bend.js'), skin = []; for (let i = 0; i < car.count; i++) { const p = car.parts[car.part[i]]; if (/^(bumper|fender)/.test(p.group) && !p.bit && car.kind[i] < 2) skin.push(i); }
  for (const id of ['wall', 'rear', 'offset']) {
    const f = film(id), b = createBend(car, f), D = b.uniforms.uBend.value.image.data;
    for (const t of [0.08, 0.2, 0.6]) {
      b.show(t); let seen = 0; const discs = f.hubs.map(h => { const [p, q] = [h.inner, h.outer].map(i => [0, 1, 2].map(a => b.now[i * 3 + a])), n = q.map((v, a) => v - p[a]), l = Math.hypot(...n); return { c: p.map((v, a) => (v + q[a]) / 2), n: n.map(v => v / l) }; });
      for (const i of skin) {
        const v = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = b.share[i * 4 + k] / 255, o = b.at[i * 4 + k] * 12; if (w) for (let a = 0; a < 3; a++) v[a] += w * (D[o + a * 4] * car.pos[i * 3] + D[o + a * 4 + 1] * car.pos[i * 3 + 1] + D[o + a * 4 + 2] * car.pos[i * 3 + 2] + D[o + a * 4 + 3]); }
        if (discs.some(({ c, n }) => { const d = v.map((q, a) => q - c[a]), e = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; return Math.abs(e) < 0.085 && Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - e * e)) < 0.283; })) seen++;
      }
      assert.ok(seen <= 60, `${id}, ${t} s: ${seen} corners of bumpers and fenders are inside a wheel`); // of thousands; before there were up to 1,000
    }
  }
});

// ---- the other cars: the same body, stretched (mould.js, plans.js)
const load = id => readCar(new Uint8Array(gunzipSync(readFileSync(new URL(`../../tools/crash-lab/public/${id}.bin`, import.meta.url)))));
/** [crush that stays after the wall test, in m: of the real test plus or minus a tenth, or only a guess; a second test that must run to its end]. */
for (const [id, [low, high], other] of [['mustang', [0.53, 0.66], 'pole'], ['f150_raptor_r', [0.56, 0.69], 'krail'], ['ford_gt_2017', [0.55, 0.80], 'rear']]) test(`${id}: keeps its shape at rest, and crushes like the real one`, async () => {
  const own = load(id), { createBend } = await import('../src/crash/bend.js'), still = crash(own, 'rear', { long: 0.001 }), b = createBend(own, still), D = b.uniforms.uBend.value.image.data; b.show(0);
  let far = 0, count = 0; for (let i = 0; i < own.count; i += 5) { const p = [0, 1, 2].map(a => own.pos[i * 3 + a]), v = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = b.share[i * 4 + k] / 255, o = b.at[i * 4 + k] * 12; if (w) for (let a = 0; a < 3; a++) v[a] += w * (D[o + a * 4] * p[0] + D[o + a * 4 + 1] * p[1] + D[o + a * 4 + 2] * p[2] + D[o + a * 4 + 3]); } count++; far = Math.max(far, Math.hypot(...v.map((q, a) => q - p[a]))); }
  assert.ok(count > 1000 && far < 0.003, `a corner is ${far} m off before anything happened`);
  const f = crash(own, 'wall'), d = f.told, bounce = d.change / d.start - 1;
  assert.ok(d.last > low && d.last < high, `${d.last} m shorter`); assert.ok(d.peak > 22 && d.peak < 46, `peak ${d.peak} g`); assert.ok(bounce > 0.05 && bounce < 0.22, `bounce ${bounce}`);
  for (const g of [f, crash(own, other)]) { assert.ok(g.frames.every(p => p.every(Number.isFinite)), 'a point has no place any more'); assert.ok(g.energy.end <= g.energy.start * 1.02, 'it made energy'); }
});

/** How far the struck side stands in at each height, m: a function of frame and pattern of names, against the other side of the car. */
function dents(f) {
  const { names: N, rest: R, frames: F } = f, at = (A, n) => { const i = N.indexOf(n) * 3; return [A[i], A[i + 1], A[i + 2]]; }, sub = (p, q) => p.map((v, a) => v - q[a]);
  const side = A => { const o = at(A, 'sill2R'), p = sub(at(A, 'roofBR'), o), q = sub(at(A, 'sill0R'), at(A, 'sill3R')), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n); return i => [0, 1, 2].reduce((s, a) => s + (A[i * 3 + a] - o[a]) * n[a] / l, 0); }, first = side(R);
  return (k, what) => { const now = side(F[k]); return Math.max(...N.flatMap((n, i) => (what.test(n) ? [first(i) - now(i)] : []))); };
}
test('side test: the Mustang is dented as NHTSA\'s was, and no door flies in faster than the cart', () => {
  // the 2015 Mustang, 38.3 mph (NHTSA 9060): 0.7 in at the sill, 5.9 at the hips, 6.9 in the middle of the door, 2.5 at the window sill, 0.6 at the top of the window
  const real = [[/^sill[0-3]L$/, 0.017, 0.03], [/^doorL\.\d0$/, 0.15, 0.07], [/^doorL\.\d1$/, 0.175, 0.05], [/^doorL\.\d2$/, 0.064, 0.05], [/^doorL\.t[123]$/, 0.014, 0.06]];
  for (const id of ['mustang', 'coupe', 'ford_gt_2017']) {
    const f = id === 'coupe' ? film('side') : crash(load(id), 'side'), end = f.frames.length - 1, dent = dents(f), T = f.times;
    if (id === 'mustang') for (const [what, most, off] of real) { const d = dent(end, what); assert.ok(Math.abs(d - most) < off, `${what}: ${d.toFixed(3)} m, the real one ${most}`); }
    const inner = f.names.flatMap((n, i) => (/^doorL\.\d\d'$/.test(n) ? [i * 3] : [])), over = [];
    for (let k = T.findIndex(t => t > 0.015); T[k] < 0.04; k++) { const v = inner.map(i => (f.frames[k - 3][i] - f.frames[k + 3][i]) / (T[k + 3] - T[k - 3])).sort((a, b) => a - b), cart = (f.things[k - 3][0] - f.things[k + 3][0]) / (T[k + 3] - T[k - 3]); over.push(v[v.length >> 1] - cart); }
    const more = over.reduce((s, v) => s + v, 0) / over.length; assert.ok(more < 1, `${id}: half of the door comes in ${more.toFixed(1)} m/s faster than the cart that pushes it`);
    assert.ok(dent(end, /^doorL\.\d0$/) < dent(end, /^doorL\.\d1$/) + 0.06, `${id}: the bottom of the door is farther in than its middle`);
  }
});
