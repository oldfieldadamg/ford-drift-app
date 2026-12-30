// Where the views of a car lie in the picture of its skin: tools/traffic/bake.mjs makes it, skins.js reads it. 1024 x 600 points; x, y, width, height of each from the top left. The view from above is only the half with z over 0.
export const SKIN = [1024, 600], EDGE = 3; // EDGE: points around each view that repeat its rim
export const TILES = { front: [0, 0, 342, 282], rear: [342, 0, 342, 282], wheel: [684, 0, 282, 282], side: [0, 282, 1024, 230], top: [0, 512, 1024, 88] };
export const ROOM = 1.03, HUB = 9, PLATE = 8; // the views show a little more than the car. HUB: what the wheels of such a car are made of, PLATE: what stands behind its grilles, beside the numbers in materials.js
/** Such a view for a shader: vec4(left, top, width, height) as shares of the picture, without its edge. */
export const tile = name => { const [x, y, w, h] = TILES[name], [W, H] = SKIN; return `vec4(${[(x + EDGE) / W, (y + EDGE) / H, (w - 2 * EDGE) / W, (h - 2 * EDGE) / H].map(v => v.toFixed(6)).join()})`; };
