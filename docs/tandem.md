# Tandem: the other car

In Drift, OPPONENTS offers three kinds of run. *One, you chase*: the other car drives ahead. *One, you lead*: it follows the player as close to the door as it can. *Your kept lap*: a lap that the player drove and kept leads (below). The drive mode is `tandem` for all; `save.gm.chased` and `save.gm.taped` say which one it is.

## Where things are

| File | What |
|---|---|
| `modes/tandem-door.js` | loads the rest with the first tandem run |
| `modes/partner.js` | puts both cars at the start, what the other driver sees of the player, contact, score, smoke, tire marks, lining up again after RECOVER |
| `modes/second-car.js` | the car: the player's car a second time, on the same physics |
| `modes/driver.js`, `modes/imagine.js` | who sits in it: hands and feet, and how they think ahead |
| `modes/drift-plan.js` | the line of the course (`physics/drift-line.js`) as a smooth curve with its slopes and walls, the speed and angle to drive at each place |
| `modes/drift-limits.js` | what a sliding car can do at an angle, for those plans |
| `modes/lead.js` | what the driver of a lead car wants |
| `modes/chase.js` | what the driver of a chase car wants |
| `modes/tandem.js` | the list of courses, and the way in |
| `test/tandem-run.js`, `test/stand-in.js`, `test/drifter.js` | runs without a screen, and who sits in the player's seat in them |

## Your own lap as the lead car

Adam, Jan 1: "let the player keep and store a solid single lap run (they can choose the lap) and store it to use as a live Tandem (not a ghost necessarily) - Obviously the car won't be able to be pushed off it's course it'll have to be absolute, but that might be the best way to learn to follow". It stands beside the other two kinds and replaces neither.

| File | What |
|---|---|
| `physics/tape.js` | records every run in Drift on the tandem courses, 20 times a second: place, heading, front wheels, steering, gas, brake, handbrake, clutch. The last 20 minutes of a run, in memory only |
| `modes/tape-lap.js` | cuts laps at the line, closes one into a loop, turns it into text and back, and says what of the save belongs to the car |
| `modes/taped.js` | the lead car |
| `core/laps.js` | the storage: `frd_next_lap\|track\|id`, apart from the save. 5 laps on a track, 30 in all (`HERE`, `ALL`); the oldest makes room, which the page says before |
| `keeping.js`, `ui/keep-page.js` | KEEP A LAP in the pause menu and after a run, CHASE IT |

- **Absolute, but a real car.** It is `second-car.js` on the player's physics, fed with the steering and pedals of that lap, so wheelspin, smoke, springs, tire marks and brake lamps come by themselves. After every step it is put where it was on the lap (`driveTaped()`). So neither a hit nor a later change of tires or grip moves it. In a hit it weighs ten million times as much as the player (`WALL`), so only they are pushed.
- **Its own car.** Tune, parts, look and paint are kept with the lap (`setOf()`, `saveWith()`), whatever the player drives now. If they have deleted that car of their own since, the one they drive leads.
- **A loop.** The run is recorded on past the line, so the car passed the same places twice, at the start and at the end of the lap. `seam()` looks up to 15 s before and after the line for the 2 s in which both passes are most alike (no more than 7 m, 50 degrees and half the speed apart), and `closed()` goes from one over to the other there. A first lap from a standstill needs a few seconds past the line for that; until then the page says so. A lap with RECOVER in it is not offered.
- **From a standstill.** Both line up as with the other lead car. It pulls away on the way of the lap with 85% of its grip until it is as fast as the lap was there, and turns into the slide as it gets faster (`k`). After RECOVER it lines up 8 m in front of the player and waits for them.
- **It waits for nobody.** When it is 60 m ahead for 4 s the player is told about RECOVER. If it comes round from behind it drives through the player without touching (`through`), or it would push a car that has spun off the road like a wall.
- **Size.** 12 bytes for each sample, 16 letters in the storage: 19,200 letters for a minute. Places are exact to 2 mm.
- No clock, whatever the time of Drift says, so nothing of it goes to the online boards.
- Not there: laps on tracks without tandem, mountain roads and the player's own tracks; names for laps; sound of the lead car (no other car in the game has one).

Our own choices: 5 and 30 laps, 20 samples a second, the 85%, and that the page offers the lap without a spin that was sideways the longest. After a change: `node --test app/test/taped.test.js app/test/tandem.test.js`, `node tools/drive-next.mjs taped`.

## What was wrong

v4.8's lead car, still used up to 6.9, was moved along a rail with a target speed. It was at 40 mph 0.48 s after GO (3.8 g), changed between gas and brake 583 to 1,730 times a minute, and a touch gave it jumps of up to 114 g.

The first new one (Dec 30, never released) knew the grip, engine and brakes of the car, but was still moved: it chose a path, a speed and an angle within those limits, without a wheel or pedals. Adam saw it: "There are some movements that are not natural or impossible to replicate driving." Since then nothing moves the car but a driver.

## How real runs go

- **Start.** The lead leaves within two counts of the light, the chase car may leave before it; the lead has to give "a chaseable lead run" and may slow down only in marked zones (Formula Drift, *2026 Judging Regulations* V1.3). "The chase driver lines up approximately 8 meters behind the lead car", both accelerate all the way to the initiation (Drift Masters, *Judging Rules 2026*). So: 130 units between the middles of both cars, 8 m from bumper to bumper.
- **Chasing.** The chase car starts to slide no later than the lead, stays close, copies angle, line, and the time of each change of direction (Formula Drift, as above). D1GP scores how it closes the gap and holds it; a light contact is no fault in itself, pushing the lead off line costs points (*2024 judging criteria*, P. 28 to 31).
- **How close.** Formula Drift's own report of the 2017 Atlanta top 32 tells of gaps from 9 car lengths down to one, then "rode his door". In the course drawings of Drift Masters the chase car sits at the lead's inside rear with about half a car's length of overlap in long outside zones, and falls back nose to door while both change sides.
- **How they do it.** Before a change of direction the chase driver drops back a little, because both cars are then in line and need the length of a car, and closes again afterwards; to catch up they use less angle. The two self-driving Supras of Toyota Research Institute and Stanford (2024) do the same: the chase car lets the gap grow at the lead's change of direction and closes it in the slide.

## The car

`createSecondCar()` makes a second run (`newRun()` in `physics/session.js`) with the player's car and tune, and `stepSecondCar()` moves it with the player's own `physics/step.js`: tires, springs, engine, gearbox, counter-steer help, walls, hills. The only things that go in are steering, gas, brake, handbrake and clutch. `test/tandem.test.js` drives both cars with the same steering and pedals for 8 s through a flick, a slide, the handbrake and the brakes: they end up in the same place. The other driver has 90% counter-steer help and the automatic gearbox, whatever the player has.

## The driver

Thirty times a second they think ahead, as in model predictive control, which the self-driving drift cars of Stanford and Toyota use too:

1. `aims()` says where the car should be in 0.16, 0.32, 0.52 and 0.76 s: place, speed, angle. That comes from `lead.js` or `chase.js`.
2. `imagine()` drives a simple copy of the car (one tire for each axle, 50 steps a second, 55 millionths of a second for 0.76 s) with a way of steering and pushing the pedals: one now, one from 0.2 s on. It uses the tire curve and the steering rule of `tyres-sim.js` itself (`wheelAngle()`, `turnedTo()`), so a change there reaches the driver by itself.
3. The mistakes are counted (`DRIVER`: 0.3 m beside the line weighs as much as 1.4 m/s, 6 degrees, 25 cm too close to the other car or 10 cm to a wall) and the four numbers improved with two steps of the Gauss-Newton method. When the sum stays large, the driver also tries what every drifter knows (`MOVES`): handbrake, clutch-kick-like bursts of gas, a flick, lifting off.
4. Hands and feet take 0.11 s from the middle to the stop. A foot that comes off the gas rests before it brakes (`REST`). In that rest more or less pedal changes nothing, so `probe()` looks beyond it; without that the driver did not find the brake or the gas and fell behind.

What was meant for later is done when later comes (`turn`), or the driver puts the gas off for ever and the slide dies. The simple copy is wrong by about 1 m and 6 degrees after 0.76 s; the driver sees that a moment later and corrects, as people do. When the car stands across by more than 110 degrees both feet go in until it stops; if it then rolls backwards, the gas stops it, because the brake pedal is reverse gear there.

It takes about 0.3 to 0.55 ms for each step of the game on a cloud computer; not measured on a phone.

## The plan

What can a car do in a slide? With grip *μ*, share of weight in front *f* and behind *r*, *p* the angle between the force of the rear tires and the way across the road, *β* the angle of the car (`reach()`):

- across = μ·g·(f·cos(p + β) + r·cos p)
- along = μ·g·r·sin p

The rear tires always use their full grip in a slide, wheelspin only turns it from sideways to straight ahead; the front tires carry their share of the turning, or the car would spin. This is the usual two-wheel ("bicycle") model with a rear axle at its friction limit, as in the drifting work of Stanford's Dynamic Design Lab (Goh, Goel, Gerdes, 2019).

`speeds()`: in each place 92% of √(most across / curvature), more where the road leans into the corner, less over a hilltop where the car is light, no quicker than the nose can swing (2.4 radians a second); then backwards with the brakes, downhill earlier, and forwards with the push that is left. A slide uses all the grip there is, so a car that is slower than that falls to the inside and cannot hold a big angle; `angles()` therefore asks for less where the course gives no speed for it.

μ comes from `slideGrip()`, the push along the road from `pushShare()`, both in `physics/tyres-sim.js`: each car's own skidpad figure. Other tires, rain or another car change everything by themselves.

How large an angle the lead car aims for is in `SLACK`. It is the share of a car's grip that a corner has to ask for before it takes the whole angle of the line. Up to Dec 30 that was 80%, out of caution, and the lead drove the 14 courses with a plan of 17 degrees where the line has 38. With 50% (Mustang, 40 s on each course):

| | sideways | average angle | touches | walls |
|---|---|---|---|---|
| before | 60% | 16° | 0 | 0 |
| now | 70% | 20° | 0 | 0 |

The AE86 went from 60% and 16° to 67% and 20°. On the newest steering it is 71% and 21° for the Mustang, 69% and 20° for the AE86. *Sideways* counts the parts of the course where the line asks for a slide, and slides over 11 degrees. Two richer ways did no better, so they are not in the game: working out from the engine's power how gently a car can turn at an angle, and trying all speeds and angles at each place (dynamic programming), which slowed the lead so much in tight bends that a player ran into it on 5 of 14 courses with an AE86. The chase car keeps the careful numbers: with the larger ones it touched on 4 courses. So does the lead where a wall, lamp or motorhome stands within 4 m of the outside, and 80 m before; without that its tail met a street lamp at Michigan Central on most laps.

## MotorLand SP, the training course

Track `motorland`, the real circuit near Hachinohe, Japan, which Assetto Corsa's Drift track is modeled on ([overtake.gg](https://www.overtake.gg/downloads/motorland-sp.9871/)). 1,064 m along the middle of the lap, mostly 7 to 10 m wide, 26 to 57 mph on the line. `tools/survey/motorland.py` says where road and heights come from.

**Which way real cars go.** Read off GSI's aerial photo: the darkest rubber across the road, every 2 m of the lap (`DRIVEN` in `physics/judged-courses.js`). It takes the same way round as the line that the circuit's own staff draw with arrows on their map (film of Aug 2021, youtube.com/watch?v=zyuPYdM6GbQ, 2:37 to 5:20), and as ours. Ours lies 2.0 m from the rubber in the middle, 5.5 m at most, nearly always further outside. No source was found that gives speeds or angles there. The staff mark a clip at the inside where the south hairpin ends; the judged run has it since.

**Which line the bots do best** (lead, 60 s, six runs each, before the rubber was evened out):

| | our line | halfway | rubber |
|---|---|---|---|
| Mustang | 72% ± 1 | 76% ± 7 | 72% ± 6 |
| AE86 | 66% ± 5 | 69% ± 5 | 68% ± 3 |
| Silvia S13 | 66% ± 4 | 71% ± 2 | 69% ± 5 |

The difference is hardly larger than the scatter. Halfway, with the rubber evened out over 14 m, was the only one without a touch or a wall in all 18 runs, so the bots take that (`driven()`). The judged zones stay at the edge, where judges put them.

**Where slides end.** The line has 45 mph stretches that are nearly straight: the run-up, the way up to the oval, the east side. A car at an angle turns with all the grip it has, so on a straight it can only sway from side to side (manji) or straighten up. Our bots straighten up. The share of grip that a 35 degree slide needs at least, and what is then left to push: Mustang .49 and .32 at 25 mph, .67 and .23 at 45, .85 and .08 at 75; AE86 .90 and .01 at 45, less than nothing at 55. So a stock AE86 cannot hold that angle above about 45 mph, and long fast bends in a row are beyond stock cars.

## How much counter-steer help the other driver needs

The bot has 70% (`OWN` in `modes/second-car.js`), whatever the player has set. Up to Dec 30 it had 90%, as the player's setting starts. MotorLand SP with its walls, 60 s, three runs each with the Mustang and two with the AE86, on the steering of Dec 30 where only the tires turn the car (`docs/drift-evidence.md`, section 4). *Behind* also says how long it stayed within 3 m of the player:

| Help | Mustang ahead | Mustang behind | AE86 ahead | AE86 behind | Went wrong |
|---|---|---|---|---|---|
| 90% | 72%, 22° | 53%, 16°, 55% | 66%, 18° | 44%, 12°, 26% | nothing |
| 60% | 72%, 24° | 55%, 18°, 52% | 64%, 20° | 48%, 14°, 34% | nothing |
| 30% | 70%, 25° | 55%, 18°, 37% | 58%, 18° | 42%, 12°, 16% | 2 spins, 7 walls, 2 touches |
| 0% | 42%, 12° | 44%, 12°, 2% | 44%, 11° | 50%, 15°, 0% | 7 spins |
| 0%, wheels turn as far as the lock | 59%, 20° | 45%, 16°, 20% | 53%, 17° | 34%, 10°, 9% | 2 spins, 2 walls, 6 touches |

With the let-go wheel, at 90% and means of three starts: 74% at 24° and 51% at 16° (within 3 m 52% of the time) for the Mustang, 67% at 20° and 50% at 14° (40%) for the AE86, nothing went wrong.

So it needs help, but not all of it: 60% does as well as 90%. At 0% full steering turns the wheels only 15 degrees above 27 mph (`DIN` in `tyres-sim.js`), and a slide of 30 degrees needs more. With the whole lock it still spins now and then. The likely reason, not tested by itself: it thinks again 30 times a second and the help works in every step. On the steering before that, where the game itself slowed a car's turning and the wheels turned as fast as asked, a Mustang without help and with the whole lock did as well as with 90%.

**Why 70%.** Since the help catches a slide from 15 instead of 25 degrees, 90% was too much for the lead. On Ebisu Nishi a long wide bend, where the line has a 34 degree slide from 53 down to 40 mph, comes before a hairpin. The caught slide did not end where the driver wanted it to: the car was 11 mph slower than planned, went to full gas, reached the hairpin 8 mph too fast and ran wide. It takes the driver longer to steer out of what the help holds. On all 15 courses, 40 s, four starts each, runs in which the lead hit something:

| Help | Mustang | AE86 | touched by the player behind |
|---|---|---|---|
| 90% | Ebisu Nishi 4 of 4 | none | 3 |
| 70% | Ebisu Minami 1 of 4 | none | 1 |
| 60% | Ebisu Minami 1 of 4 | none | 1 |
| 70%, and room to outside walls (below) | none | none | none |

It slides as much of the way as before: 72% (Mustang) and 67% (AE86) instead of 73 and 68. As chase car nothing changes either, see the table under "Results".

**With a factory car's steering lock.** Every car turns its front wheels up to 65 degrees in Drift, what a drift angle kit gives; from the factory it is 33 to 37 (`docs/drift-evidence.md`, "What is not real"). The lead car on MotorLand SP with 35, means of three starts of 60 s: Mustang 60% of the way sideways at 20 degrees instead of 73% at 23, AE86 54% at 17 instead of 67% at 19. In those six runs it touched the player three times and a wall three times, with 65 degrees never. So the tandem car always has the kit, also when the player takes theirs off (`docs/drift-mode.md`).

## The start

Both stand on the line, 100 m before the first slide or where the course gives room (`startOf()`), but not in a bend tighter than 25 m: at Irwindale the lap closes in one, and the car behind needed 3.3 s to 20 mph there instead of 2.5.

## The lead car

It leaves 0.15 to 0.35 s after GO. Its pace follows the gap slowly (1.5 s), so nobody sees it: all of its plan with the player at its door, 95% at a normal distance, 85% when they lost touch. A lead that begins a slide too slowly is slow all the way through it, so at the end of what it thinks ahead it counts double if it is too slow (`slow`). 150 m ahead it stops on the next straight and goes on when the player comes. When the player passes it, it follows them until they let it by.

## The chase car

- **Gap.** Each car is three circles, as for contact (`collide.js`). `behind()` works out how far back it has to be for 1 m of air (2 m with a player who drives unevenly), with the angles of both cars now and in the next 1.5 s, as the line of the course expects them. Side by side in a slide that is about half a car's length; nose to tail in a change of direction. So it drops back before the change by itself. Never further forward than the player's door.
- **Closing**: like a door with a good damper: quickly while the gap is large, without overshooting at the end, and never faster than it can stop closing again with the grip that the corner leaves.
- **Angle**: the player's, and how it changes, with 0.3 s of foresight; at most 57 degrees. Further back 40% of its own, which is quicker.
- **Line**: the player's, 1.1 m further inside, more while it is too far back: the shorter way round brings it closer. Before a narrow place it comes back in time, whatever the player did, and where a wall stands outside the corner it stays 0.8 m inside the course's line.
- **Speed**: up to 20% more than its plan while it is close, or as fast as the player went at the same place, who has the same car; less where a wall stands outside the corner.
- **Contact**: where the player's car will be in each of the four moments is one of the things the driver steers clear of.
- **Trouble**: when the player spins, stops or comes off a wall, it brakes and steers round the side with more room, looking at where they will be. When it has passed them, it lets them by at the edge of the road, or waits where it is if that is out of their way.
- **A player who crosses the road**, rolls back or drives on a part of the course beside this one: `wayOut()` looks two seconds ahead at six ways (on or braking, straight or to a side) and takes the one that leaves most room.

## Results

Fairlane, Ridge Run and Tsukuba are no tandem courses since Dec 31, the tables below are from before.

`node tools/tandem-bot.mjs`, 40 s a run in the Mustang on all 15 courses, Dec 30, with the tires' real grip and the steering wheel that may be let go (`docs/suspension.md`):

| Player ahead | Runs with a touch | Within 3 m of the car (middle run) |
|---|---|---|
| steady (1.6 m of wandering, uneven angle) | 0 of 15 | 58% of the time |
| brakes hard without warning | 2 of 15, at 3 and 4 mph | 47% |
| spins to a stop every 12 s | 5 of 15, at 1 to 9 mph | 34% |
| the drift bot of `drifter.js`, which runs 5 to 20 m wide and hits walls | 0 of 15 | 8% |

While both slide there are about 2.8 m of air between them, and the angle is within 8 degrees of the player's. The Burn Yard is the hardest: 20 mph bends one after the other, both cars at their limit, 4 to 6 m of air. The 13 other rear-drive cars on 2 or 3 courses each: 68 runs, one light touch, no spin (on the steering before).

One start says little: the same setting touches in one run and not in the next. So the numbers of `CHASE` and `DRIVER` are judged on 240 runs of 20 s: 15 courses, Mustang and AE86, eight different players ahead who wander and twitch (`who` in `test/tandem-run.js`). With the let-go wheel, how many touch, how many hit something beside the road, how much of the time it is within 3 m (Mustang, AE86):

| | touches | walls | within 3 m |
|---|---|---|---|
| before the let-go wheel | 2 | 12 | 51%, 31% |
| with it, nothing else changed | 9 | 12 | 51%, 30% |
| the air to the player's car counts more (`air` 0.15, all of `room`) | 1 | 12 | 50%, 28% |
| and inside the line where the outside has a wall (`wall`) | 4, at 0 to 13 mph | 0 | 51%, 31% |
| the counter-steer help catches from 15 instead of 25 degrees, nothing else changed | 5, at 3 to 6 mph | 0 | 50%, 29% |
| 70 instead of 90% help for its driver, and the room to walls begins gradually | 6, at 1 to 5 mph | 0 | 49%, 28% |

On MotorLand SP for 60 s, four starts each, with 70% help for its driver: ahead 72% at 23° (Mustang) and 64% at 19° (AE86; 62 to 70% from start to start), behind 53% at 16° and 45% at 13°. With 90%: ahead 74% at 23° (Mustang) and 71% at 21° (AE86), behind 54% at 16° and 42% at 12°. Behind the player the AE86 slid 50% at 14° before. The help is what does it: caught from 25 degrees again it is 50%, whatever the driver does. It wants the player's angle and gets less, because the same steering now gives shallower slides. Told to want 15 or 30% more angle than the player it slid 47 and 49% of the way, but fell back on all courses (within 3 m 45% and 42% instead of 50% for the Mustang, 25 and 21% instead of 29% for the AE86), so it still copies the angle as it is. Sliding more or less while it closes a gap (`CATCH` 0.25, 0.55), and other weights and a longer look ahead brought nothing that lasted over all courses. Careful with `DRIVER`: the player of the tests (`test/stand-in.js`) is the same driver, so a change there also changes who is followed.

Lead car, on 15 courses with MotorLand SP: no touch, nothing hit (Mustang and AE86, 40 s, four starts and players each). 20, 40 and 60 mph after 1.8, 3.0 and 4.3 s in the Mustang, the player's own needs 2.0, 3.2 and 4.5 with a careful foot. 15 to 51 changes between gas and brake a minute, most on the Burn Yard (34 to 51 from start to start), 1 m beside its line on average. With its smaller angles before, 52 runs with the other cars had no touch either; not repeated since.

At Ebisu Minami its tail used to hit the barrier behind the crest in nearly every run as chase car: the wall stands 1 m beside the asphalt there, and it copied how wide the player went. Slower speeds and earlier braking did not help, keeping 0.8 m inside the line did. As lead car the Mustang had the same trouble at the marker posts 3 m beside the line, before the hairpin there: 6 of 8 runs, also with the help as it was before. It keeps the same room now (`inside()` in `drift-plan.js`), and none of them hits. The room begins and ends over about 12 m: with a step in it the lead changed between gas and brake 48 instead of 33 times a minute at the Burn Yard, now 32.

## Own choices

What counts as one mistake (`DRIVER`), the moves they try, the share of grip for closing (0.18), dropping back (0.125) and steering round (0.4), the paces of the lead, 1.1 m further inside than the player, 92% of the grip for the plan. They were set by the runs above; so were `SLACK` and the 80 m. The player's car counts 2.5 times as heavy in a touch, so that a tap does not end the run.

## After a change

    node --test app/test/tandem.test.js app/test/rivals.test.js app/test/crash.test.js
    node tools/tandem-bot.mjs all mustang lead,steady # all courses, 30 s; without names every kind of run with two cars, 3 min
    node tools/tandem-bot.mjs all all steady  # all cars, 4 min
    node tools/tandem-bot.mjs all mustang line  # does anything stand in the way of the line? After a change to the line or to what stands beside a course
    node tools/drive-next.mjs modes

## Sources

- Formula Drift, 2026 Judging Regulations V1.3: formulad.com/rulebook
- Drift Masters, Judging Rules 2026: dm.gp/media/3qjdda3v/judging_rules_2026.pdf
- D1 Grand Prix, judging criteria 2024: entry.d1gp.co.jp
- Formula Drift, Atlanta top 32 play by play, 2017: news.formulad.com/2017/behind-the-scenes/formula-drift-atlanta-top-32-play-by-play-by-driving-line/
- Toyota Research Institute and Stanford, tandem drifting by two self-driving cars, 2024: medium.com/toyotaresearch; ASME, magazine.asme.org
- J. Goh, T. Goel, J. C. Gerdes, *Toward Automated Vehicle Control Beyond the Stability Limits: Drifting Along a General Path*, Journal of Dynamic Systems, Measurement, and Control, 2020
