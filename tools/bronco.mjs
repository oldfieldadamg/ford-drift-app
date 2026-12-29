// Makes the Bronco for the game from Adam's own upload of Casacade Models' file: app/data/models/ford_bronco_4dr_2022.* (the car), its small copy, and app/data/cabins/ford_bronco_4dr_2022.* (the inside at full detail).
//   node tools/bronco.mjs ford_bronco_4dr_2022.glb && node tools/car-shade.mjs ford_bronco_4dr_2022 ford_bronco_4dr_2022-cabin
// The file is not in the repo. By Casacade Models, CC BY 4.0. It has no pictures: materials, screens and the signs on the buttons are ours. docs/file-cars.md.
import { chromium } from 'playwright';
import { CLOTH, GLASS, LIGHT, METAL, PAINT, PICTURE, PLAIN, RELIEF, TAIL, ready, box, cut } from './detailed-car.mjs';
import { makeCabin, makeCar } from './pictured-car.mjs';
import { K, readBronco } from './bronco-read.mjs';

const ID = 'ford_bronco_4dr_2022', col = (r, g = r, b = r) => [r, g, b], TELL = process.argv.includes('--tell');
await ready;

const near = (v, a, b) => v > a && v < b, nearly = (b, mid, by = 0.02) => b.mid.every((v, i) => Math.abs(v - mid[i]) < by);
const SKIN = { mat: PAINT, col: col(1) }, TRIM = { mat: PLAIN, col: col(0.075, 0.076, 0.08) }, ROOF = { mat: PLAIN, col: col(0.1, 0.101, 0.106) }, UNDER = { mat: PLAIN, col: col(0.035) }, PANE = { mat: GLASS, col: col(0.1) }, STEEL = { mat: METAL, col: col(0.45) }, RED = { mat: TAIL, col: [0.6, 0.02, 0.02] }, AMBER = { mat: LIGHT, col: [0.95, 0.5, 0.1] }, LAMP = { mat: LIGHT, col: col(0.92) };
/** The inside: behind the windscreen, under the roof. */
const within = ({ c: [x, y, z] }) => near(x, -1.98, 0.95) && near(y, 0.55, 1.845) && Math.abs(z) < (y > 1.3 ? 0.8 - (y - 1.3) * 0.22 : 0.75);
/** The parts that open: doors, hood and the gate at the back. */
const PANELS = [['door', [0.38, 0.93]], ['door_r', [-0.57, 0.97]]];
const panelOf = b => {
  if (nearly(b, [1.65, 1.25, 0], 0.03)) return 'hood';
  if (nearly(b, [-1.87, 1.07, 0], 0.03)) return 'trunk';
  const door = Math.abs(b.mid[2]) > 0.7 && PANELS.find(([, [x, y]]) => Math.abs(b.mid[0] - x) < 0.03 && Math.abs(b.mid[1] - y) < 0.03 && b.size[0] < 1.2);
  return door ? `${door[0]}${door[0] === 'door' ? '_' : ''}${b.mid[2] < 0 ? 'l' : 'r'}` : undefined;
};
/** The glass of the door mirrors. */
const mirrored = ({ b, c, n }) => Math.abs(c[2]) > 0.86 && near(c[0], 0.6, 0.8) && near(c[1], 1.28, 1.52) && n[0] < -0.85 && b.size[1] > 0.12;
const LOOKS = {
  Carbonized_Grey: q => (q.c[0] > 2.05 && q.b.size[1] < 0.12 && q.b.size[2] < 0.3 ? { mat: PLAIN, col: col(0.8) } : { ...SKIN, panel: panelOf(q.b) }), // the letters are light on the real one
  black: q => {
    const [x, y] = q.c;
    if (within(q)) return { mat: PLAIN, col: col(0.05), inner: true };
    if (mirrored(q)) return { mat: METAL, col: col(0.7) };
    return y < 0.52 && near(x, -2.0, 2.0) && Math.abs(q.c[2]) < 0.8 ? UNDER : y > 1.3 && x < 0.62 ? ROOF : TRIM;
  },
  logo: q => (within(q) ? { mat: METAL, col: col(0.3), inner: true } : q.c[0] > 2 && q.c[1] > 0.85 ? { mat: METAL, col: col(0.12) } : { mat: METAL, col: col(0.22) }),
  seats_paint: () => ({ mat: PLAIN, col: col(0.12), inner: true }),
  ceinture2: () => ({ mat: PLAIN, col: col(0.09), inner: true }),
  vitres_exterieur: () => PANE,
  glasswindows2: () => PANE,
  Signals: () => AMBER,
  Color_M03: () => ({ mat: PLAIN, col: col(0.62) }),
  dinghyblack: () => ({ mat: PLAIN, col: col(0.25, 0.02, 0.02) }),
  Brake_disk_380_272: () => STEEL,
  smallspecmap: q => (within(q) ? { mat: METAL, col: col(0.6), inner: true } : q.c[0] < 1.9 ? { mat: METAL, col: col(0.6) } : Math.abs(q.b.mid[2]) < 0.4 && q.b.size[2] < 0.2 ? { mat: PLAIN, col: col(0.88) } : LAMP),
  lights_red: () => RED,
  red2: () => RED,
  tyrewallblack: () => STEEL,
  material: q => (q.c[0] > 0 ? null : { mat: PLAIN, col: col(0.8) }),
};

const browser = await chromium.launch(), page = await browser.newPage(), file = readBronco(process.argv[2]);
const made = await makeCar(page, {
  id: ID, file, fixed: K, looks: LOOKS, tell: TELL,
  wheel: { rim: q => (q.b.size[0] > 0.4 && q.b.mid[2] ** 2 > 0.76 ? { mat: METAL, col: col(0.17) } : q.b.size[0] > 0.4 || q.b.size[0] > 0.15 && Math.abs(q.b.mid[2]) < 0.84 ? { mat: METAL, col: col(0.3) } : { mat: METAL, col: col(0.12) }), share: 0.575 },
  brake: q => (q.b.mid && /./.test('x') && q.b.size[1] > 0.3 && q.b.size[0] < 0.15 ? STEEL : { mat: METAL, col: col(0.1) }), axle: () => ({ mat: PLAIN, col: col(0.06) }),
  keep: [[/^Carbon/, 1], [/^vitres|^glass/, 0.8], [/^black/, 0.75], [/./, 0.8]], error: 0.0009,
  hinges: {
    door_l: [[[0.9, 0, -0.86], [0.9, 1, -0.86]], 1.2], door_r: [[[0.9, 0, 0.86], [0.9, 1, 0.86]], -1.2], door_rl: [[[-0.14, 0, -0.86], [-0.14, 1, -0.86]], 1.2], door_rr: [[[-0.14, 0, 0.86], [-0.14, 1, 0.86]], -1.2],
    hood: [[[1.05, 1.32, -1], [1.05, 1.32, 1]], -1], trunk: [[[-1.95, 0, 0.6], [-1.95, 1, 0.6]], 1.4],
  },
});

/** The inside, after photos of the Wildtrak: all of it black and grained, ribbed seats, a dark grey metal face across the dash with BRONCO on it, blue in the grab handle, silver at the foot of the steering wheel. */
const HIDE = { mat: CLOTH.leather, col: col(0.135, 0.134, 0.133) }, GRAIN = { mat: CLOTH.leather, col: col(0.092, 0.092, 0.094) }, RIBS = { mat: CLOTH.leather, col: col(0.19, 0.188, 0.185) }, HEAD = { mat: CLOTH.tweed, col: col(0.17, 0.17, 0.172) }, RUG = { mat: CLOTH.rug, col: col(0.1) }, BELT = { mat: CLOTH.belt, col: col(0.1) };
const HARD = { mat: PLAIN, col: col(0.06) }, DARK = { mat: PLAIN, col: col(0.04) }, FACE = { mat: METAL, col: col(0.24, 0.243, 0.25) }, SILVER = { mat: METAL, col: col(0.5) };
const HUB = [0.446, 1.29, -0.384], LEAN = 23.6 * Math.PI / 180;
/** The steering wheel with its buttons; what holds it starts further forward. */
const steers = b => b.low[0] > 0.34 && b.high[0] < 0.56 && b.low[1] > 1.1 && b.high[1] < 1.48 && Math.abs(b.mid[2] - HUB[2]) < 0.16 && b.size[2] < 0.4;
const CABIN = {
  black: q => {
    const { b, c: [x, y, z] } = q, [w, h, d] = b.size, t = steers(b) ? { part: 'steer' } : {};
    if (Math.abs(z) > 0.8) return mirrored(q) ? { ...TRIM, part: z < 0 ? 'mirror_l' : 'mirror_r' } : { outside: true };
    if (nearly(b, [0.64, 1.62, 0]) && q.count < 20) return { ...DARK, part: 'mirror_rear' };
    if (nearly(b, [0.627, 1.279, 0], 0.01) && d > 0.2) return { mat: PICTURE, col: col(0.02), shown: 'centre' };
    if (nearly(b, [0.688, 1.321, -0.383], 0.01) || nearly(b, [0.683, 1.312, -0.463], 0.01)) return null; // the working gauges take the place of the glass and the dial behind it
    if (!within(q)) return { outside: true };
    if (q.count <= 30 && near(b.mid[0], 0.54, 0.565) && near(b.mid[1], 1.08, 1.165) && Math.abs(b.mid[2]) < 0.115) return { mat: RELIEF, col: col(0.06), shown: 'climate' };
    if (t.part && q.count < 30 && q.n[0] < -0.5) return { mat: RELIEF, col: col(0.06), shown: 'wheel', ...t };
    if (t.part) return y < 1.215 && b.size[2] > 0.25 || nearly(b, [0.42, 1.3, -0.38], 0.025) && d < 0.06 ? { ...SILVER, ...t } : { ...HARD, ...t };
    if (nearly(b, [0.67, 1.27, 0.19], 0.03)) return FACE;
    if (nearly(b, [-0.67, 1.62, 0], 0.05)) return HEAD;
    if (nearly(b, [0.53, 1.71, z < 0 ? -0.34 : 0.34], 0.04) && d > 0.35) return HEAD;
    if (nearly(b, [0.52, 1, 0.13], 0.03)) return FACE;
    if (w > 0.9 && y > 1.2) return GRAIN; // pillars and the frame of the roof
    return Math.max(w, h, d) > 0.3 ? HARD : DARK;
  },
  Carbonized_Grey: q => {
    const { b, c: [x, , z] } = q;
    if (nearly(b, [0.52, 1, 0.13], 0.03)) return { mat: PLAIN, col: [0.05, 0.22, 0.5] };
    if (nearly(b, [0.32, 1.01, -0.05], 0.03)) return SILVER;
    if (nearly(b, [0.42, 1.14, z < 0 ? -0.7 : 0.7], 0.03) || nearly(b, [0.656, 1.286, z < 0 ? -0.64 : 0.64], 0.03)) return FACE;
    return near(x, 0.6, 0.63) && near(z, 0.25, 0.53) ? { mat: METAL, col: col(0.62) } : { outside: true }; // BRONCO on the dash
  },
  logo: q => (within(q) ? { mat: METAL, col: col(0.75), ...(steers(q.b) ? { part: 'steer' } : {}) } : { outside: true }),
  smallspecmap: q => (within(q) ? { ...SILVER, ...(steers(q.b) ? { part: 'steer' } : {}) } : { outside: true }),
  seats_paint: q => {
    const { b, c: [x, y, z] } = q, [, h, d] = b.size, t = steers(b) ? { part: 'steer' } : {};
    if (t.part) return { ...HIDE, ...t };
    if (b.size[0] > 2) return y < 0.95 && Math.abs(z) < 0.72 && (x > 0.1 || q.n[1] > 0.3) ? RUG : GRAIN;
    if (nearly(b, [0.18, 0.85, z < 0 ? -0.37 : 0.37], 0.04) || nearly(b, [0.21, 0.85, z < 0 ? -0.37 : 0.37], 0.03) && Math.abs(z - Math.sign(z) * 0.37) < 0.135 && q.n[1] > 0.2) return RIBS;
    if (nearly(b, [0.68, 1.37, 0], 0.03)) return HIDE;
    if (nearly(b, [0.66, 1.19, 0.19], 0.03) || nearly(b, [0.66, 1.19, -0.57], 0.03)) return GRAIN;
    if (Math.abs(b.mid[2]) > 0.6 && h > 0.4 || nearly(b, [0.45, 0.97, 0], 0.03) || nearly(b, [0.56, 1.12, 0], 0.03)) return GRAIN; // doors, console and the panel of the climate: grained hard plastic
    return Math.max(...b.size) > 0.09 || d > 0.2 ? HIDE : HARD;
  },
  ceinture2: () => BELT,
};
await makeCabin(page, made, {
  id: ID, eye: [-0.166, 1.35, -0.384], looks: CABIN, size: [2048, 1280], hub: HUB, axis: [Math.cos(LEAN), -Math.sin(LEAN), 0], anchor: [0.62, 1.6, 0], tell: TELL, sheets: {},
  gauges: { x: [0.66, 0.708], y: [1.265, 1.376], z: [-0.534, -0.231] },
  flat: {
    centre: { at: [0, 0, 1024, 552], draw: (g, w, h) => {
      const words = (t, x, y, size, c, align = 'left', weight = 400) => { g.fillStyle = c; g.textAlign = align; g.font = `${weight} ${size}px sans-serif`; g.fillText(t, x, y); }, tile = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, b, 14); g.fill(); };
      g.fillStyle = '#05070b'; g.fillRect(0, 0, w, h);
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#16283f'); sky.addColorStop(1, '#0a1019'); g.fillStyle = sky; g.fillRect(8, 8, w - 16, h - 16);
      words('72\u00b0', 34, 52, 30, '#d5e2f2'); words('10:24', w / 2, 52, 32, '#fff', 'center', 600); words('LTE', w - 34, 52, 26, '#d5e2f2', 'right');
      tile(28, 78, 590, 360, '#1d2b2a'); // a map of trails
      g.save(); g.beginPath(); g.roundRect(28, 78, 590, 360, 14); g.clip();
      g.lineWidth = 2; g.strokeStyle = '#2f4541'; for (let k = 0; k < 11; k++) { g.beginPath(); for (let i = 0; i <= 30; i++) g[i ? 'lineTo' : 'moveTo'](28 + i * 20, 90 + k * 38 + Math.sin(i * 0.35 + k * 0.8) * 24 + Math.sin(i * 0.13 + k) * 16); g.stroke(); }
      g.lineWidth = 9; g.strokeStyle = '#d9a24a'; g.beginPath(); g.moveTo(60, 440); g.bezierCurveTo(180, 330, 250, 400, 320, 270); g.bezierCurveTo(380, 160, 470, 240, 600, 100); g.stroke(); g.restore();
      g.fillStyle = '#4aa3ff'; g.beginPath(); g.moveTo(322, 236); g.lineTo(344, 292); g.lineTo(322, 278); g.lineTo(300, 292); g.fill();
      tile(638, 78, 358, 170, '#17202c'); words('DRIFT FM', 662, 130, 34, '#fff', 'left', 600); words('Night Drive', 662, 172, 26, '#9db6d6'); g.fillStyle = '#2c3d52'; g.fillRect(662, 204, 310, 7); g.fillStyle = '#4aa3ff'; g.fillRect(662, 204, 130, 7);
      tile(638, 268, 358, 170, '#17202c'); words('Trail map', 662, 320, 34, '#fff', 'left', 600); words('4.2 mi to go', 662, 362, 26, '#9db6d6'); words('Pitch 3\u00b0   Roll 1\u00b0', 662, 408, 26, '#d9a24a');
      ['Audio', 'Climate', 'Phone', 'Nav', 'Apps', 'Vehicle'].forEach((t, i) => words(t, 92 + i * 168, 502, 28, i === 3 ? '#4aa3ff' : '#9db6d6', 'center', 600));
    } },
    climate: { at: [1024, 0, 1024, 348], low: [1.084, -0.112], high: [1.16, 0.112], draw: (g, w, h) => {
      g.fillStyle = '#131415'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#d8dadc'; g.lineWidth = 3.5; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
      const put = (z, y, draw) => { g.save(); g.translate((z + 0.112) / 0.224 * w, (1.16 - y) / 0.076 * h); draw(); g.restore(); }, words = (t, size = 21) => () => { g.font = `600 ${size}px sans-serif`; g.fillText(t, 0, 1); }, line = (...p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
      const skip = s => () => { for (const x of [-9, 5]) { g.beginPath(); g.moveTo(s * (x + 12), 0); g.lineTo(s * x, -9); g.lineTo(s * x, 9); g.fill(); } g.fillRect(s * 18 - 1.5, -9, 3, 18); }, seat = () => { line([-12, -14], [-6, 6], [10, 6], [12, 14]); g.strokeStyle = '#e2553c'; for (const x of [0, 8, 16]) line([x, -12], [x + 3, -8], [x, -4], [x + 3, 0]); }, heat = () => { line([-18, 10], [-12, -10], [12, -10], [18, 10], [-18, 10]); for (const x of [-7, 0, 7]) line([x, 14], [x + 3, 8], [x - 3, 0], [x, -4]); };
      const blow = up => () => { g.beginPath(); g.arc(up ? -8 : 6, -9, 5, 0, 7); g.stroke(); line([up ? -8 : 6, -3], [up ? -8 : 6, 6], [up ? 2 : -4, 12]); if (up) line([20, -6], [4, -6], [9, -11]); else line([-20, 12], [-10, 12], [-14, 7]); };
      put(-0.029, 1.154, skip(-1)); put(0, 1.154, () => { g.beginPath(); g.arc(0, 1, 10, -1, 4.14); g.stroke(); line([0, -13], [0, -1]); }); put(0.029, 1.154, skip(1));
      put(-0.029, 1.139, words('CAM')); put(0, 1.139, () => { g.strokeStyle = '#e2553c'; line([0, -12], [15, 11], [-15, 11], [0, -12]); line([0, -4], [7, 7], [-7, 7], [0, -4]); }); put(0.029, 1.139, words('AUX'));
      put(-0.064, 1.109, seat); put(-0.033, 1.109, words('A/C', 25)); put(0, 1.109, words('AUTO', 24)); put(0.033, 1.109, words('MAX', 24)); put(0.064, 1.109, seat);
      put(-0.071, 1.091, () => { line([-14, 6], [14, 6], [14, -6], [-6, -6]); line([0, -12], [-7, -6], [0, 0]); }); put(-0.048, 1.091, blow(1)); put(-0.027, 1.091, blow(0)); put(0, 1.092, () => { for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2); g.beginPath(); g.ellipse(0, -7, 4, 7, 0.5, 0, 7); g.fill(); g.restore(); } g.font = '700 28px sans-serif'; g.fillText('\u2212', -44, 0); g.fillText('+', 44, 0); });
      put(0.027, 1.091, words('OFF')); put(0.048, 1.091, heat); put(0.071, 1.091, () => { g.strokeRect(-17, -11, 34, 20); for (const x of [-8, 0, 8]) line([x, 14], [x + 3, 8], [x - 3, 0], [x, -5]); });
      put(-0.101, 1.104, words('70\u00b0', 34)); put(0.101, 1.104, words('70\u00b0', 34)); put(-0.054, 1.15, words('VOL', 24)); put(0.054, 1.15, words('TUNE', 22));
    } },
    wheel: { at: [1024, 360, 1024, 270], low: [1.25, -0.525], high: [1.325, -0.243], draw: (g, w, h) => {
      g.fillStyle = '#111213'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#d8dadc'; g.lineWidth = 4; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
      const put = (z, y, t, size = 30) => { g.font = `600 ${size}px sans-serif`; g.fillText(t, (z + 0.525) / 0.282 * w, (1.325 - y) / 0.075 * h); };
      put(-0.48, 1.306, 'RES +'); put(-0.482, 1.268, 'SET \u2212'); put(-0.476, 1.29, 'OK', 24); put(-0.51, 1.295, '\u25c0', 28);
      put(-0.288, 1.306, 'VOL +'); put(-0.287, 1.268, 'VOL \u2212'); put(-0.292, 1.29, 'OK', 24); put(-0.259, 1.295, '\u25b6', 28);
    } },
  },
});
await browser.close();
