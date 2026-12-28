// The five round dials of the Porsche 911 Turbo S (992): a real rev counter in the middle and two curved screens beside it. Drawn by hand from Porsche's press photos, see docs/gauges.md.
// Time, temperature, fuel and mileage are part of the picture and do not move: the game has no such numbers.
import { around, box, glow, line, ring, shape, tick, words } from './gauge-paint.js';

/** Wider than the other cars' screens: the three pieces of the model share one picture, 45 x 13.2 cm of the dash. */
const WIDE = 1280, HIGH = 375, MM = WIDE / 450;
const WHITE = '#f3f4f5', GREY = '#9a9fa6', HOT = '#ff2a1f', SILVER = '#c9cdd2';
const X = 639, Y = 183, R = 148; // the middle of the rev counter, and where its marks end
const FROM = -115, SPAN = 230; // its scale, in degrees from straight up
/** "turbo S" as on the dial: outlines, in tenths of a millimetre from the middle. */
const SCRIPT = ['-112 -23 -121 -23 -122 -23 -127 -20 -137 -19 -145 -18 -150 -16 -155 -11 -155 -10 -155 -9 -154 -9 -150 -11 -146 -12 -140 -13 -134 -14 -149 -2 -156 6 -158 10 -159 14 -157 17 -152 19 -145 20 -134 19 -125 17 -120 15 -116 18 -110 19 -103 19 -96 16 -93 14 -91 17 -86 19 -80 19 -74 18 -68 16 -70 19 -66 19 -61 18 -55 13 -47 7 -38 2 -31 1 -23 1 -17 3 -33 19 -25 19 -23 18 -21 16 -15 19 -6 19 4 18 8 16 11 18 17 19 25 18 32 17 37 20 44 20 54 18 62 15 69 9 72 5 72 0 69 -4 63 -5 56 -5 45 -2 36 3 31 8 30 12 24 14 19 15 16 13 16 12 19 8 21 5 22 1 20 -3 14 -5 7 -5 -1 -3 18 -20 9 -20 6 -19 -11 -3 -15 -5 -24 -6 -32 -4 -39 -2 -36 -6 -46 -5 -54 2 -60 8 -65 11 -69 13 -76 14 -80 14 -82 13 -83 12 -82 10 -67 -6 -77 -5 -88 5 -92 9 -98 12 -104 13 -108 13 -110 12 -110 10 -109 7 -95 -6 -105 -5 -115 4 -120 11 -127 13 -135 14 -145 14 -148 13 -148 10 -147 8 -140 -1 -124 -14 -113 -14 -111 -14 -110 -15 -105 -20 -117 -20', '-15 11 -5 4 1 1 7 0 11 1 13 2 13 4 12 8 7 11 2 13 -6 15 -12 14', '40 7 48 3 56 0 61 0 64 2 65 4 63 6 59 10 53 13 45 15 41 14 39 13 38 11', '115 -17 109 -13 109 -9 113 -5 123 -1 131 1 132 3 133 4 133 7 129 10 115 13 97 14 70 14 65 19 97 20 116 19 132 17 143 13 150 7 150 2 146 -2 136 -6 126 -9 125 -10 125 -12 127 -14 134 -15 155 -16 160 -21 133 -22 124 -20'];
const lettering = (ctx, x, y, size, colour) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (const loop of SCRIPT) { const n = loop.split(' '); for (let i = 0; i < n.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](x + n[i] * size, y + n[i + 1] * size); ctx.closePath(); }
  ctx.fill();
};
const italic = { weight: 600, squeeze: 0.96 };
const round = (ctx, x, y, r) => { ctx.fillStyle = glow(ctx, x, y, r, [[0, '#040506'], [0.8, '#07080a'], [1, '#101215']]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

const angle = share => FROM + SPAN * share;
const FAST = 225, LEFT = 344, SMALL = 121, RIGHT = 934, FAR = 1150, speedAt = mph => -128 + 256 * Math.min(1, mph / FAST);

function pump(ctx, x, y, s, colour) {
  box(ctx, x - s * 0.5, y - s * 0.6, s * 0.7, s * 1.2, colour, s * 0.14);
  line(ctx, [[x + s * 0.2, y], [x + s * 0.42, y], [x + s * 0.42, y + s * 0.4], [x + s * 0.62, y + s * 0.4], [x + s * 0.62, y - s * 0.3], [x + s * 0.4, y - s * 0.55]], colour, s * 0.12);
}
/** The badge of the chassis program: a car from the side with an arrow under it. */
function chassis(ctx, x, y, colour) {
  line(ctx, [[x - 13, y + 5], [x - 12, y - 2], [x - 5, y - 8], [x + 5, y - 8], [x + 12, y - 2], [x + 14, y + 5]], colour, 2.4);
  line(ctx, [[x - 13, y + 9], [x + 14, y + 9]], colour, 2.4);
}

export const turboS = {
  top: 8, wide: WIDE, high: HIGH,
  back(ctx, now) {
    ctx.fillStyle = '#020203';
    ctx.fillRect(0, 0, WIDE, HIGH);
    // Far left: time and temperature.
    round(ctx, SMALL, Y + 34, 101);
    ring(ctx, SMALL, Y + 34, 98, 101, 0, 360, '#6d7278');
    words(ctx, '10:42', SMALL, Y + 10, 31, WHITE, italic); words(ctx, '68 °F', SMALL, Y + 56, 29, WHITE, italic);
    line(ctx, [[SMALL - 62, Y + 34], [SMALL + 62, Y + 34]], '#54585e', 2);
    // The speedometer. Its hand and its red ends move with the modes in the car; here it is in Sport Plus, as on the photos.
    round(ctx, LEFT, Y + 8, 128);
    for (let v = 0; v <= FAST; v += 5) { const big = v % 25 === 0; tick(ctx, LEFT, Y + 8, speedAt(v), big ? 108 : 115, 122, big ? WHITE : '#b9bdc3', big ? 4 : 2); }
    for (let v = 25; v <= FAST; v += 25) words(ctx, String(v), ...around(LEFT, Y + 8, speedAt(v), 89), v < 100 ? 23 : 21, WHITE, italic);
    ring(ctx, LEFT, Y + 8, 118, 123, 130, 152, HOT); ring(ctx, LEFT, Y + 8, 118, 123, 208, 230, HOT);
    words(ctx, 'mph', LEFT + 56, Y + 98, 17, WHITE, italic);
    words(ctx, '165.4 mi', LEFT, Y + 112, 16, WHITE, italic); words(ctx, '1636 mi', LEFT, Y + 130, 16, GREY, italic);
    // Right: the driving modes.
    round(ctx, RIGHT, Y + 8, 128);
    ring(ctx, RIGHT, Y + 8, 121, 124, 128, 232, '#5b6066'); ring(ctx, RIGHT, Y + 8, 121, 124, 232, 408, SILVER); ring(ctx, RIGHT, Y + 8, 118, 124, 48, 128, HOT);
    for (const [name, x, y] of [['Sport', 0, -78], ['Sport Plus', 57, -22], ['Individual', 45, 66], ['Wet', -72, 58], ['Normal', -66, -24]]) words(ctx, name, RIGHT + x, Y + 8 + y, 21, name === 'Sport Plus' ? HOT : WHITE, italic);
    chassis(ctx, RIGHT - 82, Y + 124, WHITE);
    words(ctx, 'SPORT PLUS', RIGHT + 6, Y + 126, 17, WHITE, italic);
    // Far right: boost, range and fuel.
    round(ctx, FAR, Y + 26, 96);
    ring(ctx, FAR, Y + 26, 90, 93, -62, 62, '#5b6066'); ring(ctx, FAR, Y + 26, 90, 93, 118, 242, '#5b6066'); ring(ctx, FAR, Y + 26, 86, 94, 124, 236, WHITE);
    for (const a of [-62, 0, 62]) tick(ctx, FAR, Y + 26, a, 84, 95, WHITE, 3);
    words(ctx, 'psi', FAR, Y - 13, 15, GREY, italic);
    pump(ctx, FAR - 42, Y + 27, 20, WHITE); words(ctx, '268 mi', FAR + 16, Y + 28, 25, WHITE, italic);
    words(ctx, '0', FAR - 52, Y + 76, 20, HOT, italic); pump(ctx, FAR, Y + 88, 15, GREY); words(ctx, '4/4', FAR + 48, Y + 76, 20, WHITE, italic);
    // The rev counter: a dark rim with the marks, a grooved grey ring with the numbers, a black glass in the middle.
    ctx.fillStyle = glow(ctx, X, Y, R + 5, [[0, '#0a0b0c'], [0.9, '#0c0d0f'], [1, '#1b1d20']]);
    ctx.beginPath(); ctx.arc(X, Y, R + 5, 0, 7); ctx.fill();
    ctx.fillStyle = glow(ctx, X, Y - 20, 124, [[0, '#4a4d51'], [0.7, '#46494d'], [1, '#2e3033']]);
    ctx.beginPath(); ctx.arc(X, Y, 122, 0, 7); ctx.fill();
    for (let r = 92; r < 122; r += 3) ring(ctx, X, Y, r, r + 1, 0, 360, 'rgba(12,13,15,.55)');
    for (let r = 93; r < 122; r += 3) ring(ctx, X, Y, r, r + 0.7, 0, 360, 'rgba(190,196,204,.13)');
    for (let i = 0; i <= now.max * 10; i++) {
      const v = i / 10, big = i % 10 === 0, half = i % 5 === 0, late = v * 1000 >= now.red - 1 || v >= Math.floor(now.red / 1000) && !big;
      tick(ctx, X, Y, angle(v / now.max), big ? 125 : half ? 131 : 135, R, late || big && v * 1000 >= Math.floor(now.red / 1000) * 1000 ? HOT : big ? WHITE : '#c4c8cd', big ? 6 : 1.8);
    }
    for (let v = 0; v <= now.max; v++) words(ctx, String(v), ...around(X, Y, angle(v / now.max), 105), 29, WHITE, { weight: 800, squeeze: 0.98 });
    ctx.fillStyle = '#030304';
    ctx.beginPath(); ctx.arc(X, Y, 90, 0, 7); ctx.fill();
    ring(ctx, X, Y, 87, 90, 0, 360, '#c3c8ce'); ring(ctx, X, Y, 89.6, 91.4, 0, 360, '#50545a');
    words(ctx, '1/min x 1000', X, Y + 138, 12, GREY, italic);
    words(ctx, 'mph', X - 4, Y + 74, 15, WHITE, italic);
  },
  front(ctx, now) {
    // The speedometer's hand is a short pointer at the edge.
    tick(ctx, LEFT, Y + 8, speedAt(now.mph), 62, 110, '#ffffff', 5);
    // More pressure with more revs, as far as the game's own numbers can tell.
    const push = Math.max(0, Math.min(1, (now.rpm * now.max - 1.6) / 1.4)), psi = push * 22.5;
    if (push > 0.02) ring(ctx, FAR, Y + 26, 86, 94, -62, -62 + 124 * push, WHITE);
    words(ctx, psi.toFixed(1), FAR, Y - 33, 24, WHITE, italic);
    // Speed and gear in the black glass.
    words(ctx, String(now.mph), X + 21, Y + 47, 47, WHITE, { ...italic, align: 'right' });
    const number = /\d/.test(now.gear);
    'RND'.split('').forEach((l, i) => words(ctx, l, X + 33, Y + 32 + i * 15, 13, l === now.gear || l === 'D' && number ? HOT : GREY, italic));
    words(ctx, now.gear, X + 53, Y + 46, 34, HOT, { weight: 700, squeeze: 0.9 });
    lettering(ctx, X, Y - 32, MM / 10 * 1.12, SILVER);
    // The needle: silver with a white blade, a short tail and a round cap.
    const a = angle(now.rpm), [nx, ny] = around(0, 0, a + 90, 1), at = (r, side) => { const [x, y] = around(X, Y, a, r); return [x + nx * side, y + ny * side]; };
    shape(ctx, [at(-30, -5), at(-30, 5), at(20, 4.2), at(126, 2.2), at(126, -2.2), at(20, -4.2)].map(([x, y]) => [x + 3, y + 4]), 'rgba(0,0,0,.5)');
    shape(ctx, [at(-30, -5), at(-30, 5), at(20, 4.2), at(126, 2.2), at(126, -2.2), at(20, -4.2)], now.late ? '#ffd9d4' : '#f7f8f9');
    line(ctx, [at(-27, 0), at(16, 0)], '#777c83', 2.4); line(ctx, [at(20, 3), at(122, 1.4)], '#a9aeb5', 1.4);
    ctx.fillStyle = glow(ctx, X - 5, Y - 6, 19, [[0, '#ffffff'], [0.45, '#c6cad0'], [0.85, '#72777e'], [1, '#33363b']]);
    ctx.beginPath(); ctx.arc(X, Y, 15.5, 0, 7); ctx.fill();
  },
};
