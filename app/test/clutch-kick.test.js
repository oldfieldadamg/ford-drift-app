// A clutch kick in Drift: the engine keeps its revs and spins the wheels up, and neither the gearbox nor the limiter takes the gas away in a slide.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineOf, readSound } from '../src/audio/engines.js';
import { createRevs } from '../src/audio/revs.js';
import { createSim } from '../src/physics/sim.js';
import { revs as dial } from '../src/ui/readouts.js';
import { data } from './load.js';

const DT = 1 / 120, MPH = 0.22, IN = 1, OUT = 1.3;
// The dial may fall to 0.6 after a kick: with its real gears the Ford GT lets the clutch in at 0.64 in third, and its maker gives 90% of the torque from half of the redline on.
const REAR = ['mustang', ...Object.values(data.cars).filter(p => (p.drive || 'rwd') === 'rwd' && p.uid !== 'redbull_rb22_2026').map(p => p.uid)];

/** 45 mph on a road that never ends. see: called after every step with the car, the time, what is heard: { revs (share of the redline), load }, and the dial (the same share). */
function drive({ car, mph = 45, seconds, input, see }) {
  const sim = createSim({ ...data, save: { padLayout: 'open', opts: { time: 0 } }, onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'skid', mode: 'drift' });
  const c = sim.state, ear = createRevs({ random: () => 0.5 });
  ear.engine = engineOf(readSound(c.car?.pkg?.sound));
  Object.assign(c, { cd: 0, vx: mph / MPH * Math.cos(c.a), vy: mph / MPH * Math.sin(c.a) });
  let shown;
  for (let t = 0; t < seconds; t += DT) {
    Object.assign(c, { x: 2800, y: 1500 });
    sim.step(DT, input(t));
    ear.step(DT, c, sim.params.maxSpeed, sim.clutch);
    see(c, t, { revs: ear.rpm / ear.engine.red, load: ear.load }, (shown = dial(c, sim.redline, sim.params.maxSpeed, shown, DT, ear.rpm / ear.engine.red)) / sim.redline);
  }
}
const spin = c => (c.wr - (c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a))) * MPH; // mph the rear wheels are faster than the road

for (const kick of ['clutch', 'hand']) test(`${kick === 'hand' ? 'handbrake' : 'clutch'} kick: the engine revs up, spins the wheels and does not bog`, () => {
  for (const car of REAR) {
    let inside = 0, least = 9, quiet = 9, spun = 0;
    drive({ car, seconds: 2.2, input: t => ({ steer: t > 0.4 ? 0.35 : 0, throttle: t < 0.6 ? 0.6 : 1, [kick]: t > IN && t < OUT }), see(c, t, ear) {
      if (t > IN && t < OUT) inside = Math.max(inside, c.v4px);
      if (t > OUT + 0.02) { least = Math.min(least, c.v4px); quiet = Math.min(quiet, ear.revs); }
      if (t > OUT && t < OUT + 0.2) spun = Math.max(spun, spin(c));
    } });
    assert.ok(inside > 0.95, `${car}: ${inside} of the redline with the clutch in`);
    assert.ok(least > 0.6 && quiet > 0.6, `${car}: the dial falls to ${least}, the sound to ${quiet}`);
    assert.ok(spun > 6, `${car}: the wheels spin only ${spun} mph faster than the road`); // at 45 mph a tyre is past its best grip from about 4 mph on. 15 up to 6.9, when a drift help pushed as hard as the tyres hold and more
  }
});

test('floored in a slide, dial and sound show the engine as the wheels turn it, and the limiter hardly cuts in', () => {
  for (const car of REAR) {
    let cut = 0, steps = 0, off = 0, shifted = 0;
    drive({ car, seconds: 5, input: t => ({ steer: 0.7, throttle: 1, hand: t < 0.2 }), see(c, t, ear) {
      if (c.v4pS.sh > 0) shifted = t;
      if (t < 1 || t < shifted + 0.1) return; // between two gears the engine turns by itself, and falls to the revs of the next one
      const wheels = c.wr * 0.0983 / (c.v4pM.vr[c.v4pS.g] * (c.v4pE.vk || 1));
      steps++;
      if (ear.load < 0.88) cut++;
      off = Math.max(off, Math.abs(c.v4px - Math.min(wheels, 1)));
    } });
    assert.ok(cut / steps < 0.05, `${car}: cut ${Math.round(cut / steps * 100)}% of the time`);
    assert.ok(off < 0.08, `${car}: the dial is ${off} off`);
  }
});

test('clutch in and floored: from idle to the redline as fast as a free engine, in the sound and on the dial too', () => {
  for (const car of REAR) {
    const at = {};
    drive({ car, mph: 0, seconds: 2, input: t => ({ throttle: t > 0.5 ? 1 : 0, clutch: true }), see(c, t, ear, shown) {
      if (t > 0.5) for (const [name, revs] of [['engine', c.eng], ['sound', ear.revs], ['dial', shown]]) if (revs > 0.95) at[name] ??= t - 0.5;
    } });
    assert.ok(at.engine > 0.08 && at.engine < 0.55, `${car}: the engine takes ${at.engine} s`);
    for (const name of ['sound', 'dial']) assert.ok(at[name] < at.engine + 0.1, `${car}: the ${name} takes ${at[name]} s, the engine ${at.engine}`);
  }
});

test('clutch in without gas: the engine falls towards idle, and letting it in does not lock the wheels', () => {
  let low, slowest = 0;
  drive({ car: 'mustang', seconds: 4, input: t => ({ throttle: t < 0.5 ? 1 : 0, clutch: t > 0.5 && t < 3 }), see(c, t) { if (t < 2.99) low = c.v4px; else slowest = Math.min(slowest, spin(c)); } });
  assert.ok(low < 0.3, `${low}`);
  assert.ok(slowest > -5, `${slowest} mph`);
});
