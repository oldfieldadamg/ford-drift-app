// A driver who slides round a track, for tools/drift-bot.mjs and the replay tests. Returns the input for the next step of this many seconds.
import { v39At, v39Prof, v39Turn } from '../src/modes/tandem.js';
import { heldInTest } from '../src/physics/grip.js';
import { trackCum, trackQuery } from '../src/physics/track.js';

const SLIP = 36, DEG = 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** pace: share of the speed that the car's own tyres allow; bends are taken with the root of their grip. input.s: how far round the track the car is. */
export function createDrifter(sim, { pace = 1 } = {}) {
  const fits = 0.64 * Math.sqrt(sim.track.dirt || sim.as48 ? 1.56 : heldInTest(sim.state.car)); // 0.86 with the 1.8 g that every car held up to 6.9, and still on dirt. 5% less than with the counter-steer help of 6.9: that one let the car stand further across its way, which brakes, and this driver hardly lifts
  const c = sim.state, T = sim.track, prof = v39Prof(T), cum = trackCum(T);
  let hand = 0;
  const slipNow = () => { const ca = Math.cos(c.a), sa = Math.sin(c.a); return Math.atan2(-c.vx * sa + c.vy * ca, Math.max(c.vx * ca + c.vy * sa, 1)) * DEG; };
  return {
    slip: slipNow,
    get s() { return cum[trackQuery(sim, T, c.x, c.y).mi]; },
    input(dt) {
      const { s } = this, sp = Math.hypot(c.vx, c.vy), aim = v39At(T, s + 80 + 0.3 * sp), turn = v39Turn(T, s + 20, 220), corner = Math.abs(turn) > 0.35, slip = slipNow(), angle = Math.abs(slip);
      const err = wrap(Math.atan2(aim.y - c.y, aim.x - c.x) + (corner ? Math.sign(turn) * SLIP / DEG : 0) - c.a), reach = Math.max(0.2, Math.min(1, sp / 200) * (1 - 0.45 * Math.min(1, sp / sim.params.maxSpeed)));
      let steer = clamp((2.6 * err - 0.25 * c.av) / (sim.params.steerRate * reach), -1, 1), want = Infinity, brake = 0;
      for (let q = 0; q <= 300; q += 30) want = Math.min(want, Math.sqrt((prof[v39At(T, s + q).i] * 1.35 * fits * pace) ** 2 + 320 * Math.max(0, q - 40)));
      let throttle = corner ? (angle < 20 ? 1 : angle > 48 ? 0.1 : 0.7) : sp < want ? 1 : 0.3;
      if (corner && sp > want * 1.15) throttle = Math.min(throttle, 0.3);
      if (sp > want * 1.1 && angle < 15) brake = Math.min(1, (sp / want - 1) * 4);
      if (angle > 45) steer = clamp(steer + Math.sign(slip) * (angle - 45) / 20, -1, 1); // too far: more counter-steer
      if (Math.abs(v39Turn(T, s + 80, 200)) > 0.5 && angle < 8 && sp > 160 && hand <= 0) hand = 0.18;
      if (hand > 0) { hand -= dt; throttle = 1; }
      return { steer, throttle, brake, hand: hand > 0 };
    },
  };
}
