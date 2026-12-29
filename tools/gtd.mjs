// Makes the Mustang GTD for the game from Adam's own upload of Ddiaz Design's file: app/data/models/ford_mustang_gtd_2025.* (the car), its small copy, and app/data/cabins/ford_mustang_gtd_2025.* (the inside at full detail).
//   node tools/gtd.mjs 2025_ford_mustang_gtd.glb && node tools/car-shade.mjs ford_mustang_gtd_2025 ford_mustang_gtd_2025-cabin
// The file is not in the repo. "2025 Ford Mustang GTD" by Ddiaz Design, CC BY-NC-SA 4.0. What is ours: materials, grilles, the lit parts of the lamps. docs/file-cars.md.
import { chromium } from 'playwright';
import { CLOTH, GLASS, LIGHT, METAL, PAINT, PICTURE, PLAIN, RELIEF, TAIL, COAT, ready } from './detailed-car.mjs';
import { about, makeCabin, makeCar } from './pictured-car.mjs';

const ID = 'ford_mustang_gtd_2025', col = (r, g = r, b = r) => [r, g, b];
await ready;

const kindOf = m => m.replace(/_Material\d?$/, '').replace(/^F?Ford_MustangGTD_2025_?/, '');
const PICTURED = /^(Grille|Badge|Light|ManufacturerPlate)/;
const picture = {
  size: [2048, 1024], kindOf, mesh: /^GrilleAlpha1A/,
  weaves: [[1100, 600, 256, 256]],
  views: {
    front: { from: 'front', low: [1.2, 0.1, -1.05], high: [2.5, 1, 1.05], at: [0, 0, 1280, 548], kinds: PICTURED },
    back: { from: 'back', low: [-2.5, 0.1, -1.05], high: [-1.9, 1, 1.05], at: [0, 548, 1088, 466], kinds: PICTURED },
    hood: { from: 'top', low: [0.75, 0.6, -0.65], high: [1.75, 1.1, 0.65], at: [1280, 0, 760, 584], kinds: /^Grille/ },
  },
};

const SKIN = { mat: PAINT, col: col(1) }, UNDER = { mat: PLAIN, col: col(0.02) }, PANE = { mat: GLASS, col: col(0.1) }, WEAVE = { mat: COAT, col: col(0.17, 0.17, 0.175), woven: 8 }, PLASTIC = { mat: PLAIN, col: col(0.045) }, AMBER = { mat: LIGHT, col: [0.95, 0.42, 0.04] }, LAMP = { mat: LIGHT, col: [1, 0.98, 0.94] }, RED = { mat: TAIL, col: [0.85, 0.05, 0.04] };
const near = (v, a, b) => v > a && v < b;
/** The inside: behind the windscreen, under the roof. */
const within = ({ c: [x, y, z] }) => near(x, -1.75, 0.95) && near(y, 0.2, 1.285) && Math.abs(z) < 0.8;
const panelOf = b => (near(b.low[0], -0.72, -0.5) && near(b.high[0], 0, 0.72) && Math.abs(b.mid[2]) > 0.75 && b.low[1] > 0.2 ? `door_${b.mid[2] < 0 ? 'l' : 'r'}` : b.low[0] > 0.7 && b.high[0] < 2.26 && b.low[1] > 0.66 && Math.abs(b.mid[2]) < 0.1 && b.size[2] > 1.5 ? 'hood' : b.high[0] < -1.7 && b.low[1] > 0.85 && b.size[2] > 1.3 && Math.abs(b.mid[2]) < 0.1 && b.high[1] < 1.1 ? 'trunk' : undefined);

/** The glass of the door mirrors, a part of their housings. */
const mirrored = ({ b, c, n }) => Math.abs(c[2]) > 0.8 && near(c[0], 0.2, 0.45) && Math.abs(b.mid[1] - 0.99) < 0.03 && n[0] < -0.85;
const on = name => ({ mat: PICTURE, col: col(0.09), shown: name });
/** What becomes of each triangle, by its material. inner: belongs to the cabin. */
const LOOKS = {
  Paint: q => ({ ...SKIN, panel: panelOf(q.b) }),
  Base: () => UNDER,
  Window: () => PANE,
  WindowInside: () => null,
  red_glass: () => RED,
  orange_GLASS: () => AMBER,
  Badge: q => (q.c[0] > 1.2 ? on('front') : null),
  Carbon1: () => WEAVE,
  Carbon1M: q => (within(q) ? { mat: PLAIN, col: col(0.06), inner: true } : WEAVE),
  Textured2: () => ({ mat: METAL, col: [0.52, 0.47, 0.4] }),
  Textured: () => ({ mat: PLAIN, col: col(0.75), inner: true }),
  ManufacturerPlate: () => on('back'),
  Interior: q => ({ mat: PLAIN, col: about(q.col), inner: true }),
  SeatBelt: q => ({ mat: PLAIN, col: about(q.col), inner: true }),
  Coloured: q => (within(q) ? { mat: PLAIN, col: about(q.col), inner: true } : mirrored(q) ? { mat: METAL, col: col(0.7) } : q.light < 0.3 ? PLASTIC : { mat: METAL, col: about(q.col) }),
  Light: ({ c: [x, y, z], light }) => {
    if (y > 1.2 && x < -0.5) return RED; // the third brake light
    if (x > 1.75 && y > 0.55) return light > 0.36 ? LAMP : on('front');
    if (x < -2.1 && y > 0.7) return { mat: PLAIN, col: col(0.2, 0.02, 0.02) }; // behind the red glass
    if (Math.abs(z) > 0.95) return x > 0 ? AMBER : RED;
    if (x < -2.2) return on('back');
    return { mat: PLAIN, col: col(Math.min(0.6, light)), inner: within({ c: [x, y, z] }) };
  },
};
for (const k of ['Alpha1', 'Alpha2', 'Alpha3', 'NoAlpha4', 'NoAlpha5', 'NoAlpha6', 'NoAlpha7']) LOOKS[`Grille${k}`] = q => {
  const [x, y] = q.c;
  if (within(q)) return { mat: k === 'NoAlpha6' ? METAL : PLAIN, col: about(q.col), inner: true };
  return x > 1.3 && y < 0.8 && q.b.size[1] > 0.03 && Math.abs(q.n[0]) > 0.25 ? on('front') : x < -2 ? on('back') : x > 0.75 && y > 0.7 && q.n[1] > 0.5 ? on('hood') : UNDER;
};

const browser = await chromium.launch(), page = await browser.newPage();
const made = await makeCar(page, {
  id: ID, path: process.argv[2], kindOf: m => kindOf(m).replace(/A(_\w+)?$/, '').replace(/^Window$/, 'Window'), picture, looks: LOOKS, tell: process.argv.includes('--tell'),
  wheel: { error: 0.0014, rim: q => (q.light > 0.33 && q.col[0] > q.col[2] * 1.08 ? { mat: METAL, col: [0.6, 0.52, 0.4] } : q.light > 0.25 ? { mat: METAL, col: about(q.col) } : { mat: METAL, col: col(0.06) }), share: 0.785 },
  brake: () => ({ mat: METAL, col: col(0.12) }), badge: () => ({ mat: PLAIN, col: col(0.8) }),
  keep: [[/^Paint/, 1], [/^Window/, 0.7], [/^red|orange/, 0.7], [/^Light/, 0.5], [/^Carbon/, 0.5], [/^Coloured/, 0.35], [/./, 0.5]],
  hinges: { door_l: [[[0.68, 0, -0.93], [0.68, 1, -0.93]], 1.15], door_r: [[[0.68, 0, 0.93], [0.68, 1, 0.93]], -1.15], hood: [[[0.75, 0.96, -1], [0.75, 0.96, 1]], -1], trunk: [[[-1.72, 1.08, -1], [-1.72, 1.08, 1]], 1] },
});

/** The inside, after photos of the real one: black leather with suede in the middle of the seats and on the wheel, visible carbon, grey suede on the doors, titanium paddles. */
const HIDE = { mat: CLOTH.leather, col: col(0.145, 0.143, 0.141) }, SUEDE = { mat: CLOTH.suede, col: col(0.125) }, LINING = { mat: CLOTH.suede, col: col(0.17) }, RUG = { mat: CLOTH.rug, col: col(0.13) }, FIBRE = { mat: CLOTH.carbon, col: col(0.17) }, BELT = { mat: CLOTH.belt, col: col(0.1) }, SOUND = { mat: CLOTH.mesh, col: col(0.12) };
const HARD = { mat: PLAIN, col: col(0.085) }, TITANIUM = { mat: METAL, col: [0.55, 0.53, 0.5] };
const HUB = [0.182, 0.876, -0.3705], LEAN = 18.1 * Math.PI / 180;
const nearly = (b, mid, by = 0.02) => b.mid.every((v, i) => Math.abs(v - mid[i]) < by);
/** The steering wheel with its buttons and paddles; the levers behind it start further forward. */
const steers = b => b.low[0] > 0.08 && b.high[0] < 0.288 && b.low[1] > 0.68 && b.high[1] < 1.06 && Math.abs(b.mid[2] - HUB[2]) < 0.16 && b.size[2] < 0.4;
const turns = q => (steers(q.b) ? { part: 'steer' } : {});
const SCREEN = { y: [0.825, 0.995], z: [-0.545, 0.185] };
const CABIN = {
  Interior: q => {
    const { b, c: [x, y, z], col: own, light, n } = q, t = turns(q), side = Math.abs(z);
    if (nearly(b, [0.17, 1.18, 0]) && b.size[2] > 0.2) return HARD;
    if (nearly(b, [0.4, 0.91, -0.18]) && b.size[2] > 0.6) return n[0] < -0.5 ? { mat: PICTURE, col: col(0.02), shown: 'centre' } : HARD;
    if (!q.flat) return { mat: RELIEF, col: about(own), shown: 'inside', ...t };
    if (t.part) return b.size[1] > 0.12 && b.size[0] < 0.07 && b.size[2] < 0.1 ? { ...TITANIUM, ...t } : b.size[2] > 0.29 ? { ...SUEDE, ...t } : light > 0.3 ? { mat: METAL, col: about(own), ...t } : { ...HARD, ...t };
    if (own[0] > 0.3 && own[1] < 0.15) return { mat: PLAIN, col: about(own) };
    if (b.size[1] > 0.8 && b.size[0] > 0.7 && b.size[0] < 1) return side > 0.26 && side < 0.52 && light < 0.2 ? SUEDE : HIDE; // seats
    if (light > 0.3) return b.size[0] > 1 ? { mat: CLOTH.suede, col: col(0.4) } : light > 0.7 ? { mat: PLAIN, col: col(0.8) } : { mat: METAL, col: col(0.45) };
    if (y > 0.93 && x > 0.3 && side > 0.6) return LINING; // pillars
    return Math.max(...b.size) > 0.25 ? HIDE : HARD;
  },
  Coloured: q => {
    const { b, c: [x, y, z], light, n } = q, t = turns(q);
    if (Math.abs(z) > 0.8) return mirrored(q) ? { ...PLASTIC, part: z < 0 ? 'mirror_l' : 'mirror_r' } : { outside: true };
    if (nearly(b, [0.16, 1.18, 0]) && b.size[2] > 0.2) return { ...PLASTIC, part: 'mirror_rear' };
    if (!within(q)) return { outside: true };
    if (b.size[0] > 1.5 && y > 0.9) return LINING;
    if (b.size[1] < 0.08 && b.low[1] > 1.18 && b.size[2] > 0.3) return LINING; // sun visors
    if (y < 0.62 && b.size[2] > 0.35) return RUG;
    if (t.part) return { mat: METAL, col: about(q.col), ...t };
    return light > 0.3 ? { mat: METAL, col: about(q.col) } : HARD;
  },
  Carbon1M: q => (within(q) ? { ...FIBRE, ...turns(q) } : { outside: true }),
  SeatBelt: q => (q.flat && q.light > 0.3 ? { mat: METAL, col: col(0.5) } : BELT),
  Textured: q => (q.flat ? { mat: PLAIN, col: col(0.75) } : { mat: RELIEF, col: about(q.col), shown: 'label' }),
  Badge: q => (within(q) ? { mat: RELIEF, col: col(0.5), shown: 'horse', ...turns(q) } : { outside: true }),
};
for (const k of ['Alpha1', 'Alpha2', 'Alpha3', 'NoAlpha4', 'NoAlpha5', 'NoAlpha7']) CABIN[`Grille${k}`] = q => {
  const { b } = q;
  if (!within(q)) return { outside: true };
  if (steers(b)) return { ...HARD, part: 'steer' };
  if (nearly(b, [0.57, 0.8, 0], 0.05)) return HIDE; // the top of the dash
  return b.size[1] > 0.15 && Math.abs(b.mid[2]) > 0.65 ? SOUND : HARD;
};
await makeCabin(page, made, {
  id: ID, eye: [-0.42, 1.08, -0.37], looks: CABIN, size: [2048, 2048], hub: HUB, axis: [Math.cos(LEAN), -Math.sin(LEAN), 0], anchor: [0.17, 1.12, 0], tell: process.argv.includes('--tell'),
  sheets: { inside: { at: [0, 0, 1024, 1024], of: 'Interior' }, label: { at: [1024, 0, 512, 512], of: 'Textured' }, horse: { at: [1536, 0, 512, 256], of: 'Badge' } },
  gauges: { x: [0.4305, 0.4305], y: [0.851, 0.979], z: [-0.541, -0.2] },
  flat: { centre: { at: [1024, 512, 1024, 238], low: [SCREEN.y[0], SCREEN.z[0]], high: [SCREEN.y[1], SCREEN.z[1]], draw: (g, w, h) => {
    g.fillStyle = '#030405'; g.fillRect(0, 0, w, h);
    const x0 = w * 0.53, x1 = w * 0.985, y0 = h * 0.07, y1 = h * 0.93, W = x1 - x0;
    const back = g.createLinearGradient(x0, y0, x1, y1); back.addColorStop(0, '#0d1626'); back.addColorStop(1, '#060a12');
    g.fillStyle = back; g.fillRect(x0, y0, W, y1 - y0);
    g.textAlign = 'left'; g.fillStyle = '#dfe6f2'; g.font = '600 13px sans-serif'; g.fillText('TRACK', x0 + 14, y0 + 22); g.textAlign = 'right'; g.fillText('10:24', x1 - 12, y0 + 22);
    g.strokeStyle = '#2c3c58'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0 + 32); g.lineTo(x1, y0 + 32); g.stroke();
    ['Suspension', 'Aero', 'Exhaust', 'Traction'].forEach((name, i) => { const y = y0 + 52 + i * 32; g.textAlign = 'left'; g.fillStyle = '#8b9ab4'; g.font = '13px sans-serif'; g.fillText(name, x0 + 14, y + 5); g.fillStyle = '#1c2a42'; g.fillRect(x0 + 110, y - 4, 130, 8); g.fillStyle = '#e8742c'; g.fillRect(x0 + 110, y - 4, [104, 118, 130, 60][i], 8); });
    const cx = x0 + W * 0.77, cy = y0 + (y1 - y0) * 0.58, r = 62; // g meter
    g.strokeStyle = '#33476a'; for (const k of [1, 0.66, 0.33]) { g.beginPath(); g.arc(cx, cy, r * k, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
    g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(cx + 9, cy - 14, 6, 0, 7); g.fill();
  } } },
});
await browser.close();
