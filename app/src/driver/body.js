// The driver's skeleton, the counterpart of tools/driver/pose.py: each bone has a turn (q) and a shift (p) that take the bare body to where it is now. Units: 10 to a metre; x forward, y up, z to the driver's right.
import { Matrix4, Quaternion, Vector3 } from 'three';

const v = () => new Vector3(), a = v(), b = v(), c = v(), d = v(), side = v(), elbow = v(), dq = new Quaternion(), tq = new Quaternion(), t1 = v(), t2 = v(), t3 = v(), ONE = new Vector3(1, 1, 1);

/** How far a hand (q) is turned around its forearm, from the elbow's hinge: low, as the forearm sees it, axis: where it is now. */
export function twistOf(axis, q, low, fore) {
  const n = t1.copy(low).applyQuaternion(q), m = t2.copy(axis);
  n.addScaledVector(fore, -n.dot(fore)); m.addScaledVector(fore, -m.dot(fore));
  return Math.atan2(t3.crossVectors(m, n).dot(fore), m.dot(n));
}
const TWIST = 0.6; // the share of the hand's turn around the forearm that the skin half way down the forearm makes

const UP = new Vector3(0, 1, 0);

/** meta: data/driver/driver.json. */
export function createBody(meta) {
  const index = new Map(meta.bones.map((x, i) => [x.name, i])), heads = meta.bones.map(x => new Vector3(...x.at)), bones = meta.bones.map(() => ({ q: new Quaternion(), p: v() }));
  const below = meta.bones.map((_, i) => meta.bones.flatMap((x, j) => { for (let k = j; k >= 0; k = index.get(meta.bones[k].parent) ?? -1) if (k === i) return [j]; return []; }));
  const at = (name, out = v()) => { const i = index.get(name), m = bones[i]; return out.copy(heads[i]).applyQuaternion(m.q).add(m.p); };
  /** Turns a bone and all that hangs on it around its joint. */
  function turn(name, q) {
    at(name, a);
    for (const j of below[index.get(name)]) { const m = bones[j]; m.q.premultiply(q); m.p.sub(a).applyQuaternion(q).add(a); }
  }
  const poses = {}, hinges = {};
  let hinge;
  /** The axis each elbow bends around in a pose, seen from the upper arm (up) and from the forearm (low), and how far the hand is turned there. The suit was made in that pose, so its creases lie there. */
  const hingesOf = () => Object.fromEntries(['L', 'R'].map(s => {
    const from = at(`${s} UpperArm`, v()), mid = at(`${s} Forearm`, v()), fore = at(`${s} Hand`, v()).sub(mid).normalize(), axis = mid.clone().sub(from).cross(fore).normalize(), seen = n => axis.clone().applyQuaternion(bones[index.get(`${s} ${n}`)].q.clone().conjugate()), low = seen('Forearm');
    return [s, { up: seen('UpperArm'), low, twist: twistOf(axis, bones[index.get(`${s} Hand`)].q, low, fore) }];
  }));
  for (const [name, all] of Object.entries(meta.poses)) poses[name] = all.map(n => ({ q: new Quaternion(n[0], n[1], n[2], n[3]), p: new Vector3(n[4], n[5], n[6]) }));
  const body = {
    bones, index, at, turn,
    /** 'seat' or 'stand'. */
    pose(name) { poses[name].forEach(({ q, p }, i) => { bones[i].q.copy(q); bones[i].p.copy(p); }); hinge = hinges[name] ||= hingesOf(); return body; },
    /** The elbow's hinge on a side, see hingesOf(). */
    hinge: s => hinge[s],
    /** A place on the bare body where it is now. */
    carry(name, place, out = v()) { const m = bones[index.get(name)]; return out.copy(place).applyQuaternion(m.q).add(m.p); },
    shift(by) { for (const m of bones) m.p.add(by); },
    /** Two bones to a target, the joint between them to where pole points. */
    reach(upper, lower, last, target, pole) {
      const from = at(upper, v()), l1 = at(lower, b).distanceTo(from), l2 = at(last, c).distanceTo(b);
      d.copy(target).sub(from);
      const long = Math.min(d.length(), (l1 + l2) * 0.999), cos = (l1 * l1 + long * long - l2 * l2) / (2 * l1 * long);
      d.normalize();
      side.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
      elbow.copy(from).addScaledVector(d, l1 * cos).addScaledVector(side, l1 * Math.sqrt(Math.max(0, 1 - cos * cos)));
      turn(upper, dq.setFromUnitVectors(b.sub(from).normalize(), c.copy(elbow).sub(from).normalize()));
      const own = upper.endsWith('UpperArm') && hinge?.[upper[0]];
      if (own) { // an elbow bends one way only: the upper arm turns until its hinge lies across the bend
        const now = b.copy(own.up).applyQuaternion(bones[index.get(upper)].q), want = side.crossVectors(side, d);
        now.addScaledVector(c, -now.dot(c)); want.addScaledVector(c, -want.dot(c));
        turn(upper, dq.setFromAxisAngle(c, Math.atan2(a.crossVectors(now, want).dot(c), now.dot(want))));
      }
      c.copy(from).addScaledVector(d, long).sub(at(lower, b)).normalize();
      turn(lower, dq.setFromUnitVectors(at(last, side).sub(b).normalize(), c));
    },
    /** Brings a shoulder forward, by at most most radians, until a target is within share of the arm's length. */
    shoulder(s, target, share, most) {
      const from = at(`${s} UpperArm`, v()), long = (at(`${s} Forearm`, b).distanceTo(from) + at(`${s} Hand`, c).distanceTo(b)) * share, missing = from.distanceTo(target) - long;
      if (missing <= 0) return;
      at(`${s} Clavicle`, b);
      const bone = from.clone().sub(b), way = c.copy(target).sub(from).normalize(), axis = side.crossVectors(bone, way), lever = axis.length();
      if (lever > 0.01) turn(`${s} Clavicle`, dq.setFromAxisAngle(axis.divideScalar(lever), Math.min(most, missing / lever)));
    },
    /** Moves a bone and all that hangs on it up. */
    shift(name, by) { for (const j of below[index.get(name)]) bones[j].p.y += by; },
    /** Turns the chest to one side by this many radians, but not the head. */
    lean(angle) { turn('Spine2', dq.setFromAxisAngle(UP, angle)); turn('Neck', dq.conjugate()); },
    /** The hand of a side ('L', 'R') as q turns it from the bare body, its twist shared with the forearm. shape: how far each finger is bent, see grip.js. */
    hand(s, q, shape) {
      const fore = bones[index.get(`${s} Forearm`)], skin = bones[index.get(`${s} ForeTwist`)];
      skin.q.copy(fore.q); skin.p.copy(fore.p);
      at(`${s} Hand`, c); at(`${s} Forearm`, b);
      c.sub(b).normalize();
      dq.copy(fore.q).conjugate().premultiply(q);
      let twist = 2 * Math.atan2(dq.x * c.x + dq.y * c.y + dq.z * c.z, dq.w);
      twist = ((twist + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      turn(`${s} ForeTwist`, tq.setFromAxisAngle(c, twist * TWIST));
      const hand = bones[index.get(`${s} Hand`)];
      turn(`${s} Hand`, dq.copy(hand.q).conjugate().premultiply(q));
      fingers(meta.hand, shape, s === 'R', hand, (k, i, qq, pp) => { const m = bones[index.get(`${s} Finger${k}${i || ''}`)]; m.q.copy(qq); m.p.copy(pp); });
      return twist;
    },
  };
  return body;
}

const mq = new Quaternion(), mp = v(), fq = new Quaternion(), fp = v(), head = v(), axis = v(), one = new Quaternion();
/** Every finger bone's place for a hand: put(finger, bone, q, p). mirrored: the right hand, whose numbers are the left one's in a mirror. */
function fingers({ fingers: list }, shape, mirrored, hand, put) {
  list.forEach((f, k) => {
    const n = shape[k];
    mq.identity(); mp.set(0, 0, 0);
    for (let i = 0; i < 3; i++) {
      one.setFromAxisAngle(axis.set(...f.hinge[i]), -n[i]);
      if (!i) one.premultiply(fq.setFromAxisAngle(axis.set(...f.along), n[4])).premultiply(fq.setFromAxisAngle(axis.set(...f.back[0]), -n[3]));
      head.set(...f.at[i]);
      mp.add(fp.copy(head).applyQuaternion(mq));
      mq.multiply(one);
      mp.sub(fp.copy(head).applyQuaternion(mq));
      fq.copy(mq); fp.copy(mp);
      if (mirrored) { fq.x = -fq.x; fq.y = -fq.y; fp.z = -fp.z; }
      put(k, i, fq.premultiply(hand.q), fp.applyQuaternion(hand.q).add(hand.p));
    }
  });
}

/** q and p as a matrix. */
export const matrixOf = ({ q, p }, out = new Matrix4()) => out.compose(p, q, ONE);
/** The matrix of numbers from the file: [x, y, z, w, shift]. */
export const bindOf = n => new Matrix4().compose(new Vector3(n[4], n[5], n[6]), new Quaternion(n[0], n[1], n[2], n[3]), ONE);
