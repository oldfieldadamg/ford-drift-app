// Skid marks are as wide as the tyre that leaves them, and lie under it. docs/tyres.md
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createDrifter } from './drifter.js';
import { data } from './load.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { createSim } from '../src/physics/sim.js';
import { STOCK, mounted } from '../src/physics/tyre-size.js';
import { mulberry } from '../src/physics/util.js';
import { createCar } from '../src/render/car.js';
import { createMarks } from '../src/render/effects.js';
import { carMaterials } from '../src/render/materials.js';
import { createRubber } from '../src/render/rubber.js';

const DIR = new URL('../data/models/', import.meta.url);
const load = id => { const b = gunzipSync(fs.readFileSync(new URL(`${id}.bin`, DIR))); return { id, meta: JSON.parse(fs.readFileSync(new URL(`${id}.json`, DIR), 'utf8')), buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const feetOf = (id, look) => { const car = createCar(load(id), carMaterials(null)); car.dress({ look: { ...LOOK_DEF, ...look }, paint: '#808080' }); const { feet } = car; car.dispose(); return feet; };
const metres = (id, half) => half * 2 / STOCK[id].unit;

test('every car: front and back marks have the section width of its tyres', () => {
  for (const id of ['toyota_ae86_trueno', 'nissan_silvia_s13_1992', 'ford_gt_2017', 'ford_mustang_gtd_2025', 'porsche_911_turbo_s_2021']) for (const { of, half } of feetOf(id)) {
    assert.ok(Math.abs(metres(id, half) - mounted(STOCK[id][of < 2 ? 'front' : 'back']) / 1000) < 1e-6, `${id}, wheel ${of}: ${metres(id, half)} m`);
  }
  const fit = { front: [205, 50, 16, 7], back: [265, 40, 17, 9] }, feet = feetOf('toyota_ae86_trueno', { fit }); // another size from the garage
  for (const { of, half } of feet) assert.ok(Math.abs(metres('toyota_ae86_trueno', half) - mounted(fit[of < 2 ? 'front' : 'back']) / 1000) < 1e-6);
});

test('in a drift they lie under the back tyres', () => {
  const id = 'ford_gt_2017', feet = feetOf(id), marks = [], sim = createSim({ ...data, random: mulberry(3), save: { car: id, opts: { time: 0 } }, onEvent: (type, d) => { if (type === 'error') throw d.error; if (type === 'mark') marks.push(d); } });
  sim.start({ car: id, track: 'depot', mode: 'drift' });
  const driver = createDrifter(sim), back = [3, 2].map(k => feet.find(f => f.of === k));
  let seen = 0;
  for (let t = 0; t < 14; t += 1 / 120) {
    marks.length = 0; sim.state.feet = feet;
    sim.step(1 / 120, driver.input(1 / 120));
    const { x, y, a } = sim.state;
    marks.forEach((m, i) => { const f = back[i]; seen++; assert.equal(m.half, f.half); assert.ok(Math.hypot(m.x1 - x - Math.cos(a) * f.x + Math.sin(a) * f.z, m.y1 - y - Math.sin(a) * f.x - Math.cos(a) * f.z) < 0.2); });
  }
  assert.ok(seen > 200, `${seen} pieces`);
});

test('outside Drift each wheel leaves its own width', () => {
  const feet = feetOf('ford_gt_2017'), laid = [], rubber = createRubber(m => laid.push(m)), state = { feel: { rub: [1, 1, 1, 1] } };
  for (let x = 0; x < 20; x += 4) rubber.lay({ x, y: 0, a: 0 }, state, {}, feet);
  assert.equal(laid.length, 16);
  for (const f of feet) assert.equal(laid.filter(m => m.half === f.half && Math.abs(m.y0 - f.z) < 1e-9).length, 4);
});

test('and it is drawn that wide', () => {
  const marks = createMarks(), { array: p } = marks.mesh.geometry.attributes.position;
  marks.add({ x0: 0, y0: 0, x1: 3, y1: 4, alpha: 0.4, half: 1.7 });
  for (const [a, b] of [[0, 1], [3, 2]]) assert.ok(Math.abs(Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 2] - p[b * 3 + 2]) - 3.4) < 1e-6);
});
