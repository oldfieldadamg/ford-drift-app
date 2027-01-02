// No wheel of a real maker touches a car's own brake, on any car it is offered for (docs/wheels.md, "Room for the brake").
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4, Vector3 } from 'three';
import { LOOK_DEF, REAL_WHEELS, WSTYLES } from '../src/physics/car-data.js';
import { STOCK, onRim, sizesOf } from '../src/physics/tyre-size.js';
import { dressedAt, fitting } from '../src/physics/wheel-catalog.js';
import { HUBS, mounting, spacer } from '../src/physics/wheel-offset.js';
import { STEP, drawnAt, reachOn, roomIn } from '../src/render/wheels/brake-room.js';
import { makeWheel } from '../src/render/wheels/makers.js';
import { TYRES, tyreIn } from '../src/render/tyre-fit.js';
import { clearOf, wheelShape } from '../src/render/wheels.js';
import { createCar } from '../src/render/car.js';
import { carMaterials } from '../src/render/materials.js';
import { readPose } from '../src/render/pose.js';

const load = id => { const b = fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url)), raw = b[0] === 0x1f ? gunzipSync(b) : b; return { id, meta: JSON.parse(fs.readFileSync(new URL(`../data/models/${id}.json`, import.meta.url), 'utf8')), buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) }; };
/** What of a wheel, spun around its axle, lies where the brake is: the worst overlap in mm and its radius. reach: from reachOf(). */
function touches(w, reach, out, scale) {
  const worst = { by: 0 }, step = 4;
  for (const { p, i } of [w.paint, w.lip, w.cut].filter(Boolean)) for (let k = 0; k < i.length; k += 3) {
    const [a, b, c] = [i[k] * 3, i[k + 1] * 3, i[k + 2] * 3], long = Math.max(Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), Math.hypot(p[b] - p[c], p[b + 1] - p[c + 1], p[b + 2] - p[c + 2]), Math.hypot(p[a] - p[c], p[a + 1] - p[c + 1], p[a + 2] - p[c + 2])), n = Math.max(1, Math.ceil(long / step));
    for (let u = 0; u <= n; u++) for (let v = 0; u + v <= n; v++) {
      const [q, h, m] = [u / n, v / n, 1 - (u + v) / n], at = e => p[a + e] * q + p[b + e] * h + p[c + e] * m, r = Math.hypot(at(0), at(1));
      if (r < 100 || r < w.P + 4 || r > w.R - 26) continue; // the hub sits where the car's own does, and the barrel is thin
      const by = reach[Math.floor(r / scale / STEP)] - out - at(2);
      if (by > worst.by && at(2) > w.edge - w.pad0 - 20) Object.assign(worst, { by, r, z: w.edge - at(2) });
    }
  }
  return worst;
}

const middles = model => { const fit = TYRES[model.id]; return model.meta.wheels.map((_, i) => (fit && tyreIn(model, i, fit)?.middle) || 0); };
for (const id of Object.keys(STOCK)) test(`every wheel clears the brakes of ${id}`, () => {
  const model = load(id), { stock, unit } = sizesOf(id, model.meta.wheels), bad = [];
  for (const axle of ['front', 'back']) {
    const reach = reachOn(model, axle, unit[axle], middles(model));
    if (reach.every(z => z < -900)) continue;
    for (const style of REAL_WHEELS) {
      const most = Object.values(Object.groupBy(fitting(style, id, axle, stock), s => `${s.d}x${s.j}`)).map(list => list.reduce((a, b) => (b.et > a.et ? b : a))).map(s => [onRim(stock[axle], s.d, s.j), s.et]); // the offset that puts its spokes deepest over the brake
      const first = most.length ? dressedAt(style, id, axle, stock[axle], stock) : null;
      for (const [size, et] of first ? [[first.fit, first.et], [stock[axle], undefined], ...most] : []) {
        const at = mounting(id, axle, size, et === undefined ? undefined : { [axle]: et }, style), edge = size[3] * 12.7 + 12, scale = drawnAt(reach, size[2]), room = roomIn(reach, { edge, out: at.out, scale });
        const w = makeWheel({ style, d: size[2], j: size[3], et: at.et, lugs: at.lugs, pcd: at.pcd, fine: 0.5, room }), worst = touches({ ...w, pad0: edge - at.et }, reach, at.out, scale), name = `${id} ${axle} ${style} ${size[2]}x${size[3]} ET${at.et}`;
        if (worst.by > 2.5) bad.push(`${name}: ${worst.by.toFixed(0)} mm into the brake at a radius of ${worst.r.toFixed(0)}, ${worst.z.toFixed(0)} mm deep`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('wheels of every width are only offered with offsets that leave a caliper room', () => {
  for (const id of Object.keys(STOCK)) {
    const model = load(id), { unit } = sizesOf(id, model.meta.wheels);
    for (const [n, axle] of ['front', 'back'].entries()) {
      const reach = reachOn(model, axle, unit[axle], middles(model));
      const far = Math.max(...reach.slice(105 / STEP)) - HUBS[id].et[n], said = HUBS[id].brake?.[n] || 0;
      assert.ok(Math.abs(Math.max(0, far) - said) < 6, `${id} ${axle}: ${far.toFixed(0)} mm past the mounting face, HUBS says ${said}`);
    }
  }
});

const PLAIN = Object.keys(WSTYLES).filter(s => s !== 'stock' && !REAL_WHEELS.includes(s));
/** How deep triangles go into a brake, mm. a: numbers of their points, every step a new one, in mm by at(k) => [x, y, z], outside positive. from: what lies further in is the barrel. */
const deepest = (count, at, reach, scale = 1, from = 0) => {
  let worst = 0;
  for (let k = 0; k < count; k += 3) {
    const p = [at(k), at(k + 1), at(k + 2)], n = Math.min(30, Math.max(1, Math.ceil(Math.max(...[[0, 1], [1, 2], [0, 2]].map(([a, b]) => Math.hypot(...p[a].map((v, e) => v - p[b][e])))) / 5)));
    if (p.some(q => q[2] < from)) continue; // the barrel and the plate behind the brake
    for (let u = 0; u <= n; u++) for (let v = 0; u + v <= n; v++) { const [x, y, z] = [0, 1, 2].map(e => (p[0][e] * u + p[1][e] * v + p[2][e] * (n - u - v)) / n), r = Math.hypot(x, y); if (r >= 100) worst = Math.max(worst, (reach[Math.floor(r / scale / STEP)] ?? -999) - z); }
  }
  return worst;
};
test('the plain wheel styles keep out of every brake, also on a narrower or larger rim', () => {
  const bad = [];
  for (const id of Object.keys(STOCK)) {
    const model = load(id), { stock, unit } = sizesOf(id, model.meta.wheels);
    for (const axle of ['front', 'back']) for (const [d, j] of [[0, 0], [0, -1], [2, 1]]) {
      const reach = reachOn(model, axle, unit[axle], middles(model)), size = onRim(stock[axle], stock[axle][2] + d, stock[axle][3] + j), edge = size[3] * 12.7 + 12, out = spacer(id, axle, size), scale = drawnAt(reach, size[2]), clear = clearOf(roomIn(reach, { edge, out, scale }), size), by = [size[2] * 12.7 + 17.5, size[2] * 12.7 + 17.5, edge / 0.95];
      for (const style of PLAIN) { const a = wheelShape(style, 0, clear), deep = deepest(a.length / 12, k => by.map((v, e) => a[k * 12 + e] * v + (e === 2 ? out : 0)), reach, scale); if (deep > 2.5) bad.push(`${id} ${axle} ${style} ${size[2]}x${size[3]}: ${deep.toFixed(0)} mm`); }
    }
  }
  assert.deepEqual(bad, []);
});

for (const [id, style] of [['ford_gt_2017', 'fan'], ['ford_mustang_gtd_2025', 'dish'], ['ford_mustang_gtd_2025', 'te37'], ['porsche_911_turbo_s_2021', 'bead']]) test(`the car as it is drawn: ${style} on ${id}`, async () => {
  globalThis.document ||= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) };
  const model = load(id), { stock, unit } = sizesOf(id, model.meta.wheels), car = createCar(model, carMaterials(null)), look = { ...LOOK_DEF, wStyle: style }, got = ['front', 'back'].map(a => (style === 'te37' ? dressedAt(style, id, a, stock[a], stock) : undefined));
  if (got[0]) Object.assign(look, { fit: { front: got[0].fit, back: got[1].fit }, et: { front: got[0].et, back: got[1].et } });
  car.dress({ look, id });
  for (let i = 0; i < 200 && !car.wheels[0].custom; i++) await new Promise(done => setTimeout(done, 20));
  assert.ok(car.wheels[0].custom, 'its new wheels are on');
  car.update(readPose({ x: 0, y: 0, a: 0 }), { lock: 0.6, cgHeight: 5 });
  const made = []; car.group.traverse(m => { if (m.isInstancedMesh && m.userData.on && !m.userData.still) made.push(m); });
  model.meta.wheels.forEach((w, i) => {
    const axle = w.x > 0 ? 'front' : 'back', u = unit[axle], reach = reachOn(model, axle, u, middles(model)), size = got[0] ? look.fit[axle] : stock[axle], move = new Matrix4(), p = new Vector3(), hub = car.wheels[i].hub.position;
    for (const m of made.filter(m => m.userData.on.includes(i))) { // of a real one only the wheel itself, which comes first: it brings a brake disc along, and that one belongs in the caliper
      m.getMatrixAt(m.userData.on.indexOf(i), move);
      const pos = m.geometry.getAttribute('position'), index = m.geometry.getIndex(), deep = deepest(got[0] ? m.geometry.groups[0].count : (index || pos).count, k => { p.fromBufferAttribute(pos, index ? index.getX(k) : k).applyMatrix4(move); return [(p.x - hub.x) / u, (p.y - hub.y) / u, (p.z - hub.z - car.wheels[i].middle) * Math.sign(w.z) / u]; }, reach.map((z, k) => (k * STEP > size[2] * 12.7 - 26 ? -999 : z)), drawnAt(reach, size[2]), got[0] ? HUBS[id].et[axle === 'front' ? 0 : 1] - 20 : 0);
      assert.ok(deep < 3, `${axle}: ${deep.toFixed(0)} mm into the brake`);
    }
  });
});
