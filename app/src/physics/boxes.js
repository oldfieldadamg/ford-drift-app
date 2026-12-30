// Cars as they are drawn from above, as boxes: whether two of them touch, where, and what the hit does to both. For the traffic of a town (modes/traffic.js), where cars stand and drive close to each other; the three circles of collide.js stick out at the sides and miss the corners.
// A box: { x, y, ux, uy, long, wide }: its middle, the direction it faces and half its size.

const across = (b, nx, ny) => b.long * Math.abs(b.ux * nx + b.uy * ny) + b.wide * Math.abs(-b.uy * nx + b.ux * ny);

/** The box of a car. o: { x, y, a, body: { front, back, side } }, how far it reaches from the point it turns about. grow: a margin around it. */
export function boxOf(o, out = {}, grow = 0) {
  const { front, back, side } = o.body, mid = (front - back) / 2;
  out.ux = Math.cos(o.a); out.uy = Math.sin(o.a);
  out.x = o.x + out.ux * mid; out.y = o.y + out.uy * mid;
  out.long = (front + back) / 2 + grow; out.wide = side + grow;
  return out;
}

/** Do two boxes overlap? */
export function overlap(A, B) {
  const dx = B.x - A.x, dy = B.y - A.y;
  for (const [nx, ny] of [[A.ux, A.uy], [-A.uy, A.ux], [B.ux, B.uy], [-B.uy, B.ux]]) if (Math.abs(dx * nx + dy * ny) >= across(A, nx, ny) + across(B, nx, ny)) return false;
  return true;
}

/** Where two boxes touch: { nx, ny, deep, points: [[x, y, share]] } with the direction from A to B in which they are pushed apart, or null. */
export function touch(A, B) {
  const dx = B.x - A.x, dy = B.y - A.y; let best = null;
  for (const [of, axis, nx, ny] of [[A, 0, A.ux, A.uy], [A, 1, -A.uy, A.ux], [B, 0, B.ux, B.uy], [B, 1, -B.uy, B.ux]]) {
    const d = dx * nx + dy * ny, deep = across(A, nx, ny) + across(B, nx, ny) - Math.abs(d);
    if (deep <= 0) return null;
    if (!best || deep < best.deep - 1e-3) best = { of, axis, deep, nx: d < 0 ? -nx : nx, ny: d < 0 ? -ny : ny };
  }
  // the edge of the other box that faces this one, cut to the length of the side it hits
  const { of, axis, deep, nx, ny } = best, flat = of, other = of === A ? B : A, s = of === A ? 1 : -1, [fx, fy] = [nx * s, ny * s];
  const u = other.ux * fx + other.uy * fy, w = -other.uy * fx + other.ux * fy, end = Math.abs(u) > Math.abs(w), side = -Math.sign(end ? u : w) || 1;
  const [ex, ey] = end ? [other.ux, other.uy] : [-other.uy, other.ux], [gx, gy] = end ? [-other.uy, other.ux] : [other.ux, other.uy], half = end ? other.wide : other.long, reach = end ? other.long : other.wide;
  const mx = other.x + ex * side * reach, my = other.y + ey * side * reach, tx = -fy, ty = fx, room = axis ? flat.long : flat.wide, face = axis ? flat.wide : flat.long, along = gx * tx + gy * ty, at = (mx - flat.x) * tx + (my - flat.y) * ty;
  let ends = [-half, half];
  if (Math.abs(along) > 1e-6) { const [p, q] = [(-room - at) / along, (room - at) / along].sort((a, b) => a - b); ends = [Math.max(-half, p), Math.min(half, q)]; }
  const points = ends.map(k => { const x = mx + gx * k, y = my + gy * k; return [x, y, face - ((x - flat.x) * fx + (y - flat.y) * fy)]; }).filter(p => p[2] > -1e-3);
  if (!points.length) points.push([mx, my, deep]);
  return { nx, ny, deep, points };
}

/** Round things: a pole or a trunk { x, z, r }. The same answer as touch(), from the box to the pole. */
export function touchRound(A, { x, z, r }) {
  const dx = x - A.x, dy = z - A.y, u = dx * A.ux + dy * A.uy, w = -dx * A.uy + dy * A.ux, cu = Math.max(-A.long, Math.min(A.long, u)), cw = Math.max(-A.wide, Math.min(A.wide, w));
  let nu = u - cu, nw = w - cw, d = Math.hypot(nu, nw), deep = r - d;
  if (deep <= 0) return null;
  if (d < 1e-6) { const eu = A.long - Math.abs(u), ew = A.wide - Math.abs(w); [nu, nw, deep] = eu < ew ? [Math.sign(u) || 1, 0, eu + r] : [0, Math.sign(w) || 1, ew + r]; d = 1; } // its middle is inside
  nu /= d; nw /= d;
  return { nx: nu * A.ux - nw * A.uy, ny: nu * A.uy + nw * A.ux, deep, points: [[A.x + cu * A.ux - cw * A.uy, A.y + cu * A.uy + cw * A.ux, deep]] };
}

const RUB = 0.4; // paint, plastic and sheet metal against each other: 0.3 to 0.5
/** Bumpers give back about 0.4 of a touch at walking pace; the faster, the more is crushed and the less comes back. */
const back = v => Math.max(0.05, 0.4 - v / 600);

/** What a hit does to both. A, B: { x, y, vx, vy, av, mass, turn }, turn: its moment of inertia. B without mass stands like a wall. Returns how fast they met, in units a second. */
export function bounce(A, B, hit) {
  const { nx, ny, points } = hit, tx = -ny, ty = nx, a = 1 / A.mass, b = B.mass ? 1 / B.mass : 0, ia = 1 / A.turn, ib = B.mass ? 1 / B.turn : 0;
  const met = points.map(([px, py]) => {
    const ax = px - A.x, ay = py - A.y, bx = b ? px - B.x : 0, by = b ? py - B.y : 0, an = ax * ny - ay * nx, bn = bx * ny - by * nx, at = ax * ty - ay * tx, bt = bx * ty - by * tx;
    const speed = () => [(b ? B.vx - B.av * by : 0) - (A.vx - A.av * ay), (b ? B.vy + B.av * bx : 0) - (A.vy + A.av * ax)], v = speed(), vn = v[0] * nx + v[1] * ny;
    return { an, bn, at, bt, speed, vn, want: vn < 0 ? -back(-vn) * vn : 0, n: 0, t: 0, kn: a + b + an * an * ia + bn * bn * ib, kt: a + b + at * at * ia + bt * bt * ib };
  });
  const worst = Math.max(0, ...met.map(m => -m.vn));
  if (!worst) return 0;
  const push = (j, x, y, ra, rb) => { A.vx -= x * j * a; A.vy -= y * j * a; A.av -= ra * j * ia; if (b) { B.vx += x * j * b; B.vy += y * j * b; B.av += rb * j * ib; } };
  for (let round = 0; round < 4; round++) for (const m of met) {
    let v = m.speed(), was = m.n;
    m.n = Math.max(0, was + (m.want - (v[0] * nx + v[1] * ny)) / m.kn); push(m.n - was, nx, ny, m.an, m.bn);
    v = m.speed(); was = m.t;
    m.t = Math.max(-RUB * m.n, Math.min(RUB * m.n, was - (v[0] * tx + v[1] * ty) / m.kt)); push(m.t - was, tx, ty, m.at, m.bt);
  }
  return worst;
}
