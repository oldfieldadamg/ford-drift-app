// A gray squirrel: it searches the ground in short hops, sits up to eat, freezes when it hears a vehicle, dashes to a trunk and keeps that trunk between itself and the vehicle. It is out of the way of every one of them in time.
// No screen here. Metres, seconds, radians. Sources: docs/wildlife.md.
import { clamp, wrapPi } from '../physics/util.js';

const RUN = 6.2, CLIMB = 2.3, HEARS = 34, FLEES = 11, ROOM = 0.7; // m/s, m/s, metres, metres between it and a vehicle that passes
const OVER = { bound: 0.13, climb: 0.13, cling: 0.2, eat: 0.42, watch: 0.3, alert: 0.24, nose: 0.34, stand: 0.3 }; // seconds in which it gets into each movement
const soft = (v, want, dt, slow) => v + (want - v) * (1 - Math.exp(-dt / slow));
const toward = (v, want, by) => (v < want ? Math.min(want, v + by) : Math.max(want, v - by));

/** home: the tree it lives by, from hab.trees(). spot: [x, z] where it sits and eats, such as across the trail from it. */
export function createSquirrel(ctx, home, spot) {
  const { hab, rnd } = ctx, between = (a, b) => a + (b - a) * rnd(), a0 = rnd() * 6.283, r0 = home.thick + between(1.2, 3.5), p0 = spot || [home.x + Math.cos(a0) * r0, home.z + Math.sin(a0) * r0];
  let time = 0, last = null;
  const slip = [0, 0, 0], s = {
    kind: 'squirrel', size: between(0.92, 1.08), x: p0[0], z: p0[1], y: hab.ground(...p0), a: rnd() * 6.283, v: 0, act: 'nose', until: between(0.5, 2), tree: home, bold: between(0.75, 1.35),
    clip: 'nose', phase: rnd(), change: 0, fade: 1, stretch: 1, tilt: 0, lean: 0, yaw: 0, at: [0, 0, 0], // at: where it is drawn; lean: up a trunk, radians; yaw: turned on the trunk
    up: 0, round: 0, on: 0, facing: 1, // on the trunk: height, angle, how far it has turned onto it, and 1 head up or -1 head down
    heading: 0, calm: 0,
  };
  if (spot) Object.assign(s, { act: 'eat', clip: 'eat', until: 90 });
  const upright = () => s.clip === 'eat' || s.clip === 'watch';
  /** What it does next. The picture goes over from the pose it is in, whatever that is: see poseSquirrel(). */
  const act = (name, secs, clip) => {
    s.act = name; s.until = time + secs;
    if (!clip || clip === s.clip) return;
    s.change++; s.fade = 0; s.over = OVER[clip] * (upright() && clip === 'bound' ? 1.2 : 1); s.clip = clip;
    s.phase = clip === 'bound' ? 0.94 : clip === 'climb' ? 0.4 : clip === 'alert' || clip === 'watch' ? 0.1 : rnd(); // it starts to run from its gathered hind legs
  };

  /** Metres that stay between it and any vehicle in the next seconds if it goes this way, less for what is far off and may turn out otherwise. */
  function clear(heading, fast, secs = 1.7) {
    let least = 9;
    for (const c of ctx.cars) {
      if (Math.abs(c.x - s.x) + Math.abs(c.z - s.z) > 14 + c.speed * secs * 1.5) continue;
      const cos = Math.cos(c.a), sin = Math.sin(c.a);
      let x = s.x, z = s.z, v = fast ? s.v : 0;
      for (let t = 0; t <= secs; t += 0.1) {
        least = Math.min(least, beside(c, x - c.x - c.vx * t, z - c.z - c.vz * t, cos, sin) - 0.3 * t);
        if (fast) { v = Math.min(RUN, v + 2.4); x += Math.cos(heading) * v * 0.1; z += Math.sin(heading) * v * 0.1; }
      }
    }
    return least;
  }
  /** The way it wants if that is free, else the best one out of the way. */
  function way(want) {
    if (clear(want, true) > ROOM) return want;
    let best = want, most = -Infinity;
    for (let k = 0; k < 16; k++) {
      const h = want + k * Math.PI / 8, x = s.x + Math.cos(h) * 1.5, z = s.z + Math.sin(h) * 1.5;
      const score = Math.min(1.6, clear(h, true)) * 3 + 0.5 * Math.cos(h - want) + 0.7 * Math.cos(wrapPi(h - s.a)) * Math.min(1, s.v / 3) - (hab.hit(x, z, 0.15) || !hab.good(x, z, 1.2) ? 4 : 0);
      if (score > most) { most = score; best = h; }
    }
    return best;
  }

  function idle() { // a hop or two, then something else: they hardly ever go on for longer
    const k = rnd();
    if (k < 0.5) {
      const far = Math.hypot(s.x - s.tree.x, s.z - s.tree.z), home = Math.atan2(s.tree.z - s.z, s.tree.x - s.x);
      for (let q = 0; q < 6; q++) {
        const h = far > 7 ? home + between(-0.6, 0.6) : s.a + between(-1.5, 1.5), x = s.x + Math.cos(h) * 1.2, z = s.z + Math.sin(h) * 1.2;
        if (hab.good(x, z, 0.8) && !hab.hit(x, z, 0.15) && clear(h, true, 1) > 0.9 && !(hab.road(x, z) < 1 && hab.road(x, z) < hab.road(s.x, s.z))) { s.heading = h; s.pace = between(1.1, 2.6); act('hop', between(0.28, 0.95), 'bound'); return; }
      }
    }
    if (k < 0.72) act('nose', between(0.8, 2.6), 'nose'); else if (k < 0.84) act('stand', between(0.6, 1.8), rnd() < 0.5 ? 'alert' : 'stand'); else act('eat', between(5, 13), 'eat');
  }
  /** The tree to run to: close, not past the truck, thick enough. */
  function refuge() {
    const { truck } = ctx, all = hab.trees(s.x, s.z, 26).filter(t => t.climb), side = (x, z) => (x - truck.x) * truck.vz - (z - truck.z) * truck.vx, there = Math.hypot(s.x - truck.x, s.z - truck.z) / Math.max(1, truck.speed); // seconds until the truck is there
    let best, least = Infinity;
    for (const t of all) {
      const d = Math.hypot(t.x - s.x, t.z - s.z), other = Math.hypot(t.x - truck.x, t.z - truck.z), ux = (t.x - s.x) / (d || 1), uz = (t.z - s.z) / (d || 1), k = clamp((truck.x - s.x) * ux + (truck.z - s.z) * uz, 0, d), pass = Math.hypot(s.x + ux * k - truck.x, s.z + uz * k - truck.z);
      const score = d + (other < 5 ? 40 : 0) + (pass < 4 ? 40 : 0) + (truck.speed > 2 && side(s.x, s.z) * side(t.x, t.z) < 0 && there < d / RUN + 0.5 ? 40 : 0) + Math.max(0, d - other) * 1.5 + (t === home ? (spot ? -9 : -2) : t === s.tree ? -2 : 0) + 4 * ((t.x * 7.13 + t.z * 3.71 + a0) % 1); // about half take the closest one
      if (score < least) { least = score; best = t; }
    }
    return least < 40 ? best : undefined;
  }
  function dash() {
    const t = refuge();
    delete s.lost;
    if (t) s.tree = t; else s.lost = Math.atan2(s.z - ctx.truck.z, s.x - ctx.truck.x);
    s.zig = time + 0.3; s.veer = 0; s.checks = 0; s.go = time + (upright() ? 0.13 : 0.04); // from sitting it first drops onto its front feet
    act('dash', 12, 'bound');
  }
  const radius = h => s.tree.thick * Math.max(0.35, 1 - h / s.tree.tall) * 0.9;

  function decide(dt, dist, closing) {
    const { truck } = ctx, danger = (FLEES + 0.9 * Math.max(0, closing)) * s.bold * (s.calm > 15 ? 0.55 : 1);
    const still = truck.speed < 1;
    s.calm = still ? s.calm + dt : 0;
    if (['nose', 'stand', 'eat', 'hop', 'freeze'].includes(s.act)) {
      if (clear(0, false, 2.2) < ROOM) return dash(); // no time to stand still in front of a vehicle
      if (dist < danger) { if (s.act === 'freeze' || dist < danger * 0.6) return dash(); return act('freeze', between(0.12, 0.45), upright() ? 'watch' : 'alert'); }
      if (dist < Math.max(HEARS, danger * 1.7) && s.act !== 'freeze' && s.calm < 6 && !(s.used > time)) { s.used = time + between(5, 9); return act('freeze', between(1.4, 4.5), upright() ? 'watch' : 'alert'); }
      if (time > s.until) idle();
      return;
    }
    if (s.act === 'dash') {
      if (s.lost === undefined) {
        const d = Math.hypot(s.x - s.tree.x, s.z - s.tree.z), r = radius(0.2);
        s.heading = Math.atan2(s.tree.z - s.z, s.tree.x - s.x);
        if (d < r + 0.2) { s.round = Math.atan2(s.z - s.tree.z, s.x - s.tree.x); s.up = 0.02; s.on = 0; s.facing = 1; s.yaw = wrapPi(s.a - s.round - Math.PI); s.a = s.round + Math.PI; s.top = between(3.2, 6.5); act('climb', 20, 'climb'); return; }
        if (time > s.until) { act('stand', 1, 'alert'); return; }
      } else { s.heading = s.lost; if (dist > 26 && closing < 4) { delete s.lost; act('freeze', 2, 'alert'); return; } }
      if (time > s.checks) { s.checks = time + 0.1; const w = way(s.heading); s.dodge = w === s.heading ? undefined : w; }
      if (s.dodge !== undefined) { s.heading = s.dodge; s.go = Math.min(s.go, time); return; }
      if (s.lost === undefined && Math.hypot(s.x - s.tree.x, s.z - s.tree.z) < 2.5) return;
      if (time > s.zig) { s.zig = time + between(0.18, 0.4); s.veer = between(-0.4, 0.4); }
      s.heading += s.veer || 0;
      return;
    }
    if (s.act === 'climb') { if (s.up >= s.top) act('cling', between(2, 5), 'cling'); return; }
    if (s.act === 'cling') {
      if (dist < danger * 1.1 && s.up < s.tree.tall * 0.4 && s.facing > 0 && s.up < 7) { s.top = s.up + between(0.8, 2); act('climb', 9, 'climb'); return; }
      if (time > s.until) {
        if (dist < 24 && s.calm < 12) { s.until = time + between(1, 3); if (rnd() < 0.4 && s.up < 7) { s.top = s.up + between(0.3, 1); act('climb', 5, 'climb'); } return; }
        if (ctx.cars.some(c => Math.hypot(c.x - s.x, c.z - s.z) < 5)) { s.until = time + 3; return; }
        s.facing = -1; s.top = s.up; act('down', 20, 'climb');
      }
      return;
    }
    if (s.act === 'down') {
      if (dist < danger) { s.facing = 1; s.top = s.up + between(1.5, 3); act('climb', 9, 'climb'); return; }
      if (s.up <= 0.12) { s.up = 0; s.a = s.round; s.lean = -Math.PI / 2; s.yaw = wrapPi(s.yaw + Math.PI); s.x = s.tree.x + Math.cos(s.round) * (radius(0) + 0.24); s.z = s.tree.z + Math.sin(s.round) * (radius(0) + 0.24); act('stand', between(1, 2.5), 'alert'); }
    }
  }

  return Object.assign(s, {
    step(dt) {
      time += dt;
      const { truck } = ctx, dist = s.dist = Math.hypot(s.x - truck.x, s.z - truck.z), closing = ((s.x - truck.x) * truck.vx + (s.z - truck.z) * truck.vz) / Math.max(1, dist), climbing = ['climb', 'cling', 'down'].includes(s.act);
      decide(dt, dist, closing);
      s.fade = Math.min(1, s.fade + dt / (s.over || 0.2));
      if (!climbing) {
        const want = s.act === 'dash' ? (time < s.go ? 0 : RUN) : s.act === 'hop' ? s.pace : 0;
        s.v = toward(s.v, want, dt * (want > s.v ? 26 : 18));
        if (want) { const off = wrapPi(s.heading - s.a), spin = clamp(off * 12, -14, 14); s.a += spin * dt; if (Math.abs(off) > 1 && s.v > 2) s.v = Math.max(1.5, s.v - 40 * dt); }
        s.x += Math.cos(s.a) * s.v * dt; s.z += Math.sin(s.a) * s.v * dt;
        const hit = !(s.act === 'dash' && s.lost === undefined && Math.hypot(s.x - s.tree.x, s.z - s.tree.z) < 1.2) && hab.hit(s.x, s.z, 0.12); if (hit) { s.x += hit[0] * hit[2]; s.z += hit[1] * hit[2]; }
        for (const c of ctx.cars) { // the last leap aside
          const cos = Math.cos(c.a), sin = Math.sin(c.a), d = beside(c, s.x - c.x, s.z - c.z, cos, sin);
          if (d < 0.3) { const by = Math.sign((s.z - c.z) * cos - (s.x - c.x) * sin) || 1, m = Math.min(7 * dt, 0.3 - d); s.x -= sin * by * m; s.z += cos * by * m; }
        }
        const y = hab.ground(s.x, s.z), c = Math.cos(s.a) * 0.1, k = Math.sin(s.a) * 0.1;
        s.y = Math.abs(y - s.y) > 0.6 ? y : soft(s.y, y, dt, 0.02); s.tilt = soft(s.tilt, Math.atan2(hab.ground(s.x + c, s.z + k) - hab.ground(s.x - c, s.z - k), 0.2), dt, 0.05);
        s.on = 0; s.lean = toward(s.lean, 0, dt * 8); s.yaw = toward(s.yaw, 0, dt * 10);
        s.stretch = soft(s.stretch, s.act === 'dash' ? 1 : clamp(s.v / 5, 0.32, 0.8), dt, 0.05);
      } else {
        s.on = Math.min(1, s.on + dt * 9); s.stretch = 1; s.lean = toward(s.lean, Math.PI / 2, dt * 14); s.tilt = toward(s.tilt, 0, dt * 8);
        const move = s.act === 'climb' ? 1 : s.act === 'down' && s.yaw > 2.4 ? -0.55 : 0; // down it goes head first, once it has turned round
        s.v = toward(s.v, move * CLIMB * (0.75 + 0.35 * Math.sin(time * 5)), dt * 22);
        s.up = Math.max(0, s.up + s.v * dt);
        const hide = Math.atan2(s.tree.z - truck.z, s.tree.x - truck.x), off = wrapPi(hide - s.round); // the far side of the trunk
        const peek = s.act === 'cling' && Math.abs(off) < 0.9; // from the edge of it one eye sees the truck
        s.swing = soft(s.swing || 0, peek || dist > 60 || s.on < 1 ? 0 : clamp(off * 3, -1, 1) * (s.act === 'cling' ? 1.1 : 2) / Math.max(0.12, radius(s.up)), dt, 0.08);
        s.round += s.swing * dt;
        const r = radius(s.up);
        s.x = s.tree.x + Math.cos(s.round) * r; s.z = s.tree.z + Math.sin(s.round) * r; s.y = hab.ground(s.tree.x, s.tree.z) + s.up + 0.05; s.a = s.round + Math.PI;
        const aslant = Math.abs(s.swing) > 0.3 && Math.abs(s.v) < 1.5 ? 0.7 * Math.sign(s.swing) : 0;
        s.yaw = toward(s.yaw, s.facing > 0 ? aslant : Math.PI - aslant, dt * 9);
        if (s.act === 'cling' && Math.abs(s.swing * r) > 0.25 && s.clip !== 'climb') act('cling', Math.max(0.5, s.until - time), 'climb'); else if (s.act === 'cling' && Math.abs(s.swing * r) < 0.12 && s.clip === 'climb') act('cling', Math.max(0.5, s.until - time), 'cling');
      }
      const going = s.clip === 'bound' ? s.v / (0.62 * (0.25 + 0.75 * s.stretch)) : s.clip === 'climb' ? Math.max(Math.abs(s.v), Math.abs(s.swing || 0) * radius(s.up)) / 0.34 : 1 / (ctx.secs?.[s.clip] || 2);
      if (s.act === 'hop' && s.v < 0.3 && s.clip === 'bound' && time > s.until) idle();
      s.phase = (s.phase + going * dt) % 1;
      // where it is drawn: onto the trunk and off it again without a jump
      if (last && last[3] !== s.act) for (const [k, v] of [s.x, s.y, s.z].entries()) { const d = last[k] + slip[k] - v; if (Math.abs(d) < 0.8) slip[k] = d; }
      last = [s.x, s.y, s.z, s.act];
      for (let k = 0; k < 3; k++) { s.at[k] = last[k] + slip[k]; slip[k] *= Math.exp(-dt / 0.08); }
      s.alarmed = ['dash', 'climb', 'cling', 'freeze'].includes(s.act);
    },
  });
}

/** Metres between a place and a vehicle: x, z from its middle, cos and sin of its direction. */
function beside(car, x, z, cos, sin) { return Math.hypot(Math.max(0, Math.abs(x * cos + z * sin) - car.long), Math.max(0, Math.abs(z * cos - x * sin) - car.half)); }

/** Its skeleton. p, q: two poses to work with. Every change of movement starts from the pose it was last seen in, so nothing can jump, not even when it is interrupted halfway. */
export function poseSquirrel(rig, s, p, q) {
  rig.sample(p, s.clip, s.phase);
  if (s.clip === 'bound' && s.stretch < 1) { rig.sample(q, 'stand', 0); rig.blend(p, q, 0.55 * (1 - s.stretch)); }
  if (!s.shown) { s.shown = rig.pose(); s.held = rig.pose(); s.seen = s.change; rig.copy(s.shown, p); s.fade = 1; }
  if (s.seen !== s.change) { s.seen = s.change; rig.copy(s.held, s.shown); }
  if (s.fade < 1) rig.blend(p, s.held, 1 - s.fade * s.fade * (3 - 2 * s.fade));
  rig.copy(s.shown, p);
  return p;
}
