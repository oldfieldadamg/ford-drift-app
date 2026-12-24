// Engines for physics.js. Sizes are the real engines'; cams, heads and pipes follow engine-sim's own V8, where nothing better is known.
const mm = v => v / 1000, cc = (bore, stroke, ratio) => Math.PI * mm(bore) ** 2 / 4 * mm(stroke) / (ratio - 1), inch = v => v * 0.0254;
export const ENGINES = {
  // Ford 5.0 Coyote: 92.2 x 92.7 mm, 11:1, fires 1-5-4-8-6-3-7-2, cylinders 1 to 4 on one side.
  mustang: { name: 'Mustang GT 5.0 V8', bore: mm(92.2), stroke: mm(92.7), chamber: cc(92.2, 92.7, 11), order: [0, 1, 0, 1, 1, 0, 1, 0], idle: 700, red: 7500, cam: 234, gamma: 1.1, lift: 551, heads: 1, header: 500, primary: [0.17, 0.16, 0.05, 0.12, 0.07, 0.11, 0, 0.12], pipes: [{ length: inch(100), volume: 4 }, { length: inch(120), volume: 4 }], noise: 0.6, jitter: 0.4, edge: 0 },
  // Toyota 4A-GE: 81 x 77 mm, 9.4:1, fires 1-3-4-2 into one pipe.
  ae86: { name: 'AE86 1.6 four-cylinder', bore: mm(81), stroke: mm(77), chamber: cc(81, 77, 9.4), order: [0, 0, 0, 0], idle: 850, red: 7600, cam: 224, gamma: 1, lift: 380, heads: 0.75, ports: 0.6, header: 300, runner: 80, carb: 350, primary: [0.12, 0.05, 0.08, 0.02], pipes: [{ length: inch(110), volume: 2 }], noise: 0.6, jitter: 0.4, edge: 0 },
  // Porsche 4.0 flat six: 102 x 81.5 mm, 13.3:1, a cylinder of each side in turn.
  gt3: { name: '911 GT3 RS 4.0 flat six', bore: mm(102), stroke: mm(81.5), chamber: cc(102, 81.5, 13.3), order: [0, 1, 0, 1, 0, 1], idle: 900, red: 9000, cam: 250, gamma: 1, lift: 551, heads: 1.2, header: 700, runner: 160, primary: [0.03, 0.05, 0.08, 0.02, 0.06, 0.1], pipes: [{ length: inch(60), volume: 2 }, { length: inch(66), volume: 2 }], noise: 0.6, jitter: 0.4, edge: 0 },
};
