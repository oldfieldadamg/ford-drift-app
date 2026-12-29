// Some car files have their brake calipers saved as part of a wheel, so they went round with it. This takes them off: they become cal0 to cal3, which steer but do not turn.
import { withPoints } from '../app/src/core/lighter.js';

const CALIPER = /calliper|caliper/i;

/** parts: of a car. names(part): the file's own material name of each triangle of a wheel, if it has them. Returns the parts, with the calipers on their own. */
export function standing(parts, names) {
  return parts.flatMap(part => {
    const i = /^wheel(\d)$/.exec(part.name)?.[1], cal = i && names?.(part)?.map(n => CALIPER.test(n));
    if (!cal?.includes(true)) return [part];
    const only = own => withPoints(part, part.idx.filter((_, j) => cal[Math.floor(j / 3)] === own));
    return [only(false), { ...only(true), name: `cal${i}` }];
  });
}
