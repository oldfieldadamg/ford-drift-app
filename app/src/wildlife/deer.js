// Deer in small groups: they graze, walk a few steps, look around, rest; they notice the truck, warn each other, run into cover, stop and look back.
// No screen here. What real deer do, with the sources of the distances and speeds: docs/wildlife.md. Metres, seconds, radians.
import { clamp, wrapPi } from '../physics/util.js';

const NEAR = 22, PER_SPEED = 2.2, FAR = 90; // from how far away they run: at least this, more for each m/s that the truck comes closer, at most this
const GAITS = [['slow', 0.99, 1.15], ['walk', 1.41, 2.4], ['trot', 6.6, 8], ['run', 10.6, 12.6], ['sprint', 14.1, 99]]; // movement, its speed in the file, up to which speed it is used
const STILL = new Set(['graze', 'stand', 'look', 'lie']);
const toward = (v, want, by) => (v < want ? Math.min(want, v + by) : Math.max(want, v - by));
const soft = (v, want, dt, slow) => v + (want - v) * (1 - Math.exp(-dt / slow));

/** ctx: { hab, truck: { x, z, vx, vz, speed }, rnd }. plan: 'graze', 'rest', or 'cross' (waiting beside the trail). heads: how many. */
export function createHerd(ctx, { x, z, heads = 3, coat = 'white', plan = 'graze' }) {
  const { hab, rnd } = ctx, between = (a, b) => a + (b - a) * rnd(), all = [], face = rnd() * 6.283;
  let time = 0, calm = 0, moved = 0, way = null, crossed = plan !== 'cross';
  for (let i = 0; i < heads; i++) {
    let at = [x, z];
    for (let k = 0; k < 12 && i; k++) { const a = rnd() * 6.283, r = between(2.6, 4 + 2.2 * heads), p = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (hab.good(...p) && hab.road(...p) > 2 && !hab.hit(...p, 0.8) && all.every(d => Math.hypot(d.x - p[0], d.z - p[1]) > 2.2)) { at = p; break; } }
    const rest = plan === 'rest' && rnd() < 0.75, size = i === 0 ? between(0.98, 1.05) : rnd() < 0.35 ? between(0.66, 0.78) : between(0.93, 1.02);
    all.push({
      kind: 'deer', coat, buck: i === (heads > 1 ? heads - 1 : 0) && size > 0.9 && rnd() < 0.5, size, x: at[0], z: at[1], a: face + between(-1.6, 1.6), v: 0, want: 0, spin: 0, turn: 0,
      act: rest ? 'lie' : 'graze', until: between(4, 14), clip: rest ? 'lie' : 'graze', phase: rnd(), before: null, was: 0, fade: 1, over: 0.4,
      bold: between(0.8, 1.25), alarm: 0, look: { yaw: 0, up: 0, on: 0 }, neck: 0, ears: [0, 0], earsTo: [0, 0], earsNext: 0, tail: 0, tailTo: 0, wag: rnd() * 6, flick: 0, slow: between(0.12, 0.8), goal: null, lift: 0, tilt: 0, roll: 0, y: hab.ground(...at), heading: 0,
    });
  }

  function movement(d, clip, over = 0.22) {
    if (d.clip === clip) return;
    d.before = d.clip; d.was = d.phase; d.fade = 0; d.over = over; d.clip = clip;
    d.phase = STILL.has(clip) ? (clip === 'graze' ? 0 : rnd()) : clip === 'rise' ? 0 : d.phase;
  }
  /** Turns towards a heading. Fast animals can not turn as sharply: at most about 0.9 g sideways. */
  function steer(d, heading, dt, sharp = 1) {
    const off = wrapPi(heading - d.a), most = d.v > 2 ? Math.min(4.5, 8.8 / d.v) : 1.1 + 0.9 * d.v * sharp + (d.act === 'flee' ? 5 : 0);
    const spin = clamp(off * 3.2, -most, most);
    d.spin = toward(d.spin, spin, (d.act === 'flee' ? 24 : 5) * dt);
    d.a += d.spin * dt;
  }
  /** The best way out: away from the truck, not across its bows, into cover, over ground it can run on. */
  function escape(d, keep) {
    const { truck } = ctx, away = Math.atan2(d.z - truck.z, d.x - truck.x), fast = truck.speed > 2, drives = Math.atan2(truck.vz, truck.vx), aside = fast ? wrapPi(away - drives) : 0;
    let best = -Infinity, heading = away;
    for (let k = 0; k < 16; k++) {
      const h = k * Math.PI / 8, c = Math.cos(h), s = Math.sin(h);
      let score = 1.5 * Math.cos(h - away) + (keep === undefined ? 0 : 0.9 * Math.cos(h - keep));
      if (fast) score += 1.1 * Math.cos(wrapPi(h - drives - Math.sign(aside || 1) * 1.5)); // to the side it is already on
      score += 0.5 * Math.cos(h - d.a);
      for (const r of [5, 14, 30]) {
        const px = d.x + c * r, pz = d.z + s * r;
        if (!hab.good(px, pz, 0.75)) { score -= 40 / r; continue; }
        if (hab.hit(px, pz, 0.7)) score -= 0.5;
        if (r > 6) score += 0.5 * hab.live(px, pz).thick + (hab.road(px, pz) < 0 ? -0.5 : 0);
      }
      if (score > best) { best = score; heading = h; }
    }
    return heading;
  }
  /** Bends the way around trees and rocks, and around the others. */
  function around(d, heading) {
    const ahead = clamp(d.v * 0.55, 1.2, 7), c = Math.cos(heading), s = Math.sin(heading);
    for (const by of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
      const h = heading + by, x1 = d.x + Math.cos(h) * ahead, z1 = d.z + Math.sin(h) * ahead;
      if (!hab.hit(x1, z1, 0.6) && !hab.hit(d.x + Math.cos(h) * ahead * 0.5, d.z + Math.sin(h) * ahead * 0.5, 0.55) && (d.act === 'flee' || hab.good(x1, z1, 0.75))) return h;
    }
    return Math.atan2(s, c) + 1.9;
  }
  const free = (d, px, pz) => hab.good(px, pz) && !hab.hit(px, pz, 0.8) && all.every(o => o === d || Math.hypot(o.x - px, o.z - pz) > 2);

  /** The whole group knows: those who have not seen it hear the others. */
  function run(first, cross) {
    way = cross ?? escape(first);
    moved = time;
    for (const d of all) if (d.act !== 'flee' && d.act !== 'gone') { d.goes = time + (d === first ? 0.05 : d.slow); d.goal = null; }
  }

  function decide(d, dt, dist, closing, near) {
    const { truck } = ctx, danger = near * d.bold;
    if (d.act === 'flee') {
      if (time > d.next) { d.next = time + between(0.7, 1.2); d.heading = d.crossing > time ? way + d.own : dist > 14 && all.length > 1 && d !== all[0] ? escape(d, way) : escape(d, d.heading); }
      const urgent = dist < 16 || closing > 0 && dist / closing < 2.2;
      d.want = d.crossing > time ? (urgent ? 14 : 9.5) * d.pace : urgent ? 14.2 : 10.8 * d.pace;
      if (time > d.crossing && dist > d.enough && closing < 6 && !urgent) { d.act = 'slowing'; d.want = 0; d.until = time + 6; }
      return;
    }
    if (d.act === 'slowing') { // from the gallop through a trot to a stand, and a look back
      d.want = d.v > 7 ? 5.5 : d.v > 3 && dist < d.enough * 1.25 ? 3.4 : 0;
      if (d.v < 0.15 || time > d.until) { d.act = 'watch'; d.until = time + between(4, 9); d.want = 0; }
    }
    if (d.goes !== undefined && time > d.goes) { // away!
      d.goes = undefined; d.act = 'flee'; d.pace = between(0.92, 1.08); d.own = between(-0.2, 0.2); d.next = time + between(0.5, 0.9); d.heading = way + d.own; d.crossing = way === d.cross ? time + 26 / 9 : 0; d.enough = Math.max(48, near * 1.4) * between(0.95, 1.3);
      if (d.clip === 'lie') { d.act = 'up'; d.then = 'flee'; movement(d, 'rise', 0.15); d.hurry = 3.4; }
      return;
    }
    if (d.goes !== undefined) return;
    if (d.act === 'up') return;
    if (dist < danger) return run(d);
    const aware = dist < danger * 1.9 + 16 && calm < 14 * d.bold;
    if (aware && !['alert', 'watch', 'slowing'].includes(d.act)) { // one lifts its head, a moment later all do
      if (d.act === 'lie') { d.until = time + 3; } else { d.act = 'alert'; d.want = 0; d.until = time + between(6, 12); movement(d, 'stand', 0.42); }
      for (const o of all) if (o !== d && o.act === 'graze' && !(o.warned > time)) { o.warned = time + between(0.25, 0.9); }
    } else if (d.warned && time > d.warned && d.act === 'graze') { d.warned = 0; d.act = 'alert'; d.want = 0; d.until = time + between(4, 9); movement(d, 'stand', 0.42); }
    if (time < d.until) { if (d.act === 'stroll') { if (Math.hypot(d.goal[0] - d.x, d.goal[1] - d.z) < 0.6) d.until = 0; else d.heading = Math.atan2(d.goal[1] - d.z, d.goal[0] - d.x); } return; }
    // what comes next in a quiet life
    if (d.act === 'lie') { d.until = time + between(20, 60); if (rnd() < 0.3) { d.act = 'up'; d.then = 'graze'; d.hurry = 1; movement(d, 'rise', 0.4); } return; }
    if (d.act === 'alert' && aware && rnd() < 0.6) { d.until = time + between(3, 7); return; }
    if ((d.act === 'watch' || d.act === 'alert') && dist < danger * 2.4 && rnd() < 0.7) { // not quite at ease: a few steps away from it
      const a = Math.atan2(d.z - truck.z, d.x - truck.x) + between(-0.7, 0.7), r = between(7, 16), p = [d.x + Math.cos(a) * r, d.z + Math.sin(a) * r];
      if (free(d, ...p)) { d.goal = p; d.act = 'stroll'; d.want = between(1.3, 1.7); d.until = time + 14; return; }
    }
    const k = rnd();
    if (d.act !== 'stroll' && k < 0.5) {
      for (let q = 0; q < 6; q++) { const a = d.a + between(-1.3, 1.3), r = between(1.6, 6.5), p = [d.x + Math.cos(a) * r, d.z + Math.sin(a) * r]; if (free(d, ...p) && hab.road(...p) > 1) { d.goal = p; d.act = 'stroll'; d.want = between(0.65, 1.05); d.until = time + 16; return; } }
    }
    d.want = 0; d.goal = null;
    if (k > 0.86) { d.act = 'idle'; d.until = time + 5.2; movement(d, 'look', 0.5); } else { d.act = 'graze'; d.until = time + between(7, 21); movement(d, 'graze', 0.6); }
  }

  function body(d, dt, dist) {
    const { truck } = ctx;
    // ---- legs
    const going = d.act === 'flee' || d.act === 'slowing' || d.act === 'stroll';
    d.v = toward(d.v, d.want * (d.act === 'flee' ? 1 : Math.min(1, d.size + 0.1)), dt * (d.act === 'flee' ? 9 : d.want < d.v ? (d.v > 3 ? 5 : 1.6) : 1.4));
    if (going || d.v > 0.05) steer(d, around(d, d.heading), dt); else d.spin = toward(d.spin, 0, 6 * dt);
    if (d.v > 0.12) {
      const now = GAITS.findIndex(g => g[0] === d.clip), at = GAITS.findIndex(g => d.v / d.size ** 0.5 < g[2]), i = now >= 0 && Math.abs(at - now) === 1 && Math.abs(d.v / d.size ** 0.5 - GAITS[Math.min(at, now)][2]) < 0.12 * GAITS[Math.min(at, now)][2] ? now : at; // does not flicker between two
      movement(d, GAITS[i][0], i > 1 ? 0.16 : 0.32);
      d.x += Math.cos(d.a) * d.v * dt; d.z += Math.sin(d.a) * d.v * dt;
    } else if (GAITS.some(g => g[0] === d.clip)) movement(d, 'stand', 0.35);
    const hit = d.act !== 'lie' && hab.hit(d.x, d.z, 0.42);
    if (hit) { d.x += hit[0] * hit[2]; d.z += hit[1] * hit[2]; }
    for (const o of all) if (o !== d) { const dx = d.x - o.x, dz = d.z - o.z, r = Math.hypot(dx, dz); if (r < 1.3 && r > 0.01) { const by = (1.3 - r) * Math.min(1, 4 * dt); d.x += dx / r * by; d.z += dz / r * by; } }
    if (d.act !== 'lie') for (const car of ctx.cars) { // it always gets out of the way, of every vehicle
      const far = Math.hypot(d.x - car.x, d.z - car.z); if (far >= 4.4) continue;
      const c = Math.cos(car.a), s = Math.sin(car.a), side = Math.sign((d.z - car.z) * c - (d.x - car.x) * s) || 1, by = (4.4 - far) * Math.min(1, 9 * dt);
      d.x += -s * side * by; d.z += c * side * by;
      if (d.act === 'flee') { d.heading = Math.atan2(c * side, -s * side); d.next = time + 0.5; }
    }
    // ---- which picture of the movement
    d.fade = Math.min(1, d.fade + dt / d.over);
    d.was += dt * 0.3;
    if (d.clip === 'rise') {
      d.phase += dt / 3.13 * d.hurry;
      if (d.phase >= 1) { d.phase = 1; d.act = d.then; d.until = time + 2; if (d.act !== 'flee') movement(d, 'graze', 0.6); else { d.next = time + 0.6; } }
    } else { const g = GAITS.find(q => q[0] === d.clip); d.rate = g ? clamp(d.v / g[1] / d.size ** 0.6, 0.42, 1.7) : 1; }
    // ---- slope, by the ground under its fore and hind legs
    const c = Math.cos(d.a) * 0.42 * d.size, s = Math.sin(d.a) * 0.42 * d.size, f = hab.ground(d.x + c, d.z + s), b = hab.ground(d.x - c, d.z - s), y = (f + b) / 2;
    d.y = Math.abs(y - d.y) > 1.5 ? y : soft(d.y, y, dt, 0.05);
    d.tilt = soft(d.tilt, Math.atan2(f - b, 0.84 * d.size), dt, 0.09);
    d.roll = soft(d.roll, clamp(d.spin * d.v / 9.81, -0.5, 0.5) * 0.55, dt, 0.12); // leans into a bend
    // ---- head, ears, tail
    const rel = wrapPi(Math.atan2(truck.z - d.z, truck.x - d.x) - d.a), watches = d.act === 'alert' || d.act === 'watch' || d.act === 'slowing' && d.v < 4 || d.goes !== undefined || d.act === 'lie' && calm < 14 && dist < 60 || d.act === 'stroll' && d.want > 1.2;
    const sees = watches && Math.abs(rel) < 2.6, quick = d.act === 'alert' ? 0.16 : 0.3;
    d.look.on = soft(d.look.on, sees ? 1 : 0, dt, quick);
    d.look.yaw = soft(d.look.yaw, sees ? clamp(rel, -1.9, 1.9) : clamp(d.spin * 0.5, -0.6, 0.6), dt, quick);
    d.look.up = soft(d.look.up, sees ? clamp(Math.atan2(truck.y + 1.2 - d.y - 1.4 * d.size, dist), -0.5, 0.5) : 0, dt, quick);
    if ((d.act === 'alert' || d.act === 'watch' || d.act === 'lie') && !(watches || sees)) d.look.yaw = soft(d.look.yaw, 0.5 * Math.sin(time * 0.35 + d.wag), dt, 0.5);
    d.neck = soft(d.neck, d.act === 'alert' || d.act === 'watch' || d.goes !== undefined ? 1 : d.act === 'flee' ? 0.35 : 0, dt, 0.2);
    const wary = d.act === 'alert' || d.act === 'watch';
    if (time > d.earsNext) { d.earsNext = time + (wary ? between(0.5, 1.8) : between(0.6, 3.5)); const k = Math.floor(rnd() * 2); d.earsTo[k] = wary ? between(0.75, 1) : between(-0.5, 0.9); if (rnd() < 0.4) d.earsTo[1 - k] = d.earsTo[k]; }
    for (const k of [0, 1]) d.ears[k] = soft(d.ears[k], d.act === 'flee' ? -0.8 : d.earsTo[k], dt, 0.07);
    if (d.act === 'flee') d.tailTo = coat === 'white' ? 1 : 0.1; else if (d.act !== 'slowing') { if (rnd() < dt * 0.16) d.flick = 1; d.tailTo = wary && coat === 'white' && dist < 60 ? 0.35 : 0; }
    d.tail = soft(d.tail, d.tailTo, dt, d.tailTo > d.tail ? 0.12 : 0.6);
    d.flick = Math.max(0, d.flick - dt * 1.3);
    d.wag += dt * (d.act === 'flee' ? 9 : 14);
    d.gone = time;
  }

  return {
    kind: 'deer', all, get way() { return way; },
    get running() { return all.some(d => d.act === 'flee'); },
    step(dt) {
      time += dt;
      const { truck } = ctx;
      calm = truck.speed > 1.2 ? Math.max(0, calm - 4 * dt) : calm + dt; // a truck that only stands there is forgotten after a while
      let least = Infinity, first;
      for (const d of all) { d.dist = Math.hypot(d.x - truck.x, d.z - truck.z); if (d.dist < least) { least = d.dist; first = d; } }
      const f = first, closing = ((f.x - truck.x) * truck.vx + (f.z - truck.z) * truck.vz) / Math.max(1, least), near = calm > 8 ? 10 : clamp(NEAR + PER_SPEED * Math.max(0, closing), NEAR, FAR);
      if (!crossed) { // waiting beside the trail: across it in front of the truck, if there is time for all of them
        const secs = closing > 1 ? least / closing : Infinity, needs = 2.9 + 0.45 * heads;
        if (least < 85 && secs < needs + 1.4) {
          crossed = true;
          let over = null;
          if (secs > needs && least > 26) { let low = Infinity; for (let k = 0; k < 16; k++) { const h = k * Math.PI / 8, r = [6, 10, 14, 20].map(q => hab.road(f.x + Math.cos(h) * q, f.z + Math.sin(h) * q)), d = Math.min(...r); if (d < -0.8 && r[3] > 2 && hab.good(f.x + Math.cos(h) * 20, f.z + Math.sin(h) * 20, 0.75) && r.findIndex(q => q < 0) * 10 + d < low) { low = r.findIndex(q => q < 0) * 10 + d; over = h; } } }
          if (over !== null) { for (const [i, d] of all.entries()) { d.cross = over; d.slow = 0.1 + i * between(0.35, 0.7); } run(f, over); } else run(f);
        }
      }
      for (const d of all) { decide(d, dt, d.dist, closing, near); body(d, dt, d.dist); }
      for (const d of all) if (d.clip !== 'rise') d.phase = (d.phase + dt * (d.rate ?? 1) / (ctx.secs?.[d.clip] || 1)) % 1;
    },
  };
}

/** Bends the skeleton the way the animal wants. p, q: two poses to work with. */
export function poseDeer(rig, d, p, q) {
  rig.sample(p, d.clip, d.phase, d.clip === 'rise');
  if (d.fade < 1 && d.before) { rig.sample(q, d.before, d.before === 'rise' ? 1 : d.was % 1, d.before === 'rise'); const f = d.fade * d.fade * (3 - 2 * d.fade); rig.blend(p, q, 1 - f); }
  const up = d.neck, { yaw, up: lift, on } = d.look, side = -yaw;
  rig.bend(p, 'Neck1', 'y', side * 0.2); rig.bend(p, 'Neck2', 'y', side * 0.24); rig.bend(p, 'Neck3', 'y', side * 0.24); rig.bend(p, 'Head', 'y', side * 0.3);
  rig.bend(p, 'Neck1', 'z', 0.42 * up); rig.bend(p, 'Neck3', 'z', 0.08 * up); rig.bend(p, 'Head', 'z', -0.46 * up + lift * on);
  if (d.act === 'stroll' && d.want < 1.2) { rig.bend(p, 'Neck1', 'z', -0.45); rig.bend(p, 'Neck2', 'z', -0.22); } // looking for the next bite
  const bend = -d.spin * Math.min(1, d.v / 3) * 0.05;
  rig.bend(p, 'Spine1', 'y', bend); rig.bend(p, 'Spine2', 'y', bend);
  for (const [k, ear] of ['LEar1', 'REar1'].entries()) { const e = d.ears[k]; rig.bend(p, ear, 'z', e * 0.75); rig.bend(p, ear, 'y', (k ? -1 : 1) * Math.max(0, e) * 0.35); }
  const flick = d.flick > 0 ? Math.sin(d.flick * 14) * d.flick : 0;
  rig.bend(p, 'Tail1', 'z', -1.0 * d.tail + 1.15 * (1 - d.tail)); rig.bend(p, 'Tail2', 'z', -0.5 * d.tail);
  rig.bend(p, 'Tail1', 'y', flick * 0.6 + d.tail * 0.28 * Math.sin(d.wag));
  return p;
}
