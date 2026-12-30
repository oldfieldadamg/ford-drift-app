// Who of a crowd is drawn in how much detail, and who is dressed like whom. Without a screen, so that the tests can count.
import { meta } from './read.js';

// Up to which distance from the camera, and how many at most, people are drawn in each level of detail. Further away than the last nobody is drawn. In a crowd the rest are pictures (cards.js).
export const LEVELS = [{ to: 170, most: 5 }, { to: 480, most: 24 }, { to: 1300, most: 50 }, { to: 4500, most: Infinity }], WOODS = 1200;
const CROWD = 90; // from so many fans on there are pictures, and the last level is only for those without one
/** kinds: so many different fans at most, looks: how many pictures of people sitting and standing, share: of the numbers in LEVELS. */
export const MOST = { computer: { kinds: 16, looks: [36, 12], share: 1 }, phone: { kinds: 9, looks: [18, 6], share: 0.5 } };
const PLAIN = 3, STRIKING = new Set(['m04', 'm05', 'm18', 'suit', 'plaid']); // whoever one recognizes again comes only once among the pictures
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
  const sit = some(list.filter(p => p.seated), sitting), stand = some(list.filter(p => !p.seated), standing), at = new Map(looks.map((p, i) => [p, i]));
  return { looks, list: list.map(p => { const like = free(p) && (p.seated ? sit : stand); if (!like?.length) return p; const o = at.has(p) ? p : like[Math.floor(p.phase * 997) % like.length], { x, z, y, yaw, phase, keen, slope } = p; return { ...o, x, z, y: y - p.rise + o.rise, yaw, phase, keen, slope, look: at.get(o) }; }) };
}

/** Gives everybody their level: next, LEVELS.length for nobody or a picture. order: [{ p, card (its number, if there is a picture of them) }]. Returns those who are near enough to count, nearest first. */
export function detail(order, x, y, mountain, share = 1) {
  const near = [];
  for (const o of order) { o.d = Math.hypot(o.p.x - x, o.p.z - y); if (o.d < (o.card >= 0 ? LEVELS[2].to : mountain ? WOODS : LEVELS.at(-1).to)) near.push(o); else o.next = LEVELS.length; }
  near.sort((a, b) => a.d - b.d);
  let level = 0, count = 0;
  for (const o of near) {
    while (o.d > LEVELS[level].to || count >= LEVELS[level].most * share) { level++; count = 0; }
    count++;
    o.next = level === 3 && o.card >= 0 ? LEVELS.length : level;
  }
  return near;
}
