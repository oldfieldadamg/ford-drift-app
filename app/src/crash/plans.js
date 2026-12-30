// What differs from car to car in the crash model: sizes, weights, where the engine is, how strong the body is. Sources and what is estimated: docs/crash.md, "The other cars".
// mould: landmarks as [at home, on this car] in metres (mould.js): z bumpers, axles, windshield, pillars; y floor, belt, roof; x how much broader, by height at home.
// strong: every force of the body against the coupe's, fitted so that the wall test crushes as much as the real car's or, without one, as cars of its class. frame, skin: the same for the weight of the frame and of the panels.

/** Points of the engine and gearbox: [x, z, y, kg], in pairs left and right, on the car itself. The first four pairs are the block. */
const COUPE = [[0.17, 1.51, 0.24, 15], [0.17, 1.51, 0.66, 15], [0.17, 0.97, 0.24, 17], [0.17, 0.97, 0.68, 17], [0.06, 0.32, 0.30, 12], [0.06, 0.32, 0.43, 10]];
const PEOPLE = 156; // two dummies of 78 kg in front, as in NHTSA's tests

export const PLANS = {
  coupe: { name: 'AE86 BEAMS coupe', curb: 985, people: PEOPLE, strong: 1, frame: 1, skin: 1, front: 2.06, back: -2.15, half: 0.822, hip: -0.12, engine: COUPE, wheels: { front: { r: 0.2935, half: 0.095, at: [0.56, 0.76], kg: 14 }, back: { r: 0.2935, half: 0.095, at: [0.56, 0.76], kg: 18 } }, tyre: { k: 190e3, c: 1400 }, load: [3000, 2550], spring: [27e3, 24e3], damp: 2600 },
  mustang: { name: 'Mustang Dark Horse', curb: 1934, people: PEOPLE, strong: 2.05, elastic: 0.03, flat: 0.003, frame: 1.6, skin: 1.45, front: 2.37, back: -2.49, half: 0.955, hip: -0.12, real: { wall: 'A 2015 Mustang ended 23 in shorter', pole: 'A 2015 Mustang: 14 in left' },
    mould: { z: [[-2.15, -2.45], [-1.98, -2.27], [-1.5, -1.80], [-1.2, -1.359], [-0.98, -1.05], [-0.6, -0.70], [0.09, 0.05], [0.72, 0.68], [1.194, 1.359], [1.83, 2.06], [2.06, 2.36]], y: [[0.25, 0.23], [0.42, 0.45], [0.85, 0.96], [1.3, 1.34]], x: [[0.25, 1.16], [0.85, 1.14], [1.3, 1.08]], belt: 0.96 },
    engine: [[0.24, 1.62, 0.28, 34], [0.24, 1.62, 0.76, 36], [0.24, 1.02, 0.28, 36], [0.24, 1.02, 0.78, 36], [0.08, 0.20, 0.28, 24], [0.08, 0.20, 0.44, 20]], wheels: { front: { r: 0.342, half: 0.145, at: [0.70, 0.90], kg: 28 }, back: { r: 0.35, half: 0.15, at: [0.72, 0.92], kg: 32 } }, tyre: { k: 300e3, c: 2400 }, load: [5700, 4600], spring: [45e3, 45e3], damp: 5000 },
  ford_gt_2017: { name: 'Ford GT', curb: 1560, people: PEOPLE, strong: 2.6, elastic: 0.03, flat: 0.003, frame: 1.4, skin: 0.95, front: 2.41, back: -2.35, half: 1.0, hip: 0.12, behind: true,
    mould: { z: [[-2.15, -2.32], [-1.98, -2.15], [-1.5, -1.75], [-1.2, -1.355], [-0.98, -1.0], [-0.6, -0.42], [0.09, 0.45], [0.72, 0.95], [1.194, 1.355], [1.83, 2.1], [2.06, 2.4]], y: [[0.25, 0.17], [0.42, 0.35], [0.85, 0.78], [1.3, 1.03]], x: [[0.25, 1.22], [0.85, 1.18], [1.3, 1.0]], belt: 0.78 },
    moved: { cowl: [0, 0.75, 1.2], tank: [-0.1, 0.35, -0.6], bench: [0, 0.55, -0.5] },
    engine: [[0.22, -1.15, 0.22, 28], [0.22, -1.15, 0.70, 30], [0.22, -0.66, 0.22, 28], [0.22, -0.66, 0.72, 30], [0.12, -1.85, 0.24, 24], [0.12, -1.85, 0.46, 24]], wheels: { front: { r: 0.342, half: 0.125, at: [0.745, 0.945], kg: 27 }, back: { r: 0.353, half: 0.165, at: [0.73, 0.93], kg: 31 } }, tyre: { k: 280e3, c: 2200 }, load: [3600, 4800], spring: [45e3, 60e3], damp: 5000,
    panes: { 'Rear Window Glass': ['trunk.00', 'trunk.10', 'trunk.20', 'trunk.30', 'trunk.01', 'trunk.31'] } },
  f150_raptor_r: { name: 'F-150 Raptor R', curb: 2700, people: PEOPLE, strong: 2.5, flat: 0.003, frame: 2.2, skin: 2, front: 2.79, back: -3.12, half: 1.08, hip: 0.45, gate: true, eye: [0.02, 1.16, -0.3], real: { wall: 'A 2015 F-150 ended 25 in shorter', pole: 'A 2015 F-150: 12 in left' },
    mould: { z: [[-2.15, -3.0], [-1.98, -2.82], [-1.2, -1.8465], [-0.98, -1.02], [-0.6, -0.03], [0.09, 0.72], [0.72, 1.25], [0.74, 1.36], [1.194, 1.8465], [1.83, 2.52], [2.06, 2.78]], y: [[0.25, 0.58], [0.42, 0.68], [0.85, 1.32], [1.3, 1.97]], x: [[0.25, 1.25], [0.85, 1.22], [1.3, 1.24]], belt: 1.33 },
    moved: { back: [0, 1.62, -1.1], shelf: [0, 0.95, -2.2], bench: [0, 0.85, -0.7] },
    engine: [[0.26, 2.05, 0.62, 36], [0.26, 2.05, 1.14, 36], [0.26, 1.45, 0.62, 36], [0.26, 1.45, 1.18, 36], [0.10, 0.45, 0.58, 30], [0.10, 0.45, 0.80, 30]], wheels: { front: { r: 0.435, half: 0.155, at: [0.84, 1.04], kg: 48 }, back: { r: 0.435, half: 0.155, at: [0.84, 1.04], kg: 62 } }, tyre: { k: 330e3, c: 3000, most: 18e4 }, load: [7600, 5900], spring: [60e3, 55e3], damp: 7000,
    panes: { 'Rear Window Glass': ['roofCL', 'roofCR', 'quarterL', 'quarterR', 'top3'], 'RL Quarter Window Glass': ['roofBL', 'roofCL', 'pillarBL', 'quarterL'], 'RR Quarter Window Glass': ['roofBR', 'roofCR', 'pillarBR', 'quarterR'] } },
};
