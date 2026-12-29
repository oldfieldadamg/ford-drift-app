// A gray squirrel: it searches the ground in short hops, sits up to eat, freezes when it hears the truck, dashes to a trunk and keeps that trunk between itself and the truck.
// No screen here. Metres, seconds, radians. Sources: docs/wildlife.md.
import { clamp, wrapPi } from '../physics/util.js';

const RUN = 6.2, CLIMB = 2.3, HEARS = 34, FLEES = 11; // m/s, m/s, metres
const soft = (v, want, dt, slow) => v + (want - v) * (1 - Math.exp(-dt / slow));
const toward = (v, want, by) => (v < want ? Math.min(want, v + by) : Math.max(want, v - by));

/** home: the tree it lives by, from hab.trees(). spot: [x, z] where it sits and eats, such as across the trail from it. */
export function createSquirrel(ctx, home, spot) {
  const { hab, rnd } = ctx, between = (a, b) => a + (b - a) * rnd(), a0 = rnd() * 6.283, r0 = home.thick + between(1.2, 3.5), p0 = spot || [home.x + Math.cos(a0) * r0, home.z + Math.sin(a0) * r0];
  let time = 0;
  const s = {
    kind: 'squirrel', size: between(0.92, 1.08), x: p0[0], z: p0[1], y: hab.ground(...p0), a: rnd() * 6.283, v: 0, act: 'nose', until: between(0.5, 2), tree: home, bold: between(0.75, 1.35),
    clip: 'nose', phase: rnd(), before: null, was: 0, fade: 1, sits: false, rear: 0, look: 0, stretch: 1, tilt: 0,
    up: 0, round: 0, on: 0, facing: 1, // on the trunk: height, angle, how far it has turned onto it, and 1 head up or -1 head down
    heading: 0, calm: 0,
  };
  if (spot) Object.assign(s, { act: 'eat', clip: 'alert', until: 90 });
  const act = (name, secs, clip) => { s.act = name; s.until = time + secs; if (clip && clip !== s.clip) { s.before = s.clip; s.was = s.phase; s.fade = 0; s.clip = clip; if (clip !== 'bound' && clip !== 'climb') s.phase = clip === 'alert' ? 0.1 : rnd(); } };

  function idle() { // a hop or two, then something else: they hardly ever go on for longer
    const k = rnd();
    if (k < 0.5) {
      const far = Math.hypot(s.x - s.tree.x, s.z - s.tree.z), home = Math.atan2(s.tree.z - s.z, s.tree.x - s.x);
      for (let q = 0; q < 6; q++) {
        const h = far > 7 ? home + between(-0.6, 0.6) : s.a + between(-1.5, 1.5), x = s.x + Math.cos(h) * 1.2, z = s.z + Math.sin(h) * 1.2;
        if (hab.good(x, z, 0.8) && !hab.hit(x, z, 0.15)) { s.heading = h; s.pace = between(1.1, 2.6); act('hop', between(0.28, 0.95), 'bound'); return; }
      }
    }
    if (k < 0.72) act('nose', between(0.8, 2.6), 'nose'); else if (k < 0.84) act('stand', between(0.6, 1.8), rnd() < 0.5 ? 'alert' : 'stand'); else act('eat', between(5, 13), 'alert');
  }
  /** The tree to run to: close, not past the truck, thick enough. */
  function refuge() {
    const { truck } = ctx, all = hab.trees(s.x, s.z, 26).filter(t => t.climb), side = (x, z) => (x - truck.x) * truck.vz - (z - truck.z) * truck.vx, there = Math.hypot(s.x - truck.x, s.z - truck.z) / Math.max(1, truck.speed); // seconds until the truck is there
    let best, least = Infinity;
    for (const t of all) {
      const d = Math.hypot(t.x - s.x, t.z - s.z), other = Math.hypot(t.x - truck.x, t.z - truck.z), ux = (t.x - s.x) / (d || 1), uz = (t.z - s.z) / (d || 1), k = clamp((truck.x - s.x) * ux + (truck.z - s.z) * uz, 0, d), pass = Math.hypot(s.x + ux * k - truck.x, s.z + uz * k - truck.z);
      const score = d + (other < 5 ? 40 : 0) + (pass < 4 ? 40 : 0) + (truck.speed > 2 && side(s.x, s.z) * side(t.x, t.z) < 0 && there < d / RUN + 0.5 ? 40 : 0) + Math.max(0, d - other) * 1.5 + (t === home ? (spot ? -9 : -2) : t === s.tree ? -2 : 0);
      if (score < least) { least = score; best = t; }
    }
    return best;
  }
  function dash() {
    const t = refuge();
    if (t) s.tree = t; else if (!s.lost) s.lost = Math.atan2(s.z - ctx.truck.z, s.x - ctx.truck.x);
    s.zig = 0; s.zigs = 0;
    act('dash', 12, 'bound');
  }
  const radius = h => s.tree.thick * Math.max(0.35, 1 - h / s.tree.tall) * 0.9;

  function decide(dt, dist, closing) {
    const { truck } = ctx, danger = (FLEES + 0.9 * Math.max(0, closing)) * s.bold * (s.calm > 15 ? 0.55 : 1);
    const still = truck.speed < 1;
    s.calm = still ? s.calm + dt : 0;
    if (['nose', 'stand', 'eat', 'hop', 'freeze'].includes(s.act)) {
      if (dist < danger) { if (s.act === 'freeze' || dist < danger * 0.6) return dash(); return act('freeze', between(0.12, 0.45), 'alert'); }
      if (dist < Math.max(HEARS, danger * 1.7) && s.act !== 'freeze' && s.calm < 6 && !(s.used > time)) { s.used = time + between(5, 9); return act('freeze', between(1.4, 4.5), 'alert'); }
      if (time > s.until) idle();
      return;
    }
    if (s.act === 'dash') {
      if (s.lost === undefined) {
        const d = Math.hypot(s.x - s.tree.x, s.z - s.tree.z), r = radius(0.2);
        s.heading = Math.atan2(s.tree.z - s.z, s.tree.x - s.x);
        if (d < r + 0.2) { s.round = Math.atan2(s.z - s.tree.z, s.x - s.tree.x); s.up = 0.02; s.on = 0; s.facing = 1; s.top = between(3.2, 6.5); act('climb', 20, 'climb'); return; }
        if (d < 2.5) return;
      } else { s.heading = s.lost; if (dist > 45) { delete s.lost; act('freeze', 2, 'alert'); } }
      if (time > s.zig) { s.zig = time + between(0.18, 0.4); s.veer = between(-0.4, 0.4); }
      s.heading += s.veer || 0;
      return;
    }
    if (s.act === 'climb') { if (s.up >= s.top) act('cling', between(2, 5), 'cling'); return; }
    if (s.act === 'cling') {
      if (dist < danger * 1.1 && s.up < s.tree.tall * 0.4 && s.facing > 0 && s.up < 7) { s.top = s.up + between(0.8, 2); act('climb', 9, 'climb'); return; }
      if (time > s.until) {
        if (dist < 24 && s.calm < 12) { s.until = time + between(1, 3); if (rnd() < 0.4 && s.up < 7) { s.top = s.up + between(0.3, 1); act('climb', 5, 'climb'); } return; }
        s.facing = -1; s.top = s.up; act('down', 20, 'climb');
      }
      return;
    }
    if (s.act === 'down') {
      if (dist < danger) { s.facing = 1; s.top = s.up + between(1.5, 3); act('climb', 9, 'climb'); return; }
      if (s.up <= 0.12) { s.up = 0; s.a = s.round; s.x = s.tree.x + Math.cos(s.round) * (radius(0) + 0.24); s.z = s.tree.z + Math.sin(s.round) * (radius(0) + 0.24); act('stand', between(1, 2.5), 'alert'); s.off = 1; }
    }
  }

  return Object.assign(s, {
    step(dt) {
      time += dt;
      const { truck } = ctx, dist = s.dist = Math.hypot(s.x - truck.x, s.z - truck.z), closing = ((s.x - truck.x) * truck.vx + (s.z - truck.z) * truck.vz) / Math.max(1, dist), climbing = ['climb', 'cling', 'down'].includes(s.act);
      decide(dt, dist, closing);
      s.fade = Math.min(1, s.fade + dt / 0.11);
      if (!climbing) {
        const want = s.act === 'dash' ? RUN : s.act === 'hop' ? s.pace : 0;
        s.v = toward(s.v, want, dt * (want > s.v ? 26 : 18));
        if (want) { const off = wrapPi(s.heading - s.a), spin = clamp(off * 12, -14, 14); s.a += spin * dt; if (Math.abs(off) > 1 && s.v > 2) s.v = Math.max(1.5, s.v - 40 * dt); }
        s.x += Math.cos(s.a) * s.v * dt; s.z += Math.sin(s.a) * s.v * dt;
        const hit = !(s.act === 'dash' && s.lost === undefined && Math.hypot(s.x - s.tree.x, s.z - s.tree.z) < 1.2) && hab.hit(s.x, s.z, 0.12); if (hit) { s.x += hit[0] * hit[2]; s.z += hit[1] * hit[2]; }
        const y = hab.ground(s.x, s.z), c = Math.cos(s.a) * 0.1, k = Math.sin(s.a) * 0.1;
        s.y = Math.abs(y - s.y) > 0.6 ? y : soft(s.y, y, dt, 0.02); s.tilt = soft(s.tilt, Math.atan2(hab.ground(s.x + c, s.z + k) - hab.ground(s.x - c, s.z - k), 0.2), dt, 0.05);
        s.on = 0; s.off = Math.max(0, (s.off || 0) - dt * 6);
        s.stretch = soft(s.stretch, s.act === 'dash' ? 1 : clamp(s.v / 5, 0.32, 0.8), dt, 0.05);
        const wants = s.act === 'eat';
        s.rear = toward(s.rear, wants ? 1 : 0, dt * (s.act === 'dash' ? 8 : 4)); s.sits = s.rear > 0.55;
      } else {
        s.on = Math.min(1, s.on + dt * 9); s.stretch = 1; s.sits = false; s.rear = 0;
        const move = s.act === 'climb' ? 1 : s.act === 'down' ? -0.55 : 0;
        s.v = toward(s.v, move * CLIMB * (0.75 + 0.35 * Math.sin(time * 5)), dt * 22);
        s.up = Math.max(0, s.up + s.v * dt);
        const hide = Math.atan2(s.tree.z - truck.z, s.tree.x - truck.x), off = wrapPi(hide - s.round); // the far side of the trunk
        const peek = s.act === 'cling' && Math.abs(off) < 0.9; // from the edge of it one eye sees the truck
        s.swing = soft(s.swing || 0, peek || dist > 60 ? 0 : clamp(off * 3, -1, 1) * (s.act === 'cling' ? 1.1 : 2) / Math.max(0.12, radius(s.up)), dt, 0.08);
        s.round += s.swing * dt;
        const r = radius(s.up);
        s.x = s.tree.x + Math.cos(s.round) * r; s.z = s.tree.z + Math.sin(s.round) * r; s.y = s.up;
        if (s.act === 'cling' && Math.abs(s.swing * r) > 0.25 && s.clip !== 'climb') act('cling', Math.max(0.5, s.until - time), 'climb'); else if (s.act === 'cling' && Math.abs(s.swing * r) < 0.12 && s.clip === 'climb') act('cling', Math.max(0.5, s.until - time), 'cling');
      }
      const going = s.clip === 'bound' ? s.v / (0.62 * (0.25 + 0.75 * s.stretch)) : s.clip === 'climb' ? Math.max(Math.abs(s.v), Math.abs(s.swing || 0) * radius(s.up)) / 0.34 : 1 / (ctx.secs?.[s.clip] || 2);
      if (s.act === 'hop' && s.v < 0.3 && s.clip === 'bound' && time > s.until) idle();
      s.phase = (s.phase + going * dt) % 1; s.was = (s.was + dt * 0.5) % 1;
      s.eat = ((s.eat || 0) + dt / 6) % 1;
      s.alarmed = ['dash', 'climb', 'cling', 'freeze'].includes(s.act);
    },
  });
}

// Sitting up: how far each bone has turned when the sitting shape takes over, so that body, head and tail are where that one has them.
const RISING = Object.entries({ hips: 0.85, thighL: -0.85, thighR: -0.85, spine: -0.1, neck: -0.5, head: -0.75, armL: 0.5, armR: 0.5, tail1: -1, tail2: -0.1, tail3: -0.5, tail4: -1.6, tail5: -1.5 });

/** The skeleton of the one that runs. p, q: two poses to work with. */
export function poseSquirrel(rig, s, p, q) {
  rig.sample(p, s.clip, s.phase);
  if (s.clip === 'bound' && s.stretch < 1) { rig.sample(q, 'stand', 0); rig.blend(p, q, 0.55 * (1 - s.stretch)); }
  if (s.fade < 1 && s.before) { rig.sample(q, s.before, s.was); rig.blend(p, q, 1 - s.fade); }
  if (s.rear > 0) for (const [bone, by] of RISING) rig.bend(p, bone, 'z', by * s.rear);
  return p;
}
