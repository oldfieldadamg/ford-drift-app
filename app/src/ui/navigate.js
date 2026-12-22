// Keys and gamepad: they drive the car, or they move through whatever menu, panel or question is open.
import { createGamepad } from '../input/gamepad.js';
import { createKeyboard } from '../input/keyboard.js';
import { createFocus } from './focus.js';

const WITH_PANEL = ['pause', 'restart', 'camera']; // these also work while the pause panel is open
export const asking = () => !!document.querySelector('dialog[open]');

/** menuBox, panelBox: their elements. does(name): what a key does during a run. always: { name: action } for the keys that work everywhere. */
export function createNavigation({ menu, menuBox, panel, panelBox, does, always }) {
  const focus = createFocus(window, () => (menu.open ? menuBox : panel.open ? panelBox : null));
  const fromKeys = name => {
    if (asking()) return;
    if (Object.hasOwn(always, name)) always[name]();
    else if (menu.open) { if (name === 'pause' && !panel.open) menu.leave(); } else if (!panel.open || (WITH_PANEL.includes(name) && panel.main)) does(name);
  };
  const onPad = { // in the menu, a panel or a question
    ok() { if (!focus.press()) focus.move('down'); },
    back() { if (!focus.cancel()) fromKeys('pause'); },
    before() { if (menu.open && !asking()) menu.turn(-1); }, after() { if (menu.open && !asking()) menu.turn(1); },
  };
  const keys = createKeyboard(window, fromKeys), pad = createGamepad(navigator, fromKeys, () => menu.open || panel.open || asking(), name => {
    document.body.classList.add('padded'); // shows where the focus is
    if (onPad[name]) onPad[name](); else focus.move(name);
  });
  return { keys, pad };
}
