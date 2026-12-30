// A red-tailed hawk: it circles in rising air with its wings held up a little, beats them a few times now and then, glides on; or it sits on a dead tree or a post, watches, and flies off when the truck comes close.
// No screen here. Metres, seconds, radians. Sources: docs/wildlife.md.
import { clamp, wrapPi } from '../physics/util.js';

const BEAT = 2.9, OFF = 34; // wing beats a second; metres at which it leaves its perch
const soft = (v, want, dt, slow) => v + (want - v) * (1 - Math.exp(-dt / slow));

/** at: [x, height, z] of a perch, or none: then it is in the air around x, z. */
export function createHawk(ctx, { x, z, at }) {
  const { hab, rnd } = ctx, between = (a, b) => a + (b - a) * rnd(), side = rnd() < 0.5 ? 1 : -1;
  let time = 0;
  const h = { kind: 'hawk', size: between(0.95, 1.08), x, z, y: 0, a: rnd() * 6.283, v: 10.5, bank: 0, climb: 0, act: 'soar', flap: 0, flapTo: 0, phase: 0, look: 0, lookTo: 0, lookNext: 0, tail: 0, perched: false, crouch: 0, bold: between(0.8, 1.3), nextFlap: between(4, 12), side, radius: between(17, 30), high: between(26, 48), middle: [x, z], until: between(25, 60), sits: 0 };
  if (at) { Object.assign(h, { x: at[0], y: at[1], z: at[2], v: 0, perched: true, act: 'perch', until: between(60, 200) }); } else { const a = rnd() * 6.283; h.x += Math.cos(a) * h.radius; h.z += Math.sin(a) * h.radius; h.a = a + side * Math.PI / 2; h.y = hab.high(h.x, h.z) + h.high; h.bank = side * 0.5; }
  const lowest = () => { let most = -Infinity; for (const d of [0, 14, 30]) most = Math.max(most, hab.high(h.x + Math.cos(h.a) * d, h.z + Math.sin(h.a) * d)); return most; };

  return Object.assign(h, {
    step(dt) {
      time += dt;
      const { truck } = ctx, dist = h.dist = Math.hypot(h.x - truck.x, h.z - truck.z), rel = wrapPi(Math.atan2(truck.z - h.z, truck.x - h.x) - h.a);
      h.sits = (h.sits + dt / 4.8) % 1;
      if (h.act === 'perch') {
        const watch = dist < 90 && truck.speed > 0.5;
        if (time > h.lookNext) { h.lookNext = time + between(0.7, 3.2); h.lookTo = between(-1.9, 1.9); }
        h.look = soft(h.look, watch ? clamp(rel, -2.3, 2.3) : h.lookTo, dt, 0.09);
        const closing = ((h.x - truck.x) * truck.vx + (h.z - truck.z) * truck.vz) / Math.max(1, dist);
        if (dist < (OFF + 0.8 * Math.max(0, closing)) * h.bold * (truck.speed < 0.5 ? 0.35 : 1) || time > h.until) { h.act = 'crouch'; h.until = time + 0.32; h.away = Math.atan2(h.z - truck.z, h.x - truck.x) + side * 0.6; }
        return;
      }
      if (h.act === 'crouch') { // leans forward and pushes off
        h.crouch = soft(h.crouch, 1, dt, 0.09); h.a += clamp(wrapPi(h.away - h.a) * 4, -5, 5) * dt;
        if (time > h.until) { h.act = 'leave'; h.perched = false; h.v = 3.4; h.climb = 0.6; h.phase = 0.02; h.flap = 1; h.flapTo = 1; h.until = time + between(7, 11); h.middle = [h.x + Math.cos(h.away) * 90, h.z + Math.sin(h.away) * 90]; }
        return;
      }
      const floor = lowest(), above = h.y - floor;
      let bank = 0, climb = 0, speed = 11;
      if (h.act === 'leave') { // hard wing beats, up and away
        h.flapTo = 1; speed = 10; climb = h.v < 5.5 ? 0.2 : 2.6;
        bank = clamp(wrapPi(h.away - h.a) * 1.2, -0.5, 0.5);
        if (time > h.until) { h.act = 'soar'; h.high = Math.max(22, above); h.until = time + between(30, 70); h.middle = [h.x + Math.cos(h.a + side * Math.PI / 2) * h.radius, h.z + Math.sin(h.a + side * Math.PI / 2) * h.radius]; }
      } else if (h.act === 'soar') {
        const dx = h.x - h.middle[0], dz = h.z - h.middle[1], d = Math.hypot(dx, dz), out = Math.atan2(dz, dx), course = out + side * (Math.PI / 2 + clamp((d - h.radius) / h.radius, -0.9, 0.9));
        speed = 10.4;
        bank = clamp(side * Math.atan(h.v * h.v / (9.81 * h.radius)) + wrapPi(course - h.a) * 0.9, -0.75, 0.75);
        climb = above < h.high ? 1.1 : -0.3; h.high += 0.35 * dt; // the air carries it slowly up
        if (time > h.until || above > 85) { h.act = 'glide'; h.away = Math.atan2(truck.vz, truck.vx) + between(-0.9, 0.9); h.until = time + between(6, 13); }
        if (time > h.nextFlap) { h.nextFlap = time + between(9, 24); h.stops = time + between(3, 5) / BEAT; }
        h.flapTo = time < (h.stops || 0) ? 1 : 0;
      } else { // glide: straight and a little down to the next rising air
        speed = 14.5; climb = -1.0; h.flapTo = 0; bank = clamp(wrapPi(h.away - h.a) * 1.1, -0.45, 0.45);
        if (time > h.until || above < 20) { h.act = 'soar'; h.high = Math.max(24, above); h.radius = between(17, 30); h.until = time + between(25, 60); h.middle = [h.x + Math.cos(h.a + side * Math.PI / 2) * h.radius, h.z + Math.sin(h.a + side * Math.PI / 2) * h.radius]; }
      }
      if (above < 9 && h.act !== 'leave') { climb = 3; h.flapTo = 1; }
      h.v = soft(h.v, speed, dt, h.act === 'leave' ? 0.9 : 1.6);
      h.climb = soft(h.climb, climb, dt, h.act === 'leave' ? 0.5 : 1.2);
      h.bank = soft(h.bank, bank + 0.035 * Math.sin(time * 1.7 + side), dt, 0.5); // the air is never quite still
      h.a += 9.81 * Math.tan(h.bank) / Math.max(4, h.v) * dt;
      h.x += Math.cos(h.a) * h.v * dt; h.z += Math.sin(h.a) * h.v * dt; h.y = Math.max(h.y + h.climb * dt, floor + 1.5);
      h.flap = soft(h.flap, h.flapTo, dt, 0.14); h.crouch = soft(h.crouch, 0, dt, 0.2);
      h.phase = (h.phase + dt * BEAT * (h.act === 'leave' && h.v < 7 ? 1.25 : 1)) % 1;
      if (time > h.lookNext) { h.lookNext = time + between(1, 4); h.lookTo = between(-0.7, 0.7); }
      h.look = soft(h.look, dist < 70 && Math.abs(rel) < 1.6 ? clamp(rel, -0.9, 0.9) : h.lookTo, dt, 0.25);
      h.tail = soft(h.tail, clamp(h.bank * 0.4 + 0.12 * Math.sin(time * 0.9), -0.35, 0.35), dt, 0.3);
      h.time = time;
    },
  });
}

export function poseHawk(rig, h, p, q) {
  rig.sample(p, 'flap', h.phase);
  if (h.flap < 1) { // wings held out and up a little, the tips bending in the wind
    rig.sample(q, 'flap', 0); for (let i = 0; i < q.turns.length; i++) q.turns[i] = i % 4 === 3 ? 1 : 0; q.move.fill(0);
    const t = h.time || 0, up = 0.13 + 0.02 * Math.sin(t * 2.3);
    for (const [w, s] of [['l', 1], ['r', -1]]) { rig.bend(q, `wingLength01_${w}`, 'x', s * up); rig.bend(q, `wingLength02_${w}`, 'x', s * (0.05 + 0.02 * Math.sin(t * 3.1 + s))); rig.bend(q, `wingLength03_${w}`, 'x', s * (0.07 + 0.03 * Math.sin(t * 4.3 + 2 * s))); }
    rig.blend(p, q, 1 - h.flap);
  }
  rig.bend(p, 'neck', 'x', -h.bank * 0.75); // the head stays level while the body leans
  rig.bend(p, 'neck', 'y', -h.look * 0.6); rig.bend(p, 'neck', 'z', -0.16);
  for (const b of ['tail01_l', 'tail01_r']) rig.bend(p, b, 'x', h.tail);
  return p;
}
export function posePerched(rig, h, p) {
  rig.sample(p, 'look', h.sits);
  rig.bend(p, 'Bone.001', 'y', -h.look * 0.8);
  return p;
}
