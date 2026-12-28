# Porsche 911 Turbo S (992, 2021)

Adam, Dec 27, 2026: "911 turbo s yes", "Replicate the gauges of each perfectly", "If any have opening hoods, doors, etc etc then retain them for future soft body damage models. Let's push the detail to the limits here", "Make sure glass is processed correctly". In the game: `porsche_911_turbo_s_2021`.

## The model

"Porsche 911 with interior" by [n.brizitskaya](https://sketchfab.com/n.brizitskaya), [on Sketchfab](https://sketchfab.com/3d-models/porsche-911-with-interior-877b1bc1739f4a2bb65d62fd7ffd9f75), CC BY 4.0 (`credit` in `app/data/cars/porsche_911_turbo_s_2021.json`, shown in HELP). Nothing in its page, comments or part names points to a commercial game; that is no proof. The file (40.7 MB) is not in the repo. To make the car again:

    node tools/porsche-turbo.mjs <file>.glb                                                  # --tell says what each piece costs
    node tools/car-shade.mjs porsche_911_turbo_s_2021 porsche_911_turbo_s_2021-cabin         # after every run of the first one

- `tools/detailed-car.mjs` has what this car and the BMW share: thinning, cutting, "only what can be seen from here" (`seenOnly`).
- Doors, hood and engine lid are pieces of their own (`panels` in the model's .json: name, first and last triangle, hinge, angle). The left door stands open in the file and is closed here. Nothing opens in the game yet.
- Ours: materials and colors, the number plate, the picture on the screen in the middle, the gauges.

## A cabin at full detail

The limit of 120,000 triangles is for a car seen from outside, where a race has eight. From the driver's seat only your own cabin is drawn, so it is a file of its own (`app/data/cabins/`, 88,000 triangles here: a race on Haruna from the seat is the heaviest picture, just below its limit of 520,000), fetched after the first picture. Until it is there the usual cockpit shows. `core/cabin-files.js` fetches it, `cockpit/cabin-model.js` makes meshes of it. Only what can be seen from the driver's head is in it, so a camera elsewhere in the cabin would see holes.

Fine surfaces (`render/cloth.js`, `tools/cloth.py`): leather, punched leather, seams, carpet, suede, speaker mesh, carbon and belts are eight patterns worked out from formulas, no photos. Each point of a cabin says which one it has and where in it it lies. Material numbers: `core/cloth-kinds.js`.

## Figures

All with sources in `app/data/real-cars.json` and beside the game's in `docs/vehicle-specs.md`: Porsche's technical specifications for the USA, 2021, and Car and Driver's test (2.2 s to 60 mph, 10.1 s at 137 mph for the quarter mile, 70 to 0 in 139 ft, 1.1 g).

Our own choices: springs, bars and camber (`chassis.js`), how loud the cabin is at a steady 70 mph (`audio/cabin.js`; the figure at full gas is measured).

Gauges: `cockpit/gauge-porsche.js`, see `docs/gauges.md`. Sound: `docs/engine-sound.md`.

After a change: `node --test app/test/detailed-cabins.test.js app/test/render.test.js app/test/car-shade.test.js app/test/vehicle-specs.test.js`, then look at it from outside and from the seat.
