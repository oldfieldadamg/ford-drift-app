// The sense of speed (render/rush.js): how much of it there is at which speed, which cars are kept sharp, and that it is off when it should be. What it looks like can only be judged in pictures.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { CARS, createRush, FROM, FULL, RUSH, RUSH_VERTEX, rushAt } from '../src/render/rush.js';
import { SETTINGS } from '../src/ui/settings-list.js';

const mph = v => v / 0.22, read = name => fs.readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8');
const ride = v => ({ vx: mph(v), vz: 0, ground: 0, beside: 90, gone: 123 });
function behind() { // the car drives along x, the camera 10 m behind it
  const camera = new PerspectiveCamera(60, 16 / 9, 12, 30000);
  camera.position.set(-100, 40, 0); camera.lookAt(60, 10, 0); camera.updateMatrixWorld();
  return camera;
}
const car = (x, z) => ({ matrix: new Matrix4().makeTranslation(x, 0, z), from: new Vector3(-26, 0, -12), to: new Vector3(26, 16, 12) });

test('nothing at town speeds, more with speed, and a limit', () => {
  assert.deepEqual([0, 30, FROM].map(rushAt), [0, 0, 0]);
  assert.equal(rushAt(FULL), 1);
  assert.ok(rushAt(70) > 0 && rushAt(70) < 0.3 && rushAt(100) > rushAt(70));
  assert.equal(rushAt(400), rushAt(300));
});

test('it is off while the car stands, in the menu and when nobody rides along', () => {
  const rush = createRush(), camera = behind();
  assert.equal(rush.aim(camera, null, []), false);
  assert.equal(rush.aim(camera, ride(0), []), false);
  assert.equal(rush.aim(camera, ride(120), []), true);
  assert.equal(rush.aim(camera, null, []), false);
  assert.equal(rush.uniforms.rushing.value, 0);
});

test('the cars keep sharp: the nearest ones, where they are in the picture, and none that is behind the camera', () => {
  const rush = createRush(), camera = behind(), { many, cars } = rush.uniforms;
  rush.aim(camera, ride(120), [car(400, 30), car(-300, 0), car(0, 0)]);
  assert.equal(many.value, 2);
  const at = new Vector3(0, 8, 0).project(camera), first = cars.value[0]; // the player's car is the nearest
  assert.ok(Math.abs(first.x - (at.x * 0.5 + 0.5)) < first.z && Math.abs(first.y - (at.y * 0.5 + 0.5)) < first.w, `${first.toArray()} ${at.toArray()}`);
  assert.ok(first.z > cars.value[1].z);
  rush.aim(camera, ride(120), Array.from({ length: CARS + 5 }, (_, i) => car(i * 60, (i % 3 - 1) * 30)));
  assert.equal(many.value, CARS);
});

test('the shader gets every value that it reads', () => {
  const { uniforms } = createRush(), text = `${RUSH}\n${RUSH_VERTEX}`;
  for (const [, names] of text.matchAll(/uniform \w+ ([^;]+);/g)) for (const name of names.split(', ')) assert.ok(name.replace(/\[.*/, '') in uniforms, name);
});

test('there is a setting, the replay goes without, and a device that asks for less motion gets none', () => {
  assert.equal(SETTINGS.find(s => s.key === 'rush').or, true);
  assert.match(read('main.js'), /view\.ride = !calm/);
  assert.match(read('stage.js'), /renderer\.ride = view\.ride && !still && opts\.rush !== false/);
  assert.doesNotMatch(read('replaying.js'), /ride/);
});
