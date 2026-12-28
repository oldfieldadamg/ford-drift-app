// The button of the lift in the tuner shop, on the part of the screen where the car is. The lift: shop/lift.js.
import { el } from './dom.js';

const ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 13h20l-2-1-3.5-4.5h-9L8.5 11.5 6 12.5zM10 13a2 2 0 0 0 4 0M18 13a2 2 0 0 0 4 0M8 18h16M10 18l12 8M22 18l-12 8M7 26h18"/></svg>'; // a car on a scissor lift

/** Returns { press: what a tap does, show(up) }: up says what the lift does or has done, undefined takes the button away. */
export function liftButton(area) {
  let now;
  const its = { press() {}, show(up) {
    if (up === now) return;
    now = up;
    e.hidden = up === undefined;
    e.classList.toggle('up', !!up);
    e.title = up ? 'Lower the car' : 'Raise the car';
    e.setAttribute('aria-label', e.title);
  } };
  const e = el('button.lift', { key: 'lift', hidden: true, onpointerdown: p => p.stopPropagation(), onclick: () => its.press() }); // a tap on it is not the start of turning the car
  e.innerHTML = ICON;
  area.append(e);
  return its;
}
