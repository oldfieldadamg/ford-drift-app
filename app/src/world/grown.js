// Which of the grown trees (core/growth.js) a kind of country has.
import { growth } from '../core/growth.js';
import { hasGroves } from './build/groves.js';

/** theme: of a track. Returns the set of files, or undefined for a city. */
export const setFor = theme => (['touge', 'minami'].includes(theme) ? 'woods' : hasGroves(theme) ? 'trees' : undefined);

/** What buildWorld() may grow there, if the files have arrived: simple trees without them, or with the setting "Full forest" off. */
export function grownIn(theme, lush = true) {
  const set = lush && setFor(theme), there = !!set && !!growth(set);
  return { woods: there && set === 'woods', groves: there && set === 'trees' };
}
