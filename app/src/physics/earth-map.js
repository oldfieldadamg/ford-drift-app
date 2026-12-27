// The shape of soft ground: a map of heights above and below the untouched ground, in squares of 5 cm. Tyres press and dig it, earth heaps up beside them, and walls that are too steep slide down.
// A window of 50 x 50 m goes along with the car; what falls out of it is kept in small squares, so a hole is still there when the car comes back. Heights are game units.
import { clamp } from './util.js';

export const CELL = 0.5, SIDE = 1024, BLOCK = 32, WIDE = SIDE * CELL; // units per square; squares across the window; a block of squares is loaded and kept together
export const REACHES = WIDE / 2 - BLOCK * CELL; // units around the car that are always in the window
export const LUG = 1.1, PHASES = 16; // units from one bar of the tread to the next, and after how many of them the count starts again
const HALF = SIDE / BLOCK / 2, ACROSS = SIDE / BLOCK, M = SIDE - 1, CELLS = BLOCK * BLOCK, MOST = 5000; // blocks kept, about 30 MB at most
const FINE = 4000; // kept heights are whole numbers of 1/4000 unit
const LOOSE = 0.25; // loose earth takes this much more room than firm earth: a wheel presses that out again. Builders reckon with 10 to 15% for sand, 25 to 30% for loam
const PRESSED = 0.55; // share of the earth under a tyre that is only pressed together. The rest goes to the sides. Our own choice, see docs/soft-ground.md
const LANDS = 0.6; // share of what a wheel digs out that comes down close behind it. The rest is spread so thin that it does not show
const RIM = 1.6; // units beside the tyre over which it heaps up
const HEAP = 0.6; // the steepest a heap of loose earth stands, rise over run: 31 degrees
const SPOTS = 6; // places where it comes down, per step
const FLOWS = 5, AT_ONCE = 2, EVENS = 0.22; // seconds after which runny mud lies still; blocks of it worked out in a step; how much of the difference to its neighbours a square loses each time

const rimAt = new Int32Array(4096), rimBy = new Float64Array(2048); // squares beside a tyre
/** h: heights. pressed: how far each square has been pressed together already, less what came down on it loose, in units. worn: how freshly turned the earth is, print: 0 or how near the middle of a tyre's print, both 0 to 255; phase: where in the tread. blocks: 0 untouched, or 1 + the number of its soil. */
export function createEarthMap(runny = 6) { // runny: number of the first soil that closes over its ruts, SOILS.bog in soil.js
  const h = new Float32Array(SIDE * SIDE), pressed = new Float32Array(SIDE * SIDE), worn = new Uint8Array(SIDE * SIDE), print = new Uint8Array(SIDE * SIDE), phase = new Uint8Array(SIDE * SIDE), blocks = new Uint8Array(ACROSS * ACROSS), kept = new Map();
  const flows = new Map(); // blocks of runny mud that still move: { i, j, left: seconds, since: seconds since it was last worked out }
  let bi, bj, changed = []; // the block that the car is in; [first column, first row, last column, last row] of what changed, for the picture
  const at = (i, j) => (j & M) * SIDE + (i & M), slot = (i, j) => (j & (ACROSS - 1)) * ACROSS + (i & (ACROSS - 1)), name = (i, j) => i * 67108864 + j;
  const inside = (i, j) => i >= (bi - HALF) * BLOCK && i < (bi + HALF) * BLOCK && j >= (bj - HALF) * BLOCK && j < (bj + HALF) * BLOCK;
  const touch = (i, j, soil) => { blocks[slot(i >> 5, j >> 5)] = soil + 1; };
  function put(i, j) { // out of the window
    const s = slot(i, j);
    if (!blocks[s]) return;
    const b = { soil: blocks[s], h: new Int16Array(CELLS), pressed: new Int8Array(CELLS), look: new Uint8Array(CELLS * 3) };
    for (let y = 0; y < BLOCK; y++) for (let x = 0; x < BLOCK; x++) { const k = at(i * BLOCK + x, j * BLOCK + y), q = y * BLOCK + x; b.h[q] = clamp(Math.round(h[k] * FINE), -32767, 32767); b.pressed[q] = clamp(Math.round(pressed[k] * 40), -127, 127); b.look[q * 3] = worn[k]; b.look[q * 3 + 1] = print[k]; b.look[q * 3 + 2] = phase[k]; }
    const key = name(i, j);
    kept.delete(key);
    if (kept.size >= MOST) kept.delete(kept.keys().next().value); // the oldest ruts close again
    kept.set(key, b);
  }
  function take(i, j) { // and into it
    const s = slot(i, j), b = kept.get(name(i, j));
    if (!b && !blocks[s]) return;
    for (let y = 0; y < BLOCK; y++) for (let x = 0; x < BLOCK; x++) { const k = at(i * BLOCK + x, j * BLOCK + y), q = y * BLOCK + x; h[k] = b ? b.h[q] / FINE : 0; pressed[k] = b ? b.pressed[q] / 40 : 0; worn[k] = b ? b.look[q * 3] : 0; print[k] = b ? b.look[q * 3 + 1] : 0; phase[k] = b ? b.look[q * 3 + 2] : 0; }
    blocks[s] = b ? b.soil : 0;
    changed.push([i * BLOCK, j * BLOCK, i * BLOCK + BLOCK - 1, j * BLOCK + BLOCK - 1]);
  }
  const span = c => [c - HALF, c + HALF];
  /** Keeps the window around the car. x, y in units. */
  function follow(x, y) {
    const i = Math.floor(x / CELL / BLOCK), j = Math.floor(y / CELL / BLOCK);
    if (i === bi && j === bj) return;
    const [i0, i1] = span(i), [j0, j1] = span(j), first = bi === undefined, was = first ? [0, 0, 0, 0] : [...span(bi), ...span(bj)], new_ = [];
    for (let q = j0; q < j1; q++) for (let p = i0; p < i1; p++) if (p < was[0] || p >= was[1] || q < was[2] || q >= was[3]) new_.push([p, q]);
    if (!first) for (let q = was[2]; q < was[3]; q++) for (let p = was[0]; p < was[1]; p++) if (p < i0 || p >= i1 || q < j0 || q >= j1) put(p, q);
    bi = i; bj = j;
    for (const [p, q] of new_) take(p, q);
  }
  /** Height at the square that a point is in. */
  function read(x, y) {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
    if (bi !== undefined && inside(i, j)) return h[at(i, j)];
    const b = kept.get(name(i >> 5, j >> 5));
    return b ? b.h[(j & 31) * BLOCK + (i & 31)] / FINE : 0;
  }
  /** Place in the lists of the square that a point in the window is in. */
  const place = (x, y) => at(Math.floor(x / CELL), Math.floor(y / CELL));
  /** read() without steps between the squares, only in the window. */
  function smooth(x, y) {
    const fx = x / CELL - 0.5, fy = y / CELL - 0.5, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
    if (bi === undefined || !inside(i, j) || !inside(i + 1, j + 1)) return 0;
    const r = (j & M) * SIDE, s = (j + 1 & M) * SIDE, a = i & M, b = i + 1 & M;
    return (h[r + a] * (1 - u) + h[r + b] * u) * (1 - v) + (h[s + a] * (1 - u) + h[s + b] * u) * v;
  }
  /**
   * A tyre's shape goes into the ground. x, y: its middle; cx, cy: the way it points; half: of its width; floor: Float64Array of depths along it, step units apart, from back to front.
   * dug: earth it takes away in this step, cubic units; back: -1 or 1, where that flies to; soil: number; long: how far this wheel has come. got: { share, amount }: this share of what would heap up is added to amount instead, cubic units. Returns whether anything moved.
   */
  function stamp(x, y, cx, cy, half, floor, step, dug, back, soil, long, random, got) {
    const reach = (floor.length - 1) / 2 * step, R = Math.ceil((Math.abs(cx) * reach + Math.abs(cy) * half + RIM) / CELL) + 1, Q = Math.ceil((Math.abs(cy) * reach + Math.abs(cx) * half + RIM) / CELL) + 1, I = Math.floor(x / CELL), J = Math.floor(y / CELL);
    const ends = reach / CELL, sides = (half + RIM) / CELL, ox = x / CELL - 0.5, oy = y / CELL - 0.5; // from here in squares
    let moved = 0, rims = 0;
    for (let j = J - Q; j <= J + Q; j++) {
      const v = j - oy, row = (j & M) * SIDE;
      let from = I - R - ox, to = I + R - ox; // the squares of this row that are under the tyre or its rim
      if (Math.abs(cx) > 1e-3) { const m = -v * cy / cx, w = Math.abs(ends / cx); from = Math.max(from, m - w); to = Math.min(to, m + w); }
      if (Math.abs(cy) > 1e-3) { const m = v * cx / cy, w = Math.abs(sides / cy); from = Math.max(from, m - w); to = Math.min(to, m + w); }
      for (let i = Math.ceil(from + ox), last = Math.floor(to + ox); i <= last; i++) {
        const u = i - ox, s = (u * cx + v * cy) * CELL, a = Math.abs(v * cx - u * cy) * CELL;
        if (Math.abs(s) >= reach || a > half + RIM) continue;
        if (a > half) { rimAt[rims] = i; rimAt[rims + 1] = j; rimBy[rims / 2] = 2 * (1 - (a - half) / RIM); rims += 2; continue; }
        const f = (s + reach) / step, n = Math.floor(f), low = -(floor[n] + (floor[n + 1] - floor[n]) * (f - n)) + 0.15 * Math.max(0, a / half * 4 - 3) ** 2, k = row + (i & M); // round shoulders, outside of where soil.js measures the depth
        if (h[k] <= low) continue;
        moved += h[k] - low;
        pressed[k] += h[k] - low;
        h[k] = low;
        worn[k] = 255;
        print[k] = 128 + 127 * (1 - a / half);
        phase[k] = (((long + s) / LUG / PHASES % 1 + 1) % 1) * 255;
        touch(i, j, soil);
      }
    }
    if (moved < 1e-4) return false;
    if (soil >= runny) for (let b = J - Q >> 5; b <= J + Q >> 5; b++) for (let a = I - R >> 5; a <= I + R >> 5; a++) { const n = name(a, b), was = flows.get(n); if (was) was.left = FLOWS; else flows.set(n, { i: a, j: b, left: FLOWS, since: 0 }); }
    dug = Math.min(dug / CELL / CELL, moved);
    let aside = (moved - dug) * (1 - PRESSED);
    if (got) { got.amount += aside * got.share * CELL * CELL; aside *= 1 - got.share; } // a tyre that slides sideways shoves it along, see plough.js
    const heap = aside / (rims / 2 || 1);
    if (heap > 1e-5) for (let n = 0; n < rims; n += 2) { const i = rimAt[n], j = rimAt[n + 1]; lay(at(i, j), heap * rimBy[n / 2], i, j, soil); }
    const each = dug * LANDS / SPOTS / 4;
    if (each > 1e-5) for (let n = 0; n < SPOTS; n++) { // in a fan behind the wheel
      const far = back * (reach + 1 + random() ** 1.6 * 16), side = (random() - 0.5) * (2 * half + Math.abs(far) * 0.45), i = Math.floor((x + cx * far - cy * side) / CELL), j = Math.floor((y + cy * far + cx * side) / CELL);
      for (let q = 0; q < 4; q++) if (inside(i + (q & 1), j + (q >> 1))) lay(at(i + (q & 1), j + (q >> 1)), each, i + (q & 1), j + (q >> 1), soil);
    }
    const S = dug ? Math.ceil(17 / CELL) : 0, G = 3;
    changed.push([I - Math.max(R + G, S), J - Math.max(Q + G, S), I + Math.max(R + G, S), J + Math.max(Q + G, S)]);
    return true;
  }
  function lay(k, by, i, j, soil) {
    h[k] += by;
    pressed[k] -= by * LOOSE;
    if (h[k] > -0.3) { worn[k] = Math.min(255, worn[k] + by * 900); print[k] = Math.max(0, print[k] - by * 500); }
    touch(i, j, soil);
  }
  /** A wave of loose earth in front of something that shoves it: from x, y on, the way sx, sy, half as wide to each side, high at its start and lower with this slope. amount: cubic units in all. Returns its squares, for lift() or lay(). */
  function wave(x, y, sx, sy, half, high, steep, amount, soil) {
    const far = high / steep, r = Math.ceil((far + half) / CELL) + 1, I = Math.floor(x / CELL), J = Math.floor(y / CELL), cells = [];
    let sum = 0;
    for (let j = J - r; j <= J + r; j++) for (let i = I - r; i <= I + r; i++) {
      const dx = (i + 0.5) * CELL - x, dy = (j + 0.5) * CELL - y, on = dx * sx + dy * sy, a = Math.abs(dy * sx - dx * sy) / (half * 1.25), by = (1 - on / far) * (1 - a ** 4);
      if (on >= 0 && on < far && a < 1 && inside(i, j)) { cells.push(i, j, by); sum += by; }
    }
    if (!sum) return cells;
    const k = amount / CELL / CELL / sum;
    for (let n = 0; n < cells.length; n += 3) {
      const i = cells[n], j = cells[n + 1], q = at(i, j), by = cells[n + 2] *= k;
      h[q] += by; worn[q] = Math.max(worn[q], Math.min(255, by * 900)); print[q] = Math.max(0, print[q] - by * 500);
      touch(i, j, soil);
    }
    changed.push([I - r - 1, J - r - 1, I + r + 1, J + r + 1]);
    return cells;
  }
  /** Takes a wave off again, before it goes on. */
  function lift(cells) {
    let i0 = Infinity, j0 = Infinity, i1 = -Infinity, j1 = -Infinity;
    for (let n = 0; n < cells.length; n += 3) {
      const i = cells[n], j = cells[n + 1];
      if (!inside(i, j)) continue;
      const q = at(i, j), left = h[q] - cells[n + 2];
      h[q] = Math.abs(left) < 1e-4 ? 0 : left;
      i0 = Math.min(i0, i); j0 = Math.min(j0, j); i1 = Math.max(i1, i); j1 = Math.max(j1, j);
    }
    if (i1 >= i0) changed.push([i0 - 1, j0 - 1, i1 + 1, j1 + 1]);
  }
  /** Something hard presses one square down to this height. Returns what has to go elsewhere, as a height on one square: all that lay there loose, and the share of the firm ground that is not pressed together. */
  function dent(i, j, low, soil) {
    if (!inside(i, j)) return 0;
    const k = at(i, j), was = h[k];
    if (was <= low) return 0;
    const heaped = Math.max(0, was - Math.max(low, 0));
    pressed[k] += was - low; h[k] = low; worn[k] = 255; print[k] = 0;
    touch(i, j, soil);
    return heaped + (was - low - heaped) * (1 - PRESSED);
  }
  /** Loose earth comes down around a point. amount: cubic units. */
  function drop(x, y, amount, soil) {
    const i = Math.floor(x / CELL - 0.5), j = Math.floor(y / CELL - 0.5);
    for (let q = 0; q < 9; q++) { const a = i + q % 3, b = j + (q / 3 | 0); if (inside(a, b)) lay(at(a, b), amount / CELL / CELL / 9, a, b, soil); }
    changed.push([i - 1, j - 1, i + 4, j + 4]);
  }
  /** Walls around a point slide until they are no steeper than this (rise over run), heaps until they are no steeper than HEAP. */
  function slide(x, y, far, steep, soil) {
    const n = Math.ceil(far / CELL), I = Math.floor(x / CELL), J = Math.floor(y / CELL), wall = steep * CELL, heap = Math.min(steep, HEAP) * CELL;
    let fell = false;
    for (let j = J - n; j < J + n; j++) for (let i = I - n, up = (j & M) * SIDE, down = (j + 1 & M) * SIDE; i < I + n; i++) {
      const a = up + (i & M), b = up + (i + 1 & M), c = down + (i & M);
      if (Math.abs(h[a] - h[b]) > heap) fell = fall(a, b, h[a] + h[b] > 0 ? heap : wall, i, j, soil) || fell;
      if (Math.abs(h[a] - h[c]) > heap) fell = fall(a, c, h[a] + h[c] > 0 ? heap : wall, i, j, soil) || fell;
    }
    if (fell) changed.push([I - n, J - n, I + n, J + n]);
  }
  /** Runny mud flows back into its ruts, down to where they stand open by themselves, and its edges grow round. stands: units; back(deep, t): share of what is too deep that comes back in t seconds. */
  function ooze(dt, stands, back) {
    if (!flows.size) return;
    let n = 0;
    for (const f of flows.values()) f.since += dt;
    for (const [key, f] of flows) {
      if (n++ >= AT_ONCE) break;
      flows.delete(key);
      if (!inside(f.i * BLOCK, f.j * BLOCK)) continue;
      const { i, j, since } = f, i0 = i * BLOCK, j0 = j * BLOCK;
      for (let y = 0; y < BLOCK; y++) for (let x = 0; x < BLOCK; x++) {
        const k = at(i0 + x, j0 + y), v = h[k];
        if (v === 0 && !worn[k]) continue;
        const deep = Math.abs(v), to = deep > stands ? v - Math.sign(v) * (deep - stands) * back(deep, since) : v;
        h[k] = to + (0.25 * (h[at(i0 + x - 1, j0 + y)] + h[at(i0 + x + 1, j0 + y)] + h[at(i0 + x, j0 + y - 1)] + h[at(i0 + x, j0 + y + 1)]) - to) * EVENS;
        pressed[k] = Math.max(0, -h[k]);
        print[k] *= 0.8;
        if (!worn[k]) worn[k] = 60;
      }
      changed.push([i0, j0, i0 + BLOCK - 1, j0 + BLOCK - 1]);
      f.left -= since; f.since = 0;
      if (f.left > 0) flows.set(key, f); // to the end of the line
    }
  }
  function fall(a, b, most, i, j, soil) {
    const by = h[a] - h[b], over = Math.abs(by) - most;
    if (over <= 0) return false;
    const m = (by > 0 ? 1 : -1) * over * 0.3;
    h[a] -= m; h[b] += m;
    const to = m > 0 ? b : a;
    pressed[to] -= Math.abs(m) * LOOSE;
    const turned = Math.min(255, Math.abs(m) * 1500);
    worn[a] = Math.max(worn[a], turned); worn[b] = Math.max(worn[b], turned);
    print[to] = Math.max(0, print[to] - Math.abs(m) * 900);
    touch(i, j, soil); touch(i + 1, j + 1, soil);
    return true;
  }
  return {
    h, pressed, worn, print, phase, blocks, follow, read, place, smooth, stamp, slide, ooze, wave, lift, drop, dent,
    /** Squares that changed, for the picture. */
    note(i0, j0, i1, j1) { changed.push([i0, j0, i1, j1]); },
    /** A wave that lift() took off stays where it was. */
    lay(cells, soil) { for (let n = 0; n < cells.length; n += 3) if (inside(cells[n], cells[n + 1])) lay(at(cells[n], cells[n + 1]), cells[n + 2], cells[n], cells[n + 1], soil); },
    get first() { return [(bi - HALF) * BLOCK, (bj - HALF) * BLOCK]; }, // column and row where the window begins; it is SIDE squares wide
    get kept() { return kept.size; },
    /** Number of the soil + 1 of a block of the map, 0 if untouched. */
    soilOf: (i, j) => blocks[slot(i, j)],
    /** Every block in the window that is not untouched, for a picture that begins now. */
    all() {
      const out = [];
      if (bi !== undefined) for (let j = bj - HALF; j < bj + HALF; j++) for (let i = bi - HALF; i < bi + HALF; i++) if (blocks[slot(i, j)]) out.push([i * BLOCK, j * BLOCK, i * BLOCK + BLOCK - 1, j * BLOCK + BLOCK - 1]);
      return out;
    },
    /** What changed since the last call, for the picture. */
    changes() { const c = changed; changed = []; return c; },
  };
}
