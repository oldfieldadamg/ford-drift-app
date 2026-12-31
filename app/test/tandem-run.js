// One tandem run without a screen, measured: for tandem.test.js and tools/tandem-bot.mjs. STEP=0.00833 takes the steps that the game takes at 60 pictures a second; the results are the same.
import { data } from './load.js';
import { createDrifter } from './drifter.js';
import { createStandIn } from './stand-in.js';
import { lineAt } from '../src/modes/drift-plan.js';
import { createSim } from '../src/physics/sim.js';

const DT = +(process.env.STEP || 1 / 60), M = 0.0983, G = 9.81, MPH = 0.22;
export const seeded = n => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
/** Who sits in the player's seat: the settings of stand-in.js. drifter: the game's own driving model, steered by drifter.js, which runs wide and hits walls. tail: always one car's length behind the lead, to see it at its hardest. */
export const DRIVERS = {
  steady: { pace: 0.97, eager: 0.6, wander: 1, twitch: 0.07 }, hard: { pace: 1, wander: 0.4, twitch: 0.03 }, brakes: { pace: 0.95, brakes: [6, 0.8, 0.6] }, spins: { pace: 0.95, spins: 12 }, grips: { pace: 0.85, grippy: true }, drifter: null, tail: null,
};
const at = (list, share) => list.length ? list[Math.floor(share * (list.length - 1))] : NaN;

/**
 * chased: the player leads. Returns times to 20, 30, 40, 50 and 60 mph after GO for both cars, { air: sorted, m; near: share of the time within 3 m; touches: [{ t, mph, own }], own: the player had not hit a wall, spun or stopped in the 4 s before;
 * flips: changes between gas and brake a minute; lamps: the same for the brake light; most: g, without the moments after a touch; knocks: where it ran into something beside the road }.
 * each(sim, t): called after every step, to add to what is measured; when it returns false the run ends.
 */
export function tandemRun({ track, car = 'mustang', chased = false, driver = 'steady', secs = 40, seed = 7, who = 3, each }) {
  let c, clock = 0, t = 0, trouble = 5, lastTouch = -9, hits = 0;
  const out = { track, car, you: {}, bot: {}, air: [], gap: [], touches: [], knocks: [], flips: 0, lamps: 0, most: 0 };
  const sim = createSim({ ...data, random: seeded(seed), now: () => clock * 1000, save: { opts: { time: 0 }, gm: { tandem: true, chased } }, onEvent: (what, d) => {
    if (what === 'error') throw d.error;
    if (what === 'hit' && d.player) hits++;
  } });
  sim.start({ car, track, mode: 'drift' });
  c = sim.state;
  const { b, line, me } = c.v39, stands = DRIVERS[driver] && createStandIn(sim, { ...DRIVERS[driver], random: seeded(who) }), drives = driver === 'drifter' && createDrifter(sim, { line: true });
  let last = null, pedal = 0, sum = 0;
  while (t < secs) {
    if (driver === 'tail') { const p = lineAt(line, b.s - 140); if (c.cd <= 0) Object.assign(c, { x: p.x, y: p.y, a: Math.atan2(p.ty, p.tx), vx: p.tx * b.v, vy: p.ty * b.v, sp: b.v }); }
    sim.step(DT, stands ? stands.input(DT) : drives && c.cd <= 0 ? drives.input(DT) : {});
    clock += DT;
    if (c.cd > 0) continue;
    t += DT;
    if (hits > (c.v39.hit ? 1 : 0)) trouble = t; // the player hit something else, also with the other car beside it
    if (c.v39.hit) {
      if (t - lastTouch > 0.5) out.touches.push({ t, mph: c.v39.hit * MPH, own: t - trouble > 4 }); else out.touches.at(-1).mph = Math.max(out.touches.at(-1).mph, c.v39.hit * MPH);
      lastTouch = t;
    }
    hits = 0;
    const v = Math.hypot(c.vx, c.vy), along = b.pedals.throttle > 0.1 ? 1 : b.pedals.brake > 0.1 ? -1 : 0;
    for (const q of [20, 30, 40, 50, 60]) { if (v * MPH > q) out.you[q] ??= t; if (b.v * MPH > q) out.bot[q] ??= t; }
    if (Math.abs(me.beta) > 1.2 || (t > 5 && me.v < 40)) trouble = t;
    if (last && t - lastTouch > 0.3) {
      const g = Math.hypot(b.vx - last.vx, b.vy - last.vy) / DT * M / G;
      if (g > Math.max(2.6, 1.6 * c.v39.mu) && t - (out.knocks.at(-1)?.t ?? -9) > 1) {
        const [far, p] = c.props.map(q => [Math.hypot(q.x - b.x, q.y - b.y), q]).sort((q, r) => q[0] - r[0])[0] || [];
        out.knocks.push({ t, g, i: b.i, x: b.x, y: b.y, what: p && `${p.D.kind}, ${p.D.m} kg, at ${p.x.toFixed(0)}, ${p.y.toFixed(0)}`, far: far * M });
      } else if (t - (out.knocks.at(-1)?.t ?? -9) > 1) out.most = Math.max(out.most, g);
    }
    const foot = along;
    if (foot && foot !== pedal) { if (pedal) out.flips++; pedal = foot; }
    if (last && b.brk !== last.brk) out.lamps++;
    if (t > 3) { out.air.push(c.v39.air * M); out.gap.push((b.s - me.s) * M); sum += c.v39.air * M < 3 ? 1 : 0; }
    last = { vx: b.vx, vy: b.vy, brk: b.brk };
    if (each?.(sim, t) === false) break;
  }
  out.near = sum / out.air.length;
  out.air.sort((p, q) => p - q);
  out.gap.sort((p, q) => p - q);
  out.flips *= 60 / t; out.lamps *= 60 / t;
  out.middle = at(out.air, 0.5);
  out.laps = (b.s - line.s[0]) / line.len;
  return out;
}
