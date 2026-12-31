// The other cars: small copies of the models, where a ghost and a rival are drawn, saved ghosts, and the race types of a track.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { cardFor, modesFor, TRACKS } from '../src/core/choose.js';
import { listedFor, trackAfter } from '../src/core/sides.js';
import { openGhosts } from '../src/core/ghosts.js';
import { readPart } from '../src/core/model.js';
import { ghostPose } from '../src/modes/ghost.js';
import { createSim } from '../src/physics/sim.js';
import { blendPose, firstPose, nextPose, rivalPose } from '../src/render/pose.js';
import { incline, readouts } from '../src/ui/readouts.js';
import { framing } from '../src/ui/minimap.js';
import { data, seeded } from './load.js';
import { toTheLine } from './strip-driver.js';

const folder = new URL('../data/models-small/', import.meta.url), ids = Object.keys(data.models);
const start = (track, mode, save, car = 'mustang') => { const sim = createSim({ ...data, save, random: seeded(1), onEvent: (t, d) => { if (t === 'error') throw d.error; } }); sim.start({ car, track, mode }); return sim; };

test('every car has a small copy of the same size as the car', () => {
  for (const id of ids) {
    const meta = JSON.parse(fs.readFileSync(new URL(`${id}.json`, folder))), bin = gunzipSync(fs.readFileSync(new URL(`${id}.bin`, folder)));
    const parts = Object.fromEntries(meta.parts.map(p => [p.name, readPart(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length), p)]));
    assert.ok(parts.body && parts.wheel0 && parts.far, id);
    const near = meta.parts.filter(p => p.name !== 'far').reduce((n, p) => n + parts[p.name].idx.length / 3, 0), far = parts.far.idx.length / 3;
    assert.ok(near < 15000 && near > 1500 && far < 3500 && far > 800, `${id}: ${near} and ${far} triangles`);
    for (const p of Object.values(parts)) assert.ok(p.idx.every(i => i < p.mat.length), `${id} ${p.name}`);
    let long = 0;
    for (let i = 0; i < parts.far.pos.length; i += 3) long = Math.max(long, Math.abs(parts.far.pos[i] * parts.far.sc));
    assert.ok(Math.abs(long * 2 / data.models[id].dims.len - 1) < 0.12, `${id}: ${(long * 2).toFixed(1)} long, the car ${data.models[id].dims.len}`);
  }
});

test('a ghost drives between its points, tenth by tenth, and is gone after its finish', () => {
  const ghost = { t: 0.2, d: [0, 0, 3100, 0, 10, 20, -3100, 50, 20, 40, -3000, 100] }, at = more => ghostPose({ ghost, cd: 0, t: 0.05, ...more });
  const p = at({});
  assert.deepEqual([p.x, p.y, p.z], [5, 10, 2.5]);
  assert.ok(Math.abs(p.a - Math.PI) < 0.01, `${p.a}`); // the short way round
  assert.equal(at({ t: 9, cd: 2 }).x, 0);
  assert.equal(at({ t: 0.3 }), null);
  assert.equal(at({ lap: { on: false, t: 0 } }), null);
  assert.equal(at({ lap: { on: true, t: 0.1 } }).x, 10);
  assert.equal(ghostPose({ ghost: null }), null);
});

test('only the fastest ghost is kept, and ghosts from before 7.2 are not used', () => {
  const kept = { 'frd_g|a|b': '{"t":50,"d":[1]}', 'frd_next_g53|a|b': '{"t":40,"d":[1]}', 'frd_next_g72|bad': '{' }, writes = [];
  const storage = Object.assign(Object.create({ getItem: k => (Object.hasOwn(kept, k) ? kept[k] : null), setItem: (k, v) => { writes.push(k); kept[k] = v; }, removeItem: k => delete kept[k] }), {});
  const g = openGhosts(storage);
  assert.equal(g.load('a|b'), null);
  assert.equal(g.load('bad'), null);
  g.store('a|b', { t: 55, d: [2] });
  g.store('a|b', { t: 60, d: [2] });
  assert.equal(g.load('a|b').t, 55);
  g.store('a|b', { t: 45, d: [2] });
  assert.equal(g.load('a|b').t, 45);
  assert.deepEqual(writes, ['frd_next_g72|a|b', 'frd_next_g72|a|b']);
  assert.doesNotThrow(() => openGhosts({ getItem() { throw new Error(); }, setItem() { throw new Error(); } }).store('x', { t: 1, d: [] }));
});

test('ghosts on dirt from before 6.2 are not used, those on asphalt are', () => {
  const kept = { 'frd_next_g72|a|spa': '{"t":50,"d":[1]}', 'frd_next_g72|a|offroad': '{"t":50,"d":[1]}' };
  const g = openGhosts({ getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; }, removeItem: k => delete kept[k] }, key => key.endsWith('offroad'));
  assert.deepEqual([g.load('a|spa').t, g.load('a|offroad')], [50, null]);
  g.store('a|offroad', { t: 60, d: [2] });
  assert.equal(g.load('a|offroad').t, 60);
});

test('clearing the ghosts leaves v4.8\'s alone', () => {
  const kept = { 'frd_g|a|b': '{"t":50,"d":[1]}', 'frd_next_g|a|b': '{"t":45,"d":[2]}', 'frd_next_g53|a|b': '{"t":60,"d":[2]}', 'frd_next_g72|a|b': '{"t":60,"d":[2]}', other: '1' };
  const storage = new Proxy(kept, { get: (t, k) => ({ getItem: n => t[n] ?? null, setItem: (n, v) => { t[n] = v; }, removeItem: n => delete t[n] })[k] ?? t[k] });
  openGhosts(storage).clear();
  assert.deepEqual(Object.keys(kept), ['frd_g|a|b', 'other']);
});

test('a rival stands on the road, and its heading never jumps by a turn', () => {
  const sim = start('haruna', 'race', { gm: { bots: 3 } });
  sim.step(1 / 60, {});
  const b = sim.state.bots[0], pose = rivalPose(b, sim.state, sim.track);
  assert.ok(Math.abs(pose.z - sim.state.z) < 60, `${pose.z} next to ${sim.state.z}`);
  const next = rivalPose({ ...b, a: b.a + Math.PI * 2 + 0.01 }, sim.state, sim.track, pose);
  assert.ok(Math.abs(next.a - pose.a - 0.01) < 1e-9);
});

test('the others are drawn between the last two steps, like the player, at any frame rate', () => {
  for (const [track, mode, save] of [['drag', 'drag', { gm: { mode: 'drag', dOpp: 'same' } }], ['suzuka', 'race', {}]]) {
    const sim = start(track, mode, save), c = sim.state, o = c.dg?.opp || c.bots[0], pose = firstPose(o, c, sim.track);
    let was, now = o.x, fast = 0;
    for (let k = 0; k < 120 * 20 && fast < 0.5; k++) { sim.step(1 / 120, c.dg && toTheLine(c) || {}); nextPose(pose, o, c, sim.track); [was, now] = [now, o.x]; fast = Math.abs(now - was); }
    assert.ok(fast >= 0.5, `${track}: it drives`);
    for (const share of [0, 0.25, 0.5, 1]) assert.ok(Math.abs(blendPose(pose.before, pose.after, share).x - (was + (now - was) * share)) < 1e-6, `${track}, ${share} of the way`);
  }
});

test('the car in the other lane squats on its springs, and nothing about it jumps', () => {
  const sim = start('drag', 'drag', { gm: { mode: 'drag', dOpp: 'same' } }, 'ford_shelby_gt500_2020'), c = sim.state, o = c.dg.opp, pose = firstPose(o, c, sim.track);
  let most = 0, step = 0;
  for (let k = 0; k < 120 * 40 && o.fin == null; k++) { sim.step(1 / 120, toTheLine(c) || {}); nextPose(pose, o, c, sim.track); most = Math.max(most, pose.after.pitch); step = Math.max(step, Math.abs(pose.after.pitch - pose.before.pitch)); }
  assert.ok(o.fin && most > 0.01 && most < 0.04 && step < 0.0015, `${most} rad, at most ${step} in a step`);
});

test('race types per track, and the next track with the same one', () => {
  assert.deepEqual([modesFor('drag'), modesFor('skid'), modesFor('offroad')[0]], [['drag'], ['drift', 'ta'], 'ta']);
  assert.ok(modesFor('depot').includes('tandem') && !modesFor('spa').includes('tandem'));
  assert.equal(trackAfter({ track: 'drag', mode: 'drag' }), undefined);
  for (const mode of ['drift', 'race', 'tandem']) {
    const all = Object.keys(TRACKS).filter(t => cardFor(t) === t && modesFor(t).includes(mode) && listedFor(t, mode === 'race' ? 'race' : 'drift', 'on')), seen = new Set(); // a dirt track comes after a dirt track, see sides.test.js
    for (let t = all[0]; !seen.has(t); t = trackAfter({ track: t, mode })) { seen.add(t); assert.ok(all.includes(t)); }
    assert.equal(seen.size, all.length);
  }
});

test('start lights: staged, ambers, green, and red for leaving early', () => {
  const run = drive => {
    const sim = start('drag', 'drag'), seen = [];
    for (let i = 0; i < 600; i++) {
      sim.step(1 / 60, drive(sim));
      const { tree } = readouts(sim.state, sim.track);
      if (tree) for (const [name, on] of Object.entries(tree.lights)) if (on[0] && !seen.includes(name)) seen.push(name);
    }
    return seen;
  };
  const waits = run(sim => toTheLine(sim.state) || { throttle: 1, brake: sim.state.dg.clk < sim.state.dg.green ? 1 : 0 }), early = run(() => ({ throttle: 1 }));
  assert.equal(waits.at(-1), 'green');
  assert.ok(waits.includes('pre') && waits.includes('staged') && !waits.includes('red'), waits.join());
  assert.ok(early.includes('red') && !early.includes('green'), early.join());
});

test('tandem and slope readouts', () => {
  const lead = start('depot', 'drift', { opts: { v39Tandem: true }, gm: { tandem: 1 } });
  Object.assign(lead.state, { v39: { on: true, tan: 12, gap: 180, b: { state: 'go' } } });
  assert.match(readouts(lead.state, lead.track).tandem.detail, /18 m behind · 12\.0 s/);
  Object.assign(lead.state.v39, { gap: -30, air: 9, on: false, b: { state: 'go', chases: true } });
  assert.deepEqual(readouts(lead.state, lead.track).tandem, { on: false, title: 'YOU LEAD', detail: 'Door to door · 12.0 s' });
  const dirt = start('offroad', 'ta', undefined, 'f150_raptor_r');
  assert.match(incline(dirt.state, dirt.track).detail, /^ROLL \d+°/);
  assert.equal(incline(start('depot', 'ta').state, start('depot', 'ta').track), null);
});

test('the minimap shows more the faster the car goes, and most of it lies where the car is going', () => {
  const still = framing({ vx: 0, vy: 0 }, 0), slow = framing({ vx: 90, vy: 0 }, 0), fast = framing({ vx: 400, vy: 0 }, 0), max = framing({ vx: 5000, vy: 0 }, 0);
  assert.ok(still.ahead < slow.ahead && slow.ahead < fast.ahead && fast.ahead < max.ahead && max.ahead === 2800);
  assert.ok(still.at[0] === 0.5 && still.at[1] < slow.at[1] && slow.at[1] < fast.at[1] && fast.at[1] < 0.75, 'the car moves down, away from the road ahead');
  const right = framing({ vx: 0, vy: 400 }, 0), back = framing({ vx: -400, vy: 0 }, 0); // up is +x, so +y lies to the right
  assert.ok(right.at[0] < 0.4 && back.at[1] < 0.5, `${right.at} ${back.at}`);
});
