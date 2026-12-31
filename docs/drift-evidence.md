# How real are the drifts? (Dec 30)

Adam: "Provide evidence that the physics are realistic in terms of drifting." This compares Drift on asphalt, with real grip (`V70`), the counter-steer help as caster, the real resistance to turning and side changes from tyres and steering alone, with published measurements of real cars. 6.9 as released still has the 1.8 g tyres and is not covered.

**In short:** a held drift comes from the tyres alone and matches the real cars. Changing sides takes about as long as on a real car and, since later that day, comes from tyres, weight and steering alone too. Along the way of two nearly stock cars on film our cars stay within a foot and 2 to 6 degrees on average (section 5). The list of what is not real is at the end.

![Six held drifts and the side changes, measured and in the game](drift-evidence.png)

## 1. The same drift, all help off

Source: Djeumou et al., [One Model to Drift Them All](https://proceedings.mlr.press/v270/djeumou25a.html), CoRL 2024, Toyota Research Institute: a Toyota Supra and a stock Lexus LC500 drifting by themselves on asphalt, dry and in heavy rain. Their angle, speed, turning, steering, wheel speed and torque were read from the lines of the paper's figures.

How: the real car's mass, wheelbase, track, weight distribution and resistance to turning go into our tyres. A plain controller holds the measured speed and angle. All help is off. The grip is set so that the car corners as hard as the real one did. Steering and wheel speed are then what our tyres say, and nothing was fitted to them.

| Drift | Speed, angle, cornering | Steering, real and ours | Rear wheels turn at, real and ours | Grip that took |
|---|---|---|---|---|
| Lexus, circle of 24 ft | 17 mph, 34 degrees, 0.77 g | 17.6, 17.3 degrees | 28.5, 27.6 mph | 0.88 |
| Lexus, other tyres | 16 mph, 37, 0.71 g | 21.0, 20.0 | 27.7, 27.7 | 0.82 |
| Lexus, circle of 61 ft | 26 mph, 37, 0.75 g | 26.9, 27.2 | 40.2, 39.4 | 0.82 |
| Lexus, heavy rain | 15 mph, 37, 0.56 g | 22.4, 21.2 | 25.7, 25.1 | 0.65 |
| Supra, circle of 33 ft | 20 mph, 41, 0.82 g | 27.5, 27.1 | 33.3, 33.1 | 0.90 |
| Supra, figure eight | 27 mph, 40, 0.83 g | 28.2, 30.1 | 41.7, 41.2 | 0.89 |

All six are within 2 degrees of steering and 3% of wheel speed.

- **Could it have failed?** Yes. With 6.9's extra 22% of grip in front the same controller could not hold two of the six. With v4.8's tyres (25% extra in front, 74% of the grip left when sliding) the wheels turn 12 to 71% too fast.
- **Without setting the grip**, with the Lexus' published skidpad figure of 0.93 g ([Car and Driver, quoted here](https://www.clublexus.com/forums/lc-model-2018/859042-c-and-d-numbers.html)), steering stays within 2.6 degrees, but the car corners 5 to 13% harder than the real one.

## 2. The direction of the forces, without any tyre model

A tyre that slides pushes straight against the way it slides (the friction circle). Newton's laws give the force on the real rear tyres from the measured motion alone. Its direction equals the direction in which they slid within 2 degrees on asphalt (47 and 47, 50 and 50, 49 and 48). That is the rule our tyres follow. The sliding rear held 0.90 to 1.05 of what the front held, 0.97 in the mean; ours holds 0.98.

## 3. A held drift in the game, help on

AE86 BEAMS coupe at 80 and 90% counter-steer help, 0.85 g tyres:

| | Game | Real cars |
|---|---|---|
| Angle held | 29 to 46 degrees | 34 to 41 above; up to 40 for [Stanford's DeLorean](https://ddl.stanford.edu/publications/conference-proceeding/controller-automated-drifting-along-complex-trajectories) (16 to 28 mph); 34 for an [AMG GT 63 S](https://arxiv.org/pdf/2606.27914) |
| Counter-steer | 22 to 38 degrees | 18 to 28 |
| Rear wheels against road speed | 1.5 to 1.75 times | 1.53 to 1.77 |
| Cornering, share of the tyres' grip | 85 to 93% | 76 to 83% of the skidpad figure (Lexus) |

- The help only steers, as caster does. (Up to this morning's build it also turned the car itself, at most 6% of what the front tyres do in these drifts.)
- Energy adds up: in 2 s the engine gives the wheels about 200 kJ. What that becomes in speed, tyre sliding and air drag agrees within 0.5 kJ, so nothing pushes the car in secret.
- Dark Horse, Silvia S13 and BMW 525i give the same picture (86 to 94% of their grip).

## 4. From one side to the other

Adam: "let's work on the transition thing". From 30 degrees on one side to 30 on the other, at about 30 mph:

![24 side changes of the real Supra, the game before and now](side-changes.png)

| | Real Supra, 24 times | BEAMS coupe, 6.9 | With hands only | Now, when the wheel may be let go |
|---|---|---|---|---|
| Time | 0.95 to 1.23 s, once 1.55 | 0.83 to 0.96 s | 1.02 to 1.23 s | 0.87 to 1.11 s |
| Fastest turning | 1.4 to 1.8 rad/s | 1.55 to 1.75 | 1.35 to 1.5 | 1.5 to 1.7 |
| Swings on to | 35 to 51 degrees | 41 to 46 | 36 to 44 | 36 to 42 |
| Front wheels turn at most | 57 to 108 degrees a second | 230 to 390 | 115 | 119 to 133 |
| Turned by | tyres | tyres, and for 40% of the time the game (`calmed()`), as hard as the front tyres can | tyres | tyres |

80 and 90% help, 60 and 80% steering to the other side. Dark Horse SC: 0.82 to 0.99 s, Silvia S13: 0.93 to 1.19 s, wheels up to 143 degrees a second. The picture above shows the state with hands only.

- **What the real driver's wheels do.** Through all 24 side changes the front wheels point within 7 degrees of the way that the front axle moves (in the mean of all). That is what caster does by itself, and what the first part of `wheelAngle()` stands for.
- **What was missing.** With nothing else the steering came too late once the game no longer slowed the swing: with real hand speed the car spun in 6 of 24 hard flicks. A driver opens the wheel before the car has arrived. So a swing faster than 30 degrees a second is now met by where it will be in 0.25 s (0.35 until the wheel could be let go). These two numbers are ours, chosen for the time and the reach of the real side changes; larger ones make it slower, smaller ones bring the spins back.
- **Hands.** Hands turn the front wheels at most 115 degrees a second. NHTSA's test drivers reached 1,819 degrees a second at the steering wheel for a moment, 1,340 over half a second and 963 over a whole one ([Forkenbrock and Elsasser, DOT HS 809 875](https://corpora.tika.apache.org/base/docs/govdocs1/255/255843.pdf)); at 15.5 to 1 that is 117, 86 and 62 at the wheels. But they held the wheel, and the Supra was steered by a computer through a motor. Neither shows a driver who lets go.
- **Letting go.** Adam: "fast transitions can be done by letting go of the steering wheel having the castor/self steer/throttle lowering/tires gripping up handle the dynamics of it". So beyond the hands the front tyres turn the wheels, by their force, the car's caster and the inertia of wheels and steering wheel: "When the driver lets go" in `suspension.md`.
- **A hidden shove.** Letting go of the handbrake on the gas counted as a clutch kick, and that turned the car by up to 50 degrees a second at once; four tyres need 0.15 to 0.2 s for that. It caused the only spins left (a hard handbrake pull at 50 mph). Now it is only in the clutch pedal. The engine's own swing is still there after both.
- **Result.** 14 rear-drive cars, 72 hard entries and flicks each, 2 to 60 mph, at 70, 80, 90 and 100% help: no spin in 4,032 runs, furthest round 64 degrees at 70% and 46 to 51 from 80% on (52 to 56 before). With the wheel that may be let go: again no spin, 66 at 70%, 45 to 55 from 80% on. A made-up slow hand (0.2 to 0.3 s late) that changes sides every 2.5 s misses the angle it wants by 6 to 7 degrees, before 10 to 11.
- **What it costs.** A slide begun with the handbrake reaches 25 degrees 0.15 s later, without the shove. At 60% help and less a car spins when the player floors it with full steering and does not counter-steer; before, the game held it at 70 degrees. The simple drift bot runs wide 165 instead of 141 times in 84 runs on Ebisu Minami; on Dearborn Depot never, on the small Detroit courses as often as before.

## 5. Two nearly stock cars on film

Adam: "Do you have a comparison video of relatively stock cars drifting on transitions and can you re create and compare side by side with some of our cars?" The video is in the project files, `drift-evidence/films/`, with the measured ways, the drives and the scripts; pictures from the films are not in this repo.

| Film (both Creative Commons Attribution) | Car | Used |
|---|---|---|
| Alexander Lopez, [Team Orange Drift School day Transition practice](https://www.youtube.com/watch?v=PvxNJXcAgj0) | Toyota Mark II (JZX100), a street car, lowered, other wheels | 2.8 to 12.1 s, 7 to 26 mph, three side changes |
| Abdullah Khaled, [Ford Mustang v6 drift , figure 8 2016](https://www.youtube.com/watch?v=B8ZwzD7ziPo) | Ford Mustang V6 of 2016, stock but for exhaust and air filter | 11 to 23.7 s, a figure eight of 15 x 11 m, 5 to 18 mph |

**How it was measured.** What stands still in the pictures gives the way the camera turned and zoomed. A 3D car of the right size is laid over the real one in every picture until outline and lamps fit, on ground that is found from the same pictures. Scatter from picture to picture: 5 cm across, 15 cm along the view, 0.7 degrees of heading. The scale comes from the car's length; the cones beside the Mark II then are 66 cm tall, 70 is usual in Japan, so distances and speeds may be 5% off.

**The same drive in the game.** A program moves the player's controls (steering, gas, brake, handbrake) and tries what brings our car closest to the real one's place and heading. Nothing else moves it.

| Off on average | 80% help | 50% | 20% |
|---|---|---|---|
| BMW 525i behind the Mark II | 0.34 m, 7 degrees | 0.34 m, 4 | spins once |
| Silvia S13 behind the Mark II | 0.32 m, 5 | 0.26 m, 3 | spins once |
| Mustang Mach 1 behind the V6 | 0.39 m, 7 | 0.21 m, 6 | 0.15 m, 3 |
| AE86 BEAMS behind the V6 | 0.62 m, 9 | 0.29 m, 6 | 0.17 m, 2 |

- **The help is what holds our cars back**, not the tyres: at 80% they do not go round as far as the Mustang in its tightest turn, where it stands 70 degrees across its way at 6 mph. That is on purpose, it is what keeps a player from spinning.
- **Side changes of the Mark II**, from 30 to 30 degrees: 1.25, 1.52 and 1.01 s. At 50% help the BMW takes 1.51 and 1.27 for the last two, the Silvia 1.57 and 1.12. Ours come into the first one slower (20 instead of 24 mph) and with 27 instead of 33 degrees.
- **Its front wheels** were read from the shape of the rim in 30 pictures of the last side change (the same reading gives 0 to 3 degrees for the rear wheels, which do not steer). They go from 42 degrees to 20 on the other side and never point further than 6 degrees from the way the front axle moves, 1 in the mean, 3 of scatter. So they nearly stand still while the car swings round over them, as Adam says. They turn at 80 to 93 degrees a second at most, the car at 106. Ours are up to 11 degrees off there, because the program steers into the swing to keep up.
- **The Mustang's front wheels** are harder to see: roughly 100 to 130 degrees a second.
- Not the same cars: the V6 has 300 hp, our Mach 1 480; the Mark II has about 280 (280 PS from the factory), our BMW 189 and the Silvia 205. Our tyres smoke much more than the real ones at 10 to 20 mph.

## 6. Slides of 10 to 25 degrees

Adam, about a chart of the slide that each tilt of the phone holds at full gas: "Why does the data stop basically below 25-30 degrees?" Measured on the skid pad with the BEAMS coupe, Mach 1 and Silvia alike; nothing was changed.

- **The edge at 25 is ours, not the tyres'.** The chart holds the tilt still, and only beyond 25 degrees did the help steer more than the slide grows (`CATCH.from`, 15 since then), so only there a slide stayed by itself. With that number at 10 or 40 the lines begin at 15 or 41 degrees.
- **The tyres hold any angle for a driver who corrects.** Help off, 30 mph, BEAMS coupe: 15 degrees take 33% gas and 3 degrees of counter-steer, 25 take 41% and 15, 35 take 50% and 24, 43 all of it and 36. At full gas such a driver holds 10 to 25 degrees as well, but not the speed: from 30 to 58 mph in 6 s at 15 degrees.
- **Why more angle takes more gas.** At a steady speed the pull on the car points across its way. The rear tyres push against their own slide, so their push along the car has to be about tan(slide) times their push across it. Shallow slides leave gas over, which makes the car faster or the wheels spin up and the slide deeper.
- **Real cars.** With steering and gas held still a real powerslide is unstable at nearly every speed, and drivers correct it all the time ([Edelmann and others, 2008](https://repositum.tuwien.at/bitstream/20.500.12708/65776/1/Edelmann-2008-Investigations%20on%20the%20powerslide%20of%20automobiles-am.pdf), an SUV on a wet circle of 50 m), with steering and gas about once a second ([2011](https://repositum.tuwien.at/bitstream/20.500.12708/66338/1/Edelmann-2011-Analysis%20of%20steady-state%20vehicle%20handling%20and%20driver%20behav...-smur.pdf)). Counter-steer and push both grow with the angle ([Binetti and others](https://www.research.unipd.it/bitstream/11577/3514061/1/SAE_WCX_Drifting_Binetti.pdf), calculated). No table of a real car held at 10 to 25 degrees was found, so the percentages of gas are not checked against one.
- **For a player.** A made-up phone player (0.25 s late, 4% shake) at 35 mph and 80% help misses 15 to 20 degrees by 4 to 6 in the BEAMS coupe, 25 to 40 by 1 to 2; at 90% help 15 to 20 by 2. The Silvia misses 15 by 8 and 20 by 3, the Mach 1 cannot stay at 15 and misses 20 by 2. At 80% less slide takes more tilt there. With the catch from 15 degrees on (tried on a copy only) 15 to 20 are missed by 2, a phone held still at full gas has 13 to 39 degrees instead of 29 to 46, and 40 is out of reach.

Chart and scripts: project files `drift-evidence/counter-steer-help/`.

## 7. Shallow slides and four-wheel drifts

Adam: "it's very difficult to get below 15* of slip ... it basically just snaps back", and grip cars should rotate until the steering wheel is near center, as in Spec Miata. Measured on 7.0. What came of it is built since (Dec 30): "Built" at the end of this section. All angles are the body's, at the middle of the car, between where it points and where it goes.

**Real cars**

| What | Angle | Source |
|---|---|---|
| Cornering at the limit, fast road car | 0.5 to 4.8 | calculated, [Binetti and others](https://www.research.unipd.it/bitstream/11577/3514061/1/SAE_WCX_Drifting_Binetti.pdf); every slide beyond is unstable |
| Formula student car on a lap | mostly under 5, peak 8.7; with torque vectoring 9.5 | measured, [Politecnico di Torino](https://webthesis.biblio.polito.it/34672) |
| Racing driver on a lap | front and rear slip within about 1 degree, short oversteer that is corrected at once | measured, [TUM](https://arxiv.org/pdf/2005.10044) |
| Slalom over a wet patch, electric Range Rover Evoque | 13.0 without, 3.1 with sideslip control by torque vectoring | measured, [Surrey and others](https://core.ac.uk/download/161100349.pdf) |
| Power slide of a sports car on ice | 13 to 20, corrected about once a second | measured, [Edelmann and others](https://repositum.tuwien.at/bitstream/20.500.12708/66338/1/Edelmann-2011-Analysis%20of%20steady-state%20vehicle%20handling%20and%20driver%20behav...-smur.pdf) |
| Drift | 34 to 41 | measured, section 1 |

So low angles are held by systems or by constant correction, as Adam supposed. Ferrari's Side Slip Control compares the angle with a target and works on engine torque and E-Diff ([Ferrari](https://www.newswire.ca/news-releases/the-ferrari-458-speciale-to-debut-at-frankfurt-512818611.html)); the angle in degrees is not published.

**Wheels straight in a bend.** Wheel angle = L/R + front slip - rear slip, so straight wheels need the rear to slip L/R more than the front. At 6 degrees in front, a wheelbase of 2.27 m and a bend of 60 m that is a body angle of about 7 (6 to 9 for other bends and tyres). Calculated: no measured angle of a Spec Miata was found.

**Ours outside Drift: not real.** At the limit the front slips 5.3 to 5.9 degrees, the rear 3.4 to 3.9, body 1.6 to 2.7. On the brakes into a bend and on the gas out of it the body reaches 2 to 4 degrees and the wheels stay 3 degrees or more from straight; a driver who corrects perfectly cannot hold any angle between 2 and 12 to 20. The cause is `ROAD.rear` in `road.js`: rear tyres hold 13 to 17% more than the front ones on every car (this page said 6 to 16 at first, which was too low for races and time trials). That was our own choice. By tyre widths, weight and lean it would be 2 to 8% for cars with the engine in front, 0 for the Ford GT and about -3% for the C8, GT40 and 911s (which got 2%, because makers tune for slight understeer; own choice), 8 to 11% for the trucks. Tried on a copy: BMW, BEAMS coupe, Silvia and GT40 rotate by 6 to 10 degrees with wheels near straight for 0.3 to 0.5 s, Mach 1, GTD and 911 hardly change; with all aids off Silvia, BMW, BEAMS coupe and 911 now slide out at full gas; in eight kinds of bends the BMW spins once instead of never, the others as before.

**Ours outside Drift, held by stability control: works.** Mach 1, 45 mph, full gas, traction control off: level 10 holds 9 degrees, 7 holds 11 to 12, 5 holds 14 to 16, 3 holds 20 to 23, off spins.

**Ours in Drift.** The tyres are at their best at 9.7 degrees of slip, so below about 6 degrees the car grips and from about 12 it slides. Between them it needs front tyres at full grip, front wheels about straight and gas within a narrow band (31% at 10 degrees, 40% at 15, 45% at 20, 51% at 25; 35 mph), and an error of 1 degree grows to 5 in 0.6 to 1.9 s. Real cars are unstable there too (Edelmann). What comes from us:
- The help only caught from 25 degrees on (`CATCH.from`, 15 since then). Below, less slide takes more tilt: 50% at 10 degrees, 31% at 15, 22% at 20, 13% at 25 (80% help). About half of that is the help, half the tyres.
- The welded differential is not it: open, clutch, race and welded differ by less than 2 degrees.

Catch from 15 degrees, growing over 35 to the same strength at 50, and 20 instead of 15 degrees of own steering, tried on a copy. How far a made-up phone player misses 15 / 20 / 40 degrees at 80% help and 35 mph:

| | Now | With it |
|---|---|---|
| BEAMS coupe | 5.9 / 3.6 / 1.0 | 2.4 / 2.9 / 2.9 |
| Silvia | 8.4 / 3.2 / 3.2 | 2.4 / 1.7 / 4.8 |
| Mach 1 | 12.3 / 2.4 / 0.9 | 4.5 / 2.9 / 2.7 |

At 45 mph the Mach 1 still loses 15 (missed by 10), and 10 stays out of reach for all. Full tilt at full gas still ends at 45 degrees. The drift bot at Dearborn Depot: 14 cars, 80 and 90% help, no spins before and after, 1 to 2% quicker with it. A catch from 10 degrees helped the BEAMS coupe but made the Mach 1 fall back into grip.

**Built.** Outside Drift: "Rear against front" in `docs/driver-aids.md`. With tyre widths and weight alone, cars without stability control spun as soon as the phone was tilted all the way, which the copy had not shown; so the help also takes back steering while the tail slides. In Drift: "Shallow slides" in `docs/suspension.md`. The 20 degrees of own steering are only there in a shallow slide, because the copy had missed that everywhere else they swing the cars out to 63 degrees.

Chart and scripts: project files `drift-evidence/slip-angles/`.

## What is not real

1. (Corrected.) The game slowed the swing beyond 28 degrees and eased the car back beyond 45 by itself. Only the clutch pedal still gives a shove (`v37Clutch()`).
2. (Corrected.) The front wheels turned at up to 230 to 390 degrees a second for a moment. Now only as fast as hands or the front tyres turn them.
3. Every car has 65 degrees of lock, what a drift angle kit gives: "65+ degrees" for the Silvia ([Wisefab](https://usa.wisefab.com/nissan-s13-front-v2-drift-angle-lock-kit-with-rack-relocation)). The Lexus has 30, the AMG 34, the DeLorean 38, the Supra 43. With their factory locks (33 to 37 degrees, worked out from the turning circles) our cars spin with full steering on the gas, because they slide at 40 to 46 degrees there; that is why drifters fit such kits. The player uses more than 45 degrees only for a moment, in a flick.
4. (Corrected.) Resistance to turning was about a third too high: 1.37 x mass x a x b. "Resistance to turning" in `suspension.md`.
5. Grip in a slide is probably about 10% too good for a car on road tyres (section 1). That rests on one car whose tyres the paper does not name, so nothing was changed. Drift tyres hold more: a Falken S13 at Irwindale is reported at over 1 g ([MotoIQ](https://motoiq.com/revenge-of-the-nerd-end-of-the-fd-season-and-a-lesson-in-drift-car-dynamics)).
6. Drift moves 2% of the weight to the back (`presets.js`). Tyres do not heat up or wear.
7. Dirt is not covered. An Escort on loose dirt ([Velenis et al.](https://dcsl.gatech.edu/papers/cep10.pdf)) does not match our asphalt tyres: 15.7 instead of 12.5 degrees of steering, wheels 23% too slow. The dirt model was not compared.
8. No logs of a competition drift car were found, and nothing here was driven faster than 32 mph on a real car.

Estimates: height of the middle of the real cars (0.51 and 0.46 m). The paper's two rows of car figures seem to be swapped; the wheelbases show which is which.

Scripts and the values read from the paper: project files `drift-evidence/`.
