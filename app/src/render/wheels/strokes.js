// Plain letters made of lines, for small print on wheels and for the sidewalls of tyres. A file of its own, because every car needs it and the makers' marks of letters.js only cars with such wheels.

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
