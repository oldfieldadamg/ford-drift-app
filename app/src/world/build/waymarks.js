// Trail markers: brown wooden signs with the trail's name and how far along it one is, every quarter of a mile, as on the trails of the US Forest Service. Both sides can be read.
import { board } from './proving-ground.js';

export const QUARTER = 402.3; // metres
const BROWN = [0.29, 0.18, 0.1], CREAM = [0.95, 0.9, 0.74], PALE = [0.42, 0.29, 0.18];
/** 5: "1 1/4". */
export const miles = quarters => [Math.floor(quarters / 4) || '', ['', '1/4', '1/2', '3/4'][quarters % 4]].filter(Boolean).join(' ') || '0';

/** For X.boards of the park. signs: the other boards, [{ trail, s }]: markers keep away from them. free(x, z): may one stand there? */
export function waymarks(X, signs, free) {
  const { park } = X.T, out = [];
  for (const t of park.trails) for (let q = 1; q * QUARTER < t.length - 60; q++) {
    const taken = s => signs.some(o => o.trail === t.id && Math.abs(o.s - s) < 28), s = [0, 32, -32, 64, -64].map(d => q * QUARTER + d).find(v => !taken(v) && free(...park.placeAt(t.id, v, t.half + 1.3))); // a few yards more or less do not matter on a trail
    if (s === undefined) continue;
    const [x, z, way] = park.placeAt(t.id, s, t.half + 1.3), text = [t.name.toUpperCase(), `MILE ${miles(q)}`, 'brown'], front = board(X, x, z, way, text, 0.42, BROWN), [a, b, c, d] = front.corners, [n, , m] = front.normal, back = p => [p[0] - n * 0.95, p[1], p[2] - m * 0.95];
    out.push(front, { text, corners: [b, a, d, c].map(back), normal: [-n, 0, -m] });
  }
  return out;
}

const FONT = { // rows of three points, from the top
  0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', '/': '11244', M: '57755', I: '72227', L: '44447', E: '74647',
  A: '25755', B: '65656', C: '34443', D: '65556', F: '74644', G: '34553', H: '55755', J: '11152', K: '55655', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55522', W: '55775', X: '55255', Y: '55222', Z: '71247', '.': '00002', ',': '00024', "'": '22000',
};
/** The same for the endless trail, whose ground and things are one mesh without pictures: letters of small squares. x, z, h: metres, the foot of its post. way: of the trail there. */
export function mileSign(mesh, metre, { x, z, a, quarters }, h) {
  const c = Math.cos(a), s = Math.sin(a), at = (along, across, up) => [(x + along * c - across * s) * metre, (h + up) * metre, (z + along * s + across * c) * metre];
  for (const e of [-0.42, 0.42]) { const p = at(0, e, 0.55); mesh.box(p[0], p[1], p[2], 1, 1.7 * metre, 1, PALE, 0, -a); }
  const m = at(0, 0, 1.18); mesh.box(m[0], m[1], m[2], 0.7, 0.62 * metre, 1.36 * metre, BROWN, 0, -a);
  letters(mesh, at, [['MILE', 1.43, 0.036], [miles(quarters), 1.17, 0.048]], c, s);
}
/** A larger one at a junction of the endless Rockies. lines: [the trail's name, what else there is to say]. */
export function trailSign(mesh, metre, { x, z, a, lines }, h) {
  const c = Math.cos(a), s = Math.sin(a), at = (along, across, up) => [(x + along * c - across * s) * metre, (h + up) * metre, (z + along * s + across * c) * metre], most = Math.max(...lines.map((t, i) => t.length * (i ? 0.115 : 0.152))), wide = most + 0.24;
  for (const e of [-0.36, 0.36]) { const p = at(0, e * wide, 0.7); mesh.box(p[0], p[1], p[2], 0.6, 2 * metre, 1.1, PALE, 0, -a); }
  const m = at(0, 0, 1.46); mesh.box(m[0], m[1], m[2], 0.7, 0.68 * metre, wide * metre, BROWN, 0, -a);
  letters(mesh, at, [[lines[0], 1.72, 0.038], [lines[1], 1.4, 0.029]], c, s);
}
/** Lines of text on both sides of a board: [text, its top in metres, size of a square]. */
function letters(mesh, at, lines, c, s) {
  for (const side of [-1, 1]) for (const [text, top, size] of lines) {
    const wide = text.length * 4 - 1;
    [...text].forEach((letter, i) => [...(FONT[letter] || '')].forEach((bits, row) => { for (let k = 0; k < 3; k++) { // neighbours in a row become one square
      if (!(bits & 4 >> k)) continue; let end = k; while (end < 2 && bits & 4 >> end + 1) end++;
      const from = (i * 4 + k - wide / 2) * size, to = (i * 4 + end + 1 - wide / 2) * size, y = top - row * size, q = [[from, y - size], [to, y - size], [to, y], [from, y]].map(([u, v]) => at(side * -0.042, u * side, v));
      mesh.quad(...q, CREAM, 0, [-side * c, 0, -side * s]); k = end;
    } }));
  }
}
