// The game can be open in two tabs, each with the whole save in its memory. This joins what both have done, so that the one that writes last does not wipe out the other's progress.
import { HOW } from './catch-up.js';

const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b), number = v => typeof v === 'number' && Number.isFinite(v);
const earned = (b, m, t) => (number(b) && number(m) && number(t) ? Math.max(0, t + m - b) : Math.max(+m || 0, +t || 0)); // what each tab has won or spent counts
const ONE = ['wx', 'gmPick', 'before53', 'before62', 'before72', 'beforeZones', 'sides']; // belong together: never half of each

function join(key, b, m, t) {
  if (same(m, b)) return t;
  if (same(t, b)) return m;
  if (key === 'credits' || key === 'raceWins') return earned(b, m, t);
  if (key === 'stats' && isObject(m) && isObject(t)) return each(m, t, k => (same(m[k], b?.[k]) ? t[k] : earned(b?.[k] ?? 0, m[k] ?? 0, t[k] ?? 0)));
  if (same(t, m)) return m; // only now: a race won in each tab is two
  if (m === undefined || t === undefined) return m ?? t; // taken away in one tab and changed in the other: it stays
  if (!isObject(m) || !isObject(t) || ONE.includes(key)) return m;
  const best = HOW[key];
  return each(m, t, k => {
    const [x, y, z] = [b?.[k], m[k], t[k]];
    if (same(y, x)) return z;
    if (same(z, x)) return y;
    if (y === undefined || z === undefined) return y ?? z;
    if (best) return best({ k: y }, { k: z }).k;
    return isObject(y) && isObject(z) && key !== 'custom' ? join('', x, y, z) : y;
  });
}
function each(m, t, f) { return Object.fromEntries([...new Set([...Object.keys(t), ...Object.keys(m)])].map(k => [k, f(k)]).filter(([, v]) => v !== undefined)); }

/** mine: this tab's save now, before: the same when it was last written, theirs: what the other tab has stored. What only one of them changed is taken from that one; of records both have, the better one. */
export const joinTabs = (before, mine, theirs) => each(mine, theirs, k => join(k, before[k], mine[k], theirs[k]));
