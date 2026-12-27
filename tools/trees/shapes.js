// The build of our own trees, for regions.js: crowns made of leafy bunches, conifers with whorls of boughs, bamboo. Every shape is a list of points in threes, { p, n, uv, wood }, base at 0, 1 high.
import * as THREE from 'three';
import { onPicture } from './bake.js';
import { mulberry } from '../../app/src/physics/util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TURN = 2.399963;
/** Any direction across d. */
const across = d => (Math.abs(d.y) < 0.95 ? new THREE.Vector3().crossVectors(UP, d) : V(1, 0, 0)).normalize();

/** Collects the points. spot: where the tree's twig lies on the picture. */
function sheet(spot) {
  const out = [];
  return {
    out,
    /** A flat card around mid, half its size along u and v. n: the way it is lit. */
    card(mid, u, v, n, flip, turn) {
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = mid.clone().addScaledVector(u, a).addScaledVector(v, b); let s = (flip ? -a : a) * 0.5 + 0.5, t = 0.5 - b * 0.5; for (let k = 0; k < turn; k++) [s, t] = [t, 1 - s]; return { p, n: n.clone(), uv: onPicture(spot, s, t), wood: 0 }; });
      for (const k of [0, 1, 2, 0, 2, 3]) out.push({ ...c[k], p: c[k].p.clone(), n: c[k].n.clone() });
    },
    /** A bough: a strip along the places of way, from the foot of its picture to the top, `wide` to each side at each place. */
    strip(way, wides, n) {
      const rows = way.map((p, i) => [p.clone().addScaledVector(wides[i], -1), p.clone().addScaledVector(wides[i], 1)]), at = (i, s) => ({ p: rows[i][s].clone(), n: n.clone(), uv: onPicture(spot, s, 1 - i / (way.length - 1)), wood: 0 });
      for (let i = 0; i + 1 < way.length; i++) for (const [a, s] of [[i, 0], [i, 1], [i + 1, 1], [i, 0], [i + 1, 1], [i + 1, 0]]) out.push(at(a, s));
    },
    /** A branch along the places of way, thick[i] its radius. */
    limb(way, thick, sides = 4) {
      const rings = way.map((p, i) => { const d = (way[i + 1] || p).clone().sub(way[i - 1] || p).normalize(), u = across(d), v = new THREE.Vector3().crossVectors(d, u); return Array.from({ length: sides }, (_, k) => { const a = k / sides * 6.283, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); return { p: p.clone().addScaledVector(n, thick[i]), n, uv: [0, 0], wood: 1 }; }); });
      for (let i = 0; i + 1 < way.length; i++) for (let k = 0; k < sides; k++) { const j = (k + 1) % sides; for (const q of [rings[i][k], rings[i][j], rings[i + 1][j], rings[i][k], rings[i + 1][j], rings[i + 1][k]]) out.push({ ...q, p: q.p.clone(), n: q.n.clone() }); }
    },
  };
}
/** To base 0, 1 high. */
function fit(out) {
  let low = 9, high = -9; for (const { p } of out) { low = Math.min(low, p.y); high = Math.max(high, p.y); }
  low = Math.max(low, 0); for (const { p } of out) p.set(p.x / (high - low), Math.max(-0.02, (p.y - low) / (high - low)), p.z / (high - low));
  return out;
}

/**
 * A crown of several rounded masses, as broad-leaved trees, pines and bushes have.
 * foot: height of the lowest leaves, wide: radius of the crown, both as shares of the height. masses: how many, big: their size as a share of the crown's, flat: how flat each one is.
 * form: (h 0 to 1 in the crown) => how wide the crown is there. bunch: size of a card, many: how many. trunk: its radius, fork: where the branches begin, lean: how far the top is off to the side, stems: more than one from the ground.
 * hang: bunches hang down instead of facing outwards. single: one card for each bunch instead of two crossed ones.
 */
export function crown(spot, { seed, foot, wide, masses, big = 0.45, flat = 0.8, form = h => Math.sqrt(Math.max(0, 1 - (h * 1.75 - 0.75) ** 2 * 0.9)), bunch, many, trunk = 0.02, fork = 0.3, lean = 0, crook = 0.03, stems = 1, hang = 0, single = false, top = 0.97 }) {
  const rnd = mulberry(seed), s = sheet(spot), off = (r = 1) => (rnd() - 0.5) * 2 * r, span = top - foot, mid = V(lean * 0.6, foot + span * 0.45, 0), balls = [];
  for (let k = 0; k < masses; k++) { // spread over the crown, the last one at its top
    const h = k === masses - 1 ? 0.86 : (k + 0.5) / masses * 0.8, r = k === masses - 1 ? 0.06 * wide : wide * form(h) * (1 - big * 0.75) * (0.75 + 0.35 * rnd()), a = k * TURN + off(0.35);
    balls.push({ c: V(Math.cos(a) * r + lean * (foot + h * span), foot + h * span, Math.sin(a) * r), r: wide * big * (0.82 + 0.36 * rnd()) * (0.7 + 0.3 * form(h)) });
  }
  const total = balls.reduce((v, b) => v + b.r * b.r, 0), inside = p => balls.some(b => { const d = p.clone().sub(b.c); d.y /= flat; return d.length() < b.r * 0.62; });
  for (const b of balls) for (let k = 0, put = 0, most = Math.round(many * b.r * b.r / total); put < most && k < most * 4; k++) {
    const y = 1 - 1.72 * rnd(), a = rnd() * 6.283, r = Math.sqrt(1 - y * y), d = V(r * Math.cos(a), y, r * Math.sin(a)), p = b.c.clone().add(d.clone().multiply(V(b.r, b.r * flat, b.r)).multiplyScalar(0.72 + 0.3 * rnd()));
    if (inside(p) || p.y < 0.01) continue;
    put++;
    const size = bunch * (0.78 + 0.44 * rnd()) / 2, n = d.clone().multiplyScalar(0.62).add(p.clone().sub(mid).normalize().multiplyScalar(0.5)).add(V(0, 0.22, 0)).normalize();
    const face = d.clone().add(V(off(0.8), off(0.5), off(0.8))).normalize(), u = across(face).applyAxisAngle(face, hang ? off(0.25) : off(1.2)), v = new THREE.Vector3().crossVectors(face, u).normalize(), turn = hang ? 0 : Math.floor(rnd() * 4), flip = rnd() < 0.5;
    if (v.y < 0) v.negate();
    s.card(p, u.clone().multiplyScalar(size), v.clone().multiplyScalar(size), n, flip, turn);
    if (!single) s.card(p, face.clone().multiplyScalar(size), v.clone().multiplyScalar(size), n, !flip, turn);
  }
  for (let q = 0; q < stems; q++) {
    const a = q * TURN, base = stems > 1 ? V(Math.cos(a) * 0.05 * wide, -0.02, Math.sin(a) * 0.05 * wide) : V(0, -0.02, 0), end = V(lean * (foot + span * 0.7) + (stems > 1 ? Math.cos(a) * wide * 0.4 : 0), foot + span * 0.72, stems > 1 ? Math.sin(a) * wide * 0.4 : 0), at = k => base.clone().lerp(end, k).add(V(Math.sin(k * 5 + seed) * crook * k * 3 * (1 - k), 0, Math.cos(k * 4.1 + seed) * crook * k * 3 * (1 - k)));
    if (trunk) s.limb([0, 0.08, 0.35, 0.65, 1].map(at), [1.5, 1.05, 0.86, 0.6, 0.18].map(t => t * trunk), stems > 1 ? 4 : 6);
    if (trunk) balls.forEach((b, k) => { if (k % stems !== q || k === masses - 1) return; const from = Math.min(0.92, Math.max(fork, (b.c.y - foot * 0.3 - b.r * 0.7) * 0.9) / end.y), p = at(from), bend = p.clone().lerp(b.c, 0.5).add(V(off(0.02), 0.02 + off(0.02), off(0.02))); s.limb([p, bend, b.c], [0.5, 0.32, 0.12].map(t => t * trunk), 4); });
  }
  return fit(s.out);
}

/**
 * A conifer: a straight trunk with boughs in whorls.
 * foot: height of the lowest boughs, wide: length of the longest, form: (h 0 to 1 from there to the tip) => their length as a share of it. whorls, each: how many. rise: how much a bough goes up where it starts, droop: how much it sinks towards its tip. slim: width of a bough against its length.
 */
export function conifer(spot, { seed, foot, wide, form = h => (1 - h) ** 0.85, whorls, each, rise = 0.1, droop = 0.35, slim = 0.33, trunk = 0.014, ragged = 0.22, curtain = 0.75, bend = 0.6 }) {
  const rnd = mulberry(seed), s = sheet(spot), off = (r = 1) => (rnd() - 0.5) * 2 * r;
  s.limb([V(0, -0.02, 0), V(0, 0.06, 0), V(off(0.004), 0.5, off(0.004)), V(0, 0.99, 0)], [1.5, 1.05, 0.7, 0.1].map(t => t * trunk), 6);
  for (let k = 0; k < whorls; k++) {
    const h = (k / whorls) ** 0.92, count = Math.max(3, Math.round(each * (1 - 0.35 * h)));
    for (let q = 0; q < count; q++) {
      const a = (q + rnd() * 0.6) / count * 6.283 + k * TURN, y = foot + (0.985 - foot) * h + off(0.35) * (1 - foot) / whorls, long = Math.max(0.02, wide * form(h) * (1 + off(ragged))), d = V(Math.cos(a), 0, Math.sin(a)), side = V(-d.z, 0, d.x);
      const way = [0, 0.5, 1].map(t => d.clone().multiplyScalar(long * t).add(V(0, y + long * (rise * t * (2 - t) - droop * t ** 1.8), 0))), tilt = off(0.75), w = long * slim, lit = d.clone().multiplyScalar(0.8).add(V(0, 0.55, 0)).normalize();
      const flatways = side.clone().multiplyScalar(Math.cos(tilt)).add(V(0, Math.sin(tilt), 0)), upright = side.clone().multiplyScalar(-Math.sin(tilt)).add(V(0, Math.cos(tilt), 0));
      s.strip(way, [w * 0.9, w, w * 0.6].map(t => flatways.clone().multiplyScalar(t)), lit);
      s.strip(way.map((p, i) => p.clone().add(V(0, -w * 0.25 * (i ? 1 : 0.5) * bend, 0))), [w * 0.9, w, w * 0.6].map(t => upright.clone().multiplyScalar(t * curtain)), lit);
    }
  }
  for (const a of [0.4, 1.97]) { const u = V(Math.cos(a), 0, Math.sin(a)); s.strip([V(0, 0.93, 0), V(0, 1, 0)], [0.022, 0.012].map(t => u.clone().multiplyScalar(t)), V(0, 1, 0)); }
  return fit(s.out);
}

/** A clump of bamboo: thin culms that arch over at the top, with hanging bunches of leaves. */
export function bamboo(spot, { seed, culms, bunches, bunch, wide }) {
  const rnd = mulberry(seed), s = sheet(spot), off = (r = 1) => (rnd() - 0.5) * 2 * r;
  for (let k = 0; k < culms; k++) {
    const a = k * TURN, r = 0.1 * Math.sqrt(k / culms), out = V(Math.cos(a), 0, Math.sin(a)), tall = 0.72 + 0.28 * rnd(), reach = wide * (0.45 + 0.55 * rnd()), at = t => out.clone().multiplyScalar(r + reach * t ** 2.6).add(V(0, tall * Math.sin(Math.min(1, t * 1.02) * 1.45) / Math.sin(1.45) * (1 - 0.08 * t ** 6), 0));
    s.limb([-0.01, 0.35, 0.65, 0.85, 1].map(t => at(Math.max(0, t))), [0.0058, 0.0055, 0.0045, 0.003, 0.001], 4);
    for (let q = 0; q < bunches; q++) {
      const t = 0.42 + 0.58 * (q + rnd()) / bunches, p = at(t).add(V(off(0.05), off(0.02), off(0.05))), size = bunch * (0.75 + 0.5 * rnd()) / 2, b = rnd() * 3.14, u = V(Math.cos(b), 0, Math.sin(b)).multiplyScalar(size), w = V(-u.z, 0, u.x), n = p.clone().sub(V(0, 0.55, 0)).normalize().add(V(0, 0.5, 0)).normalize(), v = V(off(0.3) * size, size, off(0.3) * size);
      s.card(p, u, v, n, rnd() < 0.5, 0); s.card(p, w, v, n, rnd() < 0.5, 0);
    }
  }
  return fit(s.out);
}
