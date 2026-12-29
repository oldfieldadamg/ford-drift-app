// Makes the AE86 Trueno coupe with the 3S-GE BEAMS (1987) for the game: app/data/models/toyota_ae86_trueno_coupe_beams.* (the car), its small copy, and app/data/cabins/ (the inside at full detail).
//   node tools/beams-coupe.mjs 1987_toyota_ae86_trueno_coupe_beams.glb && node tools/car-shade.mjs toyota_ae86_trueno_coupe_beams toyota_ae86_trueno_coupe_beams-cabin
// The file (11 MB) is Adam's own car, built in Blender, and is not in the repo. Parts of its inside are from "Toyota AE86 Black Limited Kouki" by Martin Trafas, CC BY 4.0. docs/ae86-beams.md.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { readGlb } from './glb-full.mjs';
import { CLOTH, COAT, GLASS, K, LIGHT, METAL, PAINT, PICTURE, PLAIN, RELIEF, TAIL, assemble, box, chunky, clothed, moved, only, pixels, ready, roundTyre, seenOnly, thin } from './detailed-car.mjs';
import { joinedBits, onPattern, onView, pictures } from './pictured-car.mjs';
import { AT, SIZE, prints } from './beams/prints.mjs';
import { writeCabin, writeCar } from './write-car.mjs';

const ID = 'toyota_ae86_trueno_coupe_beams', PATH = process.argv[2], TELL = process.argv.includes('--tell'), col = (r, g = r, b = r) => [r, g, b];
await ready;
const browser = await chromium.launch(), page = await browser.newPage(), file = readGlb(PATH);

// The file has the real car's size, x to the left, y up, z forward, 0 between the axles. Here x is forward and z to the right; in the game 0 is the middle of the body.
const MIDDLE = -0.045, turn = (x, y, z) => [z, y, -x], place = (x, y, z) => [(x - MIDDLE) * K, y * K, z * K];
const pieces = file.pieces.map(p => ({ ...moved(p, turn, turn), chain: [...p.above, p.node].slice(1) }));

// ---- Colours: most parts share one small picture, in which every paint of the car has its field, and a second one that says which are metal.
const base = m => file.materials.find(k => k.name === m).pbrMetallicRoughness || {}, seen = new Map(), picture = async i => { if (!seen.has(i)) seen.set(i, await pixels(page, file.picture(i))); return seen.get(i); };
const TINTS = await picture(base('Trim').baseColorTexture.index), KINDS = await picture(base('Trim').metallicRoughnessTexture.index), DETAILS = await picture(base('Interior Details').baseColorTexture.index);
const field = (map, u, v) => { const x = Math.min(map.width - 1, Math.floor((u - Math.floor(u)) * map.width)), y = Math.min(map.height - 1, Math.floor((v - Math.floor(v)) * map.height)), k = (y * map.width + x) * 4; return [map.data[k], map.data[k + 1], map.data[k + 2]]; };
/** A piece cut up by the field of the picture its triangles have: rule({ c: colour 0 to 255, metal, rough, shell }) => look. */
function byTint(p, map, rule) {
  const lists = new Map(), uv = p.uv[0];
  for (let t = 0; t < p.idx.length; t += 3) {
    const [u, v] = [0, 1].map(a => (uv[p.idx[t] * 2 + a] + uv[p.idx[t + 1] * 2 + a] + uv[p.idx[t + 2] * 2 + a]) / 3), c = field(map, u, v).map(k => (map === TINTS ? k : Math.round(k / 24) * 24)), [, rough, metal] = map === TINTS ? field(KINDS, u, v) : [0, 160, 0], look = rule({ c, metal: metal / 255, rough: rough / 255 });
    if (!look) continue;
    const key = JSON.stringify(look);
    if (!lists.has(key)) lists.set(key, { look, idx: [] });
    lists.get(key).idx.push(p.idx[t], p.idx[t + 1], p.idx[t + 2]);
  }
  return [...lists.values()].map(({ look, idx }) => only({ node: p.node, chain: p.chain, uv: uv || new Float32Array(p.pos.length / 3 * 2), pos: p.pos, nor: p.nor, ...look }, idx));
}
const whole = (p, look) => [{ node: p.node, chain: p.chain, uv: p.uv[0] || new Float32Array(p.pos.length / 3 * 2), pos: p.pos, nor: p.nor, idx: p.idx, ...look }];
const tint = c => c.map(v => +(v / 255).toFixed(3));
const trim = ({ c, metal }) => (metal > 0.5 ? { mat: METAL, col: tint(c.map(v => Math.min(v, 205))) } : { mat: PLAIN, col: tint(c) });

// ---- The outside.
const LOOKS = {
  'Paint White': { mat: PAINT, col: col(1) }, 'Paint Black': { mat: COAT, col: col(0.045) }, Glass: { mat: GLASS, col: col(0.1) }, 'Glass Rear': { mat: GLASS, col: col(0.1) }, 'Lens Clear': { mat: GLASS, col: col(0.1) }, 'Headlight Bulb': { mat: LIGHT, col: [1, 0.97, 0.9] },
  'Lens Red': { mat: TAIL, col: [0.72, 0.03, 0.03] }, 'Lens Red Smoke': { mat: TAIL, col: [0.5, 0.03, 0.04] }, 'Interior Plastic': { mat: PLAIN, col: col(0.13) }, 'Interior Plastic Lower': { mat: PLAIN, col: col(0.17) }, 'Floor Mats': { mat: PLAIN, col: col(0.25, 0.24, 0.222) }, 'Seat Cloth Dark': { mat: PLAIN, col: col(0.16) }, 'Seat Cloth Light': { mat: PLAIN, col: col(0.27, 0.265, 0.25) }, Carpet: { mat: PLAIN, col: col(0.18) },
};
const PLATE = { from: 'back', low: [-2.16, 0.62, -0.16], high: [-2.05, 0.794, 0.16], at: [8, 0, 504, 274], kinds: /^Trim$/ }, picture0 = { size: [512, 280], views: { plate: PLATE }, kindOf: m => m, scale: 1 };
const has = (p, name) => p.chain.includes(name);
const panelOf = p => (has(p, 'FL Door') ? 'door_l' : has(p, 'FR Door') ? 'door_r' : has(p, 'Hood') ? 'hood' : has(p, 'Trunk Lid') ? 'trunk' : has(p, 'FL Pop-up Headlight Lid') ? 'pop_l' : has(p, 'FR Pop-up Headlight Lid') ? 'pop_r' : undefined);
const DOOR_INSIDE = /Door Card|Armrest|Inner Door Handle|Window Crank/, isInner = p => has(p, 'Interior Parts') || DOOR_INSIDE.test(p.node), isWheel = p => /Tire|Wheel Rim|Center Cap|Lug Nuts/.test(p.node), isBrake = p => /Brake (Caliper|Rotor|Dust Shield)|^.. Hub$/.test(p.node);
/** What nobody sees with everything closed. The engine is in the file and waits there for hoods that open. */
const AWAY = p => has(p, 'Engine Parts') || has(p, 'Engine Bay Parts') || /^Trunk (Interior|Opening|Side Panels|Striker|Underseal|Weatherstrip|Lid Inner Panel)|Door (Latch|Hinges|Striker)|Hood (Inner|Latch)|Fuel and Brake|Brake (Hose|Lines)|Heat Shields|Parking Brake|Shaft Center Bearing|Stabilizer|Bump Stop|Tow Hooks|Steering Shaft/.test(p.node);
function outside(p) {
  if (p.node === 'Rear License Plate') return byTint(p, TINTS, ({ c }) => (c[0] === 25 ? { mat: PICTURE, col: col(0.05), shown: 'plate' } : c[0] === 44 || c[0] === 29 ? trim({ c, metal: 0 }) : null)).map(b => (b.shown ? onView(b, 'plate', picture0) : b));
  if (p.material === 'Lens Amber') return whole(p, has(p, 'FL Turn Signal') || has(p, 'FR Turn Signal') ? { mat: LIGHT, col: [0.95, 0.42, 0.04] } : { mat: COAT, col: [0.86, 0.36, 0.03] });
  if (p.material === 'Lens Smoke') return whole(p, { mat: COAT, col: [0.1, 0.045, 0.035] }); // dark brown glass before the lamps, on the lids too
  if (p.material === 'Lens Clear' && /Headlight Lens/.test(p.node)) return whole(p, { mat: LIGHT, col: [1, 0.98, 0.93] });
  if (p.material === 'Interior Details') return byTint(p, DETAILS, ({ c }) => ({ mat: PLAIN, col: tint(c) }));
  if (p.material === 'Trim') return byTint(p, TINTS, trim);
  return whole(p, LOOKS[p.material]);
}
const steady = joinedBits(pieces.filter(p => !isWheel(p) && !isBrake(p) && !AWAY(p)).flatMap(p => outside(p).map(b => ({ ...b, panel: panelOf(p), inner: isInner(p) }))));
const around = v => {
  for (const [up, n, far] of [[-10, 12, 7], [6, 16, 6], [22, 16, 6], [45, 10, 6], [78, 4, 6]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, u = up * Math.PI / 180; v.sees([far * Math.cos(u) * Math.cos(a), 0.5 + far * Math.sin(u), far * Math.cos(u) * Math.sin(a)], [MIDDLE, 0.55, 0], 48, 1500); }
  for (const s of [-1, 1]) for (const [x, y] of [[0.5, 1.3], [-0.2, 1.25], [-0.9, 1.25]]) v.sees([x, y, s * 1.7], [-0.3, 0.7, 0], 60, 1100);
  for (const [x, y] of [[2.0, 1.5], [-2.4, 1.6]]) for (const z of [-0.5, 0.5]) v.sees([x, y, z], [-0.2, 0.7, 0], 60, 1100);
};
/** By node: the share of its triangles that stays, and how far a surface may move, in metres. */
const KEEP = [[/Defroster/, 0.2, 0.004], [/Housing|Muffler|Wiper|Recess|Side Marker/, 0.4, 0.0012], [/Shell|^F[LR] Door$/, 0.75, 0.0002], [/Underbody|Crossmember|Steering Rack|Shaft|Axle|Coil|Exhaust Center|Catalytic|Link|Bar|Strut|Knuckle|Tank|Absorber|Arm|Rod|Undertray|Transmission/, 0.12, 0.015], [/Rear Body Panel|Fender$|^Hood$|Lid$|Lid Rear|Quarter|Stripe|Black Paint|Rail$/, 1, 0], [/Glass|Tail Light|Turn|Fog|Headlight|Spoiler|Lip|Skirt|Plate/, 0.65, 0.0005], [/TRUENO|Decal/, 1, 0], [/Defroster|Trim$|Grille|Vent|Intake|Mirror|Bumper/, 0.55, 0.0006], [/./, 0.4, 0.0015]];
const slim = b => { if (b.inner) return thin(b, 0.2, { error: 0.012 }); const [, share, error] = KEEP.find(([re]) => re.test(b.node)); return thin(b, share, { error, hold: b.mat === PAINT || b.mat === COAT || !!b.panel }); };
const skin = b => b.mat === PAINT && !/Inner|Jamb|Flange|Hinges|Sill/.test(b.node), pop = b => /^pop/.test(b.panel || '');
const FINE = /Gauges|Screws|Snaps|Crank|Wiring|Buckle|Lighter|Ignition|Pedal|Stalk|Radio|Controls|Clock/;
const outer = seenOnly(steady.filter(b => !(b.inner && FINE.test(b.node))), around, { always: b => skin(b) || pop(b) }).map(b => (b.inner ? chunky(b, 0.02) : b)).filter(Boolean).map(slim);
const tell = (name, list) => { if (!TELL) return; const by = {}; for (const b of list) by[`${b.node} ${b.mat}`] = (by[`${b.node} ${b.mat}`] || 0) + b.idx.length / 3; console.log(`${name}: ${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 90).map(([k, n]) => `${k} ${n}`).join(', ')}`); };
tell('body', outer);

// ---- Wheels, in the order of the game: front left, front right, back left, back right.
const NAMES = ['FL', 'FR', 'RL', 'RR'], of = (i, re) => pieces.filter(p => p.node.startsWith(NAMES[i] + ' ') && re(p)), RIM = 0.64;
const wheels = NAMES.map((_, i) => { const { mid, size } = box(of(i, p => /Tire/.test(p.node))[0].pos), [x, , z] = place(...mid), r = size[1] / 2 * K; return { x, y: r, z, r, front: +(i < 2) }; });
const hub = i => box(of(i, p => /Tire/.test(p.node))[0].pos).mid;
const parts = [], { part: body, panels } = assemble('body', outer, place, [0, 7, 0]);
parts.push(body);
NAMES.forEach((_, i) => {
  const bits = joinedBits(of(i, p => isWheel(p) && !/Tire/.test(p.node)).flatMap(p => byTint(p, TINTS, trim))), tyre = of(i, p => /Tire/.test(p.node))[0];
  parts.push(assemble(`wheel${i}`, [...bits.map(b => thin(b, /Rim/.test(b.node) ? 0.4 : 0.35, { error: 0.0022 })), roundTyre(tyre, RIM)], place, place(...hub(i))).part);
});
NAMES.forEach((_, i) => parts.push(assemble(`cal${i}`, joinedBits(of(i, isBrake).flatMap(p => byTint(p, TINTS, trim))).map(b => thin(b, 0.3, { error: 0.003 })), place, place(...hub(i))).part));
const shell = box(Float32Array.from(pieces.filter(p => /Bumper$|Body Shell|Fender$/.test(p.node)).flatMap(p => Array.from(p.pos)))), dims = { len: 4.217 * K, wid: 1.644 * K, h: 1.338 * K };

/** What the file says about each part that opens: where its axis is, which way, how far. */
const rad = d => +(d * Math.PI / 180).toFixed(4), HINGES = { door_l: [[0.775, 0.6, 0.67], 'y', -64], door_r: [[-0.775, 0.6, 0.67], 'y', 64], hood: [[0, 0.905, 0.74], 'x', -48], trunk: [[0, 0.955, -1.6], 'x', 62], pop_l: [[0.503, 0.697, 1.799], 'x', -73], pop_r: [[-0.503, 0.697, 1.799], 'x', -73] };
const list = Object.entries(panels).map(([name, [from, to]]) => { const [[x, y, z], axis, open] = HINGES[name], other = axis === 'y' ? [x, y + 0.3, z] : [x + 0.3, y, z]; return { name, from, to, hinge: [[x, y, z], other].map(p => place(...turn(...p)).map(v => +v.toFixed(3))), open: rad(open) }; });
const count = l => l.reduce((n, p) => n + p.idx.length / 3, 0);
console.log(shell.low.map(v => v.toFixed(3)).join(), shell.high.map(v => v.toFixed(3)).join(), wheels.map(w => Object.values(w).map(v => +v.toFixed(2)).join()).join(' | '), list.map(p => `${p.name} ${p.to - p.from}`).join(', '), parts.map(p => `${p.name} ${p.idx.length / 3}`).join(', '), 'total', count(parts));
writeCar(ID, { dims, wheels, parts, panels: list, picture: await pictures(page, PATH, picture0), lined: true });
const settings = new URL(`../app/data/cars/${ID}.json`, import.meta.url); // the driving counts with the same size and wheels
if (fs.existsSync(settings)) fs.writeFileSync(settings, JSON.stringify({ ...JSON.parse(fs.readFileSync(settings, 'utf8')), dims, mesh: { wheels } }) + '\n');

// ---- The cabin: only what can be seen from the driver's seat, 6 inches up or down, with fine surfaces.
const EYE = turn(0.366, 1.07, -0.27), HEADS = [-0.152, -0.076, 0, 0.076, 0.152].map(up => [EYE[0], EYE[1] + up, EYE[2]]);
const VINYL = { mat: CLOTH.leather, col: col(0.15) }, LOWER = { mat: CLOTH.leather, col: col(0.152) }, HARD = { mat: PLAIN, col: col(0.16) }, RUG = { mat: CLOTH.rug, col: col(0.18, 0.174, 0.165) }, WOVEN = { mat: CLOTH.tweed, col: col(0.52, 0.52, 0.53) }, ROOF = { mat: CLOTH.suede, col: col(0.56, 0.54, 0.505) }, SMOOTH = /Vents|Pods|Clock|Crank|Handle|Shifter|Lighter|Ignition|Stalk|Radio|Cluster/;
const own = { mats: 'Floor Mats', dark: 'Seat Cloth Dark', light: 'Seat Cloth Light' }, sheet = m => Object.keys(own).find(k => own[k] === m);
/** One of our drawings laid on a face the driver looks at: its place from left to right and from top to bottom. */
const facing = (b, name) => { const { low, high } = box(b.pos), [x, y, w, h] = AT[name]; return { ...b, shown: name, uv: Float32Array.from({ length: b.pos.length / 3 * 2 }, (_, i) => { const k = i >> 1; return i % 2 ? (y + (high[1] - b.pos[k * 3 + 1]) / (high[1] - low[1]) * h) / SIZE[1] : (x + (b.pos[k * 3 + 2] - low[2]) / (high[2] - low[2]) * w) / SIZE[0]; }) }; };
/** The loose part of a piece with the most triangles that is at least so wide, and the rest. */
function face(p, wide) {
  const big = chunky({ ...p, uv: p.uv[0] }, wide), key = q => [0, 1, 2].map(j => Math.round(q[j] * 1e5)).join(), at = new Set(); for (let i = 0; i < big.pos.length; i += 3) at.add(key(big.pos.subarray(i, i + 3)));
  const rest = []; for (let t = 0; t < p.idx.length; t += 3) { const i = p.idx[t] * 3; if (!at.has(key(p.pos.subarray(i, i + 3)))) rest.push(p.idx[t], p.idx[t + 1], p.idx[t + 2]); }
  return [big, only({ ...p, uv: p.uv[0] }, rest)];
}
function inside(p) {
  const n = p.node, m = p.material;
  if (n === 'Gauges') return []; // the game draws them
  if (sheet(m)) return [onPattern(whole(p, { mat: RELIEF, col: LOOKS[m].col, shown: sheet(m) })[0], AT[sheet(m)], 1, { size: SIZE })];
  if (m === 'Carpet') return whole(p, RUG);
  if (m === 'Interior Plastic') return whole(p, SMOOTH.test(n) ? HARD : VINYL);
  if (m === 'Interior Plastic Lower') return whole(p, LOWER);
  if (m === 'Interior Details') {
    const plain = q => byTint({ ...q, uv: [q.uv[0]?.length ? q.uv[0] : q.uv] }, DETAILS, ({ c }) => ({ mat: PLAIN, col: tint(c.map(v => Math.max(v, 24))) }));
    if (n === 'Digital Clock') return [facing(whole(p, { mat: PICTURE, col: col(0.02) })[0], 'clock')];
    if (n === 'Heater and AC Controls' || n === 'Radio') { const [front, rest] = face(p, 0.15); return [facing({ ...whole(p, { mat: RELIEF, col: col(0.05) })[0], pos: front.pos, nor: front.nor, idx: front.idx }, n === 'Radio' ? 'radio' : 'heater'), ...plain({ ...p, ...rest })]; }
    return /Card|Panel|Seat Cushion|Backrest/.test(n) ? whole(p, WOVEN) : plain(p);
  }
  return byTint(p, TINTS, q => {
    const { c, metal } = q, t = trim(q);
    if (/Mirror Glass$/.test(n) || n === 'Rear View Mirror' && metal > 0.9 && c[0] > 240) return { mat: METAL, col: col(0.7), glass: true };
    if (n === 'Steering Wheel') return c[0] === 30 ? { mat: CLOTH.leather, col: col(0.13), dense: true } : t;
    if (/Seat( Cushion)?$/.test(n)) return c[0] === 26 ? { mat: CLOTH.leather, col: col(0.135) } : c[0] > 150 && metal < 0.5 ? { mat: PLAIN, col: col(0.42) } : t;
    if (/Headliner/.test(n)) return ROOF;
    if (/Visor|Grab/.test(n)) return c[0] > 100 ? { mat: CLOTH.leather, col: col(0.5, 0.5, 0.49) } : t;
    if (/Belt$/.test(n) && c[0] > 50 && metal < 0.5) return { mat: CLOTH.belt, col: tint(c) };
    if (/Pillar|Roof Rail/.test(n) && c[0] > 50) return { mat: CLOTH.leather, col: col(0.2) };
    if (/Floor Mat/.test(n)) return { mat: CLOTH.rug, col: col(0.12) };
    return t;
  });
}
const partOf = b => (b.node === 'Steering Wheel' ? 'steer' : b.glass ? (b.node === 'Rear View Mirror' ? 'mirror_rear' : b.node.startsWith('FL') ? 'mirror_l' : 'mirror_r') : 'cabin');
/** Of the car around the cabin only what is above the belt line or before the windscreen. */
const nearby = b => { const keep = []; for (let t = 0; t < b.idx.length; t += 3) { const [q, r, s] = [0, 1, 2].map(j => b.idx[t + j]), mean = k => (b.pos[q * 3 + k] + b.pos[r * 3 + k] + b.pos[s * 3 + k]) / 3; if (mean(1) > 0.8 || mean(0) > 0.6) keep.push(q, r, s); } return keep.length ? only(b, keep) : undefined; };
const lining = joinedBits(pieces.filter(p => isInner(p) || /Side Mirror Glass|Door Weatherstrip/.test(p.node)).flatMap(p => inside(p).map(b => ({ ...b, inner: true, part: partOf(b) })))), frame = steady.filter(b => !b.inner && b.mat !== GLASS && !/Side Mirror Glass|Door Weatherstrip/.test(b.node)).map(nearby).filter(Boolean).map(b => ({ ...b, part: 'cabin' })), panes = steady.filter(b => /^(Windshield|.. Door|.. Quarter Window|Rear Window) Glass$/.test(b.node)).map(b => ({ ...b, part: 'cabin' }));
const HOLD = /Mirror|Wheel$/, cabinBits = seenOnly([...lining, ...frame, ...panes], v => HEADS.forEach(h => v.around(h, 1500)), { always: b => /^(steer|mirror)/.test(b.part) }).flatMap(b => {
  if (!b.inner) return [{ ...thin(b, 0.5, { error: 0.0006, hold: b.mat === PAINT || b.mat === COAT }), shown: undefined, mat: b.mat === PICTURE ? PLAIN : b.mat }];
  if (b.shown) return [b];
  return clothed(HOLD.test(b.node) ? thin(b, 0.92, { error: 0.0002 }) : thin(b, 0.8, { error: 0.0004 }));
});

/** The plane through the points of a piece: { mid, n }, n towards the driver. */
function plane(p, use = () => true) {
  const q = []; for (let i = 0; i < p.pos.length; i += 3) if (use(p.pos.subarray(i, i + 3))) q.push([p.pos[i], p.pos[i + 1]]);
  const m = [0, 1].map(j => q.reduce((s, a) => s + a[j], 0) / q.length), xy = q.reduce((s, a) => s + (a[0] - m[0]) * (a[1] - m[1]), 0), yy = q.reduce((s, a) => s + (a[1] - m[1]) ** 2, 0);
  return { mid: m, slope: xy / yy }; // x grows by slope for each metre up
}
const rimOf = byTint(pieces.find(p => p.node === 'Steering Wheel'), TINTS, ({ c }) => (c[0] === 30 ? {} : null))[0], RIMBOX = box(rimOf.pos), wheelPlane = plane(rimOf), LEAN = Math.atan(wheelPlane.slope), HUB = [box(rimOf.pos).mid[0], RIMBOX.mid[1], RIMBOX.mid[2]];
const dial = pieces.find(p => p.node === 'Gauges'), marks = byTint(dial, TINTS, ({ c }) => (c[0] === 231 || c[0] === 225 ? {} : null))[0], back = plane(marks), DIAL = { y: [0.8055, 0.9015], z: [-0.5095, -0.2265] }, dialX = y => back.mid[0] + (y - back.mid[1]) * back.slope + 0.0008;
console.log('wheel', HUB.map(v => v.toFixed(3)).join(), 'leans', (LEAN * 180 / Math.PI).toFixed(1), 'gauges', back, box(dial.pos).low, box(dial.pos).high);
cabinBits.push({ node: 'dials', mat: PICTURE, col: col(0.02), shown: 'gauges', part: 'gauges', pos: Float32Array.of(dialX(DIAL.y[0]), DIAL.y[0], DIAL.z[0], dialX(DIAL.y[0]), DIAL.y[0], DIAL.z[1], dialX(DIAL.y[1]), DIAL.y[1], DIAL.z[1], dialX(DIAL.y[1]), DIAL.y[1], DIAL.z[0]), nor: Float32Array.from({ length: 12 }, (_, i) => (i % 3 ? 0 : -1)), uv: Float32Array.of(0, 0, 1, 0, 1, 1, 0, 1), idx: Uint32Array.of(0, 1, 2, 0, 2, 3) });
// The outer vent of the passenger is open to the back in the file, and the bright road showed through it: a dark wall behind it.
{ const x = 0.602, y = [0.805, 0.905], z = [0.48, 0.64]; cabinBits.push({ node: 'behind the vent', mat: PLAIN, col: col(0.02), part: 'cabin', pos: Float32Array.of(x, y[0], z[0], x, y[0], z[1], x, y[1], z[1], x, y[1], z[0]), nor: Float32Array.from({ length: 12 }, (_, i) => (i % 3 ? 0 : -1)), uv: new Float32Array(8), idx: Uint32Array.of(0, 1, 2, 0, 2, 3) }); }
tell('cabin', cabinBits);
const cabin = ['cabin', 'steer', 'gauges', 'mirror_rear', 'mirror_l', 'mirror_r'].map(name => { const bits = cabinBits.filter(b => b.part === name).map(b => ({ ...b, panel: undefined })), c = place(...(name === 'steer' ? HUB : [0.4, 0.7, 0])); if (!bits.length) throw new Error(`nothing for ${name}`); return { ...assemble(name, bits, place, c).part, c }; });
console.log(cabin.map(p => `${p.name} ${p.idx.length / 3}`).join(', '), 'total', count(cabin));
writeCabin(ID, { eye: place(...EYE), wheel: { at: place(...HUB), axis: [Math.cos(LEAN), -Math.sin(LEAN), 0] }, anchor: place(0.13, 1.14, 0), parts: cabin, picture: await prints(page, file) });
await browser.close();
