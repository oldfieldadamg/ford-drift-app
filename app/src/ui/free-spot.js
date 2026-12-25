// Where a small card can stand during a run on a phone. Readouts and controls move with the player's settings, so it looks for room each time.

const STEP = 4, GAP = 4;
const meet = (a, b, gap = 0) => a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap;
/** The middle of the road, where the player's car is seen: only if there is no room elsewhere. */
const road = ({ left, top, right, bottom }) => ({ left: left + (right - left) * 0.34, right: left + (right - left) * 0.66, top: top + (bottom - top) * 0.42, bottom: top + (bottom - top) * 0.88 });

/**
 * The free place nearest to `near`, at the left or right edge or in the middle: { x, y }, or undefined if the screen is full.
 * size: { width, height } of the card. area: the screen without its notch. taken: rectangles it may not touch. now: where it stands, kept while that is free.
 */
export function freeSpot({ width, height }, area, taken, near, now) {
  const at = (x, y) => ({ left: x, top: y, right: x + width, bottom: y + height });
  const inside = r => r.left >= area.left && r.right <= area.right && r.top >= area.top && r.bottom <= area.bottom;
  const free = r => inside(r) && !taken.some(t => meet(r, t, GAP));
  if (now && free(at(now.x, now.y))) return now;
  const view = road(area);
  let best, least = Infinity;
  for (const x of new Set([area.left, area.right - width, (area.left + area.right - width) / 2])) {
    for (let y = area.top; y + height <= area.bottom; y += STEP) {
      const r = at(x, y), cost = Math.abs(y - near.y) + Math.abs(x - near.x) / 2 + (meet(r, view) ? 1e4 : 0);
      if (cost < least && free(r)) { least = cost; best = { x, y }; }
    }
  }
  return best;
}

const PARTS = '#hud > .hp, #hMap, #hTree, #touch :is(.tb, .tbar, .tstick, .thint, button), .rotate, #fps';
/** Everything on screen that a card may not cover, with the lines where messages appear, also while there is none. self: the card that asks. */
export function takenPlaces(page = document, self) {
  const rects = [...page.querySelectorAll(PARTS)].filter(e => e !== self && e.checkVisibility({ visibilityProperty: true })).map(e => e.getBoundingClientRect()).filter(r => r.width > 1 && r.height > 1);
  for (const [id, height] of [['toast', 36], ['note', 24]]) {
    const r = page.getElementById(id)?.getBoundingClientRect();
    if (!r) continue;
    const middle = (r.left + r.right) / 2, half = Math.max(r.width, 350) / 2;
    rects.push({ left: middle - half, right: middle + half, top: r.top, bottom: Math.max(r.bottom, r.top + height) });
  }
  return rects;
}
