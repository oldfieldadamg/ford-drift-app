// What the weather and the time of day do to a theme's sky. Plain numbers; the physics handles grip.
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), times = (a, k) => a.map(v => v * k);

/** theme: one of THEMES, wx: { sky: clear | overcast | rain, tod: day | golden | dusk | night }. */
export function skyFor(theme, { sky, tod }) {
  const e = { ...theme, cover: 0.42, night: 0, weather: sky, tod }; // cover: how much of the sky has clouds, night: strength of the stars, city: 0 to 1, haze over a city (only a theme that has it, and only after dark), flood: floodlights; lamplit comes out where they are what lights the ground
  if (tod === 'golden') {
    Object.assign(e, { sun: [e.sun[0], 0.2, e.sun[2]], sunCol: [1.75, 1.12, 0.58], skyHor: mix(e.skyHor, [1, 0.77, 0.48], 0.8), skyTop: mix(e.skyTop, [0.2, 0.4, 0.72], 0.6) });
    Object.assign(e, { fog: mix(e.fog, [0.95, 0.76, 0.56], 0.65), ambSky: mix(e.ambSky, [0.4, 0.42, 0.5], 0.5), ambGnd: mix(e.ambGnd, [0.26, 0.18, 0.12], 0.5) });
    e.sides = { much: 1, sky: [[0.69, 0.72, 0.79], [1, 0.79, 0.5]], fog: [[0.64, 0.64, 0.69], [1, 0.79, 0.55]] }; // away from the sun and towards it
  } else if (tod === 'dusk') {
    Object.assign(e, { sun: [e.sun[0], 0.05, e.sun[2]], sunCol: [0.85, 0.42, 0.3], skyHor: [0.9, 0.5, 0.36], skyTop: [0.09, 0.12, 0.33], fog: [0.5, 0.32, 0.35], ambSky: [0.24, 0.24, 0.36], ambGnd: [0.1, 0.08, 0.09], fogDen: e.fogDen * 1.1, night: 0.25 });
    e.sides = { much: 1, sky: [[0.36, 0.35, 0.47], [0.96, 0.6, 0.4]], fog: [[0.27, 0.26, 0.34], [0.72, 0.45, 0.37]] };
  } else if (tod === 'night') {
    Object.assign(e, { sun: [0.35, 0.62, 0.42], sunCol: [0.16, 0.19, 0.28], skyHor: [0.07, 0.09, 0.16], skyTop: [0.01, 0.015, 0.045], fog: [0.05, 0.06, 0.1], ambSky: [0.17, 0.19, 0.29], ambGnd: [0.06, 0.06, 0.075], fogDen: e.fogDen * 1.2, cover: 0.3, night: 1 });
  }
  if (e.city && e.night) { // over a city: haze lit from below hides most stars
    const t = e.city * (tod === 'night' ? 1 : 0.45);
    Object.assign(e, { skyHor: mix(e.skyHor, [0.18, 0.18, 0.178], t), skyTop: mix(e.skyTop, [0.082, 0.086, 0.092], t), fog: mix(e.fog, [0.156, 0.155, 0.152], t), cover: 0.2 });
  }
  if (e.flood && tod === 'night') { // lamps on masts from all sides, white; the eye gets used to them, so the sky is black
    Object.assign(e, { sun: [0.3, 0.75, 0.55], sunCol: [0.56, 0.56, 0.54], ambSky: [0.2, 0.2, 0.2], ambGnd: [0.14, 0.137, 0.13], skyHor: [0.055, 0.056, 0.064], skyTop: [0.006, 0.007, 0.012], fog: [0.03, 0.031, 0.037], fogDen: e.fogDen * 1.6, cover: 0.08, night: 0.3, lamplit: true });
  }
  if (sky !== 'clear') {
    if (e.sides) e.sides.much = sky === 'rain' ? 0 : 0.3; // the clouds spread the light
    const rain = sky === 'rain', sum = c => c[0] + c[1] + c[2], light = sum(e.ambSky) / 3;
    const grey = times([0.56, 0.59, 0.63], Math.min(1, sum(e.skyHor) / 3 * 1.15) * (rain ? 0.8 : 1));
    Object.assign(e, { sunCol: times(e.sunCol, rain ? 0.16 : 0.3), ambSky: mix(e.ambSky, times([1.35, 1.4, 1.5], light), 0.7), ambGnd: times(e.ambGnd, 1.1) });
    Object.assign(e, { skyTop: mix(e.skyTop, times(grey, 0.85), 0.85), skyHor: mix(e.skyHor, grey, 0.85), fog: mix(e.fog, grey, 0.85), fogDen: e.fogDen * (rain ? 2.3 : 1.5), cover: rain ? 1 : 0.85, night: 0 });
  }
  return e;
}

/** How bright the car's headlights are, 0 to 1. */
export const lampPower = ({ sky, tod }) => ({ night: 1, dusk: 0.7 }[tod] ?? (sky === 'rain' ? 0.45 : tod === 'golden' ? 0.2 : 0));
