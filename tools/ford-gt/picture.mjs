// The prints inside the Ford GT: touch screen, climate, switches, gear knob, steering wheel. One picture, drawn by us after photos (docs/ford-gt-cabin.md).
const W = 1536, H = 1336;
/** The touch screen's picture, millimetres. */
export const SCREEN = { w: 146, h: 84 };
/** The panel beside it: its middle (to the right of the car's middle, up; metres), its size and its knobs and buttons [x, y, radius] from there, millimetres, y up. */
export const HVAC = { mid: [0.125, 0.705], w: 80, h: 104, knobs: [[-17, 20, 10.4], [-17, -18, 10.4], [22, -1, 10.4]], buttons: [[4.6, 18, 5.4], [0.4, 1, 5.4], [4.2, -16, 5.4]] };
const GAP = 4, SIZES = { screen: [146, 84, 6], climate: [80, 104, 8], lights: [88, 44, 5], badge: [80, 12.6, 6], gears: [52, 52, 6], start: [26, 26, 8], lightknob: [39, 39, 5], usb: [66, 26, 4], knob: [20, 20, 8], park: [36, 26, 5], strap: [44, 15, 5], buckle: [24, 20, 5], hazard: [22, 16, 8], wing: [22, 16, 8], lift: [22, 16, 8], damp: [22, 16, 8], window: [16, 12, 7], locks: [34, 11, 6], open: [27, 16, 6], airbag: [34, 6, 7], plus: [10, 10, 7], minus: [10, 10, 7],
  w_keys_l: [40.4, 22.4, 7], w_keys_r: [40.4, 22.4, 7], w_keymid_l: [11.8, 24, 7], w_keymid_r: [11.8, 24, 7], w_low_l: [28.4, 7.8, 8], w_low_r: [28.4, 7.8, 8], w_arrow_l: [23.4, 9.9, 7], w_arrow_r: [23.4, 9.9, 7], w_drum_l: [20, 8.6, 8], w_drum_r: [20, 8.6, 8], w_top_l: [10.4, 9.4, 9], w_top_r: [10.4, 9.4, 9] };
/** Rows of prints, the tallest first. */
const AT = (() => { const out = {}, rooms = []; for (const [name, [w, h, k]] of Object.entries(SIZES).sort((a, b) => b[1][1] * b[1][2] - a[1][1] * a[1][2])) { const a = Math.round(w * k), b = Math.round(h * k); let r = rooms.find(q => q.x + a <= q.to && b <= q.h); if (!r) { const y = rooms.reduce((m, q) => Math.max(m, q.y + q.h + GAP), 0); r = { x: 0, y, h: b, to: W }; rooms.push(r); } out[name] = [r.x, r.y, a, b]; if (r.h - b > 60) rooms.push({ x: r.x, y: r.y + b + GAP, h: r.h - b - GAP, to: r.x + a }); r.x += a + GAP; } return out; })();
if (Object.values(AT).some(([, y, , h]) => y + h > H)) throw new Error(`The prints need ${Math.max(...Object.values(AT).map(([, y, , h]) => y + h))} lines`);
/** Where each print lies, as shares of the picture. */
export const PLACES = Object.fromEntries(Object.entries(AT).map(([k, [x, y, w, h]]) => [k, [x / W, y / H, w / W, h / H]]));

/** Runs in the browser. */
async function draw({ W, H, AT, HVAC, SIZES }) {
  const c = new OffscreenCanvas(W, H), x = c.getContext('2d'), INK = '#dcdfe0', DIM = '#8f9498', SANS = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';
  x.fillStyle = '#131415'; x.fillRect(0, 0, W, H); x.lineJoin = x.lineCap = 'round';
  const words = (t, a, b, size, { ink = INK, align = 'center', weight = 600, squeeze = 1.12 } = {}) => { x.save(); x.translate(a, b); x.scale(squeeze, 1); x.font = `${weight} ${size}px ${SANS}`; x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(t, 0, size * 0.04); x.restore(); };
  const path = (list, wide, ink = INK, close, fill) => { x.beginPath(); for (const l of typeof list[0][0] === 'number' ? [list] : list) { l.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); if (close) x.closePath(); } if (fill) { x.fillStyle = fill; x.fill(); } if (wide) { x.strokeStyle = ink; x.lineWidth = wide; x.stroke(); } };
  const box = (a, b, w, h, r, fill, edge, wide = 0.4) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = wide; x.stroke(); } };
  const arc = (a, b, r, from, to, wide, ink = INK) => { x.beginPath(); x.arc(a, b, r, from * Math.PI / 180 - Math.PI / 2, to * Math.PI / 180 - Math.PI / 2); x.strokeStyle = ink; x.lineWidth = wide; x.stroke(); };
  const fade = (x0, y0, x1, y1, stops) => { const f = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, ink]) => f.addColorStop(t, ink)); return f; };
  const plain = (name, f, ink = '#131415') => { const [a, b, w, h] = AT[name], [wide, high] = SIZES[name]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); x.scale(w / wide, h / high); x.fillStyle = ink; x.fillRect(0, 0, wide, high); f(wide, high); x.restore(); };

  // The touch screen: time and outside temperature on top, map, radio and phone below. Our own drawing.
  plain('screen', (w, h) => {
    x.fillStyle = fade(0, 0, 0, h, [[0, '#0c1319'], [1, '#05080b']]); x.fillRect(0, 0, w, h);
    x.fillStyle = '#0a0f14'; x.fillRect(0, 0, w, 10.5); words('10:32', 9, 5.6, 4.6, { align: 'left', weight: 500 }); words('72°', w - 9, 5.6, 4.6, { align: 'right', weight: 500 }); path([[0, 10.5], [w, 10.5]], 0.25, '#2b7fa8');
    x.save(); x.beginPath(); x.rect(3, 13, 86, 55); x.clip(); x.fillStyle = '#12202a'; x.fillRect(3, 13, 86, 55);
    path([[-2, 52], [22, 47], [40, 49], [66, 40], [92, 38]], 7, '#15303f'); for (const l of [[[10, 10], [18, 70]], [[3, 30], [89, 20]], [[30, 10], [40, 70]], [[3, 62], [89, 55]], [[60, 10], [66, 70]], [[76, 10], [84, 70]], [[3, 42], [34, 38], [62, 30], [89, 30]]]) path(l, 0.9, '#34505f'); path([[3, 42], [34, 38], [62, 30], [89, 30]], 1.5, '#4f7486'); path([[37, 53], [34.6, 38], [62, 30], [74, 30]], 1.5, '#2fa4dc'); path([[37, 56], [39.4, 61], [37, 59.6], [34.6, 61]], 0, INK, true, '#f2f5f6'); x.restore();
    box(91, 13, 52, 26.5, 0.6, '#101a21', '#22323c', 0.3); words('FM 98.7', 95, 20, 4.8, { align: 'left', weight: 500 }); words('Stereo', 95, 26, 3.2, { align: 'left', ink: DIM, weight: 400 }); path([[95, 33.5], [139, 33.5]], 0.7, '#33454f'); path([[95, 33.5], [116, 33.5]], 0.7, '#2fa4dc');
    box(91, 41.5, 52, 26.5, 0.6, '#101a21', '#22323c', 0.3); words('Phone', 95, 48.4, 4.4, { align: 'left', weight: 500 }); words('Connect a device', 95, 55, 3.2, { align: 'left', ink: DIM, weight: 400 }); arc(134, 58.5, 4, 0, 360, 0.5, '#2fa4dc'); path([[134, 56.4], [134, 60.6]], 0.6, '#2fa4dc'); path([[131.9, 58.5], [136.1, 58.5]], 0.6, '#2fa4dc');
    x.fillStyle = '#0a0f14'; x.fillRect(0, 70.5, w, 14); ['Audio', 'Climate', 'Phone', 'Nav', 'Apps', 'Settings'].forEach((t, i) => { const a = (i + 0.5) * w / 6; words(t, a, 79.6, 3.3, { weight: 500, ink: i === 3 ? '#4fb8e6' : '#b9c2c7' }); box(a - 2.2, 72.6, 4.4, 3.4, 0.9, null, i === 3 ? '#4fb8e6' : '#7e8b92', 0.5); if (i) path([[i * w / 6, 72.5], [i * w / 6, 82]], 0.2, '#22323c'); });
  });
  // Climate: figures and signs around the knobs.
  plain('climate', (w, h) => {
    const X = a => a + w / 2, Y = b => h / 2 - b, [t, f, m] = HVAC.knobs, far = (k, q, r) => [X(k[0]) + Math.sin(q * Math.PI / 180) * r, Y(k[1]) - Math.cos(q * Math.PI / 180) * r];
    [['80', 2], ['75', -42], ['70', -82], ['65', -122], ['60', -166]].forEach(([s, q]) => words(s, ...far(t, q, 15.4), 3.1)); arc(X(t[0]), Y(t[1]), 12.6, -170, 6, 0.25, '#4d5154');
    words('+', ...far(f, 0, 15.4), 4.6); words('–', ...far(f, -168, 15.2), 4.6); { const [a, b] = far(f, -84, 15.6); for (const q of [0, 120, 240]) { const r = q * Math.PI / 180; x.beginPath(); x.ellipse(a + Math.sin(r) * 1.1, b - Math.cos(r) * 1.1, 0.7, 1.15, r, 0, 7); x.strokeStyle = INK; x.lineWidth = 0.4; x.stroke(); } }
    { const [a, b] = far(m, 4, 16.6); path([[a - 2.8, b - 1.8], [a + 2.8, b - 1.8], [a + 2, b + 1.4], [a - 2, b + 1.4]], 0.45, INK, true); for (const d of [-1, 0, 1]) path([[a + d * 1.2, b + 2.4], [a + d * 1.2 + 0.3, b + 0.8], [a + d * 1.2 - 0.3, b - 0.4]], 0.35); }
    [-30, -62, -92, -122, -156].forEach((q, i) => { const [a, b] = far(m, q, 14.6); x.beginPath(); x.arc(a, b - 1.5, 0.6, 0, 7); x.fillStyle = INK; x.fill(); path([[a, b - 0.7], [a, b + 0.8], [a + 1.3, b + 0.8], [a + 1.3, b + 1.9]], 0.45); if (i < 4) path([[a - 2.3, b + (i % 2 ? 1.2 : -0.4)], [a - 1.1, b + (i % 2 ? 1.2 : -0.4)]], 0.4); });
    HVAC.buttons.forEach(([a, b, r], i) => { x.beginPath(); x.arc(X(a), Y(b), r + 0.5, 0, 7); x.fillStyle = '#050505'; x.fill(); x.beginPath(); x.arc(X(a), Y(b), r - 0.1, 0, 7); x.fillStyle = '#1b1c1e'; x.fill(); if (i === 1) { path([[X(a) - 3, Y(b) + 1], [X(a) - 2.4, Y(b) - 0.2], [X(a) - 0.8, Y(b) - 1.5], [X(a) + 1, Y(b) - 1.5], [X(a) + 2.2, Y(b) - 0.1], [X(a) + 3, Y(b) + 0.2], [X(a) + 3, Y(b) + 1]], 0.4, INK, true); path([[X(a) - 1, Y(b)], [X(a) + 1.2, Y(b)], [X(a) + 0.6, Y(b) - 0.6]], 0.35); } else words(i ? 'A/C' : 'AUTO', X(a), Y(b), i ? 3 : 2.5); });
  });
  plain('knob', w => { const m = w / 2; x.fillStyle = '#0a0a0b'; x.fillRect(0, 0, w, w); for (let i = 0; i < 24; i++) { const q = i / 24 * 2 * Math.PI, a = 0.5 + 0.5 * Math.cos(q * 2 + 0.7); path([[m, m], [m + Math.cos(q) * 9, m + Math.sin(q) * 9], [m + Math.cos(q + 0.28) * 9, m + Math.sin(q + 0.28) * 9]], 0, INK, true, `rgb(${[18, 18, 19].map(v => Math.round(v + 52 * a ** 3)).join()})`); } arc(m, m, 8.7, 0, 360, 0.5, '#34363a'); path([[m - 1, m - 4], [m - 3.4, m - 8.6], [m + 3.4, m - 8.6], [m + 1, m - 4]], 0, INK, true, '#e6e8e9'); });

  // The light switch: a wide plate with the two fog lamps at its ends, the knob with its white line.
  plain('lights', (w, h) => {
    const lamp = (a, b, s, k = 1, back) => { x.beginPath(); x.arc(a + s * 0.6 * k, b, 2 * k, -Math.PI / 2, Math.PI / 2, s < 0); x.closePath(); x.strokeStyle = INK; x.lineWidth = 0.5 * k; x.stroke(); for (let i = 0; i < 3; i++) path([[a - s * 0.5 * k, b - 1.5 * k + i * 1.5 * k], [a - s * 3.4 * k, b - 1 * k + i * 1.5 * k]], 0.45 * k); if (back) path([[a - s * 2 * k, b - 2.4 * k], [a - s * 1.6 * k, b], [a - s * 2.2 * k, b + 2.4 * k]], 0.4 * k); };
    for (const s of [-1, 1]) { const a = w / 2 + s * 33.5; path([[a - 7, 12], [a + 7, 12], [a + 7, 32], [a - 7, 32]], 0.5, '#060606', true, '#1a1b1d'); lamp(a, 22, s, 1.15, true); path([[a - 2.6, 28.6], [a + 2.6, 28.6]], 0.5, '#3c6f8c'); }
    words('O', 24.5, 12.6, 3.4); lamp(33, 5.4, 1, 0.72); words('AUTO', 55.6, 5.6, 3); lamp(63.6, 12.6, 1, 0.72);
  }, '#111213');
  plain('lightknob', w => { const m = w / 2; x.fillStyle = fade(0, 0, w, w, [[0, '#26282a'], [0.5, '#17181a'], [1, '#0c0d0e']]); x.fillRect(0, 0, w, w); box(m - 4.4, 2, 8.8, w - 4, 4, '#1d1f21', '#0a0a0b', 0.5); path([[m, 4], [m, 11.4]], 1.1, '#eef0f1'); });
  plain('badge', (w, h) => { [['#2b3f8c', 0], ['#d7dadb', 2.4], ['#c02a22', 4.2]].forEach(([ink, a], i) => path([[a + 3, 0], [a + 5.4 - i * 0.6, 0], [a + 1.6 - i * 0.6, h], [a - 1, h]], 0, INK, true, ink)); gt(20, h / 2 + 0.2, 0.32, '#3a3d3f', 1.6); words('017', 66, h / 2, 8, { weight: 500, squeeze: 1.1, ink: '#d3d6d8' }); }, '#0c0c0d');
  plain('usb', (w, h) => { for (const a of [14, 31]) { box(a - 7, 8.6, 14, 6.4, 0.8, '#020202', '#4b4e51', 0.5); x.fillStyle = '#d9dbdc'; x.fillRect(a - 5, 11, 10, 1.6); } x.beginPath(); x.arc(52, 12.6, 8.6, 0, 7); x.fillStyle = '#191a1c'; x.fill(); x.strokeStyle = '#3a3d40'; x.lineWidth = 0.6; x.stroke(); words('12V', 52, 12.8, 4.4, { ink: DIM }); words('USB', 22.5, 20.4, 3, { ink: DIM }); });
  plain('buckle', w => { x.fillStyle = '#c3200f'; x.fillRect(0, 0, w, 20); words('PRESS', w / 2, 10, 4.8, { ink: '#f6e6e2' }); });
  plain('strap', (w, h) => { x.fillStyle = '#0e0e0f'; x.fillRect(0, 0, w, h); gt(w / 2, h / 2, 0.42, '#e8eaea'); });
  function gt(a, b, k, ink, wide = 2.2) { const s = ([u, v]) => [a + (u + v * 0.28) * k, b - v * k]; for (const l of [[[-1, 9], [-28, 9], [-34, 4], [-34, -5], [-29, -9], [-4, -9], [-4, 1], [-18, 1]], [[3, 7.4], [38, 7.4]], [[13, 7], [13, -9]]]) path(l.map(s), wide * k * 2, ink); }
  plain('start', w => { const m = w / 2, f = x.createRadialGradient(m - 3, m - 4, 1, m, m, 13); f.addColorStop(0, '#ff6a58'); f.addColorStop(0.45, '#e0261b'); f.addColorStop(1, '#a60f0a'); x.fillStyle = f; x.fillRect(0, 0, w, w); words('ENGINE', m, m - 4.4, 2.9, { ink: '#ffe9e4' }); words('START', m, m + 0.3, 3.6, { ink: '#ffe9e4', weight: 700 }); words('STOP', m, m + 4.8, 2.9, { ink: '#ffe9e4' }); });
  plain('gears', w => { const m = w / 2, f = x.createRadialGradient(m, m, 2, m, m, 26); f.addColorStop(0, '#1b1c1e'); f.addColorStop(1, '#0b0b0c'); x.fillStyle = f; x.fillRect(0, 0, w, w); arc(m, m, 23.6, 0, 360, 0.4, '#2f3235'); ['P', 'R', 'N', 'D'].forEach((t, i) => { const q = (-66 + i * 44) * Math.PI / 180; words(t, m + Math.sin(q) * 17, m - Math.cos(q) * 17, 7, { weight: 600 }); }); arc(m, m, 9, -42, 42, 0.7, '#9aa0a3'); words('M', m, m, 7.4); });
  const mark = { hazard: () => path([[11, 3.4], [16, 12], [6, 12]], 0.9, '#e7e9ea', true), wing: () => { path([[5, 6], [9, 4.4], [17, 5]], 1); path([[11, 7.6], [11, 12.6]], 0.7); path([[9.6, 11], [11, 12.8], [12.4, 11]], 0.7); path([[9.6, 9], [11, 7.2], [12.4, 9]], 0.7); }, lift: () => { path([[4, 9.4], [5, 7.6], [8, 5.4], [12.4, 5.4], [15, 7.4], [18, 8], [18, 9.4]], 0.8, INK, true); path([[11, 14], [11, 11.2]], 0.7); path([[9.7, 12.4], [11, 11], [12.3, 12.4]], 0.7); }, damp: () => { path([[11, 2.6], [11, 5]], 0.8); path([[8.4, 5], [13.6, 5.9], [8.4, 7.2], [13.6, 8.4], [8.4, 9.7], [13.6, 10.9]], 0.7); path([[11, 11], [11, 13.4]], 0.8); } };
  for (const k in mark) plain(k, mark[k], '#1d1e20');
  plain('park', (w, h) => { arc(w / 2, h / 2, 4, 0, 360, 0.6); words('P', w / 2, h / 2, 5.4); arc(w / 2, h / 2, 5.8, 45, 135, 0.6); arc(w / 2, h / 2, 5.8, 225, 315, 0.6); }, '#202123');
  plain('window', (w, h) => { path([[3.6, 9], [3.6, 6], [6, 3.2], [12.6, 3.2], [12.6, 9]], 0.6, INK, true); path([[8.4, 8], [8.4, 5], [7.2, 6.4]], 0.5); path([[8.4, 5], [9.6, 6.4]], 0.5); }, '#17181a');
  plain('locks', (w, h) => { for (const [a, open] of [[9, 0], [25, 1]]) { box(a - 2.6, 5, 5.2, 4, 0.5, '#5fb7df'); arc(a + open * 1.8, 5, 1.7, -90, 90, 0.6, '#5fb7df'); } path([[17, 2], [17, 9]], 0.3, '#3a3d40'); }, '#121314');
  plain('open', (w, h) => { path([[8, 11.6], [8, 7.6], [11.4, 4.4], [19, 4.4], [19, 11.6]], 0.6, INK, true); path([[11, 8.6], [14.6, 8.6]], 0.6); }, '#1b1c1e');
  plain('airbag', (w, h) => words('AIRBAG', w / 2, h / 2, 5, { ink: '#2e3032', weight: 600, squeeze: 1.14 }), '#1d1e1f');
  plain('plus', w => { path([[5, 2], [5, 8]], 0.9); path([[2, 5], [8, 5]], 0.9); }, '#292a2b'); plain('minus', w => path([[2, 5], [8, 5]], 0.9), '#292a2b');

  // The steering wheel's keys.
  const KEY = '#1a1b1d', tri = (a, b, s, r = 1.5) => path([[a, b - s * r], [a + r * 1.1, b + s * r * 0.8], [a - r * 1.1, b + s * r * 0.8]], 0.4, INK, true);
  plain('w_keys_l', (w, h) => { words('CAN', 6.8, h / 2, 3.7); words('ON', 34, h / 2 - 2.1, 3.5); words('OFF', 34, h / 2 + 2.1, 3.5); }, KEY);
  plain('w_keymid_l', (w, h) => { words('SET+', w / 2, 4.4, 3.3, { squeeze: 1 }); words('RES', w / 2, h / 2, 3.5); words('SET–', w / 2, h - 4.4, 3.3, { squeeze: 1 }); for (const b of [8, 16]) path([[0, b], [w, b]], 0.5, '#050506'); }, KEY);
  plain('w_keys_r', (w, h) => { path([[8.6, 13.6], [9.6, 13.6], [9.8, 10], [5, 10]], 0.55); path([[6.4, 8.6], [4.8, 10], [6.4, 11.4]], 0.55); box(32.4, 8.4, 2.2, 4, 1.1, null, INK, 0.5); arc(33.5, 11.4, 2.3, 100, 260, 0.45); path([[33.5, 13.7], [33.5, 15]], 0.5); for (const r of [3, 4.3]) { arc(34.6, 10.4, r, 58, 122, 0.45); arc(32.4, 10.4, r, 238, 302, 0.45); } }, KEY);
  plain('w_keymid_r', (w, h) => { tri(w / 2, 4.6, 1); words('OK', w / 2, h / 2, 3.7); tri(w / 2, h - 4.6, -1); for (const b of [8, 16]) path([[0, b], [w, b]], 0.5, '#050506'); }, KEY);
  plain('w_low_l', (w, h) => { const b = h / 2; for (const [a, s] of [[8.6, -1], [19.8, 1]]) { path([[a + s * 1.2, b], [a - s * 1.4, b - 1.5], [a - s * 1.4, b + 1.5]], 0.45, INK, true); path([[a + s * 1.9, b - 1.6], [a + s * 1.9, b + 1.6]], 0.55); } }, KEY);
  plain('w_low_r', (w, h) => words('–VOL+', w / 2, h / 2, 4), KEY);
  const arrow = (w, h, s) => { const a = w / 2 + s * 1.6, b = h / 2; path([[a + s * 4.2, b], [a + s * 0.8, b - 2.3], [a + s * 0.8, b - 0.95], [a - s * 3.6, b - 0.95], [a - s * 3.6, b + 0.95], [a + s * 0.8, b + 0.95], [a + s * 0.8, b + 2.3]], 0.5, INK, true); };
  plain('w_arrow_l', (w, h) => arrow(w, h, -1), KEY); plain('w_arrow_r', (w, h) => arrow(w, h, 1), KEY);
  plain('w_drum_l', (w, h) => words('MODE', w / 2, h / 2, 4.4), '#161718');
  plain('w_drum_r', (w, h) => { path([[6.4, 3], [13.6, 3], [11.4, 6.4], [8.6, 6.4]], 0.5, INK, true); path([[10, 7.4], [12, 4]], 0.5); }, '#161718');
  plain('w_top_l', (w, h) => { x.beginPath(); x.arc(4.6, h / 2, 1.9, Math.PI / 2, -Math.PI / 2, false); x.closePath(); x.strokeStyle = INK; x.lineWidth = 0.45; x.stroke(); for (let i = 0; i < 3; i++) path([[5.6, h / 2 - 1.4 + i * 1.4], [8.2, h / 2 - 1.4 + i * 1.4]], 0.4); }, KEY);
  plain('w_top_r', (w, h) => { path([[2.6, 3.6], [7.8, 3.6], [6.6, 6.6], [3.8, 6.6]], 0.45, INK, true); path([[5.2, 5.6], [5.2, 2.6], [3.6, 2], [6.8, 2]], 0.4); }, KEY);
  const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.92 });
  return Array.from(new Uint8Array(await blob.arrayBuffer()));
}
export const drawInside = async page => Buffer.from(await page.evaluate(draw, { W, H, AT, HVAC, SIZES }));
