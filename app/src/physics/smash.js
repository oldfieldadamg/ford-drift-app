// What gives way when a car hits it: how much energy its hold in the ground takes, when it falls apart, and how its pieces fly and land. Figures and sources: docs/destructible.md.
// Everything stands solid and costs nothing until it is hit (collide.js); then it becomes one of the things of props.js, and its pieces are the ones here. Off for the recordings (as48).
import { engBurst } from './events.js';
import { ONE_G, elevAt } from './terrain.js';
import { CAP_KIND } from './track-data.js';

export const METRE = 10.17; // game units
/** m: kg. e: how much it bounces. mu: friction on the ground. tip: it can fall over, from the closing speed tipV on (m/s), t0: how fast at least (rad/s).
 *  hold: joules that its posts, stakes, ropes or roots take before they let go. snap: closing speed in m/s at which it falls apart, into parts: [along, up, across], full: it is solid inside, apart: it is a row of things, none of which is cut lengthwise.
 *  guard: it keeps cars away from people, so it stays where people are right behind it. tone: pitch of the noise in Hz. */
export const KINDS = {
  // Posts, signs and fences. A 6 x 8 inch guard rail post of pine broke at 6.1 kJ in a bogie test (MwRSF TRP-03-256-12); thinner ones by their section modulus
  board: { ...CAP_KIND.board, mu: 0.6, hold: 0, snap: 14, parts: [1, 3, 1], tone: 700 },
  sign: { m: 28, e: 0.2, mu: 0.6, tip: 1, tipV: 2, t0: 1.6, hold: 1500, snap: 13, parts: [2, 2, 1], tone: 600 },
  stake: { m: 2, e: 0.3, mu: 0.6, tip: 1, tipV: 0.5, t0: 2.5, hold: 120, tone: 1100 },
  fence: { m: 24, e: 0.15, mu: 0.6, tip: 1, tipV: 1.5, t0: 1.4, hold: 2200, snap: 16, parts: [3, 1, 1], guard: 1, tone: 1500 },
  barrier: { m: 18, e: 0.3, mu: 0.5, tip: 1, tipV: 1.5, t0: 1.8, hold: 0, guard: 1, tone: 1300 },
  railfence: { m: 40, e: 0.15, mu: 0.6, tip: 1, tipV: 2, t0: 1.4, hold: 1800, snap: 7, parts: [3, 2, 1], tone: 420 },
  hedge: { m: 130, e: 0.05, mu: 0.9, tip: 1, tipV: 5, t0: 0.8, hold: 5800, snap: 8, parts: [4, 2, 1], full: 1, guard: 1, tone: 300 },
  tyrewall: { m: 420, e: 0.25, mu: 0.8, tip: 0, hold: 2500, snap: 6, parts: [3, 3, 1], apart: 1, guard: 1, tone: 130 },
  // Light things that stand on the ground
  canopy: { m: 28, e: 0.2, mu: 0.5, tip: 1, tipV: 2, t0: 1.5, hold: 350, snap: 9, parts: [2, 2, 2], tone: 900 },
  tent: { m: 7, e: 0.05, mu: 0.6, tip: 1, tipV: 1, t0: 1.5, hold: 200, snap: 12, parts: [2, 1, 2], tone: 400 },
  table: { m: 65, e: 0.2, mu: 0.6, tip: 1, tipV: 4, t0: 1.2, hold: 0, snap: 7, parts: [3, 1, 2], tone: 480 },
  stall: { m: 420, e: 0.1, mu: 0.6, tip: 1, tipV: 7, t0: 0.5, hold: 0, snap: 8, parts: [3, 2, 2], tone: 260 },
  crate: { m: 45, e: 0.2, mu: 0.5, tip: 0, hold: 0, snap: 5, parts: [2, 2, 2], tone: 380 },
  spool: { m: 90, e: 0.25, mu: 0.35, tip: 1, tipV: 6, t0: 1, hold: 0, snap: 14, parts: [1, 3, 1], tone: 240 },
  bin: { m: 14, e: 0.35, mu: 0.35, tip: 1, tipV: 1, t0: 2.4, hold: 0, tone: 520 },
  small: { m: 6, e: 0.35, mu: 0.5, tip: 1, tipV: 0.8, t0: 2.6, hold: 0, snap: 12, parts: [2, 1, 1], tone: 1000 },
  scaffold: { m: 700, e: 0.1, mu: 0.5, tip: 1, tipV: 7, t0: 0.4, hold: 0, snap: 12, parts: [2, 4, 2], tone: 1200 },
  post: { m: 60, e: 0.2, mu: 0.6, tip: 1, tipV: 1.5, t0: 1.1, hold: 6100, tone: 420 }, // a pole of wood or steel, one of signs or flags in a row
  mast: { m: 380, e: 0.1, mu: 0.6, tip: 1, tipV: 1.5, t0: 0.5, hold: 9000, tone: 180 }, // a tower for lamps on a base made to break
  cactus: { m: 400, e: 0.05, mu: 0.9, tip: 1, tipV: 1, t0: 0.6, hold: 4000, snap: 9, parts: [2, 4, 2], tone: 160 },
  shrub: { m: 6, e: 0.05, mu: 0.9, tip: 1, tipV: 0.5, t0: 2, hold: 250, snap: 5, parts: [2, 1, 2], tone: 500 },
  sapling: { m: 40, e: 0.05, mu: 0.9, tip: 1, tipV: 1, t0: 1, hold: 3300, tone: 300 },
  shed: { m: 900, e: 0.05, mu: 0.7, tip: 0, hold: 3000, snap: 6, parts: [4, 3, 3], tone: 300 }, // planks on a frame
  cairn: { m: 350, e: 0.05, mu: 0.7, tip: 0, hold: 0, snap: 2.5, parts: [2, 3, 2], tone: 200 },
  pole: { m: 350, e: 0.1, mu: 0.6, tip: 1, tipV: 1, t0: 0.4, hold: 60000, tone: 200 }, // for wires, 25 cm of wood
  juniper: { m: 260, e: 0.05, mu: 0.9, tip: 1, tipV: 1, t0: 0.7, hold: 26000, tone: 230 }, // 20 cm of old wood: 640 d^2 kJ
  // What is shoved: brakes on, or in gear
  cart: { m: 450, e: 0.15, mu: 0.45, tip: 0, hold: 0, tone: 600 },
  car: { m: 1100, e: 0.15, mu: 0.7, tip: 0, hold: 0, tone: 140 },
  truck: { m: 2500, e: 0.15, mu: 0.7, tip: 0, hold: 0, tone: 120 },
  camper: { m: 1500, e: 0.1, mu: 0.65, tip: 0, hold: 0, tone: 150 },
  heavy: { m: 6500, e: 0.05, mu: 0.65, tip: 0, hold: 0, tone: 90 },
  // What could be knocked over all along (track-data.js), now sliding by friction, and falling apart
  tyres: { ...CAP_KIND.tyres, mu: 0.8, hold: 0, snap: 5, parts: [1, 3, 1], tone: 130 },
  hay: { ...CAP_KIND.hay, mu: 0.7, hold: 0, snap: 6, parts: [2, 2, 1], full: 1, tone: 160 },
  hoard: { ...CAP_KIND.hoard, m: 60, mu: 0.5, hold: 0, tone: 520 },
  flag: { ...CAP_KIND.flag, mu: 0.6, hold: 0, tone: 900 }, bill: { ...CAP_KIND.bill, mu: 0.6, hold: 0, tone: 300 }, light: { ...CAP_KIND.light, mu: 0.6, hold: 0, tone: 220 },
  glh: { ...CAP_KIND.glh, mu: 0.6, hold: 0, tone: 300 }, zflag: { ...CAP_KIND.zflag, mu: 0.6, hold: 0, tone: 1000 }, flood: { ...CAP_KIND.flood, mu: 0.6, hold: 0, tone: 220 },
};
const OLD = new Set(Object.keys(CAP_KIND)); // tipV of these is in game units

/** What a thing of this kind and size is made of, for props.js. */
export function madeOf(kind, hx, hz, h) {
  const k = KINDS[kind], D = { shape: 'b', hx, hz, h, kind, ...k };
  if (k.tipV && !OLD.has(kind)) D.tipV = k.tipV * METRE;
  D.r = Math.min(hx, hz); D.I = D.m * (hx * hx + hz * hz) / 3;
  return D;
}

/** Joules that a tree takes to break off, by the width of its trunk in metres: 640 d² kJ is what whole spruces took from a trolley of 875 kg (Lundström et al. 2009). A car also crumples until its push is as large as the trunk's strength in bending, half a metre above the ground. */
export function treeHold(d) {
  const push = Math.PI * 45e6 * d ** 3 / 32 / 0.5, stiff = 350e3; // N, N/m of a car's front against a pole
  return 640e3 * d * d + push * push / 2 / stiff;
}

/** A car or a flying thing o (velocity, turning) of m kg touches the standing L. n: h of v27Contact(), out of L. rx, ry: from the middle of o. Returns whether it lets go; what that takes is off the speed. */
export function givesWay(T, L, o, [nx, ny], rx, ry, m) {
  const av = o.av || 0, vn = -((o.vx - av * ry) * nx + (o.vy + av * rx) * ny);
  if (vn <= 0) return false;
  const left = Math.max(0, L.hold - L.worn), had = 0.5 * m * (vn / METRE) ** 2;
  if (had <= left) { if (had > left * 0.08) L.worn += had * 0.7; return false; } // bent, but it holds: the next hit finds it weaker
  const slower = vn - Math.sqrt(Math.max(0, vn * vn - 2 * left / m * METRE * METRE)), long = o.car?.len || 52, wide = o.car?.wid || 22;
  o.vx += nx * slower; o.vy += ny * slower;
  if (o.av !== undefined) o.av += (rx * ny - ry * nx) * slower * 12 / (long * long + wide * wide) * 0.5;
  Object.assign(L, { gone: true, speed: vn, dir: Math.atan2(-ny, -nx) });
  T.woken.push(L);
  return true;
}

/** The start of a run: everything stands again. */
export function standAgain(T, c) {
  c.bits = []; T.woken = [];
  for (const L of T.breaks || []) { L.gone = false; L.worn = 0; }
}

/** Things that came loose since the last step, for the list of the run. They stay at its end, in this order, so that a recording can tell them apart. */
export function wake(sim, c, T, made) {
  for (const L of T.woken) {
    const tree = L.kind === 'tree', p = made(tree ? { kind: 'tree', shape: 'b', hx: L.r, hz: L.r, h: L.tall, m: 1, tip: 1, r: L.r, I: 1 } : madeOf(L.kind, L.hx, L.hz, L.h), 'loose', L.x, L.y, 0, L.yaw || 0);
    p.home = L;
    if (tree) { // the car takes a young one along at the height of its bonnet, a tall one stays behind by its own weight
      p.fallen = true; p.dir = L.dir; p.tilt = 0.01; const small = Math.min(1, (55 / L.tall) ** 3); p.tv = small * Math.min(10, L.speed / 25) + (1 - small) * Math.min(1.2, L.speed / L.tall * 0.6);
    }
    c.props.push(p);
    noise(sim, tree ? 240 : p.D.tone, L.speed, tree ? 1200 : p.D.m);
  }
  T.woken.length = 0;
}
/** How a trunk that broke off falls: a rod on its foot. */
export function fall(p, dt) {
  const end = Math.PI / 2 - 0.05;
  if (p.tilt >= end) return;
  p.tv += 1.5 * ONE_G / p.D.h * Math.sin(p.tilt) * dt; p.tilt += p.tv * dt;
  if (p.tilt >= end) { p.tilt = end; p.tv = 0; }
}

function noise(sim, tone, speed, m) {
  const now = sim.env.now(), hard = Math.min(1, speed / 350);
  if (now - (sim.lastSmash || -1e9) < 45 || hard < 0.04) return;
  sim.lastSmash = now;
  engBurst(sim, tone * (0.85 + 0.3 * sim.env.random()), 0.9, 0.08 + Math.min(0.3, m / 1500), hard * Math.min(0.9, 0.25 + m / 400));
  if (tone > 350) engBurst(sim, tone * 2.7, 2.5, 0.06, hard * 0.25);
}

const MOST = 420, LYING = 0.55, BOUNCE = 0.28; // pieces in a run; friction of what lies on the ground; share of the speed that comes back
/** Breaks a standing thing into its pieces, which fly on with its speed. vn: closing speed. */
export function shatter(sim, c, p, vn) {
  const { D } = p, [nx, ny, nz] = D.parts, n = nx * ny * nz, rnd = sim.env.random;
  if (!c.bits || c.bits.length + n > MOST) return false;
  const own = c.props.indexOf(p), yaw = D.shape === 'b' ? p.yb : -p.ry, co = Math.cos(yaw), si = Math.sin(yaw), v = Math.hypot(p.vx, p.vy), tall = D.tall || D.h, hx = D.hx / nx, hy = tall / 2 / ny, hz = D.hz / nz;
  p.broken = 1; p.fallen = true;
  for (let k = 0; k < n; k++) {
    const i = k % nx, j = Math.floor(k / nx) % ny, l = Math.floor(k / nx / ny), lx = (2 * i + 1 - nx) * hx, lz = (2 * l + 1 - nz) * hz, h = (2 * j + 1) * hy, high = h / Math.max(tall, 14), go = 1.1 - 0.35 * high + (rnd() - 0.5) * 0.4;
    const ox = lx * co + lz * si, oy = -lx * si + lz * co, out = v * 0.12 / Math.max(1, Math.hypot(D.hx, D.hz)); // the pieces beside the car go aside
    c.bits.push({ of: own, k, m: D.m / n, hx, hy, hz, x: p.x + ox, y: p.y + oy, h, vx: p.vx * go + ox * out + (rnd() - 0.5) * vn * 0.12, vy: p.vy * go + oy * out + (rnd() - 0.5) * vn * 0.12, vh: vn * (0.06 + 0.22 * rnd()) * Math.min(1, 40 / D.m + 0.35),
      q: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], w: [0, 1, 2].map(() => (rnd() - 0.5) * vn / Math.max(6, hx + hy) * 0.5), still: false });
  }
  p.vx = p.vy = p.w = 0;
  noise(sim, D.tone * 1.2, vn, D.m);
  return true;
}

/** How high each side of a piece stands: the second row of its rotation. */
const upright = ([x, y, z, w]) => [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)];
function turn(b, dt) {
  const [x, y, z, w] = b.q, [p, q, r] = b.w, h = dt / 2, n = [x + h * (p * w + q * z - r * y), y + h * (q * w + r * x - p * z), z + h * (r * w + p * y - q * x), w - h * (p * x + q * y + r * z)], l = Math.hypot(...n);
  for (let i = 0; i < 4; i++) b.q[i] = n[i] / l;
}
/** Flight, bounces and rest of the pieces, and cars that run into them. */
export function bitsStep(sim, c, T, dt, cars) {
  if (!c.bits?.length) return;
  for (const b of c.bits) {
    for (const o of cars) {
      const dx = b.x - o.x, dy = b.y - o.y; if (dx * dx + dy * dy > 3600) continue;
      kick(o, b, dx, dy, T, sim);
    }
    if (b.still) continue;
    b.vh -= ONE_G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.h += b.vh * dt; turn(b, dt);
    const up = upright(b.q), low = Math.abs(up[0]) * b.hx + Math.abs(up[1]) * b.hy + Math.abs(up[2]) * b.hz;
    if (b.h > low) continue;
    b.h = low;
    const v = Math.hypot(b.vx, b.vy), hit = Math.max(0, -b.vh), slow = Math.max(0, v - LYING * (hit * (1 + BOUNCE) + ONE_G * dt)); // friction, also of the blow itself
    if (v > 0) { b.vx *= slow / v; b.vy *= slow / v; }
    b.vh = hit > 14 ? hit * BOUNCE : 0;
    if (hit > 14) for (let i = 0; i < 3; i++) b.w[i] = b.w[i] * 0.5 + (sim.env.random() - 0.5) * hit / (b.hx + b.hz) * 0.5;
    // it settles on the side that is nearest to the ground, a flat one rather than an edge
    const half = [b.hx, b.hy, b.hz], big = Math.max(...half); let s = 0; for (let i = 1; i < 3; i++) if (Math.abs(up[i]) - 0.6 * half[i] / big > Math.abs(up[s]) - 0.6 * half[s] / big) s = i;
    const lean = side(b.q, s), sign = Math.sign(lean[1]) || 1, f = Math.exp(-9 * dt), push = 60 * dt * sign; // turns that side's axis upright: lean x up
    b.w[0] = b.w[0] * f - lean[2] * push; b.w[1] *= f; b.w[2] = b.w[2] * f + lean[0] * push;
    if (slow < 2 && !b.vh && Math.abs(lean[1]) > 0.995 && Math.hypot(...b.w) < 0.6) { b.still = true; b.vx = b.vy = 0; b.w = [0, 0, 0]; }
  }
}
/** Direction in the world of one of its axes: a column of its rotation. */
const side = ([x, y, z, w], k) => (k === 0 ? [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)] : k === 1 ? [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)] : [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]);

const CLEAR = 1.9; // units: what lies lower than this goes under a car
function kick(o, b, dx, dy, T, sim) {
  const ca = Math.cos(o.a), sa = Math.sin(o.a), along = dx * ca + dy * sa, across = -dx * sa + dy * ca, r = Math.min(b.hx + b.hz, 9) * 0.6, L = (o.car?.len || 52) / 2 + r, W = (o.car?.wid || 22) / 2 + r;
  if (Math.abs(along) > L || Math.abs(across) > W || b.h > 15 + (o.z || 0) || b.h * 2 < CLEAR + (o.z || 0)) return;
  const ea = L - Math.abs(along), ec = W - Math.abs(across), front = ea < ec * 1.6, s = Math.sign(front ? along : across) || 1, nx = front ? ca * s : -sa * s, ny = front ? sa * s : ca * s;
  const vn = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny, pen = front ? ea : ec;
  if (vn <= 0) { if (b.still || pen > 3) { b.x += nx * Math.min(pen, 1.5); b.y += ny * Math.min(pen, 1.5); } return; }
  const mc = (o.P || sim.P).mass || 1900, j = 1.2 * vn / (1 / mc + 1 / b.m), rnd = sim.env.random;
  b.vx += nx * j / b.m; b.vy += ny * j / b.m; o.vx -= nx * j / mc; o.vy -= ny * j / mc;
  b.x += nx * Math.min(pen, 2); b.y += ny * Math.min(pen, 2);
  if (vn > 20) { b.vh = Math.max(b.vh, vn * (0.05 + 0.2 * rnd()) * Math.min(1, 30 / b.m + 0.2)); for (let i = 0; i < 3; i++) b.w[i] += (rnd() - 0.5) * vn / (b.hx + b.hz) * 0.8; }
  b.still = false;
}
/** Height of the ground under a piece, for the picture: the pieces' own h counts from there. */
export const groundOf = T => (T.elev ? (x, y) => elevAt(T, x, y) : () => 0);
