// The wheels of real makers: their lists of sizes, what a car gets, and a sound shape for every size (docs/wheels.md). The TE37 has tests of its own as well.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REAL_WHEELS, WSTYLES } from '../src/physics/car-data.js';
import { STOCK, cleanOffsets, cleanSize, rimName, sizesOf, stretches } from '../src/physics/tyre-size.js';
import { LISTED, boltsOf, choices, dressed, listed, sizesMade } from '../src/physics/wheel-catalog.js';
import { offsets } from '../src/physics/wheel-offset.js';
import { wallPicture } from '../src/render/tyre-wall.js';
import { LIP, OUT } from '../src/render/wheels/kit.js';
import { PRINTS, makeWheel } from '../src/render/wheels/makers.js';

test('every wheel has a name, a list of sizes and a shape, and the garage takes every size in the list', () => {
  assert.deepEqual([...LISTED].sort(), [...REAL_WHEELS].sort());
  for (const style of REAL_WHEELS) {
    assert.ok(WSTYLES[style] && PRINTS[style], style);
    for (const { d, j, et, bolts } of sizesMade(style)) {
      const name = `${style} ${rimName([0, 0, d, j], et)} ${bolts}`, [min, max] = offsets(d, j, style);
      assert.match(bolts, /^[456]x\d+(\.\d)?$/, name);
      assert.ok(et >= min && et <= max, `${name}: the slider goes from ${min} to ${max}`);
      assert.deepEqual(cleanSize([245, 40, d, j]), [245, 40, d, j], name);
      assert.deepEqual(cleanOffsets({ front: et, back: et }), { front: et, back: et }, name);
    }
  }
  assert.equal(rimName([0, 0, 18, 9], 35), '18 x 9J +35');
});

test('a car gets a size that is really made, with a tyre that can be pulled onto it', () => {
  for (const style of REAL_WHEELS) for (const id in STOCK) {
    const { fit, et } = dressed(style, id, STOCK[id]), { fit: own, other } = choices(style, id);
    assert.equal(own.length + other.length, new Set(sizesMade(style).map(s => `${s.d} ${s.j} ${s.et}`)).size, `${style}: no size is lost or twice`);
    assert.ok(own.every(s => s.bolts === boltsOf(id)));
    for (const axle of ['front', 'back']) {
      const size = fit[axle], [least, most] = stretches(size), name = `${style} on ${id}: ${size} ${et[axle]}`;
      if (style === 'te37' && STOCK[id][axle][2] < 16) assert.deepEqual([size[3], et[axle]], [7, 0], name); // what Adam asked for
      else assert.ok(listed(style, size, et[axle]), name);
      assert.ok(size[3] >= least && size[3] <= most, name);
      assert.deepEqual(sizesOf(id, [], { fit }).now[axle], cleanSize(size), name);
    }
  }
});

test('every size and offset gives a sound wheel with the car\u2019s number of nuts', () => {
  for (const style of REAL_WHEELS.filter(s => !['te37', 'te37v'].includes(s))) for (const [d, j] of [[12, 5], [14, 8], [15, 6.5], [18, 9.5], [21, 13], [24, 15]]) for (const [lugs, pcd] of [[4, 100], [5, 130], [6, 139.7]]) {
    const [min, max] = offsets(d, j, style);
    for (const et of [min, max]) {
      const w = makeWheel({ style, d, j, et, lugs, pcd, fine: 0.5 }), name = `${style} ${d}x${j} ET${et}, ${lugs} nuts`;
      let most = 0, tris = 0;
      for (const skin of [w.paint, w.lip, w.dark, w.steel, w.letters, w.stickers, ...(w.more || []).map(m => m[1])]) {
        assert.ok(skin.p.every(Number.isFinite) && skin.n.every(Number.isFinite), `${name} has numbers`);
        assert.ok(skin.i.every(i => i * 3 < skin.p.length), name);
        for (let i = 0; i < skin.p.length; i += 3) { most = Math.max(most, Math.hypot(skin.p[i], skin.p[i + 1])); assert.ok(Math.abs(skin.p[i + 2]) < j * 12.7 + OUT + 1, `${name}: at ${skin.p[i + 2]}`); }
        tris += skin.i.length / 3;
      }
      assert.ok(Math.abs(most - (d * 12.7 + LIP)) < 0.5, `${name}: edge at ${most}`);
      assert.ok(tris < (style === 'bbsrs' ? 33000 : 20000), `${name}: ${tris} triangles`);
    }
  }
});

test('letters stand up from the sidewall, and the plain rubber stays as it is', () => {
  const shades = new Uint8ClampedArray(2048 * 256 * 4).fill(128), at = (col, row, k) => (row * 2048 + col) * 4 + k;
  for (let row = 100; row < 150; row++) for (let col = 500; col < 520; col++) shades[at(col, row, 0)] = 255;
  const p = wallPicture(shades, [900, 100]);
  assert.ok(p[at(500, 120, 1)] > 180 && p[at(519, 120, 1)] < 76, 'up at one side, down at the other');
  assert.ok(p[at(510, 120, 2)] < p[at(700, 120, 2)], 'smooth letters look darker');
  let sum = 0;
  for (let col = 1000; col < 2000; col++) sum += p[at(col, 120, 1)] / 1000;
  assert.ok(Math.abs(sum - 128) < 1, `level: ${sum}`);
});
