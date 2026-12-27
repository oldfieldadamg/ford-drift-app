// Depth in the leaves: the sun gets darker on its way through a crown, and the trees come with the shade between their bunches of leaves.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import './load.js';
import { CROWN, eggOf } from '../src/world/crown.js';

const through = new Function('at', 'sun', 'dot', 'min', 'max', 'sqrt', 'exp', CROWN.match(/\{([\s\S]*)\}/)[1].replace('float ', 'let ')),
  sunAt = (at, sun) => through(at, sun, (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), Math.min, Math.max, Math.sqrt, Math.exp);

test('a crown is bright towards the sun, dark inside and darkest behind', () => {
  for (const sun of [[0, 1, 0], [0.6, 0.3, 0.2], [-2, 1.5, 0]]) { // in measures of the egg, so not of length 1
    const l = Math.hypot(...sun), skin = sun.map(v => v / l), dark = sunAt(skin.map(v => -v), sun);
    assert.ok(Math.abs(sunAt(skin, sun) - 1) < 1e-6);
    assert.ok(sunAt([0, 0, 0], sun) > dark && sunAt([0, 0, 0], sun) < 0.5, 'half way');
    assert.ok(dark > 0.05 && dark < 0.15, `behind: ${dark}`);
    assert.ok(sunAt(skin.map(v => -1.3 * v), sun) < 0.2 && sunAt(skin.map(v => 1.3 * v), sun) <= 1, 'leaves that stick out of the egg');
  }
});

for (const set of ['woods', 'trees']) test(`${set}: leaves inside a crown see less of the sky than those outside, and every tree is as bright as the others`, () => {
  const { kinds } = JSON.parse(fs.readFileSync(new URL(`../data/${set}.json`, import.meta.url))), file = fs.readFileSync(new URL(`../data/${set}.bin`, import.meta.url));
  const share = [];
  for (const k of kinds) {
    const position = [], leaf = [], deep = [], tips = [];
    for (let i = 0; i < k.points; i++) {
      const o = k.start + i * 16; position.push(...[0, 2, 4].map(q => file.readInt16LE(o + q) / 16000)); leaf.push(0, 0, file.readUInt8(o + 6) / 255, file.readUInt8(o + 7));
      const n = [8, 9, 10].map(q => file.readInt8(o + q) / 127); assert.ok(Math.abs(Math.hypot(...n) - 1) < 0.03, `${k.id}: a direction of length ${Math.hypot(...n)}`);
    }
    const egg = eggOf(position, leaf);
    if (egg.half === 9) { assert.equal(k.id, 'snag', 'only the dead tree has no leaves'); assert.ok(sunAt([0, 0, 0], [0, 1 / 9, 0]) > 0.2); continue; }
    assert.ok(egg.mid > 0.3 && egg.mid < 0.8 && egg.half < 0.55 && egg.wide < 1.2, `${k.id} ${JSON.stringify(egg)}`);
    for (let i = 0; i < k.points; i++) if (leaf[i * 4 + 3] === 0) { const [x, y, z] = position.slice(i * 3, i * 3 + 3), d = Math.hypot(x / egg.wide, (y - egg.mid) / egg.half, z / egg.wide); (d < 0.5 ? deep : d > 0.8 ? tips : []).push(leaf[i * 4 + 2]); }
    const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
    share.push(mean(tips) / mean(deep)); assert.ok(share.at(-1) > 1.03, `${k.id}: tips ${mean(tips)}, inside ${mean(deep)}`);
    assert.ok(Math.abs(mean([...deep, ...tips]) - 0.68) < 0.12, `${k.id}: ${mean([...deep, ...tips])}`);
  }
  assert.ok(Math.max(...share) > 1.35, `the dense ones have dark insides: ${share}`); // light gets everywhere in an aspen or a juniper
});
