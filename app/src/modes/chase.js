// The other car chases the player: as close to the door as it can without touching, its angle and its changes of direction together with the player's. docs/tandem.md.
import { reach } from './drift-limits.js';
import { holds, lineAt, onRoad, reaches, speedAt } from './drift-plan.js';
import { aims, drive } from './driver.js';
import { still } from './second-car.js';
import { ONE_G } from '../physics/terrain.js';
import { clamp, lerp, wrapPi } from '../physics/util.js';

const M = 10.17; // units in a meter
export const CHASE = {
  late: [0.08, 0.18],  // s after the player moves
  air: [2, 1],       // m of air to the player's car: with a player it does not know yet, and with one it trusts
  learn: 7,            // s of steady driving until it does
  inside: 1.1,         // m: how far inside the player's line it drives in a slide
  tight: 0.4,          // and by how much more for each meter that it is too far behind: the shorter way round brings it closer
  brave: 0.2,          // share of speed: how much faster than its plan it tries to go while it follows. The plan is careful, and they went there before it
  pull: 2.8,           // 1/s: how firmly it closes a gap or opens one
  door: 0.5,           // of a car's length: it never comes further forward than their door
  wall: 0.8,           // m: where a wall stands outside the corner it keeps at least this far inside the line, however wide the player goes
  drop: 0.125,         // of its grip: how hard it drops back before a change of direction
  close: 0.18,         // of its grip: it never comes nearer so fast that it would need more than this to stop coming
  swerve: 0.4,         // of its grip: if braking alone would take more than this, it steers round them as well
  steep: 1,            // radians, 57 degrees: more angle than this it does not copy
};
export const CATCH = 0.4; // share of the line's angle it drives with while it has a gap to close: sliding less, it is quicker
const AHEAD = [0.2, 0.4, 0.6, 0.8, 1, 1.25, 1.5]; // s
const SPOTS = [-0.33, 0, 0.33]; // the three circles that a car is made of for collide.js, along its length

export function startChase(sim, b) {
  Object.assign(b, { wait: lerp(...CHASE.late, sim.env.random()), trust: 0, copy: 0, copyV: 0, round: 0, keepsV: 0 });
}

/** The air between two cars, units: below 0 they touch. ahead, aside: how far the second is in front and to the left; their angles. */
export function air(b, ahead, aside, angle, angle2) {
  const len = b.car.len || 52, wide = b.car.wid || 22, c1 = Math.cos(angle) * len, s1 = Math.sin(angle) * len, c2 = Math.cos(angle2) * len, s2 = Math.sin(angle2) * len;
  let least = Infinity;
  for (const i of SPOTS) for (const j of SPOTS) least = Math.min(least, Math.hypot(ahead + j * c2 - i * c1, aside + j * s2 - i * s1));
  return least - wide;
}
/** How far behind it has to be, middle to middle, to have `room` of air. */
export function behind(b, aside, angle, angle2, room) {
  const len = b.car.len || 52, r = (b.car.wid || 22) + room;
  let need = 0;
  for (const i of SPOTS) for (const j of SPOTS) {
    const x = (j * Math.cos(angle2) - i * Math.cos(angle)) * len, y = aside + (j * Math.sin(angle2) - i * Math.sin(angle)) * len;
    if (Math.abs(y) < r) need = Math.max(need, Math.sqrt(r * r - y * y) - x);
  }
  return need;
}

const OUTS = [[0, 0], [0.75, 0], [0, 1], [0, -1], [0.75, 1], [0.75, -1]]; // share of its grip for braking, side
/**
 * A player who crosses the road, comes the other way, or drives on a part of the course beside this one: where both will be in the next two seconds, with a foot on the brake or not, straight on or to a side.
 * me: how they move along their own piece of the road. Returns the way out that leaves most room, { brake: units/s2, side: -1, 0, 1 }, or null while they are no danger.
 */
export function wayOut(b, c, here, line, g, me) {
  const { tx, ty } = here, dx = c.x - b.x, dy = c.y - b.y, x0 = dx * tx + dy * ty, y0 = dy * tx - dx * ty, u = c.vx * tx + c.vy * ty, w = c.vy * tx - c.vx * ty;
  if (Math.hypot(dx, dy) > 45 * M || !(me.v < -20 || Math.abs(me.offV) > Math.max(40, 0.8 * Math.abs(me.v)) || Math.abs(me.s - b.s) > 40 * M)) return b.out = null;
  let best = null, most = -Infinity, lazy = 0;
  for (const [brake, side] of OUTS) {
    const slows = brake * g, lo = line.lo[here.i] + 14, hi = line.hi[here.i] - 14;
    let least = Infinity;
    for (let t = 0.1; t < 2; t += 0.15) {
      const rolls = slows ? Math.min(t, b.v / slows) : t, x = b.v * rolls - slows * rolls * rolls / 2, y = clamp(b.off + b.offV * Math.min(t, 0.5) + side * Math.min(0.3 * g * t * t, 4 * M), lo, hi) - b.off;
      least = Math.min(least, Math.hypot(x0 + u * t - x, y0 + w * t - y));
    }
    if (!brake && !side) lazy = least;
    const same = b.out && b.out.side === side && b.out.brake === slows ? 0.7 * M : 0; // it does not change its mind for a hand's breadth
    if (least + same > most) { most = least + same; best = { brake: slows, side }; }
  }
  return b.out = lazy > 7 * M ? null : best;
}

/** me: the player as partner.js sees them: { s, off, v, a, beta, betaV, sides (where they drove at each point of the line), moved }. */
export function driveChase(sim, c, line, b, { plan, quick: swift, most }, mu, dt, me) {
  if (!me.moved || (b.wait -= dt) > 0) return void (b.pedals = still());
  const here = lineAt(line, b.s), far = me.s - b.s, g = mu * ONE_G; // g: all its tires can do
  // Where the player is, seen along the road between both.
  const way = Math.atan2(here.ty, here.tx), spot = lineAt(line, me.s), bend = wrapPi(Math.atan2(spot.ty, spot.tx) - way), close = Math.abs(far) < 40 * M, near = close && (Math.abs(far) < 12 * M || Math.abs(bend) < 0.9); // round a hairpin the way to them is the road, not a straight line
  const mid = way + bend / 2, cx = Math.cos(mid), sx = Math.sin(mid), dx = c.x - b.x, dy = c.y - b.y;
  const ahead = near ? dx * cx + dy * sx : far, aside = near ? dy * cx - dx * sx : 0, mine = wrapPi(b.a - mid), theirs = wrapPi(c.a - mid);
  const opens = !near ? me.v - b.v : (c.vx - b.vx) * cx + (c.vy - b.vy) * sx + me.v * here.k * aside; // how fast the gap grows; the last part: the road turns under them
  const w = clamp((26 * M - ahead) / (12 * M), 0, 1) * (ahead > -2 * M ? 1 : 0); // 1: goes by the player, 0: by the line
  // How much air: more with a player who is hard to read.
  const calm = Math.abs(me.jolt) < 0.29 * g && Math.abs(me.beta) < 1.1;
  b.trust = clamp(b.trust + (calm ? dt / CHASE.learn : -dt * 1.2), 0, 1);
  const room = lerp(...CHASE.air, b.trust) * M;
  // Its angle: the player's, together with them; far away its own.
  const slides = Math.abs(me.beta) > 0.2, soon = lineAt(line, b.s + b.v * 0.1).angle, theirsSoon = clamp(me.beta + me.betaV * 0.12, -CHASE.steep, CHASE.steep), spun = Math.abs(me.beta) > 1.35 && me.v < b.v;
  const set = clamp((b.v - 40) / 50, 0, 1), late = clamp((ahead - 9 * M) / (8 * M), 0, 1), copies = spun ? 0 : clamp((Math.abs(me.beta) - 0.1) / 0.2, 0, 1);
  const goal = lerp(lerp(soon * 0.6, theirsSoon, copies * w), soon * CATCH, late) * set;
  const hz = 12;
  b.copyV += (hz * hz * (goal - b.copy) - 2 * hz * b.copyV) * dt; b.copy += b.copyV * dt;
  // How close: what both angles leave, now and in the next second. While both swing over they are in line, so it needs the length of the car, and it drops back before that as real drivers do.
  const side = Math.sign(me.beta) * (CHASE.inside + CHASE.tight * clamp(ahead / M - 7, 0, 4)) * M * clamp((Math.abs(me.beta) - 0.1) / 0.4, 0, 1), now = lineAt(line, me.s).angle;
  b.beside = near ? (b.beside ?? aside) + (aside - (b.beside ?? aside)) * Math.min(1, dt / 0.35) : undefined; // how far to the side the player is, without the wobble
  let want = behind(b, b.beside ?? -side, mine, theirs, room);
  if (near) {
    const comes = me.offV - b.offV; // a player who ran wide comes back to the line
    for (const h of AHEAD) {
      const angle = !slides ? theirs : clamp(h < 0.3 ? me.beta + me.betaV * h : me.beta + lineAt(line, me.s + me.v * h).angle - now, -0.8, 0.8), drops = 0.5 * CHASE.drop * g * h * h, then = b.beside * 0.8 + comes * h;
      want = Math.max(want, behind(b, then * b.beside > 0 ? then : 0, angle, angle, room * 0.85) - drops);
    }
    // Never further forward than their door; a whole length back from a player who is far beside, because they will come back, and from one whose tail comes round.
    const len = b.car.len || 52, tail = Math.abs(me.beta) > 0.8 && me.beta * me.betaV > 0.8 ? 1 : 0, wide = Math.max(tail, clamp((Math.abs(b.beside) - 2.5 * M) / (2 * M), 0, 1));
    want = Math.max(want, lerp(CHASE.door, 1.35, wide) * len);
  }
  const was = b.keeps ?? want;
  b.keeps = was + clamp(want - was, -14 * dt, 40 * dt); // opens quickly, closes slowly
  b.keepsV += ((b.keeps - was) / dt - b.keepsV) * Math.min(1, dt / 0.08);
  // Where on the road: where the player drove, a little further inside.
  const look = b.s + b.v * 0.45, i = lineAt(line, Math.min(look, me.s)).i, trail = look < me.s && !Number.isNaN(me.sides[i]) ? me.sides[i] : me.off + me.offV * clamp((look - me.s) / Math.max(me.v, 30), 0, 0.4), edge = 3 + reaches(b.car, b.copy), at = (v, room = edge) => onRoad(line, look, v, room), soonAt = v => [1.4, 1.1, 0.8, 0.45].reduce((to, h) => { const can = onRoad(line, b.s + b.v * h, to, edge), slack = 0.5 * M * (h - 0.45); return clamp(to, can - slack, can + slack); }, v); // where the road gets narrow it is over in time
  const next = lineAt(line, b.s + b.v * 0.5), inside = v => (!line.tight?.[next.i] ? v : next.k < 0 ? Math.min(v, -CHASE.wall * M) : Math.max(v, CHASE.wall * M));
  let to = soonAt(inside(trail * w + side * w)), quick = 2.6 + w;
  // Speed: by its plan, or as fast as the player went there, who has the same car.
  const pace = 1 + CHASE.brave * w * (1 - late), may = (s, t) => { const p = lineAt(line, s), theirs = s < me.s ? me.paces[p.i] * 1.03 : 0; return Math.min(speedAt(line, most, s).v, Math.max(theirs, lerp(speedAt(line, plan, s).v, speedAt(line, swift, s).v, late) * pace)); };
  // And behind them the gap closes to what it wants without overshooting, like a door with a good damper.
  const e = ahead - b.keeps, k = CHASE.pull, u = opens - b.keepsV, level = near && ahead <= 0 && ahead > -2 * M && opens > -30, follows = (ahead > 0 && close) || level;
  // In a corner most of the grip holds the line, and little is left to slow down with: so it comes nearer only as fast as that allows.
  const turn = b.v * b.v * Math.max(...[0, 0.4, 0.8].map(h => Math.abs(lineAt(line, b.s + b.v * h).k))), left = Math.sqrt(Math.max(0, 1 - (turn / reach(b, mu, b.beta, turn).most) ** 2)), shy = 2 * Math.min(CHASE.close, 0.4 * left) * g;
  const speed = (s, t) => {
    const q = Math.exp(-k * t), gap = (e + (u + k * e) * t) * q, grows = (u - k * (u + k * e) * t) * q;
    return follows ? Math.min(may(s, t), b.v + u - Math.max(grows, -Math.sqrt(shy * Math.max(0, gap)) - 6) + me.a * w * t) : may(s, t);
  };
  let a = level ? me.a - 0.2 * g : Infinity; // side by side with them: it drops back to their door again, unless it is going past
  // Trouble: the player brakes hard, spins or stands. It brakes, and goes round on the side with more room.
  const t = 0.45, soonAir = near ? Math.min(air(b, ahead + opens * t, aside + me.offV * t - b.offV * t, mine, theirs), air(b, ahead + opens * 2 * t, aside, mine, theirs)) : Infinity;
  const stands = near && ahead > -3 * M && ahead < 12 * M + b.v * b.v / (0.52 * g) && me.v < 0.45 * b.v + 10 && b.v > 25;
  // Where they will be when it gets there: a car that comes off a wall crosses the road.
  const shuts = -opens, till = clamp(ahead / Math.max(shuts, 1), 0.1, 1), there = at(me.off + me.offV * till * 0.8, 4), touching = near && ahead > 0 && shuts > 0 ? behind(b, there - b.off, mine, theirs, 0) : 0;
  const danger = touching > 0 && shuts * shuts / (2 * Math.max(3, ahead - touching)) > CHASE.swerve * g;
  if (stands || danger || (b.round && ahead < 10 * M && ahead > -7 * M && (me.v < 0.7 * b.v || shuts > 30))) {
    if (!b.round) b.round = Math.abs(b.off - there) > 0.4 * M ? Math.sign(b.off - there) : there > 0 ? -1 : 1;
    const past = d => there + d * 3.6 * M, out = d => Math.abs(past(d) - at(past(d), 4));
    if (out(b.round) > M && out(-b.round) < out(b.round)) b.round = -b.round;
    to = past(b.round); // and never nearer to them than it is already
    to = at(b.round > 0 ? Math.max(to, b.off) : Math.min(to, b.off), -20); quick = 4.5;
    const clear = Math.abs(aside) > (b.car.wid || 22) + 0.5 * M;
    a = Math.min(clear ? Infinity : -(b.v * b.v - me.v * me.v) / (2 * Math.max(8, ahead - b.keeps * 0.9)), (Math.max(me.v, clear ? 70 : 0) - b.v) / 0.6);
  } else { b.round = 0; if (soonAir < 0.35 * M && ahead > 0) a = Math.min(a, -0.43 * g); }
  // Never into their side: it makes room, whatever its line says.
  const width = (b.car.wid || 22) + 0.5 * M, beside = me.off - b.off;
  if (near && Math.abs(ahead) < 5 * M && !b.round && Math.abs(beside) > 0.3 * M && Math.abs(to - me.off) < width * 1.3 && air(b, ahead, aside, mine, theirs) < 0.6 * M) { to = at(me.off - Math.sign(beside) * width * 1.5, 4); quick = 4; }
  // It got past the player: it lets them by, at the edge of the road.
  if (ahead < -2 * M && !b.round) {
    b.lets ||= Math.abs(aside) > 0.8 * M ? -Math.sign(aside) : me.off > 0 ? -1 : 1; // on its own side of them, or on the one with more room
    const till = clamp(-ahead / Math.max(opens, 1), 0, 1.5), there = me.off + me.offV * till * 0.8; // where they come past
    if (ahead < -9 * M && opens > 20 && Math.abs(there - at(b.lets * 999, 28)) < 3 * M) b.lets = there > 0 ? -1 : 1; // they come along its own edge, and there is still time
    if (close && Math.abs(b.off - there) > 3 * M) to = at(b.off, -90); else if (near) to = at(b.lets * 999, 28); // or where it is, if that is out of their way
    a = Math.min(a, (clamp(me.v * 0.8 - 20, 0, 400) - b.v) / 0.8);
  } else b.lets = 0;
  if (ahead > 0 && ahead < 11 * M && me.v < 12 && !b.round) a = Math.min(a, (Math.max(0, e) * 0.8 - b.v) / 0.4); // behind a car that stands it stands too
  const out = wayOut(b, c, here, line, g, me);
  if (out) { b.round = 0; if (out.brake) a = Math.min(a, -out.brake); if (out.side || out.brake) to = at(b.off + out.side * 4 * M, 4); quick = 4.5; }
  b.want = { along: (Math.min(speed(b.s + b.v * 0.3, 0.3), b.v + a * 0.3) - b.v) / 0.3, side: to, angle: b.copy };
  b.state = 'go';
  b.gap = ahead;
  // The player in the next moment, as their car moves now.
  const bends = lineAt(line, me.s), other = t => { const s = me.s + me.v * t + 0.5 * me.a * t * t, p = lineAt(line, s), o = me.off + me.offV * Math.min(t, 0.5), beta = me.beta + clamp(me.betaV * t, -0.4, 0.4); return { x: p.x - p.ty * o, y: p.y + p.tx * o, a: Math.atan2(p.ty, p.tx) + (Math.abs(me.v) > 25 ? Math.atan2(me.offV, me.v) + beta : wrapPi(c.a - Math.atan2(bends.ty, bends.tx))) }; };
  drive(b, aims(b, line, {
    speed: (s, t) => Math.max(0, Math.min(speed(s, t), b.v + a * t)), grip: g, side: () => to, hurry: quick,
    angle: (s, t) => { const p = lineAt(line, s), can = holds(b.v, p.k, mu), theirs = clamp(me.beta + me.betaV * Math.min(t, 0.3), -CHASE.steep, CHASE.steep); return lerp(lerp(p.angle * 0.6 * can, theirs, copies * w), p.angle * CATCH * can, late) * set; },
    other: close ? other : undefined, room, exact: 1 + w,
  }), dt);
}
