# The Ford GT's cabin (second generation, 2017)

Adam, Jan 1, 2027: "Also the Ford GT needs interior work BAD". Before, the driver saw the few flat, painted pieces that the car's model has inside. Now the cabin is a file of its own (`app/data/cabins/ford_gt_2017.*`, as for the 911 Turbo S: `docs/porsche-turbo.md`), and everything in it is ours. The car itself is unchanged.

    node tools/ford-gt.mjs                                # 10 s; --tell says what each piece costs
    node tools/car-shade.mjs ford_gt_2017 --cabin         # 40 s, after every run of the first one
    python3 tools/squeeze.py ford_gt_2017                 # last

`node tools/ford-gt.mjs --whole` keeps what the driver cannot see, for pictures from other places (168,000 triangles, never for the game). Normal: about 90,000, as the limit of 105,000 for such cabins asks.

| In `tools/ford-gt/` | |
|---|---|
| `cabin.mjs` | colors and surfaces (`LOOK`), eye, wheel and screen; dash, driver's side, vents, knee panels, column, console, pedals, foot rest |
| `trim.mjs` | roof, pillars, back wall, doors with their vents, sills, floor, seats, belts, mirror |
| `wheel.mjs` | the steering wheel with its flat top and bottom, switches, paddles |
| `picture.mjs` | everything printed or shown: the screen, climate dials, switch symbols, the plate with the number |

Inside, x points left, y up and z forward, in metres from the middle of the car; `ford-gt.mjs` turns that into the game's axes.

## What it follows

31 photos, looked at and not in this repo: four of Ford's press photos of 2015 to 2017, the others of cars sold by RM Sotheby's. They were put beside our pictures from the same place, and what differed was changed, three times. Sizes: the 2,710 mm wheelbase gives the scale; the cabin has to fit the windows and pillars of the game's model; the wheel (360 mm wide) and the 10-inch screen are estimates from photos.

- Trim: dark suede, ribbed seat cloth, satin aluminum and bare carbon, as in most of the cars photographed.
- The seats are fixed in the car, as in the real one. Above the slot in each back a bridge of ribbed aluminum carries the headrest, between carbon sides.
- The console has the red start button, the gear dial, window and hazard switches. The wheel has the turn signals, wipers, lamps and the drive mode dial, because there are no stalks.

**Own choices:** the plate on the dash says 017 and not a real car's number. The map and the radio on the middle screen show no real place. The screen behind the wheel is the one the game already had (`docs/gauges.md`). No safety labels.

## Surfaces

Two patterns were added to `tools/cloth.py` and `render/cloth.js`: `rib`, the seats' corduroy, and `nap`, suede with the marks that hands and brushes leave. Those marks are large, so they come from the place in the car and not from the pattern's repeat, and run on across edges (`vRubbed`). Both are kept neutral gray (`BALANCE`, as for the GT40), because in the game's sun black cloth looked brown and in its shade blue, which no photo shows. The other cars' surfaces are as before.

## From outside

The model has dash, wheel and doors but no seats, and its back wall had the color of the car. `cockpit/interiors/outside.js` adds two seats and makes the inner side of the painted panels dark. The steering wheel's hub is in another place there than in the cabin, so the driver seen from outside keeps to the model's (`tools/driver/seats.mjs`).

After a change: `node --test app/test/detailed-cabins.test.js app/test/gauges.test.js app/test/outside.test.js app/test/driver.test.js app/test/driving-hands.test.js app/test/car-shade.test.js`, `node tools/drive-next.mjs cockpit --car=ford_gt_2017 --jobs=1`.
