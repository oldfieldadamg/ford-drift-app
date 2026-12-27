// Goopy mud: how it holds, packs a tread and is thrown off; the three mud tests; where mud lands on a car, and that water takes it off again.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ACROSS, dirty, fly } from '../src/physics/grime.js';
import { PATHS } from '../src/physics/bogs.js';
import { clings, density, enters, pack, pulls, rides, strength } from '../src/physics/mud.js';
import { createSim } from '../src/physics/sim.js';
import { SOILS, tyreOf } from '../src/physics/soil.js';
import { STRIPS } from '../src/physics/surface-lab.js';
import { carMaterials } from '../src/render/materials.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TRUCK = tyreOf({ bodyK: 2 });

test('a tread that spins fast throws its mud off and pulls more, one that fills up slips on the clay', () => {
  const pull = (goes, slip) => { const turn = goes + slip; return pulls(SOILS.bog, TRUCK, 0.2, 6, 1, 0.03, Math.min(1, enters(TRUCK.r, TRUCK.lug, turn) / TRUCK.lug), turn, slip); };
  const [slow, half, fast] = [2, 10, 22].map(v => pull(1, v));
  assert.ok(slow > 0.15 && slow < 0.3, `full of mud ${slow.toFixed(2)}`);
  assert.ok(half > slow && fast > 1.5 * slow, [slow, half, fast].map(v => v.toFixed(2)).join());
});

test('runny mud is stronger further down, and a tread holds it only while it turns slowly', () => {
  assert.ok(strength(SOILS.bog, 0.3) > strength(SOILS.bog, 0.02));
  assert.ok(rides(SOILS.bog, TRUCK, 6, 1, 1, 0.34) > 0.2, 'a slow wheel goes deep');
  assert.ok(clings(TRUCK.r, 3) > TRUCK.lug && clings(TRUCK.r, 9) < TRUCK.lug, 'at 20 mph it cleans itself, at 7 it does not');
  let h = 0; for (let k = 0; k < 240; k++) ({ h } = pack(h, TRUCK.lug, TRUCK.r, 2, true, DT));
  assert.ok(h > 0.8 * TRUCK.lug, `${(h * 1000).toFixed(1)} mm in the tread`);
  const { flung } = pack(h, TRUCK.lug, TRUCK.r, 15, false, DT); assert.ok(flung > 0, 'spun fast it flies off');
});

/** Drives through a strip of the Surface Lab. gas: always this much, or as much as the speed needs. */
function through(car, id, { mph = 99, range = 'high', gas, run, from = -12, aside = 0 }) {
  const strip = STRIPS.find(s => s.id === id), line = strip.z + aside, sim = run || createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  if (!run) sim.start({ car, track: 'park', mode: 'ta' });
  const c = sim.state; let time = 0, best = -Infinity, since = 0;
  Object.assign(c, { cd: 0, x: (strip.x + from) * M, y: line * M, a: 0, z: null, vx: 0, vy: 0, wheels: null, crawl: null });
  c.low.range = range;
  for (; c.x < (strip.x + strip.long + 4) * M && time < 60 && since < 8; time += DT, since += DT) {
    const v = c.crawl ? c.crawl.speed() * 2.237 : 0, slow = mph - v, off = Math.atan2(line * M - c.y, 40) - Math.atan2(Math.sin(c.a), Math.cos(c.a));
    sim.step(DT, { steer: clamp(off * 2.2, -1, 1), throttle: gas ?? clamp(slow * 0.35 + 0.3, 0, 1), brake: 0, hand: false });
    if (c.x > best + 3) { best = c.x; since = 0; }
  }
  return { sim, done: c.x >= (strip.x + strip.long + 4) * M, time };
}
const mean = (g, part, what = 0) => { let sum = 0; for (let j = part * 32; j < part * 32 + 32; j++) for (let i = 0; i < ACROSS; i++) sum += g.data[(j * ACROSS + i) * 4 + what]; return sum / 32 / ACROSS; };

for (const car of ['ford_bronco_4dr_2022', 'f150_raptor_r']) test(`Medium Bog: ${car} is slow at a crawl and quick at full gas, comes out dirty, and deep water washes it`, () => {
  const crawl = through(car, 'bog', { mph: 6, range: 'low', gas: 0.35 });
  const { sim, done, time } = through(car, 'bog', { mph: 99, gas: 1 }), { grime } = sim.state;
  assert.ok(done, 'stuck at full gas');
  assert.ok(!crawl.done || crawl.time > 3 * time, `${crawl.time.toFixed(0)} s at a crawl, ${time.toFixed(0)} s at full gas`);
  assert.ok(mean(grime, 0) > 40 && mean(grime, 1) > 40 && mean(grime, 3) > 40, [0, 1, 3].map(p => mean(grime, p).toFixed(0)).join());
  const low = () => { let sum = 0; for (let i = 0; i < ACROSS; i++) sum += grime.data[(8 * ACROSS + i) * 4]; return sum / ACROSS; }, before = low();
  through(car, 'wade33', { mph: 5, run: sim });
  assert.equal(sim.state.grime, grime);
  assert.ok(low() < before * 0.1, `${before.toFixed(0)} before, ${low().toFixed(0)} after`);
});

test('from a stop in the deep end wheel speed gets the Bronco out', () => {
  const [little, all] = [0.35, 1].map(gas => through('ford_bronco_4dr_2022', 'bog', { mph: 99, gas, from: 42 }));
  assert.ok(all.done && (!little.done || little.time > 4 * all.time), `${little.time.toFixed(0)} s with a third of the gas, ${all.time.toFixed(0)} s with all of it`);
});

test('mud is heavier further down, and a tyre pulls no more than the clay under it holds', () => {
  assert.ok(density(1.7) > 1500 && density(1.7) < density(0.6) && density(0.6) < 1800, [1.7, 0.6].map(i => density(i).toFixed(0)).join());
  const on = holds => pulls(SOILS.mire, TRUCK, 0.4, 6, 1, 0.03, 0, 1, 0.5, { open: 0.39, full: 0.24, holds });
  assert.ok(on(25) > 1.3 * on(8), `firm clay ${on(25).toFixed(2)}, soft ${on(8).toFixed(2)}`);
  assert.ok(rides(SOILS.mire, TRUCK, 6, 1, 1, 1.5) > 0.6, 'no wheel finds a hold near the top of the deep bog');
});

for (const car of ['ford_bronco_4dr_2022', 'f150_raptor_r']) test(`${car}: Shallow Mud is easy, the ruts along the sides of the Deep Bog take wheel speed, its middle rut hangs the truck up`, () => {
  const shallow = through(car, 'shallow', { gas: 0.35 }), [left, right, middle] = PATHS.map(p => through(car, 'deepbog', { gas: 1, aside: p.at }));
  assert.ok(shallow.done && shallow.time < 16, `${shallow.time.toFixed(0)} s through 4 inches`);
  assert.ok(left.done && right.done && right.time > left.time, `${left.done} ${left.time.toFixed(0)} s, ${right.done} ${right.time.toFixed(0)} s`);
  const { crawl } = middle.sim.state;
  assert.ok(!middle.done && crawl.touch > 0.5 * crawl.truck.mass * 9.81, `${middle.done ? 'through' : 'stuck'}, ${(crawl.touch / 1000).toFixed(1)} kN on its belly`);
  if (car.startsWith('ford')) assert.ok(!through(car, 'deepbog', { gas: 1, aside: 3.2 }).done, 'and beside it there is no bottom');
});

test('where mud lands follows from the angle of the front wheels', () => {
  const sides = degrees => {
    const c = { car: { id: 'ford_bronco_4dr_2022', len: 48, wid: 21.9 }, x: 0, y: 0, a: 0, vx: 9 * M, vy: 0 }, S = { wheels: [] }, a = degrees / 57.3;
    const wheels = [[14.5, 9], [14.5, -9], [-14.5, 9], [-14.5, -9]].map(([x, y], i) => { S.wheels[i] = { ground: { soil: SOILS.bog, deep: 0.3 }, deep: 0.02, flung: i < 2 ? 6e-4 : 0, mud: SOILS.bog, caked: 0.004, slid: [0, 0], tossed: 0 }; return { x, y, vx: 9, vy: 0, cx: Math.cos(i < 2 ? a : 0), cy: Math.sin(i < 2 ? a : 0), turn: 9, touches: i < 2 }; });
    for (let k = 0; k < 480; k++) dirty({ save: { wx: {} } }, c, S, wheels, TRUCK, DT);
    return [mean(c.grime, 0), mean(c.grime, 1)]; // left, right
  };
  const [left, right] = sides(0), turned = sides(-10), other = sides(10);
  assert.ok(Math.abs(left - right) < 0.35 * Math.max(left, right), `straight on, both sides alike: ${left.toFixed(1)}, ${right.toFixed(1)}`);
  assert.ok(turned[1] > 1.5 * turned[0] && other[0] > 1.5 * other[1], `steered left ${turned.map(v => v.toFixed(1))}, right ${other.map(v => v.toFixed(1))}: the wheel that turns its back outwards throws along the doors, the other into its arch`);
});

test('a gob stops at the first panel in its way', () => {
  const b = { len: 4.8, high: 1.9, end: 2.4, side: 0.95, sill: () => 0.42, bonnet: 1.15, glass: 0.8 }, hits = [], hit = (...at) => hits.push(at);
  fly(b, [1.4, 0.45], 0.5, 0.6, 1.5, 0, 3, -5, () => 0.99, hit); // from the right, straight at the door
  fly(b, [1.4, 0.45], 3, 0.8, 0, -6, 2, 0, () => 0.99, hit); // from ahead, at the grille
  fly(b, [1.4, 0.45], 0.5, 0.6, 1.5, 0, 3, 5, () => 0.99, hit); // away from the car
  assert.deepEqual(hits.map(h => h[0]), [1, 4]);
});

test('a car gets dusty on a dirt track and beside the asphalt, and stays clean on it', () => {
  const drive = (track, x, long = 12) => { const sim = createSim({ ...data, anyCar: true, random: () => 0.5 }); sim.start({ car: 'mustang', track, mode: 'ta' }); const c = sim.state; c.cd = 0; for (let t = 0; t < long; t += DT) sim.step(DT, { steer: x, throttle: 0.7, brake: 0, hand: false }); return c.grime ? mean(c.grime, 3, 1) : 0; };
  assert.ok(drive('dirttest', 0.2) > 20);
  assert.ok(drive('spa', 0.1) > 10);
  assert.equal(drive('skid', 0, 3), 0);
});

test('only the player\'s car takes mud, and the tyres of clean cars still work', () => {
  const read = dirty => { const shader = { uniforms: {}, vertexShader: '#include <common>', fragmentShader: '#include <common>' }; carMaterials(null, dirty).tyre('dirt').onBeforeCompile(shader); return shader; };
  assert.ok(!('uGrimeOn' in read(false).uniforms));
  assert.ok('uGrimeOn' in read(true).uniforms);
});
