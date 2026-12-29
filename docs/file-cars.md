# Mustang GTD, Mustang Mach 1 and Bronco: made again from their files

Adam, Dec 28, 2026, asked whether these three could be processed again, and picked "All three from your files": the files he had uploaded on Dec 17, at far more detail than the first copies had. They stand in until better files are found or made. Until then `cars/<id>.json` is only for v4.8 and the recordings; `tools/export-cars.mjs` leaves these three alone.

| | Triangles outside (limit 120,000) | Cabin (limit 105,000) | Before, outside and cabin together |
|---|---|---|---|
| Mustang GTD | 119,000 | 56,000 | 104,000 |
| Mustang Mach 1 | 113,000 | 42,000 | 101,000 |
| Bronco | 101,000 | 21,000 | 79,000 |

The Mustangs had none of the pictures of their files before, so grilles, stripes, badges, carbon and every button were missing.

The files are not in the repo. Whose they are stands in `credit` of `app/data/cars/<id>.json` and in HELP.

    node tools/gtd.mjs <file>.glb && node tools/car-shade.mjs ford_mustang_gtd_2025 ford_mustang_gtd_2025-cabin             # 25 s, then 2 min
    node tools/mach1.mjs <file>.glb && node tools/car-shade.mjs ford_mustang_mach1_2021 ford_mustang_mach1_2021-cabin
    node tools/bronco.mjs <file>.glb && node tools/car-shade.mjs ford_bronco_4dr_2022 ford_bronco_4dr_2022-cabin             # 40 s, then 2 min

`--tell` says what each material costs. Afterwards build, look at the car, and make its small picture (`tools/car-cards.mjs`).

## How it works

- `tools/pictured-car.mjs` is shared: it reads a file, sorts its pieces by material and by the colour they have in the file's picture (`looks`), leaves out what nobody can see, thins out the rest and writes the car (`makeCar`) and its cabin (`makeCabin`). To use a better file later: a new script with new `looks`, the rest stays.
- **Size, wheels and mounts are those of the first copies** (`app/data/cars/<id>.json`): 9.838, 9.986 and 10.44 units in a metre. So the driving, the off-road accessories (`physics/truck-mounts.js`) and the marks of a rolled truck (`physics/body-marks.js`) stay right. The shapes are the same, only finer.
- Grilles, lamps, badges and stripes are drawn from the file as seen from front, back, above or the side (`views`), all in one picture for each car. The Mustangs' badges are only relief in their files; `carved()` cuts them out.
- Cabins: buttons with their signs and seams keep the file's own picture and relief (`RELIEF`, material 13: colour in the upper half of the picture, directions in the lower). Leather, suede, carbon, carpet are those of `core/cloth-kinds.js`.
- Doors, hoods and lids are pieces of their own (`panels` in the model's .json), for damage later; the Mach 1's file has its trunk lid in one piece with the body.
- Calipers do not turn with the wheels (`cal0` to `cal3`), and the Bronco's rear axle hangs between its wheels (`axle`, `render/axle.js`).

## The Bronco's file

- Every surface is there twice, back to back, and which way round is random. `tools/outward.mjs` keeps one of the two, turns neighbours the same way and finds the outside: a closed body such as a door faces away from its middle, anything else faces where there is more room. Paint that faces inwards is black in the game.
- `tools/bronco-read.mjs` finds the pieces of the wheels by place, because tyres, rims and half of the chassis share one material.
- It has no pictures. Ours: the map on the screen, the signs on the climate panel and the wheel, all colours. They follow photos of the Wildtrak: black, a dark grey face across the dash, blue in the grab handle, silver at the foot of the steering wheel ([Edmunds](https://www.edmunds.com/ford/bronco/2021/pictures/), looked at Dec 29, 2026).
- Not like a real one: the steering wheel's rim has visible corners from close by, the number plate is blank, "GOAT" is not written on the dial.

After a change: `node --test app/test/detailed-cabins.test.js app/test/standing.test.js app/test/car-shade.test.js app/test/gauges.test.js app/test/outside.test.js`, then `node tools/drive-next.mjs cockpit`.
