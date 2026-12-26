# The forest of the mountain roads, and the light

Made in December 2026, after a comparison with Strada (github.com/Leonxlnx/Strada, MIT). Only its ideas were used: a dense forest, haze that is brighter towards the sun, rays and glow. No code, model or picture was copied.

## What is where

| File | What it does |
|---|---|
| `tools/trees/page.js`, `WOODS` and `underwood()` | the kinds: old and young cedar, broad tree, maple, four bushes; pictures of fern, long grass, bamboo grass, silver grass |
| `app/data/woods.*` (0.4 MB) | made by `node tools/trees.mjs <folder of EZ-Tree> woods`; only fetched for mountain roads |
| `app/src/world/build/woods.js` | `grow()` one tree, `undergrowth()` bushes beside the road and on top of the walls, `underwood()` ferns and grass around the car |
| `app/src/render/trees.js` | up to 70 trees and bushes near the car as real shapes, all others as pictures. The nearest squares of the map are drawn first, because they hide much of the rest |
| `app/src/world/canopy.js` | how much sun gets through: worked out in squares of 1.4 m around the car, from the height of trees and hills towards the sun |
| `app/src/world/surface.js` | the gaps between the leaves, ivy and moss on concrete, fallen leaves, haze |
| `app/src/render/leaves.js` | leaves that drift down, and leaves that the car whirls up from about 30 mph |
| `app/src/render/glow.js` | on every track: glow, sun rays and slightly darker corners, from a copy of the finished picture at a quarter of its size |

The trees stand exactly where the simple ones stood, so nothing changes for collisions. A broad tree is made smaller where its crown would hang over the road: the camera must see the car. Without the files, or with the setting "Full forest" off, the simple trees are used.

Not done: tracks that a player drew in the mountain style and Ebisu Minami (simple trees), shade on the other cars by their own place (they take that of the player's car).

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

Triangles: about the same as before. Not measured on a phone yet.
