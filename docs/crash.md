# Crash lab

Adam, Dec 29, 2026: "Have an agent work on soft body physics and let's do a test example. The beams Corolla might be a good candidate due to how much detail it has with separate panels", "set up nhtsa type tests with walls and k rail and all that and we can do slow motion replays", "Flip test as well and make glass breaking as realistic as possible and small particles and shards within reason", "We don't need beam NG but something would be nice. Car x damage is good for mobile".

A page of its own at `/ford-drift-app/test-crash/`, not a part of the game yet. The physics is in `app/src/crash/` so that it can be, the page in `tools/crash-lab/`.

    npx vite build --config tools/crash-lab/vite.config.js   # into test-crash/, 1 s; only this folder goes to main
    node tools/crash-lab/car.mjs <file>.glb                  # the car (public/coupe.bin, 2.2 MB) from the BEAMS coupe's own file, docs/ae86-beams.md
    node tools/crash-lab/cars.mjs [id]                       # Mustang, Ford GT and Raptor R from the game's own models, 10 s
    node --test app/test/crash-lab.test.js                       # 45 s
    node --test app/test/crash-sound.test.js                     # its sound beside real tests, 15 s

The driver's seat has a crash test dummy with belt, airbags and injury readings: `docs/dummy.md`.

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
| Pole from the side, 20 mph, deepest dent | 14.3 in: Mustang 2015 [9] | 12.6 in, 9.4 of them stay: **too stiff** |
| the same | 12.3 in: F-150 SuperCrew 2015 [10] | 14 in, 13 of them stay |
| Small overlap, 40 mph | cabin of the F-150 pushed in by 14 cm at the footrest, 6 at the hinge pillar [11]; Mustang 17 and 15 [12] | not compared, there is no footrest in the model |

[7] [NHTSA 9059](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09059R001.pdf), [8] [9111](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09100/v09111R001.pdf), [9] [9061](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09061R001.pdf), [10] [9088](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09088R001.pdf), [11] [IIHS F-150](https://www.iihs.org/ratings/vehicle/ford/f-150-crew-cab-pickup/2015), [12] [IIHS Mustang](https://www.iihs.org/ratings/vehicle/ford/mustang-2-door-coupe/2016).

**Estimated:** the tested cars were ordinary, lighter versions; no test of a Dark Horse, a Raptor R or a Ford GT was found. The strengths are fitted to the wall test, the GT's are a guess (it ends 28 in shorter). The GT has a carbon tub in reality, which does not fold but breaks; here it is only a stiffer cabin.

**Seen:** at 30 mph the GT slides off the rollover cart without rolling, it is too low and wide; the Mustang and the Raptor R roll. At the K-rail the Raptor R comes close to rolling and sometimes does.

## Beside modern cars

Adam, Dec 30: "I think the more modern cars would have a bit better crash structure - please source modern nhtsa crash tests and check/compare how they hold up. Aka the damage looks too severe sometimes?" So the three Fords stand beside NHTSA's tests of cars of 2015 to 2023. **Partly right:** flat walls already fitted or were too mild, but slow knocks, hits from behind, posts and hoods were too severe.

| | Real | Before | Now |
|---|---|---|---|
| Wall, 35 mph, mean crush | Mustang 2015 20.9 in, 23.4 in the middle [7]; Honda CR-V 2023 19.4, most 24 [a]; VW ID.4 2021 25.8 [b]; Tesla Model Y 2020 12.2, most 16.7 [c]; F-150 2015 24.7 [8] | Mustang 22.5, Raptor R 24, GT 28 | Mustang 23, Raptor R 26, GT 29: **more than any of them** |
| Wall, 10 mph, bumper | about 3 in, worked out: no damage up to 5 mph [d] | 8 in, the cover went through the metal beam | 3 in |
| From behind | Honda Civic 2022, 50 mph, 70%: 11 in at the bumper [e]; Chevrolet Tahoe 2021 15 in [f] | 10 to 14 in at 15 mph | 4 in at 15 mph, 8 at 50 in the game (Raptor R 12) |
| Post, 20 / 30 / 60 mph | about 19 / 28 / 40 in, worked out from formulas for frontal pole tests, with the stiffness of new cars | 24 / 34 / 49 in | 19 / 27 / 41 in in the middle; beside it less, because the car turns away |
| Hood in a frontal crash | stays on, folds in the middle | flew off at a post from 30 mph on | stays on, comes off once hinges and latch are all torn |
| Guard rail, 62 mph, 25 degrees | Ram 1500: 11 in, front tire, rim, lower arm, fender and door hurt [g]; against concrete 18 in, front wheel torn off [h] | wheels bent the same at 5 and at 25 mph into it | by the speed into it: nothing at 5 mph, broken at 26 |

- **Are new cars stiffer?** Yes, about twice as stiff in front as those of 1973 to 1984: 103 against 57 for the force at which crush begins, 16.1 against 7.0 for how it grows [d]. They crush as far as old ones in NHTSA's test all the same, because they are heavier and use their length to slow the people down gently.
- **A post beside the middle** pushed the whole bumper up by 11 in instead of back, because the front rails, points and beams, swung up as a whole. Real rails are box sections that fold like an accordion: they now also hold against bending, up to 17 kNm (60 x 120 x 2 mm, 500 MPa; `createRailBend()` in `backstop.js`), and the bumper rises by 3 in. Own choice: only at trees and posts. With it the wall test came out at 15 in instead of the Mustang's 23, because there the same swinging stands for the folding and was fitted to the real test.
- **Spoilers and glass** are only met where they are, not in a ball around them: a car at bumper height no longer takes a spoiler along.
- **`modern` in `plans.js`**: what a car of today has and the coupe of 1985 has not. A beam of high-strength steel or aluminum behind both bumpers (`carries`, `back`), hinges and a double latch that hold the hood three times as well (`latch`). The coupe has none of it, its results are the same to the last bit.
- **`backstop.js`**: the plastic cover of a bumper stops at the metal beam behind it. Points and beams alone do not know that one thing is in the way of another.
- **Why the strengths alone do not do it:** at 4,000 steps a second a beam can only be as stiff as its two points are heavy, else the body flies apart. So most of the crush follows from the masses, and stronger rails change little.
- **The GT counts only 0.88 of the speed in the game** (`less`), **own choice**, because in the wall test it crushes more than any modern car found. No test of a Ford GT is known. The lab shows it as it is.
- From the side: "The side beside NHTSA's" below. For comparison, the pole dents a CR-V by 11.9 in [i], the cart a BMW X1 by 6.2 [j].

[a] [NHTSA 14439](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v10000/v14400/v14439R001.pdf), [b] [11660](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v10000/v11600/v11660R001.pdf), [c] [11288](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v10000/v11200/v11288R001.pdf), [d] [Vehicle Frontal Crush Stiffness Coefficients Trends](https://jsheld.com/uploads/Vehicle-Frontal-Crush-Stiffness-Coefficients-Trends.pdf), [e] NHTSA report TRTR-648085-2022-001, [f] TRTR-647385-2021-001, [g] TTI report 0-6968-R4, [h] TTI report 9-1002-3, [i] [14443](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v10000/v14400/v14443R001.pdf), [j] [14383](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v10000/v14300/v14383R001.pdf). An F-150 of 2015 is the newest one compared; reports of electric cars are in the table because they are the newest tests, not because they are alike.

## The side beside NHTSA's

Adam, Dec 30, on the dummy: "The side intrusion tests don't really seem realistic". The same car in both, NHTSA's tests of the 2015 Mustang with the [cart at 38.3 mph](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09060R001.pdf) and the [pole at 20 mph](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09061R001.pdf), dent that stays, by height:

| in | Cart, real | Ours | before | Pole, real | Ours |
|---|---|---|---|---|---|
| Sill | 0.7 | 0.4 | 0 | 11.8 | 0: **far too stiff** |
| Low on the door (hip) | 5.9 | 7.9 | 12 | 13.7 | 8.7 |
| Middle of the door | 6.9 | 8.7 | 6 | 14.3 | 9.4 |
| Below the window | 2.5 | 3 | 2 | 12.1 | 7 |
| Top of the window | 0.6 | 2.4 | 0 | 5.9 | 1 |

The deepest place of each row. Low on the door it was 16 in for a moment, 11 now; on the AE86 25 in stayed, 12 now. What was wrong, and what it is now, for all four cars and for damage while driving:

- **The door swung in above the sill**, faster than the cart itself. Its lower edge is now hooked behind the sill, as on real cars (`doorSill` in `coupe.js`), and the window's frame rests on the roof rail by its seal.
- **The center pillar folded like a chain**: points and beams have a hinge at every point. It is one tube from sill to roof rail now and holds 3,000 Nm times the car's strength before it kinks (`createPillarBend()` in `backstop.js`). Fitted to the table, not measured.
- **The door was solid.** Between skin and lining a real one is hollow, so the ribs are only hit once that is used up. Beams between the layers carry 5% now (`hollow`): 1,000 to 2,500 lb behind a post 12 in wide. [49 CFR 571.214, S6](https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.214) asks for 2,250 lb over the first 6 in, skin and beam included. Ribs and hips of the dummy are now hit after 33 to 42 ms, NHTSA's after 38 to 49.
- **Pole and cart stood wrong.** The rule aims the pole at the middle of the dummy's head (S10.12) and puts the cart's front edge 37 in ahead of the middle of the wheelbase, or 20 in behind the front axle of long cars such as the Raptor R (S8.11). Ours do that now (`head` and `cart` in `plans.js`).

An older car for the AE86: the 1996 Ford Taurus at [33.1 mph](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v03400/v03482R001.pdf) was dented by 9.5 in at the sill, 15.7 at the hip, 14.2 in the middle, 10.8 below the window. Ours at 38.5 mph: 5, 12, 13, 7. (The deepest place of each row; theirs are single points at that height.)

**Left:** at the pole the sill of the three Fords gives way by 0 to 1 in, where the Mustang's real one goes in almost as far as the door. The top of the Mustang's window frame comes in too far at the cart. In the AE86's rear test the muffler comes up into the cabin.

## Damage while driving

In the game since 7.0 (Adam, Dec 30: "Fine ship"). Both Mustang Dark Horses, the Ford GT and the Raptor R bend when the player hits something, with the soft body of the lab, and then drive worse: "Damage that you drive with" below.

- **What a hit reports** (`strike()` in `physics/collide.js`, also from `physics/props.js`): the hardest contact of a step from 5 mph on, with the car as it was just before, the thing or the other car, and what moves along with it. It goes out as the event `struck`. Not with `as48`.
- **From the game into metres** (`damage/hits.js`). The colliders are flat, so the height of a thing is **a guess by its shape**: thin ones are rails from 25 to 85 cm, concrete ones 81 cm high like a K-rail, thick ones buildings, everything else a wall of 1.1 m, cars 20 to 105 cm. A thing that lets go has its real weight from `KINDS`, and the work W that breaks its foot counts as more weight with the same energy: m' = m + 2 W / v^2. Under 900 J (a stake, a cone) nothing bends.
- **The soft body** (`damage/body.js`): 415 points, 2,680 beams, 4,000 steps a second, as in the lab, only while a hit lasts, 60 to 250 ms. Before it starts, the thing is moved until it just touches the skin, because for the driving model a car is three circles. Afterwards the car is put back where it stood, by the best fit through the points of the cabin.
- **Beside the game** (`damage/worker.js`): a thread of its own works out the hit and sends the bent model every 16 ms of the crash. The game only swaps the arrays, so paint, mud, shadows, lamps and reflections stay the game's own. Measured in the cloud: a hit is over after 0.25 to 1 s, and the game itself never waits longer than 27 ms.
- **On screen** (`damage/index.js`): side windows, rear window and lamps break into pieces that bounce on the road, the windshield cracks and stays, mirrors, spoilers and a hood whose hinges and latch are all torn come off and stay on the road.
- **Repaired** by RECOVER and by every new run. The garage shows a whole car. Setting `damage` (Driving): how it drives too, only looks, or off.
- **The cars** (`node tools/damage.mjs [id]`, into `app/data/damage/`, 0.6 to 0.9 MB each after `tools/squeeze.py`, fetched 2.5 s after a run starts): the game's model, cut into panels as for the lab (`cuts.mjs`), with its materials, colors, shade and lamps. Finer triangles (`GRAIN`) look the same, but a bent Mustang then takes a race at the Nürburgring over the limit of 520,000.

**Two Dark Horses** (Dec 30, for 7.0): the SC (`mustang`) has a new body, whose gaps are where the regular car's are, so both use the same outlines; the boxes in `cuts.mjs` also take the SC's carbon wing with its posts, its ducktail and its grille. The regular car (`ford_mustang_dark_horse_2024`) has no supercharger under the hood and is 134 kg lighter; its strength is lowered by the same share, because the wall test was fitted that way. The bumper's lower corners are screwed to the shields in the wheel arches (`shields` in `plans.js`, both Dark Horses): on the SC one of them folded up past the lamps from 52 mph on. The crash lab still has the body of 6.9.

**Own choices**, so that a car that goes on driving still looks like one: speed into something counts as v' = 35 mph tanh(v / 35 mph); each side takes in all no more energy than 40 mph bring, so that the fifth hit adds little; wheels stand aside by at most 14 cm, 7 degrees of toe and 8 of lean, and sheet metal stays out of the way of a front wheel turned by 36 degrees; along a post the car slips past instead of hooking into it.

- **Wheels** (`TOUGH`, `TORN` in `body.js`): a wheel that was struck itself bends by the speed straight into the thing, from nothing at 5 mph to broken arms at 26 mph, the crash test of a pickup against concrete. The Raptor's take a quarter more speed (`tough` in `crash/plans.js`, own choice). Several hits add up as energy.

### Damage that you drive with

Adam, Dec 30: "Also implement vehicle damage in terms of having the car drive poorly or being disabled completely." After each hit the soft body tells (`hurt()` in `body.js`) how each wheel stands, how far radiator and engine were pushed back and how much speed the hit took. `physics/hurt.js` makes of it what the driving model needs. It works in all driving models, for the player only, and never with `as48`.

| What | From when | What it does | Where from |
|---|---|---|---|
| Bent wheel | half a degree of toe | that wheel points elsewhere, so the car pulls to one side and scrubs; at most 7 degrees | the wheel's angle goes into the tire's own forces, nothing is added |
| Flat tire | struck at 15 mph or more | drags with 0.15 of its load, keeps 0.55 of its grip | one flat front tire slows a car by 0.03 to 0.08 g, measured [k]; here 0.05 more than whole. It "creates a slight pull" and holds less sideways [l]; how much less is **own choice** |
| Leaking radiator | pushed back 5 cm, open at 15 cm | empty after 30 s at the earliest; then the block heats up by the engine's power over 180 kJ a degree | 200 kg of aluminum; the rest **own choice** |
| Too hot | 125 degrees C | half of the power, then at 150 the engine stops | Ford's fail-safe cooling: every other cylinder pumps only air, "limited power", and then it "will completely shut down" [m]. The temperatures are **own choice** |
| Fuel cut off | a hit that takes 15 mph | no engine for 3 s | Ford's fuel pump shut-off in a "moderate to severe" crash [n]. A real driver turns the ignition off, waits and starts again; **own choice** that it goes by itself |
| **Disabled** | a hit that takes 35 mph, NHTSA's own test; the radiator reaches the engine; the engine is pushed back 12 cm; the arms of a wheel are done (26 mph) | the engine stays off, the car rolls out, steers and brakes | crash tests, [7] to [9] and [h]. That it ends the drive is what a tow truck would say |

The setting "Crash damage" (Settings, Driving; `damage` in the save) has three choices: full, cosmetic only (dents, glass and askew wheels, but the car drives as if whole) and off. It counts as soon as the player drives on from the menu. RECOVER repairs all of it, and so does a new run. One line says what is wrong, steam comes out of the grille, the engine falls silent and the rev counter to zero. [k] [Deceleration Rates of Vehicles with Disabled Tires](https://www.jsheld.com/uploads/Deceleration-Rates-of-Vehicles-with-Disabled-Tires.pdf), [l] [SAE 2013-01-0748](https://saemobilus.sae.org/content/2013-01-0748), [m] [Mustang 2015, owner's manual](https://www.manualowl.com/am/Ford/2015-Mustang/Manual/8177?page=220), [n] [Mustang 2014, owner's manual](https://www.manualsdir.com/manuals/602030/ford-2014-mustang-v3.html?page=214).

**Not done:** a flat tire looks like a full one, a broken wheel stands only 7 degrees askew, side hits on door and battery stop no engine, a leak of oil or brake fluid is not there. Opponents and the lead car stay whole. No dents in the picture from the driver's seat. Things on a roof rack do not get crushed by themselves, they go where the roof goes; a tent unfolded after a hit is whole. The drone replay shows the car as it is at the end. The AE86s and all other cars have no panels cut yet. **Not measured on a phone.**

### Ground, rock and hard landings

Adam, Dec 30: "The raptor doesn't seem to take damage in the off road park" and "Big hits that bottom out the suspension need to cause damage too". Three causes: damage was off with any accessory fitted, only things beside the track counted and not the ground, and a landing counted for nothing.

- **Ground and rock.** `crawler.js` tells the hardest first touch of bumpers, sides and roof (`s.blow`), `rollover.js` the corner that comes down in a rollover anywhere else. It is a hit like any other, against a half-space (`face()` in `crash/obstacles.js`) that stands at the outermost point of the skin. As with everything else, below 5 mph nothing bends.
- **Landings** (`pressed()` and `LANDS` in `physics/hurt.js`). Adam, Dec 30, on the first limits: "the suspension is a little fragile, the raptor especially has good bump stops and dual valve suspension and a reinforced frame so it can take more of a beating", and usual dune jumps should not do it. Steel that gives goes on holding with the same force F, so what counts is the speed a wheel still brings then: `∫ (N - F) / m dt` while the suspension is on its stops. A short spike on a log brings little of it, a long flat landing much. F is 13 times the standing load for the Raptor R, 9 for other trucks, 8 for cars; rim and arms are done at 10 m/s of it with a truck whose bottom takes the rest (`crawler.js`), at 5 m/s elsewhere (`jumps.js` has no bottom). Above about 4 m the tires' load goes no higher, so the speed with which the car still comes down at the end of the travel counts too, from nothing at 5 m/s to done at 10. The worse of the two counts, from half way on the tire is flat, below 0.05 is nothing. A second landing adds to the first, as energy. The bottom hitting the ground at 15 mph cuts the fuel, as any hit does.
- What that means, dropped flat. Raptor R: up to 3 m (10 ft) nothing, 4 m a little bent, 5 m bent, 6 m flat, 7.6 m (25 ft) done. Mustang and Ford GT: 1 m nothing, 2 m bent, 3 m flat, 6 m done. Following Silver Sands and the Jump Line at 45 to 70 mph: nothing. 40 runs of 5 s at 50 to 80 mph and full gas in random directions over the dunes: 2 ended the suspension (16 before), 3 cost a tire. Wagon Road, Cedar Creek and Snowline at 30 mph: at most a wheel a little bent.
- **Where from.** Designers count on [2 to 3 times the standing load](https://heltaher.com/autobook/chapters/chapter_9.html) for bumps, "higher for off-road vehicles"; steel gives well after that. A Raptor that flew [about 7 ft up at 70 mph "seemed ok"](https://www.fordraptorforum.com/threads/how-high-can-a-raptor-jump.91670/), one that flew about 25 ft up [lost its suspension](https://www.fordmuscle.com/videos/crashes/video-how-to-destroy-the-suspension-of-a-svt-raptor) (the writer's estimate). Its shocks have [twice the damping of the ones before](https://www.thedrive.com/news/40483/heres-why-the-2021-ford-f-150-raptors-next-gen-fox-shocks-are-such-a-big-deal), those of 2012 [seven times](https://ophelia.sdsu.edu:8443/ford/03-03-2012/news-center/press-releases-detail/pr-internal-triple-bypass-shocks-30844.html) that of a standard shock. A 2021 Raptor [jumped more than 50 ft at 60 mph](https://www.carscoops.com/2022/04/jumping-a-ford-f-150-raptor-is-literally-back-breaking-work/) and drove on (its driver broke a vertebra); first Raptors [bent rear frames, one both front spindles](https://fordraptorforum.com/threads/houston-we-have-a-problem-the-bent-frame-thread.3103/page-13), after repeated jumps at about 60 mph. The limits lie between these and are **own choice**: no measured figure was found. Shocks that get up to four times as firm over the last half of the travel were tried: they hardly lower the highest load on a wheel, so what the steel takes counts, not the shock.
- **Accessories** hang on the frame below them (`bolt()` in `body.js`) and go where it goes; what comes off the body for them comes off the bent body too (`comesOff()` in `render/accessories/index.js`). They do not make the truck stiffer.

After a change: `node --test app/test/damage.test.js`; to see it: `node tools/smash-shots.mjs <folder> --damage spa:fence:60`.

## Sound

Adam, Dec 30, 2026: "let's make sure the sound sounds realistic". Until then it was noise that followed the car's deceleration, little ringing notes for glass, and nothing after 0.2 s. Now `app/src/crash/sound/` works it out from the finished crash. No recordings are played.

1. `score.js` reads from the film what makes a noise, when, and with how many joules: every fold of metal (a pair of points closer or further apart than ever before), everything that rubs on wall, cart, pole, rail or road, each window, lamp and clip that breaks, each cube of glass and each loose part where the film lets it land, belt, airbags, the dummy against the cabin, tires that slide.
2. `voices.js` makes the sound of one buckle, tick or bang: noise in half octaves, each with its own loudness and fading. `hall.js` is the test hall.
3. `mix.js` puts them together, heard from a camera 16 ft (5 m) beside the car or from the seat (`where`), at any speed of the film (`rate`).
4. On the page `src/worker.js` makes the score, `src/sound-worker.js` the sound, a few seconds at a time, `src/sound.js` plays it. The picture follows the sound's clock, so they stay together on a slow phone.

What the formulas are and where they come from:

- **Energy.** The film's bending energy is shared among the folds: longer and stiffer places take more. A panel saves it up until it snaps; how much it takes each time follows a power law N(E) ~ E^-1.25, since crumpled sheets of any material crackle with an exponent of 1 to 1.3 ([Cirio and others, 2016](https://www.cs.columbia.edu/cg/crumpling)). A ten-thousandth of the energy becomes sound; steel on steel gives the air at most about 1.5 ten-thousandths ([Westcott and Jeyapalan](https://www.ioa.org.uk/system/files/publications/ME%20WESTCOTT%20RK%20JEYAPALAN%20IMPACT%20NOISE%20IN%20MACHINERY%20ITS%20PREDICTION%20PART%20I%20ACCELERATION%20NOISE.pdf)).
- **Loudness.** p = √(2 ρc E / (4π r²)) for a sound of one second. The whole car, as it is stopped, pushes the air it stands in: p = 1.5 ρ V a' / (4π r c), a' being the change of its deceleration ([Richards](https://www.ioa.org.uk/system/files/publications/EJ%20RICHARDS%20ENERGY%20INPUT%20VIBRATIONAL%20LEVEL%20AND%20MACHINERY%20NOISE%20SOME%20SIMPLE%20RELATIONSHIPS.pdf): impact noise follows the change of the force).
- **Sheet metal** has so many tones close together that a blow is noise, not a note. Each tone fades in 2.2 / (f × loss) s, 0.035 for painted steel with seams. Below f = c² / (1.8 × speed × thickness), 12,000 Hz for 1 mm, a plate gives its motion to the air badly.
- **Glass.** A tempered window is gone within 35 ms ([US patent 5,552,770](https://patents.google.com/patent/US5552770) on alarms that listen for it). Its cubes would ring at about 70 kHz (own calculation from their size), so they only tick.
- **Airbags.** 153 dB on average during the burst and 165 dB at its peak in a cabin ([US DOT, AD0773809](https://apps.dtic.mil/sti/pdfs/AD0773809.pdf)); the cushion sounds between 500 and 3,500 Hz, its gas up to 10,000 Hz, and the crash around it reaches about 145 dB ([Hickling and others](https://pmc.ncbi.nlm.nih.gov/articles/PMC3217582/)). Ours: 25 J for the front bag, 15 J for a curtain, which is about 151 dB in our cabin.
- **Hall.** It fades by 60 dB in 3.5, 3.8, 3.3 and 2.5 s at 500, 1,000, 2,000 and 4,000 Hz, as in a production hall ([DGUV](https://publikationen.dguv.de/widgets/pdf/download/article/2877)). Between 125 and 4,000 Hz the IIHS's own hall takes 3.4 to 5 s, measured from the end of a crash film.

Beside films of real tests, measured from their sound track, dB beside the loudest octave in the first 0.15 s:

| Hz | 63 | 125 | 250 | 500 | 1,000 | 2,000 | 4,000 | 8,000 |
|---|---|---|---|---|---|---|---|---|
| [IIHS, two cars at a red light](https://www.youtube.com/watch?v=S3-esjKXh5g) | -2 | 0 | 0 | -1 | -2 | -5 | -6 | -14 |
| [IIHS, Tesla Model Y, small overlap](https://www.youtube.com/watch?v=5G1dF392iys) | -9 | -7 | -6 | 0 | -1 | -3 | -4 | -10 |
| [IIHS, Tesla Cybertruck, offset](https://www.youtube.com/watch?v=3Or1b9ZZ0E4) | -9 | -4 | 0 | 0 | 0 | -2 | -4 | -10 |
| [IIHS, Kia Seltos, offset](https://www.youtube.com/watch?v=eyUawnNDKFg) | -8 | -5 | 0 | -2 | -2 | -2 | -6 | -11 |
| [IIHS, from the side](https://www.youtube.com/watch?v=crHanEl-MkQ) | -24 | -15 | 0 | -2 | -10 | -7 | -8 | -13 |
| Ours, AE86, wall | -4 | -1 | -6 | 0 | -3 | -6 | -9 | -14 |
| Ours, Mustang, small overlap | -3 | 0 | -5 | -1 | -2 | -5 | -7 | -12 |
| Ours, Ford GT, offset | -7 | -3 | -6 | 0 | -1 | -3 | -6 | -10 |
| Ours, Raptor R, offset | -2 | -4 | -6 | 0 | -1 | -4 | -6 | -10 |

How it fades, dB below the loudest moment:

| After | 0.2 s | 0.4 s | 0.7 s | 1 s | 1.35 s |
|---|---|---|---|---|---|
| Cybertruck, Seltos, side test | -6 to -13 | -12 to -19 | -17 to -21 | -21 to -27 | -23 to -24 |
| Ours, front tests | -7 to -10 | -9 to -11 | -8 to -17 | -15 to -22 | -22 to -29 |
| Before Dec 30, 2026, AE86, wall | -19 | silence | -21, glass | -26, glass | -33, glass |

Own choices, none of them measured: how energy is shared between the places of the car, the largest snap (a tenth of what its panel takes), energies of breaking windows and lamps, how much of a plate's deep tones are heard (fitted to the table above), how much of each tone the hall gives back (`gives()` in `hall.js`: 0.15 of the deep ones, 0.4 from 735 Hz up, fitted to the films), the cabin (0.07 to 0.12 s of echo, metal dulled by half above 700 Hz until a window is gone), a camera that turns itself down when it gets loud and is overloaded by the airbag, and slow motion: every sound comes later by the film's rate but is only deeper by rate^0.45, because a recording slowed to a thirtieth is a rumble below hearing. Loudness is not the real one: a crash of 145 dB hurts.

**The recognizer.** Octaves and fading can be right and the sound still wrong: the first version fitted both tables, yet [YAMNet](https://github.com/tensorflow/models/tree/master/research/audioset/yamnet), a network of Google's that knows 521 kinds of sound from the clips of AudioSet, heard music in it. In the crash of seven moments of the films above it hears explosion, fireworks, gunshot, artillery, burst, thump, whoosh and arrow. Added up, those and "smash" and "breaking", 1 s from 0.1 s before the hit:

| | Like the films | Music |
|---|---|---|
| Real films, seven crashes | 0.5 to 2.0 | 0.01 to 0.03 |
| First version, all 32 of our crashes | 0.26 on average | 0.11 on average, up to 0.5 |
| Now, all 32 | 0.2 to 2.0, 0.81 on average | 0.02 on average, up to 0.08 |

The cause was not in either table: metal had three noises for each strength, and the same noise thousands of times within 0.1 s adds up to a note. Now each blow is up to half an octave higher or lower (`VARY` in `mix.js`), as every fold is a plate of another size. The films also showed that the deep tones fade sooner (15 dB in 0.5 s at 125 to 340 Hz, 9 dB at 620 to 1,460 Hz). "Smash, crash" itself it hears neither in the films nor in ours. Weakest are the Raptor R at the K-rail, the Ford GT from behind and the AE86 from the side. It is no ear, but it does not know what we wanted.

Not done: creaking and dripping after the crash, the engine (test cars are towed with it off), sound from where the camera stands. By ear: Adam, Dec 30, 2026: "Crash lab sound is good now". After a change: `node --test app/test/crash-sound.test.js` (15 s).

## How other games do it

- [BeamNG](https://documentation.beamng.com/modding/vehicle/intro_jbeam/): the same idea, points and beams with spring, damping, deform and strength, for the whole drive.
- [CarX Drift Racing 3](https://www.drifted.com/testing-the-limits-of-carx-drift-racing-3-damage-physics/): panels dent and come off one by one, wheels stay on, mostly for the look.
- Ours is between the two: true points and beams, but only while a crash lasts. In the lab it is worked out ahead, in the game beside it.

## Not done

- Not measured on a phone. On phones the shards are fewer and larger.
- Parts under the skin touch each other only where gap beams say so (engine and firewall).
- The wheels' rims do not bend, tires do not burst (in the game a struck tire goes flat, but looks full).
