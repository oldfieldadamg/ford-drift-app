// A driver who slides along the judged line of physics/drift-line.js with the player's own controls: for tools/drift-zones.mjs and the tests of the judging.
// As real drivers do it: the angle keeps the car on its line (more angle, more pull to the inside), the gas keeps the pace, the handbrake starts a slide that does not come by itself.
import { driftLine } from '../src/physics/drift-line.js';
import { trackQuery } from '../src/physics/track.js';

const DEG = 180 / Math.PI, G = 99.6, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// How this driver drives: found by trying, on Fairlane, Dearborn, Blue Ridge and Kita (tools/drift-zones.mjs).
export const HABIT = { lean0: 21.4, lean: 12.3, trust: 0.34, look: 0.2, lead: 0.22, turn: 0.97, damp: 0.39, gas: 0.66, gasGain: 52, inside: 0.06, deep: 48, kick: -1.1, pull: 0.11, flat: 9, wait: 0.35, yank: 1, thrown: 30 }; // lean0, lean: degrees of slip for no pull to the inside, and for each g of it

/** pace: times the line's speed (the game's drift tyres hold more than the line assumes), angle: share of its angle, aside: units closer to the middle of the road than the line, for a driver who is not as good. */
export function createJudgedDriver(sim, { pace = 1.2, angle = 1, aside = 0, habit } = {}) {
  const c = sim.state, T = sim.track, L = driftLine(T), H = { ...HABIT, ...habit };
  let hand = 0, last = 0, flat = 0; // flat: seconds that the car has gone round a bend without sliding, as it can on a fast bank
  const slipNow = () => { const ca = Math.cos(c.a), sa = Math.sin(c.a); return Math.atan2(-c.vx * sa + c.vy * ca, Math.max(c.vx * ca + c.vy * sa, 1)) * DEG; };
  const ahead = (i, way) => { while (way > 0) { way -= L.ds[i]; const j = L.id(i + 1); if (j === i) break; i = j; } return i; };
  const place = i => { const o = L.off[i] - Math.sign(L.off[i]) * Math.min(Math.abs(L.off[i]), aside); return [T.pts[i][0] + T.nrm[i][0] * o, T.pts[i][1] + T.nrm[i][1] * o]; };
  return {
    slip: slipNow, line: L,
    get i() { return trackQuery(sim, T, c.x, c.y).mi; },
    input(dt) {
      const { i } = this, sp = Math.max(40, Math.hypot(c.vx, c.vy)), course = Math.atan2(c.vy, c.vx), nose = -slipNow(), look = H.look * sp + 30; // nose: degrees the car points to plus of where it goes
      // the bend that leads back onto the line at a point ahead, in g
      const aim = place(ahead(i, look)), dx = aim[0] - c.x, dy = aim[1] - c.y, side = -dx * Math.sin(course) + dy * Math.cos(course), pull = 2 * side / (dx * dx + dy * dy) * sp * sp / G;
      const line = L.angle[ahead(i, H.lead * sp)] * DEG * angle, slides = Math.abs(line) > 10, way = Math.sign(line);
      let want = slides ? way * clamp(H.trust * Math.abs(line) + (1 - H.trust) * (H.lean0 + H.lean * pull * way), 14, H.deep) : 0;
      if (slides && Math.sign(nose) !== way && Math.abs(nose) > 6) want = line;
      const turn = slides || Math.abs(nose) > 12 ? (want - nose) / DEG * H.turn + pull * G / sp : pull * G / sp * 1.6; // how fast the car should turn, radians a second
      const reach = Math.max(0.2, Math.min(1, sp / 200) * (1 - 0.45 * Math.min(1, sp / sim.params.maxSpeed)));
      const steer = clamp((turn + H.damp * (turn - c.av)) / (sim.params.steerRate * reach), -1, 1);
      let v = Infinity, brake = 0;
      for (let q = 0; q <= 500; q += 50) v = Math.min(v, Math.sqrt((L.speed[ahead(i, q)] * pace) ** 2 + 2 * 55 * q));
      const size = Math.abs(nose), wide = Math.abs(want);
      let throttle = clamp(H.gas + (v - sp) / H.gasGain + (slides ? H.inside * (Math.abs(line) - (H.lean0 + H.lean * pull * way)) / 20 : 0), 0.15, 1);
      if (slides && size < wide - 8) throttle = Math.max(throttle, 0.9);
      if (size > wide + 12) throttle = Math.min(throttle, 0.4);
      if (!slides && sp < v) throttle = 1;
      if (sp > v * 1.05 && size < 25) brake = clamp((sp / v - 1.03) * 5, 0, 1);
      if (slides && nose * way < H.kick && sp > 130 && last > 0.5) { hand = H.pull; last = 0; }
      flat = slides && size < H.flat ? flat + dt : 0;
      if (flat > H.wait && sp > 130 && last > 0.9) { hand = H.yank; last = 0; }
      if (hand > 0 && hand < H.yank - 0.1 && size > H.thrown) hand = 0;
      hand -= dt; last += dt;
      if (hand > 0) { throttle = 1; brake = 0; }
      return { steer, throttle, brake, hand: hand > 0 };
    },
  };
}
