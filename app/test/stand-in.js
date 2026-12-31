// Somebody in the player's seat, for the tests of the other car in tandem: a driver with a wheel and pedals (modes/driver.js) in the player's own car, at a chosen pace and with chosen mistakes. input() is what they do in the next step.
import { gripHere } from '../src/modes/drift-limits.js';
import { aims, drive, place } from '../src/modes/driver.js';
import { angles, driveLine, lineAt, onRoad, speedAt, speeds } from '../src/modes/drift-plan.js';
import { v46Geo } from '../src/physics/tyres-sim.js';

const G = 99.6, M = 10.17, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * pace: share of the speed at which their car slides round the course. eager: share of the engine's push they use on the straights. late: s after GO. wander: m beside the line. twitch: radians the angle swings on top. grippy: does not slide.
 * brakes: [every so many s, g, for so many s]: unforeseen braking. spins: every so many s they pull the handbrake until the car has turned round, stand for a moment and drive on.
 */
export function createStandIn(sim, { pace = 0.95, eager = 1, late = 0.4, wander = 0.6, twitch = 0.04, grippy = false, brakes = null, spins = 0, random = Math.random } = {}) {
  const c = sim.state, T = sim.track, line = driveLine(T), twin = { get P() { return sim.params; }, get G() { return sim.state; }, save: Object.create(sim.save, { opts: { value: { ...sim.save.opts, csHelp: sim.save.opts.csHelp ?? 0.9 } } }), as48: false, CARS: { [c.car.id]: c.car }, V4P: { cache: {}, dragOn: false }, env: { now: () => 0 } };
  const me = { get x() { return c.x; }, get y() { return c.y; }, s: null }, phase = [random() * 6, random() * 6, random() * 6];
  let t = -late, next = brakes ? brakes[0] : Infinity, until = -1, spin = spins || Infinity, down = 0, plan, turns;
  // The driver works on the car's own state; what they know about the line is kept beside it.
  const b = Object.create(c, { twin: { value: twin } }), geo = v46Geo(twin, c);
  Object.assign(b, { geo, rear: geo.a / geo.L, s: null });
  const see = () => { place(b, line); return gripHere(twin, c, T, b); };
  return {
    car: b, line, get spinning() { return down > 0; }, get braking() { return t < until; },
    input(dt) {
      const mu = see(), power = c.v4pM ? c.v4pM.hp / c.v4pM.kg * 400 : 45;
      if (!plan) { plan = speeds(line, b, { mu, share: 0.92 * pace * pace, brake: 0.5, pull: v => eager * clamp(power * 180 / Math.max(v, 40), 8, 60), top: sim.params.maxSpeed * 0.75 }); turns = angles(line, plan, mu); }
      if (c.cd > 0 || (t += dt) < 0) return {};
      if (t > next) { until = t + brakes[2]; next = t + brakes[0] * (0.6 + 0.8 * random()); }
      if (t > spin && b.v > 110) { down = 3.5; spin = t + spins; }
      if (down > 0) { down -= dt; b.driver = null; return { steer: down > 2.2 ? Math.sign(b.beta || 1) : 0, throttle: 0, brake: down < 2.4 && b.v > 14 ? 1 : 0, hand: down > 1.5 }; }
      // Behind the other car they see it, as anybody would: closer than a length they lift, and they steer clear of it.
      const lead = c.v39 && !sim.save.gm.chased && c.v39.b, gap = lead ? (line.loop === false ? lead.s - b.s : ((lead.s - b.s) % line.len + line.len * 1.5) % line.len - line.len / 2) : Infinity, sees = gap > -M && gap < 40 * M;
      const other = sees ? h => { const p = lineAt(line, lead.s + lead.v * h), o = lead.off + lead.offV * Math.min(h, 0.5); return { x: p.x - p.ty * o, y: p.y + p.tx * o, a: Math.atan2(p.ty, p.tx) + lead.beta }; } : undefined;
      const stops = t < until, set = clamp((b.v - 40) / 50, 0, 1) * (grippy ? 0 : 1), sway = h => Math.sin((t + h) * 0.9 + phase[0]) + 0.5 * Math.sin((t + h) * 2.1 + phase[1]);
      drive(b, aims(b, line, {
        speed: (s, h) => stops ? Math.max(0, b.v - brakes[1] * G * h) : Math.min(speedAt(line, plan, s).v * (1 + 0.03 * Math.sin((t + h) * 0.6 + phase[2])), sees ? Math.max(0, lead.v + 1.5 * (gap - 1.4 * (c.car.len || 52))) : Infinity),
        side: (s, h) => onRoad(line, s, wander * M * sway(h), 16),
        angle: (s, h) => speedAt(line, turns, s).v * set + twitch * Math.sin((t + h) * 5 + phase[1]) * set,
        other, room: 0.8 * M,
      }), dt);
      if (stops) Object.assign(b.pedals, { throttle: 0, brake: Math.max(b.pedals.brake, 0.9) });
      return { ...b.pedals };
    },
  };
}
