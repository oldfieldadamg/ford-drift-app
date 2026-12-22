// The online part of the results screen: sends the run, says what became of it, and shows the board. The buttons work all the while.
import { button, el } from '../ui/dom.js';
import { result } from './boards.js';
import { boardTable } from './table.js';

/**
 * runs: from boardsOf(). online: from connecting.js. note: goes below the boards.
 * Returns { said: what became of each run, boards: the tables }, two elements that fill themselves.
 */
export function afterRun(runs, online, note) {
  const said = el('div.said', { role: 'status' }), boards = el('div.boards');
  const parts = runs.map(run => ({ run, line: el('p'), board: el('section', {}, el('h2', {}, `Online: ${run.title}`), el('p.note', {}, 'Loading\u2026')) }));
  const say = (p, text, more) => p.line.replaceChildren(...[runs.length > 1 && el('b', {}, `${p.run.title}: `), text, more && ' ', more].filter(Boolean));
  async function show(p) {
    try {
      const top = await online.scores.top(online.season, p.run.board);
      p.board.lastChild.replaceWith(boardTable(p.run.board, top));
      return top.me;
    } catch (e) { p.board.lastChild.replaceWith(el('p.note', {}, `The board could not be loaded: ${e.message}.`)); return null; }
  }
  async function send(p) {
    say(p, 'Sending the result\u2026');
    try {
      const { sent, before } = await online.scores.post(p.run), me = await show(p), place = me?.rank ? ` You are number ${me.rank}.` : '';
      say(p, sent ? `${before ? 'New online best!' : 'Posted online.'}${place}` : before.v === p.run.v ? `This is your online best.${place}` : `Your online best is ${result(p.run.board, before.v)}, so this run was not posted.${place}`);
    } catch (e) {
      say(p, `Not posted: ${e.message}.`, e.taken ? button('PICK A NAME', { key: 'pick-name', onclick: pick }) : button('TRY AGAIN', { key: 'post-again', onclick: () => send(p) }));
      await show(p);
    }
  }
  const all = async work => { for (const p of parts) await work(p); };
  async function pick() { if (await online.askName()) start(); }
  function start() {
    if (!online.posting) { parts.forEach(p => say(p, '')); said.replaceChildren(el('p', {}, 'Posting is off, so this run was not sent. Settings > Game turns it on.')); all(show); return; }
    if (!online.name) { said.replaceChildren(el('p', {}, 'Pick a driver name to post this run online.'), button('PICK A NAME', { key: 'pick-name', onclick: pick })); all(show); return; }
    said.replaceChildren(...parts.map(p => p.line));
    all(send);
  }
  boards.append(...parts.map(p => p.board), ...(note ? [el('p.note', {}, note)] : []));
  start();
  return { said, boards };
}
