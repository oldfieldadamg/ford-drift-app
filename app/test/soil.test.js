// Soft ground: how deep tyres sink, what a spinning wheel digs, what ruts cost, and that hard ground and v4.8's recordings know nothing of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSim } from '../src/physics/sim.js';
import { CELL, createEarthMap } from '../src/physics/earth-map.js';
import { SOILS, pressing, rutAt, sinks, tyreOf } from '../src/physics/soil.js';
import { createEarth } from '../src/render/earth.js';
import { joined } from '../src/render/hollows.js';
import { data } from './load.js';

const DT = 1 / 120, M = 10.17, TRUCK = 'f150_raptor_r', AT = 5e5;
/** A car on level dirt without end. road: on it, or beside it, where the ground is loose. */
function onEarth({ car = TRUCK, mph = 0, road = false, mode = 'ta', as48 = false, surf = 'dirt' } = {}) {
  const events = { rut: [], clod: [], mark: [] }, sim = createSim({ ...data, random: () => 0.5, as48, onEvent: (type, d) => { if (type === 'error') throw d.error; events[type]?.push(d); } });
  sim.start({ car, track: 'offroad', mode });
  const T = sim.track, c = sim.state;
  Object.assign(T, { feat: [], elev: { f: () => 1e4 }, surf, width: road ? 2e6 : 10, ww: 1e6, wh: 1e6 });
  Object.assign(c, { x: AT, y: AT, a: 0, z: null, vx: mph / 0.22, vy: 0, av: 0, cd: 0, t: 1e6, ro: null, wheels: null, soil: null, colliders: [], cones: [] });
  return { sim, c, events, deep: () => c.wheels.map(w => w.deep / M), mph: () => Math.hypot(c.vx, c.vy) * 0.22, drive(seconds, input, each = () => {}) { for (let k = 0; k < seconds / DT; k++) { sim.step(DT, input); each(c); } } };
}
const hold = c => { c.vx = c.vy = c.av = 0; c.x = c.y = AT; };

test('a truck sinks as deep as the measured soils say, and wet clay and sand cost more than loam', () => {
  const tyre = tyreOf({ bodyK: 2.7 }), load = 2700 * 9.81 / 4000, deep = Object.fromEntries(Object.entries(SOILS).map(([k, s]) => [k, sinks(s, load, tyre)]));
  assert.ok(deep.loam > 0.03 && deep.loam < 0.045 && deep.sand > 0.08 && deep.sand < 0.11 && deep.mud > 0.06 && deep.mud < 0.1, JSON.stringify(deep));
  const cost = k => pressing(SOILS[k], tyre, 0, deep[k]) / load;
  assert.ok(cost('loam') < 0.2 && cost('sand') > 0.2 && cost('mud') > 0.2);
  assert.equal(pressing(SOILS.sand, tyre, 0.1, 0.1), 0, 'an old rut costs nothing');
  assert.ok(sinks(SOILS.sand, load * 2, tyre) > deep.sand * 1.3, 'a heavier car sinks deeper');
});

test('a rolling truck leaves a rut that stays, and the ground beside it is untouched', () => {
  const { c, drive, deep, events } = onEarth({ mph: 20 });
  drive(2, { throttle: 0.2 });
  assert.ok(deep().every(d => d > 0.03 && d < 0.05), deep().map(d => d.toFixed(3)).join());
  const side = c.car.wid * 0.39, back = (c.x - AT) / 2;
  for (const s of [-1, 1]) assert.ok(rutAt(c, AT + back, AT + s * side) / M > 0.03, 'a rut under each side');
  assert.ok(rutAt(c, AT + back, AT) === 0, 'nothing in the middle');
  assert.ok(events.rut.some(d => d.keep) && !events.mark.length, 'ruts are drawn, not black tyre marks');
});

test('a truck that is put somewhere else ends its ruts: no strip from there to here', () => {
  const { c, events, drive } = onEarth({ mph: 20 });
  drive(0.5, { throttle: 0.3 });
  const before = events.rut.length;
  c.x += 100 * M; c.wheels = null;
  drive(0.5, { throttle: 0.3 });
  const at = {}, long = [];
  for (const d of events.rut) { if (d.end) { at[d.i] = null; continue; } if (at[d.i]) long.push(Math.hypot(d.x - at[d.i].x, d.y - at[d.i].y) / M); at[d.i] = d; }
  assert.ok(before && events.rut.length > before && Math.max(...long) < 3, `longest piece ${Math.max(...long).toFixed(1)} m`);
});

test('ruts slow a coasting truck down beside the road, on the road hardly', () => {
  const lost = road => { const r = onEarth({ mph: 30, road }); r.drive(2, {}); return 30 - r.mph(); }, field = lost(false), road = lost(true);
  assert.ok(field > road * 1.4 && road > 0, `${field.toFixed(1)} and ${road.toFixed(1)} mph in 2 s`);
});

test('a wheel that spins on the spot digs itself in and throws earth backwards, until the truck sits on its belly', () => {
  const { sim, c, drive, deep, events } = onEarth(), last = [];
  let fast;
  drive(1, {});
  const before = Math.max(...deep());
  assert.equal(events.clod.length, 0, 'standing still throws nothing');
  for (let s = 0; s < 8; s++) { drive(1, { throttle: 1 }, hold); last.push(Math.max(...deep())); if (s === 1) fast = events.clod.length; }
  assert.ok(last[0] > before + 0.01 && last[2] > last[0] + 0.03, `${before.toFixed(3)}: ` + last.map(d => d.toFixed(2)).join());
  assert.ok(last.at(-1) < tyreOf(sim.params).clear + 0.03, `no deeper than its belly: ${last.at(-1).toFixed(2)}`);
  assert.ok(events.clod.length > 200 && events.clod.every(d => d.vx < 0 && d.vh > 0 && d.land > 0), `${events.clod.length} lumps`);
  drive(8, { throttle: 1 }, hold);
  const quiet = events.clod.length;
  drive(2, { throttle: 1 }, hold);
  assert.ok(events.clod.length - quiet < fast / 10, 'hardly anything loose is left to throw');
});

test('it takes gas to climb out of the hole, and a truck gets out', () => {
  const r = onEarth();
  r.drive(3, { throttle: 1 }, hold);
  const hole = r.c.x;
  r.drive(1, {});
  assert.ok(Math.abs(r.c.x - hole) / M < 0.1 && r.mph() < 0.3, 'without gas it stays in it');
  r.drive(2, { throttle: 1 });
  assert.ok((r.c.x - hole) / M > 2, `${((r.c.x - hole) / M).toFixed(1)} m`);
});

test('no soft ground on tarmac and in the recordings of v4.8', () => {
  for (const o of [{ surf: null }, { as48: true }]) {
    const { c, drive, events } = onEarth({ mph: 20, ...o });
    drive(1, { throttle: 1 });
    assert.ok(!c.soil && !events.rut.length && !events.clod.length);
  }
});

test('the same drive digs the same ruts, and a long one does not fill the memory', () => {
  const run = () => { const r = onEarth({ mph: 40 }); r.drive(3, { throttle: 1, steer: 0.4 }); return [r.c.x, r.c.y, r.events.clod.length, r.events.rut.length]; };
  assert.deepEqual(run(), run());
  const { c, drive } = onEarth({ mph: 60 });
  drive(1, {}, s => { s.x += 100; });
  assert.ok(c.soil.map.kept <= 5000);
});

test('the picture: ruts begin at nothing, the piece at the wheel grows, the oldest go first, and a new run starts clean', () => {
  const earth = createEarth(undefined), [ruts, lumps] = earth.meshes, at = (x, more) => ({ i: 0, x, y: 0, tx: 1, ty: 0, ax: 0, ay: 2, z0: 0, z1: 0, deep: 1, ridge: 0.4, long: x, tint: [0.5, 0.4, 0.3], print: 1, ...more }), drawn = () => { earth.update(0); return ruts.geometry.drawRange.count / 6; };
  earth.rut(at(0, { keep: true }));
  assert.equal(drawn(), 0);
  earth.rut(at(3)); earth.rut(at(5));
  assert.equal(drawn(), 1);
  assert.equal(ruts.geometry.attributes.rut.getZ(0), 0, 'no depth where it begins');
  earth.rut(at(8, { keep: true })); earth.rut(at(9));
  assert.equal(drawn(), 2);
  earth.rut({ i: 0, end: true });
  assert.equal(drawn(), 1);
  for (let k = 0; k < 6000; k++) earth.rut(at(k * 4, { keep: true }));
  assert.equal(drawn(), 5000);
  for (let k = 0; k < 3000; k++) earth.clod({ x: k, y: 0, h: 0, vx: 0, vy: 0, vh: 1, t: 0, land: 1, size: 1, turn: 0, tint: [0, 0, 0] });
  assert.equal(lumps.geometry.instanceCount, 2400);
  earth.clear();
  assert.deepEqual([drawn(), lumps.geometry.instanceCount], [0, 0]);
});

/** A loose bank of earth across the way, 2.4 m wide, high in metres. */
function mound(c, x0, high) {
  const m = c.soil.map;
  for (let y = c.y - 20; y < c.y + 20; y += CELL) for (let x = x0 - 12; x < x0 + 12; x += CELL) m.h[m.place(x, y)] = high * M * Math.cos((x - x0) / 24 * Math.PI) ** 2;
  m.blocks.fill(1);
}
const mapWith = f => { const m = createEarthMap(), k = CELL / 2; m.follow(0, 0); for (let y = -20; y < 20; y += CELL) for (let x = -20; x < 20; x += CELL) { m.h[m.place(x + k, y + k)] = f(x + k, y + k); m.blocks.fill(1); } return m; };

test('ground that a car leaves behind is kept, and is there again when it comes back', () => {
  const m = mapWith((x, y) => (Math.hypot(x, y) < 5 ? -2 : Math.hypot(x, y) < 8 ? 0.5 : 0)), look = () => [0, 3, 6, 7.5, 12].map(x => m.read(x, 1).toFixed(3)).join();
  const was = look();
  assert.equal(was, '-2.000,-2.000,0.500,0.500,0.000');
  m.follow(2000, -900);
  assert.equal(look(), was, 'read from far away');
  assert.equal(m.read(2000, -900), 0, 'and nothing of it here');
  m.follow(3, 3);
  assert.equal(look(), was);
});

test('steep walls slide down, and no earth appears or vanishes', () => {
  const m = mapWith((x, y) => (Math.hypot(x, y) < 5 ? -3 : 0)), sum = () => m.h.reduce((a, b) => a + b, 0), before = sum();
  for (let k = 0; k < 400; k++) m.slide(0, 0, 14, 0.6, 1);
  let steep = 0;
  for (let x = -12; x < 12; x += CELL) steep = Math.max(steep, Math.abs(m.read(x + CELL, 0.2) - m.read(x, 0.2)) / CELL);
  assert.ok(steep < 0.65, `rise over run ${steep.toFixed(2)}`);
  assert.ok(Math.abs(sum() - before) < Math.abs(before) * 0.001);
});

test('wheels feel heaps: a truck rises over a loose mound and presses it flatter', () => {
  const { sim, c, drive } = onEarth({ mph: 8 });
  drive(0.1, {});
  const x0 = c.x + 60;
  mound(c, x0, 0.15);
  let up = 0;
  for (let k = 0; k < 120 && c.x < x0 + 60; k++) { drive(1 / 60, { throttle: 0.3 }); up = Math.max(up, ...c.wheels.map(w => -w.deep / M)); }
  assert.ok(up > 0.05 && up < 0.15, `a wheel rose ${up.toFixed(3)} m`);
  assert.ok(-rutAt(c, x0, c.y + c.car.wid * 0.39) < 0.13 * M && -rutAt(c, x0, c.y) > 0.14 * M, 'pressed under the wheels, not between them');
});

test('low range feels the same ground: the truck climbs over a mound and digs in too', () => {
  const { sim, c, drive } = onEarth({ car: 'ford_bronco_4dr_2022' });
  drive(0.3, {});
  sim.range();
  drive(0.3, {});
  assert.ok(c.crawl, 'it is in low range');
  const x0 = c.x + 45;
  mound(c, x0, 0.25);
  const level = c.crawl.z;
  let up = 0;
  for (let k = 0; k < 900 && c.x < x0 + 45; k++) { drive(DT, { throttle: 0.5 }); up = Math.max(up, c.crawl.z - level); }
  assert.ok(c.x > x0, `it got to ${((c.x - x0) / M).toFixed(1)} m`);
  assert.ok(up > 0.08 && up < 0.25, `${up.toFixed(3)} m up`);
});

test('tracks from the Track Builder: dirt is soft, also when it is level, and asphalt is not', () => {
  const { tracks } = JSON.parse(readFileSync(new URL('./live/tracks.json', import.meta.url), 'utf8')), { spec } = tracks.owncircuit;
  for (const surf of ['dirt', 'asphalt']) {
    const sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
    assert.equal(sim.tracks.put('own', { ...spec, opts: { ...spec.opts, surf, jumps: 'none' }, hm: null, jmp: [] }), undefined);
    sim.start({ car: TRUCK, track: 'own', mode: 'ta' });
    const c = sim.state;
    c.cd = 0;
    assert.ok(!sim.track.elev && !sim.track.feat?.length, 'level, without jumps');
    for (let k = 0; k < 240; k++) sim.step(DT, { throttle: 1 });
    assert.equal(!!c.soil?.map.changes().length, surf === 'dirt', surf);
  }
});

test('changed rectangles that overlap are sent to the graphics card as one', () => {
  assert.deepEqual(joined([[0, 0, 4, 4], [10, 10, 12, 12], [3, 3, 11, 11], [40, 0, 41, 1]]), [[0, 0, 12, 12], [40, 0, 41, 1]]);
});
