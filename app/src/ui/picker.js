// Car, track, race type and weather pickers in the pause panel, until the menu exists (slice 7). Also the two phone settings a player needs first.
import { CARS, MODES, TRACKS, choose, modesFor } from '../core/choose.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';

const FIXED = ['drag', 'offroad']; // tracks with a race type of their own

function picker(root, name, label, options, now) {
  const s = document.createElement('select'), box = document.createElement('label');
  s.name = name;
  s.append(...Object.entries(options).map(([id, text]) => new Option(text, id, false, id === now)));
  box.append(label, s);
  root.append(box);
  return s;
}

/** saved: the player's own cars, { id: name }. open(choice, what) is called when the player picks something and says whether it worked. The page address follows, so it can be shared. Returns { pick(name, value) }, the same from a button. */
export function createPicker(root, first, saved, open) {
  const values = c => ({ car: c.car, track: c.track, mode: c.mode, sky: c.weather.sky, tod: c.weather.tod });
  let shown = values(first);
  const all = Object.fromEntries([
    ['car', 'Car', { ...CARS, ...Object.fromEntries(Object.entries(saved).map(([id, name]) => [id, `${name} (yours)`])) }],
    ['track', 'Track', TRACKS], ['mode', 'Race type', MODES], ['sky', 'Weather', V26_SKY], ['tod', 'Time of day', V26_TOD],
  ].map(([name, label, options]) => [name, picker(root, name, label, options, shown[name])]));
  const settle = () => {
    for (const [name, s] of Object.entries(all)) { s.value = shown[name]; s.disabled = false; }
    for (const o of all.mode.options) o.disabled = !modesFor(shown.track).includes(o.value);
  };
  settle();
  async function changed(name) {
    const s = all[name];
    s.blur(); // the arrow keys drive again
    const q = new URLSearchParams(location.search);
    for (const [n, p] of Object.entries(all)) q.set(n, p.value);
    if (name === 'track' && (FIXED.includes(s.value) || FIXED.includes(shown.track))) q.delete('mode');
    for (const p of Object.values(all)) p.disabled = true;
    const choice = choose(q, null, saved);
    if (await open(choice, name)) {
      shown = values(choice);
      q.set('mode', shown.mode);
      history.replaceState(null, '', `?${q}${location.hash}`);
    }
    settle(); // after a failure the old choice, so the same one can be picked again
  }
  for (const [name, s] of Object.entries(all)) s.addEventListener('change', () => changed(name));
  return { pick(name, value) { all[name].value = value; return changed(name); } };
}

/** Steering and screen layout, for phones. changed() is called after a change to opts. */
export function createPhoneSettings(root, opts, changed) {
  const add = (key, label, options, now) => picker(root, key, label, options, now).addEventListener('change', e => { opts()[key] = e.target.value; e.target.blur(); changed(key); });
  add('steerMode', 'Steering', { tilt: 'Turn the phone', stick: 'Drag your thumb', buttons: 'Buttons' }, opts().steerMode || 'stick');
  add('hudStyle', 'Screen layout', { clean: 'Clean', top: 'Speed at the top', min: 'Minimal', classic: 'Classic' }, opts().hudStyle || 'clean');
}
