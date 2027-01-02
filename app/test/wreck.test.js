// How things bend, fall and break (physics/wreck.js), one of each kind on the open pad: nothing stays inside the car or under the ground, and all of it comes to rest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { cutUp } from '../src/render/debris.js';
import { createPlayback, createRecording } from '../src/replay/recording.js';
import { CARS_WITH_HULL, depthIn } from '../src/physics/wreck.js';
import { KINDS, METRE } from '../src/physics/smash.js';
import { createSim } from '../src/physics/sim.js';

const DT = 1 / 120, MPH = 0.22, CM = 100 / METRE;
const SIZE = { board: [28, 2, 20], sign: [5, 1.5, 22], stake: [1.6, 1.6, 14], fence: [22, 1, 20], barrier: [12, 2, 11], railfence: [20, 2, 13], hedge: [25, 6, 14], tyrewall: [20, 6, 12], tirerow: [10, 3.2, 2.1], canopy: [15, 15, 32], tent: [10, 10, 14], table: [9, 8, 8], stall: [20, 12, 28], crate: [5, 5, 9], tire: [3.3, 3.3, 2], spool: [6, 6, 9], bin: [3, 3, 10], small: [3, 3, 5], scaffold: [15, 12, 50], post: [50, 1, 82], mast: [1.2, 1.2, 130], cactus: [8, 6, 45], shrub: [6, 6, 9], sapling: [1, 1, 40], shed: [20, 15, 28], cairn: [7, 7, 12], pole: [1.3, 1.3, 75], juniper: [2, 2, 40], tyres: [6.2, 6.2, 12.6], hay: [15, 9, 14], hoard: [28, 1.8, 8], flag: [2, 2, 52], bill: [38, 3, 80], light: [2, 2, 83], glh: [48, 3, 68], flood: [2, 2, 73], tree: [1, 1, 90] }; // half length, half depth, height
const SEED = 7; let random = SEED; const sim = createSim({ ...data, random: () => (random = (random * 16807) % 2147483647) / 2147483647 });
const put = ([a, b, c, d], [x, y, z]) => { const tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); return [x + d * tx + b * tz - c * ty, y + d * ty + c * tx - a * tz, z + d * tz + a * ty - b * tx]; };

/** Drives into one of these. inside, under: the deepest place in the car and in the ground (cm), from a quarter of a second after the hit. */
function hit(kind, mph, { car = 'mustang', off = 4, seconds = 4, also } = {}) {
  random = SEED; // each hit on its own, so that nothing before it changes how the pieces fly
  sim.start({ car, track: 'skid', mode: 'ta' });
  const c = sim.state, T = sim.track, [hx, hz, h] = SIZE[kind], v = mph / MPH, X = 3000, Y = 3000, L = { kind, x: X, y: Y, yaw: Math.PI / 2, hx, hz, h, tall: h, wide: 0.18, r: 1, dir: 0, hold: 0, worn: 0 };
  T.colL.length = 0; T.colG?.clear?.(); c.props.length = 0; c.cones = []; c.cd = 0; Object.assign(c, { x: X - 60 - hz, y: Y + off, a: 0, vx: v, vy: 0, sp: v, av: 0 });
  let p, since = 0, inside = 0, under = 0, before, after;
  for (let t = 0; t < seconds; t += DT) {
    if (!p && c.x + 33 >= X - hz) { before = c.vx * MPH; L.gone = true; L.speed = c.vx; T.woken = [L]; }
    sim.step(DT, { steer: 0, throttle: 0, brake: 0 }); also?.(sim); p ??= c.props.find(q => q.home === L); if (!p) continue;
    since += DT; if (since > 0.5) after ??= c.vx * MPH; if (since < 0.25) continue;
    const look = (x, y, up) => { assert.ok(Number.isFinite(x + y + up), `${kind}: numbers`); inside = Math.max(inside, depthIn({ id: car }, c, x, y, up) * CM); under = Math.max(under, -up * CM); };
    if (p.bends) for (const [i, j, f] of p.bends.beads) { const at = k => p.nodes[i * 3 + k] * (1 - f) + p.nodes[j * 3 + k] * f; look(at(0), at(2), at(1)); }
    else for (const b of c.bits) if (!b.chip) for (const f of b.feels) { const [x, y, z] = put(b.q, f); look(b.x + x, b.y + z, b.h + y); }
  }
  return { p, c, L, inside, under, lost: before - after, top: p.bends ? Math.max(...p.nodes.filter((_, i) => i % 3 === 1)) : Math.max(...c.bits.filter(b => !b.chip).map(b => b.h)) };
}

test('every kind that can break is tried here', () => { for (const k of Object.keys(KINDS)) assert.ok(SIZE[k] || ['car', 'parked', 'truck', 'camper', 'motorhome', 'heavy', 'cart'].includes(k), k); });
test('every car of the game has an outline', () => { for (const id of Object.keys(data.models)) assert.ok(CARS_WITH_HULL.includes(id), `${id}: node tools/car-hulls.mjs`); });
for (const [car, mph] of [['mustang', 40], ['f150_raptor_r', 25], ['ford_gt_2017', 60]]) test(`nothing goes through ${car} or into the ground at ${mph} mph`, () => {
  for (const kind of Object.keys(SIZE)) { const { p, inside, under } = hit(kind, mph, { car, seconds: 2 }); assert.ok(p.broken, kind); assert.ok(inside < 8, `${kind}: ${inside.toFixed(1)} cm inside the car`); assert.ok(under < 3, `${kind}: ${under.toFixed(1)} cm in the ground`); }
});
test('a flag pole bends for good and falls over, a lamp pole goes over the roof and lies down', () => {
  const flag = hit('flag', 30, { off: 0 }); assert.ok(flag.top < METRE && flag.p.bends.joints.concat(flag.p.bends.base).some(j => j.k > 0.3), `${(flag.top / METRE).toFixed(1)} m`); assert.ok(flag.lost < 6, `${flag.lost.toFixed(1)} mph lost`);
  assert.ok(hit('light', 40, { off: 0 }).top < METRE);
});
test('a fence folds down in front of the car and the posts stay', () => { const { p, L, c } = hit('fence', 25); assert.ok(p.bends.feet.length > 0 && c.x > L.x + 60); });
test('a plastic stake stands up again', () => { assert.ok(hit('stake', 25, { off: 0 }).p.bends.how.springs > 0); });
test('a tree leaves its stump, slivers fly, and it lies down', () => {
  const { c } = hit('tree', 45, { seconds: 6 }), b = c.bits.find(q => q.trunk);
  assert.ok(Math.abs(put(b.q, [0, 1, 0])[1]) < 0.3, 'it lies'); assert.ok(c.bits.filter(q => q.chip).length > 8); assert.ok(!b.pin);
});
test('what is cut is closed again', () => {
  const box = []; for (const [k, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const u = (k + 1) % 3, v = (k + 2) % 3, at = (a, b) => { const p = []; p[k] = s * 2; p[u] = a * 2; p[v] = b * 2; p[1] += 2; return p; }, n = [0, 0, 0]; n[k] = s; for (const q of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) box.push(...at(...q), ...n, 9, 9, 9, 0, 0); }
  const [low, high] = cutUp(box, [1, 2, 1], 2, 1, 2, { inside: [200, 170, 120, 0] }), faces = (list, s) => { let area = 0; for (let i = 0; i < list.length; i += 33) if (list[i + 6] === 200) { assert.equal(list[i + 4], s); const u = [0, 1, 2].map(q => list[i + 11 + q] - list[i + q]), w = [0, 1, 2].map(q => list[i + 22 + q] - list[i + q]); area += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; } return area; };
  assert.ok(Math.abs(faces(low, 1) - 16) < 1e-6 && Math.abs(faces(high, -1) - 16) < 1e-6);
});
test('the replay bends the same pole', () => {
  const film = createRecording(), { p, c } = hit('flag', 40, { off: 0, seconds: 2.5, also: s => film.add({ ...s.state, z: 0, rolling: false }, s.state, 0, undefined, []) }), play = createPlayback(film.film), n = c.props.indexOf(p);
  assert.ok(!play.show(0).state.props[n].broken); const seen = play.show(99).state.props[n]; assert.equal(seen.broken, 2);
  assert.ok(seen.nodes.every((v, i) => Math.abs(v - p.nodes[i]) < 12)); assert.ok(!play.show(0).state.props[n].broken);
});
test('the marker poles that MotorLand SP sets out in Drift break when they are hit, and the run goes on', () => {
  const errors = [], run = createSim({ ...data, onEvent: (type, d) => { if (type === 'error') errors.push(d.error); } });
  run.start({ car: 'mustang', track: 'motorland', mode: 'drift' }); run.step(DT, {});
  const c = run.state, p = c.props.find(q => q.D.kind === 'pole' && !q.home); assert.ok(p, 'no marker pole');
  Object.assign(c, { cd: 0, x: p.x - 60, y: p.y, a: 0, vx: 40 / MPH, vy: 0, sp: 40 / MPH, av: 0 });
  for (let t = 0; t < 1; t += DT) run.step(DT, { steer: 0, throttle: 0, brake: 0 });
  assert.ok(p.broken, 'not hit'); assert.deepEqual(errors, []); assert.ok(c.bits.every(b => Number.isFinite(b.x + b.y + b.h)));
});
