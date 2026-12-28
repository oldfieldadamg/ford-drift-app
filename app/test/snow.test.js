// Snow and the woods of Timber Ridge in the off-road park: the pull of snow against the tests it comes from, the trails of the east, and what lies across them.
import assert from 'node:assert/strict';
import test from 'node:test';
import { barsOn, EAST, LANES } from '../src/physics/east.js';
import { holds, pullsOn, sinksIn } from '../src/physics/snow.js';
import { KINDS } from '../src/physics/tyre-kinds.js';
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, PSI = 6.895, INPUT = { throttle: 0, brake: 0, steer: 0, hand: false };
/** A truck at the start of a lane of the Snow Lab. air: 0 for 38 psi, 1 for 20, 2 for 12. */
function begin(car, lane, air) {
  const sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'park', mode: 'ta' });
  const c = sim.state; Object.assign(c, { cd: 0, x: (lane.x - 5) * M, y: lane.z * M, a: 0, z: null, vx: 0, vy: 0, wheels: null }); Object.assign(c.low, { range: 'high', lockers: 0, air, psi: [38, 20, 12][air] });
  return { sim, c, park: sim.track.park, lane };
}
/** Gas until this many metres into the lane. Returns whether it got there. */
function gas({ sim, c, lane }, to) { for (let t = 0; t < 30 && c.x / M < lane.x + to; t += DT) sim.step(DT, { ...INPUT, throttle: 0.6 }); return c.x / M >= lane.x + to; }
const lane = id => LANES.find(l => l.id === id);

test('snow pulls as much as the Army measured: packed about 0.3, ice about 0.1', () => {
  for (const psi of [12, 20, 38]) {
    const packed = pullsOn('packed', psi * PSI, 0, 'dirt'), ice = pullsOn('ice', psi * PSI, 0, 'dirt'), deep = pullsOn('loose', psi * PSI, 0.3, 'dirt');
    assert.ok(packed > 0.26 && packed < 0.34, `packed ${packed}`);
    assert.ok(ice > 0.08 && ice < 0.2, `ice ${ice}`);
    assert.ok(deep > packed && deep < 0.55, `deep ${deep}`);
  }
  assert.ok(pullsOn('loose', 12 * PSI, 0.3, 'dirt') > pullsOn('loose', 38 * PSI, 0.3, 'dirt') * 1.1, 'less air pulls more in deep snow');
  assert.ok(pullsOn('packed', 200, 0, 'mud') < pullsOn('packed', 200, 0, 'dirt') && pullsOn('loose', 200, 0.6, 'mud', KINDS.mud) > pullsOn('loose', 200, 0.6, 'dirt', KINDS.dirt), 'a mud-terrain is weaker on packed snow and better in deep snow');
  for (const id of Object.keys(KINDS)) assert.ok(pullsOn('packed', 200, 0, id) > 0.1, id);
});
test('with less air a wheel sinks in less and has less to push away', () => {
  assert.ok(sinksIn(0.4, 12 * PSI, 180) < sinksIn(0.4, 38 * PSI, 180));
  assert.ok(sinksIn(0.4, 38 * PSI, 180) < 0.4);
  const tyre = { b: 0.31, r: 0.46 }; assert.ok(holds(tyre, 0, 0.1, 180) < holds(tyre, 0, 0.3, 180));
});
test('the trails of the east stay on the map, and logs lie across the road where they are said to', () => {
  const { park } = begin('ford_bronco_4dr_2022', lane('ice'), 0);
  for (const { id } of EAST) {
    const t = park.trails.find(q => q.id === id); assert.ok(t.length > 300, `${id} is ${t.length} m`);
    for (const l of barsOn(id)) assert.ok(l.s > 0 && l.s < t.length, `${id}: log at ${l.s}`);
  }
});
test('Snow Lab: a truck brakes with 0.25 to 0.36 g on packed snow and 0.08 to 0.15 on ice', () => {
  for (const [id, from, to] of [['packed', 0.25, 0.36], ['ice', 0.08, 0.15]]) {
    const run = begin('ford_bronco_4dr_2022', lane(id), 1), { sim, c } = run;
    assert.ok(gas(run, 24), id);
    const v = c.crawl.speed(), x = c.x; for (let k = 0; k < 3000 && c.crawl.speed() > 0.15; k++) sim.step(DT, { ...INPUT, brake: 1 });
    const g = v * v / 2 / ((c.x - x) / M) / 9.81; assert.ok(g > from && g < to, `${id}: ${g.toFixed(2)} g`);
  }
});
test('Snow Lab: 32 inches hold the Bronco at 38 psi, at 12 psi it gets through', () => {
  assert.ok(!gas(begin('ford_bronco_4dr_2022', lane('in32'), 0), 40)); assert.ok(gas(begin('ford_bronco_4dr_2022', lane('in32'), 2), 40));
});
