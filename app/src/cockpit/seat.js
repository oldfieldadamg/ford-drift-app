// Where the driver sits and what is around them, from the size of the car. No three.js. x is forward, y up, z to the right; 10 units are 1 m.
import { clamp } from '../physics/util.js';

const RIGHT = /\b(toyota|ae86|trueno|levin|supra|chaser|soarer|cresta|mark ?ii|nissan|skyline|silvia|180sx|cefiro|laurel|gt-?r|honda|civic|integra|nsx|s2000|mazda|rx-?[78]|miata|mx-?5|roadster|subaru|impreza|wrx|brz|mitsubishi|lancer|evo|suzuki|daihatsu|lexus|jaguar|aston|land rover|range rover|mini|lotus|mclaren|bentley|rolls|tvr|vauxhall|caterham|morgan|holden)\b/i;
/** The steering wheel is this much lower than in v4.8, where its rim hid the middle of both dials. */
export const LOWER = 0.6;
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

/** 'left' or 'right': as the car file says, or from the name. car: sim.state.car. */
export const sideOf = car => (['left', 'right'].includes(car.pkg?.seat) ? car.pkg.seat : car.pkg && RIGHT.test(car.name || '') ? 'right' : 'left');
/** Formula cars have no roof and no dash. */
export const isOpen = car => car.kind === 'open' || (!car.builtin && /\bF[1-4]\b|formula|indy ?car|open[ -]?wheel/i.test(car.name || ''));

/** The live game's v32Geo: the eye (ex, ey, ez), the steering wheel, the place the dice hang from, half the inner width (wi). */
export function seatFor(car) {
  const L = car.len || 52, W = Math.max(car.wid || 22, 12), H = car.h || 14, open = isOpen(car);
  const ey = open ? clamp(H * 0.75, 7, 14) : clamp(H * 0.78, 7, 26), ex = -L * 0.08, ez = open ? 0 : W * 0.2 * (sideOf(car) === 'right' ? 1 : -1), wi = open ? 2 : Math.min(W * 0.36, 8);
  return {
    L, W, H, open, ex, ey, ez, wi, wheel: open ? [ex + 3.7, ey - 2, 0] : [ex + 5.3, ey - 4.25 - LOWER, ez], tilt: open ? 0.22 : -0.22, lock: open ? 1.6 : 4.2,
    anchor: [ex + 5.75, ey + 0.88, 0], bonnetY: clamp(H * 0.6, 4, ey - 2.6),
  };
}

/** The mirrors: middle of the glass p, size, unit axes F (away from the driver) and R, and the camera behind each: cam, dir, fov in degrees, res in pixels. */
export function mirrorsOf(q) {
  const list = [];
  if (q.open) {
    const z = Math.min(q.W * 0.32, 6.4);
    for (const s of [-1, 1]) list.push({ id: s < 0 ? 'l' : 'r', p: [q.ex + 8.4, q.ey - 1, s * z], w: 2, h: 0.8, dir: [-1, 0, s * 0.22], fov: 13, res: [256, 106] });
  } else {
    list.push({ id: 'rear', p: [q.ex + 5.48, q.ey + 1.38, 0], w: 2.7, h: 0.8, cam: [q.ex, q.ey + 0.6, 0], dir: [-1, -0.02, 0], fov: 15, res: [512, 152] });
    const z = q.W / 2 + 0.4;
    for (const s of [-1, 1]) list.push({ id: s < 0 ? 'l' : 'r', p: [q.ex + 7.6, q.ey - 1.15, s * z], w: 1.7, h: 1.1, dir: [-1, 0, s * 0.28], fov: 22, res: [256, 166] });
  }
  for (const m of list) {
    m.F = unit([m.p[0] - q.ex, 0, m.p[2] - q.ez]);
    m.R = [-m.F[2], 0, m.F[0]];
    m.cam ||= m.p.map((v, i) => v + m.F[i] * 0.6);
  }
  return list;
}
