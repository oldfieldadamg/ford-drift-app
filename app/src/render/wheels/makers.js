// Which function makes which wheel.
import { bbsrs } from './bbsrs.js';
import { equip01, equip03, equip40 } from './equip.js';
import { xr4 } from './longchamp.js';
import { meister } from './meister.js';
import { rpf1 } from './rpf1.js';
import { te37 } from './te37.js';
import { watanabe } from './watanabe.js';

const MAKERS = { te37, te37v: te37, te37g: te37, watanabe, rpf1, bbsrs, meister, equip01, equip03, equip40, xr4 };
/** A wheel in millimetres: see te37() for the size and for what comes back. more: further parts, [['metal' or 'plain', skin, colour], ...]. */
export const makeWheel = size => MAKERS[size.style](size);
/** Which pictures of letters.js each wheel's letters (in white, coloured to show on the paint) and stickers (in their own colours) use. */
export const PRINTS = { te37: { letters: 'splus', stickers: 'stickers' }, te37v: { letters: 'splus', stickers: 'stickers' }, te37g: { letters: 'gravel', stickers: 'gravel' }, rpf1: { letters: 'enkei' }, bbsrs: { stickers: 'bbs' }, meister: { letters: 'work' }, watanabe: {}, equip01: { stickers: 'equip' }, equip03: { stickers: 'equip' }, equip40: { stickers: 'equip' }, xr4: { stickers: 'xr4' } };
