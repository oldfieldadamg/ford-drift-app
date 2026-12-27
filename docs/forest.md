# Grown trees, their shade, and the light

Made in December 2026, after a comparison with Strada (github.com/Leonxlnx/Strada, MIT). Only its ideas were used: a dense forest, haze that is brighter towards the sun, rays and glow. No code, model or picture was copied.

## What is where

| File | What it does |
|---|---|
| `tools/trees/page.js`, `WOODS` and `underwood()` | the kinds: old and young cedar, broad tree, maple, four bushes; pictures of fern, long grass, bamboo grass, silver grass |
| `app/data/woods.*` (0.4 MB) | made by `node tools/trees.mjs <folder of EZ-Tree> woods`; only fetched for tracks in Japan's mountains |
| `tools/trees/shade.js` | how much of the sky each leaf sees, see "Depth in the leaves" |
| `app/src/world/grown.js` | which trees a track gets: `woods` in the mountains and at Ebisu Minami, `trees` (the park's) on every other track that has trees |
| `app/src/world/build/groves.js` | the trees, bushes and grass of all tracks that are not mountain roads |
| `app/src/world/crown.js` | the sun on its way through a crown |
| `app/src/world/build/woods.js` | `grow()` one tree, `undergrowth()` bushes beside the road and on top of the walls, `underwood()` ferns and grass around the car |
| `app/src/render/trees.js` | up to 56 trees and bushes near the car as real shapes (26 on a phone, `MOST`), all others as pictures. The nearest squares of the map are drawn first, because they hide much of the rest |
| `app/src/world/canopy.js` | how much sun gets through: worked out in squares of 1.4 m around the car, from the height of trees and hills towards the sun |
| `app/src/world/surface.js` | the gaps between the leaves, ivy and moss on concrete, fallen leaves, haze |
| `app/src/render/leaves.js` | leaves that drift down, and leaves that the car whirls up from about 30 mph |
| `app/src/render/glow.js` | on every track: glow, sun rays and slightly darker corners, from a copy of the finished picture at a quarter of its size |

The trees stand exactly where the simple ones stood, so nothing changes for collisions. A broad tree is made smaller where its crown would hang over the road: the camera must see the car. Without the files, or with the setting "Full forest" off, the simple trees are used.

All 23 tracks with trees have grown ones, and so do tracks that a player draws. Colliders are the same with and without them (`app/test/groves.test.js`).

Not done: shade on the other cars by their own place (they take that of the player's car).

## Depth in the leaves

A tree near the car is a trunk with some hundred flat cards, each with the picture of a twig. Further away the whole tree is one flat picture that turns to the camera. Both looked flat (Adam, Dec 26, 2026), because each crown was lit like one smooth ball and leaves did not shade each other. Two things changed that:

- **Shade between the bunches**, made once with the trees. `tools/trees/shade.js` looks at each tree from 64 sides of the sky and counts from how many of them a leaf can be seen. This is ambient occlusion: deep places are dark, tips are bright. The result is in the colour of each leaf in `*.bin` and in the pictures in `*.webp`. The average open side of a leaf is the way it faces for the light (its bent normal). The pictures got 5 and 6% larger, the shapes stayed the same size.
- **Sun through the crown**, worked out in the game because the sun moves. Each crown counts as an egg full of leaves (`eggOf`). The way of the sun through it to a leaf darkens the light by Beer's law: `exp(-1.2 x way)`, with the way in radii, so 30% arrive in the middle and 9% on the far side. The 1.2 is our choice by eye. For the pictures of far trees, a point counts as lying on the front of the egg.

Tried and dropped: light and dark clumps from the noise picture `grain.js`. They did not follow the leaves and looked like blur.

It costs no more than 2% on the software renderer (Haruna 136 to 135 and 136 to 139 ms, Suzuka 97 to 94 and 95 to 95). Not done: a second picture with directions (normal map) for far trees, so that single bunches turn bright and dark with the sun.

## What it costs

Haruna, 640 x 360, software renderer, middle of 4 places, milliseconds per picture. A graphics card spreads the work differently, so only the comparison counts.

| | ms |
|---|---|
| version 5.8 | 171 |
| everything on | 299 |
| without "Glow and sun rays" | 292 |
| without "Shade of the trees" | 280 |
| without "Detailed surfaces" (no ferns, shade or glow) | 239 |
| without "Full forest" | 181 |

Triangles: about the same as before.

On Adam's iPhone 17 Pro (Dec 26, 2026, the first trial, before the change below): mostly 55 to 60 pictures a second, at moments in the low to middle 40s, and Full forest made the largest difference.

What cost the most there: the real trees near the car. Their leaves lie over each other many times, each layer is worked out in full, and none can be skipped, because a leaf only turns out to be a hole while it is drawn. The nearest trees took 40 to 100 ms of a picture, depending on the place, the pictures of all others about 30, ferns and grass about 10. The order of drawing and the work on the processor (3 ms at most) made no difference. So since then:

- Leaves have a simpler light (`MeshLambertMaterial`), with a faint sheen in `TREE_GLOW` in place of the mirror light of the other surfaces.
- A phone gets 26 real trees and bushes instead of 56; the pictures take over nearer to the car.
- Leaves are drawn after everything solid, as makers of phone chips advise. No difference on the software renderer.

| Haruna as a phone gets it, middle of 6 places | first trial | now |
|---|---|---|
| a picture | 281 ms | 223 ms |
| slowest place | 316 ms | 240 ms |
| the forest's part of it | 112 ms | 55 ms |
