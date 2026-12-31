# ABS, traction control and stability control

For road cars and trucks on asphalt, in time attack, races and on the Drag Strip. Drift, dirt and low range do not use it. Asked for by Adam on Dec 25: "main focus is for road vehicles systems to help launches, wheel spin and handling". Code: `app/src/physics/road.js`, tests: `app/test/road.test.js`. Background: `ABS-TCS-ESC-research.md`.

## What changed

Before, a car on asphalt had one grip limit for everything, so no wheel could spin or lock, and such systems had nothing to do. Now each wheel has its own speed, load, brake and tyre. A tyre pushes or brakes hardest at 10% slip and grips sideways best at 7 degrees; when it slides it keeps 80%. The three systems only change brake pressure and engine torque. Nothing pushes or turns the car any more.

| System | Watches | Does |
|---|---|---|
| ABS | slip of each braked wheel | lets the pressure go at 1.3 times the best slip (1.15 behind) until the wheel catches up with the road at 12 m/s2, waits, builds the pressure up again, quickly at first and then slowly. The steps are those of the Bosch system in Day and Roberts. Behind, both wheels get what the weaker one can take. On a hard stop the clutch is open, so the wheels lock and catch themselves without the engine |
| Traction control | slip of the driven wheels | cuts the engine to what the tyres pass on, and brakes a wheel that spins alone |
| Stability control | the turn the driver asks for against the turn the car makes, and the slide | tail out: brakes the outer wheels, first the front one, and eases the gas. Running wide: less gas, and the inner rear brake |

Also new: a limited-slip differential (since corrected, see `suspension.md`), a coupling between front and rear with all-wheel drive, weight moving between the wheels, engine inertia. Rain now also makes launches and stops longer.

## Switches

- TUNING > Aids, in the menu and in the tuning tray of a run: ABS on or off, traction control and stability control from 0 (off) to 10. Asked for by Adam on Dec 25: "ABS on/off is fine, TCS should be variable, and ESC should be too. And all those tunings should be in one place." Code: `physics/aids.js`. Each car keeps its own (`save.aidBy`), in every drive mode and tune. The tab has room for counter-steer help and speed-sensitive steering, which Adam once called driver aids.
- Traction control: the level is the wheelspin it allows, from 10% (level 10, the best slip of the tyre) to 40% (level 1), in equal ratios. Real switches: Racelogic's goes 5, 10, 15, 20% ([manual](https://racelogic.support/02VBOX_Motorsport/Traction_Control/Traction_Control_-_User_Guide/07_-_TC_Switch_%2F%2F_Adjuster)); BMW's M Traction Control has ten steps, "the higher it is, the less rear wheel-slip", and 0 is off ([BMW](https://www.bmw-m.com/en/topics/magazine-article-pool/bmw-m3-m4-m-traction-control.html)), without figures. 40% is our choice.
- Stability control: the level is how hard it answers and how early. 5 is what Adam drove in the Mustang. Mid-engined cars and the GTD start at up to 8, as before.
- Old cars have none (`WITHOUT` in `aids.js`: both AE86 and the GT40): no tab, no lamps, full brakes lock the wheels. The BMW 525i left the factory with ABS only, and the Silvia S13 gets the same (`ONLY_ABS`): the other two start at 0. The braking zones count on longer stops for a car without ABS (`LOCKED`).
- In Drift and on dirt the tab has "Stability in slides" instead, the slider `stability` of the tune.
- On the screen: three warning lights under the rev counter (`#hAids` in `app/index.html` and `ui/hud.css`), dim when ready, flashing yellow while they work, lit with OFF below when switched off. Yellow and the skidding car follow the US standard (49 CFR 571.101, Table 1). It has only the letters for ABS on cars, and nothing for traction control: that symbol is ours. In a real car the ABS light means a fault; here it flashes while ABS works. On a phone the start lights of the Drag Strip take their place.

## Figures

| | Source | In the game |
|---|---|---|
| Launch grip | worked back from the published 0-60 and quarter mile times (`drivetrain.js`) | 0 to 6% quicker than them, see below |
| Braking grip | published stops from 60 or 70 mph (`brakes.js`) | with ABS every car stops within 2.5% of its test: the Mustang from 70 mph in 132 ft, published 131. Up to 7.1 the drive mode Sport / Track gave the brakes 15 to 35% more, so it took 117 ft |
| Cornering grip | published skid pad figures (`grip.js`), without the 25% that the game gave on top from 5.3 to 7.1 | held on a circle within 6% |
| ABS rhythm on a stop from 80 mph | 2 to 4 times a second in front, 4 to 6 behind ([Day and Roberts, SAE 2002-01-0559](https://www.edccorp.com/library/TechRefPdfs/EDC-0033.pdf), asphalt) | 3.6 to 4.3 in front, 3.8 to 6.5 behind |
| ABS pressure | let go about 70 MPa/s, built up at 35 and then 3.5 MPa/s (same source; its figure for letting go is printed in two units that disagree, this is the larger) | 7, 3.5 and 0.6 (behind 1) locking pressures a second, with about 10 MPa for one. The slow part is quicker than the source, or the front would pulse less than twice a second |
| ABS off | - | about 20% longer with the pedal on the floor |
| Traction control 5 and 1 | - | the Mustang takes 0.1 and 0.45 s longer to 60 mph than at 10 |
| Stability control 10, 5, 3, 1 | - | traction control off, full gas in a corner at 50 mph: the Mustang slides to 9, 14, 27 and 88 degrees; with it off it spins |
| Traction control off | - | strong rear-drive cars need 0.35 to 0.8 s longer to 60 mph with the gas held down |

A simulated driver who follows the racing line needs 1 to 5% longer for a lap than before, because tyres need a moment to build up force and braking shares grip with turning. Opponents still use the simple limit (`speeds()` in `race.js`). On Hard their first lap is 0.2 to 2% quicker than that driver's.

## Turning in, and ESC that stays out of it

Adam, Dec 27: "What's the spec on speed sensitive turning? That coupled with esc feels like I can't turn well". Measured with a thumb that goes all the way over at once:

- Speed-sensitive steering allows 35 degrees up to 20 mph and 10 from 150 mph on, evenly in between (`v42SteerK` in `tyres.js`). On asphalt it is never what limits the car: the front tyres grip best at 7 degrees of slip, which takes about 7 degrees at the wheels at 60 mph and 5 at 90. With the setting off a car corners the same. More angle would grip less. Below about 22 mph the slider "Steering lock (turn rate)" is the limit, with the wheels at about 20 degrees. On dirt the setting does count: 28 degrees with it, 35 without.
- ESC flashed and took the gas in clean corners: at 80 mph with full gas for 1 s of the first 2.5, though the car was at the limit of its tyres most of that time. Two causes. It called a car wide whose nose turned more slowly than the path while the tail swung back, so now the path counts too (`way`). And it called the swing of the tail at the start of a bend a slide; the tail has to go out by about 6 degrees before the rear tyres hold, so that much turning is left alone (`swing`). Slides and a nose pulled wide by the gas are still caught. Adam drove the Mustang GTD, whose ESC starts at 8: on a clean lap of the Dearborn handling course (`ddc`) it worked for 18 of 52 s, now 3; Suzuka 21 and 3, Spa 19 and 2.
- The turn-in was slow: 90% of the sideways pull after 0.46 s in the Mustang with 40% steering, now 0.40 s, and 1 to 8% too much on the way there, before 8 to 34%. After half a second a car is 18 to 33% further into the bend. Grip and lap times are the same (within 0.5%).

### Turning past the grip

Adam, Dec 27: "Let the player turn a little more, so if esc kicks in they can at least see the wheels turning and pushing". Until then full steering stopped at the angle at which the front tyres hold best (4 to 7 degrees at the wheels at 60 to 90 mph), so too much steering looked the same as enough.

- Up to 90% of the steering nothing changed: there the tyres hold the most. The last tenth turns the wheels up to 5.5 degrees past that (`push`, 0.8 times the best slip), to about 11 degrees at 60 mph and 10 at 90. It fades below 60 mph and is gone at 20, where the wheels are turned far anyway and a hairpin needs all the grip.
- It is real slip: the tyres hold a little less there and scrub off speed. With full steering cars turn 0 to 6% less than before within 2.5 s. For comparison, the American test of stability control turns the steering wheel by up to 270 degrees, which is about 17 at the wheels (FMVSS 126).
- It comes once the car has settled into the bend, not faster than 720 degrees a second at the steering wheel (NHTSA's rollover test), and not while the tail slides. Without the first of these the AE86 spun at 90 mph.
- ESC calls this running wide: the lamp flashes while the gas is held, and it takes up to 15% of the gas (`past`, `trim`: our own choice). It no longer mistakes the grip lost by turned wheels for more than that. The tyres can be heard, up to 0.08 of the loudest 0.22.
- From behind, the body hides the front wheels at these angles. So the front ones of the four tyre meters turn with the steering and go red (`docs/tyre-meters.md`). At first a small yellow front axle beside the lamps did this. In the cockpit the steering wheel shows it too.

### Do real cars, tyres and hands agree?

Adam, Dec 27: "I want to make sure fixes are universal and physics/performance grounded". No car has a line of its own in any of this. The test turns every car with ESC at 60, 80 and 90 mph, dry and in rain: ESC worked for up to 2 of 2.5 s before, now under 0.5 s with 90% of the steering.

| Number | Where it comes from | Compared with |
|---|---|---|
| Swing of the tail that ESC leaves alone, 5.7 to 6.5 degrees | The slip at which the game's one tyre curve holds best (6.9 degrees), divided by the extra grip of the rear. The same for every car, because every car has that curve; not measured for each car's own tyre, and it does not get smaller in rain | With the 3 degrees of ESC level 5 the help comes at about 9. A car can be steered up to about 12 degrees of slip on dry asphalt, 2 on polished ice ([Bosch, ESV 05-0471](https://www-nrd.nhtsa.dot.gov/pdf/ESV/Proceedings/19/05-0471-O.pdf)) |
| Time for that swing, 0.4 s (`swing` in `AIDS.esc`) | Our own choice | The simulated cars need 0.4 to 0.5 s |
| Front wheels turned to their best angle, 0.06 s (`hands` in `ROAD`) | Our own choice, checked by what the hands would have to do: up to 1440 degrees a second at a steering wheel of 15.5:1 (Mustang), over 50 ms | People reach 1819 for a moment and hold 963 for a second ([NHTSA](https://corpora.tika.apache.org/base/docs/govdocs1/255/255843.pdf)) |
| The tyre's own delay | Not in the model | 0.12 to 0.45 m of rolling, which is 4 to 17 ms at 60 mph |

No published times of cars for a step of the steering wheel were found.

## Turning circle

Up to 6.8 full steering meant a turn rate, which gave every road car a circle of 16 to 20 m at walking pace; real ones need 9.4 (Silvia) to 12.7 m (GT500), a Raptor R 15.2. Since 6.9 the wheels turn as far as each car's published circle from curb to curb asks for (`CIRCLE` in `physics/turning.js`, with sources; the GT40, GTD, AE86s, BMW and F1 car are estimates). The front wheels may turn further than the usual 35 degrees where that needs it (Silvia: 37). In the game most cars come out up to 11% wider than published; why was not looked into (the held rear wheels of a limited-slip differential may be it).

It only counts up to about 16 mph. Above, the tires set the limit: at 20 mph the Mustang's bend is 7 m, at 25 mph and more it is as before. Only on asphalt outside Drift: there the wheels turn 65 degrees anyway, and on dirt the lock was real already. After a change: `node --test app/test/turning.test.js app/test/road.test.js app/test/racing-line.test.js`, `node tools/steering.mjs --write`.

At high speed the lock is no limit any more either: up to 6.8 the F1 car ran out of steering above 130 mph, where its downforce holds 5 g. That had hidden a fault of the racing line: in a dip it counted the downforce as if the ground pressed it down harder too, and Degner at Suzuka looked 40 mph faster than it is. `lineGround()` now gives only the weight's share more grip there (`still`). The test driver's lap of Suzuka went from 95 s to 88 s; the real pole of 2025 was a little under 87 s.

## Turning the phone

Measured with a made-up phone that is turned within 0.2 s; a real phone's sensor and screen add their own delay, which cannot be measured here.

- **How far the phone leans back** changed the steering most. The game took the sideways pull of gravity for the angle, and that pull gets smaller the flatter the phone lies: full lock took 23 degrees upright, 33 leaned back by 45, 51 by 60. Now the pull is divided by the part of gravity that lies along the screen (`readGravity` in `input/tilt.js`), so it is 23 degrees up to a lean of 70. This counts in every mode, also Drift and dirt.
- **Smoothing.** A key or a thumb jumps from nothing to full, so the wheels follow with a delay (`soft` in `ROAD`). Two hands with a phone take time to turn it, as with a steering wheel, so the phone is followed four times as quickly (`tilt`, our own choice, asphalt outside Drift). Together with the quicker turn-in, half of the sideways pull at 60 mph comes after 75 ms in the GTD (167 before both changes) and 83 in the Mustang (225). The wheels never turn quicker than hands can.
- **Pushes.** Moving the phone sideways felt like a turn. Phones know their own movement from the gyroscope and it is taken away (`gravityOf`), where a phone reports it.
- A picture at 60 a second adds 8 ms, at 30 a second 25.

## Tested launches

Adam, Dec 25: "tcs acceleration figures should generally correlate to car and driver or other tested times", and "We could make them a squeak faster perhaps". So on asphalt every car has 2% more push and grip than its test needs (`QUICK` in `drivetrain.js`), and the tyres of a drive mode do not shorten a launch, in time attack and races as on the Drag Strip. Before, the Mustang did 2.6 s in time attack, on semi-slicks on top of a test that was already run on semi-slicks. Tyre and engine upgrades still count.

Seconds, traction control on, both with the clock started after 1 foot of rollout, as American magazines do ([Car and Driver's results leave out 0.2 s](https://germancarforum.com/threads/the-official-lap-times-thread-supertest-acceleration-track-battles-etc.67571/page-36) for the GT3 RS).

Since Dec 31 the Drag Strip is prepped and a burnout warms the tires, so its times are quicker than this table: `docs/drag-strip.md`. The column holds for plain asphalt with warm tires.

| Car | Tested 0-60, 1/4 mile | Who and what | Drag Strip | Time attack 0-60 |
|---|---|---|---|---|
| Mustang | 2.9, 10.8 | MotorTrend, 2026 Dark Horse SC, Track Pack. Car and Driver: 3.0, 10.8 | 2.77, 10.65 | 2.81 |
| Mustang GTD | 2.8, 10.6 | Car and Driver, 2025. MotorTrend: 2.7, 10.5 | 2.72, 10.43 | 2.76 |
| Mustang Mach 1 | 4.3, 12.6 | Car and Driver, 2021, six-speed manual, Handling Package. MotorTrend: 4.2, 12.6 | 4.25, 12.43 | 4.23 |
| Ford GT | 3.0, 10.8 | Car and Driver and MotorTrend, 2017 | 2.83, 10.63 | 2.87 |
| Corvette C8 | 2.8, 11.2 | Car and Driver, 2020 Stingray Z51 | 2.70, 11.08 | 2.73 |
| 911 GT3 RS | 2.7, 10.9 | Car and Driver, 2023 | 2.60, 10.77 | 2.63 |
| Raptor R | 3.6, 12.0 | Car and Driver, 2023, 700 hp | 3.45, 11.80 | 3.48 |
| Bronco | 6.2, 15.0 | Car and Driver, 2021 Wildtrak four-door, 2.7 V6 | 6.00, 14.60 | 6.02 |
| AE86 | 8.2, 16.0 | estimate. The UK Corolla GT with this engine: 8.6, 16.4 (Autocar, 1984), 8.7, 16.4 (Motor), probably from a standstill without rollout, which is 0.3 to 0.4 s here | 7.92, 16.13 | 7.95 |
| RB22 | 2.5 | estimate from typical F1 figures | 2.45 | 2.49 |

The AE86 has no traction control, so its tyres need their real grip. The fit to its times had given them 0.71 g for pulling away, against 1.16 g for braking, and had let all of the engine's 118 hp reach the road; without traction control it then spun its wheels up to 60 mph and needed 9.8 s. Now it has the grip of its stops and 73% of the power (losses, and the driver's weight), for the same times.

The GT40 the same way: the fit gave 0.94 g for pulling away against 1.09 g for braking, now it has the grip of its stops and 90% of the power. Floored on the drag strip it spins its wheels and takes 4.7 s to 60 mph; with a foot that keeps the tires at their best it takes 3.8 s, and 7.5 s to 100 mph. Its figures, 4.4 (estimate) and 8.0 (published), lie between.

The Mach 1 has 3% more launch grip on top (`HOOKS`): its shift to third falls just before 60 mph here.

## What can be seen

- **Wheels** each turn at their own simulated speed (`turn0` to `turn3` in the pose).
- **Black lines** (`render/rubber.js`) are as dark as the work the sliding rubber does on each metre of road: force x slip x the share of the contact patch that slides. How dark a given work looks is by eye. None on wet roads or grass.
- **Tyres** (`render/flex.js`) sink by the load on each wheel and are pulled back by its own brake force. Downwards after Rhyne's formula; along they are taken as 1.7 times as stiff as that and swing 30 times a second, both estimates. How they give is only drawn: it does not feed back into the grip.

## Our own choices, not measured

- The shape of the tyre curve (10% slip, 7 degrees, 80% left) is one for all cars. Real tyres differ.
- The rear tyres hold at least 2% more for their load than the front ones (`CHASSIS.settled`), also where width and weight say less: the next section.
- The numbers in `AIDS`: how early and how strongly each system answers. Makers do not publish theirs.
- The driver's hands: full steering asks for 1.1 times the limit, and the wheels are turned until the tyres have the slip for it. Counter-steer help acts only when the rear tyres slide. The wheels go past the angle of a steady bend within 0.06 s, not 0.25 as at first, and the hands feel whether the nose lags behind or comes round too fast (`hands`, `feel` in `ROAD`).
- The Corvette's launch asks for very sticky rear tyres (1.75 times the grip of its published stop), so it hardly spins its wheels with everything off.

## Rear against front (Dec 30)

Adam: "Grip cars do need to rotate as a part of their vehicle dynamics, more of a 4 wheel drift", with the steering wheel near its middle on the way in or out of a bend. Up to 7.0 the rear tyres of every car held 13 to 17% more sideways than the front ones for the load on them (`ROAD.rear`, a number of ours), so none did.

    rear = ((W2 / w2) / (W1 / w1)) ^ -0.2  x  c2 / c1,  at least 1.02

W: weight on an axle, w: width of its tyres as sold (`sizesOf()`), -0.2: how grip falls with load (`CHASSIS.sense`, "Tyre load" in `docs/suspension.md`), c: what is left of an axle's grip when the car leans in its skidpad test (`car0.cost.side`). It is worked out once for each car in `factory()` in `chassis.js`.

| | rear, up to 7.0 | now |
|---|---|---|
| Raptor R, Bronco | 1.16, 1.17 | 1.08, 1.11 |
| GT500, BEAMS coupe, Mach 1, AE86 | 1.15 to 1.17 | 1.08, 1.07, 1.06, 1.06 |
| Dark Horse and SC, BMW, Silvia | 1.13 to 1.16 | 1.05, 1.05, 1.04, 1.04 |
| F1 car, GTD | 1.15, 1.16 | 1.03, 1.02 |
| C8, GT40, Ford GT, both 911s | 1.14 to 1.17 | 1.02 (the least) |

**What it does.** A bend of 40 m, taken from 62 mph by a program that trails the brakes into it and gives gas on the way out, in eight ways. At its deepest the BMW stands 7 degrees across its way (4 before; the middle of the eight), the Silvia 6 (3), the BEAMS coupe 6 (4), the GT40 9 (3), the Mach 1 3 (2) and the C8 4 (3). The wheels of the first four are within 1.5 degrees of straight for 0.4 to 0.7 s on the way.

**The driver eases the wheel.** With only that, a phone tilted all the way spun the BMW, Silvia, GT40 and both AE86s, which have no stability control, at 50 to 100 mph, even when the gas only held the speed: a front tyre that is turned further into a sliding car's bend only turns it round. A driver opens the wheel then. So does the counter-steer help now, which outside Drift so far only made the wheels follow the slide: from 0.8 times the slip at which the rear tyres hold best (7 degrees) it takes back what the player steers into the bend, at twice that slip all of it, times the setting (`ROAD.eases`; own choice, no published figure). All 18 cars at full tilt, 50, 70 and 100 mph, 90% help: no spin, 4 to 12 degrees without gas, 2 to 11 with, and 89 to 101% of the grip limit. With the help at 0% the BMW, the Silvia and the GT40 spin there, the AE86s from about 70 mph on: that is a car whose driver keeps the wheel turned.

While the gas spins the rear wheels it takes back less, 45% less at twice the wheelspin at which the tyres push best (`ROAD.powered`, own choice). Such a slide is the driver's own doing, and without this the help held it so well that the driver aids hardly mattered. A Dark Horse SC at 50 mph, 80% steering, full gas at once, no traction control, after 3 s: 34 degrees and still growing at level 1 of stability control, 17 at 3, 11 at 5, 10 at 7, 9 at 10 (7.0: spins, 25, 14, 11, 9). With every aid off, full tilt and full gas at 45 mph for 4 s: strong cars, the BMW and the GT40 spin, as in 7.0, the Silvia slides wider and wider (64 degrees; it stayed at 4 in 7.0), both AE86s stay below 11.

**Still so:** at the limit a car needs about 5% more at the back to hold its speed on the gas, since the engine takes part of the rear tyres' grip. Without stability control and with little help the rear lets go first in the BMW, the GT40 and the like.
