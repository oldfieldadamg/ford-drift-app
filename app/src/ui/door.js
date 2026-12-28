// The way into a page that is only downloaded when it is opened. Until it is there, "Loading" stands for it.
import { el } from './dom.js';

/** load(): resolves to the page, a function (game, redraw, ...more) that gives its elements. what: such as "The garage". */
export function door(load, what) {
  let page;
  return (game, redraw, ...more) => {
    if (page) return page(game, redraw, ...more);
    const said = el('p.note.said', { role: 'status' }, 'Loading');
    load().then(p => { page = p; if (said.isConnected) redraw(true); }, e => { console.info(e); said.textContent = `${what} could not be loaded. Check your connection and open it again.`; });
    return [said];
  };
}
