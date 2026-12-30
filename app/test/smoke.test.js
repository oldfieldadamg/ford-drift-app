// Smoke of sliding tyres: how much, where it leaves the tyre, how it moves and where it is drawn. docs/smoke.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { SMOKE, powered, puff, rubbed, smokeAt, smokeOf, smokeSize } from '../src/physics/smoke.js';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { CAR, WR } from '../src/physics/car-data.js';
import { mulberry } from '../src/physics/util.js';
import { billows, createSmoke } from '../src/render/smoke.js';

const MPS = 1 / (0.22 * 0.44704); // 1 m/s in game units
const world = sky => ({ env: { random: mulberry(5) }, P: {}, save: { wx: { sky } } });
const TYRE = { wide: 0.305, tall: 0.691, air: 207000 }; // 305/30R20 at 30 psi
/** One car that slides like this for so many seconds: its puffs. slide: m/s of the rear treads, forwards and to the right. */
function drive(slide, seconds = 1, { sky = 'clear', load = [5500, 5500], tyre = TYRE, ...car } = {}) {
  const sim = world(sky), parts = [], own = {}, c = { x: 0, y: 0, a: 0, vx: 0, vy: 0, av: 0, ...car }, dt = 1 / 120, s = slide.map(v => v * MPS), wheels = load.map(N => ({ over: s, roll: 20, load: N, tyre }));
  for (let t = 0; t < seconds; t += dt) {
    c.x += c.vx * dt; c.y += c.vy * dt;
    smokeOf(sim, parts, own, c, powered(own, [undefined, undefined, ...wheels.map(w => ({ ...w }))], { m: 1500, v: 0, engine: 1e6, gas: 1 }, dt), dt);
    for (const p of parts) smokeAt(p, p.l + dt);
  }
  return parts;
}
const dense = parts => parts.reduce((all, p) => all + p.a, 0);

test('smoke begins where rubber slides fast enough, and more sliding makes more of it', () => {
  assert.equal(drive([-3, 0], 5).length, 0);
  const some = [12, 15, 19].map(v => dense(drive([-v, 0])));
  assert.ok(some[0] > 0 && some[0] < some[1] && some[1] < some[2], some.join(', '));
  assert.ok(dense(drive([-14, 0], 1, { sky: 'rain' })) < 0.6 * dense(drive([-14, 0])), 'a wet road cools the rubber');
  assert.ok(drive([-20, 0], 12).length <= SMOKE.most);
});

test('it leaves the tyre behind the patch that touches the road, close to the road', () => {
  const sim = world('clear'), parts = [];
  // the rear wheel spins: its tread runs backwards over the road
  for (let i = 0; i < 200; i++) parts.push(puff(sim.env.random, [0, 0], [-10 * MPS, 0], [15 * MPS, 0], 1, { h: 0, sx: 0, sy: 0 }));
  const mean = key => parts.reduce((all, p) => all + p[key], 0) / parts.length;
  assert.ok(mean('x0') < -0.5 * WR && mean('x0') > -WR, `${mean('x0')}`);
  assert.ok(parts.every(p => p.h0 < WR && p.h0 > 0 && smokeSize(p) < WR), 'lower than the middle of the wheel, and smaller than it');
});

test('it stays where it was made, while the car drives away from it', () => {
  const parts = drive([-14, 0], 2, { vx: 18 * MPS }), old = parts.filter(p => p.l > 1);
  assert.ok(old.length > 10);
  for (const p of old) assert.ok(p.x - p.x0 < 0.25 * 18 * MPS * p.l, `${p.x - p.x0} in ${p.l} s`);
  assert.ok(old.every(p => p.h > p.h0 && smokeSize(p) > 0.3 * p.r), 'it rises and swells');
});

test('a replay finds every puff at the same place, however long its steps are', () => {
  const p = puff(mulberry(3), [5, 7], [-80, 20], [150, 10], 0.8, { h: 2, sx: 0.05, sy: 0 }), at = ({ x, y, h }) => [x, y, h].map(v => +v.toFixed(6)), once = at(smokeAt(p, 1.5, {}));
  for (let k = 1; k <= 90; k++) smokeAt(p, k / 60);
  assert.deepEqual(at(p), once);
});

test('smoke is drawn on the road, not below it, also on a slope', () => {
  const smoke = createSmoke(), parts = drive([-14, 3], 2, { vx: 15 * MPS, gh: 20, gp: Math.atan(0.1), car: { ...CAR } });
  smoke.update(parts);
  const { centre, ground } = smoke.mesh.geometry.attributes, { dark } = smoke.shade.geometry.attributes;
  assert.equal(smoke.mesh.geometry.instanceCount, parts.length);
  for (let i = 0; i < parts.length; i++) {
    const road = ground.getX(i); // the height of the road under the puff: the shader lets nothing through below it
    assert.ok(centre.getY(i) > road, `${i}: ${centre.getY(i)} over ${road}`);
    assert.ok(Math.abs(ground.getY(i) - 0.1) < 1e-6);
    assert.ok(dark.getZ(i) <= centre.getW(i));
  }
  assert.match(smoke.mesh.material.fragmentShader, /to = min\(to, high/);
});

test('far smoke is drawn first, and none around the eye', () => {
  const p = (x, m) => ({ ...puff(mulberry(1), [x, 0], [-80, 0], [0, 0], 1, { h: 0, sx: 0, sy: 0 }), m }), smoke = createSmoke(), { centre, tint } = smoke.mesh.geometry.attributes;
  smoke.update([p(30, 3), p(90, 3), p(0, 3), p(-50, 3), p(60, 3)], [], { eye: [0, 5, 0], target: [80, 0, 0] });
  const x = [0, 1, 2].map(i => centre.getX(i));
  assert.equal(smoke.mesh.geometry.instanceCount, 3);
  assert.ok(x[0] > x[1] && x[1] > x[2], x.join(', '));
  assert.ok(tint.getW(2) < 0.5 * tint.getW(0), 'thinner between the camera and the car');
});

test('two cars in one cloud: as much smoke in fewer layers, a single car keeps every puff', () => {
  const random = mulberry(9), many = n => Array.from({ length: n }, () => { const p = puff(random, [60 + random() * 90, 0], [-80, 0], [0, 0], 1, { h: 0, sx: 0, sy: 0 }); p.l = p.m * random(); return p; });
  const smoke = createSmoke(), { tint } = smoke.mesh.geometry.attributes, whole = parts => { smoke.update(parts); const n = smoke.mesh.geometry.instanceCount; let all = 0; for (let i = 0; i < n; i++) all += tint.getW(i); return [n, all]; };
  const few = many(280), most = many(500), [n, all] = whole(few), [drawn, held] = whole(most);
  assert.equal(n, 280);
  assert.ok(drawn < 375, `${drawn} of 500`);
  assert.ok(Math.abs(held / 500 / (all / 280) - 1) < 0.12, `${held / 500} a puff, ${all / 280} without`);
  // one puff more, up to 3% by itself, never makes the others jump
  let before = null;
  for (let k = 290; k < 440; k++) { const [, sum] = whole(most.slice(500 - k)); if (before) assert.ok(Math.abs(sum - before) < before * 0.04, `${k}: ${before} to ${sum}`); before = sum; }
});

test('the billows repeat without a seam', () => {
  const size = 256, b = billows(), at = (x, y) => b[((y & 255) * size + (x & 255)) * 4];
  let inside = 0, seam = 0;
  for (let k = 0; k < size; k++) { inside = Math.max(inside, Math.abs(at(100, k) - at(101, k))); seam = Math.max(seam, Math.abs(at(255, k) - at(256, k)), Math.abs(at(k, 255) - at(k, 256))); }
  assert.ok(seam < 60 && inside > 0, `${seam}, ${inside}`);
});

/** A tread that rubs like this for so many seconds: its temperature, and the smoke of all of that time in kJ. */
function rub(w, seconds = 6) {
  const own = { at: 60 }; let smoke = 0, starts;
  for (let t = 0; t < seconds; t += 1 / 60) { const now = rubbed(own, { v: 13, roll: 25, load: 5500, tyre: TYRE, ...w }, 1 / 60) / 60000; smoke += now; if (now > 0) starts ??= t; }
  return { ...own, smoke, starts };
}

test('load: the same slide with more weight on the tyre is hotter and smokes more than in proportion', () => {
  const [light, heavy] = [4000, 8000].map(load => rub({ load }));
  assert.ok(heavy.flash > light.flash && heavy.at > light.at);
  assert.ok(heavy.smoke > 2.5 * light.smoke, `${light.smoke}, ${heavy.smoke}`);
});

test('width: a narrow tyre is hot sooner, a wide one takes the same work for longer', () => {
  const [narrow, wide] = [0.205, 0.345].map(w => rub({ v: 9, tyre: { ...TYRE, wide: w } }, 12));
  assert.ok(narrow.at > wide.at && narrow.flash > wide.flash);
  assert.ok(narrow.starts < wide.starts || wide.starts === undefined, `${narrow.starts}, ${wide.starts}`);
  assert.ok(narrow.smoke > 1.3 * wide.smoke);
  const across = wide => { const random = mulberry(2); return Math.max(...Array.from({ length: 200 }, () => Math.abs(puff(random, [0, 0], [-80, 0], [0, 0], 1, { h: 0, sx: 0, sy: 0 }, wide, [0, 1]).y0))); };
  assert.ok(across(0.345) > 1.25 * across(0.205), 'a wide tyre leaves a wide sheet of it');
});

test('horsepower: rubbing gets no more than the engine gives and the car loses', () => {
  /** How fast the treads slide, of 15 m/s, after a second. slows: m/s2 */
  const slide = (hp, slows = 0, gas = 1) => {
    const own = {}; let v = 25, w;
    for (let t = 0; t < 1; t += 1 / 60) { v -= slows / 60; w = powered(own, [undefined, undefined, ...[0, 0].map(() => ({ over: [-12 * MPS, 9 * MPS], roll: 30, load: 5500, tyre: TYRE }))], { m: 1500, v, engine: hp * 745.7, gas }, 1 / 60); }
    return w[2].v;
  };
  assert.ok(slide(120) < 0.7 * slide(300) && Math.abs(slide(900) - 15) < 0.01, `${slide(120)}, ${slide(300)}`);
  assert.ok(slide(0) < 1 && slide(0, 6) > 14, 'off the gas a slide lives on the speed that the car loses');
});

test('pressure: harder tyres have a smaller patch that gets hotter', () => assert.ok(rub({ tyre: { ...TYRE, air: 260000 } }).flash > rub({ tyre: { ...TYRE, air: 150000 } }).flash));

test('the smoke comes out where the loaded wheel is', () => {
  const right = drive([-13, 0], 1, { load: [9000, 200] });
  assert.ok(right.length > 5 && right.every(p => p.y0 > 0), 'wheel 2 is the right one, to the right of the car');
});

/** A simulated driver in Drift on Dearborn Depot: the middle temperature of the outer rear tread while it slides, and its smoke. */
function drift(car, set) {
  const sim = createSim({ ...data, save: { padLayout: 'open', opts: { time: 0 } }, onEvent() {} }), at = [], thick = [];
  sim.start({ car, track: 'motorlandsp', mode: 'drift' }); set?.(sim);
  const c = sim.state; Object.assign(c, { cd: 0, vx: Math.cos(c.a) * 200, vy: Math.sin(c.a) * 200 });
  for (let t = 0; t < 14; t += 1 / 60) { // one long slide on the open pad, floored, from 45 mph
    sim.step(1 / 60, { throttle: 1, brake: 0, steer: 1, hand: t < 0.3 });
    const treads = c.smoke?.tread;
    if (t > 3 && treads && c.on) { at.push(Math.max(treads[2].at, treads[3].at)); thick.push(treads[2].thick + treads[3].thick); }
    if (treads) assert.ok(treads.every(w => Number.isFinite(w.at) && w.at > 20 && w.at < 170), JSON.stringify(treads));
  }
  return { at: at.sort((a, b) => a - b)[at.length >> 1], thick: thick.reduce((a, b) => a + b, 0) / thick.length };
}

test('in a drift the treads are as hot as real ones, and strong heavy cars smoke more than light weak ones', () => {
  const [ae86, corvette, gtd] = ['toyota_ae86_trueno', 'chevrolet_corvette_c8', 'ford_mustang_gtd_2025'].map(id => drift(id));
  for (const { at } of [corvette, gtd]) assert.ok(at > 80 && at < 130, `${at}`);
  assert.ok(ae86.thick > 0.15 && corvette.thick > 1.4 * ae86.thick && gtd.thick > 1.4 * ae86.thick, [ae86, corvette, gtd].map(r => r.thick.toFixed(2)).join(', '));
});

test('the tyres and the engine are those of the car', () => {
  const sim = createSim({ ...data, save: { opts: { time: 0 } }, onEvent() {} });
  sim.start({ car: 'mustang', track: 'depot', mode: 'drift' });
  sim.state.cd = 0; sim.step(1 / 60, { throttle: 1, brake: 0, steer: 0 });
  const { tyres, engine } = sim.state.smoke.rubber;
  assert.equal(tyres[1].wide, 0.315); assert.ok(Math.abs(engine / 745.7 - 795) < 1);
});
