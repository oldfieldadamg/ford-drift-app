// Where the player has to brake on the racing line: from what the car can do now and how fast it is going.
import { v4pBrakeU } from './brakes.js';
import { curCar } from './cars.js';
import { chassisOf, SETUP_KEYS } from './chassis.js';
import { driftOn } from './drift-mode.js';
import { V4PU, V4P_G, v4pEnv, v4pModelOf, v4pState, v4pTick } from './drivetrain.js';
import { dirtGrip, latLimit } from './grip.js';
import { lineGround, lineShape } from './racing-line.js';
import { aidsOf, roadOn } from './road.js';
import { ONE_G, terrainAt } from './terrain.js';
import { v27Idx } from './track.js';
import { tightest } from './turning.js';
import { v42SteerK } from './tyres.js';
import { v46Geo } from './tyres-sim.js';
import { clamp, lerp } from './util.js';
import { v26Grip } from './weather.js';

/** What to do at a point ahead: full gas, get ready, brake, or it is too late to make the corner. */
export const GO = 0, READY = 1, BRAKE = 2, LATE = 3;
const USE = 0.9, BRAKES = 0.85, // shares of the cornering grip and of the brakes that the zones count on: nobody drives perfectly
  ABS = 0.9, // on tarmac the tyres reach this share of the fitted brakes: they need a moment, and ABS lets go now and then
  LOCKED = 0.78, // the same without ABS, where full brakes lock the wheels: stops are about 20% longer
  SMALL = 23, // 5 mph: where less than this has to come off, lifting is enough
  GAP = 60, WARN = 0.45, // zones closer together than this are one; seconds of warning before a zone
  LOOK = 600, MOST = 1100; // looks this much further than it answers, so that a zone is seen whole; points
const STEP = 25; // the tables have one entry per this much speed

const table = (top, f) => Float32Array.from({ length: Math.ceil(top / STEP) + 2 }, (_, i) => f(i * STEP));
const read = (t, v) => { const k = clamp(v / STEP, 0, t.length - 1.001), i = Math.floor(k); return t[i] + (t[i + 1] - t[i]) * (k - i); };

/** What the car can do on this road in this weather, in game units: most sideways, braking and accelerating by speed. */
export function carLimits(sim, c, T) {
  const car = c.car || curCar(sim), { P } = sim, dirt = T.surf === 'dirt', loose = dirt ? lerp(0.62, 0.92, P.dirtK) : 1, gS = P.grip * loose * v26Grip(sim, c, true, dirt);
  const tight = !dirt && roadOn(sim, c) ? tightest(car, P, v46Geo(sim, c)) * V4PU : 0; // slow cars run out of lock, not of grip
  const turns = v => Math.max(tight * v, P.steerRate * v42SteerK(sim, { ...c, vx: v, vy: 0 }) * clamp(v / 200, 0, 1) * (1 - 0.45 * clamp(v / P.maxSpeed, 0, 1))); // full steering, as in road.js and step.js
  const ch = !dirt && roadOn(sim, c) ? chassisOf(sim, c, car, v46Geo(sim, c)) : null, fit = ch ? ch.fit : 1, stops = ch ? 0.7 * ch.along[0] * ch.holds[0] + 0.3 * ch.along[1] * ch.holds[1] : 1; // what the player's weight, springs, bars and tyre pressures make of the tyres
  const gain = [], M = v4pModelOf(sim, car);
  let top = P.maxSpeed;
  if (c.v4p) { // full gas from a standstill, through the gears
    const S = v4pState(), e = v4pEnv(sim, car, c);
    e.mu *= loose;
    for (let k = 0; k < 60 * 60; k++) {
      const a = v4pTick(M, S, 1, 1 / 60, e), i = Math.floor(S.v / V4PU / STEP);
      S.v = Math.max(0, S.v + a / 60);
      (gain[i] ||= []).push(a / V4PU);
    }
    top = S.v / V4PU + STEP;
  }
  const mean = i => { const l = gain[Math.min(i, gain.length - 1)]; return l ? Math.max(0, l.reduce((a, b) => a + b, 0) / l.length) : 0; };
  const most = dirt ? dirtGrip(sim, car, P, gS) * V4P_G / V4PU : Infinity; // loose ground holds a tyre as hard in every direction
  return {
    top, still: dirt ? most : fit * latLimit(car, P, gS, 0) / V4PU, // still: sideways without downforce. Only that share grows in a dip and shrinks on a crest
    side: table(top, v => Math.min(dirt ? most : fit * latLimit(car, P, gS, v * V4PU) / V4PU, Math.max(10, turns(v) * v))),
    brake: table(top, v => Math.min(most, v4pBrakeU(sim, null, car, v, 1, 0, loose * (dirt ? 1 : v26Grip(sim, c, true, false))) * (P.bbk || 1) * stops * (dirt ? 1 : aidsOf(sim, car)?.abs ? ABS : LOCKED))),
    gas: table(top, v => Math.min(most, c.v4p ? mean(Math.floor(v / STEP)) : P.power * clamp(1 - v / P.maxSpeed, 0, 1))),
  };
}

/** The most speed at each point of the line that still lets the car brake for everything ahead. slope: height gained per length. */
export function safeSpeeds(T, line, can, slope) {
  const { ds, kap } = line, ground = lineGround(T), n = kap.length, v = new Float32Array(n), side = ground ? (i, u) => ground.side(i, u, read(can.side, u), can.still) : (i, u) => read(can.side, u);
  for (let i = 0; i < n; i++) {
    const k = Math.abs(kap[i]), fits = u => u * u * k <= USE * side(i, u);
    let lo = 20, hi = can.top;
    if (fits(hi)) lo = hi; else for (let q = 0; q < 14; q++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
    v[i] = lo;
  }
  for (let round = T.open ? 1 : 0; round < 2; round++) {
    for (let i = n - 1; i >= 0; i--) {
      const u = v[v27Idx(T, i + 1)], turning = Math.min(1, u * u * Math.abs(kap[i]) / side(i, u));
      const left = Math.sqrt(1 - turning ** 2) * clamp((0.8 - turning) / 0.15, 0, 1); // on full brakes a car can still turn with 70% of its grip, so harder corners must be slow enough by then
      const brake = Math.max(10, BRAKES * read(can.brake, u) * left * (ground ? ground.light(i, u) : 1) + slope(i));
      v[i] = Math.min(v[i], Math.sqrt(u * u + 2 * brake * ds[i]));
    }
  }
  return v;
}

/** For sim.guide: the racing line of the track in use and what to do on it. */
export function createGuide(sim) {
  const at = new Int32Array(MOST), far = new Float32Array(MOST), zone = new Uint8Array(MOST), speed = new Float32Array(MOST + 1);
  let track, line, key, can, safe, here = 0;
  function refresh(c, T) {
    const { P } = sim, grip = v26Grip(sim, c, true, T.surf === 'dirt');
    const now = [c.car?.id, P.grip, P.maxSpeed, P.mass, P.power, P.brake, P.drag, P.front, P.cgh, P.softD, P.bbk, P.dirtK, P.steerRate, P.drive, sim.save.opts.dirtGrip, aidsOf(sim, c.car)?.abs, sim.save.opts.sss, ...SETUP_KEYS.map(k => P[k]), c.v48off, c.v4p, Math.round(grip * 25)].join(); // tuned in the run, or warmer tyres
    if (track === T && now === key) return;
    if (track !== T) { track = T; line = lineShape(T); here = -1; }
    key = now;
    can = carLimits(sim, c, T);
    const pull = ONE_G, high = T.elev && line.x.length ? Float32Array.from(line.x, (x, i) => terrainAt(T, x, line.y[i], i).e) : null;
    safe = safeSpeeds(T, line, can, i => (high ? pull * clamp((high[v27Idx(T, i + 2)] - high[v27Idx(T, i - 2)]) / (4 * line.ds[i]), -0.3, 0.3) : 0));
  }
  const away = (i, c) => (line.x[i] - c.x) ** 2 + (line.y[i] - c.y) ** 2;
  function nearest(c, T) {
    let best = Infinity, i = here;
    const look = k => { const j = v27Idx(T, k), d = away(j, c); if (d < best) { best = d; i = j; } };
    if (here >= 0) for (let k = here - 20; k <= here + 40; k++) look(k);
    if (best > T.width ** 2) for (let k = 0; k < line.x.length; k++) look(k);
    return (here = i);
  }
  return {
    /** Looks this far ahead of the car. Returns { line, count, at, far, zone }: per point its number on the track, its distance and GO to LATE. Null where there is no line, or against the direction of the track. */
    ahead(length) {
      const c = sim.G, T = c && sim.TRACK_DEFS[c.track];
      if (!T?.pts || T.pad || !['ta', 'race'].includes(c.gm) || driftOn(sim, c)) return null; // it knows how a car grips, not where one slides
      refresh(c, T);
      const start = nearest(c, T);
      if (Math.cos(c.a) * T.tan[start][0] + Math.sin(c.a) * T.tan[start][1] < -0.2) return null;
      let n = 0, way = 0, v = speed[0] = Math.hypot(c.vx, c.vy);
      for (let i = start; way < length + LOOK && n < MOST; n++) { // the car on full gas, braking where it has to
        const next = v27Idx(T, i + 1), ds = line.ds[i];
        let z = GO;
        if (v > safe[i] * 1.04) { z = LATE; v = Math.sqrt(Math.max(0, v * v - 2 * read(can.brake, v) * ds)); } else {
          if (v >= safe[i] * 0.99 && safe[next] < safe[i] - 1e-3) z = BRAKE;
          v = Math.min(safe[next], Math.sqrt(v * v + 2 * read(can.gas, v) * ds));
        }
        at[n] = i; far[n] = way; zone[n] = z; speed[n + 1] = v;
        way += ds;
        if (next === i) { n++; break; }
        i = next;
      }
      for (let a = 0; a < n;) { // one zone per corner, with a warning before it
        if (zone[a] < BRAKE) { a++; continue; }
        let end = a, low = speed[a + 1];
        for (let b = a; b < n && (zone[b] >= BRAKE || far[b] - far[end] < GAP); b++) if (zone[b] >= BRAKE) { end = b; low = Math.min(low, speed[b + 1]); }
        const big = zone[a] === LATE || speed[a] - low > SMALL;
        for (let k = a; k <= end; k++) zone[k] = big ? Math.max(BRAKE, zone[k]) : READY;
        if (big) for (let k = a - 1; k >= 0 && zone[k] === GO && far[a] - far[k] < speed[a] * WARN; k--) zone[k] = READY;
        a = end + 1;
      }
      let count = n;
      while (count > 0 && far[count - 1] > length) count--;
      return { line, count, at, far, zone, safe };
    },
  };
}
