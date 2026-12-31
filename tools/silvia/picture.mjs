// The prints inside the Silvia: climate control, CD player and cassette radio, buttons, levers, badge. One picture, drawn by us after photos of a car of 1992 (docs/silvia-s13.md).
const W = 1536, H = 1280;
/** The two units in the middle of the dash, millimetres: climate on top, below it CD player and radio. keys: [x, y, w, h, how high]; knobs: [x, y, radius, how high]. */
export const CONSOLE = {
  w: 194, h: 174,
  keys: [
    [14, 5, 17, 4.6], [35, 5, 17, 4.6], [131, 5, 24, 5], [159, 5, 22, 5], // climate: top row
    [12, 45, 21, 4.4], [60, 45.6, 20, 4], [84, 45.6, 20, 4], [122, 45, 18, 4.6], [143, 45, 18, 4.6], [164, 45, 18, 4.6],
    [116, 82, 13, 6.4], [131.5, 82, 13, 6.4], [147, 82, 13, 6.4], [116, 93.5, 19, 6.4], [139, 93.5, 19, 6.4], // CD
    [60, 143, 14, 6.6], [77, 143, 14, 6.6], [94, 143, 14, 6.6], [111, 143, 14, 6.6], [60, 154, 14, 6.6], [77, 154, 14, 6.6], [94, 154, 14, 6.6], [111, 154, 14, 6.6], [130, 143, 18, 8], [130, 155, 18, 8], [12, 163, 18, 3.6], [33, 163, 18, 3.6],
  ],
  knobs: [[99.5, 90, 6.4, 4.4], [172, 95, 9.6, 5], [168.5, 135, 9.4, 13], [159, 158, 5.6, 7], [177, 158, 5.6, 7]],
};
const AT = {
  console: [0, 0, 1164, 1044], badge: [1170, 0, 200, 200], hazard: [1376, 0, 150, 150], defog: [1170, 308, 150, 150], fog: [1326, 308, 150, 150], light: [1170, 464, 300, 143], wipe: [1170, 613, 300, 143], mirrors: [1170, 762, 260, 180], windows: [1170, 948, 340, 92], pro: [0, 1050, 420, 96], buckle: [430, 1050, 120, 120], sill: [560, 1050, 300, 120],
};
/** Where each print lies, as shares of the picture. */
export const PLACES = Object.fromEntries(Object.entries(AT).map(([k, [x, y, w, h]]) => [k, [x / W, y / H, w / W, h / H]]));

/** Runs in the browser. */
async function draw({ W, H, AT, CONSOLE }) {
  const c = new OffscreenCanvas(W, H), x = c.getContext('2d'), INK = '#d3d6d4', DIM = '#8c9090', SANS = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';
  x.fillStyle = '#0e0f10'; x.fillRect(0, 0, W, H); x.lineJoin = x.lineCap = 'round';
  const words = (t, a, b, size, { ink = INK, align = 'center', weight = 600, squeeze = 0.9 } = {}) => { x.save(); x.translate(a, b); x.scale(squeeze, 1); x.font = `${weight} ${size}px ${SANS}`; x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(t, 0, size * 0.04); x.restore(); };
  const box = (a, b, w, h, r, fill, edge, wide = 0.4) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = wide; x.stroke(); } };
  const path = (list, wide, ink = INK, close, fill) => { x.beginPath(); for (const l of typeof list[0][0] === 'number' ? [list] : list) { l.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); if (close) x.closePath(); } if (fill) { x.fillStyle = fill; x.fill(); } if (wide) { x.strokeStyle = ink; x.lineWidth = wide; x.stroke(); } };
  const arc = (a, b, r, from, to, wide, ink = INK) => { x.beginPath(); x.arc(a, b, r, from * Math.PI / 180 - Math.PI / 2, to * Math.PI / 180 - Math.PI / 2); x.strokeStyle = ink; x.lineWidth = wide; x.stroke(); };
  const fade = (x0, y0, x1, y1, stops) => { const f = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, ink]) => f.addColorStop(t, ink)); return f; };
  const within = (name, wide, f) => { const [a, b, w, h] = AT[name]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); x.scale(w / wide, w / wide); f(wide, h / w * wide); x.restore(); };

  within('console', CONSOLE.w, (w, h) => {
    x.fillStyle = '#0d0e0f'; x.fillRect(0, 0, w, h);
    // Climate: a dark mirror pane with its marks printed on it.
    box(5, 0, w - 10, 54, 4, fade(0, 0, 0, 54, [[0, '#141617'], [0.28, '#2b2e30'], [0.42, '#1c1e20'], [1, '#0a0b0c']]), '#050506', 1);
    const key = (a, b, wide, high, text, size = 3.4, ink) => { box(a, b, wide, high, 0.8, fade(0, b, 0, b + high, [[0, '#33363a'], [0.25, '#1d1f22'], [1, '#121315']]), '#040405', 0.6); if (text) words(text, a + wide / 2, b + high / 2, size, { ink: ink || INK }); };
    const K = CONSOLE.keys; K.slice(0, 10).forEach(k => key(...k));
    words('A/C', 20, 14.4, 4.4); path([[41, 12.4], [44, 12.4], [44, 16.6], [41, 16.6]], 0.5, INK, true); words('OFF', 143, 15, 5.6, { weight: 500 }); words('AUTO', 170, 15, 5.8, { weight: 500 });
    for (let i = 0; i < 4; i++) { const a = 16 + i * 10.5, b = 29; arc(a, b, 1.5, 0, 360, 0.6); path([[[a, b + 1.5], [a, b + 5.4], [a + 3, b + 5.4]], [[a + (i % 2 ? 4 : 3), b + (i > 1 ? -1 : 2)], [a + 5.6, b + (i > 1 ? 1.4 : 2)], [a + 4.6, b + 3.4]]], 0.55); }
    path([[[14, 38.6], [23, 38.6]], [[27, 38.6], [34, 38.6]], [[37.6, 38.6], [44, 38.6]], [[48, 38.6], [55, 38.6]]], 0.4, DIM); words('MODE', 22, 42.6, 2.9); words('FAN', 129, 42.4, 2.9);
    path([[67, 43.8], [71.6, 40.8], [76.2, 43.8]], 0, INK, true, '#3f8ed6'); path([[89, 43.8], [93.6, 40.8], [98.2, 43.8]], 0, INK, true, '#e2572c'); words('TEMP', 82, 38.6, 3.2);
    box(80, 18, 46, 15, 1, '#0b0f0f', '#1f2324', 0.4); // the display, dark while the ignition is off in the photos
    path([[158, 31], [170, 31], [168.6, 37], [159.4, 37]], 0.5, INK, true); for (let i = 0; i < 3; i++) path([[161 + i * 3, 39.4], [161.7 + i * 3, 36.6], [160.8 + i * 3, 34.4], [161.5 + i * 3, 32.4]], 0.45); words('AIR', 131, 34, 2.9);
    // CD player.
    box(5, 57.5, w - 10, 52, 1.5, '#17181a', '#040405', 1); box(25, 61.5, 112, 7.6, 0.8, '#050506', '#2b2e31', 0.5); path([[27, 65.4], [135, 65.4]], 0.4, '#26292b');
    words('8/12cm COMPATIBLE CD PLAYER', 104, 72.6, 3, { squeeze: 0.86 }); x.fillStyle = '#6a6e70'; x.beginPath(); x.arc(14, 63, 1.1, 0, 7); x.fill();
    box(168, 61, 12, 7.6, 0.8, '#1f2224', '#050506', 0.6); path([[171.6, 65.6], [174, 62.7], [176.4, 65.6]], 0, INK, true, INK); path([[171.6, 67], [176.4, 67]], 0.6);
    box(12, 77, 72, 26, 1, '#07090a', '#2a2d30', 0.6); words('disc', 22, 82, 4.4, { weight: 700 }); words('COMPACT', 22, 85.8, 2.2, { ink: DIM }); words('TRACK', 40, 80.4, 2.3, { ink: DIM }); words('MIN', 56, 80.4, 2.3, { ink: DIM }); words('SEC', 72, 80.4, 2.3, { ink: DIM }); words('clarion', 74, 106.4, 3.2, { weight: 700 });
    ['|◂◂', 'APS', '▸▸|', '◂◂', '▸▸'].forEach((_, i) => { const k = K[10 + i]; key(...k); const [a, b] = [k[0] + k[2] / 2, k[1] + k[3] / 2], tri = (d, s) => path([[a + d, b - 1.6], [a + d + s * 2.6, b], [a + d, b + 1.6]], 0, INK, true, INK); if (i === 1) words('APS', a, b, 3.2); else { const s = i === 0 || i === 3 ? -1 : 1; tri(-1.3, s); tri(1.3, s); if (i < 3) path([[a + s * 4.6, b - 1.6], [a + s * 4.6, b + 1.6]], 0.6); } });
    const knob = ([a, b, r], mark) => { x.fillStyle = '#060607'; x.beginPath(); x.arc(a, b, r + 1.2, 0, 7); x.fill(); x.fillStyle = fade(a - r, b - r, a + r, b + r, [[0, '#3a3d40'], [0.5, '#1c1e20'], [1, '#101113']]); x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); if (mark === 'line') path([[a, b - r * 0.86], [a, b - r * 0.4]], 0.8); else if (mark) words(mark, a, b, 3); };
    knob(CONSOLE.knobs[0], 'RPT'); knob(CONSOLE.knobs[1]); words('PLAY', 172, 93.2, 3.2); words('STOP', 172, 97, 3.2);
    // Cassette and tuner.
    box(5, 112, w - 10, 58.5, 1.5, '#17181a', '#040405', 1);
    box(11, 115.5, 41, 23, 0.8, '#050506', '#2b2e31', 0.6); box(12.4, 117, 38.2, 17, 0.4, fade(0, 117, 0, 134, [[0, '#8e8d72'], [1, '#a5a386']])); words('FM', 20, 121, 3.6, { ink: '#3f4034' }); words('76.1', 34, 126, 8.6, { ink: '#3b3c30', weight: 700 }); words('MHz', 46, 131.4, 2.8, { ink: '#3f4034' });
    words('FM DIVERSITY SYSTEM', 31, 142.6, 2.5, { squeeze: 0.86 });
    box(56, 115.5, 82, 21, 0.8, '#1d1f21', '#050506', 0.6); box(60, 119, 74, 12, 0.6, '#070809', '#2c2f31', 0.5); path([[62, 125], [132, 125]], 0.4, '#2a2d2f'); words('FULL LOGIC CONTROL DECK', 97, 117.4, 2.3, { ink: DIM }); words('AUTO METAL', 100, 133.7, 3); words('◻◻ B·C', 72, 133.7, 2.6, { ink: DIM });
    const names = ['1  MEM', '2', '3', '4', '5  AF', '6', 'DOWN', 'UP', 'PLAY', 'FM/AM', 'SEEK', 'LOUD']; K.slice(15).forEach((k, i) => key(...k, names[i], i === 0 || i === 4 ? 2.9 : 3.2)); words('PGM', 139, 153, 2.5, { ink: DIM });
    words('ON', 158, 126, 3); words('VOL', 180, 126, 3); arc(168.5, 135, 12, -130, 130, 0.4, DIM); knob(CONSOLE.knobs[2], 'line'); words('BASS', 159, 149.6, 2.6); words('TRE', 177, 149.6, 2.6); knob(CONSOLE.knobs[3], 'line'); knob(CONSOLE.knobs[4], 'line');
  });

  const plain = (name, wide, f, ink = '#121315') => within(name, wide, (w, h) => { x.fillStyle = ink; x.fillRect(0, 0, w, h); f(w, h); });
  // The wheel's badge: a ring and a bar with the name in pale gold on dark glass, as on the K's.
  plain('badge', 32, () => { const gold = fade(4, 4, 28, 28, [[0, '#e9e4cf'], [0.5, '#bdb79c'], [1, '#d9d3ba']]), dark = '#14150f'; x.fillStyle = fade(0, 0, 0, 32, [[0, '#2a2b20'], [0.55, '#191a13'], [1, '#101109']]); x.fillRect(0, 0, 32, 32);
    x.strokeStyle = gold; x.lineWidth = 1.9; x.beginPath(); x.arc(16, 16, 8.7, 0, 7); x.stroke(); box(2.9, 12.1, 26.2, 7.8, 0.5, dark); box(3.7, 12.9, 24.6, 6.2, 0.4, gold); words('NISSAN', 16, 16.05, 5.7, { ink: dark, weight: 700, squeeze: 1.02 }); });
  plain('hazard', 40, () => { x.fillStyle = fade(0, 0, 0, 40, [[0, '#e4391c'], [1, '#b81f0e']]); x.fillRect(0, 0, 40, 40); path([[20, 10], [30.5, 28], [9.5, 28]], 2, '#f6e9e4', true); path([[20, 16.4], [25, 25], [15, 25]], 1.4, '#f6e9e4', true); });
  const disc = () => { x.fillStyle = '#26292c'; x.beginPath(); x.arc(20, 20, 19, 0, 7); x.fill(); };
  plain('defog', 40, () => { disc(); path([[9, 13], [31, 13], [29, 26], [11, 26]], 1.5, INK, true); for (let i = 0; i < 3; i++) path([[15 + i * 5, 30], [16.4 + i * 5, 25], [14.6 + i * 5, 21], [16 + i * 5, 16]], 1.3); });
  plain('fog', 40, () => { disc(); x.beginPath(); x.arc(22, 20, 6.4, -Math.PI / 2, Math.PI / 2); x.closePath(); x.strokeStyle = INK; x.lineWidth = 1.6; x.stroke(); for (let i = 0; i < 3; i++) path([[18.4, 15.4 + i * 4.6], [9.6, 17 + i * 4.6]], 1.3); path([[13.6, 12], [15, 16], [12.8, 20], [15, 24], [13.6, 28.6]], 1.2); });
  plain('light', 40, (w, h) => { const b = h / 2; arc(9, b, 2.6, 0, 360, 0.9); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; path([[9 + Math.cos(q) * 4, b + Math.sin(q) * 4], [9 + Math.cos(q) * 5.6, b + Math.sin(q) * 5.6]], 0.8); } words('OFF', 20, b, 5); x.beginPath(); x.arc(30, b, 3, -Math.PI / 2, Math.PI / 2); x.closePath(); x.lineWidth = 0.9; x.stroke(); for (let i = 0; i < 3; i++) path([[28, b - 2 + i * 2], [24.6, b - 1 + i * 2]], 0.8); }, '#0f1011');
  plain('wipe', 40, (w, h) => { words('INT', 9, h / 2, 4.6); words('LO', 18.4, h / 2, 4.6); words('HI', 26.6, h / 2, 4.6); arc(34, h / 2 + 3, 5, -44, 44, 0.8); path([[34, h / 2 + 3], [36, h / 2 - 2]], 0.8); }, '#0f1011');
  plain('mirrors', 52, (w, h) => { box(5, 6, 26, 24, 3, '#1c1e20', '#040405', 0.8); for (const [a, b, r] of [[18, 10, 0], [18, 26, 2], [9, 18, 3], [27, 18, 1]]) { const t = r * Math.PI / 2, q = (u, v) => [a + u * Math.cos(t) - v * Math.sin(t), b + u * Math.sin(t) + v * Math.cos(t)]; path([q(0, -2), q(2.2, 1.4), q(-2.2, 1.4)], 0, INK, true, INK); } words('L', 37.6, 12, 5.6); words('R', 46, 12, 5.6); box(35, 18, 14, 9, 1.4, '#26292c', '#040405', 0.8); path([[42, 19.4], [42, 25.6]], 0.8); });
  plain('windows', 170, (w, h) => { for (const a of [30, 74]) { box(a - 16, 9, 32, h - 18, 5, '#1b1d1f', '#030304', 1.4); path([[a - 7, h / 2 + 5], [a - 7, h / 2 - 5], [a + 7, h / 2 - 5], [a + 7, h / 2 + 5]], 1.5); path([[a, h / 2 - 1], [a - 3, h / 2 + 4], [a + 3, h / 2 + 4]], 0, INK, true, INK); } words('LOCK', 120, h / 2, 9); });
  plain('pro', 80, (w, h) => { box(1, 1, w - 2, h - 2, 8, '#101112', '#b9bdbd', 1.2); words('PRO', 18, h / 2, 9.4, { weight: 700, squeeze: 1.15 }); words('ACOUSTIC', 53, 6.6, 4.6, { squeeze: 1 }); words('SPEAKER SYSTEM', 53, 11.8, 4, { squeeze: 0.95 }); });
  plain('buckle', 40, () => { x.fillStyle = '#c4481f'; x.fillRect(0, 0, 40, 40); words('PRESS', 20, 20, 9, { ink: '#f4ebe6', weight: 700 }); });
  plain('sill', 100, (w, h) => { words('SILVIA', w / 2, h / 2, 16, { ink: '#6e7274', weight: 700, squeeze: 1.2 }); }, '#17181a');
  const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.9 });
  return Array.from(new Uint8Array(await blob.arrayBuffer()));
}
export const drawInside = async page => Buffer.from(await page.evaluate(draw, { W, H, AT, CONSOLE }));
