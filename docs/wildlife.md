# Wildlife of the off-road tracks

Adam, Dec 29, 2026: a squirrel, a deer and a bird that "pop up occasionally in the correct biomes" and are "REALISTIC AND LIFELIKE in movement and reactions"; "Animals are for off-road only for now". So nothing of it runs or is downloaded on a road. Later the same day: the squirrel "looked like 2 different models" (it was two, now it is one), squirrels must "move out of the way of any vehicles", and the animals are "more background and not an integral part so less exposure and more ambiance".

## Files

| | |
|---|---|
| `app/src/wildlife/door.js` | Stands in for the rest and fetches it on a dirt track after the first picture. Not in the start download |
| `habitat.js` | Where each animal lives: biome, trees that can be climbed, perches, road, water, slopes, obstacles |
| `wild.js` | Who appears when and where, and who is forgotten. At most one herd, two squirrels and one hawk at a time, minutes apart, and off to the side. It also tells each animal which vehicle matters most to it: truck, trailer or another car |
| `deer.js`, `squirrel.js`, `hawk.js` | What they do. No screen in them: metres, seconds, radians, so the tests drive past them without a browser |
| `rig.js`, `figure.js`, `index.js` | Skeletons and poses; drawing with a skeleton; everything together |
| `app/data/wildlife/` | Models, movements and coats, made by `python3 tools/wildlife/make.py <folder>` |

`wild.here` tells `render/life.js` to leave out its simple birds where hawks fly. The setting **Crowds and ambience** (`ambience`) turns the animals off too.

After a change: `node --test app/test/wildlife.test.js` (20 s), then `node tools/drive-next.mjs park endlesstrail endlessdunes`.

## Which animal lives where

| Place | Deer | Squirrel | Hawk |
|---|---|---|---|
| Woods (Endless Trail, the west of the park, River Crossing) | white-tailed; mule deer in Timber Ridge, whose ground is from the Cascades | yes, only beside trees thick enough to climb, 5 to 20 m from the trail | yes |
| Red rock, desert, dry hills | mule deer: grayer, white rump, thin tail with a black tip | no | yes |
| Dunes | no | no | yes |
| Snow | mule deer, half as many | few | yes |
| Rocky Mountains (Endless Rockies, the east of the park) | mule deer: meadows and woods, few on the tundra and snow, none on loose rock | no: the gray squirrel does not live that high; the pine squirrel (*Tamiasciurus fremonti*) that does would need a model of its own | yes, only circling: there are no dead trees or posts to sit on |

White-tails like forest edges, brushy fields and young woods ([ESF](https://www.esf.edu/aec/adks/mammals/wtd.htm)); mule deer sagebrush, prairie and badlands ([North Dakota Game and Fish](https://gf.nd.gov/wildlife/id/ungulates/mule-deer)); red-tailed hawks watch from poles and circle over open land ([All About Birds](https://allaboutbirds.org/guide/red-tailed_hawk)).

## Real behaviour beside ours

| | Real | Ours |
|---|---|---|
| Deer: distance at which they run from a vehicle | median 69 m, 0 to 368 m ([Blackwell and others 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4198184)) | 22 m plus 2.2 m for each m/s the vehicle closes in, at most 90 m: 40 m at 18 mph. **Shorter on purpose**: at the real distance a player in the woods never sees them |
| Deer that cross in front of the vehicle | 23 of 63 approaches, 36% (same study) | at most one herd in five that stands near the trail, when all of them get over in time. **Rarer on purpose**: they are background |
| Alarm | tail up with its white underside, sometimes a stamp first (ESF) | heads up and ears to the truck, the first to notice warns the rest, white-tails raise the flag and mule deer do not. No stamping |
| Top speed | about 35 mph ([ESF](https://www.esf.edu/aec/adks/mammals/wtd.htm)), estimates 35 to 40 mph ([Field & Stream](https://www.fieldandstream.com/stories/how-fast-can-a-deer-run)) | 31 mph, usually 24 |
| Shoulder height | 39 in, both kinds | 39 in, does and young smaller |
| Squirrel: distance at which it flees | 9.2 m on average, 1.6 to 18.8 m, from a person running ([Frontiers in Ecology and Evolution 2019](https://frontiersin.org/articles/10.3389/fevo.2019.00066/full)) | 11 m, more the faster the vehicle comes; it freezes and listens from 34 m |
| Squirrel: which tree | 49% the closest (5.3 m), 37% the second (8.8 m), 14% the third (12.4 m) (same study) | a close one, not past the vehicle, with some chance in it |
| Squirrel: how it watches | 90 to 100% of the time it looks up on all fours, seldom upright ([McGill Science Undergraduate Research Journal](https://msurjonline.mcgill.ca/article/download/94/40)) | on all fours, upright only if it was sitting up to eat |
| Squirrel: how it searches for food | moves and pauses in turns, and watches while it pauses ("Vigilance as a benefit of intermittent locomotion in small mammals", McAdam and Kramer 1998; only its title was at hand) | hops of 0.3 to 1 s between pauses of 0.6 to 2.6 s |
| Squirrel: how it runs | bounds and half-bounds: the hind feet push off together. In a relative of 100 g 456 of 501 strides were bounds, each foot on the ground for about 42% of them, at 1.7 m/s ([Wölfer and others 2021](https://frontiersin.org/articles/10.3389/fevo.2021.636039/full)) | half-bound, hind feet 33% and front feet 16% on the ground at 6 m/s (own estimate: the faster, the shorter) |
| Squirrel: speed | about 5 m/s, one estimate says 5.6 ([Wildlife Online](https://www.wildlifeonline.me.uk/animals/article/squirrel-behaviour-locomotion)) | 6.2 m/s, up the trunk 2.3 m/s (own estimate) |
| Squirrels and vehicles | no study found that measures them; they do run across in front of cars and turn back | it works out for each vehicle where it will be in the next two seconds, goes only where that leaves room, and leaves the path sooner than it freezes. About one in twelve sits on the trail when the truck comes |
| Hawk leaves its perch | no figure for red-tails found; its relative, the ferruginous hawk: median 74 m, people on foot scare it far more than a car driving past ([PLOS ONE 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5436750/)) | 34 m plus 0.8 m for each m/s, a standing truck a third of it. Also shorter on purpose |

Own choices, without a source: how often they appear and how many come onto the trail (`EVERY` and `CROSS` in `wild.js`), herd sizes, how long they graze and look back, 2.9 wing beats a second, soaring at 10 to 11 m/s.

A truck that stands still for a while calms them: they graze on at 10 m, and a squirrel comes down from its trunk again. Squirrels keep the trunk between themselves and the truck.

**Not there:** mule deer flee with a bouncing gait of their own (stotting); ours run like white-tails, because the file has no such movement. Animals make no sound and leave no tracks. The truck cannot hit them: they get out of the way (the test drives 160 times at 9 to 60 mph with a truck, a trailer and at times two more cars, half of them hunting a squirrel, and none comes closer than 0.25 m to a car's body), and nothing of them touches the driving model.

## Models

All need their credit (`README.md`, HELP).

- Deer: [Realistic Animated Doe](https://sketchfab.com/3d-models/realistic-animated-doe-3d-model-b6172618aa304473a4cf7b9246c0a218) by WildMesh 3D (William Eduardo Aleixo), CC BY 4.0. We made the mule deer's coat, the antlers, the raised tail and the triangles for far away. Its movements have names such as `Food_Eating_01_Wolf`, as if some came from another set. That proves nothing, but if its author's right to them is ever questioned, this is the file to replace.
- Hawk: [Red-tailed Hawk in Flight](https://sketchfab.com/3d-models/4abcab5af9044a939fb5a55bff9e5000) and [Red-tailed Hawk](https://sketchfab.com/3d-models/a2c4f40d906249fb8be7ea2b041d7699) by Oregon State University Ecampus, CC BY 4.0. Movements are ours.
- Squirrel: [Eastern gray squirrel](https://sketchfab.com/3d-models/eastern-gray-squirrel-111eaa6a9868485bb2ae71a9b409fbb8) by Fayer Wildlife 3D, CC BY 4.0. The file only sits, its tail grown together with its back. `tools/wildlife/squirrel.py` cuts the tail free, paints fur where the cut was, gives it 23 bones and works out all its movements.

One squirrel for everything: until Dec 29 a second model ran and climbed, and Adam saw the change. `poseSquirrel()` starts every movement from the pose that was last on the screen, and the test "the squirrel is one animal" measures that no joint jumps. If Blender finds no weights ("Bone heat failed"), move the end of the blade (`GAP`) by a few thousandths.

The four files as downloaded (`doe.glb`, `hawk-flying.glb`, `hawk-perched.glb`, `squirrel.glb`) are not in the repo; they are in the project files, `wildlife/originals/`.

## Cost

Deer 5,200 triangles near and 1,400 from afar, hawk 2,000 and 800, squirrel 5,000 within 9 m and 1,400 beyond. One draw each. 0.3 MB of models and 0.45 MB of coats, fetched on dirt only. Not measured on a phone.
