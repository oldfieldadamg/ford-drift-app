// The page with the best times on this device, reached from DRIVE, and the same table on the results.
import { clearBoard, deviceBoard, deviceBoards, placeOf, usualBoard } from '../core/device-boards.js';
import { lapTime } from '../core/format.js';
import { v27GM } from '../physics/settings.js';
import { ask } from './ask.js';
import { button, choice, el } from './dom.js';
import { isRoad, trackName } from './drive.js';

/** mine: the entry to mark. */
export function bestTable(save, key, mine) {
  const list = deviceBoard(save, key);
  if (!list.length) return el('p.note', {}, 'No times yet. Finish a run to set one.');
  return el('table.board', {}, el('tr', {}, ['#', 'Driver', 'Car', 'Time'].map(t => el('th', {}, t))), list.map((e, i) => el(`tr${e === mine ? '.me' : ''}`, {},
    el('td', {}, String(i + 1)), el('td', {}, String(e.n || 'Driver')), el('td', {}, String(e.car || ''), e.dr && el('small', {}, String(e.dr).toUpperCase())), el('td', {}, el('b', {}, lapTime(e.t)), placeOf(e) && el('small', {}, placeOf(e))))));
}

export function bestsPage(game, redraw, view) {
  const { sim, choice: { track, mode, practice } } = game, { save } = sim, open = isRoad(track, sim), boards = deviceBoards(track, open);
  if (view.of !== `${mode} ${track}`) Object.assign(view, { of: `${mode} ${track}`, key: usualBoard(track, open, { ...v27GM({ save: structuredClone({ gm: save.gm }) }), mode, ...(practice && { taLaps: 0 }) }) });
  if (!Object.hasOwn(boards, view.key)) [view.key] = Object.keys(boards);
  const { key } = view, size = k => deviceBoard(save, k).length;
  return [
    el('div.buttons', {}, button('\u2039 DRIVE', { key: 'd-back', onclick: () => game.show('drive') })),
    el('h2', {}, `Best times: ${trackName(track, sim)}`),
    choice({ label: 'Board', key: 'd-board', options: Object.fromEntries(Object.entries(boards).map(([k, t]) => [k, `${t} (${size(k)})`])), value: key, onchange: k => { view.key = k; redraw(); } }),
    el('div.boards', { role: 'region', 'aria-label': 'Best times' }, bestTable(save, key)),
    size(key) > 0 && el('div.buttons', {}, button('CLEAR THIS BOARD', { key: 'd-clear', onclick: async () => {
      if (!await ask({ title: 'Clear this board?', detail: boards[key], ok: 'CLEAR', danger: true })) return;
      clearBoard(save, key);
      game.changed();
      redraw();
    } })),
    el('p.note', {}, 'The ten best times, kept on this device. Every car counts.'),
  ];
}
