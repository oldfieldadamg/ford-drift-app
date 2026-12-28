// The prints in the cabin of the BMW 525i: radio, on-board computer, heating, switches, levers, gear pattern. One picture, drawn by us after photos of a 1990 car (docs/bmw-525i.md).
const W = 1536, H = 1024;
/** The panel with radio, computer and heating, in millimetres of the real car. */
export const CONSOLE = { w: 300, h: 127 };
/** Where each print lies in the picture: left, top, width, height in pixels. */
const AT = {
  console: [0, 0, 1536, 650], knob: [0, 656, 200, 200], windows: [206, 656, 250, 300], hazard: [462, 656, 240, 140], light: [708, 656, 140, 140], dim: [854, 656, 140, 140], fog: [1000, 656, 140, 140], buckle: [1146, 656, 140, 140],
  turn: [462, 802, 280, 150], wipe: [748, 802, 280, 150], cruise: [1034, 802, 280, 150],
};
/** The same as shares of the picture. */
export const PLACES = Object.fromEntries(Object.entries(AT).map(([k, [x, y, w, h]]) => [k, [x / W, y / H, w / W, h / H]]));

/** Runs in the browser. */
async function draw({ W, H, AT, CONSOLE }) {
  const c = new OffscreenCanvas(W, H), x = c.getContext('2d'), INK = '#d9dbd9', SANS = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';
  x.fillStyle = '#101112'; x.fillRect(0, 0, W, H);
  x.lineJoin = x.lineCap = 'round';
  const words = (t, a, b, size, { ink = INK, align = 'center', weight = 600, squeeze = 0.9 } = {}) => { x.save(); x.translate(a, b); x.scale(squeeze, 1); x.font = `${weight} ${size}px ${SANS}`; x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(t, 0, size * 0.04); x.restore(); };
  const box = (a, b, w, h, r, fill, edge, wide = 0.4) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = wide; x.stroke(); } };
  /** One line through points, or several. */
  const path = (list, wide, ink = INK, close, fill) => { x.beginPath(); for (const l of typeof list[0][0] === 'number' ? [list] : list) { l.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); if (close) x.closePath(); } if (fill) { x.fillStyle = fill; x.fill(); } if (wide) { x.strokeStyle = ink; x.lineWidth = wide; x.stroke(); } };
  const arc = (a, b, r, from, to, wide, ink = INK) => { x.beginPath(); x.arc(a, b, r, from * Math.PI / 180 - Math.PI / 2, to * Math.PI / 180 - Math.PI / 2); x.strokeStyle = ink; x.lineWidth = wide; x.stroke(); };
  const within = (name, wide, f) => { const [a, b, w, h] = AT[name]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); x.scale(w / wide, w / wide); f(wide, h / w * wide); x.restore(); };
  /** The maker's badge, as on the car. */
  const badge = (a, b, r) => {
    x.fillStyle = '#17181a'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); arc(a, b, r * 0.97, 0, 360, r * 0.07, '#c9ccd0');
    for (let q = 0; q < 4; q++) { x.fillStyle = q % 2 ? '#f2f4f5' : '#2a7fc4'; x.beginPath(); x.moveTo(a, b); x.arc(a, b, r * 0.6, q * Math.PI / 2 - Math.PI, q * Math.PI / 2 - Math.PI / 2); x.fill(); }
    arc(a, b, r * 0.62, 0, 360, r * 0.06, '#c9ccd0');
    [['B', -42], ['M', 0], ['W', 42]].forEach(([l, t]) => { x.save(); x.translate(a, b); x.rotate(t * Math.PI / 180); words(l, 0, -r * 0.79, r * 0.34, { weight: 700, squeeze: 1 }); x.restore(); });
  };

  within('console', CONSOLE.w, (w, h) => {
    x.fillStyle = '#121314'; x.fillRect(0, 0, w, h);
    const X = 16, Y = 8; // the cassette radio
    box(X, Y, 182, 54, 1.5, '#17181a', '#050506', 1);
    words('ANTI THEFT', X + 26, Y + 17, 4.2); x.fillStyle = '#5a0f0c'; x.beginPath(); x.arc(X + 25, Y + 10, 1.1, 0, 7); x.fill();
    box(X + 42, Y + 3, 76, 20, 0.6, '#26282b', '#08090a', 0.6); box(X + 45, Y + 4.5, 70, 14.5, 0.4, '#050506');
    path([[[X + 48, Y + 8], [X + 51, Y + 8], [X + 50.4, Y + 14], [X + 48.6, Y + 14]]], 0, INK, true, '#b9bcbd');
    badge(X + 76, Y + 11.5, 4.6);
    box(X + 87, Y + 9.4, 4.6, 4.4, 0.3, null, INK, 0.5); path([[X + 89.3, Y + 9.4], [X + 89.3, Y + 13.8]], 0.5); box(X + 93.6, Y + 9.4, 18, 4.4, 0.3, null, INK, 0.5); words('DOLBY NR', X + 102.6, Y + 11.7, 3.1);
    box(X + 119.5, Y + 3, 55, 20, 0.6, '#26282b', '#08090a', 0.6); box(X + 121.5, Y + 4.5, 51, 14.5, 0.4, '#07080a');
    words('UP', X + 47.5, Y + 30.5, 3.9); words('DN', X + 47.5, Y + 42, 3.9); words('FF', X + 68, Y + 30.5, 3.9); words('RW', X + 68, Y + 42, 3.9); box(X + 51.5, Y + 26.5, 13, 18, 0.8, '#070809', '#2a2c2f', 0.5);
    const key = (a, b, wide, high, text, size = 4) => { box(a, b, wide, high, 1, '#1d1f21', '#060607', 0.7); path([[a + 1, b + 0.7], [a + wide - 1, b + 0.7]], 0.35, '#3a3d41'); if (text) words(text, a + wide / 2, b + high / 2, size); };
    key(X + 74, Y + 26, 16.5, 7.4, 'BAND', 3.9); key(X + 74, Y + 36.8, 16.5, 7.4, 'WB', 3.9);
    ['1', '2', '3'].forEach((t, i) => key(X + 94 + i * 19.6, Y + 26, 16.5, 7.4, t)); ['4  EJ', '5  SB', '6  DD'].forEach((t, i) => key(X + 94 + i * 19.6, Y + 36.8, 16.5, 7.4, t, 3.7));
    box(X + 152, Y + 24.5, 17, 20, 1.2, '#1d1f21', '#060607', 0.7); words('+', X + 160.5, Y + 28.4, 5); box(X + 154, Y + 31.7, 13, 5, 0.6, '#101112', '#55585c', 0.4); words('MODE', X + 160.5, Y + 34.3, 3.4); path([[X + 159, Y + 40.6], [X + 162, Y + 40.6]], 0.7);
    const O = 203; // the on-board computer
    box(O, Y, 79, 54, 1.5, '#17181a', '#050506', 1);
    words('km/°C', O + 9.5, Y + 6, 3.4); words('miles/°F', O + 10, Y + 16, 3.4); box(O + 6, Y + 8.6, 7, 4, 0.6, '#202326', '#060607', 0.5);
    box(O + 20, Y + 3.5, 39, 11.5, 0.5, '#2b0d04', '#070707', 0.7);
    x.save(); x.shadowColor = '#ff6a1c'; x.shadowBlur = 6; x.font = `italic 700 8.6px ${SANS}`; x.fillStyle = '#ff8a35'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('10:42', O + 23.5, Y + 9.7); x.font = `italic 700 6.6px ${SANS}`; x.fillText('AM', O + 48, Y + 10.3); x.restore();
    const cols = [13.5, 27, 40, 53, 66.5];
    ['1000', '100', '10', '1', 'S/R'].forEach((t, i) => { words(t, O + cols[i], Y + 20.6, 3); box(O + cols[i] - 4, Y + 23, 8, 3.8, 0.6, '#212427', '#060607', 0.5); });
    ['HR/DATE', 'AVG MPG', 'RANGE', 'AVG MPH', 'TEMP'].forEach((t, i) => { words(t, O + cols[i], Y + 30.3, 2.8, { squeeze: 0.82 }); box(O + cols[i] - 5.6, Y + 32.6, 11.2, 4.4, 0.7, '#212427', '#060607', 0.5); });
    ['TIMER', 'ARR', 'DIST', 'M MPH', 'CODE'].forEach((t, i) => { words(t, O + cols[i], Y + 40.8, 2.8, { squeeze: 0.82 }); box(O + cols[i] - 5.6, Y + 43.2, 11.2, 4.4, 0.7, '#212427', '#060607', 0.5); });
    // The heating and its three slides.
    box(16, 66, 266, 57, 1.5, '#131415', '#040405', 0.8);
    box(30, 70, 22, 49, 1.5, '#0b0c0d', '#26282a', 0.5);
    for (let i = 0; i < 3; i++) key(33, 72.5 + i * 15.6, 16, 13, '');
    path([[37, 76.8], [45, 76.8], [46, 81], [36, 81]], 0.6, INK, true); for (let i = 0; i < 3; i++) path([[38.6 + i * 2.4, 82.8], [39.2 + i * 2.4, 80.5], [38.4 + i * 2.4, 78.5], [39 + i * 2.4, 76]], 0.5);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = r => [41 + Math.cos(a) * r, 94.6 + Math.sin(a) * r]; path([p(1), p(4.4)], 0.6); }
    arc(41, 110.2, 3.6, 30, 200, 0.6); arc(41, 110.2, 3.6, 215, 380, 0.6); path([[43.5, 105.4], [42.4, 106.8], [44.3, 107.4]], 0.6);
    box(57, 69.5, 84, 50, 1, '#060708', '#25272a', 0.6);
    for (let i = 0; i < 3; i++) { box(59, 72.8 + i * 15.5, 66, 11, 0.5, '#0d0e0f', '#1e2022', 0.4); words('0', 64.5, 77 + i * 15.5, 5, { weight: 700 }); path([[62.5, 80], [66.5, 80]], 0.5); }
    const COLD = '#2e7dc8', WARM = '#d8402c';
    for (const [a, r] of [[172, 17.4], [212, 17.4], [252, 17.4]]) {
      x.fillStyle = '#0a0b0c'; x.beginPath(); x.arc(a, 92.5, r + 1.6, 0, 7); x.fill();
      if (a === 212) { arc(a, 92.5, r, -98, 48, 2.2, '#eef0f0'); ['1', '2', '3'].forEach((t, i) => { const q = (66 + i * 24) * Math.PI / 180; words(t, a + Math.sin(q) * r, 92.5 - Math.cos(q) * r, 3.8); }); words('0', a - r * 0.94, 92.5 + 9, 3.8); } else {
        arc(a, 92.5, r, -112, -4, 3.4, COLD); arc(a, 92.5, r, 10, 116, 3.4, WARM);
        [['64', -112], ['68', -58], ['72', 3], ['76', 60], ['80', 116]].forEach(([t, q]) => { x.save(); x.translate(a, 92.5); x.rotate(q * Math.PI / 180); words(t, 0, -r, 3.1, { ink: '#ffffff', weight: 700 }); x.restore(); });
        words('TEMP', a - 1, 92.5 + 20.5, 3.6);
      }
    }
    for (let i = 0; i < 6; i++) arc(196 + i * 3.4, 116, 1.4, -90, 90, 0.5, '#8d9092'); path([[189, 111], [192, 114], [195, 111]], 0.6, '#8d9092');
    for (let i = 0; i < 5; i++) path([[221 + i, 69 + i * 1.6], [231 + i, 69 + i * 1.6]], 0.6, '#050506');
  });

  within('knob', 40, () => {
    x.fillStyle = '#0c0d0e'; x.fillRect(0, 0, 40, 40);
    x.fillStyle = '#1a1c1f'; x.beginPath(); x.arc(20, 20, 17, 0, 7); x.fill(); arc(20, 20, 16.6, 0, 360, 0.7, '#8e9296');
    [['#4aa3df', 0], ['#22336f', 2.1], ['#c8202c', 4.2]].forEach(([ink, d]) => path([[8.5 + d, 9.5 - d * 0.2], [5.4 + d, 27.5]], 1.9, ink));
    [16, 22, 28].forEach((a, i) => path([[a, 13.5], [a, i < 2 ? 26.5 : 20]], 0.9)); path([[16, 20], [28, 20]], 0.9);
    [['1', 16, 10.4], ['3', 22, 10.4], ['5', 28, 10.4], ['2', 16, 30], ['4', 22, 30], ['R', 28, 25]].forEach(([t, a, b]) => words(t, a, b, 4.8, { weight: 700 }));
  });
  within('windows', 70, () => {
    x.fillStyle = '#0e0f10'; x.fillRect(0, 0, 70, 84);
    const arrow = (a, b, up, fill) => path([[0, -4.4], [4.2, 0.2], [2, 0.2], [2, 4.4], [-2, 4.4], [-2, 0.2], [-4.2, 0.2]].map(([u, v]) => [a + u, b + (up ? v : -v)]), 0.7, INK, true, fill);
    for (const [a, b] of [[17, 22], [53, 22], [17, 62], [53, 62]]) { arrow(a, b - 9, true, INK); arrow(a, b + 9, false); }
  });
  within('hazard', 48, () => { x.fillStyle = '#121a18'; x.fillRect(0, 0, 48, 28); path([[24, 5.5], [33.5, 21.5], [14.5, 21.5]], 1.3, '#d0512a', true); path([[24, 11], [29, 19], [19, 19]], 1.1, '#d0512a', true); });
  const plain = (name, f) => within(name, 40, (w, h) => { x.fillStyle = '#131415'; x.fillRect(0, 0, w, h); f(w, h); });
  const lamp = (a, b, s, rays) => { x.beginPath(); x.arc(a, b, s, Math.PI / 2, Math.PI * 1.5, true); x.closePath(); x.strokeStyle = INK; x.lineWidth = s * 0.28; x.stroke(); for (let i = 0; i < rays; i++) path([[a - s * 0.7, b - s * 0.8 + i * s * 0.55], [a - s * 1.9, b - s * 0.8 + i * s * 0.55 + (rays === 3 ? s * 0.5 : 0)]], s * 0.24); };
  plain('light', () => { arc(20, 9, 2.6, 0, 360, 0.9); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; path([[20 + Math.cos(q) * 4, 9 + Math.sin(q) * 4], [20 + Math.cos(q) * 5.8, 9 + Math.sin(q) * 5.8]], 0.8); } lamp(24, 21, 2.7, 4); x.save(); x.translate(38, 0); x.scale(-1, 1); lamp(22, 21, 2.7, 4); x.restore(); words('0', 20, 34, 8); });
  plain('dim', () => { arc(20, 20, 12, 0, 360, 1.4); path([[20, 20], [27, 13]], 1.6); for (const q of [-120, -80, -40, 0, 40, 80, 120]) arc(20, 20, 9, q - 3, q + 3, 2.4); });
  plain('fog', () => { lamp(22, 20, 7, 3); path([[9, 11], [11, 15], [8, 19], [11, 24], [9, 29]], 1.3); });
  plain('buckle', () => { x.fillStyle = '#b3201b'; x.fillRect(0, 0, 40, 40); words('PRESS', 20, 20, 9, { ink: '#f2eceb', weight: 700 }); });
  plain('turn', w => { words('BC', 7.5, 5.6, 4.6); path([[4.5, 11], [7.5, 11], [7.5, 9.2], [11.4, 13], [7.5, 16.8], [7.5, 15], [4.5, 15]], 0.7, INK, true); words('R', 21, 6, 4.4); words('L', 21, 16, 4.4); for (const s of [-1, 1]) path([[1, -1], [3.6, -1], [3.6, -2.4], [6.6, 0], [3.6, 2.4], [3.6, 1], [1, 1]].map(([u, v]) => [21 + u * s, 11 + v]), 0.7, INK, true); });
  plain('wipe', () => { arc(27, 14, 8.6, -42, 42, 0.8); arc(27, 14, 3.4, -42, 42, 0.8); path([[21.3, 7.7], [24.6, 11.4]], 0.8); path([[32.7, 7.7], [29.4, 11.4]], 0.8); path([[27, 14.5], [30, 6.6]], 0.9); for (const y of [5.5, 8.8, 12.6]) path([[9, y + 2], [13, y], [17, y + 2]], 0.9); path([[24.6, 16.4], [27, 18], [29.4, 16.4]], 0.8); });
  plain('cruise', () => { words('RESUME', 24, 7, 4.8, { align: 'center' }); words('OFF', 20.5, 15.6, 4.8); path([[7, 9], [7, 7.4], [5, 7.4], [9, 4.4], [13, 7.4], [11, 7.4], [11, 9]], 0.7, INK, true); path([[7, 13.6], [7, 15.2], [5, 15.2], [9, 18.2], [13, 15.2], [11, 15.2], [11, 13.6]], 0.7, INK, true); });
  const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.9 });
  return Array.from(new Uint8Array(await blob.arrayBuffer()));
}
export const drawPicture = async page => Buffer.from(await page.evaluate(draw, { W, H, AT, CONSOLE }));

/** The number plate, for the car's own small picture. */
export const drawPlate = async page => Buffer.from(await page.evaluate(async () => {
  const c = new OffscreenCanvas(384, 192), x = c.getContext('2d');
  x.fillStyle = '#e9eae6'; x.fillRect(0, 0, 384, 192);
  x.fillStyle = '#23447a'; x.fillRect(0, 0, 384, 34); x.fillStyle = '#f3f4f2'; x.font = '700 22px Arial, "Liberation Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FAN MADE', 192, 18);
  x.save(); x.translate(192, 110); x.scale(0.86, 1); x.font = '700 104px Arial, "Liberation Sans", sans-serif'; x.fillStyle = '#1b2f57'; x.fillText('E34 525', 0, 0); x.restore();
  x.strokeStyle = '#c4c6c2'; x.lineWidth = 5; x.beginPath(); x.roundRect(4, 4, 376, 184, 14); x.stroke();
  for (const a of [70, 314]) for (const b of [22, 174]) { x.fillStyle = '#5b5e60'; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); }
  return Array.from(new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.86 })).arrayBuffer()));
}));
