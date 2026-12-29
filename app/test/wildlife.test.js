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
      if (s.act === 'cling') { up++; if (Math.cos(s.round - Math.atan2(s.tree.z - 505, s.tree.x - x)) > 0.2) hidden++; assert.ok(s.up > 1 && s.up < 9.3, `${s.up}`); }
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

const TRACKS = ['park', 'endlesstrail', 'endlessdunes', 'endlessrockies', 'offroad', 'proving', 'rocktrail', 'river', 'dirttest'];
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
  if (['rocktrail', 'endlessdunes', 'endlessrockies'].includes(key)) { assert.equal(count.squirrel, 0); if (key === 'endlessrockies') assert.ok(count.deer > 0, 'mule deer'); } else if (['park', 'endlesstrail'].includes(key)) assert.ok(count.squirrel > 1 && count.deer > 0, JSON.stringify(count));
  if (key === 'endlessdunes') assert.equal(count.deer, 0);
  if (key === 'park') { // the Rockies in its east
    const all = []; for (let u = 2150; u < hab.wide - 20; u += 40) for (let v = 20; v < hab.deep - 20; v += 40) all.push({ ...hab.live(u, v), talus: T.park.grows('talus', u, v) });
    assert.ok(all.length > 300 && all.every(a => a.coat === 'mule' && a.squirrel === 0 && a.deer >= 0 && a.deer <= 1)); assert.ok(all.some(a => a.deer > 0.5)); assert.ok(all.filter(a => a.talus > 0.7).every(a => a.deer < 0.05));
  }
  assert.ok(count.hawk > 0 && count.deer < 6 && count.squirrel < 9, 'they are the background of a drive');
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

/** Metres between an animal and the body of a car of 5.2 x 2.2 m. */
const gap = (c, x, z) => { const dx = x - c.x, dz = z - c.z, cos = Math.cos(c.a), sin = Math.sin(c.a); return Math.hypot(Math.max(0, Math.abs(dx * cos + dz * sin) - 2.6), Math.max(0, Math.abs(dz * cos - dx * sin) - 1.1)); };

test('squirrels and deer get out of the way of every vehicle: truck, trailer and rivals, also when it turns towards them', () => {
  let near = 0, runs = 0; const close = [];
  for (let seed = 1; seed <= 160; seed++) {
    const rnd = seeded(seed), hab = meadow({ trees: seed % 4 ? [[300 + rnd() * 8, 507], [292, 490 - rnd() * 6], [309, 515]] : [[300, 530]] }), wild = createWildlife(hab, seeded(seed + 500), secs);
    const speed = [4, 8, 14, 20, 27][seed % 5], hunts = seed % 2, bend = rnd() * 0.5 - 0.25;
    const cars = [{ x: 215, z: 500, a: 0 }, { x: 208, z: 500, a: 0 }, ...(seed % 3 ? [] : [{ x: 190, z: 503.5, a: 0 }, { x: 390, z: 497, a: Math.PI }])];
    wild.step(0.02, still(215, 500), away, false);
    const q = wild.add('squirrel', hab.trees(300, 510, 40)[0], [300 + rnd() * 4, 497 + rnd() * 6]), herd = wild.add('deer', { x: 325, z: 496 + rnd() * 8, heads: 2 });
    for (let k = 0; k < 60 * 100 / speed && k < 60 * 25; k++) {
      for (const [i, c] of cars.entries()) {
        const aim = hunts && i === 0 && Math.abs(q.x - c.x) < 60 ? Math.atan2(q.z - c.z, q.x - c.x) : i === 1 ? Math.atan2(cars[0].z - c.z, cars[0].x - c.x) : i === 0 ? bend * Math.sin(k / 40) : c.a;
        const most = Math.min(0.9, 9 / speed) * (i === 1 ? 2 : 1) / 60; c.a += Math.max(-most, Math.min(most, Math.atan2(Math.sin(aim - c.a), Math.cos(aim - c.a)))); // 0.9 g sideways, more than dirt gives
        c.vx = Math.cos(c.a) * speed; c.vz = Math.sin(c.a) * speed; c.x += c.vx / 60; c.z += c.vz / 60;
      }
      wild.step(1 / 60, cars[0], away, false, cars.slice(1));
      if (!wild.groups.includes(q)) break;
      for (const c of cars) {
        if (!(q.up > 0.5)) { const d = gap(c, q.at[0], q.at[2]); if (d < 0.25) close.push(`${seed}: ${d.toFixed(2)} m at ${speed} m/s, ${q.act}`); }
        for (const d of herd.all) if (gap(c, d.x, d.z) < 0.3) close.push(`${seed}: deer at ${speed} m/s`);
      }
    }
    runs++; near += q.act === 'dash' || q.up > 0;
  }
  assert.equal(close.length, 0, `${close.length} pictures, ${new Set(close.map(c => c.split(':')[0])).size} of ${runs} drives: ${[...new Set(close)].slice(0, 12).join('; ')}`);
});

test('the squirrel is one animal: no change of movement makes it jump', () => {
  const rig = rigs.squirrel, out = new Float32Array(rig.n * 16), acts = new Set(), worst = {}; let p = rig.pose(), q = rig.pose();
  for (let seed = 1; seed < 14; seed++) {
    const hab = meadow({ trees: [[300, 508], [306, 514]] }), wild = createWildlife(hab, seeded(seed), secs); wild.step(0.02, still(225, 500), away, false);
    const s = wild.add('squirrel', hab.trees(300, 508, 1)[0], seed % 2 ? [300, 503] : undefined); let before, was;
    for (let k = 0, x = 225; k < 60 * 60; k++) {
      const v = k > 60 * 8 && x < 296 ? 5 : k > 60 * 45 ? 9 : 0; x += v / 60;
      wild.step(1 / 60, { x, y: 0, z: 500, a: 0, vx: v, vz: 0 }, away, false);
      if (!wild.groups.includes(s)) break;
      rig.matrices(poseSquirrel(rig, s, p, q), out);
      const now = ['head', 'hips', 'chest', 'tail3', 'tail6', 'footL', 'handR'].map(b => { // where each joint is in the world, as index.js places it
        let [X, Y, Z] = rig.at(b); [X, Z] = [X * Math.cos(s.yaw) - Z * Math.sin(s.yaw), X * Math.sin(s.yaw) + Z * Math.cos(s.yaw)];
        const up = s.tilt + s.lean; [X, Y] = [X * Math.cos(up) - Y * Math.sin(up), X * Math.sin(up) + Y * Math.cos(up)];
        return [s.at[0] + X * Math.cos(s.a) - Z * Math.sin(s.a), s.at[1] + Y, s.at[2] + X * Math.sin(s.a) + Z * Math.cos(s.a)];
      });
      if (before) for (const [i, a] of now.entries()) { const m = Math.hypot(...a.map((c, j) => c - before[i][j])) * 60, name = `${was} > ${s.act}, ${['head', 'hips', 'chest', 'tail3', 'tail6', 'footL', 'handR'][i]}`; if (m > (worst[name] || 0)) worst[name] = m; }
      acts.add(`${was} > ${s.act}`); before = now; was = s.act;
    }
  }
  // it leaps onto the trunk at 6 m/s while it rises and draws its legs in, about 14 m/s for the head. A change of model or pose from one picture to the next would be 5 to 20 times that
  const jumps = Object.entries(worst).filter(([name, m]) => m > (/foot|hand/.test(name) ? 26 : 15)).map(([name, m]) => `${name}: ${m.toFixed(0)} m/s`);
  assert.ok(acts.size > 12, [...acts].join('; ')); assert.deepEqual(jumps, []);
});
