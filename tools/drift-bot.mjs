// Drives every rear-drive car but the F1 car round a track in Drift, with the player's own controls: does it drift, and does it spin?
//   node tools/drift-bot.mjs [track] [laps] [part of a car's id]    SF=0.9: target speeds x 0.9    AS48=1: steer as v4.8 did    CS=0.8: counter-steer help
// The pass bar: every car drifts Dearborn Depot with no spins. About 5 s.
import { data } from '../app/test/load.js';
import { V39_TRACKS, v39At, v39Prof, v39Turn } from '../app/src/modes/tandem.js';
import { createSim } from '../app/src/physics/sim.js';
import { trackCum, trackQuery } from '../app/src/physics/track.js';

const [track = 'depot', laps = '2', only = ''] = process.argv.slice(2), { SF = '0.9', AS48, CS } = process.env, SLIP = 36, DT = 1 / 60, DEG = 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
if (!V39_TRACKS.includes(track)) throw new Error(`Pick one of ${V39_TRACKS.join(', ')}`);

function drive(car) {
  const sim = createSim({ ...data, as48: !!AS48, save: { opts: { time: 0, ...(CS && { csHelp: +CS }) } }, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car, track, mode: 'drift' });
  const c = sim.state, T = sim.track, prof = v39Prof(T), cum = trackCum(T), L = T.clen, out = { time: 0, off: 0, drifting: 0, spins: 0, resets: 0 };
  let done = 0, last, hand = 0, calm = 0, stuck = 0;
  c.cd = 0;
  const slipNow = () => { const ca = Math.cos(c.a), sa = Math.sin(c.a); return Math.atan2(-c.vx * sa + c.vy * ca, Math.max(c.vx * ca + c.vy * sa, 1)) * DEG; };
  while (done < L * laps && out.time < 240 && sim.mode === 'play') {
    const s = cum[trackQuery(sim, T, c.x, c.y).mi], step = last == null ? 0 : ((s - last + L * 1.5) % L) - L / 2;
    done += step;
    last = s;
    const sp = Math.hypot(c.vx, c.vy), aim = v39At(T, s + 80 + 0.3 * sp), turn = v39Turn(T, s + 20, 220), corner = Math.abs(turn) > 0.35, slip = slipNow(), angle = Math.abs(slip);
    const err = wrap(Math.atan2(aim.y - c.y, aim.x - c.x) + (corner ? Math.sign(turn) * SLIP / DEG : 0) - c.a), reach = Math.max(0.2, Math.min(1, sp / 200) * (1 - 0.45 * Math.min(1, sp / sim.params.maxSpeed)));
    let steer = clamp((2.6 * err - 0.25 * c.av) / (sim.params.steerRate * reach), -1, 1), want = Infinity, brake = 0;
    for (let q = 0; q <= 300; q += 30) want = Math.min(want, Math.sqrt((prof[v39At(T, s + q).i] * 1.35 * SF) ** 2 + 320 * Math.max(0, q - 40)));
    let throttle = corner ? (angle < 20 ? 1 : angle > 48 ? 0.1 : 0.7) : sp < want ? 1 : 0.3;
    if (corner && sp > want * 1.15) throttle = Math.min(throttle, 0.3);
    if (sp > want * 1.1 && angle < 15) brake = Math.min(1, (sp / want - 1) * 4);
    if (angle > 45) steer = clamp(steer + Math.sign(slip) * (angle - 45) / 20, -1, 1); // too far: more counter-steer
    if (Math.abs(v39Turn(T, s + 80, 200)) > 0.5 && angle < 8 && sp > 160 && hand <= 0) hand = 0.18;
    if (hand > 0) { hand -= DT; throttle = 1; }
    sim.step(DT, { steer, throttle, brake, hand: hand > 0 });
    out.time += DT;
    if (!c.on) out.off += DT;
    if (c.drifting) out.drifting += DT;
    if (Math.abs(slipNow()) > 100 && calm <= 0) { out.spins++; calm = 2; }
    calm -= DT;
    stuck = sp < 20 && out.time > 5 ? stuck + DT : 0;
    if (stuck > 3) { const p = v39At(T, s + 30); Object.assign(c, { x: p.x, y: p.y, a: p.h, vx: 0, vy: 0, av: 0 }); stuck = 0; out.resets++; }
  }
  return { ...out, share: out.drifting / out.time, laps: done / L };
}

let bad = 0, off = 0, time = 0;
for (const c of createSim(data).garage.cars().filter(k => /RWD/.test(k.line) && !/Formula/.test(k.line) && k.id.includes(only))) {
  const r = drive(c.id);
  off += r.off;
  time += r.time;
  if (r.spins || r.resets || r.laps < laps) bad++;
  console.log(`${c.name.slice(0, 34).padEnd(35)} ${r.laps.toFixed(1)} laps in ${r.time.toFixed(0)} s, drifting ${(r.share * 100).toFixed(0)}%, off the road ${r.off.toFixed(1)} s, ${r.spins} spins, ${r.resets} times stuck`);
}
console.log(`All cars: off the road ${off.toFixed(0)} s of ${time.toFixed(0)} s`);
process.exitCode = bad ? 1 : 0;
