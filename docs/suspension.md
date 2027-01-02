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

GARAGE, Tuning and the live tray have them on asphalt outside Drift. Drivetrain: differential (since Jan 1 a type and two sliders, see below). Suspension: pressure in front and behind, springs and roll bars for each axle. Each starts at what the car comes with, and a tune only stores what differs from that (`SETUP_KEYS`, numbers only, because saves take nothing else). The type of differential is not stored: picking one sets its three numbers, and `typeOf()` in `diff-type.js` finds it again. "Suspension softness" is now only offered in Drift and on dirt. Tunes that have it keep driving as they did: springs and bars that are not set are worked out from it (`softer()`).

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

Pressures: the cold ones on each car's door, see "Factory figures" below. **Estimates:** own cars 33, own trucks 38.

**The strip under the sliders** (`physics/test-drive.js`, `ui/test-drive.js`): the same driving model does a silent test on flat, dry asphalt after each change, in four parts so that a phone's finger never waits. Corner: the pull in a steady bend at 60 mph. Balance: how much more grip the back has than the front. Exit: speed after two seconds of full gas out of a bend at 45 mph. Lift-off: how much quicker the car turns for a moment off the gas. Stop: from 60 mph. The arrows compare with the drive mode in use. It takes 25 to 170 ms in all on a cloud computer; not measured on a phone.

What it says about the Mustang as it comes: 1.02 g, nose 5%, 56.5 mph, +21%, 99 ft. A front bar from nothing to its stiffest moves that evenly: from 1.11 to 0.99 g, nose -3 to 8%, exit 38 to 62 mph, because the inner rear wheel stays on the ground when the front carries the lean. 45 psi all round: 0.97 g and 102 ft. An AE86 with a rear bar far too stiff spins.

**STOCK.** Every slider of tires and suspension has a button that goes to the car as it left the factory, without parts and whatever the drive mode brings (Adam, Jan 1: "when purchasing any suspension - there needs to be a button on each slider for stock settings"): `toStock()` and `SUSPENSION` in `tuning.js`, `soldWith()` in `chassis.js`. `within()` in `parts.js` and `setupDefs()` widen what a part allows so far that the stock value is always there. The other sliders (power, brakes) keep the arrow back to the drive mode.

**Differential: a type and two sliders** (`physics/diff-type.js`; Adam, Jan 1, picked "Type and two sliders" in place of three sliders). With the part or in Free build: 1-way, 1.5-way, 2-way or Locked, lock on the gas 20 to 90%, preload 0 to 150 Nm.

| Part | How | Source |
|---|---|---|
| Most difference in torque | preload + S x the drive, S = (r - 1) / (r + 1), r the bias ratio | `road.js`, `tyres-sim.js` |
| Ramps | S goes with n x friction x cot(ramp angle): 88% at 30 degrees, 51% at 45, 29% at 60 at [Autotech](https://www.autotech.com/pdf/183884) | [Lenzo, Engineering Letters 29:3](https://www.engineeringletters.com/issues_v29/issue_3/EL_29_3_02.pdf) |
| Why percent and not an angle | 45 degrees is 25% at 3J, 42% in Lenzo's example, 51% at Autotech: plates and friction differ | [3J Driveline](https://www.3jdriveline.com/differentials/lsd-tech/) |
| Type | lock off the gas: none, half, or all of the lock on the gas | how they are sold. Exactly half is our own choice: 3J's example is 40 and 25% |
| Preload | 25 to 35 Nm Autotech, 47 to 109 3J, 48 to 90 Xtrac racing | as above, [Xtrac 1152](https://www.manualslib.com/manual/1543907/Xtracer-1152.html?page=15) |
| Starts | Grip: 1.5-way, 50%, 50 Nm. Drift: locked; opened there, 80% and 60 Nm | [MotoIQ](https://motoiq.com/project-370z-improving-grip-by-tuning-a-cusco-rs-lsd/3): 2-way with much preload for drifting, 1.5-way with less for grip. [Formula Drift cars](https://tuners.net/articles/formula-drift-pro-car-anatomy) run spools. The numbers are our choice |

- 90% is the top because 1 is not a strong clutch in the model but a welded differential, a jump.
- A tune keeps the three numbers (`LOCKS`), all of them or none. Up to 7.2 it kept only the sliders that were moved, over the part's 55%, 40% and 75 Nm, in Drift too: `halfSaid()` in `chassis.js` gives such tunes those numbers, so they drive as they did. One that is no type says "As saved" until the differential is touched.
- Without the part Grip has the car's own and Drift a locked one. The 911 GT3 RS and the F1 car keep a slider for each side (`locksApart()` in `parts.js`), as on the real steering wheel.
- Measured on 7.2: with the gas on in a 30 degree slide the Mustang's rear wheels turn together from 30% up, the Silvia's and the AE86's from 20%, so a stronger one changes nothing there. In Grip, lifting off in a 45 mph bend turns the Mustang in by 28% with a 1-way, 24 with a 1.5-way, 21 with a 2-way, 8 locked; the Silvia by 37, 31, 27, 12.
- After a change: `node --test app/test/diff-type.test.js app/test/garage.test.js app/test/parts.test.js app/test/tuning-effects.test.js app/test/tuning-places.test.js`.

**Ride height** is counted from stock, in mm, whatever part is fitted; the save keeps it relative to the part. `rideOf()` in `cars.js` is the one height for physics and picture (until Jan 1 a part that lowers the car did not show). Every car with a part that sets its height goes to -50 or lower (Adam, Jan 1: "Increase lowering range to at least -50mm"), even where the maker of the part stops earlier: our own choice. The end is -75 mm; the lowest car as it comes, the GT40, has 111 mm of air under it.

Our own choices here: how far the sliders go (pressure 6 to 60 psi since Dec 30, springs half to double, bars from none to double the larger one, preload to 150 Nm); one tyre's coefficients for all cars; no heat and no wear, so pressure is always the warm one; softer springs do not make the car ride lower.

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

Camber as it comes: see "Factory figures" below. **Estimates:** GTD, Ford GT, 911 Turbo S and own cars (street cars have 0.5 to 1 in front and 1 to 2 behind).

**Shocks**: 35% of what stops all swinging on the car's own springs, as in step 1, now for each axle. They stay the same when the springs change, so stiffer springs need firmer ones. They work

- when the body leans: the axle with the firmer shock takes the load sooner. Firmer in front than behind is calmer at turn-in, the other way round livelier (swing of the nose with 10/70% and 70/10%: GT3 RS 45 and 39%, C8 49 and 44, AE86 52 and 50, GTD 35 and 34, Mustang 34 and 33). Firmer at both ends swings less in most cars;
- when the nose dips or lifts (`squat.js`): springs and shocks of both axles, each with the square of its distance. The wheels now also feel what the shocks pass on, which they did not before;
- over crests and dips: on every asphalt road with hills the wheels now carry what the suspension of `jumps.js` says, and not only on the measured track. This changes what the weight presses, not the downforce. The racing line, its colours and the opponents know the crests and dips of those roads too (`lineGround()`, over 22 m each way, our own choice, because heights from maps are rougher than a road).

**Results.** Simulated laps of stock cars against step 2: handling course and Suzuka within 0.2%, mountain roads (Haruna, Irohazaka up and down; Mustang, GT3 RS, RB22) within 1.1%. The Mustang on the handling course: 53.05 s; camber -3 all round 52.83, none 53.26; shocks at 90% 53.00, at 10% 53.19. On Haruna springs twice as stiff or 30% softer change its 4:23.6 by under 0.2 s.

Not in the model: tyre heat and wear, which are the real price of much camber; toe, bump and rebound apart; roughness of the asphalt (worked out: on a good road it changes grip by less than 0.1%).

## Caster, more camber, more pressure (Dec 30)

Adam: "Add caster adjustment to suspension, greater camber adjustment and greater tire pressure ranges. Study other games to see what they do".

| | Tire pressure | Camber | Caster | Source |
|---|---|---|---|---|
| Gran Turismo 7 | no setting found | 0 to 6.0 degrees inwards | no setting found | [GTPlanet](https://www.gtplanet.net/forum/threads/camber-and-damping-not-making-much-difference.428904/) |
| Forza Horizon 5 | 15 to 55 psi (from memory, no page confirms it) | 5 degrees either way (memory) | 1 to 7 degrees (memory) | what players set: 30 to 34 psi, camber -1.5 to -1.8, caster 6 to 7 for races ([simracingsetup](https://simracingsetup.com/forza/forza-horizon-5-tuning-ultimate-guide/)); drift -5 in front, caster 7, 28 to 32 psi in front and 25 behind ([drifted.com](https://www.drifted.com/forza-horizon-5-drift-tune/)) |
| Assetto Corsa | each car its own; the grip falls 0.05 to 0.8% for a psi off the best | each car its own; drift about -6.5 in front, 0 to +0.5 behind | in few cars, else fixed | [drift tuning](https://assetto-drift-tuning.pages.dev/), [tyres.ini](https://www.overtake.gg/threads/tyres-once-again.134721/) |
| iRacing | as the real car | as the real car | as the real car, never negative | [IR18 manual](https://s100.iracing.com/wp-content/uploads/2026/01/Dallara-IR18-V3.pdf), [what caster does](https://learnsetup.gitbook.io/learn-car-setup-for-iracing/setup-changes/caster) |
| Real drift cars | 28 to 32 psi, up to 50 behind in a slow AE86 ([MotoIQ](https://motoiq.com/basic-drift-chassis-setup-part-2/6)); a champion's rear tires at 6 ([Tire Technology](https://www.tiretechnologyinternational.com/features/feature-drifting-tire-technology.html)) | -4 to -7 in front, +0.5 to +1 behind ([Suspension Secrets](https://suspensionsecrets.co.uk/drift-car-set-up)) | about 7, at most 9 ([MotoIQ](https://motoiq.com/basic-drift-chassis-setup-part-3/2)); 5 to 12 (Suspension Secrets) | |
| **Ours up to 6.9** | 65 to 140% of the door's | -4 to 1 | none | |
| **Ours now** | **6 to 60 psi** | **-10 to 5** in Free build; with adjustable arms -8 to 1 in front, -5 to 2 behind | **0 to 12** | |

Pressure is open on every car. Caster and the wide camber need "Adjustable arms" from Parts (trucks have none), Free build, or a car that is built to be set (`BUILT` in `parts.js`). The five simple settings keep the old camber range (`easy`).

**What caster does** (`CASTER`, `steered()`, `follows()`):

1. *It leans the wheels when they are steered.* With C0 the camber straight ahead, T the caster, K how far the steering axis tips inwards and S the steering, camber C follows from sin C = (cos C0 - cos C cos T) tan S - cos C sin T tan K + sin C0 (Hunter's [caster paper](https://rennlist.com/forums/attachments/928-forum/1317404d1602722988-home-diy-alignment-master-thread-hunter-caster-white-paper.pdf)). For small angles: outer wheel C0 + K (1 - cos S) - T sin S, inner wheel the other way round. So in a bend caster tips the outer wheel into it. In a slide, with the wheels turned the other way, it takes camber off the leading wheel: with -6 degrees of camber and 7 of caster that wheel stands flat at about three quarters of the lock, just what the drift guides aim for.
2. *It makes the front wheels follow a slide.* Self-aligning torque = (mechanical + pneumatic trail) x cos T x side force ([Wikipedia](https://en.wikipedia.org/wiki/Self_aligning_torque)), mechanical trail = wheel radius x sin T. The counter-steer help in Drift is that torque with a driver's hands on the wheel; its share h becomes h t / (h t + 1 - h), t: the trail against that of the car as it comes. More caster holds a slide at a smaller angle: floored with a third of the steering at 45 mph and 90% help the Mustang holds 38 degrees at caster 0, 32 as it comes (7.1), 30 at 12. The AE86 comes with only 2.75: 32 at 0, 28 as it comes, at 12 it nearly straightens (10). With full steering the difference is 5 degrees at most, because the help beyond 15 degrees ("Counter-steer help in Drift", below) holds the car whatever the caster.

**The wide ends.** The tires were measured within 15% of their usual pressure and at a few degrees of camber. Followed further, the parabolas would leave no grip at all. So beyond half the best pressure, and beyond 8 degrees of lean, the loss goes on in a straight line; leaning out costs as much for each degree as leaning in gives at first, without a turning point. Past about 10 degrees the other edge of the tread is off the ground and the rest carries it all (`edge()`). What it says, front axle of the Mustang in a bend: camber -3 +1.2%, -5 +1.4%, -10 -2.7%, +5 -6.6%; 6 psi -10%, 45 psi -3%, 60 psi -16%. An AE86 at 60 psi, twice its own, loses about 30%.

**Seen on the car.** The wheels lean by their camber and turn about the tipped axis (`render/car.js`), tires bulge and the car sits lower by the pressure set (`render/flex.js`).

**A car as it comes is unchanged**: every formula here is measured against its own camber, caster and pressure, and gives exactly 1 there (`alignment.test.js`).

**Our own choices:** where the losses turn into straight lines; best at 4 degrees, as before; steering axis tipped in by 12 degrees, wheel radius 0.33 m and 2 cm of the tire's own trail for all cars; 6 degrees of caster where nothing is known; price and range of the arms. **Not in the model:** toe; caster lifting one front corner and lowering the other (worked out: under 3% of a wheel's load); heavier steering, which a phone cannot pass on; heat and wear.

**Units** (`physics/units.js`): the set-up reads metric (N/mm, Nm per degree, mm, kg), US units with the setting "Units", in SETTINGS, Game and in GARAGE, Tuning, Tune (Adam, Dec 30: "have it all metric with the option of switching to standard units. Psi default"). Tires stay in psi either way, or in bar with "Tire pressure". Only the text changes: tunes, parts and the driving model keep the units they have. Speed stays in mph and power in hp.

## Ackermann (Dec 30)

Adam: "Let's add adjustable Ackerman to the drift ankle kit package, and find out what the stock settings are they may be hard to find if impossible". `physics/ackermann.js` has the angles and what each car leaves the factory with.

**What it is.** In a bend both front wheels roll round the same point, and the inner one is nearer to it. With true Ackermann it turns so much further that nothing scrubs at walking pace: cot(outer) = cot(inner) + track / wheelbase. The share is (inner - outer) / (inner - true outer), as Veneri and Massaro count it ([The effect of Ackermann steering on the performance of race cars](https://www.research.unipd.it/bitstream/11577/3334433/1/2020%20-%20The%20effect%20of%20Ackermann%20steering%20on%20the%20performance%20of%20race%20cars%20PP%20-%20MM.pdf), 2020). 0%: both turn alike (parallel). Below 0: the outer one turns further. In a slide the wheels are turned against the bend, so the "inner" one is the leading wheel, which carries the load.

**How it works here.** The steering rule and the let-go wheel stay as they are and give the mean angle of both front wheels (`wheelAngle()`, `letGo()`, which gets the sum of what both tires push, as before). `each()` splits it, and each tire has its slip, its force and its camber at its own angle. There is no other effect and no number for feel. With the angle kit no wheel may turn past 65 degrees (`meanLock()`), so Ackermann costs steering angle: at 25, 50 and 100% the other wheel reaches 60, 54 and 43 degrees.

**The slider** is in GARAGE, Tuning, only with the angle kit fitted (`docs/drift-mode.md`): -10 to 24 degrees in steps of half a degree. It starts at the car's stock value from the table below (Adam, Jan 1: "The adjustable ackermann goes to 0 degrees when is not stock"); up to then it started at 0. The degrees are those between the two front wheels with the steering all the way over, when the wheel that turns further stands at the kit's 65 (Adam, Dec 30: "Can we list it as degrees instead of percent with half degree increments?"). Makers of drift kits give it at full lock too, see below. At less steering the difference is smaller, as with a real linkage. True Ackermann is 18 to 24 degrees there, depending on track and wheelbase (S13 21.6, Mustang SC 21.8). `shareFor()` makes the share of it that the physics uses, `gapOf()` the way back. Without the kit a car keeps its factory share, in Drift, on asphalt (`road.js`) and on dirt in high range. The other car of a tandem run always has the stock value, whatever the player sets (until Jan 1 parallel; over 112 runs it stays as close with it: 7.9 m behind in the mean instead of 8.0).

**What the stock value does to Drift.** Against parallel wheels the 13 rear-drive cars hold a slide 1.2 degrees shallower and 0.8 mph faster with 40% steering and full gas, 2.2 degrees and 1.1 mph with all of it. Below 20 mph a little steering turns them 5 to 10% less, between 25 and 60 mph nothing changes. The drift bot does its laps of Dearborn Depot in the same time (within 1 s) and spins with neither.

**What the maker says**

"At 65°" counts it like the slider, so that the two compare; no stock car turns its wheels that far.

| Car | At 65° | Share | Where from |
|---|---|---|---|
| Nissan Silvia S13 | 15.5° | 72% | **published**: 39 to 43 degrees inside, 33 outside, Nissan's service manual ([page](https://witenvy.com/dasilvia/biscuits/align.htm)); its published turning circle gives the same two angles |
| BMW 525i E34 | 18° | 90% | estimate, from the 840i of the same years, 42.5 and 32.2 degrees ([BMW](https://workshop-manuals.com/bmw/8_series_e31/840i_m62_coupe/3_technical_data/32__steering_and_wheel_alignment/0__electronic_chassis_alignment/1_td__front_axle_wheel_alignment_e31/)), 89%, and the 7 Series E38, 43 and 33 ([BMW](https://nam3forum.com/forums/filedata/fetch?id=189016)), 91% |
| both AE86 | 14.5 to 15° | 70% | estimate, from the S13 and a Datsun Sunny B310 measured at 46 and 38 degrees, 62% ([blog](https://datsunda.hatenablog.com/entry/2009/03/17/000210)) |
| GT40, Ford GT | 9° | 40% | estimate: that is said of the Ferrari F40, and that the McLaren F1 took it over ([Verkline](https://verkline.com/blogs/guides/what-is-ackermann-steering)) |
| F1 car | -3.5° | -20% | estimate: Formula 1 cars turn the outer wheel further; no figure found |
| all Mustangs, Corvette, both 911s, Bronco, Raptor R, own cars | 9.5 to 12° | 50% | estimate: the middle of the 20 to 80% that Verkline names for road cars. Searched in English, German and Japanese without a figure. GM only says that the C7's front tires do not follow the same arc at large angles ([bulletin](https://static.nhtsa.gov/odi/tsbs/2017/MC-10138016-9999.pdf)) |

**Seeing it** (Adam, Dec 31: "Is there any way we can see the ackermann when we adjust?"). Above the slider, where the thumb does not cover it (Adam, Jan 1), under GARAGE, Tuning and in the tray of a run, `ui/ackermann-view.js` draws both front wheels from above in a left turn at full lock and moves them along: the angle of each, the difference as a yellow wedge, a dashed tire where the wheel that turns less would stand if both turned alike, and stock and true Ackermann of the car in degrees. In the tuner shop the car turns its own front wheels to those angles while the slider is moved, until the page is left (`steers()` in `shopping.js`).

**Real drift kits** can be set, and start at or near parallel: Synergy's kit for the Mustang S550 has 2, 6 or 10 degrees between the wheels at 70 ([DriftHQ](https://drifthq.com/products/synergy-race-development-15-25-mustang-s550-s650-quick-angle-kit)), about 8, 25 and 42%; Zegrace's AE86 knuckles 2, 4 or 8 degrees ([Zegrace](http://zegrace.com/ae86.html)); FDF's Mantis is parallel without shims, 60 and 60. Wisefab: most drivers like some of it, parallel gives the most angle, the reverse is quickest and harder to drive ([Wisefab](https://usa.wisefab.com/resources/everything-you-need-to-know-about-ackermann-in-drifting)).

**Other games.** CarX Drift Racing has the slider; players set about 65 and say that more gives angle and holds speed, too much spins ([guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2279777625)). No Ackermann setting was found in guides for Forza Horizon 6. Assetto Corsa has it in the files of a car, not in its menu (from memory).

**What it does.** Full gas from 45 mph, 40% steering, 85% help:

| Ackermann | Silvia S13: slide, speed | leading and other wheel, slip of each (1: most grip) | Mustang SC: slide, speed | leading and other wheel, slip of each |
|---|---|---|---|---|
| -10° | 35°, 46 mph | 27° and 31°, 0.6 and 0.4 | 35°, 54 mph | 28° and 31°, 0.6 and 0.3 |
| 0° | 34°, 47 mph | 27° and 27°, 0.5 and 0.6 | 34°, 56 mph | 28° and 28°, 0.5 and 0.6 |
| 5° | 33°, 47 mph | 27° and 26°, 0.5 and 0.7 | 33°, 57 mph | 28° and 26°, 0.4 and 0.7 |
| 10° | 32°, 47 mph | 26° and 24°, 0.5 and 0.8 | 33°, 58 mph | 27° and 25°, 0.4 and 0.8 |
| 20° | 31°, 48 mph | 25° and 21°, 0.4 and 1.0 | 31°, 59 mph | 26° and 21°, 0.4 and 1.0 |

More Ackermann: the leading wheel rolls along, the other one drags, and the car slides a few degrees less for the same steering and gets a little faster. Both slip alike near -5°, as Verkline works out for a drift (1.5 to 2.7 degrees of the reverse). No car spins at any setting (`node tools/drift-bot.mjs`, `ACK=-10`, `10` and `24`, with `CS=0.799`).

Outside Drift the factory share is felt where cars turn tightly: at walking pace the S13 turns up to 13% harder with full steering, at speed less than 3% changes. Veneri and Massaro find little too. Old cars without stability control are a little easier to catch after a handbrake turn: with 30% steering and full gas from 40 mph the S13 stays below 21 degrees, with parallel wheels it spun (`road.js`); with 60% it spins either way.

**Our own choices.** One share at every angle: BMW's figures give 51% at 20 degrees and 89% at full lock, so the real one grows with the steering. The range of the slider. **Not in the model:** toe; the trailing wheel's part in the let-go wheel's leverage.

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

- Lean of each car (`SETUP`), and the bounce rates that "Factory figures" does not name: they lie in the ranges above. Trucks 5 to 5.5 degrees, the AE86 3.3.
- Shares and preload in `DIFFS`, but for the Torsen's.
- From 5.3 to 7.1 the game gave 25% more grip in bends than the tests, and cars leaned as if the bend pulled 20% less, or the Mustang would have cornered with its inner front wheel almost in the air. Both are gone outside Drift (Adam, Dec 31): grip and leaning are the real ones. Drift always had the real grip, but still leans 20% less (`DRIFT_LEANS`), because Adam likes how it drives. With all of the leaning, cars in Drift turn about 2% harder for the same steering, in the middle of all cars and speeds (`tools/steering.mjs`).
- Downforce does not count as load that costs grip, because the figures it comes from do not say.
- Front-wheel drive carries 10% less of the lean in front, or its inner wheel would spin.
- Rear tyres hold 2 to 11% more than the front ones for their load: what is left by the car's own widths, weight and lean (`rear` in `factory()`), and at least 2% (`CHASSIS.settled`, own choice). Up to 7.0 it was 13 to 17% on every car, which muted tuning at the back. "Rear against front" in `docs/driver-aids.md`.
- Opponents use the simple limit without any of this, but for camber, crests and slopes of the road.

## Factory figures

Adam, Dec 30, 2026: "Make sure all vehicles are set to factory specifications". `SETUP` in `chassis.js` has what each car leaves the factory with. The published figure beside each of ours, its source, and which are estimates: `app/data/real-cars.json`, written out in `docs/vehicle-specs.md`. `vehicle-specs.test.js` fails when a car moves away from them.

**Springs.** A maker says how stiff the spring is, k. The wheel has the longer lever: when it moves 1 mm the spring moves r mm, so at the wheel it is k r^2, and an axle that carries m kg bobs f = sqrt(2 k r^2 / m) / 2 pi times a second.

| Car | Spring, front and back, N/mm | r | At the wheel, N/mm | Bounce, up to 6.9 and now |
|---|---|---|---|---|
| Mach 1 | 34, 115 (Ford) | 0.96, 0.49 (track drivers) | 31, 28 | 1.50, 1.65; 1.31, 1.31 |
| Dark Horse, Handling Package | 37, 130 ([The Drive](https://www.mustang7g.com/forums/threads/handling-pack-mistake.160937/post-3417898), quoted by an owner) | the Mach 1's | 34, 31 | new car; 1.35, 1.37 |
| Shelby GT500, Track Pack | 44, 160 (Ford) | the same | 41, 38 | 1.40, 1.65; 1.39, 1.53 |
| AE86, both | 18.6, 21.6 (aeu86.org) | 0.95 (estimate), 1 on the axle | 17, 22 | 1.30, 1.40; 1.30, 1.55 |
| 911 GT3 RS | 140 to 160, 182 to 215 (SP Motorsports) | 0.75, 0.8 (estimates) | 84, 127 | 2.10, 2.30; 2.70, 2.70 |

The RS before it had 100 and 160 N/mm, the front one on a strut (r near 0.95), which gives 90 N/mm at the wheel: so the estimate for the front is about right. It leans 0.75 degrees for each g now, because less would leave nothing for its roll bars. The Dark Horse SC has no published figure; it is a little stiffer than the GT500 now, no longer by a fifth. Corvette: owners name 39.5 and 46 N/mm, but nobody how far those springs move, so its bounce is still an estimate, as are GTD, Ford GT, GT40, 911 Turbo S, BMW, Silvia, the trucks and the F1 car. The give of tyres and rubber bushes is left out.

**Weight.** The tyres, springs and brakes now carry the published weight (`realWeight()` in `drivetrain.js`). Up to 6.9 only the times counted with it, and the driving used v4.8's own numbers: Dark Horse SC 1,900 kg for 1,864 (with the Track Pack, Ford), Ford GT 1,385 (without fluids) for 1,474, AE86 950 for 970, Raptor R 2,700 for 2,757, F1 car 800 for 768.

**Alignment and pressure.** Because a car as it comes keeps its published grip, other stock values change what the sliders start from and how much each step does, not how the car corners untouched. Toe-in is listed in the specs, but the game has no toe. The AE86 hatch wears its factory 185/60R14 on 5.5 inch rims, up to 6.9 our own 195/60R14 on 7. The BEAMS coupe keeps the wheels of Adam's model, and the engine, gearbox and final drive Adam chose.

## Grip in Drift

On asphalt, `V70` in `tyres-sim.js` and `driftGrip()` in `grip.js`. Up to 6.9 every car held about 1.8 g there, a number of v4.8's own. Adam (Dec 29): "Isn't 1.8g very unrealistic??" It was: with it the BMW 525i cornered harder in a slide than the Ford GT, and the AE86 stopped from 60 mph in 98 ft instead of 140. On trial since Dec 30, 2026.

| | Equation | Source |
|---|---|---|
| Across | mu = g_skidpad sqrt(tune) kit surface^0.75 (1 + downforce / weight) | the published figure of each car, `TESTED` in `grip.js`; tune and surface as outside Drift |
| Beside the road | mu = 0.60, up to 0.68 with off-road parts, the same along and across | gravel, `docs/surfaces.md`; the ground gives way before the rubber, so every car has the same |
| Along | mu x (braking test / skidpad), between 1 and 1.3 | the published stopping distance of each car, `brakes.js` |
| Sliding | 98% of the peak, as before | 90 to 100% for road tyres, TMeasy's example tyre |
| Drive | what engine, gear and driveline give, and nothing else | `drivetrain.js` |

A drift car measured on the track: up to 1.3 g in a slide and about 1 g for much of the run, partly on a banked road, on Falken's 615K street tyres ([MotoIQ, Falken S13 at Irwindale](https://motoiq.com/revenge-of-the-nerd-end-of-the-fd-season-and-a-lesson-in-drift-car-dynamics)). Before and after, each on the skid pad: a slide held at about 35 degrees from 45 mph, a stop from 60 mph, floored to 60 mph.

| Car | Skidpad test, g | Slide 6.9, g | Slide now, g | Stop 6.9, ft | Stop now, ft | 0-60 6.9, s | 0-60 now, s |
|---|---|---|---|---|---|---|---|
| Mustang Dark Horse SC | 1.11 | 1.68 | 1.03 | 89 | 92 | 4.7 | 4.1 |
| BMW 525i | 0.8 | 1.88 | 0.74 | 96 | 133 | 6.9 | 7.5 |
| Corvette C8 | 1.03 | 1.71 | 0.97 | 101 | 118 | 4.2 | 4.4 |
| Raptor R | 0.7 | 1.85 | 0.66 | 122 | 153 | 3.5 | 4.2 |
| Bronco | 0.7 | 1.82 | 0.68 | 125 | 150 | 7.4 | 7.6 |
| Ford GT40 | 1.15 | 1.73 | 1.09 | 96 | 109 | 3.9 | 3.9 |
| Ford GT | 1.11 | 1.70 | 1.06 | 93 | 93 | 4.0 | 3.5 |
| Mustang GTD | 1.17 | 1.64 | 1.10 | 91 | 97 | 4.7 | 4.3 |
| Mustang Mach 1 | 1.06 | 1.69 | 0.98 | 90 | 90 | 5.0 | 4.5 |
| Shelby GT500 | 1.13 | 1.65 | 1.03 | 89 | 89 | 5.1 | 4.3 |
| Silvia S13 | 0.84 | 1.86 | 0.78 | 99 | 139 | 6.0 | 7.1 |
| 911 GT3 RS | 1.18 | 1.71 | 1.15 | 95 | 98 | 3.9 | 3.6 |
| 911 Turbo S | 1.1 | 1.72 | 1.07 | 98 | 106 | 2.9 | 2.9 |
| F1 car | 1.8 | 3.68 | 2.12 | 45 | 52 | 2.2 | 2.4 |
| AE86 hatch | 0.85 | 1.74 | 0.79 | 98 | 138 | 6.8 | 7.7 |
| AE86 BEAMS coupe | 0.85 | 1.86 | 0.79 | 96 | 136 | 6.0 | 7.0 |

The two trucks and the 911 Turbo S drive all four wheels and hold 9 to 17 degrees there.

- **No more than real.** Outside Drift there was 25% on top until 7.1. In Drift the engine is the real one, and whether a car slides is decided between engine and tyres: with 25% more grip the 207 hp of the BEAMS coupe would no longer hold a slide in 3rd by themselves.
- **The drift help is gone.** It pushed the rear tyres with 1.6 times what they hold as soon as the player steered more than 12% on the gas above 9 mph, whatever the gear and the engine. For the BEAMS coupe that was 8.3 kN, where its engine gives 4.2 in 3rd (216 Nm x 1.484 x 4.3 x 0.88 / 0.286 m). Now, floored:

| BEAMS coupe | Engine at the wheels | What the rear tyres hold | |
|---|---|---|---|
| 1st | 11.1 kN | 5.6 kN | spins |
| 2nd | 6.2 | 4.8 | spins |
| 3rd | 4.2 | 4.5 | holds on a straight, breaks loose in a bend, by handbrake or clutch kick |
| 4th | 3.5 | 4.4 | holds |

  20% steering, floored in 3rd: the wheels ran 17 to 23 mph too fast after 0.1 s in 6.9, now 4 mph, which is grip. With 50% they break loose after about 0.6 s.
- **0 to 60 mph of the light cars** got slower, 7.0 s for the coupe. Its estimate of 5.7 s (`docs/ae86-beams.md`) needs a better launch than 0.85 g tyres allow: they hold 46% of the weight behind, so 0.44 g is all there is up to 45 mph. One of the two estimates is too good; other modes launch by the time, Drift by the tyres.
- **A slide takes longer to catch**, because the force that turns the car back is half as large: 1.5 s instead of 0.8 s from 48 degrees with a little gas in the coupe. Bends are driven at 65 to 80% of the speed of 6.9 (the root of the grip). The same tilt turns a car about 40% less at 50 mph; as a share of what the tyres hold it is the same.
- The front tyres had 22% more grip than the rear ones, to help the slide. Without it stops come out as published, and every car still holds 35 degrees.
- Dirt is not changed: there Drift has the grip of dirt (`dirt.js`).
- Tyres under Parts now count in Drift too, so do wings.
- Since later on Dec 30 nothing but the tyres turns the car any more, except the small shove of the clutch pedal: "From one side to the other" in `docs/drift-evidence.md`. The counter-steer help has its own section, next.

Compared with measured drifts of real cars, and what is not real about ours: `docs/drift-evidence.md`.

## Counter-steer help in Drift (Dec 30)

Adam, on 6.9 at 80 and 90% help: "the beams car seems to constantly spin out instead of holding a drift", and how it should be: "The help needs to be present at all speeds - since it's helping simulate the self centering of caster, really the player needs to be sort of introducing error into the self steering which will help guide the car and or modulate angle and proximity if we think of it as a closed loop control".

**What it stands for.** Caster turns the front wheels of a drifting car by themselves to where the car really goes. MotoIQ's [drift set-up guide](https://motoiq.com/basic-drift-chassis-setup-part-3/2) says caster "really helps a drift car by making it self-steer better": let go of the wheel, and "the car will counter faster than if you were steering it yourself". Stanford's drifting DeLorean does the same job in a computer, "using the yaw acceleration to stabilize sideslip" ([Goh, Goel and Gerdes](https://ddl.stanford.edu/publications/journal/towards-automated-vehicle-control-beyond-stability-limits-drifting-along)).

**The whole rule** is `wheelAngle()` in `physics/tyres-sim.js`, a function that changes nothing, so that a simulated driver can think ahead with the same one:

    wheels = share x F + steering x reach + ahead
    F      = atan((vy + r x e) / vx)                  where the car goes, seen from e m ahead of its middle; e: "Tight drifts" below
    share  = h + (1.3 - h) x c                        h: the setting, with the car's caster (follows())
    c      = (|b| + 0.3 s x growth of |b| - 15) / 35  from 0 to 1. b: degrees that the car stands across its way
    reach  = 15 degrees, up to the full 65 below 27 mph while b, 0.3 s from now, is below 10 to 30 degrees;
             5 more in a shallow slide (b from 5 to 12 comes in, from 25 to 40 goes), not while it changes by 60 degrees a second or more
    ahead  = 0.25 s x (change of b - 30 degrees a second), only what is above 30

How fast the front wheels get there: "When the driver lets go" below. `ahead` is the driver who opens the wheel before a swing arrives; it stands in for what the game did to the car itself up to then. Where the numbers come from: "From one side to the other" in `docs/drift-evidence.md`.

The first part is the self-steering, the second the player's error. `c` is a controller with a share for the angle and one for how fast it grows, the same idea as `from`, `band` and `look` on dirt.

**What was wrong in 6.9:**

1. The share was the same however deep the slide. With the front wheels at 80 or 90% of it the rest pushes the car further round, and nothing grew against it. So every tilt beyond a third ended at the same 48 degrees, and at low speed the car went on round. That was there before; 6.5, 6.6 and 6.9 made it plain, because the help then followed the rear axle at low speed.
2. Below 27 mph the player's steering opened to the full 65 degrees, meant for tight turns, also in the middle of a slide.

Looking at the front axle at every speed, as caster does by the book, was tried and is worse: it takes the turning of the car for less of a slide, and the coupe swings to 85 degrees again. It also brings back the oversensitive steering when leaving the line. So `e` stayed as it was (front axle when fast, rear axle when slow), and what was missing is in the share. Since Jan 1 it moves forward in a deep slide: "Tight drifts" below.

**Measured** with the BEAMS coupe on the real grip, floored (this morning's build; what changed since is in `docs/drift-evidence.md`):

| | 80% before | 80% now | 90% before | 90% now |
|---|---|---|---|---|
| Furthest round, 2 to 50 mph, any steering | 98 degrees | 50 | 96 | 49 |
| Slide held at 45 mph with 35, 60, 100% steering | 49, 50, 51 | 35, 40, 46 | 48, 48, 50 | 31, 37, 44 |
| The same from 25 mph | 52, 54, 72 | 34, 39, 45 | 47, 51, 54 | 28, 35, 42 |
| Steering let go, a little gas: straight after | 2.4 s | 1.2 | 1.6 | 1.0 |
| From one side to the other | 1.4 to 1.7 s | 1.0 to 1.1 | 1.3 to 1.4 | 0.9 to 1.0 |
| A slow hand (0.2 to 0.3 s late) that wants 30 degrees misses by | 16 degrees | 6 | 13 | 7 |
| Pulling away with 5 and 20% steering, turned after 2 s | 8, 32 degrees | 8, 32 | 8, 32 | 8, 32 |

All 14 rear-drive cars but the F1 car stay below 53 degrees at 80, 90 and 100%, from 2 to 50 mph. At 50% they still reach 70. The wheels answer the same slide alike from 15 to 85 mph: 34 to 29 degrees for a slide of 30, at 90%. Dirt is not changed.

**What it costs:** floored with full steering from a standstill a car no longer spins on the spot, it runs out into a slide that gets wider. A small circle needs less gas (the coupe 4 m at a fifth, 4 to 8 m at a third), or less help. The drift bot takes bends 5% slower (`fits` in `drifter.js`): a car that stands less far across its way slows down less by itself. Its laps of Dearborn Depot take as long as before.

Own choice, not from a source: 15, 35, 1.3, 0.3 s, the 5 degrees more and where the wide lock ends.

### Shallow slides (Dec 30)

Adam: "it's very difficult to get below 15* of slip, and that takes a lot of effort, it basically just snaps back". Up to 7.0 `c` began at 25 degrees and was full at 50, so below 25 nothing kept a slide where it was. Now it begins at 15 and is full at 50 as before. Heavy cars then fell back into grip, because an error of 15 degrees no longer opened a slide against it; hence the 5 degrees more, only where they are needed. With 20 degrees everywhere the cars swung out to 63 instead of 50 degrees at full steering, and side changes (0.74 s) were quicker than any real one found.

How far a made-up phone player (0.25 s late, 4% shake; the best of 6 ways of steering) misses the slide it wants, 80% help, 35 mph:

| Wanted | 15 | 20 | 30 | 40 |
|---|---|---|---|---|
| BEAMS coupe, before / now | 7.9 / 3.7 | 4.8 / 1.7 | 1.0 / 0.9 | 0.7 / 1.3 |
| Silvia | 9.3 / 3.9 | 5.5 / 1.8 | 1.8 / 2.0 | 3.1 / 5.8 |
| Mach 1 | 12.3 / 4.8 | 10.0 / 3.4 | 0.3 / 0.9 | 1.0 / 1.4 |

More tilt now means a deeper slide nearly all the way: the BEAMS coupe takes 35, 30, 43 and 78% for these four, before 68, 38, 33 and 68. At 45 mph the Mach 1 still loses 15 degrees (missed by 10), and 10 stays out of reach for all. Full steering at full gas holds 45 degrees as before (80% help), and swings out to 47 to 49.

### Tight drifts (Jan 1)

Adam, on the Burn Yard and then on every track: "it's basically impossible to do really tight drifts, like around the big electrical cable spools", "see what's going on with the CS help".

**Cause.** Below about 60 mph the help looks for the slide at or near the rear axle. Seen from there, the car's own turning counts as more slide than the front axle has. The difference is about wheelbase / radius: 26 degrees in a circle of 6 m, 5 in one of 30 m. So only tight drifts got far too much counter-steer, and were steered open. Real caster goes by the front axle.

**Now** the place where the help looks moves forward in a slide, for a car that turns into it:

    e = e0 + (a - e0) x 0.5 x clamp((|b| - 15) / 15, 0, 1)     e0: as before, by speed. a: the front axle

Below 15 degrees nothing changes, so leaving the line and gentle bends are as they were. Going all the way to the front axle is what caster does by the book, but spins slow cars to 109 to 123 degrees; halfway they stay at 54 at most, as before.

Tightest circle held with steering and gas kept still, entered at 15 mph with the handbrake (`drift-tyres.test.js`):

| 80 / 90% help | Before | Now |
|---|---|---|
| AE86 BEAMS | 6.2 / 6.7 m | 3.1 / 3.5 m |
| Silvia S13 | 6.6 / 6.7 | 4.1 / 4.5 |
| Dark Horse SC | none within 9 | 7.2 / 8.2 |

A slide at 45 mph stays within 1 degree of before. Simulated players with a slow hand (0.25 s) gained only in a circle of 4 m and only with good hands; at 6 m, and on average, they did as well as before. The other car of a tandem run drives with the same rule: no touches or walls more, but it copies the player's angle a little less closely (10.5 instead of 9.0 degrees apart, mean of 24 runs on Dearborn Depot). Own choice, not from a source: 15, 15 and the half (`DEEP`).

### When the driver lets go (Dec 30)

Adam: "Where did you get the hand speed data for turning? In drifting, fast transitions can be done by letting go of the steering wheel having the castor/self steer/throttle lowering/tires gripping up handle the dynamics of it."

That is right, and the limit of 115 degrees a second did not have it. It came from a Supra that a computer steered through a motor and from NHTSA's test drivers, who never let go ([DOT HS 809 875](https://corpora.tika.apache.org/base/docs/govdocs1/255/255843.pdf): 1,819 degrees a second at the steering wheel for a moment, about 15.5 to 1). Now hands are the limit only for what hands do. Beyond that the front tyres turn the wheels (`letGo()` in `physics/let-go.js`):

    J x w' = Fy x t - 29 Nm

| | | From |
|---|---|---|
| w' | how much faster the front wheels turn each second | |
| Fy | what both front tyres push sideways at this moment, from the tyre model; it counts only while it pushes the way the wheels have to go | |
| t | trail, how far behind the steering axis the road pushes: 0.33 m x sin(caster) + 0.02 m, each car with its own caster | "Caster" above |
| J | 14 kg m2: two front wheels (1 each, an estimate) and the steering wheel, 0.048 x 15.9^2 | [Chalmers thesis](https://publications.lib.chalmers.se/records/fulltext/255409/255409.pdf), tables 2 and 4 |
| | 46 with the motor of electric power steering, which turns along (0.00021 kg m2 at 0.36 mm of the rack for each radian) | the same; which cars have one: `ELECTRIC` |
| 29 Nm | friction: 210 N at the rack, 0.14 m from the axis (the length is an estimate) | the same, table 3 |

The hands catch the wheel where the driver wants it. A wheel that nobody catches was tried: it swings past and spins the car.

With this the driver has to look less far ahead of a swing, 0.25 instead of 0.35 s (`SWING`), and side changes are quicker. Middle of 24 side changes from 30 to 30 degrees at 22 to 38 mph:

| 80 / 90% help | Before | Now | Front wheels turn at most (middle) |
|---|---|---|---|
| AE86 BEAMS | 0.98 / 1.02 s | 0.90 / 0.86 s | 125 to 150 degrees a second |
| Silvia S13 | 1.05 / 1.08 | 0.94 / 0.93 | |
| BMW 525i | 1.12 / 1.15 | 1.06 / 1.07 | |
| Mustang Mach 1 | 1.00 / 0.98 | 0.91 / 0.88 | |

Two real cars beside it, on film: section 5 of `docs/drift-evidence.md`. Neither needed more than hands can do, because their side changes took 1.0 s and more. What needs it are the quicker ones. With 0.2 s a side change takes another 0.05 s less, but the BEAMS coupe swings on to 61 degrees.

## Resistance to turning

A car's yaw moment of inertia says how hard it is to start and to stop its turning. All driving uses Iz = 1.05 x m x a x b (a, b: from the axles to the middle of the weight). Up to 6.9 Drift multiplied that by 1.3 more, from the setting Weight feel, a number for how heavy v4.0 should feel. Races and dirt never did.

Measured cars, Iz / (m a b):

| Car | | Source |
|---|---|---|
| Toyota MR2 1986, two of them | 1.03, 0.98 | Heydinger and others, [Measured Vehicle Inertial Parameters](https://eng.auburn.edu/~dmbevly/mech4420/vehicle_params.pdf), NHTSA, SAE 1999-01-1336 |
| BMW 325i 1986 | 0.99 | the same |
| Ford Mustang GL and GT 1988 | 1.11, 1.11 | the same |
| Toyota Corolla FX 1987 | 1.14 | the same |
| Datsun 280ZX 1979 | 1.17 | the same |
| Lexus LC500, Toyota Supra | 0.88, 1.01 | Djeumou and others, `drift-evidence.md` |
| Stanford's DeLorean | 1.00 | Goh and Gerdes, `drift-evidence.md` |

1.04 in the mean, so 1.05 stays. None of the game's own cars is among them, so all get the same share.

What it changes in Drift, 14 rear-drive cars at 80, 90 and 100% help:

- Slides held with the same steering and gas keep their angle and speed: turning no longer changes in them.
- Sides change about 0.1 s sooner and the car swings 1 to 4 degrees less far past. Furthest round, any speed and steering: 52 degrees at 80%, 47 at 90% (was 52, 51).
- A slow hand (0.2 to 0.3 s late) that wants 30 degrees misses by 1 to 2 degrees less: the coupe by 4.2 instead of 5.7 at 80%, 5.2 instead of 7.0 at 90%.
- At 100 mph a car settles into the same line about a fifth sooner (`steering-curves.json` was written again for that).
- The one thing that got worse: a short, hard counter-steer that is let go again at 55 mph throws the car up to 5 degrees further to the other side.

The setting Weight feel now only does something outside Drift.

## Track and wheelbase

`physics/car-size.js` has the published figures of every car (the same as `app/data/real-cars.json`, a test compares them); `v46Geo()` hands them to all the driving on asphalt and in Drift. Up to 6.9 it guessed both from the outline of the 3D model, 78% of its width with the mirrors and 57% of its length. Adam noticed (Dec 29) that "the Corolla" gripped and snapped more: the BEAMS coupe did, against the hatch on the same chassis.

| Drift, slide held at 34 degrees, 40 mph, on the 1.8 g tyres of 6.9 | Track used, was and now | Pull, was and now | Straight after letting go, was and now |
|---|---|---|---|
| AE86 hatch | 1.60 m, 1.35 m | 1.78 g, 1.86 g | 0.75 s, 0.69 s |
| AE86 BEAMS coupe | 1.28 m, 1.41 m | 1.91 g, 1.85 g | 0.67 s, 0.70 s |

- Why: in Drift the differential is welded. In a bend the outer rear wheel has further to go by turn rate x track, so both tyres are dragged and push against the turn, with a lever of half the track. That moment grows with the square of the track. With an open differential the same two widths differ by 1% instead of 6%.
- The other cars move by at most 4% in the same slide (BMW and Silvia 3% less, they were 8 and 10% too narrow).
- Full steering at walking pace keeps the published turning circle. A small tilt in Drift turns the hatch 8 to 9% harder up to 35 mph, because its wheelbase was 7% too long; other cars stay within 8%.
- Estimates: the F1 car's track (1,900 mm over the tyres less one tyre). The player's own cars still go by their outline.
- Springs do at most 90% of the work against leaning, the bar the rest (`CHASSIS.springs`): on their real, wider tracks the estimated springs of the GTD and the Raptor R behind would have done all of it.
- Not changed: where the wheels touch hills and ruts (`jumps.js`) follows the drawn car, so that wheels stand where they are seen.

## Equations

N: load on a tyre, N0: on that wheel of the standing car as it comes, x = N / N0.

| What | Equation | Where | Source |
|---|---|---|---|
| Grip and load | mu = mu0 (N / N0)^-0.2 | `gripFor()` | Milliken, above |
| Slip along and across | s = sqrt((kappa / 0.10)^2 + (tan alpha / 0.12)^2), force mu N s (2 - s) up to s = 1; beyond it falls to 80% (98% in Drift) | `curve()` in `road.js`, `tyres-sim.js` | friction ellipse ([Wikipedia](https://en.wikipedia.org/wiki/Circle_of_forces)); the curve is our own, simpler than the Magic Formula |
| Pressure, bends | 1 - 0.2811 (p - 0.704 x^0.8)^2, p: pressure against the door's; further than 0.5 off, a straight line | `aside()` | form: Besselink, Schmeitz and Pacejka, [Vehicle System Dynamics 48, 2010](https://scispace.com/pdf/an-improved-magic-formula-swift-tyre-model-that-can-handle-3t2es08140.pdf), eq. 56, as written out by [MathWorks](https://www.mathworks.com/help/vdynblks/ref/combinedslipwheelsti.html); numbers above |
| Pressure, along | 1 - 0.09603 (p - 1) + 0.06518 (p - 1)^2 | `AIR.along` | the same, eq. 37 |
| Rolling resistance | p^-0.4 | `AIR.rolls` | the same, eq. 15 and 16: -0.4 for a passenger car |
| Camber | 1 + (0.329 + 0.696 (x - 1)) / (1.049 - 0.180 (x - 1)) g (1 - g / (2 x 4 degrees)), g: lean into the bend; from 8 degrees on, and leaning out, a straight line | `leaning()` | Project Chrono, above; the last bracket is our own |
| Caster, lean of a steered wheel | side (C0 - K (1 - cos S)) + T sin S, K = 12 degrees | `steered()` | Hunter's caster paper, above, for small angles |
| Caster, following a slide | h t / (h t + 1 - h), t = (0.33 sin T + 0.02) / the same as it comes | `follows()` | self-aligning torque, above |
| Ackermann | cot(true outer) = cot(inner) + track / wheelbase, outer = inner - share x (inner - true outer), their mean from the steering | `each()` in `ackermann.js` | Veneri and Massaro, above |
| Counter-steer help | wheels = (h + (1.3 - h) c) F + own steering + 0.25 s x (swing - 30 degrees a second), c = (b + 0.3 s x growth of b - 15) / 35 | `wheelAngle()` | own choice; what it stands for: "Counter-steer help in Drift" |
| Steering speed | hands: 115 degrees a second at the front wheels; let go: J w' = Fy t - 29 Nm | `letGo()` in `let-go.js` | "When the driver lets go" |
| Turning | Iz r' = turning moment of the four tyres, Iz = 1.05 m a b | `v46Step()`, `roadStep()` | mechanics; 1.05: "Resistance to turning" |
| Springs | k = m (2 pi f)^2 t^2 / 4 for each axle | `factory()` | mechanics; f from OptimumG |
| Lean | I p'' = 0.8 m ay h + 0.8 m g h p - (kF + kR) p - (dF + dR) p' | `leanStep()` | mechanics |
| Load across | (k p + d p' + 0.2 m ay h w) / t for each axle, w: its share of the weight | `leanStep()` | mechanics |
| Load along | m ax h / L, through springs and shocks | `squat.js` | mechanics |
| Shocks | d = zeta 2 sqrt(K I) | `chassisOf()` | mechanics; zeta from OptimumG |
| Differential | at most preload + S times the drive, S = (r - 1) / (r + 1) | wheels in `road.js`, `tyres-sim.js` | what a bias ratio r means; Torsen |
| Wheel speed | m v' = drive +- lock - Fx - brake, the tyre taken at the end of the step | the same | mechanics |

Of the open [Vehicle Dynamics Compendium](https://research.chalmers.se/publication/513850/file/513850_Fulltext.pdf) (Jacobson, Chalmers 2019; combined slip 2.2.5, load transfer 4.3.9) only the contents were read.
