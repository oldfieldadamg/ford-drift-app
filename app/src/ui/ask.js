// A small question over everything: yes or no, or one line of text. The browser's own boxes would end full screen on phones.
import { button, el } from './dom.js';

/**
 * Resolves to true (or the text, when `text` is given), or to undefined when the player backs out.
 * most: characters in the text. check(text): what is wrong with it, or nothing; it may take a moment.
 */
export function ask({ title, detail = '', ok = 'OK', cancel = 'CANCEL', text, most = 24, check, danger = false }) {
  return new Promise(done => {
    const input = text == null ? null : el('input', { type: 'text', maxLength: most, 'aria-label': title, autocomplete: 'off' }), box = el('dialog.ask', { 'aria-label': title });
    const wrong = el('p.warn', { role: 'alert' }), go = button(ok, { onclick: () => yes() }, danger ? 'danger' : 'main');
    let answer;
    async function yes() {
      if (check) {
        if (go.disabled) return;
        go.disabled = true;
        wrong.textContent = '';
        const why = await check(input.value);
        go.disabled = false;
        if (!box.open) return; // the player went back
        if (why) { wrong.textContent = why; input.focus(); return; }
      }
      answer = input ? input.value : true;
      box.close();
    }
    if (input) { input.value = text; input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); yes(); } }; }
    box.append(...[el('strong', {}, title), detail && el('p', {}, detail), input, check && wrong, el('div.buttons', {}, cancel && button(cancel, { onclick: () => box.close() }), go)].filter(Boolean));
    box.onclose = () => { box.remove(); done(answer); };
    document.body.append(box);
    box.showModal();
    (input || box.querySelector(danger ? 'button' : 'button.main')).focus();
    input?.select();
  });
}
