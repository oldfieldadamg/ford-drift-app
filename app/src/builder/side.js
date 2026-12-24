// The controls beside the drawing: name, road, picture behind it, import and share, the player's tracks.
import { drawing, roadOf } from '../core/track-card.js';
import { TRACK_THEMES } from '../physics/track-data.js';
import { button, choice, el, slider } from '../ui/dom.js';
import { picture } from '../ui/drive.js';

const SLIDERS = [
  ['width', 'Road width', 'Wider roads are easier to drift.', 120, 360, 10, v => `${v / 10} m`],
  ['size', 'Track size', 'How big the drawing becomes in the game.', 20, 100, 5, v => `${v}%`],
  ['minR', 'Tightest corner', 'Corners tighter than this are rounded off.', 80, 600, 10, v => `${v / 10} m radius`],
  ['smooth', 'Smoothing', 'Takes the wobbles out of a hand-drawn line.', 0, 10, 1, String],
];
const STARS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const metres = m => (m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`);

/** What came out of the drawing: a small picture, the length, and what to look out for. */
export function resultOf({ gen, mpp, stage }) {
  if (!gen) return [el('p.note', {}, stage ? 'Place a start and a finish to see the stage here.' : 'Draw a loop to see the track here.')];
  if (!gen.ok) return [el('p.warn', {}, gen.err)];
  const extra = gen.branches.length, real = mpp && gen.len / gen.map.s * mpp, long = gen.len / 10;
  return [
    picture(drawing(roadOf({ ...gen, width: 200 }))),
    el('div', {}, el('p', {}, el('b', {}, `${stage ? 'Stage' : 'Lap'} of ${metres(long)}`), `, tightest corner ${Math.round(gen.minR / 10)} m${extra ? `, ${extra} extra route${extra > 1 ? 's' : ''}` : ''}`),
      real && el('p', {}, `The real one is ${metres(real)}.${Math.abs(long - real) / real > 0.25 ? ' Track size brings yours closer to it.' : ''}`),
      gen.relaxed && el('p', {}, 'Some corners were too tight and have been rounded off: see the dashed blue line.'),
      gen.warn.map(w => el('p.warn', {}, w))),
  ];
}

/**
 * sketch: from sketch.js. back: { image, strength, tolerance } behind the drawing. own: [{ id, name, stage, broken, shared, from: the driver who shared it }], the player's tracks.
 * act: what the buttons do: { redraw, picture(file), map(), trace(), noPicture(), text(), importText(text), file(file), exportFile(id), code(link), ddc(), drive(id), edit(id), remove(id), fresh(), share(id, on), community() }. pasted: the text in the box.
 * result: the element that resultOf fills.
 */
export function sidePanel({ sketch: s, back, own, act, pasted, tracing, result }) {
  const set = (k, v) => s.set(k, v), changed = () => s.changed();
  const file = (accept, take) => { const i = el('input', { type: 'file', accept, hidden: true }); i.onchange = () => { if (i.files[0]) take(i.files[0]); i.value = ''; }; return i; };
  const image = file('image/*', act.picture), track = file('.json,.txt,.csv,.gpx,.kml,.geojson,application/json,text/plain,application/gpx+xml', act.file);
  const name = el('input', { type: 'text', maxLength: 40, placeholder: 'My Track', 'aria-label': 'Name of the track', key: 'b-name', value: s.name, autocomplete: 'off', oninput: () => { s.name = name.value; changed(); } });
  const text = el('textarea', { key: 'b-text', rows: 3, 'aria-label': 'Share code or track data', placeholder: 'Paste a share code, a link or track data here', spellcheck: false, value: pasted, oninput: () => act.text(text.value) });
  const row = t => el('div.owntrack', {}, el('div', {}, el('b', {}, t.name), t.broken ? el('p.warn', {}, t.broken) : el('small', {}, [t.stage && 'STAGE', t.from && `by ${t.from}`, t.shared && 'shared'].filter(Boolean).join(' \u00b7 '))), el('div.buttons', {},
    !t.broken && [button('DRIVE', { key: `b-drive-${t.id}`, onclick: () => act.drive(t.id) }), button('EDIT', { key: `b-edit-${t.id}`, onclick: () => act.edit(t.id) }), button('EXPORT', { key: `b-export-${t.id}`, onclick: () => act.exportFile(t.id) }),
      !t.from && button(t.shared ? 'UNSHARE' : 'SHARE', { key: `b-share-${t.id}`, 'aria-label': `${t.shared ? 'Unshare' : 'Share'} ${t.name}`, onclick: () => act.share(t.id, !t.shared) })],
    button('DELETE', { key: `b-del-${t.id}`, 'aria-label': `Delete ${t.name}`, onclick: () => act.remove(t.id) })));

  return [
    el('div.field', {}, el('div.top', {}, el('b', {}, 'Name')), name),
    el('div.rows.tight', {},
      choice({ label: 'Scenery', key: 'b-theme', options: TRACK_THEMES, value: s.theme, onchange: v => { s.theme = v; changed(); } }),
      choice({ label: 'Difficulty', key: 'b-stars', options: Object.entries(STARS).map(([k, t]) => [+k, t]), value: s.stars, onchange: v => { s.stars = v; changed(); } })),
    result,
    el('h2', {}, 'Road'),
    el('div.rows', {},
      choice({ label: 'Surface', key: 'b-surf', options: { asphalt: 'Asphalt', dirt: 'Dirt (off-road)' }, value: s.o.surf, help: s.o.surf === 'dirt' && 'Tires leave ruts and dig holes. For every car but the F1.', onchange: v => act.surface(v) }),
      choice({ label: 'Jumps', key: 'b-jumps', options: { none: 'Only those I place', some: 'Some, on the straights', lots: 'Lots' }, value: s.o.jumps, help: s.jumps.length ? `${s.jumps.length} placed by hand.` : 'Pick \u201cPlace jumps\u201d above the drawing to put them where you want.', onchange: v => set('jumps', v) }),
      SLIDERS.map(([k, label, help, min, max, step, show]) => slider({ label, help, key: `b-${k}`, min, max, step, value: s.o[k], show, oninput: v => set(k, v) })),
      !s.stage && slider({ label: 'Start line', help: 'Moves the start along the lap.', key: 'b-start', min: 0, max: 100, step: 5, value: s.o.start, show: v => `${v}%`, oninput: v => set('start', v) }),
      choice({ label: 'Direction', key: 'b-reverse', options: [[false, 'As drawn'], [true, 'The other way round']], value: !!s.o.reverse, onchange: v => set('reverse', v) })),
    el('h2', {}, 'Trace a real track'),
    el('p.note', {}, 'Put a picture or a map behind the drawing and tap along the road. AUTO-TRACE tries to do it for you.'),
    el('div.buttons', {}, button('OPEN A PICTURE', { key: 'b-image', onclick: () => image.click() }), image, button('OPEN THE MAP', { key: 'b-map', onclick: act.map }),
      back.image && [button('AUTO-TRACE', { key: 'b-trace', 'aria-pressed': tracing, onclick: act.trace }), button('REMOVE PICTURE', { key: 'b-noback', onclick: act.noPicture })]),
    back.image && el('div.rows', {},
      slider({ label: 'Picture strength', key: 'b-strength', min: 0.1, max: 1, step: 0.05, value: back.strength, show: v => `${Math.round(v * 100)}%`, oninput: v => { back.strength = v; changed(); } }),
      slider({ label: 'Auto-trace tolerance', help: 'Higher accepts more shades of road.', key: 'b-tolerance', min: 10, max: 110, step: 2, value: back.tolerance, show: String, oninput: v => { back.tolerance = v; } })),
    el('h2', {}, 'Import and share'),
    text,
    el('div.buttons', {}, button('IMPORT TEXT', { key: 'b-import', onclick: () => act.importText(text.value) }), button('IMPORT A FILE', { key: 'b-file', onclick: () => track.click() }), track,
      button('COPY SHARE LINK', { key: 'b-link', onclick: () => act.code(true) }), button('COPY SHARE CODE', { key: 'b-code', onclick: () => act.code(false) }), button('EXPORT', { key: 'b-export', onclick: () => act.exportFile() })),
    el('p.note', {}, 'Files: tracks exported here or in v4.8, GPS routes (GPX, KML, GeoJSON), or a plain list of x, y points.'),
    el('h2', {}, 'My tracks'),
    own.length ? own.map(row) : el('p.note', {}, 'Nothing saved yet.'),
    el('div.buttons', {}, button('NEW TRACK', { key: 'b-new', onclick: act.fresh }), button('START FROM THE DDC TRACK', { key: 'b-ddc', onclick: act.ddc }), button('COMMUNITY TRACKS', { key: 'b-community', onclick: act.community })),
  ];
}
