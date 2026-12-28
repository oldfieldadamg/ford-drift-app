// Depth in the leaves. A tree is made of flat cards, and one far away is a single picture. Two things keep its crown from looking like cut-out paper:
// - How much of the sky each leaf sees is worked out when the trees are made (tools/trees/shade.js) and lies in their colours, so bunches of leaves stand out from the dark gaps between them.
// - Where the sun reaches changes with the time of day, so it is worked out here: every crown counts as an egg full of leaves, and the further the sun has to go through it to a point, the less of it arrives.
// Read by tree-shader.js.

/** at: place in the egg, 1 on its skin. sun: towards the sun, in the same measure. Returns 1 in full sun down to about 0.1. */
export const CROWN = `
float throughCrown(vec3 at, vec3 sun) {
 float a = dot(sun, sun), b = dot(at, sun), c = min(dot(at, at), 1.0) - 1.0;
 return exp(-1.2 * (sqrt(max(b * b - a * c, 0.0)) - b) / sqrt(a));
}
`;

/** The egg around the leaves of a shape: { mid, half, wide } as shares of the tree's height. leaf: x, y on the picture, shade and 1 for wood, for each point. */
export function eggOf(position, leaf) {
  let low = 9, high = -9, wide = 0;
  for (let i = 0; i < leaf.length / 4; i++) {
    if (leaf[i * 4 + 3] > 0.5) continue;
    low = Math.min(low, position[i * 3 + 1]); high = Math.max(high, position[i * 3 + 1]);
    wide = Math.max(wide, Math.hypot(position[i * 3], position[i * 3 + 2]));
  }
  return high < low ? { mid: 0.5, half: 9, wide: 9 } : { mid: (low + high) / 2, half: (high - low) / 2, wide: wide * 0.9 }; // a bare tree has no leaves to stand in the shade of
}
