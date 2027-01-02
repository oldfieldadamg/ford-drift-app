// The wheels of makers.js as geometry for the car: one piece with a few materials, and the brake behind its open spokes. Loaded when somebody chooses one.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color } from 'three';
import { mounting } from '../../physics/wheel-offset.js';
import { METAL, PLAIN } from '../materials.js';
import { IN_BODY, both, drawnAt, reachOf, roomIn } from './brake-room.js';
import { Skin } from './kit.js';
import { drawn } from './letters.js';
import { PRINTS, makeWheel } from './makers.js';
import { polished } from './polish.js';

export { IN_BODY, both, drawnAt, mounting, reachOf, roomIn };
const IRON = [0.17, 0.17, 0.18], NUT = [0.2, 0.2, 0.22], RUBBER = [0.03, 0.03, 0.03], BLACK = [0.014, 0.014, 0.015], RED = [0.42, 0.02, 0.02], HAT = [0.1, 0.1, 0.11];
/** Cars whose model has calipers on the body, which stay when the wheels go. */
export const CALIPERS = ['ford_mustang_mach1_2021', 'ford_gt_2017', 'ford_gt40_1968', 'chevrolet_corvette_c8', 'f150_raptor_r', 'ford_shelby_gt500_2020', 'porsche_911_turbo_s_2021', 'bmw_525i_e34_1990', 'nissan_silvia_s13_1992', 'toyota_ae86_trueno_coupe_beams'];

/** How much of the sky the paint sees, worked out simply: less down the barrel, in the drillings and on what faces sideways or back. */
function shade({ R, edge, gloom = () => 1 }) {
  const slow = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  return (x, y, z, up) => {
    const r = Math.hypot(x, y), depth = edge - z;
    return r > R - 45 ? 1 - 0.82 * slow(30, 95, depth) : gloom(x, y, z) * (0.45 + 0.55 * slow(-0.2, 0.7, up)) * (1 - 0.5 * slow(35, 110, depth));
  };
}

/** Work's gold is a pale one. */
const PALER = { equip: { '#c9a243': '#d6b568' } };

/** Skins to one geometry. list: [[material, skin, colour or shade()]]: neighbours with the same material become one group. unit: game units in a mm. lipAt: for polish.js, mm. */
function join(list, unit, lipAt) {
  list = list.filter(([, s]) => s.i.length);
  const n = list.reduce((sum, [, s]) => sum + s.p.length / 3, 0), p = new Float32Array(n * 3), dir = new Float32Array(n * 3), c = new Float32Array(n * 3), uv = new Float32Array(n * 2), index = new Uint32Array(list.reduce((sum, [, s]) => sum + s.i.length, 0));
  const geometry = new BufferGeometry(), materials = [];
  let v = 0, i = 0;
  for (const [kind, s, colour] of list) {
    for (let k = 0; k < s.p.length; k++) { p[v * 3 + k] = s.p[k] * unit; dir[v * 3 + k] = s.n[k]; c[v * 3 + k] = !colour ? 1 : colour.length === 3 ? colour[k % 3] : colour(...s.p.slice(k - k % 3, k - k % 3 + 3), s.n[k - k % 3 + 2]); }
    uv.set(s.uv, v * 2);
    if (materials.at(-1) === kind) geometry.groups.at(-1).count += s.i.length;
    else { geometry.addGroup(i, s.i.length, materials.length); materials.push(kind); }
    for (const k of s.i) index[i++] = v + k;
    v += s.p.length / 3;
  }
  for (const [name, a, size] of [['position', p, 3], ['normal', dir, 3], ['color', c, 3], ['uv', uv, 2]]) geometry.setAttribute(name, new BufferAttribute(a, size));
  if (lipAt) { const at = new Float32Array(n * 4); for (let k = 0; k < at.length; k++) at[k] = lipAt[k % 4] * unit; geometry.setAttribute('lipAt', new BufferAttribute(at, 4)); }
  geometry.setIndex(new BufferAttribute(index, 1));
  return { geometry, materials };
}

/** Disc and caliper as large as the rim has room for. They stay where they are on the car when the wheel gets another offset. */
function brake({ R, shape, pad, edge }) {
  const disc = new Skin(), hat = new Skin(), caliper = new Skin(), r = R - 42 - (shape.rim ? 22 : 24), inner = r * 0.62, face = pad - 34, thick = 32;
  disc.turn([[r, face - thick], [r, face - 12], [r - 1, face - 11.5], [r - 1, face - 20.5 + 9], [r, face], [inner, face]], 48, { flip: true });
  for (let k = 0; k < 36; k++) for (const [at, turn] of [[0.71, 0], [0.8, 0.06], [0.9, 0.12]]) { const a = k / 36 * Math.PI * 2 + turn, x = r * at * Math.cos(a), y = r * at * Math.sin(a); if (k % 2 === (at === 0.8 ? 1 : 0)) hat.turn([[3.2, face + 0.4], [0.01, face + 0.4]], 6, { x, y, flip: true }); }
  hat.turn([[inner + 1, face], [inner, face + 1], [inner - 4, pad - 8], [inner - 10, pad - 2], [40, pad - 2]], 36, { flip: true });
  const from = Math.PI - 0.52, to = Math.PI + 0.52, out = r + 17, low = Math.min(face + 27, edge - 60); // behind the axle, over the edge of the disc
  caliper.turn([[r * 0.7, face + 6], [r * 0.71, low - 3], [r * 0.74, low], [r * 0.95, low], [out - 5, low - 5], [out, low - 13], [out, face - thick - 24]], 14, { flip: true, from, to });
  for (const [a, mirror] of [[from, false], [to, true]]) { const c = Math.cos(a), s = Math.sin(a), side = [[r * 0.7, face + 6], [r * 0.74, low], [r * 0.95, low], [out, low - 13], [out, face - thick - 24], [r * 0.7, face - thick - 24]].map(([q, h]) => [q * c, q * s, h]); caliper.sheet([side.slice(0, 3), side.slice(3).reverse()], { flip: mirror }); }
  return { disc, hat, caliper };
}

const pictures = new Map();
function picture(name) {
  if (!pictures.has(name)) pictures.set(name, Object.assign(new CanvasTexture(drawn(name)), { anisotropy: 8 }));
  return pictures.get(name);
}
/** Color of what a lip mirrors at a glance: polished aluminium, and the same anodized. */
const TINT = { polished: '#f4f5f6', black: '#26272a', bronze: '#a9794c' }, FACED = ['equip01', 'xr4'], SATIN = new Color(0.34, 0.34, 0.35); // FACED: wheels whose middle is machined bright
const bright = ({ r, g, b }) => 0.2 * r + 0.7 * g + 0.1 * b;

/**
 * Materials of one set of wheels: satin paint, the lip, the letters, which are light on dark wheels and dark on light ones, and the stickers. kinds: from carMaterials(). finish: '#rrggbb'. style: see makers.js. lip: from LIPS in physics/wheel-look.js. set: '' or a name of its own for a second pair of wheels that looks different.
 * Returns kind => material. lip.center is the color that a polished lip mirrors.
 */
export function volkMaterials(kinds, finish, style, lip = 'polished', set = '') {
  const printed = { alphaTest: 0.35, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, satin = { vertexColors: true, roughness: 0.36, metalness: 0.7, envMapIntensity: 1.7 };
  const paint = kinds.other(`forged${set}`, satin), { letters: words, stickers: labels } = PRINTS[style], own = { paint, cut: kinds.other('wheel-cut', { color: 0xd6d7da, roughness: 0.26, metalness: 0.9, envMapIntensity: 1.5 }) };
  paint.color.set(PALER[style.slice(0, 5)]?.[finish] || finish);
  if (lip === 'paint') own.lip = paint;
  else own.lip = polished(kinds, `lip${set}`, TINT[lip] || TINT.polished, FACED.includes(style) ? SATIN : paint.color, style);
  if (words) { own.letters = kinds.other(`letters-${words}${set}`, { map: picture(words), ...printed }); own.letters.color.setScalar(bright(paint.color) > 0.3 ? 0.05 : 0.8); }
  if (labels) own.stickers = kinds.other(`stickers-${labels}`, { map: picture(labels), ...printed });
  return kind => own[kind] || kinds[kind];
}

/** Of a lip: radius of its inside, height of the rim's edge and of the disc behind it, and the radius where the disc begins. */
function lipOf({ lip: { p }, R, edge, shape }) {
  let least = R;
  for (let k = 0; k < p.length; k += 3) least = Math.min(least, Math.hypot(p[k], p[k + 1]));
  return [R - 24, edge, edge - shape.sunk, least];
}

/** One wheel and its brake: { wheel, caliper, tris }, each { geometry, materials }. size: as in tyre-size.js. on: from mounting(). style: see makers.js. unit: game units in a mm. fine: see te37.js. brakes: false where the car's model has calipers of its own. room: for those, from roomIn() in brake-room.js. */
export function volkWheel(size, on, unit, { style, fine = 0.5, brakes = true, room } = {}) {
  const w = makeWheel({ style, d: size[2], j: size[3], et: on.et, lugs: on.lugs, pcd: on.pcd, fine, ...(room && { room }) }), b = brake(w), more = (kind, to) => (w.more || []).filter(([k]) => k === kind).map(([, skin, colour]) => [to, skin, colour]);
  const wheel = join([['paint', w.paint, shade(w)], ['lip', w.lip], ['cut', w.cut || new Skin()], [w.black ? PLAIN : METAL, w.steel, w.black ? BLACK : NUT], ...more('metal', METAL), [METAL, b.disc, IRON], [PLAIN, w.dark, RUBBER], ...more('plain', PLAIN), [PLAIN, b.hat, HAT], ['letters', w.letters], ['stickers', w.stickers]], unit, w.lip.p.length && lipOf(w));
  return { wheel, caliper: brakes ? join([[PLAIN, b.caliper, RED]], unit) : undefined, shape: w.shape };
}
