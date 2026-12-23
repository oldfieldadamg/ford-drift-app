// How the lead car in tandem moves since 5.3: along a curve without corners, and it gives way when it is touched. Its speed and drift angle are planned in tandem.js.
import { trackCum } from '../physics/track.js';
import { clamp, wrapPi } from '../physics/util.js';

const ROOM = 38;   // to a car beside it, middle to middle
const LIGHT = 0.4; // of the player's weight in a hit, so the player keeps going

/** The road at distance s from point i: a curve through the track points. { x, y, tx, ty } with the direction. */
export function smoothAt(T, s, i) {
  const n = T.pts.length, cum = trackCum(T), L = T.clen, h = Math.max(1e-6, cum[i + 1] - cum[i]), f = clamp(((s % L) + L) % L - cum[i], 0, h) / h, g = f * f, j = (i + 1) % n;
  const place = k => (2 * g * f - 3 * g + 1) * T.pts[i][k] + (g * f - 2 * g + f) * h * T.tan[i][k] + (3 * g - 2 * g * f) * T.pts[j][k] + (g * f - g) * h * T.tan[j][k];
  const way = k => (6 * g - 6 * f) / h * (T.pts[i][k] - T.pts[j][k]) + (3 * g - 4 * f + 1) * T.tan[i][k] + (3 * g - 2 * f) * T.tan[j][k];
  const dx = way(0), dy = way(1), l = Math.hypot(dx, dy) || 1;
  return { x: place(0), y: place(1), tx: dx / l, ty: dy / l };
}

/** goal: where beside the middle of the road it wants to be. want: drift angle. road: smoothAt() where it is. c: the player, gap: how far behind. */
export function moveLead(T, b, dt, { goal, want, road, c, gap }) {
  const { x, y, tx, ty } = road, hw = T.width / 2;
  if (b.state === 'go' && Math.abs(gap) < 80) { // somebody beside it
    const side = (c.y - y) * tx - (c.x - x) * ty, away = b.lat >= side ? 1 : -1;
    if (Math.abs(side) < hw + 20 && (goal - side) * away < ROOM) goal = clamp(side + away * ROOM, 14 - hw, hw - 14);
  }
  b.latV += ((goal - b.lat) * 4 - b.latV * 4) * dt;
  b.lat = clamp(b.lat + b.latV * dt, -hw - 20, hw + 20);
  b.betaV += ((want - b.beta) * 30 - b.betaV * 11) * dt;
  b.beta += b.betaV * dt;
  b.knockV += (-b.knock * 30 - b.knockV * 9) * dt; // a hit turns it a little, and it catches that
  b.knock += b.knockV * dt;
  b.slant += (Math.atan2(b.latV, Math.max(b.v, 40)) - b.slant) * Math.min(1, 9 * dt); // it points where it goes, but a push does not turn it at once
  const before = b.a;
  Object.assign(b, { x: x - ty * b.lat, y: y + tx * b.lat, vx: tx * b.v - ty * b.latV, vy: ty * b.v + tx * b.latV });
  b.a = Math.atan2(ty, tx) + b.slant + b.beta + b.knock;
  b.av = wrapPi(b.a - before) / Math.max(dt, 1e-4);
}

/** pair: finds out about a hit between the player and this car, and pushes both apart. Returns how hard it was. */
export function touchLead(b, { tx, ty }, pair) {
  const { x, y, vx, vy, av, P } = b;
  b.P = { ...P, mass: (P.mass || 1900) * LIGHT };
  const hard = pair();
  b.P = P;
  const dx = b.x - x, dy = b.y - y, dvx = b.vx - vx, dvy = b.vy - vy;
  b.s += dx * tx + dy * ty;
  b.lat += dy * tx - dx * ty;
  b.v = Math.max(0, b.v + dvx * tx + dvy * ty);
  b.latV += dvy * tx - dvx * ty;
  b.knockV = clamp(b.knockV + b.av - av, -3, 3);
  return hard;
}
