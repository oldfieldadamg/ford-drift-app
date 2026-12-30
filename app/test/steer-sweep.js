// How every car answers the steering at every speed: one tilt of the phone held at a steady speed, on a road that never ends.
// For steering.test.js, which compares it with steering-curves.json, and tools/steering.mjs, which writes that file and draws it.
import { createSim } from '../src/physics/sim.js';
import { V4PU } from '../src/physics/drivetrain.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, G = 9.81, DEG = 180 / Math.PI;
export const SPEEDS = [5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100, 120], TILTS = [0.1, 0.2, 0.35, 0.5, 1]; // mph; share of full steering: 0.1 is 2.3 degrees of tilt, 1 is 23
/** Where a car is steered. long: seconds until it runs steadily; a truck on dirt sways for a while first. */
export const PLACES = {
  drift: { mode: 'drift', track: 'skid', long: 2.5, over: 0.5 },
  road: { mode: 'ta', track: 'suzuka', long: 2.5, over: 0.5 },
  dirt: { mode: 'ta', track: 'dirttest', long: 9, over: 5 },
};
const TRUCKS = ['f150_raptor_r', 'ford_bronco_4dr_2022'];
export const cars = place => { const all = createSim(data).garage.cars().map(c => c.id); return all.filter(id => (place === 'road' ? true : (place === 'dirt') === TRUCKS.includes(id))); };

/** One car in one place: (mph, tilt) => { g: how hard it corners in the end, turn: degrees a second, radius: m, soon: seconds to two thirds of that, slip: degrees that it slides, below 0 with the tail out }. */
export function createHolder(car, place, opts = {}) {
  const { mode, track, long, over } = PLACES[place];
  const sim = createSim({ ...data, save: { padLayout: 'open', opts: { time: 0, ...opts } }, random: seeded(7), onEvent(type, d) { if (type === 'error') throw d.error; } });
  return (mph, tilt) => {
    sim.start({ car, track, mode });
    const c = sim.state, turns = [];
    Object.assign(c, { cd: 0, vx: mph / MPH * Math.cos(c.a), vy: mph / MPH * Math.sin(c.a) });
    const { x, y } = track === 'skid' ? { x: 2800, y: 1500 } : c;
    for (let k = 0; k < (0.5 + long) / DT; k++) {
      const short = mph - Math.hypot(c.vx, c.vy) * MPH, turning = k * DT >= 0.5;
      Object.assign(c, { x, y });
      sim.step(DT, { steer: turning ? tilt : 0, throttle: Math.max(0, Math.min(1, 0.12 + short * 0.15)), brake: short < -4 ? 0.2 : 0 });
      if (turning) turns.push(c.av * DEG);
    }
    const last = turns.slice(-Math.round(over / DT)), turn = last.reduce((a, b) => a + b, 0) / last.length, v = Math.hypot(c.vx, c.vy) * V4PU;
    const slip = Math.atan2(c.vy * Math.cos(c.a) - c.vx * Math.sin(c.a), c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a)) * DEG;
    return { g: turn / DEG * v / G, turn, radius: v / Math.max(turn / DEG, 1e-6), soon: turns.findIndex(w => w > turn * 0.63) * DT, slip };
  };
}
