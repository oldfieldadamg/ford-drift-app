// Off-road accessories: weight where it sits, bumpers that touch where they are drawn, a winch as strong and slow as its maker says, and a shop that knows what is bolted to what.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { createCamping } from '../src/camping.js';
import { angles, equipped } from '../src/physics/accessories.js';
import { find } from '../src/physics/catalog.js';
import { CRAWLERS, createCrawler } from '../src/physics/crawler.js';
import { kitOf, openShelves } from '../src/physics/parts.js';
import { createSim } from '../src/physics/sim.js';
import { backBumper, frontBumper, MOUNTS } from '../src/physics/truck-mounts.js';
import { createRope, fairlead, layer, windsIn } from '../src/physics/winch.js';
import { shapeOf, UNIT } from '../src/render/accessories/index.js';
import { data } from './load.js';

openShelves(find);
const M = 10.168, [BRONCO, RAPTOR] = Object.keys(CRAWLERS), LB = 4.44822, ALL = ['winchbar', 'winch', 'rearbar', 'sliders', 'skids', 'snorkel', 'rack', 'lightbar', 'tent', 'boards', 'pods', 'awning', 'boxes', 'cans', 'jack', 'shovel', 'flag'];
const make = (car, parts = [], want = {}) => {
  const sim = createSim({ ...data, anyPart: false, random: () => 0.5, save: { credits: 1e6, shop: 1, parts: { [car]: Object.fromEntries(parts.map(p => [p, 1])) } }, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.choose({ car, track: 'park', mode: 'ta', ...want });
  return sim;
};
const kit = (car, parts) => { const sim = make(car, parts); return kitOf(sim, sim.garage.raw); };
const truck = (id, parts) => equipped(CRAWLERS[id], id, kit(id, parts));

test('approach and departure are worked out as Ford measures them', () => {
  for (const [id, approach, departure] of [[BRONCO, 43.2, 37], [RAPTOR, 33.1, 24.9]]) {
    const [a, , d] = angles(CRAWLERS[id], M);
    assert.ok(Math.abs(a - approach) < 2.5 && Math.abs(d - departure) < 2.5, `${id}: ${a.toFixed(1)} for ${approach}, ${d.toFixed(1)} for ${departure}`);
  }
});

test('weight sits where the part is: the truck stands on its wheels accordingly', () => {
  for (const id of [BRONCO, RAPTOR]) {
    assert.equal(truck(id, []), CRAWLERS[id], 'without parts nothing changes');
    const bare = CRAWLERS[id], full = truck(id, ALL), low = truck(id, ['skids']), high = truck(id, ['rack', 'tent']), nose = truck(id, ['winchbar', 'winch']);
    assert.ok(low.cg < bare.cg && high.cg > bare.cg + 0.02 && nose.front > bare.front + 0.01, `${id} ${low.cg} ${high.cg} ${nose.front}`);
    const s = createCrawler(full, M, () => 0);
    s.place(0, 0, 0);
    for (let i = 0; i < 1500; i++) s.step(1 / 960, 0, 1, 0);
    const loads = s.hubs.map(h => h.load / 9.81), all = loads.reduce((a, b) => a + b);
    assert.ok(Math.abs(all / full.mass - 1) < 0.02 && Math.abs((loads[0] + loads[1]) / all - full.front) < 0.01, `${id} ${all.toFixed(0)} kg`);
    const more = find({ id }), kg = ALL.reduce((n, p) => n + more[p].kg, 0);
    assert.ok(Math.abs(full.mass - bare.mass - kg) < 0.01);
  }
});

test('what is drawn is what touches: bumpers and sliders', () => {
  for (const id of [BRONCO, RAPTOR]) {
    const m = MOUNTS[id], t = truck(id, ALL), points = k => { const { positions: p } = shapeOf(id, [k]); return Array.from({ length: p.length / 3 }, (_, i) => p.slice(i * 3, i * 3 + 3)); };
    const lowest = (list, near) => Math.min(...list.filter(p => Math.abs(p[2]) < near).map(p => p[1])) / 1000;
    const front = points('front'), back = points('back');
    assert.ok(Math.abs(Math.min(...front.filter(p => p[0] > frontBumper(m).chin - 5 && Math.abs(Math.abs(p[2]) - m.front.bay) < 1).map(p => p[1])) / 1000 - t.bumpers.front[1]) < 0.01, id);
    assert.ok(lowest(back.filter(p => p[0] < backBumper(m).chin + 5), 330) - t.bumpers.back[1] > -0.12, id); // the hitch hangs lower
    const slid = points('sliders'), out = Math.max(...slid.map(p => p[2])) / 1000;
    assert.ok(Math.abs(out - t.rails[1]) < 0.04 && Math.abs(Math.min(...slid.map(p => p[1])) / 1000 - t.rails[2]) < 0.06, `${id} ${out} ${t.rails}`);
    // Nothing in the way of the front wheels, straight or turned to the full
    const { wheels, lock, tyre } = CRAWLERS[id], r = wheels.radius / M * 1000 + 8, x0 = wheels.front / M * 1000, z0 = wheels.side / M * 1000, half = tyre.width * 500, y0 = r - 8;
    for (const k of ['front', 'winch', 'skids', 'sliders', 'snorkel']) for (const a of [0, lock, -lock]) {
      const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), hit = points(k).filter(([x, y, z]) => { const dx = x - x0, dz = Math.abs(z) - z0; return Math.abs(dz * c - dx * s) < half && Math.hypot(dx * c + dz * s, y - y0) < r; });
      assert.equal(hit.length, 0, `${id}: ${k} touches the tyre at ${a} degrees, at ${hit[0]?.map(Math.round)}`);
    }
  }
});

test('the winch pulls as strongly and as slowly as WARN says', () => {
  assert.equal(layer(0), 1);
  assert.ok(Math.abs(layer(30) - 1.63) < 0.05, `four layers: ${layer(30)}`);
  assert.ok(Math.abs(windsIn(0, 0) - 0.2235) < 0.001 && Math.abs(windsIn(10000 * LB, 0) - 0.02845) < 0.0001 && windsIn(10100 * LB, 0) === 0);
  const s = createCrawler(truck(BRONCO, ['winchbar', 'winch']), M, x => 0.5 * x);
  s.grip = 0.05; // a 50% grade on ice: all of it hangs on the rope
  s.place(0, 0, 0);
  s.rope = createRope({ x: 22, y: 0, z: 11.6, what: 'tree', r: 0.2 }, fairlead(s));
  const run = n => { for (let i = 0; i < n * 960; i++) s.step(1 / 960, 0, 0, 0); };
  run(4);
  const x = s.x, long = s.rope.long, load = s.rope.load, grade = s.truck.mass * 9.81 * 0.5 / Math.hypot(1, 0.5);
  run(6);
  const speed = (s.x - x) * Math.hypot(1, 0.5) / 6;
  assert.ok(load > grade * 0.7 && load < grade * 1.15, `${(load / LB).toFixed(0)} lb for a grade that pulls with ${(grade / LB).toFixed(0)} lb`);
  assert.ok(Math.abs(speed / windsIn(load, 30.5 - long) - 1) < 0.1 && speed > 0.05 && speed < 0.15, `${speed.toFixed(3)} m/s`);
});

test('in the game: hook on in low range, pull, and let go', () => {
  const sim = make(BRONCO, ['winchbar', 'winch']), step = (n, input) => { for (let i = 0; i < n * 60; i++) sim.step(1 / 60, input); };
  sim.start({ car: BRONCO, track: 'park', mode: 'ta' });
  sim.state.cd = 0;
  step(0.5);
  assert.ok(sim.hasWinch);
  if (!sim.state.crawl) { sim.winch(); assert.equal(sim.state.rope, undefined, 'not in high range'); sim.range(); step(0.3); }
  sim.winch();
  const { rope } = sim.state, far = rope.long;
  assert.ok(rope && far > 3 && far < 31, `${rope.at.what}, ${far} m`);
  step(8);
  assert.ok(rope.long < far - 0.7 && sim.state.rope === rope, `${far} to ${rope.long}`);
  sim.winch();
  assert.equal(sim.state.rope, null);
  assert.equal(sim.state.crawl.rope, null);
  sim.winch();
  step(200);
  assert.equal(sim.state.rope, null, 'it stops by itself at the end');
  assert.ok(!make(BRONCO).hasWinch);
});

test('the shop knows what is bolted to what', () => {
  const sim = make(BRONCO, []), g = sim.garage, part = id => g.parts().find(p => p.id === id);
  assert.ok(part('winch').lacks && !g.buy('winch'), 'no winch without its bumper');
  g.buy('bumper'); g.buy('winchbar'); g.buy('winch');
  assert.ok(part('winch').on && part('winchbar').on && !part('bumper').on, 'the bumper of the truck cannot be both off and replaced');
  g.fit('winchbar', false);
  assert.ok(!part('winch').on && part('winch').have, 'the winch comes off with its bumper and stays the player’s');
  g.fit('winch', true);
  assert.ok(part('winchbar').on);
  const flat = g.stands(g.with('tent', false)), tall = g.stands(g.with('tent'));
  assert.ok(tall.cg > flat.cg && tall.lean < flat.lean && tall.approach === flat.approach);
  assert.deepEqual(sim.car.extras, ['front', 'winch']);
});

/** The body of a truck as triangles in mm, without its parts for the inside. */
function bodyOf(id) {
  const folder = new URL('../data/models/', import.meta.url), meta = JSON.parse(readFileSync(new URL(`${id}.json`, folder))), file = readFileSync(new URL(`${id}.bin`, folder)), raw = file[0] === 0x1f ? gunzipSync(file) : file, buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
  const part = meta.parts.find(p => p.name === 'body'), pos = new Int16Array(buffer, part.pos, part.v * 3), index = new Uint32Array(buffer, part.idx, part.t * 3), at = k => [0, 1, 2].map(j => (pos[k * 3 + j] * part.sc + part.c[j]) / UNIT);
  return Array.from({ length: part.t }, (_, t) => [0, 1, 2].map(n => at(index[t * 3 + n])));
}
/** Where a line across the truck at x, y goes through its body, on this side. */
function through(body, side, x, y) {
  const all = [];
  for (const [a, b, c] of body) {
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(d) < 1e-9) continue;
    const p = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, q = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
    if (p >= 0 && q >= 0 && p + q <= 1) all.push(side * (p * a[2] + q * b[2] + (1 - p - q) * c[2]));
  }
  return all;
}
test('a snorkel lies against the body all the way up, on the side of the air box', () => {
  for (const id of [BRONCO, RAPTOR]) {
    const { side, duct } = MOUNTS[id].intake, body = bodyOf(id);
    const near = duct.map(([x, y, z, wide, deep]) => [0, 0.5].flatMap(k => through(body, side, x - wide * k, y)).some(v => z - deep - v < 25 && z + deep - v > 15));
    assert.ok(near.filter(Boolean).length >= 6 && near[1] && near[2] && near[6] && near[7], `${id}: ${near}`); // between wing and pillar, and beside the roof, there is only air
    assert.ok(Math.sign(shapeOf(id, ['snorkel']).positions[2]) === side);
  }
});

test('every part is a sound shape, not too heavy to draw, and none is inside another', () => {
  for (const id of [BRONCO, RAPTOR]) {
    const shelf = find({ id }), names = [...ALL, ...(shelf.ladder ? ['ladder'] : [])].map(k => shelf[k].acc), size = {};
    let all = 0;
    for (const k of names) {
      const { positions: p, normals: n, index } = shapeOf(id, ['rack', 'tent', 'boxes', k], 0, one => one === k);
      assert.ok(p.length && [...p, ...n].every(Number.isFinite), `${id} ${k}`);
      all += index.length / 3;
      size[k] = [0, 1, 2].map(j => p.filter((_, i) => i % 3 === j)).map(l => [l.reduce((a, b) => Math.min(a, b)), l.reduce((a, b) => Math.max(a, b))]);
    }
    assert.ok(all < 56000, `${id}: ${all} triangles`);
    const clear = (a, b) => assert.ok([0, 1, 2].some(j => size[a][j][1] <= size[b][j][0] + 4 || size[b][j][1] <= size[a][j][0] + 4), `${id}: ${a} is inside ${b} ${JSON.stringify([size[a], size[b]])}`);
    for (const [a, b] of [['tent', 'boxes'], ['tent', 'awning'], ['tent', 'boards'], ['tent', 'cans'], ['awning', 'boxes'], ['awning', 'boards'], ['awning', 'shovel'], ['shovel', 'cans'], ['shovel', 'boards'], ['cans', 'boards'], ['jack', 'tent'], ['jack', 'cans'], ['flag', 'bar'], ['snorkel', 'boxes']]) clear(a, b);
  }
  const g = make(BRONCO).garage; const on = id => g.parts().find(p => p.id === id).on;
  for (const id of ['rack', 'cans']) g.buy(id);
  assert.ok(on('rack') && on('cans'));
  g.buy('ladder');
  assert.ok(on('ladder') && !on('cans'), 'both belong beside the back window');
});

test('camp: only with something to unfold and standing still; its poles and ladder reach the ground', () => {
  for (const id of [BRONCO, RAPTOR]) {
    const low = k => { const { positions: p } = shapeOf(id, ['rack', 'tent', 'awning'], 1, one => one === k); return p.reduce((a, v, i) => (i % 3 === 1 ? Math.min(a, v) : a), 1e9); };
    for (const k of ['tent', 'awning']) assert.ok(Math.abs(low(k)) < 40, `${id} ${k} ${low(k)}`);
  }
  const ready = (car, parts) => { const sim = make(car, parts); sim.start({ car, track: 'park', mode: 'ta' }); return sim; };
  assert.ok(!ready(BRONCO, ['rack']).hasCamp && ready(RAPTOR, ['rack', 'awning']).hasCamp && ready(BRONCO, ['rack', 'tent']).hasCamp);
  const seen = [], sim = { hasCamp: true, state: { vx: 100, vy: 0 } }, camp = createCamping({ sim, stage: { unfold: a => seen.push(a) }, hud: { note: () => seen.push('stop first') } });
  camp.toggle();
  assert.deepEqual([camp.on, seen.pop()], [false, 'stop first']);
  sim.state.vx = 0; camp.toggle(); camp.frame(0.5);
  assert.ok(camp.open > 0.1 && camp.open < 0.3, 'it unfolds, it does not jump');
  for (let i = 0; i < 40; i++) camp.frame(0.1);
  assert.equal(camp.open, 1);
  sim.state.vx = 60; camp.frame(0.1);
  assert.ok(!camp.on && camp.open < 1, 'driving off packs it up');
  for (let i = 0; i < 20; i++) camp.frame(0.1);
  assert.deepEqual([camp.open, seen.at(-1)], [0, 0]);
});
