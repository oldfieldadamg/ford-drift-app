// The GARAGE page in four parts: cars, paint with stripes, upgrades and wheels. The rules are in physics/garage.js.
import { STRIPES, WFINS, WSTYLES } from '../physics/car-data.js';
import { MAX_LEVEL, STRIPE_COLS } from '../physics/garage.js';
import { changed, fits, limits, rimName, sizeName, tall } from '../physics/tyre-size.js';
import { button, check, choice, el, parts, search, slider, swatches } from './dom.js';

const FILTERS = [['all', 'All cars'], ['fav', '\u2605 Favourites'], ['recent', 'Last driven'], ['game', 'Cars of the game'], ['own', 'My own cars']];
const price = n => `\u2605 ${n.toLocaleString('en-US')}`;
const PARTS = { cars: 'Cars', paint: 'Paint', upgrades: 'Upgrades', wheels: 'Wheels' };
let te37; // physics/wheel-offset.js, loaded with the first TE37
export const garageView = () => ({ q: '', filter: 'all', part: 'cars' });

/** own: ids of the cars the player made. */
export function listCars({ garage, view, own }) {
  const recent = garage.recent('c'), q = view.q.trim().toLowerCase(), fav = c => garage.isFavourite('c', c.id);
  const fits = { all: () => true, fav, recent: c => recent.includes(c.id), game: c => !own.includes(c.id), own: c => own.includes(c.id) }[view.filter] || (() => true);
  const list = garage.cars().filter(c => fits(c) && (!q || `${c.name} ${c.author}`.toLowerCase().includes(q)));
  return list.sort((a, b) => (view.filter === 'recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) : fav(b) - fav(a)));
}

export function garagePage(game, redraw, view) {
  const { garage } = game.sim, { look } = garage, now = garage.car.id;
  const wear = (patch, again) => { garage.setLook(patch); game.dressed(); if (again) redraw(); };
  const colour = (label, value, oninput, key) => el('label.own', { title: label }, el('input', { type: 'color', value, key, 'aria-label': label, oninput: e => oninput(e.target.value), onchange: () => redraw() }));

  const list = el('div.cars', { role: 'group', 'aria-label': 'Cars' }), none = el('p.note', {});
  const fill = () => {
    const cars = listCars({ garage, view, own: game.own });
    none.textContent = cars.length ? '' : 'No car fits. Clear the search or pick \u201cAll cars\u201d.';
    list.replaceChildren(...cars.map(c => {
      const fav = garage.isFavourite('c', c.id);
      return el('div.car', {}, el('button.pick', { key: `car-${c.id}`, 'aria-pressed': c.id === now, title: c.author && `Model by ${c.author}`, onclick: () => game.pickCar(c.id) }, el('b', {}, c.name), el('small', {}, c.line)),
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
    el('div.rows', {},
      choice({ label: 'Racing stripes', key: 'stripe', options: STRIPES, value: look.stripe, onchange: stripe => wear({ stripe }, true) }),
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
    const { now: sizes, stock } = garage.wheelSizes(), axle = view.axle === 'back' ? 'back' : 'front', other = axle === 'front' ? 'back' : 'front', at = sizes[axle];
    const written = size => `${sizeName(size)} on ${rimName(size)}, ${(tall(size) / 25.4).toFixed(1)} in tall`, put = fit => { garage.setWheelSizes(fit); game.dressed(); };
    const number = (i, label, key, help, show) => { const [min, max, step] = limits(at, i); return slider({ label, key, help, value: at[i], min, max, step, show, oninput: v => put({ ...sizes, [axle]: changed(at, i, v) }), onchange: redraw }); };
    const [least, most] = fits(at), wide = at[3], verdict = wide < least ? `Too narrow for this tyre: its sidewalls bulge out over the rim.` : wide > most ? `Too wide for this tyre: its sidewalls are stretched outwards to reach the rim.` : 'The rim fits the tyre.';
    const offset = () => { // of a TE37, whose shape follows it
      if (look.wStyle !== 'te37') return null;
      if (!te37) { import('../physics/wheel-offset.js').then(m => { te37 = m; redraw(); }, () => {}); return null; }
      const on = a => te37.mounting(now, a, sizes[a], look.et), { et, own } = on(axle), [min, max] = te37.offsets(at[2], at[3]), kind = v => { const { face, rim } = te37.shapeOf(at[2], at[3], v); return face ? `face ${face} of 5` : `deep rim ${rim}`; };
      return slider({ label: 'Offset', key: 'wheelOffset', value: et, min, max, step: 1, show: v => `ET${v} (${kind(v)})`, oninput: v => wear({ et: { front: on('front').et, back: on('back').et, [axle]: v } }), onchange: redraw,
        help: `How far the wheel is bolted on outside its middle, in mm. Lower moves it out, by 1 mm each; this car's own is ET${own}. Low offsets make the spokes more concave, very low ones give the deep rim of the TE37V.` });
    };
    return [
      el('p.note', {}, `Front ${written(sizes.front)}. Rear ${written(sizes.back)}. The size changes the look and the height of the body, not the driving.`),
      el('div.rows', {},
        choice({ label: 'Style', key: 'wStyle', options: WSTYLES, value: look.wStyle, onchange: wStyle => wear({ wStyle }, true) }),
        look.wStyle !== 'stock' && el('div.field', {}, el('div.top', {}, el('b', {}, 'Finish')), swatches({ list: Object.values(WFINS).map(([name, hex]) => [name, hex || garage.paint, hex ? '' : 'background-image:linear-gradient(135deg,transparent 45%,#fff 46%,#fff 54%,transparent 55%)']), value: WFINS[look.wFin][1], key: 'finish', onpick: (hex, name) => wear({ wFin: Object.keys(WFINS).find(k => WFINS[k][0] === name) }, true) })),
        choice({ label: 'Change the size of', key: 'axle', options: { front: 'Front wheels', back: 'Rear wheels' }, value: axle, onchange: v => { view.axle = v; redraw(); } }),
        number(0, 'Section width', 'tyreWidth', 'How wide the tyre is.', v => `${v} mm`),
        number(1, 'Sidewall ratio', 'tyreRatio', 'Height of the sidewall, as a share of the section width.', v => `${v}% (${Math.round(at[0] * v / 100)} mm)`),
        number(2, 'Rim diameter', 'rimSize', 'The tyre keeps its sidewall, so a larger rim makes the whole wheel taller.', v => `${v} in`),
        number(3, 'Rim width', 'rimWidth', `A ${sizeName(at)} is made for rims ${least} to ${most} in wide. ${verdict}`, v => `${v} in`),
        offset(),
        el('div.buttons', {}, button(axle === 'front' ? 'SAME SIZE ON THE REAR' : 'SAME SIZE ON THE FRONT', { key: 'same-size', disabled: String(at) === String(sizes[other]), onclick: () => { put({ ...sizes, [other]: at }); redraw(); } }),
          button('STOCK SIZE', { key: 'stock-size', title: `Front ${written(stock.front)}. Rear ${written(stock.back)}.`, onclick: () => { put(null); redraw(); } }))),
    ];
  };
  const chosen = { cars, paint, upgrades, wheels }[view.part] || cars;
  return [parts('Garage', PARTS, view.part, id => { view.part = id; redraw(true); }), ...chosen().filter(Boolean)];
}
