// The ground of the off-road park in four grades: small squares near the truck, larger ones from 130 m, 300 m and 900 m. At every distance exactly one of them is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { CLOSE, DISTANT, HORIZON, ROUGH } from '../src/world/build/chunks.js';
import { buildWorld } from '../src/world/build/scene.js';
import { createLand } from '../src/world/land.js';

test('each piece of ground is drawn once from everywhere, and lighter the further away it is', () => {
  const sim = createSim({ ...data, random: () => 0.5 });
  sim.start({ car: 'f150_raptor_r', track: 'park', mode: 'ta' });
  const land = createLand(buildWorld({ key: 'park', track: sim.track, pad: sim.pad }).chunks, {}, false, 1300), of = kind => new Map(land.blocks.filter(b => b.name.startsWith(kind)).map(b => [b.name.slice(kind.length), b]));
  const [close, rough, distant, horizon] = [CLOSE, ROUGH, DISTANT, HORIZON].map(of), sum = m => [...m.values()].reduce((n, b) => n + b.count / 3, 0);
  assert.ok(close.size > 150 && rough.size === close.size && distant.size === close.size && horizon.size === close.size, `${close.size} ${rough.size} ${distant.size}`);
  assert.ok(sum(rough) < sum(close) / 3 && sum(distant) < sum(rough) * 0.6 && sum(horizon) < sum(distant) * 0.5, `${sum(close)} ${sum(rough)} ${sum(distant)}`);
  for (let k = 0; k < 400; k++) {
    land.update({ x: (k * 617.3) % 21000, y: (k * 389.7) % 14000, z: 0 });
    for (const [name, b] of close) assert.equal([b, rough.get(name), distant.get(name), horizon.get(name)].filter(c => c.shown).length, 1, `${name} from place ${k}`);
  }
});
