// Four meters, one for each tyre, seen from above. How large a tyre is drawn is the load on it; it fills with the share of its grip that it uses, and turns red when there is no more.
// As in Forza, whose circles grow with the grip a tyre has while a line shows what is asked of it, and in the four circles of Gran Turismo 5. Sources: docs/tyre-meters.md.
import { clamp } from '../physics/util.js';

export const METER = {
  near: 0.85, // from here on the meter is yellow: 61% of the slip at which a tyre holds most
  full: 0.99, // and from here on red: 90% of that slip. The last hundredth of the grip takes as much slip again as a tenth of it in the middle
  up: 0.04,   // of a standing wheel's load: less than this, and the wheel hangs in the air
  most: 2,    // times that load: the largest tyre that is drawn
};
const AT = [[36, 15], [12, 15], [36, 47], [12, 47]], WIDE = 11, HIGH = 20; // wheels as in the physics: front right, front left, back right, back left
export const BOX = [0, 0, 48, 62];

/** What each tyre does now: { load: against a car's standing wheel, used: share of its grip, 0 to 1, state: '', 'near', 'full' or 'up' }, and turned: how far the front wheels are turned to the right, rad. null: this driving model has no four tyres. */
export function tyresNow(c) {
  const all = c.crawl ? { load: c.crawl.hubs.map(h => h.load), used: c.crawl.hubs.map(h => h.uses || 0), rest: c.crawl.hubs.reduce((sum, h) => sum + h.load, 0) / 4, turned: -(c.crawl.steer || 0) } : c.w46?.slip && (c.s46 || c.air) && { ...c.w46, used: c.w46.slip.map(gripUsed), turned: c.d46 || 0 };
  if (!all) return null;
  const rest = c.crawl ? c.crawl.truck?.mass * 9.81 / 4 || all.rest || 1 : all.rest;
  return { turned: all.turned, tyres: all.load.map((N, i) => { const load = c.air ? 0 : N / rest, used = load < METER.up ? 0 : Math.min(1, all.used[i]); return { load, used, state: load < METER.up ? 'up' : used >= METER.full ? 'full' : used >= METER.near ? 'near' : '' }; }) };
}
/** Share of its grip that a tyre uses at a slip, 1: the one at which it holds most. The curve of road.js, along and across together. Beyond it the tyre slides: it has given all it had. */
export const gripUsed = s => (s >= 1 ? 1 : 1 - (1 - s) ** 2);

/** The drawing. show(now, dt) moves it. */
export function createTyreMeters(svg) {
  svg.setAttribute('viewBox', BOX.join(' '));
  svg.innerHTML = AT.map(([x, y]) => `<g transform="translate(${x} ${y})"><g><rect class="t" x="${-WIDE / 2}" y="${-HIGH / 2}" width="${WIDE}" height="${HIGH}" rx="3"/><rect class="u" x="${1.2 - WIDE / 2}" width="${WIDE - 2.4}" rx="2"/></g></g>`).join('');
  const drawn = [...svg.querySelectorAll('g > g')].map(g => ({ g, fill: g.querySelector('.u'), load: 1, used: 0, state: '', holds: 0 }));
  return (now, dt = 1) => {
    now.tyres.forEach((t, i) => {
      const d = drawn[i], k = 1 - Math.exp(-dt * 14);
      d.load += (t.load - d.load) * k; d.used += (t.used - d.used) * k;
      d.holds = t.state === 'full' ? 0.15 : d.holds - dt; // a wheel under ABS is at its limit several times a second: that would flicker
      const state = t.state !== 'up' && d.holds > 0 ? 'full' : t.state, size = 0.55 + 0.45 * clamp(d.load, 0, METER.most), high = (HIGH - 2.4) * (state === 'full' ? 1 : d.used);
      if (d.state !== state) { d.state = state; d.g.setAttribute('class', state); }
      d.g.setAttribute('transform', `rotate(${i < 2 ? clamp(now.turned * 115, -40, 40).toFixed(0) : 0}) scale(${size.toFixed(2)})`); // turned twice as far as the real wheels, to be seen at this size
      d.fill.setAttribute('height', high.toFixed(1)); d.fill.setAttribute('y', (HIGH / 2 - 1.2 - high).toFixed(1));
    });
  };
}
