// The gearbox under braking: it goes by the speed of the car, not by wheels that the brakes hold still. Adam, Dec 30, 2026: "when braking in the beams car it would downshift too soon and get severe overrev and cause spin out".
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { V4PU } from '../src/physics/drivetrain.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, CARS = ['mustang', ...Object.keys(data.cars)].filter(id => id !== 'redbull_rb22_2026' /* stands and drives backwards within the time */);

/** Floored at 95 mph for a second, then the whole brake pedal with a little steering. Returns the most revs after a shift down once the wheels turn with the road again (share of the redline), the most slide (degrees), and how fast the driven wheels turned backwards (m/s). */
function brakeHard(car, mode, gears, abs = true) {
  const sim = createSim({ ...data, anyCar: true, save: { padLayout: 'open', aidBy: abs ? undefined : { [car]: { abs: 0, tcs: 0, esc: 0 } }, opts: { time: 0, gears } }, random: seeded(7), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'fair', mode });
  const c = sim.state, { x, y } = c, out = { revs: 0, slide: 0, back: 0, shifts: 0 };
  Object.assign(c, { cd: 0, vx: 95 / MPH * Math.cos(c.a), vy: 95 / MPH * Math.sin(c.a) });
  let gear, n = 0;
  for (let t = 0; t < 5; t += DT) {
    Object.assign(c, { x, y });
    const brake = t > 1;
    if (gears === 'manual') { if (!brake && c.v4px > 0.97) sim.shift(1); if (brake && n++ % 24 === 0) sim.shift(-1); } // the player asks for a lower gear five times a second
    sim.step(DT, brake ? { brake: 1, steer: 0.3 } : { throttle: 1 });
    const v = Math.hypot(c.vx, c.vy);
    if (!brake || v * MPH < 12) continue;
    if (gear != null && c.v4pS.g < gear) { out.shifts++; out.revs = Math.max(out.revs, v * V4PU / (c.v4pM.vr[c.v4pS.g] * (c.v4pE.vk || 1))); }
    gear = c.v4pS.g;
    out.slide = Math.max(out.slide, Math.abs(Math.atan2(c.vy * Math.cos(c.a) - c.vx * Math.sin(c.a), c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a))) * 57.3);
    out.back = Math.max(out.back, -Math.min(...c.w46.w));
  }
  return out;
}

for (const [mode, name] of [['drift', 'Drift'], ['ta', 'a race, a time trial and practice']]) test(`${name}: braking hard, the automatic gearbox shifts down only when the engine can take it`, () => {
  for (const car of CARS) for (const abs of mode === 'drift' ? [true] : [true, false]) {
    const { revs, shifts } = brakeHard(car, mode, 'auto', abs);
    assert.ok(shifts > 0 && revs < 0.6, `${car}${abs ? '' : ' without ABS'}: ${revs} of the redline after a shift, ${shifts} shifts`); // up to 6.9: 2.85 in the BEAMS coupe, from 4th to 1st at 88 mph
  }
});

test('by hand no gear goes in that would take the engine past its redline', () => {
  for (const car of CARS) for (const mode of ['drift', 'ta']) {
    const { revs, shifts } = brakeHard(car, mode, 'manual', false);
    assert.ok(shifts > 0 && revs <= 1.005, `${car}, ${mode}: ${revs} of the redline`); // up to 1.9 in 6.9
  }
});

test('locked wheels stand still, and the car goes on straight', () => {
  for (const car of CARS) {
    const { slide, back } = brakeHard(car, 'ta', 'auto', false);
    assert.ok(back < 0.2, `${car}: wheels turn backwards at ${back} m/s`); // the game took them for a car that stands and engaged reverse
    assert.ok(slide < 15, `${car}: ${slide} degrees sideways`); // 70 to 175 in 6.9
  }
});
