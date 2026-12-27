// Which of the grown trees a kind of country has, and which of their files are there. Without three.js, because solid.js also runs without a screen; core/growth.js loads the files.
import { hasGroves } from './build/groves.js';

const files = {};
/** { set, meta, buffer, texture }, or undefined as long as they are not there. */
export const growth = set => files[set];
export const arrived = file => { files[file.set] = file; };

/** theme: of a track. Returns the set of files, or undefined for a city. */
export const setFor = theme => (['touge', 'minami'].includes(theme) ? 'woods' : hasGroves(theme) ? 'trees' : undefined);

/** What buildWorld() may grow there, if the files have arrived: simple trees without them, or with the setting "Full forest" off. */
export function grownIn(theme, lush = true) {
  const set = lush && setFor(theme), there = !!set && !!growth(set);
  return { woods: there && set === 'woods', groves: there && set === 'trees' };
}
