// Smoke of sliding tyres on asphalt: how much, where it leaves the tyre and how it moves on. render/smoke.js draws it. What it follows, with sources: docs/smoke.md
import { CAR, WR } from './car-data.js';
import { clamp } from './util.js';

const V4PU = 0.22 * 0.44704, METRE = 1 / V4PU; // metres in a game unit, as in drivetrain.js, which is not loaded yet when this line runs
export const SMOKE = {
  starts: 2.5, full: 13,  // m/s that the rubber slides over the road: the first haze, and as thick as it gets
  warm: 0.18, cool: 0.35, // s until the rubber is hot enough, and until it stops
  wet: 0.4,               // of it on a wet road, which cools the rubber
  rate: 26, more: 16,     // puffs a second from one tyre, and so many more at full smoke
  most: 520,              // puffs in the air, with those of the car in front
  tread: 0.2, wake: 0.3,  // share of the tread's own speed that throws it out behind the tyre, and of the car's speed that its wake drags it along with
  drag: 2.4,              // 1/s: how fast the air stops it
  rise: 0.5,              // m/s that the warm cloud goes on rising
  life: [1.5, 2.4],       // s: a haze, and so much more for thick smoke
};

/** Where a puff is after so many seconds. Those without x0 fly straight on: dust, spray, splashes. Exact at any moment, so a replay needs no steps. */
export function smokeAt(p, l, out = p) {
  if (p.x0 == null) { out.x = p.x + p.vx * (l - p.l); out.y = p.y + p.vy * (l - p.l); out.h = p.h + p.vh * (l - p.l); } else {
    const gone = (1 - Math.exp(-SMOKE.drag * l)) / SMOKE.drag;
    out.x = p.x0 + p.vx * gone + p.wx * l; out.y = p.y0 + p.vy * gone + p.wy * l; out.h = p.h0 + p.vh * gone + SMOKE.rise * METRE * l;
  }
  out.l = l;
  return out;
}

/** How large a puff is: as wide as the tyre at first. It fills the wheel arch at once, stirred by the wheel, then it swells quickly, and more and more slowly. */
export const smokeSize = p => (p.x0 == null ? p.r * (1 + Math.max(0, p.l / p.m) * 1.8) : p.r * (0.1 + 0.13 * (1 - Math.exp(-14 * p.l)) + 0.32 * (1 - Math.exp(-1.5 * p.l)) + 0.15 * p.l));

/** One wheel. at: its middle [x, y], tread: how the rubber that touches the road moves over it, [x, y] in units/s, go: how the car moves there, thick: 0 to 1, ground: { h, sx, sy }: height of the road there and its slope. */
export function puff(random, at, tread, go, thick, ground) {
  const v = Math.hypot(...tread) || 1, some = () => random() - 0.5, stir = (0.5 + 0.7 * thick) * METRE, x = at[0] + tread[0] / v * WR * 0.75 + some() * 2.4, y = at[1] + tread[1] / v * WR * 0.75 + some() * 2.4, h = 1.2 + random();
  return {
    x, y, h: ground.h + h, x0: x, y0: y, h0: ground.h + h, g: ground.h, sx: ground.sx, sy: ground.sy,
    vx: go[0] * SMOKE.wake + tread[0] * SMOKE.tread + some() * 4 * stir, vy: go[1] * SMOKE.wake + tread[1] * SMOKE.tread + some() * 4 * stir, vh: (0.7 + random() * (1 + 2.6 * thick)) * METRE,
    lx: go[0] * 0.6 / (SMOKE.rate + SMOKE.more * thick), ly: go[1] * 0.6 / (SMOKE.rate + SMOKE.more * thick), // drawn out until it meets the next one
    wx: some() * METRE * 0.7, wy: some() * METRE * 0.7, l: 0, m: (SMOKE.life[0] + SMOKE.life[1] * thick) * (0.75 + 0.45 * random()), r: (1.5 + 1.1 * thick) * (0.75 + 0.5 * random()) * METRE, c: WHITE, a: (0.35 + 0.65 * thick) * (0.35 + 1.1 * random()), // it comes in gusts
  };
}
const WHITE = [0.93, 0.93, 0.94];

/**
 * The smoke of one car in this step. parts: where it goes. own: what is kept between steps, an empty object at first.
 * car: { x, y, a, vx, vy, av, car, gh, gp, gr }, slides: for each wheel (front left, front right, back left, back right) the speed of its tread over the road, forwards and to the right in units/s, or nothing
 */
export function smokeOf(sim, parts, own, car, slides, dt) {
  const { random } = sim.env, ca = Math.cos(car.a), sa = Math.sin(car.a), { len = 52, wid = 22 } = car.car || CAR, out = wid / 2 - 2, gp = car.gp || 0, gr = car.gr || 0;
  own.heat ||= [0, 0, 0, 0]; own.due ||= [0, 0, 0, 0];
  const kind = Math.sqrt(sim.P.smoke || 1) * (sim.save.wx.sky === 'rain' ? SMOKE.wet : 1);
  for (let i = 0; i < 4; i++) {
    const s = slides[i], fast = s ? Math.hypot(s[0], s[1]) * V4PU : 0, want = clamp((fast - SMOKE.starts) / (SMOKE.full - SMOKE.starts), 0, 1) ** 0.7 * kind;
    own.heat[i] += (want - own.heat[i]) * Math.min(1, dt / (want > own.heat[i] ? SMOKE.warm : SMOKE.cool));
    const thick = Math.min(1, own.heat[i]);
    if (!s || want <= 0 || thick < 0.03) { own.due[i] = 0; continue; }
    own.due[i] += (SMOKE.rate + SMOKE.more * thick) * dt;
    const f = len * (i < 2 ? 0.3 : -0.3), r = i % 2 ? out : -out;
    for (; own.due[i] >= 1; own.due[i]--) {
      if (parts.length >= SMOKE.most) continue;
      const back = random() * dt, x = car.x + ca * f - sa * r, y = car.y + sa * f + ca * r, go = [car.vx - car.av * (sa * f + ca * r), car.vy + car.av * (ca * f - sa * r)];
      parts.push(puff(random, [x - go[0] * back, y - go[1] * back], [ca * s[0] - sa * s[1], sa * s[0] + ca * s[1]], go, thick, { h: (car.gh || 0) + Math.tan(gp) * f + Math.tan(gr) * r, sx: Math.tan(gp) * ca - Math.tan(gr) * sa, sy: Math.tan(gp) * sa + Math.tan(gr) * ca }));
    }
  }
}

/** The tread speeds of the player's car. vf, vl: its speed forwards and to the right. */
export function slidesOf(c, vf, vl, inp) {
  const rear = [vf - (c.wr ?? vf), vl - (c.av || 0) * (c.car || CAR).len * 0.3];
  if (c.feel) return [0, 1, 2, 3].map(i => { // on the four wheels of road.js: only those that rub off so much that it smokes. rub is 1 where all of the wheel's share of the weight slides
    const rub = c.feel.rub[i], w = i < 2 ? c.wf : c.wr;
    if (!(rub > 0.3)) return undefined;
    const v = [vf - w, vl + (i < 2 ? 1 : -1) * (c.av || 0) * (c.car || CAR).len * 0.3], all = Math.hypot(...v) || 1, k = Math.min(1, (rub - 0.3) / 0.35);
    return [v[0] * k, v[1] * k].map(x => (all > 1 ? x : 0));
  });
  return [undefined, undefined, inp.hand || c.slip > 7 || Math.abs(rear[0]) > 25 ? rear : undefined, inp.hand || c.slip > 7 || Math.abs(rear[0]) > 25 ? rear : undefined];
}
