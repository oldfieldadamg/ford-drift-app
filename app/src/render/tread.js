// The tread patterns of the two tyres that cars come with, as one picture each that repeats around the tyre. Worked out when the first car is shown, so nothing is downloaded.
// Drawn by hand after two real tyres, without their names: an all-terrain tyre (BFGoodrich KO3) and a sports tyre (Falken Azenis RT615K+). Those that are parts: treads-more.js. See docs/tyres.md.
import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';

/**
 * A groove is a line of [x, y, width] in the pattern's own units: x across the tyre, y around it. The width of a point counts until the next one that names one. deep: share of the tread's depth.
 * Across, `middle` is the middle of the tread and `half` the way from there to the edge of the shoulder: d = (x - middle) / half is -1 to 1 on the tread and goes on to 2, the rim, down the sidewall.
 * period: where the pattern starts again. mm: depth of the tread. lugs: grooves between the shoulder blocks, which are also cut into the shape of the tyre.
 * form: outline and sidewall, dirt or road. bites: the shoulder blocks go down the sidewall to these d, in turn, and stand mm high there.
 */
const DIRT = {
  middle: 640, half: 595, period: 610, mm: 12, form: 'dirt', bites: { ends: [1.3, 1.42], high: 7 },
  lugs: {
    left: [[[320, 690, 30], [250, 655, 34], [165, 607, 42], [95, 562, 56], [-40, 525, 66], [-205, 505, 70]], [[320, 1035, 30], [240, 1000, 34], [165, 962, 42], [95, 917, 56], [-40, 880, 66], [-205, 862, 70]]],
    right: [[[968, 530, 30], [1050, 560, 34], [1120, 612, 42], [1200, 682, 56], [1330, 722, 66], [1485, 742, 70]], [[968, 858, 30], [1090, 885, 34], [1160, 945, 42], [1200, 987, 56], [1330, 1027, 66], [1485, 1047, 70]]],
  },
  grooves: [
    [1, [[320, 690, 26], [395, 655], [465, 590], [455, 500], [410, 435], [320, 425]]],
    [1, [[455, 500, 26], [530, 490], [560, 500], [635, 540], [700, 602, 14]]],
    [1, [[530, 1100, 24], [490, 1000], [590, 935], [710, 855], [830, 700], [905, 612], [968, 530]]],
    [1, [[755, 440, 26], [782, 545], [690, 622], [515, 700], [488, 762], [400, 900], [320, 1035]]],
    [1, [[590, 700, 24], [645, 765], [705, 845]]],
    [1, [[755, 440, 26], [830, 430], [900, 492], [968, 530]]],
    [1, [[755, 1050, 22], [700, 1022], [610, 978], [590, 950, 10]]],
    [1, [[825, 1040, 24], [822, 978], [870, 902], [968, 858]]],
    [1, [[835, 708, 24], [928, 742], [968, 858]]],
    [1, [[315, 690, 24], [350, 806], [460, 850]]],
    [0.75, [[928, 742, 20], [990, 712], [1066, 742, 12]]],
    [0.75, [[350, 806, 20], [288, 858], [218, 832, 12]]],
    [0.8, [[1022, 412, 8], [985, 492, 20]]], [0.8, [[258, 530, 8], [290, 450, 20]]],
    [0.9, [[470, 590, 24], [522, 594]]], [0.9, [[782, 562, 24], [834, 562]]], [0.9, [[790, 690, 22], [838, 718]]], [0.9, [[462, 742, 22], [512, 764]]], [0.9, [[790, 802, 22], [820, 828]]], [0.9, [[480, 866, 22], [498, 884]]], [0.9, [[756, 976, 24], [806, 976]]], [0.9, [[450, 1000, 22], [500, 1000]]],
    // sipes: the fine cuts in each block
    ...[
      [[220, 577], [292, 572], [318, 580], [350, 571], [440, 573]], [[190, 766], [300, 766]], [[185, 890], [228, 912], [262, 898], [308, 927], [372, 930]], [[395, 765], [430, 742], [470, 742]],
      [[910, 640], [952, 656], [985, 644], [1022, 672], [1090, 673]], [[830, 800], [905, 800], [985, 787], [1095, 802]], [[850, 995], [888, 1002], [908, 990], [932, 1001], [1058, 992]], [[830, 455], [905, 458], [985, 440], [1070, 434]],
      [[528, 560], [572, 592], [636, 613]], [[470, 618], [515, 655], [580, 658]], [[675, 545], [688, 512], [745, 487]], [[572, 520], [592, 494], [636, 482]], [[775, 585], [806, 632], [848, 655]], [[665, 690], [710, 690], [735, 668], [782, 695]],
      [[640, 745], [700, 738], [760, 772]], [[525, 800], [560, 800], [592, 832], [650, 806]], [[620, 875], [660, 905], [708, 900]], [[520, 868], [555, 905], [606, 905]], [[365, 975], [410, 1000], [452, 960]], [[545, 985], [570, 1030], [640, 1060]], [[645, 957], [690, 960], [742, 1000]], [[855, 905], [800, 880], [760, 905]],
    ].map(line => [0.55, line.map(([x, y], i) => (i ? [x, y] : [x, y, 5]))]),
  ],
};

const ROAD = {
  middle: 650, half: 640, period: 770, mm: 6.5, form: 'road',
  grooves: [
    [1, [[311, 460, 50], [326, 640], [300, 765], [300, 1000], [311, 1230]]],
    [1, [[650, 465, 54], [550, 800], [650, 1235]]],
    [1, [[852, 475, 52], [755, 802], [852, 1245]]],
    [0.9, [[868, 478, 26], [915, 452, 22], [1000, 432], [1100, 422], [1200, 430], [1290, 458], [1330, 470, 10]]],
    [0.8, [[790, 750, 6], [890, 716, 10], [950, 676, 24], [1030, 660], [1110, 654], [1180, 655, 20], [1228, 668, 6]]],
    [0.8, [[815, 1006, 6], [905, 962, 10], [960, 922, 24], [1030, 906], [1110, 896], [1180, 892, 20], [1226, 906, 6]]],
    [0.9, [[300, 730, 14], [230, 774, 22], [150, 812], [70, 838], [5, 842], [-30, 838, 10]]],
    [0.8, [[290, 1022, 8], [215, 1056, 20], [130, 1090, 22], [35, 1112, 6]]],
    [0.8, [[300, 505, 8], [210, 550, 20], [125, 586, 22], [40, 606, 6]]],
    [0.9, [[335, 1260, 26], [430, 1192, 28], [510, 1112, 26], [572, 1012, 18]]],
    [0.8, [[370, 690, 26], [425, 638, 16], [514, 564, 5]]],
    [0.8, [[325, 1000, 28], [375, 948, 18], [452, 868, 5]]],
  ],
};

const patterns = { dirt: DIRT, road: ROAD };
/** More kinds: { name: pattern }. */
export const addTreads = more => Object.assign(patterns, more);
export const hasTread = kind => Object.hasOwn(patterns, kind);
export const patternOf = kind => patterns[kind];

const WIDE = 1024, TALL = 256;
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Points of a line with a width at each. */
const widths = line => { let w = 0; return line.map(p => [p[0], p[1], w = p[2] ?? w]); };

/** y and width of a lug groove where it crosses x. */
export function crossing(line, x) {
  const p = widths(line).sort((a, b) => a[0] - b[0]);
  if (x <= p[0][0]) return p[0].slice(1);
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, b] = [p[i - 1], p[i]], t = (x - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  return p.at(-1).slice(1);
}

/** Heights of the pattern, 0 the bottom of the tread, 1 its top: WIDE across (from rim to rim), TALL around. */
export function heights(pattern) {
  const { middle, half, period, lugs } = pattern, out = new Float32Array(WIDE * TALL).fill(1), perX = 4 * half / WIDE, perY = period / TALL, wall = lugs ? 7 : 5;
  const cut = (deep, line) => {
    const p = widths(line);
    for (let i = 1; i < p.length; i++) {
      const [ax, ay, aw] = p[i - 1], [bx, by, bw] = p[i], far = Math.max(aw, bw) / 2 + wall, dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy || 1;
      const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - far - middle + 2 * half) / perX)), x1 = Math.min(WIDE - 1, Math.ceil((Math.max(ax, bx) + far - middle + 2 * half) / perX));
      for (let row = Math.floor((Math.min(ay, by) - far) / perY); row <= (Math.max(ay, by) + far) / perY; row++) {
        const y = (row + 0.5) * perY, at = ((row % TALL) + TALL) % TALL * WIDE;
        for (let col = x0; col <= x1; col++) {
          const x = (col + 0.5) * perX + middle - 2 * half, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / long)), w = (aw + (bw - aw) * t) / 2, soft = Math.min(wall, w);
          const h = 1 - deep * (1 - smooth(w - soft * 0.6, w + soft * 0.4, Math.hypot(x - ax - dx * t, y - ay - dy * t)));
          if (h < out[at + col]) out[at + col] = h;
        }
      }
    }
  };
  for (const [deep, line] of pattern.grooves) cut(deep, line);
  for (const line of [...lugs?.left || [], ...lugs?.right || []]) cut(1, line);
  return out;
}

/** The sidewall, by d: rings that stand up from it, mm. lug: which of the two lugs of a period, 0 or 1. */
function side(bites, d, lug) {
  const rib = (at, wide, high) => high * (1 - smooth(wide * 0.5, wide, Math.abs(d - at)));
  if (!bites) return rib(1.1, 0.02, 0.6) + rib(1.17, 0.01, 0.4) + rib(1.24, 0.01, 0.4) + rib(1.6, 0.012, 0.4) + rib(1.87, 0.05, 2.2);
  const end = bites.ends[lug]; // the shoulder blocks reach down the sidewall, one further than the next
  return bites.high * (1 - smooth(end - 0.02, end + 0.02, d)) + rib(1.5, 0.016, 0.8) + rib(1.9, 0.045, 2);
}

/** The picture: how steep it is across and around, how light the rubber is, how open (0: deep in a groove). flat: the same, evened out around the tyre, which is what a fast wheel looks like. */
function paint(pattern) {
  const { half, period, mm, lugs, bites } = pattern, dirt = !!lugs, stand = bites?.high, h = heights(pattern), size = WIDE * TALL, high = new Float32Array(size), data = new Uint8Array(size * 4), flat = new Uint8Array(WIDE * 4);
  const scale = (dirt ? 138 : 128) / half, stepX = 4 * half / WIDE * scale, stepY = period / TALL * scale; // mm in a texel, on a tyre of ordinary width
  for (let col = 0; col < WIDE; col++) { // what is the same all the way around is worked out once
    const d = (col + 0.5) / WIDE * 4 - 2, a = Math.abs(d), [one, two] = dirt && a > 0.9 ? (d < 0 ? lugs.left : lugs.right).map(l => crossing(l, d * half + pattern.middle)[0]) : [0, 0], long = ((two - one) % period + period) % period;
    const sides = a < 1 ? [] : [side(bites, a, 0), dirt ? side(bites, a, 1) : 0], mixed = smooth(1.6, 1, a), near = dirt && a < bites.ends[1] + 0.03;
    for (let row = 0; row < TALL; row++) {
      const i = row * WIDE + col, y = (row + 0.5) / TALL * period, wall = sides[dirt && a > 0.9 && ((y - one) % period + period) % period >= long ? 1 : 0];
      high[i] = a < 1 ? h[i] * mm : near ? (h[i] * stand + wall - stand) * mixed + (1 - mixed) * wall + mm - stand : wall + h[i] * mm;
    }
  }
  const slope = v => Math.round((Math.min(1, Math.max(-1, v / 1.6)) * 0.5 + 0.5) * 255);
  for (let row = 0; row < TALL; row++) for (let col = 0; col < WIDE; col++) {
    const i = row * WIDE + col, up = ((row + 1) % TALL) * WIDE + col, down = ((row + TALL - 1) % TALL) * WIDE + col, a = Math.abs((col + 0.5) / WIDE * 4 - 2);
    data[i * 4] = slope((high[row * WIDE + Math.min(WIDE - 1, col + 1)] - high[row * WIDE + Math.max(0, col - 1)]) / 2 / stepX);
    data[i * 4 + 1] = slope((high[up] - high[down]) / 2 / stepY);
    data[i * 4 + 2] = 255 * (a < 1 ? 0.75 + 0.25 * h[i] : 0.5); // the tread is worn grey, the sidewall stays black
    data[i * 4 + 3] = 255 * (a < 1.5 ? 0.12 + 0.88 * h[i] : 1);
  }
  for (let col = 0; col < WIDE; col++) for (let k = 0; k < 4; k++) { let sum = 0; for (let row = 0; row < TALL; row++) sum += data[(row * WIDE + col) * 4 + k]; flat[col * 4 + k] = sum / TALL; }
  return { data, flat };
}

function texture(data, tall) {
  const t = new DataTexture(data, WIDE, tall);
  t.wrapS = ClampToEdgeWrapping;
  t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const made = {};
/** { sharp, flat }: textures of a tyre's pattern, made once. */
export function treadOf(kind) {
  if (!made[kind]) { const { data, flat } = paint(patterns[kind]); made[kind] = { sharp: texture(data, TALL), flat: texture(flat, 1) }; }
  return made[kind];
}
