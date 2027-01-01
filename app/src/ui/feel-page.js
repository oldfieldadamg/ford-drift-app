// CONTROLLER FEEL: joins a DualSense, and plays every effect by itself. Opened from SETTINGS, Controls.
import { SAMPLES } from '../feel/effects.js';
import { button, el, slider } from './dom.js';
import { HELP } from './settings-help.js';
import { SETTINGS, valueOf } from './settings-list.js';

/** feel: from feel/index.js. game: { opts(), set(key, value), pad() }. closed(): the page is gone. Returns { redraw }. */
export function feelPage(feel, game, closed) {
  const { dual } = feel, box = el('dialog.ask.feel', { 'aria-label': 'Controller feel' }), state = el('p', { role: 'status' }), about = el('p'), tries = el('div.buttons.tries');
  const join = button('CONNECT A DUALSENSE', { key: 'feel-join', onclick: () => dual.ask() }, 'main');
  const bar = key => { const s = SETTINGS.find(x => x.key === key); return slider({ ...s, help: HELP[key], key: `feel-${key}`, value: valueOf(game.opts(), s), oninput: v => game.set(key, v) }); };
  const play = id => { feel.try(feel.trying === id ? null : id); redraw(); };
  function redraw() {
    const pad = game.pad(), ps5 = /0ce6|0df2|dual ?sense/i.test(pad?.id || '');
    state.textContent = dual.on ? `DualSense connected ${dual.air ? 'by Bluetooth' : 'by cable'}: vibration and adaptive triggers.`
      : dual.wrong || (!dual.can ? `This browser can only make a controller vibrate. Adaptive triggers need Chrome or Edge on a computer.${ps5 ? '' : ' They are in the PS5 DualSense only.'}`
        : pad ? `${ps5 ? 'Your DualSense' : 'Your controller'} can vibrate.${ps5 ? ' Connect it here for the adaptive triggers, too.' : ' Adaptive triggers are in the PS5 DualSense only.'}` : 'No controller yet. Press a button on it to wake it up.');
    join.hidden = dual.on || !dual.can;
    about.textContent = feel.trying ? SAMPLES[feel.trying].about : 'Try each one by itself:';
    for (const b of tries.children) b.setAttribute('aria-pressed', String(b.dataset.key === `feel-${feel.trying}`));
  }
  tries.append(...Object.entries(SAMPLES).map(([id, s]) => button(s.name.toUpperCase(), { key: `feel-${id}`, onclick: () => play(id) })));
  box.append(el('strong', {}, 'Controller feel'), state, join, about, tries, bar('rumbleBy'), bar('trigBy'), el('div.buttons', {}, button('DONE', { key: 'feel-done', onclick: () => box.close() })));
  const look = setInterval(redraw, 500); // a controller can wake up or go to sleep at any time
  box.onclose = () => { clearInterval(look); box.remove(); closed(); };
  document.body.append(box);
  redraw();
  box.showModal();
  (join.hidden ? tries.firstChild : join).focus();
  return { redraw };
}
