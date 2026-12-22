// How the drone flies in a replay. The whole run is known, so its way is worked out beforehand, like a pilot who has walked the course.
// The style is that of chase drones at drift events: very close and low, one long take, round the car from the door to the nose to the tail, through the smoke, leaning into its own turns.
import { clamp, wrapPi } from '../physics/util.js';
import { JUMP, RATE, between } from './recording.js';

const RAD = Math.PI / 180, G = 99.6, LENGTH = 52; // LENGTH: the car the distances below are for
const CLOSEST = 38; // and never closer than this, whatever happens
const LOOSE = 6; // units the car may be off that way
const NEAREST = 45, LOWEST = 8, OTHER_CAR = 44; // how close it comes: to the middle of the car, to the ground, to the lead car
// turn: degrees from where the car is going, 0 in front and 180 behind, on the outside of the slide (minus: the inside). sweep: how far it goes round during the shot.
const SHOTS = {
  start: { turn: 155, far: 150, high: 50, fov: 60 },
  tail: { turn: 162, far: 78, high: 20, fov: 72 },
  door: { turn: 112, far: 64, high: 14, fov: 78 },
  nose: { turn: 38, far: 88, high: 15, fov: 66 },
  inside: { turn: -62, far: 72, high: 12, fov: 72 },
  round: { turn: 160, sweep: -125, far: 78, high: 22, fov: 72 },
  above: { turn: 140, far: 120, high: 105, fov: 56 },
};
const SLIDING = ['door', 'nose', 'round', 'inside', 'tail', 'above'], ROLLING = ['tail', 'nose', 'above', 'door'];
const ASIDE = 0.2; // how far it looks past the player's car to the lead car: about 11 degrees
const ROUNDS = 4; // of looking the way over again
const SPINNING = 0.9; // radians per second
const LONG = 4.5; // seconds: "every few moments, make something happen"

/** The mean around every number, weighted by a bell of this many seconds. */
function smooth(list, seconds) {
  const reach = Math.ceil(seconds * RATE * 2.5), n = list.length, w = Array.from({ length: reach + 1 }, (_, k) => Math.exp(-0.5 * (k / (seconds * RATE)) ** 2));
  return Float64Array.from(list, (_, i) => {
    let sum = list[i], all = 1;
    for (let k = 1; k <= reach; k++) { // at the ends it goes on as straight as it came
      const lo = i - k >= 0 ? list[i - k] : 2 * list[0] - list[Math.min(n - 1, k - i)], hi = i + k < n ? list[i + k] : 2 * list[n - 1] - list[Math.max(0, 2 * (n - 1) - i - k)];
      sum += w[k] * (lo + hi);
      all += 2 * w[k];
    }
    return sum / all;
  });
}
/** The least (or most) within so many seconds, so that the drone has moved before it has to. */
function around(list, seconds, best) {
  const reach = Math.round(seconds * RATE);
  return Float64Array.from(list, (_, i) => { let v = list[i]; for (let k = Math.max(0, i - reach); k <= Math.min(list.length - 1, i + reach); k++) v = best(v, list[k]); return v; });
}

/**
 * One stretch without a jump. frames: from recording.js. first: the run begins here.
 * free(from, to): can the drone be at `to` and see `from`? Both are [x, height, y]. ground(x, y): height. ceiling(x, y): how far over the car it may be when the car is there.
 */
function stretch(frames, { size, ground, ceiling, free, first }) {
  const n = frames.length, column = f => Float64Array.from(frames, f);
  const cx = smooth(column(f => f.x), 0.2), cy = smooth(column(f => f.y), 0.2), cz = smooth(column(f => f.z), 0.25);
  let heading = frames[0].a;
  const way = smooth(column(f => (heading += wrapPi((f.sp > 40 ? Math.atan2(f.vy, f.vx) : f.a) - heading))), 0.4);
  // Round and round on one spot, the drone goes along only slowly, or everything but the car would be a blur.
  let extra = 0;
  for (let i = 1, was = way[0]; i < n; i++) {
    const by = way[i] - was, pace = Math.abs(by) * RATE;
    was = way[i];
    if (pace > SPINNING) extra += by * (1 - SPINNING / pace); else { const back = Math.round(extra / 2 / Math.PI) * 2 * Math.PI - extra; extra += clamp(back, -1 / RATE, 1 / RATE); }
    way[i] -= extra;
  }
  const slide = smooth(column(f => (f.sp > 60 ? wrapPi(Math.atan2(f.vy, f.vx) - f.a) : 0)), 0.5);

  // What to film when.
  const turn = new Float64Array(n), far = new Float64Array(n), high = new Float64Array(n), fov = new Float64Array(n), count = { SLIDING: 0, ROLLING: 0 };
  let side = 1, until = 0, from = 0, shot, before;
  for (let i = 0; i < n; i++) {
    if (Math.abs(slide[i]) > 0.15) side = Math.sign(slide[i]); // the nose points into the bend, so this is the outside
    if (i >= until) {
      const len = Math.round(LONG * RATE), ahead = slide.subarray(i, i + len), sliding = ahead.filter(v => Math.abs(v) > 0.2).length > ahead.length * 0.4;
      const kind = sliding ? 'SLIDING' : 'ROLLING', list = sliding ? SLIDING : ROLLING;
      let name = list[count[kind]++ % list.length];
      if (name === shot) name = list[count[kind]++ % list.length];
      from = i;
      shot = first && i === 0 ? 'start' : name;
      until = i + (shot === 'start' ? Math.round(1.5 * RATE) : len);
    }
    const s = SHOTS[shot], want = (s.turn + (s.sweep || 0) * (i - from) / (until - from)) * RAD * side;
    turn[i] = before = before === undefined ? want : before + wrapPi(want - before); // the short way round
    [far[i], high[i], fov[i]] = [s.far * size, s.high * size, s.fov];
  }
  const angle = smooth(turn, 0.65), reach = smooth(far, 0.6), up = smooth(around(high.map((h, i) => Math.min(h, ceiling(cx[i], cy[i]))), 0.6, Math.min), 0.45), lens = smooth(fov, 0.6);

  // Where something is in the way: closer to the car, or along the road, and over the lead car.
  const share = new Float64Array(n), swing = new Float64Array(n), rise = new Float64Array(n);
  const spot = (i, k, by) => { const a = way[i] + angle[i] + by, d = Math.max(NEAREST * size, reach[i] * k); return [cx[i] + Math.cos(a) * d, cy[i] + Math.sin(a) * d]; };
  const clear = (i, k, by) => { const [x, y] = spot(i, k, by); return free([cx[i], cz[i] + 10, cy[i]], [x, Math.max(cz[i] + up[i], ground(x, y) + LOWEST), y]); };
  const nearest = i => clamp(NEAREST * size / reach[i], 0, 1);
  for (let i = 0; i < n; i++) {
    const least = nearest(i), along = Math.round(angle[i] / Math.PI) * Math.PI - angle[i]; // the road is free in front of the car and behind it
    let best;
    for (const by of [0, 0.3, 0.6, 0.85]) {
      for (let q = 0; q < 4 && !best; q++) { const k = 1 - (1 - least) * q / 3; if (clear(i, k, along * by)) best = [k, along * by]; }
      if (best) break;
    }
    [share[i], swing[i]] = best || [least, along];
    const { lead } = frames[i], [x, y] = spot(i, share[i], swing[i]);
    rise[i] = Math.max(0, best ? 0 : 25, lead && Math.hypot(lead.x - x, lead.y - y) < OTHER_CAR + 12 ? 34 - up[i] : 0);
  }
  // Smoothing cuts corners, so the way is flown and looked at again: wherever it still meets something, the drone goes further along the road, and then higher.
  let ex, ey, ez;
  for (let round = 0; ; round++) {
    const near = smooth(around(share, 0.4, Math.min), 0.3), aside = smooth(swing, 0.35), lift = smooth(around(rise, 0.5, Math.max), 0.3), x = new Float64Array(n), y = new Float64Array(n), floor = new Float64Array(n);
    for (let i = 0; i < n; i++) { [x[i], y[i]] = spot(i, near[i], aside[i]); floor[i] = Math.max(cz[i] + up[i] + lift[i], ground(x[i], y[i]) + LOWEST); }
    [ex, ey, ez] = [smooth(x, 0.15), smooth(y, 0.15), smooth(around(floor, 0.15, Math.max), 0.15)];
    if (round === ROUNDS) break;
    let bad = 0;
    const reachOut = Math.round(0.3 * RATE), before = swing.slice();
    for (let i = 0; i < n; i++) {
      if (free([cx[i], cz[i] + 10, cy[i]], [ex[i], ez[i], ey[i]])) continue;
      bad++;
      const along = Math.round(angle[i] / Math.PI) * Math.PI - angle[i];
      for (let k = Math.max(0, i - reachOut); k <= Math.min(n - 1, i + reachOut); k++) { swing[k] = before[k] + (along - before[k]) * 0.5; if (round > 1 && ceiling(cx[k], cy[k]) === Infinity) rise[k] = Math.max(rise[k], 15 * round); }
    }
    if (!bad) break;
  }

  // A crash throws the car off the smooth way the drone reckons with: then it is thrown along, and keeps its distance.
  const sx = smooth(cx, 0.15), sy = smooth(cy, 0.15);
  frames.forEach((f, i) => {
    const rx = f.x - sx[i], ry = f.y - sy[i], along = Math.max(0, 1 - LOOSE / (Math.hypot(rx, ry) || 1));
    ex[i] += rx * along;
    ey[i] += ry * along;
    const dx = ex[i] - f.x, dy = ey[i] - f.y, d = Math.hypot(dx, dy, ez[i] - f.z), more = CLOSEST * size / d;
    if (more > 1) { ex[i] = f.x + dx * more; ey[i] = f.y + dy * more; ez[i] = f.z + (ez[i] - f.z) * more; }
  });

  // Where it looks: at the car, a little ahead of it, and at both cars when they are close.
  const aim = (of, value) => smooth(Float64Array.from(frames, (f, i) => {
    const l = f.lead;
    if (!l) return value(f);
    const d = Math.hypot(l.x - f.x, l.y - f.y) || 1, most = Math.hypot(ex[i] - f.x, ey[i] - f.y) * ASIDE / d; // the player's car stays near the middle
    return value(f) + (of(l) - of(f)) * Math.min(0.25, most) * clamp((260 - d) / 120, 0, 1);
  }), 0.12);
  const tx = aim(f => f.x, f => f.x + f.vx * 0.02), ty = aim(f => f.y, f => f.y + f.vy * 0.02), tz = aim(f => f.z, f => f.z + 6);
  frames.forEach((f, i) => { // and the car never leaves the middle of the picture by more than about 14 degrees
    const off = [tx[i] - f.x, ty[i] - f.y, tz[i] - f.z - 6], most = Math.hypot(ex[i] - f.x, ey[i] - f.y, ez[i] - f.z) * 0.25, k = Math.min(1, most / (Math.hypot(...off) || 1));
    [tx[i], ty[i], tz[i]] = [f.x + off[0] * k, f.y + off[1] * k, f.z + 6 + off[2] * k];
  });
  const lean = smooth(Float64Array.from(ex, (_, i) => {
    const p = clamp(i, 1, Math.max(1, n - 2)), ax = n < 3 ? 0 : (ex[p + 1] - 2 * ex[p] + ex[p - 1]) * RATE * RATE, ay = n < 3 ? 0 : (ey[p + 1] - 2 * ey[p] + ey[p - 1]) * RATE * RATE;
    const fx = tx[i] - ex[i], fy = ty[i] - ey[i], d = Math.hypot(fx, fy) || 1;
    return clamp((ay * fx - ax * fy) / d / G * 0.4, -0.35, 0.35);
  }), 0.25);
  return frames.map((_, i) => ({ eye: [ex[i], ez[i], ey[i]], target: [tx[i], tz[i], ty[i]], fov: lens[i], roll: lean[i] }));
}

/** The whole flight: one view per picture. size: length of the car. */
export function planFlight(frames, { len = LENGTH, ground = () => 0, ceiling = () => Infinity, free = () => true } = {}) {
  const out = [], size = clamp(len / LENGTH, 0.8, 1.6);
  let from = 0;
  for (let i = 1; i <= frames.length; i++) {
    if (i < frames.length && Math.hypot(frames[i].x - frames[i - 1].x, frames[i].y - frames[i - 1].y) <= JUMP) continue;
    out.push(...stretch(frames.slice(from, i), { size, ground, ceiling, free, first: from === 0 }));
    from = i;
  }
  return out;
}

const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** The view at this moment, for renderer.draw(). aspect: width over height. An upright phone gets a wider lens, so that the car still fits. */
export function viewAt(flight, frames, seconds, aspect = 1.8, level = false) {
  const { i, t } = between(frames, seconds), a = flight[i], b = flight[i + 1] || a, wide = clamp(1.3 / aspect, 1, 1.75);
  const fov = a.fov + (b.fov - a.fov) * t;
  return { eye: blend(a.eye, b.eye, t), target: blend(a.target, b.target, t), near: 4, fov: 2 * Math.atan(Math.tan(fov / 2 * RAD) * wide) / RAD, roll: level ? 0 : a.roll + (b.roll - a.roll) * t };
}
