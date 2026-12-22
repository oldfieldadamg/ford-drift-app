// Test helpers: read the recordings and build a copy of the driving model from the data files.
import fs from 'node:fs';
import { createSim } from '../src/physics/sim.js';

const dir = new URL('../', import.meta.url);
const json = f => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
const folder = f => Object.fromEntries(fs.readdirSync(new URL(f, dir)).filter(n => n.endsWith('.json')).map(n => [n.slice(0, -5), json(f + n)]));

function allTracks() { // each mountain is its own file
  const { real, ...rest } = folder('data/tracks/'), parts = Object.values(rest);
  return { real, touge: { areas: Object.assign({}, ...parts.map(p => p.areas)), tracks: Object.assign({}, ...parts.map(p => p.tracks)) } };
}

export const recordings = folder('test/golden/');
export const live = folder('test/live/');
export const data = { colliders: folder('data/colliders/'), cars: folder('data/cars/'), tracks: allTracks(), models: folder('data/models/') };

// The same random numbers as the recorder in tools/golden-page.mjs.
export function seeded(seed) {
  let s = seed;
  const f = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  f.reset = () => { s = seed; };
  return f;
}

// Starts the recorded run and replays its inputs. split = physics steps per recorded input.
export function replay(rec, { split = rec.split, save = rec.save, onSample = () => {} } = {}) {
  const inputs = rec.inputs || recordings[rec.inputsFrom].inputs, random = seeded(rec.seed);
  const events = [], samples = [];
  let marks = 0, t = 0;
  const sim = createSim({
    ...data, save, random,
    onEvent(type, d) {
      if (type === 'error') throw d.error;
      if (type === 'mark') marks++;
      if (type === 'toast' || type === 'note') events.push([round(t), type, d.text]);
      if (type === 'hit') events.push([round(t), type, round(d.impact)]);
    },
  });
  random.reset();
  sim.start({ car: rec.car, track: rec.track, mode: rec.mode });
  random.reset();
  inputs.forEach((input, k) => {
    for (let j = 0; j < split; j++) { t = k * rec.dt + ((j + 1) * rec.dt) / split; sim.step(rec.dt / split, input); }
    if ((k + 1) % 6 === 0) {
      const { x, y, z, a, vx, vy, av } = sim.state, s = { t: round((k + 1) * rec.dt), x, y, z, a, vx, vy, av };
      samples.push(s); onSample(s, samples.length - 1);
    }
  });
  return { sim, samples, events, marks };
}
const round = v => Math.round(v * 1000) / 1000;

// Largest distance between two runs, in game units (10 units = 1 m).
export const spread = (a, b) => Math.max(...a.map((s, i) => Math.hypot(s.x - b[i].x, s.y - b[i].y)));
