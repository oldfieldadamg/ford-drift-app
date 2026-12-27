// The words on a TE37, drawn with lines of our own on a small canvas: the outlined logo on one spoke and the small print around the rim.

/** Where the words are in the picture, as shares of it: [left, top, right, bottom]. */
export const PLACES = { logo: [0, 0, 1, 0.54], rays: [0, 0.56, 0.5, 0.71], splus: [0.5, 0.56, 1, 0.71], forged: [0, 0.71, 0.5, 0.86], japan: [0.5, 0.71, 1, 0.86], jwl: [0, 0.86, 0.25, 1], via: [0.25, 0.86, 0.5, 1] };

/** The same for the two stickers on the spokes of the 14 and 15 inch wheels, which have a picture of their own. */
export const STICKERS = { volk: [0, 0, 0.84, 0.5], engineering: [0, 0.5, 1, 1] };
export const WIDE = 512, HIGH = 256, STICKERS_HIGH = 368;
// Every letter as lines through points on a grid 4 wide and 6 high, y down.
const LETTERS = {
  A: ['04 06', '46 42 30 10 02 06', '04 44'], C: ['41 30 10 01 05 16 36 45'], D: ['00 06 26 45 41 20 00'], E: ['40 00 06 46', '03 33'], F: ['40 00 06', '03 33'], G: ['41 30 10 01 05 16 36 45 43 23'],
  I: ['00 06'], J: ['30 35 26 16 05'], K: ['00 06', '40 03 46'], L: ['00 06 46'], M: ['06 00 23 40 46'], N: ['06 00 46 40'], O: ['10 30 41 45 36 16 05 01 10'], P: ['06 00 30 41 42 33 03'],
  R: ['06 00 30 41 42 33 03', '23 46'], S: ['41 30 10 01 02 13 33 44 45 36 16 05'], U: ['00 05 16 36 45 40'], V: ['00 26 40'], W: ['00 16 23 36 40'], Y: ['00 23 40', '23 26'], '-': ['03 33'], '.': ['06 06'],
  '\u039b': ['06 30 40 46', '14 44'], '\u039f': ['00 30 36 06 00 30'], // the A and O of the stickers
  a: ['12 32 43 46 16 05 14 44'], c: ['42 12 03 05 16 46'], e: ['04 44 43 32 12 03 05 16 46'], g: ['42 12 03 05 16 46', '42 47 38 08'], h: ['00 06', '03 12 32 43 46'], i: ['02 06', '00 00'], l: ['00 06'], n: ['02 06', '03 12 32 43 46'],
};
const wide = c => ({ '\u039f': 3, I: 0, i: 0, l: 0, '.': 0, ' ': 1, '-': 3 }[c] ?? 4);
/** The lines of a word: { lines: [[x, y], ...], ...}, on the same grid, and how long it is. */
export function strokes(text, gap = 1.6) {
  const lines = [];
  let left = 0;
  for (const c of text) { for (const line of LETTERS[c] || []) lines.push(line.split(' ').map(p => [left + +p[0], +p[1]])); left += wide(c) + gap; }
  return { lines, long: left - gap };
}

/** One path with a whole word on the canvas's context g. size: height of the letters. stretch: of their width. gap: between two, in grid squares. slant: how far the tops lean over. Returns its length. */
function word(g, text, x, y, { size, stretch = 1, gap = 1.6, slant = 0 }) {
  const u = size / 6, { lines, long } = strokes(text, gap);
  for (const line of lines) line.forEach(([left, down], k) => {
    const px = x + left * u * stretch + slant * (6 - down) * u, py = y + down * u;
    if (k) g.lineTo(px, py + (line.length === 2 && String(line[0]) === String(line[1]) ? 0.01 : 0)); else g.moveTo(px, py);
  });
  return long * u * stretch;
}

/** Draws all words in white on a canvas of WIDE x HIGH. c: its 2d context. */
export function writeLetters(c) {
  c.clearRect(0, 0, WIDE, HIGH);
  c.strokeStyle = '#fff';
  c.lineJoin = 'round';
  // The logo: fat leaning letters in the wheel's own colour, with a white line around each word.
  const top = 14, size = 62, form = { size, slant: 0.24, stretch: 0.78, gap: 2 };
  const logo = (width, how) => { c.globalCompositeOperation = how; c.lineWidth = width; c.lineCap = 'square'; for (const [text, x] of [['VOLK', 10], ['RACING', 236]]) { c.beginPath(); word(c, text, x, top, form); c.stroke(); } };
  logo(22, 'source-over');
  logo(14, 'destination-out');
  c.globalCompositeOperation = 'source-over';
  const small = (text, place, { size, line, stretch, gap, slant = 0 }) => {
    const [l, t, r, b] = PLACES[place], length = (() => { c.beginPath(); return word(c, text, -9999, -9999, { size, stretch, gap, slant }); })();
    c.lineWidth = line;
    c.lineCap = 'square';
    c.beginPath();
    word(c, text, (l + r) / 2 * WIDE - length / 2, (t + b) / 2 * HIGH - size / 2, { size, stretch, gap, slant });
    c.stroke();
  };
  { c.lineWidth = 5; c.beginPath(); word(c, 'ORIGINAL', 76, 104, { size: 20, stretch: 1.3, gap: 7.2 }); c.stroke(); }
  small('RAYS ENG.', 'rays', { size: 24, line: 5.5, stretch: 1.12, gap: 1.8, slant: 0.18 });
  small('S-PLUS', 'splus', { size: 24, line: 5.5, stretch: 1.5, gap: 1.8, slant: 0.18 });
  small('FORGED', 'forged', { size: 24, line: 5.5, stretch: 1.5, gap: 1.8, slant: 0.18 });
  small('MADE IN JAPAN', 'japan', { size: 20, line: 4, stretch: 0.92, gap: 1.6 });
  small('JWL', 'jwl', { size: 24, line: 4.5, stretch: 1.2, gap: 1.6 });
  small('VIA', 'via', { size: 24, line: 4.5, stretch: 1.2, gap: 1.6 });
}

/** Draws the stickers, black with a white edge, on a canvas of WIDE x STICKERS_HIGH: the slanted VOLK for the spoke on the left, RAYS for the one on the right. */
export function writeStickers(c) {
  c.clearRect(0, 0, WIDE, STICKERS_HIGH);
  Object.assign(c, { lineJoin: 'miter', miterLimit: 3 });
  const sticker = words => { // all white edges first, so that no letter lies on the black of its neighbour
    for (const edge of [true, false]) for (const [text, x, y, line, form] of words) for (let k = 0; k < (edge ? 16 : 1); k++) {
      const a = k / 8 * Math.PI, far = edge ? 6.5 : 0;
      c.save();
      c.translate(far * Math.cos(a), far * Math.sin(a));
      c.beginPath();
      c.rect(0, y - line / 2, WIDE, form.size * (text.includes('g') ? 1.4 : 1) + line); // cuts the ends of slanted lines level
      c.clip();
      Object.assign(c, { strokeStyle: edge ? '#fff' : '#0b0b0c', lineWidth: line, lineCap: 'square' });
      c.beginPath();
      word(c, text, x, y, form);
      c.stroke();
      c.restore();
    }
  };
  sticker([['V\u039fLK', 28, 22, 26, { size: 88, slant: 0.3, stretch: 1.02, gap: 2.7 }], ['Racing Wheel', 30, 135, 7, { size: 27, slant: 0.2, stretch: 1.2, gap: 2.2 }]]);
  sticker([['R\u039bYS', 26, 213, 25, { size: 72, stretch: 1.6, gap: 2.65 }], ['ENGINEERING', 18, 318, 7, { size: 30, stretch: 1.6, gap: 2.4 }]]);
}
