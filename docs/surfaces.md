# Surfaces: grip and drag, real and ours

The Surface Lab of the off-road park has a strip of each, 60 x 12 m, on level ground: right turn off the Meadow Loop, a quarter mile from the camp. Code: `app/src/physics/surface-lab.js` (grip, places, shapes), `soil.js` (how they give way), `trails.js` (what is said on the way in).

**Grip** is the most a tyre pulls, brakes or corners, as a share of the load on it. **Drag** is what the ground takes away because the wheels sink in and push it aside, as a share of the truck's weight. On soft ground drag decides more than grip.

| Strip | Ours: grip | Ours: loose | Real: grip | Real: drag |
|---|---|---|---|---|
| Dry dirt | 0.68 | 1.5 cm | dry earth road 0.68 peak, 0.65 sliding [1]; dry clay 0.5 to 0.6 [2] | 5 to 8% [1] |
| Gravel | 0.60 | 3 cm | 0.60 peak, 0.55 sliding [1]; dry rolled gravel 0.6 to 0.7 [2] | 2% rolled [1] |
| Slickrock | 0.95 | none | no measurement of a tyre on sandstone found. Rubber creeping on dry concrete 0.95 to 1.07 [3]; dry asphalt at speed 0.8 to 0.9 [1]. Navajo sandstone is described as "much like sandpaper" [4]. **Estimate** | 1.5% (concrete) [1] |
| Wet slickrock | 0.55 | none | wet asphalt 0.5 to 0.7, wet concrete 0.8 [1]; sandstone is known to be slick when wet [4]. **Estimate** | as dry |
| Light sand | 0.60 | 25 cm, firm | no figure found that says what kind of sand; between loose sand and dirt. **Estimate** | about 7% at 20 psi, half of it in old tracks [5] |
| Sugar sand | 0.45 | 50 cm, dry and loose | loose sand 0.3 to 0.4 [2]; what the sand itself can bear levels off at 0.42 to 0.5 [6] | 25 to 30% [1]; 30 to 47% in the weakest sand [7] |
| Mud | 0.40 | 16 cm | wet earth 0.55 peak, 0.4 to 0.5 sliding [1] | 10 to 35% on fields [1] |
| Shallow Mud | 0.35 | 5 to 10 cm on packed gravel | no figure; see `docs/mud.md` | |
| Medium Bog | 0.25 of the clay under it | 10 to 34 cm | no figure; see `docs/mud.md` | |
| Deep Bog | 0.25, by the clay under it | 40 cm to 1.5 m | no figure; see `docs/mud.md` | |
| Water, 12 in | 0.60 less a quarter | none | wet rolled gravel 0.3 to 0.5 [2] | `docs/water.md` |
| Packed snow | 0.27 to 0.28 | 4 cm | 0.2 [1]; see `docs/snow.md` | |
| Fresh snow, 8 to 32 in | 0.32 at 38 psi, 0.39 at 12 psi | 20 to 80 cm | see `docs/snow.md` | grows with depth, see there |
| Ice | 0.09 | none | 0.1 [1] | |
| For comparison | | | dry asphalt 0.8 to 0.9, packed snow 0.2, ice 0.1 [1] | |

Sources: [1] Wong, *Theory of Ground Vehicles*, and Bosch, as listed at [hpwizard.com](https://hpwizard.com/tire-friction-coefficient.html). [2] [engineeringtoolbox.com](https://www.engineeringtoolbox.com/amp/tractive-effort-d_1783.html). [3] arXiv 2501.12561. [4] [Wikipedia, Slickrock Trail](https://en.wikipedia.org/wiki/Slickrock_Trail). [5] [unsealed4x4.com.au](https://unsealed4x4.com.au/the-science-of-sand-driving-in-your-4wd/). [6] Mason and others, 2018, Mississippi State University. [7] [U.S. Army Waterways Experiment Station](https://apps.dtic.mil/sti/pdfs/AD0632245.pdf), a 4x4 jeep.

## Water depths

Behind the strips, four basins (29 x 12 m) and a pool (60 x 29 m) of still water, for fording and floating. `wet` in `STRIPS` is the depth, `ramp` how long the way down is. A striped post shows it in feet.

| Depth | Bronco, weight left on front and back wheels | Real figure |
|---|---|---|
| 6 in | all of it | below the rims |
| 12 in | 970 kg or more on each axle | |
| 20 in | 884 / 776 kg | Proving Ground's basin has the same |
| 33 in | 382 / 321 kg | Ford lets a Bronco with 35-inch tires wade 33.5 in |
| 42 in | 18 / 0 kg: the back floats | Nissan Patrol, back wheels light at 37 in (UNSW, `docs/water.md`) |
| 66 in | 0 / 0: it floats and paddles across in about 40 s | |

## How each gives way

Bekker's formula with measured soils (`SOILS` in `soil.js`): sugar sand is dry sand (kc 0.99, kphi 1528, n 1.1), light sand is "LETE sand" (102, 5301, 0.79, [list](https://mail-archive.com/projectchrono@googlegroups.com/msg01991.html)), dirt is sandy loam, mud is lean clay. Pressing a rut into fresh ground takes, worked out for the Bronco: light sand 10% of its weight, sugar sand 24% (9 cm deep), mud 26%. For gravel no measured numbers were found: it has loam's.

## What the truck does with it

Bronco, full gas from a stop over 49 m (`4 HIGH`), and braking from 27 mph:

| Strip | Time | Ruts | Braking |
|---|---|---|---|
| Slickrock | 4.2 s | none | 0.95 g |
| Dry dirt | 4.6 s | 2 cm | 0.77 g |
| Wet slickrock | 4.6 s | none | 0.56 g |
| Light sand | 4.9 s | 2 cm | 0.72 g |
| Gravel | 5.0 s | 3 cm | 0.78 g |
| Water, 12 in | 6.4 s | none | 0.63 g |
| Sugar sand | 6.5 s | 9 cm | 0.92 g |
| Mud | 7.0 s | 13 cm | 0.79 g |

On loose ground braking is better than the grip alone, because the wheels plough in as well. That is real: on loose gravel locked wheels stop a car in a shorter way than ABS (NHTSA, SAE 1999-01-1287: ABS needs 27% more).

## Where these figures count

In the park, on the rock trail and at River Crossing, in both ranges: there `crawler.js` drives. Everywhere else dirt has 0.68, in high and low range (setting "Grip on dirt" for high range). The wheels' own mass was missing across the struts until Dec 24, so that brakes and corners were 16% stronger than the grip; now they match (test in `crawler.test.js`).

## Not in it

With less air a truck sinks less, which halves the drag in sand and mud or better: `docs/tyres.md`. All drag figures above are at 38 psi. The jeep of [7] gained more than ours does: in air-dry sand it pulled 0.12 of its weight at normal pressure and 0.57 to 0.88 with tyres a third flatter. Not here: grip that changes with speed, mud that sticks in the tread, sand that is wet below.
