// What the phone test drives: what is heaviest to draw, each in another way. at: where it starts, a share of the lap. parts: also measures what takes the time there (parts.js).
export const SCENES = [
  { name: 'Off-road park', car: 'ford_bronco_4dr_2022', track: 'park', mode: 'ta', weather: { sky: 'clear', tod: 'day' } },
  { name: 'Forest road in the rain', car: 'mustang', track: 'haruna', mode: 'drift', weather: { sky: 'rain', tod: 'golden' } },
  { name: 'Race from the cockpit', car: 'ford_gt_2017', track: 'suzuka', mode: 'race', weather: { sky: 'clear', tod: 'golden' }, cockpit: true },
  { name: 'Drift course from the cockpit', car: 'nissan_silvia_s13_1992', track: 'motorland', mode: 'drift', weather: { sky: 'clear', tod: 'day' }, cockpit: true, at: 0.6, parts: true },
  { name: 'Tire smoke', car: 'mustang', track: 'depot', mode: 'drift', weather: { sky: 'clear', tod: 'golden' }, spins: true },
  { name: 'Endless Rockies', car: 'ford_bronco_4dr_2022', track: 'endlessrockies', mode: 'ta', weather: { sky: 'clear', tod: 'day' } },
];
export const SETTLES = 2, LASTS = 9; // seconds: the first ones still make shaders and load photos and are counted apart
