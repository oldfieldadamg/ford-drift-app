// Dust, spray and thrown earth stay out of the car: its hull, what covers what is behind it, lumps that would fly through the floor, and shadows on models whose panels face inwards.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { PerspectiveCamera, Vector3 } from 'three';
import { data } from './load.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { createSim } from '../src/physics/sim.js';
import { ONE_G } from '../src/physics/terrain.js';
import { underBody } from '../src/physics/under-body.js';
import { createCar } from '../src/render/car.js';
import { COVER, createCover, hullOf } from '../src/render/cover.js';
import { createSmoke } from '../src/render/smoke.js';
import { createEarth } from '../src/render/earth.js';
import { carMaterials } from '../src/render/materials.js';

const DIR = new URL('../data/models/', import.meta.url), ids = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
const load = id => { const b = gunzipSync(fs.readFileSync(new URL(`${id}.bin`, DIR))); return { id, meta: JSON.parse(fs.readFileSync(new URL(`${id}.json`, DIR), 'utf8')), buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const LOOK = { ...LOOK_DEF };

test('every car has a hull that fits it, and shapes that hide what is behind it', () => {
  for (const id of ids) {
    const car = createCar(load(id), carMaterials(null)), { meta } = load(id), { hull: h } = car, hub = meta.wheels[0].y;
    assert.ok(h.x1 - h.x0 > meta.dims.len * 0.9 && h.x1 - h.x0 < meta.dims.len * 1.15, `${id}: ${h.x1 - h.x0} long`);
    assert.ok(h.floor > 0.5 && h.floor < hub + 2.5, `${id}: floor at ${h.floor}`);
    assert.ok(h.top.every(y => y > h.floor) && Math.max(...h.top) < meta.dims.h * 1.2, `${id}: ${h.top}`);
    let covers = 0;
    car.group.traverse(o => { if (o.isMesh && o.layers.isEnabled(COVER)) covers++; });
    assert.ok(covers >= 5, `${id}: ${covers} shapes`); // the body and four wheels
    car.dispose();
  }
});

test('the shape that hides dust has no window glass, and is never in the picture itself', () => {
  const car = createCar(load('ford_bronco_4dr_2022'), carMaterials(null)), own = [];
  car.group.traverse(o => { if (o.isMesh && o.layers.isEnabled(COVER) && !o.layers.isEnabled(0)) own.push(o); });
  assert.equal(own.length, 1);
  const solid = own[0].parent.children.find(o => o !== own[0] && o.castShadow && o.geometry.attributes.position === own[0].geometry.attributes.position);
  for (const clearGlass of [true, false]) {
    car.dress({ look: LOOK, paint: '#808080', clearGlass });
    assert.equal(own[0].visible, clearGlass);
    assert.equal(solid.layers.isEnabled(COVER), !clearGlass);
  }
});

test('smoke, lumps and water ask the same car', () => {
  const cover = createCover(), smoke = createSmoke(cover), [, lumps] = createEarth(undefined, cover).meshes;
  for (const k of ['hullFrom', 'hull', 'hullTop', 'hullFloor', 'hullArches']) for (const m of [smoke.mesh, lumps]) assert.equal(m.material.uniforms[k], cover.uniforms[k], k);
});

test('where the small picture says that no car is, there is none', () => {
  const car = createCar(load('ford_bronco_4dr_2022'), carMaterials(null)), cover = createCover(), camera = new PerspectiveCamera(60, 16 / 9, 1, 4000), at = new Vector3();
  const gl = { domElement: { width: 1280, height: 720 }, shadowMap: {}, setRenderTarget() {}, render() {} };
  let small = 0;
  for (const eye of [[-60, 25, 10], [-200, 60, -90], [30, 8, 45], [0, 300, 1]]) for (const aside of [0, 40]) {
    camera.position.set(...eye); camera.lookAt(0, 8, aside); camera.updateMatrixWorld(); car.group.updateMatrixWorld(true);
    cover.prepare(gl, camera, [car.group], true);
    const box = cover.uniforms.coverBox.value, near = cover.uniforms.coverNear.value, { z: w, w: h } = cover.uniforms.cover.value;
    if ((box.z - box.x) * (box.w - box.y) < w * h * 0.5) small++;
    car.group.traverse(o => {
      if (!o.isMesh || !o.layers.isEnabled(COVER)) return;
      const { position } = o.geometry.attributes;
      for (let i = 0; i < position.count; i += 7) {
        at.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
        if (at.z > -camera.near) continue;
        assert.ok(-at.z >= near, `${eye}: ${-at.z} before ${near}`);
        at.applyMatrix4(camera.projectionMatrix);
        if (Math.abs(at.x) > 1 || Math.abs(at.y) > 1) continue;
        const x = (at.x * 0.5 + 0.5) * w, y = (at.y * 0.5 + 0.5) * h;
        assert.ok(x >= box.x && x <= box.z && y >= box.y && y <= box.w, `${eye}: ${x}, ${y} outside ${box.toArray()}`);
      }
    });
  }
  assert.ok(small >= 3, `${small} views save something`);
});

const flight = (c, d, up) => { // the highest a lump gets above the ground while it is under or in the car
  const ca = Math.cos(c.a), sa = Math.sin(c.a);
  let most = 0;
  for (let t = 0; t < d.land; t += 0.005) {
    const x = d.x + (d.vx - c.vx) * t - c.x, y = d.y + (d.vy - c.vy) * t - c.y, h = up + (d.vh - d.slope[0] * d.vx - d.slope[1] * d.vy) * t - ONE_G / 2 * t * t;
    if (Math.abs(ca * x + sa * y) < c.car.len / 2 && Math.abs(ca * y - sa * x) < c.car.wid / 2 && h < 19) most = Math.max(most, h);
  }
  return most;
};
test('lumps under the car hit its floor, those that miss it fly on', () => {
  const c = { x: 0, y: 0, a: 0, vx: 0, vy: 0, car: { len: 48, wid: 22 } }, lump = { x: 16, y: 8, vx: -60, vy: 0, vh: 60, slope: [0, 0], land: 1.2 };
  assert.ok(flight(c, lump, 1.2) > 15, 'this one goes right through');
  const kept = underBody(c, lump, 1.2, 1);
  assert.ok(flight(c, kept, 1.2) < 5.5 && kept.land > 0 && kept.land < lump.land, JSON.stringify(kept));
  assert.equal(kept.vx, lump.vx);
  const away = { ...lump, x: -22, vx: -200 }, low = { ...lump, vh: 10 }, onSlope = { ...lump, slope: [0.5, 0], vh: 30 };
  assert.equal(underBody(c, away, 1.2, 1), away);
  assert.equal(underBody(c, low, 1.2, 1), low);
  assert.ok(flight(c, underBody(c, onSlope, 1.2, 1), 1.2) < 5.5);
});

test('a truck that spins its wheels in the park throws nothing through itself', () => {
  const lumps = [], sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (type === 'clod') lumps.push([{ ...sim.state, car: sim.state.car }, d]); } });
  sim.start({ car: 'ford_bronco_4dr_2022', track: 'park', mode: 'ta' });
  sim.state.cd = 0;
  for (let k = 0; k < 360; k++) sim.step(1 / 120, { throttle: 1 });
  assert.ok(lumps.length > 50, `${lumps.length}`);
  const through = lumps.filter(([c, d]) => flight(c, d, 1.2) > 6.5);
  assert.ok(through.length < lumps.length * 0.02, `${through.length} of ${lumps.length}`);
});

test("a panel is looked up in front of itself in its own shadow, whichever way its model says it faces", () => {
  const kinds = carMaterials(null);
  for (const m of [kinds[0], kinds[1], kinds.clear, kinds.trim]) {
    const shader = { vertexShader: '#include <common>\n#include <begin_vertex>\n#include <shadowmap_vertex>', fragmentShader: '#include <common>', uniforms: {} };
    m.onBeforeCompile(shader);
    assert.match(shader.vertexShader, /transformedNormal = -transformedNormal[\s\S]*#include <shadowmap_vertex>/);
  }
});

test('a flat model of a player\u2019s own still has a hull', () => {
  const pos = new Int16Array([0, 0, -300, 0, 0, 300, 0, 600, 300, 0, 600, -300]);
  const hull = hullOf(pos.buffer, { v: 4, c: [0, 0, 0], sc: 0.1, pos: 0 }, { wheels: [], dims: { len: 60, wid: 60, h: 60 } });
  assert.ok(hull.top.every(Number.isFinite) && hull.x0 === 0 && hull.x1 === 0);
});
