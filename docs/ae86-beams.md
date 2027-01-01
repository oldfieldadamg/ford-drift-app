# AE86 Trueno coupe with a 3S-GE BEAMS (1987)

Adam, Dec 29, 2026: "Add the ae86 beams coupe we just added to the assets folder", as a separate car; the 1.6 hatch stays as it is. On the engine: "It's a 2.0L 3SGE beams blacktop dual vvti, so ir needs the appropriate sound from the simulator + ITB noise layered". Gearbox: "6 speed j160 that's typically paired on the altezza". Final drive: "4.3 FDR typical of ae86". In the game: `toyota_ae86_trueno_coupe_beams`.

## The model

Made by Adam with Claude in Blender (`1987_toyota_ae86_trueno_coupe_beams.glb`, 11 MB, 310,000 triangles, with a note `HANDOFF.txt` about its axes, sizes and names). Dash, door panels, rear seat and other trim in it are adapted from ["Toyota AE86 Black Limited Kouki"](https://sketchfab.com/3d-models/toyota-ae86-black-limited-kouki-80854ba302034431b517f523db328129) by Martin Trafas, CC BY 4.0: `credit` in `app/data/cars/toyota_ae86_trueno_coupe_beams.json`, shown in HELP, has to stay. The file is not in the repo; it is in the project's files under `new-assets/ae86-beams/`. To make the car again:

    node tools/beams-coupe.mjs <file>.glb                      # 26 s; --tell: what each piece costs
    node tools/car-shade.mjs toyota_ae86_trueno_coupe_beams    # body and cabin, 1 min 45 s, after every run of the one before
    python3 tools/squeeze.py toyota_ae86_trueno_coupe_beams    # packs the files tighter, 5 s

119,930 triangles outside (limit 120,000), 45,600 in the cabin. The file's own small pictures give the colours; the number plate, floor mats, seat cloth, heater, radio and clock stay pictures (`tools/beams/prints.mjs`).

- **Parts that open** (`panels`): both doors, hood, trunk lid and the two pop-up headlights, with the hinges and angles of the note. The headlights are used: `render/car.js` draws every panel whose name starts with `pop_` as a mesh of its own and raises it when the lamps are lit. The rest does nothing yet.
- **Left out**: the engine and its bay, the inside of the trunk and what is under closed panels (about 100,000 triangles). They wait in the file for a hood that opens.
- Black and white of the rear panel lie on each other: that piece may not be thinned, or white comes through the black.
- The cabin is adapted to a left-hand-drive car, as in the file. The outer vent on the passenger's side was open to the back; a dark wall behind it closes it.

## The cabin beside photos

Compared with [a 1987 Sprinter Trueno GT at Cars & Bids](https://carsandbids.com/auctions/3LeAoZYy/1987-toyota-sprinter-trueno-gt), 20 photos of its cabin, only looked at. Dash, doors and console are nearly black vinyl with a grain, the upper door panels a salt-and-pepper tweed, the carpet black, the roof lining beige-grey. Different on purpose, because Adam's file has it so: left-hand drive, checkered mats, striped seats with a thin blue line, a deep wheel with blue bolts, silver door handles.

Gauges: `cockpit/gauge-beams.js`, drawn after the file's own cluster: tachometer to 9 with red from 8,200 (the file's: to 8 with red from 7,500, too short since the limit went up), speedometer to 130 mph (the car reaches 141, the hand then stands a little past the end), fuel, water, oil. Those three and the mileage stand still, the game has no such numbers.

## Figures

| | In the game | Where from |
|---|---|---|
| Engine | 1,998 cc, 86 x 86 mm, 11.5 to 1, 210 PS at 7,600, 216 Nm at 6,400 | the Altezza RS200, [goo-net](https://www.goo-net-exchange.com/catalog/TOYOTA__ALTEZZA/1009948/) |
| Limiter | 8,200 rpm | Adam, Jan 1, 2027: "Raise beams ae86 redline to 8200rpm". The Altezza's is 7,700 ([projectjdm](https://projectjdm.org/blog/engine-3s-ge-beams-deep-dive)), so this stands for an engine computer of its own. Power stays 207 hp and the pull below 7,700 stays as it was (`peak` in `drivetrain.js`); each gear goes 6% further, 2nd to 59 mph, 3rd to 86 |
| With 45 mm throttle bodies | 200 hp on a dyno in another AE86, so 207 hp was kept | [Cyrious Garageworks](https://www.cyriousgarageworks.com/swapped-beams-3sge-ae86/2/) |
| Gears | 3.874, 2.175, 1.484, 1.223, 1, 0.869 (J160), final drive 4.3 | goo-net; the final drive is Adam's |
| Size | 4,217 x 1,644 x 1,338 mm, wheelbase 2,400, track 1,415 and 1,406 | the file |
| Wheels | RS Watanabe 14 x 8, offset -3, 195/60R14. An inch wider than the tire's maker allows (5.5 to 7), so the rim stands out a little, in the file too | the file |

**Estimates**, because no magazine tested such a car: 985 kg (coupes weighed [about 925 to 940](https://www.ae86drivingclub.com.au/forums/archive/index.php/t-8614.html), the engine and gearbox add to it), 54% in front, 0-60 mph in 5.7 s, quarter mile 14.2 s, top speed 141 mph (where the air holds it; 6th would go to 147), 0.85 g and 140 ft from 60 mph as the hatch on the same tires, clutch-type differential, noise in the cabin.

No ABS, no traction or stability control, as in the hatch.

Parts in the SHOP and their sources: `docs/parts.md`. Sound: `docs/engine-sound.md`.
