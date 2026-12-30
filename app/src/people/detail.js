// Who of a crowd is drawn in how much detail, and who is dressed like whom. Without a screen, so that the tests can count.
import { company, STRIKING } from '../world/build/people.js';
import { meta } from './read.js';

// Up to which distance from the camera, and how many at most, people are drawn in each level of detail. Further away than the last nobody is drawn. In a crowd the rest are pictures (cards.js).
export const LEVELS = [{ to: 170, most: 5 }, { to: 480, most: 24 }, { to: 1300, most: 50 }, { to: 4500, most: Infinity }], WOODS = 1200;
const BESIDE = 40, SECTOR = Math.cos(60 / 57.3), BEHIND = 3; // from this distance on it counts whether someone is ahead of the camera, that is up to 60 degrees to either side, and how much further away the others count
const CROWD = 90; // from so many fans on there are pictures, and the last level is only for those without one
/** kinds: so many different fans at most, looks: how many pictures of people sitting and standing (where few sit, more stand), share: of the numbers in LEVELS. */
export const MOST = { computer: { kinds: 16, looks: [36, 12], share: 1 }, phone: { kinds: 9, looks: [18, 6], share: 0.5 } };
const PLAIN = 3; // of the pictures so many at least may show the same person, but whoever is STRIKING only one
const STAFF = /^(marshal|medic|fire|guard|shirt|tie)/;

/** The fans take turns if there may be fewer different ones than the track has. */
export function fewer(list, most) {
  const fans = [...new Set(list.map(p => p.who).filter(w => !STAFF.test(w)))];
  if (fans.length <= most) return list;
  const kept = fans.slice(0, most), like = w => meta.people[w].like, now = new Map(fans.map((w, i) => { const same = kept.filter(k => like(k) === like(w)), any = same.length ? same : kept; return [w, i < most ? w : any[i % any.length]]; }));
  return list.map(p => (now.has(p.who) ? { ...p, who: now.get(p.who) } : p));
}

/** In a large crowd everybody is dressed like one of a few dozen, of whom there are pictures for far away. Returns { list, looks: those few } */
export function alike(list, [sitting, standing]) {
  const free = p => !p.job && p.does !== 'flag';
  if (list.filter(free).length < CROWD) return { list, looks: [] };
  const looks = [], some = (from, most) => { const all = from.filter(free), kinds = new Set(all.map(p => p.who)).size, worn = {}, out = []; for (const p of all) if (out.length < most && (worn[p.who] = (worn[p.who] || 0) + 1) <= (STRIKING.has(p.who) ? 1 : Math.max(PLAIN, Math.ceil(most / kinds) + 1))) out.push(p); looks.push(...out); return out; };
  const sit = some(list.filter(p => p.seated), sitting), stand = some(list.filter(p => !p.seated), standing + sitting - sit.length), at = new Map(looks.map((p, i) => [p, i])), around = company();
  looks.forEach(around.add);
  return { looks, list: list.map(p => { const like = free(p) && (p.seated ? sit : stand); if (!like?.length) return p; const { x, z, y, yaw, phase, keen, slope } = p, n = like.length; let k = Math.floor(phase * 997) % n; if (!at.has(p)) for (let i = 0; i < n && around.twin(x, z, like[k].who); i++) k = (k + 1) % n; const o = at.has(p) ? p : like[k]; if (o !== p) around.add({ x, z, who: o.who }); return { ...o, x, z, y: y - p.rise + o.rise, yaw, phase, keen, slope, look: at.get(o) }; }) };
}

/** Gives everybody their level: next, LEVELS.length for nobody or a picture. order: [{ p, card (its number, if there is a picture of them) }]. way: where the camera looks, [x, y] of length 1; who is not ahead of it counts as further away. Returns those who are near enough to count, nearest first. */
export function detail(order, x, y, mountain, share = 1, way) {
  const near = [];
  for (const o of order) { const dx = o.p.x - x, dy = o.p.z - y, far = Math.hypot(dx, dy); o.d = way && far > BESIDE && dx * way[0] + dy * way[1] < far * SECTOR ? far * BEHIND : far; if (o.d < (o.card >= 0 ? LEVELS[2].to : mountain ? WOODS : LEVELS.at(-1).to)) near.push(o); else o.next = LEVELS.length; }
  near.sort((a, b) => a.d - b.d);
  let level = 0, count = 0;
  for (const o of near) {
    while (o.d > LEVELS[level].to || count >= LEVELS[level].most * share) { level++; count = 0; }
    count++;
    o.next = level === 3 && o.card >= 0 ? LEVELS.length : level;
  }
  return near;
}
