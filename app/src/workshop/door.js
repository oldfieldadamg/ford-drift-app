// The way into the Car Workshop: few players open it, so its page is only downloaded then. Until it is there, this stands for it.
import { button, el } from '../ui/dom.js';

let page;

export const workshopView = () => ({ more: false, from: '' });

export function workshopPage(game, redraw, view) {
  if (page) return page(game, redraw, view);
  const said = el('p.note.said', { role: 'status' }, 'Loading');
  import('./page.js').then(m => { page = m.workshopPage; if (said.isConnected) redraw(); }, e => { console.info(e); said.textContent = 'This page could not be loaded. Check your connection and open it again.'; });
  return [el('div.buttons', {}, button('\u2039 GARAGE', { key: 'w-back', onclick: () => game.show('garage') })), el('h2', {}, 'Car Workshop'), said];
}
