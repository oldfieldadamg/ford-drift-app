// The outside of the Nissan Silvia S13: which material each piece of the file gets, its lamps, and which of its triangles open with a door, the hood or the trunk.
// In the file's metres (they are the real car's), x to the left, y up, z forward.
import { cut, pipe, rounded } from '../gt40/kit.mjs';
import { surface } from '../bmw/surface.mjs';
import { COAT, GLASS, LIGHT, METAL, PAINT, PICTURE, PLAIN, TAIL } from '../detailed-car.mjs';

const g = (r, h = r, b = r) => [r, h, b];
export const BLACK = { mat: PLAIN, col: g(0.05) }, CHROME = { mat: METAL, col: g(0.78) }, PANE = { mat: GLASS, col: g(0.1) };
const SKIN = { mat: PAINT, col: g(1) }, LOWER = { mat: COAT, col: g(0.4, 0.4, 0.397), shown: 'white' }, AMBER = { mat: LIGHT, col: [0.95, 0.42, 0.04] }, LAMP = { mat: LIGHT, col: [1, 0.98, 0.93] }, RED = { mat: TAIL, col: [0.8, 0.045, 0.035] };

// ---- The shut lines, read off the file's own grooves.
/** The door seen from the side, [z, y]: down its rear edge, along the sill, up its front edge. */
const DOOR = [[-0.62, 0.86], [-0.605, 0.78], [-0.585, 0.65], [-0.565, 0.55], [-0.547, 0.45], [-0.533, 0.4], [-0.525, 0.365], [-0.5, 0.32], [-0.475, 0.29], [-0.46, 0.278], [0.635, 0.275], [0.64, 0.32], [0.655, 0.4], [0.662, 0.47], [0.662, 0.6], [0.655, 0.68], [0.635, 0.745], [0.615, 0.79], [0.593, 0.822], [0.3, 0.87], [-0.62, 0.87]];
/** Half the hood and half the trunk lid seen from above, [z, x]; the trunk also has a piece of the rear end below its edge. */
const HOOD = [[0.867, 0], [0.86, 0.2], [0.84, 0.35], [0.81, 0.5], [0.76, 0.62], [0.7, 0.715], [1, 0.722], [1.4, 0.712], [1.965, 0.65], [2.06, 0.5], [2.075, 0]];
const TRUNK = [[-1.615, 0], [-1.605, 0.3], [-1.58, 0.45], [-1.55, 0.55], [-1.5, 0.655], [-1.55, 0.675], [-1.6, 0.678], [-2.1, 0.655], [-2.3, 0.645], [-2.3, 0]];
const within = (list, a, b) => { let odd = false; for (let i = 0, j = list.length - 1; i < list.length; j = i++) { const [p, q] = list[i], [r, s] = list[j]; if (q > b !== s > b && a < (r - p) * (b - q) / (s - q) + p) odd = !odd; } return odd; };
/** The part that opens at a place of the skin, or nothing. */
export function panelAt([x, y, z]) {
  const out = Math.abs(x), side = x > 0 ? 'l' : 'r';
  if (out > 0.66 && within(DOOR, z, y)) return `door_${side}`;
  if (y > 0.6 && within(HOOD, z, out)) return 'hood';
  if (z < -2.1 ? out < 0.643 && y > 0.783 || out < 0.207 && y > 0.717 : y > 0.72 && within(TRUNK, z, out)) return 'trunk';
  return undefined;
}

// ---- Materials.
const mean = (p, t) => [0, 1, 2].map(j => (p[t[0]][j] + p[t[1]][j] + p[t[2]][j]) / 3);
/** A piece as pieces, one for each part that opens. at: from the middle of a triangle to its part. */
export function byPanel(p, at) {
  const lists = new Map();
  for (let k = 0; k < p.idx.length; k += 3) { const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], name = at(mean(p.pos, t)); if (!lists.has(name)) lists.set(name, []); lists.get(name).push(...t); }
  return [...lists].map(([panel, idx]) => { const now = new Map(), list = idx.map(i => { if (!now.has(i)) now.set(i, now.size); return now.get(i); }), used = [...now.keys()], pick = a => a.map && used.map(i => a[i]); return { ...p, panel, idx: list, pos: pick(p.pos), nor: pick(p.nor), uv: p.uv && pick(p.uv) }; });
}
/** The print of a drawing laid on from the front or from behind, over a rectangle [x0, y0, x1, y1] as one sees it. */
const print = (p, shown, [x0, y0, x1, y1]) => ({ ...p, mat: PICTURE, col: g(0.06), shown, uv: p.pos.map(([x, y]) => [(x - x0) / (x1 - x0), (y1 - y) / (y1 - y0)]) });
const doorGlass = ([x, y, z]) => (z > -0.6 && z < 0.36 && Math.abs(x) > 0.5 && y > 0.8 ? `door_${x > 0 ? 'l' : 'r'}` : undefined);
const mirrorArm = p => (Math.abs(p[0]) > 0.755 && p[1] > 0.8 && p[2] > 0.1 ? `door_${p[0] > 0 ? 'l' : 'r'}` : undefined); // mirror, and the triangle it stands on
const LAMP_TOP = 0.7145, LAMP_CLEAR = 0.402; // the tail lamps: red up to here, and clear from here to the middle
const slant = ([x, y]) => Math.abs(x) - 0.715 - (y - 0.575) * 0.55; // where the corner lamps turn amber

/** One piece of the file as pieces with looks. */
export function looks(p) {
  const { node, material: m } = p, as = (look, at) => (at ? byPanel({ ...p, ...look }, at) : [{ ...p, ...look, panel: undefined }]);
  const skin = q => mirrorArm(q) || panelAt(q);
  if (node === 'Plate') return m === 'Plate' ? byPanel(p, ([, , z]) => (z > 0 ? 'front' : 'back')).map(b => ({ ...print(b, 'plate', b.panel === 'front' ? [-0.164, 0.301, 0.164, 0.467] : [0.164, 0.301, -0.164, 0.467]), panel: undefined })) : as({ mat: METAL, col: g(0.5) });
  if (node === 'TransparentGlasses') {
    if (m === 'TailAlpha') {
      const [low, high] = cut({ ...p }, ([, y]) => y - LAMP_TOP), side = s => ([x]) => s * x;
      const [r, l] = cut(high, side(1));
      return [{ ...low, ...RED }, print(l, 'tail', [0.33, LAMP_TOP, 0.79, 0.77]), print(r, 'tail', [-0.33, LAMP_TOP, -0.79, 0.77])];
    }
    if (m === 'HeadAlpha1') return as(PANE);
    const [bumper, corner] = cut({ ...p }, ([, y]) => y - 0.5), [clear, amber] = cut(corner, slant);
    return [{ ...bumper, ...AMBER }, { ...clear, ...PANE }, { ...amber, ...AMBER }];
  }
  if (node === 'Grille') return [print(p, 'front', [-0.294, 0.531, 0.294, 0.618])];
  if (node === 'Body' || node === 'RearBumper') {
    const own = node === 'Body';
    switch (m) {
      case 'CarPaint': return as(SKIN, own && skin);
      case 'CarPaint2': return as({ ...LOWER, uv: p.pos.map(() => [0.5, 0.5]) }, own && panelAt);
      case 'Plastic.002': return as(BLACK, q => mirrorArm(q) || (q[2] > 0.3 && q[1] > 0.82 ? undefined : panelAt(q)));
      case 'Windows': return as(PANE, doorGlass);
      case 'Mirror': return as({ ...CHROME, col: g(0.8, 0.8, 0.82), name: 'mirror' }, mirrorArm);
      case 'HeadIns2': return as(LAMP);
      case 'HeadlightInside': return as({ mat: METAL, col: g(0.5) });
      case 'HeadInsi': return as({ mat: METAL, col: g(0.32) });
      case 'FrontIndi2': case 'Taillight': return []; // bulbs behind the coloured glass, which is not clear in the game
      case 'PlasticRough': return as(BLACK, () => 'hood'); // the washers
      default: return as({ mat: PLAIN, col: g(0.03) }); // under the car, and below the wipers
    }
  }
  if (node === 'Misc') {
    if (m === 'CarPaint') return as(SKIN, skin);
    if (m === 'ExhD') return as({ mat: PLAIN, col: g(0.015) });
    if (m === 'Exh') return as({ mat: METAL, col: g(0.62) });
    if (m === 'ChromeRough') return as({ mat: METAL, col: g(0.68) }, panelAt);
    const badge = ([x, y]) => (Math.abs(x) < 0.05 && y < 0.81 ? 'trunk' : undefined);
    return as(m === 'Chrome' ? CHROME : BLACK, badge);
  }
  if (node === 'LogoBack') return as({ mat: METAL, col: g(0.66) });
  return as(BLACK); // the wipers
}

/** A piece of a wheel: { ...look, name: rim, tyre or brake, still: does not turn }. No maker's word on the calipers: the real ones have none. */
const WHEEL = {
  Rims: { mat: METAL, col: g(0.68, 0.68, 0.69), name: 'rim' }, 'Rims.001': { mat: METAL, col: g(0.7, 0.7, 0.71), name: 'rim' }, 'RimsDark.001': { mat: PLAIN, col: g(0.05), name: 'rim' }, 'Lugs.001': { mat: METAL, col: g(0.5), name: 'rim' },
  Tyre: { mat: PLAIN, col: g(0.05), name: 'tyre' }, DOut: { mat: METAL, col: g(0.4), name: 'disc' }, DBlackIn: { mat: METAL, col: g(0.16), name: 'disc' }, Dblack: { mat: METAL, col: g(0.12), name: 'disc' }, Caliper: { mat: METAL, col: g(0.26), name: 'caliper', still: true },
};
export const isWheel = p => p.material in WHEEL;
export const wheelLook = p => ({ ...p, ...WHEEL[p.material] });

/** The line around the fuel door, which the file does not have: on the right behind the wheel, 175 x 136 mm in a photo from the side. */
export function fuelDoor(skins) {
  const list = skins.filter(p => p.mat === PAINT && !p.panel), pos = [], nor = [], idx = [];
  for (const p of list) { const from = pos.length / 3; for (const q of p.pos) pos.push(...q); for (const q of p.nor) nor.push(...q); for (const i of p.idx) idx.push(from + i); }
  const at = surface({ pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) }), line = rounded(0.172, 0.134, 0.03, 5, [-1.605, 0.717]).map(([z, y]) => at.hit([-1.2, y, z], [1, 0, 0])?.at).filter(Boolean);
  return pipe('Plate line', [PLAIN, g(0.03)], [...line, line[0]], 0.0013, { seg: 4, smooth: 1 });
}
