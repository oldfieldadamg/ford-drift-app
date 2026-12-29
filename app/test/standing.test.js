// What must not go round with a wheel: calipers, knuckles, a rigid axle. tools/standing.mjs takes them off when a car is exported.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { readPart } from '../src/core/model.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { createCar } from '../src/render/car.js';
import { carMaterials } from '../src/render/materials.js';
import { readPose } from '../src/render/pose.js';
import { TYRES, tyreIn } from '../src/render/tyre-fit.js';
import { data } from './load.js';

const load = id => { const file = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))); return { id, meta: data.models[id], buffer: file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) }; };

/** How far the middle of all surfaces of a wheel, without its tyre, is from its hub, as a share of its radius. A wheel is the same all round; a caliper on it is not. */
function lopsided(model, i) {
  const part = readPart(model.buffer, model.meta.parts.find(p => p.name === `wheel${i}`)), fit = TYRES[model.id], keep = fit ? tyreIn(model, i, fit).keep : () => true;
  const at = k => new Vector3(...[0, 1, 2].map(j => part.pos[k * 3 + j] * part.sc + part.c[j])), middle = new Vector3();
  let all = 0;
  for (let t = 0; t < part.idx.length / 3; t++) {
    if (!keep(t)) continue;
    const [a, b, c] = [0, 1, 2].map(j => at(part.idx[t * 3 + j])), size = b.clone().sub(a).cross(c.clone().sub(a)).length();
    all += size;
    middle.addScaledVector(a.add(b).add(c), size / 3);
  }
  return Math.hypot(middle.x, middle.y) / all / model.meta.wheels[i].r;
}

test('nothing but the wheel goes round: every car\'s wheels are balanced', () => {
  for (const id of Object.keys(data.models)) {
    const model = load(id);
    for (const i of [0, 1, 2, 3]) if (model.meta.parts.some(p => p.name === `wheel${i}`)) assert.ok(lopsided(model, i) < 0.01, `${id}, wheel ${i}: ${lopsided(model, i).toFixed(3)}. A caliper or axle on it? See tools/standing.mjs`); // with a caliper 0.03 to 0.07
  }
});

test('the Bronco\'s rear axle goes up, down and leans with its wheels, and does not turn', () => {
  const model = load('ford_bronco_4dr_2022'), car = createCar(model, carMaterials(null)), state = { lock: 0.6, hand: false, braking: false, cgHeight: 5 };
  assert.deepEqual(model.meta.parts.map(p => p.name).filter(n => /^(cal|axle)/.test(n)).sort(), ['axle', 'cal0', 'cal1', 'cal2', 'cal3']);
  car.dress({ rgb: [1, 1, 1], look: LOOK_DEF });
  const beam = car.group.getObjectByName('axle'), hubs = beam.parent.children.filter(o => o !== beam && o.isGroup && o.position.x < -5 && o.children.length > 1);
  assert.equal(hubs.length, 2);
  const mesh = beam.children[0], start = mesh.position.clone();
  for (const pose of [{}, { spin: 2, spinR: 2 }, { each: true, turn2: 2, turn3: 1 }, { lift2: 1.5 }, { lift2: -1, lift3: 1.2 }]) {
    car.update(readPose({ x: 0, y: 0, a: 0, ...pose }), state);
    car.group.updateMatrixWorld(true);
    for (const hub of hubs) { // the ends of the beam are in the middle of the wheels, which stand further out than the hubs of this model
      const out = tyreIn(model, model.meta.wheels.findIndex(w => w.x < 0 && w.z * hub.position.z > 0), TYRES[model.id]).middle;
      const end = beam.localToWorld(new Vector3(0, 0, hub.position.z + out)), to = hub.getWorldPosition(new Vector3());
      assert.ok(Math.abs(end.y - to.y) < 0.02, `${JSON.stringify(pose)}: ${end.y} and ${to.y}`);
    }
    assert.equal(beam.rotation.y, 0);
    assert.equal(beam.rotation.z, 0);
  }
  assert.ok(mesh.position.equals(start));
  car.update(readPose({ x: 0, y: 0, a: 0 }), { ...state, inside: true });
  assert.equal(beam.visible, false);
});
