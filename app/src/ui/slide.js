// Sliders on a touch screen. The browser's own ones take a thumb that only wants to scroll for one that wants to set something. Here a slider moves only when it is pulled sideways, and from where it stands:
// a tap or a swipe up or down that starts on it changes nothing. menu.css keeps fingers off the browser's slider; a device with nothing but a mouse goes on using it, and so do keys and gamepads everywhere.

const PULL = 7, KNOB = 16, WIDE = 140; // px: from here on it is a pull; width of the knob; a shorter slider than this is moved as if it were so long, or a thumb could not set it

/** Where a slider lands that stood at `value` when the pull began. moved, wide: px of the pull and of its track. */
export function pulled({ min, max, step, value: from }, moved, wide) {
  const to = Math.min(max, Math.max(min, from + moved / Math.max(WIDE, wide - KNOB) * (max - min)));
  return Math.min(max, min + Math.round((to - min) / step) * step);
}

/** The slider in a box that listens to fingers. */
export function byThumb(input) {
  const box = document.createElement('span');
  box.className = 'slide';
  box.append(input);
  let held;
  const grown = () => box.getBoundingClientRect().width / box.clientWidth || 1; // the menu is larger on a large screen, see scale.js
  const set = moved => { const was = input.value; input.value = pulled(held, moved / grown(), box.clientWidth); if (input.value !== was) input.oninput(); };
  const pull = e => { held.at = e.clientX; held.on = true; box.setPointerCapture(e.pointerId); };
  box.addEventListener('pointerdown', e => {
    if (e.target === input || held || input.disabled || e.button) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, was: input.value, value: +input.value, min: +input.min, max: +input.max, step: +input.step || 1 };
    if (e.pointerType !== 'mouse') return;
    held.value = held.min + ((e.clientX - box.getBoundingClientRect().left) / grown() - KNOB / 2) / Math.max(1, box.clientWidth - KNOB) * (held.max - held.min); // a mouse beside a touch screen: the knob comes to it, as usual
    pull(e);
    input.focus({ preventScroll: true }); // the arrow keys go on from here
    set(0);
  });
  box.addEventListener('pointermove', e => {
    if (e.pointerId !== held?.id) return;
    const x = Math.abs(e.clientX - held.x);
    if (!held.on && x >= PULL && x > Math.abs(e.clientY - held.y)) pull(e);
    if (held.on) set(e.clientX - held.at);
  });
  for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, e => {
    if (e.pointerId !== held?.id) return;
    const { on, was } = held;
    held = undefined;
    if (on && input.value !== was) input.onchange?.();
  });
  return box;
}
