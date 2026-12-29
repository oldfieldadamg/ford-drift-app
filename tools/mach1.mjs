// Makes the Mustang Mach 1 for the game from Adam's own upload of Ddiaz Design's file: app/data/models/ford_mustang_mach1_2021.* (the car), its small copy, and app/data/cabins/ford_mustang_mach1_2021.* (the inside at full detail).
//   node tools/mach1.mjs 2021_ford_mustang_mach_1.glb && node tools/car-shade.mjs ford_mustang_mach1_2021 ford_mustang_mach1_2021-cabin
// The file is not in the repo. "2021 Ford Mustang Mach 1" by Ddiaz Design, CC BY-NC-SA 4.0. What is ours: materials, the lit parts of the lamps, the screens. docs/file-cars.md.
import { chromium } from 'playwright';
import { CLOTH, COAT, GLASS, LIGHT, METAL, PAINT, PICTURE, PLAIN, RELIEF, TAIL, ready } from './detailed-car.mjs';
import { about, makeCabin, makeCar, plug } from './pictured-car.mjs';

const ID = 'ford_mustang_mach1_2021', NAME = 'Ford_MustangMach1_2021', col = (r, g = r, b = r) => [r, g, b], TELL = process.argv.includes('--tell');
await ready;

const kindOf = m => m.replace(/_Material\d?$/, '').replace(/^.*Mach1_2021_?/, '').replace(/A(_\w+)?$/, '').replace(/^RED_GLASS$/, 'red_glass');
const PICTURED = /^(Grille|Light|ManufacturerPlate)/;
const picture = {
  size: [2048, 1024], kindOf, carve: { Badge: [150, 150, 154] },
  views: {
    front: { from: 'front', low: [1.72, 0.2, -1.02], high: [2.5, 0.85, 1.02], at: [0, 0, 1400, 446], kinds: PICTURED },
    back: { from: 'back', low: [-2.5, 0.2, -1.02], high: [-1.85, 0.98, 1.02], at: [0, 446, 1500, 574], kinds: PICTURED },
    hood: { from: 'top', low: [0.88, 0.6, -0.74], high: [2.02, 1.1, 0.74], at: [1400, 0, 560, 431], kinds: /^Grille/ },
    left: { from: 'left', low: [0.78, 0.65, -0.95], high: [0.95, 0.75, -0.85], at: [1500, 446, 272, 160], kinds: /^Badge/, light: 0.1 },
    right: { from: 'right', low: [0.78, 0.65, 0.85], high: [0.95, 0.75, 0.95], at: [1772, 446, 272, 160], kinds: /^Badge/, light: 0.1 },
    horse: { from: 'front', low: [2.25, 0.555, -0.14], high: [2.4, 0.665, 0.1], at: [1808, 606, 236, 108], kinds: /^Badge/ },
    mark: { from: 'back', low: [-2.3, 0.79, -0.1], high: [-2.18, 0.87, 0.1], at: [1808, 720, 236, 94], kinds: /^Badge/ },
  },
  sheets: { stripe: { at: [1500, 606, 300, 300], material: 'Paint', times: 10 } },
};

const SKIN = { mat: PAINT, col: col(1) }, UNDER = { mat: PLAIN, col: col(0.02) }, PANE = { mat: GLASS, col: col(0.1) }, PLASTIC = { mat: PLAIN, col: col(0.045) }, AMBER = { mat: LIGHT, col: [0.95, 0.5, 0.1] }, RED = { mat: TAIL, col: [0.6, 0.02, 0.02] }, LAMP = { mat: LIGHT, col: col(0.9) };
const near = (v, a, b) => v > a && v < b, nearly = (b, mid, by = 0.02) => b.mid.every((v, i) => Math.abs(v - mid[i]) < by);
/** The inside: behind the windscreen, under the roof. */
const within = ({ c: [x, y, z] }) => near(x, -1.75, 0.95) && near(y, 0.2, 1.3) && Math.abs(z) < 0.84;
const panelOf = b => (near(b.low[0], -0.72, -0.5) && near(b.high[0], 0, 0.8) && Math.abs(b.mid[2]) > 0.75 && b.low[1] > 0.2 ? `door_${b.mid[2] < 0 ? 'l' : 'r'}` : near(b.low[0], 0.7, 0.85) && b.high[0] < 2.3 && b.low[1] > 0.6 && Math.abs(b.mid[2]) < 0.1 && b.size[2] > 1.2 ? 'hood' : undefined);
/** The glass of the door mirrors, a part of their housings. */
const mirrored = ({ b, c, n }) => Math.abs(c[2]) > 0.8 && near(c[0], 0.25, 0.4) && Math.abs(b.mid[1] - 1) < 0.03 && b.size[1] < 0.2 && n[0] < -0.8;
const on = name => ({ mat: PICTURE, col: col(0.09), shown: name });
const LOOKS = {
  Paint: q => {
    const panel = panelOf(q.b);
    if (!q.flat) return { mat: COAT, col: col(0.35), shown: 'stripe', panel };
    return q.light > 0.7 ? { ...SKIN, panel } : { mat: COAT, col: Math.max(...q.col) - Math.min(...q.col) > 0.06 ? [0.85, 0.32, 0.08] : about(q.col, 0.02), panel }; // black stripes with an orange line
  },
  Base: () => UNDER,
  Window: () => PANE,
  WindowInside: () => null,
  red_glass: () => RED,
  Badge: q => (within(q) ? null : q.c[0] > 1.2 ? on('horse') : q.c[0] < -1.2 ? on('mark') : on(q.c[2] < 0 ? 'left' : 'right')),
  ManufacturerPlate: () => on('back'),
  Interior: q => ({ mat: PLAIN, col: about(q.col), inner: true }),
  InteriorTilling: () => ({ mat: PLAIN, col: col(0.12), inner: true }),
  Textured: () => ({ mat: PLAIN, col: col(0.15), inner: true }),
  SeatBelt: q => ({ mat: PLAIN, col: about(q.col), inner: true }),
  Engine: q => (within(q) ? { mat: METAL, col: about(q.col), inner: true } : null), // only the knob of the gear lever: the engine stays under its hood
  Coloured: q => (within(q) ? { mat: PLAIN, col: about(q.col), inner: true } : mirrored(q) ? { mat: METAL, col: col(0.7) } : q.b.mid[0] < -1.9 && q.b.mid[1] < 0.4 && q.b.size[2] < 0.3 && q.b.size[0] > 0.1 ? { mat: METAL, col: col(0.3) } : PLASTIC),
  Light: ({ b, c: [x, y, z], light }) => {
    if (y > 1.2) return RED; // the third brake light
    if (x > 1.72) return on('front');
    if (x < -1.98 && y > 0.65) return light > 0.5 ? { mat: PLAIN, col: [0.35, 0.03, 0.03] } : { mat: PLAIN, col: col(0.06, 0.01, 0.01) }; // behind the red glass
    if (Math.abs(z) > 0.95) return x > 0 ? AMBER : RED;
    if (x < -2.2 && Math.abs(z) < 0.2) return on('back');
    return { mat: PLAIN, col: col(0.2, 0.02, 0.02), inner: within({ c: [x, y, z] }) };
  },
};
for (const k of [1, 2, 3, 4]) LOOKS[`Grille${k}`] = q => {
  const [x, y] = q.c;
  if (within(q)) return { mat: PLAIN, col: col(0.08), inner: true };
  return x > 1.95 && y < 0.8 && Math.abs(q.n[0]) > 0.2 ? on('front') : x < -1.95 ? on('back') : x > 0.88 && y > 0.8 && q.n[1] > 0.5 ? on('hood') : UNDER;
};

const browser = await chromium.launch(), page = await browser.newPage();
const made = await makeCar(page, {
  id: ID, path: process.argv[2], kindOf, picture, looks: LOOKS, tell: TELL,
  wheel: { rim: q => ({ mat: METAL, col: q.light > 0.3 ? about(q.col) : col(0.07) }), share: 0.785 },
  brake: () => ({ mat: PLAIN, col: [0.8, 0.33, 0.06] }), badge: () => ({ mat: PLAIN, col: col(0.8) }),
  keep: [[/^Paint/, 1], [/^Window/, 0.7], [/^red/, 0.7], [/^Light/, 0.5], [/^Coloured/, 0.4], [/./, 0.6]],
  hinges: { door_l: [[[0.72, 0, -0.93], [0.72, 1, -0.93]], 1.15], door_r: [[[0.72, 0, 0.93], [0.72, 1, 0.93]], -1.15], hood: [[[0.78, 0.98, -1], [0.78, 0.98, 1]], -1] },
});

/** The inside, after photos of the real one: ebony leather with grey accents, ribbed cloth in the middle of the seats, a dark metal strip across the dash, the white ball of the gear lever. */
const HIDE = { mat: CLOTH.leather, col: col(0.145, 0.143, 0.141) }, PALE = { mat: CLOTH.leather, col: col(0.42, 0.415, 0.41) }, LINING = { mat: CLOTH.tweed, col: col(0.2) }, RUG = { mat: CLOTH.rug, col: col(0.13) }, BELT = { mat: CLOTH.belt, col: col(0.1) }, SOUND = { mat: CLOTH.mesh, col: col(0.12) }, INSERT = { mat: CLOTH.holes, col: col(0.13) };
const HARD = { mat: PLAIN, col: col(0.085) }, SILVER = { mat: METAL, col: col(0.5) };
const HUB = [0.234, 0.89, -0.365], LEAN = 18.6 * Math.PI / 180;
/** The steering wheel with its buttons; the levers behind it start further forward. */
const steers = b => b.low[0] > 0.12 && b.high[0] < 0.36 && b.low[1] > 0.69 && b.high[1] < 1.09 && Math.abs(b.mid[2] - HUB[2]) < 0.12 && b.size[2] < 0.4;
const turns = q => (steers(q.b) ? { part: 'steer' } : {});
const CABIN = {
  Interior: q => {
    const { b, c: [x, y, z], col: own, light } = q, t = turns(q), side = Math.abs(z);
    if (nearly(b, [0.41, 0.75, 0], 0.03) && b.size[2] > 0.25 && own[2] < 0.085) return { mat: PICTURE, col: col(0.02), shown: 'centre' };
    if (nearly(b, [0.24, 1.19, 0]) && b.size[2] > 0.2) return HARD;
    if (!q.flat) return { mat: RELIEF, col: about(own), shown: 'inside', ...t };
    if (t.part) return b.size[2] > 0.29 && light < 0.3 ? { ...HIDE, ...t } : light > 0.3 ? { ...SILVER, ...t } : { ...HARD, ...t };
    if (own[0] > 0.3 && own[1] < 0.2 || own[2] > 0.3 && own[1] < 0.2) return { mat: PLAIN, col: about(own) };
    if (light > 0.7) return Math.max(...b.size) > 0.3 && b.size[0] > 0.3 ? PALE : { mat: PLAIN, col: col(b.size[1] < 0.02 ? 0.42 : 0.75) };
    if (light > 0.3) return x < -0.05 && Math.max(...b.size) > 0.3 && b.size[0] < 1 ? PALE : SILVER;
    if (y > 1.02 && b.size[0] > 1.5 || b.size[1] < 0.09 && b.low[1] > 1.18 && b.size[2] > 0.3) return LINING; // roof, pillars, sun visors
    if (y < 0.42 && x > 0.1 || b.size[1] < 0.07 && b.size[2] > 0.35 && y < 0.5) return RUG;
    return Math.max(...b.size) > 0.25 ? HIDE : HARD;
  },
  InteriorTilling: () => INSERT,
  Textured: () => ({ mat: METAL, col: col(0.13, 0.128, 0.13) }),
  Coloured: q => {
    const { b, c: [, , z] } = q, t = turns(q);
    if (Math.abs(z) > 0.84) return mirrored(q) ? { ...PLASTIC, part: z < 0 ? 'mirror_l' : 'mirror_r' } : { outside: true };
    if (nearly(b, [0.22, 1.19, 0]) && b.size[2] > 0.2) return { ...PLASTIC, part: 'mirror_rear' };
    return within(q) ? { ...HARD, ...t } : { outside: true };
  },
  SeatBelt: q => (q.flat && q.light > 0.3 ? SILVER : BELT),
  Badge: q => (within(q) ? { mat: RELIEF, col: col(0.12), shown: 'badge', ...turns(q) } : { outside: true }),
  Engine: q => (within(q) ? { mat: PLAIN, col: q.light > 0.6 ? col(0.85) : about(q.col) } : null),
};
for (const k of [1, 2, 3, 4]) CABIN[`Grille${k}`] = q => (within(q) ? SOUND : { outside: true });
await makeCabin(page, made, {
  id: ID, eye: [-0.38, 1.075, -0.37], looks: CABIN, size: [2048, 2048], hub: HUB, axis: [Math.cos(LEAN), -Math.sin(LEAN), 0], anchor: [0.22, 1.13, 0], tell: TELL,
  sheets: { inside: { at: [0, 0, 1024, 1024], of: 'Interior', dim: [0, 0.855, 1, 1, 0.5] }, badge: { at: [1024, 512, 512, 512], of: 'Badge', carve: [[165, 165, 168], [24, 24, 25]] } }, more: [plug(0.6, [0.8, -0.2], [0.955, 0.75])],
  gauges: { x: [0.5285, 0.5135], y: [0.844, 0.945], z: [-0.4995, -0.2285] },
  flat: { centre: { at: [1024, 0, 768, 448], draw: (g, w, h) => {
    g.fillStyle = '#04060a'; g.fillRect(0, 0, w, h);
    const u = w / 768, words = (t, x, y, size, c, align = 'left', weight = 400) => { g.fillStyle = c; g.textAlign = align; g.font = `${weight} ${size * u}px sans-serif`; g.fillText(t, x * u, y * u); };
    const back = g.createLinearGradient(0, 0, 0, h); back.addColorStop(0, '#10233c'); back.addColorStop(1, '#060b14'); g.fillStyle = back; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(4,8,14,.75)'; g.fillRect(0, 0, w, 52 * u); g.fillRect(0, h - 72 * u, w, 72 * u);
    words('72\u00b0', 20, 37, 28, '#cfe0f5'); words('10:24', 384, 37, 30, '#fff', 'center', 600); words('72\u00b0', 748, 37, 28, '#cfe0f5', 'right');
    words('DRIFT FM', 384, 150, 44, '#fff', 'center', 600); words('Night Drive', 384, 196, 30, '#9db6d6', 'center');
    g.fillStyle = '#26405f'; g.fillRect(160 * u, 240 * u, 448 * u, 8 * u); g.fillStyle = '#4aa3ff'; g.fillRect(160 * u, 240 * u, 180 * u, 8 * u);
    ['Audio', 'Climate', 'Phone', 'Nav', 'Apps', 'Settings'].forEach((t, i) => words(t, 64 + i * 128, 448 - 28, 23, i ? '#9db6d6' : '#4aa3ff', 'center', 600));
  } } },
});
await browser.close();
