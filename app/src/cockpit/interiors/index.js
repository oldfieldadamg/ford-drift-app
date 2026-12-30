// The interiors drawn by hand, for cars whose 3D model is empty inside. Each file says where the driver sits, what the windows and mirrors are, and builds the shapes.
import { Kit, METAL, SOFT, GLOSS, frame, rounded } from './kit.js';
import { darkHorse, darkHorseSC } from './dark-horse.js';
import { shellOf } from './shell.js';

const PLANS = { mustang: darkHorseSC, ford_mustang_dark_horse_2024: darkHorse };
const LATER = { f150_raptor_r: () => import('./raptor.js').then(m => m.raptor) }; // loaded with the car, the start download is full
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

/** Before planOf() is asked about a car. */
export async function furnish(id) { if (Object.hasOwn(LATER, id)) PLANS[id] ||= await LATER[id](); }

export const planOf = id => (Object.hasOwn(PLANS, id) ? PLANS[id] : undefined);

/** Like mirrorsOf() in seat.js, but where this car has them. */
export function mirrorsIn({ seat: q, mirrors: { rear, side } }) {
  const [x, y, z] = side.p, list = [{ id: 'rear', ...rear, cam: [q.ex, q.ey + 0.6, 0], dir: [-1, -0.02, 0], fov: 15, res: [512, 152] }];
  for (const s of [-1, 1]) list.push({ id: s < 0 ? 'l' : 'r', p: [x, y, s * z], w: side.w, h: side.h, dir: [-1, 0, s * 0.28], fov: 22, res: [256, Math.round(256 * side.h / side.w / 2) * 2] });
  for (const m of list) {
    m.F = unit([m.p[0] - q.ex, 0, m.p[2] - q.ez]);
    if (m.id !== 'rear') m.F = unit([m.F[0] * 0.5 + 0.5, 0, m.F[2] * 0.5]); // lies in its housing, half turned to the driver
    m.R = [-m.F[2], 0, m.F[0]];
    m.cam ||= m.p.map((v, i) => v + m.F[i] * 0.6);
  }
  return list;
}

/** The glass of a mirror, with the picture the wrong way round, as in a mirror. */
function glassOf({ p, F, R, w, h }) {
  const k = new Kit(), at = (r, u) => [p[0] + R[0] * r * w / 2, p[1] + u * h / 2, p[2] + R[2] * r * w / 2];
  k.quad(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1), [1, 1, 1], 13, F.map(v => -v), [1, 0, 0, 1]);
  return k.a;
}
function housing({ p, F, w, h }) { // of the mirror inside, with its foot on the windscreen
  const k = new Kit(), f = frame(p, { turn: -Math.atan2(F[2], F[0]) });
  k.panel(f.moved(0, 0, -0.02), rounded(w + 0.16, h + 0.16, 0.16), [0.06, 0.06, 0.066], { deep: 0.35, soft: 0.05 });
  k.tube([f.at(0, 0.1, -0.3), f.at(0, 0.35, -0.7), f.at(0, 0.75, -1.05)], 0.12, [0.06, 0.06, 0.066], SOFT);
  k.panel(f.moved(0, -h / 2 - 0.045, 0.02), rounded(0.2, 0.05, 0.02, 2), [0.3, 0.3, 0.32], { mat: METAL, deep: 0.05, soft: 0.01 });
  k.panel(f.moved(0, 0, -0.01), rounded(w + 0.05, h + 0.05, 0.1), [0.02, 0.02, 0.024], { mat: GLOSS, deep: 0, soft: 0 });
  return k.a;
}

/** Everything for one car. q: from seatFor(), for the sizes. */
export function interiorOf(plan, model, q) {
  const mirrors = mirrorsIn(plan), shell = shellOf(model, plan.shell, plan.colours);
  return { q: { ...q, ...plan.seat }, mirrors, shell, cab: plan.cab().concat(housing(mirrors[0])), wheel: plan.wheel(), glass: Object.fromEntries(mirrors.map(m => [m.id, glassOf(m)])), gauges: plan.gauges, centre: plan.centre };
}
