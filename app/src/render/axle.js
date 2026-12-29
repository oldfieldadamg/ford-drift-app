// A rigid axle: a beam between two wheels that goes up, down and leans with both of them. It does not turn with either.
import { Group } from 'three';

/** mesh: the beam, in the car's own place. pair: the two wheels it carries, from car.js, whose hubs have been placed. rest: the height of their middles in the model. */
export function createAxle(mesh, pair, rest) {
  const group = new Group(), [left, right] = [...pair].sort((a, b) => a.z - b.z), middle = (left.z + right.z) / 2;
  mesh.position.y -= rest;
  mesh.position.z -= middle;
  group.name = 'axle';
  group.add(mesh);
  return {
    group,
    update(seen) {
      const [a, b] = [left.hub.position.y, right.hub.position.y];
      group.visible = !!seen;
      group.position.set(0, (a + b) / 2, middle);
      group.rotation.x = -Math.atan2(b - a, right.z + right.middle - left.z - left.middle);
    },
  };
}
