// How a hand holds a rim, and where the rim of a steering wheel is.
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { clamp } from '../physics/util.js';

const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

/** The grip for a rim of this radius, between those in the file: { middle, along, fingers }. slant: 0 with the rim straight across the palm, 1 with the rim from the root of the first finger to the heel of the hand. */
export function gripFor({ grips, slanted }, r, slant = 0) {
  const i = clamp(grips.findIndex(g => g.r >= r), 1, grips.length - 1), t = clamp((r - grips[i - 1].r) / (grips[i].r - grips[i - 1].r), 0, 1);
  const between = what => mix(mix(what(grips[i - 1]), what(grips[i]), t), mix(what(slanted[i - 1]), what(slanted[i]), t), slant);
  return { middle: new Vector3(...between(g => g.middle)), along: new Vector3(...between(g => g.along)).normalize(), fingers: grips[i].fingers.map((_, k) => between(g => g.fingers[k])) };
}

/** Fingers on their way from the rim into the open hand: t from 0 to 1. */
export const opened = (closed, open, t) => closed.map((f, k) => mix(f, open[k], t));

/** Fingers that lie behind a spoke instead of around the rim: share of each, 0 to 1. */
export const behind = (closed, share) => closed.map((f, k) => (share[k] ? mix(f, [f[0] * 0.8, 0.05, 0.05, f[3], f[4]], share[k]) : f));

/** Points all over a wheel's triangles, in the wheel's own space. */
function pointsOf(wheel) {
  const out = [], corner = [new Vector3(), new Vector3(), new Vector3()];
  const visit = (o, m) => {
    if (o !== wheel) { if (o.matrixAutoUpdate) o.updateMatrix(); m = m.clone().multiply(o.matrix); }
    const g = o.geometry, pos = g?.getAttribute('position');
    if (pos) {
      const index = g.getIndex(), n = index ? index.count : pos.count;
      for (let i = 0; i + 2 < n; i += 3) {
        corner.forEach((p, k) => p.fromBufferAttribute(pos, index ? index.getX(i + k) : i + k).applyMatrix4(m));
        const [p, q, r] = corner, cuts = Math.min(12, Math.ceil(Math.max(p.distanceTo(q), q.distanceTo(r), r.distanceTo(p)) / 0.3)); // a box has corners only
        for (let u = 0; u <= cuts; u++) for (let v = 0; v <= cuts - u; v++) if (cuts > 1 || u + v < 1) out.push(new Vector3().addScaledVector(p, 1 - (u + v) / cuts).addScaledVector(q, u / cuts).addScaledVector(r, v / cuts));
      }
    }
    for (const c of o.children) visit(c, m);
  };
  visit(wheel, new Matrix4());
  return out;
}

/** The widest circle that goes all the way around, among points as [angle, out, along]: { out, along }. None for a wheel that is not round. Some cars' wheels have parts of the column on them. */
function circleOf(list) {
  const TURN = 24, CELL = 0.12, cells = new Map();
  for (const [angle, out, along] of list) {
    if (out < 1.1 || out > 3) continue;
    const key = `${Math.round(out / CELL)} ${Math.round(along / CELL)}`;
    if (!cells.has(key)) cells.set(key, new Set());
    cells.get(key).add(Math.floor((angle / (2 * Math.PI) + 0.5) * TURN) % TURN);
  }
  let best;
  for (const [key, on] of cells) { const [out, along] = key.split(' ').map(v => v * CELL); if (on.size >= TURN * 0.85 && (!best || out > best.out)) best = { out, along }; }
  return best;
}

const SECTOR = 0.16, BACK = 0.3, DEG = Math.PI / 180;
/**
 * Where the rim of a wheel is, read off its own shape, so that any car's will do, a player's own too.
 * wheel: what turns. steer(by): turns it. Returns { axis: out of the wheel to the driver, up, across: to the driver's right (all in the wheel's own space when it stands straight),
 * at(angle): { out: how far the middle of the rim is from the axis, along: how far along it, r }, turns: how far it turns to the left, seen by the driver, for each 1 of steer(), homes: where the hands start, right and left: a quarter to three, as racing drivers hold it, spoke(angle): the back of a spoke that meets the rim there }. Angles: from the driver's right upwards.
 */
export function findRim(wheel, steer) {
  steer(0); const straight = wheel.matrix.clone();
  steer(0.02); const turned = wheel.matrix.clone();
  steer(0);
  const spin = new Quaternion().setFromRotationMatrix(straight.clone().invert().multiply(turned)), axis = new Vector3(spin.x, spin.y, spin.z).normalize(), toCar = new Matrix4().extractRotation(straight);
  const each = 2 * Math.acos(clamp(Math.abs(spin.w), 0, 1)) / 0.02, sign = Math.sign(spin.w || 1) * (axis.clone().applyMatrix4(toCar).x > 0 ? -1 : 1), back = toCar.clone().transpose();
  axis.multiplyScalar(axis.clone().applyMatrix4(toCar).x > 0 ? -1 : 1);
  const up = new Vector3(0, 1, 0).applyMatrix4(back); up.addScaledVector(axis, -up.dot(axis)).normalize();
  const across = new Vector3().crossVectors(up, axis); // seen by the driver
  const list = pointsOf(wheel).map(p => { const x = p.dot(across), y = p.dot(up); return [Math.atan2(y, x), Math.hypot(x, y), p.dot(axis)]; });
  const circle = circleOf(list), round = circle && list.filter(p => Math.abs(p[1] - circle.out) < 0.55 && Math.abs(p[2] - circle.along) < 0.5);
  const near = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); };
  const cache = new Map();
  const measure = angle => {
    const some = (round || list).filter(p => near(p[0], angle) < SECTOR);
    if (some.length < 6) return undefined;
    const far = Math.max(...some.map(p => p[1]));
    let r = 0.17, mid = 0;
    for (let i = 0; i < 5; i++) {
      const rim = some.filter(p => p[1] > far - 1.25 * r), along = rim.map(p => p[2]), lo = Math.min(...along), hi = Math.max(...along);
      r = clamp((hi - lo) / 2, 0.11, 0.23); mid = (lo + hi) / 2;
    }
    return { out: far - r, along: mid, r };
  };
  const at = angle => {
    const step = 6 * DEG, k = Math.round(angle / step);
    if (!cache.has(k)) cache.set(k, measure(k * step) || { out: 1.7, along: 0, r: 0.16 });
    return cache.get(k);
  };
  /** How far behind the middle of the rim (below 0) the back of a spoke is that meets it at this angle, or nothing. What lies more than BACK behind it are paddles. */
  const PARTS = 72, spokes = Array.from({ length: PARTS }, (_, k) => {
    const angle = k / PARTS * 2 * Math.PI, { out, along, r } = at(angle), some = list.filter(p => near(p[0], angle) < 0.07 && p[1] < out - r - 0.1 && p[1] > out - r - 0.6 && p[2] > along - BACK);
    return some.length ? Math.min(...some.map(p => p[2])) - along : undefined;
  }), spoke = angle => spokes[(Math.round(angle / (2 * Math.PI) * PARTS) % PARTS + PARTS) % PARTS];
  return { axis, up, across, at, straight, turns: each * sign, homes: { R: 0, L: Math.PI }, spoke, points: list.length };
}

/** The same from seats.json: { at, axis, ring: [[out, along, r], ...] all the way around, homes, turns }. */
export function rimOf({ at: place, axis: a, ring, homes, turns }) {
  const axis = new Vector3(...a).normalize(), up = new Vector3(0, 1, 0).addScaledVector(axis, -axis.y).normalize(), n = ring.length;
  const at = angle => { const [out, along, r] = ring[(Math.round(angle / (2 * Math.PI) * n) % n + n) % n]; return { out, along, r }; };
  return { axis, up, across: new Vector3().crossVectors(up, axis), at, straight: new Matrix4().makeTranslation(...place), turns, homes: { R: homes, L: Math.PI - homes }, points: n };
}

/** The rim itself, to be seen from outside in a car whose model has a wheel without one; the cockpit draws one there too (cockpit.js). */
export function rimShape(rim) {
  const AROUND = 40, ACROSS = 8, pos = [], nor = [], idx = [], p = new Vector3(), n = new Vector3(), ray = new Vector3();
  for (let i = 0; i <= AROUND; i++) for (let k = 0; k <= ACROSS; k++) {
    const a = i / AROUND * 2 * Math.PI, w = k / ACROSS * 2 * Math.PI, { out, along, r } = rim.at(a);
    ray.copy(rim.across).multiplyScalar(Math.cos(a)).addScaledVector(rim.up, Math.sin(a));
    n.copy(ray).multiplyScalar(Math.cos(w)).addScaledVector(rim.axis, Math.sin(w));
    p.copy(ray).multiplyScalar(out).addScaledVector(rim.axis, along).addScaledVector(n, r).applyMatrix4(rim.straight);
    pos.push(...p); nor.push(...n.transformDirection(rim.straight));
    if (i < AROUND && k < ACROSS) { const j = i * (ACROSS + 1) + k, m = j + ACROSS + 1; idx.push(j, m, j + 1, j + 1, m, m + 1); }
  }
  const g = new BufferGeometry().setIndex(idx);
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(pos.length).fill(0.012), 3));
  return g;
}
