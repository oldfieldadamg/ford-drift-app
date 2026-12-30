// A car as a soft body: its frame, engine, wheels and panels as points and beams. Written for the AE86 coupe; mould.js stretches it onto the others, plans.js has what differs. Strengths are fitted to real crash tests (docs/crash.md), not measured on these cars.
import { GLASS, LACQUER, TRIM } from './car-file.js';
import { createMould } from './mould.js';
import { PLANS } from './plans.js';
import { createSoft } from './soft.js';

/** How fast shaking dies out: rate a second, and at most, m/s2. Ours: sheet that is folded, glued and rubs. */
const CALM = { frame: [60, 30], panel: [200, 300], hinge: [40, 20] };
/** Forces around the engine, N a beam: rubber mounts, those of the gearbox, the crushed stack of radiator and fan in front of it, the firewall behind it. */
const HOLD = { mount: 4e3, box: 4e3, stack: 200e3, wall: 100e3 };
const pick = (list, d) => list.findIndex(v => d < v);

/** plan: of plans.js. Every place in this file is one of the coupe ("home"), also in the lists of points it returns as home; only the points themselves stand on the real car. */
export function buildCar(car, { seed = 1, plan = PLANS.coupe } = {}) {
  const soft = createSoft({ elastic: plan.elastic }), group = [], zone = [], home = [], mould = createMould(car, plan), F = plan.strong, M = plan.modern || {}; // of each point
  let r = seed * 7919 % 2147483647; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647, vary = part => 1 + part * (rnd() * 2 - 1);
  /** x, y, z: at home. at: on the car, if that is known already. */
  const add = (g, name, x, y, z, m, kind = 'sheet', at) => { group.push(g); zone.push(kind); home.push([x, y, z]); const own = plan.moved?.[name.replace(/[LR]$/, '')]; at ??= own ? [own[0] * (/R$/.test(name) ? -1 : 1), own[1], own[2]] : mould.to(g, [x, y, z]); return soft.point(name, ...at, g === 'shell' ? m * plan.frame : m); };
  const both = (g, name, x, y, z, m, kind, at) => [add(g, name + 'L', x, y, z, m, kind, at), add(g, name + 'R', -x, y, z, m, kind, at && [-at[0], at[1], at[2]])];
  const by = n => soft.names.indexOf(n), dist = (i, j) => { const a = home[i], b = home[j]; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };

  // ---- Frame. Masses in kg: sheet metal, what is bolted to it, seats, dash, fuel.
  const RAIL = [1.83, 1.62, 1.40, 1.17, 0.95, 0.72];
  RAIL.forEach((z, i) => both('shell', `rail${i}`, 0.42, i < 5 ? 0.36 : 0.32, z, [4, 3, 4, 6, 5, 7][i], 'rail'));
  [[1.80, 0.60, 0.70], [1.55, 0.62, 0.78], [1.17, 0.54, 0.80], [0.93, 0.62, 0.82], [0.72, 0.70, 0.84]].forEach(([z, x, y], i) => both('shell', `apron${i}`, x, y, z, [2.5, 2.5, 5, 3, 5][i], i === 4 ? 'cage' : 'apron'));
  for (const x of [0, 0.33, 0.6]) (x ? both : (g, n, a, ...q) => add(g, n, 0, ...q))('shell', `beamF${x * 100}`, x, 0.42, x > 0.5 ? 1.88 : 1.95, 2, 'beam');
  add('shell', 'support', 0, 0.68, 1.86, 3, 'front'); add('shell', 'supportLow', 0, 0.3, 1.84, 3, 'front'); add('shell', 'radiator', 0, 0.5, 1.68, 7, 'front');
  both('shell', 'wellF', 0.45, 0.6, 1.80, 2, 'front');
  add('shell', 'cross', 0, 0.27, 1.23, 12, 'front');
  both('shell', 'hinge', 0.72, 0.35, 0.70, 5, 'cage'); add('shell', 'tunnel0', 0, 0.42, 0.72, 7, 'cage'); add('shell', 'cowl', 0, 0.88, 0.74, 8, 'cage'); both('shell', 'dash', 0.38, 0.75, 0.60, 9, 'cage');
  for (const [i, z] of [[0, 0.28], [1, -0.16], [2, -0.60], [3, -0.95]]) { both('shell', `sill${i}`, 0.70, 0.27, z, 6, 'cage'); both('shell', `floor${i}`, 0.33, 0.25, z, [7, 12, 9, 7][i], 'floor'); add('shell', `tunnel${i + 1}`, 0, 0.38, z, 6, 'floor'); }
  both('shell', 'pillarA', 0.63, 1.07, 0.42, 2, 'pillar'); both('shell', 'roofA', 0.53, 1.27, 0.09, 3, 'pillar'); both('shell', 'roof1', 0.52, 1.30, -0.26, 2.5, 'pillar'); both('shell', 'roofB', 0.52, 1.295, -0.60, 3, 'pillar'); both('shell', 'roofC', 0.53, 1.27, -0.98, 3, 'pillar');
  for (const [i, z, y] of [[0, 0.07, 1.285], [1, -0.27, 1.325], [2, -0.62, 1.32], [3, -0.99, 1.285]]) add('shell', `top${i}`, 0, y, z, 2.2, 'roof');
  add('shell', 'screen', 0, 1.1, 0.44, 9, 'pane'); add('shell', 'back', 0, 1.13, -1.3, 7, 'pane');
  both('shell', 'pillarB', 0.71, 0.80, -0.62, 5, 'cage'); both('shell', 'pillarBlow', 0.73, 0.52, -0.62, 4, 'cage');
  both('shell', 'seat', 0.36, 0.5, -0.2, 11, 'seat');
  both('shell', 'quarter', 0.75, 0.80, -1.02, 3, 'cage'); both('shell', 'arch', 0.70, 0.62, -1.20, 5, 'cage'); both('shell', 'deck', 0.66, 0.92, -1.50, 3, 'cage'); add('shell', 'shelf', 0, 0.90, -1.52, 5, 'cage'); add('shell', 'bench', 0, 0.5, -1.15, 10, 'floor');
  both('shell', 'railR0', 0.46, 0.40, -1.25, 6, 'rear'); both('shell', 'railR1', 0.46, 0.42, -1.62, 6, 'rear'); both('shell', 'railR2', 0.46, 0.42, -1.98, 4, 'rear');
  add('shell', 'tank', -0.1, 0.36, -1.72, 34, 'rear'); add('shell', 'trunkF', 0, 0.45, -1.98, 4, 'rear'); add('shell', 'panelR', 0, 0.75, -2.02, 3, 'rear');
  both('shell', 'side1', 0.75, 0.74, -1.62, 2.5, 'rear'); both('shell', 'side1low', 0.74, 0.45, -1.66, 2, 'rear'); both('shell', 'side2', 0.72, 0.74, -1.97, 2.5, 'rear'); both('shell', 'side2low', 0.70, 0.48, -1.95, 2, 'rear');
  if (M.back) for (const x of [0, 0.33, 0.6]) (x ? both : (g, n, a, ...q) => add(g, n, 0, ...q))('shell', `beamR${x * 100}`, x, 0.45, M.back, 2.5, 'beam'); // the bumper beam behind the rear cover
  const shell = soft.count;

  // What a beam of the frame carries, in kN, by where its ends are. rail and front: fitted to the wall test; cage and pillars: so that the cabin of an old small car holds at 35 mph.
  const STRONG = { rail: 34, apron: 50, beam: 30, front: 14, cage: 130, floor: 110, pillar: 45, roof: 16, pane: 9, seat: 9, rear: 21, ...M.carries };
  for (let i = 0; i < shell; i++) for (let j = i + 1; j < shell; j++) {
    const d = dist(i, j), [p, q] = [zone[i], zone[j]], a = home[i], b = home[j];
    if (d > (/pane|roof/.test(p + q) ? 0.8 : /pillar/.test(p) && /pillar/.test(q) ? 1.15 : 0.62)) continue;
    if (p === 'pane' || q === 'pane') { soft.beam(i, j, { crush: 6e3 * F, pull: 8e3 * F, tear: 0.03, glass: soft.names[p === 'pane' ? i : j] }); continue; }
    if (/^(pillar|roof)$/.test(p) !== /^(pillar|roof)$/.test(q) && Math.min(a[1], b[1]) < 0.7) continue; // through the open door
    let kN = Math.min(STRONG[p], STRONG[q]) * 0.55 + Math.max(STRONG[p], STRONG[q]) * 0.1;
    if (p === q && p === 'rail' && Math.abs(a[0] - b[0]) < 0.05) kN = (M.rails || [34, 66, 168, 228, 240])[Math.min(+soft.names[i][4], +soft.names[j][4])]; // the front rails: soft at the tip, hard at the cabin
    if (p === q && p === 'cage' && a[1] < 0.4 && b[1] < 0.4 && a[0] * b[0] > 0) kN = 150; // sills
    if (/cage|floor/.test(p) && /cage|floor/.test(q) && Math.abs(a[0] - b[0]) > 0.6 * d) kN *= 0.3; // across, a floor is only a sheet with a few ribs
    kN *= F * (plan.zones?.[p === q ? p : ''] ?? 1);
    soft.beam(i, j, { crush: kN * 1e3 * vary(0.12), pull: kN * 1.15e3, tear: 0.32, give: 0.012 });
  }

  // A sill, a floor beam or a tunnel is a tube: it also resists being bent. Beams that skip one point stand for that.
  const tube = (names, kN) => names.slice(2).forEach((n, k) => { if (dist(by(names[k]), by(n)) > 0.62) soft.beam(by(names[k]), by(n), { crush: kN * F * 1e3, tear: 0.32, give: 0.012 }); });
  for (const s of ['L', 'R']) { tube(['apron4', 'hinge', 'sill0', 'sill1', 'sill2', 'sill3', 'arch', 'railR1'].map(n => n + s), 110); tube(['rail5', 'floor0', 'floor1', 'floor2', 'floor3', 'railR0', 'railR1'].map(n => n + s), 80); for (const [a, b] of [['apron4', 'sill1'], ['hinge', 'sill1'], ['hinge', 'floor1'], ['pillarBlow', 'sill1'], ['pillarBlow', 'sill0']]) soft.beam(by(a + s), by(b + s), { crush: 90e3 * F, tear: 0.32 }); }
  tube(['cowl', 'tunnel0', 'tunnel1', 'tunnel2', 'tunnel3', 'tunnel4', 'tank'], 80);

  // ---- Engine and gearbox: one solid piece, on rubber mounts. It never bends; it breaks its mounts and is pushed back.
  const lump = [];
  plan.engine.forEach(([x, z, y, m], i) => { const [hx, hz, hy] = PLANS.coupe.engine[i]; lump.push(...both('engine', `engine${i}`, hx, hy, hz, m, 'engine', [x, y, z])); });
  soft.solid(lump);
  if (plan.behind) holdBehind(); else for (const s of ['L', 'R']) {
    for (const [e, to] of [['engine0', 'rail2'], ['engine0', 'rail3'], ['engine2', 'rail3'], ['engine2', 'rail4'], ['engine0', 'cross'], ['engine2', 'cross']]) soft.beam(by(e + s), by(to === 'cross' ? to : to + s), { crush: HOLD.mount * F, pull: HOLD.mount * F, tear: 1.4 });
    for (const [e, to] of [['engine1', 'apron1'], ['engine1', 'apron2'], ['engine3', 'apron2'], ['engine3', 'apron3']]) soft.beam(by(e + s), by(to + s), { crush: 40e3 * F, gap: 0.6 }); // sideways it meets the inner wings
    for (const to of ['tunnel1', 'floor0' + s, 'tunnel0']) soft.beam(by('engine4' + s), by(to), { crush: HOLD.box * F, pull: HOLD.box * F, tear: 1.4 });
    for (const [e, to, gap] of [['engine2', 'tunnel0', 0.5], ['engine3', 'cowl', 0.6], ['engine3', 'dash' + s, 0.6], ['engine2', 'rail5' + s, 0.6], ['engine0', 'supportLow', 0.35], ['engine1', 'support', 0.42], ['engine1', 'radiator', 0.4], ['engine0', 'radiator', 0.45], ['engine1', 'wellF' + s, 0.45]]) soft.beam(by(e + s), by(to), { crush: (/support|radiator|well/.test(to) ? HOLD.stack : HOLD.wall) * F, gap });
  }

  /** An engine behind the seats: held by the rear rails, in front of it the wall of the cabin, behind it the crash bar. */
  function holdBehind() {
    for (const s of ['L', 'R']) {
      for (const [e, to] of [['engine2', 'floor3'], ['engine2', 'railR0'], ['engine0', 'railR0'], ['engine0', 'railR1'], ['engine4', 'railR1'], ['engine4', 'railR2']]) soft.beam(by(e + s), by(to + s), { crush: HOLD.mount * 2 * F, pull: HOLD.mount * 2 * F, tear: 1.4 });
      for (const [e, to] of [['engine1', 'arch'], ['engine3', 'quarter'], ['engine1', 'side1'], ['engine0', 'arch']]) soft.beam(by(e + s), by(to + s), { crush: 40e3 * F, gap: 0.6 });
      for (const [e, to, gap] of [['engine3', 'pillarB' + s, 0.6], ['engine2', 'floor2' + s, 0.6], ['engine2', 'tunnel3', 0.6], ['engine5', 'panelR', 0.5], ['engine4', 'trunkF', 0.5], ['engine4', 'railR2' + s, 0.5]]) soft.beam(by(e + s), by(to), { crush: (/panelR|trunkF|railR/.test(to) ? HOLD.stack : HOLD.wall) * F, gap });
    }
  }

  // ---- Wheels: two points on each axle, on arms, a spring and a damper. The rear wheels are joined, as on the real live axle.
  const hubs = [];
  [[1, 1.194], [-1, 1.194], [1, -1.2], [-1, -1.2]].forEach(([s, z], i) => {
    const side = s > 0 ? 'L' : 'R', front = i < 2, own = plan.wheels[front ? 'front' : 'back'], m = own.kg, at = x => (mould.same ? undefined : [s * x, own.r, mould.to('shell', [0, 0.29, z])[2]]), inner = add('wheel', `hub${i}a`, s * 0.56, 0.29, z, m, 'hub', at(own.at[0])), outer = add('wheel', `hub${i}b`, s * 0.76, 0.29, z, m * 0.9, 'hub', at(own.at[1]));
    const arms = (front ? ['rail2', 'rail4'] : ['railR1', 'floor3']).map(n => by(n + side)), top = by((front ? 'apron2' : 'arch') + side), crush = (front ? 34e3 : 42e3) * F;
    soft.beam(inner, outer, { crush: 300e3 * F, give: 0.004, stiff: true });
    for (const a of arms) for (const h of [inner, outer]) soft.beam(a, h, { crush, pull: crush, tear: 0.35 });
    if (front) soft.beam(by('cross'), inner, { crush: 20e3 * F, tear: 0.4 }); else soft.beam(by('railR0' + side), inner, { crush: 1e3 * F, soft: 2e3 * F });
    const load = plan.load[front ? 0 : 1], k = plan.spring[front ? 0 : 1]; // springs of this car on its way to work, N/m at the wheel, with the lever of the arm
    soft.beam(inner, top, { soft: k * 1.6, damp: plan.damp, crush: 1e6 * F, pull: 1e6 * F, tear: 1.2, preload: load * 1.75, strut: true });
    soft.beam(inner, top, { crush: 28e3 * F, gap: 0.82 }); // the end stop
    hubs.push({ inner, outer, top, rail: arms[front ? 1 : 0], front, side: s, r: own.r, half: own.half });
  });
  soft.beam(hubs[2].inner, hubs[3].inner, { crush: 90e3 * F, stiff: true }); soft.beam(hubs[2].outer, hubs[3].outer, { crush: 90e3 * F, stiff: true });
  // a wheel pushed back meets the hinge pillar, in front of the rear one the sill
  for (const s of [0, 1]) for (const h of ['inner', 'outer']) { const q = 'LR'[s]; soft.beam(hubs[s][h], by('hinge' + q), { crush: 55e3 * F, gap: 0.62 }); soft.beam(hubs[s][h], by('rail5' + q), { crush: 40e3 * F, gap: 0.6 }); soft.beam(hubs[s + 2][h], by('sill3' + q), { crush: 40e3 * F, gap: 0.7 }); }

  // ---- Panels: two layers of points, the outer one on the skin. Where the skin has no metal (wheel arches) there are none.
  const skin = new Map();
  for (let i = 0; i < car.count; i++) if (car.kind[i] === LACQUER || car.kind[i] === TRIM) { const p = car.parts[car.part[i]]; if (!p.bit) { if (!skin.has(p.group)) skin.set(p.group, []); skin.get(p.group).push(i); } }
  /** The outermost point of a panel near a place, looking along an axis: 0 x, 1 y, 2 z, from the side of sign. */
  function onSkin(g, p, axis, sign, near = 0.09) {
    let best = null, top = -1e9; const [u, w] = [0, 1, 2].filter(a => a !== axis);
    for (const i of skin.get(g)) { const du = car.pos[i * 3 + u] - p[u], dw = car.pos[i * 3 + w] - p[w], d = Math.hypot(du, dw); if (d > near) continue; const s = car.pos[i * 3 + axis] * sign - d * 0.8; if (s > top) { top = s; best = i; } }
    if (best === null) return null;
    const q = [...p]; q[axis] = car.pos[best * 3 + axis]; return q;
  }
  /** places: [name, x, y, z]. thick: way from the outer to the inner layer. force: N a beam of it carries. hollow: the share of it between the two layers. */
  function panel(g, places, axis, sign, thick, kg, force, { reach = 0.45, fold, hollow = 1 } = {}) {
    if (g === 'trunk' && plan.gate) { axis = 2; sign = -1; }
    const outer = [], inner = [], wide = mould.same || /^fender/.test(g) ? [0.09] : [0.09, 0.13, 0.18, 0.26], ok = places.map(p => { const q = mould.to(g, p.slice(1)); let at = null; for (const near of wide) if ((at = onSkin(g, q, axis, sign, near))) break; return { name: p[0], at }; }).filter(p => p.at), m = kg * plan.skin / ok.length / 2;
    for (const { name, at } of ok) { const [x, y, z] = mould.home(g, ...at), deep = [...at]; deep[axis] -= sign * Math.abs(thick[0] + thick[1] + thick[2]); outer.push(add(g, `${g}.${name}`, x, y, z, m, 'skin', at)); inner.push(add(g, `${g}.${name}'`, x + thick[0], y + thick[1], z + thick[2], m, 'inner', deep)); }
    const all = [...outer, ...inner];
    all.forEach((i, k) => all.slice(k + 1).forEach(j => { if (dist(i, j) > reach) return; const [a, b] = [home[i], home[j]], weak = hollow < 1 && inner.includes(i) !== inner.includes(j) ? hollow : fold && (a[2] - fold) * (b[2] - fold) < 0 ? 0.35 : dist(i, j) < 0.16 ? 4 : 1; soft.beam(i, j, { crush: force * F * weak * vary(0.2), pull: force * F * 1.6, tear: 0.4, give: 0.01 }); }));
    return { outer, inner, all };
  }
  /** Holds points of a panel to the nearest points of the frame. */
  function join(names, to, force, { tear = 0.06, count = 2, tag, pull } = {}) {
    for (const n of names) { const i = by(n); if (i < 0) continue; const near = (to || [...Array(shell).keys()]).filter(j => j >= 0 && zone[j] !== 'pane' && zone[j] !== 'seat').sort((a, b) => dist(i, a) - dist(i, b)).slice(0, count); for (const j of near) soft.beam(i, j, { crush: force * F * 1.5, pull: (pull ?? force) * F, tear, give: 0.02, joint: tag }); }
  }
  /** What only lies against the frame: it pushes, it does not hold. */
  const lean = (list, force, near = 0.4, share = 0.97) => { for (const i of list) for (let j = 0; j < shell; j++) if (zone[j] !== 'pane' && zone[j] !== 'seat' && dist(i, j) < near) soft.beam(i, j, { crush: force * F, gap: share }); };

  const grid = (us, vs, f) => us.flatMap((u, a) => vs.map((v, b) => [`${a}${b}`, ...f(u, v)]));
  const hood = panel('hood', grid([-0.58, -0.29, 0, 0.29, 0.58], [0.78, 1.02, 1.26, 1.50, 1.72, 1.92], (x, z) => [x, 0.8, z]), 1, 1, [0, -0.045, 0], 13, 2600, { reach: 0.42, fold: 1.38 });
  join(['hood.00', 'hood.40', "hood.00'", "hood.40'"], [by('apron4L'), by('apron4R'), by('apron3L'), by('apron3R'), by('cowl')], 7000 * (M.latch || 1), { tag: 'hoodHinge', tear: 0.4 });
  join(["hood.25'", "hood.24'"], [by('support')], 5200 * (M.latch || 1), { count: 1, tag: 'hoodLatch', tear: 0.35 });
  lean(hood.inner, 2500, 0.3, 0.8);
  for (const s of [1, -1]) {
    const q = s > 0 ? 'L' : 'R', z = [1.88, 1.66, 1.42, 1.18, 0.94, 0.70];
    const fender = panel('fender' + q, grid(z, [0.80, 0.64, 0.38], (a, y) => [s * 0.75, y, a]), 0, s, [-s * 0.07, 0, 0], 6, 2300, { reach: 0.36 });
    join([0, 1, 2, 3, 4, 5].flatMap(i => [`fender${q}.${i}0`, `fender${q}.${i}0'`]), null, 3800, { tear: 0.45 }); join([`fender${q}.51`, `fender${q}.52`, `fender${q}.52'`, `fender${q}.02`], null, 3000, { tear: 0.45 });
    lean(fender.inner, 2500, 0.3, 0.8);
    const door = panel('door' + q, [...grid([0.62, 0.30, -0.02, -0.34, -0.61], [0.34, 0.58, 0.82], (a, y) => [s * 0.78, y, a]), ['t0', s * 0.6, 1.08, 0.34], ['t1', s * 0.55, 1.25, 0.04], ['t2', s * 0.54, 1.27, -0.3], ['t3', s * 0.56, 1.25, -0.55], ['t4', s * 0.62, 1.05, -0.58]], 0, s, [-s * 0.11, 0, 0], 27, 11000, { reach: 0.44, hollow: 0.05 }); // between the layers 1,000 to 2,500 lb behind a post 12 in wide; with its skin a door must hold 2,250 lb over the first 6 in (49 CFR 571.214, S6)
    join([`door${q}.00`, `door${q}.02`, `door${q}.00'`, `door${q}.02'`, `door${q}.01'`], [by('hinge' + q), by('apron4' + q)], 26000, { tag: 'doorHinge' + q, tear: 1 });
    join([`door${q}.41`, `door${q}.41'`, `door${q}.42'`], [by('pillarB' + q), by('pillarBlow' + q)], 22000, { tag: 'doorLatch' + q, tear: 0.8 });
    join(['t0', 't1', 't2', 't3', 't4'].map(k => `door${q}.${k}`), ['pillarA', 'roofA', 'roof1', 'roofB'].map(k => by(k + q)), 12000, { tear: 0.5, pull: 3500 }); // the frame of the window lies in its seal, outside of the roof rail: it holds it from coming in more than from going out
    join([0, 1, 2, 3, 4].flatMap(k => [`door${q}.${k}0`, `door${q}.${k}0'`]), ['sill0', 'sill1', 'sill2', 'sill3'].map(k => by(k + q)), 20000, { tag: 'doorSill' + q, tear: 1.5 }); // its lower edge laps over the sill: without this it swung in above it, 22 in at the bottom in the side test and faster than the cart
    lean(door.inner, 40000, 0.42, 0.93);
  }
  const wrap = (z0, zs, g, y) => grid([[-0.76, zs[0]], [-0.74, zs[1]], [-0.55, z0 - zs[2]], [-0.28, z0], [0, z0], [0.28, z0], [0.55, z0 - zs[2]], [0.74, zs[1]], [0.76, zs[0]]], y, ([x, z], h) => [x, h, z]);
  const cover = (g, list, back, kg, force) => { // round the corner: the ends are found from the side, the middle from the front
    const outer = [], inner = [], m = kg * plan.skin / list.length / 2;
    for (const [name, x, y, z] of list) { const side = Math.abs(x) > 0.7, p = mould.to(g, [x, y, z]), at = onSkin(g, p, side ? 0 : 2, side ? Math.sign(x) : back < 0 ? 1 : -1, 0.12) || p, q = mould.home(g, ...at), dx = side ? Math.sign(x) * 0.08 : 0, dz = side ? 0 : back; outer.push(add(g, `${g}.${name}`, ...q, m, 'skin', at)); inner.push(add(g, `${g}.${name}'`, q[0] - dx, q[1], q[2] + dz, m, 'inner', [at[0] - dx, at[1], at[2] + dz])); }
    const all = [...outer, ...inner]; all.forEach((i, k) => all.slice(k + 1).forEach(j => { const hold = dist(i, j) < 0.12 ? 3 : 1; if (dist(i, j) < 0.42) soft.beam(i, j, { crush: force * F * hold * vary(0.2), pull: force * F * 1.5, tear: 0.6, give: 0.03 }); }));
    return { outer, inner };
  };
  const front = cover('bumperF', wrap(2.04, [1.45, 1.78, 0.1], 'bumperF', [0.33, 0.52]), -0.08, 9, 1500);
  join(['30', '31', '40', '41', '50', '51'].map(k => `bumperF.${k}'`), [by('beamF0'), by('beamF33L'), by('beamF33R')], 2600, { count: 2, tag: 'bumperF', tear: 0.2 }); join(['01', '81', '11', '71', '20', '60', '21', '61'].map(k => `bumperF.${k}'`), null, 1500, { count: 2, tag: 'bumperF', tear: 0.16 });
  if (M.shields) join(['00', '80'].flatMap(k => [`bumperF.${k}`, `bumperF.${k}'`]), null, 1500, { count: 2, tag: 'bumperF', tear: 0.16 }); // the lower corners are screwed to the shields in the wheel arches, else they fold up past the lamps in hard hits
  lean(front.inner, 3000, 0.3, 0.7);
  const rear = cover('bumperR', wrap(-2.12, [-1.5, -1.85, -0.07], 'bumperR', [0.38, 0.54]), 0.08, 9, 1500);
  join(['30', '31', '40', '41', '50', '51', '20', '60'].map(k => `bumperR.${k}'`), [by('railR2L'), by('railR2R'), by('trunkF')], 2600, { count: 2, tag: 'bumperR', tear: 0.2 }); join(['01', '81', '11', '71', '21', '61'].map(k => `bumperR.${k}'`), null, 1500, { count: 2, tag: 'bumperR', tear: 0.16 });
  lean(rear.inner, 3000, 0.3, 0.7);
  const trunk = panel('trunk', [...grid([-0.55, -0.2, 0.2, 0.55], [-1.60, -1.80, -1.98], (x, z) => [x, 0.9, z])], 1, 1, [0, -0.06, 0], 11, 2600, { reach: 0.46 });
  join(['trunk.00', 'trunk.30', "trunk.00'", "trunk.30'"], [by('deckL'), by('deckR'), by('shelf')], 6000, { tag: 'trunkHinge', tear: 0.4 }); join(["trunk.12'", "trunk.22'"], [by('panelR')], 9000, { count: 1, tag: 'trunkLatch', tear: 0.3 });
  if (plan.behind) join(["trunk.00'", "trunk.30'", "trunk.01'", "trunk.31'", "trunk.02'", "trunk.32'"], null, 7000, { count: 3, tag: 'trunkLatch', tear: 0.4 }); // the engine cover is held all around
  lean(trunk.inner, 2500, 0.32, 0.85);

  // Shaking dies out: in the frame, in each panel, and of a panel that swings on its hinges.
  const joints = new Map(); for (let q = 0; q < soft.beams; q++) { const [i, j] = soft.ends(q), [g, h] = [group[i], group[j]]; if (g !== h && (g === 'shell' || h === 'shell')) { const k = g === 'shell' ? h : g; if (!joints.has(k)) joints.set(k, []); if (!soft.spec(q).gap) joints.get(k).push(q); } }
  soft.calm([...Array(shell).keys()], ...CALM.frame);
  for (const g of skin.keys()) if (joints.has(g) && g !== 'engine' && !/^(wheel|hub|axle)/.test(g)) soft.calm(group.flatMap((q, i) => (q === g ? [i] : [])), ...CALM.panel, { rate: CALM.hinge[0], cap: CALM.hinge[1], beams: joints.get(g) });

  // The rest of the weight sits low in the cabin: wiring, carpets, dash, and the two dummies on their seats.
  let sum = 0; const all = soft.ready().mass; for (const m of all) sum += m;
  const spread = plan.curb - sum, low = ['floor0', 'floor1', 'floor2', 'sill1', 'sill2', 'dash', 'hinge', 'seat', 'railR0', 'arch'].flatMap(n => [by(n + 'L'), by(n + 'R')]);
  if (spread < 0) throw new Error(`the parts weigh ${-spread} kg too much`);
  for (const i of low) soft.addMass(i, spread / low.length);
  for (const n of ['seatL', 'seatR']) soft.addMass(by(n), plan.people / 2);
  void pick; void GLASS;
  return { soft, group, zone, hubs, shell, by, names: soft.names, spread, plan, home, mould };
}
