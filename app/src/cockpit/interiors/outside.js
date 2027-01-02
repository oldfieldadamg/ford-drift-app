// What can be seen of the inside through the windows, from outside, for cars whose 3D model is empty: the interior drawn by hand if there is one, or a plain dash; and seats, rear seats, floor and back wall.
// From the driver's seat none of this is used: see index.js.
import { CLOTH_FROM } from '../../core/cloth-kinds.js';
import { seatFor } from '../seat.js';
import { planOf } from './index.js';
import { Kit, SOFT } from './kit.js';

const BLACK = [0.1, 0.1, 0.108], INLAY = [0.15, 0.15, 0.16], DARK = [0.05, 0.05, 0.055];

/**
 * By the car's id. x forward, y up, z right. room: { space: [back x, front x, lowest y, half the width] and wing, the door mirrors: [back x, front x, from y, from z] }: in the space the inner side of the painted body is dark. half: half the width of floor and dash. door: the lining of the doors: from x, to x, its top and its z. floor: its y. wall: x of the back wall and its top.
 * chairs: only two seats, for a model that has the rest. rear: the seats behind, their place and how high their backs are. shelf: from x, to x and y, under a sloping rear window. small: how tall the front seats are, compared with a truck's.
 */
const CABINS = {
  f150_raptor_r: { room: { space: [-11.2, 17.3, 6.5, 11.6], wing: [10.2, 17, 14.2, 11] }, half: 10.2, door: [-10, 12, 13.6, 10.3], floor: 8.5, wall: [-10.1, 15.2], rear: { x: -7.6, y: 12.1, z: [-6, 0, 6], tall: 0.92, wide: 2.75 }, small: 1 },
  mustang: { room: { space: [-20, 9.4, 2.6, 10.6], wing: [2, 5.5, 10, 10.25] }, half: 8.2, door: [-8.5, 7.5, 9.3, 9], floor: 3.6, wall: [-13.4, 10.7], shelf: [-19.5, -13.2, 10.7], small: 0.92 }, // the SC with its Track Pack has no rear seats
  ford_mustang_dark_horse_2024: { room: { space: [-20, 9.4, 2.6, 10.6], wing: [2, 5.5, 10, 10.25] }, half: 8.2, door: [-8.5, 7.5, 9.3, 9], floor: 3.6, wall: [-13.4, 10.7], rear: { x: -11.4, y: 6.3, z: [-3.3, 3.3], tall: 0.74, wide: 2.5 }, shelf: [-19.5, -13.2, 10.7], small: 0.92 },
  chevrolet_corvette_c8: { room: { space: [-20, 12, 1.6, 10.8], wing: [3.4, 6.8, 9, 10.45] }, half: 8, door: [-7.5, 9, 8.8, 7.6], floor: 2.6, wall: [-7.5, 11.2], small: 0.9 },
  ford_gt_2017: { room: { space: [-9, 1.5, 2.4, 7.4], wing: [4, 6, 8, 9.5] }, chairs: { x: -1.1, y: 3.1, z: 2.874, tall: 0.95, wide: 2.3 } }, // its model has dash, wheel and doors, in the car's paint and without seats
};

/** A closed shape through rings around it: rows of [middle, half across, half deep]. to(across, deep, i): the place in the car. */
function round(k, rows, to, col, n = 14) {
  const ring = ([, a, b], i) => Array.from({ length: n + 1 }, (_, j) => { const w = j / n * Math.PI * 2, c = Math.cos(w), s = Math.sin(w); return to(Math.sign(c) * Math.abs(c) ** 0.6 * a, Math.sign(s) * Math.abs(s) ** 0.6 * b, i); });
  k.loft(rows.map(ring), col);
}

/** x, y: where back and cushion meet. */
function chair(k, x, y, z, tall = 1, wide = 2.35) {
  const seat = [[-0.5, 0.2, 0.05], [-0.4, wide, 0.5], [2.5, wide, 0.6], [4.6, wide * 0.94, 0.55], [5, wide * 0.8, 0.2], [5.02, 0.1, 0.05]];
  round(k, seat, (a, b, i) => [x + seat[i][0], y - 0.35 + b + i * 0.06, z + a], (i, j) => (Math.abs(j - 7) < 2 || j < 2 || j > 12 ? BLACK : INLAY));
  const back = [[-0.5, 0.2, 0.1], [-0.4, wide * 0.96, 0.6], [1.5, wide, 0.7], [3.4, wide * 0.98, 0.62], [4.7, wide * 0.78, 0.48], [5.25, wide * 0.52, 0.3], [5.35, 0.1, 0.05]], lean = h => x - 0.3 - h * 0.27;
  round(k, back, (a, b, i) => { const h = back[i][0] * tall; return [lean(h) + b, y + h, z + a]; }, (i, j) => (j > 1 && j < 6 && i > 0 && i < 4 ? INLAY : BLACK));
  const head = [[5.5, 0.1, 0.05], [5.55, wide * 0.42, 0.34], [6.4, wide * 0.44, 0.4], [6.95, wide * 0.34, 0.26], [7, 0.05, 0.05]];
  round(k, head, (a, b, i) => { const h = head[i][0] * tall; return [lean(h) + 0.25 + b, y + h, z + a]; }, BLACK, 10);
  for (const s of [-1, 1]) k.tube([[lean(5.1 * tall) + 0.05, y + 5.1 * tall, z + s * 0.5], [lean(5.7 * tall) + 0.25, y + 5.7 * tall, z + s * 0.5]], 0.07, [0.3, 0.3, 0.32], SOFT, { sides: 5 });
}

function plainDash(k, { ex, ey, wheel: [wx, wy, wz] }, half) {
  const across = Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * half), row = z => { const by = 0.7 * (z / half) ** 4; return [[ex + 14, ey - 1.6], [ex + 9, ey - 1.75], [ex + 7.2 - by, ey - 2], [ex + 6.8 - by, ey - 2.4], [ex + 7.3 - by, ey - 4.4], [ex + 7.9, ey - 7.5]].map(([x, y]) => [x, y, z]); };
  k.loft(across.map(row), (i, j) => (j > 2 ? DARK : BLACK));
  k.tube([[ex + 7.4, wy + 0.5, wz], [wx, wy, wz]], 0.3, DARK);
}
function plainWheel() {
  const k = new Kit(), R = 1.8;
  k.tube(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [0, R * Math.cos(a), R * Math.sin(a)]; }), 0.18, BLACK, SOFT, { closed: true, up: [1, 0, 0], sides: 8 });
  for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI]) k.tube([[0, 0, 0], [0, R * Math.cos(a), R * Math.sin(a)]], 0.17, INLAY, SOFT, { up: [1, 0, 0], sides: 6 });
  k.box(0.05, 0, 0, 0.4, 1, 1.1, BLACK, SOFT);
  return k.a;
}

/** car: { id, len, wid, h }. Returns undefined, or { room, solid and wheel: 12 numbers a point, at, tilt and lock of the wheel }; without a wheel where the model has its own. */
export function insideOf(car) {
  if (!Object.hasOwn(CABINS, car.id)) return undefined;
  const { chairs } = CABINS[car.id];
  if (chairs) {
    const k = new Kit();
    for (const s of [-1, 1]) chair(k, chairs.x, chairs.y, s * chairs.z, chairs.tall, chairs.wide);
    return { room: CABINS[car.id].room, solid: k.a };
  }
  const { room, half, door, floor, wall: [back, top], rear, shelf, small } = CABINS[car.id], plan = planOf(car.id), q = plan?.seat || seatFor(car), k = new Kit();
  if (plan) k.a = plan.dash(); else plainDash(k, q, half - 0.6);
  if (plan?.chairs) plan.chairs(k); else for (const s of [-1, 1]) chair(k, q.ex - 0.8, q.ey - 6.6 * small, s * Math.abs(q.ez), small);
  if (rear) for (const z of rear.z) chair(k, rear.x, rear.y, z, rear.tall, rear.wide);
  k.quad([back, floor, -half], [q.ex + 9, floor, -half], [q.ex + 9, floor, half], [back, floor, half], DARK, SOFT, [0, 1, 0]);
  k.quad([back, floor, -half], [back, floor, half], [back, top, half - 2], [back, top, 2 - half], BLACK, SOFT, [1, 0, 0]);
  for (const s of [-1, 1]) {
    const [from, to, sill, z] = door, line = (y, out) => [[from, y, s * out], [to, y, s * out]];
    k.loft([line(floor, z - 0.3), line(sill - 2.6, z), line(sill - 2.2, z - 0.7), line(sill - 1.7, z - 0.7), line(sill - 1.4, z), line(sill, z)], i => (i === 2 ? INLAY : BLACK));
  }
  if (shelf) k.quad([shelf[0], shelf[2], 2.4 - half], [shelf[1], shelf[2], 0.8 - half], [shelf[1], shelf[2], half - 0.8], [shelf[0], shelf[2], half - 2.4], BLACK, SOFT, [0, 1, 0]);
  for (let i = 11; i < k.a.length; i += 12) if (k.a[i] >= CLOTH_FROM) k.a[i] = SOFT; // leather and suede are only drawn from the driver's seat
  return { room, solid: k.a, wheel: plan ? plan.wheel() : plainWheel(), at: q.wheel, tilt: q.tilt, lock: q.lock };
}
