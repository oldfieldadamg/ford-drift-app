// The View part of the tray during a run: zoom and height of the cockpit camera, for each car.
import { UP, ZOOM } from '../render/driver-view.js';
import { button, el, slider } from './dom.js';

const inches = v => (v ? `${v > 0 ? '+' : '\u2212'}${Math.abs(v)} in` : 'Normal'), times = v => (v === 1 ? 'Normal' : `${v.toFixed(2)}x`);

/** seat: from src/seating.js. */
export function seatPage(seat, redraw) {
  if (!seat.cockpit) return [el('div.rows', {}, el('div.field', {}, el('p', {}, 'Zoom and height are for the cockpit camera.'), button('SHOW THE COCKPIT', { key: 'seat-show', onclick: () => { seat.show(); redraw(); } })))];
  const { zoom, up } = seat.now, back = button('BACK TO NORMAL', { key: 'seat-reset', disabled: !seat.changed, onclick: () => { seat.reset(); redraw(); } }), move = change => { seat.set(change); back.disabled = !seat.changed; };
  return [
    el('p.note', {}, `Kept for the ${seat.car}. ${seat.fingers ? 'You can also pinch the picture, or drag it up and down.' : 'You can also scroll on the picture, or drag it up and down.'}`),
    el('div.rows', {},
      slider({ label: 'Zoom', key: 'seat-zoom', min: ZOOM[0], max: ZOOM[1], step: 0.05, value: zoom, show: times, oninput: v => move({ zoom: v }) }),
      slider({ label: 'Height', key: 'seat-up', min: UP[0], max: UP[1], step: 0.5, value: up, show: inches, oninput: v => move({ up: v }) }),
      el('div.field', {}, back)),
  ];
}
