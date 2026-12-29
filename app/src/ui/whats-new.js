// The popup with what is new, once after each update and from SETTINGS.
import { VERSION } from '../core/version.js';
import { button, el } from './dom.js';

/** Resolves when the player has read it. The texts are only downloaded for the first visit after an update; without a connection there is no popup. */
export async function whatsNew() {
  const news = await import('../../data/whats-new.json').then(m => m.default, e => console.info(e));
  if (!news) return;
  await new Promise(done => {
    const box = el('dialog.ask.news', { 'aria-label': 'What\u2019s new' }, el('strong', {}, `What\u2019s new in ${VERSION}`), el('ul', {}, news[VERSION].map(([title, text]) => el('li', {}, el('b', {}, title), text))), el('div.buttons', {}, button('LET\u2019S DRIVE', { onclick: () => box.close() }, 'main')));
    box.onclose = () => { box.remove(); done(); };
    document.body.append(box);
    box.showModal();
    box.scrollTop = 0;
  });
}
