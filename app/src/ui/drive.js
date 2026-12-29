// The DRIVE page of one side, on-road or off-road: race type first, then its tracks and options, then the weather.
import cards from '../../data/track-cards.json';
import { CARS, TRACKS, modesFor } from '../core/choose.js';
import { TYPES, listedFor, sideOf, typeName, typeOf, withType } from '../core/sides.js';
import { lapTime, stageTime } from '../core/format.js';
import { ownCards } from '../core/track-card.js';
import { DIFFS } from '../modes/race.js';
import { PLACES } from '../physics/park-door.js';
import { V4P_DIST } from '../physics/track-data.js';
import { countOf } from '../physics/trip.js';
import { v27GM } from '../physics/settings.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';
import { button, check, choice, el, search } from './dom.js';
import { listCars } from './garage-door.js';

const ABOUT = {
  drift: 'Chain drifts, build the multiplier, bank points. Leaving the track drops your chain.',
  tandem: 'A lead car like yours drifts the track for you to chase. Stay close while you both slide for x1.5 points. Fall far behind and it waits at the start line.',
  trail: 'Slow going over rock, sand and water, in low range. Your time is kept by itself.',
  endless: 'Ground without an end. It counts how far you get, your average speed, flips and, in the dunes, airtime. In the Rockies you roam freely and find trails.',
  ta: 'Set the fastest laps you can. Your best run is kept per car and track, and comes back as a ghost.',
  race: 'First across the line after the final lap wins. Trading paint costs time.',
  drag: 'Two lanes, start lights and a timing slip. Hold BRAKE and GAS while the ambers count down, and let go of the brake on green.',
};
export const TAGS = { race: 'RACING', drift: 'DRIFT', off: 'DIRT', drag: 'DRAG' };
const FILTERS = [['all', 'All'], ['fav', '\u2605 Favourites'], ['recent', 'Recent'], ['loop', 'Circuits'], ['stage', 'Mountain roads and stages'], ['race', 'Racing tracks'], ['drift', 'Drift tracks'], ['mine', 'My tracks']];
const SORTS = [['def', 'Usual order'], ['name', 'Name'], ['best', 'Best score'], ['recent', 'Last driven'], ['len', 'Length']];
const NUMBERS = n => Array.from({ length: n }, (_, i) => [i + 1, String(i + 1)]);

const sheet = (box, inside) => { box.innerHTML = `<svg viewBox="0 0 240 160">${inside}</svg>`; };
/** A drawing from core/track-card.js, or one layout of a pad. */
function draw(box, card, layout) {
  const p = (d, cls, width) => (d ? `<path class="${cls}" d="${d}"${width ? ` stroke-width="${width}"` : ''}/>` : ''), dot = ([x, y], cls, r) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
  const L = card.layouts?.[layout], w = card.width;
  sheet(box, L ? p(L.pad, 'pad') + p(L.road, 'lane', 5) + L.cones.map(c => dot(c, 'cone', 1.6)).join('')
    : p(card.pad, 'pad') + (card.cones || []).map(c => dot(c, 'cone', 1.2)).join('') + (card.more || []).map(d => p(d, 'road', w)).join('') + p(card.road, 'road', w) + dot(card.start, 'start', 4) + (card.end ? dot(card.end, 'end', 4) : ''));
}

/** The drawing on a card. A track that cannot be driven has none. */
export function picture(card) {
  const box = el('div.map', { 'aria-hidden': 'true' });
  if (!card.broken) draw(box, card);
  return box;
}

let drawings; // of the game's own tracks. They are fetched when the first of them is shown; until then its card has an empty sheet
/** The same for one of the game's own tracks. */
function ownPicture(id, layout) {
  const box = el('div.map', { 'aria-hidden': 'true' });
  if (drawings) draw(box, drawings[id], layout);
  else {
    sheet(box, '');
    import('../../data/track-drawings.json').then(m => { drawings = m.default; draw(box, drawings[id], layout); }, e => console.info(e));
  }
  return box;
}

/** Which tracks to show, in which order: those of the side and the race type of `now`, { track, mode }. view: { q, filter, sort }. */
export function listTracks({ now, view, save, garage, tracks }) {
  const cards = cardsOf({ tracks, save }), recent = garage.recent('t'), q = view.q.trim().toLowerCase(), fav = id => garage.isFavourite('t', id), car = save.car;
  const fits = {
    all: () => true, fav, recent: id => recent.includes(id), loop: id => !cards[id].open && !cards[id].layouts, stage: id => !!cards[id].open,
    race: id => cards[id].tags.includes('race'), drift: id => cards[id].tags.includes('drift'), mine: id => cards[id].own,
  }[view.filter] || (() => true);
  const type = typeOf(now), side = sideOf(now.track, tracks.good), list = Object.keys(cards).filter(id => (cards[id].broken || listedFor(id, type, side, tracks.good)) && fits(id) && (!q || `${cards[id].name} ${cards[id].desc}`.toLowerCase().includes(q)));
  const by = { name: id => cards[id].name.toLowerCase(), best: id => -(save.best?.[`${car}|${id}`] || 0), recent: id => (recent.includes(id) ? recent.indexOf(id) : 99), len: id => cards[id].metres || 0, def: () => 0 }[view.sort] || (() => 0);
  const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  return list.sort((a, b) => (view.sort === 'recent' || view.filter === 'recent' ? 0 : fav(b) - fav(a)) || compare(view.filter === 'recent' ? recent.indexOf(a) : by(a), view.filter === 'recent' ? recent.indexOf(b) : by(b)));
}

/** All cards: the game's tracks and the player's own. */
const cardsOf = sim => ({ ...cards, ...ownCards(sim) });
const padKey = id => (id === 'motorlandsp' ? 'mlLayout' : 'padLayout');
function layoutOf(id, save) { const all = cards[id]?.layouts, now = save[padKey(id)]; return all && (Object.hasOwn(all, now) ? now : Object.keys(all)[0]); }
const cardOf = (id, sim) => cards[id] || ownCards(sim)[id];
export const trackName = (id, sim) => cardOf(id, sim).name;
/** A road from start to finish, not a circuit. */
export const isRoad = (id, sim) => !!cardOf(id, sim).open;

function records(id, save) {
  const key = `${save.car}|${id}`, out = [];
  if (save.trips?.[key]?.far) out.push(`Farthest ${save.trips[key].far.toFixed(2)} mi`);
  if (save.bestT?.[key]) out.push(`Best time ${stageTime(save.bestT[key])}`);
  if (+save.laps?.[key]?.t) out.push(`Best lap ${lapTime(save.laps[key].t)}`);
  if (save.best?.[key]) out.push(`Best score ${save.best[key].toLocaleString('en-US')}`);
  return out.join(' · ');
}

/** view is kept while the menu is open: { q, filter, sort }, and which of the three pickers shows: car, track or mode. */
export const driveView = () => ({ q: '', filter: 'all', sort: 'def', pick: 'track' });

export function drivePage(game, redraw, view) {
  const { choice: now, sim } = game, cards = cardsOf(sim), side = sideOf(now.track, sim.tracks.good), type = typeOf(now), { save, garage, tuning } = sim, gm = v27GM(save.gm ? { save } : sim), { opts } = save;
  const keep = (k, extra) => v => { gm[k] = v; game.changed(); extra?.(); redraw(); };
  const option = (label, k, options, fallback) => choice({ label, key: `gm-${k}`, options, value: gm[k] ?? fallback, onchange: keep(k) });

  /** What is known of the mountains, and others in their place. */
  function rockies() {
    const { found, finished } = countOf(save.roam), start = button('NEW MOUNTAINS', { key: 'new-mountains', title: 'Other mountains, with other trails to find', onclick() {
      if (found && start.textContent === 'NEW MOUNTAINS') { start.textContent = 'FORGET THESE?'; return; }
      delete save.roam; game.changed(); redraw();
    } });
    return [el('p.note', {}, save.roam ? `${found} trail${found === 1 ? '' : 's'} found here, ${finished} finished. You start where you were last.` : 'Free roam: follow any trail, or none. Each one you drive goes on your map.'), save.roam && el('div.buttons', {}, start)].filter(Boolean);
  }
  const options = {
    drift: () => [cards[now.track].open ? el('p.note', {}, 'This road is driven once, from start to finish. There is a bonus for getting there quickly.') : cards[now.track].layouts || cards[now.track].practice ? el('p.note', {}, 'There is no clock here. Pause and finish when you are done; your score still counts.') : check({
      label: 'Practice (no clock)', key: 'practice', value: opts.time === 0,
      help: opts.time === 0 ? 'Drive as long as you like. Pause and finish when you are done; your score still counts.' : `Timed run: ${opts.time % 60 ? `${opts.time} seconds` : `${opts.time / 60} minutes`}. Tick to drive without the clock.`,
      onchange(on) { if (on) { if (opts.time > 0) opts.timePrev = opts.time; opts.time = 0; } else opts.time = opts.timePrev > 0 ? opts.timePrev : 90; game.changed(); redraw(); },
    })],
    tandem: () => [],
    ta: () => (now.track === 'park' ? [
      choice({ label: 'Start at', key: 'park-start', options: PLACES.map(p => [p.id, p.name]), value: save.parkStart || 'camp', onchange: v => { save.parkStart = v; game.changed(); redraw(); } }),
      el('p.note', {}, 'Free roam: drive where you like. Trails and laps are timed by themselves. START ELSEWHERE in the pause menu takes you to another place.'),
    ] : now.track === 'endlessrockies' ? rockies() : type === 'endless' ? [el('p.note', {}, 'There is no finish. Pause and finish when you have had enough; RESTART begins again on the same ground.')] : cards[now.track].open ? [el('p.note', {}, 'This road is driven once, from start to finish.')] : [option('Laps', 'taLaps', [[1, '1 lap'], [3, '3 laps'], [5, '5 laps'], [10, '10 laps'], [0, 'Free laps']])]),
    race: () => [
      !cards[now.track].open && option('Laps', 'rLaps', [1, 2, 3, 5, 8, 10].map(n => [n, String(n)])), option('Opponents', 'bots', NUMBERS(7)),
      option('Difficulty', 'diff', Object.entries(DIFFS).map(([k, d]) => [k, d[0]])), option('Start from', 'grid', { back: 'Back of the grid', middle: 'Middle', front: 'Pole position', random: 'Random' }),
      option('Their cars', 'botCars', { mine: 'Same as mine', mixed: 'Mixed, from my garage' }),
    ],
    drag: () => {
      const cls = garage.perfClass;
      return [
        option('Distance', 'dDist', Object.fromEntries(Object.entries(V4P_DIST).map(([k, d]) => [k, d.n])), 'quarter'), option('Gears', 'dGear', { auto: 'Automatic', manual: 'Manual' }, 'auto'),
        option('Start lights', 'dTree', { sport: 'Sportsman (0.5 s)', pro: 'Pro (0.4 s)' }, 'sport'),
        option('Opponent', 'dOpp', { none: 'Nobody (solo run)', same: 'Same car as mine', ...Object.fromEntries(garage.cars().map(c => [c.id, c.name])) }, 'same'),
        cls && choice({ label: 'Performance class', key: 'class', options: { '': `Auto (${cls.auto})`, ...cls.all }, value: cls.chosen, onchange: v => { garage.setPerfClass(v); redraw(); } }),
      ];
    },
  }[now.mode]();

  const pick = id => { game.pick({ track: id }); redraw(); };
  const card = id => {
    const c = cards[id], fav = garage.isFavourite('t', id);
    if (c.broken) return el('div.track.broken', {}, el('div.box', {}, el('b', {}, c.name), el('p.warn', {}, c.broken), button('TRACK BUILDER', { key: `gone-${id}`, title: 'It can be deleted there', onclick: () => game.build() })));
    return el('div.track', {},
      el('button.pick', { key: `track-${id}`, 'aria-pressed': id === now.track, onclick: () => pick(id) },
        c.own ? picture(c) : ownPicture(id, layoutOf(id, save)), el('b', {}, c.name), el('span.tags', {}, c.tags.map(t => el(`i.${t}`, {}, TAGS[t])), c.real && el('i.real', { title: c.src }, `REAL · ${c.real}`), c.own && el('i.mine', {}, 'MINE')),
        el('small', {}, `${'\u2605'.repeat(c.stars)}${'\u2606'.repeat(3 - c.stars)}`), el('small.best', {}, records(id, save))),
      el('button.star', { key: `fav-${id}`, 'aria-label': `Favourite: ${c.name}`, 'aria-pressed': fav, onclick: () => { garage.toggleFavourite('t', id); redraw(); } }, fav ? '\u2605' : '\u2606'));
  };
  const few = side === 'off' && listTracks({ now, view: { q: '', filter: 'all' }, save, garage, tracks: sim.tracks }).length < 7; // nothing to search
  if (few) Object.assign(view, { q: '', filter: 'all' });
  const box = el('div', { className: `tracks${opts.tgrid ? ' grid' : ''}`, role: 'group', 'aria-label': 'Tracks' }), found = el('p.note', {});
  const fill = () => { const list = listTracks({ now, view, save, garage, tracks: sim.tracks }); box.replaceChildren(...list.map(card)); found.textContent = list.length ? '' : 'No track fits. Clear the search or pick \u201cAll\u201d.'; };
  fill();

  const c = cards[now.track], L = c.layouts?.[layoutOf(now.track, save)];
  const length = c.metres && (c.metres >= 1000 ? `${(c.metres / 1000).toFixed(2)} km` : `${c.metres} m`);
  const boards = el('div.buttons', {}, game.online.hasBoards(now.track) && button('ONLINE BOARD', { key: 'boards', onclick: () => { game.online.look(); game.show('boards'); } }),
    now.mode !== 'drag' && type !== 'endless' && !c.layouts && button('BEST TIMES HERE', { key: 'bests', title: 'The best laps and races on this device', onclick: () => game.show('bests') }));
  const trackPicker = () => (now.mode === 'drag' ? [el('p.note', {}, 'Drag runs use the Drag Strip, so there is no track to pick.'), boards] : [
    few ? null : el('div.tools.find', {}, search('Search tracks', 'track-q', view.q, v => { view.q = v; fill(); }),
      el('select', { key: 'track-filter', 'aria-label': 'Show', onchange: e => { view.filter = e.target.value; fill(); } }, FILTERS.map(([v, t]) => el('option', { value: v, selected: v === view.filter }, t)))),
    box, found,
    el('p.about', {}, el('b', {}, c.name), length && ` ${length}${c.open ? ' from start to finish' : ' lap'}`, el('br'), c.desc),
    c.own && el('div.buttons', {}, button('EDIT THIS TRACK', { key: 'edit', onclick: () => game.edit(now.track) })),
    L && choice({ label: 'Layout', key: 'layout', options: Object.fromEntries(Object.entries(c.layouts).map(([k, l]) => [k, l.name])), value: layoutOf(now.track, save), help: L.desc, onchange: v => { save[padKey(now.track)] = v; game.changed(); redraw(); } }),
    boards,
    el('div.tools', {}, button('COMMUNITY TRACKS', { key: 'community', onclick: () => game.show('community') }), button('BUILD A TRACK', { key: 'build', onclick: () => game.build() }),
      button('SHOW ALL AS A GRID', { key: 'track-grid', 'aria-pressed': !!opts.tgrid, onclick: () => { opts.tgrid = !opts.tgrid; game.changed(); redraw(); } }),
      el('select', { key: 'track-sort', 'aria-label': 'Order', onchange: e => { view.sort = e.target.value; fill(); } }, SORTS.map(([v, t]) => el('option', { value: v, selected: v === view.sort }, t)))),
  ]);

  const modes = tuning.driveModes(), mode = modes.find(m => m.on), run = tuning.next();
  const carPicker = () => [
    el('div.tracks.cars-row', { role: 'group', 'aria-label': 'Cars' }, listCars({ garage, view: { q: '', filter: 'all' }, own: game.own }).filter(c => side === 'on' || garage.allowed(now.track, c.id) === 'yes').map(({ id, name, line }) => el('div.track', {},
      el('button.pick', { key: `pick-${id}`, 'aria-pressed': id === garage.car.id, onclick: () => game.pickCar(id) }, el('b', {}, name), el('span', {}, line))))),
    side === 'off' && el('p.note', {}, type === 'trail' || type === 'endless' ? 'Trails need a low range.' : 'Off-road is for trucks and SUVs.'),
    el('p.about', {}, garage.car.desc),
    el('div.buttons', {}, button('PAINT AND WHEELS', { key: 'to-garage', onclick: () => game.show('garage') }), button('PARTS', { key: 'to-shop', onclick: () => game.show('shop') })),
  ];
  const modePicker = () => [
    el('p.note', {}, `How the car is set up. ${typeName(now)} starts on the one marked \u201cusual\u201d.`),
    el('div.modes', { role: 'group', 'aria-label': 'Drive mode' }, modes.map(m => el('button', { key: `drive-${m.key}`, 'aria-pressed': m.on, onclick: () => { tuning.pickMode(m.key); game.changed(); game.dressed(); redraw(); } },
      el('b', {}, m.name, m.isDefault && el('i', {}, 'USUAL'), (m.own || m.key === 'mine') && el('i', {}, 'CUSTOM')), el('small', {}, m.about || (m.key === 'mine' ? 'The sliders as you last left them.' : ''))))),
    run.no ? el('p.warn', {}, run.no) : el('p.note', {}, run.facts.join(' \u00b7 ')),
    el('div.buttons', {}, button('SET IT UP OR SAVE YOUR OWN', { key: 'to-tuning', onclick: () => game.show('tuning') })),
  ];
  const tile = (id, label, name) => el('button', { key: `show-${id}`, 'aria-pressed': view.pick === id, onclick: () => { view.pick = id; redraw(); } }, el('small', {}, label), el('b', {}, name));

  return [
    el('div.types', { role: 'group', 'aria-label': 'Race type', style: `--n:${Object.keys(TYPES[side]).length}` }, Object.entries(TYPES[side]).map(([id, name], i) => el('button.chip', { key: `mode-${id}`, 'aria-pressed': id === type, ...(i ? {} : { id: 'firstchip' }), onclick: () => { game.pick(withType(now, id, garage.recent('t'), sim.tracks.good)); redraw(); } }, name))),
    el('div.tiles', { role: 'group', 'aria-label': 'What to pick' }, tile('car', 'CAR', CARS[garage.car.id] || garage.car.name), tile('track', 'TRACK', c.name), tile('mode', 'MODE', mode ? mode.name : run.name)),
    ...{ car: carPicker, track: trackPicker, mode: modePicker }[view.pick](),
    el('h2', {}, `${typeName(now)} rules`),
    el('p.note', {}, ABOUT[type], now.mode !== 'drift' && now.mode !== 'tandem' && ' No drift points here.'),
    el('div.rows.tight', {}, options),
    now.mode === 'drag' && performance(garage),
    el('h2', {}, 'Weather'),
    el('div.rows.tight', {},
      choice({ label: 'Sky', key: 'sky', options: V26_SKY, value: now.weather.sky, onchange: sky => { game.pick({ weather: { ...now.weather, sky } }); redraw(); } }),
      choice({ label: 'Time of day', key: 'tod', options: V26_TOD, value: now.weather.tod, onchange: tod => { game.pick({ weather: { ...now.weather, tod } }); redraw(); } })),
  ].filter(Boolean);
}

function performance(garage) {
  const p = garage.performance();
  return el('div.box.perf', {}, el('b', {}, `${p.name}: ${p.real ? 'real-world figures' : 'estimated'}`), el('p', {}, p.source),
    el('table', {}, el('tr', {}, ['', p.real ? 'Published' : 'Class', 'In game'].map(t => el('th', {}, t))), p.rows.map(r => el('tr', {}, r.map(t => el('td', {}, t))))),
    p.brakes && el('p', {}, `Braking: ${p.brakes}`), el('p', {}, `${p.about}. With your parts and set-up the car is quicker or slower than this.`));
}
