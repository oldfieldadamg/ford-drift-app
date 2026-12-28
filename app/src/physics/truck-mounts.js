// Where accessories are bolted onto each truck, measured on the game's models: what makes one shape fit all of them. The shapes are in render/accessories/, what they do to the driving in accessories.js.
// Millimetres from the model's own origin: x forwards, y up from the ground, z to the right. How to measure another truck: docs/accessories.md.

/**
 * axles: [front, back]. width: of the body without mirrors.
 * front: line: the lower edge of the painted nose from above, [[z, x], ...] from the middle outwards. top: height of that edge. tip: [z, x] where the bumper ends, in front of the wheel arch. low: lowest edge of the truck's own bumper. grille: how high the top of the grille is. rails: z of the frame.
 *   hoop: with a tube around the grille, as ARB builds them; without it the bumper is a flat one of folded plate, as they are made for the Raptor. bay: half the width of the flat middle, behind which the winch sits. guard: [x, y] where the truck's own plate under the nose begins.
 * back: the same line at the back. drop: how far the middle is cut down, for a spare wheel. spare: that wheel: [its rearmost x, half its width, its lowest and highest edge], for what is towed close behind it. hitch: height of the tow hitch.
 * sill: where the body ends between the wheels: from, to: x. y: its lower edge. z: its side. frame: [z, y] of the frame, where sliders are welded on.
 * belly: the lowest line under engine, gearbox and transfer case, [[x, y], ...] from the front, for a plate half as wide as `wide`.
 * roof: line: [[x, y], ...] from the back. half: half its flat width. screen: [x, y] of the edge above the windscreen.
 * intake: from the wing to the roof: wing: [x, y, z] where the duct leaves the wing, foot: [x, y, z] at the foot of the windscreen, head: [x, y, z] beside the roof.
 * carrier: what a rack stands on. on: roof or bed. from, to: x. y: of its feet. half: half the tray's width. high: from the feet to the tray.
 */
export const MOUNTS = {
  ford_bronco_4dr_2022: {
    axles: [1610, -1331], width: 1930,
    front: { line: [[0, 2320], [200, 2317], [400, 2307], [600, 2268], [700, 2231], [800, 2198], [850, 2134]], top: 800, tip: [925, 2030], low: 527, grille: 1175, rails: 420, hoop: true, bay: 500, guard: [2221, 513] },
    back: { line: [[0, -2098], [400, -2090], [600, -2018], [700, -1989], [800, -1936], [850, -1830]], top: 796, tip: [930, -1850], low: 540, drop: 120, spare: [-2365, 430, 620, 1580], hitch: 545, rails: 480 },
    sill: { from: -790, to: 1040, y: 508, z: 850, frame: [560, 470] },
    belly: { line: [[2200, 500], [1960, 372], [1250, 366], [650, 372], [-50, 430]], wide: 760 },
    roof: { line: [[-1900, 1900], [-1300, 1928], [-500, 1912], [300, 1903], [600, 1870]], half: 600, screen: [575, 1880] },
    intake: { wing: [1640, 1215, 858], foot: [1010, 1345, 868], head: [560, 1885, 745] },
    carrier: { on: 'roof', from: -1905, to: 673, y: 1905, half: 683, high: 80 },
  },
  f150_raptor_r: {
    axles: [2133, -1788], width: 2200,
    front: { line: [[0, 3088], [200, 3084], [400, 3073], [600, 3047], [700, 2999], [800, 2935], [900, 2867], [1000, 2775]], top: 905, tip: [1125, 2640], low: 590, grille: 1375, rails: 460, hoop: false, bay: 600, guard: [3090, 590] },
    back: { line: [[0, -3006], [600, -3003], [900, -2993], [1000, -2961]], top: 855, tip: [1085, -2880], low: 590, drop: 0, hitch: 600, rails: 480 },
    sill: { from: -930, to: 1430, y: 515, z: 1015, frame: [660, 480] },
    belly: { line: [[2620, 440], [2150, 410], [1500, 412], [900, 398], [-650, 392]], wide: 860 },
    roof: { line: [[-1050, 2110], [-700, 2151], [100, 2150], [400, 2140], [800, 2112]], half: 640, screen: [830, 2100] },
    intake: { wing: [1960, 1330, 1040], foot: [1290, 1490, 985], head: [800, 2095, 815] },
    carrier: { on: 'bed', from: -2850, to: -1492, y: 1545, half: 788, high: 330 },
  },
};

/** Height or place along a measured line [[a, b], ...], a in either order. */
export function along(line, at) {
  const list = line[0][0] < line.at(-1)[0] ? line : line.slice().reverse();
  if (at <= list[0][0]) return list[0][1];
  for (let k = 1; k < list.length; k++) if (at <= list[k][0]) { const [a, b] = [list[k - 1], list[k]]; return a[1] + (b[1] - a[1]) * (at - a[0]) / (b[0] - a[0]); }
  return list.at(-1)[1];
}

/**
 * The outline of the front bumper for these mounts: what the shape is built from, and what touches rocks first. Its lower edge climbs from the middle to the ends, out of the way of the wheels, as on the real ones.
 * Returns { face: x of its flat middle, bay, top, low: its lower edge in the middle, chin: x where that edge is, ends: the lower edge at the ends, hawse: height of the rope's opening, at(z): x of its front }.
 */
export function frontBumper({ front }) {
  const face = front.line[0][1] + 95, top = front.top + (front.hoop ? 70 : 0), low = front.top - (front.hoop ? 265 : 280); // 95: a ZEON winch is 178 mm deep without its cover: it stands half in front of the nose, as in ARB's bumper
  const knee = front.tip[0] - 145, bend = along(front.line, knee) + 80, end = front.tip[1] + 30; // two flat plates on each side, like the folded steel of the real one
  return { face, bay: front.bay, top, low, chin: face - 60, ends: front.top - (front.hoop ? 150 : 175), hawse: front.top - (front.hoop ? 160 : 190), knee, at: z => along([[front.bay, face], [knee, bend], [front.tip[0], end]], Math.abs(z)) };
}
/** The same for the back. sunk(z): how far its upper edge lies lower there, under the spare wheel. */
export function backBumper({ back }) {
  const face = back.line[0][1] - 85, knee = back.tip[0] - 130, bend = along(back.line, knee) - 70, end = back.tip[1] - 20;
  return { face, top: back.top, low: back.top - 205, chin: face + 50, ends: back.top - 135, knee, sunk: z => along([[460, back.drop], [530, 0]], Math.abs(z)), at: z => along([[back.rails + 90, face], [knee, bend], [back.tip[0], end]], Math.abs(z)) };
}
/** Sliders: a tube along the sill and one further out that takes the rock. y, z: of the main tube, out: z of the outer one, r: of the tubes. 2 inch and 1 3/4 inch, as LOD's for the Bronco. */
export const sliders = ({ sill }) => ({ y: sill.y - 45, z: sill.z - 15, out: sill.z + 95, r: 25.4, thin: 22.2 });
