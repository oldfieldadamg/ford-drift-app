// The DRIVER part of the GARAGE: helmet, suit, gloves and boots, each with a design where it has one and three colors. Loaded with the garage (garage.js).
import { COLORS, HELMETS, PARTS, SUITS, VISORS, outfit } from '../driver/look.js';
import { wear } from '../driver/door.js';
import { button, el, swatches } from './dom.js';

const PIECES = { helmet: 'Helmet', suit: 'Suit', gloves: 'Gloves', shoes: 'Boots' };
/** What the three colors of each piece are for. */
const WHERE = { helmet: ['Shell', 'Design', 'Trim'], suit: ['Suit', 'Design', 'Piping'], gloves: ['Gloves', 'Seams and print', 'Stripes'], shoes: ['Boots', 'Stripes', 'Print'] };

const svg = (box, inside, clip) => { const e = el('span.drawing', { 'aria-hidden': 'true' }); e.innerHTML = `<svg viewBox="${box}"><defs><clipPath id="${clip[0]}"><path d="${clip[1]}"/></clipPath></defs>${inside}</svg>`; return e; };
const checks = (x, y, w, h, s, fill) => Array.from({ length: w * h }, (_, i) => [i % w, Math.floor(i / w)]).filter(([a, b]) => (a + b) % 2 === 0).map(([a, b]) => `<path fill="${fill}" d="M${x + a * s} ${y + b * s}h${s}v${s}h-${s}z"/>`).join('');

// From its right side, looking to the right.
const SHELL = 'M10 34Q3 14 22 5 40-1 54 9q7 6 7 14l1 10q0 12-7 15-14 4-31 1-11-2-14-15z';
const SHAPES = {
  plain: () => '', stripes: (b, c) => `<path fill="none" stroke="${c}" stroke-width="9" d="M6 30Q4 12 23 5 42-1 56 11"/><path fill="none" stroke="${b}" stroke-width="5" d="M6 30Q4 12 23 5 42-1 56 11"/>`,
  halo: (b, c) => `<path fill="none" stroke="${c}" stroke-width="10" d="M4 22Q30 10 62 14"/><path fill="none" stroke="${b}" stroke-width="7" d="M4 22Q30 10 62 14"/>`,
  ring: (b, c) => `<path fill="${b}" d="M0 0h64v13Q32 9 0 22z"/><path fill="none" stroke="${c}" stroke-width="2.5" d="M0 24Q32 11 64 15"/>`, split: (b, c) => `<path fill="${b}" d="M0 0h27L20 52H0z"/><path stroke="${c}" stroke-width="2.5" d="M28 0l-7 52"/>`,
  wings: (b, c) => `<path fill="${b}" d="M4 42Q14 22 36 17L12 24Q20 12 42 8L14 12 0 30z"/><path fill="none" stroke="${c}" stroke-width="1.6" d="M6 46Q18 28 38 25"/>`, arrow: (b, c) => `<path fill="${b}" d="M0 14l22 13L0 40z"/><path fill="none" stroke="${c}" stroke-width="1.8" d="M0 9l30 18L0 45"/>`,
  checker: (b, c) => checks(2, 4, 5, 9, 5, b) + `<path stroke="${c}" stroke-width="1.6" d="M30 0v50"/>`, shards: (b, c) => `<path fill="${b}" d="M0 10l24 8-12 6 18 10-30 4z"/><path fill="${c}" d="M14 2l16 8-10 3zM16 40l18-6-8 14z"/>`,
  carbon: (b, c) => `<path fill="#23252a" d="M0 0h64v15Q34 8 4 24z"/><path fill="none" stroke="${b}" stroke-width="2.4" d="M2 26Q32 10 64 16"/><path fill="none" stroke="${c}" stroke-width="1" d="M2 30Q32 14 64 20"/>`,
};
const lid = (id, [a, b, c]) => svg('0 0 64 54', `<path fill="${a}" d="${SHELL}"/><g clip-path="url(#lid-${id})">${SHAPES[id](b, c)}<path fill="#0b0d11" d="M36 19q16-5 26-2l1 14q-14 3-25 1-5-6-2-13z"/><path fill="#5b6b80" opacity=".7" d="M40 21q10-3 20-2l0 3q-10-1-20 2z"/></g><path fill="none" stroke="#dbe7ff" d="${SHELL}"/>`, [`lid-${id}`, SHELL]);

// From the front, arms down.
const COAT = 'M23 4h14l13 5 8 26-7 2-6-16-1 27H16l-1-27-6 16-7-2 8-26z';
const CUTS = {
  plain: () => '', stripes: (b, c) => `<g fill="none" stroke="${c}" stroke-width="8"><path d="M14 6L4 36M46 6l10 30"/></g><g fill="none" stroke="${b}" stroke-width="5"><path d="M14 6L4 36M46 6l10 30"/></g>`,
  yoke: (b, c) => `<path fill="${b}" d="M0 0h60v18Q30 10 0 18z"/><path fill="none" stroke="${c}" stroke-width="2" d="M0 19Q30 11 60 19"/>`, sash: (b, c) => `<path stroke="${c}" stroke-width="14" d="M8 4l40 42"/><path stroke="${b}" stroke-width="10" d="M8 4l40 42"/>`,
  blocks: (b, c) => `<path fill="${b}" d="M0 0h60v24H0z"/><path stroke="${c}" stroke-width="2" d="M0 25h60"/>`, chevron: (b, c) => `<path fill="none" stroke="${c}" stroke-width="10" d="M4 14l26 16 26-16"/><path fill="none" stroke="${b}" stroke-width="7" d="M4 14l26 16 26-16"/>`,
};
const coat = (id, [a, b, c]) => svg('0 0 60 50', `<path fill="${a}" d="${COAT}"/><g clip-path="url(#coat-${id})">${CUTS[id](b, c)}<path fill="#111" d="M14 41h32v3H14z"/></g><path fill="none" stroke="#dbe7ff" d="${COAT}M30 6v35"/>`, [`coat-${id}`, COAT]);

const any = list => list[Math.floor(Math.random() * list.length)];
/** Three colors that go together: a dark or light one, a strong one, and white or black. */
function mixed() {
  const calm = ['#14161b', '#f2f2f0', '#1a2f6b', '#4d545e', '#1a1d24'], strong = COLORS.map(c => c[1]).filter(c => !calm.includes(c) && c !== '#c9ccd1'), first = any(Math.random() < 0.6 ? calm : strong), second = any(strong.filter(c => c !== first));
  return [first, second, first === '#f2f2f0' ? '#14161b' : '#f2f2f0'];
}

/** The page's elements. game, redraw, view: as in garage.js; view.piece: what is looked at, view.shade: which of its three colors. */
export function wardrobe(game, redraw, view) {
  const { save, garage } = game.sim, now = outfit(save.outfit), piece = PARTS.includes(view.piece) ? view.piece : 'helmet', mine = now[piece], shade = view.shade || 0;
  const put = (next, again = true) => { save.outfit = { ...now, ...next }; Object.assign(now, save.outfit); wear(save.outfit); game.changed(); if (again) redraw(); };
  const set = (patch, again) => put({ [piece]: { ...now[piece], ...patch } }, again), tint = (hex, again) => set({ colors: now[piece].colors.map((c, i) => (i === shade ? hex : c)) }, again);
  const pictures = (label, list, value, draw, pick) => el('div.pictures', { role: 'group', 'aria-label': label }, list.map(([id, name]) => el('button', { key: `${piece}-${id}`, 'aria-pressed': id === value, onclick: () => pick(id) }, draw(id, mine.colors), el('span', {}, name))));
  const all = colors => put(Object.fromEntries(PARTS.map(p => [p, { ...now[p], colors: [...colors] }])));
  return [
    el('div.pieces', { role: 'group', 'aria-label': 'Part of the outfit' }, Object.entries(PIECES).map(([id, name]) => el('button', { key: `piece-${id}`, 'aria-pressed': id === piece, onclick: () => { view.piece = id; redraw(); } }, name))),
    piece === 'helmet' && pictures('Design of the helmet', HELMETS, mine.design, lid, design => set({ design })),
    piece === 'suit' && pictures('Design of the suit', SUITS, mine.design, coat, design => set({ design })),
    el('div.shades', { role: 'group', 'aria-label': 'Which color' }, WHERE[piece].map((name, i) => el('button', { key: `shade-${i}`, 'aria-pressed': i === shade, onclick: () => { view.shade = i; redraw(); } }, el('i', { style: `background:${mine.colors[i]}` }), name))),
    el('div.paint', {}, swatches({ list: COLORS, value: mine.colors[shade], key: 'outfit', onpick: hex => tint(hex) }), el('label.own', { title: 'Any color' }, el('input', { type: 'color', value: mine.colors[shade], key: 'outfit-own', 'aria-label': 'Any color', oninput: e => tint(e.target.value, false), onchange: () => redraw() }))),
    piece === 'helmet' && el('div.field', {}, el('div.top', {}, el('b', {}, 'Visor'), el('span.value', {}, VISORS.find(v => v[0] === mine.visor)[1])), swatches({ list: VISORS.map(([id, name, glass, , mirrors]) => [name, mine.visor === id ? glass : `${glass}`, `background-image:linear-gradient(135deg,${mirrors}${id === 'clear' ? 'cc' : id === 'light' ? '77' : id === 'smoke' ? '33' : 'ee'},${glass} 75%)`]), key: 'visor', value: VISORS.find(v => v[0] === mine.visor)[2], onpick: (_, name) => set({ visor: VISORS.find(v => v[1] === name)[0] }) })),
    el('div.buttons', {}, button('THESE COLORS EVERYWHERE', { key: 'outfit-all', onclick: () => all(mine.colors) }), button('LIKE MY CAR', { key: 'outfit-car', title: 'The color of the car, with what goes with it', onclick: () => all(likeCar(garage.paint, garage.look)) }), button('SURPRISE ME', { key: 'outfit-any', onclick: () => put({ ...now, helmet: { ...now.helmet, design: any(HELMETS)[0], colors: mixed() }, ...(c => ({ suit: { design: any(SUITS)[0], colors: c }, gloves: { colors: c }, shoes: { colors: c } }))(mixed()) }) })),
  ];
}

/** The car's paint, its stripes if it has some, and black or white, whichever can be seen on the paint. */
function likeCar(paint, look) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(paint.slice(i, i + 2), 16)), light = 0.3 * r + 0.6 * g + 0.1 * b > 120, other = light ? '#14161b' : '#f2f2f0';
  return look.stripe !== 'none' && look.sCol !== paint ? [paint, look.sCol, other] : [paint, other, light ? '#4d545e' : '#c9ccd1'];
}
