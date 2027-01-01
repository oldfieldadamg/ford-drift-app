# Real specs of every car, beside the game's

Written by `node tools/vehicle-specs.mjs --write`; do not edit it by hand. The real figures are in `app/data/real-cars.json`, with their sources. `app/test/vehicle-specs.test.js` fails when a car moves away from them, unless `known` in that file says why.

"Matches" means: sizes, track and weight within 2% (height 5%, width up to the mirrors), power within 1%, gears within 5%, offsets within 1 mm, tires, rims and lugs exactly. The test results of the game are those of the Drag Strip's model; in races and on the strip a launch is 2% stronger, as Adam asked.

## What differs

| Car | What | Real car | Game | Why |
|---|---|---|---|---|
| Ford Mustang Dark Horse SC (2026) | Height | 1364 mm (53.7 in) | 1295 mm (51.0 in) | the 3D model is like that; only the picture |
| Ford Mustang Dark Horse SC (2026) | Track, front | 1626 mm (64.0 in) | 1572 mm (61.9 in) | the 3D model is like that; only the picture |
| Ford Mustang Dark Horse (2024) | Height | 1402 mm (55.2 in) | 1295 mm (51.0 in) | the 3D model is like that; only the picture |
| Porsche 911 Turbo S (992, 2021) | Lug nuts | 1 | 5 | the real car has one centre nut; bought wheels get the 5 x 130 of other 911s |
| Ford GT (2017) | Height | 1109 mm (43.7 in) | 992 mm (39.0 in) | the 3D model is like that; only the picture |
| Ford GT40 Mk I, Gulf (1968, chassis P/1075) | Lug nuts | 1 | 5 | the real car has one center nut with three ears, as its own wheels here; bought wheels need a pattern, so they get Ford's 5 x 114.3 |
| Chevrolet Corvette C8 Stingray Z51 (2020) | Height | 1234 mm (48.6 in) | 1153 mm (45.4 in) | the 3D model is like that; only the picture |
| Chevrolet Corvette C8 Stingray Z51 (2020) | Track, back | 1586 mm (62.4 in) | 1629 mm (64.1 in) | the 3D model is like that; only the picture |
| Porsche 911 GT3 RS (992, 2023) | Lug nuts | 1 | 5 | the real car has one centre nut; bought wheels get the 5 x 130 of other 911s |
| Toyota AE86 Trueno Coupe (1987) with the Altezza's engine and gearbox | Redline | 7700 rpm | 8200 rpm | raised to 8,200 rpm as Adam asked; 7,700 is the limiter of the Altezza's own engine computer |
| Toyota AE86 Sprinter Trueno (1985) | Width without mirrors | 1625 mm (64.0 in) | 1920 mm (75.6 in) | the model has wide body panels and mirrors |
| Toyota AE86 Sprinter Trueno (1985) | Track, front | 1355 mm (53.3 in) | 1422 mm (56.0 in) | the 3D model has wide wheels and its place for them; the driving uses the real 1,355 mm |
| Toyota AE86 Sprinter Trueno (1985) | Track, back | 1345 mm (53.0 in) | 1422 mm (56.0 in) | the 3D model has wide wheels and its place for them; the driving uses the real 1,345 mm |
| Ford F-150 Raptor R (2024) | Length | 5908 mm (232.6 in) | 6320 mm (248.8 in) | drawn 7% too large, so that its tires are as large as the wheels the driving counts with |
| Ford F-150 Raptor R (2024) | Height | 2047 mm (80.6 in) | 2350 mm (92.5 in) | drawn 7% too large |
| Ford F-150 Raptor R (2024) | Wheelbase | 3693 mm (145.4 in) | 3948 mm (155.4 in) | drawn 7% too large |
| Ford F-150 Raptor R (2024) | Track, front | 1887 mm (74.3 in) | 2005 mm (78.9 in) | drawn 7% too large |
| Ford F-150 Raptor R (2024) | Track, back | 1877 mm (73.9 in) | 2005 mm (78.9 in) | drawn 7% too large |
| Ford Bronco Wildtrak 4-door, Sasquatch (2022) | Length | 4813 mm (189.5 in) | 4607 mm (181.4 in) | the 3D model is like that; only the picture |
| Ford Bronco Wildtrak 4-door, Sasquatch (2022) | Wheelbase | 2949 mm (116.1 in) | 2864 mm (112.8 in) | the 3D model is like that; only the picture |
| Ford Bronco Wildtrak 4-door, Sasquatch (2022) | Track, front | 1699 mm (66.9 in) | 1655 mm (65.2 in) | the 3D model is like that; only the picture |
| Ford Bronco Wildtrak 4-door, Sasquatch (2022) | Track, back | 1699 mm (66.9 in) | 1650 mm (65.0 in) | the 3D model is like that; only the picture |
| Ford Bronco Wildtrak 4-door, Sasquatch (2022) | Weight, ready to drive | 2158 kg (4,758 lb) | 2255 kg (4,971 lb) | the truck that Car and Driver weighed, with the Sasquatch parts |

## Ford Mustang Dark Horse SC (2026)

Supercharged 5.2 L V8. In the game: `mustang`. With the Track Pack, as in the road tests: carbon wheels, carbon-ceramic brakes, wing and ducktail.

| | Real car | Game | |
|---|---|---|---|
| Length | 4841 mm (190.6 in) | 4810 mm (189.4 in) | matches |
| Width without mirrors | 1943 mm (76.5 in) | 2035 mm (80.1 in) | matches |
| Height | 1364 mm (53.7 in) | 1295 mm (51.0 in) | differs: the 3D model is like that; only the picture |
| Wheelbase | 2718 mm (107.0 in) | 2693 mm (106.0 in) | matches |
| Track, front | 1626 mm (64.0 in) | 1572 mm (61.9 in) | differs: the 3D model is like that; only the picture |
| Track, back | 1638 mm (64.5 in) | 1619 mm (63.7 in) | matches |
| Weight, ready to drive | 1864 kg (4,109 lb) | 1864 kg (4,109 lb) | matches |
| Weight on the front wheels |  | 53 % | no published figure found |
| Power | 795 hp | 795 hp | matches |
| at | 7200 rpm |  | not used by the game |
| Torque | 660 lb-ft |  | not used by the game |
| at | 4600 rpm |  | not used by the game |
| Redline |  | 7500 rpm | no published figure found |
| Driven wheels | rwd | rwd | matches |
| Gears | 7 | 7 | matches |
| Speed in each gear at the redline | 51, 78, 111, 145, 185, 234, 284 | 51, 78, 111, 145, 185, 234, 284 | matches |
| Final drive | 3.73 |  | not used by the game |
| Tire, front | 305/30R20 | 305/30R20 | matches |
| Tire, back | 315/30R20 | 315/30R20 | matches |
| Rim, front | 20x11.5 in | 20x11.5 in | matches |
| Rim, back | 20x11.5 in | 20x11.5 in | matches |
| Offset, front | 25 mm | 25 mm | matches |
| Offset, back | 46 mm | 46 mm | matches |
| Lug nuts | 5 | 5 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Brake disc, front | 420x40 mm |  | not used by the game |
| Brake disc, back | 370x30 mm |  | not used by the game |
| Steering ratio | 16 : 1 |  | not used by the game |
| Stiffness at the wheel, front |  | 41 N/mm | no published figure found; estimate: a little stiffer than the Shelby GT500, its closest relative |
| Stiffness at the wheel, back |  | 41.5 N/mm | no published figure found; estimate: a little stiffer than the Shelby GT500, its closest relative |
| Camber, front |  | -1.2 ° | no published figure found; estimate: Ford's -1.21 for the Dark Horse with Handling Package, quoted by an owner |
| Camber, back |  | -1.1 ° | no published figure found; estimate: Ford's -1.14 for the Dark Horse with Handling Package, quoted by an owner |
| Caster |  | 7.1 ° | no published figure found; estimate: 7.1 is Ford's figure for the S550 with Performance Package Level 2 |
| Ackermann: between the front wheels at 65° of steering |  | 10.92 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Tire pressure, front, cold | 33 psi | 33 psi | matches; that of the Dark Horse on the same width of tire |
| Tire pressure, back, cold | 33 psi | 33 psi | matches; that of the Dark Horse on the same width of tire |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 2.9 s | 2.9 s |
| 0 to 100 mph | 6.2 s | 6.33 s |
| Quarter mile | 10.8 s | 10.79 s |
| Speed at its end | 131.8 mph | 131.8 mph |
| Top speed | 180 mph | 180 mph |
| 70 to 0 mph | 131 ft | 131 ft |
| Sideways grip | 1.11 g | 1.11 g |

Sources: <https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/2026-ford-mustang-dark-horse-sc/26MY%20Mustang%20DarkHorseSC%20TechSpecs.pdf>; <https://tirepressure.com/2025-ford-mustang-tire-pressure> (from the door plates); <https://www.mustang6g.com/forums/attachments/mustang_alignment_specs-pdf.660160/> (Ford's alignment sheet for the S550 Mustang, posted by an owner). Tests: MotorTrend test (2026, Track Pack, Cup 2 R tires): 0-60 2.9 s, 1/4 mile 10.8 s @ 131.8 mph. 4,110 lb: Ford. Car and Driver: 3.0 s, 10.8 s @ 134 mph, 180 mph limiter. Car and Driver test of the Dark Horse SC (Track Pack, 2026): 70-0 in 131 ft.

## Ford Mustang Dark Horse (2024)

5.0 L V8. In the game: `ford_mustang_dark_horse_2024`. With the Handling Package, which has the tires and the wing of the 3D model; without it the car has 255/40R19 and 275/40R19.

| | Real car | Game | |
|---|---|---|---|
| Length | 4818 mm (189.7 in) | 4810 mm (189.4 in) | matches |
| Width without mirrors |  | 2035 mm (80.1 in) | no published figure found |
| Height | 1402 mm (55.2 in) | 1295 mm (51.0 in) | differs: the 3D model is like that; only the picture |
| Wheelbase | 2718 mm (107.0 in) | 2693 mm (106.0 in) | matches |
| Track, front | 1580 mm (62.2 in) | 1572 mm (61.9 in) | matches |
| Track, back | 1623 mm (63.9 in) | 1619 mm (63.7 in) | matches |
| Weight, ready to drive | 1800 kg (3,968 lb) | 1800 kg (3,968 lb) | matches |
| Weight on the front wheels |  | 53 % | no published figure found |
| Power | 500 hp | 500 hp | matches |
| at | 7250 rpm |  | not used by the game |
| Torque | 418 lb-ft |  | not used by the game |
| at | 4900 rpm |  | not used by the game |
| Redline | 7500 rpm | 7500 rpm | matches |
| Driven wheels | rwd | rwd | matches |
| Gears | 6 | 6 | matches |
| Speed in each gear at the redline | 47, 69, 95, 124, 153, 244 | 47, 69, 95, 124, 154, 244 | matches |
| Final drive | 3.73 |  | not used by the game |
| Tire, front | 305/30R19 | 305/30R19 | matches |
| Tire, back | 315/30R19 | 315/30R19 | matches |
| Rim, front | 19x10.5 in | 19x10.5 in | matches |
| Rim, back | 19x11 in | 19x11 in | matches |
| Offset, front | 24 mm | 24 mm | matches |
| Offset, back | 48 mm | 48 mm | matches |
| Lug nuts | 5 | 5 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Brake disc, front | 390x36 mm |  | not used by the game |
| Brake disc, back | 355x28 mm |  | not used by the game |
| Steering ratio | 15.5 : 1 |  | not used by the game |
| Spring, front | 37 N/mm |  | not used by the game; with the Handling Package; 34 without |
| Spring, back | 130 N/mm |  | not used by the game; with the Handling Package; 115 without |
| Travel of that spring for each mm of the wheel, front | 0.96 mm (0.0 in) |  | not used by the game; that of the S550, whose axles it has |
| Travel of that spring for each mm of the wheel, back | 0.49 mm (0.0 in) |  | not used by the game; that of the S550, whose axles it has |
| Stiffness at the wheel, front | 34.1 N/mm | 34.3 N/mm | matches |
| Stiffness at the wheel, back | 31.2 N/mm | 31.3 N/mm | matches |
| Camber, front | -1.21 ° | -1.21 ° | matches; for the street, quoted by an owner; -2.25 for the track |
| Camber, back | -1.14 ° | -1.14 ° | matches; for the street, quoted by an owner; -1.5 for the track |
| Caster |  | 7.1 ° | no published figure found; estimate: 7.1 is Ford's figure for the S550 with Performance Package Level 2 |
| Ackermann: between the front wheels at 65° of steering |  | 10.77 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Tire pressure, front, cold | 33 psi | 33 psi | matches |
| Tire pressure, back, cold | 33 psi | 33 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 4.1 s | 4.1 s |
| Quarter mile | 12.5 s | 12.5 s |
| Speed at its end | 115 mph | 113.8 mph |
| Top speed | 166 mph | 166 mph |
| 60 to 0 mph | 94 ft | 94 ft |
| Sideways grip | 1.12 g | 1.12 g |

Sources: <https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/specs/2026_Mustang_Technical_Specs.pdf>; <https://www.edmunds.com/car-news/mustang-dark-horse-instrumented-test.html> (weighed: 3,961 lb); <https://americanmuscle.com/ford-performance-mustang-mach-1-handling-pack-dark-tarnished-4-wheel-kit-19x105-11-m-1007k-mach1h.html> (offsets of the same sizes on the Mach 1 with its Handling Package); <https://www.mustang7g.com/forums/threads/handling-pack-mistake.160937/post-3417898> (springs with and without the Handling Package, quoted from The Drive's first drive); <https://www.mustang7g.com/forums/threads/ford-performance-camber-plates-alignment.174024/page-3> (camber with the Handling Package, quoted by an owner); <https://www.mustang6g.com/forums/attachments/mustang_alignment_specs-pdf.660160/> (Ford's alignment sheet for the S550 Mustang, posted by an owner); <https://trackmustangsonline.com/threads/coil-over-spring-rate-help.21618/page-2> (how far the S550's springs move for its wheels: 0.96 and 0.49); <https://tirepressure.com/2025-ford-mustang-tire-pressure> (from the door plates). Tests: Six-speed manual: 0-60 4.1 s, 1/4 mile 12.5 s @ 115 mph, 166 mph (motorbiscuit.com, 2024, from magazine tests and Ford). Edmunds, manual: 4.6 s, 12.8 s @ 111.6 mph, 1.12 g, 3,961 lb. 3,968 lb: Ford. Edmunds test of the six-speed manual: 60-0 in 94 ft (Car and Driver measured 70-0 in 142 ft, a softer stop).

## Ford Mustang Mach 1 (2021)

5.0 L V8. In the game: `ford_mustang_mach1_2021`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4783 mm (188.3 in) | 4795 mm (188.8 in) | matches |
| Width without mirrors | 1915 mm (75.4 in) | 2061 mm (81.2 in) | matches |
| Height | 1382 mm (54.4 in) | 1409 mm (55.5 in) | matches |
| Wheelbase | 2720 mm (107.1 in) | 2688 mm (105.8 in) | matches |
| Track, front | 1582 mm (62.3 in) | 1600 mm (63.0 in) | matches |
| Track, back | 1648 mm (64.9 in) | 1627 mm (64.1 in) | matches |
| Weight, ready to drive | 1754 kg (3,867 lb) | 1744 kg (3,845 lb) | matches |
| Weight on the front wheels |  | 53 % | no published figure found |
| Power | 480 hp | 480 hp | matches |
| at | 7000 rpm |  | not used by the game |
| Torque | 420 lb-ft |  | not used by the game |
| at | 4600 rpm |  | not used by the game |
| Redline |  | 7500 rpm | no published figure found |
| Driven wheels | rwd | rwd | matches |
| Gears | 6 | 6 | matches |
| Speed in each gear at the redline | 49, 72, 100, 129, 161, 255 | 49, 72, 100, 130, 161, 255 | matches |
| Final drive | 3.73 |  | not used by the game |
| Tire, front | 255/40R19 | 255/40R19 | matches |
| Tire, back | 275/40R19 | 275/40R19 | matches |
| Rim, front | 19x9.5 in | 19x9.5 in | matches |
| Rim, back | 19x10 in | 19x10 in | matches |
| Offset, front | 40 mm | 40 mm | matches |
| Offset, back | 52.5 mm | 52 mm | matches |
| Lug nuts | 5 | 5 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Brake disc, front | 381 mm |  | not used by the game |
| Spring, front | 34 N/mm |  | not used by the game |
| Spring, back | 115 N/mm |  | not used by the game |
| Travel of that spring for each mm of the wheel, front | 0.96 mm (0.0 in) |  | not used by the game |
| Travel of that spring for each mm of the wheel, back | 0.49 mm (0.0 in) |  | not used by the game |
| Stiffness at the wheel, front | 31.3 N/mm | 31.3 N/mm | matches |
| Stiffness at the wheel, back | 27.6 N/mm | 27.8 N/mm | matches |
| Anti-roll bar, front | 33.3, hollow mm |  | not used by the game |
| Anti-roll bar, back | 24 mm |  | not used by the game |
| Camber, front | -1.03 ° | -1 ° | matches |
| Camber, back | -1.5 ° | -1.5 ° | matches |
| Caster | 6.91 ° | 6.9 ° | matches; Ford's figure for the S550 with Performance Package |
| Ackermann: between the front wheels at 65° of steering |  | 10.83 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Toe-in of both wheels, front | 0 ° |  | not used by the game |
| Toe-in of both wheels, back | 0.24 ° |  | not used by the game |
| Tire pressure, front, cold | 32 psi | 32 psi | matches |
| Tire pressure, back, cold | 32 psi | 32 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 4.3 s | 4.3 s |
| Quarter mile | 12.6 s | 12.6 s |
| Speed at its end | 115 mph | 114.4 mph |
| Top speed | 166 mph | 166 mph |
| 60 to 0 mph | 94 ft | 94 ft |
| Sideways grip | 1.06 g | 1.06 g |

Sources: <https://specs2.auto123.com/en/specs/ford/mustang/ford-mustang-2021-mach-1-fastback-418907>; <https://www.cars.com/research/ford-mustang-2021/specs/418522>; <https://www.steeda.com/2021-mustang-mach-1-specs>; <https://Performanceparts.ford.com/part/M-1007K-MACH1S>; <https://americanmuscle.com/ford-performance-mustang-mach-1-5-spoke-dark-tarnished-4-wheel-kit-19x95-10-m-1007k-mach1s.html>; autooutlet.cz, 21-mustang-mach1-en.pdf (Ford's owner supplement for the Mach 1: springs, bars, alignment); <https://www.mustang6g.com/forums/attachments/mustang_alignment_specs-pdf.660160/> (Ford's alignment sheet for the S550 Mustang, posted by an owner); <https://trackmustangsonline.com/threads/coil-over-spring-rate-help.21618/page-2> (how far the S550's springs move for its wheels: 0.96 and 0.49); <https://tirepressure.com/2021-ford-mustang-tire-pressure> (from the door plates). Tests: Car and Driver instrumented test, 2021 Mach 1 six-speed manual (0-60 4.3 s, 1/4 mile 12.6 s @ 115 mph, 3,844 lb). Top speed 166 mph is Ford's figure for the manual (the 10-speed auto is limited to 160). No 0-100 mph figure published in that test. 60-0 in 94 ft (28.7 m, fastestlaps.com list).

## Porsche 911 Turbo S (992, 2021)

3.7 L flat-six, two turbos. In the game: `porsche_911_turbo_s_2021`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4535 mm (178.5 in) | 4533 mm (178.5 in) | matches |
| Width without mirrors | 1900 mm (74.8 in) | 1900 mm (74.8 in) | matches |
| Height | 1303 mm (51.3 in) | 1310 mm (51.6 in) | matches |
| Wheelbase | 2450 mm (96.5 in) | 2451 mm (96.5 in) | matches |
| Track, front | 1583 mm (62.3 in) | 1557 mm (61.3 in) | matches |
| Track, back | 1600 mm (63.0 in) | 1569 mm (61.8 in) | matches |
| Weight, ready to drive | 1649 kg (3,635 lb) | 1649 kg (3,635 lb) | matches |
| Weight on the front wheels | 39 % | 39 % | matches |
| Power | 640 hp | 640 hp | matches |
| at | 6750 rpm |  | not used by the game |
| Torque | 590 lb-ft |  | not used by the game |
| at | 2500 rpm |  | not used by the game |
| Redline | 7200 rpm | 7200 rpm | matches |
| Driven wheels | awd | awd | matches |
| Gears | 8 | 8 | matches |
| Speed in each gear at the redline | 40, 62, 91, 125, 166, 208, 257, 321 | 40, 62, 91, 125, 166, 208, 257, 321 | matches |
| Final drive | 3.02 |  | not used by the game |
| Tire, front | 255/35R20 | 255/35R20 | matches |
| Tire, back | 315/30R21 | 315/30R21 | matches |
| Rim, front | 20x9 in | 20x9 in | matches |
| Rim, back | 21x11.5 in | 21x11.5 in | matches |
| Offset, front | 41 mm | 41 mm | matches |
| Offset, back | 67 mm | 67 mm | matches |
| Lug nuts | 1 | 5 | differs: the real car has one centre nut; bought wheels get the 5 x 130 of other 911s |
| Bolt circle |  | 130 mm | no published figure found |
| Brake disc, front | 420x40 mm |  | not used by the game |
| Brake disc, back | 390x32 mm |  | not used by the game |
| Stiffness at the wheel, front |  | 38.9 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 75.5 N/mm | no published figure found; estimate |
| Camber, front |  | -1.2 ° | no published figure found; estimate from a 992 GTS as it left the factory (-1.2) |
| Camber, back |  | -1.8 ° | no published figure found; estimate from a 992 GTS (-2.1) and a Carrera S (-1.8) as they left the factory |
| Caster |  | 8 ° | no published figure found; estimate |
| Ackermann: between the front wheels at 65° of steering |  | 11.57 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Tire pressure, front, cold | 35 psi | 35 psi | matches; for one or two people; 30 for comfort |
| Tire pressure, back, cold | 42 psi | 42 psi | matches; for one or two people; 35 for comfort |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 2.2 s | 2.21 s |
| 0 to 100 mph | 5.3 s | 5.42 s |
| Quarter mile | 10.1 s | 10.09 s |
| Speed at its end | 137 mph | 134.4 mph |
| Top speed | 205 mph | 205 mph |
| 70 to 0 mph | 139 ft | 139 ft |
| Sideways grip | 1.1 g | 1.1 g |

Sources: <https://download.newsroom.porsche.com/dam/jcr:8b531ae3-48f0-4d00-bfb9-c29f2676959b/Copy%20of%20U.S.%20Technical%20Specifications%202021%20911%20Turbo%20S%20Coupe%20and%20Cabriolet.pdf> (Porsche); <https://autos.yahoo.com/2021-porsche-911-turbo-reminds-220100321.html> (Car and Driver); <https://www.autobild.de/artikel/-porsche-911-turbo-s-im-test-28633611.html> (weighed: 39% of the car before the hybrid on the front wheels); <https://www.eurospares.co.uk> (offsets of the wheels); <https://static.nhtsa.gov/odi/tsbs/2021/MC-10199859-0001.pdf> (Porsche: tire pressures); <https://rennlist.com/forums/992/1372682-anybody-have-the-factory-alignment-specifications-for-a-gts.html> (a 992 GTS as it left the factory). Tests: Car and Driver test (2021): 0-60 2.2 s, 0-100 mph 5.3 s, 1/4 mile 10.1 s @ 137 mph. 640 hp, 3,636 lb, 205 mph (Porsche). Car and Driver test: 70-0 in 139 ft.

## Ford Mustang Shelby GT500 (2020, Carbon Fiber Track Pack)

Supercharged 5.2 L V8. In the game: `ford_shelby_gt500_2020`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4831 mm (190.2 in) | 4828 mm (190.1 in) | matches |
| Width without mirrors | 1946 mm (76.6 in) | 1975 mm (77.8 in) | matches |
| Height | 1379 mm (54.3 in) | 1381 mm (54.4 in) | matches |
| Wheelbase | 2720 mm (107.1 in) | 2747 mm (108.2 in) | matches |
| Track, front | 1618 mm (63.7 in) | 1643 mm (64.7 in) | matches |
| Track, back | 1633 mm (64.3 in) | 1619 mm (63.8 in) | matches |
| Weight, ready to drive | 1892 kg (4,171 lb) | 1892 kg (4,171 lb) | matches |
| Weight on the front wheels | 56 % | 56 % | matches |
| Power | 760 hp | 760 hp | matches |
| at | 7300 rpm |  | not used by the game |
| Torque | 625 lb-ft |  | not used by the game |
| at | 5000 rpm |  | not used by the game |
| Redline | 7500 rpm | 7500 rpm | matches |
| Driven wheels | rwd | rwd | matches |
| Gears | 7 | 7 | matches |
| Speed in each gear at the redline | 51, 78, 111, 145, 185, 234, 284 | 51, 78, 111, 145, 185, 234, 284 | matches |
| Final drive | 3.73 |  | not used by the game |
| Tire, front | 305/30R20 | 305/30R20 | matches |
| Tire, back | 315/30R20 | 315/30R20 | matches |
| Rim, front | 20x11 in | 20x11 in | matches |
| Rim, back | 20x11.5 in | 20x11.5 in | matches |
| Offset, front |  | 32 mm | no published figure found |
| Offset, back |  | 48 mm | no published figure found |
| Lug nuts | 5 | 5 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Brake disc, front | 420 mm |  | not used by the game |
| Brake disc, back | 370 mm |  | not used by the game |
| Spring, front | 44 N/mm |  | not used by the game |
| Spring, back | 160 N/mm |  | not used by the game |
| Travel of that spring for each mm of the wheel, front | 0.96 mm (0.0 in) |  | not used by the game |
| Travel of that spring for each mm of the wheel, back | 0.49 mm (0.0 in) |  | not used by the game |
| Stiffness at the wheel, front | 40.6 N/mm | 40.4 N/mm | matches |
| Stiffness at the wheel, back | 38.4 N/mm | 38.5 N/mm | matches |
| Anti-roll bar, front | 36 mm |  | not used by the game |
| Anti-roll bar, back | 24 mm |  | not used by the game |
| Camber, front | -1.06 ° | -1.06 ° | matches |
| Camber, back | -1.7 ° | -1.7 ° | matches |
| Caster | 8.08 ° | 8.1 ° | matches |
| Ackermann: between the front wheels at 65° of steering |  | 10.89 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Toe-in of both wheels, front | -0.1 ° |  | not used by the game |
| Toe-in of both wheels, back | 0.3 ° |  | not used by the game |
| Tire pressure, front, cold | 32 psi | 32 psi | matches |
| Tire pressure, back, cold | 32 psi | 32 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 3.6 s | 3.61 s |
| 0 to 100 mph | 7.1 s | 7.17 s |
| Quarter mile | 11.4 s | 11.41 s |
| Speed at its end | 132 mph | 129.6 mph |
| Top speed | 180 mph | 180 mph |
| 60 to 0 mph | 94 ft | 94 ft |
| Sideways grip | 1.13 g | 1.13 g |

Sources: <https://specs2.auto123.com/en/specs/ford/mustang/ford-mustang-2021-shelby-gt500-fastback-419465>; <https://autos.yahoo.com/tested-2020-ford-mustang-shelby-210000943.html> (Car and Driver); <https://www.mustang6g.com/downloads/2020-Shelby-GT500-Esourcebook.pdf> (Ford); <https://www.encycarpedia.com/us/ford/20-mustang-shelby-gt500-coupe>; <https://www.steeda.com/steeda-2020-shelby-gt500-build> (weighed: 56% on the front wheels); <https://www.mustang6g.com/forums/threads/2020-gt500-instrumented-test-by-motortrend.134285/> (MotorTrend); <https://www.fordservicecontent.com,> 2020 Mustang Shelby GT500 supplement, version 2 (alignment, bars); <https://www.mustang6g.com/forums/attachments/mustang_alignment_specs-pdf.660160/> (Ford's alignment sheet for the S550 Mustang, posted by an owner); <https://trackmustangsonline.com/threads/coil-over-spring-rate-help.21618/page-2> (how far the S550's springs move for its wheels: 0.96 and 0.49); <https://tirepressure.com/2020-ford-mustang-tire-pressure> (from the door plates). Tests: Car and Driver instrumented test, 2020 Shelby GT500 with the Carbon Fiber Track Pack (0-60 3.6 s, 0-100 mph 7.1 s, 1/4 mile 11.4 s @ 132 mph, 4,171 lb). Shifts in as little as 80 ms and the 180 mph limiter are Ford's figures. MotorTrend test with the Carbon Fiber Track Pack: 60-0 in 94 ft (100 ft without it).

## Ford Mustang GTD (2025)

Supercharged 5.2 L V8. In the game: `ford_mustang_gtd_2025`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4917 mm (193.6 in) | 4919 mm (193.6 in) | matches |
| Width without mirrors | 2075 mm (81.7 in) | 2084 mm (82.1 in) | matches |
| Height | 1410 mm (55.5 in) | 1375 mm (54.1 in) | matches |
| Wheelbase | 2720 mm (107.1 in) | 2717 mm (107.0 in) | matches |
| Track, front | 1725 mm (67.9 in) | 1708 mm (67.2 in) | matches |
| Track, back | 1735 mm (68.3 in) | 1707 mm (67.2 in) | matches |
| Weight, ready to drive | 1969 kg (4,341 lb) | 1998 kg (4,405 lb) | matches |
| Weight on the front wheels |  | 50 % | no published figure found |
| Power | 815 hp | 815 hp | matches |
| at | 7400 rpm |  | not used by the game |
| Torque | 664 lb-ft |  | not used by the game |
| at | 4800 rpm |  | not used by the game |
| Redline |  | 7500 rpm | no published figure found |
| Driven wheels | rwd | rwd | matches |
| Gears | 8 | 8 | matches |
| Tire, front | 325/30R20 | 325/30R20 | matches |
| Tire, back | 345/30R20 | 345/30R20 | matches |
| Rim, front |  | 20x11.5 in | no published figure found |
| Rim, back |  | 20x12 in | no published figure found |
| Offset, front |  | 30 mm | no published figure found |
| Offset, back |  | 50 mm | no published figure found |
| Lug nuts |  | 5 | no published figure found |
| Bolt circle |  | 114.3 mm | no published figure found |
| Stiffness at the wheel, front |  | 78.9 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 82.8 N/mm | no published figure found; estimate |
| Camber, front |  | -1.8 ° | no published figure found; estimate |
| Camber, back |  | -1.6 ° | no published figure found; estimate |
| Caster |  | 8 ° | no published figure found; estimate |
| Ackermann: between the front wheels at 65° of steering |  | 11.39 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Tire pressure, front, cold | 32 psi | 32 psi | matches |
| Tire pressure, back, cold | 32 psi | 32 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 2.8 s | 2.8 s |
| 0 to 100 mph | 6.1 s | 6.03 s |
| Quarter mile | 10.6 s | 10.6 s |
| Speed at its end | 133 mph | 134.3 mph |
| Top speed | 202 mph | 202 mph |
| 70 to 0 mph | 140 ft | 140 ft |
| Sideways grip | 1.17 g | 1.17 g |

Sources: <https://www.ford.com/performance/mustang-gtd/faqs/>; <https://www.encycarpedia.com/us/ford/25-mustang-gtd-coupe>; <https://tirepressure.com/2025-ford-mustang-tire-pressure> (from the door plates). Tests: Car and Driver instrumented test, 2025 Mustang GTD (0-60 2.8 s, 4,404 lb); 0-100 mph 6.1 s and 1/4 mile 10.6 s @ 133 mph via fastestlaps.com test data. Top speed 202 mph is Ford's claim. No published braking test: Supercar class figure (70-0 in about 140 ft).

## Ford GT (2017)

Twin-turbo 3.5 L V6. In the game: `ford_gt_2017`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4779 mm (188.1 in) | 4780 mm (188.2 in) | matches |
| Width without mirrors | 2003 mm (78.9 in) | 2245 mm (88.4 in) | matches |
| Height | 1109 mm (43.7 in) | 992 mm (39.0 in) | differs: the 3D model is like that; only the picture |
| Wheelbase | 2710 mm (106.7 in) | 2719 mm (107.1 in) | matches |
| Track, front | 1694 mm (66.7 in) | 1688 mm (66.4 in) | matches |
| Track, back | 1662 mm (65.4 in) | 1661 mm (65.4 in) | matches |
| Weight, ready to drive | 1474 kg (3,250 lb) | 1474 kg (3,250 lb) | matches; 3,250 lb, Ford's curb weight, quoted by Car and Driver |
| Weight, dry | 1385 kg (3,053 lb) |  | not used by the game |
| Weight on the front wheels |  | 42 % | no published figure found |
| Power | 647 hp | 647 hp | matches |
| at | 6250 rpm |  | not used by the game |
| Torque | 550 lb-ft |  | not used by the game |
| at | 5900 rpm |  | not used by the game |
| Redline |  | 7000 rpm | no published figure found |
| Driven wheels | rwd | rwd | matches |
| Gears | 7 | 7 | matches |
| Speed in each gear at the redline | 45, 70, 94, 119, 148, 182, 240 | 45, 70, 94, 119, 148, 182, 240 | matches |
| Final drive | 3.67 |  | not used by the game |
| Tire, front | 245/35R20 | 245/35R20 | matches |
| Tire, back | 325/30R20 | 325/30R20 | matches |
| Rim, front | 20x8.5 in | 20x8.5 in | matches |
| Rim, back | 20x11.5 in | 20x11.5 in | matches |
| Offset, front |  | 45 mm | no published figure found |
| Offset, back |  | 40 mm | no published figure found |
| Lug nuts | 5 | 5 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Brake disc, front | 394x36 mm |  | not used by the game |
| Brake disc, back | 360x32 mm |  | not used by the game |
| Stiffness at the wheel, front |  | 39.6 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 60.9 N/mm | no published figure found; estimate |
| Camber, front |  | -1.2 ° | no published figure found; estimate |
| Camber, back |  | -1.4 ° | no published figure found; estimate |
| Caster |  | 7 ° | no published figure found; estimate |
| Ackermann: between the front wheels at 65° of steering |  | 8.94 ° | no published figure found; estimate: the Ferrari F40 is said to have 40% of true Ackermann |
| Tire pressure, front, cold | 30 psi | 30 psi | matches |
| Tire pressure, back, cold | 30 psi | 30 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 3 s | 3 s |
| Quarter mile | 10.8 s | 10.8 s |
| Speed at its end | 134 mph | 133.9 mph |
| Top speed | 216 mph | 216 mph |
| 60 to 0 mph | 95 ft | 95 ft |
| Sideways grip | 1.11 g | 1.11 g |

Sources: <https://media.ford.com/content/dam/fordmedia/Europe/documents/en/2017_GT_Tech_Specs_EU.pdf>; <https://tirewheelguide.com/sizes/ford/gt/2017/>; <https://tirepressure.com/2017-ford-gt-tire-pressure> (from the door plate). Tests: Car and Driver test: 0-60 3.0 s, 1/4 mile 10.8 s @ 134 mph (MotorTrend: also 3.0 and 10.8 s). 647 hp, 3,250 lb, 216 mph (Ford). MotorTrend test: 60-0 in 95 ft.

## Ford GT40 Mk I, Gulf (1968, chassis P/1075)

4.9 L V8, four Weber carburetors. In the game: `ford_gt40_1968`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4178 mm (164.5 in) | 4144 mm (163.1 in) | matches |
| Width without mirrors | 1778 mm (70.0 in) | 1918 mm (75.5 in) | matches |
| Height | 1028 mm (40.5 in) | 1027 mm (40.4 in) | matches |
| Wheelbase | 2413 mm (95.0 in) | 2412 mm (95.0 in) | matches |
| Track, front | 1461 mm (57.5 in) | 1461 mm (57.5 in) | matches |
| Track, back | 1486 mm (58.5 in) | 1486 mm (58.5 in) | matches |
| Weight, ready to drive |  | 1150 kg (2,535 lb) | no published figure found |
| Weight, dry | 1075 kg (2,370 lb) |  | not used by the game |
| Weight on the front wheels |  | 43 % | no published figure found |
| Power | 425 hp | 425 hp | matches |
| at | 6000 rpm |  | not used by the game |
| Torque | 395 lb-ft |  | not used by the game |
| Redline |  | 7000 rpm | no published figure found |
| Driven wheels | rwd | rwd | matches |
| Gears | 5 | 5 | matches |
| Speed in each gear at the redline | 72, 104, 132, 160, 197 | 72, 105, 132, 160, 198 | matches |
| Final drive | 3.44 |  | not used by the game |
| Tire, front |  | 265/50R15 | no published figure found |
| Tire, back |  | 345/45R15 | no published figure found |
| Rim, front | 15x8.5 in | 15x8.5 in | matches |
| Rim, back | 15x11 in | 15x11 in | matches |
| Offset, front |  | 0 mm | no published figure found |
| Offset, back |  | 0 mm | no published figure found |
| Lug nuts | 1 | 5 | differs: the real car has one center nut with three ears, as its own wheels here; bought wheels need a pattern, so they get Ford's 5 x 114.3 |
| Bolt circle |  | 114.3 mm | no published figure found |
| Stiffness at the wheel, front |  | 35.2 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 51.8 N/mm | no published figure found; estimate |
| Camber, front | -0.33 ° | -0.3 ° | matches |
| Camber, back | -0.17 ° | -0.2 ° | matches |
| Caster | 6.25 ° | 6.25 ° | matches; 6 to 6.5 |
| Ackermann: between the front wheels at 65° of steering |  | 8.85 ° | no published figure found; estimate: the Ferrari F40 is said to have 40% of true Ackermann |
| Toe-in of both wheels, front | 0.5 ° |  | not used by the game |
| Toe-in of both wheels, back | 0.33 ° |  | not used by the game |
| Tire pressure, front, cold | 22 psi | 22 psi | matches; an owner's list, not the team's |
| Tire pressure, back, cold | 25 psi | 25 psi | matches; an owner's list, not the team's |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 4.4 s | 4.4 s |
| 0 to 100 mph | 8 s | 8 s |
| Top speed | 200 mph | 197.5 mph |
| 60 to 0 mph | 112 ft | 112 ft |
| Sideways grip | 1.15 g | 1.15 g |

Sources: <https://www.supercars.net/blog/1968-ford-gt40-mark-gulf-oil>; <https://rmsothebys.com/auctions/mo12/lots/r176-1968-ford-gt40-gulfmirage-lightweight-racing-car>; <https://www.ultimatecarpage.com/chassis/1078/Ford-GT40-GT40P-1075.html>; <https://www.gt40s.com/threads/suspension-settings.11077/> (settings of JW Automotive, the team that ran this car); <https://www.gt40s.com/,> thread 9245 (tire pressures, an owner's list). Tests: 425 hp at 6,000 rpm, 1,075 kg dry, 0-100 mph in about 8.0 s (supercars.net); 1,150 kg with some fuel. 0-60 in 4.4 s is an estimate: a Mk III for the road with 306 hp did 5.1 s and 12.7 s to 100 mph (Car and Driver). Estimate: 60-0 in about 112 ft (vented Girling discs, race tires of 1968, no ABS). No published test found.

## Chevrolet Corvette C8 Stingray Z51 (2020)

6.2 L V8. In the game: `chevrolet_corvette_c8`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4630 mm (182.3 in) | 4629 mm (182.3 in) | matches |
| Width without mirrors | 1934 mm (76.1 in) | 2143 mm (84.4 in) | matches |
| Height | 1234 mm (48.6 in) | 1153 mm (45.4 in) | differs: the 3D model is like that; only the picture |
| Wheelbase | 2722 mm (107.2 in) | 2717 mm (107.0 in) | matches |
| Track, front | 1648 mm (64.9 in) | 1634 mm (64.3 in) | matches |
| Track, back | 1586 mm (62.4 in) | 1629 mm (64.1 in) | differs: the 3D model is like that; only the picture |
| Weight, ready to drive | 1655 kg (3,649 lb) | 1655 kg (3,649 lb) | matches; 3,649 lb, Chevrolet's curb weight, quoted by Car and Driver |
| Weight, dry | 1530 kg (3,373 lb) |  | not used by the game |
| Weight on the front wheels | 39.4 % | 40 % | matches |
| Power | 495 hp | 495 hp | matches |
| at | 6450 rpm |  | not used by the game |
| Torque | 470 lb-ft |  | not used by the game |
| at | 5150 rpm |  | not used by the game |
| Redline | 6500 rpm | 6500 rpm | matches |
| Driven wheels | rwd | rwd | matches |
| Gears | 8 | 8 | matches |
| Speed in each gear at the redline | 34, 56, 81, 112, 152, 194, 247, 299 | 34, 56, 81, 112, 152, 194, 247, 299 | matches |
| Final drive | 5.17 |  | not used by the game |
| Tire, front | 245/35R19 | 245/35R19 | matches |
| Tire, back | 305/30R20 | 305/30R20 | matches |
| Rim, front | 19x8.5 in | 19x8.5 in | matches |
| Rim, back | 20x11 in | 20x11 in | matches |
| Offset, front | 52 mm | 52 mm | matches |
| Offset, back | 64 mm | 64 mm | matches |
| Lug nuts | 5 | 5 | matches |
| Bolt circle | 120 mm | 120 mm | matches |
| Brake disc, front | 345x30 mm |  | not used by the game |
| Brake disc, back | 360x27 mm |  | not used by the game |
| Spring, front | 39.5 N/mm |  | not used by the game; an owner's figure |
| Spring, back | 46 N/mm |  | not used by the game; an owner's figure |
| Stiffness at the wheel, front |  | 29.4 N/mm | no published figure found; estimate: how far the springs move for the wheel is not known |
| Stiffness at the wheel, back |  | 50.2 N/mm | no published figure found; estimate: how far the springs move for the wheel is not known |
| Anti-roll bar, front | 30.5, hollow mm |  | not used by the game |
| Anti-roll bar, back | 28.5, hollow mm |  | not used by the game |
| Camber, front | -0.5 ° | -0.5 ° | matches; the 2022 coupe without Z51; owners say all have the same |
| Camber, back | -0.5 ° | -0.5 ° | matches; the 2022 coupe without Z51; owners say all have the same |
| Caster | 7.4 ° | 7.4 ° | matches; the 2022 coupe without Z51 |
| Ackermann: between the front wheels at 65° of steering |  | 10.84 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Toe-in of both wheels, front | 0.1 ° |  | not used by the game |
| Toe-in of both wheels, back | 0 ° |  | not used by the game |
| Tire pressure, front, cold | 30 psi | 30 psi | matches |
| Tire pressure, back, cold | 30 psi | 30 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 2.8 s | 2.81 s |
| Quarter mile | 11.2 s | 11.21 s |
| Speed at its end | 122 mph | 119.4 mph |
| Top speed | 194 mph | 194 mph |
| 70 to 0 mph | 154 ft | 154 ft |
| Sideways grip | 1.03 g | 1.03 g |

Sources: <https://www.corvsport.com/2020-corvette-specifications/>; <https://tirewheelguide.com/sizes/chevrolet/corvette/2020/>; <https://www.corvetteforum.com/forums/c8-general-discussion/4751175-gear-ratio.html>; <https://www.corvetteforum.com/forums/c8-stingray-general-discussion/4588091-2022-c8-coupe-alignment-specs.html> (GM's figures for the 2022 coupe, posted by an owner); <https://www.corvetteforum.com/forums/c8-tech-performance/4788010-fe1-to-fe3-suspension.html> (springs and bars, posted by an owner who is not sure); <https://tirepressure.com/2020-chevrolet-corvette-tire-pressure> (from the door plate). Tests: Car and Driver test: 0-60 2.8 s, 1/4 mile 11.2 s @ 122 mph. 495 hp, 3,649 lb, 194 mph (Chevrolet). Car and Driver test: 70-0 in 154 ft.

## Porsche 911 GT3 RS (992, 2023)

4.0 L flat-six. In the game: `porsche_911_gt3rs_992_2023`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4572 mm (180.0 in) | 4570 mm (179.9 in) | matches |
| Width without mirrors | 1900 mm (74.8 in) | 2027 mm (79.8 in) | matches |
| Height | 1322 mm (52.0 in) | 1365 mm (53.8 in) | matches |
| Wheelbase | 2457 mm (96.7 in) | 2453 mm (96.6 in) | matches |
| Track, front | 1630 mm (64.2 in) | 1606 mm (63.2 in) | matches |
| Track, back | 1582 mm (62.3 in) | 1573 mm (61.9 in) | matches |
| Weight, ready to drive | 1450 kg (3,197 lb) | 1450 kg (3,197 lb) | matches |
| Weight on the front wheels |  | 39 % | no published figure found |
| Power | 518 hp | 518 hp | matches |
| at | 8500 rpm |  | not used by the game |
| Torque | 343 lb-ft |  | not used by the game |
| at | 6300 rpm |  | not used by the game |
| Redline | 9000 rpm | 9000 rpm | matches |
| Driven wheels | rwd | rwd | matches |
| Gears | 7 | 7 | matches |
| Speed in each gear at the redline | 47, 74, 102, 131, 158, 183, 209 | 46, 73, 100, 129, 155, 180, 205 | matches |
| Final drive | 4.27 |  | not used by the game |
| Tire, front | 275/35R20 | 275/35R20 | matches |
| Tire, back | 335/30R21 | 335/30R21 | matches |
| Rim, front | 20x10 in | 20x10 in | matches |
| Rim, back | 21x13 in | 21x13 in | matches |
| Offset, front | 45 mm | 45 mm | matches |
| Offset, back | 31 mm | 31 mm | matches |
| Lug nuts | 1 | 5 | differs: the real car has one centre nut; bought wheels get the 5 x 130 of other 911s |
| Bolt circle |  | 130 mm | no published figure found |
| Brake disc, front | 408x36 mm |  | not used by the game |
| Brake disc, back | 380x30 mm |  | not used by the game |
| Spring, front | 150 N/mm |  | not used by the game; 140 to 160 as it is pressed |
| Spring, back | 198 N/mm |  | not used by the game; 182 to 215 as it is pressed |
| Stiffness at the wheel, front |  | 81.4 N/mm | no published figure found; estimate: those springs, moving about 0.75 mm for each mm of the wheel |
| Stiffness at the wheel, back |  | 127.3 N/mm | no published figure found; estimate: those springs, moving about 0.8 mm for each mm of the wheel |
| Camber, front | -1.5 ° | -1.5 ° | matches |
| Camber, back | -1.5 ° | -1.5 ° | matches |
| Caster |  | 8 ° | no published figure found; estimate |
| Ackermann: between the front wheels at 65° of steering |  | 11.62 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Toe-in of both wheels, front | -0.23 ° |  | not used by the game |
| Toe-in of both wheels, back | 0.33 ° |  | not used by the game |
| Tire pressure, front, cold | 30 psi | 30 psi | matches |
| Tire pressure, back, cold | 32 psi | 32 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 2.7 s | 2.71 s |
| 0 to 100 mph | 6.6 s | 6.73 s |
| Quarter mile | 10.9 s | 10.89 s |
| Speed at its end | 127 mph | 125.1 mph |
| Top speed | 184 mph | 184 mph |
| 70 to 0 mph | 133 ft | 133 ft |
| Sideways grip | 1.18 g | 1.18 g |

Sources: Porsche newsroom, technical data of the 911 GT3 RS (992), PDF; <https://static.nhtsa.gov/odi/tsbs/2025/MC-11025083-0001.pdf> (Porsche: alignment of the 992 GT3 RS as delivered); <https://static.nhtsa.gov/odi/tsbs/2023/MC-10245050-0001.pdf> (Porsche: tire pressures); spmotorsports.com, performance springs for the 992 GT3 RS (stiffness of Porsche's own springs). Tests: Tested figures via fastestlaps.com (0-60 2.7 s, 0-100 km/h 3.0 s, 0-100 mph 6.6 s, 1/4 mile 10.9 s @ 127 mph). Porsche claims 0-60 3.0 s, 0-100 mph 6.9 s, 184 mph, 3,197 lb. Car and Driver test: 70-0 in 133 ft.

## Toyota AE86 Trueno Coupe (1987) with the Altezza's engine and gearbox

2.0 L four (3S-GE BEAMS, dual VVT-i), throttle bodies. In the game: `toyota_ae86_trueno_coupe_beams`. A car that was rebuilt, so there is no maker's sheet: body and wheels are those of Adam's model, engine and gears the Altezza RS200's, the 4.3 final drive is the AE86's (Adam). Weight and times are estimates.

| | Real car | Game | |
|---|---|---|---|
| Length | 4217 mm (166.0 in) | 4216 mm (166.0 in) | matches |
| Width without mirrors | 1644 mm (64.7 in) | 1644 mm (64.7 in) | matches |
| Height | 1338 mm (52.7 in) | 1338 mm (52.7 in) | matches |
| Wheelbase | 2400 mm (94.5 in) | 2400 mm (94.5 in) | matches |
| Track, front | 1415 mm (55.7 in) | 1415 mm (55.7 in) | matches |
| Track, back | 1406 mm (55.4 in) | 1406 mm (55.3 in) | matches |
| Weight, ready to drive | 985 kg (2,172 lb) | 985 kg (2,172 lb) | matches |
| Weight on the front wheels | 54 % | 54 % | matches |
| Power | 207 hp | 207 hp | matches |
| at | 7600 rpm |  | not used by the game |
| Torque | 159 lb-ft |  | not used by the game |
| at | 6400 rpm |  | not used by the game |
| Redline | 7700 rpm | 8200 rpm | differs: raised to 8,200 rpm as Adam asked; 7,700 is the limiter of the Altezza's own engine computer |
| Driven wheels | rwd | rwd | matches |
| Gears | 6 | 6 | matches |
| Speed in each gear at the redline | 33, 59, 86, 104, 128, 147 | 33, 59, 86, 105, 128, 147 | matches |
| Final drive | 4.3 |  | not used by the game |
| Tire, front | 195/60R14 | 195/60R14 | matches |
| Tire, back | 195/60R14 | 195/60R14 | matches |
| Rim, front | 14x8 in | 14x8 in | matches |
| Rim, back | 14x8 in | 14x8 in | matches |
| Offset, front | -3 mm | -3 mm | matches |
| Offset, back | -3 mm | -3 mm | matches |
| Lug nuts | 4 | 4 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Brake disc, front | 234x18 mm |  | not used by the game |
| Brake disc, back | 231x9 mm |  | not used by the game |
| Spring, front | 18.6 N/mm |  | not used by the game |
| Spring, back | 21.6 N/mm |  | not used by the game |
| Travel of that spring for each mm of the wheel, front | 0.95 mm (0.0 in) |  | not used by the game; estimate, as in other cars with struts |
| Travel of that spring for each mm of the wheel, back | 1 mm (0.0 in) |  | not used by the game; the springs stand on the axle |
| Stiffness at the wheel, front | 16.79 N/mm | 16.93 N/mm | matches |
| Stiffness at the wheel, back | 21.6 N/mm | 21.5 N/mm | matches |
| Anti-roll bar, front | 22 mm |  | not used by the game |
| Anti-roll bar, back | 16 mm |  | not used by the game |
| Camber, front | 0.25 ° | 0.25 ° | matches |
| Camber, back | 0 ° | 0 ° | matches |
| Caster | 2.75 ° | 2.75 ° | matches; 3.67 with power steering |
| Ackermann: between the front wheels at 65° of steering |  | 15.05 ° | no published figure found; estimate: Nissan's small cars with rear-wheel drive have 62 and 72% of true Ackermann |
| Toe-in of both wheels, front | 0.1 ° |  | not used by the game |
| Tire pressure, front, cold | 27.5 psi | 27.5 psi | matches |
| Tire pressure, back, cold | 27.5 psi | 27.5 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 5.69 s | 5.69 s |
| Quarter mile | 14.19 s | 14.19 s |
| Top speed | 141 mph | 141 mph |
| 60 to 0 mph | 140 ft | 140 ft |
| Sideways grip | 0.85 g | 0.85 g |

Sources: <https://www.goo-net-exchange.com/catalog/TOYOTA__ALTEZZA/1009948/> (Altezza RS200: engine, gears); <https://projectjdm.org/blog/engine-3s-ge-beams-deep-dive> (red line, valve timing); <https://www.aeu86.org/?p=142> (AE86 coupe: body, weight, discs); <https://www.ae86drivingclub.com.au/forums/archive/index.php/t-8614.html> (weights of AE86s with this engine); <https://www.aeu86.org/forum/Thread-All-I-should-know-about-suspension-before-any-modification> (springs, bars); <https://www.aeu86.org/forum/,> thread "Wheel geometry and tyre pressure on near stock AE86" (Toyota's alignment, tire pressures from the glovebox). Tests: 210 PS (goo-net-exchange.com); weight and times are estimates. Estimate: as the AE86 hatch, on the same tyres and discs: 60-0 in about 140 ft.

## Nissan Silvia S13 K's (1991 to 1993)

2.0 L four, turbo (SR20DET). In the game: `nissan_silvia_s13_1992`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4470 mm (176.0 in) | 4466 mm (175.8 in) | matches |
| Width without mirrors | 1690 mm (66.5 in) | 1690 mm (66.5 in) | matches |
| Height | 1290 mm (50.8 in) | 1277 mm (50.3 in) | matches |
| Wheelbase | 2475 mm (97.4 in) | 2474 mm (97.4 in) | matches |
| Track, front | 1465 mm (57.7 in) | 1463 mm (57.6 in) | matches |
| Track, back | 1460 mm (57.5 in) | 1463 mm (57.6 in) | matches |
| Weight, ready to drive | 1170 kg (2,579 lb) | 1170 kg (2,579 lb) | matches |
| Weight on the front wheels |  | 53 % | no published figure found |
| Power | 202 hp | 202 hp | matches |
| at | 6000 rpm |  | not used by the game |
| Torque | 203 lb-ft |  | not used by the game |
| Redline | 7500 rpm | 7500 rpm | matches |
| Driven wheels | rwd | rwd | matches |
| Gears | 5 | 5 | matches |
| Speed in each gear at the redline | 39, 69, 100, 131, 172 | 39, 69, 100, 131, 172 | matches |
| Final drive | 4.08 |  | not used by the game |
| Tire, front | 205/60R15 | 205/60R15 | matches |
| Tire, back | 205/60R15 | 205/60R15 | matches |
| Rim, front | 15x6 in | 15x6 in | matches |
| Rim, back | 15x6 in | 15x6 in | matches |
| Offset, front | 45 mm | 45 mm | matches |
| Offset, back | 45 mm | 45 mm | matches |
| Lug nuts | 4 | 4 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Brake disc, front | 257x22 mm |  | not used by the game |
| Brake disc, back | 258x9 mm |  | not used by the game |
| Stiffness at the wheel, front |  | 22.3 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 24.4 N/mm | no published figure found; estimate |
| Camber, front | -0.75 ° | -0.75 ° | matches |
| Camber, back | -1.17 ° | -1.2 ° | matches |
| Caster | 6.75 ° | 6.75 ° | matches |
| Inner front wheel, steering all the way over | 41 ° | 41 ° | matches |
| Outer front wheel, steering all the way over | 33 ° | 33 ° | matches |
| Ackermann: between the front wheels at 65° of steering | 15.5 ° | 15.52 ° | matches; 72% of true Ackermann, worked out from the two angles, the wheelbase and the track |
| Toe-in of both wheels, front | 0.12 ° |  | not used by the game |
| Tire pressure, front, cold | 29 psi | 29 psi | matches |
| Tire pressure, back, cold | 29 psi | 29 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 6.3 s | 6.3 s |
| Quarter mile | 14.8 s | 14.8 s |
| Top speed | 143 mph | 143 mph |
| 60 to 0 mph | 143 ft | 143 ft |
| Sideways grip | 0.84 g | 0.84 g |

Sources: <https://auto-data.net/en/nissan-silvia-s13-2.0t-205hp-320>; <https://www.encycarpedia.com/us/nissan/91-silvia-ks-coupe>; <https://thrashgaragenz.com/blogs/news/nissan-s-r-z-chassis-diff-transmission-ratio-guide>; <https://en.wikibooks.org/wiki/Nissan_240SX_Performance_Modification/Brakes>; <https://cobby.jp/180sx-wheel.html>; <https://forums.nicoclub.com/car-and-driver-or-similar-magazine-tests-of-stock-240sx-t65369.html>; <https://workshop-manuals.com/nissan/240sx_coupe/l4-2.4l_(ka24de)/maintenance/alignment/system_information/specifications/camber/> (Nissan's manual for the 240SX, the same suspension: camber; caster and toe on the pages beside it); <https://witenvy.com/dasilvia/biscuits/align.htm> (Nissan's service manual: front wheels 39 to 43° inside and 33° outside; Europe with the wheel on the left 36 to 40 and 32); <https://tirepressure.com/1992-nissan-240sx-tire-pressure> (205/60R15). Tests: 205 PS, 1,170 kg (auto-data.net); 0-60 mph 6.3 s, 143 mph (encycarpedia.com). The 240SX, the same car with another engine, on 195/60R15: 60-0 in 143 ft (Motor Trend, July 1991). No published test of the Silvia found.

## BMW 525i (E34, 24 valves, from 1990)

2.5 L straight six (M50B25). In the game: `bmw_525i_e34_1990`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4720 mm (185.8 in) | 4674 mm (184.0 in) | matches |
| Width without mirrors | 1751 mm (68.9 in) | 1751 mm (68.9 in) | matches |
| Height | 1412 mm (55.6 in) | 1393 mm (54.8 in) | matches |
| Wheelbase | 2761 mm (108.7 in) | 2760 mm (108.7 in) | matches |
| Track, front | 1470 mm (57.9 in) | 1470 mm (57.9 in) | matches |
| Track, back | 1495 mm (58.9 in) | 1498 mm (59.0 in) | matches |
| Weight, ready to drive | 1480 kg (3,263 lb) | 1480 kg (3,263 lb) | matches |
| Weight on the front wheels |  | 51 % | no published figure found |
| Power | 189 hp | 189 hp | matches |
| at | 5900 rpm |  | not used by the game |
| Torque | 181 lb-ft |  | not used by the game |
| Redline | 6500 rpm | 6500 rpm | matches |
| Driven wheels | rwd | rwd | matches |
| Gears | 5 | 5 | matches |
| Speed in each gear at the redline | 35, 59, 89, 119, 148 | 35, 59, 89, 119, 148 | matches |
| Final drive | 3.23 |  | not used by the game |
| Tire, front | 205/65R15 | 205/65R15 | matches |
| Tire, back | 205/65R15 | 205/65R15 | matches |
| Rim, front | 15x7 in | 15x7 in | matches |
| Rim, back | 15x7 in | 15x7 in | matches |
| Offset, front | 20 mm | 20 mm | matches |
| Offset, back | 20 mm | 20 mm | matches |
| Lug nuts | 5 | 5 | matches |
| Bolt circle | 120 mm | 120 mm | matches |
| Brake disc, front | 302x22 mm |  | not used by the game |
| Brake disc, back | 300x10 mm |  | not used by the game |
| Stiffness at the wheel, front |  | 19.7 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 26.1 N/mm | no published figure found; estimate |
| Camber, front | -0.22 ° | -0.2 ° | matches |
| Camber, back | -2.33 ° | -2.3 ° | matches |
| Caster | 7.88 ° | 7.9 ° | matches |
| Ackermann: between the front wheels at 65° of steering |  | 18.08 ° | no published figure found; estimate from BMW's figures for the 840i (42.5° and 32.2°) and the 7 Series of 1994 (43° and 33°) |
| Toe-in of both wheels, front | 0.3 ° |  | not used by the game |
| Toe-in of both wheels, back | 0.42 ° |  | not used by the game |
| Tire pressure, front, cold | 32 psi | 32 psi | matches |
| Tire pressure, back, cold | 30 psi | 30 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 8.3 s | 8.29 s |
| Quarter mile | 16.3 s | 16.3 s |
| Top speed | 143 mph | 143 mph |
| 70 to 0 mph | 182 ft | 182 ft |
| Sideways grip | 0.8 g | 0.8 g |

Sources: <https://www.auto-data.net/en/bmw-5-series-e34-525i-24v-192hp-9672>; <https://zeperfs.com/en/fiche2532-bmw-525-i.htm> (torque, 245 Nm); <https://www.unixnerd.co.uk/e34.html> (final drive, discs, fuel tank); <https://www.autopower.se/forum/topic.asp?id=196753> (gears, from Bentley's repair manual); <https://www.bimmerworld.com/Wheels-Tires/Wheels/BMW-Style-7-15x7-ET20-Wheel-36111182129.html> (size and offset of the wheels); <https://workshop-manuals.com/bmw/5_series_e34/> (520i with the M50 engine, standard suspension: alignment); <https://jdmfsm.info/,> Haynes manual of the E34, BM4C5524.pdf (tire pressures). Tests: BMW: 192 PS, 1,480 kg, 143 mph, 0-62 mph 8.6 s. Estimate: 70-0 in about 182 ft (302 mm vented front discs, ABS, 205 mm tires of 1990). No published test found.

## Toyota AE86 Sprinter Trueno (1985)

1.6 L four, 4A-GE. In the game: `toyota_ae86_trueno`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4285 mm (168.7 in) | 4204 mm (165.5 in) | matches |
| Width without mirrors | 1625 mm (64.0 in) | 1920 mm (75.6 in) | differs: the model has wide body panels and mirrors |
| Height | 1335 mm (52.6 in) | 1274 mm (50.1 in) | matches |
| Wheelbase | 2400 mm (94.5 in) | 2387 mm (94.0 in) | matches |
| Track, front | 1355 mm (53.3 in) | 1422 mm (56.0 in) | differs: the 3D model has wide wheels and its place for them; the driving uses the real 1,355 mm |
| Track, back | 1345 mm (53.0 in) | 1422 mm (56.0 in) | differs: the 3D model has wide wheels and its place for them; the driving uses the real 1,345 mm |
| Weight, ready to drive | 970 kg (2,138 lb) | 970 kg (2,138 lb) | matches |
| Weight on the front wheels | 53 % | 53 % | matches |
| Power | 118 hp | 118 hp | matches |
| at | 6600 rpm |  | not used by the game |
| Torque | 107 lb-ft |  | not used by the game |
| at | 5200 rpm |  | not used by the game |
| Redline | 7700 rpm | 7600 rpm | matches |
| Driven wheels | rwd | rwd | matches |
| Gears | 5 | 5 | matches |
| Speed in each gear at the redline | 32, 57, 84, 116, 135 | 33, 59, 87, 120, 139 | matches |
| Final drive | 4.3 |  | not used by the game |
| Tire, front | 185/60R14 | 185/60R14 | matches |
| Tire, back | 185/60R14 | 185/60R14 | matches |
| Rim, front | 14x5.5 in | 14x5.5 in | matches |
| Rim, back | 14x5.5 in | 14x5.5 in | matches |
| Offset, front | 18 mm | 18 mm | matches |
| Offset, back | 18 mm | 18 mm | matches |
| Lug nuts | 4 | 4 | matches |
| Bolt circle | 114.3 mm | 114.3 mm | matches |
| Spring, front | 18.6 N/mm |  | not used by the game |
| Spring, back | 21.6 N/mm |  | not used by the game |
| Travel of that spring for each mm of the wheel, front | 0.95 mm (0.0 in) |  | not used by the game; estimate, as in other cars with struts |
| Travel of that spring for each mm of the wheel, back | 1 mm (0.0 in) |  | not used by the game; the springs stand on the axle |
| Stiffness at the wheel, front | 16.79 N/mm | 17.15 N/mm | matches |
| Stiffness at the wheel, back | 21.6 N/mm | 21.6 N/mm | matches |
| Anti-roll bar, front | 22 mm |  | not used by the game |
| Anti-roll bar, back | 16 mm |  | not used by the game |
| Camber, front | 0.25 ° | 0.25 ° | matches |
| Camber, back | 0 ° | 0 ° | matches |
| Caster | 2.75 ° | 2.75 ° | matches; 3.67 with power steering |
| Ackermann: between the front wheels at 65° of steering |  | 14.57 ° | no published figure found; estimate: Nissan's small cars with rear-wheel drive have 62 and 72% of true Ackermann |
| Toe-in of both wheels, front | 0.1 ° |  | not used by the game |
| Tire pressure, front, cold | 27.5 psi | 27.5 psi | matches |
| Tire pressure, back, cold | 27.5 psi | 27.5 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 8.2 s | 8.19 s |
| Quarter mile | 16 s | 16.27 s |
| Top speed | 124 mph | 124 mph |
| 60 to 0 mph | 140 ft | 140 ft |
| Sideways grip | 0.85 g | 0.85 g |

Sources: <https://aeu86.org/>; <https://www.club4ag.com/faq_and_tech_pages/Wheel%20Guide.htm>; <https://aeu86.org/forum/Thread-Wheels-dimensions-offset-and-so-on>; <https://www.aeu86.org/forum/Thread-All-I-should-know-about-suspension-before-any-modification> (springs, bars); <https://www.aeu86.org/forum/,> thread "Wheel geometry and tyre pressure on near stock AE86" (Toyota's alignment, tire pressures from the glovebox). Tests: 120 PS, 970 kg, 1/4 mile 16.0 s, 124 mph (fastestlaps.com). 0-60 8.2 s is an estimate. The UK Corolla GT with the same engine did 8.6 s and 16.4 s (Autocar, 1984), probably without the 1-foot rollout, which is worth 0.3 to 0.4 s here. Estimate: 60-0 in about 140 ft (1980s tyres and brakes).

## Ford F-150 Raptor R (2024)

Supercharged 5.2 L V8. In the game: `f150_raptor_r`. Its road tests are those of the 700 hp truck of 2023, the only ones found; the 20 hp more of 2024 come on top.

| | Real car | Game | |
|---|---|---|---|
| Length | 5908 mm (232.6 in) | 6320 mm (248.8 in) | differs: drawn 7% too large, so that its tires are as large as the wheels the driving counts with |
| Width without mirrors | 2210 mm (87.0 in) | 2343 mm (92.2 in) | matches |
| Height | 2047 mm (80.6 in) | 2350 mm (92.5 in) | differs: drawn 7% too large |
| Wheelbase | 3693 mm (145.4 in) | 3948 mm (155.4 in) | differs: drawn 7% too large |
| Track, front | 1887 mm (74.3 in) | 2005 mm (78.9 in) | differs: drawn 7% too large |
| Track, back | 1877 mm (73.9 in) | 2005 mm (78.9 in) | differs: drawn 7% too large |
| Weight, ready to drive | 2757 kg (6,078 lb) | 2757 kg (6,078 lb) | matches; as Car and Driver weighed the 2023 truck |
| Weight on the front wheels |  | 56 % | no published figure found |
| Power | 720 hp | 720 hp | matches |
| at | 6650 rpm |  | not used by the game |
| Torque | 640 lb-ft |  | not used by the game |
| at | 4300 rpm |  | not used by the game |
| Redline |  | 7000 rpm | no published figure found |
| Driven wheels | awd | awd | matches |
| Gears | 10 | 10 | matches |
| Speed in each gear at the redline | 39, 61, 85, 103, 119, 143, 182, 214, 263, 288 | 40, 63, 88, 106, 124, 147, 188, 220, 273, 295 | matches |
| Final drive | 4.1 |  | not used by the game |
| Low range | 2.64 |  | not used by the game |
| Tire, front | 37x12.50R17 | 37x12.50R17 | matches |
| Tire, back | 37x12.50R17 | 37x12.50R17 | matches |
| Rim, front | 17x8.5 in | 17x8.5 in | matches |
| Rim, back | 17x8.5 in | 17x8.5 in | matches |
| Offset, front | 30 mm | 30 mm | matches |
| Offset, back | 30 mm | 30 mm | matches |
| Lug nuts | 6 | 6 | matches |
| Bolt circle | 135 mm | 135 mm | matches |
| Stiffness at the wheel, front |  | 43.9 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 40.1 N/mm | no published figure found; estimate |
| Camber, front | -0.5 ° | -0.5 ° | matches; the Raptor before this one |
| Camber, back | 0 ° | 0 ° | matches |
| Caster | 3.5 ° | 3.5 ° | matches; the Raptor before this one |
| Ackermann: between the front wheels at 65° of steering |  | 9.65 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Toe-in of both wheels, front | 0.2 ° |  | not used by the game |
| Tire pressure, front, cold | 38 psi | 38 psi | matches |
| Tire pressure, back, cold | 38 psi | 38 psi | matches |
| Ground clearance | 333 mm (13.1 in) |  | not used by the game |
| Wheel travel, front | 330 mm (13.0 in) |  | not used by the game |
| Wheel travel, back | 358 mm (14.1 in) |  | not used by the game |
| Approach, breakover and departure angle | 33.1 / 24.4 / 24.9 degrees |  | not used by the game |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 3.6 s | 3.57 s |
| Quarter mile | 12 s | 11.93 s |
| Speed at its end | 112 mph | 114 mph |
| Top speed | 114 mph | 114 mph |
| 70 to 0 mph | 205 ft | 205 ft |
| Sideways grip | 0.7 g | 0.7 g |

Sources: Ford, 2024 F-150 Raptor R technical specifications, PDF (fromtheroad.ford.com); size table also in <https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2023/specs/2023-Ford-F-150-Raptor-R-Technical-Specifications.pdf>; <https://www.cjponyparts.com/ford-racing-raptor-r-wheel-set-f150/p/M1007KFRR/>; <https://www.f150forum.com/attachments/f118/552796d1551731352-looking-alignment-specs-specifications.pdf> (Ford's alignment sheet; the Raptor there is the one before this). Tests: Car and Driver test of the 2023 truck: 0-60 3.6 s, 1/4 mile 12.0 s @ 112 mph, 114 mph limiter. 700 hp, 6,077 lb. Car and Driver test of the 2023 Raptor R: 70-0 in 205 ft.

## Ford Bronco Wildtrak 4-door, Sasquatch (2022)

Twin-turbo 2.7 L V6. In the game: `ford_bronco_4dr_2022`.

| | Real car | Game | |
|---|---|---|---|
| Length | 4813 mm (189.5 in) | 4607 mm (181.4 in) | differs: the 3D model is like that; only the picture |
| Width without mirrors | 2014 mm (79.3 in) | 2095 mm (82.5 in) | matches |
| Height | 1913 mm (75.3 in) | 1885 mm (74.2 in) | matches |
| Wheelbase | 2949 mm (116.1 in) | 2864 mm (112.8 in) | differs: the 3D model is like that; only the picture |
| Track, front | 1699 mm (66.9 in) | 1655 mm (65.2 in) | differs: the 3D model is like that; only the picture |
| Track, back | 1699 mm (66.9 in) | 1650 mm (65.0 in) | differs: the 3D model is like that; only the picture |
| Weight, ready to drive | 2158 kg (4,758 lb) | 2255 kg (4,971 lb) | differs: the truck that Car and Driver weighed, with the Sasquatch parts |
| Weight on the front wheels | 56 % | 56 % | matches |
| Power | 330 hp | 330 hp | matches |
| at | 5250 rpm |  | not used by the game |
| Torque | 415 lb-ft |  | not used by the game |
| at | 3100 rpm |  | not used by the game |
| Redline |  | 5800 rpm | no published figure found |
| Driven wheels | awd | awd | matches |
| Gears | 10 | 10 | matches |
| Low range | 3.06 |  | not used by the game |
| Tire, front | 315/70R17 | 315/70R17 | matches |
| Tire, back | 315/70R17 | 315/70R17 | matches |
| Rim, front | 17x8.5 in | 17x8.5 in | matches |
| Rim, back | 17x8.5 in | 17x8.5 in | matches |
| Offset, front | 30 mm | 30 mm | matches |
| Offset, back | 30 mm | 30 mm | matches |
| Lug nuts | 6 | 6 | matches |
| Bolt circle | 139.7 mm | 139.7 mm | matches |
| Stiffness at the wheel, front |  | 42.1 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 39.3 N/mm | no published figure found; estimate |
| Camber, front | 0.12 ° | 0.1 ° | matches; the Badlands |
| Camber, back | 0 ° | 0 ° | matches |
| Caster | 3.35 ° | 3.35 ° | matches; the Badlands |
| Ackermann: between the front wheels at 65° of steering |  | 10.6 ° | no published figure found; estimate: road cars have 20 to 80% of true Ackermann |
| Toe-in of both wheels, front | 0.2 ° |  | not used by the game |
| Toe-in of both wheels, back | 0.22 ° |  | not used by the game |
| Tire pressure, front, cold | 39 psi | 39 psi | matches |
| Tire pressure, back, cold | 39 psi | 39 psi | matches |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 6.2 s | 6.51 s |
| Quarter mile | 15 s | 15 s |
| Speed at its end | 92 mph | 86.6 mph |
| Top speed | 100 mph | 100 mph |
| 60 to 0 mph | 149 ft | 149 ft |
| Sideways grip | 0.7 g | 0.7 g |

Sources: Ford, 2022 Bronco technical specifications, PDF (fromtheroad.ford.com); <https://www.extremeterrain.com/ford-performance-bronco-sasquatch-beadlock-gloss-black-6-lug-wheel-17x85-30mm-offset-m-1007-dc17a.html>; <https://www.bronco6g.com/forum/threads/alignment-specs.70116/> (Ford's alignment sheet, posted by an owner); <https://tirepressure.com/2022-ford-bronco-tire-pressure> (from the door plate, 315/70R17). Tests: Car and Driver instrumented test, 2021 Bronco Wildtrak 4-door 2.7 V6 (0-60 6.2 s, 1/4 mile 15.0 s @ 92 mph, 4,971 lb). 2022 is the same spec. Top speed: owners report the 35-inch-tyre trucks are governed at about 100 mph. No 0-100 mph figure. Consumer Reports dry test: 60-0 in 149 ft.

## Red Bull RB22 (2026 Formula 1)

1.6 L turbo V6 hybrid. In the game: `redbull_rb22_2026`.

| | Real car | Game | |
|---|---|---|---|
| Length |  | 5403 mm (212.7 in) | no published figure found |
| Width without mirrors | 1900 mm (74.8 in) | 1912 mm (75.3 in) | matches |
| Height |  | 1186 mm (46.7 in) | no published figure found |
| Wheelbase | 3400 mm (133.9 in) | 3406 mm (134.1 in) | matches |
| Track, front |  | 1552 mm (61.1 in) | no published figure found |
| Track, back |  | 1473 mm (58.0 in) | no published figure found |
| Weight, ready to drive | 768 kg (1,693 lb) | 768 kg (1,693 lb) | matches |
| Weight on the front wheels |  | 45 % | no published figure found |
| Power | 1006 hp | 1000 hp | matches |
| Redline |  | 12000 rpm | no published figure found |
| Driven wheels | rwd | rwd | matches |
| Gears |  | 8 | no published figure found |
| Tire, front |  | 280/45R18 | no published figure found |
| Tire, back |  | 375/35R18 | no published figure found |
| Rim, front |  | 18x11 in | no published figure found |
| Rim, back |  | 18x13.5 in | no published figure found |
| Offset, front |  | 30 mm | no published figure found |
| Offset, back |  | 30 mm | no published figure found |
| Lug nuts |  | 5 | no published figure found |
| Bolt circle |  | 114.3 mm | no published figure found |
| Stiffness at the wheel, front |  | 109.1 N/mm | no published figure found; estimate |
| Stiffness at the wheel, back |  | 147.1 N/mm | no published figure found; estimate |
| Camber, front | -2.7 ° | -2.7 ° | matches; Pirelli's limit for Silverstone 2026 |
| Camber, back | -1.5 ° | -1.5 ° | matches; Pirelli's limit for Silverstone 2026 |
| Caster |  | 10 ° | no published figure found; estimate |
| Ackermann: between the front wheels at 65° of steering |  | -3.34 ° | no published figure found; estimate: Formula 1 cars turn the outer wheel further |
| Tire pressure, front, cold | 28 psi | 28 psi | matches; Pirelli's limit for Silverstone 2026 |
| Tire pressure, back, cold | 26 psi | 26 psi | matches; Pirelli's limit for Silverstone 2026 |

| Test | Published | Game |
|---|---|---|
| 0 to 60 mph | 2.5 s | 2.51 s |
| Top speed | 215 mph | 215 mph |
| 60 to 0 mph | 55 ft | 55 ft |
| Sideways grip | 1.8 g | 1.8 g |

Sources: <https://www.formula1.com/> (guide to the 2026 car). Tests: 2026 F1 rules: about 1,000 hp (ICE + electric), 768 kg with driver. Times are typical F1 figures (0-100 km/h about 2.6 s, 0-200 km/h about 4.9 s), estimated. Estimate: 60-0 in about 55 ft (F1 cars brake at 4-5 g at high speed, much less at low speed).
