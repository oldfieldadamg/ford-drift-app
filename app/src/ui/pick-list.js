// A list for keys and gamepads: every choice in sight at once. The browser's own list does not hear a gamepad, and could not be seen before it changed something.
import { button, el } from './dom.js';

/** Opens the choices of a <select>. Picking one is as if it had been picked there; Esc or B leaves it as it was. */
export function pickList(select) {
  if (select.disabled || document.querySelector('dialog.pick-list')) return;
  const name = select.getAttribute('aria-label') || 'Pick one', box = el('dialog.ask.pick-list', { 'aria-label': name }), from = select.selectedIndex, list = [];
  let to = from, group;
  for (const o of select.options) {
    const under = o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : undefined;
    if (under !== group) { group = under; if (under) list.push(el('small', {}, under)); }
    list.push(button(o.text, { disabled: o.disabled, 'aria-pressed': o.index === from, onclick: () => { to = o.index; box.close(); } }));
  }
  box.append(el('strong', {}, name), el('div.list', {}, list));
  box.addEventListener('click', e => { if (e.target === box) box.close(); }); // beside it
  box.onclose = () => {
    box.remove();
    select.focus({ preventScroll: true });
    if (to === from) return;
    select.selectedIndex = to;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };
  document.body.append(box);
  box.showModal();
  const now = box.querySelector('[aria-pressed=true]') || box.querySelector('button');
  now?.focus({ preventScroll: true });
  now?.scrollIntoView({ block: 'center' });
}
