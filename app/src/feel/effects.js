// What the player feels in the hands: from the car's state to numbers between 0 and 1. Nothing here knows a controller or a browser, so an app could use it as it is (docs/controller-feel.md).
// A feeling is { strong, weak, brake, gas }. strong, weak: the heavy and the light motor. brake, gas: the two triggers, each one of
//   null                                    nothing, the trigger is free
//   { firm: [a, b] }                        a spring that is a hard at the start of its way and b at the end
//   { beat: how hard, hz: how often }       it knocks against the finger
import { under } from '../audio/cabin.js';
import { KINDS } from '../physics/circuit.js';
import { onCurb } from '../physics/curbs.js';
import { V4PU } from '../physics/drivetrain.js';
import { SOILS } from '../physics/soil.js';
import { trackQuery } from '../physics/track.js';
import { clamp } from '../physics/util.js';

/** Our own choices, but for abs.hz and rib. Figures: docs/controller-feel.md. */
export const FEEL = {
  brake: [0.15, 0.6], gas: [0.1, 0.35],        // the pedals when nothing happens: a brake pedal is the harder one, and gets harder on its way
  abs: { beat: 0.7, hz: 13, motor: 0.4 },      // each wheel's valve lets go 4 to 5 times a second in our own ABS, and three circuits (front left, front right, rear) are felt in one pedal. motor: without triggers
  spin: { from: 1.5, all: 6 },                 // m/s that a wheel turns faster than the road: where the gas pedal begins to go light, and where nothing is left
  curb: { strong: 0.6, weak: 0.4, rib: 0.5 },  // rib: m from one rib of a curb to the next
  rough: { strong: 0.45, weak: 0.6, full: 15 }, // full: m/s from which loose ground shakes as hard as it can
  limit: { strong: 0.15, weak: 0.65, hz: 9, at: 0.985, after: 0.08 }, // hz: half as often as the limiter really cuts, for motors need about 50 ms to start. at: share of the redline. after: s, or every shift would be felt
  fast: 16,                                    // beats a second that a motor can still follow. Above that it only hums
  hit: { from: 40, full: 350 },                // how hard a crash is, as the driving model says it
};
/** Nothing at all: in the menu, in a pause, when the page is closed. */
export const STILL = Object.freeze({ strong: 0, weak: 0, brake: null, gas: null });

const HARD = 7; // dB that gravel rumbles louder than asphalt in cabin.js: the roughest ground there is
const SOFT = 0.5, LOOSE = ['sand', 'dirt', 'gravel']; // grass shakes half as much as the gravel of a trap

/** Where the four wheels stand: front right, front left, back right, back left. */
function feet(c) {
  const { len = 48, wid = 22 } = c.car || {}, ca = Math.cos(c.a), sa = Math.sin(c.a), l = len * 0.3, w = wid / 2 - 2;
  return [[l, w], [l, -w], [-l, w], [-l, -w]].map(([f, s]) => [c.x + ca * f - sa * s, c.y + sa * f + ca * s]);
}

/** m/s by which the fastest wheel outruns the road. Wheels that only roll never do. */
function spinning(c) {
  const ahead = (c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a)) * V4PU;
  if (c.crawl) return Math.max(...c.crawl.hubs.map(h => h.turn)) * c.crawl.truck.wheels.radius * V4PU - Math.abs(ahead);
  const wheels = c.s46 && (c.w46?.each || c.w46?.w);
  return wheels ? Math.max(...wheels) - Math.abs(ahead) : 0;
}

/** Share of the car that stands on curbs, and how rough the ground is under the rest: { curb, rough }, 0 to 1. */
function ground(sim, c, T) {
  if (c.air || c.water?.in) return { curb: 0, rough: 0 };
  if (c.crawl || T.surf === 'dirt') return { curb: 0, rough: clamp(under(c, SOILS).reduce((sum, [g, part]) => sum + part * Math.max(0, g.roll), 0) / HARD, 0, 1) };
  const hw = T.width / 2, pad = { SKID: sim.pad };
  if (trackQuery(pad, T, c.x, c.y).d < hw - 22) return { curb: 0, rough: 0 }; // in the middle of the road
  let curb = 0, rough = 0;
  for (const [x, y] of feet(c)) {
    if (onCurb(T, x, y)) curb += 0.25;
    else if (trackQuery(pad, T, x, y).d > hw + 14) rough += 0.25 * (T.circuit?.map && LOOSE.includes(KINDS[T.circuit.map.at(x, y)]) ? 1 : SOFT); // 14: where the driving model's road ends, too
  }
  return { curb, rough };
}

/** On and off, so many times a second; a steady hum where that is too often for a motor. turn: how many beats there were. */
const pulse = (turn, hz) => 1 - clamp((FEEL.fast * 1.3 - hz) / (FEEL.fast * 0.6), 0, 1) * (turn % 1 < 0.5 ? 0 : 1);

/**
 * frame(sim, dt): what the car feels like now. hit(impact): something was hit.
 * random: 0 to 1, for loose ground.
 */
export function createFeeling(random = Math.random) {
  let ribs = 0, clock = 0, top = 0, bang = null, stones = { left: 0, by: 1 };
  return {
    hit(impact) { if (impact > FEEL.hit.from) { const s = Math.min(1, impact / FEEL.hit.full), secs = (90 + Math.min(200, impact * 0.6)) / 1000; if (!bang || s > bang.s * bang.left / bang.secs) bang = { s, secs, left: secs }; } },
    frame(sim, dt) {
      const c = sim.state, T = sim.track, v = Math.hypot(c.vx, c.vy) * V4PU, gas = c.gas || 0;
      clock += dt;
      const { curb, rough } = ground(sim, c, T), moves = clamp(v / 2, 0, 1), often = v / FEEL.curb.rib;
      ribs = (ribs + often * dt) % 1000;
      if ((stones.left -= dt) <= 0) stones = { left: 0.05, by: 0.55 + 0.45 * random() };
      top = !(c.cd > 0) && (c.eng >= FEEL.limit.at || (gas > 0.3 && (c.v4px >= FEEL.limit.at || c.v4plim))) ? top + dt : 0; // c.eng: the clutch is in, then c.gas is 0

      const on = curb && Math.sqrt(curb * 2) * moves * pulse(ribs, often), loose = rough * stones.by * clamp(v / FEEL.rough.full, 0, 1) ** 0.7;
      const limit = top > FEEL.limit.after ? pulse(top * FEEL.limit.hz, FEEL.limit.hz) : 0;
      const abs = c.braking && c.aids?.abs > 0.5 ? 1 : 0, spin = gas > 0.05 ? clamp((spinning(c) - FEEL.spin.from) / (FEEL.spin.all - FEEL.spin.from), 0, 1) : 0;
      let knock = 0;
      if (bang) { knock = bang.s * clamp(bang.left / bang.secs * 1.5, 0, 1); if ((bang.left -= dt) <= 0) bang = null; }

      const both = (...list) => clamp(Math.hypot(...list), 0, 1);
      return {
        strong: both(knock, Math.min(1, on) * FEEL.curb.strong, loose * FEEL.rough.strong, limit * FEEL.limit.strong),
        weak: both(knock * 0.6, Math.min(1, on) * FEEL.curb.weak, loose * FEEL.rough.weak, limit * FEEL.limit.weak),
        brake: abs ? { beat: FEEL.abs.beat, hz: FEEL.abs.hz } : { firm: [...FEEL.brake] },
        gas: spin < 1 ? { firm: FEEL.gas.map(f => f * (1 - spin)) } : null,
      };
    },
  };
}

/** For a controller without such triggers: the knocking of the brake goes into the heavy motor, half as often. time: s. */
export function withoutTriggers(now, time) {
  const { beat, hz } = now.brake || {};
  if (!beat) return { ...now, brake: null, gas: null };
  return { strong: Math.max(now.strong, time * hz / 2 % 1 < 0.5 ? FEEL.abs.motor : 0), weak: now.weak, brake: null, gas: null };
}

/** As strong as the player wants it. motors, triggers: 0 is off, 1 as it is made. */
export function scaled(now, motors, triggers) {
  const by = k => v => clamp(v * k, 0, 1), m = by(motors), t = by(triggers);
  const pull = p => (!p || !triggers ? null : p.firm ? { firm: p.firm.map(t) } : { ...p, beat: t(p.beat) });
  return { strong: m(now.strong), weak: m(now.weak), brake: pull(now.brake), gas: pull(now.gas) };
}

/** One feeling by itself, to try it out for so many seconds: at(seconds since it began) gives what frame() would. */
export const SAMPLES = {
  abs: { name: 'ABS', secs: 5, about: 'Hold the brake trigger (L2, LT): it knocks. In Drift cars have no ABS, so drive a Race to feel it.', at: () => ({ ...STILL, brake: { beat: FEEL.abs.beat, hz: FEEL.abs.hz }, gas: { firm: [...FEEL.gas] } }) },
  spin: { name: 'Wheelspin', secs: 6, about: 'Hold the gas trigger (R2, RT): it goes light every second, as when the tires let go.', at: t => ({ ...STILL, brake: { firm: [...FEEL.brake] }, gas: t % 2 < 1 ? { firm: [...FEEL.gas] } : null }) },
  curb: { name: 'Curb', secs: 4, about: 'Slowly over the ribs of a curb, then faster.', at: t => { const on = pulse(3 * t + 2.5 * t * t, 3 + t * 5); return { ...STILL, strong: on * FEEL.curb.strong, weak: on * FEEL.curb.weak }; } },
  rough: { name: 'Gravel', secs: 3, about: 'All four wheels in the gravel.', at: t => { const by = 0.55 + 0.45 * Math.abs(Math.sin(Math.floor(t * 20) * 12.9)); return { ...STILL, strong: by * FEEL.rough.strong, weak: by * FEEL.rough.weak }; } },
  limit: { name: 'Rev limiter', secs: 2, about: 'Full gas at the redline.', at: t => { const on = pulse(t * FEEL.limit.hz, FEEL.limit.hz); return { ...STILL, strong: on * FEEL.limit.strong, weak: on * FEEL.limit.weak }; } },
  hit: { name: 'Crash', secs: 0.5, about: 'One hard hit.', at: t => { const s = clamp(1.5 - t / 0.2, 0, 1); return { ...STILL, strong: s, weak: s * 0.6 }; } },
};
