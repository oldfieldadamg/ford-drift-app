// The page with the online boards, reached from DRIVE and from the results.
import { button, choice, el } from '../ui/dom.js';
import { boardTracks, boardsFor } from './boards.js';
import { boardTable } from './table.js';

const MOST = 25;
/** Who the player is on the boards, with a button to change it. */
export const driverChip = (online, redraw) => el('div.driver', {}, el('span', {}, 'Driver: ', el('b', {}, online.name || 'no name yet')), button(online.name ? 'CHANGE NAME' : 'PICK A NAME', { key: 'driver', onclick: async () => { await online.askName(); redraw(); } }));

export function boardsPage(game, redraw) {
  const { online, sim } = game, { view } = online, boards = boardsFor(view.track, online.isStage(view.track), sim.save.opts.time), { season } = view;
  if (!Object.hasOwn(boards, view.board)) [view.board] = Object.keys(boards);
  const { board } = view, key = `${season} ${board}`, box = view.box = el('div.boards', { role: 'region', 'aria-label': 'Results', 'aria-live': 'polite' }), look = change => { Object.assign(view, change); redraw(); };
  const fill = () => view.box.replaceChildren(view.error ? el('p.warn', {}, `The board could not be loaded: ${view.error}.`) : view.top ? boardTable(board, view.top) : el('p.note', {}, 'Loading\u2026'));
  if (online.on && view.key !== key) {
    Object.assign(view, { key, top: undefined, error: '' });
    online.scores.top(season, board, MOST).then(top => { if (view.key === key) view.top = top; }, e => { if (view.key === key) view.error = e.message; }).then(() => { if (view.key === key) fill(); });
  }
  if (online.on) fill(); else box.append(el('p.note', {}, online.OFF));
  return [
    el('div.buttons', {}, button('\u2039 DRIVE', { key: 'o-back', onclick: () => game.show('drive') }), button('REFRESH', { key: 'o-again', onclick: () => look({ key: '' }) })),
    el('h2', {}, 'Online boards'),
    el('div.rows.tight', {},
      choice({ label: 'Track', key: 'o-track', options: boardTracks, value: view.track, onchange: track => look({ track, board: online.usual(track) }) }),
      choice({ label: 'Board', key: 'o-board', options: boards, value: board, onchange: b => look({ board: b }) }),
      choice({ label: 'Version', key: 'o-season', options: online.seasons, value: season, onchange: s => look({ season: s }) })),
    box, driverChip(online, () => look({ key: '' })),
    el('p.note', {}, season === online.season && online.PREVIEW ? online.PREVIEW : 'Every car and every player. Each version of the game starts new boards.'),
  ];
}
