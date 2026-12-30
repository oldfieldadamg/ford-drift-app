// Lamps on poles light the car, walls and whatever stands near them. Their pools on the ground are lamp-light.js. docs/light.md
import { Vector4 } from 'three';

const MOST = 6, HEADS = { light: { high: 80, over: 15 }, flood: { high: 70, over: 0 } }; // height of the lamp and how far it hangs over towards the road, units, as build/detail.js and nature.js draw them

/** uPoleAt: [place of a lamp, how bright]. uPoles: how dark it is, 0 to 1. */
export const POLES = { uPoleAt: { value: Array.from({ length: MOST }, () => new Vector4()) }, uPoles: { value: 0 } };
export const POLES_HEAD = `
uniform vec4 uPoleAt[${MOST}]; uniform float uPoles;
/** n: the way the surface faces, eye: the way to the camera, both in the world. shine: how much of the lamp itself is mirrored. */
vec3 poleLight(vec3 place, vec3 n, vec3 eye, vec3 colour, float shine) {
 vec3 sum = vec3(0.0);
 for (int i = 0; i < ${MOST}; i++) {
  if (uPoleAt[i].w <= 0.0) continue;
  vec3 to = uPoleAt[i].xyz - place; float d2 = max(dot(to, to), 1.0); to *= inversesqrt(d2);
  float fall = uPoleAt[i].w / (1.0 + d2 / 14000.0) * smoothstep(640000.0, 160000.0, d2);
  sum += fall * (colour * max(dot(n, to), 0.0) * 1.7 + shine * 6.0 * pow(max(dot(n, normalize(to + eye)), 0.0), 420.0));
 }
 return sum * vec3(1.0, 0.86, 0.62) * uPoles;
}
`;

/** The lamps of a track: [{ x, y, z, i, power }], power: how bright, 1 as usual; i: the how manieth of the objects it is. objects: from buildWorld. points: the middle of the road. height(x, y): of the ground. */
export function polesOf(objects, points, height) {
  return objects.flatMap((o, i) => {
    const head = Object.hasOwn(HEADS, o.kind) && HEADS[o.kind]; if (!head) return [];
    const p = points.reduce((best, q) => { const d = (q[0] - o.x) ** 2 + (q[1] - o.y) ** 2; return d < best.d ? { d, q } : best; }, { d: Infinity }).q, far = Math.hypot(p[0] - o.x, p[1] - o.y) || 1, k = head.over / far;
    return [{ x: o.x + (p[0] - o.x) * k, y: o.y + (p[1] - o.y) * k, z: height(o.x, o.y) + (o.head ?? head.high), i, power: o.power ?? 1 }];
  });
}
/** The nearest lamps to a place, in out: one that is about to give its turn to the next is already dark, so nothing jumps. fallen(i): whether an object lies on the ground. */
export function nearest(poles, x, y, fallen, out = POLES.uPoleAt.value) {
  const near = poles.filter(p => !fallen?.(p.i)).map(p => [Math.hypot(p.x - x, p.y - y), p]).sort((a, b) => a[0] - b[0]), next = near[MOST]?.[0] ?? Infinity;
  for (let k = 0; k < MOST; k++) { const [d, p] = near[k] || []; if (p) out[k].set(p.x, p.z, p.y, p.power * (next === Infinity ? 1 : Math.min(1, Math.max(0, (next - d) / (next * 0.25))))); else out[k].w = 0; }
}

export function createPoleLight() {
  let track, poles = [], run, caps = [], wait = 0;
  return {
    /** Before each picture. shown: from createTrack(). night: 0 to 1. on: the setting. state: sim.state. dt: seconds. */
    update(shown, T, night, on, state, pose, dt) {
      if (track !== shown) { track = shown; run = undefined; poles = shown.objects?.length && !shown.lit ? polesOf(shown.objects, T.pts, shown.height) : []; }
      POLES.uPoles.value = on && poles.length ? night : 0;
      if (!POLES.uPoles.value || (wait -= dt) > 0 && run === state) return;
      if (run !== state) { run = state; caps = state.props?.filter(p => p.t === 'cap') || []; }
      wait = 0.05; nearest(poles, pose.x, pose.y, i => (caps[i]?.tilt || 0) > 0.5);
    },
  };
}
