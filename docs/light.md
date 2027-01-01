# Light: shadows of the scenery, the driven-on road, lamps at night

On trial at `/test-light/` since Dec 29, 2026 (ET), on top of 6.9. Three switches of Settings, View, Picture quality (`core/quality.js`) have them, on except with Low: shadows of buildings and walls (`sceneShade`), sun and rubber on the asphalt (`wornRoad`), street lamps that light the cars (`poleLight`).

## Shadows of what stands still (`world/still-shade.js`)

Before, only cars, props and the pieces of `render/dressing.js` threw shadows, and only within 9 m of the car. Now one depth picture of the scenery as the sun sees it, 2048 x 2048 points, is looked up by the ground, walls, trees, people and cars (`stillSun()`).

- A small lot is in the picture as a whole: `art.still` in its world, `[x0, z0, x1, z1, y0, y1]` in units (the Burn Yard). It is taken once, and again when something is knocked over.
- Everywhere else (`still: true` in `world/track.js`) it follows the car: 350 m wide, its middle 55 m ahead, taken again every 40 m (`FOLLOW`). It moves in steps of whole points, so edges do not crawl. One picture is 40,000 to 160,000 triangles in 3 draws.
- Off at night, where only the moon would throw them. Materials only read the depth picture once it was drawn: one that never was makes everything that reads it vanish, without an error.
- Off on the mountain roads (the hillsides took all the light between the trees, which `canopy.js` works out), in the off-road park and in the endless runs.
- The ground (kinds 8, 11, 12, 15, 16), trees and far blocks throw none.
- With it the sun is 32% stronger and the light of the sky 34% weaker (`contrast` in `render/renderer.js`), less of both under clouds. That is our own choice, for darker shade. Lots with a picture of their own have colours made for it and keep the light as it was.
- A `sampler2DShadow` whose depth picture nobody drew hides everything that reads it: hence the 1 x 1 stand-in that is cleared at the start.

## The driven-on road (`world/worn-road.js`)

Only the look, grip is the same. A map from above, 885 m wide, holds how much rubber lies where and how far across the road each point is (for streaks along it). It is drawn by the graphics card from a flat strip along the track, again every 90 m. The rubber follows `racingLine()`, more of it in corners and up to 90 m before them. None on dirt, the skid pad and the Drag Strip; public roads have 35%. How much and how dark are our own choice, after photos of circuits.

Seen flat, asphalt mirrors the haze above the horizon and a low sun. `glitter / (1.0 + 5.0 * glitter)` keeps it from turning white: the first trial did.

## Lamps (`world/pole-light.js`)

The six nearest light towers shine on cars, walls, tires, people and trees at dusk and at night. A lamp that is about to give its place to a nearer one is already dark, so nothing jumps; one that was knocked over is out. The pools on the ground stay with `lamp-light.js`. `lit` in the track's world turns it off (Michigan Central has floodlights of its own).

## City sky

`CITY` in `core/venue-files.js`: tracks under a hazy sky with few stars at night. Made for Michigan Central; Dearborn Depot, MotorLand, the skid pad, the handling track and the Drag Strip have it on trial.

## Tried and left out

Shadows from headlights (8% more time, hardly visible) and shade in corners from the depth of the picture (7 to 11%).

After a change: `node --test app/test/light.test.js app/test/shader-numbers.test.js app/test/land.test.js`, then pictures at golden hour (Suzuka under the bridge, Laguna Seca towards the sun) and Dearborn Depot at night.
