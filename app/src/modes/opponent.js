// How a race opponent steers since 5.3: the racing line, its own lane at the start, and passing with a plan. Its limits and hits are in race.js.
import { lineGround, lineShape, racingLine } from '../physics/racing-line.js';
import { v27Idx, v27Spc } from '../physics/track.js';
import { clamp, wrapPi } from '../physics/util.js';

const EDGE = 22;    // the middle of the car stays this far from the edge of the road
const BESIDE = 34;  // side by side, middle to middle: a car is 22 wide
const NEAR = 60;    // cars closer than this along the road are beside each other: a car is 52 long
const MERGE = 1500; // it takes about this far to go from its place on the grid to the line

/** o: a car at the start. Remembers its lane. */
export function lineUp(T, o) {
  const [px, py] = T.pts[o.i], [nx, ny] = T.nrm[o.i];
  o.aim = (o.x - px) * nx + (o.y - py) * ny;
  Object.assign(o, { aimV: 0, turn: 0, went: 0, lane: o.aim - racingLine(T)[o.i], pass: null, side: 1 });
}

/** Turns the car for this step. at: { off, vf } its place beside the middle of the road and its speed. Returns the speed that the traffic allows. */
export function steer(T, b, dt, cars, { off, vf }) {
  const line = racingLine(T), spc = v27Spc(T), room = T.width / 2 - EDGE, v = Math.max(0, vf), i = b.i, [px, py] = T.pts[i], [tx, ty] = T.tan[i], [nx, ny] = T.nrm[i];
  b.went += v * dt;
  const ahead = v27Idx(T, i + Math.round((40 + v * 0.35) / spc)), likes = Math.sin(b.wob) * Math.min(8, room * 0.15); // not all in one track
  let goal = clamp(line[ahead] + likes + b.lane * Math.exp(-b.went / MERGE), -room, room), low = -room, high = room, most = Infinity;

  // Who is around, along the road and beside it.
  const around = [];
  for (const o of cars) {
    if (o === b) continue;
    const dx = o.x - b.x, dy = o.y - b.y, along = dx * tx + dy * ty;
    if (along < -110 || along > 80 + v * 0.6) continue;
    const beside = (o.x - px) * nx + (o.y - py) * ny - line[v27Idx(T, i + Math.round(along / spc))] + line[i]; // as if the road were straight
    if (Math.abs(beside) > T.width / 2 + 40) continue;
    around.push({ o, along, beside, speed: o.vx * tx + o.vy * ty });
  }
  const own = around.filter(q => Math.abs(q.along) < NEAR);
  for (const q of own) { if (q.beside > off) high = Math.min(high, q.beside - BESIDE); else low = Math.max(low, q.beside + BESIDE); }

  // The next slower car in the way. The side is chosen once, and kept until it is behind.
  let slow = around.find(q => q.o === b.pass && q.along > -NEAR && q.speed < v + 40);
  if (!slow) {
    slow = around.filter(q => q.along >= NEAR && q.speed < v - 3 && Math.abs(q.beside - goal) < BESIDE).sort((p, q) => p.along - q.along)[0];
    b.pass = slow?.o || null;
    if (slow) {
      const left = room - slow.beside, right = room + slow.beside, fits = Math.min(BESIDE, room);
      b.side = Math.max(left, right) < fits ? 0 : left < fits ? -1 : right < fits ? 1 : Math.abs(off - slow.beside) > 6 ? Math.sign(off - slow.beside) : left > right ? 1 : -1;
    }
  }
  if (slow && b.side) { const beside = slow.beside + b.side * (BESIDE + 4); if ((goal - slow.beside) * b.side < BESIDE + 4) goal = beside; }
  goal = clamp(goal, -room, room);
  goal = low > high ? (low + high) / 2 : clamp(goal, low, high);
  for (const q of around) if (q.along >= 45 && Math.abs(q.beside - off) < 27) most = Math.min(most, Math.max(40, q.speed + (q.along - 72) * 1.5)); // stuck behind: a car length apart

  // Changes of lane are smooth. The line itself is followed without delay.
  const way = goal - line[ahead] - (b.aim - line[i]);
  b.aimV += clamp(way * 5 - b.aimV * 4.5, -170, 170) * dt;
  b.aim += b.aimV * dt + (b.i === b.lastI ? 0 : line[i] - line[b.lastI ?? i]);
  b.lastI = i;
  b.aim = clamp(b.aim, -room, room);

  const far = 45 + v * 0.26, k = v27Idx(T, i + Math.round(far / spc)), there = clamp(line[k] + b.aim - line[i], -room, room);
  const x = T.pts[k][0] + T.nrm[k][0] * there - b.x, y = T.pts[k][1] + T.nrm[k][1] * there - b.y, err = wrapPi(Math.atan2(y, x) - b.a);
  b.turn += (clamp(2 * Math.max(v, 60) * Math.sin(clamp(err, -1.5, 1.5)) / Math.max(40, Math.hypot(x, y)), -3.4, 3.4) - b.turn) * Math.min(1, 14 * dt);
  b.a += (b.turn + (b.av || 0)) * dt;
  b.av = (b.av || 0) * Math.exp(-4 * dt);
  b.steer += (clamp(err * 2.5, -1, 1) - b.steer) * Math.min(1, 8 * dt);
  return most;
}

/** The speed to stay under at each point of the line, braking in time for all that is ahead. side(v): most sideways acceleration at a speed. still: the same without downforce. brake: units/s2, shared with cornering. */
export function lineSpeeds(T, { side, still, brake, top }) {
  const { ds, kap } = lineShape(T), ground = lineGround(T), n = ds.length, speed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.abs(kap[i]), limit = ground ? v => ground.side(i, v, side(v), still) : side;
    let low = 20, high = top;
    if (top * top * k <= limit(top)) low = top;
    else for (let q = 0; q < 16; q++) { const v = (low + high) / 2; if (v * v * k <= limit(v)) low = v; else high = v; }
    speed[i] = low;
  }
  for (let round = 0; round < (T.open ? 1 : 2); round++) for (let i = n - (T.open ? 2 : 1); i >= 0; i--) {
    const v = speed[v27Idx(T, i + 1)], used = Math.min(1, v * v * Math.abs(kap[i]) / (ground ? ground.side(i, v, side(v), still) : side(v)));
    speed[i] = Math.min(speed[i], Math.sqrt(v * v + 2 * (brake * Math.sqrt(Math.max(0.05, 1 - used * used)) + (ground ? Math.max(ground.fall[i], -0.5 * brake) : 0)) * ds[i]));
  }
  return speed;
}
