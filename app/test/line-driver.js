// A driver who only knows what the racing line shows: full gas, and the brakes wherever it says so. For the tests of the line.
import { createSim } from '../src/physics/sim.js';
import { BRAKE } from '../src/physics/braking-zones.js';
import { V4PU } from '../src/physics/drivetrain.js';
import { latLimit } from '../src/physics/grip.js';
import { trackCum, trackQuery } from '../src/physics/track.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function startOn(car, track, { sky = 'clear', mode = 'ta' } = {}) {
  const sim = createSim({ ...data, save: { opts: { time: 0 }, wx: { sky, tod: 'day' }, gm: { taLaps: 0 } }, random: seeded(3), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track, mode });
  sim.start({ car, track, mode });
  sim.state.cd = 0;
  return sim;
}

/** One lap, or one stage. Returns seconds, seconds off the road, the share of the time on the brakes and the furthest from the line. */
export function follow(car, track, how) {
  const sim = startOn(car, track, how), c = sim.state, T = sim.track, out = { car, track, time: 0, off: 0, braking: 0, apart: 0, done: 0 }, n = T.pts.length;
  let last, wide = 0;
  while (out.done < n - (T.open ? 14 : 0) && out.time < 600 && sim.mode === 'play') {
    const v = Math.hypot(c.vx, c.vy), a = sim.guide.ahead(60 + v * 0.2);
    if (!a) { out.lost = true; break; }
    const { line, at, far, zone } = a, start = at[0];
    if (last != null) out.done += ((start - last) % n + n * 1.5) % n - n / 2;
    last = start;
    let k = 0; while (k < a.count - 1 && far[k] < v * 0.1) k++;
    const j = at[Math.min(1, a.count - 1)], way = Math.atan2(line.y[j] - line.y[start], line.x[j] - line.x[start]), reach = Math.max(120, v * 0.45);
    const beside = (c.y - line.y[start]) * Math.cos(way) - (c.x - line.x[start]) * Math.sin(way), astray = wrap((v > 60 ? Math.atan2(c.vy, c.vx) + (c.w46 ? (c.av - line.kap[start] * v) * 0.2 : 0) : c.a) - way); // tyres need a moment to build up their force, so he sees early that the car turns too much or too little
    const bend = line.kap[at[k]] - 1.8 * astray / reach - clamp(beside, -60, 60) / reach ** 2;
    let brake = false; for (let q = 0; q < a.count && far[q] <= Math.max(12, v * 0.05); q++) brake ||= zone[q] >= BRAKE;
    brake &&= v > 60;
    const share = 35 / 45 - (35 / 45 - 10 / 45) * clamp((v * 0.22 - 20) / 130, 0, 1), { steerRate, maxSpeed, grip } = sim.params;
    const full = steerRate * (c.v48off ? 35 / 45 : share) * clamp(v / 200, 0.1, 1) * (1 - 0.45 * clamp(v / maxSpeed, 0, 1)) * Math.max(v, 30), most = latLimit(c.car, sim.params, grip, v * V4PU) / V4PU;
    const steer = clamp(bend * Math.max(v, 30) ** 2 / Math.min(full, most * 1.1), -1, 1);
    const wideOut = c.w46 && Math.abs(steer) === 1 && Math.abs(beside) > 10; // running wide with the wheel turned all the way: nobody stays on full gas there
    const pedal = c.w46 ? clamp((v / a.safe[start] - 0.96) / 0.05, 0.15, 1) : 1; // once he is down to the speed the line allows, he only holds it
    sim.step(DT, { steer, throttle: brake ? 0 : clamp(1 - (c.slip - 9) / 8, 0, 1) * (wideOut ? 0.3 : 1), brake: brake ? pedal : 0 });
    out.time += DT;
    if (brake) out.braking += DT;
    if (trackQuery({ ...sim }, T, c.x, c.y).d > T.width / 2 + 14) out.off += DT;
    wide = Math.hypot(line.x[start] - c.x, line.y[start] - c.y);
    out.apart = Math.max(out.apart, wide);
  }
  out.length = trackCum(T).at(-1);
  out.braking /= out.time;
  return out;
}
