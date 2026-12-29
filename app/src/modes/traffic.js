// The other cars on a street through a town (T.cruise): they keep their lanes and their distance, stop at the lights, change lanes around who is slow or stands in the way, and can be hit, by the player and by each other.
// Loaded with such a track (traffic-door.js). Only the cars around the player are there: one that is left behind comes back somewhere else out of sight. Sources, formulas and own choices: docs/woodward.md.
// Units: 10.17 to a metre, speed x 0.22 = mph, 99.6 units/s2 to 1 g.
import { bounce, boxOf, overlap, touch, touchRound } from '../physics/boxes.js';
import { CAR, WR } from '../physics/car-data.js';
import { v27HitFx } from '../physics/collide.js';
import { v34Rec } from '../physics/rollover.js';
import { lampAt, offsets } from '../physics/signals.js';
import { roadQuery } from '../physics/track.js';
import { v45Lock } from '../physics/tyres.js';
import { clamp, hex3, mulberry, wrapPi } from '../physics/util.js';
import { BODIES } from './traffic-bodies.js';

const M = 10.17, G = 99.6, MPH = 1 / 0.22, LANES = 4;
export const MANY = 28;
const EVERYDAY = Object.keys(BODIES).slice(0, 15), OURS = ['mustang', 'ford_mustang_mach1_2021', 'f150_raptor_r', 'ford_bronco_4dr_2022', 'chevrolet_corvette_c8', 'bmw_525i_e34_1990'];
/** What people buy: white, black, grey and silver are three of four cars; the rest are blue, red, beige and green. */
const PAINTS = ['#e9e9e6', '#e9e9e6', '#e4e2da', '#17181a', '#17181a', '#1d1f24', '#6d7176', '#565a5f', '#7f8488', '#b4b8bb', '#b4b8bb', '#a9adb0', '#1f3a68', '#2d5486', '#8c1a1c', '#6d1518', '#a99c82', '#27433a'];
const OWN_PAINTS = { ford_f100_1970: ['#7ea6b8', '#9c2b22', '#d9d2bd', '#3f5f4a'], ford_crown_victoria_2005: ['#e9e9e6', '#17181a', '#b4b8bb', '#a99c82'], lincoln_town_car_2010: ['#17181a', '#17181a', '#b4b8bb', '#e9e9e6'], chevrolet_s10_1990: ['#8c1a1c', '#1f3a68', '#e9e9e6', '#17181a'] };

const NEAR = 5200, GONE = 7000; // units from the player: where cars come back, and where they are taken away (690 m, others.js draws none beyond)
// The Intelligent Driver Model (Treiber, Hennecke, Helbing 2000): a car's acceleration from its speed, the gap to who is ahead and how fast it closes.
const PULL = 0.16 * G, EASE = 0.22 * G, HARD = 0.8 * G, HEADWAY = 1.3, GAP = 2.2 * M; // speeds up, brakes gently, brakes as hard as it can; seconds and length behind the next car
const HOLD = 0.8 * G, TURN = 0.22 * G, WHEELBASE = 29, STEER = 0.62; // grip of the tyres; sideways in bends; most steering, 35 degrees
const none = [];

/** The four lanes of the loop, and how fast each point of them may be driven. Made once for a track. */
function lanesOf(T) {
  if (T._lanes) return T._lanes;
  const n = T.pts.length, at = [0], hw = T.width / 2, wrap = i => ((i % n) + n) % n;
  for (let i = 0; i < n; i++) { const p = T.pts[i], q = T.pts[wrap(i + 1)]; at.push(at[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const long = at[n], lanes = Array.from({ length: LANES }, (_, k) => {
    const off = -hw + T.width / LANES * (k + 0.5), place = i => { const p = T.pts[i], q = T.nrm[i]; return [p[0] + q[0] * off, p[1] + q[1] * off]; };
    const most = new Float32Array(n), open = new Uint8Array(n);
    for (let i = 0; i < n; i++) { // the bend over 10 m, so that the unevenness of the map does not count
      const a = place(wrap(i - 6)), b = place(i), c = place(wrap(i + 6)), u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - b[0], c[1] - b[1]], forth = u[0] * T.tan[i][0] + u[1] * T.tan[i][1] > 0;
      const bend = Math.abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])) / Math.max(1, (Math.hypot(...u) + Math.hypot(...w)) / 2);
      open[i] = forth && bend < 1 / 72 ? 1 : 0; most[i] = Math.sqrt(TURN / Math.max(bend, 1e-5));
    }
    for (let q = 0; q < 2; q++) for (let i = n - 1; i >= 0; i--) { const v = most[wrap(i + 1)]; most[i] = Math.min(most[i], Math.sqrt(v * v + 2 * EASE * 0.7 * (at[i + 1] - at[i]))); }
    // how far it is until the lane is too tight to drive (the inside of the turns at both ends)
    const left = new Float32Array(n).fill(1e9);
    if (open.includes(0)) for (let q = 0; q < 2; q++) for (let i = n - 1; i >= 0; i--) left[i] = open[i] ? left[wrap(i + 1)] + at[i + 1] - at[i] : 0;
    return { off, most, left };
  });
  const list = T.circuit.signals, begins = offsets(list, long / M);
  const stops = list.flatMap((j, k) => [[j.main, 0], [j.cross, 1]].flatMap(([ways, side]) => ways.filter(w => w.at >= 0).map(w => ({ s: at[roadQuery(null, T, w.x, w.z, Infinity).mi], begins: begins[k], side })))).sort((a, b) => a.s - b.s);
  return T._lanes = { at, long, lanes, stops, n, hw };
}
const circle = (d, long) => d - Math.floor(d / long + 0.5) * long; // along a loop: the short way, less than 0 is behind

/** Where a car is on the road: o.i, o.s along it, o.off beside its middle, and how far its corners reach. */
function locate(W, T, o, from) {
  let best = 1e18, bi = o.i;
  if (from === undefined) for (let q = -4; q <= 6; q++) { const i = ((o.i + q) % W.n + W.n) % W.n, p = T.pts[i], d = (p[0] - o.x) ** 2 + (p[1] - o.y) ** 2; if (d < best) { best = d; bi = i; } } else bi = from;
  const p = T.pts[bi], t = T.tan[bi], q = T.nrm[bi], dx = o.x - p[0], dy = o.y - p[1], { front, back, side } = o.body, c = Math.cos(o.a) * t[0] + Math.sin(o.a) * t[1], s = Math.cos(o.a) * q[0] + Math.sin(o.a) * q[1], long = (front + back) / 2;
  o.i = bi; o.s = W.at[bi] + dx * t[0] + dy * t[1]; o.off = dx * q[0] + dy * q[1];
  o.reach = long * Math.abs(c) + side * Math.abs(s); o.spread = long * Math.abs(s) + side * Math.abs(c); o.along = o.vx * t[0] + o.vy * t[1]; o.face = c;
}

/** Before a run: who is on the road. */
export function meetTraffic(sim, c, T) {
  const W = lanesOf(T), rnd = mulberry(1 + Math.floor(sim.env.random() * 65536)), mixed = l => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const ids = [...mixed([...EVERYDAY]), ...mixed([...EVERYDAY]).slice(0, MANY - EVERYDAY.length - 2), ...mixed([...OURS]).slice(0, 2)]; // two of our own cars
  const own = BODIES[c.car.id], len = c.car.len || CAR.len, wid = c.car.wid || CAR.wid;
  c.town = { W, rnd, body: own || { front: len / 2, back: len / 2, side: wid / 2 }, was: [c.x, c.y], me: { player: true, i: 0 } };
  c.bots = ids.map(id => {
    const body = BODIES[id], paints = OWN_PAINTS[id] || PAINTS;
    return { car: { id, len: body.front + body.back, wid: body.side * 2 }, body, mass: body.mass, turn: body.mass * ((body.front + body.back) ** 2 + 4 * body.side ** 2) / 12, col: hex3(paints[Math.floor(rnd() * paints.length)]), likes: (42 + rnd() * 7) * MPH, spin: rnd() * 6, i: 0, x: 0, y: 0, a: 0, vx: 0, vy: 0, av: 0, gone: true, think: rnd() * 0.5, box: {} };
  });
  see(c, T);
  for (const b of c.bots) for (let k = 0; k < 30 && b.gone; k++) comeBack(c, T, b, 260, GONE - 300);
}

/** The player as the others see them. */
function see(c, T) {
  const { town } = c, { me, W } = town;
  Object.assign(me, { x: c.x, y: c.y, a: c.a, vx: c.vx, vy: c.vy, body: town.body, v: Math.hypot(c.vx, c.vy) });
  locate(W, T, me, roadQuery(null, T, c.x, c.y, Infinity).mi);
  me.to = me.off;
}

/** Puts a car on a free piece of road, from .. to units away from the player. */
function comeBack(c, T, b, from, to) {
  const { W, rnd, me } = c.town, i = Math.floor(rnd() * W.n), k = Math.floor(rnd() * LANES), lane = W.lanes[k], p = T.pts[i], q = T.nrm[i], t = T.tan[i], x = p[0] + q[0] * lane.off, y = p[1] + q[1] * lane.off, d = Math.hypot(x - c.x, y - c.y);
  if (d < from || d > to || lane.left[i] < 900) return;
  if (c.tt > 1 && (x - c.x) * Math.cos(c.a) + (y - c.y) * Math.sin(c.a) < 0 && rnd() < 0.6) return; // rather ahead
  const s = W.at[i]; let v = Math.min(b.likes, lane.most[i]);
  for (const o of [me, ...c.bots]) if (o !== b && !o.gone && Math.abs(o.off - lane.off) < 30) { const gap = circle(o.s - s, W.long); if (gap > -260 && gap < 300) return; if (o.player && gap > 0 && gap < 900) return; }
  for (const stop of W.stops) { const gap = circle(stop.s - s, W.long); if (Math.abs(gap) < 60) return; if (gap > 0) v = Math.min(v, Math.sqrt(2 * EASE * gap)); }
  Object.assign(b, { x, y, a: Math.atan2(t[1], t[0]), vx: t[0] * v, vy: t[1] * v, av: 0, v, i, lane: k, to: lane.off, aim: lane.off, dead: 0, stood: 0, hurt: false, back: 0, steer: 0, brk: false, gone: false });
  locate(W, T, b, i);
}

/** Speeding up or braking for something ahead. gap: free length up to it, close: how fast it comes nearer. */
const follow = (v, want, gap, close, stand = GAP) => PULL * (1 - (v / want) ** 4 - (Math.max(stand, stand + v * HEADWAY + v * close / (2 * Math.sqrt(PULL * EASE))) / Math.max(gap, 1)) ** 2);

/** Who is next in a band of the road: { o, gap } or null. low, high: the band beside the middle. */
function ahead(W, all, b, low, high) {
  let best = null;
  for (const o of all) {
    if (o === b || o.gone) continue;
    const d = circle(o.s - b.s, W.long);
    if (d <= 0 || d > 2600) continue;
    const l = Math.min(o.off, o.to) - o.spread, h = Math.max(o.off, o.to) + o.spread, gap = d - o.reach - b.reach;
    if ((Math.abs(o.to - o.off) > 6 ? h > low && l < high : o.off + o.spread > low && o.off - o.spread < high) && (!best || gap < best.gap)) best = { o, gap };
  }
  return best;
}

/** Is there room for this car in lane k? must: it has to get over, so less is enough. */
function room(W, all, b, k, must) {
  const { off, left } = W.lanes[k], side = b.body.side + 3;
  if (left[b.i] < 700) return false;
  for (const o of all) {
    if (o === b || o.gone || (Math.min(o.off, o.to) - o.spread > off + side) || (Math.max(o.off, o.to) + o.spread < off - side)) continue;
    const d = circle(o.s - b.s, W.long), gap = Math.abs(d) - o.reach - b.reach;
    if (d > 0 ? gap < 14 + Math.max(0, b.v - o.along) * 2 + b.v * (must ? 0.25 : 0.6) : gap < 14 + Math.max(0, o.along - b.v) * 2.5 + Math.max(0, o.along) * (must ? 0.25 : 0.6)) return false;
  }
  return true;
}

/** How far ahead the driver looks, and how the way from one lane to the next goes: in about 3 s, quicker at walking pace. */
const sight = v => (v > 80 ? 30 + v * 0.8 : 28 + Math.max(0, v) * 0.45), drift = (b, aim, dt) => { const most = (b.v > 60 ? 14 : 40) * dt; return clamp(b.to - aim, -most, most); };
const probe = {}, theirs = {};
/** How far a slow car gets on its way over to its lane before it touches somebody. dir: -1 backwards. */
function clearWay(T, W, near, b, dir = 1) {
  const g = { x: b.x, y: b.y, a: b.a, body: b.body, i: b.i }, step = 6, time = step / Math.max(b.v, 12); let aim = b.aim;
  for (let k = 1; k <= 14; k++) {
    aim += drift(b, aim, time);
    const turn = dir > 0 ? steering(T, W, g, aim, sight(b.v)) : -b.turned || 0;
    g.x += Math.cos(g.a) * step * dir; g.y += Math.sin(g.a) * step * dir; g.a += Math.tan(turn) / WHEELBASE * step * dir;
    boxOf(g, probe, 2);
    for (const o of near) if (overlap(probe, boxOf(o, theirs))) return (k - 1) * step;
    const e = Math.abs(offOf(T, W, g)); if (e > W.hw + 60) return (k - 1) * step;
  }
  return 1e3;
}
function offOf(T, W, g) { const p = T.pts[g.i], q = T.nrm[g.i], t = T.tan[g.i]; if ((g.x - p[0]) * t[0] + (g.y - p[1]) * t[1] > 8) g.i = (g.i + 1) % W.n; return (g.x - p[0]) * q[0] + (g.y - p[1]) * q[1]; }

/** The front wheels' angle that brings the rear axle onto the lane `far` units ahead (pure pursuit). */
function steering(T, W, b, off, far) {
  const ca = Math.cos(b.a), sa = Math.sin(b.a), rx = b.x - ca * WHEELBASE / 2, ry = b.y - sa * WHEELBASE / 2, half = W.long / W.n; let i = b.i, d = 0;
  for (; d < far; d += half) i = (i + 1) % W.n;
  const p = T.pts[i], q = T.nrm[i], x = p[0] + q[0] * off - rx, y = p[1] + q[1] * off - ry, err = wrapPi(Math.atan2(y, x) - b.a);
  return clamp(Math.abs(err) > 1.6 ? Math.sign(err) * STEER : Math.atan(2 * WHEELBASE * Math.sin(err) / Math.hypot(x, y)), -STEER, STEER);
}

/** One car decides: b.go is its acceleration, b.turned the angle of its front wheels. */
function decide(c, T, b, all, dt) {
  const { W, rnd } = c.town, lane = W.lanes[b.lane], v = Math.max(0, b.v), changing = Math.abs(b.off - b.to) > 6;
  if (b.dead > 0) { b.dead -= dt; b.go = -HARD; b.turned = 0; b.back = 0; return; } // just hit: on the brakes, then a moment to look around
  const straight = b.face > 0.9 && Math.abs(b.off) < W.hw;
  let most = Math.min(b.likes, lane.most[b.i], straight ? 1e9 : 60), go = PULL * (1 - (v / Math.max(most, 1)) ** 4);
  if (v > most + 6) go = Math.max(go, -HARD * 0.6);
  // the lights: who can still stop on yellow does, and stays until it is green
  let waits = false;
  for (const { stop, gap } of W.stops.map(stop => ({ stop, gap: circle(stop.s - b.s, W.long) - b.reach })).filter(q => q.gap > -6 && q.gap < 1600).sort((p, q) => p.gap - q.gap)) {
    const lamp = lampAt((c.signalT || 0) - stop.begins, stop.side), need = v * v / 2 / Math.max(gap, 1);
    if (lamp === 'green') { if (b.halt === stop) b.halt = null; continue; }
    if (b.halt !== stop && (need > 0.42 * G || (gap < 4 && v > 20))) continue; // too late, on through
    b.halt = stop; waits = gap < 400;
    go = Math.min(go, follow(v, Math.max(most, 1), gap, v, 0.8 * M));
    if (gap < 5) go = Math.min(go, -HARD * 0.5);
    break;
  }
  if (lane.left[b.i] < 1500) go = Math.min(go, follow(v, Math.max(most, 1), lane.left[b.i] - b.reach, v, M));
  // who is ahead
  const side = b.body.side + 3, low = Math.min(b.off, changing ? b.to : b.off) - side, high = Math.max(b.off, changing ? b.to : b.off) + side, next = ahead(W, all, b, low, high);
  let stuck = false;
  if (next) {
    const { o, gap } = next, speed = o.along, standing = Math.abs(speed) < 8 && (o.player || o.dead > 0 || o.stood > 8);
    stuck = standing && gap < 900;
    if (v < 70 && gap < 160) { // close by at walking pace: what counts is whether its own way over is free
      const near = all.filter(q => q !== b && !q.gone && (q.x - b.x) ** 2 + (q.y - b.y) ** 2 < 260 ** 2), free = clearWay(T, W, near, b);
      go = Math.min(go, free > 80 ? go : follow(v, Math.max(most, 1), free, v - Math.min(speed, v), changing ? 4 : standing ? 5 * M : GAP * 0.9));
      if (free > 80 && !changing) go = Math.min(go, follow(v, Math.max(most, 1), gap, v - speed, standing ? 5 * M : GAP));
      if (free <= 6) go = -HARD * 0.6;
    } else go = Math.min(go, follow(v, Math.max(most, 1), gap, v - speed, standing ? 5 * M : GAP));
  }
  // another lane: because this one ends, somebody stands in it, or the next one is quicker
  if ((b.think -= dt) < 0) {
    b.think = 0.35 + rnd() * 0.3;
    const must = lane.left[b.i] < 6000 || stuck || !!next?.o.stood && next.gap < 300 && next.o.stood > 6 && !waits, slow = next && next.o.along < b.likes * 0.75 && next.gap < 700 && !waits;
    if (!changing && b.face > 0.8 && (must || slow)) {
      const picks = [b.lane - 1, b.lane + 1].filter(k => W.lanes[k] && W.lanes[k].left[b.i] > Math.min(6000, lane.left[b.i]) && room(W, all, b, k, must)).map(k => {
        const o = ahead(W, all, b, W.lanes[k].off - side, W.lanes[k].off + side); return { k, go: o ? follow(v, b.likes, o.gap, v - o.o.along) : PULL };
      }).sort((p, q) => q.go - p.go);
      if (picks.length && (lane.left[b.i] < 6000 || picks[0].go > go + 0.04 * G)) { b.lane = picks[0].k; b.to = W.lanes[b.lane].off; }
    }
  }
  b.go = clamp(go, -HARD, PULL);
  if (v > 4 || Math.abs(b.aim - b.off) < 12) b.aim += drift(b, b.aim, dt);
  const want = steering(T, W, b, b.aim, sight(v)), left = b.turned || 0;
  b.turned = left + clamp(want - left, -1.6 * dt, 1.6 * dt);
  // knocked across the road with something right in front: back up a little
  if (b.back > 0) {
    b.back -= dt; const near = all.filter(q => q !== b && !q.gone && (q.x - b.x) ** 2 + (q.y - b.y) ** 2 < 200 ** 2);
    b.turned = -want; b.go = clearWay(T, W, near, b, -1) > 6 ? -PULL : 0; b.reverse = b.go < 0;
    if (!b.reverse) b.back = 0;
  } else { b.reverse = false; if (b.hurt && v > 40 && b.face > 0.97 && Math.abs(b.off - b.to) < 8) b.hurt = false; if (b.hurt && b.stood > 2.5 && b.face < 0.94 && !waits) { b.back = 1.8; b.stood = 0; } }
}

/** Tyres and engine move it. Each axle holds its wheels against sliding sideways as far as the grip goes: what is left over is a slide. */
function roll(sim, b, dt) {
  const half = WHEELBASE / 2, ca = Math.cos(b.a), sa = Math.sin(b.a), grip = HOLD * dt / 2; let v = b.vx * ca + b.vy * sa;
  const slides = Math.abs(-b.vx * sa + b.vy * ca) > 12 || Math.abs(b.av) > 1.2, was = v;
  if (b.reverse) v = Math.max(v + b.go * dt, -28);
  else if (b.go < 0 || v < -1) v -= Math.sign(v) * Math.min(Math.abs(v), Math.max(-b.go, v < -1 ? PULL : 0) * dt);
  else v += b.go * dt;
  b.vx += ca * (v - was); b.vy += sa * (v - was);
  for (const [r, turn] of [[half, b.dead > 0 ? 0 : b.turned || 0], [-half, 0]]) {
    const nx = -Math.sin(b.a + turn), ny = Math.cos(b.a + turn), lever = r * (ca * ny - sa * nx), slip = (b.vx - b.av * r * sa) * nx + (b.vy + b.av * r * ca) * ny;
    const push = clamp(-slip / (1 + lever * lever * b.mass / b.turn), -grip, grip);
    b.vx += nx * push; b.vy += ny * push; b.av += lever * push * b.mass / b.turn;
  }
  b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.av * dt;
  b.v = b.vx * Math.cos(b.a) + b.vy * Math.sin(b.a); b.spin += (b.dead > 0 && slides ? 0 : b.v) * dt / WR;
  b.steer = (b.turned || 0) / v45Lock(sim);
  b.brk = !b.reverse && (b.go < -0.03 * G || (b.v < 6 && b.go < 0.02 * G));
  b.stood = b.v < 5 && b.v > -5 ? b.stood + dt : 0;
}

/** What a car hits that does not move: walls, poles, trunks. */
function scenery(T, b, box) {
  let worst = 0;
  const C = T.colC, reach = box.long + box.wide, seen = [];
  for (let i = Math.floor((box.x - reach) / C); i <= Math.floor((box.x + reach) / C); i++) for (let j = Math.floor((box.y - reach) / C); j <= Math.floor((box.y + reach) / C); j++) for (const o of T.colG.get(`${i},${j}`) || none) {
    if (seen.includes(o)) continue; seen.push(o);
    const hit = o.t === 0 ? touchRound(box, o) : touch(box, { x: o.x, y: o.z, ux: o.c, uy: -o.s, long: o.hx, wide: o.hz });
    if (!hit) continue;
    b.x -= hit.nx * hit.deep; b.y -= hit.ny * hit.deep; worst = Math.max(worst, bounce(b, WALL, hit)); boxOf(b, box);
  }
  return worst;
}
const WALL = {}, shock = b => { b.dead = Math.max(b.dead, 1.6 + (b.likes % 1) * 2); b.hurt = true; b.lane = b.lane ?? 0; };

/** Every step of a run, also while the countdown runs. */
export function driveTraffic(sim, c, T, dt) {
  const { town } = c, { W, me, was, rnd } = town, all = [me, ...c.bots];
  const jumped = Math.hypot(c.x - was[0], c.y - was[1]) > 60;
  see(c, T);
  for (const b of c.bots) {
    const d = b.gone ? 0 : Math.hypot(b.x - c.x, b.y - c.y);
    if (!b.gone && (d > GONE || (jumped && d < 220) || (d > 1800 && (b.stood > 100 || (b.hurt && b.stood > 9 && b.face < 0.9))))) b.gone = true; // out of sight, where RECOVER puts the player, or hopelessly stuck
    if (b.gone) { comeBack(c, T, b, NEAR, GONE - 100); continue; }
    locate(W, T, b);
    if (Math.abs(b.off) > 400 && d > 1800) b.gone = true;
  }
  for (const b of c.bots) if (!b.gone) decide(c, T, b, all, dt);
  for (const b of c.bots) if (!b.gone) roll(sim, b, dt);
  // hits: everybody with everybody, then with what stands beside the road
  const P = town.solid ||= { box: {} }; Object.assign(P, { x: c.x, y: c.y, a: c.a, vx: c.vx, vy: c.vy, av: c.av || 0, body: town.body, mass: sim.P.mass || 1900 });
  P.turn = P.mass * ((town.body.front + town.body.back) ** 2 + 4 * town.body.side ** 2) / 12;
  const solid = [P, ...c.bots.filter(b => !b.gone)], before = [c.vx, c.vy]; let worst = 0;
  if (!(c.air && c.airT > 0.2)) for (const o of solid) boxOf(o, o.box);
  for (let round = 0; round < 2; round++) for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
    const A = solid[i], B = solid[j]; if ((A.x - B.x) ** 2 + (A.y - B.y) ** 2 > 75 ** 2) continue;
    const hit = touch(A.box, B.box); if (!hit) continue;
    const met = bounce(A, B, hit), a = B.mass / (A.mass + B.mass), deep = hit.deep + 0.02;
    A.x -= hit.nx * deep * a; A.y -= hit.ny * deep * a; B.x += hit.nx * deep * (1 - a); B.y += hit.ny * deep * (1 - a); boxOf(A, A.box); boxOf(B, B.box);
    if (met > 9) for (const o of [A, B]) if (o !== P) shock(o); // from 2 mph
    if (A === P) worst = Math.max(worst, met);
  }
  if (T.colG) for (const o of solid) if (o === P || Math.abs(o.off) > W.hw - 40) { const met = scenery(T, o, o.box); if (met > 9 && o !== P) shock(o); if (o === P) worst = Math.max(worst, met); }
  Object.assign(c, { x: P.x, y: P.y, vx: P.vx, vy: P.vy, av: P.av });
  if (worst) { v34Rec(c, c.vx - before[0], c.vy - before[1]); v27HitFx(sim, c, worst, true); }
  town.was = [c.x, c.y];
}
