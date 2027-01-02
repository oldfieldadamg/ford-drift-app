// Where a car's wheels go for the player's rim and tyre sizes, and the F1 car's smooth tires. The wheels to choose from are in wheels/.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from 'three';
import { MeshB } from '../world/build/mesh.js';
import { measuring, mounted, sizesOf, tall } from '../physics/tyre-size.js';
import { LINEAR, PLAIN } from './materials.js';

const WHEEL = 3.74; // wheel radius of a model that does not say
const MM = 0.0108; // ride height in millimetres to game units
const LIP = 17.5, OUT = 12, SEAT = 8; // mm: how high a rim's edge stands above its diameter, how far it reaches past the tyre's bead on each side, and how far up the drawn tyre ends, hidden behind that edge

/**
 * wheels: from the model. look: from lookOf(). id: of the car, for its sizes. ride: millimetres.
 * Returns { ride: how far the body goes up, sizes: from sizesOf(), w: [{ size, y centre, r radius, hw half width of the tyre, own and usual: the same and half the rim's width on the rim that the tyre is measured on, rim: where the tyre ends on it, bead: half the rim's width,
 * lip, out: radius and half width of the rim's edge, s and ws: scale of a model's wheel that keeps its own tyre, k: rim share of the radius }] }, in game units.
 */
export function wheelLayout(wheels, look, { id, ride = 0 } = {}) {
  const sizes = sizesOf(id, wheels, look);
  let up = 0;
  const w = wheels.map(wheel => {
    const axle = wheel.x > 0 ? 'front' : 'back', size = sizes.now[axle], [, , d, j] = size, u = sizes.unit[axle], r = tall(size) / 2 * u, disc = d * 12.7;
    up += r - (wheel.y || WHEEL);
    return { size, y: r, r, hw: mounted(size) / 2 * u, own: size[0] / 2 * u, usual: measuring(size) * 12.7 * u, rim: (disc + SEAT) * u, bead: j * 12.7 * u, lip: (disc + LIP) * u, out: (j * 12.7 + OUT) * u, s: r / (wheel.r || WHEEL), ws: mounted(size) / mounted(sizes.stock[axle]), k: (disc + SEAT) * u / r };
  });
  return { ride: wheels.length ? up / wheels.length + ride * MM : 0, sizes, w };
}

/** The F1 car's tire, whose tread is smooth, as 12-number vertices: outer side to +Z, radius and half width 1. k: how much of its radius the rim takes. */
export function slickShape(k) {
  const m = new MeshB(), v = new Vector3(), turn = new Matrix4().makeRotationX(Math.PI / 2);
  m.lathe([[k, -0.94], [0.95, -1], [1, -0.62], [1, 0.62], [0.95, 1], [k, 0.94]], 30, [0.045, 0.045, 0.05], PLAIN);
  for (let i = 0; i < m.a.length; i += 12) { v.fromArray(m.a, i).applyMatrix4(turn).toArray(m.a, i); v.fromArray(m.a, i + 3).transformDirection(turn).toArray(m.a, i + 3); }
  return m.a;
}

/** The same as geometry, for the material PLAIN. */
export function slickGeometry(k) {
  const a = slickShape(k), n = a.length / 12, geometry = new BufferGeometry(), position = new Float32Array(n * 3), normal = new Float32Array(n * 3), color = new Uint16Array(n * 3);
  for (let at = 0; at < n; at++) for (let j = 0; j < 3; j++) {
    position[at * 3 + j] = a[at * 12 + j];
    normal[at * 3 + j] = a[at * 12 + 3 + j];
    color[at * 3 + j] = LINEAR[Math.round(a[at * 12 + 6 + j] * 255)];
  }
  geometry.addGroup(0, n, 0);
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('color', new BufferAttribute(color, 3, true));
  return geometry;
}
