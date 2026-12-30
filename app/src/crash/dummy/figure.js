// The crash test dummy: a Hybrid III 50th percentile male, the one NHTSA prescribes for frontal tests (49 CFR 572, Subpart E). Weights and sizes are its makers' (Humanetics), how it bends and gives way is fitted to the rule's lab checks (app/test/dummy-lab.js).
// Where a figure is not published it is worked out from size and weight or chosen, and docs/dummy.md says so. Sitting upright at rest, the middle between its hip joints is 0; x to the left, y up, z forward, metres.
import { LB } from './units.js';
import { back, matrixOf, rotate, times, turnOf, turned } from './solver.js';

const X = [1, 0, 0], quarter = Math.PI / 2;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => mul(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const box = (m, w, h, d) => [m / 12 * (h * h + d * d), m / 12 * (w * w + d * d), m / 12 * (w * w + h * h)], rod = (m, l, r) => { const a = m * (l * l / 12 + r * r / 4); return [a, m * r * r / 2, a]; };

/** Places on the upright dummy. */
export const AT = {
  seat: -0.0864, back: -0.137, waist: [0, 0.085, -0.055], ribs: [0, 0.185, -0.055], neck: [0, 0.505, -0.035], skull: [0, 0.635, -0.014], head: [0, 0.6858, 0], hip: [0.087, 0, 0], shoulder: [0.168, 0.427, -0.048],
  thigh: 0.389, shin: 0.407, upperarm: 0.272, forearm: 0.248, sternum: [0, 0.32, 0.096], heel: 0.086,
};
/** Weights in kg (the makers give them in pounds), and how hard each part is to turn, kg m². The head's figures are measured (Kaleps and Whitestone 1988), the others follow from size and weight. */
const RIB = 1.0; // what of the chest moves with the breastbone
export const PARTS = {
  pelvis: { mass: 44 * LB, inertia: box(44 * LB, 0.34, 0.2, 0.22) }, abdomen: { mass: 6.8 * LB, inertia: box(6.8 * LB, 0.28, 0.12, 0.18) },
  thorax: { mass: 37.9 * LB - RIB, inertia: box(37.9 * LB - RIB, 0.32, 0.33, 0.2) }, sternum: { mass: RIB, slides: true },
  neck1: { mass: 3.4 * LB / 3, inertia: rod(0.7, 0.05, 0.042) }, neck2: { mass: 3.4 * LB / 3, inertia: rod(0.7, 0.05, 0.042) }, neck3: { mass: 3.4 * LB / 3, inertia: rod(0.7, 0.05, 0.042) },
  head: { mass: 10 * LB, inertia: [0.0240, 0.0159, 0.0221] },
};
for (const s of ['L', 'R']) Object.assign(PARTS, {
  ['upperarm' + s]: { mass: 4.4 * LB, inertia: rod(4.4 * LB, 0.28, 0.045) }, ['forearm' + s]: { mass: 3.7 * LB, inertia: rod(3.7 * LB, 0.25, 0.038) }, ['hand' + s]: { mass: 1.3 * LB, inertia: rod(1.3 * LB, 0.17, 0.035) },
  ['thigh' + s]: { mass: 13.2 * LB, inertia: rod(13.2 * LB, 0.42, 0.075) }, ['shin' + s]: { mass: 9.4 * LB, inertia: rod(9.4 * LB, 0.4, 0.05) }, ['foot' + s]: { mass: 2.6 * LB, inertia: box(2.6 * LB, 0.09, 0.07, 0.26) },
});

/** What is fitted to the lab checks. Neck: N m per radian and per cubed radian of each of its four joints, bending forward (up) and back (down). Chest: N/m, from `deep` on harder, N s/m going in and coming out. skin: N/m. */
export const FIT = {
  neck: { up: [555, 260, 555], down: [331, 260, 555], more: [8, 0, 8], damp: 0.5, give: 0.63 }, nod: { up: [223, 180, 223], down: [74, 180, 223], more: [3.7, 0, 3.7], damp: 0.133, give: 0.44 },
  chest: { k: 77000, deep: 0.07, k2: 1e5, in: 400, out: 900, skin: 300000, end: 0.09 },
  head: 5.6e6, knee: 1.3e6,
};

/** Round places of the skin that meet the car: part, where in the part (its own axes, from its middle), radius, how hard (N/m), what it is. */
const LIMBS = [
  ['head', [0, 0.034, -0.012], 0.078, 'head', 'skull'], ['head', [0, 0.030, 0.026], 0.072, 'head', 'forehead'], ['head', [0, -0.030, 0.043], 0.055, 'head', 'face'], ['head', [0, -0.074, 0.044], 0.036, 'head', 'chin'],
  ['thorax', [0.095, 0.085, -0.030], 0.068, 2e5, 'back'], ['thorax', [-0.095, 0.085, -0.030], 0.068, 2e5, 'back'], ['thorax', [0.095, -0.075, -0.030], 0.066, 2e5, 'back'], ['thorax', [-0.095, -0.075, -0.030], 0.066, 2e5, 'back'],
  ['thorax', [0, 0.005, 0.054], 0.072, 'chest', 'chest'], ['thorax', [0.08, -0.07, 0.044], 0.075, 'chest', 'chest'], ['thorax', [-0.08, -0.07, 0.044], 0.075, 'chest', 'chest'], ['thorax', [0.07, 0.075, 0.034], 0.075, 'chest', 'chest'], ['thorax', [-0.07, 0.075, 0.034], 0.075, 'chest', 'chest'],
  ['pelvis', [0.075, -0.035, -0.005], 0.0814, 6e5, 'seat'], ['pelvis', [-0.075, -0.035, -0.005], 0.0814, 6e5, 'seat'], ['pelvis', [0.08, 0.01, -0.02], 0.077, 2e5, 'back'], ['pelvis', [-0.08, 0.01, -0.02], 0.077, 2e5, 'back'], ['pelvis', [0.095, -0.02, 0.03], 0.087, 2e5, 'hip'], ['pelvis', [-0.095, -0.02, 0.03], 0.087, 2e5, 'hip'],
  ['abdomen', [0, 0, 0.03], 0.09, 6e4, 'belly'],
];
for (const [s, k] of [['L', 1], ['R', -1]]) LIMBS.push(
  ['upperarm' + s, [0.004 * k, 0.13, 0], 0.056, 1.5e5, 'shoulder'], ['upperarm' + s, [0, 0, 0], 0.046, 1.5e5, 'arm'], ['upperarm' + s, [0, -0.135, 0], 0.044, 3e5, 'elbow'], ['forearm' + s, [0, 0.02, 0], 0.042, 1.5e5, 'arm'], ['forearm' + s, [0, -0.1, 0], 0.033, 1.5e5, 'arm'], ['hand' + s, [0, -0.02, 0], 0.036, 1e5, 'hand'], ['hand' + s, [0, -0.085, 0], 0.022, 6e4, 'fingers'],
  ['thigh' + s, [0, 0.1, 0], 0.086, 1.5e5, 'thigh'], ['thigh' + s, [0, 0, 0], 0.08, 1.5e5, 'thigh'], ['thigh' + s, [0, -0.1, 0], 0.07, 1.5e5, 'thigh'], ['thigh' + s, [0, -0.205, 0.002], 0.058, 'knee', 'knee'],
  ['shin' + s, [0, 0.12, 0], 0.055, 3e5, 'shin'], ['shin' + s, [0, -0.02, 0], 0.05, 3e5, 'shin'], ['shin' + s, [0, -0.15, 0], 0.042, 3e5, 'shin'], ['foot' + s, [0, -0.020, -0.075], 0.038, 4e5, 'heel'], ['foot' + s, [0, -0.028, 0.02], 0.030, 3e5, 'sole'], ['foot' + s, [0.012 * k, -0.030, 0.115], 0.028, 2e5, 'toes'], ['foot' + s, [-0.02 * k, -0.030, 0.115], 0.028, 2e5, 'toes']);

/** Two bones from a to c with lengths l1, l2; the joint between them toward `side`. */
function knee(a, c, l1, l2, side) {
  const d = sub(c, a), far = Math.min(len(d), (l1 + l2) * 0.999), u = unit(d), q = (far * far + l1 * l1 - l2 * l2) / (2 * far), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)), s = unit(sub(side, mul(u, dot(side, u))));
  return { mid: add(add(a, mul(u, q)), mul(s, h)), end: add(a, mul(u, far)) };
}
/** The turn of a limb whose y axis runs up it and whose hinge is x. fold: 1 if the next part folds to the back (knee), -1 to the front (elbow). */
function limb(up, next, fold, spare) { let x = mul(cross(up, next), fold); if (len(x) < 1e-3) x = spare; x = unit(sub(x, mul(up, dot(x, up)))); return turnOf(x, up, cross(x, up)); }

/** Puts a dummy together. seat: { hip: place of the hip, pelvis, torso, head: how far each leans back (radians), hands, feet: { L, R }: where wrists and ankles are }; without it the dummy sits upright on nothing. only: just these parts, held by `base`. */
export function createFigure(solver, { only, upsideDown, arms = 'down', seat = {} } = {}) {
  const has = n => PARTS[n].inertia && (!only || only.includes(n)), of = {}, list = [], where = {}, turn = {}, hip = seat.hip || [0, 0, 0];
  // ---- the pose: each part's turn, and the places of the joints
  const lean = { pelvis: seat.pelvis || 0, thorax: seat.torso || 0, head: seat.head || 0 }; lean.abdomen = (lean.pelvis + lean.thorax) / 2; for (const k of [1, 2, 3]) lean['neck' + k] = lean.thorax + (lean.head - lean.thorax) * k / 4;
  for (const n in lean) turn[n] = turned(X, -lean[n]);
  const J = { hip }, go = (from, part, a, b) => add(J[from], rotate(turn[part], sub(b, a)));
  J.waist = go('hip', 'pelvis', [0, 0, 0], AT.waist); J.ribs = go('waist', 'abdomen', AT.waist, AT.ribs); J.neck = go('ribs', 'thorax', AT.ribs, AT.neck);
  const link = k => add(AT.neck, mul(sub(AT.skull, AT.neck), k / 3)); J.n1 = go('neck', 'neck1', link(0), link(1)); J.n2 = go('n1', 'neck2', link(1), link(2)); J.skull = go('n2', 'neck3', link(2), link(3));
  const MID = { pelvis: [0, 0.03, -0.04], abdomen: [0, 0.135, -0.03], thorax: [0, 0.315, -0.03], head: AT.head, neck1: link(0.5), neck2: link(1.5), neck3: link(2.5) }, from = { pelvis: ['hip', [0, 0, 0]], abdomen: ['waist', AT.waist], thorax: ['ribs', AT.ribs], neck1: ['neck', link(0)], neck2: ['n1', link(1)], neck3: ['n2', link(2)], head: ['skull', AT.skull] };
  for (const n in from) where[n] = go(from[n][0], n, from[n][1], MID[n]);
  for (const [s, k] of [['L', 1], ['R', -1]]) {
    const side = p => [p[0] * k, p[1], p[2]], H = J['hip' + s] = go('hip', 'pelvis', [0, 0, 0], side(AT.hip)), S = J['shoulder' + s] = go('ribs', 'thorax', AT.ribs, side(AT.shoulder)), out = [k, 0, 0];
    const ankle = seat.feet?.[s] || add(H, [0.018 * k, -AT.shin, AT.thigh]), leg = knee(H, ankle, AT.thigh, AT.shin, seat.knees?.[s] || [0.02 * k, 1, 0.35]); J['knee' + s] = leg.mid; J['ankle' + s] = leg.end;
    const wrist = seat.hands?.[s] || (arms === 'forward' ? add(S, [0.05 * k, 0.02, AT.upperarm + AT.forearm - 0.005]) : add(S, [0.03 * k, -AT.upperarm - AT.forearm + 0.004, 0.02])), arm = knee(S, wrist, AT.upperarm, AT.forearm, seat.elbows?.[s] || [0.6 * k, -1, -0.2]); J['elbow' + s] = arm.mid; J['wrist' + s] = arm.end;
    const bone = (n, a, b, next, fold, share) => { const up = unit(sub(a, b)); turn[n + s] = limb(up, next, fold, [1, 0, 0]); where[n + s] = add(a, mul(sub(b, a), share)); };
    bone('thigh', H, leg.mid, unit(sub(leg.mid, leg.end)), 1, 0.47); bone('shin', leg.mid, leg.end, unit(sub(H, leg.mid)), -1, 0.45); bone('upperarm', S, arm.mid, unit(sub(arm.mid, arm.end)), -1, 0.5); bone('forearm', arm.mid, arm.end, unit(sub(S, arm.mid)), 1, 0.46);
    turn['hand' + s] = turn['forearm' + s]; where['hand' + s] = sub(arm.end, mul(unit(sub(arm.mid, arm.end)), 0.065));
    const toes = seat.soles?.[s]; { const z = toes ? unit(toes) : [0.12 * k, 0, 0.99], x = unit(cross([0, 1, 0], z)); turn['foot' + s] = turnOf(x, cross(z, x), unit(z)); } where['foot' + s] = add(leg.end, rotate(turn['foot' + s], [0, -0.03, 0.05])); void out;
  }
  if (upsideDown) { const o = J.neck, q = [0, 0, 1, 0]; for (const n in where) { where[n] = add(o, rotate(q, sub(where[n], o))); turn[n] = times(q, turn[n]); } for (const n in J) if (n !== 'neck') J[n] = add(o, rotate(q, sub(J[n], o))); }
  for (const n in PARTS) if (has(n)) { of[n] = solver.body({ name: n, mass: PARTS[n].mass, inertia: PARTS[n].inertia, at: where[n], q: turn[n] }); list.push(of[n]); }
  // ---- the joints
  const base = only && !of.thorax && of.neck1 !== undefined ? solver.body({ name: 'base', mass: 0, inertia: [1, 1, 1], at: J.neck, q: upsideDown ? [0, 0, 1, 0] : [0, 0, 0, 1] }) : undefined, joints = {};
  const join = (name, a, b, at, bend, k = 3e6, rest) => { a = a === 'base' ? base : of[a]; b = of[b]; if (a !== undefined && b !== undefined) joints[name] = solver.join({ name, a, b, at, k, bend, rest }); };
  const { neck, nod } = FIT;
  join('neck', base === undefined ? 'thorax' : 'base', 'neck1', J.neck, neck); join('n1', 'neck1', 'neck2', J.n1, neck); join('n2', 'neck2', 'neck3', J.n2, neck); join('skull', 'neck3', 'head', J.skull, nod);
  const back2 = { up: [1400, 900, 1400], more: 900, damp: 16, give: 0.4 }; join('waist', 'pelvis', 'abdomen', J.waist, back2); join('ribs', 'abdomen', 'thorax', J.ribs, back2);
  for (const [s, k] of [['L', 1], ['R', -1]]) {
    // how a limb stands to the next one is counted from a place in the middle of what the joint can do; each is set to just hold its own weight held out straight (1 g), as the rule asks
    join('hip' + s, 'pelvis', 'thigh' + s, J['hip' + s], { up: 25, down: [120, 25, 25], more: [170, 0, 0], damp: 1, rub: 38, least: [-0.72, -0.6, -0.5], most: [0.8, 0.6, 0.5], stop: 900 }, 4e6, turned(X, -quarter));
    join('knee' + s, 'thigh' + s, 'shin' + s, J['knee' + s], { up: [0, 900, 900], damp: [0.4, 6, 6], rub: 13, least: [-1.25, -9, -9], most: [1.05, 9, 9], stop: 400 }, 4e6, turned(X, 1.3));
    join('ankle' + s, 'shin' + s, 'foot' + s, J['ankle' + s], { up: [0, 12, 40], damp: 0.3, rub: 4, least: [-0.45, -0.4, -0.35], most: [0.75, 0.4, 0.35], stop: 250 }, 3e6, [0, 0, 0, 1]);
    join('shoulder' + s, 'thorax', 'upperarm' + s, J['shoulder' + s], { damp: 0.5, rub: 12, least: -1.9, most: 1.9, stop: 200 }, 2e6, times(turned([0, 0, 1], 0.25 * k), turned(X, -0.9)));
    join('elbow' + s, 'upperarm' + s, 'forearm' + s, J['elbow' + s], { up: [0, 160, 160], damp: [0.2, 1.5, 1.5], rub: 4.5, least: [-1.15, -9, -9], most: [1.2, 9, 9], stop: 200 }, 2e6, turned(X, -1.22));
    join('wrist' + s, 'forearm' + s, 'hand' + s, J['wrist' + s], { up: 4, damp: 0.08, rub: 1.2, least: -0.9, most: 0.9, stop: 40 }, 1e6, [0, 0, 0, 1]);
  }
  // ---- the chest: the breastbone slides on springs that stand for the six steel ribs and the damping material on them
  const chest = { d: 0, v: 0, push: 0, rib: 0 }, C = FIT.chest, th = of.thorax, local = sub(AT.sternum, MID.thorax);
  const ribs = () => { const { d, v } = chest; return C.k * d + (d > C.deep ? C.k2 * (d - C.deep) : 0) + (d > C.end ? 4e5 * (d - C.end) : 0) + (d < 0 ? 2e5 * d : 0) + (v > 0 ? C.in : C.out) * v; };
  const balls = LIMBS.filter(l => of[l[0]] !== undefined).map(([part, p, r, k, what]) => ({ body: of[part], part, p, r, what, k: typeof k === 'string' ? (k === 'chest' ? C.skin : FIT[k]) : k, front: k === 'chest', at: [0, 0, 0], v: [0, 0, 0] }));
  const { P, R, A, F, T } = solver, tmp = [0, 0, 0];
  const begin = solver.begin, end = solver.end;
  if (th !== undefined) {
    solver.begin = () => { chest.push = 0; begin(); };
    solver.end = () => {
      const o = th * 9, nx = -R[o + 2], ny = -R[o + 5], nz = -R[o + 8], F1 = chest.rib = ribs(), p = solver.out(th, [local[0], local[1], local[2] - chest.d]); solver.push(th, p[0], p[1], p[2], F1 * nx, F1 * ny, F1 * nz); end();
      chest.v += ((chest.push - F1) / RIB - (A[th * 3] * nx + A[th * 3 + 1] * ny + A[th * 3 + 2] * nz)) * solver.dt; chest.d += chest.v * solver.dt;
    };
  }
  const self = {
    of, list, base, joints, balls, chest, where, turn, J,
    /** Where a round place of the skin is, and how fast. */
    spot(b) { const [x, y, z] = b.p, o = b.body * 9, i = b.body * 3, w = b.front ? z - chest.d : z, a = b.at; a[0] = P[i] + R[o] * x + R[o + 1] * y + R[o + 2] * w; a[1] = P[i + 1] + R[o + 3] * x + R[o + 4] * y + R[o + 5] * w; a[2] = P[i + 2] + R[o + 6] * x + R[o + 7] * y + R[o + 8] * w; solver.speed(b.body, a[0], a[1], a[2], b.v); if (b.front) { b.v[0] -= R[o + 2] * chest.v; b.v[1] -= R[o + 5] * chest.v; b.v[2] -= R[o + 8] * chest.v; } return b; },
    /** A force on the skin at a place of the world. front: how much of it the breastbone takes (0 to 1). */
    load(body, x, y, z, fx, fy, fz, front = 0) {
      if (body === th && front > 0) { const o = th * 9, nx = -R[o + 2], ny = -R[o + 5], nz = -R[o + 8], in1 = (fx * nx + fy * ny + fz * nz) * front; if (in1 > 0) { chest.push += in1; fx -= in1 * nx; fy -= in1 * ny; fz -= in1 * nz; } }
      solver.push(body, x, y, z, fx, fy, fz);
    },
    lowest() { solver.ready(); return Math.min(...balls.map(b => self.spot(b).at[1] - b.r)); },
    /** A rigid steel plate; call what it returns between begin and end. */
    plate({ at, n, damp = 0.12 }) { return () => { for (const b of balls) { self.spot(b); const d = b.r - (b.at[0] - at[0]) * n[0] - (b.at[1] - at[1]) * n[1] - (b.at[2] - at[2]) * n[2]; if (d <= 0) continue; const v = -(b.v[0] * n[0] + b.v[1] * n[1] + b.v[2] * n[2]), N = Math.max(0, b.k * d * (1 + damp * v)); self.load(b.body, b.at[0] - n[0] * b.r, b.at[1] - n[1] * b.r, b.at[2] - n[2] * b.r, n[0] * N, n[1] * N, n[2] * N, b.front ? 1 : 0); } }; },
    /** The front of the chest, or of a knee. */
    sternum: () => solver.out(th, local), kneecap: s => { solver.ready(); const b = self.spot(balls.find(q => q.part === 'thigh' + s && q.what === 'knee')); return [b.at[0], b.at[1], b.at[2] + b.r]; },
    /** A flat probe that flies at the dummy along -z and first touches it at a place. Returns what to call between begin and end; that gives the force. */
    probe(body, { r, at }) {
      const mine = balls.map(b => self.spot(b)).filter(b => Math.hypot(b.at[0] - at[0], b.at[1] - at[1]) < r + b.r && Math.abs(b.at[2] + b.r - at[2]) < 0.03), one = at[2] === self.sternum?.call && 0; void one; P.set([at[0], at[1], at[2] + 0.1], body * 3); const main = mine.sort((a, b) => Math.hypot(a.at[0] - at[0], a.at[1] - at[1]) - Math.hypot(b.at[0] - at[0], b.at[1] - at[1]))[0], gap = at[2] - main.at[2] - main.r;
      return () => { self.spot(main); const d = main.at[2] + main.r + gap - (P[body * 3 + 2] - 0.1), v = main.v[2] - solver.V[body * 3 + 2], N = d > 0 ? Math.max(0, main.k * d * (1 + 0.1 * v)) : 0; if (N) { self.load(main.body, main.at[0], at[1], main.at[2] + main.r, 0, 0, -N, main.front ? 1 : 0); solver.push(body, P[body * 3], P[body * 3 + 1], P[body * 3 + 2], 0, 0, N); } return N; };
    },
    /** What the load cells read: neck (N, N m; tension and bending forward count up), chest (m). */
    cells() {
      const s = joints.skull, out = { chest: chest.d };
      if (s) { const o = s.b * 9, f = s.force, m = s.moment, ra = s.a * 9, mw = [0, 3, 6].map(q => R[ra + q] * m[0] + R[ra + q + 1] * m[1] + R[ra + q + 2] * m[2]); out.neck = { Fx: -(R[o + 2] * f[0] + R[o + 5] * f[1] + R[o + 8] * f[2]), Fy: -(R[o] * f[0] + R[o + 3] * f[1] + R[o + 6] * f[2]), Fz: -(R[o + 1] * f[0] + R[o + 4] * f[1] + R[o + 7] * f[2]), My: -(R[o] * mw[0] + R[o + 3] * mw[1] + R[o + 6] * mw[2]), Mx: -(R[o + 2] * mw[0] + R[o + 5] * mw[1] + R[o + 8] * mw[2]) }; }
      return out;
    },
    /** How far the head nods forward against what holds the neck, radians. */
    nod() { const a = base ?? th, q = times(back([...solver.Q.subarray(a * 4, a * 4 + 4)]), [...solver.Q.subarray(of.head * 4, of.head * 4 + 4)]); let t = 2 * Math.atan2(q[0], q[3]); if (t > Math.PI) t -= 2 * Math.PI; else if (t < -Math.PI) t += 2 * Math.PI; return t; },
    /** What the hip joint answers when the thigh is lifted by an angle from sitting, N m, the 1 g friction left out as the rule does. */
    hipMoment(a) { const j = joints.hipL; return j.down[0] * a + j.more[0] * a ** 3 + (a > -j.least[0] ? j.stop * (a + j.least[0]) : 0); },
    /** Sizes as the makers take them, metres. */
    sizes() { const y = n => solver.out(of[n], [0, 0, 0])[1]; void y; return { sitting: AT.head[1] + 0.112 - AT.seat, shoulder: AT.shoulder[1] - AT.seat, buttockKnee: AT.thigh + 0.066 - AT.back, kneeFloor: AT.shin + AT.heel, chestDeep: AT.sternum[2] + 0.128, hipWide: 2 * (0.095 + 0.087), foot: 0.26 }; },
  };
  void T; void F; void tmp; void matrixOf; return self;
}
