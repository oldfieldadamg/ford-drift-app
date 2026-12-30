// How far each tyre of the player's car gives way, for drawing: from the load on it, the pressure in it and the force that pulls it aside. The numbers go into the pose as give, side, fore, nx and nz, by the wheel's number in the physics. No three.js here.
import { stiffness } from '../physics/tyre-pressure.js';
import { v46Geo } from '../physics/tyres-sim.js';

const METRE = 1 / (0.22 * 0.44704), G = 9.81;
const ROAD = [33, 33], ASIDE = 0.55, ALONG = 0.9; // psi of an ordinary car where nothing else is said; the trucks off-road have their own. A tyre is about half as stiff to the side as downwards, and nearly as stiff along
const SWAY = 26, CALM = 0.35, REST = 40; // rad/s, share of critical damping: rubber and air swing a little. per second: how fast loads are followed
const FIRM = 1.7, QUICK = 190, STEPS = 4; // with road.js every tyre has its own forces, which come and go with ABS: then the tread swings on its sidewalls as quickly as a real one, about 30 times a second
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NAMES = ['give', 'side', 'fore', 'nx', 'nz'];

/** What the pose needs so that a car stands on tyres that carry it. */
export function restFlex(pose, give = 0.2) { for (let i = 0; i < 4; i++) { pose[`give${i}`] = give; for (const n of NAMES.slice(1)) pose[`${n}${i}`] = 0; } return pose; }

export function createFlex() {
  let at = [], was, inside = ROAD;
  const calm = () => { at = [0, 1, 2, 3].map(() => ({ give: null, side: 0, vs: 0, fore: 0, vf: 0 })); };
  calm();
  return {
    /** psi in the tyres of this car: [front, rear], from standsOf() in chassis.js. */
    fill(psi) { inside = psi || ROAD; },
    /** pose: from readPose(). sizes: [{ width, side, rim }] in metres, by the wheel's number in the physics; without them nothing gives. dt: since the step before; leave it out for a car that stands. */
    settle(sim, pose, sizes, dt) {
      const { state: c, params: P } = sim;
      if (!sizes) return restFlex(pose, 0);
      if (c !== was) { was = c; calm(); }
      if (c.crawl) return crawling(c.crawl, pose);
      const g = v46Geo({ P }, c), m = clamp(+P.mass || 1500, 500, 4500), ca = Math.cos(c.a), sa = Math.sin(c.a), vf = c.vx * ca + c.vy * sa;
      const ax = dt && c.sq ? clamp(c.sq.now, -1.6 * G, 1.6 * G) : 0, ay = dt ? clamp(c.av * vf / METRE, -2 * G, 2 * G) : 0, loose = !!c.wheels && !sim.track.survey;
      const feel = dt ? c.feel : null, sway = feel ? QUICK : SWAY, steps = feel ? STEPS : 1;
      at.forEach((t, i) => {
        const front = i < 2, right = i % 2 ? -1 : 1, still = m * G / 2 * (front ? g.b : g.a) / g.L;
        // On dirt the four wheels of jumps.js already know what braking and bends do to the load
        const load = c.ro || c.air ? 0 : feel ? feel.load[i] : Math.max(0, still * (c.wheels ? c.wheels[i].load : 1) + (loose && sim.track.surf === 'dirt' ? 0 : -(front ? 1 : -1) * m * ax * g.h / g.L / 2 - right * m * ay * g.h / g.tw * (front ? g.b : g.a) / g.L));
        const K = stiffness(sizes[i], c.low?.psi ?? inside[front ? 0 : 1]), share = load / (m * G), give = Math.min(load / K, 0.6 * sizes[i].side) * METRE;
        t.give = t.give == null || !dt ? give : t.give + (give - t.give) * Math.min(1, (feel ? QUICK : REST) * dt);
        const aside = clamp((feel ? feel.aside[i] : share * m * ay) / (ASIDE * K), -0.35 * sizes[i].side, 0.35 * sizes[i].side) * METRE, along = clamp((feel ? feel.along[i] : share * m * ax) / ((feel ? FIRM : ALONG) * K), -0.3 * sizes[i].side, 0.3 * sizes[i].side) * METRE;
        if (dt) for (let k = 0, h = Math.min(dt, 0.02) / steps; k < steps; k++) for (const [x, v, to] of [['side', 'vs', aside], ['fore', 'vf', along]]) { t[v] += ((to - t[x]) * sway * sway - 2 * CALM * sway * t[v]) * h; t[x] += t[v] * h; }
        pose[`give${i}`] = t.give; pose[`side${i}`] = t.side; pose[`fore${i}`] = t.fore; pose[`nx${i}`] = 0; pose[`nz${i}`] = 0;
      });
      return pose;
    },
  };
}

/** crawler.js knows where each tyre is pushed in, and how it stretches. */
export function crawling(s, pose) {
  s.hubs.forEach((h, i) => {
    const on = h.load > 0 && h.way, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    pose[`give${i}`] = on ? h.give * METRE : 0;
    pose[`nx${i}`] = on ? dot(h.way, s.X) : 0;
    pose[`nz${i}`] = on ? -dot(h.way, s.Y) : 0;
    pose[`side${i}`] = on ? -h.aside * METRE : 0;
    pose[`fore${i}`] = on ? h.ahead * METRE : 0;
  });
  return pose;
}
