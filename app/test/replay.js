// Replays a recording on the copy of the driving model. Runs in Node and in a browser (see sim.test.js).
import { endRun } from '../src/core/results.js';
import { createSim } from '../src/physics/sim.js';
import { buildOwn } from '../src/world/solid.js';

// The same random numbers as the recorder in tools/golden-page.mjs.
export function seeded(seed) {
  let s = seed;
  const f = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  f.reset = () => { s = seed; };
  return f;
}

// Starts the recorded run and replays its inputs. split = physics steps per recorded input.
export function replay(rec, data, { inputs: raw = rec.inputs, split = rec.split, save = rec.save, onSample = () => {} } = {}) {
  const inputs = raw.map(asInput), every = rec.every || 6, random = seeded(rec.seed);
  const events = [], samples = [];
  let marks = 0, t = 0, ghost, finish;
  const own = save?.custom?.[rec.track], zones = rec.mode === 'drift';
  const sim = createSim({
    ...data, ...(own && { colliders: { [rec.track]: buildOwn(rec.track, own, zones).colliders } }), ...(rec.cars && { cars: Object.fromEntries(rec.cars.map(id => [id, data.cars[id]])) }), save, random, as48: true,
    onEvent(type, d) {
      if (type === 'error') throw d.error;
      if (type === 'mark') marks++;
      if (type === 'ghost') ghost = d.ghost;
      if (type === 'finish') finish = d;
      if (type === 'toast' || type === 'note') events.push([round(t), type, d.text]);
      if (type === 'hit') events.push([round(t), type, round(d.impact)]);
    },
  });
  sim.save.gmTune.dirt = 's:Off-road'; // v4.8 had one drive mode for all loose ground
  random.reset();
  sim.start({ car: rec.car, track: rec.track, mode: rec.mode });
  random.reset();
  inputs.forEach((input, k) => {
    for (const [at, dir] of rec.shifts || []) if (at === k) sim.shift(dir);
    for (let j = 0; j < split; j++) { t = k * rec.dt + ((j + 1) * rec.dt) / split; sim.step(rec.dt / split, input); }
    if ((k + 1) % every === 0) {
      const { x, y, z, a, vx, vy, av } = sim.state, s = { t: round((k + 1) * rec.dt), x, y, z, a, vx, vy, av, others: others(sim.state) };
      samples.push(s); onSample(s, samples.length - 1);
    }
  });
  return { sim, samples, events, marks, score: sim.state.score, maxAngle: sim.state.maxAngle, end: rec.end && ending(sim, ghost, finish) };
}
// The mode recordings keep the inputs as short lists.
const asInput = u => (Array.isArray(u) ? { steer: u[0], throttle: u[1], brake: u[2], hand: !!u[3], boost: !!u[4], clutch: !!u[5] } : u);
const others = c => [...c.bots, ...(c.dg?.opp ? [c.dg.opp] : [])].map(b => [b.x, b.y, b.a]);
const round = v => Math.round(v * 1000) / 1000;


// How a run in one of the modes stands at its end, in the form of the recordings (ending() in tools/golden-page.mjs).
function ending(sim, ghost, finish) {
  const c = sim.state, d = c.dg, out = { time: c.rt, pos: c.posN, laps: c.lap?.laps || [], order: c.bots.map(b => b.dist || 0) };
  if (ghost) out.ghost = { t: ghost.t, d: ghost.d };
  if (d) out.drag = { left: d.left, rt: d.rt, red: !!d.red, et: d.et, trap: d.trap, sp: d.sp, opp: d.opp ? [d.opp.rt, d.opp.et] : null };
  if (c.v39) out.tandem = [c.v39.tan, c.v39.best, c.v39.b.state];
  if (finish) out.results = { ...endRun(c, sim.track, sim.save, finish.done), credits: sim.save.credits };
  return out;
}
