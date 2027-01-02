// The wheels of real makers: their lists of sizes, what a car gets, and a sound shape for every size (docs/wheels.md). The TE37 has tests of its own as well.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REAL_WHEELS, WSTYLES } from '../src/physics/car-data.js';
import { STOCK, cleanOffsets, cleanSize, rimName, sizesOf, stretches } from '../src/physics/tyre-size.js';
import { LISTED, boltsOf, choices, dressed, dressedAt, listed, offered, sizesMade } from '../src/physics/wheel-catalog.js';
import { clearing, mounting, offsets } from '../src/physics/wheel-offset.js';
import { LIPS, finishFor, lipsOf, wornAt } from '../src/physics/wheel-look.js';
import { sanitizeLook } from '../src/physics/cars.js';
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

test('a car gets a size that is really made, never below its own rims, with a tyre that can be pulled onto it', () => {
  for (const style of REAL_WHEELS) for (const id in STOCK) for (const axle of ['front', 'back']) {
    const stock = STOCK[id], on = dressedAt(style, id, axle, stock[axle], stock), { fit: own, other } = choices(style, id, axle, stock), all = [...own, ...other], name = `${style} on ${id}, ${axle}`;
    assert.equal(!!on, offered(style, id, stock, axle), name);
    assert.equal(all.length, new Set(all.map(s => `${s.d} ${s.j} ${s.et}`)).size, `${name}: no size twice`);
    assert.ok(own.every(s => s.bolts === boltsOf(id)));
    for (const s of all) { assert.ok(s.d >= stock[axle][2], `${name}: ${s.d} in`); assert.ok(s.et <= clearing(id, axle, s.j)); assert.equal(mounting(id, axle, [0, 0, s.d, s.j], { [axle]: s.et }, style).et, s.et, `${name}: ${rimName([0, 0, s.d, s.j], s.et)} can be bolted on`); }
    if (!on) continue;
    const { fit: size, et } = on, [least, most] = stretches(size), text = `${name}: ${size} ${et}`;
    if (style === 'te37' && stock[axle][2] < 16) assert.deepEqual([size[3], et], [7, 0], text); // what Adam asked for
    else assert.ok(all.some(s => s.d === size[2] && s.j === size[3] && s.et === et && listed(style, size, et + s.spacer)), text); // with its spacer
    assert.ok(size[3] >= least && size[3] <= most, text);
    assert.deepEqual(sizesOf(id, [], { fit: { ...stock, [axle]: size } }).now[axle], cleanSize(size), text);
  }
  const ae86 = 'toyota_ae86_trueno', gtd = 'ford_mustang_gtd_2025', turbo = 'porsche_911_turbo_s_2021';
  for (const style of ['equip01', 'equip03', 'equip40', 'xr4', 'watanabe', 'te37v']) assert.ok(dressed(style, ae86, STOCK[ae86], STOCK[ae86]), style);
  assert.deepEqual(REAL_WHEELS.filter(s => offered(s, gtd, STOCK[gtd])), ['te37']);
  assert.ok(offered('te37', turbo, STOCK[turbo], 'front') && !offered('te37', turbo, STOCK[turbo]), 'no 21 inch TE37 for its rear');
  const before = { ...STOCK[ae86], front: [195, 60, 13, 7] }; // from a save of an older version
  assert.equal(dressedAt('te37', ae86, 'front', before.front, STOCK[ae86]).fit[2], STOCK[ae86].front[2]);
});

test('Work\u2019s own tables: rim depth and inset of the Equips', () => {
  for (const [style, d, j, et] of [['equip01', 15, 8, -3], ['equip01', 14, 7, 10], ['equip40', 15, 9, -3]]) assert.ok(listed(style, [0, 0, d, j], et), `${style} ${d}x${j} ${et}`); // 8 J with 6 half inches more than 32 mm: 101.6 - 32 - 50.8 - 21.9
  for (const style of ['equip01', 'equip03', 'equip40']) for (const { j, et } of sizesMade(style)) { const more = (j * 12.7 - 21.9 - et - 32) / 12.7; assert.ok(Math.abs(more - Math.round(more)) < 0.05 && Math.round(more) >= 0, `${style} ${j} ${et}`); }
});

test('front and rear wheels, finishes and lips', () => {
  const one = { wStyle: 'watanabe', wFin: 'black', wLip: null, wStyleR: null, wFinR: null, wLipR: null }, two = { ...one, wStyleR: 'meister', wFinR: 'silver', wLipR: 'bronze' };
  assert.deepEqual(wornAt(one, 'front'), { style: 'watanabe', fin: 'black', lip: 'paint' }, 'a Watanabe has a lip in its own colour');
  assert.deepEqual(wornAt(one, 'back'), wornAt(one, 'front'));
  assert.deepEqual([wornAt(two, 'front').style, wornAt(two, 'back')], ['watanabe', { style: 'meister', fin: 'silver', lip: 'bronze' }]);
  assert.equal(wornAt({ ...one, wLip: 'polished' }, 'back').lip, 'polished');
  assert.equal(wornAt({ ...one, wLip: 'bronze' }, 'front').lip, 'paint', 'not sold like that');
  for (const style of REAL_WHEELS) for (const lip of lipsOf(style, 'silver')) assert.ok(LIPS[lip], style);
  assert.deepEqual([lipsOf('te37', 'volk'), lipsOf('te37v', 'volk')[0], lipsOf('te37v', 'black')[0]], [[], 'paint', 'polished']);
  assert.deepEqual([finishFor('equip03', 'silver', 'stock'), finishFor('equip03', 'white', 'stock'), finishFor('watanabe', 'gold', 'equip03')], ['gold', 'white', 'black']);
  const saved = sanitizeLook({ ...two, wLipR: 'pink' });
  assert.deepEqual([saved.wStyleR, saved.wFinR, saved.wLipR, sanitizeLook({ wStyleR: 'toString', wFinR: 'black' }).wFinR], ['meister', 'silver', undefined, undefined]);
});

test('every size and offset gives a sound wheel with the car\u2019s number of nuts', () => {
  for (const style of REAL_WHEELS.filter(s => !['te37', 'te37v'].includes(s))) for (const [d, j] of [[12, 5], [14, 8], [15, 6.5], [18, 9.5], [21, 13], [24, 15]]) for (const [lugs, pcd] of [[4, 100], [5, 130], [6, 139.7]]) {
    const [min, max] = offsets(d, j, style);
    for (const et of [min, max]) {
      const w = makeWheel({ style, d, j, et, lugs, pcd, fine: 0.5 }), name = `${style} ${d}x${j} ET${et}, ${lugs} nuts`;
      let most = 0, tris = 0;
      for (const skin of [w.paint, w.lip, w.dark, w.steel, w.letters, w.stickers, ...(w.cut ? [w.cut] : []), ...(w.more || []).map(m => m[1])]) {
        assert.ok(skin.p.every(Number.isFinite) && skin.n.every(Number.isFinite), `${name} has numbers`);
        assert.ok(skin.i.every(i => i * 3 < skin.p.length), name);
        for (let i = 0; i < skin.p.length; i += 3) { most = Math.max(most, Math.hypot(skin.p[i], skin.p[i + 1])); assert.ok(Math.abs(skin.p[i + 2]) < j * 12.7 + OUT + 1, `${name}: at ${skin.p[i + 2]}`); }
        tris += skin.i.length / 3;
      }
      assert.ok(Math.abs(most - (d * 12.7 + LIP)) < 0.5, `${name}: edge at ${most}`);
      assert.ok(tris < (style === 'bbsrs' ? 33000 : 21000), `${name}: ${tris} triangles`);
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

test('a save with one of our own old styles (Adam, Jan 1: "remove the original wheels we did") comes back on the car\'s own wheels, in its sizes', () => {
  const fit = { front: [245, 35, 20, 8.5], back: [325, 30, 20, 11.5] };
  for (const old of ['five', 'ten', 'mesh', 'dish', 'fan', 'steel', 'bead']) {
    assert.ok(!WSTYLES[old], old);
    assert.deepEqual(sanitizeLook({ wStyle: old, fit }), { wStyle: 'stock', fit });
    assert.deepEqual(sanitizeLook({ wStyle: old, wStyleR: old, fit }), { wStyle: 'stock', fit }, 'nothing that differs is left');
    assert.deepEqual(sanitizeLook({ wStyle: 'te37', wStyleR: old }), { wStyle: 'te37', wStyleR: 'stock' }, 'the front keeps its real ones');
    assert.deepEqual(sanitizeLook({ wStyle: old, wStyleR: 'te37' }), { wStyle: 'stock', wStyleR: 'te37' });
  }
});
