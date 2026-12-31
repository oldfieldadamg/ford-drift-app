// Both hands: they hold the steering wheel and go around with it, take a new hold when an arm would have to go too far, come back to their place in a long bend, and let the wheel run through when it spins faster than hands can follow, as in a drift.
// In a car with a gear lever one of them leaves the wheel to change gear (shifting.js), and the other one steers alone for that long. Drifting has a style of its own, see STYLES. In a car whose handbrake is a lever, the same hand pulls that (pulling.js).
import { Quaternion, Matrix4, Vector3 } from 'three';
import { clamp } from '../physics/util.js';
import { twistOf } from './body.js';
import { behind, gripFor, opened } from './grip.js';

/**
 * How the hands handle the wheel. A hand's way from its place is either over the top of the wheel, across to the other side, or down: numbers for both, in radians.
 * far: how far it goes with the wheel before it takes a new hold, and alone, while the other hand is at a lever. again: on which side of its place it takes the new hold after that, and how far from there. move: seconds from one hold to the next. off: from where it goes back to its place once the wheel is calm for wait seconds. rest: where the hand that steers alone holds a wheel that stays turned.
 * quick: radians a second from which the hands let the wheel run through, and from which they catch it again. open: how far they open for that, and how far they are off the rim. even: seconds over which a hand's place is looked at, and how far from a quarter to three it may be on average.
 * Race: a quarter to three, and the arms cross rather than let go. Drift: from in-car films of professional drivers (docs/driver.md): both hands hold the wheel in a slide and go with every correction; when it flies from one side to the other they open, it spins through them by itself, and they catch it where they are; what they turn themselves they turn hand over hand, in long strokes over the top.
 */
export const STYLES = {
  race: { far: { over: 1.95, down: 1.95 }, alone: { over: 1.95, down: 1.95 }, again: { over: -0.35, down: 0.35 }, off: { over: 1.75, down: 1.75 }, quick: [9, 7.5], move: 0.3, wait: 0.25, rest: 0, open: [0.35, 0] },
  drift: { far: { over: 2.75, down: 1.3 }, alone: { over: 3.45, down: 1.35 }, again: { over: -0.7, down: 1.5 }, off: { over: 2, down: 1 }, quick: [5.8, 4], move: 0.2, wait: 0.4, rest: 1.25, open: [1, 0.6], even: [0.35, 0.8] },
};
const MOST = 0.4, STILL = 2.5; // how much further than it should a hand goes before the wheel slides through it; radians a second below which the wheel is calm
const AHEAD = 0.35, NEARLY = 0.4; // with the wheel turned by less than AHEAD, a hand already goes back to its place from NEARLY: nobody drives straight on with a hand far down the wheel
const WIDTH = 0.6, CROSSED = 1.25, ASIDE = 9; // radians between two hands beside each other on the rim, about 10 cm, and with crossed arms, whose wrists come closer than the hands; how fast a hand on its way makes room for the other one, radians a second
const PIVOT = { over: [2.1, 2.9], down: [0.3, 0.9], most: 0.75 }, BENT = -0.25; // far over the top or down the side a hand no longer holds the rim tightly but turns on it, from the first to the second angle more and more and at most this far, so that the wrist is not bent towards the thumb by more than BENT
const FLING = 0.8, FOLLOW = 13, HOVER = 5, EARLY = 0.3; // how far they turn the wheel before they let it fly: quick corrections they make themselves; how quickly hands let go and take hold (1/s), how quickly open hands go to where they catch the wheel (1/s), and where that is: this far from their place, on the side the wheel comes from
const ROLL = 0.35, STRETCH = 0.45, LEAN = 0.12; // radians a shoulder comes forward for a wheel that is far away, at most as much more for a gear at the far end of the gate, and the chest turns with a hand at the lever
const LIFT = 0.55, INSIDE = 0.35, PAST = 0.7; // how far a hand that moves is off the rim, towards the driver, how much closer to the hub it passes on a long way, so that the arm stays clear of the door, and how much further off it passes the other hand
const REST = [0.12, 0.1], EASY = [0.75, 0.38], ROUND = 0.35, SLOPE = 0.25, TURNED = 0.3, LEVEL = 0.5; // a wrist at ease is a little bent back and towards the little finger (radians); how far from there it goes easily, back and forth and sideways; how much it costs to roll around the rim, to let the rim run aslant through the palm, to turn the forearm; how much a wrist at ease counts when the elbow looks for its place
const TILTS = Array.from({ length: 11 }, (_, i) => (i - 5) * 0.24), SLANTS = [0, 1 / 3, 2 / 3, 1];
const ELBOW = 0.5, FORE = 0.42, WRIST = 0.36, THIGH = [0.95, 0.66], TRUNK = [1.15, 1.6], SWING = 1.5, WRUNG = 0.18; // half an elbow, a forearm, a wrist, a thigh (at the hip and the knee) and a chest (front to back, across) in a race suit; how far an elbow goes around the arm to stay clear of door and legs (radians); how much a forearm minds being turned
const ALONG = [[0, ELBOW], [0.3, FORE], [0.6, FORE], [0.9, WRIST]]; // places on the forearm that are checked
const FINGERS = [undefined, [-0.45, -0.25, -0.5], [-0.08, 0.14, -0.36], [0.09, 0.03, -0.48], [0.26, -0.09, -0.45]], THICK = 0.09; // each finger: how far it is from the middle of the hand along the rim (radians, to the little finger), and how far its tip is in front of the middle of the rim when it goes around it and when it is stretched; how much of a finger has to be behind a spoke
const ease = t => t * t * (3 - 2 * t), v = () => new Vector3();

/** body: from createBody(). meta: driver.json. */
export function createHands(body, meta) {
  const open = meta.hand.relaxed, axes = meta.hand.axes.map(a => new Vector3(...a)), mirror = p => p.clone().multiply(new Vector3(1, 1, -1)), knob = meta.hand.knob;
  const sides = ['L', 'R'].map(name => {
    const way = name === 'L' ? -1 : 1, turned = way < 0 ? x => x.clone() : mirror, wrist = new Vector3(...meta.bones[body.index.get(`${name} Hand`)].at), [x, y] = axes.map(turned);
    return { name, way, wrist, x, y, z: turned(axes[2]), angle: 0, from: 0, to: 0, t: 1, loose: 0, tilt: 0, slant: 0, pivot: 0, calm: 0, away: 0, left: 0, swing: 0, flat: [0, 0, 0, 0, 0], bar: { tilt: 0, slant: 0 },
      bare: new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y)).transpose(), over: wrist.clone().sub(turned(new Vector3(...knob.middle))) };
  });
  let rim, place, was = 0, swept = 0, flies = false, door, eyeZ = 0, style = STYLES.race;
  const q = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), kept = { q: new Quaternion(), p: v(), pole: v() }, tangent = v(), face = v(), third = v(), centre = v(), arm = v(), p = v(), toBody = new Matrix4(), axis = v(), spun = v(), basis = new Matrix4(), goal = v(), pole = v(), pole2 = v(), pole3 = v(), at = v(), at2 = v(), way = v(), out = v(), over = v(), elbow = v(), legs = ['L', 'R'].map(() => [v(), v()]), trunk = [v(), v()];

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
  /** The wrist (p) and the hand (q) around a bar through centre, along tangent to the thumb, face: from it to the driver. r: how thick it is. own: where this hand's tilt and slant on that bar are kept, eased in dt. pole: where the elbow points. */
  function grasp(s, own, r, dt) {
    const round = Math.round(r / place.scale * 500) / 500;
    if (own.r !== round) Object.assign(own, { r: round, lies: SLANTS.map(k => lying(s, round, k)) });
    const shoulder = body.at(`${s.name} UpperArm`, axis), l1 = body.at(`${s.name} Forearm`, third).distanceTo(shoulder), l2 = body.at(`${s.name} Hand`, arm).distanceTo(third), { low, twist } = body.hinge(s.name);
    const cost = (lies, tilt, slant) => {
      rolled(lies, tilt);
      arm.copy(p).sub(bend(shoulder, p, l1, l2, pole, s.swing)).normalize();
      const turned = twistOf(over.crossVectors(out, way).normalize(), q, low, arm) - twist;
      return strain(s, arm) + (tilt * ROUND) ** 2 + (slant * SLOPE) ** 2 + (turned * TURNED) ** 2;
    };
    let tilt = 0, slant = 0, k = 0, least = Infinity;
    SLANTS.forEach((n, i) => { for (const t of TILTS) { const c = cost(own.lies[i], t, n); if (c < least) { least = c; tilt = t; k = i; } } });
    const top = (a, b, c) => (a + c - 2 * b > 1e-6 ? clamp(0.5 * (a - c) / (a + c - 2 * b), -0.5, 0.5) : 0), lies = own.lies[k];
    slant = SLANTS[k] + (k && k < 3 ? top(cost(own.lies[k - 1], tilt, SLANTS[k - 1]), least, cost(own.lies[k + 1], tilt, SLANTS[k + 1])) / 3 : 0);
    tilt += 0.24 * top(cost(lies, tilt - 0.24, SLANTS[k]), least, cost(lies, tilt + 0.24, SLANTS[k]));
    own.tilt = dt === undefined ? tilt : own.tilt + (tilt - own.tilt) * Math.min(1, 14 * dt);
    own.slant = dt === undefined ? slant : own.slant + (slant - own.slant) * Math.min(1, 10 * dt);
    const now = lying(s, round, own.slant);
    rolled(now, own.tilt);
    arm.copy(p).sub(bend(shoulder, p, l1, l2, pole, s.swing)).normalize();
    return now;
  }
  /** Where the wrist (p) and the hand (q) are for a place on the rim, on their way there lift times off it. */
  function onRim(s, world, psi, lift, inside, dt) {
    const { out: wide, along, r } = rim.at(world - psi), far = wide * (1 - inside * lift);
    p.copy(rim.axis).multiplyScalar(along + lift * LIFT).addScaledVector(rim.across, Math.cos(world) * far).addScaledVector(rim.up, Math.sin(world) * far);
    centre.copy(p).applyMatrix4(rim.straight).applyMatrix4(toBody);
    tangent.copy(rim.across).multiplyScalar(-Math.sin(world)).addScaledVector(rim.up, Math.cos(world)).multiplyScalar(s.way).transformDirection(rim.straight);
    face.copy(rim.axis).transformDirection(rim.straight);
    pole.set(-0.12, -1, s.way * (0.3 - 0.1 * Math.min(1, lift)));
    const lies = grasp(s, s, r, dt), gone = (world - s.home) * s.way, [from, whole] = gone > 0 ? PIVOT.over : PIVOT.down, beyond = clamp((Math.abs(gone) - from) / (whole - from), 0, 1);
    s.fingers = lies.fingers;
    const side = Math.atan2(arm.dot(spun.copy(s.z).applyQuaternion(q)), arm.dot(spun.copy(s.x).applyQuaternion(q))), pivot = beyond * clamp(BENT - side, 0, PIVOT.most);
    s.pivot = dt === undefined ? pivot : s.pivot + (pivot - s.pivot) * Math.min(1, 14 * dt);
    if (s.pivot > 1e-3) { // the heel of the hand stays on the rim, the hand turns there
      q2.setFromAxisAngle(spun.copy(s.y).applyQuaternion(q), s.pivot * -s.way);
      p.sub(centre).applyQuaternion(q2).add(centre); q.premultiply(q2);
      s.fingers = opened(s.fingers, open, 0.45 * s.pivot / PIVOT.most);
    }
  }
  /** How far each finger has to stretch so that it lies behind a spoke of the wheel and does not go through it. angle: of the hand, on the wheel. */
  function stretch(s, angle, dt) {
    FINGERS.forEach((f, k) => {
      if (!f) return;
      let share = 0;
      for (const d of [-0.09, 0, 0.09]) { const back = rim.spoke?.(angle - s.way * (f[0] + d)); if (back !== undefined) share = Math.max(share, clamp((f[1] - back + THICK) / (f[1] - f[2]), 0, 1)); }
      s.flat[k] = dt === undefined ? share : s.flat[k] + (share - s.flat[k]) * Math.min(1, 12 * dt);
    });
    s.fingers = behind(s.fingers, s.flat);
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
  /** The same for a hand around the grip of the handbrake, a lever that lies on the console. */
  function onBar(s, bar, dt) {
    kept.q.copy(q); kept.p.copy(p); kept.pole.copy(pole);
    centre.copy(bar.at).applyMatrix4(toBody); tangent.copy(bar.up); face.set(0, 1, -0.5 * s.way); face.addScaledVector(tangent, -face.dot(tangent)).normalize(); // from above and from the driver's side
    pole.set(-1, -0.1, s.way * 0.5);
    s.bar.fingers = grasp(s, s.bar, bar.r, dt).fingers;
    q2.copy(q); at.copy(p); pole2.copy(pole);
    q.copy(kept.q); p.copy(kept.p); pole.copy(kept.pole);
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
    let lift = moving ? Math.sin(Math.PI * t) ** 0.7 : s.loose * style.open[1];
    const other = sides[s.name === 'L' ? 1 : 0], near = Math.abs(((other.world ?? 9) - world + 5 * Math.PI) % (2 * Math.PI) - Math.PI);
    if (away) lift = Math.min(1, away * 3.5); else if (moving && !other.away) lift *= 1 + PAST * clamp(1.6 - near * 2, 0, 1); // it passes over the other one
    s.world = world;
    const inside = away ? 0 : moving ? INSIDE * clamp(Math.abs(s.to - s.from) / 1.5, 0, 1) : 0;
    if (dt === undefined) { s.swing = 0; for (let i = 0; i < 2; i++) { onRim(s, world, psi, lift, inside); clearOf(s, goal.copy(p)); } } // the wrist depends on the elbow, and the elbow on the wrist
    onRim(s, world, psi, lift, inside, dt);
    if (!away) stretch(s, world - psi, dt);
    goal.copy(p);
    let shape = opened(s.fingers, open, Math.max(Math.min(1, lift) * 0.9, s.loose * style.open[0]));
    if (away) {
      const e = ease(away), bow = Math.sin(Math.PI * e), bar = s.bars;
      let hold = knob.fingers;
      if (bar < 1) onKnob(s, work);
      if (bar > 0) {
        at2.copy(at); q3.copy(q2); pole3.copy(pole2);
        onBar(s, work.bar, dt);
        hold = s.bar.fingers;
        if (bar < 1) { at.lerp(at2, 1 - bar); at.y += 0.5 * Math.sin(Math.PI * bar); q2.slerp(q3, 1 - bar); pole2.lerp(pole3, 1 - bar); hold = opened(opened(knob.fingers, hold, bar), open, 0.8 * Math.sin(Math.PI * bar)); }
      }
      goal.lerp(at, e); goal.y += 0.45 * bow; goal.x -= 0.35 * bow;
      q.slerp(q2, e); pole.lerp(pole2, e);
      shape = opened(shape, hold, ease(clamp((away - 0.5) / 0.45, 0, 1)));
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
    const most = Math.max(...Object.values(STYLES).map(x => x.alone[dir === s.way ? 'over' : 'down']));
    let far = 0;
    for (; far < most; far += 0.15) { s.angle = s.home + dir * (far + 0.15); if (trying(() => put(s, 0)) > 0.1) break; }
    s.angle = s.home;
    return clamp(far, 0.5, most);
  }

  /** How far this hand is away from the wheel, and at which lever: bars from 0, the gear lever, to 1, the handbrake. */
  function called(s, work) {
    const gear = s.shifts && work?.share || 0, bar = s.pulls && work?.bar?.share || 0, b = bar * (1 - ease(gear));
    s.bars = b ? b / (b + gear) : 0;
    return Math.max(gear, bar);
  }
  /** How much further a hand has to go so that it does not land on the other one, which goes on with the wheel until then: turning radians. */
  function beyond(s, to, psi, turning) {
    const other = sides[s.name === 'L' ? 1 : 0], there = other.t < 1 ? other.to : other.angle + psi + clamp(turning, -1.5, 1.5), close = Math.atan2(Math.sin(to - there), Math.cos(to - there));
    const over = close * s.way; // how far beyond the other hand that is, with crossed arms
    return other.away || over <= -WIDTH || over >= CROSSED ? 0 : ((over > CROSSED * 0.6 ? CROSSED : -WIDTH) - over) * s.way;
  }
  /** That place, or the furthest one on the way to it that the arm reaches. */
  const within = (s, to) => s.home + clamp(to - s.home, -limit(s, -1, true), limit(s, 1, true));
  /** Sends a hand to another place on the rim, the shorter way around. turning: radians a second. */
  function take(s, psi, to, turning = 0) {
    to = within(s, to + beyond(s, to, psi, turning * style.move * 0.7));
    const from = s.angle + psi, far = to - from, whole = far > Math.PI ? -2 * Math.PI : far < -Math.PI ? 2 * Math.PI : 0;
    Object.assign(s, { t: 0, from, to: to + whole, whole, move: style === STYLES.race ? style.move : style.move * clamp(Math.abs(far + whole) / 1.8, 0.8, 1.35) });
  }

  const hands = {
    sides,
    /** The hand that changes gear, or undefined: { name, ... }. */
    get shifter() { return sides.find(s => s.shifts); },
    /** The hand that pulls the handbrake, or undefined in a car without a lever for it. */
    get puller() { return sides.find(s => s.pulls); },
    /** Whether a hand may leave the wheel now. */
    get free() { return sides.every(s => s.t >= 1); },
    /** The wheel of another car. where: { position, scale } of the driver in the car. room: how far something sticks into the door, from room.js. lever: the gear lever, bar: the handbrake, if there is one. eye: where the driver's eyes are. */
    hold(found, where, { room, lever, bar, eye } = {}) {
      rim = found; place = where; was = swept = 0; flies = false; door = room; eyeZ = eye?.[2] ?? 0; style = STYLES.race;
      toBody.compose(where.position, new Quaternion(), new Vector3(where.scale, where.scale, where.scale)).invert();
      const beside = z => (z > eyeZ ? 'R' : 'L');
      for (const s of sides) Object.assign(s, { angle: rim.homes[s.name], home: rim.homes[s.name], world: rim.homes[s.name], t: 1, loose: 0, calm: 0, mean: 0, away: 0, bars: 0, shifts: !!lever && beside(lever.knob.z) === s.name, pulls: !!bar && beside(bar.at.z) === s.name });
      sit();
      for (const s of sides) s.most = { 1: reachOf(s, 1), [-1]: reachOf(s, -1) };
    },
    /** How far the wrist stays from where it should be on the gear lever, or on the handbrake, for the tests. */
    gap: (work, atBar) => trying(() => { const s = atBar ? hands.puller : hands.shifter; s.away = 1; s.bars = atBar ? 1 : 0; body.lean(s.way * LEAN); const d = put(s, 0, undefined, work); s.away = 0; return d; }),
    /**
     * by: what the wheel's own steer() got. dt: seconds, or nothing to put the hands there at once. The body's arms have to stand as in its pose.
     * work: drift: whether to drive as in a drift; for a hand at the gear lever share: how far it is on its way there, knob, up: where its ball is and along the lever; the same for the handbrake in bar: { share, at, up, r }.
     */
    update(by, dt, work) {
      const psi = by * rim.turns, turning = dt ? (psi - was) / dt : 0, speed = Math.abs(turning), aside = (s, to, left) => dt ? clamp(beyond(s, to, psi, turning * left), -ASIDE * dt, ASIDE * dt) : 0, drift = !!work?.drift;
      style = drift ? STYLES.drift : STYLES.race;
      swept = turning * swept < 0 ? psi - was : swept + psi - was; // how far the wheel has turned since it last went the other way
      flies = !!dt && speed > style.quick[flies ? 1 : 0] && Math.abs(swept) > FLING;
      const gone = sides.map(s => called(s, work)), lean = sides.reduce((sum, s, i) => sum + s.way * LEAN * ease(gone[i]), 0);
      if (lean) body.lean(lean);
      sit();
      sides.forEach((s, i) => {
        const other = sides[1 - i], away = gone[i], alone = gone[1 - i] > 0;
        if (away) { // when it comes back, it takes the wheel at its own place, or where it left if it turned round halfway
          if (!s.away) s.left = s.angle + psi;
          if (away >= 1) s.left = s.home; else if (away < s.away) s.left = within(s, s.left + aside(s, s.left, 0));
          Object.assign(s, { away, t: 1, angle: s.left - psi, loose: 0, calm: 0, mean: 0 });
        } else if (s.away) { s.away = 0; s.angle = s.left - psi; } else if (dt === undefined) { s.t = 1; s.angle = s.home + clamp(psi, -limit(s, -1), limit(s, 1)) - psi; } else if (s.t < 1) {
          s.t += dt / s.move; s.to = within(s, s.to - s.whole + aside(s, s.to, (1 - s.t) * s.move)) + s.whole;
          if (s.t >= 1) { s.angle = s.to - s.whole - psi; s.calm = 0; s.mean = 0; }
        } else {
          let far = s.angle + psi - s.home;
          const dir = far < 0 ? -1 : 1, side = dir === s.way ? 'over' : 'down', most = limit(s, dir, alone);
          s.loose += ((flies ? 1 : 0) - s.loose) * Math.min(1, FOLLOW * dt);
          if (s.loose > 0.01) { // the wheel runs through it, and it waits where it will catch the wheel
            const wait = -EARLY * Math.sign(turning), back = (psi - was) * s.loose + (far - clamp(far, wait - EARLY, wait + EARLY)) * s.loose * Math.min(1, HOVER * dt);
            s.angle -= back; far -= back;
          }
          if (Math.abs(far) > most + MOST) { const back = dir * Math.min(Math.abs(far) - most - MOST, Math.abs(psi - was) + ASIDE * dt); s.angle -= back; far -= back; }
          s.calm = speed < STILL ? s.calm + dt : 0;
          if (style.even) s.mean += (far - s.mean) * Math.min(1, dt / style.even[0]);
          const rest = alone && Math.abs(psi) > 2 * AHEAD ? s.way * style.rest : 0, uneven = style.even && !alone && Math.abs(s.mean) > style.even[1] && Math.abs(far) > NEARLY;
          if (other.t < 1 || flies || alone && !drift) { /* one hand always holds it; only in a drift the wheel may run by itself for a moment */ } else if (Math.abs(far) > most) take(s, psi, s.home + s.way * style.again[side], turning);
          else if (uneven && speed < style.quick[1] || s.calm > style.wait && Math.abs(far) > (Math.abs(psi) < AHEAD ? NEARLY : style.off[side])) take(s, psi, s.home + rest);
        }
        put(s, psi, dt, work);
      });
      was = psi;
    },
  };
  /** How far a hand goes with the wheel this way before it takes a new hold. */
  function limit(s, dir, alone) { return Math.min(s.most[dir], style[alone ? 'alone' : 'far'][dir === s.way ? 'over' : 'down']); }
  return hands;
}
