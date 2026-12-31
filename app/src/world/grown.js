// Which of the grown trees a kind of country has, and which of their files are there. Without three.js, because solid.js also runs without a screen; core/growth.js loads the files.
import { hasGroves } from './build/groves.js';
import { placeOf } from '../core/layouts.js';
import { REGION } from './region.js';

const files = {};
/** { set, meta, buffer, texture }, or undefined as long as they are not there. */
export const growth = set => files[set];
export const arrived = file => { files[file.set] = file; };

/** theme: of a track, key: its id. Returns the set of files, or undefined for a city. */
export const setFor = (theme, key) => REGION[placeOf(key)] || (['touge', 'minami'].includes(theme) ? 'woods' : !hasGroves(theme) ? undefined : theme === 'dirt' ? 'trees' : 'michigan');

/** What buildWorld() may grow there, if the files have arrived: simple trees without them, or with the setting "Full forest" off. groves: the set. */
export function grownIn(theme, lush = true, key) {
  const set = lush && setFor(theme, key), there = !!set && !!growth(set);
  return { woods: there && set === 'woods', groves: there && set !== 'woods' && set };
}
