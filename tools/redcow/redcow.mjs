// The F1 car's second livery, RedCow Racing: the same pictures with cows for the bulls, and RedCow where the drink's name is. Called by tools/rb22.mjs; needs Playwright, and Python with Pillow and numpy.
// The large cows on the engine cover run across several pieces of the picture, so they are laid on from the side of the car: for that every point of the picture has to know where on the car it is.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { WHITE, can, cow, cows, word } from './art.mjs';

const svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;
/** Something drawn w x h, put into the box x0, y0, x1, y1 after a turn: 90 reads downwards, -90 upwards. */
const lay = (draw, x0, y0, x1, y1, turned = 0) => {
  const w = x1 - x0, h = y1 - y0;
  return `<g transform="translate(${turned === 90 ? x1 : x0} ${turned === -90 ? y1 : y0}) rotate(${turned})">${turned ? draw(h, w) : draw(w, h)}</g>`;
};
const herd = rim => (w, h) => { const k = Math.min(w / 2000, h / 640); return `<g transform="translate(${(w - 2000 * k) / 2} ${(h - 640 * k) / 2}) scale(${k})">${cows(rim)}</g>`; };
const name = (text, rim) => (w, h) => word(text, w, h, rim);

// Where the names and bulls are in the picture of the logos, 4096 x 4096. The last number of a box says how it is turned.
const LOGOS = [
  [name('Red'), 74, 94, 228, 386, 90], [name('Cow'), 74, 462, 228, 756, 90], [herd(36), 234, 60, 470, 764, 90],
  [name('Cow'), 3308, 2776, 4040, 3976, -90], [name('Red'), 3308, 1372, 4040, 2594, -90], [name('RedCow'), 1636, 1964, 2006, 3350, 90],
  [name('RedCow'), 1916, 1332, 2140, 1396, 0], [herd(40), 1908, 1244, 2148, 1326, 0], [name('RedCow', 5), 3973, 210, 3990, 262, -90], [herd(50), 3971, 168, 3992, 209, -90],
];
const CAN = [2750, 2060, 2996, 2780];
// The same on the steering wheel, 2048 x 2048.
const WHEEL = [[name('RedCow', 7), 1880, 1408, 1946, 1616, 90], [herd(40), 1878, 1618, 1946, 1812, 90]];
// The sides of the car as seen from the right, in game units, and dots per unit; where the cow goes there, and how it leans.
const SIDE = { x0: -19, y1: 13, w: 18, h: 8, dots: 160 }, COW = { x: -15.1, y: 10.95, size: 0.0104, lean: -8 };
// The cow on the nose, in the picture of the bodywork, 4096 x 4096. The other one mirrors it at x = 2765.
const NOSE = { x: 2672, y: 2800, size: 0.59, lean: 80, middle: 2765 };

/** pieces: from rb22.mjs, for the bodywork, with where they lie in its picture. files: { body, logos, wheel } in folder. Writes the same names with -redcow behind them. */
export async function redcow({ folder, pieces, square, files }) {
  const S = 2048, where = new Float32Array(S * S * 3).fill(NaN); // x, y, z on the car for each point of the bodywork's picture
  for (const p of pieces) for (let k = 0; k < p.idx.length; k += 3) {
    const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], [X, Y] = [0, 1].map(j => t.map(i => square(p.uv[i])[j] * S - 0.5)), D = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
    if (Math.abs(D) < 1e-9) continue;
    const from = a => Math.max(0, Math.floor(Math.min(...a)) - 1), to = a => Math.min(S - 1, Math.ceil(Math.max(...a)) + 1), edge = -1.5 * Math.max(...[0, 1, 2].map(i => Math.hypot(X[i] - X[(i + 1) % 3], Y[i] - Y[(i + 1) % 3]))) / Math.abs(D);
    for (let y = from(Y); y <= to(Y); y++) for (let x = from(X); x <= to(X); x++) {
      const b = ((x - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (y - Y[0])) / D, c = ((X[1] - X[0]) * (y - Y[0]) - (x - X[0]) * (Y[1] - Y[0])) / D, a = 1 - b - c, least = Math.min(a, b, c), at = (y * S + x) * 3;
      if (least < edge || (least < 0 && !Number.isNaN(where[at]))) continue; // a little over the edge, but not into a neighbour
      for (let j = 0; j < 3; j++) where[at + j] = a * p.pos[t[0]][j] + b * p.pos[t[1]][j] + c * p.pos[t[2]][j];
    }
  }
  fs.writeFileSync(path.join(folder, 'where.f32'), Buffer.from(where.buffer));

  const { x0, y1, w, h, dots } = SIDE, on = ({ x, y, size, lean }) => `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${size})">${cow()}</g>`, nose = on(NOSE);
  const text = (x, y, s) => `<text transform="translate(${x} ${y}) rotate(90)" font-family="Liberation Sans, Arial, sans-serif" font-style="italic" font-weight="700" font-size="19" letter-spacing=".6" fill="#111">${s}</text>`;
  const [cx, cy, cx1, cy1] = CAN, pictures = {
    side: [w * dots, h * dots, on({ x: (COW.x - x0) * dots, y: (y1 - COW.y) * dots, size: COW.size * dots, lean: COW.lean })],
    nose: [4096, 4096, `${nose}<g transform="translate(${2 * NOSE.middle} 0) scale(-1 1)">${nose}</g>`],
    logos: [4096, 4096, `${LOGOS.map(([draw, ...at]) => lay(draw, ...at)).join('')}<g transform="translate(${cx} ${cy}) scale(${(cx1 - cx) / 200} ${(cy1 - cy) / 540})">${can()}</g><rect x="3339" y="244" width="24" height="272" fill="${WHITE}"/>${text(3343, 250, 'Oracle RedCow Racing')}`],
    wheel: [2048, 2048, WHEEL.map(([draw, ...at]) => lay(draw, ...at)).join('')],
  };
  const browser = await chromium.launch(), page = await browser.newPage();
  for (const [file, [wide, high, inside]] of Object.entries(pictures)) {
    await page.setViewportSize({ width: wide, height: high });
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg(wide, high, inside)}`);
    await page.screenshot({ path: path.join(folder, `${file}-art.png`), omitBackground: true });
  }
  await browser.close();
  fs.writeFileSync(path.join(folder, 'redcow.json'), JSON.stringify({ files, side: SIDE, clear: { logos: [...LOGOS.map(l => l.slice(1, 5)), CAN], wheel: WHEEL.map(l => l.slice(1, 5)) } }));
  execFileSync('python3', ['-I', new URL('redcow.py', import.meta.url).pathname, folder], { stdio: 'inherit' });
}
