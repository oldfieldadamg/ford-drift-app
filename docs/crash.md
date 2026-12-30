# Crash lab

Adam, Dec 29, 2026: "Have an agent work on soft body physics and let's do a test example. The beams Corolla might be a good candidate due to how much detail it has with separate panels", "set up nhtsa type tests with walls and k rail and all that and we can do slow motion replays", "Flip test as well and make glass breaking as realistic as possible and small particles and shards within reason", "We don't need beam NG but something would be nice. Car x damage is good for mobile".

A page of its own at `/ford-drift-app/test-crash/`, not a part of the game yet. The physics is in `app/src/crash/` so that it can be, the page in `tools/crash-lab/`.

    npx vite build --config tools/crash-lab/vite.config.js   # into test-crash/, 1 s; only this folder goes to main
    node tools/crash-lab/car.mjs <file>.glb                  # the car (public/coupe.bin, 2.2 MB) from the BEAMS coupe's own file, docs/ae86-beams.md
    node tools/crash-lab/cars.mjs [id]                       # Mustang, Ford GT and Raptor R from the game's own models, 10 s
    node --test app/test/crash-lab.test.js                       # 45 s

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
- Friction of sheet metal on concrete is 0.65 (was 0.45, then 0.55; below 0.6 chance decides whether the flip goes all the way round, at 0.65 and 0.7 it did in all eight runs).

## Hood on engine

Adam, Dec 29: "engine is clipping through hood on crashes, try to mitigate any clipping". Beams only join points and know nothing of the surface between them, so parts could pass through each other. Up to 5 in of the engine came through the hood in the wall test, 13 in the offset test. Now:

- **Hood on what is under it** (`covers.js`): the highest places of engine, strut towers and radiator against the hood, see below.
- **Hood on windshield** (`glass()` there): it slides up the glass.
- **Wheels on doors and sills** (`wheelsOnBody()` in `run.js`): a wheel is a disc 23 in across; the skin is pushed out of it the shorter way, to the side or along the tread. In the small overlap test the torn front wheel used to swing through the door.
- Cabin mirror, washer bottle and breather stay where they are: loose, they flew through glass and hood.
- The front rails are softer at the tip (34 and 66 kN, were 43 and 84), because the wheels now carry load into the sills: otherwise the wall test crushed only 26 in.

## Panels on what is under them

Adam, Dec 29, on the third version: "Good, bumper clips wheels though, make sure no clipping happens on major body panels." Measured then: up to 1,000 corners of the front bumper lay inside the front wheels after the wall test, 4 in deep; the rear bumper the same; in the offset test parts of the front body stood up to 3 in out of the hood to the end. Now:

- **Covers** (`covers.js`): hood, fenders, both bumpers and trunk lid lie on what is under them (`list` there says which on which: the hood also on the fenders, the fenders on the doors' front edges). A net over each panel, 6 to 14 cm wide, against the outermost places of the parts below, one every 9 cm (engine 6 cm). Seen along the way the panel faces, whatever reaches further out than the panel, less 1.2 cm of room (hood 3 cm), pushes: F = k d, square to the panel, the opposite force into what is under it. k is 0.4 m / dt^2 with the mass felt at both places, so it stays steady at 4,000 steps a second.
- **Contact where it is drawn** (`hang.js`): a corner of the model follows four points and the way each is turned, which is a sum of up to 40 points. Nets and places use the same sum as the picture. Before, contact was worked out up to 1.5 cm beside what is seen.
- **Wheels against bumpers and fenders**: this sheet is too light for a stiff spring, so its places are moved out of the wheel (12 m/s at most) and the speed they had towards it goes over to the wheel, m1 v1 + m2 v2 staying the same.
- **What came out**: nothing of the engine comes through the hood any more in any of the eight tests. In a wheel are at most about 40 corners of bumper or fender, 1 to 2 in deep, where a fold bends round the edge of the tire between two points of the net.
- **What is left**: the crushed front structure under the skin, the inside of the doors and pieces of torn fender and bumper can still cut each other; for 20 to 50 ms at the hardest moment a few dozen corners of the front body show through the hood, and edges of trunk lid and body cut. Loose parts that have come off touch only ground and walls.

## Beside real tests

| | Real | Here |
|---|---|---|
| 35 mph into a wall, most crush | 28, 31, 37 in: three subcompacts [1] | 29 in |
| Crush that stays | about 19 in, Hyundai Excel 1989, 2,560 lb, 34.2 mph [2] (worked out from its lengths) | 27 in: **too much** |
| Load on the cabin | 35 g, pulse 97 ms, Toyota Van 1984, 3,600 lb [3] | 29 g, about 100 ms |
| Bounce off the wall | 11 to 19%, Astro vans [4] | 15% |
| K-rail, small car, 62 mph, 25 degrees | roll 7, pitch 10 degrees, on a fixed New Jersey barrier [5] | roll 16 to 18, pitch 6 degrees, on loose pieces (one of five runs: roll 33) |
| Thrown off the cart at 30 mph | about 1 1/4 rolls, Nissan pickup 1988 [6] (scan hard to read) | one full roll, back on its wheels |

No test of a Corolla of 1984 to 1987 was found; NHTSA has no rating for it. So side, pole, rear, offset and small overlap have nothing to be compared with, only the look of such tests.

**Sources:** [1] [DOT HS study of subcompacts](https://rosap.ntl.bts.gov/view/dot/29989/dot_29989_DS1.pdf), [2] [NHTSA test 1373](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v01300/v01373R001.pdf), [3] [NHTSA report on the Toyota Van](https://corpora.tika.apache.org/base/docs/govdocs1/872/872785.html), [4] [restitution in crush analysis](https://jsheld.com/uploads/Restitution-Modeling-for-Crush-Analysis-Theory-and-Validation.pdf), [5] MASH 3-10 simulation, CCSA at George Mason University, [6] [NHTSA test 1274](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v01200/v01274R001.pdf). Cart and honeycomb: [49 CFR 587](https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-587) (3,015 lb, yaw inertia 1,897 ft-lb-s^2). K-rail: Caltrans, 20 ft, 32 in, 3,540 kg, pin and loop.

**From memory, not looked up:** the 23 degrees, 9 in and 20 g of the rollover cart, the cart's face and its 27 degrees, the 40 mph, 25% and rounded edge of the small overlap, pole of 10 in at 20 mph and 75 degrees, 50 mph and 70% of the rear test.

**Fitted, not measured:** the folding force of every part (`STRONG` in `coupe.js`), chosen so that the wall test fits and the cabin holds. There are no dummies, only the weight of two people.

## The other cars

Adam, Dec 30: "Soft body physics now acceptable, let's start with a few of the main cars". So the Mustang Dark Horse, the Ford GT and the Raptor R take the same tests.

- **One body, stretched** (`mould.js`): points and beams stay the coupe's. Each part has its own table that says where the coupe's lengths, heights and widths lie on the other car, so a door's points sit in that car's door. With the coupe's own plan nothing moves at all: its results are the same to the last bit.
- **What each car has of its own** (`plans.js`): weight, load on the axles, wheels, place and weight of the engine, length, and four factors on the strengths: `strong` for the front structure, `frame` for cabin and floor, `skin` for the panels, `elastic` for how much springs back. The Ford GT has its engine behind the seats and a cover instead of a trunk, held all around; the Raptor R has a tailgate and an open bed.
- **Models** (`tools/crash-lab/cars.mjs`): the game's own, one closed skin each. `cuts.mjs` has the outlines of doors, hood, fenders, bumpers and trunk, traced along the gaps of the model; triangles on a line are split. `fittings.mjs` puts in what a game never shows: engine, firewall, rails, radiator, strut towers, floor. Simple shapes of about the right size, not copies. Dash and seats are the game's own, door linings go with the doors. `grain` makes the triangles of a large car larger, so all four have 250,000 to 330,000.
- **Still at rest**: the way a panel is turned used to come from its neighbours alone, which is not exact on small or flat panels, so they were creased before the crash. Now what the neighbours cannot say is worked out once and added (`lost` in `hang.js` and `bend.js`): every corner of a car that stands still is where its file has it, to 3 mm.

| | Real | Here |
|---|---|---|
| Wall, 35 mph, how much shorter | 23.4 in: Mustang 2015, 3,889 lb [7] | 22.5 in: Dark Horse, 4,264 lb and two people |
| the same | 24.7 in: F-150 SuperCab 4x4 2015, 5,336 lb [8] | 24 in: Raptor R, 5,952 lb and two people |
| Pole from the side, 20 mph, dent | 14.3 in: Mustang 2015 [9] | 10 in, 4 of them stay: **too stiff**, it springs back |
| the same | 12.3 in: F-150 SuperCrew 2015 [10] | 12 in, 10 of them stay |
| Small overlap, 40 mph | cabin of the F-150 pushed in by 14 cm at the footrest, 6 at the hinge pillar [11]; Mustang 17 and 15 [12] | not compared, there is no footrest in the model |

[7] [NHTSA 9059](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09059R001.pdf), [8] [9111](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09100/v09111R001.pdf), [9] [9061](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09061R001.pdf), [10] [9088](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09088R001.pdf), [11] [IIHS F-150](https://www.iihs.org/ratings/vehicle/ford/f-150-crew-cab-pickup/2015), [12] [IIHS Mustang](https://www.iihs.org/ratings/vehicle/ford/mustang-2-door-coupe/2016).

**Estimated:** the tested cars were ordinary, lighter versions; no test of a Dark Horse, a Raptor R or a Ford GT was found. The strengths are fitted to the wall test, the GT's are a guess (it ends 28 in shorter). The GT has a carbon tub in reality, which does not fold but breaks; here it is only a stiffer cabin.

**Seen:** at 30 mph the GT slides off the rollover cart without rolling, it is too low and wide; the Mustang and the Raptor R roll. At the K-rail the Raptor R comes close to rolling and sometimes does.

## Damage while driving

On trial at `/test-damage/`. The Mustang Dark Horse, the Ford GT and the Raptor R bend when the player hits something, with the soft body of the lab. It is only drawn: the car drives as before.

- **What a hit reports** (`strike()` in `physics/collide.js`, also from `physics/props.js`): the hardest contact of a step from 5 mph on, with the car as it was just before, the thing or the other car, and what moves along with it. It goes out as the event `struck`. Not with `as48`.
- **From the game into metres** (`damage/hits.js`). The colliders are flat, so the height of a thing is **a guess by its shape**: thin ones are rails from 25 to 85 cm, concrete ones 81 cm high like a K-rail, thick ones buildings, everything else a wall of 1.1 m, cars 20 to 105 cm. A thing that lets go has its real weight from `KINDS`, and the work W that breaks its foot counts as more weight with the same energy: m' = m + 2 W / v^2. Under 900 J (a stake, a cone) nothing bends.
- **The soft body** (`damage/body.js`): 410 points, 2,670 beams, 4,000 steps a second, as in the lab, only while a hit lasts, 60 to 250 ms. Before it starts, the thing is moved until it just touches the skin, because for the driving model a car is three circles. Afterwards the car is put back where it stood, by the best fit through the points of the cabin.
- **Beside the game** (`damage/worker.js`): a thread of its own works out the hit and sends the bent model every 16 ms of the crash. The game only swaps the arrays, so paint, mud, shadows, lamps and reflections stay the game's own. Measured in the cloud: a hit is over after 0.25 to 1 s, and the game itself never waits longer than 27 ms.
- **On screen** (`damage/index.js`): side windows, rear window and lamps break into pieces that bounce on the road, the windshield cracks and stays, mirrors, spoilers and a hood that is thrown more than 0.8 m open come off and stay on the road.
- **Repaired** by RECOVER and by every new run. The garage shows a whole car. Setting `damage` (View) turns it off.
- **The cars** (`node tools/damage.mjs [id]`, into `app/data/damage/`, 0.6 to 0.9 MB each after `tools/squeeze.py`, fetched 2.5 s after a run starts): the game's model, cut into panels as for the lab (`cuts.mjs`), with its materials, colors, shade and lamps. Finer triangles (`GRAIN`) look the same, but a bent Mustang then takes a race at the Nürburgring over the limit of 520,000.

**Own choices**, so that a car that goes on driving still looks like one: speed into something counts as v' = 35 mph tanh(v / 35 mph); each side takes in all no more energy than 40 mph bring, so that the fifth hit adds little; wheels stand aside by at most 14 cm, 7 degrees of toe and 8 of lean, and sheet metal stays out of the way of a front wheel turned by 36 degrees; along a post the car slips past instead of hooking into it.

**Not done:** it does not change how the car drives. Opponents and the lead car stay whole. No dents from rolling over or landing. None with truck accessories fitted, and none in the picture from the driver's seat. The drone replay shows the car as it is at the end. The AE86s and all other cars have no panels cut yet. **Not measured on a phone.**

After a change: `node --test app/test/damage.test.js`; to see it: `node tools/smash-shots.mjs <folder> --damage spa:fence:60`.

## How other games do it

- [BeamNG](https://documentation.beamng.com/modding/vehicle/intro_jbeam/): the same idea, points and beams with spring, damping, deform and strength, for the whole drive.
- [CarX Drift Racing 3](https://www.drifted.com/testing-the-limits-of-carx-drift-racing-3-damage-physics/): panels dent and come off one by one, wheels stay on, mostly for the look.
- Ours is between the two: true points and beams, but only while a crash lasts. In the lab it is worked out ahead, in the game beside it.

## Not done

- Not measured on a phone. On phones the shards are fewer and larger.
- Parts under the skin touch each other only where gap beams say so (engine and firewall).
- The wheels' rims do not bend, tires do not burst.
