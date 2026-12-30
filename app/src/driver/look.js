// What the driver wears: designs, colors and the outfit a new player starts with. The save holds it as `outfit` (core/clean-save.js).
/** [id, name]. A design knows three colors, in this order. */
export const HELMETS = [['stripes', 'Center stripes'], ['plain', 'Plain'], ['halo', 'Halo'], ['ring', 'Retro ring'], ['split', 'Half and half'], ['wings', 'Swept wings'], ['arrow', 'Pinstripe arrow'], ['checker', 'Checker fade'], ['shards', 'Shards'], ['carbon', 'Carbon crown']];
export const SUITS = [['stripes', 'Side stripes'], ['plain', 'Plain'], ['yoke', 'Shoulders'], ['sash', 'Sash'], ['blocks', 'Two-tone'], ['chevron', 'Chevron']];
/** [id, name, color of the glass, how much it hides, color of what it mirrors, how strongly]. */
export const VISORS = [['smoke', 'Dark smoke', '#07080a', 0.8, '#ffffff', 1], ['light', 'Light smoke', '#101216', 0.45, '#ffffff', 1], ['clear', 'Clear', '#1c2024', 0.1, '#ffffff', 1], ['blue', 'Blue mirror', '#050a18', 0.9, '#3a78ff', 5], ['gold', 'Gold mirror', '#140c02', 0.9, '#ffb03a', 5], ['red', 'Red mirror', '#160304', 0.9, '#ff4a2c', 5]];

/** To pick from; any other color goes as well. */
export const COLORS = [['Black', '#14161b'], ['Charcoal', '#1a1d24'], ['Gray', '#4d545e'], ['Silver', '#c9ccd1'], ['White', '#f2f2f0'], ['Red', '#c8161d'], ['Orange', '#e8590c'], ['Yellow', '#f2c10f'], ['Lime', '#8fd014'], ['Green', '#0f6b3a'], ['Turquoise', '#12b5a6'], ['Sky blue', '#3a8dde'], ['Royal blue', '#1741b8'], ['Navy', '#1a2f6b'], ['Purple', '#5b2a9d'], ['Pink', '#e64a96'], ['Burgundy', '#6d1024'], ['Sand', '#c9a877']];

export const PARTS = ['helmet', 'suit', 'gloves', 'shoes'];
/** Every part has three colors; helmet and suit also a design, the helmet a visor. */
export const START = Object.freeze({
  helmet: { design: 'stripes', visor: 'smoke', colors: ['#f2f2f0', '#c8161d', '#15171c'] },
  suit: { design: 'stripes', colors: ['#1a1d24', '#c8161d', '#f2f2f0'] },
  gloves: { colors: ['#f2f2f0', '#c8161d', '#15171c'] }, // light, so that the fingers show in a dark cabin
  shoes: { colors: ['#1a1d24', '#c8161d', '#f2f2f0'] },
});

const has = (list, id) => list.some(x => x[0] === id), hex = s => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
/** An outfit with whatever is wrong or missing taken from START. */
export function outfit(saved) {
  const out = {};
  for (const part of PARTS) {
    const from = START[part], own = saved?.[part] || {};
    out[part] = { colors: from.colors.map((c, i) => (hex(own.colors?.[i]) ? own.colors[i].toLowerCase() : c)) };
    if (from.design) out[part].design = has(part === 'helmet' ? HELMETS : SUITS, own.design) ? own.design : from.design;
    if (from.visor) out[part].visor = has(VISORS, own.visor) ? own.visor : from.visor;
  }
  return out;
}
