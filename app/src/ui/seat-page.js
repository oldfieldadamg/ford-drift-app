// The View part of the tray during a run: zoom and height of the cockpit camera, for each car. A thin see-through bar along the top (.viewing in menu.css), over the roof of the car.
import { UP, ZOOM } from '../render/driver-view.js';
import { button, el, slider } from './dom.js';

const inches = v => (v ? `${v > 0 ? '+' : '\u2212'}${Math.abs(v)} in` : 'Normal'), times = v => (v === 1 ? 'Normal' : `${v.toFixed(2)}x`);

/** seat: from src/seating.js. */
export function seatPage(seat, redraw) {
  if (!seat.cockpit) return [el('div.rows', {}, el('div.field', {}, el('p', {}, 'Zoom and height are for the cockpit camera.'), button('SHOW THE COCKPIT', { key: 'seat-show', onclick: () => { seat.show(); redraw(); } })))];
  const { zoom, up } = seat.now, hint = el('p.note', {}, `Or ${seat.fingers ? 'pinch' : 'scroll on'} the picture, and drag it up or down. Kept for the ${seat.car}.`);
  const back = button('BACK TO NORMAL', { key: 'seat-reset', onclick: () => { seat.reset(); redraw(); } }), marks = () => { back.disabled = !seat.changed; hint.hidden = seat.changed; };
  const move = change => { seat.set(change); marks(); };
  marks();
  return [
    el('div.rows', {},
      slider({ label: 'Zoom', key: 'seat-zoom', min: ZOOM[0], max: ZOOM[1], step: 0.05, value: zoom, show: times, oninput: v => move({ zoom: v }) }),
      slider({ label: 'Height', key: 'seat-up', min: UP[0], max: UP[1], step: 0.5, value: up, show: inches, oninput: v => move({ up: v }) }),
      el('div.field', {}, back)),
    hint,
  ];
}
