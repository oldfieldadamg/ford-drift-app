// The ways into ONLINE BOARDS and COMMUNITY TRACKS: their pages are only downloaded when one is opened. Until then a line stands for it.
import { button, el } from '../ui/dom.js';

const door = (load, title, key) => {
  let page;
  return (game, redraw, view) => {
    if (page) return page(game, redraw, view);
    const said = el('p.note.said', { role: 'status' }, 'Loading');
    load().then(p => { page = p; if (said.isConnected) redraw(true); }, e => { console.info(e); said.textContent = 'This page could not be loaded. Check your connection and open it again.'; });
    return [el('div.buttons', {}, button('\u2039 DRIVE', { key, onclick: () => game.show('drive') })), el('h2', {}, title), said];
  };
};
export const boardsPage = door(() => import('./boards-page.js').then(m => m.boardsPage), 'Online boards', 'o-back');
export const communityPage = door(() => import('./community-page.js').then(m => m.communityPage), 'Community tracks', 'c-back');
