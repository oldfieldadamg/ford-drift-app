// The gear levers that a driver moves by hand, their gates, and the points of a cabin's model that go with one. Only cars whose real one has such a lever; the others shift with paddles or by themselves.
import { BufferAttribute, DynamicDrawUsage, Matrix4, Quaternion, Vector3 } from 'three';

const five = { 0: [1, -1], 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], 5: [1, 1] }, six = { 0: [-1.7, 1], 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], 5: [1, 1], 6: [1, -1] };
/**
 * Read off the models, in the car's units (x forward, y up, z right). knob: the middle of its ball. foot: where the lever leaves the console; it turns around a point deep below that.
 * from, to: heights above the foot, along the lever, between which its boot gives way. boot, rod: how far from the lever's middle its boot and its rod with the knob reach. gate: [lane to the right, row forward] of each gear; 0 is reverse.
 */
export const LEVERS = {
  ford_mustang_mach1_2021: { knob: [1.51, 7.16, 0], foot: [1.7, 6.1, 0], from: 0, to: 0.5, boot: 0.68, rod: 0.36, gate: six },
  ford_mustang_dark_horse_2024: { knob: [1.03, 6.91, -0.2], foot: [0.95, 5.7, -0.2], from: 0.02, to: 0.6, boot: 0.6, rod: 0.36, gate: six },
  bmw_525i_e34_1990: { knob: [4.2, 6.3, 0.04], foot: [4.5, 5.15, 0.04], from: 0, to: 0.5, boot: 0.82, rod: 0.36, gate: { ...five, 0: [-1.7, 1] } },
  nissan_silvia_s13_1992: { knob: [1.17, 5.68, 0.17], foot: [1.4, 4.6, 0.17], from: -0.3, to: 0.25, boot: 0.62, rod: 0.36, gate: five },
  toyota_ae86_trueno_coupe_beams: { knob: [3.31, 5.85, 0], foot: [3.65, 4.5, 0], from: -0.2, to: 0.7, boot: 0.75, rod: 0.4, gate: six },
  toyota_ae86_trueno: { knob: [3.3, 5.62, 0], foot: [3.6, 4.2, 0], from: -0.2, to: 0.7, boot: 0.85, rod: 0.4, gate: five },
  // A made-up car with a long, bent lever on the floor, and eight gears in the game
  cartoon_sports_car_orig: { knob: [3.33, 7.2, 0], foot: [5.45, 4.9, 0], from: 0.45, to: 0.8, boot: 0.9, rod: 0.6, gate: { 0: [-2.2, 1], 1: [-1.5, 1], 2: [-1.5, -1], 3: [-0.5, 1], 4: [-0.5, -1], 5: [0.5, 1], 6: [0.5, -1], 7: [1.5, 1], 8: [1.5, -1] } },
  // Its ZF gearbox has first gear back beside reverse, and the other four as an H; the lever stands on the right sill, in an open gate
  ford_gt40_1968: { knob: [0.84, 5.42, 5.45], foot: [1.13, 3.95, 5.7], from: -0.6, to: -0.5, boot: 0.26, rod: 0.36, deep: 2, gate: { 0: [-1, 1], 1: [-1, -1], 2: [0, 1], 3: [0, -1], 4: [1, 1], 5: [1, -1] } },
};
const THROW = 0.5, LANE = 0.36, DEEP = 0.8, ABOVE = 0.7; // how far the knob goes from the middle to a gear and from one lane to the next: 5 cm and 3.6 cm; how far above the middle of the knob the lever may still reach
const X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1);

/** One lever: { gate, knob: the middle of its ball now, up: along it, to(lane, row) }. */
export function createLever(spec) {
  const rest = new Vector3(...spec.knob), foot = new Vector3(...spec.foot), axis = rest.clone().sub(foot).normalize(), pivot = foot.clone().addScaledVector(axis, -(spec.deep ?? DEEP)), long = rest.distanceTo(pivot), side = new Quaternion();
  const lever = {
    gate: spec.gate, knob: rest.clone(), up: axis.clone(), turn: new Quaternion(), pivot,
    to(lane, row) {
      lever.turn.setFromAxisAngle(X, lane * LANE / long).multiply(side.setFromAxisAngle(Z, -row * THROW / long));
      lever.knob.copy(rest).sub(pivot).applyQuaternion(lever.turn).add(pivot);
      lever.up.copy(axis).applyQuaternion(lever.turn);
    },
  };
  return lever;
}

/** How much of the lever's turn a point of the cabin makes, from 0 to 1. */
export function shareOf({ knob, foot, from, to, boot, rod, above = ABOVE }) {
  const base = new Vector3(...foot), axis = new Vector3(...knob).sub(base), long = axis.length(), d = new Vector3();
  axis.divideScalar(long);
  return p => {
    const h = d.copy(p).sub(base).dot(axis);
    if (h <= from || h > long + above) return 0;
    const out = d.addScaledVector(axis, -h).length(), t = Math.min(1, (h - from) / (to - from));
    return out > boot + (rod - boot) * t ? 0 : t * t * (3 - 2 * t);
  };
}

/** Makes the lever in a cabin move. cabin: what is drawn around the driver, in the car's space; what(mesh): which meshes count. Returns move(lever), to be called when it has gone somewhere, or nothing if there is no such lever. */
export function looseLever(spec, cabin, what) {
  const share = shareOf(spec), parts = [], p = new Vector3(), q = new Vector3(), m = new Matrix4();
  const visit = (o, from) => {
    if (o.matrixAutoUpdate) o.updateMatrix();
    const to = from.clone().multiply(o.matrix), g = o.geometry, old = g?.getAttribute('position');
    if (old && what(o)) {
      const index = g.getIndex(), used = new Set(), points = [];
      for (let i = 0, n = index ? index.count : old.count; i < n; i++) used.add(index ? index.getX(i) : i);
      for (const i of used) { const w = share(p.fromBufferAttribute(old, i).applyMatrix4(to)); if (w > 0) points.push([i, w, p.x, p.y, p.z]); }
      if (points.length) { // the numbers belong to the model's file, which other pictures use too
        const pos = g.userData.loose || new BufferAttribute(old.array.slice(), 3, old.normalized), ids = points.map(a => a[0]), first = ids.reduce((a, b) => Math.min(a, b)), last = ids.reduce((a, b) => Math.max(a, b));
        if (!g.userData.loose) g.setAttribute('position', g.userData.loose = pos.setUsage(DynamicDrawUsage)); // the gear lever and the handbrake may be in the same mesh
        parts.push({ pos, points, back: to.clone().invert(), first: first * 3, count: (last - first + 1) * 3, whole: !(pos.array instanceof Float32Array) });
      }
    }
    for (const c of o.children) visit(c, to);
  };
  for (const c of cabin.children) visit(c, m);
  if (!parts.length) return undefined;
  return ({ turn, pivot }) => {
    for (const { pos, points, back, first, count, whole } of parts) {
      for (const [i, w, x, y, z] of points) {
        p.set(x, y, z); q.copy(p).sub(pivot).applyQuaternion(turn).add(pivot); p.lerp(q, w).applyMatrix4(back);
        if (whole) p.round();
        pos.setXYZ(i, p.x, p.y, p.z);
      }
      if (pos.updateRanges.length > 3) { pos.clearUpdateRanges(); pos.addUpdateRange(0, pos.array.length); } else pos.addUpdateRange(first, count); // three.js clears them once they are drawn
      pos.needsUpdate = true;
    }
  };
}
