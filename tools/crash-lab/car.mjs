// Makes the car of the crash lab from Adam's file, with every panel, the engine and the inside as pieces of their own: tools/crash-lab/public/coupe.bin
//   node tools/crash-lab/car.mjs 1987_toyota_ae86_trueno_coupe_beams.glb
// The file (11 MB) is not in the repo, see docs/ae86-beams.md. Metres as in the file: x to the left, y up, z forward, 0 between the axles on the ground.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { readGlb } from '../glb-full.mjs';
import { box, only, pixels, ready, thin, weld } from '../detailed-car.mjs';

/** Kinds of surface, as in src/car.js: lacquer, black lacquer, plastic, metal, glass, clear lens, coloured lens, rubber, cloth. */
const LACQUER = 0, TRIM = 1, METAL = 2, GLASS = 3, LENS = 4, RUBBER = 5, CLOTH = 6;
await ready;
const browser = await chromium.launch(), page = await browser.newPage(), file = readGlb(process.argv[2]);
const material = n => file.materials.find(m => m.name === n).pbrMetallicRoughness, pictures = new Map(), picture = async i => { if (!pictures.has(i)) pictures.set(i, await pixels(page, file.picture(i))); return pictures.get(i); };
const TINTS = await picture(material('Trim').baseColorTexture.index), KINDS = await picture(material('Trim').metallicRoughnessTexture.index), DETAILS = await picture(material('Interior Details').baseColorTexture.index);
await browser.close();
const field = (map, u, v) => { const x = Math.min(map.width - 1, Math.floor((u - Math.floor(u)) * map.width)), y = Math.min(map.height - 1, Math.floor((v - Math.floor(v)) * map.height)), k = (y * map.width + x) * 4; return [map.data[k], map.data[k + 1], map.data[k + 2]]; };

const LOOK = { 'Paint White': [LACQUER, 235, 236, 234], 'Paint Black': [LACQUER, 14, 14, 15], Glass: [GLASS, 30, 38, 36], 'Glass Rear': [GLASS, 26, 33, 31], 'Lens Clear': [LENS, 225, 228, 230], 'Lens Smoke': [LENS, 60, 34, 28], 'Lens Amber': [LENS, 235, 120, 20], 'Lens Red': [LENS, 170, 12, 14], 'Lens Red Smoke': [LENS, 110, 10, 12], 'Headlight Bulb': [LENS, 250, 250, 245], Tire: [RUBBER, 17, 17, 18],
  'Interior Plastic': [TRIM, 34, 34, 35], 'Interior Plastic Lower': [TRIM, 40, 40, 41], 'Floor Mats': [CLOTH, 60, 60, 62], 'Seat Cloth Dark': [CLOTH, 30, 31, 34], 'Seat Cloth Light': [CLOTH, 92, 94, 100], Carpet: [CLOTH, 36, 34, 32] };

/** Which part of the car a piece belongs to: the soft body moves each part by its own points. */
const has = (p, n) => p.chain.includes(n), WHEELS = ['FL', 'FR', 'RL', 'RR'];
function groupOf(p) {
  const n = p.node, w = WHEELS.findIndex(k => has(p, `${k} Wheel`));
  if (w >= 0) return `wheel${w}`;
  const hub = WHEELS.findIndex(k => new RegExp(`^${k} (Brake Caliper|Brake Rotor|Brake Dust Shield|Hub|Steering Knuckle|Lower Control Arm|Lower Link|Coil Spring)$`).test(n) || n === `${k} Strut`);
  if (hub >= 0) return `hub${hub}`;
  if (has(p, 'Rear Axle Housing')) return 'axle';
  if (/^(Radiator Hoses|Heater Hoses|Speedometer Cable)$/.test(n)) return 'shell'; // soft: they fold with what they are plugged into
  if (has(p, 'Engine Parts') || n === 'Exhaust Front Pipe') return 'engine';
  for (const [name, g] of [['FL Door', 'doorL'], ['FR Door', 'doorR'], ['Hood', 'hood'], ['Trunk Lid', 'trunk'], ['FL Fender', 'fenderL'], ['FR Fender', 'fenderR'], ['Front Bumper', 'bumperF']]) if (has(p, name)) return g;
  if (/^FL (Fender|Side Marker)/.test(n)) return 'fenderL';
  if (/^FR (Fender|Side Marker)/.test(n)) return 'fenderR';
  if (n === 'Rear Bumper' || n === 'Rear License Plate') return 'bumperR';
  return 'shell';
}
/** Glass by pane, lamps and loose bits by name: they break or come off by themselves. */
const BITS = /Side Mirror|Fog Light|Turn Signal|Side Marker Light|Headlight (Lens|Bulb)|Pop-up Headlight Cover|Front Lip|Wiper$|Antenna|License Plate$|Mud Flap|Tail Light|Garnish|TRUENO Badge|Grille|High Mount|Center Cap|Muffler|Exhaust Tip|Side Moulding$|Rear View Mirror|Washer Bottle|Breather Filter|Trunk Spoiler/;
function bitOf(p) {
  if (/^Glass/.test(p.material)) return p.node;
  const m = p.node.match(BITS); if (!m) return '';
  if (/Side Mirror/.test(p.node)) return p.node.slice(0, 2) + ' Mirror';
  if (/Exhaust Tip|Muffler/.test(p.node)) return 'Muffler';
  if (/TRUENO Badge|Grille/.test(p.node)) return 'Grille';
  return p.node;
}
const AWAY = /Defroster|Screws|Snaps|^Fuel and Brake|Brake (Hose|Lines)|Parking Brake Cables|VIN|Weatherstrip|Lug Nuts|Interior Trim|Dash Wiring|Hood Prop|Stabilizer Link|Trunk (Underseal|Striker)|Striker|Shelf Speakers|Coat Hooks/;
const KEEP = [[/Wheel Rim/, 0.42, 0.0022], [/Tire/, 0.45, 0.002], [/License Plate$/, 0.12, 0.002], [/Steering Wheel/, 0.3, 0.002], [/C-Pillar Trim|Tail Light|Recess|Muffler|Housing/, 0.4, 0.0015], [/Seat$|Seat Cushion/, 0.5, 0.003], [/Coil|Hub|Caliper|Rotor|Knuckle|Strut|Axle|Rack|Shaft|Crossmember|Bar|Tank/, 0.45, 0.002], [/Trunk Interior/, 0.35, 0.002], [/Trim$/, 0.6, 0.001], [/Body Shell|^F[LR] Door$|Fender$|^Hood$/, 0.8, 0.0003], [/Seat Belt|Pedal|Radio|Gauges|Clock|Controls|Lighter|Buckle|Ignition/, 0.3, 0.002], [/Heat Foil|Wiring|Belts|Hoses|Relay/, 0.4, 0.002]];
/** Longest edge of a triangle on what folds, in metres: long ones are cut, or a panel could only bend at its rim. */
const FINE = [[/^(Hood|F[LR] Fender)$/, 0.045], [/^(F[LR] Door|Front Bumper|Body Shell|Rear Bumper|Rear Body Panel)$|^Trunk Lid( Rear Face)?$/, 0.055], [/Stripe|Black Paint|Arch Trim|Skirt|Front Lip|Hood Inner|Pop-up Headlight Lid/, 0.08], [/Engine Bay|Underbody|Door Inner|Drip|Moulding|Undertray|Crossmember/, 0.13], [/Glass$/, 0.12], [/./, 0.25]];
const longest = p => (/^(wheel|hub|engine|axle)/.test(groupOf(p)) ? 1 : FINE.find(([re]) => re.test(p.node))[1]);

const pieces = file.pieces.map(p => ({ ...p, chain: [...p.above, p.node].slice(1), uv: p.uv[0] || new Float32Array(p.pos.length / 3 * 2) })).filter(p => !AWAY.test(p.node));
const out = { pos: [], nor: [], col: [], kind: [], part: [], idx: [] }, parts = [], partIds = new Map(), told = {};
for (const p of pieces) {
  const group = groupOf(p), bit = bitOf(p), key = `${group}|${bit}`;
  if (!partIds.has(key)) { partIds.set(key, parts.length); parts.push({ group, ...(bit && { bit }) }); }
  const id = partIds.get(key), rule = KEEP.find(([re]) => re.test(p.node)), slim = thin({ ...p, tiles: true }, rule ? rule[1] : 1, { error: rule?.[2] ?? 0.001, hold: /Paint/.test(p.material) });
  // colours by the small picture that all small parts share: the same over a triangle
  const lists = new Map(), map = p.material === 'Trim' ? TINTS : p.material === 'Interior Details' ? DETAILS : null;
  for (let t = 0; t < slim.idx.length; t += 3) {
    const [u, v] = [0, 1].map(a => (slim.uv[slim.idx[t] * 2 + a] + slim.uv[slim.idx[t + 1] * 2 + a] + slim.uv[slim.idx[t + 2] * 2 + a]) / 3);
    const look = map ? [map === TINTS && field(KINDS, u, v)[2] > 127 ? METAL : TRIM, ...field(map, u, v).map(c => (map === TINTS ? c : Math.round(c / 20) * 20))] : LOOK[p.material], k = look.join();
    if (!lists.has(k)) lists.set(k, { look, idx: [] });
    lists.get(k).idx.push(slim.idx[t], slim.idx[t + 1], slim.idx[t + 2]);
  }
  for (const { look, idx } of lists.values()) {
    const b = fine(weld({ ...only(slim, idx), uv: undefined }), longest(p)), from = out.kind.length;
    for (let i = 0; i < b.pos.length / 3; i++) {
      out.pos.push(b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]);
      const l = Math.hypot(b.nor[i * 3], b.nor[i * 3 + 1], b.nor[i * 3 + 2]) || 1;
      out.nor.push(...[0, 1, 2].map(j => Math.round(b.nor[i * 3 + j] / l * 127)));
      out.col.push(look[1], look[2], look[3]); out.kind.push(look[0]); out.part.push(id);
    }
    for (const i of b.idx) out.idx.push(from + i);
    told[p.node] = (told[p.node] || 0) + b.idx.length / 3;
  }
}
/** Cuts edges longer than this in half, the same way on both sides of an edge, so no gaps open. */
function fine(b, long) {
  let { pos, nor, idx } = { pos: Array.from(b.pos), nor: Array.from(b.nor), idx: Array.from(b.idx) };
  for (let round = 0; round < 7; round++) {
    const mids = new Map(), length = (a, c) => Math.hypot(pos[a * 3] - pos[c * 3], pos[a * 3 + 1] - pos[c * 3 + 1], pos[a * 3 + 2] - pos[c * 3 + 2]), next = [];
    const mid = (a, c) => { if (length(a, c) <= long) return -1; const k = a < c ? a * 1e7 + c : c * 1e7 + a; if (!mids.has(k)) { mids.set(k, pos.length / 3); for (let j = 0; j < 3; j++) { pos.push((pos[a * 3 + j] + pos[c * 3 + j]) / 2); nor.push((nor[a * 3 + j] + nor[c * 3 + j]) / 2); } } return mids.get(k); };
    for (let t = 0; t < idx.length; t += 3) {
      const v = [idx[t], idx[t + 1], idx[t + 2]], m = [mid(v[0], v[1]), mid(v[1], v[2]), mid(v[2], v[0])], n = m.filter(k => k >= 0).length;
      if (!n) next.push(...v);
      else if (n === 3) next.push(v[0], m[0], m[2], m[0], v[1], m[1], m[2], m[1], v[2], m[0], m[1], m[2]);
      else if (n === 1) { const k = m.findIndex(q => q >= 0), a = v[k], c = v[(k + 1) % 3], d = v[(k + 2) % 3]; next.push(a, m[k], d, m[k], c, d); }
      else { const k = m.findIndex(q => q < 0), a = v[k], c = v[(k + 1) % 3], d = v[(k + 2) % 3], cd = m[(k + 1) % 3], da = m[(k + 2) % 3]; next.push(a, c, cd, a, cd, da, da, cd, d); }
    }
    idx = next;
    if (!mids.size) break;
  }
  return { ...b, pos, nor, idx };
}
/** For packing: numbers that differ little from the one before become small. */
const n = out.kind.length, SCALE = 14000, pos = Int16Array.from(out.pos, v => Math.round(v * SCALE)), buffers = [pos, Int8Array.from(out.nor), Uint8Array.from(out.col), Uint8Array.from(out.kind), Uint8Array.from(out.part)];
if (parts.length > 255) throw new Error('too many parts');
const planes = buffers.map((b, k) => { const w = [3, 3, 3, 1, 1][k], o = new b.constructor(b.length); for (let j = 0; j < w; j++) for (let i = 0, was = 0; i < n; i++) { o[j * n + i] = b[i * w + j] - was; was = b[i * w + j]; } return o; });
const idx = new Uint32Array(out.idx.length); let was = 0; out.idx.forEach((v, i) => { const d = v - was; idx[i] = d < 0 ? -d * 2 - 1 : d * 2; was = v; });
const split = new Uint8Array(idx.length * 3); idx.forEach((v, i) => { split[i] = v; split[idx.length + i] = v >> 8; split[idx.length * 2 + i] = v >> 16; });
const posBytes = new Uint8Array(planes[0].buffer), low = new Uint8Array(posBytes.length); for (let i = 0; i < posBytes.length / 2; i++) { low[i] = posBytes[i * 2]; low[posBytes.length / 2 + i] = posBytes[i * 2 + 1]; }
const head = Buffer.from(JSON.stringify({ points: n, corners: idx.length, scale: SCALE, parts })), size = Buffer.alloc(4); size.writeUInt32LE(head.length);
const zip = gzipSync(Buffer.concat([size, head, low, ...planes.slice(1).map(p => Buffer.from(p.buffer)), split]), { level: 9 });
fs.mkdirSync(new URL('public/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('public/coupe.bin', import.meta.url), zip);
console.log(n, 'points', idx.length / 3, 'triangles', (zip.length / 1e6).toFixed(2), 'MB', parts.length, 'parts', Object.entries(told).sort((a, b) => b[1] - a[1]).slice(0, 45).map(e => e.join(' ')).join(', '));
console.log(parts.map(p => p.group + (p.bit ? ':' + p.bit : '')).join(' | '));
