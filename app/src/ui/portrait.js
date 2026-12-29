// The small pictures of the cars, all in one file made by tools/car-cards.mjs, for the GARAGE and the list of cars on DRIVE. Fetched when the first one is shown.
import cards from '../../data/car-cards.webp';
import { CARS } from '../core/choose.js';
import { el } from './dom.js';

/** The picture of a car of the game; undefined for one the player made. */
export function portrait(id) {
  const all = Object.keys(CARS), at = all.indexOf(id);
  return at < 0 ? undefined : el('span.portrait', { 'aria-hidden': 'true', style: `background:url("${cards}") 0 ${at / (all.length - 1) * 100}%/100% auto` });
}
