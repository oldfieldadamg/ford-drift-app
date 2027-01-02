// The drift bot's laps and the Drag Strip's times. The bot is the one in the project's drift-bot folder: it steers with the real controls.
import test from 'node:test';
import assert from 'node:assert/strict';
import { roadAt, paces, turnOf } from './middle.js';
import { createSim } from '../src/physics/sim.js';
import { STRIP } from '../src/physics/burnout.js';
import { heldInTest } from '../src/physics/grip.js';
import { trackCum } from '../src/physics/track.js';
import { data, seeded } from './load.js';
import { toTheLine } from './strip-driver.js';

const DEG = 57.3, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const make = save => createSim({ ...data, save, allZones: true, random: seeded(7), onEvent(type, d) { if (type === 'error') throw d.error; } });

function driftLaps(car, laps = 2, target = 36) {
  const sim = make({ opts: { time: 0 } });
  sim.start({ car, track: 'depot', mode: 'drift' });
  const c = sim.state, T = sim.track, P = sim.params, prof = paces(T), fits = 0.64 * Math.sqrt(heldInTest(c.car)), cum = trackCum(T), L = T.clen, dt = 1 / 60, out = { spins: 0, resets: 0, off: 0, drift: 0, t: 0 };
  c.cd = 0;
  let s, from, pull = 0, spinning = 0, stuck = 0;
  const where = () => { // distance along the road, counted on across laps
    let best = Infinity, near = 0;
    T.pts.forEach(([x, y], i) => { const d = (x - c.x) ** 2 + (y - c.y) ** 2; if (d < best) { best = d; near = cum[i]; } });
    if (s == null) return near;
    const d = near - ((s % L) + L) % L, step = d > L / 2 ? d - L : d < -L / 2 ? d + L : d;
    return Math.abs(step) < L / 3 ? s + step : s;
  };
  const slip = () => { const ca = Math.cos(c.a), sa = Math.sin(c.a); return Math.atan2(-c.vx * sa + c.vy * ca, Math.max(c.vx * ca + c.vy * sa, 1)) * DEG; };
  for (let k = 0; k < 60 * 240; k++) {
    s = where();
    from ??= s;
    if (s - from >= L * laps) break;
    const sp = Math.hypot(c.vx, c.vy), ahead = roadAt(T, s + 80 + 0.3 * sp), turn = turnOf(T, s + 20, 220), corner = Math.abs(turn) > 0.35, now = slip(), size = Math.abs(now);
    const want = Math.atan2(ahead.y - c.y, ahead.x - c.x) + (corner ? Math.sign(turn) * target / DEG : 0);
    let steer = clamp((2.6 * wrap(want - c.a) - 0.25 * c.av) / (P.steerRate * Math.max(0.2, Math.min(1, sp / 200) * (1 - 0.45 * Math.min(1, sp / P.maxSpeed)))), -1, 1), pace = 1e9;
    for (let q = 0; q <= 300; q += 30) pace = Math.min(pace, Math.sqrt((prof[roadAt(T, s + q).i] * 1.35 * fits) ** 2 + 320 * Math.max(0, q - 40)));
    let throttle = corner ? (size < 20 ? 1 : size > 48 ? 0.1 : 0.7) : sp < pace ? 1 : 0.3, brake = 0;
    if (corner && sp > pace * 1.15) throttle = Math.min(throttle, 0.3);
    if (sp > pace * 1.1 && size < 15) brake = Math.min(1, (sp / pace - 1) * 4);
    if (size > 45) steer = clamp(steer + Math.sign(now) * (size - 45) / 20, -1, 1);
    if (Math.abs(turnOf(T, s + 80, 200)) > 0.5 && size < 8 && sp > 160 && pull <= 0) pull = 0.18;
    const hand = pull > 0;
    if (hand) { pull -= dt; throttle = 1; }
    sim.step(dt, { steer, throttle, brake, hand });
    out.t += dt;
    if (!c.on) out.off += dt;
    if (c.drifting) out.drift += dt;
    if (Math.abs(slip()) > 100 && spinning <= 0) { out.spins++; spinning = 2; }
    spinning -= dt;
    if (sp < 20 && k > 300 && (stuck += dt) > 3) { const p = roadAt(T, s + 30); Object.assign(c, { x: p.x, y: p.y, a: p.h, vx: 0, vy: 0, av: 0 }); stuck = 0; out.resets++; }
  }
  return { ...out, laps: (s - from) / L, judged: c.zres.length, zones: c.zones.length * laps, scores: c.zres };
}

const REAR = ['mustang', ...Object.values(data.cars).filter(p => (p.drive || 'rwd') === 'rwd' && p.uid !== 'redbull_rb22_2026').map(p => p.uid)];
for (const car of REAR) {
  test(`the drift bot drifts Dearborn Depot in the ${car}`, () => {
    const r = driftLaps(car);
    // The Corvette and the 911 run wide and miss a zone, as in the live game.
    assert.ok(r.laps >= 1.99 && !r.spins && !r.resets && r.judged >= r.zones - 1 && r.drift / r.t > 0.3, JSON.stringify(r));
  });
}

test('on plain asphalt with warm tires the times are the tested ones or a touch quicker', t => { // Adam, Dec 25: like Car and Driver's, "a squeak faster perhaps". What the prepped strip makes of them: burnout.test.js
  let compared = 0;
  const usual = { ...STRIP }; Object.assign(STRIP, { prep: 1, cold: 1 }); t.after(() => Object.assign(STRIP, usual));
  for (const car of ['mustang', ...Object.keys(data.cars)]) {
    const sim = make({ gm: { dOpp: 'none' } });
    sim.start({ car, track: 'drag', mode: 'drag' });
    const d = sim.state.dg, { info } = sim.state.v4pM;
    for (let k = 0; k < 60 * 40 && sim.mode === 'play'; k++) sim.step(1 / 60, toTheLine(sim.state) || { throttle: 1, brake: d.left != null || d.clk >= d.green + 0.1 ? 0 : 1 });
    assert.ok(d.fin != null, `${car} did not get to the end`);
    if (!info.real) continue;
    const { t60, q, t100 } = info.sp;
    for (const [what, got, real] of [['0-60 mph', d.t60, t60], ['1/4 mile', d.et, q], ...(q ? [] : [['0-100 mph', d.t100, t100]])]) {
      if (!real) continue;
      compared++;
      assert.ok(got / real < (car === 'ford_gt40_1968' ? 1.08 : 1.012) && got / real > 0.94, // the GT40 has 425 hp and no traction control: floored, as here, it spins its wheels
        `${car} ${what}: ${got.toFixed(2)} s, published ${real} s`);
    }
  }
  assert.ok(compared >= 18, `${compared} figures`);
});
