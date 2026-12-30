// The adventure trailer behind the off-road trucks: how it is built, what it weighs and where, and the ball that joins it to the truck. The body on its two wheels is crawler.js's, with the same tyres on the same ground.
// It fits itself to the truck, as builders of such trailers do: the truck's tyres and wheels, wheels as far apart as the truck's, so that they run in its ruts, and a frame as high as its hitch.
// Millimetres and kilograms here: x forwards from its axle, y up from the ground, z to the right. Figures, sources and estimates: docs/trailer.md.
import { v27Contact } from './collide.js';
import { createCrawler } from './crawler.js';
import { dirty } from './grime.js';
import { givesWay } from './smash.js';
import { tyreOf } from './soil.js';
import { MOUNTS } from './truck-mounts.js';

const M = 1000, UNIT = 10.168, G = 9.81; // UNIT: game units in a metre
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Sizes that are the same behind every truck, mm. Overall 130 inches, side boxes 45, nose box 48 x 32: a Turtleback Expedition; the rest is measured in its photos. ball: from the truck's back to the ball, more where a spare wheel hangs over it. tail: its rear bumper. up: how far the wheels can rise. */
export const SIZE = { ball: 250, reach: 2440, tail: -870, back: -620, front: 1030, nose: 1843, high: 870, side: 1143, long: 610, up: 130 };
/** What it weighs and where: [kg, x, height above its floor, long, high, wide]. Empty 840 kg (1,850 lb), as published; how that is shared out is our estimate, with kitchen and water tank in the back half of the box, as they really are. So without its gear 150 lb rest on the ball, as weighed. Below the line: what it carries. */
const LOAD = {
  frame: [170, 600, -50, 3000, 80, 1000], box: [190, 200, 430, 1650, 870, 1200], nose: [45, 1430, 250, 813, 500, 1220], sides: [70, -50, 560, 1143, 460, 1700], kitchen: [90, -200, 350, 800, 500, 600], batteries: [30, 1400, 150, 300, 200, 600], spare: [65, -750, 500, 300, 850, 850], rack: [40, 200, 950, 1650, 150, 1200],
  tent: [64, 200, 1150, 2150, 165, 1270], water: [159, -200, 270, 700, 500, 450], propane: [12, -550, 100, 300, 400, 1500], gear: [90, 700, 300, 1000, 500, 1000],
};
const WHEELS = 140; // kg: both wheels with hubs, brakes and half of the arms

/** How far back the ball is on this truck, mm. m: from truck-mounts.js. */
export const ballAt = m => Math.min(m.back.line[0][1] - SIZE.ball, m.back.spare ? m.back.spare[0] - 130 : 0);
/** Its measures behind this truck, mm. truck: from crawler.js, on the tyres it wears. */
export function layout(truck, id) {
  const m = MOUNTS[id], up = (truck.lifted || 0) * M, hitch = m.back.hitch + up, floor = hitch + 75, R = truck.wheels.radius / UNIT * M, track = truck.wheels.side / UNIT * M, wide = truck.tyre.width * M;
  const shelf = Math.max(floor + 330, 2 * R + SIZE.up); // lower edge of the side boxes: a wheel that rises stays under them
  return { ...SIZE, hitch, floor, R, track, wide, tyre: truck.tyre, box: track - wide / 2 - 90, out: track + wide / 2 - 50, shelf, top: Math.max(floor + SIZE.high, shelf + 460), ballAt: ballAt(m) };
}

/** The trailer as crawler.js wants it. */
export function trailerFor(truck, id) {
  const o = layout(truck, id), items = Object.values(LOAD).map(([kg, x, y, l, h, w]) => [kg, x, o.floor + y, l, h, w]).concat([[WHEELS, 0, o.R, 2 * o.R, 2 * o.R, 0]]);
  const mass = items.reduce((sum, i) => sum + i[0], 0), mean = k => items.reduce((sum, i) => sum + i[0] * i[k], 0) / mass, X = mean(1), Y = mean(2);
  const turns = (a, b, p, q) => items.reduce((sum, i) => sum + i[0] * ((a(i) ** 2 + b(i) ** 2) + (i[p] ** 2 + i[q] ** 2) / 12), 0) / M ** 2, x = i => i[1] - X, y = i => i[2] - Y, none = () => 0;
  const inertia = [turns(y, none, 4, 5) + WHEELS * (o.track / M) ** 2, turns(x, y, 3, 4), turns(x, none, 3, 5) + WHEELS * (o.track / M) ** 2];
  const at = (px, pz, py) => [px / M, -pz / M, py / M], both = (px, pz, py) => [at(px, pz, py), at(px, -pz, py)];
  const under = [...both(o.tail, 450, o.floor - 110), ...both(o.front, 450, o.floor - 76), at(200, 0, o.floor - 76), at(o.nose + 200, 0, o.floor - 76), at(0, 0, o.floor - 160)];
  const points = [...under, ...both(o.tail, o.out, o.floor - 110), at(SIZE.reach - 60, 0, o.hitch - 60), ...both(o.back, o.box, o.top), ...both(o.front, o.box, o.top), ...both(o.nose, SIZE.long, o.floor + 380), ...both(o.nose, SIZE.long, o.floor), ...both(o.back, o.out, o.shelf), ...both(o.back + SIZE.side, o.out, o.shelf), ...both(o.back, o.out, o.top), ...both(o.back + SIZE.side, o.out, o.top), ...both(o.back + 100, 560, o.top + 330), ...both(o.front + 200, 560, o.top + 330)];
  return {
    towed: true, layout: o, mass, cg: Y / M, front: X / SIZE.reach, inertia, inboard: 1, unsprung: WHEELS / mass, rolls: truck.rolls,
    hz: 1.5, travel: [0, 0.23], bar: [0, 0], brake: 1400, cda: 0.5, tyre: truck.tyre, points, under: under.length, hull: [o.back / M, o.nose / M, 2 * o.box / M, (o.floor - 40) / M],
    width: 2 * o.box / M, tall: o.top / M, clear: (o.floor - 40) / M,
    wheels: { front: SIZE.reach / M * UNIT, back: 0, side: truck.wheels.side, radius: truck.wheels.radius },
  };
}

const HOLD = 1.5e6, CALM = 7000; // N/m and N s/m: the ball, the drawbar and the truck's receiver together give a few millimetres under the pulls of a trail. Our own choice, stiff enough not to show
const TOUCH = 3e5, RUB = 6000; // the same for sheet metal against sheet metal, in a jackknife
const WALL = 2e5, SKID = 0.35; // against trees and rocks; friction as in collide.js

const place = (s, p) => [0, 1, 2].map(k => s.X[k] * p[0] + s.Y[k] * p[1] + s.Z[k] * p[2]); // from the centre of gravity
const speed = (s, r) => [s.vx + s.wy * r[2] - s.wz * r[1], s.vy + s.wz * r[0] - s.wx * r[2], s.vz + s.wx * r[1] - s.wy * r[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Boxes, seen from above and with a height, of what can meet when the two fold together: [from, to, half width, low, high], m, each in its own body from the centre of gravity. */
function solids(truck, id, s, t) {
  const m = MOUNTS[id], up = truck.lifted || 0, shift = -s.origin, tail = m.back.line[0][1] / M + shift, corner = m.back.tip[1] / M + shift, o = t.truck.layout, h = v => v / M - t.truck.cg, x = v => v / M - t.origin;
  const high = v => v + up - truck.cg;
  return {
    truck: [[tail, tail + 0.6, m.back.rails / M + 0.12, 0.45, 1.05], [corner, corner + 1.2, m.back.tip[0] / M, 0.45, 1.3], ...(m.back.spare ? [m.back.spare] : []).map(([out, w, l, u]) => [out / M + shift, tail, w / M, l / M, u / M])].map(([a, b, w, l, u]) => [a, b, w, high(l), high(u)]),
    trailer: [[x(o.front), x(o.nose), SIZE.long / M, h(o.floor - 40), h(o.floor + 500)], [x(o.back), x(o.front), o.box / M, h(o.floor), h(o.top)], [x(o.back), x(o.back + SIZE.side), o.out / M, h(o.shelf), h(o.top)]],
  };
}
const corners = ([a, b, w, l, u], x) => [l, (l + u) / 2, u].flatMap(z => [[x === 'front' ? b : a, w, z], [x === 'front' ? b : a, -w, z]]);

/** Joins the trailer t to the truck s: sets what each step of the two does at the ball. ball: { load: N along the drawbar, down: N on the ball, gap: m }. */
export function hitch(s, t, id) {
  const { layout: o } = t.truck, up = s.truck.cg, ours = [o.ballAt / M - s.origin, 0, o.hitch / M - up], its = [SIZE.reach / M - t.origin, 0, o.hitch / M - t.truck.cg], body = solids(s.truck, id, s, t);
  const ball = { load: 0, down: 0, gap: 0, knock: 0, ours, its }, back = []; // back: what the truck's step leaves for the trailer's
  const tails = body.truck.flatMap(b => corners(b, 'back')), noses = [...corners(body.trailer[0], 'front'), ...corners(body.trailer[1], 'front'), ...corners(body.trailer[2], 'front')];
  /** Pushes point p of body a out of the boxes of body b. */
  function meet(a, p, b, boxes, onA, onB) {
    const ra = place(a, p), d = [a.x + ra[0] - b.x, a.y + ra[1] - b.y, a.z + ra[2] - b.z], q = [dot(d, b.X), dot(d, b.Y), dot(d, b.Z)];
    for (const [x0, x1, w, l, u] of boxes) {
      if (q[0] < x0 || q[0] > x1 || Math.abs(q[1]) > w || q[2] < l || q[2] > u) continue;
      const ends = [[q[0] - x0, b.X, b === s ? -1 : 0], [x1 - q[0], b.X, b === t ? 1 : 0], [w - Math.abs(q[1]), b.Y, Math.sign(q[1]) || 1]].filter(e => e[2]), [pen, axis, way] = ends.sort((e, f) => e[0] - f[0])[0], n = axis.map(v => v * way);
      const va = speed(a, ra), vb = speed(b, d), into = (va[0] - vb[0]) * n[0] + (va[1] - vb[1]) * n[1] + (va[2] - vb[2]) * n[2], f = Math.max(0, TOUCH * Math.min(pen, 0.15) - RUB * into);
      ball.knock = Math.max(ball.knock, -into);
      onA(n[0] * f, n[1] * f, n[2] * f, ...ra); onB(-n[0] * f, -n[1] * f, -n[2] * f, ...d);
      return;
    }
  }
  s.ball = push => {
    const a = place(s, ours), b = place(t, its), va = speed(s, a), vb = speed(t, b), later = (...f) => back.push(f);
    const gap = [t.x + b[0] - s.x - a[0], t.y + b[1] - s.y - a[1], t.z + b[2] - s.z - a[2]], f = gap.map((g, k) => HOLD * g + CALM * (vb[k] - va[k])); // pulls the truck to the trailer
    back.length = 0;
    push(f[0], f[1], f[2], ...a); later(-f[0], -f[1], -f[2], ...b);
    ball.gap = Math.hypot(...gap); ball.load = -dot(f, t.X); ball.down = -f[2];
    const along = dot(s.X, t.X);
    if (along < 0.85) { // more than 32 degrees: only then can they touch
      for (const p of tails) meet(s, p, t, body.trailer, push, later);
      for (const p of noses) meet(t, p, s, body.truck, later, push);
    }
  };
  t.walls = [];
  t.ball = push => {
    for (const f of back) push(...f);
    for (const w of t.walls) { // trees and posts beside it
      const v = speed(t, w.r), into = v[0] * w.n[0] + v[1] * w.n[1], f = Math.max(0, WALL * w.deep - 5000 * into), side = v[1] * w.n[0] - v[0] * w.n[1], rub = -Math.sign(side) * Math.min(SKID * f, 3000 * Math.abs(side));
      w.deep -= into * w.dt;
      push(w.n[0] * f - w.n[1] * rub, w.n[1] * f + w.n[0] * rub, 0, ...w.r);
    }
  };
  s.tow = t; t.link = ball;
  return ball;
}

/** Stands the trailer behind the truck. yaw: its own heading, to the left, as in crawler.js. ground(x, y): height in metres. */
export function park(s, t, ground, yaw = Math.atan2(s.X[1], s.X[0])) {
  const { ours, its } = t.link, a = place(s, ours), ball = [s.x + a[0], s.y + a[1], s.z + a[2]], { truck } = t, long = SIZE.reach / M, half = truck.wheels.side / UNIT, c = Math.cos(yaw), n = Math.sin(yaw), ax = ball[0] - c * long, ay = ball[1] - n * long;
  const left = ground(ax - n * half, ay + c * half), right = ground(ax + n * half, ay - c * half), base = (left + right) / 2, rise = (ball[2] - truck.layout.hitch / M - base) / long, lean = (left - right) / 2 / half;
  const len = (...v) => { const l = Math.hypot(...v); return v.map(k => k / l); }, X = len(c, n, rise), side = len(-n, c, lean), k = dot(X, side), Y = len(...side.map((v, i) => v - k * X[i])), Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
  t.turnTo(X, Y, Z);
  const b = place(t, its);
  t.x = ball[0] - b[0]; t.y = ball[1] - b[1]; t.z = ball[2] - b[2];
  t.vx = s.vx; t.vy = s.vy; t.vz = s.vz; t.wx = t.wy = t.wz = 0;
  for (const h of t.hubs) Object.assign(h, { u: 0, du: 0, turn: s.speed() / (truck.wheels.radius / UNIT), sx: 0, sy: 0, load: 0, slip: 0 });
}

const ROUND = [[1500, 0.5], [500, 0], [-250, 0]]; // circles along it that meet trees and posts: x in mm, half their width in m, or as wide as its wheels stand
/** Trees, posts and rails that it touches now, for the small steps of dt that follow. */
export function beside(T, t, dt) {
  t.walls.length = 0;
  if (!T.colG) return;
  for (const [px, r] of ROUND) {
    const at = place(t, [px / M - t.origin, 0, 0.7 - t.truck.cg]), x = (t.x + at[0]) * UNIT, y = -(t.y + at[1]) * UNIT, wide = r || t.truck.layout.out / M;
    for (const o of T.colG.get(`${Math.floor(x / T.colC)},${Math.floor(y / T.colC)}`) || []) {
      if (o.loose?.gone) continue;
      const hit = v27Contact(o, x, y, wide * UNIT);
      if (hit && o.loose && givesWay(T, o.loose, { vx: t.vx * UNIT, vy: -t.vy * UNIT }, hit, 0, 0, t.truck.mass || 600)) continue;
      if (hit) t.walls.push({ n: [hit[0], -hit[1]], deep: Math.min(hit[2] / UNIT, 0.5), dt, r: [at[0] - hit[0] * wide, at[1] + hit[1] * wide, at[2]] });
    }
  }
}

/** Mud and dust on it, worked out as on the truck: off its own two wheels and off the truck's back ones in front of it. under: the wheels in soilStep(), the truck's four first. */
export function dirt(sim, c, t, under, dt) {
  const { layout: o } = t.truck, middle = (SIZE.back + SIZE.nose) / 2 / M * UNIT, d = t.dirt ||= { middle, car: { len: (SIZE.nose - SIZE.back) / M * UNIT, wid: 2 * o.out / M * UNIT, towed: { tall: o.top / M } }, crawl: t }, [x, y] = t.middle();
  d.a = -Math.atan2(t.X[1], t.X[0]);
  Object.assign(d, { x: x * UNIT + middle * Math.cos(d.a), y: -y * UNIT + middle * Math.sin(d.a), vx: t.vx * UNIT, vy: -t.vy * UNIT, av: 0 });
  if (t.water) { const [r, l] = t.water.wheels; d.water = { wade: { wheels: [r, l, r, l] } }; }
  const pick = list => [list[4], list[5], list[2], list[3]];
  dirty(sim, d, { wheels: pick(c.soil.wheels) }, pick(under), tyreOf(sim.P), dt);
}

const ASIDE = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]; // radians
/** A trailer for the truck s, hitched and standing behind it; turned aside where a tree or a steep bank is straight behind. T: the track, for what stands on it. */
export function tow(s, id, ground, firm, T) {
  const t = createCrawler(trailerFor(s.truck, id), UNIT, ground, firm), way = Math.atan2(s.X[1], s.X[0]);
  hitch(s, t, id);
  let best = Infinity, yaw = 0;
  for (const off of T ? ASIDE : []) {
    park(s, t, ground, way + off);
    beside(T, t, 1);
    const bad = t.walls.reduce((sum, w) => sum + w.deep * 4, 0) + Math.max(0, 0.95 - t.Z[2]) * 4 + Math.abs(off) * 0.1;
    if (bad < best) { best = bad; yaw = off; }
  }
  park(s, t, ground, way + yaw);
  t.walls.length = 0;
  t.rest = 1;
  return t;
}
