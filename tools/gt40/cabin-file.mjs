// The GT40's detailed cabin as a file (app/data/cabins/): the pieces of cockpit.mjs and what the driver sees of the car around them.
import { GLASS, METAL, PICTURE, PLAIN, assemble, ready, seenOnly, thin } from '../detailed-car.mjs';
import { openness } from '../openness.mjs';
import { writeCabin } from '../write-car.mjs';
import { WHEEL, cockpit } from './cockpit.mjs';
import { LOOK, clad } from './looks.mjs';
import { NEAR_PLACES } from './picture.mjs';

/** The driver's eyes, in metres: x to the left, y up, z forward. */
const EYE = [-0.265, 0.834, -0.375];
/** From where the cabin is looked at: the driver's head, higher and lower, and the passenger's side and both door sills, for pictures and wide views. */
const HEADS = [[-0.265, 0.834, -0.375], [-0.265, 0.9, -0.32], [-0.265, 0.77, -0.36], [-0.265, 0.84, -0.15], [0.42, 0.8, -0.25]], AROUND = [[0.25, 0.85, -0.35], [0, 0.88, 0.0], [0.62, 0.72, -0.05], [-0.62, 0.72, -0.05], [0, 0.86, -0.45], [-0.45, 0.6, 0.05]];
const MIDDLE = { at: [0, 0.66, 0.05], half: [0.66, 0.34, 0.62] };

/** The roof from below is satin paint like the rest of the cabin: the model has it plain black, with the livery showing through its joints. */
function lined(p) {
  if (p.mat === GLASS) return [p];
  const roof = [], rest = [], at = i => p.pos[i];
  for (let k = 0; k < p.idx.length; k += 3) {
    const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], mid = [0, 1, 2].map(j => t.reduce((s, i) => s + at(i)[j] / 3, 0));
    (mid[1] > 0.93 && Math.abs(mid[0]) < 0.62 && mid[2] < 0.3 && mid[2] > -0.75 ? roof : rest).push(...t);
  }
  const some = (idx, o) => { const seen = new Map(), out = { ...p, ...o, pos: [], nor: [], uv: p.uv && [], idx: [] }; for (const i of idx) { if (!seen.has(i)) { seen.set(i, out.pos.length); out.pos.push(p.pos[i]); out.nor.push(p.nor[i]); if (p.uv) out.uv.push(p.uv[i]); } out.idx.push(seen.get(i)); } return { ...out, idx: Uint32Array.from(out.idx) }; };
  return [rest.length && some(rest), roof.length && clad(some(roof), LOOK.lining)].filter(Boolean);
}
/** Strips of 1.5 cm along every open edge of a coarse piece: between door, roof and body the sun would else draw thin bright lines through the gaps that rubber seals close on the car. */
function sealed(b, wide = 0.015) {
  const uses = new Map(), key = i => [0, 1, 2].map(j => Math.round(b.pos[i * 3 + j] * 2000)).join(), at = i => [b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]], pos = [...b.pos], nor = [...b.nor], idx = [...b.idx];
  for (let k = 0; k < b.idx.length; k += 3) for (let e = 0; e < 3; e++) {
    const i = b.idx[k + e], j = b.idx[k + (e + 1) % 3], id = [key(i), key(j)].sort().join('|');
    uses.set(id, uses.has(id) ? null : [i, j, b.idx[k + (e + 2) % 3]]);
  }
  for (const edge of uses.values()) if (edge) {
    const [p, q, r] = edge.map(at), d = q.map((v, n) => v - p[n]), l = d.reduce((s, v) => s + v * v, 0) || 1, t = r.reduce((s, v, n) => s + (v - p[n]) * d[n], 0) / l, out = p.map((v, n) => v + d[n] * t - r[n]), far = Math.hypot(...out) || 1, n0 = pos.length / 3;
    for (const v of [p, q]) { pos.push(...v.map((x, n) => x + out[n] / far * wide)); nor.push(0, 1, 0); }
    idx.push(edge[1], edge[0], n0, edge[1], n0, n0 + 1);
  }
  return { ...b, pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) };
}

/** car: the outer model's pieces by panel, without its own cabin. centre: metres from the model's middle. K: the game's units in a metre. */
export async function cabinFile(id, car, { centre, K, picture }) {
  await ready;
  const flip = (list, f) => Float32Array.from(list.flatMap(f)), place = (x, y, z) => [x * K, y * K, z * K], to = ([x, y, z]) => [z - centre, y, -x];
  const bit = p => {
    const spot = NEAR_PLACES[p.shown] || NEAR_PLACES.white, uv = p.tiles || p.part === 'gauges' ? p.uv : p.pos.map((_, i) => { const [u, v] = p.shown && NEAR_PLACES[p.shown] ? p.uv[i] : [0.5, 0.5]; return [spot[0] + u * spot[2], spot[1] + v * spot[3]]; });
    return { node: p.node, mat: p.mat, col: p.col, part: p.part, casts: p.casts, mirror: p.mirror, tiles: p.tiles, shown: p.mat === PICTURE || p.shown ? 'yes' : undefined, pos: flip(p.pos, to), nor: flip(p.nor, ([x, y, z]) => [z, y, -x]), uv: Float32Array.from(uv.flat()), idx: p.idx };
  };
  const own = cockpit().map(bit), outside = [...car.body, ...car.door_l, ...car.door_r, ...car.nose].flatMap(lined).map(p => bit({ ...p, part: 'cabin', outer: true })).map(b => ({ ...b, outer: true }));
  const near = p => { const [x, y, z] = [p[0], p[1], p[2]]; return Math.abs(x) < 1.5 && y > 0.1 && Math.abs(z) < 1; };
  const seen = [...seenOnly([...own, ...outside], v => { HEADS.forEach(h => v.around(to(h), 900)); }, { always: b => !b.outer }).filter(b => b.outer), ...seenOnly([...own, ...outside], v => { [...HEADS, ...AROUND].forEach(h => v.around(to(h), 900)); }, { always: b => b.outer || b.part === 'gauges' || b.mirror }).filter(b => !b.outer)];
  // The door mirrors' glass: of the car's own pieces, the flat bright ones out there
  const glassOf = b => b.outer && b.mat === METAL && b.col[0] === 0.8 && b.col[2] === 0.82 && b.idx.length < 120 * 3 && Math.abs(b.pos[2]) > 0.8;
  const FINE = [[/^seat$/, 0.55], [/sill|dash|door|tunnel|vent|cage/, 0.55], [/steering|belt|pedal|lever|handbrake|hose/, 0.7]], share = b => (b.outer ? 0.45 : FINE.find(([r]) => r.test(b.node))?.[1] ?? 1);
  const ready2 = seen.map(b => ({ ...b, part: glassOf(b) ? (b.pos[2] < 0 ? 'mirror_l' : 'mirror_r') : b.mirror ? 'mirror_rear' : b.node === 'lens' ? 'lens' : b.part, mat: b.node === 'lens' || b.mirror ? PLAIN : b.mat })).map(b => thin(b, share(b), { error: b.outer ? 0.0012 : 0.00045, hold: b.outer }));
  // What throws shadows inside: the car's skin with roof and pillars, coarse, and everything in the cabin that is large enough
  const solid = [...own.filter(b => b.casts !== false && b.part !== 'steer' && !/pedal|floor|hose|sill cloth|extinguisher|bracket/.test(b.node)).map(b => thin(b, /toggle|button|knob|bezel/.test(b.node) ? 0.15 : 0.07, { error: /toggle|button|knob|bezel/.test(b.node) ? 0.0015 : /seat|belt/.test(b.node) ? 0.012 : 0.004 })), ...outside.filter(b => b.mat !== GLASS && near(b.pos) && /_(4|24|32|34)$/.test(b.node)).map(b => sealed(thin(b, 0.04, { error: 0.012 })))].map(b => ({ ...b, mat: PLAIN, tiles: false, shown: undefined, uv: undefined, col: [0, 0, 0] }));
  const turning = own.filter(b => b.part === 'steer' && b.casts !== false).map(b => ({ ...thin(b, 0.2, { error: 0.0015 }), mat: PLAIN, tiles: false, shown: undefined, uv: undefined, col: [0, 0, 0] }));
  const hub = to(WHEEL.at), names = ['cabin', 'steer', 'gauges', 'lens', 'mirror_rear', 'mirror_l', 'mirror_r'];
  if (process.argv.includes('--tell')) { const by = {}; for (const b of solid) by[b.node] = (by[b.node] || 0) + b.idx.length / 3; console.log('shade', by); const all = {}; for (const b of ready2) all[b.node] = (all[b.node] || 0) + b.idx.length / 3; console.log('cabin', all); }
  const make = (name, list, at = [0.3, 0.6, 0]) => { const c = place(...at); return { ...assemble(name, list, place, c).part, c }; };
  const parts = names.map(n => make(n, ready2.filter(b => b.part === n), n === 'steer' ? hub : undefined));
  parts.push(make('shade', solid), make('shade_steer', turning, hub));
  const corners = Float32Array.from([...own.filter(b => b.casts !== false), ...outside.filter(b => b.mat !== GLASS)].flatMap(b => Array.from(b.idx).flatMap(i => place(b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]))));
  const at = place(...to(MIDDLE.at)), open = openness(corners, { at, half: [MIDDLE.half[2] * K, MIDDLE.half[1] * K, MIDDLE.half[0] * K], reach: 1.35 * K });
  console.log(parts.map(p => `${p.name} ${p.idx.length / 3}`).join(', '), 'outer', ready2.filter(b => b.outer).reduce((n, b) => n + b.idx.length / 3, 0));
  const [, up, ahead] = WHEEL.way, l = Math.hypot(up, ahead);
  writeCabin(id, { eye: place(...to(EYE)), anchor: place(...to([0, 0.95, 0.166])), wheel: { at: place(...hub), axis: [-ahead / l, -up / l, 0] }, parts, picture, more: { race: true, open: { ...open, at: open.at.map(v => +v.toFixed(3)), half: open.half.map(v => +v.toFixed(3)) } } });
}
