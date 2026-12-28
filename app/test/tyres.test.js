// The tyres: how far they give with more or less air, that the driving and the picture agree on it, and that their shape stays a tyre.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSim } from '../src/physics/sim.js';
import { CRAWLERS } from '../src/physics/crawler.js';
import { SOILS, pressing, sinks, tyreOf } from '../src/physics/soil.js';
import { STRIPS } from '../src/physics/surface-lab.js';
import { KINDS } from '../src/physics/tyre-kinds.js';
import { PRESSURES, firmer, gives, rolls, stiffness } from '../src/physics/tyre-pressure.js';
import { createFlex } from '../src/render/flex.js';
import { readPose } from '../src/render/pose.js';
import { hasTread, heights, patternOf } from '../src/render/tread.js';
import '../src/render/treads-more.js';
import { TYRES } from '../src/render/tyre-fit.js';
import { outline, tyreGeometry } from '../src/render/tyre.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, MM = 1000, NONE = { steer: 0, throttle: 0, brake: 0, hand: false };
const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a.toFixed(3)}, wanted ${b} within ${by}`);

/** A truck in the middle of a strip of the Surface Lab, standing, with this setting of the air (0, 1, 2). */
function onStrip(id, air, car = 'ford_bronco_4dr_2022', from = 0.5) {
  const sim = createSim({ ...data, anyCar: true, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } }), strip = STRIPS.find(s => s.id === id);
  sim.start({ car, track: 'park', mode: 'ta' });
  Object.assign(sim.state, { cd: 0, x: (strip.x + strip.long * from) * M, y: strip.z * M, a: 0, z: null, vx: 0, vy: 0, wheels: null });
  for (let i = 0; i < air; i++) sim.pressure();
  for (let i = 0; i < 360; i++) sim.step(DT, NONE);
  return sim;
}

test('a 315/70R17 is as stiff as Rhyne\'s formula says, and gives more with less air', () => { // the formula agrees within a tenth of an inch with a 275/65R18 that was measured, see docs/tyres.md
  const { tyre } = CRAWLERS.ford_bronco_4dr_2022;
  near(stiffness(tyre, 36) / 1e6, 0.253, 0.002, 'kN/mm at 36 psi');
  near(stiffness(tyre, 15) / 1e6, 0.125, 0.002, 'kN/mm at 15 psi');
  near(gives(tyre, 12, 5673) * MM, 53, 1, 'mm at 12 psi');
});

test('trucks stand as far down on their tyres as their weight and the air in them say, in the driving and in the picture', () => {
  for (const car of Object.keys(CRAWLERS)) for (const [air, psi] of PRESSURES.entries()) {
    const sim = onStrip('rock', air, car), { crawl, low } = sim.state, { mass, front, tyre } = CRAWLERS[car];
    assert.equal(low.psi, psi);
    crawl.hubs.forEach((h, i) => near(h.give * MM, gives(tyre, psi, mass * 9.81 / 2 * (i < 2 ? front : 1 - front)) * MM, 6, `${car} at ${psi} psi, wheel ${i}, mm`));
    const pose = createFlex().settle(sim, readPose(sim), [0, 1, 2, 3].map(() => tyre), DT);
    near(pose.give0 / M, crawl.hubs[0].give, 0.002, 'the picture');
  }
});

test('air goes out in two steps and comes back, and other cars have nothing to let out', () => {
  const sim = onStrip('dirt', 0);
  for (const psi of [20, 12, 38]) { sim.pressure(); for (let i = 0; i < 360; i++) sim.step(DT, NONE); assert.equal(sim.state.low.psi, psi); }
  sim.start({ car: 'mustang', track: 'offroad', mode: 'ta' });
  sim.pressure();
  assert.equal(sim.state.low, undefined);
});

test('with less air a truck is quicker through sugar sand and sinks less, and on the road it rolls worse', () => {
  const run = (id, air) => { const sim = onStrip(id, air, undefined, 0.1), x = sim.state.x; let t = 0; while (sim.state.x - x < 35 * M && t < 20) { sim.step(DT, { ...NONE, throttle: 1 }); t += DT; } return { t }; };
  const [full, soft] = [run('sugar', 0), run('sugar', 2)];
  assert.ok(soft.t < full.t * 0.92, `${full.t.toFixed(1)} s, then ${soft.t.toFixed(1)} s`);
  const tyre = tyreOf({ bodyK: 3 }), deep = (soil, psi) => sinks(SOILS[soil], 5.7, tyre, firmer(CRAWLERS.ford_bronco_4dr_2022.tyre, psi, SOILS[soil].flat));
  assert.ok(deep('sand', 12) < deep('sand', 38) * 0.6 && deep('mud', 12) < deep('mud', 38) * 0.6);
  near(pressing(SOILS.firm, tyre, 0, deep('firm', 20)) / 5.7 + 0.018 * rolls(20), 0.07, 0.01, 'light sand at 20 psi takes 7% of the weight, as measured'); // docs/surfaces.md [5]
  const slows = air => { const sim = onStrip('rock', air, undefined, 0.1); Object.assign(sim.state.crawl, { vx: 5 }); sim.state.low.hold = false; sim.state.crawl.hubs.forEach(h => { h.turn = 5 / 0.448; }); for (let i = 0; i < 240; i++) sim.step(DT, NONE); return sim.state.crawl.vx; };
  assert.ok(slows(2) < slows(0));
});

test('every tyre has a round shoulder, is widest in the middle of its sidewall and has a whole surface', () => {
  const [truck, sports] = [{ r: 4.56, rim: 2.28, half: 1.6, bead: 1.35 }, { r: 3.5, rim: 2.7, half: 1.4, bead: 1.3 }];
  assert.deepEqual(Object.keys(KINDS).filter(kind => !hasTread(kind)), [], 'a tyre without a tread');
  for (const [kind, size] of [['dirt', truck], ['mud', truck], ['road', sports], ['re71rs', sports], ['a055', sports]]) {
    const { list, long } = outline(kind, size), widest = list.reduce((a, b) => (b.z > a.z ? b : a));
    assert.ok(widest.d > 1.3 && widest.d < 1.6 && long > size.r - size.rim - 0.3);
    const g = tyreGeometry(kind, size), { position, normal, side } = g.attributes, seen = new Map();
    for (const a of [position, normal, side]) assert.ok(a.array.every(Number.isFinite));
    const key = i => [0, 1, 2].map(k => Math.round(position.array[i * 3 + k] * 500) / 500 + 0).join();
    for (let i = 0; i < g.index.count; i += 3) for (let k = 0; k < 3; k++) { const e = [key(g.index.array[i + k]), key(g.index.array[i + (k + 1) % 3])]; if (e[0] === e[1]) continue; const name = e.sort().join('|'); seen.set(name, (seen.get(name) || 0) + 1); }
    const open = [...seen].filter(([name, n]) => n === 1 && name.split('|').some(p => { const [x, y] = p.split(',').map(Number); return Math.hypot(x, y) > size.rim + 0.05; }));
    assert.equal(open.length, 0, `${kind}: ${open.length} open edges above the rim`);
    assert.ok(g.index.count / 3 < 6500, `${kind}: ${g.index.count / 3} triangles`);
  }
  assert.ok(!TYRES.redbull_rb22_2026);
});

test('each new tread is as open against the old one as the driving takes it to be', () => {
  const groove = kind => { const h = heights(patternOf(kind)); let sum = 0, n = 0; for (let i = 0; i < h.length; i++) if (Math.abs(i % 1024 - 511.5) < 230) { sum += 1 - h[i]; n++; } return sum / n; }; // the tread is the middle half of the picture
  for (const [kind, old] of [['mud', 'dirt'], ['re71rs', 'road'], ['a055', 'road']]) near(groove(kind) / groove(old), KINDS[kind].hollow / KINDS[old].hollow, 0.05, kind);
});

test('a tyre that only rolls throws hardly any dirt, however little air is in it', () => {
  const lumps = (air, gas) => {
    const sim = onStrip('dirt', air, undefined, 0.1), s = sim.state.crawl;
    let n = 0, was = sim.state.soil.wheels.map(w => w.owed);
    s.vx = 5; sim.state.low.hold = false;
    s.hubs.forEach(h => { h.turn = 5 / (0.448 - h.give); });
    for (let i = 0; i < 240; i++) { sim.step(DT, { ...NONE, throttle: gas }); const now = sim.state.soil.wheels.map(w => w.owed); now.forEach((v, k) => { n += v < was[k] ? v - was[k] + Math.ceil(was[k] - v) : v - was[k]; }); was = now; }
    return n;
  };
  for (const air of [0, 2]) assert.ok(lumps(air, 0) < lumps(air, 1) / 10, `at ${PRESSURES[air]} psi: ${lumps(air, 0).toFixed(0)} rolling, ${lumps(air, 1).toFixed(0)} at full gas`);
  assert.ok(lumps(2, 0) < 25);
});
