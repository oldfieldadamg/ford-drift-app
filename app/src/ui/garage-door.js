// The way into the garage and the shop: their pages, with the pictures of the cars and the list of the parts, are only downloaded when they are opened.
import { door } from './door.js';

export const garageView = () => ({ q: '', filter: 'all', part: 'cars' });

/** own: ids of the cars the player made. */
export function listCars({ garage, view, own }) {
  const recent = garage.recent('c'), q = view.q.trim().toLowerCase(), fav = c => garage.isFavourite('c', c.id);
  const fits = { all: () => true, fav, recent: c => recent.includes(c.id), game: c => !own.includes(c.id), own: c => own.includes(c.id) }[view.filter] || (() => true);
  const list = garage.cars().filter(c => fits(c) && (!q || `${c.name} ${c.author}`.toLowerCase().includes(q)));
  return list.sort((a, b) => (view.filter === 'recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) : fav(b) - fav(a)));
}

export const garagePage = door(() => import('./garage.js').then(m => m.garagePage), 'The garage');
export const shopPage = door(() => import('./shop.js').then(m => m.shopPage), 'The shop');
