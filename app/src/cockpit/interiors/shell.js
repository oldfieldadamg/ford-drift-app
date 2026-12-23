// The inside of a car whose 3D model is empty: its own body, seen from the driver's seat. So the windows, pillars, bonnet and door mirrors are where the car has them.
import { GLASS, trianglesOf } from '../interior.js';
import { Kit, SOFT } from './kit.js';

/**
 * model: { meta, buffer }. cab: { cowl: x of the foot of the windscreen, sill: y where the doors' windows begin, back: nothing behind this x is needed, mirror: [from x, to x, from z, up to y] of the door mirrors, clear: [from x, to x, up to z, up to y] where nothing may be, for the mirror inside }.
 * Returns { outside: triangles to draw as they are on the car, glass: the windows, lining: 12-number points }. The first two are functions (triangle) => yes or no.
 */
export function shellOf(model, { cowl, sill, back, mirror, clear }, { roof, trim }) {
  const { at, kind } = trianglesOf(model), n = kind.length, outside = new Uint8Array(n), windows = new Uint8Array(n), lining = new Kit();
  for (let t = 0; t < n; t++) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = at.subarray(t * 9, t * 9 + 9), x = (ax + bx + cx) / 3, y = (ay + by + cy) / 3, z = Math.abs(az + bz + cz) / 3, far = Math.max(ax, bx, cx);
    if (kind[t] === GLASS) { windows[t] = far > back && y > sill - 1 && x < cowl + 1; continue; }
    if (x > cowl || (x > mirror[0] && x < mirror[1] && z > mirror[2] && y < mirror[3] && y > sill - 0.6)) { outside[t] = y > sill - 4; continue; }
    if (far < back || y < sill - 0.8 || (x > clear[0] && x < clear[1] && z < clear[2] && y < clear[3])) continue; // hidden by the door panels
    const up = y > sill + (roof.from - sill) * 0.98 ? roof.col : trim;
    lining.tri([ax, ay, az], [bx, by, bz], [cx, cy, cz], up, SOFT);
  }
  return { outside: t => outside[t] === 1, glass: t => windows[t] === 1, lining: lining.a };
}
