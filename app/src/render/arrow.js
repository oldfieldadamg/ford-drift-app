// The orange arrow in the Workshop: it stands before the car and shows which way the game thinks is forward.
import { ConeGeometry, Mesh, MeshBasicMaterial } from 'three';

export function createArrow() {
  const mesh = new Mesh(new ConeGeometry(2.4, 7, 20).rotateZ(-Math.PI / 2), new MeshBasicMaterial({ color: '#ff7a1a' }));
  return { mesh, /** dims: of the car */ before(dims) { mesh.position.set(dims.len / 2 + 8, 4, 0); return mesh; } };
}
