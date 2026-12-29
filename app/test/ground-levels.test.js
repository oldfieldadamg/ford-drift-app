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
