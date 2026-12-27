// The GARAGE page in four parts: cars, paint with stripes, upgrades and wheels. The rules are in physics/garage.js.
// On a phone it is only a strip of pictures along the bottom edge, so that the car fills the screen (.strip in garage.css, STRIP in menu.js).
import cards from '../../data/car-cards.webp';
import { CARS } from '../core/choose.js';
import { REAL_WHEELS, STRIPES, WFINS, WSTYLES } from '../physics/car-data.js';
import { MAX_LEVEL, STRIPE_COLS } from '../physics/garage.js';
import { changed, fits, limits, onRim, rimName, sizeName, tall } from '../physics/tyre-size.js';
import { boltsOf, choices, dressed, listed } from '../physics/wheel-catalog.js';
import { mounting, offsets, shapeOf } from '../physics/wheel-offset.js';
import { button, check, choice, el, parts, search, slider, swatches } from './dom.js';
import { listCars } from './garage-door.js';
import './garage.css';

const FILTERS = [['all', 'All cars'], ['fav', '\u2605 Favourites'], ['recent', 'Last driven'], ['game', 'Cars of the game'], ['own', 'My own cars']];
const price = n => `\u2605 ${n.toLocaleString('en-US')}`;
const PARTS = { cars: 'Cars', paint: 'Paint', upgrades: 'Upgrades', wheels: 'Wheels' };
const MADE_BY = { te37: 'RAYS', te37v: 'RAYS', te37g: 'RAYS', watanabe: 'RS Watanabe', rpf1: 'Enkei', bbsrs: 'BBS', meister: 'Work' };

const drawing = (box, inside) => { const e = el('span.drawing', { 'aria-hidden': 'true' }); e.innerHTML = `<svg viewBox="${box}">${inside}</svg>`; return e; };
/** A small picture of a car of the game, or the outline of a car in the paint of one the player made. */
function portrait(id, paint) {
  const at = Object.keys(CARS).indexOf(id);
  if (at >= 0) return el('span.portrait', { 'aria-hidden': 'true', style: `background:url("${cards}") 0 ${at / (Object.keys(CARS).length - 1) * 100}%/100% auto` });
  return drawing('0 0 90 40', `<path fill="${/^#[0-9a-f]{6}$/i.test(paint) ? paint : '#8fbcff'}" stroke="#dbe7ff" d="M4 29q-1-9 9-11l13-2q11-9 25-9 13 0 22 10 11 1 13 7v6l-3 1H7z"/><g fill="#10141c" stroke="#dbe7ff" stroke-width="2"><circle cx="21" cy="30" r="6.5"/><circle cx="70" cy="30" r="6.5"/></g>`);
}
/** Stripes, seen from above. */
const ACROSS = { none: '', lemans: 'M2 14h84M2 20h84', centre: 'M2 17h84', offset: 'M2 11h84', side: 'M10 4h64M10 30h64', full: 'M2 14h84M2 20h84M10 4h64M10 30h64', bee: 'M72 3v28' };
const striped = (id, paint, colour) => drawing('0 0 88 34', `<rect x="2" y="2" width="84" height="30" rx="9" fill="${paint}" stroke="#dbe7ff"/><path d="${ACROSS[id] || ''}" stroke="${colour}" stroke-width="${id === 'centre' ? 6 : 3}"/><path d="M56 6q8 11 0 22M24 7q-5 10 0 20" fill="none" stroke="#10141c" stroke-width="5"/>`);
/** Wheels, from the side. */
const spokes = (n, wide, from = 3, to = 13.5) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2, [x, y] = [Math.cos(a), Math.sin(a)]; return `<path stroke-width="${wide}" d="M${(18 + x * from).toFixed(1)} ${(18 + y * from).toFixed(1)}L${(18 + x * to).toFixed(1)} ${(18 + y * to).toFixed(1)}"/>`; }).join('');
/** Spokes that fork towards the rim. open: angle to each side. */
const twins = (n, open, wide) => Array.from({ length: n }, (_, i) => [-open, open].map(o => { const a = i / n * Math.PI * 2 - Math.PI / 2, p = (r, t) => `${(18 + r * Math.cos(t)).toFixed(1)} ${(18 + r * Math.sin(t)).toFixed(1)}`; return `<path stroke-width="${wide}" d="M${p(5, a)}L${p(13.5, a + o)}"/>`; }).join('')).join('');
const RIMS = { five: () => spokes(5, 4), ten: () => spokes(10, 2), mesh: () => spokes(16, 1.2) + '<circle cx="18" cy="18" r="8.5"/>', dish: () => spokes(5, 3, 2, 8) + '<circle cx="18" cy="18" r="8.5"/>', fan: () => '<circle cx="18" cy="18" r="8" stroke-width="7"/>' + spokes(18, 1, 11, 13.5),
  te37: () => spokes(6, 5) + '<circle cx="18" cy="18" r="5" fill="#10141c" stroke-width="2"/>', te37v: () => spokes(6, 4, 3, 9.5) + '<circle cx="18" cy="18" r="4.5" fill="#10141c" stroke-width="2"/><circle cx="18" cy="18" r="10.5"/>',
  te37g: () => spokes(6, 5) + '<circle cx="18" cy="18" r="5" fill="#10141c" stroke-width="2"/><path stroke="#4a6cff" stroke-width="5" d="M23.5 18h5"/>', watanabe: () => spokes(8, 2.6) + '<circle cx="18" cy="18" r="5" stroke-width="3"/>',
  rpf1: () => twins(6, 0.2, 1.8) + '<circle cx="18" cy="18" r="4.5" stroke-width="3"/>', bbsrs: () => twins(14, 0.32, 1) + '<circle cx="18" cy="18" r="6" fill="#10141c" stroke-width="3"/>', meister: () => spokes(5, 4.5, 3, 10.5) + '<circle cx="18" cy="18" r="4" fill="#10141c" stroke-width="2"/><circle cx="18" cy="18" r="11.8" stroke-width="2.4" stroke-dasharray="1.2 1.9"/>',
  steel: () => '<circle cx="18" cy="18" r="9.5" stroke-width="4" stroke-dasharray="4.5 3"/><circle cx="18" cy="18" r="4" stroke-width="3"/>', bead: () => spokes(6, 3.5, 3, 11) + '<circle cx="18" cy="18" r="13" stroke-width="3" stroke-dasharray="2 2.1"/>', stock: () => '<circle cx="18" cy="18" r="3" fill="currentColor"/>' };
const rim = id => drawing('0 0 36 36', `<g fill="none" stroke="currentColor"><circle cx="18" cy="18" r="16" stroke="#8a93a5" stroke-width="3"/><circle cx="18" cy="18" r="13.7"/>${RIMS[id]?.() || ''}</g>`);
/** A choice as a row of pictures. options: { id: name }. */
const pictures = (label, key, options, value, draw, pick) => el('div.pictures', { role: 'group', 'aria-label': label }, Object.entries(options).map(([id, name]) => el('button', { key: `${key}-${id}`, 'aria-pressed': id === value, onclick: () => pick(id) }, draw(id), el('span', {}, name))));

export function garagePage(game, redraw, view) {
  const { garage, save } = game.sim, { look } = garage, now = garage.car.id;
  const wear = (patch, again) => { garage.setLook(patch); game.dressed(); if (again) redraw(); };
  const colour = (label, value, oninput, key) => el('label.own', { title: label }, el('input', { type: 'color', value, key, 'aria-label': label, oninput: e => oninput(e.target.value), onchange: () => redraw() }));

  const list = el('div.cars', { role: 'group', 'aria-label': 'Cars' }), none = el('p.note', {});
  const fill = () => {
    const cars = listCars({ garage, view, own: game.own });
    none.textContent = cars.length ? '' : 'No car fits. Clear the search or pick \u201cAll cars\u201d.';
    list.replaceChildren(...cars.map(c => {
      const fav = garage.isFavourite('c', c.id);
      return el('div.car', {}, el('button.pick', { key: `car-${c.id}`, 'aria-pressed': c.id === now, title: c.author && `Model by ${c.author}`, onclick: () => game.pickCar(c.id) }, portrait(c.id, c.id === now ? garage.paint : save.colorBy?.[c.id]), el('b', {}, c.name), el('small', {}, c.line)),
        el('button.star', { key: `favcar-${c.id}`, 'aria-label': `Favourite: ${c.name}`, 'aria-pressed': fav, onclick: () => { garage.toggleFavourite('c', c.id); redraw(); } }, fav ? '\u2605' : '\u2606'));
    }));
  };
  fill();

  const buy = (label, cost, key, action, about) => button(cost == null ? label : `BUY ${price(cost)}`, { key, disabled: cost == null || garage.credits < cost, 'aria-label': cost == null ? `${about}: ${label}` : `Buy ${about} for ${cost} credits`, onclick: () => { if (action()) game.dressed(); redraw(); } });
  const size = (label, key, value, min, max, step, show, patch) => slider({ label, key, value, min, max, step, show, oninput: v => wear(patch(v)), onchange: redraw });

  const cars = () => [
    el('div.tools', {}, search('Search cars', 'car-q', view.q, v => { view.q = v; fill(); }),
      el('select', { key: 'car-filter', 'aria-label': 'Show', onchange: e => { view.filter = e.target.value; fill(); } }, FILTERS.map(([v, t]) => el('option', { value: v, selected: v === view.filter }, t)))),
    list, none, game.broken.length > 0 && el('p.warn', {}, `Could not be read from v4.8: ${game.broken.join(', ')}.`),
    el('div.box', {}, el('p', {}, garage.car.desc), garage.figures().map(([text, share]) => el('div.figure', {}, el('span', {}, text), el('i', {}, el('b', { style: `width:${Math.round(share * 100)}%` })))), el('div.buttons', {}, button('\u25b6 HEAR THE ENGINE', { key: 'engine', onclick: () => game.sounds.preview() }), game.own.includes(now) && button('CHANGE IT IN THE WORKSHOP', { key: 'craft', onclick: () => { game.show('workshop'); game.workshop.edit(now); } }), button('CAR WORKSHOP', { key: 'workshop', title: 'Make cars from 3D models, import and share them', onclick: () => game.show('workshop') }))),
  ];
  const paint = () => [
    el('h2', {}, 'Paint'),
    el('div.paint', {}, swatches({ list: garage.paints(), value: garage.paint, key: 'paint', onpick: hex => { garage.setPaint(hex); game.dressed(); redraw(); } }), colour('Any colour', garage.paint, hex => { garage.setPaint(hex); game.dressed(); }, 'paint-own')),
    el('h2', {}, 'Stripes'),
    pictures('Racing stripes', 'stripe', STRIPES, look.stripe, id => striped(id, garage.paint, look.sCol), stripe => wear({ stripe }, true)),
    el('div.rows', {},
      look.stripe !== 'none' && el('div.field', {}, el('div.top', {}, el('b', {}, 'Stripe colour')), el('div.paint', {}, swatches({ list: STRIPE_COLS, value: look.sCol, key: 'stripe', onpick: sCol => wear({ sCol }, true) }), colour('Any stripe colour', look.sCol, sCol => wear({ sCol }), 'stripe-own'))),
      look.stripe !== 'none' && size('Stripe width', 'sW', look.sW, 0.5, 1.8, 0.05, v => `${Math.round(v * 100)}%`, sW => ({ sW })),
      look.stripe !== 'none' && check({ label: 'Pinstripe', key: 'pin', value: look.pin, onchange: pin => wear({ pin }, true) })),
  ];
  const upgrades = () => [
    el('p.note', {}, 'Earn credits by driving. Upgrades count for every car. TAKE OFF drives without one; it stays yours.'),
    el('div.rows.wide', {}, garage.upgrades().map(u => el(u.level && !u.on ? 'div.field.up.off' : 'div.field.up', {}, el('div', {}, el('b', {}, u.name), ` ${u.level}/${MAX_LEVEL}${u.level && !u.on ? ' \u00b7 taken off' : ''}`, el('div.pips', { 'aria-hidden': 'true' }, Array.from({ length: MAX_LEVEL }, (_, i) => el(i < u.level ? 'i.on' : 'i'))), el('p', {}, u.desc), u.level > 0 && u.on && u.idle && el('p.warn', {}, u.idle)), el('div.acts', {}, buy('MAXED', u.cost, `up-${u.k}`, () => garage.buy(u.k), u.name),
        u.level > 0 && button(u.on ? 'TAKE OFF' : 'FIT', { key: `fit-${u.k}`, 'aria-label': `${u.on ? 'Take off' : 'Fit'} ${u.name}`, onclick: () => { garage.fit(u.k, !u.on); game.dressed(); redraw(); } }))))),
  ];
  const wheels = () => {
    const { now: sizes, stock } = garage.wheelSizes(), axle = view.axle === 'back' ? 'back' : 'front', other = axle === 'front' ? 'back' : 'front', at = sizes[axle], style = look.wStyle, made = REAL_WHEELS.includes(style);
    const on = a => mounting(now, a, sizes[a], look.et, style), offset = made ? { front: on('front').et, back: on('back').et } : {};
    const written = (size, et) => `${sizeName(size)} on ${rimName(size, et)}, ${(tall(size) / 25.4).toFixed(1)} in tall`, put = (fit, more) => { garage.setWheelSizes(fit, more); game.dressed(); };
    const number = (i, label, key, help, show) => { const [min, max, step] = limits(at, i); return slider({ label, key, help, value: at[i], min, max, step, show, oninput: v => put({ ...sizes, [axle]: changed(at, i, v) }), onchange: redraw }); };
    const [least, most] = fits(at), wide = at[3], verdict = wide < least ? `Too narrow for this tyre: its sidewalls bulge out over the rim.` : wide > most ? `Too wide for this tyre: its sidewalls are stretched outwards to reach the rim.` : 'The rim fits the tyre.';
    const pick = wStyle => { // a real wheel comes in the size its maker has that is nearest to the car's
      const fit = dressed(wStyle, now, sizes);
      if (fit) put(fit.fit, { wStyle, et: fit.et }); else if (made && wStyle === 'stock') put(null, { wStyle }); else wear({ wStyle });
      redraw();
    };
    const real = () => { // the sizes its maker sells
      const { fit, other: rest } = choices(style, now), has = listed(style, at, offset[axle]), name = s => rimName([0, 0, s.d, s.j], s.et), same = s => has && s.d === has.d && s.j === has.j && s.et === has.et;
      const option = s => el('option', { value: `${s.d} ${s.j} ${s.et}`, selected: same(s) }, name(s)), group = (label, list) => list.length > 0 && el('optgroup', { label }, list.map(option));
      const list = el('select', { key: 'realSize', 'aria-label': `Sizes from ${MADE_BY[style]}`, onchange: () => { if (!list.value) return; const [d, j, et] = list.value.split(' ').map(Number); put({ ...sizes, [axle]: onRim(at, d, j) }, { et: { ...offset, [axle]: et } }); redraw(); } },
        !has && el('option', { value: '', selected: true }, `${rimName(at, offset[axle])} (your own)`), group(`Drilled ${boltsOf(now)}, like this car`, fit), group(`Other bolt patterns, drilled ${boltsOf(now)} for you`, rest));
      return el('div.field', {}, el('div.top', {}, el('b', {}, `Sizes ${MADE_BY[style]} makes`)), list, el('p', {}, has ? 'Rim diameter x width, and offset in mm. The tyre is changed to fit.' : `${MADE_BY[style]} does not list this one. It is built the same way.`));
    };
    const outwards = () => { // the shape of a TE37 follows its offset
      const { et, own } = on(axle), [min, max] = offsets(at[2], at[3], style), signed = v => (v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : '\u00b10');
      const kind = v => { if (!style.startsWith('te37') || style === 'te37g') return ''; const { face, rim, floor } = shapeOf(at[2], at[3], v, style); return face ? ` (face ${face} of 5)` : rim ? ` (deep rim ${rim})` : ` (hub ${Math.round(floor)} mm deep)`; };
      return slider({ label: 'Offset', key: 'wheelOffset', value: et, min, max, step: 1, show: v => `${signed(v)} mm${kind(v)}`, oninput: v => wear({ et: { ...offset, [axle]: v } }), onchange: redraw,
        help: `How far the wheel is bolted on outside its middle. Lower moves it out, by 1 mm each; this car's own is ${signed(own)}. ${style === 'te37' ? (at[2] < 16 ? 'The lower, the more concave the spokes.' : 'Low offsets make the spokes more concave, very low ones give the deep rim of the TE37V.') : 'The lower, the deeper the spokes lie in the rim.'}` });
    };
    return [
      pictures('Style of the wheels', 'wStyle', { ...WSTYLES, stock: 'Stock' }, style, rim, pick),
      el('p.note', {}, `Front ${written(sizes.front, offset.front)}. Rear ${written(sizes.back, offset.back)}. The size changes the look and the height of the body, not the driving.`),
      el('div.rows', {},
        style !== 'stock' && el('div.field', {}, el('div.top', {}, el('b', {}, 'Finish')), swatches({ list: Object.values(WFINS).map(([name, hex]) => [name, hex || garage.paint, hex ? '' : 'background-image:linear-gradient(135deg,transparent 45%,#fff 46%,#fff 54%,transparent 55%)']), value: WFINS[look.wFin][1], key: 'finish', onpick: (hex, name) => wear({ wFin: Object.keys(WFINS).find(k => WFINS[k][0] === name) }, true) })),
        choice({ label: 'Change the size of', key: 'axle', options: { front: 'Front wheels', back: 'Rear wheels' }, value: axle, onchange: v => { view.axle = v; redraw(); } }),
        made && real(),
        number(0, 'Section width', 'tyreWidth', 'How wide the tyre is.', v => `${v} mm`),
        number(1, 'Sidewall ratio', 'tyreRatio', 'Height of the sidewall, as a share of the section width.', v => `${v}% (${Math.round(at[0] * v / 100)} mm)`),
        number(2, 'Rim diameter', 'rimSize', 'The tyre keeps its sidewall, so a larger rim makes the whole wheel taller.', v => `${v} in`),
        number(3, 'Rim width', 'rimWidth', `A ${sizeName(at)} is made for rims ${least} to ${most} in wide. ${verdict}`, v => `${v} in`),
        made && outwards(),
        el('div.buttons', {}, button(axle === 'front' ? 'SAME SIZE ON THE REAR' : 'SAME SIZE ON THE FRONT', { key: 'same-size', disabled: String(at) === String(sizes[other]) && offset.front === offset.back, onclick: () => { put({ ...sizes, [other]: at }, made && { et: { ...offset, [other]: offset[axle] } }); redraw(); } }),
          button('STOCK SIZE', { key: 'stock-size', title: `Front ${written(stock.front)}. Rear ${written(stock.back)}.`, onclick: () => { put(null); redraw(); } }))),
    ];
  };
  const chosen = { cars, paint, upgrades, wheels }[view.part] || cars;
  return [parts('Garage', PARTS, view.part, id => { view.part = id; redraw(true); }), el('div.lane', {}, chosen())];
}
