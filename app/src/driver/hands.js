// Both hands on the steering wheel: they hold on and go around with it, take a new hold when an arm would have to go too far, and let it run through when it spins faster than hands can follow, as in a drift.
import { Quaternion, Matrix4, Vector3 } from 'three';
import { clamp } from '../physics/util.js';
import { gripFor, opened } from './grip.js';

const FAR = 1.95, MOST = 0.4, AGAIN = 0.35; // how far from its own place a hand goes with the wheel before it takes a new hold, where it lets the wheel slide at the latest, and how far beyond its place it takes the new hold (radians)
const QUICK = 7.5, MOVE = 0.32; // radians a second a hand can follow; seconds from one hold to the next
const ROLL = 0.35; // radians a shoulder comes forward for a wheel that is far away
const LIFT = 0.55, INSIDE = 0.35; // how far a hand that moves is off the rim, towards the driver, and how much closer to the hub it passes on a long way, so that the arm stays clear of the door
const ease = t => t * t * (3 - 2 * t), v = () => new Vector3();

/** body: from createBody(). meta: driver.json. */
export function createHands(body, meta) {
  const open = meta.hand.relaxed, axes = meta.hand.axes.map(a => new Vector3(...a)), mirror = p => p.clone().multiply(new Vector3(1, 1, -1));
  const sides = ['L', 'R'].map(name => ({ name, angle: 0, from: 0, to: 0, t: 1, lift: 0, loose: 0, tilt: 0, out: v(), pole: new Vector3(-0.12, -1, name === 'L' ? -0.55 : 0.55), wrist: new Vector3(...meta.bones[body.index.get(`${name} Hand`)].at), way: name === 'L' ? -1 : 1 }));
  let rim, place, was = 0;
  const q = new Quaternion(), m = new Matrix4(), tangent = v(), face = v(), third = v(), centre = v(), arm = v(), p = v(), toBody = new Matrix4(), axis = v(), spun = v(), basis = new Matrix4();

  /** The bare hand's own axes at its rim: along it to the thumb, and from it to the driver. */
  function own(s, r) {
    if (s.r === r) return s;
    const g = gripFor(meta.hand, r), left = s.name === 'L', turn = left ? x => x.clone() : mirror, along = turn(g.along), back = turn(axes[0]).negate();
    const facing = back.addScaledVector(along, -back.dot(along)).normalize();
    return Object.assign(s, { r, fingers: g.fingers, x: turn(axes[0]), offset: s.wrist.clone().sub(turn(g.middle)), basis: new Matrix4().makeBasis(along, facing, new Vector3().crossVectors(along, facing)).transpose() });
  }
  /** The hand's turn when it is rolled around the rim by this angle. */
  function rolled(s, tilt, out) {
    third.copy(face).applyAxisAngle(tangent, tilt);
    return out.setFromRotationMatrix(basis.makeBasis(tangent, third, spun.crossVectors(tangent, third)).multiply(s.basis));
  }
  /** How far a wrist would be bent, in radians, with a little against rolling at all. */
  function bent(s, tilt, shoulder) {
    rolled(s, tilt, q);
    p.copy(s.offset).applyQuaternion(q).add(centre);
    arm.copy(shoulder).lerp(p, 0.5); arm.y -= 1.6; arm.z += s.way * 1;
    return p.sub(arm).normalize().angleTo(third.copy(s.x).applyQuaternion(q)) + Math.abs(tilt) * 0.12;
  }

  function put(s, psi, dt) {
    const { t } = s, moving = t < 1, e = ease(clamp(t, 0, 1)), world = moving ? s.from + (s.to - s.from) * e : s.angle + psi, on = world - psi, { out, along, r } = rim.at(on);
    const lift = moving ? Math.sin(Math.PI * clamp(t, 0, 1)) ** 0.7 : 0;
    const scale = place.scale;
    // in the car: the rim's middle there, and its direction to the thumb
    const far = moving ? out * (1 - INSIDE * lift * clamp(Math.abs(s.to - s.from) / 1.5, 0, 1)) : out;
    p.copy(rim.axis).multiplyScalar(along + lift * LIFT).addScaledVector(rim.across, Math.cos(world) * far).addScaledVector(rim.up, Math.sin(world) * far);
    s.pole.z = s.way * (0.55 - 0.45 * lift);
    centre.copy(p).applyMatrix4(rim.straight).applyMatrix4(toBody);
    tangent.copy(rim.across).multiplyScalar(-Math.sin(world)).addScaledVector(rim.up, Math.cos(world)).multiplyScalar(s.way).transformDirection(rim.straight);
    face.copy(rim.axis).transformDirection(rim.straight);
    own(s, Math.round(r / scale * 500) / 500);
    const shoulder = body.at(`${s.name} UpperArm`, axis);
    let best = 0, least = Infinity;
    for (let k = -8; k <= 8; k++) { const c = bent(s, k * 0.15, shoulder); if (c < least) { least = c; best = k * 0.15; } }
    const a = bent(s, best - 0.15, shoulder), b = bent(s, best + 0.15, shoulder), curve = a + b - 2 * least;
    if (curve > 1e-6) best += clamp(0.075 * (a - b) / curve, -0.1, 0.1);
    s.tilt = dt === undefined ? best : s.tilt + (best - s.tilt) * Math.min(1, 14 * dt);
    rolled(s, s.tilt, q);
    p.copy(s.offset).applyQuaternion(q).add(centre);
    body.shoulder(s.name, p, 0.96, ROLL);
    body.reach(`${s.name} UpperArm`, `${s.name} Forearm`, `${s.name} Hand`, p, s.pole);
    body.hand(s.name, q, opened(s.fingers, open, Math.max(lift * 0.9, s.loose * 0.35)));
    return body.at(`${s.name} Hand`, third).distanceTo(p);
  }
  /** How far a hand can go with the wheel in one direction before the arm is too short. */
  function reachOf(s, way) {
    const arms = body.bones.map(b => ({ q: b.q.clone(), p: b.p.clone() })), again = () => body.bones.forEach((b, i) => { b.q.copy(arms[i].q); b.p.copy(arms[i].p); });
    let far = 0;
    for (; far < FAR; far += 0.15) { s.angle = s.home + way * (far + 0.15); const gap = put(s, 0); again(); if (gap > 0.1) break; }
    s.angle = s.home;
    return clamp(far, 0.5, FAR);
  }

  return {
    sides,
    /** The wheel of another car. where: { position, scale } of the driver in the car. */
    hold(found, where) {
      rim = found; place = where; was = 0;
      toBody.compose(where.position, new Quaternion(), new Vector3(where.scale, where.scale, where.scale)).invert();
      for (const s of sides) Object.assign(s, { angle: rim.homes[s.name], home: rim.homes[s.name], t: 1, loose: 0 });
      for (const s of sides) s.most = { 1: reachOf(s, 1), [-1]: reachOf(s, -1) };
    },
    /** by: what the wheel's own steer() got. dt: seconds, or nothing to put the hands there at once. The body's arms have to stand as in its pose. */
    update(by, dt) {
      const psi = by * rim.turns, speed = dt ? Math.abs(psi - was) / dt : 0;
      for (const s of sides) {
        const other = sides[s.name === 'L' ? 1 : 0];
        if (dt === undefined) { s.t = 1; s.angle = s.home + clamp(psi, -s.most[-1], s.most[1]) - psi; } else if (s.t < 1) {
          s.t += dt / MOVE;
          if (s.t >= 1) s.angle = s.to - psi;
        } else {
          let far = s.angle + psi - s.home;
          const way = far < 0 ? -1 : 1, most = s.most[way];
          if (Math.abs(far) > most + MOST) { s.angle += way * (most + MOST) - far; far = way * (most + MOST); }
          const slides = speed > QUICK;
          if (slides) s.angle -= (psi - was) * Math.min(1, (speed - QUICK) / QUICK); // it runs through the hand
          s.loose += ((slides ? 1 : 0) - s.loose) * Math.min(1, 12 * dt);
          if (Math.abs(far) > most && other.t >= 1 && !slides) Object.assign(s, { t: 0, from: s.angle + psi, to: s.home - way * AGAIN });
        }
        put(s, psi, dt);
      }
      was = psi;
    },
  };
}
