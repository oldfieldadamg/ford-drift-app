# How the cars look

From the comparison with CarX Drift Racing 3 (Adam, Dec 27, 2026: "Detailed models, lighting, smoothness, variety and style"). Our models have as many triangles as a phone game's; what was missing was light.

| What | Where | How |
|---|---|---|
| Shade in gaps, arches, grilles, under bumpers, inside | `tools/car-shade.mjs`, `tools/ray-tree.mjs`, `data/models-shade/`, `CLOSE` in `render/materials.js` | Ambient occlusion: from each point of a car 128 rays go out in all directions, and those that meet the car or the road under it within 1.8 m take light away. Worked out once, one byte a point, both sides. Windows let light in. Loaded after the first picture. |
| The same for opponents | end of the files in `data/models-small/`, `solid()` in `render/car-mesh.js` | Goes into the colours of the points, so it costs nothing to draw. |
| Reflections of the real track | `render/probe.js`, `lookAround()` in `renderer.js` | A reflection probe: with the third picture of a run the surroundings are drawn once in six directions, 128 pixels each, without cars. Not renewed on the way. |
| Paint | `PAINTED`, `LACQUER` in `render/materials.js` | White paint throws back at most 64% of the light (real white paint: 65 to 80%), so it keeps its shape in the sun. |
| Lamps | `LENS` in `render/materials.js` | Coloured plastic with ribs of 3 cm. Headlights are off by day (`lampPower()`). |
| Tyres | `tyre.js` | Darker rubber, and dark where they stand in the arch. |
| Light | `depot` in `world/themes.js`, golden in `world/weather.js` | "Clear" over Dearborn Depot is a blue sky, not a grey one; low sun is yellow with a blue sky above, not pink and purple. |

Cost on the software renderer, two runs each: Suzuka race 237 and 230 ms a picture before, 231 and 233 after; Dearborn Depot 174 and 170 before, 171 and 182 after. Not measured on a phone. The start download grew by 6 KB, and 14 to 70 KB a car come after the first picture.

After a change to a car's model: `node tools/car-shade.mjs <id>`, then `node --test app/test/car-shade.test.js`. `tools/export-cars.mjs` and `tools/ae86.mjs` write the models without it.

Our own choices, not measured: how strong the shade is, how much more the lacquer mirrors bright things, size of the ribs.

## What is still behind CarX

- Shapes: the Mach 1, GT3 RS and GTD have wavy edges at doors and bonnet, which come with their models.
- Small things: number plates of the Fords are blank, no stickers, no wear, no engine behind the grille.
- Number of cars: 11, and new ones need models that we may publish.
