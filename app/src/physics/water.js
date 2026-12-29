// Water that a truck drives through, for crawler.js: what the water does to the truck (createWade) and what the truck does to the water (createWaves).
// Metres, kilograms, seconds. Nothing here knows about the game: low-range.js joins them. A track has water if T.water says { level, depth(x, z), current(x, z) }, see river.js.
// Numbers and their sources: docs/water.md.
const RHO = 1000, G = 9.81;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const FLOOR = 0.26; // the cabin floor is this far above the lowest point; between them are only axles, frame and pipes
const TALL = 1.2, LAYERS = 3, LONG = 6, WIDE = 3; // the body above its floor, in boxes
const TIGHT = 0.55; // share of those boxes that keeps the water out: set so that a truck like UNSW's lifts its back wheels at the depth they measured
const OPEN = 0.12; // the same for what is under the floor
const NOSE = 1.1, SIDE = 1.3, UNDER = 1; // drag, by the size of the wetted part
const FRAME = 0.35; // how much of the space under the floor stands in the way of the water
const TYRE = 0.6, WIDTH = 0.317, RIM = 0.6; // drag of a wheel; 12.5 inches; share of a wheel that is not water
const PADDLE = 0.006; // m2: a spinning tyre pushes water back like a paddle wheel, but the wheel arch holds back what the upper half would push forwards again. As much as about one row of lugs, 15 mm deep, would. Set so that a floating truck does 1 to 2 mph: an Argo, 549 kg on eight paddle tyres, does 3
const FROTH = 8; // m/s: a tyre that spins faster than this runs in its own froth and pushes no harder
const CHURN = 0.03; // m2: what the whole tread costs the engine
const BEHIND = 0.6; // back wheels run in the wake of the front ones

/** truck: one of CRAWLERS. metre: game units in a metre. */
export function createWade(truck, metre) {
  const wheelbase = (truck.wheels.front - truck.wheels.back) / metre, a = wheelbase * (1 - truck.front), b = wheelbase * truck.front, half = truck.wheels.side / metre, R = truck.wheels.radius / metre;
  const { towed, hull } = truck, origin = truck.wheels.back / metre + b, from = towed ? hull[0] - origin : -b - truck.bumpers.back[0], long = towed ? hull[1] - hull[0] : wheelbase + truck.bumpers.front[0] + truck.bumpers.back[0], wide = truck.width * 0.92, under = truck.clear - truck.cg, floor = under + FLOOR, dl = long / LONG, dw = wide / WIDE, boxes = [];
  for (let i = 0; i < LONG; i++) for (let j = 0; j < WIDE; j++) for (let k = -1; k < LAYERS; k++) {
    const high = k < 0 ? FLOOR : TALL / LAYERS, solid = k < 0 ? FRAME : 1;
    boxes.push({ x: from + (i + 0.5) * dl, y: (j - 1) * dw, z: k < 0 ? under + FLOOR / 2 : floor + (k + 0.5) * high, high, lifts: RHO * G * dl * dw * high * (k < 0 ? OPEN : TIGHT),
      front: i === LONG - 1 ? dw * high * solid : 0, back: i === 0 ? dw * high * solid : 0, left: j === 2 ? dl * high * solid : 0, right: j === 0 ? dl * high * solid : 0, flat: k === 0 ? dl * dw : 0 });
  }
  const at = towed ? [[-b, -half], [-b, half]] : [[a, -half], [a, half], [-b, -half], [-b, half]], hang = truck.cg - R;
  const w = {
    /** Set by who knows the place: the surface, and the current as the crawler counts, y to the left. */
    level: -Infinity, fx: 0, fy: 0,
    /** What came of it: how much the water carries (N), what it holds the body back with (N, in the map's directions), and how deep each wheel stands (m). */
    lift: 0, dragX: 0, dragY: 0, wheels: [0, 0, 0, 0],
    /** What the water does to each turning wheel, N m. */
    churn: [0, 0, 0, 0],
    long, wide, floor, from,
    /** One step of the crawler. s: its state, push(fx, fy, fz, rx, ry, rz): a force at a place, from the centre of gravity. */
    press(s, push) {
      w.lift = w.dragX = w.dragY = 0;
      const { X, Y, Z } = s, up = Math.max(0.35, Math.abs(Z[2]));
      w.churn.fill(0);
      if (s.z - 3 > w.level) { w.wheels.fill(0); return; }
      for (const o of boxes) {
        const rz = X[2] * o.x + Y[2] * o.y + Z[2] * o.z, wet = clamp((w.level - s.z - rz) / (o.high * up) + 0.5, 0, 1);
        if (!wet) continue;
        const rx = X[0] * o.x + Y[0] * o.y + Z[0] * o.z, ry = X[1] * o.x + Y[1] * o.y + Z[1] * o.z;
        const vx = s.vx + s.wy * rz - s.wz * ry - w.fx, vy = s.vy + s.wz * rx - s.wx * rz - w.fy, vz = s.vz + s.wx * ry - s.wy * rx;
        const along = vx * X[0] + vy * X[1] + vz * X[2], over = vx * Y[0] + vy * Y[1] + vz * Y[2], rise = vx * Z[0] + vy * Z[1] + vz * Z[2];
        const fa = -0.5 * RHO * NOSE * wet * (along > 0 ? o.front : o.back) * Math.abs(along) * along, fo = -0.5 * RHO * SIDE * wet * (over > 0 ? o.left : o.right) * Math.abs(over) * over, fr = -0.5 * RHO * UNDER * wet * o.flat * Math.abs(rise) * rise, lift = o.lifts * wet;
        const dx = X[0] * fa + Y[0] * fo, dy = X[1] * fa + Y[1] * fo;
        w.lift += lift; w.dragX += dx; w.dragY += dy;
        push(dx + Z[0] * fr, dy + Z[1] * fr, X[2] * fa + Y[2] * fo + Z[2] * fr + lift, rx, ry, rz);
      }
      for (let i = 0; i < at.length; i++) {
        const [f, l] = at[i], d = s.hubs[i].u - hang, rx = X[0] * f + Y[0] * l + Z[0] * d, ry = X[1] * f + Y[1] * l + Z[1] * d, rz = X[2] * f + Y[2] * l + Z[2] * d, deep = clamp(w.level - s.z - rz + R, 0, 2 * R);
        w.wheels[i] = deep;
        if (!deep) continue;
        const q = deep / (2 * R), part = q * q * (3 - 2 * q), turn = !towed && i < 2 ? s.steer : 0, ct = Math.cos(turn), st = Math.sin(turn), hx = X[0] * ct + Y[0] * st, hy = X[1] * ct + Y[1] * st, gx = Y[0] * ct - X[0] * st, gy = Y[1] * ct - X[1] * st, vx = s.vx + s.wy * rz - s.wz * ry - w.fx, vy = s.vy + s.wz * rx - s.wx * rz - w.fy, along = vx * hx + vy * hy, over = vx * gx + vy * gy, rim = s.hubs[i].turn * R, back = clamp(rim - along, -FROTH, FROTH);
        w.churn[i] = -0.5 * RHO * CHURN * part * Math.abs(rim) * rim * R;
        const fa = 0.5 * RHO * PADDLE * part * Math.abs(back) * back - 0.5 * RHO * TYRE * WIDTH * deep * ((towed || i > 1) === (along > 0) ? BEHIND : 1) * Math.abs(along) * along, fo = -0.5 * RHO * SIDE * Math.PI * R * R * part * Math.abs(over) * over, lift = RHO * G * Math.PI * R * R * WIDTH * RIM * part;
        w.lift += lift;
        push(hx * fa + gx * fo, hy * fa + gy * fo, lift, rx, ry, rz);
      }
    },
  };
  return w;
}

export const CELLS = 128, CELL = 0.25; // a square of 32 m that goes along with the truck
const N = CELLS, SHIFT = 16, STEP = 1 / 60;
const RIM_CELLS = 10; // waves die out over this many cells at the edge of the square
const CALM = 0.35, FOAM = 0.9; // per second: how fast waves and foam fade
const BOW = 0.6; // share of the push on the water that goes into waves. All of it would dig a hole behind the truck that real water, which also flows sideways and under, fills
const HOLLOW = 0.35; // deepest trough, as a share of the depth
const THIN = 0.03; // m: less water than this carries no wave

/**
 * Waves on shallow water: the slope of the surface pushes the water, and where more comes in than goes out the surface rises. They run at the square root of g times the depth, as real ones do, and come back from the banks.
 * On the map: x to the right, z down. water: T.water. Heights are above the still surface.
 */
export function createWaves(water) {
  const high = new Float32Array(N * N), deep = new Float32Array(N * N), foam = new Float32Array(N * N), qx = new Float32Array(N * N), qz = new Float32Array(N * N), press = new Float32Array(N * N), other = new Float32Array(N * N);
  let left = 0, wasWet = false;
  const w = {
    high, deep, foam, x0: 0, z0: 0, live: false, moved: 0, // x0, z0: corner of the square, m. live: is there water in it? moved: counts every change
    /** The square goes along in whole steps, and what was in it stays where it is on the map. */
    follow(x, z) {
      const x0 = Math.round((x - N * CELL / 2) / CELL / SHIFT) * SHIFT * CELL, z0 = Math.round((z - N * CELL / 2) / CELL / SHIFT) * SHIFT * CELL, di = Math.round((x0 - w.x0) / CELL), dj = Math.round((z0 - w.z0) / CELL);
      if (w.moved && !di && !dj) return;
      for (const list of [high, foam, qx, qz]) {
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i + di, b = j + dj; other[j * N + i] = w.moved && a >= 0 && b >= 0 && a < N && b < N ? list[b * N + a] : 0; }
        list.set(other);
      }
      w.x0 = x0; w.z0 = z0; w.live = false;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = water.depth(x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL); deep[j * N + i] = d; if (d > THIN) w.live = true; }
      if (!w.live) wasWet = false;
      w.moved++;
    },
    /** truck: { x, z, cos, sin, wade: from createWade, bottom: height of its floor over the still surface, whole: 0 to 1, how much of a wave the body makes, wheels: from wading.js }, or null for no truck. dt: seconds. */
    step(dt, truck) {
      if (!w.live) return;
      const wet = !!truck?.wet;
      wasWet ||= wet;
      if (!wasWet) return; // nobody has touched this water yet
      press.fill(0);
      if (wet) stamp(truck, dt);
      for (left = Math.min(left + dt, 4 * STEP); left >= STEP; left -= STEP) flow();
      w.moved++;
    },
  };
  /** The floor of the truck holds the surface down, and what holds its body back pushes the water along. The wheels make waves of their own, see createRipples. */
  function stamp({ x, z, cos, sin, wade, bottom, whole }, dt) {
    if (!whole) return;
    const sunk = whole * Math.max(0, -bottom), { long, wide, from } = wade, cx = (x - w.x0) / CELL, cz = (z - w.z0) / CELL, reach = Math.ceil((long / 2 + 1.5) / CELL), nose = from + long;
    const fx = -wade.dragX, fz = wade.dragY, v = Math.hypot(fx, fz); // the crawler counts y to the left, the map z to the right
    const share = whole * BOW * Math.min(v / RHO, 12) / (wide * 1.6) * dt, px = v ? fx / v * share : 0, pz = v ? fz / v * share : 0; // spread over the 1.6 m around the bow
    for (let j = Math.max(1, Math.floor(cz - reach)); j < Math.min(N - 1, cz + reach); j++) for (let i = Math.max(1, Math.floor(cx - reach)); i < Math.min(N - 1, cx + reach); i++) {
      const k = j * N + i, dx = (i + 0.5 - cx) * CELL, dz = (j + 0.5 - cz) * CELL, f = dx * cos + dz * sin, s = -dx * sin + dz * cos;
      if (deep[k] < THIN) continue;
      const inside = clamp((Math.min(f - from, nose - f) + 0.2) / 0.4, 0, 1) * clamp((wide / 2 - Math.abs(s) + 0.2) / 0.4, 0, 1);
      if (sunk && inside) press[k] = Math.max(press[k], Math.min(sunk, deep[k] * 0.9) * inside);
      const lead = px * cos + pz * sin >= 0 ? nose - f : f - from; // how far behind the end that goes first
      if (lead > -0.8 && lead < 0.8 && Math.abs(s) < wide / 2 + 0.1) { qx[k] += px; qz[k] += pz; }
    }
  }
  function flow() {
    const k = G * STEP / CELL, calm = Math.exp(-CALM * STEP), fade = Math.exp(-FOAM * STEP);
    for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) { // qx, qz: what crosses the left and the upper side of a cell, m2/s
      const c = j * N + i, here = deep[c], l = c - 1, u = c - N, dl = Math.min(here, deep[l]), du = Math.min(here, deep[u]);
      qx[c] = dl < THIN ? 0 : clamp((qx[c] - k * dl * (high[c] + press[c] - high[l] - press[l])) * calm, -3 * dl, 3 * dl);
      qz[c] = du < THIN ? 0 : clamp((qz[c] - k * du * (high[c] + press[c] - high[u] - press[u])) * calm, -3 * du, 3 * du);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const c = j * N + i, d = deep[c];
      if (d < THIN) { high[c] = foam[c] = 0; continue; }
      const gain = ((i ? qx[c] : 0) - (i < N - 1 ? qx[c + 1] : 0) + (j ? qz[c] : 0) - (j < N - 1 ? qz[c + N] : 0)) / CELL * STEP, rim = Math.min(i, j, N - 1 - i, N - 1 - j);
      let h = high[c] + gain;
      if (rim < RIM_CELLS) h *= 1 - 0.12 * (1 - rim / RIM_CELLS);
      h = clamp(h, -(press[c] ? 0.95 : HOLLOW) * d, 0.5);
      const steep = Math.abs(gain) / STEP; // water that rises or falls fast breaks
      foam[c] = Math.min(1, foam[c] * fade + clamp((steep - 0.7) * 0.05, 0, 0.12) * (press[c] ? 0 : 1));
      high[c] = h;
    }
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { // the shortest waves die first, as real ones do: without it single cells would jump up and down
      const c = j * N + i; if (deep[c] < THIN) { other[c] = 0; continue; }
      let sum = 0, n = 0; for (const q of [c - 1, c + 1, c - N, c + N]) if (deep[q] >= THIN) { sum += high[q]; n++; }
      other[c] = n ? high[c] + 0.06 * (sum / n - high[c]) : high[c];
    }
    for (let j = 1; j < N - 1; j++) high.set(other.subarray(j * N + 1, j * N + N - 1), j * N + 1);
  }
  return w;
}

export const RINGS = 192, RING = 0.1; // the square of the small waves: 19 m
const SMALL = 0.8, TIRE = 0.7; // m/s: waves 40 cm long run this fast on deeper water. TIRE, per second: how fast they tire
const PUSHES = 0.32, LUGS = 0.05, PLUNGE = 0.09; // how much water a rolling wheel lifts in front of it, how much a spinning one stirs, and the highest small wave, m

/**
 * The small waves, a wake for each wheel. The long waves above run faster than a truck wades, so a slow truck leaves no wake in them; these are slower than walking pace and trail behind a wheel in a V, as real ones do.
 * The water that a wheel pushes away rises in front of it and is missing behind it: the idea is Evan Wallace's (WebGL Water), the rest is ours. waves: from createWaves, for the depth.
 */
export function createRipples(waves) {
  const M = RINGS, SHIFT = 10, high = new Float32Array(M * M), rate = new Float32Array(M * M), foam = new Float32Array(M * M), wet = new Uint8Array(M * M), other = new Float32Array(M * M);
  const last = [];
  let left = 0, awake = 0;
  const w = {
    high, foam, x0: 0, z0: 0, moved: 0,
    follow(x, z) {
      const x0 = Math.round((x - M * RING / 2) / RING / SHIFT) * SHIFT * RING, z0 = Math.round((z - M * RING / 2) / RING / SHIFT) * SHIFT * RING, di = Math.round((x0 - w.x0) / RING), dj = Math.round((z0 - w.z0) / RING);
      if (w.moved && !di && !dj) return;
      for (const list of [high, rate, foam]) {
        other.fill(0);
        for (let j = Math.max(0, -dj); w.moved && j < Math.min(M, M - dj); j++) for (let i = Math.max(0, -di); i < Math.min(M, M - di); i++) other[j * M + i] = list[(j + dj) * M + i + di];
        list.set(other);
      }
      w.x0 = x0; w.z0 = z0;
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        const a = Math.floor((x0 + (i + 0.5) * RING - waves.x0) / CELL), b = Math.floor((z0 + (j + 0.5) * RING - waves.z0) / CELL);
        wet[j * M + i] = i && j && i < M - 1 && j < M - 1 && a >= 0 && b >= 0 && a < CELLS && b < CELLS && waves.deep[b * CELLS + a] > THIN ? 1 : 0;
      }
      w.moved++;
    },
    /** wheels: [{ x, z, cos, sin: which way it points, deep, v: how fast it goes through the water, spin: how much faster it turns, spray }]. */
    step(dt, wheels, radius, random) {
      if (wheels.some(o => o.deep > 0.02)) awake = 6;
      else if ((awake -= dt) <= 0) { last.length = 0; return; }
      for (left = Math.min(left + dt, 4 * STEP); left >= STEP; left -= STEP) { wheels.forEach((o, i) => roll(o, i, radius, random)); spread(); }
      w.moved++;
    },
  };
  /** One wheel goes from where it was to where it is. */
  function roll(o, n, radius, random) {
    const was = last[n];
    last[n] = o.deep > 0.02 ? { x: o.x, z: o.z } : undefined;
    if (!last[n]) return;
    const mx = was ? o.x - was.x : 0, mz = was ? o.z - was.z : 0, jump = mx * mx + mz * mz > 1, half = Math.sqrt(Math.max(0.01, radius * radius - Math.max(0, radius - o.deep) ** 2)) + 0.05, side = WIDTH / 2 + 0.05;
    const cx = (o.x - w.x0) / RING, cz = (o.z - w.z0) / RING, reach = Math.ceil((half + 0.25) / RING), stir = Math.min(1, o.spin / 8) * LUGS;
    for (let j = Math.max(1, Math.floor(cz - reach)); j <= Math.min(M - 2, cz + reach); j++) for (let i = Math.max(1, Math.floor(cx - reach)); i <= Math.min(M - 2, cx + reach); i++) {
      const k = j * M + i; if (!wet[k]) continue;
      const dx = (i + 0.5 - cx) * RING, dz = (j + 0.5 - cz) * RING, now = foot(dx, dz, o, half, side);
      if (was && !jump) high[k] = clamp(high[k] + PUSHES * Math.min(1, o.deep / 0.2) * (now - foot(dx + mx, dz + mz, o, half, side)), -PLUNGE, PLUNGE);
      if (!now) continue;
      if (stir) rate[k] += (random() - 0.5) * stir * 6 * now;
      foam[k] = Math.min(1, foam[k] + o.spray * now * STEP * (0.1 + random() * 0.9));
    }
  }
  function spread() {
    const k = (SMALL / RING) ** 2 * STEP, tire = Math.exp(-TIRE * STEP), fade = Math.exp(-0.8 * STEP);
    for (let j = 1; j < M - 1; j++) for (let c = j * M + 1, end = j * M + M - 1; c < end; c++) {
      if (!wet[c]) continue;
      const h = high[c];
      rate[c] = (rate[c] + k * ((wet[c - 1] ? high[c - 1] : h) + (wet[c + 1] ? high[c + 1] : h) + (wet[c - M] ? high[c - M] : h) + (wet[c + M] ? high[c + M] : h) - 4 * h)) * tire;
    }
    for (let j = 1; j < M - 1; j++) { // the square ends softly
      const top = Math.min(j, M - 1 - j);
      for (let i = 1, c = j * M + 1; i < M - 1; i++, c++) {
        if (!wet[c]) { high[c] = foam[c] = 0; continue; }
        const rim = Math.min(top, i, M - 1 - i);
        high[c] = (high[c] + rate[c] * STEP) * (rim < 12 ? 0.9 + rim / 120 : 0.998);
        foam[c] *= fade;
      }
    }
  }
  return w;
}
/** Where a wheel stands in the surface: 1 inside, 0 outside, soft in between. */
function foot(dx, dz, { cos, sin }, half, side) {
  const f = Math.abs(dx * cos + dz * sin) / half, s = Math.abs(dz * cos - dx * sin) / side, d = Math.sqrt(f * f + s * s);
  return d < 0.6 ? 1 : d > 1.4 ? 0 : (1.4 - d) / 0.8;
}
