// Made-up friends off the road, for a room to try out alone (alone.js): trucks on the player's own physics (modes/second-car.js) whose drivers follow in the player's tracks, one behind the other, and stop when the player does.
import { createSecondCar, putDown, stepSecondCar } from '../modes/second-car.js';
import { lowStart } from '../physics/low-range.js';
import { clamp, wrapPi } from '../physics/util.js';
import { spotBy } from './spots.js';

const CRUMB = 20, GAP = 150, KEEPS = 400; // units: between two marks on the way the player went; from one truck to the next; how many marks are kept, 800 m
const LOST = 1400, STUCK = 7; // units behind, and s without getting on, until a truck is put down near the player again

/** The way that the player has driven, for all of them. */
export function createWay() {
  let marks = [];
  return {
    get marks() { return marks; },
    step(c) {
      const last = marks.at(-1), far = last ? Math.hypot(c.x - last[0], c.y - last[1]) : Infinity;
      if (far > 120) marks = Array.from({ length: 30 }, (_, i) => [c.x - Math.cos(c.a) * CRUMB * (29 - i), c.y - Math.sin(c.a) * CRUMB * (29 - i)]); // a start, or the player was put down elsewhere
      else if (far > CRUMB) { marks.push([c.x, c.y]); if (marks.length > KEEPS) marks.shift(); }
    },
  };
}

/** k: 1 for the one right behind the player. at: { x, y, a }. */
export function createFollower(sim, T, k, at) {
  const c = sim.G, b = createSecondCar(sim, c, T, c.car, { ...at, i: c.prog || 0 });
  Object.assign(b, { gm: 'ta', practice: true });
  lowStart(b.twin, b, T);
  const air = { parts: [] }; // its dust goes nowhere: what is seen is made from its messages, as a friend's is
  let waits = 0;
  function steer(way) {
    const { marks } = way, v = Math.hypot(b.vx, b.vy);
    let best = 0, near = Infinity;
    marks.forEach((m, i) => { const d = (m[0] - b.x) ** 2 + (m[1] - b.y) ** 2; if (d <= near) { near = d; best = i; } });
    const aim = marks[Math.min(marks.length - 1, best + 3 + Math.round(v / 60))], behind = (marks.length - 1 - best) * CRUMB, gap = Math.min(behind, Math.hypot(c.x - b.x, c.y - b.y)) - GAP * k, turn = wrapPi(Math.atan2(aim[1] - b.y, aim[0] - b.x) - b.a);
    const want = gap < 0 ? 0 : Math.min(260, 25 + gap * 0.9, 300 - 220 * Math.min(1, Math.abs(turn))), more = want - v;
    return { want, pedals: { steer: clamp(turn * 2.2, -1, 1), throttle: want ? clamp(0.25 + more / 60, 0, 1) : 0, brake: want ? clamp(-more / 80, 0, 0.6) : v > 8 ? 0.5 : 0, hand: false, clutch: false } };
  }
  return {
    b, k,
    /** others: [{ x, y }], all other trucks. */
    step(dt, way, others) {
      const { want, pedals } = steer(way), v = Math.hypot(b.vx, b.vy);
      if (T.crawl && b.low && c.low) { // as the player has it
        b.low.range = c.low.range; b.low.air = c.low.air;
        if (b.crawl && c.crawl) { b.crawl.range = c.low.range; Object.assign(b.crawl.lockers, c.crawl.lockers); }
      }
      waits = want && v < 8 ? waits + dt : 0;
      if (waits > STUCK || Math.hypot(c.x - b.x, c.y - b.y) > LOST) { const [x, y, a] = spotBy(sim, T, [c.x, c.y, c.a], others, false); putDown(b, { x, y, a, i: c.prog || 0 }); b.crawl = null; waits = 0; }
      b.pedals = pedals;
      stepSecondCar(sim, air, b, dt);
      air.parts.length = 0;
    },
  };
}
