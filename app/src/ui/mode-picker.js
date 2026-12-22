// The drive modes on the DRIVE page and in the bar with START. The rules are in physics/tuning.js.

/** { modes: [{ key, name, about, own, on, isDefault }], pick(key) } for the car, track and race type of the next run. */
export function modesOf(tuning) {
  if (tuning.driveModes) return { modes: tuning.driveModes(), pick: key => tuning.pickMode(key) };
  const { id, chosen } = usual(tuning), list = tuning.presets().filter(p => p.key !== 's:Stock'); // until the rules are there: the choice per race type of the TUNING page
  const modes = [...list, { key: 'mine', name: 'My sliders', about: '', own: false }].map(p => ({ ...p, on: p.key === chosen, isDefault: p.key === 's:Sport / Track' ? ['ta', 'race'].includes(id) : p.name.toLowerCase() === id }));
  return { modes, pick: key => tuning.setStart(id, key) };
}
function usual(tuning) { const { race } = tuning.next(); return tuning.starts().find(s => s.name === race); }
