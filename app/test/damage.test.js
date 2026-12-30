// Damage while driving (src/damage/): what a hit reports, how the soft body bends, stays bent and is repaired. docs/crash.md, "Damage while driving".
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { readCar } from '../src/crash/car-file.js';
import { createDamaged } from '../src/damage/body.js';
import { LITTLE, hardOf, joules, labOf } from '../src/damage/hits.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const MPH = 0.44704, folder = new URL('../data/damage/', import.meta.url), IDS = readdirSync(folder).map(f => f.replace('-bent.bin', '')), made = {};
const load = id => (made[id] ??= createDamaged(readCar(new Uint8Array(gunzipSync(readFileSync(new URL(`${id}-bent.bin`, folder)))))));
const wall = (d, mph) => ({ v: [0, mph * MPH], n: [0, -1], box: { at: [0, d.plan.front + 1], half: [10, 1], yaw: 0, low: 0, high: 1.1 } });
const run = (d, hit) => { const took = d.hit(hit); let n = 0; while (!d.advance(0.016) && n++ < 60); assert.ok(n < 60, 'it never ends'); return took; };
const far = (d, name) => { let most = 0; d.names.forEach((q, i) => { if (name.test(d.built.group[i])) most = Math.max(most, Math.hypot(...[0, 1, 2].map(a => d.now[i * 3 + a] - d.rest[i * 3 + a]))); }); return most; };
function shapes(d) { const n = d.count, to = { sc: 0.001, c: [0, 0, 0], unit: 0.1, mid: 0 }, pos = new Int16Array(n * 3), nor = new Int8Array(n * 3); d.shape(pos, nor, to); return pos; }

test('the three cars that bend are the ones the game asks for', () => {
  const asked = readFileSync(new URL('../src/denting.js', import.meta.url), 'utf8').match(/CARS = \[(.*?)\]/)[1].match(/\w+/g);
  assert.deepEqual([...asked].sort(), [...IDS].sort());
});

for (const id of IDS) test(`${id}: bends in a hit, more when faster, stays bent, and is whole again after a repair`, () => {
  const d = load(id), whole = shapes(d);
  assert.ok(run(d, wall(d, 8))); const little = far(d, /^bumperF/);
  d.repair(); run(d, wall(d, 30)); const much = far(d, /^bumperF/), cabin = far(d, /^door/);
  assert.ok(little > 0.005 && little < 0.2, `8 mph: ${little} m`); assert.ok(much > 0.25 && much < 1, `30 mph: ${much} m`); assert.ok(cabin < 0.1, `the doors moved ${cabin} m`);
  assert.ok(d.now.every(Number.isFinite)); assert.ok(d.news.some(q => q.kind === 'lens'), 'no lamp broke');
  for (const w of d.wheels) assert.ok(Math.abs(w.x) <= 0.05 && Math.abs(w.z) <= 0.14 && Math.abs(w.toe) <= 0.12 && Math.abs(w.lean) <= 0.14, 'a wheel stands where it could not roll');
  for (let k = 0; k < 4; k++) run(d, wall(d, 60)); const third = Float64Array.from(d.now); run(d, wall(d, 60));
  assert.ok(far(d, /^door/) < 0.2, `five hits push the doors by ${far(d, /^door/)} m`); let more = 0; d.names.forEach((q, i) => { if (/^beamF/.test(q)) more = Math.max(more, Math.abs(d.now[i * 3 + 2] - third[i * 3 + 2])); }); assert.ok(more < 0.05, `a crushed front goes on and on: ${more} m more`);
  d.repair(); assert.equal(far(d, /./), 0); assert.deepEqual(shapes(d), whole); assert.equal(d.news.length, 0);
});

test('hits from each side bend that side', () => {
  const d = load('mustang'), p = d.plan, at = { L: { v: [20 * MPH, 0], n: [-1, 0], round: { at: [p.half + 0.3, -0.1], r: 0.15 } }, R: { v: [-20 * MPH, 0], n: [1, 0], round: { at: [-p.half - 0.3, -0.1], r: 0.15 } } };
  for (const s of 'LR') { d.repair(); run(d, at[s]); const [near, other] = [far(d, RegExp(`^door${s}`)), far(d, RegExp(`^door${s === 'L' ? 'R' : 'L'}`))]; assert.ok(near > 0.1 && near > 2.5 * other, `door ${s}: ${near}, the other ${other}`); }
  d.repair(); assert.equal(d.hit({ ...wall(d, 20), n: [0, 1] }), false, 'going away from it is no hit');
});

test('the numbers of the game in those of the soft body', () => {
  const from = { unit: 0.1, mid: 2 }, a = 0.7, c = Math.cos(a), s = Math.sin(a), at = (f, r) => ({ x: 50 + c * f - s * r, y: -20 + s * f + c * r });
  const p = at(30, 5), h = labOf({ x: 50, y: -20, a, vx: c * 100, vy: s * 100, av: 0, nx: -c, ny: -s, thing: { t: 0, x: p.x, z: p.y, r: 2 } }, from), near = (q, w) => assert.ok(Math.abs(q - w) < 1e-9, `${q}, not ${w}`);
  near(h.round.at[0], -0.5); near(h.round.at[1], 2.8); near(h.v[0], 0); near(h.v[1], 100 * 0.22 * 0.44704); near(h.n[1], -1); near(hardOf(h), h.v[1]);
  const b = labOf({ x: 50, y: -20, a, vx: 0, vy: 0, nx: 1, ny: 0, thing: { t: 1, x: 50, z: -20, hx: 40, hz: 3, c, s: -s } }, from); // lies along the car
  near(b.box.yaw % Math.PI, b.box.yaw < 0 ? -Math.PI / 2 : Math.PI / 2);
  const stake = { ...h, kg: 2 }; assert.ok(joules(stake) < LITTLE, 'a stake bends no steel');
});

test('a run tells how it hit a wall and another car, and v4.8 does not', () => {
  const list = [], drive = as48 => { const sim = createSim({ ...data, save: { opts: {}, gm: { bots: 1 } }, random: seeded(3), as48, onEvent(type, d) { if (type === 'struck') list.push(d); } }); sim.choose({ car: 'mustang', track: 'spa', mode: 'race' }); sim.start({ car: 'mustang', track: 'spa', mode: 'race' }); sim.state.cd = 0; return sim; };
  for (const as48 of [false, true]) {
    list.length = 0; const sim = drive(as48), c = sim.state, b = c.bots[0]; Object.assign(c, { x: b.x - Math.cos(b.a) * 58, y: b.y - Math.sin(b.a) * 58, a: b.a, vx: Math.cos(b.a) * 150, vy: Math.sin(b.a) * 150, sp: 150 });
    for (let i = 0; i < 60; i++) sim.step(1 / 120, {});
    if (as48) { assert.equal(list.length, 0); continue; }
    assert.ok(list.length && list[0].other && list[0].speed > 40 && list[0].speed < 100, `half of 33 mph each: ${list[0]?.speed * 0.22}`);
    const o = sim.track.colL.find(k => k.t === 1 && !k.loose && k.hx > 20 && k.hz > 2); list.length = 0;
    Object.assign(c, { x: o.x - o.s * (o.hz + 40), y: o.z - o.c * (o.hz + 40), a: Math.atan2(o.c, o.s) }); Object.assign(c, { vx: Math.cos(c.a) * 200, vy: Math.sin(c.a) * 200, sp: 200, av: 0, z: null });
    for (let i = 0; i < 60; i++) sim.step(1 / 120, {});
    assert.ok(list.some(d => d.thing && d.speed > 60), `the wall was not told: ${list.map(d => `${d.thing?.loose?.kind} ${d.speed}`)}`);
  }
});
