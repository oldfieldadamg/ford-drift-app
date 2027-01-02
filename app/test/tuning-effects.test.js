// What the player tunes has to reach the car, also in the middle of a run, and RECOVER has to leave it standing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { toTheLine } from './strip-driver.js';
import { v4pBrakeU } from '../src/physics/brakes.js';
import { PARAM_DEFS } from '../src/physics/car-data.js';
import { SETUP_KEYS } from '../src/physics/chassis.js';
import { createSim } from '../src/physics/sim.js';
import { find } from '../src/physics/catalog.js';
import { openShelves } from '../src/physics/parts.js';
import { testDrive } from '../src/physics/test-drive.js';
import { JUMPS, SETTINGS } from '../src/ui/settings-list.js';

openShelves(find);
const TRUCK = 'f150_raptor_r', MPH = 0.22, DT = 1 / 120;
const make = (save = {}) => createSim({ ...data, anyCar: true, save, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
const drive = (sim, secs, input) => { for (let i = 0; i < secs / DT; i++) sim.step(DT, input(i * DT)); };
const GAS = () => ({ throttle: 1 }), BRAKE = () => ({ brake: 1 }), NOTHING = () => ({});
function started(want, save) {
  const sim = make(save);
  sim.start({ car: 'mustang', track: 'fair', mode: 'ta', ...want });
  drive(sim, 3.1, NOTHING); // the lights
  return sim;
}
/** Speed lost in half a second of full braking from about 60 mph. */
function braking(sim) {
  Object.assign(sim.state, { vx: Math.cos(sim.state.a) * 273, vy: Math.sin(sim.state.a) * 273 });
  if (sim.state.w46) sim.state.w46 = null;
  drive(sim, 0.5, BRAKE);
  return 273 - Math.hypot(sim.state.vx, sim.state.vy);
}

test('the brake slider counts in the middle of a run, also after the first braking', () => {
  for (const mode of ['ta', 'drift']) {
    const [before, after] = [false, true].map(tuned => {
      const sim = started({ mode });
      braking(sim);
      if (tuned) sim.tuning.set('brake', PARAM_DEFS.find(d => d.k === 'brake').min);
      return braking(sim);
    });
    assert.ok(after < before * 0.9, `${mode}: ${before.toFixed(0)} units/s lost before, ${after.toFixed(0)} after`);
  }
});

test('what was bought or tuned in the menu counts when the run goes on', () => {
  const gained = change => {
    const sim = started({ track: 'drag', mode: 'ta' });
    drive(sim, 0.2, BRAKE);
    sim.leave();
    sim.choose({ car: TRUCK }); // looking at another car
    sim.choose({ car: 'mustang' });
    if (change) for (const id of ['pulley', 'gears', 'a055']) assert.ok(sim.garage.fit(id));
    sim.back();
    for (let i = 0; i < 20 / DT && sim.state.dg.phase !== 'stage'; i++) sim.step(DT, toTheLine(sim.state));
    drive(sim, 3.1, NOTHING); // the lights
    const from = sim.state.sp;
    drive(sim, 5, GAS);
    return sim.state.sp - from;
  };
  const [before, after] = [gained(false), gained(true)];
  assert.ok(after > before * 1.05, `${(before * MPH).toFixed(1)} mph in 5 s before, ${(after * MPH).toFixed(1)} after`);
});

test('the braking zones follow the brakes and the settings', () => {
  const zones = sim => sim.track.pts.filter((_, i) => i % 40 === 0).map(([x, y], k) => { // the car at 125 mph at many places
    const [tx, ty] = sim.track.tan[k * 40];
    Object.assign(sim.state, { x, y, a: Math.atan2(ty, tx), vx: tx * 570, vy: ty * 570 });
    const g = sim.guide.ahead(3200);
    return Array.from(g.zone.subarray(0, g.count)).join('');
  }).join();
  const at = (change, want = {}) => { const sim = started({ track: 'suzuka', ...want }), old = zones(sim); change(sim); return [old, zones(sim)]; };
  const [a, b] = at(sim => sim.tuning.set('brake', 300));
  assert.notEqual(a, b, 'weaker brakes: earlier zones');
  const [c, d] = at(sim => { sim.save.opts.dirtGrip = 0.4; }, { track: 'offroad', car: TRUCK });
  assert.notEqual(c, d, 'less grip on dirt: other zones');
});

test('after RECOVER the car stands still until the driver does something', () => {
  for (const want of [{ mode: 'drift' }, { mode: 'drift', track: 'skid' }, { mode: 'ta' }, { mode: 'ta', track: 'offroad' }, { mode: 'ta', track: 'offroad', car: TRUCK }]) {
    const sim = started(want);
    drive(sim, 5, t => ({ throttle: 1, steer: want.mode === 'drift' && t > 3 ? 0.6 : 0 })); // in the slide, but not yet at the barrier
    assert.ok(sim.state.sp * MPH > 15, `${JSON.stringify(want)}: only ${(sim.state.sp * MPH).toFixed(0)} mph`);
    sim.reset();
    const { x, y } = sim.state;
    let most = 0;
    drive(sim, 1.5, () => { most = Math.max(most, Math.hypot(sim.state.vx, sim.state.vy) * MPH); return {}; });
    assert.ok(most < 1 && Math.hypot(sim.state.x - x, sim.state.y - y) < 3, `${JSON.stringify(want)}: rolls at ${most.toFixed(1)} mph by itself`);
    assert.equal(sim.state.gear, 1);
  }
});

test('RECOVER on the Drag Strip puts the car into its own lane', () => {
  const sim = started({ track: 'drag', mode: 'drag' });
  const lane = sim.state.y;
  drive(sim, 5, GAS);
  sim.reset();
  assert.ok(Math.abs(sim.state.y - lane) < 1, `${Math.abs(sim.state.y - lane)} units beside it`);
});

test('the drag slider is the air the car pushes through', () => {
  const { min, max } = PARAM_DEFS.find(d => d.k === 'drag');
  for (const want of [{ mode: 'ta' }, { mode: 'drift' }]) {
    const lost = value => {
      const sim = started(want);
      if (value !== undefined) sim.tuning.set('drag', value);
      Object.assign(sim.state, { vx: Math.cos(sim.state.a) * 600, vy: Math.sin(sim.state.a) * 600 }); // 132 mph, off the gas
      drive(sim, 0.8, NOTHING);
      return 600 - Math.hypot(sim.state.vx, sim.state.vy);
    };
    const [slippery, stock, blunt] = [lost(min), lost(), lost(max)];
    assert.ok(slippery < stock * 0.97 && blunt > stock * 1.05, `${want.mode}: ${[slippery, stock, blunt].map(v => (v * MPH).toFixed(1))} mph lost in 0.8 s`);
  }
});

test('a slider or a part that changes nothing where the player drives says so', () => {
  const idle = (want, opts = {}) => { const sim = make({ opts }); sim.choose(want); return sim.tuning.sliders().filter(s => s.idle).map(s => s.def.k).join(); };
  assert.equal(idle({ track: 'fair', mode: 'drift' }), '');
  assert.equal(idle({ track: 'fair', mode: 'drift', car: TRUCK }), 'awdF');
  assert.equal(idle({ track: 'fair', mode: 'drift' }, { tyreModel: 'new' }), '');
  assert.equal(idle({ track: 'fair', mode: 'ta' }), '');
  assert.equal(idle({ track: 'offroad', mode: 'ta', car: TRUCK }), '');
  const parts = (car, want) => { const sim = make({}); sim.choose({ car, ...want }); return sim.garage.parts().filter(p => p.idle).map(p => p.id).join(); };
  assert.equal(parts('porsche_911_gt3rs_992_2023', { track: 'fair', mode: 'drift' }), ''); // tires and wings count in Drift since it has the car's own grip
  assert.equal(parts('porsche_911_gt3rs_992_2023', { track: 'fair', mode: 'ta' }), '');
});

test('it is true what they say: such a slider leaves a run exactly as it was', () => {
  const steer = t => ({ throttle: t < 3 ? 1 : 0.6, steer: Math.sin(t * 1.7) * 0.8, brake: t > 6 && t < 6.6 ? 1 : 0, hand: t > 4 && t < 4.3 });
  for (const want of [{ track: 'fair', mode: 'drift', car: TRUCK }, { track: 'offroad', mode: 'ta', car: TRUCK }]) {
    const end = change => { const sim = make({}); sim.choose(want); sim.start(want); change?.(sim); drive(sim, 9, steer); return [sim.state.x, sim.state.y, sim.state.a]; };
    const plain = end(), all = make({});
    all.choose(want);
    for (const { def, value, idle } of all.tuning.sliders()) {
      const moved = end(sim => sim.tuning.set(def.k, value > (def.min + def.max) / 2 ? def.min : def.max));
      if (idle) assert.deepEqual(moved, plain, `${def.k} does something after all`);
    }
  }
});

test('RESET JUMP PHYSICS knows every jump setting', () => {
  assert.deepEqual(JUMPS, ['airG', 'jLand']);
  assert.ok(JUMPS.every(k => SETTINGS.some(s => s.key === k)));
});

test('every spring, bar, pressure and lock changes how the car drives on asphalt, in the middle of a run', () => {
  const steer = t => ({ throttle: t < 3 ? 1 : t > 3.5 && t < 6 ? 0 : 0.7, steer: t > 3.5 && t < 6 ? 0.7 : Math.sin(t * 1.7) * 0.8, brake: t > 6 && t < 6.6 ? 1 : 0 });
  const most = Object.fromEntries(SETUP_KEYS.map(k => [k, 0])); // units away from the usual car: preload does little in a Mustang, whose differential locks anyway, and much in the open one of the truck
  for (const car of ['mustang', TRUCK]) {
    const end = change => { const sim = make({ aidBy: { [car]: { tcs: 0, esc: 0 } } }); sim.start({ car, track: 'fair', mode: 'ta' }); drive(sim, 3.1, NOTHING); change?.(sim); drive(sim, 8, steer); return [sim.state.x, sim.state.y]; };
    const plain = end(), sim = make({});
    sim.choose({ car, track: 'fair', mode: 'ta' });
    for (const [type, k] of [['1-way', 'lockC'], ['2-way', 'lockC'], ['locked', 'lockP']]) { const [x, y] = end(s => s.tuning.setDiff(type)); most[k] = Math.max(most[k], Math.hypot(x - plain[0], y - plain[1])); }
    sim.tuning.setDiff('1.5-way'); // or the car's own, which has no preload to move
    for (const { def } of sim.tuning.sliders().filter(s => SETUP_KEYS.includes(s.def.k))) for (const v of [def.min, def.max]) {
      const [x, y] = end(s => s.tuning.set(def.k, v));
      most[def.k] = Math.max(most[def.k], Math.hypot(x - plain[0], y - plain[1]));
    }
  }
  assert.ok(SETUP_KEYS.filter(k => k !== 'ack').every(k => most[k] > 2), JSON.stringify(most)); // Ackermann: only with the angle kit, which drives as in Drift (ackermann.test.js)
});

test('the test drive leaves the run and the tune alone, and gives sane figures for every car', () => {
  for (const car of ['mustang', ...Object.keys(data.cars)]) {
    const sim = started({ car }), all = () => JSON.stringify([sim.state, sim.params, sim.save]), was = all(), run = sim.tuning.test().start(testDrive);
    let out;
    for (let i = 0; !out; i++) { assert.ok(i < 10); out = run(); }
    assert.equal(all(), was, car);
    assert.ok(out.side > 0.6 && out.side < 3.5 && (out.exit > 40 && out.exit < 90 || ['ford_gt40_1968', 'bmw_525i_e34_1990'].includes(car) && !out.exit) && /* no traction control: full gas out of a bend turns them round, held steering and all */ out.stop > 40 && out.stop < 180 && Math.abs(out.spare) < 40 && out.lift > -5 && out.lift < 80, `${car}: ${JSON.stringify(out)}`);
  }
});

test('the test drive finds what a set-up does', () => {
  const sim = started({}), at = tune => { for (const k of SETUP_KEYS) sim.tuning.revert(k); for (const k in tune) if (k === 'diff') sim.tuning.setDiff(tune[k]); else sim.tuning.set(k, tune[k]); const f = sim.tuning.test().start(testDrive); let out; while (!out) out = f(); return out; };
  const usual = at({}), stiff = at({ arbF: 1700 }), loose = at({ arbF: 0 }), welded = at({ diff: 'locked' }), low = at({ psiF: 24, psiR: 24 }), high = at({ psiF: 46, psiR: 46 });
  assert.ok(stiff.side < usual.side && stiff.spare > usual.spare + 1 && loose.spare < usual.spare - 1, 'a front bar pushes wide');
  assert.ok(welded.lift < usual.lift - 3, 'a welded differential keeps it straight off the gas');
  assert.ok(low.stop < usual.stop && high.stop > usual.stop && high.side < usual.side, JSON.stringify({ low, usual, high }));
});
