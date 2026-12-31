// Where each picture of the speedway lies on its one sheet, in pixels of 2048 x 1024: [x, y, wide, high]. Drawn by world/speedway-art.js, used by speedway.js, which runs without a screen.
export const SHEET = [2048, 1024];
const row = (name, count, from, y, w, h) => Object.fromEntries(Array.from({ length: count }, (_, i) => [`${name}${i + from}`, [i * w, y, w - 2, h - 2]]));
/** big1 to big8: walls of advertising, wall1 to wall12: painted on the concrete, sec1 to sec8: signs in the stands. */
export const ART = { ...row('big', 4, 1, 0, 512, 240), ...row('big', 4, 5, 240, 512, 240), ...row('wall', 4, 1, 480, 512, 86), ...row('wall', 4, 5, 566, 512, 86), ...row('wall', 4, 9, 652, 512, 86), name: [0, 738, 1400, 118], ...row('sec', 8, 1, 858, 96, 124), board: [800, 858, 640, 160] };
export const BIG = 8, WALLS = 12;
/** Corner of a picture: a from its left to its right edge, h from the bottom to the top, both 0 to 1. */
export const spot = (name, a, h) => { const [x, y, w, t] = ART[name]; return [(x + 1 + a * (w - 2)) / SHEET[0], 1 - (y + t - 1 - h * (t - 2)) / SHEET[1]]; };
