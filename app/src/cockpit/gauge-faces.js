// The screens behind the wheel of the Fords and the AE86, drawn to look like the real ones. Each was drawn by hand from photos of the real car; the sources are in docs/gauges.md.
// Fuel, temperatures and tyre pressures are part of the picture and do not move: the game has no such numbers.
import * as gt40 from './gt40-dials.js';
import { HIGH, WIDE } from './gauge-places.js';
import { around, blend, box, glow, lever, line, ring, shape, square, tick, words } from './gauge-paint.js';
import { bmw } from './gauge-bmw.js';
import { beams } from './gauge-beams.js';
import { silvia } from './gauge-silvia.js';
import { turboS } from './gauge-porsche.js';

const WHITE = '#f4f6f8', GREY = '#aab1bb', HOT = '#ff4a22';

const cover = (ctx, fill) => { ctx.fillStyle = fill; ctx.fillRect(0, 0, WIDE, HIGH); };
/** A value on a scale with uneven steps: at[i] is the place of i thousand revs. */
const along = (at, v) => { const i = Math.max(0, Math.min(at.length - 2, Math.floor(v))); return at[i] + (at[i + 1] - at[i]) * Math.min(1, v - i); };
const inside = (ctx, path, draw) => { ctx.save(); ctx.beginPath(); path(); ctx.closePath(); ctx.clip(); draw(); ctx.restore(); };
const whole = max => Array.from({ length: Math.floor(max) + 1 }, (_, i) => i);

/** A small round gauge: an arc with a pointer. share: where it stands. */
function little(ctx, x, y, r, share, from, to, colour, { low = '', high = '' } = {}) {
  ring(ctx, x, y, r - 2, r, -110, 110, '#565c66');
  ring(ctx, x, y, r - 5, r + 1, -110, -110 + 220 * share, colour);
  tick(ctx, x, y, -110 + 220 * share, r - 9, r + 4, WHITE, 3);
  words(ctx, from, x - r + 1, y + r * 0.78, r * 0.62, low || GREY);
  words(ctx, to, x + r - 1, y + r * 0.78, r * 0.62, high || GREY);
}
function pump(ctx, x, y, s, colour) {
  box(ctx, x - s * 0.5, y - s * 0.6, s * 0.7, s * 1.2, colour, s * 0.14);
  box(ctx, x - s * 0.34, y - s * 0.42, s * 0.38, s * 0.3, colour, 0, colour);
  line(ctx, [[x + s * 0.2, y], [x + s * 0.42, y], [x + s * 0.42, y + s * 0.4], [x + s * 0.62, y + s * 0.4], [x + s * 0.62, y - s * 0.3], [x + s * 0.4, y - s * 0.55]], colour, s * 0.12);
}
function thermometer(ctx, x, y, s, colour) {
  line(ctx, [[x, y - s * 0.6], [x, y + s * 0.15]], colour, s * 0.2);
  ring(ctx, x, y + s * 0.25, 0, s * 0.24, 0, 360, colour);
  for (const u of [-0.45, -0.15]) line(ctx, [[x, y + s * u], [x + s * 0.32, y + s * u]], colour, s * 0.1);
  line(ctx, [[x - s * 0.7, y + s * 0.5], [x - s * 0.4, y + s * 0.62], [x, y + s * 0.5], [x + s * 0.4, y + s * 0.62], [x + s * 0.7, y + s * 0.5]], colour, s * 0.1);
}
function oil(ctx, x, y, s, colour) {
  shape(ctx, [[x - s * 0.5, y - s * 0.1], [x + s * 0.25, y - s * 0.1], [x + s * 0.75, y - s * 0.38], [x + s * 0.4, y + s * 0.35], [x - s * 0.5, y + s * 0.35]], colour);
  line(ctx, [[x - s * 0.5, y], [x - s * 0.8, y - s * 0.2]], colour, s * 0.12);
}
/** A car from above, with the pressure of each tyre. */
function tyres(ctx, x, y, s, numbers, body, colour) {
  for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(ctx, x + u * s * 0.24 - s * 0.06, y + v * s * 0.33 - s * 0.12, s * 0.12, s * 0.24, colour, 0, colour);
  shape(ctx, [[-0.16, -0.5], [0.16, -0.5], [0.22, -0.38], [0.2, 0.46], [0.14, 0.52], [-0.14, 0.52], [-0.2, 0.46], [-0.22, -0.38]].map(([u, v]) => [x + u * s, y + v * s]), body);
  shape(ctx, [[-0.13, -0.16], [0.13, -0.16], [0.11, 0.26], [-0.11, 0.26]].map(([u, v]) => [x + u * s, y + v * s]), '#0b0e13');
  numbers.forEach((n, i) => words(ctx, String(n), x + (i % 2 ? 1 : -1) * s * 0.56, y + (i < 2 ? -1 : 1) * s * 0.33, s * 0.24, WHITE));
}

/** Mustang Dark Horse: the Track screen, with the wide rev band that bends down on the left. */
const darkHorseWith = letters => {
  const at = [44, 74, 106, 142, 184, 242, 306, 378, 458, 540], end = 704, top = 24, low = 128;
  const band = ctx => { ctx.moveTo(34, 84); ctx.lineTo(184, top); ctx.lineTo(end, top); ctx.lineTo(end, low); ctx.lineTo(184, low); ctx.lineTo(42, 152); };
  const upper = x => (x < 184 ? 84 + (x - 34) * (top - 84) / 150 : top), lower = x => (x < 184 ? 152 + (x - 42) * (low - 152) / 142 : low);
  const place = now => v => along(at, v * 9 / now.max);
  return {
    top: 9,
    back(ctx, now) {
      const where = place(now), hot = where(now.red / 1000);
      cover(ctx, '#020306');
      shape(ctx, [[0, 176], [184, 138], [620, 138], [768, 176], [768, 240], [560, 250], [500, 288], [268, 288], [208, 250], [0, 240]], blend(ctx, 0, 138, 0, 288, [[0, '#101a29'], [0.45, '#1f3148'], [1, '#04070c']]));
      ctx.lineJoin = 'round';
      line(ctx, [[42, 152], [34, 84], [184, top], [hot, top]], '#7d84ff', 3);
      line(ctx, [[42, 152], [184, low], [hot, low]], '#7d84ff', 3);
      box(ctx, hot, top, end - hot, low - top, HOT, 3, '#1c0703');
      for (let v = 0.5; v <= now.max; v += 0.5) {
        const x = where(v), big = v % 1 === 0, c = v * 1000 >= now.red ? HOT : '#8d94ff';
        if (big) line(ctx, [[x, upper(x)], [x, lower(x) - 36]], c, 2.5);
        else for (const [a, b] of [[upper(x), upper(x) + 9], [lower(x) - 9, lower(x)]]) line(ctx, [[x, a], [x, b]], c, 2);
      }
      words(ctx, 'RPM', 600, 112, 15, GREY);
      words(ctx, 'MPH', 238, 238, 19, GREY);
      words(ctx, 'GEAR', 404, 238, 19, GREY);
      tyres(ctx, 566, 200, 86, [33, 32, 32, 33], '#3a4a63', '#8fa6c8');
      words(ctx, 'H', 22, 184, 17, HOT); words(ctx, 'C', 22, 246, 17, '#8fd0ff');
      line(ctx, [[40, 178], [54, 250]], '#6a71e8', 3); line(ctx, [[45, 214], [54, 250]], '#dfe9ff', 8); thermometer(ctx, 82, 212, 22, WHITE);
      words(ctx, 'F', 748, 184, 17, WHITE); words(ctx, 'E', 742, 246, 17, WHITE);
      line(ctx, [[726, 178], [712, 250]], '#6a71e8', 3); line(ctx, [[723, 190], [712, 250]], '#8fe34a', 9); pump(ctx, 680, 212, 22, WHITE);
    },
    front(ctx, now) {
      const where = place(now), x = Math.max(at[0], where(now.rpm * now.max)), hot = where(now.red / 1000);
      inside(ctx, () => band(ctx), () => {
        ctx.fillStyle = blend(ctx, 34, 0, Math.max(60, x), 0, [[0, 'rgba(90,110,255,.12)'], [0.6, 'rgba(120,150,255,.38)'], [1, 'rgba(230,238,255,.9)']]);
        ctx.fillRect(34, top, Math.min(x, hot) - 34, 140);
        if (x > hot) { ctx.fillStyle = 'rgba(255,74,34,.75)'; ctx.fillRect(hot, top, x - hot, 140); }
        ctx.fillStyle = WHITE;
        ctx.fillRect(x - 4, top, 8, 140);
      });
      for (const v of whole(now.max)) if (v) words(ctx, String(v), where(v), lower(where(v)) - 19, 33, v * 1000 >= now.red ? HOT : WHITE, { weight: 700 });
      words(ctx, String(Math.round(now.rpm * now.max * 20) * 50), 690, 76, 42, now.late ? HOT : WHITE, { align: 'right', weight: 700 });
      words(ctx, String(now.mph), 238, 190, 84, WHITE, { weight: 700 });
      words(ctx, now.gear, 404, 190, 84, now.late ? HOT : '#ff9a2e', { weight: 700 });
      if (letters) lever(ctx, 318, 270, 23, now.gear, { letters, gap: 33, frame: true }); // the six-speed's lever stands beside the driver
    },
  };
};
const darkHorse = darkHorseWith(), darkHorseSC = darkHorseWith('PRNDM');

/** Mustang GTD: its Track screen, with one open ring of revs around the gear. */
const gtd = (() => {
  const x = 372, y = 128, far = 122, near = 97, from = 152, span = 246, angle = share => from + span * share;
  return {
    top: 9,
    back(ctx, now) {
      cover(ctx, '#020305');
      ctx.fillStyle = glow(ctx, x, 150, 380, [[0, '#1c2536'], [0.55, '#111827'], [1, '#020305']]);
      ctx.fillRect(0, 0, WIDE, HIGH);
      const hot = angle(now.red / 1000 / now.max);
      ring(ctx, x, y, near, far, from, hot, '#262e3d');
      ring(ctx, x, y, near, far, hot, angle(1), '#5d1712');
      ring(ctx, x, y, far, far + 3, from, hot, '#a85a24');
      ring(ctx, x, y, far, far + 3, hot, angle(1), HOT);
      const list = [[thermometer, '196', '° F'], [oil, '212', '° F'], [oil, '92', ' psi']];
      list.forEach(([icon, n, unit], i) => {
        const h = 76 + i * 56;
        box(ctx, 44, h - 21, 42, 42, '#7b8494', 2.5);
        icon(ctx, 65, h, 21, WHITE);
        words(ctx, n + unit, 100, h, 29, WHITE, { align: 'left' });
      });
      words(ctx, 'GEAR', x, 177, 17, GREY);
      words(ctx, 'MPH', 520, 190, 21, GREY);
      words(ctx, 'RPM x 1000', 520, 226, 18, GREY);
      pump(ctx, 700, 130, 42, GREY);
      words(ctx, '80%', 700, 180, 25, WHITE);
      line(ctx, [[40, 272], [250, 272]], '#8a4517', 2); line(ctx, [[500, 272], [728, 272]], '#8a4517', 2);
    },
    front(ctx, now) {
      const a = angle(now.rpm);
      ring(ctx, x, y, near, far, from, a, now.late ? HOT : '#f0923a');
      for (let v = 0; v <= now.max; v += 0.25) tick(ctx, x, y, angle(v / now.max), v % 1 ? far - (v % 0.5 ? 6 : 10) : near + 6, far, v * 1000 >= now.red ? '#ff7a5c' : v / now.max < now.rpm ? '#1b0e05' : '#cfd5df', v % 1 ? 1.5 : 3);
      tick(ctx, x, y, a, near - 6, far + 4, WHITE, 6);
      for (const v of whole(now.max)) words(ctx, String(v), ...around(x, y, angle(v / now.max), near - 18), 24, v * 1000 >= now.red ? HOT : v / now.max > now.rpm ? '#8791a1' : WHITE);
      words(ctx, now.gear, x, 122, 100, now.late ? HOT : '#ffffff', { weight: 700 });
      words(ctx, String(now.mph), 520, 142, 74, WHITE, { weight: 600 });
      lever(ctx, 304, 273, 21, now.gear, { gap: 34, frame: true });
    },
  };
})();

/** Mustang Mach 1: the Sport screen, with revs around the gear on the left and then along the top, and a round speedometer. */
const mach1 = (() => {
  const x = 134, y = 138, far = 126, near = 72, sx = 626, sy = 140, turn = 128, bend = 3.15, step = 74, fast = 180;
  /** Angle on the round part, or x on the straight part, of v thousand revs (8 on the scale). */
  const angle = v => -turn + turn * v / bend, straight = v => x + (v - bend) * step;
  const mark = (ctx, v, a, b, colour, width) => (v <= bend ? tick(ctx, x, y, angle(v), a, b, colour, width) : line(ctx, [[straight(v), y - a], [straight(v), y - b]], colour, width));
  const spot = mph => -turn + 2 * turn * Math.min(1, mph / fast);
  const part = (ctx, a, b, r0, r1, colour) => {
    if (a < bend) ring(ctx, x, y, r0, r1, angle(a), angle(Math.min(b, bend)), colour);
    if (b > bend) { ctx.fillStyle = colour; ctx.fillRect(straight(Math.max(a, bend)), y - r1, (b - Math.max(a, bend)) * step, r1 - r0); }
  };
  return {
    top: 8,
    back(ctx, now) {
      const k = 8 / now.max;
      cover(ctx, '#020203');
      part(ctx, 0, 8, far, far + 2, '#b9bec7');
      part(ctx, 0, 8, near - 2, near, '#7f858f');
      for (let v = now.red / 1000; v < now.max; v += 0.125) mark(ctx, v * k, near + 6, far - 4, '#d8401f', 4);
      for (let i = 0; i <= now.max * 10; i++) mark(ctx, i / 10 * k, i % 10 ? far - (i % 5 ? 7 : 12) : far - 18, far, WHITE, i % 10 ? 1.5 : 4);
      ctx.fillStyle = '#020203'; ctx.beginPath(); ctx.arc(sx, sy, far + 8, 0, 7); ctx.fill(); // the speedometer lies over the end of the band
      ring(ctx, sx, sy, far - 1, far + 1, -142, 142, '#b9bec7');
      ring(ctx, sx, sy, near - 9, near - 7, 0, 360, '#7f858f');
      for (let v = 0; v <= fast; v += 4) tick(ctx, sx, sy, spot(v), v % 20 ? far - 8 : far - 17, far, WHITE, v % 20 ? 1.5 : 4);
      for (let v = 0; v <= fast; v += 20) words(ctx, String(v), ...around(sx, sy, spot(v), far - 34), 21, WHITE);
      words(ctx, 'GEAR', x, 98, 16, GREY); words(ctx, 'RPM x 1000', x, 224, 16, GREY); words(ctx, 'MPH', sx, 104, 16, GREY);
      for (const [cx, l, r, share] of [[x, 'C', 'H', 0.45], [sx, 'E', 'F', 0.75]]) {
        words(ctx, l, cx - 58, 266, 17, GREY); words(ctx, r, cx + 58, 266, 17, GREY);
        line(ctx, [[cx - 44, 262], [cx + 44, 262]], '#5b616b', 3);
        line(ctx, [[cx - 44, 267], [cx - 44 + 88 * share, 267]], '#4d9bff', 7);
      }
      line(ctx, [[232, 238], [510, 238]], '#6d737d', 1.5);
      words(ctx, 'Track Apps', 366, 108, 21, WHITE);
      [['Oil Temp', '212°F'], ['Air/Fuel', '14.7'], ['Oil Pressure', '58 psi']].forEach(([a, b], i) => { words(ctx, a, 262, 144 + i * 29, 19, GREY, { align: 'left' }); words(ctx, b, 474, 144 + i * 29, 19, WHITE, { align: 'right' }); });
    },
    front(ctx, now) {
      const v = Math.min(8, now.rpm * 8), k = 8 / now.max;
      for (let i = 6; i > 0; i--) part(ctx, Math.max(0, v - i * 0.22), v, near + 2, far - 2, `rgba(${now.late ? '255,74,34' : '150,190,255'},.11)`); // the tail behind the needle
      mark(ctx, v, near - 2, far - 2, now.late ? HOT : '#ffffff', 8);
      for (const n of whole(now.max)) { const u = n * k; words(ctx, String(n), ...(u <= bend ? around(x, y, angle(u), far - 35) : [straight(u), y - far + 35]), 27, n * 1000 >= now.red ? HOT : WHITE, { weight: 700 }); }
      const s = spot(now.mph);
      ring(ctx, sx, sy, near - 4, far - 2, Math.max(-turn, s - 22), s, 'rgba(150,190,255,.2)');
      tick(ctx, sx, sy, s, near - 6, far - 2, '#ffffff', 7);
      words(ctx, now.gear, x, 158, 92, now.late ? HOT : WHITE, { weight: 700 });
      words(ctx, String(now.mph), sx, 148, 60, WHITE, { weight: 700 });
      lever(ctx, 304, 261, 23, now.gear, { letters: 'PRNDS', gap: 31, chosen: '#ff6a1f' });
    },
  };
})();

/** Ford GT: the Sport screen, with a band of revs that climbs and then runs along the top, and square figures. */
const gt = (() => {
  const at = [36, 82, 134, 192, 268, 368, 488, 626], top = 24, low = 90, end = 748, AMBER = '#ff7a26';
  const upper = (ctx, go) => { ctx[go](36, 190); ctx.lineTo(160, 82); ctx.quadraticCurveTo(222, top, 290, top); ctx.lineTo(626, top); };
  const lower = ctx => { ctx.lineTo(626, low); ctx.lineTo(296, low); ctx.quadraticCurveTo(236, low, 180, 138); ctx.lineTo(36, 240); };
  const place = now => v => along(at, v * 7 / now.max);
  const edge = (ctx, colour) => { ctx.strokeStyle = colour; ctx.lineWidth = 3.5; ctx.beginPath(); upper(ctx, 'moveTo'); ctx.stroke(); ctx.beginPath(); ctx.moveTo(626, low); lower(ctx); ctx.stroke(); };
  return {
    top: 7,
    back(ctx, now) {
      cover(ctx, '#020202');
      ctx.fillStyle = blend(ctx, 0, 190, 0, 288, [[0, 'rgba(120,50,10,0)'], [1, 'rgba(120,50,10,.45)']]);
      ctx.fillRect(170, 190, 430, 98);
      edge(ctx, '#4b4e55');
      const where = place(now);
      inside(ctx, () => { upper(ctx, 'moveTo'); lower(ctx); }, () => { for (const v of whole(now.max)) line(ctx, [[where(v), 0], [where(v), HIGH]], '#4b4e55', 2.5); });
      const under = [262, 226, 186, 152];
      for (const v of whole(now.max)) if (v) square(ctx, String(v), where(v) + (v < 4 ? 12 : 0), v < 4 ? under[v] : 110, 21, v * 1000 >= now.red ? HOT : '#c3c7cd', { bold: 0.12 });
      box(ctx, 634, top - 2, end - 634, low - top + 4, '#8d1c12', 3, '#3a0a06');
      words(ctx, 'RPM', 738, 74, 18, WHITE, { align: 'right', squeeze: 1.1 });
      words(ctx, 'GEAR', 392, 268, 18, '#7b7f87', { squeeze: 1.15 });
      words(ctx, 'MPH', 738, 222, 19, '#8d929b', { align: 'right', squeeze: 1.15 });
      for (const [h, share, c, icon] of [[30, 0.7, WHITE, pump], [66, 0.5, WHITE, thermometer]]) {
        icon(ctx, 26, h, 20, WHITE);
        for (let i = 0; i < 4; i++) line(ctx, [[46 + i * 21, h + 8], [63 + i * 21, h + 8]], i / 4 < share ? c : '#50545c', 5);
        words(ctx, h < 40 ? '173mi' : '200°', 128, h - 8, 18, WHITE, { align: 'right', squeeze: 1.05 });
      }
      ctx.setLineDash([2, 5]);
      line(ctx, [[262, 184], [330, 184]], '#9a9ea6', 2); line(ctx, [[452, 184], [520, 184]], '#9a9ea6', 2);
      ctx.setLineDash([]);
      box(ctx, 218, 165, 38, 38, AMBER, 3, '#4a1c04'); words(ctx, 'S', 237, 184, 27, WHITE, { squeeze: 1.1 });
      words(ctx, '248.7mi', 738, 264, 20, '#c3c7cd', { align: 'right', squeeze: 1.1 });
    },
    front(ctx, now) {
      const x = place(now)(now.rpm * now.max), tint = now.late ? HOT : AMBER;
      inside(ctx, () => { upper(ctx, 'moveTo'); lower(ctx); }, () => {
        ctx.fillStyle = blend(ctx, 0, 0, Math.max(40, x), 0, [[0, 'rgba(160,165,175,.06)'], [0.7, 'rgba(170,175,185,.3)'], [1, now.late ? 'rgba(255,90,50,.85)' : 'rgba(235,238,245,.72)']]);
        ctx.fillRect(0, 0, x, HIGH);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 9, 0, 9, HIGH);
      });
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x, HIGH); ctx.clip(); edge(ctx, tint); ctx.restore();
      square(ctx, now.gear, 392, 191, 106, now.late ? HOT : '#ffffff', { wide: 0.66 });
      square(ctx, String(now.mph), 738, 176, 62, WHITE, { align: 1, bold: 0.13 });
      square(ctx, String(Math.round(now.rpm * now.max * 20) * 50), 736, 46, 25, WHITE, { align: 1, bold: 0.12 });
      lever(ctx, 32, 270, 19, now.gear, { gap: 27, chosen: '#ffffff', plain: '#6f747c' });
    },
  };
})();

/** Bronco: a real needle for the speed on the left, and a screen with tiles that fill up on the right. */
const bronco = (() => {
  const x = 150, y = 150, r = 134, spot = mph => -128 + 24.2 * Math.min(6.3, mph / 20), BROWN = '#8a5a34', left = 326;
  const tile = (ctx, tx, w, share, hot) => {
    box(ctx, tx, 48, w, 160, '', 0, '#b9aa98');
    const h = 160 * Math.min(1, share);
    box(ctx, tx, 208 - h, w, h, '', 0, hot ? '#c23a1c' : BROWN);
    box(ctx, tx, 48, w, 160, '#f6f7f7', 4);
  };
  return {
    top: 7,
    back(ctx) {
      cover(ctx, '#060607');
      ring(ctx, x, y, r - 5, r, -140, 130, '#2f7dff');
      ring(ctx, x, y, r, r + 6, -140, 130, 'rgba(47,125,255,.3)');
      for (let v = 0; v <= 120; v += 5) tick(ctx, x, y, spot(v), r - (v % 20 ? 14 : 22), r - 5, v % 10 ? '#7f97bd' : WHITE, v % 20 ? 2.5 : 5);
      for (let v = 0; v <= 120; v += 20) words(ctx, String(v), ...around(x, y, spot(v), r - 39), 23, WHITE, { weight: 700 });
      words(ctx, 'MPH', x + 62, 122, 17, GREY);
      little(ctx, 236, 222, 27, 0.75, 'E', 'F', '#2f7dff');
      ctx.fillStyle = blend(ctx, left, 0, WIDE, 0, [[0, '#17386f'], [1, '#0c2a63']]); ctx.fillRect(left, 0, WIDE - left, HIGH);
      shape(ctx, [[left, 26], [left + 26, 0], [622, 0], [622, 244], [left, 244]], '#dfe3e5');
      words(ctx, 'NW   72°', 600, 24, 20, '#3d444c', { align: 'right' });
      words(ctx, 'MPH', 416, 226, 20, '#3d444c'); words(ctx, 'RPM x1000', 552, 226, 18, '#3d444c');
      words(ctx, 'Off Road', 638, 24, 23, WHITE, { align: 'left' }); words(ctx, 'Status', 638, 50, 23, WHITE, { align: 'left' });
      tyres(ctx, 695, 152, 88, [32, 32, 32, 32], '#8fb4ee', '#c8dcff');
      words(ctx, '214 mi to E', left + 14, 266, 20, WHITE, { align: 'left' }); words(ctx, '20852.4 mi', 754, 266, 20, WHITE, { align: 'right' });
    },
    front(ctx, now) {
      tile(ctx, 350, 132, now.mph / 120);
      tile(ctx, 504, 96, now.rpm, now.late);
      words(ctx, String(now.mph), 416, 160, 78, WHITE, { weight: 800 });
      words(ctx, (now.rpm * now.max).toFixed(1), 552, 168, 54, WHITE, { weight: 800 });
      const a = spot(now.mph), [tx, ty] = around(x, y, a, r - 14), [ax, ay] = around(x, y, a - 90, 5), [bx, by] = around(x, y, a + 90, 5);
      shape(ctx, [[ax, ay], [tx, ty], [bx, by]], '#ff5a1c');
      ring(ctx, x, y, 0, 40, 0, 360, '#15171b');
      words(ctx, now.gear, x, y + 2, 60, now.late ? HOT : '#ff9a2e', { weight: 800 });
    },
  };
})();

/** F-150 Raptor R: gold on black as in Baja mode, revs along the top left, the truck, a toothed ring for the speed. */
const raptor = (() => {
  const GOLD = '#e0b541', x = 628, y = 142, r = 122, spot = mph => -135 + 270 * Math.min(1, mph / 140), x0 = 28, x1 = 370;
  const at = (now, v) => x0 + (x1 - x0) * v / now.max;
  function truck(ctx, cx, cy, s) { // from behind
    const p = list => list.map(([u, v]) => [cx + u * s, cy + v * s]), both = (list, c) => { shape(ctx, p(list), c); shape(ctx, p(list.map(([u, v]) => [-u, v])), c); };
    ctx.fillStyle = glow(ctx, cx, cy + s * 0.95, s * 1.5, [[0, 'rgba(0,0,0,.85)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - s * 1.6, cy + s * 0.5, s * 3.2, s * 0.7);
    both([[0.52, 0.42], [0.98, 0.42], [0.98, 0.98], [0.9, 1.04], [0.6, 1.04], [0.52, 0.98]], '#0a0a0b'); // tyres
    shape(ctx, p([[-0.6, -0.95], [0.6, -0.95], [0.78, -0.25], [-0.78, -0.25]]), '#b98f2c'); // cab
    shape(ctx, p([[-0.5, -0.84], [0.5, -0.84], [0.62, -0.32], [-0.62, -0.32]]), '#15130c');
    both([[0.7, -0.3], [0.96, -0.12], [1.04, 0.45], [0.84, 0.5], [0.7, 0.3]], '#8a6a1e'); // wide wings
    shape(ctx, p([[-0.82, -0.28], [0.82, -0.28], [0.86, 0.5], [-0.86, 0.5]]), GOLD); // tailgate
    shape(ctx, p([[-0.66, -0.12], [0.66, -0.12], [0.66, 0.16], [-0.66, 0.16]]), '#1a1710');
    both([[0.7, -0.2], [0.86, -0.18], [0.89, 0.26], [0.72, 0.26]], '#ff3a1c');
    shape(ctx, p([[-0.9, 0.5], [0.9, 0.5], [0.8, 0.74], [-0.8, 0.74]]), '#2a2820'); // bumper
    both([[0.36, 0.74], [0.56, 0.74], [0.56, 0.88], [0.36, 0.88]], '#77736a'); // exhausts
    words(ctx, 'R', cx, cy + s * 0.02, s * 0.3, HOT, { weight: 800, slant: 0.2 });
  }
  return {
    top: 8,
    back(ctx, now) {
      cover(ctx, blend(ctx, 0, 0, WIDE, 0, [[0, '#4d4115'], [0.35, '#5f4f1c'], [0.62, '#17130a'], [1, '#050505']]));
      ctx.fillStyle = blend(ctx, 0, 0, 0, HIGH, [[0, 'rgba(5,5,4,.94)'], [0.32, 'rgba(5,5,4,.55)'], [0.6, 'rgba(5,5,4,0)'], [1, 'rgba(5,5,4,.75)']]); ctx.fillRect(0, 0, WIDE, HIGH);
      for (const [a, b, c, d] of [[150, 250, 285, 150], [440, 250, 322, 150]]) line(ctx, [[a, b], [c, d]], 'rgba(20,15,4,.55)', 13); // its tracks in the sand
      truck(ctx, 304, 166, 62);
      for (let v = 0; v <= now.max; v += 0.25) line(ctx, [[at(now, v), v % 1 ? 22 : 14], [at(now, v), 54]], v * 1000 >= now.red ? HOT : '#8b8471', v % 1 ? 2 : 3);
      for (const v of whole(now.max)) words(ctx, String(v), at(now, v), 74, 25, v * 1000 >= now.red ? HOT : WHITE, { weight: 700 });
      words(ctx, 'RPM', 414, 28, 17, GREY); words(ctx, 'x1000', 414, 48, 17, GREY);
      little(ctx, 460, 112, 29, 0.72, 'E', 'F', GOLD); pump(ctx, 458, 114, 18, WHITE);
      words(ctx, 'GEAR', 96, 214, 18, GREY);
      ctx.fillStyle = 'rgba(3,3,3,.8)'; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, 7); ctx.fill();
      for (let a = -135; a < 134; a += 30) { ring(ctx, x, y, r + 4, r + 7, a, a + 24, '#8a7434'); ring(ctx, x, y, r, r + 3, a + 24, a + 30, '#8a7434'); }
      for (let v = 0; v <= 140; v += 2) tick(ctx, x, y, spot(v), r - (v % 20 ? 8 : 15), r - 1, v % 20 ? '#a88d3c' : WHITE, v % 20 ? 1.8 : 4);
      words(ctx, '0', ...around(x, y, -131, r - 34), 24, WHITE); words(ctx, '140', ...around(x, y, 130, r - 38), 24, WHITE);
      words(ctx, 'MPH', x, 196, 21, WHITE);
      ctx.fillStyle = 'rgba(6,7,9,.85)'; ctx.fillRect(0, 262, WIDE, 26);
      words(ctx, '42°   4H', 250, 276, 18, GREY); words(ctx, '2950.2 mi', 628, 276, 18, GREY);
      words(ctx, '[    BAJA    ]', 442, 244, 22, '#cfe03a');
    },
    front(ctx, now) {
      const s = spot(now.mph);
      box(ctx, x0, 22, (x1 - x0) * now.rpm, 32, '', 0, now.late ? 'rgba(255,74,34,.8)' : 'rgba(255,240,205,.72)');
      box(ctx, at(now, now.rpm * now.max) - 3, 12, 7, 44, '', 0, '#ffffff');
      ring(ctx, x, y, r - 9, r - 1, -135, s, GOLD);
      tick(ctx, x, y, s, r - 26, r + 3, HOT, 7);
      words(ctx, String(now.mph), x, 138, 96, WHITE, { weight: 700 });
      words(ctx, now.gear, 96, 152, 104, now.late ? HOT : '#ff9a2e', { weight: 700 });
      lever(ctx, 38, 244, 23, now.gear, { gap: 27 });
    },
  };
})();

/** The AE86's "electronic display": green lamps on black, revs in a rising sweep, speed in figures. The gear is ours: the real one does not show it. */
const trueno = (() => {
  const LIT = '#4dffc3', DIM = '#0b2b24', PRINT = '#767b80', RED = '#ff5a2a', EACH = 5; // EACH: lamps for a thousand
  const SWEEP = [[166, 226], [204, 162], [252, 122], [304, 96], [357, 80], [408, 71], [457, 67], [506, 66], [555, 66]]; // where the figures stand
  /** The place on the sweep at a share of the scale, off pixels outside the figures. */
  const on = (share, off) => {
    const v = share * 8, i = Math.min(7, Math.floor(v)), t = v - i, p = [i - 1, i, i + 1, i + 2].map(k => SWEEP[k] || (k < 0 ? [140, 306] : [604, 66]));
    const f = j => p[1][j] + 0.5 * t * (p[2][j] - p[0][j] + t * (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j] + t * (3 * (p[1][j] - p[2][j]) + p[3][j] - p[0][j])));
    const g = j => 0.5 * (p[2][j] - p[0][j] + 2 * t * (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) + 3 * t * t * (3 * (p[1][j] - p[2][j]) + p[3][j] - p[0][j]));
    const l = Math.hypot(g(0), g(1)) || 1;
    return [f(0) + g(1) / l * off, f(1) - g(0) / l * off];
  };
  const lamps = (ctx, now, from, to, colour) => {
    const n = now.max * EACH;
    for (let i = from; i < to; i++) { const a = (i + 0.12) / n, b = (i + 0.88) / n; shape(ctx, [on(a, 15), on(b, 15), on(b, 36), on(a, 36)], colour(i / EACH * 1000 >= now.red - 1)); }
  };
  const bars = (ctx, x, lit) => { for (let i = 0; i < 8; i++) box(ctx, x, 196 - i * 16, 44, 11, '', 0, i < lit ? LIT : DIM); };
  return {
    top: 8,
    back(ctx, now) {
      cover(ctx, '#050607');
      for (const x of [118, 640]) line(ctx, [[x, 14], [x, 274]], '#34383c', 2);
      line(ctx, [[14, 274], [754, 274]], '#34383c', 2);
      for (const v of whole(now.max)) {
        const share = v / now.max, [x, y] = on(share, -16);
        if (v) line(ctx, [[x, y], [x + (400 - x) * 0.14, y + 34]], '#4a4f54', 2);
        words(ctx, String(v), ...on(share, 0), 24, v * 1000 >= now.red ? RED : '#d5dadd');
      }
      words(ctx, 'TACH', 214, 232, 17, PRINT); words(ctx, 'x1000r/min', 226, 252, 15, PRINT);
      bars(ctx, 38, 6); bars(ctx, 676, 4);
      words(ctx, 'F', 98, 90, 18, PRINT); words(ctx, 'E', 98, 202, 18, PRINT); words(ctx, 'H', 738, 90, 18, PRINT); words(ctx, 'C', 738, 202, 18, PRINT);
      pump(ctx, 30, 242, 17, PRINT); words(ctx, 'FUEL', 72, 243, 19, PRINT);
      thermometer(ctx, 662, 240, 17, PRINT); words(ctx, 'TEMP', 708, 243, 19, PRINT);
      box(ctx, 326, 118, 294, 118, PRINT, 2.5, '#020303');
      words(ctx, 'ELECTRONIC DISPLAY', 473, 254, 16, PRINT);
      words(ctx, 'SPEED', 588, 218, 16, PRINT); words(ctx, 'MPH', 588, 140, 19, LIT);
      words(ctx, 'GEAR', 354, 218, 16, PRINT);
    },
    front(ctx, now) {
      lamps(ctx, now, 0, now.max * EACH, red => (red ? '#35130a' : DIM));
      lamps(ctx, now, 0, Math.round(now.rpm * now.max * EACH), red => (red || now.late ? RED : LIT));
      square(ctx, String(now.mph), 556, 172, 78, LIT, { align: 1 });
      square(ctx, now.gear, 354, 168, now.gear.length > 1 ? 28 : 44, now.late ? RED : LIT);
    },
  };
})();

/** By the car's id. top: the highest thousand on its rev counter. back(ctx, now) draws what stays, front(ctx, now) what moves; size: width and height of its picture, if not WIDE and HIGH; now comes from reading(). */
export const FACES = { mustang: darkHorseSC, ford_mustang_dark_horse_2024: darkHorse, ford_mustang_gtd_2025: gtd, ford_mustang_mach1_2021: mach1, ford_shelby_gt500_2020: mach1, ford_gt_2017: gt, ford_bronco_4dr_2022: bronco, f150_raptor_r: raptor, toyota_ae86_trueno: trueno, porsche_911_turbo_s_2021: turboS, bmw_525i_e34_1990: bmw, ford_gt40_1968: gt40, nissan_silvia_s13_1992: silvia, toyota_ae86_trueno_coupe_beams: beams };
export const faceOf = id => (Object.hasOwn(FACES, id) ? FACES[id] : undefined);
