// Racks and lamps up high: a tray on the roof as Front Runner builds it, hoops with cut plates over a bed as Addictive Desert Designs does, a light bar and two lamps at the windscreen. Sizes of real ones, with sources, in docs/accessories.md.
import { mix } from '../wheels/kit.js';
import { bent, LIGHT, METAL } from './build.js';

/** What accessories are carried on. */
export function rack(s, m) { (m.carrier.on === 'roof' ? tray : hoops)(s, m); }

/** Slats across in a frame with round corners, on a few wide feet that hold on to the edge of the roof. */
function tray(s, { carrier: { from, to, y, half, high, feet } }) {
  const base = y + high, r = 75, way = [];
  for (const [cx, cz, q] of [[to - r, half - r, 0], [from + r, half - r, 1], [from + r, r - half, 2], [to - r, r - half, 3]]) for (let k = 0; k <= 7; k++) { const a = (q + k / 7) * Math.PI / 2, [c, d] = [Math.cos(a), Math.sin(a)]; way.push([cx + r * c, cz + r * d, c, d]); }
  const ring = [...way, way[0]], edge = [[-36, 4], [-5, 0], [-1, 3], [1.5, 15], [1.5, 31], [-1, 44], [-6, 48], [-22, 49], [-36, 46]];
  s.sheet(ring.map(([x, z, nx, nz]) => edge.map(([o, h]) => [x + nx * o, base + h, z + nz * o])));
  s.sheet(ring.map(([x, z, nx, nz]) => [[-36, 46], [-36, 4]].map(([o, h]) => [x + nx * o, base + h, z + nz * o])));
  const n = Math.round((to - from) / 198), pitch = (to - from - 60) / n;
  for (let k = 0; k < n; k++) {
    const x = from + 30 + pitch * (k + 0.5), w = pitch * 0.29;
    s.box(x - w, x + w, base + 20, base + 46, -half + 24, half - 24, { edge: 5 });
    for (const d of [-0.5, 0.5]) s.box(x + d * w - 5, x + d * w + 5, base + 45, base + 47, -half + 40, half - 40, { edge: 0.5, color: 'dark' }); // the grooves that bolts slide in
  }
  s.both(() => {
    for (const [x, low, z] of feet) {
      const top = half - 52;
      s.loft([[x, base + 6, top, 82, 15, 9], [x, base - 38, top + 4, 80, 15, 9], [x, mix(low, base, 0.36), mix(z, top, 0.35), 70, 13, 9], [x, low, z + 8, 58, 11, 9]], { steps: 4, seg: 16 });
      s.box(x - 58, x + 58, low - 6, low + 12, z - 16, z + 18, { edge: 4 });
      for (const d of [-34, 34]) s.round([x + d, base - 34, top + 18], [0, 0, 1], [[13, 0], [13, 6], [9, 9], [0, 9]], { seg: 8, kind: METAL, color: 'steel' });
    }
  });
}

/** A bent tube on each side, plates with long holes inside it, and bars across. */
function hoops(s, { carrier: { from, to, y, half, high, level } }) {
  const top = y + high - 25, z = half - 30, foot = y + 4;
  s.both(() => {
    s.tube(bent([[to - 8, foot + 6, half], [to - 62, top, half], [level, top, half], [from, foot + 6, half]], 170, 8), 25.4, { seg: 16 });
    const side = (a, b, w) => [a, b, z + w], lean = (x, d) => (a, b, w) => [x + a + (b - foot) * d, b, z + w];
    s.slotted(from + 62, to - 18, foot + 6, foot + 84, 6, 1, 8, side, { open: [22, 110] }); // along the bed
    for (const x of [to - 250, to - 900]) s.slotted(-68, 68, foot + 8, top + 6, 6, 4, 1, lean(x, -0.12), { open: [24, 78] });
    s.slotted(-62, 74, foot + 8, top, 6, 4, 1, lean(to - 78, -54 / high), { open: [24, 78] });
    s.slotted(to - 900, to - 320, top - 225, top - 40, 6, 3, 3, side, { open: [20, 130] }); // for cans and tools
    for (const [a, b, c] of [[from + 74, from + 300, 1], [level + 190, level - 20, 0]]) s.plate(c ? [[a, foot + 70], [b, foot + 70], [a + 118, foot + 200]] : [[b - 26, top - 6], [a, top - 6], [b - 78, top - 92]], 5, side); // in the corners
    for (const x of [to - 60, to - 575, to - 1090, from + 90]) { // clamps under the rail of the bed
      s.box(x - 42, x + 42, y - 2, y + 8, z - 46, half + 34, { edge: 3 });
      s.box(x - 42, x + 42, y - 62, y + 6, z - 54, z - 44, { edge: 3 });
      s.round([x, y - 34, z - 54], [0, 0, -1], [[12, 0], [12, 8], [0, 8]], { seg: 6, kind: METAL, color: 'steel' });
    }
  });
  const bars = [to - 112, mix(to - 112, level + 40, 1 / 3), mix(to - 112, level + 40, 2 / 3), level + 40];
  for (const x of bars) {
    s.slotted(-z + 2, z - 2, x - 52, x + 52, 5, 2, 7, (a, b, w) => [b, y + high + 24 + w, a]);
    for (const d of [-52, 47]) s.box(x + d, x + d + 5, y + high - 22, y + high + 24, -z + 2, z - 2, { edge: 1.5 });
    s.both(() => s.box(x - 48, x + 48, y + high - 60, y + high + 20, z - 6, z + 3, { edge: 2 }));
  }
}

/** 50 inches of LEDs in two rows: in front of a roof rack, otherwise close to the roof above the windscreen, on brackets from its edge. */
export function bar(s, m, has) {
  const half = 635, high = 109, deep = 68, roofed = has('rack') && m.carrier.on === 'roof';
  const [x, y] = roofed ? [m.carrier.to + 14, m.carrier.y + m.carrier.high - 26] : m.roof.bar;
  s.box(x, x + deep, y, y + high, -half, half, { edge: 8 });
  for (let k = 0; k < 7; k++) s.box(x - 12, x + 4, y + 12 + k * 13, y + 17 + k * 13, -half + 40, half - 40, { edge: 1.5 }); // cooling fins
  s.quad([x + deep + 0.6, y + 10, -half + 14], [x + deep + 0.6, y + 10, half - 14], [x + deep + 0.6, y + high - 10, half - 14], [x + deep + 0.6, y + high - 10, -half + 14], { color: 'dark' });
  for (let k = 0; k < 15; k++) for (const row of [0, 1]) {
    const z = mix(-half + 56, half - 56, k / 14), c = y + 31 + row * 47;
    s.round([x + deep + 1, c, z], [1, 0, 0], [[21, 0], [21, 2], [13, 3.4], [0, 4]], { seg: 10, kind: LIGHT, color: 'lens' });
  }
  s.both(() => {
    if (roofed) s.plate([[4, 80], [52, 80], [56, 40], [40, 20], [-34, 12], [-34, 44], [-4, 52]], 8, (a, b, w) => [x + a, y + b, half + 7 + w]);
    else { // from the end of the bar down to the edge of the roof
      const [low, out] = m.roof.clamp, c = x + deep / 2;
      s.loft([[c, y + high - 14, half + 8, 26, 5, 8], [c, y + 30, half + 9, 32, 5, 8], [c - 6, mix(low, y, 0.45), mix(out, half, 0.45), 46, 5, 8], [c - 14, low + 4, out, 62, 5, 8]], { steps: 4, seg: 16 });
      s.box(c - 76, c + 48, low - 4, low + 8, out - 34, out + 12, { edge: 3 });
      for (const d of [-52, 24]) s.round([c + d, low + 8, out - 14], [0, 1, 0], [[9, 0], [9, 6], [0, 7]], { seg: 6, kind: METAL, color: 'steel' });
    }
    s.round([x + 30, y + 55, half + 10], [0, 0, 1], [[14, 0], [14, 9], [0, 9]], { seg: 6, kind: METAL, color: 'steel' });
  });
}

/** Two small square lamps at the foot of the windscreen, turned a little outwards: Baja Designs' Squadron Sport. */
export function pods(s, { pods: [x, y, z] }) {
  const a = 0.3, at = ([u, v, w]) => [x + u * Math.cos(a) - w * Math.sin(a), y + v, z + u * Math.sin(a) + w * Math.cos(a)];
  s.both(() => {
    s.box(-6, 34, 0, 76, -38, 38, { edge: 9, turn: at });
    for (let k = 0; k < 5; k++) s.box(-24, -4, 8 + k * 13, 14 + k * 13, -31, 31, { edge: 1.5, turn: at });
    s.box(33.5, 35, 8, 68, -31, 31, { edge: 0.5, color: 'dark', turn: at });
    for (const v of [23, 53]) for (const w of [-15, 15]) { const p = at([35, v, w]), q = at([36, v, w]); s.round(p, q.map((n, k) => n - p[k]), [[13, 0], [13, 1.5], [8, 2.6], [0, 3]], { seg: 10, kind: LIGHT, color: 'amber' }); }
    s.box(4, 24, -62, 40, 38, 43, { edge: 2, turn: at });
    s.box(4, 24, -62, 40, -43, -38, { edge: 2, turn: at });
    s.box(-14, 34, -66, -56, -44, 44, { edge: 3, turn: at });
  });
}
