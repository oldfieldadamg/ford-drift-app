// The picture on the GT40's model: its number, the dials at rest, words, seats, wire mesh. All drawn here after photos of the real cars, nothing copied from one.
import fs from 'node:fs';

const SIZE = 2048;
/** Where each is, in dots: x, y, width, height. */
const SPOTS = {
  six: [0, 0, 1024, 1024], gulf: [1024, 0, 512, 512], mesh: [1536, 0, 512, 512], seat: [1024, 512, 512, 768], alu: [1536, 512, 512, 288],
  dials: [0, 1024, 800, 320], switches: [0, 1360, 1024, 176], cover: [0, 1552, 1024, 192], exit: [1536, 800, 128, 128], tape: [1664, 800, 384, 64], start: [1664, 864, 192, 64], wood: [1536, 928, 256, 256], leather: [1792, 928, 256, 256],
  rail: [1024, 1296, 1024, 48], core: [1024, 1360, 512, 512], white: [1600, 1300, 40, 40],
};
/** Those of the detailed cabin (cockpit.mjs): the labels on its switches, and what is seen of the outside from the seat. */
const NEAR_SIZE = 1024, NEAR = {
  six: [0, 0, 512, 512], gulf: [512, 0, 256, 256], mesh: [768, 0, 256, 256], exit: [512, 256, 256, 256], extinguisher: [768, 256, 176, 256], white: [960, 480, 24, 24],
  ...Object.fromEntries([['lights', 47], ['wiper', 41], ['fan', 30], ['turn', 36], ['fog', 30], ['wash', 36], ['horn', 36], ['start', 40], ['ign', 26]].map(([k, w], i) => [k, [(i % 3) * 320, 528 + Math.floor(i / 3) * 80, Math.round(w / 9.8 * 64), 64]])),
};
/** The same as shares of the picture, half a dot inside. */
const shares = (spots, size) => Object.fromEntries(Object.entries(spots).map(([k, [x, y, w, h]]) => [k, [(x + 0.5) / size, (y + 0.5) / size, (w - 1) / size, (h - 1) / size]]));
export const PLACES = shares(SPOTS, SIZE), NEAR_PLACES = shares(NEAR, NEAR_SIZE);

const code = f => fs.readFileSync(new URL(`../../app/src/cockpit/${f}`, import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '');

/** page: of a browser. type and quality: for canvas.toDataURL. near: the picture of the detailed cabin. Returns the bytes of the picture. */
export async function drawPicture(page, type = 'image/webp', quality = 0.92, near = false) {
  const data = await page.evaluate(({ SIZE, SPOTS, paint, dials, type, quality }) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }), c = canvas.getContext('2d'), TAU = Math.PI * 2;
    let seed = 7;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const into = (name, draw) => { if (!SPOTS[name]) return; const [x, y, w, h] = SPOTS[name]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(w, h); c.restore(); };
    const fill = (colour, x, y, w, h) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
    const text = (s, x, y, size, colour, { font = 'Liberation Sans', weight = 700, wide = 1, align = 'center' } = {}) => { c.save(); c.translate(x, y); c.scale(wide, 1); c.font = `${weight} ${size}px '${font}'`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); };
    /** Fine grain, so that a surface is not one flat colour. */
    const grain = (w, h, count, size, light, dark) => { for (let i = 0; i < count; i++) { c.fillStyle = chance() < 0.5 ? light : dark; const s = size * (0.4 + chance()); c.beginPath(); c.ellipse(chance() * w, chance() * h, s, s * (0.5 + chance() * 0.5), chance() * 3, 0, TAU); c.fill(); } };
    const screw = (x, y, r) => { const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 0, x, y, r); g.addColorStop(0, '#f4f4f2'); g.addColorStop(1, '#7d807f'); c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.arc(x + r * 0.2, y + r * 0.3, r * 1.15, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#3c3e3d'; c.lineWidth = r * 0.28; c.beginPath(); c.moveTo(x - r * 0.7, y - r * 0.3); c.lineTo(x + r * 0.7, y + r * 0.3); c.stroke(); };
    /** A label from a hand embosser: pale letters pressed into dark tape. */
    const tape = (s, x, y, h, colour = '#3b423d') => { const w = s.length * h * 0.62 + h * 0.5; fill('rgba(0,0,0,0.3)', x - w / 2 + 2, y - h / 2 + 2, w, h); fill(colour, x - w / 2, y - h / 2, w, h); [...s].forEach((l, i) => text(l, x - w / 2 + h * 0.55 + i * h * 0.62, y + h * 0.04, h * 0.66, '#dfe3de', { font: 'Liberation Mono' })); };
    fill('#ffffff', 0, 0, SIZE, SIZE);

    into('six', w => { // black on a white roundel, whose edge is cut into the body; the number is about 0.62 of it
      c.strokeStyle = '#101113'; c.lineWidth = w * 0.128; c.lineCap = 'butt';
      const x0 = w * 0.392, x1 = w * 0.608, r = w * 0.108, top = w * 0.262, low = w * 0.738, mid = w * 0.478;
      c.beginPath();
      c.moveTo(x1, w * 0.4); c.lineTo(x1, top + r); c.arc((x0 + x1) / 2, top + r, r, 0, Math.PI, true); c.lineTo(x0, low - r); c.arc((x0 + x1) / 2, low - r, r, Math.PI, 0, true); c.lineTo(x1, mid + r); c.arc((x0 + x1) / 2, mid + r, r, 0, Math.PI, true);
      c.stroke();
    });
    into('gulf', w => { // orange with a white band across, blue words
      const m = w / 2;
      c.fillStyle = '#17306b'; c.beginPath(); c.arc(m, m, m * 0.985, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, m * 0.945, 0, TAU); c.fill();
      c.fillStyle = '#ee5a1f'; c.beginPath(); c.arc(m, m, m * 0.86, 0, TAU); c.fill();
      fill('#ffffff', 0, m * 0.67, w, m * 0.66);
      c.fillStyle = '#17306b'; c.beginPath(); c.arc(m, m, m * 0.985, 0, TAU); c.arc(m, m, m * 0.945, 0, TAU, true); c.fill();
      text('Gulf', m, m * 1.02, m * 0.72, '#17306b', { wide: 1.12 });
    });
    c.save(); c.globalCompositeOperation = 'destination-out'; fill('#000', ...SPOTS.mesh); c.restore();
    into('mesh', (w, h) => { // woven wire, 32 holes
      const n = 32, d = w / n;
      for (let i = 0; i <= n; i++) for (const up of [0, 1]) {
        const g = up ? c.createLinearGradient(i * d - d * 0.2, 0, i * d + d * 0.2, 0) : c.createLinearGradient(0, i * d - d * 0.2, 0, i * d + d * 0.2);
        g.addColorStop(0, '#0a0b0c'); g.addColorStop(0.4, '#54575b'); g.addColorStop(1, '#08090a');
        c.fillStyle = g; if (up) c.fillRect(i * d - d * 0.19, 0, d * 0.38, h); else c.fillRect(0, i * d - d * 0.19, w, d * 0.38);
      }
    });
    into('seat', (w, h) => { // black nylon: rolls on both sides gathered by stitches, folds across the middle
      fill('#26272b', 0, 0, w, h);
      for (let y = 0; y < h; y += 3) fill(y % 6 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.05)', 0, y, w, 1);
      for (let x = 0; x < w; x += 3) fill('rgba(0,0,0,0.05)', x, 0, 1, h);
      for (let i = 0; i < 46; i++) { const y = chance() * h, x = w * (0.2 + chance() * 0.5), l = w * (0.1 + chance() * 0.35), b = (chance() - 0.5) * 40, light = chance() < 0.5; c.strokeStyle = light ? 'rgba(190,195,210,0.05)' : 'rgba(0,0,0,0.13)'; c.lineWidth = 3 + chance() * 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + b, x + l, y + b * 0.3); c.stroke(); }
      for (const s of [0, 1]) {
        const x0 = s ? w * 0.845 : 0, g = c.createLinearGradient(x0, 0, x0 + w * 0.155, 0);
        for (const [t, k] of [[0, 'rgba(0,0,0,0.5)'], [0.5, 'rgba(255,255,255,0.09)'], [1, 'rgba(0,0,0,0.5)']]) g.addColorStop(t, k);
        fill(g, x0, 0, w * 0.155, h);
        for (let y = 4; y < h; y += 13 + chance() * 6) { c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0 + 3, y); c.quadraticCurveTo(x0 + w * 0.08, y + 7 * (chance() - 0.5), x0 + w * 0.152, y + 4); c.stroke(); }
        const seam = s ? w * 0.84 : w * 0.16;
        fill('rgba(0,0,0,0.6)', seam - 2, 0, 4, h);
        c.strokeStyle = 'rgba(150,152,160,0.6)'; c.lineWidth = 1.6; c.setLineDash([7, 4]); c.beginPath(); c.moveTo(seam + (s ? -7 : 7), 0); c.lineTo(seam + (s ? -7 : 7), h); c.stroke(); c.setLineDash([]);
      }
    });
    into('alu', (w, h) => { // the plate right of the column: turned aluminium, three toggles' feet and its screws
      const g = c.createLinearGradient(0, 0, w, h);
      for (const [t, k] of [[0, '#d8dad6'], [0.5, '#bfc2be'], [1, '#d2d4d0']]) g.addColorStop(t, k);
      fill(g, 0, 0, w, h);
      for (let i = 0; i < 900; i++) fill(chance() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(60,64,62,0.07)', chance() * w - 60, chance() * h, 60 + chance() * 200, 1);
      for (const [x, y] of [[0.18, 0.13], [0.42, 0.11], [0.66, 0.16], [0.05, 0.36], [0.2, 0.62], [0.4, 0.66], [0.6, 0.72], [0.94, 0.86]]) screw(x * w, y * h, 9);
      tape('IGN', w * 0.6, h * 0.58, 26, '#c3c5bf');
    });
    into('switches', (w, h) => { // grey-green, with the labels of the photo under the six toggles
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#5a625b'); g.addColorStop(1, '#4b534d');
      fill(g, 0, 0, w, h); grain(w, h, 2600, 1.1, 'rgba(255,255,255,0.05)', 'rgba(0,0,0,0.07)');
      ['LIGHTS', 'WIPER', 'FAN', 'TURN', 'FOG'].forEach((s, i) => tape(s, w * (0.1 + i * 0.165), h * 0.79, 27));
      screw(w * 0.02, h * 0.82, 10); screw(w * 0.985, h * 0.2, 10);
    });
    into('dials', () => { new Function('c', `${paint}\n${dials}\nback(c); front(c, { rpm: 0, max: 8 }, true);`)(c); });
    into('cover', (w, h) => { // finned rocker cover with its name on a black field
      fill('#8f9294', 0, 0, w, h);
      for (let y = 6; y < h; y += 17) { fill('#d9dbdc', 0, y, w, 7); fill('#3a3c3e', 0, y + 9, w, 5); }
      fill('#17181a', w * 0.1, h * 0.26, w * 0.8, h * 0.48);
      text('GURNEY', w * 0.3, h * 0.51, h * 0.33, '#e6e7e8', { wide: 1.25 }); text('EAGLE', w * 0.71, h * 0.51, h * 0.33, '#e6e7e8', { wide: 1.25 });
      c.fillStyle = '#e6e7e8'; c.beginPath(); c.arc(w * 0.515, h * 0.5, h * 0.17, 0, TAU); c.fill();
    });
    into('exit', w => { const m = w / 2; c.fillStyle = '#e0371f'; c.beginPath(); c.arc(m, m, m, 0, TAU); c.fill(); c.fillStyle = '#f7f5f0'; c.beginPath(); c.arc(m, m, m * 0.86, 0, TAU); c.fill(); text('E', m, m * 1.04, w * 0.72, '#e0371f'); });
    into('tape', (w, h) => { fill('#141517', 0, 0, w, h); tape('WASH', w * 0.17, h / 2, 34, '#242628'); tape('HORN', w * 0.83, h / 2, 34, '#242628'); });
    into('start', (w, h) => { fill('#141517', 0, 0, w, h); tape('START', w / 2, h / 2, 40, '#242628'); });
    into('wood', (w, h) => { // the walnut knob of the gear lever
      fill('#7a4a24', 0, 0, w, h);
      for (let i = 0; i < 90; i++) { c.strokeStyle = chance() < 0.5 ? 'rgba(52,26,8,0.35)' : 'rgba(196,132,74,0.3)'; c.lineWidth = 1 + chance() * 3.5; const x = chance() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 14 * chance(), h * 0.3, x - 18 * chance(), h * 0.6, x + 10, h); c.stroke(); }
    });
    into('leather', (w, h) => { fill('#1b1b1d', 0, 0, w, h); grain(w, h, 5200, 2.1, 'rgba(255,255,255,0.045)', 'rgba(0,0,0,0.16)'); });
    into('rail', (w, h) => fill('#d8dad8', 0, 0, w, h));
    into('core', (w, h) => { fill('#0d0e0f', 0, 0, w, h); for (let y = 0; y < h; y += 16) fill('#2a2c2e', 0, y, w, 5); for (let x = 0; x < w; x += 6) fill('rgba(70,74,78,0.35)', x, 0, 2, h); });
    for (const [name, words, colour, light] of [['lights', 'LIGHTS'], ['wiper', 'WIPER'], ['fan', 'FAN'], ['turn', 'TURN'], ['fog', 'FOG'], ['wash', 'WASH', '#1d1f21'], ['horn', 'HORN', '#1d1f21'], ['start', 'START', '#1d1f21'], ['ign', 'IGN', '#b9bcb6', '#f4f5f1']]) into(name, (w, h) => { // letters pressed into tape: pale where it is stretched, with a light and a dark side
      const g = c.createLinearGradient(0, 0, 0, h), base = colour || '#4a524c';
      fill(base, 0, 0, w, h);
      for (const [t, k] of [[0, 'rgba(255,255,255,0.3)'], [0.1, 'rgba(255,255,255,0.04)'], [0.86, 'rgba(0,0,0,0.03)'], [1, 'rgba(0,0,0,0.4)']]) g.addColorStop(t, k);
      fill(g, 0, 0, w, h);
      const step = Math.min(h * 0.72, (w - h * 0.35) / words.length), x0 = w / 2 - step * (words.length - 1) / 2;
      [...words].forEach((l, i) => { for (const [d, k] of [[2.2, 'rgba(0,0,0,0.45)'], [-1.6, 'rgba(255,255,255,0.35)'], [0, light || '#d9ddd7']]) text(l, x0 + i * step + d * 0.7, h * 0.53 + d + (chance() - 0.5), h * 0.66, k, { font: 'Liberation Mono' }); });
      grain(w, h, 160, 1.3, 'rgba(255,255,255,0.12)', 'rgba(0,0,0,0.18)');
    });
    into('extinguisher', (w, h) => { // the card on the box of the fire system: our own words
      fill('#e9e6df', 0, 0, w, h); fill('#b3261a', 0, 0, w, h * 0.2); text('FIRE', w / 2, h * 0.105, h * 0.14, '#f5f2ec');
      text('SYSTEM', w / 2, h * 0.3, h * 0.1, '#1b1c1e');
      for (let i = 0; i < 6; i++) fill('#4b4d50', w * 0.12, h * (0.42 + i * 0.055), w * (0.5 + 0.26 * chance()), h * 0.016);
      text('ARMED', w * 0.36, h * 0.85, h * 0.075, '#1b1c1e'); c.fillStyle = '#c0261a'; c.beginPath(); c.arc(w * 0.76, h * 0.85, h * 0.05, 0, TAU); c.fill();
      grain(w, h, 500, 1.2, 'rgba(255,255,255,0.2)', 'rgba(60,40,20,0.12)');
    });
    return canvas.toDataURL(type, quality).split(',')[1];
  }, { SIZE: near ? NEAR_SIZE : SIZE, SPOTS: near ? NEAR : SPOTS, paint: code('gauge-paint.js'), dials: code('gt40-dials.js'), type, quality });
  return Buffer.from(data, 'base64');
}
