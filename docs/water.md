# Water: the River Crossing (sample)

Track `river`, trucks with a low range only. A shallow ford (12 in) and a deep ford (30 in) through one river; downstream of the deep ford the river is 1.35 m deep and a truck floats. It is a trial on its own page (`test-water/`), not part of a release until Adam says so.

| File | What |
|---|---|
| `app/src/physics/river.js` | the track: river bed, still level, current, soil at the bank |
| `app/src/physics/water.js` | the truck in the water (`createWade`) and waves (`createWaves`) |
| `app/src/physics/wading.js` | joins both to a run: wet grip, splash, sounds, messages |
| `app/src/world/build/river.js` | stakes, reeds, stones, colours of the shore |
| `app/src/render/water.js` | the picture of the water, two draws |

Only the crawler (`physics/crawler.js`) knows water, so a track needs `T.crawl`. Water on tracks that use `jumps.js` is not done.

## The truck

The body is cut into boxes, and each pushes up with the weight of the water it displaces. Drag is half density x area x speed squared, against the moving river. Wheels displace and drag too.

| Number | Real figure | Ours |
|---|---|---|
| Back wheels afloat | Nissan Patrol, 2,478 kg: about 0.95 m (UNSW) | the model with that truck's size: 98 kg left on the axle at 0.95 m, 0 at 1.0 m |
| Drag factor | 1.0 to 1.8 (UNSW) | nose 1.1, side 1.3, wheels 0.6 |
| Fording depth | Bronco with Sasquatch 33.5 in (Ford) | deep ford 30 in. Raptor R: not in Ford's 2024 sheet |
| Wave speed | square root of g x depth | the same, within 15% (`river.test.js`) |

Our own choices, no published figure found: `TIGHT` 0.55 (how much of the cabin's volume keeps water out), `BOW` and `HOLLOW` (how much of the push goes into waves), `SLICK` 0.75 (wet tyres on the bank), current of 4.5 m3/s.

What follows: full gas gives about 24 mph (Bronco) and 26 (Raptor R) in 12 in of water, 8 and 9 mph in 30 in. Bronco afloat at the back from about 1.05 m, Raptor R from 1.0 m.

Not in it: waves do not push the truck (only the still level and the current do), the engine does not drown, the cabin does not fill.

## Waves

A square of 128 x 128 cells, 0.25 m each, follows the truck. The slope of the surface pushes the water, and where more comes in than goes out it rises. It runs on the processor, 60 times a second, only while the water has been touched.

The idea of ripples on a grid that lift a drawn surface comes from Evan Wallace's WebGL Water and its three.js port by jeantimex (both MIT). None of their code is used: their waves have a fixed speed per picture and do not know depth.

## Cost (cloud computer, software renderer, 640 x 360)

Picture 115 ms against 120 on the Sandstone Trail, 31 draws, 263,000 triangles. Code: about 0.9 ms more per picture while in the water. Not measured on a phone.

## Sources

- UNSW Water Research Laboratory, TR 2017/07, full-size cars in water: https://www.unsw.edu.au/content/dam/pdfs/engineering/civil-environmental/water-research-laboratory/publications/WRL-TR2017-07-Vehicle-Stability-Testing-for-Flood-Flows.pdf
- Bronco: https://bronco6g.com/forum/attachments/ford-bronco-technical-specifications-pdf.646343/
- Raptor R: https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2024/specs/2024-Ford-Raptor-and-Raptor-R-Tech-Specs.pdf

After a change: `node tools/dirt-test-solid.mjs`, `node tools/track-cards.mjs`, `node --test app/test/river.test.js app/test/crawler.test.js`. Its page: `npx vite build --mode test-water --config app/vite.config.js`.
