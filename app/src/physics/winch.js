// The winch on the front bumper: hooked to a tree ahead or to a ground anchor, it winds the rope in and pulls the truck, in low range (crawler.js). Real figures, so it is strong and slow.
// WARN ZEON 10-S (92815): pull and speed on the first layer of the drum, drum 80 x 229 mm, 100 ft of 3/8 inch rope (quadratec.com). Stretch of the rope: Samson AmSteel-Blue, 0.70% at a fifth of 87 kN (samsonrope.com).
import { terrainAt } from './terrain.js';
import { toast, v26Sub } from './events.js';
import { clamp } from './util.js';

const METRE = 1 / (0.22 * 0.44704), LB = 4.44822, FT = 0.3048 / 60;
const PULLS = [[0, 44], [2000, 17.8], [4000, 12], [6000, 10.7], [8000, 7.5], [10000, 5.6]].map(([lb, ft]) => [lb * LB, ft * FT]); // N, m/s
const ROPE = { long: 30.5, thick: 0.0095, stiff: 0.2 * 87200 / 0.007 }, DRUM = { across: 0.08, wide: 0.229 }; // stiff: N for a stretch of its own length
const NEAR = 2.5, REACH = 30, AHEAD = Math.cos(35 * Math.PI / 180); // m. The rope runs through a fairlead: not further than this to the side
const SPADE = 18; // m ahead: where a ground anchor goes without a tree. It digs itself in as long as the pull comes from low down
const SHOCK = 0.15; // of critical damping, for the stretch of the rope: our own choice, only so that it does not hum

/** How much further out the rope lies than on the first layer, with this much of it on the drum: it pulls so much weaker and winds so much faster. */
export function layer(wound) {
  const turns = Math.floor(DRUM.wide / ROPE.thick), first = DRUM.across + ROPE.thick;
  let k = 0;
  for (let left = wound; ; k++) { left -= Math.PI * (first + 2 * k * ROPE.thick) * turns; if (left <= 0) break; }
  return (first + 2 * k * ROPE.thick) / first;
}
/** Speed of the rope, m/s, under this pull, N. */
export function windsIn(pull, wound) {
  const out = layer(wound), load = pull * out;
  for (let k = 1; k < PULLS.length; k++) if (load <= PULLS[k][0]) { const [a, b] = [PULLS[k - 1], PULLS[k]]; return (a[1] + (b[1] - a[1]) * (load - a[0]) / (b[0] - a[0])) * out; }
  return 0; // more than it can pull: the brake in the drum holds
}

/** What to hook on to: the nearest tree in front (only those the scenery names as trees, not the posts of a tent), or a spade in the ground. In metres, y to the left. */
function anchor(c, T, s) {
  const [f, u] = s.truck.winch, a = (s.truck.wheels.front / METRE) - s.origin + f, x = s.x + s.X[0] * a, y = s.y + s.X[1] * a, flat = Math.hypot(s.X[0], s.X[1]) || 1, cx = s.X[0] / flat, cy = s.X[1] / flat;
  const high = (px, py) => terrainAt(T, px * METRE, -py * METRE, c.gi).h / METRE;
  let best = null, near = REACH;
  for (const o of T.colL || []) {
    if (!o.tree || o.loose?.gone) continue;
    const px = o.x / METRE, py = -o.z / METRE, dx = px - x, dy = py - y, d = Math.hypot(dx, dy), r = o.r / METRE;
    if (r > 1 || d > near || d < NEAR + 1.5 || (dx * cx + dy * cy) / d < AHEAD) continue;
    near = d; best = { x: px - dx / d * r, y: py - dy / d * r, z: high(px, py) + 0.7, what: 'tree', r };
  }
  if (best) return best;
  const px = x + cx * SPADE, py = y + cy * SPADE;
  return { x: px, y: py, z: high(px, py) + (T.rocks ? 0.35 : 0.1), what: T.rocks ? 'rock' : 'spade', r: 0 };
}

/** The rope between the bumper and what it is hooked to. pull() is called in each small step of crawler.js. */
export function createRope(at, from) {
  const rope = {
    at, long: Math.hypot(at.x - from[0], at.y - from[1], at.z - from[2]), load: 0, from: [...from],
    pull(s, x, y, z, push, dt) {
      const dx = at.x - x, dy = at.y - y, dz = at.z - z, d = Math.hypot(dx, dy, dz) || 0.01, was = rope.from, rate = (d - Math.hypot(at.x - was[0], at.y - was[1], at.z - was[2])) / dt;
      was[0] = x; was[1] = y; was[2] = z;
      const wound = Math.max(0, ROPE.long - rope.long), k = ROPE.stiff / Math.max(1, rope.long), stretch = d - rope.long, speed = windsIn(rope.load, wound);
      rope.long = Math.max(0.5, rope.long - speed * dt);
      if (stretch < -0.3) rope.long = d + 0.3; // loose rope is taken up at once by hand
      rope.load = stretch > 0 ? clamp(k * stretch + 2 * SHOCK * Math.sqrt(k * s.truck.mass) * (rate + speed), 0, 87200) : 0;
      if (rope.load) push(dx / d * rope.load, dy / d * rope.load, dz / d * rope.load, x - s.x, y - s.y, z - s.z);
      rope.left = d;
    },
  };
  return rope;
}

const NAMES = { tree: 'TREE', spade: 'GROUND ANCHOR', rock: 'ROCK' };
/** Where the rope leaves the truck, m. */
export function fairlead(s) {
  const [f, u] = s.truck.winch, p = s.truck.wheels.front / METRE - s.origin + f, h = u - s.truck.cg;
  return [0, 1, 2].map(k => [s.x, s.y, s.z][k] + s.X[k] * p + s.Z[k] * h);
}
/** The player presses the winch: hook on and pull, or let go. */
export function askWinch(sim) {
  const c = sim.G, s = c?.crawl;
  if (sim.mode !== 'play' || !c) return;
  if (c.rope) { unhook(sim, c, 'WINCH OFF'); return; }
  if (!s?.truck.winch && Math.hypot(c.vx, c.vy) > 20) return; // X on the gamepad is also the boost
  if (!s?.truck.winch) { v26Sub(sim, 'The winch works in low range', '#cfe3ff', 2.5); return; }
  const at = anchor(c, sim.TRACK_DEFS[c.track], s);
  s.rope = c.rope = createRope(at, fairlead(s));
  toast(sim, `HOOKED TO A ${NAMES[at.what]}`, '#ffc83d');
}
export function unhook(sim, c, words) {
  if (c.crawl) c.crawl.rope = null;
  c.rope = null;
  if (c.low) c.low.hold = true;
  if (words) toast(sim, words, '#cfe3ff');
}
/** After each step of the run: is the rope still of use? */
export function winchStep(sim, c) {
  const { rope, crawl: s } = c;
  if (!rope) return;
  if (!s || s.rope !== rope) { unhook(sim, c); return; }
  const [x, y] = rope.from, d = Math.hypot(rope.at.x - x, rope.at.y - y) || 1, ahead = ((rope.at.x - x) * s.X[0] + (rope.at.y - y) * s.X[1]) / d;
  if (rope.left < NEAR) unhook(sim, c, 'WINCHED IN');
  else if (ahead < 0.1) unhook(sim, c, 'WINCH OFF');
}
