# Tandem: the other car

In Drift, OPPONENTS offers two kinds of run. *One, you chase*: the other car drives ahead. *One, you lead*: it follows the player as close to the door as it can. The drive mode is `tandem` for both; `save.gm.chased` says which one it is.

## Where things are

| File | What |
|---|---|
| `modes/tandem-door.js` | loads the rest with the first tandem run |
| `modes/partner.js` | puts both cars at the start, what the other driver sees of the player, contact, score, smoke, tire marks, lining up again after RECOVER |
| `modes/drift-car.js` | the car: forces, start, gears, nose, wheels, lean, brake lights |
| `modes/drift-plan.js` | the line of the course (`physics/drift-line.js`) as a smooth curve, the speed at each place, steering along it |
| `modes/lead.js` | drives ahead |
| `modes/chase.js` | follows |
| `modes/tandem.js` | v4.8's lead car on its rail, only for the recordings (`as48`), and the list of courses |
| `test/tandem-run.js`, `test/stand-in.js`, `test/drifter.js` | runs without a screen, and who sits in the player's seat in them |

## What was wrong

v4.8's lead car, still used up to 6.9, was moved along a rail with a target speed. It was at 40 mph 0.48 s after GO (3.8 g), changed between gas and brake 583 to 1,730 times a minute, and a touch gave it jumps of up to 114 g.

## How real runs go

- **Start.** The lead leaves within two counts of the light, the chase car may leave before it; the lead has to give "a chaseable lead run" and may slow down only in marked zones (Formula Drift, *2026 Judging Regulations* V1.3). "The chase driver lines up approximately 8 meters behind the lead car", both accelerate all the way to the initiation (Drift Masters, *Judging Rules 2026*). So: 130 units between the middles of both cars, 8 m from bumper to bumper.
- **Chasing.** The chase car starts to slide no later than the lead, stays close, copies angle, line, and the time of each change of direction (Formula Drift, as above). D1GP scores how it closes the gap and holds it; a light contact is no fault in itself, pushing the lead off line costs points (*2024 judging criteria*, P. 28 to 31).
- **How close.** Formula Drift's own report of the 2017 Atlanta top 32 tells of gaps from 9 car lengths down to one, then "rode his door". In the course drawings of Drift Masters the chase car sits at the lead's inside rear with about half a car's length of overlap in long outside zones, and falls back nose to door while both change sides.
- **How they do it.** Before a change of direction the chase driver drops back a little, because both cars are then in line and need the length of a car, and closes again afterwards; to catch up they use less angle. The two self-driving Supras of Toyota Research Institute and Stanford (2024) do the same: the chase car lets the gap grow at the lead's change of direction and closes it in the slide.

## The car

It has the player's car, tires, engine, gears, weight and drive (`physics/drivetrain.js`, `slideGrip()` in `physics/tyres-sim.js`). With grip *μ*, share of weight in front *f* and behind *r*:

- **Straight on**: push = min(engine in this gear, μ·TRACTION·g·r / (1 − μ·TRACTION·h/L)). The last part is the weight that leans on the rear axle; h is the height of the center of gravity, L the wheelbase. All four wheels count with all-wheel drive.
- **In a slide** the rear tires always use their full grip, wheelspin only turns it from sideways to straight ahead. With *p* the angle between their force and the way across the road, and *β* the angle of the car:
  - across = μ·g·(f·cos(p + β) + r·cos p)
  - along = μ·g·r·sin p
  - The front tires carry their share of the turning, or the car would spin; so more cornering leaves less push. This is the usual two-wheel ("bicycle") model with a rear axle at its friction limit, as in the drifting work of Stanford's Dynamic Design Lab (Goh, Goel, Gerdes, 2019).
- **Braking**: at most 95% of the grip that cornering leaves, √(1 − (across / most)²).
- **Time**: a tire needs 0.09 s for its force, the driver 0.22 s from no gas to full gas or to the brake, the clutch 0.4 s to take up a start. The nose turns no harder than the front tires can push on the wheelbase: μ·g / L.

μ comes from `slideGrip()`, what the tires push along the road from `pushShare()`, both in `physics/tyres-sim.js`. All of it follows from μ, so other tires, rain or another car change launch, corners, braking points and the gaps of the chase car by themselves. Tested with today's grip, with 55% of it, and with each car's real skidpad grip (the trial of `claude/project-thread-877kah`: 0 of 26 runs with a touch as lead, 1 of 26 behind a steady player, at 3 mph).

**Speed on the line** (`speeds()`): in each place √(most across / curvature), no quicker than the nose can swing (2.4 radians a second), then backwards with the brakes and forwards with the push that is left.

## The start

Both stand on the line, 100 m before the first slide or where the course gives room (`startOf()`), but not in a bend tighter than 25 m: at Irwindale the lap closes in one, and the car behind needed 3.3 s to 20 mph there instead of 2.5.

## The lead car

It leaves 0.15 to 0.35 s after GO with 95% of what the car has. Its pace follows the gap slowly (1.5 s), so nobody sees it: 98.5% of its plan with the player at its door, 87% at a normal distance, 66% when they lost touch. 150 m ahead it stops on the next straight and goes on when the player comes. When the player passes it, it follows them until they let it by.

## The chase car

- **Gap.** Each car is three circles, as for contact (`collide.js`). `behind()` works out how far back it has to be for 1 m of air (2 m with a player who drives unevenly), with the angles of both cars now and in the next 1.5 s, as the line of the course expects them. Side by side in a slide that is about half a car's length; nose to tail in a change of direction. So it drops back before the change by itself. Never further forward than the player's door.
- **Closing**: only as fast as it can stop closing again with the grip the corner leaves. When it has to brake at the limit in a corner, it gives up to 22% of its turning for that and runs a little wide.
- **Angle**: the player's, and how it changes, with 0.12 s of foresight; at most 57 degrees. Further back 40% of its own, which is quicker.
- **Speed**: its plan, or as fast as the player went at the same place, who has the same car.
- **Trouble**: when the player spins, stops or comes off a wall, it brakes and steers round the side with more room, looking at where they will be. When it has passed them, it lets them by at the edge of the road.
- **A player who crosses the road**, rolls back or drives on a part of the course beside this one: `wayOut()` looks two seconds ahead at six ways (on or braking, straight or to a side) and takes the one that leaves most room.

## Results

`node tools/tandem-bot.mjs`, 40 s a run, Dec 30:

| Player ahead | Runs | With a touch | Within 3 m of the car |
|---|---|---|---|
| steady (1.6 m of wandering, uneven angle) | 196 | 0 | 82% of the time (median run) |
| brakes hard without warning | 196 | 0 | 80% |
| spins to a stop every 12 s | 196 | 1, at 2 mph | 58% |
| the game's driving model steered by `drifter.js`, which runs 5 to 20 m wide and hits walls | 196 | 38, all but one within 4 s of the player hitting a wall or spinning, most at 9 to 18 mph | 8%, median 9 m |

All 14 rear-drive cars on 14 courses. Up to Dec 30, 06:00 UTC, the table said that spins end in touches of 10 mph: the simulated player drove off backwards into the standing car. A contact of the player with a wall was also counted when the other car was beside it.

Lead car: 0 to 40 mph in 3.4 s after GO in the Mustang and 3.7 s in the AE86, the player's own car needs 3.3 and 3.8; 7 to 28 changes between gas and brake a minute; at most 1.7 g on the clear courses.

## Own choices

The share of grip for closing (0.18), dropping back (0.125) and steering round (0.4), the times of the drivers, the paces of the lead, 1.1 m further inside than the player. They were set by the runs above. The player's car counts 2.5 times as heavy in a touch, so that a tap does not end the run.

## After a change

    node --test app/test/tandem.test.js app/test/rivals.test.js app/test/crash.test.js
    node tools/tandem-bot.mjs                 # all courses with two cars, 25 s
    node tools/tandem-bot.mjs all all steady  # all cars, a minute
    node tools/tandem-bot.mjs all mustang line  # does anything stand in the way of the line? After a change to the line or to what stands beside a course
    node tools/drive-next.mjs modes

## Sources

- Formula Drift, 2026 Judging Regulations V1.3: formulad.com/rulebook
- Drift Masters, Judging Rules 2026: dm.gp/media/3qjdda3v/judging_rules_2026.pdf
- D1 Grand Prix, judging criteria 2024: entry.d1gp.co.jp
- Formula Drift, Atlanta top 32 play by play, 2017: news.formulad.com/2017/behind-the-scenes/formula-drift-atlanta-top-32-play-by-play-by-driving-line/
- Toyota Research Institute and Stanford, tandem drifting by two self-driving cars, 2024: medium.com/toyotaresearch; ASME, magazine.asme.org
- J. Goh, T. Goel, J. C. Gerdes, *Toward Automated Vehicle Control Beyond the Stability Limits: Drifting Along a General Path*, Journal of Dynamic Systems, Measurement, and Control, 2020
