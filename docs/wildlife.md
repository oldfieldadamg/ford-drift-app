# Wildlife of the off-road tracks

Adam, Dec 29, 2026: a squirrel, a deer and a bird that "pop up occasionally in the correct biomes" and are "REALISTIC AND LIFELIKE in movement and reactions"; "Animals are for off-road only for now". So nothing of it runs or is downloaded on a road.

## Files

| | |
|---|---|
| `app/src/wildlife/door.js` | Stands in for the rest and fetches it on a dirt track after the first picture. Not in the start download |
| `habitat.js` | Where each animal lives: biome, trees that can be climbed, perches, road, water, slopes, obstacles |
| `wild.js` | Who appears when and where, and who is forgotten. At most one herd, three squirrels and one hawk at a time |
| `deer.js`, `squirrel.js`, `hawk.js` | What they do. No screen in them: metres, seconds, radians, so the tests drive past them without a browser |
| `rig.js`, `figure.js`, `index.js` | Skeletons and poses; drawing with a skeleton; everything together |
| `app/data/wildlife/` | Models, movements and coats, made by `python3 tools/wildlife/make.py <folder>` |

`wild.here` tells `render/life.js` to leave out its simple birds where hawks fly. The setting **Crowds and ambience** (`ambience`) turns the animals off too.

After a change: `node --test app/test/wildlife.test.js` (20 s), then `node tools/drive-next.mjs park endlesstrail endlessdunes`.

## Which animal lives where

| Place | Deer | Squirrel | Hawk |
|---|---|---|---|
| Woods (Endless Trail, the west of the park, River Crossing) | white-tailed; mule deer in Timber Ridge, whose ground is from the Cascades | yes, only beside trees thick enough to climb and within 13 m of the trail | yes |
| Red rock, desert, dry hills | mule deer: grayer, white rump, thin tail with a black tip | no | yes |
| Dunes | no | no | yes |
| Snow | mule deer, half as many | few | yes |

White-tails like forest edges, brushy fields and young woods ([ESF](https://www.esf.edu/aec/adks/mammals/wtd.htm)); mule deer sagebrush, prairie and badlands ([North Dakota Game and Fish](https://gf.nd.gov/wildlife/id/ungulates/mule-deer)); red-tailed hawks watch from poles and circle over open land ([All About Birds](https://allaboutbirds.org/guide/red-tailed_hawk)).

## Real behaviour beside ours

| | Real | Ours |
|---|---|---|
| Deer: distance at which they run from a vehicle | median 69 m, 0 to 368 m ([Blackwell and others 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4198184)) | 16 m plus 1.7 m for each m/s the truck closes in, at most 80 m: 30 m at 18 mph. **Shorter on purpose**: at the real distance a player in the woods never sees them |
| Deer that cross in front of the vehicle | 23 of 63 approaches, 36% (same study) | a herd near the trail waits and crosses when all of them get over in time |
| Alarm | tail up with its white underside, sometimes a stamp first (ESF) | heads up and ears to the truck, the first to notice warns the rest, white-tails raise the flag and mule deer do not. No stamping |
| Top speed | about 35 mph ([ESF](https://www.esf.edu/aec/adks/mammals/wtd.htm)), estimates 35 to 40 mph ([Field & Stream](https://www.fieldandstream.com/stories/how-fast-can-a-deer-run)) | 31 mph, usually 24 |
| Shoulder height | 39 in, both kinds | 39 in, does and young smaller |
| Squirrel: distance at which it flees | 9.2 m on average, 1.6 to 18.8 m, to a tree 5 to 12 m away ([Frontiers in Ecology and Evolution 2019](https://frontiersin.org/articles/10.3389/fevo.2019.00066/full), from a person running) | 11 m, to a tree close by; it freezes and listens from 34 m |
| Squirrel: speed | about 5 m/s, one estimate says 5.6 ([Wildlife Online](https://www.wildlifeonline.me.uk/animals/article/squirrel-behaviour-locomotion)) | 6.2 m/s, up the trunk 2.3 m/s (own estimate) |
| Squirrel on the trail | they do run across in front of cars | six in ten sit on the trail or just beyond it and dash home in front of the truck, if there is time; else to a tree on their own side. Beside its trunk nobody sees one from the driver's camera |
| Hawk leaves its perch | no figure for red-tails found; its relative, the ferruginous hawk: median 74 m, people on foot scare it far more than a car driving past ([PLOS ONE 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5436750/)) | 34 m plus 0.8 m for each m/s, a standing truck a third of it. Also shorter on purpose |

Own choices, without a source: how often they appear (`EVERY` in `wild.js`), herd sizes, how long they graze and look back, 2.9 wing beats a second, soaring at 10 to 11 m/s.

A truck that stands still for a while calms them: they graze on at 10 m, and a squirrel comes down from its trunk again. Squirrels keep the trunk between themselves and the truck.

**Not there:** mule deer flee with a bouncing gait of their own (stotting); ours run like white-tails, because the file has no such movement. Animals make no sound and leave no tracks. The truck cannot hit them: they get out of the way (in 192 simulated drives at 18 to 63 mph, half of them hunting a deer on purpose, one came within 2 m of the truck's middle), and nothing of them touches the driving model.

## Models

All need their credit (`README.md`, HELP).

- Deer: [Realistic Animated Doe](https://sketchfab.com/3d-models/realistic-animated-doe-3d-model-b6172618aa304473a4cf7b9246c0a218) by WildMesh 3D (William Eduardo Aleixo), CC BY 4.0. We made the mule deer's coat, the antlers, the raised tail and the triangles for far away. Its movements have names such as `Food_Eating_01_Wolf`, as if some came from another set. That proves nothing, but if its author's right to them is ever questioned, this is the file to replace.
- Hawk: [Red-tailed Hawk in Flight](https://sketchfab.com/3d-models/4abcab5af9044a939fb5a55bff9e5000) and [Red-tailed Hawk](https://sketchfab.com/3d-models/a2c4f40d906249fb8be7ea2b041d7699) by Oregon State University Ecampus, CC BY 4.0. Movements are ours.
- Sitting squirrel: [Eastern gray squirrel](https://sketchfab.com/3d-models/eastern-gray-squirrel-111eaa6a9868485bb2ae71a9b409fbb8) by Fayer Wildlife 3D, CC BY 4.0. Movements are ours.
- Running and climbing squirrel: our own, from formulas in `tools/wildlife/squirrel.py`. Its colours are taken from the sitting one's picture, place by place, and `RISING` in `squirrel.js` brings body and tail into the sitting one's pose where the two change over.

The four files as downloaded (`doe.glb`, `hawk-flying.glb`, `hawk-perched.glb`, `squirrel.glb`) are not in the repo; they are in the project files, `wildlife/originals/`.

## Cost

Deer 5,200 triangles near and 1,400 from afar, hawk 2,000 and 800, squirrel 2,700 to 3,800 and 900 to 1,300. One draw each. 0.3 MB of models and 0.45 MB of coats, fetched on dirt only. Not measured on a phone.
