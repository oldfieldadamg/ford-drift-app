// The way into the garage: its page, with the pictures of the cars, is only downloaded when it is opened. Until it is there, this stands for it.
import { el } from './dom.js';

let page;

export const garageView = () => ({ q: '', filter: 'all', part: 'cars' });

/** own: ids of the cars the player made. all: false hides the game's cars, see "Cars from the website" in the settings. */
export function listCars({ garage, view, own, all, now }) {
  const recent = garage.recent('c'), q = view.q.trim().toLowerCase(), fav = c => garage.isFavourite('c', c.id);
  const fits = { all: () => true, fav, recent: c => recent.includes(c.id), game: c => !own.includes(c.id), own: c => own.includes(c.id) }[view.filter] || (() => true);
  const list = garage.cars().filter(c => (all || c.builtin || own.includes(c.id) || c.id === now) && fits(c) && (!q || `${c.name} ${c.author}`.toLowerCase().includes(q)));
  return list.sort((a, b) => (view.filter === 'recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) : fav(b) - fav(a)));
}

export function garagePage(game, redraw, view) {
  if (page) return page(game, redraw, view);
  const said = el('p.note.said', { role: 'status' }, 'Loading');
  import('./garage.js').then(m => { page = m.garagePage; if (said.isConnected) redraw(true); }, e => { console.info(e); said.textContent = 'The garage could not be loaded. Check your connection and open it again.'; });
  return [said];
}
