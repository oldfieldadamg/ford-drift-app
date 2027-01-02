# How the cars look

From the comparison with CarX Drift Racing 3 (Adam, Dec 27, 2026: "Detailed models, lighting, smoothness, variety and style"). Our models have as many triangles as a phone game's; what was missing was light.

| What | Where | How |
|---|---|---|
| Shade in gaps, arches, grilles, under bumpers, inside | `tools/car-shade.mjs`, `tools/ray-tree.mjs`, `data/models-shade/`, `CLOSE` in `render/materials.js` | Ambient occlusion: from each point of a car 128 rays go out in all directions, and those that meet the car or the road under it within 1.8 m take light away. Worked out once, one byte a point, both sides. Windows let light in. Loaded after the first picture. |
| The same for opponents | end of the files in `data/models-small/`, `solid()` in `render/car-mesh.js` | Goes into the colours of the points, so it costs nothing to draw. |
| Reflections of the real track | `render/probe.js`, `lookAround()` in `renderer.js` | A reflection probe: with the third picture of a run the surroundings are drawn once in six directions, 256 pixels each (128 on a small canvas), without cars. Not renewed on the way. It is read from the canvas, which holds no invalid numbers: one of those would be spread over the whole car by the blur. |
| Paint | `PAINTED`, `LACQUER` in `render/materials.js` | White paint throws back at most 64% of the light (real white paint: 65 to 80%), so it keeps its shape in the sun. |
| Windows | `PANE`, `GLAZED`, `SPARKLE` in `render/materials.js`, `core/smooth-glass.js` | What a pane mirrors is added to what is seen through it. Until then it was blended by how clear the glass is, so from the front only 22% of the reflection was left. Both faces together mirror 8% from the front and nearly all at a flat angle (Fresnel). A pane seen from inside mirrors the dark cabin, so only the near side shows the sky. |
| Trees passing over glass and paint | `passing()` in `render/materials.js` | The picture of the surroundings is taken once, so trees overhead would stand still. The mirrored ray looks up the shade of the forest (`world/canopy.js`) where it meets the crowns, 8 m up. Only where there are trees. |
| Lamps | `LENS` in `render/materials.js` | Coloured plastic with ribs of 3 cm. Headlights are off by day (`lampPower()`). |
| Tyres | `tyre.js` | Darker rubber, and dark where they stand in the arch. |
| Light | `depot` in `world/themes.js`, golden in `world/weather.js` | "Clear" over Dearborn Depot is a blue sky, not a grey one; low sun is yellow with a blue sky above, not pink and purple. |

Cost on the software renderer, two runs each: Suzuka race 237 and 230 ms a picture before, 231 and 233 after; Dearborn Depot 174 and 170 before, 171 and 182 after. Not measured on a phone. The start download grew by 6 KB, and 14 to 70 KB a car come after the first picture.

The windows, measured on their own (Dec 27, software renderer): Dearborn Depot 173 and 173 ms a picture before, 173 and 169 after, Haruna 277 and 278.

After a change to a car's model: `node tools/car-shade.mjs <id>`, then `node --test app/test/car-shade.test.js`. `tools/export-cars.mjs` and `tools/ae86.mjs` write the models without it.

Repairs when the cars are exported (`tools/export-cars.mjs`, nothing of it runs in the game):

- `ROUGH`, `core/smooth-panels.js` (GT3 RS; also the Mach 1 and the GTD until they were made again from their files, `docs/file-cars.md`): the open edges of the panels are straightened (Taubin's smoothing, which does not shrink them), at most 1.4 cm a point; corners stay. The directions of paint and trims are worked out again, so dents of light beside the gaps are gone.
- `UNEVEN`, `core/smooth-glass.js`: the panes of these five cars have two sides, often in the very same place, and mirrored everything twice; only the outer one stays. Where a pane shares points with its narrow edge, the pane's direction counts; before, its rim mirrored the sky as a ragged bright line.
- `HOLES`, `core/patch-holes.js` (Dark Horse): the model lacks triangles in the trunk lid under the wing, along the lower edge of the rear panel and between the tail lamps, also in v4.8. A sheet just below the skin closes them.
- `SMEARS` (Raptor R): stickers without their picture, a red smear on each side of the bed and one inside it, are left out.

The shade (`tools/car-shade.mjs`) changes evenly between the corners of a triangle, so a corner under a badge or a wing's foot used to darken half a panel. Now a corner of a triangle above 8 cm² gets the light from a little way into it, and where something lies on it does not count.

Our own choices, not measured: how much brighter clouds and the sky around the sun are in glass than blue sky (`SPARKLE`), the tint of the windows (40% of the light comes through both panes), how strong the shade is, how much more the lacquer mirrors bright things, size of the ribs.

## The F1 car's livery

The file in `cars/` only has one colour per point, so its logos were smears. `tools/rb22.mjs` now makes the car from the original upload (Sketchfab, link in the tool; 31 MB, not in the repo), and `tools/rb22-picture.py` puts the pictures in it into one of 4096 x 2048 (1 MB to load, about 43 MB on the graphics card, only while this car is the player's). `render/livery.js`, loaded with this car only, draws it with two materials under the same lacquer as other paint:

- `LIVERY`, the bodywork: what is printed there (bulls, yellow, bare carbon), and everywhere else the player's own paint with the dark pattern of the original in it.
- `LOGO`: sponsors and numbers, their own surfaces 1 mm in front of the panels, blended by how much of the logo there is.

The tyres' lettering and the wheel covers use `PICTURE`, as on the AE86. Rivals and ghosts have a small copy without logos, the bodywork in their own colour. In that copy, triangles too small to be met by a point of the picture that decides what is visible now go with their neighbours (`simple-model.js`); before, dense patches became holes. That counts for every car the next time it is exported.

A car can have several liveries: `LIVERIES` in `physics/car-data.js` names them, the garage shows them under Paint, and `look.livery` keeps the player's. Each one more is only another picture for the same model, `<id>.<livery>.webp`, as large as the first and loaded when it is chosen (`wear()` in `render/car-pictures.js`); model, paint and shade stay the same. The F1 car's second one, RedCow Racing, has cows for the bulls and RedCow for the team's name, and leaves the other sponsors alone. `tools/redcow/` makes it in the same run of `tools/rb22.mjs`: `art.mjs` draws cows, lettering and can, `redcow.mjs` says where they go (the cow on the engine cover is laid on from the side, because it runs over several panels), `redcow.py` takes the bulls out and lays the new art on.

After a change: `node tools/car-shade.mjs redbull_rb22_2026`, `node --test app/test/livery.test.js app/test/car-shade.test.js`, then look at it from close by, in navy and in a light paint.

## Everybody else's cars

Opponents, friends and ghosts are small copies (`data/models-small/`): `near`, a body with four wheels, for the closest three cars within 45 m, and `far`, the whole car in one piece, for the rest. One single other car (tandem, drag) is drawn in full.

Up to 7.2 all 17 looked torn from close by (Adam, Jan 1: "the GT has some serious poly issues"). Four causes, all in how the copies were made, none in the models:

| What one saw | Cause | Now |
|---|---|---|
| Paint running into black trim, dark specks, windows with teeth (worst: both Dark Horses, GTD, Bronco) | The body was simplified as one surface, and points of different materials were put together | Each look is a surface of its own, and the edge between two of them stays common: `less()` in `core/fewer-looks.js`. Grilles and linings get at most 45% of the triangles |
| Torn tires | 450 triangles for a wheel, most of them lost in treads and spokes | A generated round tire, 420 triangles for the rim alone: `core/simple-wheel.js` |
| Triangles spent on what nobody sees, and linings that came through the roof | Everything inside was simplified along | Pictures from 26 sides say what is visible: `core/seen.js` |
| A bar of light along or across the car when braking or at night (12 of 17 cars) | Lamps of both sides were put together, and a lamp with no surface behind it went to the middle of the car | Each lamp by itself, `loose()` and `surfaced()` in `tools/lamps.mjs` |

Directions for the light come from the full model (`turned()`), for windows from the whole pane around a point (`paneOf()`), and paint that lies in a gap mirrors nothing, as on the player's car (`vOpen` in `render/others.js`).

Cost: a near car has about 12,700 triangles with wheels and lamps (before 11,100), a far one 3,300 (before 2,000). The shape that throws the shadow is made from the far one when a run starts, with 1,500 to 1,800 (`farther()` in `render/car-mesh.js`), because it is drawn twice more in every picture: for the shadow and for the depth picture of `cover.js`. Without that, seven opponents took 24,000 to 29,000 triangles more than before, with it about as many as before. A file is about 220 KB. Not measured on a phone.

Left: numbers and logos are missing on the copies, far wheels are plain discs, the insert in the Dark Horse SC's hood is ragged in the far shape. The F1 car's copy is made from its earlier one, because the maker's file is not in the repo.

## What is still behind CarX

- Shapes: the triangles of the GT3 RS were thinned out roughly before we got the model (the Mach 1 and the GTD, too, but these are made from their files now). The gaps are straighter now, but not as even as on a finely made model; a better one would replace the repair.
- Small things: number plates of the Fords are blank, no stickers except on the F1 car, no wear, no engine behind the grille.
- Number of cars: 11, and new ones need models that we may publish.
