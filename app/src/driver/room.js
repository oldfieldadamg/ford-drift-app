// How far the door is from the driver, at every place where an arm may be: read off the cabin's own shape, because every car is narrow somewhere else.
import { Matrix4, Vector3 } from 'three';
import { clamp } from '../physics/util.js';

const CELL = 0.5, NEAR = 2, FREE = 9; // nearer to the driver's middle than NEAR is the seat; FREE: nothing there

/** at: x and y of the first cell, n: how many along x and y, far: for each cell, x first, how far from the plane through the driver's eyes the door is. way: 1 if it is on the driver's right. */
export function roomOf({ at, n, far, way }) {
  /** How far a ball of this radius sticks into the door. p: in the car, z0: of the driver's eyes. */
  return (p, z0, r) => {
    const i = Math.round((p.x - at[0]) / CELL), j = Math.round((p.y - at[1]) / CELL);
    let wall = FREE;
    for (let a = Math.max(0, i - 1); a <= Math.min(n[0] - 1, i + 1); a++) for (let b = Math.max(0, j - 1); b <= Math.min(n[1] - 1, j + 1); b++) wall = Math.min(wall, far[a + b * n[0]]);
    return Math.max(0, (p.z - z0) * way + r - wall);
  };
}

/** cabin: what is drawn around the driver, in the car's space; what: which of its meshes count. eye, wheel: places in the car. way: 1 if the door is on the right. */
export function measureRoom(cabin, what, eye, wheel, way) {
  const at = [eye[0] - 1, wheel[1] - 5], n = [Math.ceil((wheel[0] + 1 - at[0]) / CELL) + 1, Math.ceil((wheel[1] + 2.5 - at[1]) / CELL) + 1], far = new Array(n[0] * n[1]).fill(FREE);
  const p = [new Vector3(), new Vector3(), new Vector3()], m = new Matrix4(), end = [at[0] + (n[0] - 1) * CELL, at[1] + (n[1] - 1) * CELL], all = (a, f) => f(a[0]) && f(a[1]) && f(a[2]);
  const visit = (o, from) => {
    if (o.matrixAutoUpdate) o.updateMatrix();
    const to = from.clone().multiply(o.matrix), pos = o.geometry?.getAttribute('position');
    if (pos && what(o)) {
      const idx = o.geometry.getIndex(), count = idx ? idx.count : pos.count;
      for (let i = 0; i + 2 < count; i += 3) {
        for (let k = 0; k < 3; k++) { p[k].fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(to); p[k].z = (p[k].z - eye[2]) * way; }
        if (all(p, a => a.z < NEAR) || all(p, a => a.z > FREE) || all(p, a => a.x < at[0]) || all(p, a => a.x > end[0]) || all(p, a => a.y < at[1]) || all(p, a => a.y > end[1])) continue;
        const cuts = clamp(Math.ceil(Math.max(p[0].distanceTo(p[1]), p[1].distanceTo(p[2]), p[2].distanceTo(p[0])) / (CELL * 0.8)), 1, 40);
        for (let u = 0; u <= cuts; u++) for (let v = 0; v <= cuts - u; v++) {
          const a = u / cuts, b = v / cuts, c = 1 - a - b, z = p[0].z * c + p[1].z * a + p[2].z * b;
          if (z < NEAR) continue;
          const x = Math.round((p[0].x * c + p[1].x * a + p[2].x * b - at[0]) / CELL), y = Math.round((p[0].y * c + p[1].y * a + p[2].y * b - at[1]) / CELL);
          if (x >= 0 && y >= 0 && x < n[0] && y < n[1]) far[x + y * n[0]] = Math.min(far[x + y * n[0]], z);
        }
      }
    }
    for (const c of o.children) visit(c, to);
  };
  for (const c of cabin.children) visit(c, m);
  return { at, n, far, way };
}
