// The adventure trailer as a shape: box, kitchen and fridge over the wheels, nose box, frame, coupler, rear bumper with the spare, rack and tent. Built from its measures (layout() in physics/trailer.js), so it stands level behind every truck, on that truck's wheels.
// Our own design of the kind that Turtleback and others build; which photos it follows: docs/trailer.md. Millimetres: x forwards from its axle, y up from the ground, z to the right. No three.js here.
import { createShape, bent, LIGHT, METAL } from './build.js';

const PAINT = 1, TAIL = 3; // as in render/materials.js
const WHITE = [255, 255, 255], CHECK = [66, 68, 71], BRASS = [150, 118, 52], BOTTLE = [205, 207, 206], PLASTIC = [22, 22, 24], BLUE = [28, 52, 104];
const { cos, sin, PI, min, max } = Math, mix = (a, b, t) => a + (b - a) * t;

/** Steel plate with raised bars, as on running boards. at(a, b, h): place on it, h above it; from 0 to long and 0 to wide. */
function checker(s, at, long, wide, wideAt = () => wide) {
  const n = Math.round(long / 62), rows = Math.round(wide / 62);
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const a = (i + 0.5) * long / n, b = (j + 0.5) * wide / rows, t = (i + j) % 2 ? 0.75 : -0.75, [u, v] = [cos(t) * 21, sin(t) * 21], [p, q] = [-sin(t) * 5, cos(t) * 5];
    if (b > wideAt(a) - 24) continue;
    s.quad(at(a - u - p, b - v - q, 2.5), at(a + u - p, b + v - q, 2.5), at(a + u + p, b + v + q, 2.5), at(a - u + p, b - v + q, 2.5), { color: CHECK, kind: METAL });
  }
}

/** Square steel tube from one point to the next, with sharp edges. */
function beam(s, path, high, look, wide = high) {
  for (let k = 1; k < path.length; k++) {
    const a = path[k - 1], b = path[k], d = b.map((v, j) => v - a[j]), l = Math.hypot(...d), t = d.map(v => v / l), up = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], v = cross(t, up), m = Math.hypot(...v), side = v.map(c => c / m), top = cross(side, t);
    const at = (p, i, j) => p.map((c, n) => c + side[n] * i * wide / 2 + top[n] * j * high / 2), round = [[1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]];
    for (let i = 0; i < 4; i++) s.quad(at(a, ...round[i]), at(b, ...round[i]), at(b, ...round[i + 1]), at(a, ...round[i + 1]), look);
    for (const p of [a, b]) s.quad(at(p, 1, 1), at(p, 1, -1), at(p, -1, -1), at(p, -1, 1), look);
  }
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** A door in a flat side: a dark seal, and the panel in it. at(a, b, w): a along, b up, w outwards. */
function door(s, at, [a0, a1, b0, b1], { color = WHITE, kind = PAINT, out = 9 } = {}) {
  const rect = d => [[a0 + d, b0 + d + 14], [a0 + d, b1 - d - 14], [a0 + d + 14, b1 - d], [a1 - d - 14, b1 - d], [a1 - d, b1 - d - 14], [a1 - d, b0 + d + 14], [a1 - d - 14, b0 + d], [a0 + d + 14, b0 + d]];
  s.plate(rect(-7), 8, (a, b, w) => at(a, b, w), { color: 'dark' });
  s.plate(rect(0), out, (a, b, w) => at(a, b, w + out / 2), { edge: 3, color, kind });
}
/** A paddle latch: a cup with its flap. */
const latch = (s, at, a, b, w = 9) => { s.plate([[a - 36, b - 50], [a - 36, b + 50], [a + 36, b + 50], [a + 36, b - 50]], 8, (x, y, h) => at(x, y, w + 4 + h), { color: PLASTIC }); s.plate([[a - 24, b - 34], [a - 24, b + 26], [a + 24, b + 26], [a + 24, b - 34]], 8, (x, y, h) => at(x, y, w + 10 + h), { color: 'steel', kind: METAL }); };
const hinge = (s, at, a, b, side = 1) => { s.plate([[a, b - 26], [a, b + 26], [a + side * 78, b + 14], [a + side * 78, b - 14]], 9, (x, y, h) => at(x, y, 14 + h)); const [p, q] = [at(a, b - 30, 18), at(a, b + 30, 18)]; s.tube([p, q], 11, { seg: 8 }); };
const bolt = (s, p, way, r = 9) => s.round(p, way, [[r, 0], [r, 5], [0, 7]], { seg: 6, kind: METAL, color: 'steel' });

function box(s, o) {
  const { back, front, floor, top, box: half, out, shelf, side, long, nose } = o, end = back + side;
  s.box(back, front, floor, top, -half, half, { edge: 14, color: WHITE, kind: PAINT });
  s.box(back + 6, front - 6, floor - 6, floor + 26, -half - 3, half + 3, { edge: 2, color: 'coat' }); // the skirt it stands in
  s.both(() => {
    // over the wheel: a kitchen on one side, the fridge on the other
    s.box(back, end - 10, shelf, top - 6, half - 20, out, { edge: 10, color: WHITE, kind: PAINT });
    s.box(end - 12, end, shelf, top - 6, half - 20, out, { edge: 4 });
    s.box(back + 6, end - 6, shelf - 5, shelf + 12, half - 20, out - 6, { edge: 2, color: 'dark' });
    s.box(back + 4, end - 2, top - 8, top + 4, half - 20, out - 4, { edge: 3 });
    checker(s, (a, b, h) => [back + 20 + a, top + 4 + h, half + b], side - 40, out - half);
    const wall = (a, b, w) => [a, b, out + w], low = shelf + 28, high = top - 38;
    door(s, wall, [back + 30, back + 470, low, high]);
    door(s, wall, [back + 505, end - 40, low, high]);
    latch(s, wall, back + 250, high - 80);
    latch(s, wall, back + 800, high - 80);
    for (const a of [110, 390, 590, 1010]) hinge2(s, back + a, low - 2, out);
    for (const [x, c] of [[end - 60, 'amber'], [back + 45, 'red']]) s.box(x - 40, x + 40, shelf + 3, shelf + 25, out - 2, out + 9, { edge: 3, color: c });
    // the big door in front of the wheel, with a panel of slots for whatever is strapped on
    const flat = (a, b, w) => [a, b, half + w], [d0, d1, e0, e1] = [end + 50, front - 34, floor + 50, top - 44];
    door(s, flat, [d0, d1, e0, e1]);
    hinge(s, flat, d1 + 8, e0 + 110, -1); hinge(s, flat, d1 + 8, e1 - 110, -1);
    latch(s, flat, d0 + 62, (e0 + e1) / 2 + 150);
    const [m0, m1, n0, n1] = [d0 + 45, d1 - 110, e0 + 60, (e0 + e1) / 2 + 40], rows = 5, cols = 3;
    s.plate([[m0, n0], [m0, n1], [m1, n1], [m1, n0]], 5, (a, b, w) => flat(a, b, 14 + w));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const y = mix(n0, n1, (i + 0.5) / rows), x = mix(m0, m1, (j + 0.5) / cols), l = (m1 - m0) / cols * 0.36, h = 11; s.plate([[x - l, y - h], [x - l, y + h], [x + l, y + h], [x + l, y - h]], 3, (a, b, w) => flat(a, b, 17 + w), { color: 'dark' }); }
  });
  // the fridge breathes
  for (let i = 0; i < 6; i++) { const y = top - 175 - i * 22; s.quad([back + 590, y, out + 14], [back + 760, y, out + 14], [back + 760, y + 13, out + 10], [back + 590, y + 13, out + 10], { color: 'dark' }); }
  // the nose: a box with a sloping lid
  const y0 = floor + 4, f = floor + 380, b = floor + 615, x0 = front - 10;
  for (const w of [1]) s.both(() => {
    s.sheet([[[x0, y0, long * w], [nose - 14, y0, long]], [[x0, b, long], [nose - 14, f, long]]], { color: WHITE, kind: PAINT });
    s.sheet([[[nose - 14, y0, long], [nose, y0, long - 14]], [[nose - 14, f, long], [nose, f, long - 14]]], { color: 'coat' });
    s.box(nose - 52, nose + 3, y0 + 4, f - 30, long - 40, long + 4, { edge: 3 }); // its corners get the stones
    s.tube([[front + 175, floor + 90, long + 14], [front + 175, floor + 300, long + 14]], 8, { seg: 8, kind: METAL, color: 'steel' }); // holds the lid
    for (const y of [90, 300]) s.round([front + 175, floor + y, long], [0, 0, 1], [[20, 0], [20, 24], [0, 26]], { seg: 10 });
    latch(s, (a, h, w) => [a, h, long + w], front + 90, b - 130, 0);
  });
  s.quad([nose, y0, -long + 14], [nose, y0, long - 14], [nose, f, long - 14], [nose, f, -long + 14], { color: WHITE, kind: PAINT });
  s.quad([x0, y0, -long], [nose, y0, -long], [nose, y0, long], [x0, y0, long], { color: 'coat' });
  const run = nose - front, fall = (b - f) / run, lid = (a, w, h) => [front + 6 + a, b - fall * (a + 6) + h, w];
  s.plate([[0, -long - 14], [0, long + 14], [run + 16, long + 14], [run + 16, -long - 14]], 26, (a, w, h) => lid(a, w, h + 12), { edge: 6, color: WHITE, kind: PAINT });
  s.plate([[60, -330], [60, 330], [run - 60, 330], [run - 60, -330]], 4, (a, w, h) => lid(a, w, h + 27), { edge: 1 });
  checker(s, (a, w, h) => lid(70 + a, w - 320, 29 + h), run - 140, 640);
  s.box(nose + 1, nose + 7, y0 + 30, f - 60, -long + 60, long - 60, { edge: 2 }); // against stones from the truck's wheels
}
function hinge2(s, x, y, out) { s.box(x - 28, x + 28, y - 16, y + 34, out + 4, out + 16, { edge: 3 }); s.tube([[x - 28, y, out + 14], [x + 28, y, out + 14]], 9, { seg: 8, kind: METAL, color: 'steel' }); }

function fenders(s, o) {
  const { R, back, front, floor, box: half, out, shelf } = o, foot = floor - 14, x1 = R + 165;
  const path = [[x1 + 40, foot], [x1, foot + 30], [R * 0.62, shelf - 7], [-R * 0.58, shelf - 7], [-R - 70, floor + 60], [-R - 78, foot - 90]], lip = out + 44;
  s.both(() => {
    const skin = (dy, dx = 0) => path.map(([x, y]) => [x + dx, y + dy]);
    const row = (d, z) => skin(d).map(([x, y]) => [x, y, z]);
    for (let k = 0; k < path.length - 1; k++) { // folded from flat plate
      const cut = r => [r[k], r[k + 1]];
      s.sheet([cut(row(0, half - 6)), cut(row(0, lip))]);
      s.sheet([cut(row(-6, lip - 4)), cut(row(-6, half - 6))], { color: 'dark' });
      s.sheet([cut(row(0, lip)), cut(path.map(([x, y]) => [x * 0.93, y - 52 * (y > foot + 40 ? 1 : 0.3), lip + 2]))]);
    }
    // the step in front of the wheel, narrower towards the nose
    const near = x1 + 20, far = front + 30, wideAt = a => mix(out + 10, half + 130, a / (far - near)) - half;
    const plate = [[near, half - 6], [near, out + 10], [far - 60, half + 150], [far, half + 90], [far, half - 6]];
    s.plate(plate, 44, (a, w, h) => [a, foot - 22 + h, w], { edge: 4 });
    checker(s, (a, w, h) => [near + a, foot + h, half + w], far - near, out - half, wideAt);
  });
}

function under(s, o) {
  const { back, front, floor, nose, reach, tail, hitch, R, out, box: half } = o, y = floor - 38, long = nose + 60;
  s.both(() => {
    beam(s, [[back, y, 440], [front + 60, y, 440], [long + 150, y, 62]], 38); // the frame's rails, running together
    beam(s, [[tail + 60, y - 12, 440], [back + 20, y - 12, 440]], 48);
    s.box(front - 60, front, y - 34, y + 34, 430, 620, { edge: 3 });
    // springs and shocks between frame and arm
    const [cx, cz] = [-20, half - 150], up = floor - 40, low = R - 128, turns = 6;
    s.tube(Array.from({ length: turns * 8 + 1 }, (_, k) => { const a = k / 8 * 2 * PI; return [cx + cos(a) * 58, mix(low, up, k / turns / 8), cz + sin(a) * 58]; }), 9, { seg: 4, color: BLUE });
    s.tube([[cx, up - 6, cz], [cx, up + 20, cz]], 74, { seg: 12 });
    s.tube([[-165, R - 160, cz - 95], [-150, floor - 30, cz - 125]], 17, { seg: 10, kind: METAL, color: 'steel' });
    s.tube([[-160, mix(R - 160, floor - 30, 0.42), cz - 107], [-150, floor - 30, cz - 125]], 33, { seg: 10 });
    s.tube([[-190, mix(R - 160, floor - 30, 0.35), cz - 60], [-190, floor - 90, cz - 70]], 24, { seg: 10, kind: METAL, color: 'steel' }); // its reservoir
    s.box(-190, 60, floor - 78, floor - 30, half - 300, half - 20, { edge: 4 });
    s.box(430, 560, floor - 175, floor - 70, 300, 420, { edge: 6 }); // where the arms turn
  });
  for (const x of [back + 60, 495, front - 20]) beam(s, [[x, y, -440], [x, y, 440]], 37);
  s.box(back + 120, front - 160, floor - 150, floor - 60, -300, 300, { edge: 24, color: PLASTIC }); // the water tank between the rails
  // drawbar and coupler
  beam(s, [[front + 20, y, 0], [reach - 330, y, 0]], 64);
  s.box(long + 110, long + 190, y - 40, y + 40, -100, 100, { edge: 4 });
  s.round([reach - 345, y, 0], [1, 0, 0], [[0, 0], [44, 0], [44, 70], [34, 74], [34, 150], [42, 154], [42, 200], [0, 200]], { seg: 14 });
  s.round([reach - 150, y, 0], [1, 0, 0], [[0, 0], [30, 0], [30, 60], [0, 60]], { seg: 10, kind: METAL, color: 'steel' });
  s.box(reach - 95, reach + 6, y - 22, y + 22, -46, 46, { edge: 8 });
  s.round([reach, hitch - 18, 0], [0, 1, 0], [[33, 0], [40, 2], [42, 40], [34, 62], [0, 70]], { seg: 16 }); // over the ball
  s.round([reach - 40, y + 22, 0], [0, 1, 0], [[12, 0], [12, 26], [20, 28], [20, 36], [0, 38]], { seg: 10, color: 'red' });
  // two chains, hanging, and the cable for lamps and brakes in coils around the bar
  s.both(() => {
    const n = 12, a = [reach - 380, y - 30, 70], b = [reach + 5, hitch - 70, 38], at = t => [mix(a[0], b[0], t), mix(a[1], b[1], t) - 330 * t * (1 - t), mix(a[2], b[2], t) + 90 * t * (1 - t)];
    for (let k = 0; k < n; k++) {
      const p = at((k + 0.5) / n), q = at((k + 0.9) / n), d = [0, 1, 2].map(j => q[j] - p[j]), l = Math.hypot(...d), t = d.map(v => v / l), flat = k % 2, u = flat ? [0, 0, 1] : [-t[1], t[0], 0];
      s.tube(Array.from({ length: 7 }, (_, i) => { const w = i / 6 * 2 * PI; return p.map((v, j) => v + t[j] * cos(w) * 23 + u[j] * sin(w) * 14); }), 5, { seg: 4, ends: false, color: BRASS, kind: METAL });
    }
  });
  s.tube(Array.from({ length: 51 }, (_, k) => { const a = k / 10 * 2 * PI, x = mix(nose + 190, reach - 330, k / 50); return [x, y + cos(a) * 62, sin(a) * 62]; }), 7, { seg: 5, color: 'dark' });
  s.tube(bent([[reach - 330, y + 60, 20], [reach - 160, y + 110, 60], [reach + 60, y + 40, 90], [reach + 130, y - 30, 70]], 60), 7, { seg: 6, color: 'dark' });
  // the jack, folded up along the bar
  s.tube([[nose + 40, y + 4, -118], [nose - 420, y + 4, -118 - 330]], 28, { seg: 10, kind: METAL, color: 'steel' });
  s.box(nose + 20, nose + 110, y - 44, y + 52, -150, -72, { edge: 4 });
}

function rear(s, o) {
  const { back, tail, floor, top, box: half, out, shelf, R, wide } = o, y1 = floor - 8, y0 = y1 - 104;
  s.plate([[-out - 6, y0 + 26], [-out - 6, y1], [out + 6, y1], [out + 6, y0 + 26], [out - 60, y0], [-out + 60, y0]], 190, (z, y, w) => [tail + 95 - w, y, z], { edge: 6 });
  s.box(tail + 60, back + 30, y1 - 30, y1, -half + 30, half - 30, { edge: 3 });
  const behind = (z, y, w) => [back - w, y, z];
  door(s, behind, [-half + 60, half - 40, floor + 70, top - 46]);
  s.plate([[-half + 36, floor + 330], [-half + 36, top - 70], [-half + 210, top - 70], [-half + 210, floor + 330]], 6, (z, y, w) => behind(z, y, 22 + w)); // slots for tools
  for (let i = 0; i < 6; i++) for (const k of [0, 1]) s.box(back - 28, back - 24, mix(floor + 370, top - 110, i / 5) - 9, mix(floor + 370, top - 110, i / 5) + 9, -half + 62 + k * 70, -half + 108 + k * 70, { edge: 1, color: 'dark' });
  s.box(back - 22, back - 8, floor + 110, floor + 200, -half + 110, half - 90, { edge: 4 });
  // the spare on its arm, which swings out of the way of the door
  const { x, y, z } = spareAt(o);
  s.tube([[tail + 120, y1, half - 10], [tail + 120, floor + 220, half - 10]], 26, { seg: 12 });
  beam(s, [[tail + 120, floor + 150, half - 10], [tail + 120, floor + 150, z + 60], [back - 60, y - 120, z], [back - 60, y + 60, z]], 34);
  s.tube([[back - 60, y, z], [x + wide * 0.2, y, z]], 40, { seg: 12 });
  s.round([x + wide * 0.32, y, z], [-1, 0, 0], [[0, 0], [105, 0], [105, 14], [0, 14]], { seg: 16 });
  beam(s, [[tail + 120, floor + 150, -half + 130], [tail + 120, floor + 150, z]], 34);
  s.box(tail + 80, tail + 150, y1, floor + 176, -half + 90, -half + 150, { edge: 4, kind: METAL, color: 'steel' }); // its catch
  s.both(() => {
    lamp(s, [tail - 1, (y0 + y1) / 2 + 4, out - 170]);
    // gas bottles on the bumper, beside the box
    const bx = tail + 118, bz = out - 128, r = 138, h = 335;
    s.round([bx, y1, bz], [0, 1, 0], [[104, 0], [104, 26], [r - 8, 40], [r, 66], [r, h - 92], [r - 14, h - 54], [r - 60, h - 26], [40, h - 18], [40, h], [0, h]], { seg: 16, color: BOTTLE });
    s.round([bx, y1 + h - 34, bz], [0, 1, 0], [[72, 0], [76, 4], [76, 88], [70, 90], [68, 4]], { seg: 14, color: BOTTLE });
    s.round([bx, y1 + h, bz], [0, 1, 0], [[18, 0], [18, 34], [26, 36], [26, 52], [0, 54]], { seg: 8, color: BRASS, kind: METAL });
    s.tube(ring([bx, y1 + 190, bz], r + 4), 6, { seg: 5, ends: false });
    // the back of the boxes over the wheels: a work light, a hatch, a marker
    const face = (a, b, w) => [back - w, b, a], m = (half + out) / 2 + 10;
    s.box(back - 36, back - 4, shelf + 70, shelf + 156, m - 48, m + 48, { edge: 6 });
    s.box(back - 40, back - 35, shelf + 82, shelf + 144, m - 36, m + 36, { edge: 2, color: 'lens', kind: LIGHT });
    door(s, face, [m - 92, m + 92, top - 260, top - 70], { color: PLASTIC, kind: 0 });
    s.box(back - 12, back + 2, shelf + 6, shelf + 34, out - 100, out - 4, { edge: 3, color: 'red' });
    // mud flaps
    s.box(tail + 58, tail + 66, R * 0.72, y0 + 6, out - 285, out - 14, { edge: 3, color: 'dark' });
    for (const k of [40, 245]) bolt(s, [tail + 58, y0 - 14, out - 285 + k - 8], [-1, 0, 0]);
  });
}
const ring = ([x, y, z], r, n = 20) => Array.from({ length: n + 1 }, (_, k) => [x + cos(k / n * 2 * PI) * r, y, z + sin(k / n * 2 * PI) * r]);
/** An oval lamp in a rubber ring, facing back. */
function lamp(s, [x, y, z]) {
  const oval = (g, d) => Array.from({ length: 25 }, (_, k) => { const a = k / 24 * 2 * PI, c = cos(a), q = sin(a); return [x - d, y + q * (26 + g), z + Math.sign(c) * 48 * min(1, Math.abs(c) * 3) + c * (26 + g)]; });
  s.sheet([oval(9, 0), oval(9, 6), oval(0, 8)], { color: 'dark' });
  const edge = oval(0, 7), mid = oval(-8, 12); s.sheet([edge, mid, mid.map(() => [x - 14, y, z])], { color: [190, 22, 18], kind: TAIL });
}

const RACK = 118; // mm: from its roof to the bars of the rack
/** Where tent and awning are bolted on, as MOUNTS has it for a truck: the ones of the shop (camp.js), which open where one makes camp. */
export const roofOf = o => { const y = o.top + 14 + RACK, w = o.box + 6; return { carrier: { on: 'roof', from: 200 - 1102, to: 200 + 1090, y: y - 30, high: 0, half: o.box }, awning: [o.back - 60, y - 24, w + 96], back: { line: [[0, o.tail]] } }; };
/** Rack, and what is tied to its left side. */
function roof(s, o) {
  const { back, front, top, box: half } = o, x0 = back + 30, x1 = front - 20, y = top + 14 + RACK, w = half + 6;
  s.box(back + 10, front - 8, top - 2, top + 14, -half + 4, half - 4, { edge: 4 });
  s.both(() => {
    s.tube(bent([[x0, top + 10, w], [x0 + 90, y, w], [x1 - 90, y, w], [x1, top + 10, w]], 40), 19, { seg: 10 });
    for (const t of [0.24, 0.5, 0.76]) s.box(mix(x0, x1, t) - 18, mix(x0, x1, t) + 18, top + 8, y, w - 8, w + 8, { edge: 3 });
  });
  for (const t of [0.07, 0.3, 0.53, 0.76, 0.93]) { const x = mix(x0, x1, t); s.box(x - 30, x + 30, y - 6, y + 22, -w - 10, w + 10, { edge: 4 }); }
  // a road shower on the left, clear of the tent's ladder
  s.round([back + 200, y - 34, -w - 80], [1, 0, 0], [[0, 0], [52, 0], [55, 6], [55, 1420], [0, 1420]], { seg: 16, color: 'dark' });
  for (const [x, d] of [[back + 1620, 1], [back + 200, -1]]) s.round([x, y - 34, -w - 80], [d, 0, 0], [[60, -30], [60, 14], [52, 20], [0, 22]], { seg: 16, color: 'steel' });
  for (const x of [back + 260, back + 900, back + 1500]) s.both(() => s.box(x - 20, x + 20, y - 104, y - 84, w - 4, w + 96, { edge: 3 }));
}

/** Where the spare hangs, mm: the middle of its wheel. */
export const spareAt = o => ({ x: o.back - 66 - o.wide / 2, y: max(o.floor + 380, o.floor + 4 + o.R), z: 170 });
export const shapeOfTrailer = o => { const s = createShape(); for (const part of [box, fenders, under, rear, roof]) part(s, o); return s.done(); };

/** What goes up and down with each wheel: arm, hub and brake drum. side: 1 right, -1 left. From the middle of the wheel. */
export function armOf(o, side) {
  const s = createShape(), inner = -(o.wide / 2 + 60), z = v => side * v, to = [495, o.floor - 120 - o.R], reachIn = -(o.track - 360); // to: where it turns on the frame
  s.round([0, 0, z(inner + 90)], [0, 0, -side], [[0, 0], [150, 0], [155, 8], [155, 62], [120, 78], [60, 84], [60, 130], [0, 130]], { seg: 20 });
  beam(s, [[0, -10, z(inner + 10)], [to[0], to[1], z(reachIn)]], 54);
  beam(s, [[0, -10, z(inner - 40)], [-20, -90, z(-(o.track - o.box + 60))], [-60, -150, z(-(o.track - o.box + 330))]], 57);
  s.box(-90, 70, -152, -128, ...[z(inner - 10), z(-(o.track - o.box + 240))].sort((a, b) => a - b), { edge: 4 });
  beam(s, [[-60, -150, z(-(o.track - o.box + 260))], [to[0], to[1], z(reachIn - 40)]], 43);
  return s.done();
}

/** The truck's own part of it: a bar in the receiver, and the ball. m: from truck-mounts.js, at: how far back the ball is. */
export function ballMount(s, m, at) {
  const y = m.back.hitch, x = m.back.line[0][1];
  beam(s, [[x + 120, y - 62, 0], [x - 30, y - 62, 0]], 68);
  s.box(x - 34, x - 14, y - 102, y - 22, -42, 42, { edge: 4 });
  beam(s, [[x, y - 62, 0], [at - 20, y - 62, 0]], 50, { kind: METAL, color: 'steel' });
  s.round([at, y - 60, 0], [0, 1, 0], [[38, 0], [38, 24], [14, 26], [13, 38], [20, 44], [25, 60], [20, 76], [9, 84], [0, 85]], { seg: 16, kind: METAL, color: 'steel' });
}
