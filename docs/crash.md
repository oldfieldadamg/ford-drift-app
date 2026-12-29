# Crash lab

Adam, Dec 29, 2026: "Have an agent work on soft body physics and let's do a test example. The beams Corolla might be a good candidate due to how much detail it has with separate panels", "set up nhtsa type tests with walls and k rail and all that and we can do slow motion replays", "Flip test as well and make glass breaking as realistic as possible and small particles and shards within reason", "We don't need beam NG but something would be nice. Car x damage is good for mobile".

A page of its own at `/ford-drift-app/test-crash/`, not a part of the game yet. The physics is in `app/src/crash/` so that it can be, the page in `tools/crash-lab/`.

    npx vite build --config tools/crash-lab/vite.config.js   # into test-crash/, 1 s; only this folder goes to main
    node tools/crash-lab/car.mjs <file>.glb                  # the car (public/coupe.bin, 2.2 MB) from the BEAMS coupe's own file, docs/ae86-beams.md
    node --test app/test/crash-lab.test.js                       # 17 s

## How it works

1. **Body** (`soft.js`, `coupe.js`): 410 points with mass and about 2,700 beams, 4,000 steps a second. Rails, sills, pillars, roof, floor, engine, axles, and each door, hood, trunk lid, bumper and fender with hinges and latches of their own.
2. **Tests** (`tests.js`, `obstacles.js`): what the car starts with and what stands in its way. `run.js` works a whole test out in a worker (1 to 4 s on the cloud computer) and keeps it as a film: all points every millisecond for 0.3 s, then every 4 ms. So slow motion is not stretched, it has its own pictures.
3. **Picture** (`bend.js`): each vertex of the 273,000 follows the nearest points, on the graphics card. Creases are added where the metal under them was squeezed.
4. **Glass and pieces** (`debris.js`, `tools/crash-lab/src/shards.js`): the windshield is laminated, so it cracks around the knock and stays in its film. The others are tempered and burst into cubes once their frame is bent, with the speed of the car and a share of the push. Lamps break into larger shards, trim and mirrors fly off.

## Formulas

For a beam of length L, at rest L0, between points of mass m1 and m2:

- Force: F = k (L - L0) + c v, with v the speed at which it gets longer. Damping c = 2 z sqrt(k m), m = m1 m2 / (m1 + m2), z = 0.15, and never more than a fifth of the folding force.
- Folding: if F passes what the beam can carry (Fy), L0 moves until F = Fy again. The work Fy dL0 is gone into bent metal. This is what makes a crash a crash: k only says how much springs back.
- Packet: below 32% of its first length a beam gets hard quickly, folded metal has no room left.
- Tearing: stretched beyond its limit (25%, hinges and latches 40 to 100%) it is gone.
- Moving: v += F/m dt, then x += v dt (semi-implicit Euler), dt = 1/4000 s. That is steady only while k < m / dt^2 per point, so stiffer beams are made softer. Then their folding force is held to 2% strain, or everything would spring back like rubber.
- Contact: a push that grows with the depth plus friction (Coulomb). When things part, the push fades out by 1.2 m/s, because a wall gives nothing back.
- Honeycomb (cart and soft barrier): pressure x area until crushed, as in the rule: 45 and 245 psi on the cart, 50 and 250 psi (0.342 and 1.711 MPa) on the barrier.

## Solid engine, calm panels

Adam, Dec 29, on the first version: "Crash stuff looks pretty good, lots of panel wiggling from the hood and other stuff. The engine should be pushed back and treated as a solid object that doesn't deform however."

- **Engine and gearbox** (`solid()` in `soft.js`) are one rigid piece, 172 kg: the forces on its 12 points are added up to one push and one turning force, V += F/M dt and w = I^-1 L, and all points move with it. So it cannot bend, in the picture either (`block()` in `bend.js`). Its mounts are weak (4 kN a beam) and give way, the crushed radiator pushes it back against the firewall: 9 in in the wall test. Radiator and heater hoses belong to the body and fold.
- **Shaking** (`calm()` in `soft.js`): damping in a beam hardly touches slow swinging, because it grows with the frequency. So every millisecond each point of a panel is slowed toward the way its panel moves as a whole (speed and turning that hold the same momentum), and a whole panel toward the frame while a hinge or bolt still holds: friction of bent hinges, seals and folded seams. `CALM` has the rates; they are ours, no measurement was found. They are capped (30 g in a panel, 2 g at a hinge), so a crash still folds what it folded before: the wall test crushed 0.71 m without and 0.70 m with it.
- How far the hood swings around its own mean over 40 ms, wall test: 7.3 mm before, 0.3 mm now from 0.34 s on; doors and trunk alike, about a tenth or less.
- Friction of sheet metal on concrete is 0.55 (was 0.45, where chance decided whether the flip went all the way round).

## Hood on engine

Adam, Dec 29: "engine is clipping through hood on crashes, try to mitigate any clipping". Beams only join points and know nothing of the surface between them, so parts could pass through each other. Up to 5 in of the engine came through the hood in the wall test, 13 in the offset test. Now:

- **Hood on what is under it** (`lid.js`): the highest places of engine, strut towers and radiator (one every 6 cm, 9 cm on the body) against the 40 triangles of the hood. Seen along the car's own up, whatever is higher than the hood, less 3 cm of room, pushes: F = k d, square to the triangle, shared out by where it touches, the opposite force into the engine. With damping, and little speed given back.
- **Hood on windshield** (`glass()` there): it slides up the glass.
- **Wheels on doors and sills** (`wheelsOnBody()` in `run.js`): a wheel is a disc 23 in across; the skin is pushed out of it the shorter way, to the side or along the tread, which gives 7 cm before the rim carries. In the small overlap test the torn front wheel used to swing through the door.
- Cabin mirror, washer bottle and breather stay where they are: loose, they flew through glass and hood.
- The front rails are softer at the tip (34 and 66 kN, were 43 and 84), because the wheels now carry load into the sills: otherwise the wall test crushed only 26 in.
- What is left: for about 20 ms at the hardest moment a few corners (under 1 in) still show; torn fenders, bumpers and the front structure still pass through each other. The test "engine and strut towers stay under the hood" counts what comes through.

## Beside real tests

| | Real | Here |
|---|---|---|
| 35 mph into a wall, most crush | 28, 31, 37 in: three subcompacts [1] | 28 in |
| Crush that stays | about 19 in, Hyundai Excel 1989, 2,560 lb, 34.2 mph [2] (worked out from its lengths) | 26 in: **too much** |
| Load on the cabin | 35 g, pulse 97 ms, Toyota Van 1984, 3,600 lb [3] | 28 g, about 110 ms |
| Bounce off the wall | 11 to 19%, Astro vans [4] | 15% |
| K-rail, small car, 62 mph, 25 degrees | roll 7, pitch 10 degrees, on a fixed New Jersey barrier [5] | roll 18, pitch 7 degrees, on loose pieces |
| Thrown off the cart at 30 mph | about 1 1/4 rolls, Nissan pickup 1988 [6] (scan hard to read) | one full roll, back on its wheels |

No test of a Corolla of 1984 to 1987 was found; NHTSA has no rating for it. So side, pole, rear, offset and small overlap have nothing to be compared with, only the look of such tests.

**Sources:** [1] [DOT HS study of subcompacts](https://rosap.ntl.bts.gov/view/dot/29989/dot_29989_DS1.pdf), [2] [NHTSA test 1373](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v01300/v01373R001.pdf), [3] [NHTSA report on the Toyota Van](https://corpora.tika.apache.org/base/docs/govdocs1/872/872785.html), [4] [restitution in crush analysis](https://jsheld.com/uploads/Restitution-Modeling-for-Crush-Analysis-Theory-and-Validation.pdf), [5] MASH 3-10 simulation, CCSA at George Mason University, [6] [NHTSA test 1274](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v01200/v01274R001.pdf). Cart and honeycomb: [49 CFR 587](https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-587) (3,015 lb, yaw inertia 1,897 ft-lb-s^2). K-rail: Caltrans, 20 ft, 32 in, 3,540 kg, pin and loop.

**From memory, not looked up:** the 23 degrees, 9 in and 20 g of the rollover cart, the cart's face and its 27 degrees, the 40 mph, 25% and rounded edge of the small overlap, pole of 10 in at 20 mph and 75 degrees, 50 mph and 70% of the rear test.

**Fitted, not measured:** the folding force of every part (`STRONG` in `coupe.js`), chosen so that the wall test fits and the cabin holds. There are no dummies, only the weight of two people.

## How other games do it

- [BeamNG](https://documentation.beamng.com/modding/vehicle/intro_jbeam/): the same idea, points and beams with spring, damping, deform and strength, for the whole drive.
- [CarX Drift Racing 3](https://www.drifted.com/testing-the-limits-of-carx-drift-racing-3-damage-physics/): panels dent and come off one by one, wheels stay on, mostly for the look.
- Ours is between the two: true points and beams, but only while a crash lasts, worked out ahead. In the game it could take over at the hit and hand the bent shape back; that needs the 4,000 steps in real time or fewer points, and has not been tried.

## Not done

- Not measured on a phone. On phones the shards are fewer and larger.
- Metal does not touch other metal of the car except where gap beams say so (engine and firewall, hood and engine), so panels can pass through each other a little.
- The wheels' rims do not bend, tires do not burst.
