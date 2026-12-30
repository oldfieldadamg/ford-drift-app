// The ground of the off-road park in four grades: small squares near the truck, larger ones from 130 m, 300 m and 900 m. At every distance exactly one of them is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { CLOSE, DISTANT, HORIZON, PLAIN, ROUGH } from '../src/world/build/chunks.js';
import { buildWorld } from '../src/world/build/scene.js';
import { createLand } from '../src/world/land.js';

test('each piece of ground is drawn once from everywhere, and lighter the further away it is', () => {
  const sim = createSim({ ...data, random: () => 0.5 });
  sim.start({ car: 'f150_raptor_r', track: 'park', mode: 'ta' });
  const land = createLand(buildWorld({ key: 'park', track: sim.track, pad: sim.pad }).chunks, {}, false, 1300), of = kind => new Map(land.blocks.filter(b => b.name.startsWith(kind)).map(b => [b.name.slice(kind.length), b]));
  const [close, rough, distant, horizon] = [CLOSE, ROUGH, DISTANT, HORIZON].map(of), sum = m => [...m.values()].reduce((n, b) => n + b.count / 3, 0);
  assert.ok(close.size > 150 && rough.size === close.size && distant.size === close.size && horizon.size === close.size, `${close.size} ${rough.size} ${distant.size}`);
  assert.ok(sum(rough) < sum(close) / 3 && sum(distant) < sum(rough) * 0.6 && sum(horizon) < sum(distant) * 0.5, `${sum(close)} ${sum(rough)} ${sum(distant)}`);
  const plain = of(PLAIN); assert.ok(plain.size);
  for (let k = 0; k < 400; k++) {
    land.update({ x: (k * 617.3) % 21000, y: (k * 389.7) % 14000, z: 0 });
    for (const [name, b] of close) assert.equal([b, rough.get(name), distant.get(name), horizon.get(name)].filter(c => c.shown).length, 1, `${name} from place ${k}`);
    for (const [name, b] of plain) assert.ok(b.shown && !close.has(name), `${name} from place ${k}: a hole in the mountains`);
  }
  // each grade covers the same area as the first: no holes in the mountains
  const { geometry } = land.meshes[0], position = geometry.attributes.position.array, index = geometry.index.array, area = b => { let sum = 0; for (let i = b.start; i < b.start + b.count; i += 3) { const [p, q, r] = [0, 1, 2].map(k => index[i + k] * 3); sum += Math.abs((position[q] - position[p]) * (position[r + 2] - position[p + 2]) - (position[q + 2] - position[p + 2]) * (position[r] - position[p])) / 2; } return sum; };
  for (const [name, b] of close) for (const c of [rough, distant, horizon]) assert.ok(Math.abs(area(c.get(name)) / area(b) - 1) < 1e-3, `${c.get(name).name}: ${(area(c.get(name)) / area(b)).toFixed(3)} of the ground`);
});

test('no sky between two pieces of ground in different grades', () => {
  const sim = createSim({ ...data, random: () => 0.5 });
  sim.start({ car: 'f150_raptor_r', track: 'park', mode: 'ta' });
  const land = createLand(buildWorld({ key: 'park', track: sim.track, pad: sim.pad }).chunks, {}, false, 1300), { geometry } = land.meshes[0], position = geometry.attributes.position.array, index = geometry.index.array;
  const U = sim.track.survey.edge.G, WHOLE = 256 * U, e = sim.track.survey.edge, fromX = e.x0 + U * Math.round(e.nx / 2 - 2 ** 14), from = [fromX, 0, e.z0 + U * Math.round(e.nz / 2 - 2 ** 14)];
  const lines = new Map(); // edge of a block, by line, place on it and side: how low and how high each grade reaches there
  const kinds = [CLOSE, ROUGH, DISTANT, HORIZON, PLAIN];
  for (const b of land.blocks) {
    const kind = kinds.findIndex(k => b.name.startsWith(k)); if (kind < 0) continue;
    const middle = [0, 2].map(axis => (b.flat[axis / 2] + b.flat[axis / 2 + 2]) / 2);
    for (let t = b.start; t < b.start + b.count; t += 3) for (let q = 0; q < 3; q++) {
      const v = index[t + q] * 3, w = index[t + (q + 1) % 3] * 3;
      for (const axis of [0, 2]) {
        const n = Math.round((position[v + axis] - from[axis]) / WHOLE), at = from[axis] + n * WHOLE, along = 2 - axis;
        if (Math.abs(position[v + axis] - at) > 0.02 || Math.abs(position[w + axis] - at) > 0.02) continue;
        const side = middle[axis / 2] < at ? 0 : 1, a = position[v + along], c = position[w + along]; if (a === c) continue;
        for (let s = Math.ceil((Math.min(a, c) - from[along]) / 26 - 0.5); (s + 0.5) * 26 + from[along] < Math.max(a, c); s++) {
          const h = position[v + 1] + (position[w + 1] - position[v + 1]) * ((s + 0.5) * 26 + from[along] - a) / (c - a), key = `${axis},${n},${s}`;
          if (!lines.has(key)) lines.set(key, [{}, {}]);
          const r = lines.get(key)[side][kind] ||= [Infinity, -Infinity]; r[0] = Math.min(r[0], h); r[1] = Math.max(r[1], h);
        }
      }
    }
  }
  let looked = 0, worst = 0, where;
  for (const [key, [a, b]] of lines) for (const k in a) for (const l in b) {
    if (k !== '4' && l !== '4' && Math.abs(k - l) !== 1) continue; // further apart than that they never meet
    const gap = Math.max(a[k][0] - b[l][1], b[l][0] - a[k][1]); looked++;
    if (gap > worst) { worst = gap; where = `${key}: ${kinds[k]}beside ${kinds[l]}`; }
  }
  assert.ok(looked > 20000 && worst < 3.1, `${looked} places, a gap of ${(worst / 10.17).toFixed(1)} m at ${where}`);
});
