// What the driver's cabin hides is not drawn (render/hidden.js): which parts of the cabin count, and that they look as before afterwards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BackSide, BoxGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Scene } from 'three';
import { asShape, shapeOf } from '../src/render/hidden.js';

test('only what nobody can look through hides the landscape', () => {
  assert.ok(shapeOf(new MeshStandardMaterial()).visible);
  for (const see of [{ transparent: true, opacity: 0.2 }, { visible: false }, { colorWrite: false }, { depthWrite: false }, { alphaTest: 0.5 }]) assert.equal(shapeOf(new MeshStandardMaterial(see)).visible, false, JSON.stringify(see));
});

test('a surface that is not drawn from behind does not hide anything from behind', () => {
  for (const side of [BackSide, DoubleSide, new MeshStandardMaterial().side]) assert.equal(shapeOf(new MeshStandardMaterial({ side })).side, side);
});

test('the cabin has its own materials again afterwards, also after an error', () => {
  const scene = new Scene(), box = new BoxGeometry(), dash = new MeshStandardMaterial(), glass = new MeshBasicMaterial({ transparent: true }), one = new Mesh(box, dash), two = new Mesh(box, [dash, glass]), away = new Group().add(new Mesh(box, dash));
  away.visible = false; scene.add(one, two, away);
  asShape(scene, () => {
    assert.notEqual(one.material, dash);
    assert.deepEqual(two.material.map(m => m.visible), [true, false]);
    assert.equal(away.children[0].material, dash); // is not drawn anyway
  });
  assert.throws(() => asShape(scene, () => { throw new Error('no'); }));
  assert.equal(one.material, dash); assert.deepEqual(two.material, [dash, glass]);
});
