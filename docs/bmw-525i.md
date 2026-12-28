# BMW 525i (E34, 1990)

Adam, Dec 27, 2026, picked it in place of the M3 E46, whose maker does not want the model used with AI: "Use the BMW 525i instead". What was asked for both cars: `docs/porsche-turbo.md`. In the game: `bmw_525i_e34_1990`.

## The model

"BMW 525i" by [Xico CGI](https://sketchfab.com/xicocgi), [on Sketchfab](https://sketchfab.com/3d-models/bmw-525i-0f017b95016c40b9838d2e6924252137), CC BY 4.0 (`credit` in `app/data/cars/bmw_525i_e34_1990.json`, shown in HELP). Nothing in its page, comments or part names points to a commercial game; that is no proof. The file (20.5 MB) is not in the repo. To make the car again:

    node tools/bmw-525i.mjs <file>.glb                                      # 25 s; --tell says what each piece costs
    node tools/car-shade.mjs bmw_525i_e34_1990 bmw_525i_e34_1990-cabin      # after every run of the first one

Four doors, hood and trunk are pieces of their own (`panels`, as for the Porsche). The hinges are set by eye; that the hood is hinged at the back is a guess.

Its cabin has good seats, dash, wheel and lining, and nothing on them. Ours, in `tools/bmw/`:

- `fittings.mjs`: vents, radio and climate panel, switches, three levers, shifter with its boot, handbrake cover, pedals, mats, all four door panels, visors, reading lamp, belts and buckles, ribs on the horn pad. `surface.mjs` finds where on the model's own surface each one sits.
- `picture.mjs`: what is printed on them, and the number plate.

What differs from the file: the front wheels point straight ahead; the tires were 4 cm too low and have the size of 205/65R15 now; dark walls before and behind the cabin, because the file has no engine and no trunk.

## What it was copied from

[A 1990 525i for the USA](https://www.grautogallery.com/vehicles/12101/1990-bmw-525i) (GR Auto Gallery, about 100 photos): tan leather, five gears, the wheels of the model. The photos were only looked at; none is in the repo. The one difference to know: a US car of 1990 still has the older engine with 12 valves. The figures and the sound here are those of the one with 24 valves (M50, 192 PS), which came in May 1990.

## Figures

| | Real | Where from |
|---|---|---|
| Power, weight, 0-62 mph, top speed | 192 PS, 1,480 kg, 8.6 s, 143 mph | [auto-data.net](https://www.auto-data.net/en/bmw-5-series-e34-525i-24v-192hp-9672) |
| Torque | 245 Nm | [zeperfs.com](https://zeperfs.com/en/fiche2532-bmw-525-i.htm) |
| Gears | 4.20, 2.49, 1.66, 1.24, 1.00 | [Bentley's manual, quoted here](https://www.autopower.se/forum/topic.asp?id=196753) |
| Final drive 3.23, brake discs | 302 x 22, 300 x 10 mm | [unixnerd.co.uk](https://www.unixnerd.co.uk/e34.html) |
| Wheels | 15 x 7, offset 20 mm | [bimmerworld.com](https://www.bimmerworld.com/Wheels-Tires/Wheels/BMW-Style-7-15x7-ET20-Wheel-36111182129.html) |

**Estimates**, because no test was found: quarter mile 16.3 s (worked out from power and weight), 182 ft from 70 mph, 0.8 g, 51% of the weight in front, springs, bars, tire pressures, noise in the cabin.

ABS only (`ONLY_ABS` in `physics/aids.js`): traction and stability control start at 0; the player can turn them on.

Gauges: `cockpit/gauge-bmw.js`, see `docs/gauges.md`. Sound: `docs/engine-sound.md`.

After a change: `node --test app/test/detailed-cabins.test.js app/test/render.test.js app/test/car-shade.test.js app/test/vehicle-specs.test.js`, then look at it from outside and from the seat.
