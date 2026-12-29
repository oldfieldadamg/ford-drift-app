# Tyre and rim sizes, and where the tyres stand

Adam, Dec 25: tyres clip through the ground, the two sliders for sidewall and wheel do the same, use real sizes like 245/45R17, compare rim width with tyre width, line the rim up with the bead, most of all on the AE86.

## Standing on the ground

The driving works with a ground at height 0 (or a formula, or heights 1 m apart). The picture lies above it: asphalt 3 cm, paint and kerbs more, dirt ramps 7 cm. Tyres were drawn at the height of the driving, so they sank in: 3 cm on asphalt, 4.5 cm on most dirt, up to 14 cm on hills.

`render/contact.js` asks `land.under()` (`world/land.js`) for the drawn ground under each tyre and lifts that wheel to it; the body follows as on springs. Only the picture changes. Rivals and ghosts get the usual height of a road (`onRoad`). In mud pits and splashes the car is meant to sink. On soft ground the tyre stands in its rut, which `hollows.js` really draws. Kerbs, paint and marks on level tracks lie closer to the asphalt than before (`onTop` in `road.js`).

Measured in the browser, tyre against drawn ground, standing and driving: asphalt 0 to 0.4 cm, dirt, ramps and trails 0 to 0.4 cm, 1.5 cm on the steepest places of the Proving Ground.

## Sizes

`physics/tyre-size.js`. A size is [section width mm, sidewall %, rim diameter in, rim width in]. Saved as `look.fit = { front, back }`; the old `rim`, `side` and `wWid` of a save or a car file become the nearest size (`ofOld`).

| What | How | From |
|---|---|---|
| Height | rim + 2 x width x ratio | how sizes are defined |
| Rim a width is measured on | 0.7 to 0.9 x width, by ratio | agrees with the 7 rows tried of Michelin's data book, 2017 (a copy is at images.carid.com) |
| Rims that fit | half an inch to an inch either way | the same book |
| Width on another rim | 0.4 mm per mm of rim | UNECE R30, 5 mm per half inch |
| Edge of the rim | 17.5 mm above its diameter, 12 mm outside the bead | J flange; the 12 mm are ours |

What the cars wear (all other figures of the real cars: `docs/vehicle-specs.md`):

| Car | Front | Rear | From |
|---|---|---|---|
| Dark Horse SC | 305/30R20 on 11 | same | Ford, technical specifications 2026 |
| Mach 1 | 255/40R19 on 9.5 | 275/40R19 on 10 | auto123.com, Ford Performance (M-1007K-MACH1S) |
| Ford GT40 | 265/50R15 on 8.5 | 345/45R15 on 11 | rims: RM Sotheby's; tires: today's sizes closest to 10.30 and 13.50 x 15, own choice |
| Shelby GT500 | 305/30R20 on 11 | 315/30R20 on 11.5 | Ford's eSourcebook, encycarpedia.com |
| 911 Turbo S | 255/35R20 on 9 | 315/30R21 on 11.5 | Porsche, technical specifications 2021 |
| BMW 525i (E34) | 205/65R15 on 7 | same | bimmerworld.com (Style 7, the wheel of the model), auto-data.net |
| Nissan Silvia S13 | 205/60R15 on 6 | same | cobby.jp, offset 45 |
| Mustang GTD | 325/30R20 on 11.5 | 345/30R20 on 12 | tyres published, **rim widths not found**: the usual ones for these tyres |
| Ford GT | 245/35R20 on 8.5 | 325/30R20 on 11.5 | Ford, technical specifications 2017 |
| Corvette C8 | 245/35R19 on 8.5 | 305/30R20 on 11 | tirewheelguide.com |
| 911 GT3 RS | 275/35R20 on 10 | 335/30R21 on 13 | apexwheels.com, teile.com |
| AE86 BEAMS coupe | 195/60R14 on 8 | same | Adam's model: RS Watanabe 14 x 8, offset -3. An inch wider than the tire's maker allows (5.5 to 7) |
| AE86 | 195/60R14 on 7 | same | **our choice**: the factory had 185/60R14 on 5.5; the model wears wide aftermarket wheels, and 7 in with this tyre is what owners fit (club4ag wheel guide) |
| Raptor R | 37x12.50R17 on 8.5 | same | Ford, technical specifications 2024; counted as 315/80R17 |
| Bronco | 315/70R17 on 8.5 | same | the Sasquatch package: Ford Performance (M-1007-DC17A) |
| RB22 | 280/45R18 on 11 | 375/35R18 on 13.5 | widths: [Pirelli](https://www.pirelli.com), 2026 rules: 25 mm narrower in front and 30 mm in the back than the 305 and 405 of 2025. Rim widths from memory |
| Cartoon car | 265/50R17 on 9 | same | our choice |

`unit` turns millimetres into game units for each model, because the models are not all to one scale.

## What the size does to the driving (Dec 28)

Only the difference from the size a car came with counts (`sizeOn()` in `physics/tyre-kinds.js`), so a car as it comes keeps its published figures. Off for `as48`.

| What | How | Where |
|---|---|---|
| Taller tyres | every gear is longer by the ratio of the diameters: force at the road = engine torque x gear / radius | `v4pEnv` in `drivetrain.js` |
| Wider tyres | grip x (width / own width) ^ 0.2; an axle that alone gets wider only moves the balance | `SENSE` in `tyre-size.js`, `chassis.js`, `drivetrain.js` |
| Weight of four wheels | each 100 kg/m2 x width x height, plus 0.06 kg x rim diameter x rim width (inches) | `heft()` in `tyre-size.js` |
| The same weight, turning | counts 0.7 times more when the car speeds up or slows down. Our estimate: most of it sits near the edge | `TURNS` in `tyre-kinds.js`, `road.js` |
| Trucks in low range | a taller tyre lifts body, bumpers and belly by half the difference | `shod()` in `crawler.js` |

Measured against: [Car and Driver's test](https://www.priuschat.com/goto/post?id=1576142) of five wheel sizes on one Golf.

| Size | Weight | Grip | 0 to 60 | 70 to 0 |
|---|---|---|---|---|
| 195/65R15 on 6 | 40 lb | 0.83 g | 7.6 s | 130 ft |
| 205/55R16 on 7.5 | 46 lb | 0.85 g | 7.7 s | 133 ft |
| 225/45R17 on 8 | 48 lb | 0.85 g | 7.8 s | 128 ft |
| 225/40R18 on 8 | 51 lb | 0.89 g | 7.9 s | 126 ft |
| 235/35R19 on 8.5 | 54 lb | 0.88 g | 7.9 s | 126 ft |

From 195 to 235 the real car gained 6%, ours gains 4%. All five of our weights are within 1.6 lb. A shorter tyre can also make a car quicker to 60 mph, or a taller one, when it saves a shift.

Opponents, the tandem lead car and ghosts keep the size they came with. After a change: `node --test app/test/tyre-kinds.test.js app/test/vehicle-specs.test.js app/test/chassis.test.js`.

## Rim and tyre

`tyreIn()` in `render/tyre-fit.js` measures each model's rim: how far it reaches, and how far its visible edge is from the middle of the tyre. `dress()` in `render/car.js` then makes it as large and wide as the size says and puts that edge where the bead is. The AE86's rim was 23 mm wider than its tyre on each side. The sidewall leans in or out to wherever the rim holds it (`outline` in `render/tyre.js`). The Bronco's wheels keep their width, because parts of its axle belong to them (Adam will bring a new model). The F1 car and own cars keep the model's tyre, scaled.

## If wheel models are supplied

One GLB for each rim, **without a tyre**: about 5,000 triangles (15,000 at most), centred, axle along one axis, outside face named or facing +Z, in metres or with its size in the name (18x9). Brake disc and caliper as parts of their own, or left out. The edge of the rim must be real geometry. An origin that allows a public repository: made for this, CC0 or CC BY. The game adds the tyre, scales the rim to the size chosen, and lines up the bead. It would go in beside `STYLES` in `render/wheels.js`, whose edge is at radius 1.

The first wheel made this way without a file, worked out for each size: `docs/te37.md`.

After a change: `node --test app/test/wheels.test.js app/test/contact.test.js app/test/land.test.js app/test/tyres.test.js`, `node tools/drive-next.mjs menu`, and look at a car from close up.
