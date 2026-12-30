// A driver for the trails of the Rocky Mountains in the off-road park (rockies.test.js): follows the way, slows down for bends, holds the truck back downhill and backs up once where a hairpin is too tight.
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Drives from one place of a trail to another. air: 0 for 38 psi, 1 for 20, 2 for 12. Returns how far it got, the steepest lean, whether it tipped over, the seconds, how often it backed up and what it was told. */
export function drive(car, id, from, to, mph, { range = 'low', lockers = 2, air = 1, aside = 0, watch } = {}) {
  const said = [], sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } });
  sim.start({ car, track: 'park', mode: 'ta' });
  const c = sim.state, { park } = sim.track, trail = park.trails.find(t => t.id === id), long = trail.length, at = s => park.placeAt(id, clamp(s, 0, long - 1), aside), [x, y, a] = at(from);
  Object.assign(c, { cd: 0, x, y, a, z: null, vx: 0, vy: 0, wheels: null });
  Object.assign(c.low, { range, lockers, air, psi: [38, 20, 12][air] });
  sim.step(DT, { steer: 0, throttle: 0, brake: 0, hand: false });
  const bend = q => Math.abs(turnTo(at(q + 10)[2] - at(q)[2])) / 10, most = q => { let v = mph; for (let d = 0; d < 24; d += 4) { const k = bend(q + d); if (k > 0.004) v = Math.min(v, Math.sqrt(0.12 * 9.81 / k + 1.6 * d) * 2.237); } return v; };
  let s = from, best = from, since = 0, time = 0, lean = 0, over = false, back = 0, backed = 0, wide = 0;
  while (s < to && time < 1200 && since < 14 && !over) {
    let near = Infinity, on = s;
    for (let q = s - 4; q < s + 12; q++) { const [px, py] = at(q), d = (px - c.x) ** 2 + (py - c.y) ** 2; if (d < near) { near = d; on = q; } }
    s = on; wide = Math.max(wide, Math.sqrt(near) / M);
    const v = c.crawl.speed() * 2.237, [px, py] = at(s + 4 + Math.abs(v) * 0.3), off = turnTo(Math.atan2(py - c.y, px - c.x) - c.a), slow = most(s) - v;
    if (!back && Math.abs(off) > 0.75 && Math.abs(v) < 6 && since > 1.2) { back = 2.2; backed++; }
    if (back > 0) { sim.step(DT, { steer: clamp(-off * 2.2, -1, 1), throttle: 0, brake: 0.5, hand: false }); back = Math.max(0, back - DT); } // the brake backs up once the truck stands
    else sim.step(DT, { steer: clamp(off * 2.2, -1, 1), throttle: slow > -0.3 ? clamp(slow * 0.35 + 0.25, 0, 1) : 0, brake: slow < -0.8 ? clamp(-slow * 0.12, 0, 0.6) : 0, hand: false });
    time += DT; since += DT; lean = Math.max(lean, Math.abs(c.gr) * 57.3); over = c.crawl.Z[2] < 0.2;
    if (s > best + 0.5) { best = s; since = 0; }
    watch?.({ s, v, c, time, wide: Math.sqrt(near) / M });
  }
  return { s: best, long, lean, over, time, backed, wide, said };
}
