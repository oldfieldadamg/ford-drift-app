// No wheel of a real maker touches a car's own brake, on any car it is offered for (docs/wheels.md, "Room for the brake").
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { REAL_WHEELS } from '../src/physics/car-data.js';
import { STOCK, sizesOf } from '../src/physics/tyre-size.js';
import { dressedAt, offered } from '../src/physics/wheel-catalog.js';
import { HUBS, mounting } from '../src/physics/wheel-offset.js';
import { IN_BODY, STEP, both, drawnAt, reachOf, roomIn } from '../src/render/wheels/brake-room.js';
import { makeWheel } from '../src/render/wheels/makers.js';
import { TYRES, tyreIn } from '../src/render/tyre-fit.js';

const load = id => { const b = fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url)), raw = b[0] === 0x1f ? gunzipSync(b) : b; return { id, meta: JSON.parse(fs.readFileSync(new URL(`../data/models/${id}.json`, import.meta.url), 'utf8')), buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) }; };
/** What of a wheel, spun around its axle, lies where the brake is: the worst overlap in mm and its radius. reach: from reachOf(). */
function touches(w, reach, out, scale) {
  const worst = { by: 0 }, step = 4;
  for (const { p, i } of [w.paint, w.lip, w.cut].filter(Boolean)) for (let k = 0; k < i.length; k += 3) {
    const [a, b, c] = [i[k] * 3, i[k + 1] * 3, i[k + 2] * 3], long = Math.max(Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), Math.hypot(p[b] - p[c], p[b + 1] - p[c + 1], p[b + 2] - p[c + 2]), Math.hypot(p[a] - p[c], p[a + 1] - p[c + 1], p[a + 2] - p[c + 2])), n = Math.max(1, Math.ceil(long / step));
    for (let u = 0; u <= n; u++) for (let v = 0; u + v <= n; v++) {
      const [q, h, m] = [u / n, v / n, 1 - (u + v) / n], at = e => p[a + e] * q + p[b + e] * h + p[c + e] * m, r = Math.hypot(at(0), at(1));
      if (r < 100 || r < w.P + 4 || r > w.R - 22) continue; // the hub sits where the car's own does, and the barrel is thin
      const by = reach[Math.floor(r / scale / STEP)] - out - at(2);
      if (by > worst.by && at(2) > w.edge - w.pad0 - 20) Object.assign(worst, { by, r, z: w.edge - at(2) });
    }
  }
  return worst;
}

for (const id of Object.keys(STOCK)) test(`every wheel clears the brakes of ${id}`, () => {
  const model = load(id), { meta } = model, { now, stock, unit } = sizesOf(id, meta.wheels), fit = TYRES[id], bad = [];
  for (const [axle, front] of [['front', true], ['back', false]]) {
    const on = meta.wheels.flatMap((w, i) => (w.x > 0 === front && !w.spare ? [i] : [])), reach = on.map(i => reachOf(model, i, unit[axle], (fit && tyreIn(model, i, fit)?.middle) || 0, IN_BODY.includes(id))).reduce(both);
    for (const style of REAL_WHEELS) for (const wanted of offered(style, id, stock, axle) ? [undefined, dressedAt(style, id, axle, now[axle], stock)] : []) {
      const size = wanted?.fit || now[axle], at = mounting(id, axle, size, wanted && { [axle]: wanted.et }, style), edge = size[3] * 12.7 + 12, scale = drawnAt(reach, size[2]), room = roomIn(reach, { edge, out: at.out, scale });
      if (!room || size[2] < now[axle][2]) continue;
      const w = makeWheel({ style, d: size[2], j: size[3], et: at.et, lugs: at.lugs, pcd: at.pcd, fine: 0.5, room }), worst = touches({ ...w, pad0: edge - at.et }, reach, at.out, scale), name = `${id} ${axle} ${style} ${size[2]}x${size[3]} ET${at.et}`;
      if (worst.by > 2.5) bad.push(`${name}: ${worst.by.toFixed(0)} mm into the brake at a radius of ${worst.r.toFixed(0)}, ${worst.z.toFixed(0)} mm deep`);
    }
  }
  assert.deepEqual(bad, []);
});

test('wheels of every width are only offered with offsets that leave a caliper room', () => {
  for (const id of Object.keys(STOCK)) {
    const model = load(id), { meta } = model, { unit } = sizesOf(id, meta.wheels), fit = TYRES[id];
    if (id === 'redbull_rb22_2026') continue; // what stands out there are the arms of its suspension
    for (const [n, front] of [[0, true], [1, false]]) {
      const axle = front ? 'front' : 'back', on = meta.wheels.flatMap((w, i) => (w.x > 0 === front && !w.spare ? [i] : [])), reach = on.map(i => reachOf(model, i, unit[axle], (fit && tyreIn(model, i, fit)?.middle) || 0, IN_BODY.includes(id))).reduce(both);
      const far = Math.max(...reach.slice(105 / STEP)) - HUBS[id].et[n], said = HUBS[id].brake?.[n] || 0;
      assert.ok(Math.abs(Math.max(0, far) - said) < 6, `${id} ${axle}: ${far.toFixed(0)} mm past the mounting face, HUBS says ${said}`);
    }
  }
});
