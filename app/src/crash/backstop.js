// The plastic cover of a bumper lies in front of a metal beam and cannot go through it. Points and beams alone do not know that: before, a cover flew 20 cm past the beam in a knock at 10 mph and stayed there.
// Works like wheelsOnBody() in run.js: a cover is too light for a stiff spring, so its point is moved out and its speed goes over to the beam. Only for cars with plan.modern; the AE86's results stay as they were.
import { RATE } from './soft.js';

const OUT = 12, THICK = 0.015; // m/s and m: how fast a point is moved out, and what plastic and foam keep between skin and metal once crushed flat

/** Returns press(), called once a step, or nothing. */
export function createBackstop(built, body) {
  const { names, group } = built, { x, v, w } = body, on = [];
  if (!built.plan.modern) return () => {};
  for (const [g, beam, way] of [['bumperF', 'beamF', 1], ['bumperR', 'beamR', -1]]) {
    const line = names.flatMap((q, i) => (q.startsWith(beam) ? [i] : [])).sort((a, b) => x[a * 3] - x[b * 3]); if (line.length < 2) continue;
    const [from, to] = [x[line[0] * 3], x[line.at(-1) * 3]];
    group.forEach((q, i) => {
      if (q !== g || x[i * 3] < from || x[i * 3] > to) return;
      const k = Math.max(0, line.findIndex(p => x[p * 3] > x[i * 3]) - 1), a = line[k], b = line[k + 1], s = (x[i * 3] - x[a * 3]) / (x[b * 3] - x[a * 3]), gap = (x[i * 3 + 2] - x[a * 3 + 2] * (1 - s) - x[b * 3 + 2] * s) * way;
      on.push({ i: i * 3, a: a * 3, b: b * 3, s, way, least: Math.min(gap, names[i].endsWith("'") ? THICK : 2 * THICK) });
    });
  }
  return () => {
    for (const { i, a, b, s, way, least } of on) {
      const deep = least - (x[i + 2] - x[a + 2] * (1 - s) - x[b + 2] * s) * way; if (deep <= 0) continue;
      const wi = w[i / 3], wa = w[a / 3] * (1 - s) ** 2, wb = w[b / 3] * s * s, speed = (v[i + 2] - v[a + 2] * (1 - s) - v[b + 2] * s) * way;
      x[i + 2] += way * Math.min(deep, OUT / RATE);
      if (speed < 0) { const J = -speed / (wi + wa + wb) * way; v[i + 2] += J * wi; v[a + 2] -= J * w[a / 3] * (1 - s); v[b + 2] -= J * w[b / 3] * s; }
    }
  };
}

const BEND = 17e3, STIFF = 1.2e6, DAMP = 1500; // Nm: what a front rail of 60 x 120 x 2 mm of 500 MPa steel holds before it kinks; N/m and Ns/m at its points
/** Front rails of today fold like an accordion and do not swing up as a whole: a box section also holds against bending, which beams between points alone cannot. Up to BEND it springs back, beyond that it stays bent.
 * Only where body.post says that a tree or a post is hit (damage/body.js): against a wall the crush was fitted to the real tests without it, and the wall itself keeps the front from swinging up. Returns push(), called with the forces of each step, or nothing. */
export function createRailBend(built, body) {
  const { names } = built, { x, v, f } = body, on = [], at = q => names.indexOf(q) * 3;
  if (!built.plan.modern) return () => {};
  for (const s of ['L', 'R']) {
    const a = at('rail3' + s), b = at('rail5' + s), way = x[a + 2] - x[b + 2];
    for (const k of [0, 1, 2]) { const i = at(`rail${k}${s}`), t = (x[i + 2] - x[a + 2]) / way; const home = x[i + 1] - x[a + 1] - (x[a + 1] - x[b + 1]) * t; on.push({ i, a, b, home, first: home, most: BEND / (x[i + 2] - x[a + 2]) }); }
  }
  body.straight = () => { for (const q of on) q.home = q.first; }; // a repaired car
  return () => {
    if (body.post) for (const q of on) {
      const { i, a, b } = q, t = Math.min(3, Math.max(0, (x[i + 2] - x[a + 2]) / (x[a + 2] - x[b + 2])));
      const off = x[i + 1] - x[a + 1] - (x[a + 1] - x[b + 1]) * t - q.home; let F = -STIFF * off;
      if (Math.abs(F) > q.most) { F = Math.sign(F) * q.most; q.home += off + F / STIFF; }
      F -= DAMP * (v[i + 1] - v[a + 1] * (1 + t) + v[b + 1] * t); F = Math.max(-1.5 * q.most, Math.min(1.5 * q.most, F));
      f[i + 1] += F; f[a + 1] -= F * (1 + t); f[b + 1] += F * t; // no force and no turning for the car as a whole
    }
  };
}

const POST = 3000, KINK = 1.5e6, CALM = 900; // Nm, times the car's strength: what the center pillar holds before it kinks; N/m and Ns/m at the middle point of three
/** The center pillar is one tube from the sill to the roof rail. Points and beams let it fold at every point as if it had a hinge there; held against bending, it drags the roof rail along when its foot is pushed in.
 * Three points in a row resist leaving the shape they were built in, across the car, up to a moment; beyond that they stay bent.
 * Set by NHTSA's side tests of the 2015 Mustang (docs/crash.md, "The side beside NHTSA's"). Returns push(), called with the forces of each step. */
export function createPillarBend(built, body) {
  const { x, v, f } = body, moment = POST * built.plan.strong, at = q => built.names.indexOf(q) * 3, on = [], L = at('floor2L'), R = at('floor2R'), u = [1, 0, 0];
  const across = (y, i, a, b, t) => { let s = 0; for (let k = 0; k < 3; k++) s += (y[i + k] - y[a + k] * (1 - t) - y[b + k] * t) * u[k]; return s; };
  for (const s of ['L', 'R']) for (const [a, i, b] of [['sill2', 'pillarBlow', 'pillarB'], ['pillarBlow', 'pillarB', 'roofB']].map(l => l.map(q => at(q + s)))) {
    const down = x[i + 1] - x[a + 1], up = x[b + 1] - x[i + 1], t = down / (down + up), home = across(x, i, a, b, t); on.push({ i, a, b, t, home, first: home, most: moment * (1 / down + 1 / up) });
  }
  const old = body.straight; body.straight = () => { old?.(); for (const q of on) q.home = q.first; };
  return () => {
    let n = 0; for (let k = 0; k < 3; k++) { u[k] = x[L + k] - x[R + k]; n += u[k] * u[k]; } n = Math.sqrt(n); u[0] /= n; u[1] /= n; u[2] /= n;
    for (const q of on) {
      const { i, a, b, t, most } = q, off = across(x, i, a, b, t) - q.home; let F = -KINK * off;
      if (Math.abs(F) > most) { F = Math.sign(F) * most; q.home += off + F / KINK; }
      F -= CALM * across(v, i, a, b, t); F = Math.max(-1.5 * most, Math.min(1.5 * most, F));
      for (let k = 0; k < 3; k++) { f[i + k] += F * u[k]; f[a + k] -= F * (1 - t) * u[k]; f[b + k] -= F * t * u[k]; }
    }
  };
}
