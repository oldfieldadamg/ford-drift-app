// The front wheels from above with the steering all the way over to the left, under the slider for Ackermann: the angle of each, and as a dashed tire where the one that turns less would stand if both turned alike.
import { AT } from '../physics/ackermann.js';
import { el } from './dom.js';

const X = { inside: 62, outside: 258 }, Y = 42, LONG = 78, WIDE = 27, REACH = 62; // the tires as large beside each other as on the road: 25 cm wide, 64 cm high, 1.6 m apart
const deg = v => `${v.toFixed(1)}\u00b0`;
/** The angle of both wheels, degrees, when they stand this many degrees apart: the one that turns further is at the lock. */
export const wheelsAt = gap => ({ inside: AT + Math.min(gap, 0), outside: AT - Math.max(gap, 0) });
const words = gap => (gap > 0 ? 'inside turns more' : gap < 0 ? 'outside turns more' : 'both turn alike');
const tip = (x, a) => `${(x - Math.sin(a / 57.2958) * REACH).toFixed(1)} ${(Y - Math.cos(a / 57.2958) * REACH).toFixed(1)}`;
/** What is in the picture for so many degrees. */
export function drawn(gap) {
  const at = wheelsAt(gap), less = gap < 0 ? 'inside' : 'outside', tire = (name, a, kind) => `<rect class="${kind}" x="${X[name] - WIDE / 2}" y="${Y - LONG / 2}" width="${WIDE}" height="${LONG}" rx="7" transform="rotate(${-a.toFixed(2)} ${X[name]} ${Y})"/>`;
  const wheel = name => `${tire(name, at[name], 'tire')}<path class="tread" transform="rotate(${-at[name].toFixed(2)} ${X[name]} ${Y})" d="M${X[name]} ${Y - LONG / 2 + 5}v${LONG - 10}"/><text x="${X[name]}" y="104">${name === 'inside' ? 'Inside' : 'Outside'} ${deg(at[name])}</text>`;
  return `<path class="axle" d="M${X.inside} ${Y}H${X.outside}"/>${gap ? `<path class="gap" d="M${X[less]} ${Y}L${tip(X[less], AT)}A${REACH} ${REACH} 0 0 1 ${tip(X[less], at[less])}Z"/>` : ''}${wheel('inside')}${wheel('outside')}${gap ? tire(less, AT, 'even') : ''}<text class="much" x="160" y="33">${deg(Math.abs(gap))}</text><text x="160" y="60">${words(gap)}</text>`;
}
/** stock, full: how far apart the wheels of this car stand as it left the factory, and with true Ackermann. Returns the drawing; show(gap) moves it. */
export function ackermannView(gap, stock, full) {
  const picture = el('div.wheels', { role: 'img' }), view = el('div.ackermann', {}, picture, el('small', {}, `Stock ${deg(stock)}. True Ackermann ${deg(full)}.`));
  view.show = now => {
    const at = wheelsAt(now);
    picture.innerHTML = `<svg viewBox="0 0 320 110" aria-hidden="true">${drawn(now)}</svg>`;
    picture.setAttribute('aria-label', `Front wheels from above at full lock: inside ${deg(at.inside)}, outside ${deg(at.outside)}, ${words(now)}`);
  };
  view.show(gap);
  return view;
}
