// The DRIVE page of one side, on-road or off-road: race type first, then its tracks and options, then the weather.
import cards from '../../data/track-cards.json';
import { CARS, HOME, PAIRS, cardFor, modesFor, oneCard } from '../core/choose.js';
import { courseOf, isReversed, turned } from '../core/layouts.js';
import { TYPES, carFits, drifter, hasGhost, listedFor, sideOf, suited, tidy, typeName, typeOf, withTrack, withType } from '../core/sides.js';
import { lapTime, stageTime } from '../core/format.js';
import { aboutLap, dayOf } from '../core/laps.js';
import { ownCards } from '../core/track-card.js';
import { DIFFS } from '../modes/race.js';
import { isEndless } from '../physics/endless-door.js';
import { PLACES } from '../physics/park-door.js';
import { V4P_DIST } from '../physics/track-data.js';
import { countOf } from '../physics/trip.js';
import { hasZones, v27GM } from '../physics/settings.js';
import { texts } from '../physics/units.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';
import { button, choice, el, search } from './dom.js';
import { listCars } from './garage-door.js';
import { portrait } from './portrait.js';

const ABOUT = {
  drift: 'Chain drifts, build the multiplier, bank points. Leaving the track drops your chain.',
  tandem: 'A car like yours leads and drifts the track. Leave the line with it, get to its door and match its angle: while you slide close together, points count x1.5. Fall far behind and it waits for you beside the road.',
  chased: 'You lead, a car like yours chases you. It leaves when you do, comes to your door, copies your angle and keeps off your bumper. While you slide close together, points count x1.5.',
  taped: 'You chase a lap that you drove yourself. The car in front repeats it exactly, round after round: same way, same speed, same angle. Nothing pushes it aside, and it does not wait. Lost it? RECOVER lines you both up again where you are. No clock. While you slide close together, points count x1.5.',
  trail: 'Slow going over rock, sand and water, in low range. Your time is kept by itself.',
  practice: 'No clock and no opponents. Every lap is still timed, and pausing lets you finish when you are done.',
  slides: 'No clock and no opponents. Your drift score still counts: pause and finish when you are done.',
  plain: 'Just the car and the road: no score, no laps. It handles as in Drift. Pause and finish when you are done.',
  cruise: 'A real street, with nothing to win: no clock, no laps, no finish. Drive 45 and the lights stay green for you, in both directions. The other cars stop at the red ones. Running one still costs you nothing.',
  alone: 'You, the course and the clock. Your best time comes back as a ghost.',
  endless: 'Ground without an end. It counts how far you get, your average speed, flips and, in the dunes, airtime. In the Rockies you roam freely and find trails.',
  ta: 'Set the fastest laps you can. Your best run is kept per car and track, and comes back as a ghost.',
  race: 'First across the line after the final lap wins. Trading paint costs time.',
  drag: 'A prepped strip with start lights and a timing slip. First a burnout: hold BRAKE and GAS until the tires are warm. Then hold both again while the ambers count down, and let go of the brake on green.',
};
export const TAGS = { race: 'RACING', drift: 'DRIFT', off: 'DIRT', drag: 'DRAG' };
const GROUPS = { drift: 'Drift courses', loop: 'Circuits', stage: 'Mountain roads', mine: 'My tracks' };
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

const made = ['skid', 'ddc', 'dirttest', 'proving']; // for practice: first in its list
/** Which tracks to show, favourites first: those of the side and the race type of `now`, { track, mode }. view: { q, filter }, filter: all or a group of GROUPS. */
export function listTracks({ now, view, save, garage, tracks }) {
  const own = tracks.good, cards = cardsOf({ tracks, save }), q = view.q.trim().toLowerCase(), fav = id => garage.isFavourite('t', cardFor(id)), type = typeOf(now, own), side = sideOf(now.track, own);
  const inGroup = { stage: c => c.open, drift: c => !c.open && c.tags.includes('drift'), loop: c => !c.open && !c.layouts && c.tags.includes('race'), mine: c => c.own }[view.filter] || (() => true);
  const first = id => (type === 'practice' && made.includes(id)) || (type === 'drift' && id === HOME);
  const fits = id => (cards[id].broken || listedFor(id, type, side, own)) && inGroup(cards[id]) && (!q || `${cards[id].name} ${cards[id].desc}`.toLowerCase().includes(q)), there = Object.keys(cards).filter(fits);
  return oneCard(there, [now.track, ...garage.recent('t')])
    .sort((a, b) => fav(b) - fav(a) || first(b) - first(a));
}

/** All cards: the game's tracks and the player's own. */
const cardsOf = sim => ({ ...cards, ...ownCards(sim) });
function layoutOf(id, save) { const all = cards[id]?.layouts, now = save.padLayout; return all && (Object.hasOwn(all, now) ? now : Object.keys(all)[0]); }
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

/** view is kept while the menu is open: { q, filter }, and which of the two pickers shows: car or track. */
export const driveView = () => ({ q: '', filter: 'all', pick: 'track' });

export function drivePage(game, redraw, view) {
  const { choice: now, sim } = game, cards = cardsOf(sim), own = sim.tracks.good, side = sideOf(now.track, own), type = typeOf(now, own), { save, garage, tuning } = sim, gm = v27GM(save.gm ? { save } : sim), { opts } = save, mode = tuning.driveModes().find(m => m.on);
  const keep = (k, extra) => v => { gm[k] = v; game.changed(); extra?.(); redraw(); };
  const option = (label, k, options, fallback) => choice({ label, key: `gm-${k}`, options, value: gm[k] ?? fallback, onchange: keep(k) });
  const change = to => { game.pick(tidy({ ...now, ...to }, own)); redraw(); }, modesHere = modesFor(now.track, own);

  /** What is known of the mountains, and others in their place. */
  function rockies() {
    const { found, finished } = countOf(save.roam), start = button('NEW MOUNTAINS', { key: 'new-mountains', title: 'Other mountains, with other trails to find', onclick() {
      if (found && start.textContent === 'NEW MOUNTAINS') { start.textContent = 'FORGET THESE?'; return; }
      delete save.roam; game.changed(); redraw();
    } });
    return [el('p.note', {}, save.roam ? `${found} trail${found === 1 ? '' : 's'} found here, ${finished} finished. You start where you were last.` : 'Free roam: follow any trail, or none. Each one you drive goes on your map.'), save.roam && el('div.buttons', {}, start)].filter(Boolean);
  }
  const strip = el('p.note', {}, 'This road is driven once, from start to finish.');
  const opponents = none => choice({ label: 'Opponents', key: 'gm-bots', options: [...(none ? [[0, 'None, against the clock']] : []), ...NUMBERS(7)], value: now.mode === 'ta' ? 0 : gm.bots, onchange: n => { if (n) gm.bots = n; change({ mode: n ? 'race' : 'ta' }); } });
  const lead = () => (modesHere.includes('tandem') ? choice({ label: 'Opponents', key: 'gm-lead', options: { none: 'None', chase: 'One, you chase', lead: 'One, you lead', taped: 'Your kept lap' }, value: now.mode !== 'tandem' ? 'none' : gm.taped ? 'taped' : gm.chased ? 'lead' : 'chase', onchange: v => { gm.chased = v === 'lead'; gm.taped = v === 'taped'; change({ mode: v === 'none' ? 'drift' : 'tandem' }); } }) : el('p.note', {}, 'No tandem on this track: the other car drifts closed circuits only.'));
  /** Which of the kept laps leads. */
  function kept() {
    if (now.mode !== 'tandem' || !gm.taped || !modesHere.includes('tandem')) return [];
    const list = game.laps.list(now.track), at = game.laps.load(now.track);
    if (!at) return [el('p.note', {}, 'No lap is kept on this track yet. Drive Drift here, pause after a good lap and press KEEP A LAP. Until then you drive alone.')];
    const erase = button('DELETE THIS LAP', { key: 'lap-gone', onclick() { if (erase.textContent !== 'REALLY DELETE?') { erase.textContent = 'REALLY DELETE?'; return; } game.laps.remove(at); redraw(); } });
    return [choice({ label: 'Lap to chase', key: 'lap', help: `${aboutLap(at)}, ${at.name}`, options: list.map(l => [l.id, `${lapTime(l.t)} · ${l.name} · ${dayOf(l)}`]), value: at.id, onchange: id => { game.laps.pick(now.track, id); redraw(); } }), el('div.buttons', {}, erase)];
  }
  const laps = () => (cards[now.track].open ? strip : option('Laps', 'taLaps', [[1, '1 lap'], [3, '3 laps'], [5, '5 laps'], [10, '10 laps']]));
  const clock = () => (cards[now.track].open ? strip : choice({ label: 'Time', key: 'time', options: [...new Set([60, 90, 180, opts.time])].filter(Boolean).sort((a, b) => a - b).map(t => [t, t % 60 ? `${t} seconds` : `${t / 60} minute${t === 60 ? '' : 's'}`]), value: opts.time || 90, onchange: t => { opts.time = t; game.changed(); redraw(); } }));
  const race = () => [
    !cards[now.track].open && option('Laps', 'rLaps', [1, 2, 3, 5, 8, 10].map(n => [n, String(n)])), opponents(side === 'off'),
    option('Difficulty', 'diff', Object.entries(DIFFS).map(([k, d]) => [k, d[0]])), option('Start from', 'grid', { back: 'Back of the grid', middle: 'Middle', front: 'Pole position', random: 'Random' }),
    option('Their cars', 'botCars', { mine: 'Same as mine', mixed: side === 'off' ? 'Mixed trucks' : 'Mixed cars' }),
  ];
  const options = {
    roam: () => (now.track === 'park' ? [
      choice({ label: 'Start at', key: 'park-start', options: PLACES.map(p => [p.id, p.name]), value: save.parkStart || 'camp', onchange: v => { save.parkStart = v; game.changed(); redraw(); } }),
      el('p.note', {}, 'Trails and laps are timed by themselves. START ELSEWHERE in the pause menu takes you to another place.'),
    ] : now.track === 'endlessrockies' ? rockies() : isEndless(now.track) ? [el('p.note', {}, 'There is no finish. Pause and finish when you have had enough; RESTART begins again on the same ground.')] : []),
    practice: () => [!cards[now.track].layouts && el('div.field', {}, el('div.top', {}, el('b', {}, `Handling: ${now.mode === 'drift' || mode?.key === 's:Drift' ? 'Drift' : 'Grip'}`)), button('CHANGE IN TUNING', { key: 'to-tuning', onclick: () => game.setup('mode') })),
      now.mode === 'drift' && choice({ label: hasZones(now.track) ? 'Zones and score' : 'Score', key: 'gm-plain', options: { on: 'On', off: 'Off, just drive' }, value: gm.plain ? 'off' : 'on', onchange: v => keep('plain')(v === 'off') })],
    cruise: () => [el('p.note', {}, 'Every street around it is open too. Pause and finish when you have had enough.')],
    drift: () => [!(now.mode === 'tandem' && gm.taped && game.laps.load(now.track)) && clock(), lead(), ...kept()],
    ta: () => [laps()],
    race: () => (now.mode === 'ta' ? [laps(), opponents(true)] : now.mode === 'drag' ? options.drag() : race()),
    drag: () => {
      const cls = garage.perfClass;
      return [
        option('Distance', 'dDist', Object.fromEntries(Object.entries(V4P_DIST).map(([k, d]) => [k, d.n])), 'quarter'), option('Gears', 'dGear', { auto: 'Automatic', manual: 'Manual' }, 'auto'),
        option('Start lights', 'dTree', { sport: 'Sportsman (0.5 s)', pro: 'Pro (0.4 s)' }, 'sport'),
        option('Opponent', 'dOpp', { none: 'Nobody (solo run)', same: 'Same car as mine', ...Object.fromEntries(garage.cars().filter(c => carFits(garage, c.id, side)).map(c => [c.id, c.name])) }, 'same'),
        cls && choice({ label: 'Performance class', key: 'class', options: { '': `Auto (${cls.auto})`, ...cls.all }, value: cls.chosen, onchange: v => { garage.setPerfClass(v); redraw(); } }),
      ];
    },
  };
  const ghostKey = now.mode === 'drift' || now.mode === 'tandem' ? 'ghostDr' : 'ghost';
  const ghost = hasGhost(now, gm.plain) && choice({ label: `Ghost of your best ${cards[now.track].open ? 'run' : 'lap'}`, key: 'ghost', options: [[false, 'Off'], [true, 'On']], value: ghostKey === 'ghostDr' ? opts.ghostDr === true : opts.ghost !== false, onchange: v => { game.set(ghostKey, v); redraw(); } });
  const rules = [...options[type](), ghost];

  const pick = id => { game.pick(withTrack({ ...now }, id, own)); redraw(); };
  const card = id => {
    const c = cards[id], base = cardFor(id), name = PAIRS[base]?.name || c.name, fav = garage.isFavourite('t', base);
    if (c.broken) return el('div.track.broken', {}, el('div.box', {}, el('b', {}, c.name), el('p.warn', {}, c.broken), button('TRACK BUILDER', { key: `gone-${id}`, title: 'It can be deleted there', onclick: () => game.build() })));
    return el('div.track', {},
      el('button.pick', { key: `track-${id}`, 'aria-pressed': id === now.track, onclick: () => pick(id) },
        c.own ? picture(c) : ownPicture(id, layoutOf(id, save)), el('b', {}, name), el('span.tags', {}, c.tags.map(t => el(`i.${t}`, {}, TAGS[t])), c.real && el('i.real', { title: c.src }, `REAL · ${c.real}`), c.own && el('i.mine', {}, 'MINE')),
        el('small', {}, `${'\u2605'.repeat(c.stars)}${'\u2606'.repeat(3 - c.stars)}`), el('small.best', {}, records(id, save))),
      el('button.star', { key: `fav-${id}`, 'aria-label': `Favorite: ${name}`, 'aria-pressed': fav, onclick: () => { garage.toggleFavourite('t', base); redraw(); } }, fav ? '\u2605' : '\u2606'));
  };
  const inList = filter => listTracks({ now, view: { q: '', filter }, save, garage, tracks: sim.tracks }).length, groups = Object.keys(GROUPS).filter(inList), few = side === 'off' && inList('all') < 7; // nothing to search
  if (few) view.q = '';
  if (few || !groups.includes(view.filter)) view.filter = 'all';
  const box = el('div', { className: `tracks${opts.tgrid ? ' grid' : ''}`, role: 'group', 'aria-label': 'Tracks' }), found = el('p.note', {});
  const fill = () => { const list = listTracks({ now, view, save, garage, tracks: sim.tracks }); box.replaceChildren(...list.map(card)); found.textContent = list.length ? '' : 'No track fits. Clear the search or pick \u201cAll\u201d.'; };
  fill();

  const c = cards[now.track], L = c.layouts?.[layoutOf(now.track, save)], pair = PAIRS[cardFor(now.track)];
  const length = c.metres && (c.metres >= 1000 ? `${(c.metres / 1000).toFixed(2)} km` : `${c.metres} m`);
  const boards = el('div.buttons', {}, game.online.hasBoards(now.track) && button('ONLINE BOARD', { key: 'boards', onclick: () => { game.online.look(); game.show('boards'); } }),
    now.mode !== 'drag' && !isEndless(now.track) && !c.layouts && button('BEST TIMES HERE', { key: 'bests', title: 'The best laps and races on this device', onclick: () => game.show('bests') }));
  const find = few ? null : el('div.tools.find', {}, search('Search tracks', 'track-q', view.q, v => { view.q = v; fill(); }),
      groups.length > 1 && el('select', { key: 'track-filter', 'aria-label': 'Show', onchange: e => { view.filter = e.target.value; fill(); } }, ['all', ...groups].map(v => el('option', { value: v, selected: v === view.filter }, GROUPS[v] || 'All tracks'))));
  const back = isReversed(now.track), layouts = pair?.both && Object.fromEntries(Object.entries(pair.of).filter(([id]) => !isReversed(id) && listedFor(id, type, side, own)));
  const which = pair && el('div.rows.tight', {}, choice(pair.both ? { label: pair.label, key: 'pair', options: layouts, value: courseOf(now.track), onchange: id => pick(turned(id, back)) } : { label: pair.label, key: 'pair', options: pair.of, value: now.track, onchange: pick }), // right below the cards, or nobody finds the second course
    pair.both && choice({ label: 'Direction', key: 'pair-way', options: { on: 'Usual way', back: pair.back[courseOf(now.track)] ? `Reversed, "${pair.back[courseOf(now.track)]}"` : 'Reversed' }, value: back ? 'back' : 'on', onchange: v => pick(turned(now.track, v === 'back')) }));
  const trackPicker = () => [
    ...(opts.tgrid ? [find, box, found, which] : [box, found, which, find]), // a long grid is searched from above; a strip stays high on a phone's small page
    el('p.about', {}, el('b', {}, c.name), length && ` ${length}${c.open ? ' from start to finish' : ' lap'}`, el('br'), c.desc),
    c.own && el('div.buttons', {}, button('EDIT THIS TRACK', { key: 'edit', onclick: () => game.edit(now.track) })),
    L && choice({ label: 'Layout', key: 'layout', options: Object.fromEntries(Object.entries(c.layouts).map(([k, l]) => [k, l.name])), value: layoutOf(now.track, save), help: L.desc, onchange: v => { save.padLayout = v; game.changed(); redraw(); } }),
    boards,
    el('div.tools', {}, button('COMMUNITY TRACKS', { key: 'community', onclick: () => game.show('community') }), button('BUILD A TRACK', { key: 'build', onclick: () => game.build() }),
      button('SHOW ALL AS A GRID', { key: 'track-grid', 'aria-pressed': !!opts.tgrid, onclick: () => { opts.tgrid = !opts.tgrid; game.changed(); redraw(); } })),
  ];

  const carPicker = () => [
    el('div.tracks.cars-row', { role: 'group', 'aria-label': 'Cars' }, listCars({ garage, view: { q: '', filter: 'all' }, own: game.own, side }).filter(c => garage.allowed(now.track, c.id) === 'yes' && (type !== 'drift' || garage.drifts(c.id))).map(({ id, name, line }) => el('div.track', {},
      el('button.pick', { key: `pick-${id}`, 'aria-pressed': id === garage.car.id, onclick: () => game.pickCar(id) }, portrait(id), el('b', {}, name), el('span', {}, line))))),
    el('p.note', {}, type === 'roam' ? 'Free roam needs a truck with a low range.' : side === 'off' ? 'Trucks and SUVs. Road cars are in On-road.' : `Road cars. ${type === 'drift' ? 'The F1 car is in all other game types. ' : ''}Trucks and SUVs are in Off-road.`),
    el('p.about', {}, garage.car.desc),
    el('div.buttons', {}, button('PAINT AND WHEELS', { key: 'to-garage', onclick: () => game.show('paint') }), button('PARTS AND TUNING', { key: 'to-shop', onclick: () => game.show('parts') })),
  ];
  const tile = (id, label, name) => el('button', { key: `show-${id}`, 'aria-pressed': view.pick === id, onclick: () => { view.pick = id; redraw(); } }, el('small', {}, label), el('b', {}, name));

  return [
    el('div.types', { role: 'group', 'aria-label': 'Game type', style: `--n:${Object.keys(TYPES[side]).length}` }, Object.entries(TYPES[side]).map(([id, name], i) => el('button.chip', { key: `mode-${id}`, 'aria-pressed': id === type, ...(i ? {} : { id: 'firstchip' }), onclick: () => { game.pick(withType({ ...now }, id, garage.recent('t'), own)); if (suited(garage, now, own) !== now) game.pickCar(drifter(sim)); redraw(); } }, name))),
    el('div.tiles', { role: 'group', 'aria-label': 'What to pick', style: '--n:2' }, tile('car', 'CAR', CARS[garage.car.id] || garage.car.name), tile('track', 'TRACK', c.name)),
    ...(view.pick === 'car' ? carPicker : trackPicker)(),
    el('h2', {}, `${typeName(now, own)} rules`),
    el('p.note', {}, ABOUT[isEndless(now.track) ? 'endless' : type === 'roam' ? 'trail' : type === 'cruise' ? 'cruise' : type === 'practice' ? (now.mode === 'drift' || c.layouts ? (gm.plain ? 'plain' : 'slides') : 'practice') : type === 'race' && now.mode === 'ta' ? 'alone' : now.mode === 'tandem' && gm.taped ? 'taped' : now.mode === 'tandem' && gm.chased ? 'chased' : now.mode]),
    el('div.rows.tight', {}, rules),
    now.mode === 'drag' && performance(garage, game.sim.save.opts),
    el('h2', {}, 'Weather'),
    el('div.rows.tight', {},
      choice({ label: 'Sky', key: 'sky', options: V26_SKY, value: now.weather.sky, onchange: sky => { game.pick({ weather: { ...now.weather, sky } }); redraw(); } }),
      choice({ label: 'Time of day', key: 'tod', options: V26_TOD, value: now.weather.tod, onchange: tod => { game.pick({ weather: { ...now.weather, tod } }); redraw(); } })),
  ].filter(Boolean);
}

function performance(garage, opts) {
  const p = garage.performance();
  return el('div.box.perf', {}, el('b', {}, `${p.name}: ${p.real ? 'real-world figures' : 'estimated'}`), el('p', {}, p.source),
    el('table', {}, el('tr', {}, ['', p.real ? 'Published' : 'Class', 'In game'].map(t => el('th', {}, t))), p.rows.map(r => el('tr', {}, r.map(t => el('td', {}, texts(t, opts)))))),
    p.brakes && el('p', {}, `Braking: ${p.brakes}`), el('p', {}, `${texts(p.about, opts)}. With your parts and set-up the car is quicker or slower than this.`));
}
