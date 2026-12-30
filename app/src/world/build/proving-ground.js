// What stands on the Truck Proving Ground: the look of each obstacle's ground, water, logs, stakes along the obstacles and a board in front of each. Its heights: physics/proving.js.
import { LOGS, OBSTACLES, placeOf, provingLook } from '../../physics/proving.js';
import { elevAt } from '../../physics/terrain.js';
import { loose } from './capture.js';

const METRE = 10.17, STAKES = 6.9, BOARD = 8.6; // metres from the middle of the road
const WET = [0.3, 0.25, 0.18], BED = [0.36, 0.34, 0.29];
const PACKED = [0.62, 0.51, 0.38], ROCK = [0.5, 0.47, 0.43], WOOD = [0.36, 0.25, 0.15], SAND = [0.77, 0.66, 0.46];
const times = (c, k) => c.map(v => v * k);

/** For measured.js: { colour, m } of a point on the road. d: how far it is from the middle. */
export function surfaceLook(E, x, z, d) {
  const { kind, tone, stone, id, sand } = provingLook(x, z), rut = tone * (1.04 - 0.16 * Math.exp(-(((d - 9.5) / 5) ** 2))); // two tracks, where the wheels go
  const earth = times(kind === 'road' || kind === 'rocks' ? E.asphalt : PACKED, rut), rock = times(ROCK, 0.75 + 0.45 * id);
  return { colour: earth.map((v, i) => { const e = v + (rock[i] - v) * stone; return e + (SAND[i] - e) * sand; }), m: 11 };
}

/** Ground beside and under standing water. over: metres above its surface. */
export function soaked(colour, over, x, z) {
  if (over > 0.1) return colour;
  const damp = Math.min(1, 1 - over / 0.1), under = Math.min(1, Math.max(0, -over / 0.15)), spot = Math.sin(x * 1.27 + z * 7.7) * 43758.5453, id = spot - Math.floor(spot);
  return colour.map((v, i) => { const e = v + (WET[i] - v) * damp * 0.8; return e + (BED[i] * (0.75 + 0.4 * id) - e) * under; });
}

export function buildProvingGround(X) {
  const { T, main, rec } = X, heading = o => (o.back ? Math.PI : 0), boards = [];
  rec.off++;
  for (const [a, b] of LOGS.lines) { // round, lying half in the ground
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, n = 14, r = LOGS.radius, up = 0.3;
    const at = (end, k) => { const w = k / n * 2 * Math.PI; return [end[0] - dz * Math.cos(w) * r, up + Math.sin(w) * r, end[1] + dx * Math.cos(w) * r]; };
    const normal = k => { const w = k / n * 2 * Math.PI; return [-dz * Math.cos(w), Math.sin(w), dx * Math.cos(w)]; };
    for (let k = 0; k < n; k++) {
      const [p, q, s, t] = [at(a, k), at(b, k), at(b, k + 1), at(a, k + 1)], u = normal(k), v = normal(k + 1);
      X.flat.v(p, u, WOOD, 0); X.flat.v(q, u, WOOD, 0); X.flat.v(s, v, WOOD, 0); X.flat.v(p, u, WOOD, 0); X.flat.v(s, v, WOOD, 0); X.flat.v(t, v, WOOD, 0);
      for (const [end, way] of [[a, -1], [b, 1]]) X.flat.tri([end[0], up, end[1]], at(end, k), at(end, k + 1), times(WOOD, 1.5), 0, [dx * way, 0, dz * way]);
    }
  }
  for (const o of OBSTACLES) {
    const n = Math.max(1, Math.round(o.len / 5));
    for (let k = 0; k <= n; k++) for (const s of [-1, 1]) {
      const [x, z] = placeOf(o, o.at + o.len * k / n, s * STAKES);
      const h = Math.min(0, elevAt(T, x, z));
      loose(X, 'stake', 0, () => { main.box(x, 4 + h / 2, z, 0.9, 10 - h, 0.9, [0.93, 0.93, 0.9], 0); main.box(x, 7.5, z, 1.1, 2.6, 1.1, [1, 0.42, 0.05], 0); });
    }
  }
  rec.off--;
  for (const o of OBSTACLES) { // the board faces who comes along
    boards.push(board(X, ...placeOf(o, o.at - 4, BOARD), heading(o), o.sign));
  }
  X.boards = boards;
}

/** A board on two posts for who comes along this way. text: [title, line below]. size: 1 is 3.3 m wide. Returns it for X.boards. */
export function board(X, x, z, way, text, size = 1, colour = [0.3, 0.31, 0.33]) {
  const turn = -way, c = Math.cos(turn), s = Math.sin(turn), y = elevAt(X.T, x, z), wide = 17 * size, low = y + 11 * size, high = y + 24 * size;
  const at = (along, across, h) => [x + along * c + across * s, h, z - along * s + across * c];
  loose(X, 'sign', turn + Math.PI / 2, () => {
    for (const e of [-1, 1]) { const p = at(0.8, e * (wide - 3), 0); X.main.cyl(p[0], 0, p[2], 0.8 * size, 24 * size, 6, [0.45, 0.46, 0.48], 10); }
    X.flat.box(x + c * 0.5, (low + high) / 2, z - s * 0.5, 0.8, high - low, 2 * wide, colour, 0, turn);
  }, { own: true });
  return { text, corners: [at(0, -wide, low), at(0, wide, low), at(0, wide, high), at(0, -wide, high)], normal: [-c, 0, s] };
}
