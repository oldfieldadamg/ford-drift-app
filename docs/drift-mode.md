# What makes a car drift

One switch for everything that belongs together: `driftOn()` in `physics/drift-mode.js`. Adam, Dec 30: "Make sure drift mode is the trigger for the angle/drift physics, or when having a custom setup that if the physics are at all different (hopefully it's just angle kit) that we can toggle the angle on".

## The rule

A car drives as a drift car

1. in the Drift game type, tandem and Practice with Drift handling included, whatever drive mode or tune it has;
2. with the Drift drive mode, or a tune made from it, in a time trial, race, cruise or practice;
3. with any other drive mode or tune whose switch "Angle kit" (GARAGE, Tuning, Tune) is on.

Then all of this is so, and otherwise none of it:

| | drift | not |
|---|---|---|
| tires, steering and counter-steer help | `tyres-sim.js` | `road.js` |
| most angle of the front wheels | 65 degrees | 35, or what the car's turning circle needs |
| Ackermann, with the kit | the player's slider in degrees (GARAGE, Tuning), 0 to start with: both wheels turn alike | the car's own from the factory, no slider |
| differential until the player sets one | welded | the car's own |
| launch | on spinning drift tires | the road test's |
| steering at speed | the whole lock | less the faster it goes |
| ABS, traction and stability control | none | as set |
| racing line | hidden: it knows how a car grips, not where one slides | as set |

Score, zones, readouts, music, camera, opponents and records keep following the game type.

The switch is `angle` in the tune, 1 or 0, missing until the player touches it and gone again once it says what is usual there. Off in the Drift game type only takes the 65 degrees and the slider for Ackermann away ("Ackermann" in `docs/suspension.md`): the front wheels then turn as far as the car's published turning circle says (33 to 37 degrees, `factoryLock()` in `tyres.js`).

Formula cars do not drift (Adam, Jan 1, 2027: "Remove f1 from drift just in case"): no Drift game type or tandem, no Drift drive mode, no angle kit; Practice goes on with grip. `garage.drifts()` says so, `suited()` in `core/sides.js` turns Drift into Time trial for such a car, and who picks Drift with it gets the last road car that does (`drifter()`). Opponents and the drag rival are not affected.

It counts for nothing (`angleCounts()`) on the Drag Strip, where trucks crawl or tow a trailer, and with the older tires (Settings, Developer) outside the Drift game type. The other car of a tandem run always has its kit.

## Why not only the steering angle

The other mode for asphalt is Grip: the car as it comes. Up to 7.1 it was three, Sport / Track, Stock and Drag, which differed only in made-up grip (20 and 25% more, or none), without any part fitted. Adam had that removed on Dec 31. What is left of them in saves: `physics/one-grip.js`.

Up to 7.0 the game type chose tires, differential and launch and the drive mode the 65 degrees. They could disagree: Drift with the Stock drive mode had 35 degrees, a time trial with the Drift mode 65 degrees on road tires.

The angle alone does not make a car drift there. A handbrake turn, then full gas and still hands, 85% help, 30 runs each: how many slide between 15 and 70 degrees for 3 s, and in brackets how many spin.

| | Mustang | AE86 | S13 |
|---|---|---|---|
| Drift | 22 (0) | 21 (0) | 21 (0) |
| Drift with 35 degrees | 22 (0) | 6 (18) | 20 (0) |
| time trial | 0 (14) | 0 (22) | 0 (21) |
| and aids off | 1 (28) | 0 (22) | 0 (21) |
| and 65 degrees | 2 (27) | 0 (22) | 1 (20) |
| and welded differential | 0 (29) | 0 (22) | 0 (22) |

What differs is in the tires and the steering: both give every tire its published grip (up to 7.1 `road.js` gave 1.25 times that), but `road.js` gives the rear ones 1.2 times the front ones' sideways, and once the tail slides its help takes the wheel, where in Drift the hand changes the slide. So a car with the angle kit corners slower in a time trial.

## Tried and dropped: more steering of one's own at low help

In Drift the player's own steering turns the wheels up to 15 degrees above 27 mph, the help does the rest. Letting it grow to the whole lock as the help goes down from 80% helped only with the help all the way off. A driver who sees the slide 0.2 s late, 288 ways of steering, how many hold it for 3.5 s, today and with that change: Mustang 0 and 9 without help, 53 and 24 at 20%, 205 and 32 at 40%, 82 and 37 at 60%.

After a change: `node --test app/test/drift-mode.test.js app/test/drive-modes.test.js app/test/modes.test.js`.
