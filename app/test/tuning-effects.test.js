// What the player tunes has to reach the car, also in the middle of a run, and RECOVER has to leave it standing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { v4pBrakeU } from '../src/physics/brakes.js';
import { PARAM_DEFS } from '../src/physics/car-data.js';
import { createSim } from '../src/physics/sim.js';
import { JUMPS, SETTINGS } from '../src/ui/settings-list.js';

const TRUCK = 'f150_raptor_r', MPH = 0.22, DT = 1 / 120;
const make = (save = {}) => createSim({ ...data, save, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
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
    const sim = started({ track: 'drag', mode: 'ta' }, { credits: 1e6 });
    drive(sim, 0.2, BRAKE);
    sim.leave();
    sim.choose({ car: TRUCK }); // looking at another car
    if (change) for (let i = 0; i < 5; i++) sim.garage.buy('engine');
    sim.choose({ car: 'mustang' });
    sim.back();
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
    drive(sim, 5, t => ({ throttle: 1, steer: want.mode === 'drift' && t > 2 ? 0.6 : 0 }));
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

test('a slider or an upgrade that changes nothing where the player drives says so', () => {
  const idle = (want, opts = {}) => { const sim = make({ opts }); sim.choose(want); return sim.tuning.sliders().filter(s => s.idle).map(s => s.def.k).join(); };
  assert.equal(idle({ track: 'fair', mode: 'drift' }), 'oversteer,steerRate,yawResp');
  assert.equal(idle({ track: 'fair', mode: 'drift', car: TRUCK }), 'oversteer,steerRate,yawResp,awdF');
  assert.equal(idle({ track: 'fair', mode: 'drift' }, { tyreModel: 'new' }), '');
  assert.equal(idle({ track: 'fair', mode: 'ta' }), '');
  assert.equal(idle({ track: 'offroad', mode: 'ta', car: TRUCK }), 'oversteer,steerRate,yawResp');
  const ups = want => { const sim = make({}); sim.start({ car: 'mustang', ...want }); sim.leave(); return sim.garage.upgrades().filter(u => u.idle).map(u => u.k).join(); };
  assert.equal(ups({ track: 'fair', mode: 'drift' }), 'susp,steer,turbo');
  assert.equal(ups({ track: 'fair', mode: 'ta' }), 'kit');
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
