// Keys and gamepad: they drive the car, or they move through whatever menu, panel or question is open.
import { createGamepad } from '../input/gamepad.js';
import { createKeyboard } from '../input/keyboard.js';
import { createFocus } from './focus.js';
import { namePad } from './pad-hints.js';

const WITH_PANEL = ['pause', 'restart', 'restarthint', 'camera']; // these also work while the pause panel is open
export const asking = () => !!document.querySelector('dialog[open]');

/** menuBox, builderBox, panelBox, liveBox: their elements. replay: the drone replay, which covers everything else. bookends: the shots before and after a run. live: the tuning during a run. builder: the Track Builder's page, which lies over the menu. does(name): what a key does during a run. always: { name: action } for the keys that work everywhere. truck, curve, onUse, onLost: see createGamepad(). */
export function createNavigation({ replay, menu, menuBox, builder, builderBox, panel, panelBox, bookends, live, liveBox, does, nav = navigator, always, truck, curve, onUse, onLost }) {
  const focus = createFocus(window, () => (replay.open ? replay.box : bookends.now ? bookends.box : panel.open && builder.open ? panelBox : builder.open ? builderBox : menu.open ? menuBox : panel.open ? panelBox : live.open ? liveBox : null));
  const fromKeys = name => {
    if (asking()) return;
    if (Object.hasOwn(always, name)) always[name]();
    else if (bookends.now) bookends.key(name); else if (replay.open) { if (name === 'pause') replay.close(); } else if (builder.open) { if (name === 'pause' && !panel.open) builder.leave(); } else if (menu.open) { if (name === 'pause' && !panel.open) menu.leave(); } else if (!panel.open || (WITH_PANEL.includes(name) && panel.main)) does(name);
  };
  const onPad = { // in the menu, a panel or a question
    ok() { if (!focus.press()) focus.move('down'); },
    back() { if (!focus.cancel()) fromKeys('pause'); },
    go() { if (menu.open && !builder.open && !panel.open && !replay.open && !asking()) menu.go(); else fromKeys('pause'); }, // START: drives, from every page
    before() { if (menu.open && !builder.open && !asking()) menu.turn(-1); }, after() { if (menu.open && !builder.open && !asking()) menu.turn(1); },
  };
  const keys = createKeyboard(window, fromKeys), pad = createGamepad(nav, fromKeys, {
    inMenu: () => replay.open || bookends.now || menu.open || panel.open || live.open || asking(), truck, curve, onUse(id) { namePad(id); onUse(); }, onLost, onScroll: focus.scroll,
    onMenu(name) {
      document.body.classList.add('padded'); // shows where the focus is
      if (onPad[name]) onPad[name](); else focus.move(name);
    },
  });
  for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, e => { if (e.isTrusted) document.body.classList.remove('padded'); }, true); // the names of its buttons go when it is put down
  return { keys, pad };
}
