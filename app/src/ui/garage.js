// The GARAGE page in four parts: cars, paint with stripes, wheels, and the driver's outfit (wardrobe.js). Parts that change how a car drives are in shop.js. The rules are in physics/garage.js.
// On a phone it is only a strip of pictures along the bottom edge, so that the car fills the screen (.strip in garage.css, STRIP in menu.js).
import { sideOf, typeOf } from '../core/sides.js';
import { LIVERIES, REAL_WHEELS, STRIPES, WFINS, WSTYLES } from '../physics/car-data.js';
import { STRIPE_COLS } from '../physics/garage.js';
import { changed, fits, limits, rimName, sizeName, tall } from '../physics/tyre-size.js';
import { boltsOf, choices, dressed, dressedAt, offered, tireFor } from '../physics/wheel-catalog.js';
import { LIPS, finishFor, lipsOf, wornAt } from '../physics/wheel-look.js';
import { mounting, offsetsOn, shapeOf } from '../physics/wheel-offset.js';
import { button, check, choice, el, parts, search, slider, swatches } from './dom.js';
import { listCars } from './garage-door.js';
import { portrait } from './portrait.js';
import { wardrobe } from './wardrobe.js';
import './garage.css';

const FILTERS = [['all', 'All cars'], ['fav', '\u2605 Favourites'], ['recent', 'Last driven'], ['game', 'Cars of the game'], ['own', 'My own cars']];
const PARTS = { cars: 'Cars', paint: 'Paint', wheels: 'Wheels', driver: 'Driver' };
const MADE_BY = { te37: 'RAYS', te37v: 'RAYS', te37g: 'RAYS', watanabe: 'RS Watanabe', rpf1: 'Enkei', bbsrs: 'BBS', meister: 'Work', equip01: 'Work', equip03: 'Work', equip40: 'Work', xr4: 'SSR' };

const drawing = (box, inside) => { const e = el('span.drawing', { 'aria-hidden': 'true' }); e.innerHTML = `<svg viewBox="${box}">${inside}</svg>`; return e; };
/** A small picture of a car of the game, or the outline of a car in the paint of one the player made. */
function picture(id, paint) {
  return portrait(id) || drawing('0 0 90 40', `<path fill="${/^#[0-9a-f]{6}$/i.test(paint) ? paint : '#8fbcff'}" stroke="#dbe7ff" d="M4 29q-1-9 9-11l13-2q11-9 25-9 13 0 22 10 11 1 13 7v6l-3 1H7z"/><g fill="#10141c" stroke="#dbe7ff" stroke-width="2"><circle cx="21" cy="30" r="6.5"/><circle cx="70" cy="30" r="6.5"/></g>`);
}
/** Stripes, seen from above. */
const ACROSS = { none: '', lemans: 'M2 14h84M2 20h84', centre: 'M2 17h84', offset: 'M2 11h84', side: 'M10 4h64M10 30h64', full: 'M2 14h84M2 20h84M10 4h64M10 30h64', bee: 'M72 3v28' };
const striped = (id, paint, colour) => drawing('0 0 88 34', `<rect x="2" y="2" width="84" height="30" rx="9" fill="${paint}" stroke="#dbe7ff"/><path d="${ACROSS[id] || ''}" stroke="${colour}" stroke-width="${id === 'centre' ? 6 : 3}"/><path d="M56 6q8 11 0 22M24 7q-5 10 0 20" fill="none" stroke="#10141c" stroke-width="5"/>`);
/** Liveries: the sun, and what charges in front of it. */
const COAT = { original: '', redcow: '<g fill="#f4f4f4"><circle cx="30" cy="15" r="3.4"/><circle cx="42" cy="21" r="3"/></g><path fill="#f4a9a4" d="M29 24h9v5h-9z"/>' };
const liveried = id => drawing('0 0 88 34', `<rect x="2" y="2" width="84" height="30" rx="9" fill="#0b1238" stroke="#dbe7ff"/><circle cx="58" cy="17" r="11" fill="#e5a800"/><path fill="#e61a22" stroke="#f4f4f4" d="M12 27l10-8q-1-9 9-9 12 1 20-2 8 1 10 9l4 5-6 3-6-4-3 5-8-1-2-2-10 1-9 5-7 1z"/>${COAT[id] || ''}`);
/** Wheels, from the side. */
const spokes = (n, wide, from = 3, to = 13.5) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2, [x, y] = [Math.cos(a), Math.sin(a)]; return `<path stroke-width="${wide}" d="M${(18 + x * from).toFixed(1)} ${(18 + y * from).toFixed(1)}L${(18 + x * to).toFixed(1)} ${(18 + y * to).toFixed(1)}"/>`; }).join('');
/** Spokes that fork towards the rim. open: angle to each side. */
const twins = (n, open, wide) => Array.from({ length: n }, (_, i) => [-open, open].map(o => { const a = i / n * Math.PI * 2 - Math.PI / 2, p = (r, t) => `${(18 + r * Math.cos(t)).toFixed(1)} ${(18 + r * Math.sin(t)).toFixed(1)}`; return `<path stroke-width="${wide}" d="M${p(5, a)}L${p(13.5, a + o)}"/>`; }).join('')).join('');
const RIMS = { five: () => spokes(5, 4), ten: () => spokes(10, 2), mesh: () => spokes(16, 1.2) + '<circle cx="18" cy="18" r="8.5"/>', dish: () => spokes(5, 3, 2, 8) + '<circle cx="18" cy="18" r="8.5"/>', fan: () => '<circle cx="18" cy="18" r="8" stroke-width="7"/>' + spokes(18, 1, 11, 13.5),
  te37: () => spokes(6, 5) + '<circle cx="18" cy="18" r="5" fill="#10141c" stroke-width="2"/>', te37v: () => spokes(6, 4, 3, 9.5) + '<circle cx="18" cy="18" r="4.5" fill="#10141c" stroke-width="2"/><circle cx="18" cy="18" r="10.5"/>',
  te37g: () => spokes(6, 5) + '<circle cx="18" cy="18" r="5" fill="#10141c" stroke-width="2"/><path stroke="#4a6cff" stroke-width="5" d="M23.5 18h5"/>', watanabe: () => spokes(8, 2.6) + '<circle cx="18" cy="18" r="5" stroke-width="3"/>',
  rpf1: () => twins(6, 0.2, 1.8) + '<circle cx="18" cy="18" r="4.5" stroke-width="3"/>', bbsrs: () => twins(14, 0.32, 1) + '<circle cx="18" cy="18" r="6" fill="#10141c" stroke-width="3"/>', meister: () => spokes(5, 4.5, 3, 10.5) + '<circle cx="18" cy="18" r="4" fill="#10141c" stroke-width="2"/><circle cx="18" cy="18" r="11.8" stroke-width="2.4" stroke-dasharray="1.2 1.9"/>',
  equip01: () => '<path fill="currentColor" stroke-width="0.5" d="M18 5l2.6 10.4L31 18l-10.4 2.6L18 31l-2.6-10.4L5 18l10.4-2.6z"/><circle cx="18" cy="18" r="3" fill="#10141c"/>', equip03: () => twins(8, 0.09, 1.1) + twins(8, -0.55, 0.8) + '<circle cx="18" cy="18" r="4" fill="#10141c" stroke-width="1.5"/>',
  equip40: () => spokes(4, 7, 3, 10.5) + '<circle cx="18" cy="18" r="11" stroke-width="2"/><circle cx="18" cy="18" r="3.5" fill="#10141c" stroke-width="1.5"/>', xr4: () => spokes(6, 4, 3, 9) + '<circle cx="18" cy="18" r="9.6" stroke-width="2"/><circle cx="18" cy="18" r="3.6" fill="#10141c" stroke-width="1.5"/>',
  steel: () => '<circle cx="18" cy="18" r="9.5" stroke-width="4" stroke-dasharray="4.5 3"/><circle cx="18" cy="18" r="4" stroke-width="3"/>', bead: () => spokes(6, 3.5, 3, 11) + '<circle cx="18" cy="18" r="13" stroke-width="3" stroke-dasharray="2 2.1"/>', stock: () => '<circle cx="18" cy="18" r="3" fill="currentColor"/>' };
const rim = id => drawing('0 0 36 36', `<g fill="none" stroke="currentColor"><circle cx="18" cy="18" r="16" stroke="#8a93a5" stroke-width="3"/><circle cx="18" cy="18" r="13.7"/>${RIMS[id]?.() || ''}</g>`);
/** A choice as a row of pictures. options: { id: name }. */
const pictures = (label, key, options, value, draw, pick) => el('div.pictures', { role: 'group', 'aria-label': label }, Object.entries(options).map(([id, name]) => el('button', { key: `${key}-${id}`, 'aria-pressed': id === value, onclick: () => pick(id) }, draw(id), el('span', {}, name))));

export function garagePage(game, redraw, view) {
  const { garage, save } = game.sim, { look } = garage, now = garage.car.id, side = sideOf(game.choice.track, game.sim.tracks.good);
  const wear = (patch, again) => { garage.setLook(patch); game.dressed(); if (again) redraw(); };
  const colour = (label, value, oninput, key) => el('label.own', { title: label }, el('input', { type: 'color', value, key, 'aria-label': label, oninput: e => oninput(e.target.value), onchange: () => redraw() }));

  const list = el('div.cars', { role: 'group', 'aria-label': 'Cars' }), none = el('p.note', {});
  const fill = () => {
    const cars = listCars({ garage, view, own: game.own, side });
    game.ahead(cars.slice(cars.findIndex(c => c.id === now) + 1).slice(0, 2).map(c => c.id)); // most players look at one after the other
    none.textContent = cars.length ? '' : 'No car fits. Clear the search or pick \u201cAll cars\u201d.';
    list.replaceChildren(...cars.map(c => {
      const fav = garage.isFavourite('c', c.id);
      return el('div.car', {}, el('button.pick', { key: `car-${c.id}`, 'aria-pressed': c.id === now, title: c.author && `Model by ${c.author}`, onclick: () => game.pickCar(c.id) }, picture(c.id, c.id === now ? garage.paint : save.colorBy?.[c.id]), el('b', {}, c.name), el('small', {}, c.line)),
        el('button.star', { key: `favcar-${c.id}`, 'aria-label': `Favourite: ${c.name}`, 'aria-pressed': fav, onclick: () => { garage.toggleFavourite('c', c.id); redraw(); } }, fav ? '\u2605' : '\u2606'));
    }));
  };
  fill();

  const size = (label, key, value, min, max, step, show, patch) => slider({ label, key, value, min, max, step, show, oninput: v => wear(patch(v)), onchange: redraw });

  const cars = () => [
    el('div.tools', {}, search('Search cars', 'car-q', view.q, v => { view.q = v; fill(); }),
      el('select', { key: 'car-filter', 'aria-label': 'Show', onchange: e => { view.filter = e.target.value; fill(); } }, FILTERS.map(([v, t]) => el('option', { value: v, selected: v === view.filter }, t)))),
    list, none, el('p.note.other', {}, side === 'off' ? 'Road cars are in the on-road half of the game.' : `Trucks and SUVs are in the off-road half of the game.${typeOf(game.choice, game.sim.tracks.good) === 'drift' ? ' The F1 car does not drift: with it, Drift becomes Time trial.' : ''}`), game.broken.length > 0 && el('p.warn', {}, `Could not be read from v4.8: ${game.broken.join(', ')}.`),
    el('div.box', {}, el('p', {}, garage.car.desc), garage.figures().map(([text, share]) => el('div.figure', {}, el('span', {}, text), el('i', {}, el('b', { style: `width:${Math.round(share * 100)}%` })))), el('div.buttons', {}, button('\u25b6 HEAR THE ENGINE', { key: 'engine', onclick: () => game.sounds.preview() }), game.own.includes(now) && button('CHANGE IT IN THE WORKSHOP', { key: 'craft', onclick: () => { game.show('workshop'); game.workshop.edit(now); } }), button('CAR WORKSHOP', { key: 'workshop', title: 'Make cars from 3D models, import and share them', onclick: () => game.show('workshop') }))),
  ];
  const paint = () => [
    ...(LIVERIES[now] ? [el('h2', {}, 'Livery'), pictures('Livery', 'livery', LIVERIES[now], look.livery || 'original', liveried, livery => wear({ livery }, true))] : []),
    el('h2', {}, 'Paint'),
    el('div.paint', {}, swatches({ list: garage.paints(), value: garage.paint, key: 'paint', onpick: hex => { garage.setPaint(hex); game.dressed(); redraw(); } }), colour('Any colour', garage.paint, hex => { garage.setPaint(hex); game.dressed(); }, 'paint-own')),
    el('h2', {}, 'Stripes'),
    pictures('Racing stripes', 'stripe', STRIPES, look.stripe, id => striped(id, garage.paint, look.sCol), stripe => wear({ stripe }, true)),
    el('div.rows', {},
      look.stripe !== 'none' && el('div.field', {}, el('div.top', {}, el('b', {}, 'Stripe colour')), el('div.paint', {}, swatches({ list: STRIPE_COLS, value: look.sCol, key: 'stripe', onpick: sCol => wear({ sCol }, true) }), colour('Any stripe colour', look.sCol, sCol => wear({ sCol }), 'stripe-own'))),
      look.stripe !== 'none' && size('Stripe width', 'sW', look.sW, 0.5, 1.8, 0.05, v => `${Math.round(v * 100)}%`, sW => ({ sW })),
      look.stripe !== 'none' && check({ label: 'Pinstripe', key: 'pin', value: look.pin, onchange: pin => wear({ pin }, true) })),
  ];
  const wheels = () => {
    const { now: sizes, stock } = garage.wheelSizes(), axle = view.axle === 'back' ? 'back' : 'front', other = axle === 'front' ? 'back' : 'front', at = sizes[axle], apart = !!look.wStyleR; // apart: other wheels on the rear
    const worn = { front: wornAt(look, 'front'), back: wornAt(look, 'back') }, { style, fin, lip } = worn[axle], real = a => REAL_WHEELS.includes(worn[a].style), made = real(axle);
    const on = a => mounting(now, a, sizes[a], look.et, worn[a].style), offset = { front: on('front').et, back: on('back').et }, shown = a => (real(a) ? offset[a] : undefined);
    const mine = o => (apart && axle === 'back' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [`${k}R`, v])) : o); // a change of the look for the wheels that are being changed
    const written = (size, et) => `${sizeName(size)} on ${rimName(size, et)}, ${(tall(size) / 25.4).toFixed(1)} in tall`, put = (fit, more) => { garage.setWheelSizes(fit, more); game.dressed(); };
    const number = (i, label, key, help, show) => { const [low, max, step] = limits(at, i), min = i === 2 ? Math.max(low, Math.min(at[2], stock[axle][2])) : low; return slider({ label, key, help, value: at[i], min, max, step, show, oninput: v => put({ ...sizes, [axle]: changed(at, i, v) }), onchange: redraw }); };
    const [least, most] = fits(at), wide = at[3], verdict = wide < least ? `Too narrow for this tyre: its sidewalls bulge out over the rim.` : wide > most ? `Too wide for this tyre: its sidewalls are stretched outwards to reach the rim.` : 'The rim fits the tyre.';
    const kinds = Object.fromEntries(Object.entries(WSTYLES).filter(([id]) => !REAL_WHEELS.includes(id) || id === style || offered(id, now, stock, apart && axle))), away = Object.keys(WSTYLES).length - Object.keys(kinds).length;
    const pick = wStyle => { // a real wheel comes in the size its maker has that is nearest to the car's
      const more = mine({ wStyle, wFin: finishFor(wStyle, fin, style), wLip: null }), before = made;
      if (apart) {
        const fit = dressedAt(wStyle, now, axle, at, stock);
        if (fit) put({ ...sizes, [axle]: fit.fit }, { ...more, et: { ...offset, [axle]: fit.et } }); else if (before && wStyle === 'stock') put({ ...sizes, [axle]: stock[axle] }, { ...more, et: offset }); else wear(more);
      } else {
        const fit = dressed(wStyle, now, sizes, stock);
        if (fit) put(fit.fit, { ...more, et: fit.et }); else if (before && wStyle === 'stock') put(null, more); else wear(more);
      }
      redraw();
    };
    const part = separate => { // other wheels on the rear, or the same again
      if (separate) return wear({ wStyleR: look.wStyle, wFinR: look.wFin, wLipR: look.wLip }, true);
      const fits = id => !REAL_WHEELS.includes(id) || offered(id, now, stock), keep = ['front', 'back'].map(a => worn[a]).find(w => fits(w.style)) || { style: 'stock', fin: look.wFin, lip: null }, fit = dressed(keep.style, now, sizes, stock);
      put(fit ? fit.fit : sizes, { wStyle: keep.style, wFin: keep.fin, wLip: keep.lip, wStyleR: null, wFinR: null, wLipR: null, et: fit ? fit.et : offset });
      redraw();
    };
    const sold = () => { // the sizes its maker sells
      const { fit, other: rest } = choices(style, now, axle, stock), has = [...fit, ...rest].find(s => s.d === at[2] && s.j === at[3] && s.et === offset[axle]), name = s => (s.spacer ? `${rimName([0, 0, s.d, s.j], s.et + s.spacer)}, ${s.spacer} mm spacer` : rimName([0, 0, s.d, s.j], s.et)), same = s => has && s.d === has.d && s.j === has.j && s.et === has.et;
      const option = s => el('option', { value: `${s.d} ${s.j} ${s.et}`, selected: same(s) }, name(s)), group = (label, list) => list.length > 0 && el('optgroup', { label }, list.map(option));
      const list = el('select', { key: 'realSize', 'aria-label': `Sizes from ${MADE_BY[style]}`, onchange: () => { if (!list.value) return; const [d, j, et] = list.value.split(' ').map(Number); put({ ...sizes, [axle]: tireFor(now, axle, at, { d, j, et }, stock) }, { et: { ...offset, [axle]: et } }); redraw(); } },
        !has && el('option', { value: '', selected: true }, `${rimName(at, offset[axle])} (your own)`), group(`Drilled ${boltsOf(now)}, like this car`, fit), group(`Other bolt patterns, drilled ${boltsOf(now)} for you`, rest));
      return el('div.field', {}, el('div.top', {}, el('b', {}, `Sizes ${MADE_BY[style]} makes`)), list, el('p', {}, has ? `Rim diameter x width, and offset in mm. The tyre is changed to fit.${has.spacer ? ' None of them clears the suspension by itself, so they come with spacers.' : ' Only those that clear the brakes and the suspension.'}` : `${MADE_BY[style]} does not list this one. It is built the same way.`));
    };
    const outwards = () => { // the shape of a TE37 follows its offset
      const { et, own } = on(axle), [min, max] = offsetsOn(now, axle, at, style), signed = v => (v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : '\u00b10');
      const kind = v => { if (!style.startsWith('te37') || style === 'te37g') return ''; const { face, rim, floor } = shapeOf(at[2], at[3], v, style); return face ? ` (face ${face} of 5)` : rim ? ` (deep rim ${rim})` : ` (hub ${Math.round(floor)} mm deep)`; };
      return slider({ label: 'Offset', key: 'wheelOffset', value: et, min, max, step: 1, show: v => `${signed(v)} mm${kind(v)}`, oninput: v => wear({ et: { ...offset, [axle]: v } }), onchange: redraw,
        help: `How far the wheel is bolted on outside its middle. Lower moves it out, by 1 mm each; this car's own is ${signed(own)}. ${style === 'te37' ? (at[2] < 16 ? 'The lower, the more concave the spokes.' : 'Low offsets make the spokes more concave, very low ones give the deep rim of the TE37V.') : 'The lower, the deeper the spokes lie in the rim.'}` });
    };
    const where = choice({ label: apart ? 'Wheels to change' : 'Change the size of', key: 'axle', options: { front: 'Front wheels', back: 'Rear wheels' }, value: axle, onchange: v => { view.axle = v; redraw(); } }), lips = lipsOf(style, fin);
    return [
      el('div.rows', {}, check({ label: 'Different wheels front and rear', key: 'wheelsApart', value: apart, onchange: part }), apart && where),
      pictures('Style of the wheels', 'wStyle', { ...kinds, stock: 'Stock' }, style, rim, pick),
      away > 0 && el('p.note', { key: 'wheelsAway' }, `${away} more wheel${away > 1 ? 's are' : ' is'} not made in a size for ${apart ? `this car's ${axle === 'front' ? 'front' : 'rear'} axle` : 'both axles of this car'} (${apart ? stock[axle][2] : [...new Set([stock.front[2], stock.back[2]])].join(' and ')} in or larger).`),
      el('p.note', {}, `Front ${written(sizes.front, shown('front'))}. Rear ${written(sizes.back, shown('back'))}. Taller tyres make the gears longer, wider ones grip a little more, larger wheels weigh more.`),
      el('div.rows', {},
        style !== 'stock' && el('div.field', {}, el('div.top', {}, el('b', {}, 'Finish')), swatches({ list: Object.values(WFINS).map(([name, hex]) => [name, hex || garage.paint, hex ? '' : 'background-image:linear-gradient(135deg,transparent 45%,#fff 46%,#fff 54%,transparent 55%)']), value: WFINS[fin][1], key: 'finish', onpick: (hex, name) => wear(mine({ wFin: Object.keys(WFINS).find(k => WFINS[k][0] === name) }), true) })),
        lips.length > 1 && choice({ label: 'Lip', key: 'wheelLip', options: Object.fromEntries(lips.map(id => [id, LIPS[id]])), value: lip, onchange: v => wear(mine({ wLip: v }), true) }),
        !apart && where,
        made && sold(),
        number(0, 'Section width', 'tyreWidth', made ? 'How wide the tyre is. Where a wider one would meet the suspension, the wheel moves out.' : 'How wide the tyre is. Where a wider one would meet the suspension, a spacer moves the wheel out.', v => `${v} mm`),
        number(1, 'Sidewall ratio', 'tyreRatio', 'Height of the sidewall, as a share of the section width.', v => `${v}% (${Math.round(at[0] * v / 100)} mm)`),
        number(2, 'Rim diameter', 'rimSize', `The tyre keeps its sidewall, so a larger rim makes the whole wheel taller. It starts at this car's own ${stock[axle][2]} in, smaller rims do not fit over its brakes.`, v => `${v} in`),
        number(3, 'Rim width', 'rimWidth', `A ${sizeName(at)} is made for rims ${least} to ${most} in wide. ${verdict}`, v => `${v} in`),
        made && outwards(),
        el('div.buttons', {}, button(axle === 'front' ? 'SAME SIZE ON THE REAR' : 'SAME SIZE ON THE FRONT', { key: 'same-size', disabled: String(at) === String(sizes[other]) && offset.front === offset.back || at[2] < stock[other][2], onclick: () => { put({ ...sizes, [other]: at }, made && { et: { ...offset, [other]: offset[axle] } }); redraw(); } }),
          button('STOCK SIZE', { key: 'stock-size', title: `Front ${written(stock.front)}. Rear ${written(stock.back)}.`, onclick: () => { put(null); redraw(); } }))),
    ];
  };
  const chosen = { cars, paint, wheels, driver: () => wardrobe(game, redraw, view) }[view.part] || cars;
  return [parts('Garage', PARTS, view.part, id => { view.part = id; redraw(true); }), el('div.lane', {}, chosen().filter(Boolean))];
}
