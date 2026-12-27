// The words on a TE37, drawn with lines of our own on a small canvas: the outlined logo on one spoke and the small print around the rim.
import { PLACES } from './te37.js';

export const WIDE = 512, HIGH = 256;
// Every letter as lines through points on a grid 4 wide and 6 high, y down.
const LETTERS = {
  A: ['04 06', '46 42 30 10 02 06', '04 44'], C: ['41 30 10 01 05 16 36 45'], D: ['00 06 26 45 41 20 00'], E: ['40 00 06 46', '03 33'], F: ['40 00 06', '03 33'], G: ['41 30 10 01 05 16 36 45 43 23'],
  I: ['00 06'], J: ['30 35 26 16 05'], K: ['00 06', '40 03 46'], L: ['00 06 46'], M: ['06 00 23 40 46'], N: ['06 00 46 40'], O: ['10 30 41 45 36 16 05 01 10'], P: ['06 00 30 41 42 33 03'],
  R: ['06 00 30 41 42 33 03', '23 46'], S: ['41 30 10 01 02 13 33 44 45 36 16 05'], U: ['00 05 16 36 45 40'], V: ['00 26 40'], W: ['00 16 23 36 40'], Y: ['00 23 40', '23 26'], '-': ['03 33'], '.': ['06 06'],
};
const wide = c => ({ I: 0, '.': 0, ' ': 1, '-': 3 }[c] ?? 4);

/** One path with a whole word. size: height of the letters. stretch: of their width. gap: between two, in grid squares. slant: how far the tops lean over. Returns its length. */
function word(g, text, x, y, { size, stretch = 1, gap = 1.6, slant = 0 }) {
  const u = size / 6, at = (left, p) => g.at(x + (left + +p[0]) * u * stretch + slant * (6 - p[1]) * u, y + p[1] * u);
  let left = 0;
  for (const c of text) {
    for (const line of LETTERS[c] || []) line.split(' ').forEach((p, k) => { const [px, py] = at(left, p); if (k) g.c.lineTo(px, py + (line === '06 06' ? 0.01 : 0)); else g.c.moveTo(px, py); });
    left += wide(c) + gap;
  }
  return (left - gap) * u * stretch;
}

/** Draws all words in white on a canvas of WIDE x HIGH. c: its 2d context. */
export function writeLetters(c) {
  const g = { c, at: (x, y) => [x, y] };
  c.clearRect(0, 0, WIDE, HIGH);
  c.strokeStyle = '#fff';
  c.lineJoin = 'round';
  // The logo: fat leaning letters in the wheel's own colour, with a white line around each word.
  const top = 14, size = 62, form = { size, slant: 0.24, stretch: 0.78, gap: 2 };
  const logo = (width, how) => { c.globalCompositeOperation = how; c.lineWidth = width; c.lineCap = 'square'; for (const [text, x] of [['VOLK', 10], ['RACING', 236]]) { c.beginPath(); word(g, text, x, top, form); c.stroke(); } };
  logo(22, 'source-over');
  logo(14, 'destination-out');
  c.globalCompositeOperation = 'source-over';
  const small = (text, place, { size, line, stretch, gap, slant = 0 }) => {
    const [l, t, r, b] = PLACES[place], length = (() => { c.beginPath(); return word(g, text, -9999, -9999, { size, stretch, gap, slant }); })();
    c.lineWidth = line;
    c.lineCap = 'square';
    c.beginPath();
    word(g, text, (l + r) / 2 * WIDE - length / 2, (t + b) / 2 * HIGH - size / 2, { size, stretch, gap, slant });
    c.stroke();
  };
  { c.lineWidth = 5; c.beginPath(); word(g, 'ORIGINAL', 76, 104, { size: 20, stretch: 1.3, gap: 7.2 }); c.stroke(); }
  small('RAYS ENG.', 'rays', { size: 24, line: 5.5, stretch: 1.12, gap: 1.8, slant: 0.18 });
  small('S-PLUS', 'splus', { size: 24, line: 5.5, stretch: 1.5, gap: 1.8, slant: 0.18 });
  small('FORGED', 'forged', { size: 24, line: 5.5, stretch: 1.5, gap: 1.8, slant: 0.18 });
  small('MADE IN JAPAN', 'japan', { size: 20, line: 4, stretch: 0.92, gap: 1.6 });
  small('JWL', 'jwl', { size: 24, line: 4.5, stretch: 1.2, gap: 1.6 });
  small('VIA', 'via', { size: 24, line: 4.5, stretch: 1.2, gap: 1.6 });
}
