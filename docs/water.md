# Water: the River Crossing and the Proving Ground's basin

River Crossing is a trail of the off-road park since Dec 31, 2026 (`river` in `physics/park.js`, start place of the same name; until then a track of its own, whose address still leads there). It lies in the flat wood south of Hell's Gate. A shallow ford (12 in) and a deep ford (30 in) through one river; downstream of the deep ford the river is 1.35 m deep and a truck floats. The Truck Proving Ground (`proving`) has a basin with 20 inches of still water, in high and low range. Adam drove the river on its own page (`/test-water/`) and liked it (Dec 23). Both went out with 5.6.

| File | What |
|---|---|
| `app/src/physics/river.js` | the river: where it lies in the park, its bed, still level, current, fords and the loop through them |
| `app/src/physics/water.js` | the truck in the water (`createWade`) and waves (`createWaves`, and `createRipples` for the wheels) |
| `app/src/physics/proving.js` | the basin (`BASIN`, `provingWater`) |
| `app/src/physics/wading.js` | joins both to a run, for the crawler (`wade`) and for high range (`wadeHigh`): wet grip, splash, sounds, messages |
| `app/src/world/build/river.js` | stakes, reeds, stones, colours of the shore |
| `app/src/render/water.js` | the picture of the water, two draws |

A track gets water with `T.water`: `level`, `depth(x, z)` and `current(x, z)` in metres, `from`, `to` and `across(z)` for the strip that is drawn, `still` for water without a current, `flows(x, z)` where some of it has one, `levelAt(x, z)` where there are several levels. The park has a lake, pools and the river in one. The ground under it is the track's own.

In high range (`jumps.js`) `wadeHigh` works out where the truck stands, from that model's body and wheels, asks the same `createWade` for the push of the water and gives it back to the body: lift, drag, nose and lean. Bronco and Raptor R use their own sizes, any other truck a box of its size. In the basin the water carries 521 kg of the Raptor R in high range and 557 in low (Bronco 467 and 499), so the wheels carry about a sixth less. The wet tyres have the grip of v4.8's water there (`V48_LIQ`), on the crawler `SLICK`.

Still v4.8's flat sheet with a dip and a splash: the water players put into their own tracks and that of the other dirt tracks (`FEAT.water`).

## The truck

The body is cut into boxes, and each pushes up with the weight of the water it displaces. Drag is half density x area x speed squared, against the moving river. Wheels displace and drag too.

| Number | Real figure | Ours |
|---|---|---|
| Back wheels afloat | Nissan Patrol, 2,478 kg: about 0.95 m (UNSW) | the model with that truck's size: 98 kg left on the axle at 0.95 m, 0 at 1.0 m |
| Drag factor | 1.0 to 1.8 (UNSW) | nose 1.1, side 1.3, wheels 0.6 |
| Fording depth | Bronco with Sasquatch 33.5 in (Ford) | deep ford 30 in. Raptor R: not in Ford's 2024 sheet |
| Wave speed | square root of g x depth | the same, within 15% (`river.test.js`) |

Our own choices, no published figure found: `TIGHT` 0.55 (how much of the cabin's volume keeps water out), `BOW` and `HOLLOW` (how much of the push goes into waves), `SLICK` 0.75 (wet tyres on the bank), current of 4.5 m3/s.

## Afloat

A spinning wheel pushes water back like a paddle wheel, the way it points: a floating truck does about 2 mph at full gas and turns 6 to 8 degrees a second with the wheels turned. An Argo, 549 kg on eight paddle tyres, does 3 mph. `PADDLE` (about one row of lugs 15 mm deep), `FROTH` (no more push above 8 m/s of tread) and `CHURN` (what it costs the engine) are our own choices, set below the Argo. With nearly no weight on the wheels third gear is the highest (`AFLOAT` in `wading.js`): Adam's wish, and what a driver would do.

## On the wheels

Full gas gives about 24 mph (Bronco) and 26 (Raptor R) in 12 in of water, 8 and 9 mph in 30 in. Bronco afloat at the back from about 1.05 m, Raptor R from 1.0 m.

Not in it: waves do not push the truck (only the still level and the current do), the engine does not drown, the cabin does not fill.

## Waves

A square of 128 x 128 cells, 0.25 m each, follows the truck. The slope of the surface pushes the water, and where more comes in than goes out it rises. It runs on the processor, 60 times a second, only while the water has been touched.

These long waves run faster than a truck wades, so a slow truck leaves no wake in them. The wheels have small waves of their own (192 x 192 cells of 10 cm): 0.8 m/s, as real ones 40 cm long do, so that they trail behind each wheel in a V. Below about 5 mph only the wheels leave a wake; the body does when the truck floats or goes faster. On screen the small wakes are drawn stronger than real ones.

The idea of ripples on a grid that lift a drawn surface comes from Evan Wallace's WebGL Water and its three.js port by jeantimex (both MIT). None of their code is used: their waves have a fixed speed per picture and do not know depth.

## Cost (cloud computer, software renderer, 640 x 360)

Picture 99 ms against 111 on the Sandstone Trail, 31 draws, 263,000 triangles. Code: about 1.3 ms more per picture while in the water. Not measured on a phone.

## Sources

- UNSW Water Research Laboratory, TR 2017/07, full-size cars in water: https://www.unsw.edu.au/content/dam/pdfs/engineering/civil-environmental/water-research-laboratory/publications/WRL-TR2017-07-Vehicle-Stability-Testing-for-Flood-Flows.pdf
- Bronco: https://bronco6g.com/forum/attachments/ford-bronco-technical-specifications-pdf.646343/
- Argo Frontier 700 8x8: https://argoxtv.com/vehicles/frontier-700-8x8
- Raptor R: https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2024/specs/2024-Ford-Raptor-and-Raptor-R-Tech-Specs.pdf

After a change: `node tools/dirt-test-solid.mjs`, `node tools/track-cards.mjs`, `node --test app/test/river.test.js app/test/proving.test.js app/test/crawler.test.js`. Its page: `npx vite build --mode test-water --config app/vite.config.js`.
