# Mustang Dark Horse and Dark Horse SC

Adam, Dec 30, 2026: "Adjust the dark horse to be actual dark horse specs and copy the car and study the dark horse SC and make any visual changes that distinguish it from the normal dark horse including specs. Make sure sounds match. Dark horse sc is dct reg dark horse lets make 6 speed".

| | Dark Horse | Dark Horse SC |
|---|---|---|
| In the game | `ford_mustang_dark_horse_2024`, new | `mustang`, as before, so saves, tunes and v4.8's recordings stay right |
| Trim | 2024 with the Handling Package | 2026 with the Track Pack, the car the magazines tested |
| Engine | 5.0 l V8, 500 hp at 7,250, 418 lb-ft at 4,900 | supercharged 5.2 l V8, 795 hp at 7,200, 660 lb-ft at 4,600 |
| Gearbox | Tremec TR-3160, six-speed manual: 3.25, 2.23, 1.61, 1.24, 1, 0.63; final 3.73 | Tremec TR-9070, seven-speed dual-clutch: 3.14, 2.05, 1.43, 1.1, 0.86, 0.68, 0.56; final 3.73 |
| Weight | 3,968 lb | 4,110 lb (4,263 without the Track Pack) |
| Tires | 305/30R19 on 10.5, 315/30R19 on 11 | 305/30R20 and 315/30R20 Cup 2 R on 11.5, carbon wheels |
| 0-60, quarter mile, top speed | 4.1 s, 12.5 s at 115 mph, 166 mph | 2.9 s, 10.8 s at 131.8 mph, 180 mph |
| Stopping, skid pad | 60-0 in 94 ft, 1.12 g | 70-0 in 131 ft (Car and Driver), 1.11 g |
| Sound | the Mach 1's 5.0 (`coyote`), redline 7,500 | the supercharged 5.2 it always had |

Compared with the game: `docs/vehicle-specs.md`.

## Sources

- Dark Horse: [Ford's 2026 technical specifications](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/specs/2026_Mustang_Technical_Specs.pdf), [Ford's 2024 order guide](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2024/order-guides/2024_Ford_Mustang_Order_Guide.pdf) (colours of mirrors, brakes, wing, belts), Edmunds' test of the manual (60-0, skid pad; it was slower there, 4.6 s and 12.8 s at 111.6 mph).
- Dark Horse SC: Ford's technical specifications of Sept 22, 2026, and [Ford's article with the photos the body follows](https://www.fromtheroad.ford.com/us/en/articles/2026/new-mustang-dark-horse-sc); tests by MotorTrend, Car and Driver (3.0 s, 10.8 s at 134 mph) and Edmunds (3.4 s, 11.1 s, 60-0 in 97 ft).
- Downforce of the SC: 620 lb at 180 mph, Ford.

## The bodies

The regular car has the 3D model the game always called Dark Horse SC, which really shows the regular one: its nose, its vent, its small wing. `tools/export-cars.mjs` writes it, now without the white rest of a badge in the grille and with dark mirror caps.

The SC is made from it by `tools/dark-horse-sc.mjs`, 3 s, from shapes written after Ford's photos. No photo, badge or font of theirs is in the repo.

**How it was measured** (Dec 30, after Adam's "Try harder on the model, seats and especially exterior"): for several of Ford's photos the camera was worked out from points that both cars share (wheels, windows, lamps), all of them together. A corner seen in two or more photos then has one place in space. Edges and corners in the files below are those places; between them the shapes are ours.

**Which SC** (Dec 30): Ford's photos show two. The blue car has the Track Pack: carbon wing on two posts, painted ducktail, carbon wheels with five forked spokes, green calipers. The red one is the standard car: low wing on a wide foot, smooth lid, alloy wheels, blue calipers. Adam picked "Track Pack, like the blue car", so compare rear and wheels with the blue car only; nose and hood are the same on both.

- `tools/dark-horse/body.mjs` puts everything together, takes away what the new parts replace, and closes the wheel arches, whose liners have holes.
- `nose.mjs`: painted up to the lamps with sharp edges (`cage.mjs` hangs a face between measured corners; its `soft` rounds the edges that two faces share, here 2 cm to either side), five openings, hexagons, splitter, side markers, a running horse drawn by hand.
- `lamp.mjs`: the inside of the headlights: three square lenses, a thin line around each, and above them the brow, three straight bars (`BROW`) almost touching, along the edge of the hood. The brow is amber: it is in every photo Ford has of the SC, standing and driving (SC 3 head-on, Track Pack 7 from the side); the regular car's bars are not touched. `tools/lamps/cars.mjs` gives the bars their light, a paler middle between two amber edges, and moves them to just outside the clear cover (`ahead`), which turned them a dull green.
- `hood.mjs`: the carbon frame around one large vent with its blades, hood pins.
- `tail.mjs`: dark band with reflectors, recess of the plate, square pipes, diffuser, ducktail (`BASE` and `EDGE`: where it leaves the paint, and its one sharp edge), wing on two posts (an upside-down wing profile whose ends sweep forward, end plates with round corners, posts with two gaps), letters. The bumper's paint is cut along `CUT`, so that nothing lies in two layers.
- Carbon is a material of its own, `WEAVE` in `render/materials.js`: twill under lacquer, worked out in the shader, no picture.
- `tools/dark-horse/wheels.mjs`: carbon wheels with five forked spokes, ceramic discs, green calipers. The openings (`NARROW`, `WIDE`) are measured in Ford's photo Track Pack 9, which shows both wheels straight from the side, and checked against the close-ups 18 and 21. Unrolled around the hub, that photo gives the front of an arm as 0.05 to 0.06 of the rim's radius and, on the side of the wide opening, a chamfer of 0.045 beside it; within a fork there is only a thin edge. The openings follow the lip's circle on the rim side, and behind them a hollow band of carbon sweeps inwards all the way round, with a ridge and a second band. The wheels may have 8,400 triangles (`WHEEL` in `tools/dark-horse-sc.mjs`): with the usual 6,000 the chamfers went soft and circles got corners. The weave is 2.5 mm a thread (`WOVEN` in `render/materials.js`). An earlier version came from one slanted close-up and had necks a quarter too slim and uneven arms: measure wheels only from straight ahead. The nuts stand in line with the spokes. Both calipers sit behind the axle, the rear one smaller and a little higher. The name on them is drawn by us (`LETTERS`), wide and upright, letter tops towards the tire, and reads the right way on both sides of the car; the brake maker's name is left off.
- `tools/dark-horse/panels.mjs`: helpers to lay sheets, bands and meshes on a body.

Inside (`app/src/cockpit/interiors/dark-horse.js`): the regular car has blue seams, a shift lever and a clutch pedal, and no letters of an automatic on its screen; the SC has paddles behind the wheel, red seams, a rotary knob on carbon, a button for the parking brake, two green lines down the seats, green belts, and no rear seats (Track Pack).

The seats of both are Recaros (`recaro.js`): openings for belts, perforated suede in the middle, seams, stitches and buckles. They are an option on the real regular car. Leather, suede, carpet and carbon come from the patterns of the detailed cabins (`render/cloth.js`); `fine.js` sorts out which triangles get them, for any cabin drawn by hand. Still missing: the names of Ford and Recaro, which are trademarks.

## Reflections

Checked as car makers do it, with zebra stripes: a shader that paints stripes by the direction the lacquer mirrors. A stripe that breaks shows a seam that the plain picture only hints at. What was wrong on both cars, and what repairs it:

- The model's panels have seams where the directions of the two sides differ by a few degrees, so the horizon broke into steps on the rear fenders. `tools/even-paint.mjs` gives each point of the paint the average direction of the panel within 7 cm, leaves everything alone that looks more than 10 degrees another way (folds, gaps), and is run by `export-cars.mjs` and `dark-horse-sc.mjs`.
- Directions are stored in steps of half a degree, too coarse for a mirror. `finer()` in `render/car-mesh.js` takes the smoothest ones that round to those in the file, for the paint of every car.
- The printed edges of the windows were dull plastic, which shone beige at a flat angle beside dark glass. They are glossy black now (`isPrint` in `export-cars.mjs`).
- Carbon has the same gloss as the lacquer; it was half dull.
- The side markers behind the rear wheels were half black, the regular car's middle daytime light stuck out of its lens.

To make both again:

    node tools/export-cars.mjs ford_mustang_dark_horse_2024
    node tools/dark-horse-sc.mjs
    node tools/car-shade.mjs ford_mustang_dark_horse_2024
    node tools/car-shade.mjs mustang
    python3 tools/squeeze.py mustang ford_mustang_dark_horse_2024
    npm run build && node tools/car-cards.mjs

## Own choices and estimates

- Springs, camber and pressures of the regular car: 37 and 130 N/mm (Handling Package) with the levers of the Mach 1's axles (0.96 and 0.49), which bobs 1.35 and 1.37 times a second; -1.21 and -1.14 degrees; 33 psi. Found by the thread that sets every car to factory specs (`docs/suspension.md` on `claude/project-thread-j4ydiv`). None are published for the SC: a little stiffer than the Shelby GT500, its closest relative.
- How much weight lies on the front wheels is not published for the SC: 53% stays. The regular car's downforce is an estimate, a little more than the Mach 1's. How it sounds inside is the Mach 1's cabin. The SC's cabin did not change.
- The regular car has the Handling Package, because the 3D model wears its tires and wing. Without it the real one has 255/40R19 and 275/40R19.
- The 3D model of both is as tall as it always was, which is a little off the real height; only the picture.
- Under the skin of the SC (wheelbase, track) nothing moved: the real one is 1 inch longer at the nose, ours is not.
- v4.8's recordings (`as48`) keep the old weight and gears.

## After a change

    node --test app/test/even-paint.test.js app/test/vehicle-specs.test.js app/test/interiors.test.js app/test/outside.test.js app/test/lamps.test.js app/test/gauges.test.js app/test/car-shade.test.js
