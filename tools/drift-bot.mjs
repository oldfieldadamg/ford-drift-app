// Drives every rear-drive car but the F1 car round a track in Drift, with the player's own controls: does it drift, and does it spin?
//   node tools/drift-bot.mjs [track] [laps] [part of a car's id]    SF=0.9: 10% slower than the car's tyres allow    AS48=1: steer as v4.8 did    CS=0.8: counter-steer help    ACK=0.5: Ackermann of the angle kit
// The pass bar: every car drifts Dearborn Depot with no spins. About 5 s.
import { createDrifter } from '../app/test/drifter.js';
import { data } from '../app/test/load.js';
import { V39_TRACKS, v39At } from '../app/src/modes/tandem.js';
import { createSim } from '../app/src/physics/sim.js';
import { trackCum } from '../app/src/physics/track.js';

const [track = 'depot', laps = '2', only = ''] = process.argv.slice(2), { SF = '1', AS48, CS, ACK } = process.env, DT = 1 / 60;
if (!V39_TRACKS.includes(track)) throw new Error(`Pick one of ${V39_TRACKS.join(', ')}`);

function drive(car) {
  const sim = createSim({ ...data, as48: !!AS48, save: { opts: { time: 0, ...(CS && { csHelp: +CS }) } }, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car, track, mode: 'drift' });
  if (ACK) sim.tuning.set('ack', +ACK);
  const c = sim.state, T = sim.track, L = trackCum(T).at(-1), out = { time: 0, off: 0, drifting: 0, spins: 0, resets: 0 }, driver = createDrifter(sim, { pace: +SF });
  let done = 0, last, calm = 0, stuck = 0;
  c.cd = 0;
  while (done < L * laps && out.time < 240 && sim.mode === 'play') {
    const { s } = driver, step = last == null ? 0 : ((s - last + L * 1.5) % L) - L / 2;
    done += step;
    last = s;
    sim.step(DT, driver.input(DT));
    out.time += DT;
    if (!c.on) out.off += DT;
    if (c.drifting) out.drifting += DT;
    if (Math.abs(driver.slip()) > 100 && calm <= 0) { out.spins++; calm = 2; }
    calm -= DT;
    stuck = c.sp < 20 && out.time > 5 ? stuck + DT : 0;
    if (stuck > 3) { const p = v39At(T, s + 30); Object.assign(c, { x: p.x, y: p.y, a: p.h, vx: 0, vy: 0, av: 0, z: null, wheels: null }); stuck = 0; out.resets++; }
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
