# Springs, anti-roll bars, tyre load and differentials on asphalt

For time attack, races and the Drag Strip. Asked for by Adam on Dec 26, 2026: suspension, differential and tyre pressure tuning, "universal and physics/performance grounded". He picked all four steps of the plan on Dec 27: 1. correct tyres, differential and wheel loads (this page), 2. sliders, 3. dampers and camber, 4. Drift and dirt. Code: `app/src/physics/chassis.js`, used by `road.js`; tests: `app/test/chassis.test.js`.

## What was wrong

- **Tyres gripped in step with their load.** Then it does not matter how the load is shared out, and roll bars, springs and weight have almost nothing to work with.
- **The differential was nearly welded**, though it was set to move 20% of the drive. Its force acted on the bare wheel, while the tyre's force acts on a wheel that the road holds back; so its strength depended on how finely time is cut: wheels up to 0.6 m/s apart with 480 steps a second, 14 with 2,880. The coupling between front and back had the same mistake.
- **All cars leaned alike**: 56% of it on the front wheels, at once.

## What it does now

| Part | How | Source |
|---|---|---|
| Tyre load | grip for each newton falls with the load to the power 0.2: 13% less at twice the load | F1 tyres 1.80 at 2 kN and 1.45 at 6 kN; Milliken: 1.10 at 900 lb, 0.97 at 1,800 |
| Springs | each car's bounce rate in front and behind, as real stiffness. They stay the same when the player moves weight about | ranges: 0.5 to 1.5 Hz for passenger cars, 1.5 to 2 for racing sedans, 3 to 5 and more with much downforce ([OptimumG](https://lfs.net/attachment/32094)) |
| Anti-roll bars | what is missing for the car's lean: 1 to 1.8 degrees for each g for racing sedans, 0.2 to 0.7 with much downforce | OptimumG |
| Front share of the lean | share of the weight in front + 5% | OptimumG: "use 5% higher ... than the static front weight distribution" |
| Differential | moves up to its share of the drive to the slower wheel, and a little always (preload). Share from the bias ratio r of the makers: (r - 1) / (r + 1) | [Torsen](https://torsen.com): 2 to 2.5 to 1, 33 to 43% |

Which car has which: Dark Horse SC Torsen ([Ford's specifications](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/2026-ford-mustang-dark-horse-sc/26MY%20Mustang%20DarkHorseSC%20TechSpecs.pdf)), Mach 1 Torsen (owners, for the American manual car), Ford GT limited slip (Ford, kind not said), Corvette Z51 electronic (owners), GT3 RS adjustable from the steering wheel ([Porsche](https://newsroom.porsche.com/en/2022/products/porsche-911-gt3-rs-world-premiere-29177.html)), Raptor R rear locker, open on the road (Ford), AE86 factory limited slip, which was an option in Japan ([AE86 Driving Club](https://www.ae86drivingclub.com.au/forums/showthread.php/209-S-and-T-series-diff-info)). Nothing found on the GTD's; taken as electronic. Bronco: lockers, open on the road.

**Every car as it comes keeps its published figures.** `factory()` works out what lean, stops and launch cost its tyres and takes that out again, so only what differs from the car as it comes counts. `chassis.fit` says how much a tuned car corners against the usual one; the racing line and the steering follow it.

## Results

A simulated driver on the handling course and Suzuka, all 11 cars: within 0.5% of the times before, but for the Bronco on the handling course (1.7% quicker). Stops within 1%, launches within 0.03 s. More weight in front now makes every car run wider and more behind makes the tail looser; in the Mustang it was the other way round. The Mustang Dark Horse SC leans 1.8 degrees for each g.

With all aids off, full gas in a corner still turns the strong Mustangs round, a little later. The Raptor R is no longer pulled wide by the gas, because its front differential is open.

## Our own choices, not measured

- Bounce rates and lean of each car (`SETUP`): no published figures were found, so they lie in the ranges above. Trucks 5 to 5.5 degrees, the AE86 3.3.
- Shares and preload in `DIFFS`, but for the Torsen's.
- The game gives 25% more grip in bends than the tests (`GRIP`, Adam's choice for 5.3). Cars lean as at the pull of their test (`asTested`): otherwise the Mustang would corner with its inner front wheel almost in the air, where no bar, spring or weight changes anything on that axle.
- Downforce does not count as load that costs grip, because the figures it comes from do not say.
- Front-wheel drive carries 10% less of the lean in front, or its inner wheel would spin.
- Rear tyres still hold up to 20% more (`ROAD.rear`), which mutes tuning at the back.
- Opponents use the simple limit without any of this. Drift and dirt still have the old tyres and one speed for both rear wheels, which is a welded differential.
