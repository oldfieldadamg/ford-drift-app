// The two hero cars of the start page: where they stand, what they wear and how the camera goes round them.
const parts = Object.fromEntries('winchbar winch rearbar sliders skids snorkel lightbar pods flag rack tent awning boxes cans boards jack shovel'.split(' ').map(k => [k, 1]));
export const SCENES = {
  on: { car: 'ford_gt_2017', track: 'suzuka', at: 0.01, tod: 'day', save: { colorBy: { ford_gt_2017: '#1d5fd0' } } },
  off: { car: 'f150_raptor_r', track: 'rocktrail', spot: 143, tod: 'golden', settle: 3, life: false, save: { colorBy: { f150_raptor_r: '#d9d2c4' }, parts: { f150_raptor_r: parts } } },
};
/**
 * Each shot: from and to, the camera in between moves evenly. turn: degrees round the car from its nose to its right. far, up: metres. at: what it looks at, metres [ahead, up, right].
 * fov: of the height of the picture. tall: for an upright picture (phones), wide: for everything else.
 */
export const SHOTS = {
  on: {
    tall: [{ turn: [52, 20], far: [8.6, 8.0], up: [0.7, 0.5], at: [[0, 0.75, 0], [0, 0.75, 0]], fov: 56 }, { turn: [122, 152], far: [8.0, 8.6], up: [1.3, 0.9], at: [[0, 0.75, 0], [0, 0.75, 0]], fov: 54 }],
    wide: [{ turn: [52, 20], far: [8.6, 8.0], up: [0.7, 0.5], at: [[0, 0.6, 0], [0, 0.6, 0]], fov: 32 }, { turn: [122, 152], far: [8.0, 8.6], up: [1.3, 0.9], at: [[0, 0.6, 0], [0, 0.6, 0]], fov: 32 }],
  },
  off: {
    tall: [{ turn: [26, 58], far: [10.4, 10.4], up: [0.9, 1.3], at: [[0.1, 1.3, 0], [0, 1.3, 0]], fov: 60 }, { turn: [-52, -22], far: [10.4, 10.2], up: [1.7, 1.2], at: [[0, 1.2, 0], [0, 1.2, 0]], fov: 58 }],
    wide: [{ turn: [26, 58], far: [10.4, 10.4], up: [0.9, 1.3], at: [[0.1, 1.2, 0], [0, 1.2, 0]], fov: 38 }, { turn: [-52, -22], far: [10.4, 10.2], up: [1.7, 1.2], at: [[0, 1.2, 0], [0, 1.2, 0]], fov: 38 }],
  },
};
export const SIZE = { tall: [900, 1260], wide: [1600, 720] };
const mix = (a, b, t) => a + (b - a) * t;
/** The camera of a shot, t from 0 to 1. */
export function viewOf({ turn, far, up, at, fov }, t) {
  const a = mix(...turn, t) * Math.PI / 180, r = mix(...far, t);
  return { eye: [Math.cos(a) * r, mix(...up, t), Math.sin(a) * r], at: at[0].map((v, i) => mix(v, at[1][i], t)), fov };
}
