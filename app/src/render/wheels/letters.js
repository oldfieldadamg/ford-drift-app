// The words on the wheels, drawn by hand on small canvases: block letters with their own shapes for the makers' marks, and plain lines for the small print.

/** Where the words are in the picture, as shares of it: [left, top, right, bottom]. */
export const PLACES = { logo: [0, 0, 1, 0.54], rays: [0, 0.56, 0.5, 0.71], splus: [0.5, 0.56, 1, 0.71], forged: [0, 0.71, 0.5, 0.86], japan: [0.5, 0.71, 1, 0.86], jwl: [0, 0.86, 0.25, 1], via: [0.25, 0.86, 0.5, 1] };

/** The same for the two stickers on the spokes of the 14 and 15 inch wheels, which have a picture of their own. */
export const STICKERS = { volk: [0, 0, 0.84, 0.5], engineering: [0, 0.5, 1, 1] };
// Every letter as lines through points on a grid 4 wide and 6 high, y down.
const LETTERS = {
  B: ['00 06 36 45 44 33 03', '33 42 41 30 00'], T: ['00 40', '20 26'], X: ['00 46', '40 06'], Z: ['00 40 06 46'], '+': ['03 43', '21 25'], '/': ['06 40'],
  0: ['10 30 41 45 36 16 05 01 10'], 1: ['11 20 26'], 2: ['01 10 30 41 42 06 46'], 3: ['01 10 30 41 42 33 44 45 36 16 05', '33 13'], 4: ['36 30 04 44'], 5: ['40 00 03 33 44 45 36 16 05'], 6: ['41 30 10 01 05 16 36 45 44 33 03'], 7: ['00 40 16'], 8: ['13 02 01 10 30 41 42 33 13 04 05 16 36 45 44 33'], 9: ['43 13 02 01 10 30 41 45 36 16 05'],
  A: ['04 06', '46 42 30 10 02 06', '04 44'], C: ['41 30 10 01 05 16 36 45'], D: ['00 06 26 45 41 20 00'], E: ['40 00 06 46', '03 33'], F: ['40 00 06', '03 33'], G: ['41 30 10 01 05 16 36 45 43 23'],
  H: ['00 06', '40 46', '03 43'], I: ['00 06'], J: ['30 35 26 16 05'], K: ['00 06', '40 03 46'], L: ['00 06 46'], M: ['06 00 23 40 46'], N: ['06 00 46 40'], O: ['10 30 41 45 36 16 05 01 10'], P: ['06 00 30 41 42 33 03'],
  Q: ['10 30 41 45 36 16 05 01 10', '24 46'], R: ['06 00 30 41 42 33 03', '23 46'], S: ['41 30 10 01 02 13 33 44 45 36 16 05'], U: ['00 05 16 36 45 40'], V: ['00 26 40'], W: ['00 16 23 36 40'], Y: ['00 23 40', '23 26'], '-': ['03 33'], '.': ['06 06'],
  '\u039b': ['06 30 40 46', '14 44'], '\u039f': ['00 30 36 06 00 30'], // the A and O of the stickers
  a: ['12 32 43 46 16 05 14 44'], c: ['42 12 03 05 16 46'], e: ['04 44 43 32 12 03 05 16 46'], g: ['42 12 03 05 16 46', '42 47 38 08'], h: ['00 06', '03 12 32 43 46'], i: ['02 06', '00 00'], l: ['00 06'], n: ['02 06', '03 12 32 43 46'],
};
const broad = c => ({ '\u039f': 3, I: 0, i: 0, l: 0, '.': 0, ' ': 1, '-': 3 }[c] ?? 4);
/** The lines of a word: { lines: [[x, y], ...], ...}, on the same grid, and how long it is. */
export function strokes(text, gap = 1.6) {
  const lines = [];
  let left = 0;
  for (const c of text) { for (const line of LETTERS[c] || []) lines.push(line.split(' ').map(p => [left + +p[0], +p[1]])); left += broad(c) + gap; }
  return { lines, long: left - gap };
}

/** One path with a whole word on the canvas's context g. size: height of the letters. stretch: of their width. gap: between two, in grid squares. slant: how far the tops lean over. Returns its length. */
export function word(g, text, x, y, { size, stretch = 1, gap = 1.6, slant = 0 }) {
  const u = size / 6, { lines, long } = strokes(text, gap);
  for (const line of lines) line.forEach(([left, down], k) => {
    const px = x + left * u * stretch + slant * (6 - down) * u, py = y + down * u;
    if (k) g.lineTo(px, py + (line.length === 2 && String(line[0]) === String(line[1]) ? 0.01 : 0)); else g.moveTo(px, py);
  });
  return long * u * stretch;
}


// Block letters: outlines on a height of 1, y up, [x, y, how round that corner is]. w: width, s: thickness of upright strokes, b: of level ones, r: how round. What lies inside another outline is a hole.
const box = (l, b, r, t, q = 0) => [[l, b, q], [r, b, q], [r, t, q], [l, t, q]];
const BLOCK = {
  A: ({ w, s, b }) => [[[0, 0], [s * 1.06, 0], [s * 1.06 + (w / 2 - s) * 0.2, 0.17], [w - s * 1.06 - (w / 2 - s) * 0.2, 0.17], [w - s * 1.06, 0], [w, 0], [w / 2 + s * 0.6, 1], [w / 2 - s * 0.6, 1]], [[s * 1.06 + (w / 2 - s) * 0.52, 0.17 + b], [w - s * 1.06 - (w / 2 - s) * 0.52, 0.17 + b], [w / 2, 0.78]]],
  a: ({ w, s, b, r }) => [[[0, 0], [s, 0], [s, 0.24], [w - s, 0.24], [w - s, 0], [w, 0], [w, 1, r], [0, 1, r * 2.4]], box(s, 0.24 + b, w - s, 1 - b, r * 0.4)], // the A of narrow words
  B: ({ w, s, b, r }) => [[[0, 0], [w, 0, r], [w, 0.5, r * 0.6], [w * 0.95, 0.54, 0.02], [w * 0.97, 0.58, r * 0.4], [w * 0.97, 1, r], [0, 1]], box(s, b, w - s, 0.5 - b * 0.42, r * 0.5), box(s, 0.5 + b * 0.5, w * 0.97 - s, 1 - b, r * 0.5)],
  C: ({ w, s, b, r }) => [[[0, 0, r], [w, 0, r], [w, 0.37], [w - s, 0.37], [w - s, b, r * 0.4], [s, b, r * 0.4], [s, 1 - b, r * 0.4], [w - s, 1 - b, r * 0.4], [w - s, 0.65], [w, 0.65], [w, 1, r], [0, 1, r]]],
  E: ({ w, s, b }) => [[[0, 0], [w, 0], [w, b], [s, b], [s, 0.5 - b * 0.46], [w * 0.95, 0.5 - b * 0.46], [w * 0.95, 0.5 + b * 0.46], [s, 0.5 + b * 0.46], [s, 1 - b], [w, 1 - b], [w, 1], [0, 1]]],
  G: ({ w, s, b, r }) => [[[0, 0, r], [w, 0, r * 0.4], [w, 0.54], [w * 0.5, 0.54], [w * 0.5, 0.54 - b * 0.9], [w - s, 0.54 - b * 0.9], [w - s, b], [s, b, r * 0.4], [s, 1 - b, r * 0.4], [w - s * 0.2, 1 - b], [w - s * 0.2, 1, r * 0.4], [0, 1, r]]],
  I: ({ s }) => [box(0, 0, s, 1)],
  K: ({ w, s }) => [[[0, 0], [s, 0], [s, 0.35], [s * 1.25, 0.41], [w - s * 1.14, 0], [w, 0], [w * 0.5 + s * 0.52, 0.55], [w, 1], [w - s * 1.14, 1], [s, 0.6], [s, 1], [0, 1]]],
  L: ({ w, s, b }) => [[[0, 0], [w, 0], [w, b], [s, b], [s, 1], [0, 1]]],
  N: ({ w, s }) => [[[0, 0], [s, 0], [s, 0.6], [w - s * 1.05, 0], [w, 0], [w, 1], [w - s, 1], [w - s, 0.4], [s * 1.05, 1], [0, 1]]],
  O: ({ w, s, b, r }) => [box(0, 0, w, 1, r), box(s, b, w - s, 1 - b, r * 0.55)],
  R: ({ w, s, b, r }) => [[[0, 0], [s, 0], [s, 0.34], [w * 0.5, 0.34], [w - s * 1.08, 0], [w, 0], [w * 0.5 + s * 0.62, 0.35], [w, 0.35, r], [w, 1, r], [0, 1]], box(s, 0.34 + b * 0.85, w - s, 1 - b, r * 0.5)],
  r: ({ w, s, b, r }) => [[[0, 0], [s, 0], [s, 0.4], [w - s, 0.4, r * 0.4], [w - s, 0], [w, 0], [w, 0.44], [w * 0.93, 0.5], [w, 0.56], [w, 1, r], [0, 1]], box(s, 0.4 + b, w - s, 1 - b, r * 0.4)], // of narrow words
  S: ({ w, s, b, r }) => [[[0, 0], [w, 0, r], [w, 0.5 + b / 2, r], [s, 0.5 + b / 2, r * 0.3], [s, 1 - b, r * 0.3], [w * 0.98, 1 - b], [w * 0.98, 1], [0, 1, r], [0, 0.5 - b / 2, r], [w - s, 0.5 - b / 2, r * 0.3], [w - s, b, r * 0.3], [0, b]]],
  T: ({ w, s, b }) => [[[w / 2 - s / 2, 0], [w / 2 + s / 2, 0], [w / 2 + s / 2, 1 - b], [w, 1 - b], [w, 1], [0, 1], [0, 1 - b], [w / 2 - s / 2, 1 - b]]],
  V: ({ w, s }) => [[[w / 2 - s * 0.55, 0], [w / 2 + s * 0.55, 0], [w, 1], [w - s * 1.02, 1], [w / 2, 0.3], [s * 1.02, 1], [0, 1]]],
  W: ({ w, s }) => [[[0, 1], [s, 1], [w * 0.29, 0.34], [w * 0.5 - s * 0.42, 1], [w * 0.5 + s * 0.42, 1], [w * 0.71, 0.34], [w - s, 1], [w, 1], [w * 0.71 + s * 0.55, 0], [w * 0.71 - s * 0.45, 0], [w * 0.5, 0.6], [w * 0.29 + s * 0.45, 0], [w * 0.29 - s * 0.55, 0]]],
  Y: ({ w, s }) => [[[w / 2 - s / 2, 0], [w / 2 + s / 2, 0], [w / 2 + s / 2, 0.42], [w, 1], [w - s * 1.12, 1], [w / 2, 0.62], [s * 1.12, 1], [0, 1], [w / 2 - s / 2, 0.42]]],
  3: ({ w, s, b, r }) => [[[0, 0], [w, 0, r], [w, 0.5, r * 0.3], [w, 1, r], [0, 1], [0, 1 - b], [w - s, 1 - b, r * 0.3], [w - s, 0.5 + b / 2, r * 0.3], [w * 0.24, 0.5 + b / 2], [w * 0.24, 0.5 - b / 2], [w - s, 0.5 - b / 2, r * 0.3], [w - s, b, r * 0.3], [0, b]]],
  7: ({ w, s, b }) => [[[0, 1], [w, 1], [w, 1 - b], [w * 0.42 + s * 0.6, 0], [w * 0.42 - s * 0.5, 0], [w - s * 1.15, 1 - b], [0, 1 - b]]],
  '/': ({ w }) => [box(0, 0, w, 1)],
};
/**
 * One path with a word in block letters on the canvas's context g, its lower left corner at x, y. size: height. form: w, s, b, r as above. gap: between two letters. slant: how far the tops lean over, all as shares of the height. of: { letter: more of the form }. Returns its length.
 */
function block(g, text, x, y, size, { w, s, b = s, r = 0, gap = 0.1, slant = 0, of = {} }) {
  let left = 0;
  for (const c of text) {
    const form = { w, s, b, r, ...of[c] }, broad2 = c === 'I' ? form.s : form.w, put = ([u, v]) => [x + (left + u + v * slant) * size, y - v * size];
    if (c === ' ') { left += w * 0.6; continue; }
    for (const line of BLOCK[c](form)) {
      const at = line.map(put), n = at.length, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      g.moveTo(...mid(at[n - 1], at[0]));
      line.forEach(([, , round = 0], k) => { const p = at[k], q = mid(p, at[(k + 1) % n]); if (round > 0) g.arcTo(...p, ...q, round * size); else g.lineTo(...p); g.lineTo(...q); });
      g.closePath();
    }
    left += broad2 + gap;
  }
  return (left - gap) * size;
}
/** Words over their edges: first the widest edge of all of them, then the next, then the letters. edges: [[width on each side, colour], ...]. */
function edged(g, edges, colour, write) {
  for (const [wide, tint] of edges) { g.beginPath(); write(); Object.assign(g, { strokeStyle: tint, lineWidth: wide * 2, lineJoin: 'miter', miterLimit: 2.4 }); g.stroke(); }
  g.beginPath(); write(); g.fillStyle = colour; g.fill('evenodd');
}
/** Small print in plain lines, in the middle of a place. */
function print(g, text, [l, t, r, b], { size, line, stretch, gap = 1.6, slant = 0, colour = '#fff', wide, high }) {
  const long = strokes(text, gap).long * size / 6 * stretch;
  Object.assign(g, { strokeStyle: colour, lineWidth: line, lineCap: 'square', lineJoin: 'round' });
  g.beginPath();
  word(g, text, (l + r) / 2 * wide - long / 2, (t + b) / 2 * high - size / 2, { size, stretch, gap, slant });
  g.stroke();
}

// Narrow, fat and leaning: the letters of VOLK RACING.
const NARROW = { w: 0.44, s: 0.185, b: 0.13, r: 0.07, gap: 0.045, slant: 0.3, of: { V: { w: 0.54, s: 0.2 }, L: { w: 0.35 }, K: { w: 0.46 }, O: { w: 0.45, s: 0.19, r: 0.06 }, N: { w: 0.48, s: 0.165 }, G: { s: 0.17 }, C: { s: 0.175 } } };
const RAYS = { w: 1.05, s: 0.3, b: 0.21, r: 0.17, gap: -0.03, of: { A: { w: 1.2, s: 0.33 }, Y: { w: 1.12, s: 0.32 } } }, ENGINEERING = { w: 0.86, s: 0.21, b: 0.17, r: 0.14, gap: 0.12 };
const volkRacing = (g, x, y, size, between) => { const long = block(g, 'VOLK', x, y, size, NARROW); return long + between + block(g, 'raCING', x + long + between, y, size, NARROW); };

const RIM = (g, wide, high) => { // around the rim of a TE37
  const small = (text, place, form) => print(g, text, PLACES[place], { wide, high, ...form });
  small('RAYS ENG.', 'rays', { size: 48, line: 11, stretch: 1.12, gap: 1.8, slant: 0.18 });
  small('S-PLUS', 'splus', { size: 48, line: 11, stretch: 1.5, gap: 1.8, slant: 0.18 });
  small('FORGED', 'forged', { size: 48, line: 11, stretch: 1.5, gap: 1.8, slant: 0.18 });
  small('MADE IN JAPAN', 'japan', { size: 40, line: 8, stretch: 0.92 });
  small('JWL', 'jwl', { size: 48, line: 9, stretch: 1.2 });
  small('VIA', 'via', { size: 48, line: 9, stretch: 1.2 });
};
/** The pictures by name: { size: [width, height], draw(context, width, height) }. Where the words are in the first two: PLACES and STICKERS. In white: they get the colour that shows on the wheel's paint. */
export const PICTURES = {
  splus: { size: [1024, 512], draw(g, wide, high) { // white letters inside one white line around both words
    const write = () => volkRacing(g, 26, 178, 134, 62);
    g.beginPath(); write(); Object.assign(g, { strokeStyle: '#fff', lineWidth: 44, lineJoin: 'miter', miterLimit: 2.4 }); g.stroke();
    g.globalCompositeOperation = 'destination-out'; g.lineWidth = 30; g.stroke(); g.fill();
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fill('evenodd');
    print(g, 'ORIGINAL', [0.06, 0.4, 0.86, 0.52], { size: 32, line: 7, stretch: 1.25, gap: 13, wide, high });
    RIM(g, wide, high);
  } },
  stickers: { size: [1024, 736], draw(g) { // black with a white edge and a thin black line around it: VOLK for the spoke on the left, RAYS for the one on the right
    const ink = '#0b0b0c', edges = [[17, ink], [12.5, '#fff']], long = (text, form) => { g.beginPath(); return block(g, text, -9999, 0, 1, form); };
    const volk = { ...NARROW, gap: 0.055 }, size = 800 / (long('VOLK', volk) + 0.3);
    g.save(); g.beginPath(); g.rect(0, 0, 860, 368); g.clip();
    g.setTransform(1, 0, 0, 238 / size, 0, 0);
    edged(g, edges, ink, () => block(g, 'VOLK', 24, (20 + 238) * size / 238, size, volk));
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const [line, colour] of [[31, '#fff'], [14, ink]]) { Object.assign(g, { strokeStyle: colour, lineWidth: line, lineCap: 'round', lineJoin: 'round' }); g.beginPath(); word(g, 'Racing Wheel', 34, 272, { size: 56, slant: 0.24, stretch: 1.23, gap: 2.1 }); g.stroke(); }
    g.restore();
    const [a, b] = [960 / long('RAYS', RAYS), 960 / long('ENGINEERING', ENGINEERING)];
    edged(g, edges, ink, () => { g.setTransform(1, 0, 0, 186 / a, 0, 0); block(g, 'RAYS', 32, (396 + 186) * a / 186, a, RAYS); g.setTransform(1, 0, 0, 1, 0, 0); block(g, 'ENGINEERING', 32, 610 + b, b, ENGINEERING); });
  } },
  gravel: { size: [1024, 1024], draw(g, wide) { // the upper half: the blue sticker that covers a spoke; below it the print on the rim
    g.fillStyle = '#0a2590'; g.fillRect(0, 0, wide, 566); g.translate(0, 138);
    const write = () => volkRacing(g, 92, 134, 62, 10);
    edged(g, [[6.5, '#fff'], [4, '#0a2590']], '#fff', write);
    print(g, 'ORIGINAL', [0.09, 0.27, 0.42, 0.33], { size: 15, line: 3.2, stretch: 1.25, gap: 11, wide, high: 512 });
    const big = { w: 1.08, s: 0.26, b: 0.2, r: 0.16, gap: 0.2, slant: 0.24, of: { 7: { w: 1 }, T: { w: 1.1 } } };
    edged(g, [[8, '#fff']], '#0a2590', () => block(g, 'TE37', 438, 140, 98, big));
    const words = { w: 1.04, s: 0.23, b: 0.18, r: 0.13, gap: 0.12, slant: 0.24 };
    g.fillStyle = '#fff'; g.beginPath(); block(g, 'RAYS ENGINEERING', 176, 208, 42, { ...words, gap: 0.13, of: { ' ': { w: 0.3 } } }); g.fill('evenodd');
    for (const [x, to] of [[78, 158], [880, 960]]) { g.beginPath(); g.moveTo(x + 9, 170); g.lineTo(to + 9, 170); g.lineTo(to, 208); g.lineTo(x, 208); g.fill(); }
    g.fillRect(74, 214, 878, 6);
    g.setTransform(1, 0, 0, 2, 0, 0);
    RIM(g, wide, 512);
  } },
  enkei: { size: [512, 112], draw(g) { // a knot of two loops, and the name in narrow letters
    Object.assign(g, { strokeStyle: '#fff', lineWidth: 13, lineCap: 'butt' });
    for (const [x, way] of [[52, 1], [106, -1]]) { g.beginPath(); g.ellipse(x, 56, 27, 43, way * 0.42, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); block(g, 'ENKEI', 184, 98, 86, { w: 0.6, s: 0.25, b: 0.17, r: 0.05, gap: 0.16 }); g.fill('evenodd');
  } },
  bbs: { size: [512, 192], draw(g) {
    const form = { w: 0.98, s: 0.27, b: 0.2, r: 0.2, gap: 0.08 }, long = (g.beginPath(), block(g, 'BBS', -9999, 0, 1, form)), size = 470 / long;
    for (const [dx, dy, colour] of [[5, 7, '#6b4a12'], [0, 0, '#e9c069']]) { g.fillStyle = colour; g.beginPath(); block(g, 'BBS', 16 + dx, 14 + size + dy, size, form); g.fill('evenodd'); }
  } },
  work: { size: [512, 208], draw(g, wide, high) { // three leaning bars and the name, a line, and small spaced letters
    const form = { w: 0.8, s: 0.28, b: 0.2, r: 0.32, gap: 0.03, slant: 0.27, of: { W: { w: 1.12, s: 0.26 }, O: { w: 0.86, s: 0.27, b: 0.2, r: 0.42 }, K: { w: 0.86 }, R: { r: 0.2 } } };
    g.fillStyle = '#fff'; g.beginPath(); for (const x of [8, 45, 82]) block(g, '/', x, 122, 112, { w: 0.25, s: 0.1, slant: 0.34 }); g.fill();
    g.beginPath(); block(g, 'WORK', 128, 122, 94, form); g.fill('evenodd');
    g.fillRect(8, 130, 480, 4);
    print(g, 'WHEELS', [0.06, 0.7, 0.92, 0.95], { size: 34, line: 7, stretch: 0.95, gap: 9, wide, high });
  } },
};
/** Draws one of them on a new canvas. */
export function drawn(name) {
  const { size: [width, height], draw } = PICTURES[name], canvas = Object.assign(document.createElement('canvas'), { width, height });
  draw(canvas.getContext('2d'), width, height);
  return canvas;
}
