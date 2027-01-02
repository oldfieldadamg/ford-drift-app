# Tyres that give, and tyre pressure

Adam, Dec 24: "If we do tire pressure we should try an implement a soft tire model so it looks appropriate", with one tyre for the road and one for dirt, scaled to each car. Models: BFGoodrich KO3 for dirt, Falken Azenis RT615K+ for the road. The tread is drawn after them by hand, without names or lettering, because this repo is public. The F1 car keeps its slicks.

| File | What it does |
|---|---|
| `physics/tyre-pressure.js` | the pressures, how stiff a tyre is, what less air does on soft ground |
| `physics/crawler.js` (`inflate`) | the trucks' tyres in the driving: softer spokes, softer rubber, more rolling resistance |
| `physics/soil.js` (`firmer`) | how much less they sink |
| `physics/low-range.js` | the control, and air going in and out (`breathe`) |
| `physics/tyre-kinds.js` | the five tyres in the driving: depth, how open, and which one a car wears |
| `render/treads-more.js` | the three treads that are parts, loaded when a car wears one |
| `render/tread.js` | the two tread patterns that cars come with, worked out as pictures at the start |
| `render/tyre.js` | shape, and the bending, done by the graphics card |
| `render/tyre-wall.js` | what stands on the sidewall: name, size, small print, fine ribs, wear; loaded after the first pictures, for the player's car only |
| `render/tyre-fit.js` | where the tyre of each car model is, and how large its rim is |
| `physics/tyre-size.js` | sizes as written on a tyre, `docs/wheel-sizes.md` |
| `render/flex.js` | how far each tyre gives, for the picture |

## Five tyres

Trucks come with the all-terrain and cars with the sports tyre. GARAGE, Parts has three more, each drawn after photos of the real tread and with our own name on the sidewall (Adam, Dec 28: "find another tire or two and a mud terrain off road tire").

| Tyre | After | Tread | Drawn openness | On it |
|---|---|---|---|---|
| All-terrain | BFGoodrich KO3 | 12 mm | 21% | Dearborn All-Terrain |
| **Mud-terrain** | BFGoodrich Mud-Terrain T/A KM3 | 14.3 mm (18/32 in) | 37% | Dearborn Mud-Terrain |
| Sports | Falken Azenis RT615K+ | 6.5 mm | 18% | Dearborn RS-R |
| **Sticky road** | Bridgestone Potenza RE-71RS | 5.6 mm (7/32 in) | 13% | Dearborn RS-X |
| **Track day** | Yokohama ADVAN A055 | 3.2 mm (4/32 in) | 4% | Dearborn Track |

Depths and weights: tiresize.com, yokohamatire.com. The grip of the two road tyres was among the parts before (`docs/parts.md`); now one also sees them.

What the mud-terrain does against the all-terrain:

| Where | Ours | Measured |
|---|---|---|
| Mud, pull | x 1.34 | x 1.34 ([Tyre Reviews](https://www.tyrereviews.com), all-terrain against mud-terrain on one truck) |
| Dirt | x 0.93 | 0.945 (the same, lap time squared), 0.914 (Tire Rack, 0 to 30 mph on dirt: 98.8 ft against the KO3's 90.3) |
| Dry road | x 0.975 | 0.975 (Tyre Reviews, lap time squared) |
| Rolling resistance | x 1.12 | 11.5 against 10.3 kg/t (the same) |
| Rock, sand, gravel | the same | gravel 61.12 and 60.92 s: no difference |
| Weight of four | Raptor R +46 lb, Bronco -17 lb | tiresize.com, in each truck's size |

Why it pulls in mud: a deeper and more open tread is a larger paddle, and its grooves are 19 mm wide instead of 7.7, so mud holds on to less rubber and flies out at 71% of the speed (`holds`). That explains 17% at a walking pace. The rest, 1.15, is set so that the whole meets the test (`bites`). In the Medium Bog of the Surface Lab a Bronco and a Raptor R are about 10% quicker with it. In the middle rut of the Deep Bog a Bronco gets stuck on either; a Raptor R in high range comes through on the mud-terrain only.

`node --test app/test/tyre-kinds.test.js app/test/tyres.test.js` compares all of this. A new tyre: a line in `KINDS`, a tread in `treads-more.js`, a name in `tyre-wall.js`, `tread` on its part in `catalog.js`.

## Two halves

- **Trucks with a low range, where `crawler.js` drives** (the park, the endless grounds, and low range anywhere): pressure changes the driving, and the picture shows what the driving works out.
- **Elsewhere the give is only drawn**, from the real load on each wheel. Handling on the road and in Drift is as it was. A truck in high range on the other dirt tracks sinks less with less air, and nothing else changes.

Control: I on the keyboard, RB on a gamepad, PSI on a phone. 38, 20, 12 psi and back. It moves at 13 psi a second; a real one takes minutes.

## Numbers

| Number | Value | From |
|---|---|---|
| Pressure on the label | 38 psi | Raptor R 38 front and back ([tirepressure.com](https://tirepressure.com/2023-ford-f-150-tire-pressure)); a Bronco on 35-inch tyres 39 (owner's photo, bronco6g.com, thread 135451) |
| 20 and 12 psi | our choice | Bronco owners name 15 to 22 for trails (same thread) |
| Stiffness | Rhyne: kg/mm = 0.00028 x kPa x root of ((1.03 - 0.004 x aspect) x width x outside diameter, mm) + 3.45. Up to 6.8 the rim stood in its place, which made the tires a quarter to a third too soft | within 0.1 in of a 275/65R18 measured at 42, 15 and 10 psi (forum.ih8mud.com, thread 796283) |
| Rolling resistance | (38 / psi) ^ 0.4 | SAE J2452; the power is a usual one, not measured for these tyres |
| Less sinking | strength of the ground x (give / give at 38 psi) ^ 1 in sand, ^ 0.5 in clay | U.S. Army wheel tests, "mobility numbers" (WES, Turnage; reviewed in the thesis oliveira-peca82 at dspace.ncl.ac.uk). They tested sand and clay; loam counts as clay here, which is our choice |
| Stretch along the ground | 350 kN/m x root of the stiffness | estimate |
| Sideways, for the picture | 0.55 of the stiffness downwards, 0.9 along | estimate |

What comes out, tyre under a quarter of the truck's weight, first wheel in fresh ground:

| | 38 psi | 20 psi | 12 psi |
|---|---|---|---|
| Bronco gives | 16 mm | 28 mm | 41 mm |
| Raptor R gives | 19 mm | 32 mm | 49 mm |
| Bronco sinks, sugar sand | 8.6 cm | 6.0 cm | 4.7 cm |
| light sand | 1.5 cm | 1.0 cm | 0.7 cm |
| mud | 6.0 cm | 3.9 cm | 2.9 cm |
| Drag, share of its weight, sugar sand | 23% | 11% | 6% |
| light sand | 10% | 5% | 3% |
| mud | 23% | 14% | 10% |
| Rolling resistance | x 1 | x 1.29 | x 1.59 |

Light sand at 20 psi with rolling resistance is about 7%, which is the figure [5] in `docs/surfaces.md` gives.

## Grip stays the same

At walking speed the friction of tyre rubber hardly depends on how hard it is pressed on (arXiv 1512.01359), so the grip numbers in `surface-lab.js` do not change with pressure. What helps on rock is that a soft tyre wraps around edges, which the spokes do by themselves; in sand and mud it is the shallower rut.

## How the rubber looks

Adam, Dec 27: "Tire color/texture needs to be worked on, looks fake." It had a blue tint, one even shade and bare sidewalls. Now, after photos of a sports tyre and an all-terrain tyre: a darker neutral grey, a matt tread and a satin sidewall, raised letters 0.9 mm high that catch the light, the tyre's real size and small print, bands of fine ribs, darker towards the rim and lighter where it wears. The names on it, Dearborn RS-R and Dearborn All-Terrain, are our own, not a real maker's. The bead follows the rim: a tyre that is narrow for its rim is stretched, a wide one bulges (`stretches()` in `tyre-size.js`).

## Marks on the road

A mark is as wide as the section width of the tyre that leaves it, on the rim it sits on (Adam, Dec 30): 195 mm behind the AE86, 345 behind the GTD, and another size from the garage changes it, front and back apart. Up to 6.9 every car in Drift left marks 47 cm wide, and outside Drift they had 80% of the tyre's width.

- **Where.** Under the tyres as they are drawn, with the offset of the rim: `feet` of `render/car.js`, which `stage.js` hands to the physics (`c.feet`, for the marks of Drift in `physics/step.js`) and to `render/rubber.js` (outside Drift). Without a picture, as in tests, the physics uses its own places.
- **Edge.** Only the tread touches the road, about 85% of the section width (`across` in `physics/smoke.js`). So the mark is dark over the tread and fades out from there to the section width (`TREAD` in `render/effects.js`; our own choice).
- **Left out.** In a slide a mark is really as wide as the patch looks across the way it moves: width x cos(angle) + length x sin(angle). For a 305 mm tyre with a patch 15 cm long that is 330 mm at 40 degrees and 280 at 60, too little to see. The lead car in Tandem and opponents leave no marks.

After a change: `node --test app/test/marks.test.js app/test/road.test.js app/test/replay-film.test.js`; pictures: `node tools/smoke-shots.mjs <folder> --clean --views=marks,chase`.

## Not in it

- The jeep of the U.S. Army ([AD0632245](https://apps.dtic.mil/sti/pdfs/AD0632245.pdf)) gained far more in dry sand: it pulled 0.12 of its weight at normal pressure and 0.57 to 0.88 with tyres a third flatter. Ours gains only what it no longer loses to the rut.
- A tyre that comes off its rim at low pressure, heat, punctures, and handling at speed on soft tyres.
- Opponents, the tandem lead car, ghosts and parked trucks have the plain tyres of their small models.

After a change: `node --test app/test/tyres.test.js app/test/crawler.test.js app/test/soil.test.js app/test/park.test.js`, and look at a truck and a road car from close up.
