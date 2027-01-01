// The pictures on flags, billboards, roadside signs and the banner over the start.
import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { NAME } from '../core/version.js';
import billboard from '../../data/images/dark-horse.jpg?url';
import roadside from '../../data/images/go-like-hell.jpg?url';

async function picture(url) {
  const im = new Image();
  im.src = url;
  await im.decode();
  return im;
}
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function texture(source) {
  const t = new CanvasTexture(source);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}
/** The banner over the start: only the game's name, no maker's logo (Adam, Dec 31). */
function banner() {
  const [c, g] = canvas(1024, 256), shade = g.createLinearGradient(0, 0, 1024, 0);
  g.fillStyle = '#0131fd'; g.fillRect(0, 0, 1024, 256);
  for (const [at, dark] of [[0, 0.45], [0.5, 0], [1, 0.45]]) shade.addColorStop(at, `rgba(0,10,80,${dark})`);
  g.fillStyle = shade; g.fillRect(0, 0, 1024, 256);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#fff'; g.font = 'italic 900 104px "Segoe UI",Arial,sans-serif'; g.fillText(NAME.toUpperCase(), 512, 104, 940);
  g.fillStyle = '#bcd7ff'; g.font = '700 40px "Segoe UI",Arial,sans-serif'; g.fillText('MUSTANG DARK HORSE SC', 512, 196);
  return c;
}
/** The feather flags beside the older tracks, with the game's name as well (Adam, Jan 1). */
function flag() {
  const [c, g] = canvas(320, 400);
  g.fillStyle = '#0131fd'; g.fillRect(0, 0, 320, 400);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = 'italic 900 84px "Segoe UI",Arial,sans-serif';
  NAME.toUpperCase().replace(/ (?=\S+ \S+$)| (?=\S+$)/g, '\n').split('\n').forEach((t, i, all) => g.fillText(t, 160, 200 + (i - (all.length - 1) / 2) * 92, 260));
  return c;
}
/** The lettering inside a wider blue margin, its edges feathered so no seam shows. */
function framed(im) {
  const [c, g] = canvas(1024, Math.round(1024 * im.height / im.width)), W = c.width, H = c.height, w = W * 0.72, h = H * 0.72, x = (W - w) / 2, y = (H - h) / 2, F = 48;
  g.fillStyle = 'rgb(26,64,243)'; g.fillRect(0, 0, W, H);
  g.drawImage(im, x, y, w, h);
  for (const [x0, y0, x1, y1, ...area] of [[x, 0, x + F, 0, x, y, F, h], [x + w, 0, x + w - F, 0, x + w - F, y, F, h], [0, y, 0, y + F, x, y, w, F], [0, y + h, 0, y + h - 10, x, y + h - 10, w, 10]]) {
    const fade = g.createLinearGradient(x0, y0, x1, y1);
    fade.addColorStop(0, 'rgba(26,64,243,1)'); fade.addColorStop(1, 'rgba(26,64,243,0)');
    g.fillStyle = fade; g.fillRect(...area);
  }
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; g.strokeRect(22, 22, W - 44, H - 44);
  return c;
}

/** Keys are the texture names used by world/build. */
export async function loadSigns() {
  const [dh, glh] = await Promise.all([billboard, roadside].map(picture));
  return { fr: texture(flag()), dh: texture(dh), glh: texture(framed(glh)), arch: texture(banner()) };
}

const ROW = 128, ROWS = 32; // pixels for each board, 512 wide; so many below each other, then a new column: 8192 pixels are the most that every graphics card can take
const SMALL = { brown: ['#5b3a20', '#f3e6c0'], street: ['#0a6b3c', '#fff'], closed: ['#f4f4f0', '#17191c'] }, SHOP = { red: ['#a3201c', '#fff'], blue: ['#1b3f7a', '#fff'], green: ['#1f5a3c', '#f6eed8'], black: ['#1c1d20', '#f2c14e'], cream: ['#efe5cc', '#7a1f1a'], yellow: ['#f0b92c', '#1c1d20'], white: ['#f4f3ee', '#1c2b4a'] }; // ground and letters by the third word of a text
function paintSmall(g, x, y, t) {
  const [ground, ink] = SMALL[t[2]];
  g.fillStyle = ground; g.fillRect(x, y, 256, ROW);
  g.strokeStyle = g.fillStyle = ink; g.lineWidth = 4; g.strokeRect(x + 7, y + 7, 242, ROW - 14);
  if (!t[1]) { g.font = '800 56px "Segoe UI",Arial,sans-serif'; g.fillText(t[0], x + 128, y + 67, 222); return; }
  g.font = '800 40px "Segoe UI",Arial,sans-serif'; g.fillText(t[0], x + 128, y + 44, 222);
  g.font = '700 34px "Segoe UI",Arial,sans-serif'; g.fillText(t[1], x + 128, y + 90, 222);
}
function paintLarge(g, x, y, [title, line, kind]) {
  const [ground, ink] = SHOP[kind] || ['#f4b41a', '#17191c'];
  g.fillStyle = ground; g.fillRect(x, y, 512, ROW);
  if (!line) { // one word painted by hand as large as the board, and worn
    g.save(); g.fillStyle = ink; g.font = '900 120px "Segoe UI",Arial,sans-serif'; g.translate(x + 256, y + 68); g.scale(470 / g.measureText(title).width, 1.06); g.fillText(title, 0, 0); g.restore();
    g.fillStyle = ground; for (let i = 0; i < 150; i++) g.fillRect(x + i * i * 7 % 503, y + i * 71 % 125, 3 + i % 11, 1 + i % 3);
    return;
  }
  g.strokeStyle = g.fillStyle = ink; g.lineWidth = 6; g.strokeRect(x + 9, y + 9, 494, ROW - 18);
  g.font = '900 52px "Segoe UI",Arial,sans-serif'; g.fillText(title, x + 256, y + 48, 470);
  g.font = '700 32px "Segoe UI",Arial,sans-serif'; g.fillText(line, x + 256, y + 95, 470);
}
/** The boards of the proving ground and of a town: one picture with all their texts, and the vertices that show it. boards: from buildWorld. painters: more kinds of boards by the third word of a text, { of: how many share a row, draw(g, x, y, w, h, text) }, see build/town-signs.js. */
export function drawBoards(boards, painters = {}) {
  const all = [...new Map(boards.map(b => [b.text.join('|'), b.text])).values()], share = t => painters[t[2]]?.of || (Object.hasOwn(SMALL, t[2]) ? 2 : 1), groups = [1, 2, 4].map(of => [of, all.filter(t => share(t) === of)]), n = groups.reduce((v, [of, l]) => v + Math.ceil(l.length / of), 0);
  const columns = Math.ceil(n / ROWS), rows = Math.min(ROWS, n), [c, g] = canvas(512 * columns, ROW * rows), vertices = [], places = new Map(); // boards that say the same share a place, trail markers and street names a row
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let row = 0;
  for (const [of, list] of groups) {
    list.forEach((t, i) => {
      const k = row + Math.floor(i / of), w = 512 / of, x = 512 * Math.floor(k / ROWS) + i % of * w, y = k % ROWS * ROW;
      places.set(t.join('|'), { x, y, w });
      if (painters[t[2]]) painters[t[2]].draw(g, x, y, w, ROW, t); else if (of === 2) paintSmall(g, x, y, t); else paintLarge(g, x, y, t);
    });
    row += Math.ceil(list.length / of);
  }
  boards.forEach(({ text, corners, normal }) => {
    const { x, y, w } = places.get(text.join('|')), left = x / 512 / columns, right = left + w / 512 / columns, top = 1 - y / ROW / rows, bottom = top - 1 / rows, uv = [[left, bottom], [right, bottom], [right, top], [left, top]];
    for (const i of [0, 1, 2, 0, 2, 3]) vertices.push(...corners[i], ...normal, 1, 1, 1, ...uv[i], 5);
  });
  return { texture: texture(c), vertices };
}
