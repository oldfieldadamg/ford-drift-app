// Car, track and weather pickers in the corner, until the menu exists (slice 7).
import { CARS, TRACKS, choose } from '../core/choose.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';

/** saved: the player's own cars, { id: name }. open(choice, what) is called when the player picks something and says whether it worked. The page address follows, so it can be shared. */
export function createPicker(root, first, saved, open) {
  const lists = {
    car: [{ ...CARS, ...Object.fromEntries(Object.entries(saved).map(([id, name]) => [id, `${name} (yours)`])) }, first.car, 'Car'],
    track: [TRACKS, first.track, 'Track'], sky: [V26_SKY, first.weather.sky, 'Weather'], tod: [V26_TOD, first.weather.tod, 'Time of day'],
  };
  let shown = [first.car, first.track, first.weather.sky, first.weather.tod];
  const pickers = Object.entries(lists).map(([name, [options, now, label]]) => {
    const s = document.createElement('select');
    s.name = name;
    s.setAttribute('aria-label', label);
    s.append(...Object.entries(options).map(([id, text]) => new Option(text, id, false, id === now)));
    s.addEventListener('change', async () => {
      s.blur(); // the arrow keys drive again
      const q = new URLSearchParams(location.search);
      for (const p of pickers) q.set(p.name, p.value);
      if (name === 'track') q.delete('mode');
      for (const p of pickers) p.disabled = true;
      if (await open(choose(q, null, saved), name)) {
        shown = pickers.map(p => p.value);
        history.replaceState(null, '', `?${q}${location.hash}`);
      } else pickers.forEach((p, i) => { p.value = shown[i]; }); // so the same one can be picked again
      for (const p of pickers) p.disabled = false;
    });
    return s;
  });
  root.append(...pickers);
}
