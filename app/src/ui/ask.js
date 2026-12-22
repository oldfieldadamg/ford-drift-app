// A small question over everything: yes or no, or one line of text. The browser's own boxes would end full screen on phones.
import { button, el } from './dom.js';

/** Resolves to true (or the text, when `text` is given), or to undefined when the player backs out. */
export function ask({ title, detail = '', ok = 'OK', cancel = 'CANCEL', text, danger = false }) {
  return new Promise(done => {
    const input = text == null ? null : el('input', { type: 'text', maxLength: 24, 'aria-label': title, autocomplete: 'off' }), box = el('dialog.ask', { 'aria-label': title });
    let answer;
    const yes = () => { answer = input ? input.value : true; box.close(); };
    if (input) { input.value = text; input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); yes(); } }; }
    box.append(...[el('strong', {}, title), detail && el('p', {}, detail), input, el('div.buttons', {}, cancel && button(cancel, { onclick: () => box.close() }), button(ok, { onclick: yes }, danger ? 'danger' : 'main'))].filter(Boolean));
    box.onclose = () => { box.remove(); done(answer); };
    document.body.append(box);
    box.showModal();
    (input || box.querySelector(danger ? 'button' : 'button.main')).focus();
    input?.select();
  });
}
