// The camera shots before a run and after it: which ones are free of walls and other cars, and the glide to the player's own camera. No three.js here.
import { clamp, wrapPi } from '../physics/util.js';
import { SHOTS, filmed } from './gimbal.js';

const RAD = Math.PI / 180, LONG = 44; // degrees: a wider lens makes the near end of the car too big, so the camera steps back instead
const CAR = 52; // units: the length of most cars
const flip = shot => ({ ...shot, eye: shot.eye.map(([x, y, z]) => [x, y, -z]), at: shot.at.map(([x, y, z]) => [x, y, -z]) });
const both = shots => shots.flatMap(s => [s, flip(s)]);

const SIDE = { ...SHOTS[1], wide: 74, tall: 34 }; // the whole length of the car
const AWAY = [ // the road that waits, from behind and above; then the car from ahead
  { eye: [[-1.9, 3.4, -1.25], [-1.6, 2.5, -1.5]], at: [[0.5, 0.6, 0], [0.35, 0.5, 0]], wide: 62, tall: 38 },
  { eye: [[2.2, 1.5, 0.5], [2.0, 1.1, -0.1]], at: [[0, 0.5, 0], [0, 0.5, 0]], wide: 50, tall: 30 },
  { eye: [[1.7, 0.7, 0.2], [1.5, 0.6, -0.1]], at: [[0, 0.5, 0], [0, 0.5, 0]], wide: 44, tall: 26 },
];
const GRID = [{ eye: [[2.3, 2.6, 1.0], [2.0, 1.7, 0.5]], at: [[-1.2, 0.3, 0.35], [-0.9, 0.35, 0.3]], wide: 58, tall: 34 },
  { eye: [[2.0, 1.0, 0.7], [1.8, 0.8, 0.35]], at: [[-1.0, 0.35, 0.3], [-0.8, 0.4, 0.25]], wide: 50, tall: 30 }]; // from ahead of the first row, along everybody behind it
const LEAVE = [ // up behind the tail: from here it is not far to the player's camera
  { eye: [[-1.0, 0.5, -0.55], [-1.35, 1.5, -0.35]], at: [[-0.1, 0.45, 0], [0.1, 0.5, 0]], wide: 52, tall: 30 },
  { eye: [[-1.1, 0.5, -0.1], [-1.3, 0.9, 0]], at: [[0, 0.45, 0], [0.2, 0.5, 0]], wide: 52, tall: 30 },
  { eye: [[-1.25, 1.1, -0.1], [-1.6, 1.9, 0]], at: [[0, 0.45, 0], [0.2, 0.5, 0]], wide: 52, tall: 30 },
];
const PAST = [ // the same with a trailer: from behind it
  { eye: [[-2.3, 0.8, -1.2], [-2.7, 1.7, -0.7]], at: [[-0.5, 0.45, 0], [-0.3, 0.5, 0]], wide: 62, tall: 34 },
  { eye: [[-2.6, 1.7, -0.3], [-2.9, 2.2, 0]], at: [[-0.4, 0.45, 0], [-0.3, 0.5, 0]], wide: 62, tall: 34 },
];
/** After a run: beside the car as it drives. */
const AFTER = [[SHOTS[0], SHOTS[3], SIDE], [SIDE, SHOTS[4]], [SHOTS[2], ...LEAVE]];

/** What renderer.draw() takes. As filmed(), but from further back where the free part of the screen is narrow. */
export function framed(shot, share, pose, size, box, screen) {
  const narrow = box.width < box.height, view = filmed(narrow ? { ...shot, wide: shot.wide * 1.45 } : shot, share, pose, size, box, screen), { eye, target, fov } = view;
  if (fov <= LONG) return view;
  const back = Math.min(2.6, Math.tan(fov / 2 * RAD) / Math.tan(LONG / 2 * RAD));
  return { ...view, eye: eye.map((v, i) => target[i] + (v - target[i]) * back), fov: Math.max(LONG, 2 * Math.atan(Math.tan(fov / 2 * RAD) / back) / RAD) };
}

/** Can the camera see the car from there? air: from obstacles(). others: [{ x, y }], the other cars. */
export function clear({ eye, target }, air, others = []) {
  const [x, h, y] = eye;
  if (h < air.ground(x, y) + 3 || h - air.ground(x, y) > air.ceiling(x, y) || !air.free(target, eye)) return false;
  return !others.some(o => Math.hypot(o.x - x, o.y - y) < CAR * 0.62 || [0.3, 0.45, 0.6, 0.75, 0.9].some(k => h * k + target[1] * (1 - k) - air.ground(o.x, o.y) < 20 && Math.hypot(target[0] + (x - target[0]) * k - o.x, target[2] + (y - target[2]) * k - o.y) < CAR * 0.3));
}

/** The first shot of a list that is free all the way, or undefined. at(share): { pose, others } then. */
const pick = (list, at, look, air, all) => list.find(shot => [0, 0.25, 0.5, 0.75, 1].every(k => { const { pose, others } = at(k); return clear(look(shot, k, pose), air, all ? [] : pose.tow ? [...others, pose.tow] : others); }));

/**
 * The shots before a run: [{ shot, pose }]. pose: the player's car, others: the other cars. look(shot, share, pose): from framed().
 * Where nothing is free there are none, and the run starts at once.
 */
export function shotsBefore({ pose, others, look, air }) {
  const ahead = o => (o.x - pose.x) * Math.cos(pose.a) + (o.y - pose.y) * Math.sin(pose.a), first = others.reduce((a, o) => (ahead(o) > ahead(a) ? o : a), pose);
  const right = o => -(o.x - first.x) * Math.sin(pose.a) + (o.y - first.y) * Math.cos(pose.a), side = [pose, ...others].reduce((n, o) => n + right(o), 0) < 0 ? flip : s => s; // towards the other column
  const still = p => () => ({ pose: p, others: others.filter(o => o !== p) }), out = [];
  const add = (list, p, all) => { const shot = pick(list, still(p), look, air, all); if (shot) out.push({ shot, pose: p }); return !!shot; };
  if (!others.length || !add([...GRID.map(side), ...GRID], { ...first, a: pose.a }, true)) add(both(AWAY), pose);
  add(both([SIDE, SHOTS[0], SHOTS[3]]), pose);
  add(both(pose.tow ? [...PAST, ...LEAVE] : LEAVE), pose);
  return out;
}

/** The shots after a run, one for each part of it. at(part, share): { pose, others } in the film. The last way out is high behind the car. */
export function shotsAfter({ parts, at, look, air }) {
  return Array.from({ length: parts }, (_, i) => { const tow = at(i, 0).pose.tow, list = AFTER[i % AFTER.length]; return pick(both(tow && i % AFTER.length === 2 ? PAST : list), k => at(i, k), look, air) || (tow ? PAST : LEAVE)[1]; });
}

/**
 * Where the car points at a moment of the film, without the quick turns of a slide: the camera would swing about with them. frames: from recording.js, at: which picture, also between two.
 * In slow motion a recorded picture lasts five pictures of the screen, so whole ones would move the camera in steps.
 */
export function steady(frames, at) {
  const most = frames.length - 1, i = Math.floor(clamp(at, 0, most));
  const turn = k => (k < 0 ? 2 * frames[0].a - frames[Math.min(most, -k)].a : k > most ? 2 * frames[most].a - frames[Math.max(0, 2 * most - k)].a : frames[k].a); // beyond the film it goes on turning as it did: with fewer pictures to average there the camera jerked 0.8 s before the end
  const mean = i => {
    let sum = 0;
    for (let k = i - 24; k <= i + 24; k++) sum += turn(k);
    return sum / 49;
  };
  return i === most ? mean(i) : mean(i) + (mean(i + 1) - mean(i)) * (clamp(at, 0, most) - i);
}

const ease = t => t * t * t * (t * (6 * t - 15) + 10), mix = (a, b, t) => a + (b - a) * t;
const round = ({ eye }, { x, y }) => ({ turn: Math.atan2(eye[2] - y, eye[0] - x), far: Math.hypot(eye[0] - x, eye[2] - y) });
/** How far the camera would have to go round the car, in degrees. */
export const swing = (from, to, car) => Math.abs(wrapPi(round(to, car).turn - round(from, car).turn)) / RAD;
/** On the way from one view to another, round the car instead of through it. to: from moveCamera(), k: 0 to 1. */
export function glide(from, to, k, car) {
  const t = ease(clamp(k, 0, 1)), a = round(from, car), b = round(to, car), turn = a.turn + wrapPi(b.turn - a.turn) * t, far = mix(a.far, b.far, t), [ax, ay] = from.aside || [0, 0];
  return {
    ...to, eye: [car.x + Math.cos(turn) * far, mix(from.eye[1], to.eye[1], t), car.y + Math.sin(turn) * far], target: to.target.map((v, i) => mix(from.target[i], v, t)),
    fov: mix(from.fov, to.fov, t), near: t < 1 ? 2 : to.near, aside: t < 1 ? [ax * (1 - t), ay * (1 - t)] : to.aside,
  };
}
