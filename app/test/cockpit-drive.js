// A made-up drive for the dice and the driver's eyes: gas, a slide each way over a hill, then the brakes. For golden.mjs and cockpit.test.js.
export const DRIVE = Array.from({ length: 480 }, (_, i) => {
  const t = i / 120, a = Math.sin(t * 1.4) * 1.2, way = a - Math.sin(t * 2.1) * 0.7, sp = t < 3 ? 100 + t * 110 : 430 - (t - 3) * 330;
  return { x: 500 + t * 90, y: 300 - t * 20, a, vx: Math.cos(way) * sp, vy: Math.sin(way) * sp, sp, z: 40 + Math.sin(t) * 6, gh: 40, gp: 0.05 * Math.sin(t), gr: 0.03, roll: 0.04 * Math.sin(t * 3), pitch: -0.02, heave: 0.3, air: t > 2 && t < 2.4 };
});
