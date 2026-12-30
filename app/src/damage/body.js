// The player's car as a soft body while driving: the one of the crash lab (../crash/), which stays bent from hit to hit. No screen here; worker.js runs it beside the game.
// Metres; x to the left, y up, z forward, 0 between the axles on the ground, as in the lab. docs/crash.md, "Damage while driving".
import { buildCar } from '../crash/coupe.js';
import { createCovers } from '../crash/covers.js';
import { LENS, PANES, TEMPERED } from '../crash/debris.js';
import { HOLD, groupsOf, holders, turns } from '../crash/hang.js';
import { block, face, pole } from '../crash/obstacles.js';
import { PLANS } from '../crash/plans.js';
import { createSteps, feelers, settle, wheelsOnBody } from '../crash/run.js';
import { createSheet, transpose } from '../crash/sheet.js';
import { RATE } from '../crash/soft.js';

const MPH = 0.44704;
/** Own choices, so that a car that goes on driving still looks like one: hits count in full when slow and hardly more than at 35 mph when fast, and a side that has already been crushed takes less and less. */
const MOST = 35 * MPH, FULL = 40 * MPH;
/** How hard a wheel was struck itself, 0 to 1, by the speed straight into the thing: nothing up to TOUGH, what bumpers take, too, and torn off from TORN on, as in a crash test of a pickup against concrete at 62 mph and 25 degrees (TTI 9-1002-3). Between them it grows with the speed, as crush does. */
const TOUGH = 5 * MPH, TORN = 26 * MPH, PRESSED = 40e3; // PRESSED: N on the tire from which a hit counts in full for the wheel
const LIFT = 4; // m
const LONG = 0.25, CALM = 0.045; // s: the longest a hit is followed, and how long the metal has to come to rest after it
/** How far a wheel may stand aside in a car that still drives as before, m and radians, how far the front ones turn, and the room that sheet metal leaves around a tire, m. */
const PUSHED = { x: 0.05, z: 0.14, toe: 0.12, lean: 0.14 }, within = (v, k) => Math.max(-PUSHED[k], Math.min(PUSHED[k], v)), TURNED = 0.62, ROOM = 0.02;
const LOOSE = /Mirror$|Trunk Spoiler|Rear Spoiler/;

/** car: from readCar(), of app/data/damage/. Returns { hit(what), advance(seconds), shape(pos, nor), repair(), ... }. */
export function createDamaged(car, plan = PLANS[car.id]) {
  const built = buildCar(car, { seed: 1, plan }), body = built.soft.ready(), { by, group, names, hubs } = built, { x, v, n } = body;
  settle(built, body);
  const rest = Float64Array.from(x), touch = feelers(car, built, body), covers = createCovers(car, built, body), rub = wheelsOnBody(built, body, touch, covers.nets), step = createSteps({ built, body, touch, covers, rub });
  const whole = { rest: Float64Array.from(body.rest), first: Float64Array.from(body.first), alive: Uint8Array.from(body.alive) };
  const mass = body.mass.reduce((a, b) => a + b, 0);

  // ---- the car as a whole: the points of the cabin say where it is; those that were bent themselves count less
  const cabin = names.flatMap((q, i) => (/^(sill|tunnel|floor|roof|pillar|cowl|seat)/.test(q) ? [i] : [])), R = new Float64Array(9), T = new Float64Array(3);
  /** Finds R and T with rest = R (x - T'), so that the car stands again where it stood. */
  function fit() {
    const w = new Float64Array(cabin.length).fill(1); let M;
    R.set([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    for (let round = 0; round < 4; round++) {
      let sum = 0; const a = [0, 0, 0], b = [0, 0, 0]; cabin.forEach((i, k) => { sum += w[k]; for (let c = 0; c < 3; c++) { a[c] += w[k] * x[i * 3 + c]; b[c] += w[k] * rest[i * 3 + c]; } }); for (let c = 0; c < 3; c++) { a[c] /= sum; b[c] /= sum; }
      M = new Float64Array(9); cabin.forEach((i, k) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M[r * 3 + c] += w[k] * (rest[i * 3 + r] - b[r]) * (x[i * 3 + c] - a[c]); });
      for (let q = 0; q < 30; q++) { const [A, B, C, D, E, F, G, H, I] = M, cof = [E * I - F * H, F * G - D * I, D * H - E * G, C * H - B * I, A * I - C * G, B * G - A * H, B * F - C * E, C * D - A * F, A * E - B * D], det = A * cof[0] + B * cof[1] + C * cof[2], s = Math.cbrt(Math.abs(det)) || 1; for (let e = 0; e < 9; e++) M[e] = 0.5 * (M[e] / s + cof[e] / det * s); } // the turning alone, by Higham's iteration
      R.set(M); for (let r = 0; r < 3; r++) T[r] = b[r] - (R[r * 3] * a[0] + R[r * 3 + 1] * a[1] + R[r * 3 + 2] * a[2]);
      cabin.forEach((i, k) => { let e = 0; for (let r = 0; r < 3; r++) e += (R[r * 3] * x[i * 3] + R[r * 3 + 1] * x[i * 3 + 1] + R[r * 3 + 2] * x[i * 3 + 2] + T[r] - rest[i * 3 + r]) ** 2; w[k] = 1 / (1 + e / 0.0009); });
    }
  }
  const now = new Float64Array(n * 3), stood = () => { fit(); for (let i = 0; i < n; i++) { const p = i * 3; for (let r = 0; r < 3; r++) now[p + r] = R[r * 3] * x[p] + R[r * 3 + 1] * x[p + 1] + R[r * 3 + 2] * x[p + 2] + T[r]; } };

  // ---- the corners of the model on their points
  const of = groupsOf(group), sheet = createSheet({ n, rest, group, names }, turns(rest, group, of, plan.flat)), { frame, times, mid, way } = sheet, STIFF = 9;
  const at = new Uint16Array(car.count * HOLD), share = new Float32Array(car.count * HOLD), rows = new Float64Array((n + STIFF) * 12), strain = new Float32Array(n + STIFF), upright = way(rest, by('tunnel2'), by('top1')); // the stiff ones: wheels 0 to 3, hubs 4 to 7, back axle 8
  for (let i = 0; i < car.count; i++) {
    const g = car.parts[car.part[i]].group, m = g.match(/^(wheel|hub)(\d)$/);
    if (m || g === 'axle') { at[i * HOLD] = n + (m ? (m[1] === 'wheel' ? 0 : 4) + +m[2] : 8); share[i * HOLD] = 1; continue; }
    const h = holders(rest, of.get(g), car.pos[i * 3], car.pos[i * 3 + 1], car.pos[i * 3 + 2]);
    for (let k = 0; k < HOLD; k++) { at[i * HOLD + k] = h.who[k]; share[i * HOLD + k] = h.share[k]; }
  }
  const known = new Uint8Array(car.count), crease = new Float32Array(car.count * 4); // the creases of each corner, once they are needed
  const row = (r, M, p, q) => { const o = r * 12; for (let a = 0; a < 3; a++) { rows[o + a * 4] = M[a * 3]; rows[o + a * 4 + 1] = M[a * 3 + 1]; rows[o + a * 4 + 2] = M[a * 3 + 2]; rows[o + a * 4 + 3] = p[a] - M[a * 3] * q[0] - M[a * 3 + 1] * q[1] - M[a * 3 + 2] * q[2]; } };
  const three = (p, i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], wheels = hubs.map(() => ({ x: 0, y: 0, z: 0, toe: 0, lean: 0 })), real = hubs.map(() => ({ x: 0, z: 0, toe: 0, lean: 0 })), tyres = [], struck = [0, 0, 0, 0], knock = [0, 0, 0, 0], landed = [0, 0, 0, 0]; // landed: the same as struck, from hard landings. real: without the limits of PUSHED. struck: see TORN, as energy, so that hits add up. knock: hardest push on the tire in this hit, N
  const bend = i => Math.min(1, Math.sqrt(landed[i] + struck[i] + (what ? Math.min(1, knock[i] / PRESSED) * what.wheel ** 2 : 0)));
  let what = null;
  function rowsNow() {
    stood();
    for (let i = 0; i < n; i++) { row(i, sheet.matrixAt(i, now), three(now, i), three(rest, i)); strain[i] = Math.max(0, sheet.bent[i] - 0.035); }
    const up = way(now, by('tunnel2'), by('top1'));
    hubs.forEach((h, i) => { const c = mid(now, h.inner, h.outer), c0 = mid(rest, h.inner, h.outer), axle = way(now, h.inner, h.outer, h.side), M = times(frame(axle, up), transpose(frame(way(rest, h.inner, h.outer, h.side), upright))), way0 = Object.assign(real[i], { x: c[0] - c0[0], z: c[2] - c0[2], toe: Math.atan2(M[6], M[0]), lean: Math.atan2(M[3], M[0]) }), out = Math.sign(h.side || c0[0]), b = bend(i);
      if (struck[i] + knock[i] > 0) Object.assign(way0, { x: -out * PUSHED.x * b, z: -PUSHED.z * b * b, toe: out * PUSHED.toe * b, lean: -out * PUSHED.lean * b }); else if (landed[i] > 0) Object.assign(way0, { toe: out * PUSHED.toe * b, lean: -out * PUSHED.lean * b }); // a wheel that was struck itself: a point of steel among sheet metal turns anyhow in the soft body. Pushed in and back, its front edge inwards, the arm below it bent
      const w = Object.assign(wheels[i], { x: within(way0.x, 'x'), y: 0, z: within(way0.z, 'z'), toe: within(way0.toe, 'toe'), lean: within(way0.lean, 'lean') }), at = [c0[0] + w.x, c0[1], c0[2] + w.z], N = times(frame([Math.cos(w.toe) * Math.cos(w.lean), Math.sin(w.lean), Math.sin(w.toe) * Math.cos(w.lean)], [0, 1, 0]), transpose(frame([1, 0, 0], [0, 1, 0]))); row(n + i, N, at, c0); row(n + 4 + i, N, at, c0); tyres[i] = { at, toe: w.toe, r: h.r + ROOM, half: h.half + ROOM, turns: h.front ? [-TURNED, -TURNED / 2, 0, TURNED / 2, TURNED] : [0] }; });
    const [l, r] = [hubs[2], hubs[3]], c = mid(now, l.inner, r.inner), c0 = mid(rest, l.inner, r.inner); row(n + 8, times(frame(way(now, r.inner, l.inner), up), transpose(frame(way(rest, r.inner, l.inner), upright))), c, c0);
  }

  // ---- room for the tires: what was pushed into the way of a wheel, steered as far as it goes, is moved out along the tread
  const near = new Int8Array(car.count).fill(-1), out = [0, 0, 0];
  /** p in out: whether a tire is there. push: moves it out. */
  function inTyre(k, push) {
    const w = tyres[k], dy = out[1] - w.at[1]; let met = false;
    for (const t of w.turns) {
      const a = t + w.toe, c = Math.cos(a), s = Math.sin(a), dx = out[0] - w.at[0], dz = out[2] - w.at[2], side = dx * c + dz * s; if (Math.abs(side) > w.half) continue;
      const ahead = dz * c - dx * s, far = Math.hypot(ahead, dy); if (far >= w.r) continue; met = true; if (!push) return true;
      const to = Math.sign(ahead || 1) * Math.sqrt(Math.max(0, w.r * w.r - dy * dy)) - ahead; out[0] -= to * s; out[2] += to * c;
    }
    return met;
  }
  rowsNow();
  for (let i = 0; i < car.count; i++) {
    if (!/^(bumper|fender|shell|door|engine)/.test(car.parts[car.part[i]].group)) continue;
    const p = i * 3, k = tyres.findIndex(w => Math.hypot(car.pos[p] - w.at[0], car.pos[p + 2] - w.at[2]) < w.r + 0.6 && Math.abs(car.pos[p + 1] - w.at[1]) < w.r + 0.3); if (k < 0) continue;
    for (let a = 0; a < 3; a++) out[a] = car.pos[p + a]; if (!inTyre(k)) near[i] = k; // what already lies there in the whole car, like the liners, stays
  }

  // ---- windows and lamps
  const boxes = car.parts.map(() => [9, 9, 9, -9, -9, -9]); for (let i = 0; i < car.count; i++) { const b = boxes[car.part[i]]; for (let a = 0; a < 3; a++) { const q = car.pos[i * 3 + a]; if (q < b[a]) b[a] = q; if (q > b[a + 3]) b[a + 3] = q; } }
  const panes = { ...PANES, ...plan.panes }, gone = new Uint8Array(car.parts.length), cracked = new Uint8Array(car.parts.length), news = [];
  const watch = car.parts.flatMap((p, id) => {
    if (!p.bit) return []; const b = boxes[id], c = [0, 1, 2].map(a => (b[a] + b[a + 3]) / 2), reach = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]);
    const near = () => of.get(p.group).map(i => [Math.hypot(rest[i * 3] - c[0], rest[i * 3 + 1] - c[1], rest[i * 3 + 2] - c[2]), i]).sort((q, r) => q[0] - r[0])[0][1];
    if (panes[p.bit]) { const f = panes[p.bit].map(q => names.indexOf(q)).filter(i => i >= 0), shield = /Windshield/.test(p.bit); return [{ id, near: near(), name: p.bit, c, shield, kind: shield ? 'crack' : 'pane', force: 500, reach: reach * 0.42 + 0.05, limit: shield ? 0.035 : TEMPERED * 1.6, pairs: f.flatMap((i, k) => f.slice(k + 1).map(j => [i, j, Math.hypot(rest[i * 3] - rest[j * 3], rest[i * 3 + 1] - rest[j * 3 + 1], rest[i * 3 + 2] - rest[j * 3 + 2])])) }]; }
    if (LENS.test(p.bit)) return [{ id, near: near(), name: p.bit, c, kind: 'lens', bend: 0.3, force: 1200, reach: reach * 0.5 + 0.05 }];
    if (LOOSE.test(p.bit)) return [{ id, near: near(), name: p.bit, c, kind: 'part', bend: 0.6, force: /Spoiler/.test(p.bit) ? 12e3 : 2500, reach: reach * 0.5 + 0.05 }];
    return [];
  });
  const hood = { gone: false, held: Array.from(body.alive.keys()).filter(q => /^hood/.test(body.spec[q].joint || '')), // hinges and latch: it flies off once all of them are torn
    parts: car.parts.flatMap((p, id) => (p.group === 'hood' ? [id] : [])) };
  const placeOf = (w, p) => { const o = w.near * 12; return [0, 1, 2].map(a => rows[o + a * 4] * p[0] + rows[o + a * 4 + 1] * p[1] + rows[o + a * 4 + 2] * p[2] + rows[o + a * 4 + 3]); };
  /** What breaks by now. rubs: where the car was pressed on, in the world of the hit. */
  function breaks(rubs) {
    for (const q of rubs) if (q.wheel >= 0) knock[q.wheel] = Math.max(knock[q.wheel], q.N);
    for (const w of watch) {
      if (gone[w.id] || cracked[w.id]) continue;
      const here = placeOf(w, w.c); let broken = w.pairs ? w.pairs.some(([i, j, L]) => Math.abs(Math.hypot(now[i * 3] - now[j * 3], now[i * 3 + 1] - now[j * 3 + 1], now[i * 3 + 2] - now[j * 3 + 2]) / L - 1) > w.limit) : sheet.bent[w.near] > w.bend, hit = here;
      // a wide wing or a window is only met where it is: within its box, not the ball around it
      for (const q of rubs) { if (broken) break; if (q.N < w.force) continue; const p = [0, 1, 2].map(r => R[r * 3] * q.x + R[r * 3 + 1] * q.y + R[r * 3 + 2] * q.z + T[r]); if (Math.hypot(p[0] - here[0], p[1] - here[1], p[2] - here[2]) < w.reach && (w.kind === 'lens' || [0, 1, 2].every(a => Math.abs(p[a] - here[a]) < (boxes[w.id][a + 3] - boxes[w.id][a]) / 2 + 0.05))) { broken = true; hit = p; } }
      if (!broken) continue;
      if (w.kind === 'crack') cracked[w.id] = 1; else gone[w.id] = 1;
      const b = boxes[w.id]; news.push({ kind: w.kind, name: w.name, ids: [w.id], at: here, hit, size: [b[3] - b[0], b[4] - b[1], b[5] - b[2]] });
    }
  }

  // ---- a hit
  let t = 0, jolt = 0, s = 0, from = 0, last = 0, clock = 0; const scrape = [], used = { front: 0, back: 0, left: 0, right: 0, top: 0, bottom: 0 };
  const inside = (o, q) => o.touch(q[0], q[1], q[2], probe, 0.01), probe = {}, skin = new Float64Array(touch.n * 3);
  /** Moves the obstacle along the way it pushes until it only just touches the car as it is now: in the game cars are three circles, and a little inside things when it notices. */
  function beside(o, [nx, ny, nz], flat) {
    const { I, W, N } = touch; for (let q = 0; q < touch.n; q++) for (let a = 0; a < 3; a++) { let p = 0; for (let k = q * N; k < q * N + N; k++) p += W[k] * x[I[k] + a]; skin[q * 3 + a] = p; }
    const start = [o.at[0], o.at[2]], put = d => { o.at[0] = start[0] - nx * d; o.at[2] = start[1] - nz * d; }, meets = () => { for (let q = 0; q < touch.n; q++) if (inside(o, skin.subarray(q * 3, q * 3 + 3))) return true; return false; };
    if (flat) { let low = 1e9; for (let q = 0; q < touch.n; q++) low = Math.min(low, skin[q * 3] * nx + skin[q * 3 + 1] * ny + skin[q * 3 + 2] * nz); o.at = [nx, ny, nz].map(q => q * (low - 0.01)); return true; }
    let d = 1.5; put(d); if (meets()) return false; // it is all around the car
    for (; d > -0.7; d -= 0.03) { put(d); if (meets()) { put(d + 0.03); return true; } }
    return false;
  }
  /** How fast the car as a whole leaves what it has hit. */
  const away = () => { let q = 0; for (let i = 0; i < n; i++) q += body.mass[i] * (v[i * 3] * what.way[0] + v[i * 3 + 1] * what.way[1] + v[i * 3 + 2] * what.way[2]); return q / mass - what.obstacles[0].v[0] * what.way[0] - what.obstacles[0].v[2] * what.way[2]; };
  const self = {
    get n() { return n; }, count: car.count, rest, now, wheels, real, gone, cracked, news, plan, names, built, body,
    get busy() { return !!what; },
    /** { v: [left, forward] m/s against the obstacle, w: turning to the left, rad/s, n: [left, forward] from the obstacle to the car, box: { at: [left, forward], half: [x, z], yaw, low, high } or round: { at, r }, kg: what it weighs, if it gives way }. Or ground: { v, n: both [left, up, forward] }, a flat face that a corner, the nose or the roof comes down on. Returns whether it touches the car. */
    hit({ v: [vx, vz] = [0, 0], w = 0, n: way1, box, round, ground, kg = Infinity }) {
      const way = ground ? ground.n : [way1[0], 0, way1[1]]; let vy = 0; if (ground) [vx, vy, vz] = ground.v;
      const speed = Math.hypot(vx, vy, vz), into = -(vx * way[0] + vy * way[1] + vz * way[2]); if (!(into > 0) || !Number.isFinite(speed + w)) return false;
      const [a0, a1, a2] = way.map(Math.abs), side = a1 > a0 && a1 > a2 ? (way[1] < 0 ? 'top' : 'bottom') : a2 > a0 ? (way[2] < 0 ? 'front' : 'back') : way[0] < 0 ? 'left' : 'right';
      const less = Math.tanh(into / MOST) * MOST / into * (plan.modern?.less || 1) * Math.sqrt(Math.max(0.03, 1 - used[side] / (0.5 * mass * FULL * FULL))), body1 = { mass: kg, spin: kg * 0.4, mu: 0.35, slides: kg < Infinity ? 0.5 : undefined };
      const o = ground ? face({ at: [0, 0, 0], n: way }) : box ? block({ at: [box.at[0], (box.low + box.high) / 2, box.at[1]], half: [box.half[0], (box.high - box.low) / 2, box.half[1]], yaw: box.yaw, round: Math.min(0.05, ...box.half.map(h => h / 2)), ...body1 }) : pole({ at: [round.at[0], 0, round.at[1]], r: round.r, height: 3, ...body1 });
      if (ground) for (let i = 0; i < n; i++) x[i * 3 + 1] += LIFT; // off the road of the lab: the face is all it meets
      if (!beside(o, way, !!ground)) return false;
      body.post = !!round; // backstop.js
      const cut = into * (1 - less); vx += way[0] * cut; vy += way[1] * cut; vz += way[2] * cut; // only what goes into it is made less, not what slides along it
      if (round) { const along = vx * way1[1] - vz * way1[0], keep = Math.min(1, into * less / (Math.abs(along) || 1)) - 1; vx += way1[1] * along * keep; vz -= way1[0] * along * keep; } // but a post is passed, as in the game, and does not hook into the fender
      for (let i = 0; i < n; i++) { v[i * 3] = vx + w * x[i * 3 + 2]; v[i * 3 + 1] = vy; v[i * 3 + 2] = vz - w * x[i * 3]; }
      what = { obstacles: [o], brake: 0.02, scrape, side, way, wheel: ground ? 0 : Math.max(0, into / (plan.tough || 1) - TOUGH) / (TORN - TOUGH) * (kg < Infinity ? Math.sqrt(kg / (kg + mass)) : 1), brings: 0.5 * Math.min(mass, kg) * (into * less) ** 2 }; jolt = into * (kg < Infinity ? kg / (kg + mass) : 1); t = 0; from = -1; last = 0; scrape.length = 0; return true;
    },
    /** A landing that was too hard for tires, rims and arms: for each wheel 0 to 1, as bend in physics/hurt.js. */
    land(list, belly = 0) { list.forEach((q, i) => { landed[i] += q * q; }); if (!what) jolt = belly; rowsNow(); }, // belly: m/s with which the bottom hit the ground
    /** Goes on with the hit. Returns whether it is over. */
    advance(seconds) {
      if (!what) return true;
      const end = t + seconds; let bad = false;
      while (t < end) {
        const free = !what.obstacles.length; step(clock, s++, what); body.tears.length = 0; t += 1 / RATE; clock += 1 / RATE;
        for (let k = last; k < scrape.length; k++) if (scrape[k].on) from = t; last = scrape.length;
        if (free) { for (let i = 0; i < n * 3; i++) v[i] *= 0.985; if (t > CALM) break; continue; }
        if (t > LONG || (from >= 0 ? t - from > 0.012 || (s % 20 === 0 && away() > 0) : t > 0.06)) { used[what.side] += what.brings; rowsNow(); if (scrape.length) breaks(scrape); x.set(now); v.fill(0); what.obstacles = []; scrape.length = last = 0; t = 0; return false; } // let go of: the metal springs back a little
      }
      const over = !what.obstacles.length && t > CALM;
      rowsNow(); breaks(scrape.filter(q => q.on)); scrape.length = last = 0;
      for (let i = 0; i < n * 3; i++) if (!(Math.abs(x[i]) < 50)) { bad = true; break; }
      if (bad) { self.repair(); return true; }
      if (over && !hood.gone && !hood.held.some(q => body.alive[q])) { hood.gone = true; for (const id of hood.parts) gone[id] = 1; news.push({ kind: 'part', ids: hood.parts, wide: true }); }
      if (over) { for (let i = 0; i < 4; i++) { struck[i] = bend(i) ** 2; knock[i] = 0; } x.set(now); v.fill(0); what = null; }
      return over;
    },
    /** All corners as they are now, in the numbers of the game's model. to: { sc, c, unit, mid }. */
    shape(pos, nor, { sc, c, unit, mid: middle }) {
      const P = car.pos, N = car.nor, k = 1 / unit / sc, kx = (middle - c[0]) / sc, ky = -c[1] / sc, kz = -c[2] / sc, M = new Float64Array(12), first = new Int32Array(car.parts.length).fill(-1), most = q => (q > 32767 ? 32767 : q < -32767 ? -32767 : q);
      for (let i = 0; i < car.count; i++) {
        const p = i * 3, id = car.part[i]; if (gone[id]) { if (first[id] < 0) first[id] = i; else { const f = first[id] * 3; pos[p] = pos[f]; pos[p + 1] = pos[f + 1]; pos[p + 2] = pos[f + 2]; continue; } }
        M.fill(0); let e = 0; for (let h = i * HOLD; h < i * HOLD + HOLD; h++) { const w = share[h]; if (!w) continue; const o = at[h] * 12; e += w * strain[at[h]]; for (let a = 0; a < 12; a++) M[a] += w * rows[o + a]; }
        const X = P[p], Y = P[p + 1], Z = P[p + 2], nx = N[p], ny = N[p + 1], nz = N[p + 2]; let x1 = M[0] * X + M[1] * Y + M[2] * Z + M[3], y1 = M[4] * X + M[5] * Y + M[6] * Z + M[7], z1 = M[8] * X + M[9] * Y + M[10] * Z + M[11];
        // directions turn with the inverse, transposed
        let a = (M[5] * M[10] - M[6] * M[9]) * nx + (M[6] * M[8] - M[4] * M[10]) * ny + (M[4] * M[9] - M[5] * M[8]) * nz, b = (M[9] * M[2] - M[10] * M[1]) * nx + (M[10] * M[0] - M[8] * M[2]) * ny + (M[8] * M[1] - M[9] * M[0]) * nz, d = (M[1] * M[6] - M[2] * M[5]) * nx + (M[2] * M[4] - M[0] * M[6]) * ny + (M[0] * M[5] - M[1] * M[4]) * nz, l = Math.sqrt(a * a + b * b + d * d) || 1; a /= l; b /= l; d /= l;
        if (e > 0.08) { // creases of crushed sheet
          const D = 0.02, r = i * 4; if (!known[i]) { known[i] = 1; const g0 = fold(X, Y, Z); crease[r] = g0; crease[r + 1] = (fold(X + D, Y, Z) - g0) / D; crease[r + 2] = (fold(X, Y + D, Z) - g0) / D; crease[r + 3] = (fold(X, Y, Z + D) - g0) / D; }
          const f = Math.min(1, (e - 0.08) / 0.52), deep = 0.016 * f * f * (3 - 2 * f), g = crease[r], gx = crease[r + 1] * deep, gy = crease[r + 2] * deep, gz = crease[r + 3] * deep;
          x1 += a * g * deep; y1 += b * g * deep; z1 += d * g * deep; const q = gx * a + gy * b + gz * d; a -= gx - q * a; b -= gy - q * b; d -= gz - q * d; l = Math.sqrt(a * a + b * b + d * d) || 1; a /= l; b /= l; d /= l;
        }
        if (near[i] >= 0) { out[0] = x1; out[1] = y1; out[2] = z1; if (inTyre(near[i], true)) [x1, , z1] = out; }
        pos[p] = most(z1 * k + kx); pos[p + 1] = most(y1 * k + ky); pos[p + 2] = most(-x1 * k + kz); nor[p] = d * 127; nor[p + 1] = b * 127; nor[p + 2] = -a * 127;
      }
    },
    /** What is bolted on, like a winch bumper, hangs on the frame below it. from: its corners as in shape(). Returns shape(pos, nor) for it, nor0 as it came. */
    bolt(from0, nor0, { sc, c, unit, mid: middle }) {
      const N = from0.length / 3, k = unit * sc, P = new Float32Array(N * 3), who = new Uint16Array(N * HOLD), part = new Float32Array(N * HOLD), frame0 = of.get('shell');
      for (let i = 0; i < N; i++) {
        const p = i * 3; P[p] = -(from0[p + 2] * sc + c[2]) * unit; P[p + 1] = (from0[p + 1] * sc + c[1]) * unit; P[p + 2] = (from0[p] * sc + c[0] - middle) * unit;
        const h = holders(rest, frame0, P[p], P[p + 1], P[p + 2]); for (let q = 0; q < HOLD; q++) { who[i * HOLD + q] = h.who[q]; part[i * HOLD + q] = h.share[q]; }
      }
      return (pos, nor) => {
        const M = new Float64Array(12);
        for (let i = 0; i < N; i++) {
          M.fill(0); for (let h = i * HOLD; h < i * HOLD + HOLD; h++) for (let a = 0; a < 12; a++) M[a] += part[h] * rows[who[h] * 12 + a];
          const p = i * 3, nx = -nor0[p + 2], ny = nor0[p + 1], nz = nor0[p]; let x1 = P[p], y1 = P[p + 1], z1 = P[p + 2];
          for (let h = i * HOLD; h < i * HOLD + HOLD; h++) { const j = who[h] * 3, r = who[h] * 12, X = rest[j], Y = rest[j + 1], Z = rest[j + 2]; x1 += part[h] * (rows[r] * X + rows[r + 1] * Y + rows[r + 2] * Z + rows[r + 3] - X); y1 += part[h] * (rows[r + 4] * X + rows[r + 5] * Y + rows[r + 6] * Z + rows[r + 7] - Y); z1 += part[h] * (rows[r + 8] * X + rows[r + 9] * Y + rows[r + 10] * Z + rows[r + 11] - Z); } // it goes where its mounts go, thick steel does not turn inside out as sheet does
          pos[p] = (z1 / unit + middle - c[0]) / sc; pos[p + 1] = y1 / k - c[1] / sc; pos[p + 2] = -x1 / k - c[2] / sc;
          const a = M[0] * nx + M[1] * ny + M[2] * nz, b = M[4] * nx + M[5] * ny + M[6] * nz, d = M[8] * nx + M[9] * ny + M[10] * nz, l = Math.hypot(a, b, d) / 127 || 1; nor[p] = d / l; nor[p + 1] = b / l; nor[p + 2] = -a / l;
        }
      };
    },
    /** As new. */
    repair() { x.set(rest); v.fill(0); body.straight?.(); body.rest.set(whole.rest); body.first.set(whole.first); body.alive.set(whole.alive); body.tears.length = 0; hood.gone = false; gone.fill(0); cracked.fill(0); news.length = 0; what = null; scrape.length = 0; for (const k in used) used[k] = 0; struck.fill(0); knock.fill(0); landed.fill(0); jolt = 0; rowsNow(); },
    used,
    /** What the driving model needs to know (physics/hurt.js). wheels, in the order of the hubs: { front, side: 1 left, bend: 0 to 1, how hard it was struck itself, toe: radians to the right, back: m }. stack: m that radiator and fan were pushed back, room: m between them and the engine as it came, or 0 where it sits behind the seats. engine: m that it was pushed back. jolt: m/s that the last hit took. */
    hurt() {
      const back = re => { let most = 0; names.forEach((q, i) => { if (re.test(q)) most = Math.max(most, rest[i * 3 + 2] - now[i * 3 + 2]); }); return most; }, front = re => Math.max(...names.flatMap((q, i) => (re.test(q) ? [rest[i * 3 + 2]] : [])));
      return { wheels: hubs.map((h, i) => ({ front: !!h.front, side: Math.sign(h.side || rest[h.outer * 3]), bend: bend(i), toe: real[i].toe, back: -real[i].z })), stack: back(/^(radiator|support)$/), room: plan.behind ? 0 : front(/^radiator$/) - front(/^engine/), engine: back(/^engine[0-3]/), jolt };
    },
  };
  rowsNow();
  return self;
}

// The same creases as in the shader of the crash lab (bend.js).
const part = q => q - Math.floor(q);
function hash(x, y, z) { x = part(x * 0.1031); y = part(y * 0.1030); z = part(z * 0.0973); const d = x * (y + 33.33) + y * (x + 33.33) + z * (z + 33.33); x += d; y += d; z += d; return part((x + y) * z); }
function lumps(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const mix = (p, q, s) => p + (q - p) * s;
  return mix(mix(mix(hash(i, j, k), hash(i + 1, j, k), a), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), a), b), mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), a), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a), b), c) * 2 - 1;
}
export function fold(x, y, z) { const a = lumps(x * 5 + 3.7, y * 6 + 3.7, z * 8 + 3.7), b = lumps(x * 12 + a, y * 13 + a, z * 17 + a); return 0.55 - 1.5 * Math.abs(a) + 0.5 * (0.5 - 1.4 * Math.abs(b)); }
