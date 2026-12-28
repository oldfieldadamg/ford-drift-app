# Springs, anti-roll bars, tyre load and differentials

Steps 1 to 3 are for time attack, races and the Drag Strip on asphalt, step 4 for Drift and dirt. Asked for by Adam on Dec 26, 2026: suspension, differential and tyre pressure tuning, "universal and physics/performance grounded". He picked all four steps of the plan on Dec 27: 1. correct tyres, differential and wheel loads 2. sliders, 3. dampers and camber 4. Drift and dirt. Code: `app/src/physics/chassis.js`, used by `road.js`, `tyres-sim.js` and `jumps.js`; tests: `app/test/chassis.test.js`, `app/test/tuning-places.test.js`.

## What was wrong

- **Tyres gripped in step with their load.** Then it does not matter how the load is shared out, and roll bars, springs and weight have almost nothing to work with.
- **The differential was nearly welded**, though it was set to move 20% of the drive. Its force acted on the bare wheel, while the tyre's force acts on a wheel that the road holds back; so its strength depended on how finely time is cut: wheels up to 0.6 m/s apart with 480 steps a second, 14 with 2,880. The coupling between front and back had the same mistake.
- **All cars leaned alike**: 56% of it on the front wheels, at once.

## What it does now

| Part | How | Source |
|---|---|---|
| Tyre load | grip for each newton falls with the load to the power 0.2: 13% less at twice the load | Milliken's figure 2.9: 1.10 at 900 lb, 0.97 at 1,800, which is the power -0.18 ([Wikipedia](https://en.wikipedia.org/wiki/Tire_load_sensitivity), which also gives 0.1 to 0.3). F1 tyres 1.80 at 2 kN and 1.45 at 6 kN: noted while reading, the page was not found again |
| Springs | each car's bounce rate in front and behind, as real stiffness. They stay the same when the player moves weight about | ranges: 0.5 to 1.5 Hz for passenger cars, 1.5 to 2 for racing sedans, 3 to 5 and more with much downforce ([OptimumG](https://lfs.net/attachment/32094)) |
| Anti-roll bars | what is missing for the car's lean: 1 to 1.8 degrees for each g for racing sedans, 0.2 to 0.7 with much downforce | OptimumG |
| Front share of the lean | share of the weight in front + 5% | OptimumG: "use 5% higher ... than the static front weight distribution" |
| Differential | moves up to its share of the drive to the slower wheel, and a little always (preload). Share from the bias ratio r of the makers: (r - 1) / (r + 1) | [Torsen](https://torsen.com): 2 to 2.5 to 1, 33 to 43% |

Which car has which: Dark Horse SC Torsen ([Ford's specifications](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/2026-ford-mustang-dark-horse-sc/26MY%20Mustang%20DarkHorseSC%20TechSpecs.pdf)), Mach 1 Torsen (owners, for the American manual car), Ford GT limited slip (Ford, kind not said), Corvette Z51 electronic (owners), GT3 RS adjustable from the steering wheel ([Porsche](https://newsroom.porsche.com/en/2022/products/porsche-911-gt3-rs-world-premiere-29177.html)), Raptor R rear locker, open on the road (Ford), AE86 factory limited slip, which was an option in Japan ([AE86 Driving Club](https://www.ae86drivingclub.com.au/forums/showthread.php/209-S-and-T-series-diff-info)). Nothing found on the GTD's; taken as electronic. Bronco: lockers, open on the road.

**Every car as it comes keeps its published figures.** `factory()` works out what lean, stops and launch cost its tyres and takes that out again, so only what differs from the car as it comes counts. `chassis.fit` says how much a tuned car corners against the usual one; the racing line and the steering follow it.

## Results

A simulated driver on the handling course and Suzuka, all 11 cars: within 0.5% of the times before, but for the Bronco on the handling course (1.7% quicker). Stops within 1%, launches within 0.03 s. More weight in front now makes every car run wider and more behind makes the tail looser; in the Mustang it was the other way round. The Mustang Dark Horse SC leans 1.8 degrees for each g.

With all aids off, full gas in a corner still turns the strong Mustangs round, a little later. The Raptor R is no longer pulled wide by the gas, because its front differential is open.

## Step 2: the sliders (Dec 27)

TUNING and the live tray have them on asphalt outside Drift. Power: differential (type, lock on the gas, lock off the gas, preload). Tyres: pressure in front and behind. Springs: springs and roll bars for each axle. Each starts at what the car comes with, and a tune only stores what differs from that (`SETUP_KEYS`, numbers only, because saves take nothing else). The type of differential is not stored: picking one sets its three numbers, and `diffOf()` finds the name again. "Suspension softness" is now only offered in Drift and on dirt. Tunes that have it keep driving as they did: springs and bars that are not set are worked out from it (`softer()`).

Ride height and softness no longer add or take grip on asphalt outside Drift (`onRoad()` in `cars.js`); that was a made-up percentage. Springs work through the load on each wheel instead.

**Tyre pressure** (`AIR`, `pressFor()`):

| Part | How | Source |
|---|---|---|
| Grip in bends | a parabola around the best pressure, 0.28 times the share off it, squared; at the car's standing load the best is 30% under the pressure on the door | PPY3 and PPY4 of a published Magic Formula tyre, 205/60R15 ([ExternData](https://github.com/modelica-3rdparty/ExternData), sample.tir), measured from 170 to 230 kPa |
| Best pressure and load | rises with load to the power 0.8, so in a hard bend it lies near the door's | [Kasprzak, SAE 2006-01-3607](https://saemobilus.sae.org/content/2006-01-3607): 8 psi more for 150 lb more load, 16 for 350. Noted while reading; the free abstract does not show it |
| Braking and launch | nearly flat | PPX3 and PPX4 of the same tyre; [NHTSA](https://www.nhtsa.gov/sites/nhtsa.gov/files/fmvss/TPMS-2005-FMVSS-No138.pdf), page III-6: stops from 60 mph within 3% from 15 to 35 psi |
| Rolling resistance | pressure to the power -0.4 | QSY8 of the same tyre |
| How soon the tyre answers | 0.8 of the change in pressure, up to 30% either way | read off a figure for a 185/65R15 by d'Ambrosio and others, Politecnico di Torino, 2021 |

A check against a third source: Tire Rack found the best hot pressures between 30 and 40 psi, mostly 34 to 36, with very small differences in the middle.

Pressures on the door: Dark Horse 33 and Ford GT 30 (tirepressure.com), Mach 1 33 and Corvette 30 (owners), RB22 28 in front and 26 behind (Pirelli's minimum for Silverstone 2026), Raptor R 38 and Bronco 39 as in `tyre-pressure.js`. **Estimates:** GTD 33, GT3 RS and cartoon car 33 and 38, AE86 26, own cars 33, own trucks 38.

**The strip under the sliders** (`physics/test-drive.js`, `ui/test-drive.js`): the same driving model does a silent test on flat, dry asphalt after each change, in four parts so that a phone's finger never waits. Corner: the pull in a steady bend at 60 mph. Balance: how much more grip the back has than the front. Exit: speed after two seconds of full gas out of a bend at 45 mph. Lift-off: how much quicker the car turns for a moment off the gas. Stop: from 60 mph. The arrows compare with the drive mode in use. It takes 25 to 170 ms in all on a cloud computer; not measured on a phone.

What it says about the Mustang in Sport / Track: 1.32 g, nose 13%, 58.6 mph, +17%, 87 ft. A front bar from nothing to double moves that evenly: from 1.41 to 1.28 g, nose 8 to 16%, exit 47 to 61 mph, because the inner rear wheel stays on the ground when the front carries the lean. 45 psi all round: 1.24 g and 90 ft. An AE86 with a rear bar far too stiff spins.

Our own choices here: how far the sliders go (pressure 65 to 140% of the door's, springs half to double, bars from none to double the larger one, preload to 200 lb-ft); one tyre's coefficients for all cars; no heat and no wear, so pressure is always the warm one; softer springs do not make the car ride lower.

## Step 3: camber and shocks (Dec 27)

New sliders on asphalt outside Drift: camber (Tyres) and shocks (Springs), for each axle. In the Springs group the strip shows Turn-in instead of Stop, because springs and shocks hardly change a stop.

**Camber** (`CAMBER`, `leaning()`):

| Part | How | Source |
|---|---|---|
| Lean of the tyre in a bend | camber set, minus 0.65 of the body's lean on the outer wheel | our own choice; suspension arms take back part of the lean |
| Grip in bends | 0.55% for each degree into the bend at the standing load, 1.2% at half as much again, 1.7% at 1.8 times. Leaning out costs as much | PVY3, PVY4, PDY1 and PDY2 of a 245/40R18 in [Project Chrono](https://github.com/projectchrono/chrono) (`Sedan_Pac02Tire.tir`). The 205/60R15 of step 2 gives about two thirds of it |
| Where it ends | best at 4 degrees seen from the road, then it falls | our own choice. The published formula has no end; GT3 cars run about -3 in front and -2 behind ([Lexus](https://www.toyota.com/racing/lexus-gt3/news/setting-up-the-lexus-rc-f-gt3)) |
| Braking and launch | next to nothing: 0.25% at 3 degrees, from the uneven load across the tread | worked out with the load rule of step 1; the published tyres have 0 to 0.00002 there (PDX3) |
| Stiff rear axles | AE86, Raptor R, Bronco and own trucks have no rear camber, and body lean does not tip those wheels | how these axles are built |

Camber as it comes: Dark Horse -1.2 and -1.1 (an owner quoting Ford: -1.21 and -1.14 for the street, -2.25 and -1.5 for the track), Mach 1 -1 in front (Ford's supplement, quoted by owners), GT3 RS -1.5 (a printout of the one before, on a forum), RB22 -2.7 and -1.5 (Pirelli's limits for Silverstone 2026: -2.75 and -1.5). **Estimates:** Mach 1 behind, GTD, Ford GT, Corvette, AE86, cartoon car, trucks and own cars (street cars have 0.5 to 1 in front and 1 to 2 behind).

**Shocks**: 35% of what stops all swinging on the car's own springs, as in step 1, now for each axle. They stay the same when the springs change, so stiffer springs need firmer ones. They work

- when the body leans: the axle with the firmer shock takes the load sooner. Firmer in front than behind is calmer at turn-in, the other way round livelier (swing of the nose with 10/70% and 70/10%: GT3 RS 45 and 39%, C8 49 and 44, AE86 52 and 50, GTD 35 and 34, Mustang 34 and 33). Firmer at both ends swings less in most cars;
- when the nose dips or lifts (`squat.js`): springs and shocks of both axles, each with the square of its distance. The wheels now also feel what the shocks pass on, which they did not before;
- over crests and dips: on every asphalt road with hills the wheels now carry what the suspension of `jumps.js` says, and not only on the measured track. This changes what the weight presses, not the downforce. The racing line, its colours and the opponents know the crests and dips of those roads too (`lineGround()`, over 22 m each way, our own choice, because heights from maps are rougher than a road).

**Results.** Simulated laps of stock cars against step 2: handling course and Suzuka within 0.2%, mountain roads (Haruna, Irohazaka up and down; Mustang, GT3 RS, RB22) within 1.1%. The Mustang on the handling course: 53.05 s; camber -3 all round 52.83, none 53.26; shocks at 90% 53.00, at 10% 53.19. On Haruna springs twice as stiff or 30% softer change its 4:23.6 by under 0.2 s.

Not in the model: tyre heat and wear, which are the real price of much camber; caster, toe, bump and rebound apart; roughness of the asphalt (worked out: on a good road it changes grip by less than 0.1%).

## Step 4: Drift and dirt (Dec 27)

Drift and dirt use the four tyres of `tyres-sim.js`. Until now its two rear wheels, and its two front ones, shared one speed: a welded differential at both ends, for every car. Now each wheel has its own.

| Part | How | Source |
|---|---|---|
| Viscous differential (Silvia K's) | `viscous`: a small share of the drive (6%) and a steady 90 Nm | a real one passes on what the difference in speed shears off in its oil; one figure for a wheel that begins to spin is our own estimate |
| Differential in Drift | welded until the player changes it | how drift cars are built, and how 5.9 drove |
| Trucks and SUVs on dirt | rear locked until the player opens it | Ford's modes for mud and ruts, sand and rock crawling lock it by themselves, Baja leaves it open ([CJ Pony Parts](https://www.cjponyparts.com/resources/bronco-goat-modes-explained)) |
| Cars on dirt | the one they have on the road | |
| In front | open. Welded in Drift with all-wheel drive, and locked on dirt in the Bronco, which has a front locker too | our own choice: with an open one the inner front wheel spins at 75 mph and full gas no longer turns the truck round |
| All-wheel drive | the coupling in the middle moves up to a fifth of the drive to the axle that turns slower, as on asphalt (`CENTRE`) | our own choice |
| Loads in Drift on asphalt | springs, bars and shocks of `chassis.js`, as in time attack. v4.8 moved only half of what a real corner moves from the inner to the outer wheels | geometry of the car |
| Tyres in Drift | load, pressure and camber as on asphalt; a car as it comes loses nothing by them at the pull it reaches (`costAt()`) | steps 1 to 3 |
| Springs, bars and shocks on dirt | go into the four wheels of `jumps.js`, as so many times what the car comes with (`chassis.over`) | |

With real loads the Drift tyres need less made-up help: `V60` has 1.22 times the grip in front (1.35 before) and keeps 98% of a tyre's grip while it slides (90 before; measured road tyres keep 90 to 100). Both picked so that slides stay as they were: 1 degree deeper and 1.3 mph slower in the mean of four cars. Dirt laps are within 0.3% of before. All eight rear-drive cars drift Dearborn Depot without a spin.

The automatic gearbox no longer goes back into a gear that would only spin the tyres at its limiter again (`held` in `clutch.js`).

What the sliders do to a Mustang's slide in the silent test (43.9 degrees, 33 mph after 4 s): front bar off 46.5 degrees and 30 mph, rear bar off 42.9 and 35, front springs doubled 42.0 and 36, 6% lock instead of welded: slides 0.09 s later, 42.8 degrees and 37 mph.

Found by the simulated drivers on the way: a car on its roof between a wall and the end of the map got faster in every step, up to thousands of mph (`mapEdge()` now also holds in `rollover.js`).

On dirt there are no sliders for pressure and camber: no published figures for loose ground were found. "Suspension softness" is gone wherever these sliders are; it stays for v4.8's older tyre models. Low range (`crawler.js`) has springs and lockers of its own and does not follow the sliders.

## Our own choices in step 1, not measured

- Bounce rates and lean of each car (`SETUP`): no published figures were found, so they lie in the ranges above. Trucks 5 to 5.5 degrees, the AE86 3.3.
- Shares and preload in `DIFFS`, but for the Torsen's.
- The game gives 25% more grip in bends than the tests (`GRIP`, Adam's choice for 5.3). Cars lean as at the pull of their test (`asTested`): otherwise the Mustang would corner with its inner front wheel almost in the air, where no bar, spring or weight changes anything on that axle.
- Downforce does not count as load that costs grip, because the figures it comes from do not say.
- Front-wheel drive carries 10% less of the lean in front, or its inner wheel would spin.
- Rear tyres still hold up to 20% more (`ROAD.rear`), which mutes tuning at the back.
- Opponents use the simple limit without any of this, but for camber, crests and slopes of the road.

## Equations

N: load on a tyre, N0: on that wheel of the standing car as it comes, x = N / N0.

| What | Equation | Where | Source |
|---|---|---|---|
| Grip and load | mu = mu0 (N / N0)^-0.2 | `gripFor()` | Milliken, above |
| Slip along and across | s = sqrt((kappa / 0.10)^2 + (tan alpha / 0.12)^2), force mu N s (2 - s) up to s = 1; beyond it falls to 80% (98% in Drift) | `curve()` in `road.js`, `tyres-sim.js` | friction ellipse ([Wikipedia](https://en.wikipedia.org/wiki/Circle_of_forces)); the curve is our own, simpler than the Magic Formula |
| Pressure, bends | 1 - 0.2811 (p - 0.704 x^0.8)^2, p: pressure against the door's | `aside()` | form: Besselink, Schmeitz and Pacejka, [Vehicle System Dynamics 48, 2010](https://scispace.com/pdf/an-improved-magic-formula-swift-tyre-model-that-can-handle-3t2es08140.pdf), eq. 56, as written out by [MathWorks](https://www.mathworks.com/help/vdynblks/ref/combinedslipwheelsti.html); numbers above |
| Pressure, along | 1 - 0.09603 (p - 1) + 0.06518 (p - 1)^2 | `AIR.along` | the same, eq. 37 |
| Rolling resistance | p^-0.4 | `AIR.rolls` | the same, eq. 15 and 16: -0.4 for a passenger car |
| Camber | 1 + (0.329 + 0.696 (x - 1)) / (1.049 - 0.180 (x - 1)) g (1 - g / (2 x 4 degrees)), g: lean into the bend | `leaning()` | Project Chrono, above; the last bracket is our own |
| Springs | k = m (2 pi f)^2 t^2 / 4 for each axle | `factory()` | mechanics; f from OptimumG |
| Lean | I p'' = 0.8 m ay h + 0.8 m g h p - (kF + kR) p - (dF + dR) p' | `leanStep()` | mechanics |
| Load across | (k p + d p' + 0.2 m ay h w) / t for each axle, w: its share of the weight | `leanStep()` | mechanics |
| Load along | m ax h / L, through springs and shocks | `squat.js` | mechanics |
| Shocks | d = zeta 2 sqrt(K I) | `chassisOf()` | mechanics; zeta from OptimumG |
| Differential | at most preload + S times the drive, S = (r - 1) / (r + 1) | wheels in `road.js`, `tyres-sim.js` | what a bias ratio r means; Torsen |
| Wheel speed | m v' = drive +- lock - Fx - brake, the tyre taken at the end of the step | the same | mechanics |

Of the open [Vehicle Dynamics Compendium](https://research.chalmers.se/publication/513850/file/513850_Fulltext.pdf) (Jacobson, Chalmers 2019; combined slip 2.2.5, load transfer 4.3.9) only the contents were read.
