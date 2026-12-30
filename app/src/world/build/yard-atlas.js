// Where each picture of the Burn Yard lies on its one sheet, in pixels of 2048 x 2838: [x, y, wide, high]. Drawn by world/yard-art.js, used by burnyard.js, which runs without a screen.
export const SHEET = [2048, 2838];
export const ART = {
  red: [0, 0, 2048, 404], teal: [0, 404, 2048, 404], violet: [0, 808, 2048, 404], tags: [0, 1212, 1056, 404], badge: [1058, 1212, 990, 404], name: [0, 1616, 2048, 404],
  ad1: [0, 2022, 510, 124], ad2: [512, 2022, 510, 124], ad3: [1024, 2022, 510, 124], ad4: [1536, 2022, 510, 124],
  ban1: [0, 2150, 510, 124], ban2: [512, 2150, 510, 124], ban3: [1024, 2150, 510, 124], ban4: [1536, 2150, 510, 124],
  start: [0, 2278, 330, 150], tyre: [334, 2278, 600, 150], sign1: [938, 2278, 300, 150], sign2: [1242, 2278, 300, 150], deck: [1546, 2278, 500, 150],
  bare: [0, 2432, 2048, 404],
};
/** Corner of a picture: a from its left to its right edge, h from the bottom to the top, both 0 to 1. */
export const spot = (name, a, h) => { const [x, y, w, t] = ART[name]; return [(x + 1 + a * (w - 2)) / SHEET[0], 1 - (y + t - 1 - h * (t - 2)) / SHEET[1]]; };
