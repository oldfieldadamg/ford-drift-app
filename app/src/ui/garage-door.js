// The way into the GARAGE and its six pages, each about the car that stands there. The pages are only downloaded when they are opened: cars, paint, wheels and driver (garage.js), parts (shop.js), tuning (tuning.js).
import { carFits } from '../core/sides.js';
import { parts } from './dom.js';
import { door } from './door.js';
import { tuningPage, tuningView } from './tuning-door.js';

export const GARAGE = { cars: 'Cars', paint: 'Paint', wheels: 'Wheels', parts: 'Parts', tuning: 'Tuning', driver: 'Driver' }; // short: six have to fit an iPhone
/** part: the page that is open. parts and tuning: what shop.js and tuning.js keep. */
export const garageView = () => ({ q: '', filter: 'all', part: 'cars', parts: {}, tuning: tuningView() });

/** own: ids of the cars the player made. side: 'on' or 'off', to leave out the cars of the other half. */
export function listCars({ garage, view, own, side }) {
  const recent = garage.recent('c'), q = view.q.trim().toLowerCase(), fav = c => garage.isFavourite('c', c.id);
  const fits = { all: () => true, fav, recent: c => recent.includes(c.id), game: c => !own.includes(c.id), own: c => own.includes(c.id) }[view.filter] || (() => true);
  const list = garage.cars().filter(c => fits(c) && (!side || carFits(garage, c.id, side)) && (!q || `${c.name} ${c.author}`.toLowerCase().includes(q)));
  return list.sort((a, b) => (view.filter === 'recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) : fav(b) - fav(a)));
}

const looks = door(() => import('./garage.js').then(m => m.garagePage), 'The garage'), shelves = door(() => import('./shop.js').then(m => m.shopPage), 'The parts');

/** open(part): goes to another of the six pages. */
export function garagePage(game, redraw, view, open) {
  const page = view.part === 'parts' ? shelves(game, redraw, view.parts) : view.part === 'tuning' ? tuningPage(game, redraw, view.tuning) : looks(game, redraw, view);
  return [parts('Garage', GARAGE, view.part, open), ...page];
}
