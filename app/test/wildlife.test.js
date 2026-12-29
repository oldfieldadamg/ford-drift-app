// The animals of the off-road tracks: how they live, react and move, without a screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { data, seeded } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { buildWorld } from '../src/world/build/scene.js';
import { arrived, grownIn } from '../src/world/grown.js';
import { createHabitat } from '../src/wildlife/habitat.js';
import { createRig } from '../src/wildlife/rig.js';
import { createWildlife } from '../src/wildlife/wild.js';
import { poseDeer } from '../src/wildlife/deer.js';
import { poseHawk } from '../src/wildlife/hawk.js';
import { poseSquirrel } from '../src/wildlife/squirrel.js';

const about = JSON.parse(fs.readFileSync(new URL('../data/wildlife/wildlife.json', import.meta.url))), packed = zlib.gunzipSync(fs.readFileSync(new URL('../data/wildlife/wildlife.bin', import.meta.url))), bin = packed.buffer.slice(packed.byteOffset, packed.byteOffset + packed.length);
const rigs = Object.fromEntries(Object.entries(about).map(([k, a]) => [k, createRig(a, bin)])), secsOf = r => Object.fromEntries(Object.entries(r.clips).map(([k, c]) => [k, c.secs])), secs = { deer: secsOf(rigs.deer), squirrel: secsOf(rigs.squirrel) };

for (const set of ['trees', 'michigan']) arrived({ set, meta: { kinds: [] } }); // only that they are there

/** A meadow with a road along z = 500 and a row of trees. */
function meadow({ trees = [], hits = [] } = {}) {
  const all = trees.map(([x, z]) => ({ x, z, y: 0, tall: 20, kind: 'pine', turn: 0, thick: 0.33, climb: true }));
  return {
    wide: 1000, deep: 1000, live: () => ({ deer: 1, coat: 'white', squirrel: 1, hawk: 1, thick: 0.5 }), inside: () => true, high: () => 0, ground: () => 0, slope: () => 0, wet: () => false, good: () => true, perches: () => [],
    trees: (x, z, r) => all.filter(t => Math.hypot(t.x - x, t.z - z) < r), road: (x, z) => Math.abs(z - 500) - 2.6,
    hit(x, z, r) { for (const [a, b, q] of [...hits, ...trees.map(t => [...t, 0.33])]) { const d = Math.hypot(x - a, z - b); if (d < q + r) return [(x - a) / d, (z - b) / d, q + r - d]; } return null; },
  };
}
const still = (x, z) => ({ x, y: 0, z, a: 0, vx: 0, vz: 0 }), away = undefined; // no camera: then only the distance counts

test('deer graze while nobody is near, and stay where they are', () => {
  const wild = createWildlife(meadow(), seeded(3), secs), herd = (wild.step(0.02, still(200, 500), away, false), wild.add('deer', { x: 350, z: 480, heads: 4 }));
  const seen = new Set();
  for (let k = 0; k < 60 * 30; k++) { wild.step(1 / 30, still(200, 500), away, false); for (const d of herd.all) { seen.add(d.act); assert.ok(d.v < 1.6, `${d.act} ${d.v}`); } }
  assert.ok(seen.has('graze') && seen.has('stroll'), [...seen].join());
  assert.ok(herd.all.every(d => Math.hypot(d.x - 350, d.z - 480) < 45));
});

test('a truck that comes closer is noticed first, then they run, stop and look back', () => {
  for (let seed = 1; seed < 9; seed++) {
    const wild = createWildlife(meadow(), seeded(seed), secs); wild.step(0.02, still(200, 500), away, false);
    const herd = wild.add('deer', { x: 330, z: 512, heads: 3 }), order = []; let x = 200, least = 99, fastest = 0, turned = 0;
    for (let k = 0; k < 30 * 30; k++) {
      x = Math.min(330, x + 7 / 30);
      const v = x < 330 ? 7 : 0; const was = herd.all.map(d => [d.x, d.z, d.a]);
      wild.step(1 / 30, { x, y: 0, z: 500, a: 0, vx: v, vz: 0 }, away, false);
      for (const [i, d] of herd.all.entries()) {
        if (order.at(-1) !== d.act && !order.includes(d.act)) order.push(d.act);
        least = Math.min(least, d.dist); fastest = Math.max(fastest, d.v);
        assert.ok(Math.hypot(d.x - was[i][0], d.z - was[i][1]) < 16 / 30, 'nobody jumps from place to place'); turned = Math.max(turned, Math.abs(d.a - was[i][2]));
      }
    }
    assert.ok(order.indexOf('alert') >= 0 && order.indexOf('alert') < order.indexOf('flee'), `${seed}: ${order}`);
    assert.ok(order.includes('watch'), `${seed}: ${order}`);
    assert.ok(least > 9, `${seed}: ${least} m`); assert.ok(fastest > 9 && fastest < 14.6, `${fastest}`); assert.ok(turned < 0.2);
    assert.ok(herd.all.every(d => d.dist > 40), `${seed}: ${herd.all.map(d => d.dist | 0)}`);
  }
});

test('deer beside the trail cross it only when all of them get across in time', () => {
  let crossed = 0;
  for (let seed = 1; seed < 25; seed++) for (const speed of [8, 14, 25]) {
    const wild = createWildlife(meadow(), seeded(seed), secs); wild.step(0.02, still(100, 500), away, false);
    const herd = wild.add('deer', { x: 280, z: 508, heads: 1 + seed % 3, plan: 'cross' }); let least = 99;
    for (let x = 100; x < 400; x += speed / 30) { wild.step(1 / 30, { x, y: 0, z: 500, a: 0, vx: speed, vz: 0 }, away, false); least = Math.min(least, ...herd.all.map(d => d.dist)); }
    crossed += herd.all.every(d => d.z < 495);
    assert.ok(least > 3.5, `${seed} at ${speed} m/s: ${least.toFixed(1)} m`);
  }
  assert.ok(crossed > 12, `${crossed}`);
});

test('a squirrel freezes, runs up a trunk and stays behind it', () => {
  for (let seed = 1; seed < 12; seed++) {
    const hab = meadow({ trees: [[300, 510], [306, 516], [290, 520]] }), wild = createWildlife(hab, seeded(seed), secs); wild.step(0.02, still(240, 500), away, false);
    const s = wild.add('squirrel', hab.trees(300, 510, 1)[0]), acts = new Set(); let x = 240, hidden = 0, up = 0;
    for (let k = 0; k < 30 * 25; k++) {
      x = Math.min(300, x + 4 / 30);
      wild.step(1 / 30, { x, y: 0, z: 505, a: 0, vx: x < 300 ? 4 : 0, vz: 0 }, away, false);
      acts.add(s.act);
      if (s.act === 'cling') { up++; if (Math.cos(s.round - Math.atan2(s.tree.z - 505, s.tree.x - x)) > 0.2) hidden++; assert.ok(s.up > 1 && s.up < 9, `${s.up}`); }
    }
    assert.ok(acts.has('freeze') && acts.has('dash') && acts.has('climb') && up > 60, `${seed}: ${[...acts]}`);
    assert.ok(hidden / up > 0.8, `${seed}: ${hidden} of ${up}`);
  }
});

test('hawks fly like hawks: 9 to 16 m/s, leaning into the bend, never into the ground', () => {
  const wild = createWildlife(meadow(), seeded(5), secs); wild.step(0.02, still(200, 500), away, false);
  const h = wild.add('hawk', { x: 300, z: 560, at: [300, 9, 515] }); assert.ok(h.perched);
  for (let k = 0; k < 90; k++) wild.step(1 / 30, still(200, 500), away, false);
  assert.ok(h.perched, 'nobody near');
  let x = 200, left = 0;
  for (let k = 0; k < 30 * 40; k++) {
    x = Math.min(290, x + 6 / 30); wild.step(1 / 30, { x, y: 0, z: 500, a: 0, vx: x < 290 ? 6 : 0, vz: 0 }, away, false);
    if (h.act === 'soar') { assert.ok(h.v > 8 && h.v < 16 && Math.abs(h.bank) < 0.8, `${h.v} m/s, ${h.bank}`); left++; }
    assert.ok(h.y > 1.4);
  }
  assert.ok(left > 60);
});

test('no bone of any movement stretches or gives no number', () => {
  const wild = createWildlife(meadow({ trees: [[300, 510]] }), seeded(8), secs); wild.step(0.02, still(240, 500), away, false);
  const herd = wild.add('deer', { x: 330, z: 480, heads: 4, plan: 'rest' }), s = wild.add('squirrel', { x: 300, z: 510, thick: 0.33, tall: 20, climb: true }), h = wild.add('hawk', { x: 300, z: 560, at: [300, 9, 520] });
  for (let k = 0; k < 900; k++) {
    wild.step(1 / 30, { x: 200 + k * 0.2, y: 0, z: 500, a: 0, vx: 6, vz: 0 }, away, false);
    for (const [kind, pose, d] of [...herd.all.map(d => ['deer', poseDeer, d]), ['squirrel', poseSquirrel, s], ['hawk', poseHawk, h]]) {
      const rig = rigs[kind], m = rig.matrices(pose(rig, d, rig.pose(), rig.pose()), new Float32Array(rig.n * 16));
      for (let i = 0; i < m.length; i += 16) { const l = Math.hypot(m[i], m[i + 1], m[i + 2]); assert.ok(Math.abs(l - 1) < 1e-3, `${kind} ${rig.names[i / 16]} ${l}`); assert.ok(Math.abs(m[i + 13]) < 5); }
    }
  }
});

const TRACKS = ['park', 'endlesstrail', 'endlessdunes', 'offroad', 'proving', 'rocktrail', 'river', 'dirttest'];
for (const key of TRACKS) test(`${key}: the right animals, on the ground, none in plain sight when they come`, () => {
  const sim = createSim(data); sim.start({ car: 'ford_bronco_4dr_2022', track: key, mode: 'ta' });
  const T = sim.track, world = T.endless ? { trees: [] } : buildWorld({ key, track: T, pad: sim.pad, ...grownIn(T.theme, true, key) }), hab = createHabitat(T, key, world.trees), wild = createWildlife(hab, seeded(4), secs), M = 10.17;
  const line = T.endless ? (T.endless.way ? T.endless.way(T.endless.startAt()[0] + 15000, T.endless.startAt()[1], 14000) : Array.from({ length: 500 }, (_, k) => [T.endless.startAt()[0] + k * 60, T.endless.startAt()[1]])) : T.park ? ['wagon', 'meadow', 'fins', 'down'].flatMap(id => T.park.trails.find(t => t.id === id).pts.map(p => p.map(v => v * M))) : T.pts;
  const count = { deer: 0, squirrel: 0, hawk: 0 }, known = new Set(); let seen = 0, x = line[0][0] / M, z = line[0][1] / M, i = 1;
  for (let k = 0; k < 30 * 420; k++) {
    const [tx, tz] = [line[i % line.length][0] / M, line[i % line.length][1] / M], d = Math.hypot(tx - x, tz - z), v = 7; if (d < 2 || d > 80) { if (d > 80) { x = tx; z = tz; } i++; }
    const vx = (tx - x) / (d || 1) * v, vz = (tz - z) / (d || 1) * v; x += vx / 30; z += vz / 30;
    wild.step(1 / 30, { x, y: hab.high(x, z), z, a: Math.atan2(vz, vx), vx, vz }, { x: x - vx * 0.8, y: hab.high(x, z) + 4, z: z - vz * 0.8, dx: vx / v, dz: vz / v });
    for (const g of wild.groups) if (!known.has(g)) { known.add(g); count[g.kind]++; const a = (g.all || [g])[0]; if (Math.hypot(a.x - x, a.z - z) < { deer: 90, squirrel: 20, hawk: 60 }[g.kind]) seen++; }
    if (k % 30 === 0) for (const a of wild.all) { assert.ok(Number.isFinite(a.x + a.y + a.z + a.a), `${a.kind} ${a.act}`); if (a.kind === 'deer') { assert.ok(!hab.wet(a.x, a.z) || a.act === 'flee' || a.act === 'slowing', 'in the water'); assert.ok(Math.abs(a.y - hab.high(a.x, a.z)) < 1.2, `${a.act} ${a.y - hab.high(a.x, a.z)}`); } }
  }
  console.log(`# ${key}: in 7 minutes ${JSON.stringify(count)}`);
  assert.equal(seen, 0);
  if (['rocktrail', 'endlessdunes'].includes(key)) assert.equal(count.squirrel, 0); else if (['park', 'endlesstrail'].includes(key)) assert.ok(count.squirrel > 3 && count.deer > 1, JSON.stringify(count));
  if (key === 'endlessdunes') assert.equal(count.deer, 0);
  assert.ok(count.hawk > 0 && count.deer < 12);
});

test('a squirrel beyond the trail runs home in front of the truck, and only when there is time', () => {
  let over = 0, least = 99;
  for (let seed = 1; seed < 40; seed++) {
    const speed = 5 + (seed % 5) * 3, hab = meadow({ trees: [[300, 506], [303, 493]] }), wild = createWildlife(hab, seeded(seed), secs); wild.step(0.02, still(200, 500), away, false);
    const tree = hab.trees(300, 506, 1)[0], q = wild.add('squirrel', tree, [300, 497]);
    for (let k = 0, x = 200; x < 330; k++) { x += speed / 30; wild.step(1 / 30, { x, y: 0, z: 500, a: 0, vx: speed, vz: 0 }, away, false); if (Math.abs(q.z - 500) < 1) least = Math.min(least, Math.abs(q.x - x)); }
    over += q.z > 503;
  }
  assert.ok(over > 12 && over < 39, `${over} of 39 ran across`); assert.ok(least > 2.5, `${least} m from the middle of the truck`);
});
