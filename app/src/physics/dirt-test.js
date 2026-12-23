// The Dirt Test Track: flat ground with jumps, two sizes of whoops, a few turns, and a skid pad with cones beside the road. For judging how cars jump, turn and slide.
const JUMPS = 700, RIGHT = 5900, TOP = 700, BACK = 1600; // the jumps' straight, going right, and the whoops' straight below it, going left
const PAD = { x0: 3000, z0: 1720, x1: 5800, z1: 3520 }, CENTRE = [4700, 2640];
/** Painted circles on the pad: 30, 45 and 65 m in radius. The smallest one has cones. */
export const RINGS = [300, 450, 650];

/** The road's middle, a point about every 40 units. moves: [length] straight on, or [radius, degrees], degrees > 0 turn right. */
export function road([x, y], moves) {
  const pts = [];
  let a = 0;
  for (const [size, turn] of moves) {
    const angle = (turn || 0) * Math.PI / 180, long = turn ? size * Math.abs(angle) : size, n = Math.round(long / 40);
    for (let k = 0; k < n; k++) {
      pts.push([Math.round(x), Math.round(y)]);
      const chord = turn ? 2 * size * Math.sin(Math.abs(angle) / n / 2) : long / n;
      a += angle / n / 2;
      x += Math.cos(a) * chord;
      y += Math.sin(a) * chord;
      a += angle / n / 2;
    }
  }
  return pts;
}

const cones = () => [
  ...Array.from({ length: 30 }, (_, k) => k / 30 * 2 * Math.PI).map(a => [CENTRE[0] + Math.cos(a) * RINGS[0], CENTRE[1] + Math.sin(a) * RINGS[0]]),
  ...Array.from({ length: 8 }, (_, k) => [3400, 1960 + k * 200]), // a slalom to the side
];

export const dirtTest = () => {
  const start = 1500, whoops = RIGHT - start + Math.PI * (BACK - TOP) / 2; // how far along the road the whoops' straight begins
  return {
    name: 'Dirt Test Track', stars: 1, width: 210, theme: 'dirt', surf: 'dirt', ww: 7000, wh: 4100, practice: true,
    desc: 'Flat ground to try a car on dirt: two tabletops and a crest, 8-inch and then 12-inch whoops, a few turns, and a wide dirt skid pad with a cone circle and a slalom. In Drift there is no clock.',
    ctrl: road([start, TOP], [[RIGHT - start], [(BACK - TOP) / 2, 180], [RIGHT - 2900], [300, -90], [250, 90], [250, -90], [220, 180], [350], [350, -90], [500, 180], [190]]),
    plan: [
      { ty: 'table', s0: JUMPS }, { ty: 'crest', s0: JUMPS + 1100 }, { ty: 'table', s0: JUMPS + 2300 },
      { ty: 'whoops', s0: whoops + 250, len: 720, h: 2 }, { ty: 'whoops', s0: whoops + 1130, len: 720, h: 3 },
    ],
    area: PAD, middle: CENTRE, padCones: cones(),
  };
};
