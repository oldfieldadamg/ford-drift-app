// The driver's place in each car of the crash lab: what the dummy sits on, wears and can hit, measured on the lab's own models (metres on the car at rest: x to the left, y up, z forward), and what each car had to protect its driver.
// Lines are side views [z, y] of a surface that is `wide` to both sides of the driver's middle. How hard the surfaces are is estimated from the class of part; docs/dummy.md lists the figures.

/** Kinds of surface. k: N/m; most: N at which it gives way; up: N/m from then on; deep: m until it is flat, and hard: N/m of what is behind it; mu: friction; back: how much steeper it lets go (energy it keeps). cap: N, the most it can push with, else TOP times `most`: the car of a film does not feel the dummy and would crush it between door and seat with any force; thick: m, from where on it is flat for good and what pushes it in is felt itself, without that limit. */
export const TOP = 5;
export const STUFF = {
  cushion: { k: 12e3, most: 1e9, up: 0, deep: 0.045, hard: 5e5, mu: 0.35, back: 3 }, // seat foam over a steel pan that bends
  rest: { k: 14e3, most: 1e9, up: 0, deep: 0.06, hard: 3.5e4, mu: 0.4, back: 3 }, // the seat's back
  head: { k: 15e3, most: 900, up: 4e3, deep: 0.13, hard: 2.5e4, mu: 0.4, back: 4 }, // headrest: foam on posts that bend
  dash: { k: 1.5e5, most: 3500, up: 3e4, deep: 0.06, hard: 4e5, mu: 0.35, back: 6 },
  oldDash: { k: 2.5e5, most: 6000, up: 6e4, deep: 0.03, hard: 8e5, mu: 0.35, back: 5 },
  bolster: { k: 5e4, most: 2000, up: 2e4, deep: 0.10, hard: 4e5, mu: 0.4, back: 8 }, // foam and sheet steel made to stop knees
  oldBolster: { k: 2e5, most: 7000, up: 5e4, deep: 0.04, hard: 8e5, mu: 0.4, back: 6 },
  floor: { k: 1.5e5, most: 6000, up: 5e4, deep: 0.03, hard: 1e6, mu: 0.5, back: 4 }, // carpet on steel
  roof: { k: 1e5, most: 2500, up: 3e4, deep: 0.06, hard: 3e5, mu: 0.3, back: 5 }, // sheet metal between the rails: it dents
// Roof rail and center pillar: set so that the 10 lb headform of FMVSS 201 reads at 15 mph what it read on average in NHTSA's tests of cars before and after the padding rule of 1999: rail 930 and 684, pillar 737 and 676 HIC(d) (DOT HS 811 538, 154 pairs of hits)
  rail: { k: 1.5e5, most: 3720, up: 5e4, deep: 0.04, hard: 5e5, mu: 0.3, back: 5 }, oldRail: { k: 2.5e5, most: 5100, up: 5e4, deep: 0.03, hard: 5e5, mu: 0.3, back: 5 },
  pillar: { k: 2e5, most: 2900, up: 4e4, deep: 0.035, hard: 8e5, mu: 0.35, back: 4 }, oldPillar: { k: 3e5, most: 3070, up: 4e4, deep: 0.03, hard: 8e5, mu: 0.35, back: 4 },
  rearWall: { k: 1e5, most: 2500, up: 3e4, deep: 0.06, hard: 3e5, mu: 0.3, back: 5 }, // trim on sheet metal right behind the seats, as the roof
  glass: { k: 2.5e5, most: 2500, up: 1.5e4, deep: 0.12, hard: 2e5, mu: 0.3, back: 8 }, // windshield: cracks, then bulges on its plastic layer
  door: { k: 8e4, most: 2500, up: 2e4, deep: 0.05, hard: 3e5, mu: 0.35, back: 6, cap: 5000, thick: 0.12 }, // sheet steel behind trim; 5 in of it, then the cart or the pole is there
  console: { k: 4e4, most: 1000, up: 5e3, deep: 0.10, hard: 5e4, mu: 0.25, back: 6, cap: 2500 }, // plastic box, or the tunnel's carpet and the handbrake
  curtain: { k: 1.5e4, most: 1200, up: 5e3, deep: 0.11, hard: 6e4, mu: 0.3, back: 3, cap: 5000 }, // the airbag that drops from the roof rail over the side window
};

/**
 * hip: where the hip point is before the dummy sinks in; lean: of pelvis and chest, degrees; soles: how steep the feet stand, degrees: heels on the floor, toes on the slope in front of it; apart: how far the knees lean outward; wheel: middle, axis toward the driver, radius of the rim, tube; set: how far its column is pulled up and out, m.
 * slid: how far the seat is set lower and forward for the dummy, m, as testers do. raised: how far the headrest is pulled up, m, to the 750 mm above the hip that FMVSS 202a asks of new cars at least. belt: where the webbing comes from (ring), is latched (buckle) and ends (end). edge, sides: how far the drawn seat reaches to the side and above the line of its cushion, where the lap belt runs around it. console: how far its side is from the middle of the car, and the line [z, y] of its top; stack: where it goes on up to the dash beside the driver's shins: [how far to the side, top, from z, to z]. well: these models end at `wall`, m, where the real footwell goes on to the slope of the last floor line, and pedals stand in the way of the feet: what lies between `from` and there is drawn as far ahead as that slope (give.js). cut: what the lab leaves out to look in: from x outward, from z, to z, below y; board: where its camera on the passenger's side is. oneShell: the headrest is part of the seat's shell, without posts that bend. modern: pretensioner and load limiter, airbag, knee padding.
 */
export const CABINS = {
  coupe: {
    x: 0.362, slid: [0.04, 0], hip: [0.53, -0.145], lean: [24, 23], soles: 55, apart: 0.55, floor: 0.23,
    wheel: { at: [0.368, 0.82, 0.273], axis: [0, 0.32, -0.947], r: 0.14, tube: 0.0148, hub: 0.045, stroke: 0.08, gives: 5200 },
    seat: { wide: 0.24, pan: [[-0.27, 0.45], [0.18, 0.485]], back: [[-0.265, 0.45], [-0.42, 0.85], [-0.47, 1.0]], head: [[-0.515, 1.0], [-0.545, 1.14]] },
    fixed: [['oldDash', 0.36, [[0.42, 0.93], [0.43, 0.62]]], ['oldBolster', 0.30, [[0.43, 0.62], [0.52, 0.55]]], ['floor', 0.33, [[-0.25, 0.23], [0.47, 0.23]]], ['floor', 0.33, [[0.47, 0.23], [0.76, 0.48]]], ['roof', 0.3, [[0.1, 1.265], [-0.6, 1.285]]], ['glass', 0.5, [[0.75, 0.92], [0.13, 1.255]]]],
    door: { x: 0.655, top: 0.84, low: 0.35, z: [-0.55, 0.45] }, rail: { x: 0.56, y: 1.2, z: [-0.6, 0.1] }, pillar: { x: 0.64, z: -0.60, y: [0.7, 1.22] },
    console: { edge: 0.115, top: [[-0.40, 0.40], [0.45, 0.40]], stack: [0.145, 0.62, 0.45, 0.76] }, well: { from: 0.495, wall: 0.58 },
    edge: 0.25, sides: 0.05, cut: [0.52, -0.72, 0.74, 1.17], board: [-0.50, 1.12, 0.22], belt: { ring: [0.645, 1.13, -0.63], buckle: [0.115, 0.43, -0.17], end: [0.60, 0.31, -0.26] }, modern: false,
  },
  mustang: {
    x: 0.35, slid: [0.085, -0.015], raised: 0.125, hip: [0.57, -0.255], lean: [23, 20], soles: 25, floor: 0.27,
    wheel: { at: [0.3455, 0.781, 0.115], set: [0.06, 0.11], axis: [0, 0.321, -0.947], r: 0.16, tube: 0.016, hub: 0.03, stroke: 0.1, gives: 3000 },
    seat: { wide: 0.25, pan: [[-0.44, 0.50], [0.03, 0.545]], back: [[-0.425, 0.5], [-0.52, 0.97]], head: [[-0.525, 0.99], [-0.535, 1.13]] },
    fixed: [['dash', 0.36, [[0.36, 0.95], [0.27, 0.80], [0.28, 0.65]]], ['bolster', 0.30, [[0.29, 0.65], [0.42, 0.48]]], ['floor', 0.33, [[-0.42, 0.27], [0.50, 0.27]]], ['floor', 0.33, [[0.50, 0.27], [0.80, 0.52]]], ['roof', 0.3, [[0.05, 1.32], [-0.65, 1.345]]], ['glass', 0.55, [[0.73, 1.03], [0.10, 1.33]]]],
    trim: { z: [-0.63, 0.43], wall: [[0.35, 0.755], [0.42, 0.722], [0.56, 0.700], [0.80, 0.710], [0.90, 0.722], [0.955, 0.760], [0.975, 0.785]], arm: [0.70, 0.05, 0.062, -0.50, 0.24] },
    door: { x: 0.70, top: 0.93, low: 0.38, z: [-0.62, 0.42] }, rail: { x: 0.58, y: 1.28, z: [-0.65, 0.05] }, pillar: { x: 0.72, z: -0.66, y: [0.8, 1.3] },
    console: { edge: 0.14, top: [[-0.62, 0.59], [-0.28, 0.585], [-0.20, 0.53], [0.05, 0.54], [0.25, 0.57]], stack: [0.155, 0.66, 0.25, 0.48] }, well: { from: 0.30, wall: 0.44 },
    edge: 0.215, cut: [0.56, -0.80, 0.80, 1.27], board: [-0.52, 1.14, 0.18], belt: { ring: [0.70, 1.17, -0.66], buckle: [0.10, 0.48, -0.33], end: [0.62, 0.35, -0.42] }, modern: true,
  },
  ford_gt_2017: {
    x: 0.263, slid: [0.065, 0.05], hip: [0.31, -0.145], lean: [28, 30], soles: 35, floor: 0.12, built: true, oneShell: true,
    wheel: { at: [0.263, 0.639, 0.371], set: [0, 0.2], axis: [0, 0.343, -0.939], r: 0.163, tube: 0.0155, hub: 0.03, stroke: 0.09, gives: 3000 },
    seat: { wide: 0.215, pan: [[-0.27, 0.215], [0.20, 0.29]], back: [[-0.265, 0.215], [-0.47, 0.62], [-0.50, 0.76]], head: [[-0.505, 0.76], [-0.530, 0.98]] },
    fixed: [['dash', 0.36, [[0.62, 0.78], [0.55, 0.66], [0.56, 0.55]]], ['bolster', 0.28, [[0.56, 0.55], [0.68, 0.46]]], ['floor', 0.30, [[-0.35, 0.12], [0.70, 0.12]]], ['floor', 0.30, [[0.70, 0.12], [0.96, 0.42]]], ['roof', 0.28, [[0.35, 1.045], [-0.5, 1.055]]], ['glass', 0.5, [[1.05, 0.80], [0.40, 1.05]]], ['rearWall', 0.6, [[-0.505, 0.45], [-0.505, 0.84], [-0.555, 0.90], [-0.555, 1.02]]]],
    door: { x: 0.60, top: 0.75, low: 0.25, z: [-0.42, 0.75] }, rail: { x: 0.47, y: 0.99, z: [-0.42, 0.42] }, pillar: { x: 0.60, z: -0.50, y: [0.6, 0.98] },
    console: { edge: 0.118, top: [[-0.50, 0.31], [0.95, 0.31]] },
    edge: 0.265, sides: 0.10, cut: [0.44, -0.62, 0.95, 0.99], board: [-0.44, 0.88, 0.36], belt: { ring: [0.50, 0.86, -0.50], buckle: [0.03, 0.22, -0.17], end: [0.49, 0.17, -0.25] }, modern: true,
  },
  f150_raptor_r: {
    x: 0.43, slid: [0.04, 0.02], raised: 0.085, hip: [1.185, 0.32], lean: [21, 19], soles: 30, floor: 0.78,
    wheel: { at: [0.426, 1.422, 0.708], set: [0.06, 0.05], axis: [0, 0.352, -0.936], r: 0.174, tube: 0.0173, hub: 0.03, stroke: 0.1, gives: 3000 },
    seat: { wide: 0.26, pan: [[0.18, 1.115], [0.62, 1.165]], back: [[0.185, 1.11], [0.03, 1.62]], head: [[0.03, 1.64], [0.02, 1.78]] },
    fixed: [['dash', 0.40, [[1.02, 1.62], [0.93, 1.50], [0.92, 1.33]]], ['bolster', 0.32, [[0.92, 1.33], [1.03, 1.15]]], ['floor', 0.36, [[0.10, 0.78], [1.02, 0.78]]], ['floor', 0.36, [[1.02, 0.78], [1.30, 1.05]]], ['roof', 0.35, [[0.7, 1.96], [-0.1, 1.98]]], ['glass', 0.6, [[1.30, 1.52], [0.72, 1.94]]]],
    trim: { z: [0.0, 1.03], wall: [[0.83, 0.865], [0.90, 0.825], [1.02, 0.800], [1.20, 0.815], [1.27, 0.845], [1.315, 0.885], [1.335, 0.915]], arm: [1.13, 0.06, 0.066, 0.12, 0.80] },
    door: { x: 0.77, top: 1.33, low: 0.85, z: [0.0, 1.02] }, rail: { x: 0.66, y: 1.86, z: [0.0, 0.65] }, pillar: { x: 0.79, z: -0.04, y: [1.25, 1.88] },
    console: { edge: 0.17, top: [[0.0, 1.16], [0.35, 1.15], [0.44, 1.10], [0.80, 1.13]], stack: [0.165, 1.26, 0.80, 1.02] }, well: { from: 0.93, wall: 1.045 },
    edge: 0.22, cut: [0.66, -0.20, 1.20, 1.84], board: [-0.56, 1.74, 0.80], belt: { ring: [0.77, 1.76, -0.05], buckle: [0.18, 1.08, 0.28], end: [0.71, 0.91, 0.18] }, modern: true,
  },
};

/** Where the wheel stands once its column is set for the dummy. */
export const wheelAt = ({ at, axis, set = [0, 0] }) => [at[0], at[1] - axis[2] * set[0] + axis[1] * set[1], at[2] + axis[1] * set[0] + axis[2] * set[1]];

/** How far the headrest stands above and ahead of where the model has it, m: its posts run along the backrest. */
export const pulledUp = ({ seat: { back: [a, b] }, raised = 0 }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [raised * (b[1] - a[1]) / l, raised * (b[0] - a[0]) / l]; };
/** The seat's lines, the hip's place and the buckle (it hangs on the seat) once the seat is set for the dummy. */
export const seatAt = ({ seat, hip, belt, slid = [0, 0], raised = 0 }) => { const go = ([z, y]) => [z + slid[1], y - slid[0]]; return { wide: seat.wide, pan: seat.pan.map(go), back: seat.back.map(go), head: seat.head.map(([z, y]) => { const [up, on] = pulledUp({ seat, raised }); return go([z + on, y + up]); }), hip: [hip[0] - slid[0], hip[1] + slid[1]], buckle: [belt.buckle[0], belt.buckle[1] - slid[0], belt.buckle[2] + slid[1]] }; };

/** How the dummy sits there: what createFigure wants to know. */
export function seating(cab) {
  const D = Math.PI / 180, [hy, hz] = seatAt(cab).hip, { axis, r } = cab.wheel, at = wheelAt(cab.wheel), up = [0, -axis[2], axis[1]], [[z0, y0], [z1, y1]] = cab.fixed.filter(f => f[0] === 'floor').at(-1)[2], steep = cab.soles * D, cs = Math.cos(steep), sn = Math.sin(steep), slope = Math.atan2(y1 - y0, z1 - z0), hands = {}, feet = {}, soles = {}, knees = {}, elbows = {};
  for (const [s, k, q] of [['L', 1, 0], ['R', -1, 1]]) {
    const a = 0.18; void q; // hands a little below the middle of the rim, wrist behind and outside of it
    hands[s] = [at[0] + k * (r * Math.cos(a) + 0.03), at[1] - up[1] * r * Math.sin(a) + axis[1] * 0.06 - 0.02, at[2] - up[2] * r * Math.sin(a) + axis[2] * 0.075]; const heel = cab.floor + 0.04, toe = heel + 0.19 * sn - 0.01 * cs, z = z0 + (toe - y0) / Math.tan(slope) - 0.031 / Math.sin(slope) - 0.19 * cs - 0.01 * sn; // the heel's place
    const aside = k > 0 ? 0.13 : Math.min(0.13, cab.x - cab.console.edge - 0.055); feet[s] = [cab.x + aside * k, heel + 0.05 * cs + 0.025 * sn, z - 0.05 * sn + 0.025 * cs]; soles[s] = [0.10 * k * cs, sn, cs]; knees[s] = [(cab.apart || 0.25) * k, 1, 0.3]; elbows[s] = [0.75 * k, -1, -0.15];
  }
  return { hip: [cab.x, hy, hz], pelvis: cab.lean[0] * D, torso: cab.lean[1] * D, head: 0, hands, feet, soles, knees, elbows };
}
