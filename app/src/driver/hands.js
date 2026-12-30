// Both hands: they hold the steering wheel and go around with it, take a new hold when an arm would have to go too far, come back to their place in a long bend, and let the wheel run through when it spins faster than hands can follow, as in a drift.
// In a car with a gear lever one of them leaves the wheel to change gear (shifting.js), and the other one steers alone for that long.
import { Quaternion, Matrix4, Vector3 } from 'three';
import { clamp } from '../physics/util.js';
import { twistOf } from './body.js';
import { gripFor, opened } from './grip.js';

const FAR = 1.95, MOST = 0.4, AGAIN = 0.35; // how far from its own place a hand goes with the wheel before it takes a new hold, where it lets the wheel slide at the latest, and how far beyond its place it takes the new hold (radians)
const QUICK = 7.5, MOVE = 0.3; // radians a second a hand can follow; seconds from one hold to the next
const OFF = 0.95, STILL = 2.5, WAIT = 0.25; // a hand this far from its place goes back there once the wheel has turned slower than STILL (radians a second) for WAIT seconds
const AHEAD = 0.35, NEARLY = 0.4; // with the wheel turned by less than AHEAD, it already does so from NEARLY: nobody drives straight on with a hand far down the wheel
const ROLL = 0.35, STRETCH = 0.45, LEAN = 0.12; // radians a shoulder comes forward for a wheel that is far away, at most as much more for a gear at the far end of the gate, and the chest turns with a hand at the lever
const LIFT = 0.55, INSIDE = 0.35, PAST = 0.7; // how far a hand that moves is off the rim, towards the driver, how much closer to the hub it passes on a long way, so that the arm stays clear of the door, and how much further off it passes the other hand
const REST = [0.12, 0.1], EASY = [0.75, 0.38], ROUND = 0.35, SLOPE = 0.25, TURNED = 0.3, LEVEL = 0.5; // a wrist at ease is a little bent back and towards the little finger (radians); how far from there it goes easily, back and forth and sideways; how much it costs to roll around the rim, to let the rim run aslant through the palm, to turn the forearm; how much a wrist at ease counts when the elbow looks for its place
const TILTS = Array.from({ length: 11 }, (_, i) => (i - 5) * 0.24), SLANTS = [0, 1 / 3, 2 / 3, 1];
const ELBOW = 0.5, FORE = 0.42, WRIST = 0.36, THIGH = [0.95, 0.66], TRUNK = [1.15, 1.6], SWING = 1.5, WRUNG = 0.18; // half an elbow, a forearm, a wrist, a thigh (at the hip and the knee) and a chest (front to back, across) in a race suit; how far an elbow goes around the arm to stay clear of door and legs (radians); how much a forearm minds being turned
const ALONG = [[0, ELBOW], [0.3, FORE], [0.6, FORE], [0.9, WRIST]]; // places on the forearm that are checked
const ease = t => t * t * (3 - 2 * t), v = () => new Vector3();

/** body: from createBody(). meta: driver.json. */
export function createHands(body, meta) {
  const open = meta.hand.relaxed, axes = meta.hand.axes.map(a => new Vector3(...a)), mirror = p => p.clone().multiply(new Vector3(1, 1, -1)), knob = meta.hand.knob;
  const sides = ['L', 'R'].map(name => {
    const way = name === 'L' ? -1 : 1, turned = way < 0 ? x => x.clone() : mirror, wrist = new Vector3(...meta.bones[body.index.get(`${name} Hand`)].at), [x, y] = axes.map(turned);
    return { name, way, wrist, x, y, z: turned(axes[2]), angle: 0, from: 0, to: 0, t: 1, loose: 0, tilt: 0, slant: 0, calm: 0, away: 0, left: 0, swing: 0,
      bare: new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y)).transpose(), over: wrist.clone().sub(turned(new Vector3(...knob.middle))) };
  });
  let rim, place, was = 0, door, eyeZ = 0;
  const q = new Quaternion(), q2 = new Quaternion(), tangent = v(), face = v(), third = v(), centre = v(), arm = v(), p = v(), toBody = new Matrix4(), axis = v(), spun = v(), basis = new Matrix4(), goal = v(), pole = v(), pole2 = v(), at = v(), way = v(), out = v(), over = v(), elbow = v(), legs = ['L', 'R'].map(() => [v(), v()]), trunk = [v(), v()];

  /** How a hand lies on a rim of this radius: its own axes there, along the rim to the thumb and from it to the driver, and from the rim to the wrist. */
  function lying(s, r, slant) {
    const g = gripFor(meta.hand, r, slant), turn = s.name === 'L' ? x => x.clone() : mirror, along = turn(g.along), back = turn(axes[0]).negate();
    const facing = back.addScaledVector(along, -back.dot(along)).normalize();
    return { fingers: g.fingers, offset: s.wrist.clone().sub(turn(g.middle)), basis: new Matrix4().makeBasis(along, facing, new Vector3().crossVectors(along, facing)).transpose() };
  }
  /** Turns the hand (q) and its wrist (p) to where they are when it is rolled around the rim by this angle. */
  function rolled(lies, tilt) {
    third.copy(face).applyAxisAngle(tangent, tilt);
    q.setFromRotationMatrix(basis.makeBasis(tangent, third, spun.crossVectors(tangent, third)).multiply(lies.basis));
    p.copy(lies.offset).applyQuaternion(q).add(centre);
  }
  /** How hard a wrist is for a hand (q) at the end of a forearm that points this way: 1 where it stops being easy. */
  function strain(s, fore) {
    const back = Math.asin(clamp(-fore.dot(spun.copy(s.y).applyQuaternion(q)), -1, 1)), side = Math.atan2(fore.dot(spun.copy(s.z).applyQuaternion(q)), fore.dot(spun.copy(s.x).applyQuaternion(q)));
    return ((back - REST[0]) / EASY[0]) ** 2 + ((side - REST[1]) / EASY[1]) ** 2;
  }
  /** Where the wrist (p) and the hand (q) are for a place on the rim, on their way there lift times off it. pole: where the elbow points. */
  function onRim(s, world, psi, lift, inside, dt) {
    const { out: wide, along, r } = rim.at(world - psi), far = wide * (1 - inside * lift);
    p.copy(rim.axis).multiplyScalar(along + lift * LIFT).addScaledVector(rim.across, Math.cos(world) * far).addScaledVector(rim.up, Math.sin(world) * far);
    centre.copy(p).applyMatrix4(rim.straight).applyMatrix4(toBody);
    tangent.copy(rim.across).multiplyScalar(-Math.sin(world)).addScaledVector(rim.up, Math.cos(world)).multiplyScalar(s.way).transformDirection(rim.straight);
    face.copy(rim.axis).transformDirection(rim.straight);
    const round = Math.round(r / place.scale * 500) / 500;
    if (s.r !== round) Object.assign(s, { r: round, lies: SLANTS.map(k => lying(s, round, k)) });
    pole.set(-0.12, -1, s.way * (0.3 - 0.1 * Math.min(1, lift)));
    const shoulder = body.at(`${s.name} UpperArm`, axis), l1 = body.at(`${s.name} Forearm`, third).distanceTo(shoulder), l2 = body.at(`${s.name} Hand`, arm).distanceTo(third), { low, twist } = body.hinge(s.name);
    const cost = (lies, tilt, slant) => {
      rolled(lies, tilt);
      arm.copy(p).sub(bend(shoulder, p, l1, l2, pole, s.swing)).normalize();
      const turned = twistOf(over.crossVectors(out, way).normalize(), q, low, arm) - twist;
      return strain(s, arm) + (tilt * ROUND) ** 2 + (slant * SLOPE) ** 2 + (turned * TURNED) ** 2;
    };
    let tilt = 0, slant = 0, k = 0, least = Infinity;
    SLANTS.forEach((n, i) => { for (const t of TILTS) { const c = cost(s.lies[i], t, n); if (c < least) { least = c; tilt = t; k = i; } } });
    const top = (a, b, c) => (a + c - 2 * b > 1e-6 ? clamp(0.5 * (a - c) / (a + c - 2 * b), -0.5, 0.5) : 0), lies = s.lies[k];
    slant = SLANTS[k] + (k && k < 3 ? top(cost(s.lies[k - 1], tilt, SLANTS[k - 1]), least, cost(s.lies[k + 1], tilt, SLANTS[k + 1])) / 3 : 0);
    tilt += 0.24 * top(cost(lies, tilt - 0.24, SLANTS[k]), least, cost(lies, tilt + 0.24, SLANTS[k]));
    s.tilt = dt === undefined ? tilt : s.tilt + (tilt - s.tilt) * Math.min(1, 14 * dt);
    s.slant = dt === undefined ? slant : s.slant + (slant - s.slant) * Math.min(1, 10 * dt);
    const now = lying(s, round, s.slant);
    s.fingers = now.fingers;
    rolled(now, s.tilt);
  }
  /** Where the elbow is, in elbow: the arm's bones are l1 and l2 long, and it points to toward, turned by angle around the line from the shoulder to the wrist. */
  function bend(shoulder, target, l1, l2, toward, angle = 0) {
    way.copy(target).sub(shoulder);
    const long = Math.min(way.length(), (l1 + l2) * 0.999), cos = (l1 * l1 + long * long - l2 * l2) / (2 * l1 * long);
    way.normalize(); out.copy(toward).addScaledVector(way, -toward.dot(way)).normalize();
    if (angle) out.applyAxisAngle(way, angle);
    return elbow.copy(shoulder).addScaledVector(way, l1 * cos).addScaledVector(out, l1 * Math.sqrt(Math.max(0, 1 - cos * cos)));
  }
  /** The same as onRim() for a hand on the ball of the gear lever: palm down on it, the fingers in line with the arm. Leaves them in at, q2 and pole2. */
  function onKnob(s, lever) {
    centre.copy(lever.knob).applyMatrix4(toBody);
    pole2.set(-0.4, -1, s.way * 0.45);
    const shoulder = body.at(`${s.name} UpperArm`, axis), l1 = body.at(`${s.name} Forearm`, third).distanceTo(shoulder), l2 = body.at(`${s.name} Hand`, arm).distanceTo(third);
    at.copy(centre); at.y += 0.4;
    for (let i = 0; i < 3; i++) { // the elbow depends on the wrist, and the wrist on where the elbow is
      third.copy(centre).sub(bend(shoulder, at, l1, l2, pole2)).normalize(); third.y = clamp(third.y * 0.5, -0.32, 0.1); third.normalize(); // a palm lies flatter on the ball than the arm comes down
      spun.set(0, 0.7, s.way * 0.3).addScaledVector(lever.up, 0.5); spun.addScaledVector(third, -spun.dot(third)).normalize();
      q2.setFromRotationMatrix(basis.makeBasis(third, spun, tangent.crossVectors(third, spun)).multiply(s.bare));
      at.copy(s.over).applyQuaternion(q2).add(centre);
    }
  }
  /** How far the arm sticks into the door, the driver's legs and the chest with its elbow turned by this angle. walls: how much the door counts. */
  function stuck(shoulder, target, l1, l2, angle, walls) {
    bend(shoulder, target, l1, l2, pole, angle);
    let sum = 0;
    for (const [t, r] of ALONG) {
      over.copy(elbow).lerp(target, t);
      const up = (over.y - trunk[0].y) / (trunk[1].y - trunk[0].y), inside = 1 - Math.hypot((over.x - trunk[0].x - (trunk[1].x - trunk[0].x) * up) / (TRUNK[0] + r), (over.z - trunk[0].z) / (TRUNK[1] + r));
      if (inside > 0 && up > -0.2 && up < 1) sum += inside * 1.5;
      for (const [hip, knee] of legs) {
        const k = (over.x - hip.x) / (knee.x - hip.x), wide = r + THIGH[0] + (THIGH[1] - THIGH[0]) * clamp(k, 0, 1), z = over.z - hip.z - (knee.z - hip.z) * k;
        if (k > 0 && k < 1.1 && Math.abs(z) < wide) sum += Math.max(0, hip.y + (knee.y - hip.y) * k + Math.sqrt(wide * wide - z * z) - over.y); // it lies on a leg, never under it
      }
      if (door && walls) sum += walls * door(over.multiplyScalar(place.scale).add(place.position), eyeZ, r);
    }
    return sum;
  }
  /** Turns the elbow out of the door and off the legs as far as it has to, and outwards while the hand reaches over the wheel, so that the forearm is not wrung. */
  function clearOf(s, target, dt) {
    const shoulder = body.at(`${s.name} UpperArm`, axis), l1 = body.at(`${s.name} Forearm`, third).distanceTo(shoulder), l2 = body.at(`${s.name} Hand`, arm).distanceTo(third);
    const { low, twist } = body.hinge(s.name), wrung = () => twistOf(over.crossVectors(out, way).normalize(), q, low, arm.copy(target).sub(elbow).normalize()) - twist;
    const cost = angle => { const inside = stuck(shoulder, target, l1, l2, angle, 1 - s.away), t = wrung(); return inside * 3 + angle * angle * 0.35 + t * t * WRUNG + strain(s, arm) * LEVEL; };
    let best = 0, least = Infinity;
    for (let k = -8; k <= 8; k++) { const a = k / 8 * SWING, c = cost(a); if (c < least) { least = c; best = a; } }
    const d = SWING / 8, a = cost(best - d), b = cost(best + d);
    if (a + b > 2 * least) best += clamp(0.5 * d * (a - b) / (a + b - 2 * least), -d / 2, d / 2);
    s.swing = dt === undefined ? best : s.swing + (best - s.swing) * Math.min(1, 9 * dt);
    if (Math.abs(s.swing) < 1e-3) return;
    way.copy(target).sub(shoulder).normalize();
    pole.addScaledVector(way, -pole.dot(way)).normalize().applyAxisAngle(way, s.swing);
  }

  /** Where legs and trunk are now. */
  const sit = () => { legs.forEach(([hip, knee], i) => { body.at(`${sides[i].name} Thigh`, hip); body.at(`${sides[i].name} Calf`, knee); }); body.at('Pelvis', trunk[0]); body.at('Neck', trunk[1]); };
  function put(s, psi, dt, work) {
    const moving = s.t < 1, t = clamp(s.t, 0, 1), away = s.away, world = away ? s.left + (s.home - s.left) * ease(Math.min(1, away * 1.4)) : moving ? s.from + (s.to - s.from) * ease(t) : s.angle + psi;
    let lift = moving ? Math.sin(Math.PI * t) ** 0.7 : 0;
    const other = sides[s.name === 'L' ? 1 : 0], near = Math.abs(((other.world ?? 9) - world + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
    if (away) lift = Math.min(1, away * 3.5); else if (moving && !other.away) lift *= 1 + PAST * clamp(1.6 - near * 2, 0, 1); // it passes over the other one
    s.world = world;
    const inside = away ? 0 : moving ? INSIDE * clamp(Math.abs(s.to - s.from) / 1.5, 0, 1) : 0;
    if (dt === undefined) { s.swing = 0; for (let i = 0; i < 2; i++) { onRim(s, world, psi, lift, inside); clearOf(s, goal.copy(p)); } } // the wrist depends on the elbow, and the elbow on the wrist
    onRim(s, world, psi, lift, inside, dt);
    goal.copy(p);
    let shape = opened(s.fingers, open, Math.max(Math.min(1, lift) * 0.9, s.loose * 0.35));
    if (away) {
      const e = ease(away), bow = Math.sin(Math.PI * e);
      onKnob(s, work);
      goal.lerp(at, e); goal.y += 0.45 * bow; goal.x -= 0.35 * bow;
      q.slerp(q2, e); pole.lerp(pole2, e);
      shape = opened(shape, knob.fingers, ease(clamp((away - 0.5) / 0.45, 0, 1)));
    }
    body.shoulder(s.name, goal, 0.96, ROLL);
    if (away) body.shoulder(s.name, goal, 0.96, STRETCH * ease(away));
    clearOf(s, goal, dt);
    body.reach(`${s.name} UpperArm`, `${s.name} Forearm`, `${s.name} Hand`, goal, pole);
    body.hand(s.name, q, shape);
    return body.at(`${s.name} Hand`, third).distanceTo(goal);
  }
  /** Tries something with the arms and puts them back. */
  function trying(f) {
    const arms = body.bones.map(b => ({ q: b.q.clone(), p: b.p.clone() })), result = f();
    body.bones.forEach((b, i) => { b.q.copy(arms[i].q); b.p.copy(arms[i].p); });
    return result;
  }
  /** How far a hand can go with the wheel in one direction before the arm is too short. */
  function reachOf(s, dir) {
    let far = 0;
    for (; far < FAR; far += 0.15) { s.angle = s.home + dir * (far + 0.15); if (trying(() => put(s, 0)) > 0.1) break; }
    s.angle = s.home;
    return clamp(far, 0.5, FAR);
  }

  const hands = {
    sides,
    /** The hand that changes gear, or undefined: { name, ... }. */
    get shifter() { return sides.find(s => s.shifts); },
    /** Whether a hand may leave the wheel now. */
    get free() { return sides.every(s => s.t >= 1); },
    /** The wheel of another car. where: { position, scale } of the driver in the car. room: how far something sticks into the door, from room.js. knob: the middle of the gear lever's ball, if there is one. eye: where the driver's eyes are. */
    hold(found, where, { room, lever, eye } = {}) {
      rim = found; place = where; was = 0; door = room; eyeZ = eye?.[2] ?? 0;
      toBody.compose(where.position, new Quaternion(), new Vector3(where.scale, where.scale, where.scale)).invert();
      for (const s of sides) Object.assign(s, { angle: rim.homes[s.name], home: rim.homes[s.name], world: rim.homes[s.name], t: 1, loose: 0, calm: 0, away: 0, shifts: !!lever && (lever.knob.z > eyeZ ? 'R' : 'L') === s.name });
      sit();
      for (const s of sides) s.most = { 1: reachOf(s, 1), [-1]: reachOf(s, -1) };
    },
    /** How far the wrist stays from where it should be on the gear lever, for the tests. */
    gap: work => trying(() => { const s = hands.shifter; s.away = 1; body.lean(s.way * LEAN); const d = put(s, 0, undefined, work); s.away = 0; return d; }),
    /** by: what the wheel's own steer() got. dt: seconds, or nothing to put the hands there at once. work: for a hand at the gear lever: { share: how far it is on its way there, knob, up: where its ball is and along the lever }. The body's arms have to stand as in its pose. */
    update(by, dt, work) {
      const psi = by * rim.turns, speed = dt ? Math.abs(psi - was) / dt : 0;
      const one = work && hands.shifter;
      if (one && work.share) body.lean(one.way * LEAN * ease(work.share));
      sit();
      for (const s of sides) {
        const other = sides[s.name === 'L' ? 1 : 0], away = s.shifts && work ? work.share : 0, alone = other.shifts && work?.share > 0;
        if (away) { // when it comes back, it takes the wheel at its own place, wherever that has turned to
          if (!s.away) s.left = s.angle + psi;
          if (away >= 1) s.left = s.home;
          Object.assign(s, { away, t: 1, angle: s.home - psi, loose: 0, calm: 0 });
        } else if (s.away) { s.away = 0; s.angle = s.home - psi; } else if (dt === undefined) { s.t = 1; s.angle = s.home + clamp(psi, -s.most[-1], s.most[1]) - psi; } else if (s.t < 1) {
          s.t += dt / MOVE;
          if (s.t >= 1) { s.angle = s.to - psi; s.calm = 0; }
        } else {
          let far = s.angle + psi - s.home;
          const dir = far < 0 ? -1 : 1, most = s.most[dir];
          if (Math.abs(far) > most + MOST) { s.angle += dir * (most + MOST) - far; far = dir * (most + MOST); }
          const slides = speed > QUICK;
          if (slides) s.angle -= (psi - was) * Math.min(1, (speed - QUICK) / QUICK); // it runs through the hand
          s.loose += ((slides ? 1 : 0) - s.loose) * Math.min(1, 12 * dt);
          s.calm = speed < STILL ? s.calm + dt : 0;
          if (other.t < 1 || alone || slides) { /* one hand always holds it */ } else if (Math.abs(far) > most) Object.assign(s, { t: 0, from: s.angle + psi, to: s.home - dir * AGAIN });
          else if (Math.abs(far) > (Math.abs(psi) < AHEAD ? NEARLY : OFF) && s.calm > WAIT) Object.assign(s, { t: 0, from: s.angle + psi, to: s.home });
        }
        put(s, psi, dt, work);
      }
      was = psi;
    },
  };
  return hands;
}
