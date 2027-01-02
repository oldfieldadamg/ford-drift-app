// Springs, bars, shocks and differential in Drift and on dirt: what a car comes with there, and that each change does what it does to a real one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SETUP_KEYS } from '../src/physics/chassis.js';
import { createSim } from '../src/physics/sim.js';
import { testDrive } from '../src/physics/test-drive.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, TRUCK = 'f150_raptor_r', BRONCO = 'ford_bronco_4dr_2022';

/** Sets sliders. The differential can be more open than its sliders go: as numbers, which a tune may hold. */
function put(sim, { lockP, lockC, preload, ...tune }) {
  for (const k in tune) sim.tuning.set(k, tune[k]);
  if (lockP !== undefined) sim.tuning.fromText(JSON.stringify({ tune: { ...JSON.parse(sim.tuning.toText()).tune, lockP, lockC, preload } }));
}

function run({ car = 'mustang', track = 'skid', mode = 'drift', mph = 45, seconds = 4, tune = {}, input, see }) {
  const sim = createSim({ ...data, anyCar: true, random: seeded(3), save: { opts: { time: 0 } }, onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.start({ car, track, mode });
  put(sim, tune);
  const c = sim.state;
  Object.assign(c, { cd: 0, vx: mph / MPH * Math.cos(c.a), vy: mph / MPH * Math.sin(c.a) });
  const { x, y } = track === 'skid' ? { x: 2800, y: 1500 } : c;
  for (let t = 0; t < seconds; t += DT) { Object.assign(c, { x, y }); sim.step(DT, input(t, c)); see?.(c, t, sim); }
  return { c, sim };
}
const slide = t => ({ steer: t < 0.8 ? 1 : 0.45, throttle: t < 0.8 ? 1 : 0.8 }), OPEN = { lockP: 0.05, lockC: 0.05, preload: 0 };
/** How far apart the two wheels of an axle got, m/s. */
const apart = how => { const most = [0, 0]; run({ input: slide, ...how, see(c) { const w = c.w46.each; most[0] = Math.max(most[0], Math.abs(w[0] - w[1])); most[1] = Math.max(most[1], Math.abs(w[2] - w[3])); } }); return most; };

test('in Drift the rear wheels are welded together until the player opens them, and front wheels without drive roll freely', () => {
  const [front, back] = apart({});
  assert.ok(back < 1e-6 && front > 0.3, `${front} and ${back} m/s`);
  assert.ok(apart({ tune: OPEN })[1] > 1);
});

test('on dirt trucks have their lockers on, and cars keep the differential they have on the road', () => {
  const dirt = { track: 'offroad', mode: 'ta', mph: 25, input: () => ({ steer: 1, throttle: 0.7 }) };
  assert.ok(apart({ ...dirt, car: TRUCK })[1] < 1e-6 && apart({ ...dirt, car: TRUCK })[0] > 0.3, 'the Raptor R has one behind');
  assert.ok(apart({ ...dirt, car: BRONCO }).every(v => v < 1e-6), 'the Bronco has two');
  assert.ok(apart(dirt)[1] > 0.1);
});

test('with all-wheel drive the coupling in the middle keeps the front wheels from running away', () => {
  let most = 0;
  run({ car: TRUCK, track: 'offroad', mode: 'ta', mph: 10, input: () => ({ steer: 1, throttle: 1 }), see(c, t) { if (t > 1) most = Math.max(most, c.w46.w[0] - c.w46.w[1]); } });
  assert.ok(most < 6, `${most} m/s`);
});

const strip = (want, tune = {}) => {
  const sim = createSim({ ...data, anyCar: true, random: seeded(3), save: { opts: { time: 0 } }, onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.start(want);
  put(sim, tune);
  const all = () => JSON.stringify([sim.state, sim.params, sim.save], (k, v) => (k === 'late' ? undefined : v)), was = all(), step = sim.tuning.test().start(testDrive);
  let out;
  while (!out) out = step();
  assert.equal(all(), was, 'it only looks'); // late: worked out once and kept with the engine's figures
  return out;
};

test('the strip in Drift: every rear-drive car slides and goes over to the other side', () => {
  for (const car of ['mustang', ...Object.keys(data.cars)].filter(id => ![TRUCK, BRONCO, 'redbull_rb22_2026', 'porsche_911_turbo_s_2021' /* all four wheels pull */].includes(id))) {
    const out = strip({ car, track: 'depot', mode: 'drift' });
    assert.ok(out.goes > 0.2 && out.goes < 1.5 && out.angle > 25 && out.angle < 65 && out.kept > 15 && out.kept < 75 && out.swing > 0.5 && out.swing < 3, `${car}: ${JSON.stringify(out)}`); // the strong ones gain speed from 50 mph: at 32 degrees a slide brakes less than at 48
  }
});

test('in Drift a soft front bar lets the car slide sooner, a soft rear one, stiff front springs and an open differential later', () => {
  const at = tune => strip({ car: 'mustang', track: 'depot', mode: 'drift' }, tune), usual = at({});
  assert.ok(at({ arbF: 0 }).goes < usual.goes - 0.03);
  assert.ok(at({ arbR: 0 }).goes > usual.goes + 0.02 && at({ sprF: 1e9 }).goes > usual.goes + 0.02);
  assert.ok(at(OPEN).goes > usual.goes + 0.04);
});

test('on dirt a soft front bar lets the truck corner harder and a stiff one makes it run wide', () => {
  const at = tune => strip({ car: TRUCK, track: 'offroad', mode: 'ta' }, tune), usual = at({});
  assert.ok(usual.side > 0.5 && usual.side < 1.5 && usual.exit > 20 && usual.stop > 40 && usual.spare === undefined, JSON.stringify(usual));
  assert.ok(at({ arbF: 0 }).side > usual.side + 0.005 && at({ sprF: 1e9 }).side < usual.side - 0.015, JSON.stringify([usual, at({ arbF: 0 }), at({ sprF: 1e9 })]));
});

test('every slider of the set-up changes the drive, in Drift and on dirt', () => {
  const steer = t => ({ throttle: t > 2 && t < 4 ? 0 : 0.8, steer: t > 2 && t < 4 ? 0.8 : Math.sin(t * 1.7) * 0.8, brake: t > 5 && t < 5.4 ? 1 : 0 });
  for (const want of [{ car: 'mustang', track: 'depot', mode: 'drift' }, { car: TRUCK, track: 'dirttest', mode: 'ta' }]) {
    const end = tune => { const { c } = run({ ...want, tune, seconds: 7, input: steer }); return [c.vx, c.vy, c.a * 100]; }, plain = end({}), sim = createSim({ ...data, anyCar: true, save: {} });
    sim.start(want);
    sim.tuning.setDiff('2-way'); // a locked one has nothing to slide
    const dirt = want.mode === 'ta', all = sim.tuning.sliders().map(s => s.def).filter(d => SETUP_KEYS.includes(d.k));
    assert.equal(all.length, SETUP_KEYS.length - 1 - (dirt ? 6 : 0)); // lock off the gas goes by the type. On dirt no pressures, camber, caster, and Ackermann, which only the angle kit opens
    for (const d of all.filter(({ k }) => k !== 'preload')) { // a locked differential has no use for preload
      const most = Math.max(...[d.min, d.max].map(v => Math.hypot(...end({ [d.k]: v }).map((x, i) => x - plain[i]))));
      assert.ok(most > (d.k === 'lockP' ? 0.05 : dirt ? 0.2 : 0.5) /* in a slide with the gas on any lock from about 30% up is as good as a locked one: "Differential" in docs/suspension.md */, `${want.track}: ${d.k} moves it by ${most}`); // where one drive ends says little about how much: the rear shocks move it by 0.28 to 0.56, up and down, with the truck's Ackermann from 0 to 70%
    }
  }
});
