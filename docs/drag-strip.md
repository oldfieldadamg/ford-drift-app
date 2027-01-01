# The Drag Strip: prepped lanes, warm tires, burnouts

Adam, Dec 31, 2026: "drag races on prepped surface will have greatly increased grip - do research to ensure this is accurate. And let the player do a burnout to heat the tires up". Code: `physics/burnout.js` (all numbers in `STRIP`), `modes/drag.js`, `world/build/strip.js` (look). Tests: `app/test/burnout.test.js`.

## What a prepped strip gives, measured

A sticky resin is sprayed from about 30 ft behind the starting line to the finish and covered with the rubber of many runs. The best evidence is the same stock car on both surfaces:

| Car, stock tires | Plain asphalt | Prepped strip |
|---|---|---|
| Shelby GT500 (rear drive) | 11.3 to 11.5 s at 130 to 132 mph ([MotorTrend](https://www.mustang6g.com/forums/threads/2020-gt500-instrumented-test-by-motortrend.134285/), [Motor1](https://www.motor1.com/news/379132/2020-shelby-gt500-quarter-mile/)) | 10.61 s at 133, 10.66 s at 133 ([owners' runs](https://www.torquenews.com/106/first-privately-owned-2020-ford-mustang-shelby-gt500-confirms-drag-strip-abilities)); Ford says 10.6 to 10.7 ([Ford Authority](https://fordauthority.com/2021/01/ford-mustang-shelby-gt500-is-quicker-without-the-carbon-fiber-track-pack/)) |
| Corvette ZR1X (all-wheel drive) | 0-60 in 1.89 s, 8.99 s | 1.68 s, 8.675 s, 1.75 g at most ([Chevrolet](https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2026/jan/0113-zr1x.html)); the tires differ too |
| Tesla Model S Plaid (all-wheel drive) | 0-60 in 2.07 s | 1.98 s ([autoevolution](https://www.autoevolution.com/news/the-tesla-model-s-plaid-cant-hit-60-mph-in-under-2-seconds-without-special-prep-163455.html)) |
| Corvette C8 (engine behind the seats) | 11.2 s at 122 (Car and Driver) | 10.90 s at 124.5 ([autoevolution](https://www.autoevolution.com/news/c8-corvette-dips-into-the-10-second-range-on-the-quarter-mile-with-stock-tires-155402.html)) |

So the gain is large for a strong car with rear-wheel drive, small for one that already had grip to spare. A track's grip is also measured with a torque wrench on a piece of tire: 100 to 150 in-lb is poor, near 300 good ([Dragzine](https://www.dragzine.com/tech-stories/a-consistent-measurement-of-track-conditions-the-track-meter/)). That scale cannot be turned into a grip figure for a road tire, so it is not used.

## Equations

- **Grip of one tire** = grip on plain asphalt x `prep` x h(T). `prep` = **1.27**, fitted to one car, the GT500: with it the game's needs 10.61 s. The other cars are checks, not fits.
- **Warmth**, h(T) = (1.1 + 1 - cosh((T - 88) / 50)) / 1.1, T in °C: a road tire measured on a flat-belt machine at the [University of Málaga](https://pmc.ncbi.nlm.nih.gov/articles/PMC9459800/). Cold it kept two thirds (`cold` 0.67). Above 88 °C the larger of this and the falling line 1.07 - 0.004 T of [Stanford's drift tire model](https://arxiv.org/abs/2407.12989), which the smoke already uses; between 110 and 120 °C the two agree within 3%.

| °C | 60 | 70 | 78 | 88 | 100 | 112 | 130 | 160 |
|---|---|---|---|---|---|---|---|---|
| h | 0.85 | 0.94 | 0.98 | 1 | 0.97 | 0.89 | 0.77 | 0.60 |

- **Heating**, for each tread: C dT/dt = 0.5 F v + 0.01 N w - K c (T - 25). F v: force times sliding speed, N: load, w: speed of the tread, C = 2,450 J/K and K = 381 W/K for a tread of 275 mm. This is the tread of `docs/smoke.md`, so smoke and grip share one temperature. New is c, less cooling when the car stands: the air takes 5 + 7 v W/m²K.
- **Weight transfer**: with rear-wheel drive the pull is a = g (b/L) / (1 - g h/L), g: grip, b/L: share of the weight behind, h: height of the weight, L: wheelbase. More grip gives more than its share. The player's car gets this from the four wheels of `road.js`, the car in the other lane from `pullOf()`.

A real check on the heating: the back tires of a Honda S2000 went from 19 to over 160 °C in 5 s of burnout ([thermal camera](https://www.motorauthority.com/news/1109331_see-how-hot-a-burnout-gets-through-a-thermal-camera)). That is the surface; ours is the whole tread, 60 to 95 °C in 2.3 to 10 s.

## Results

Quarter mile in seconds, traction control on where the car has it, clock after 1 ft of rollout:

| Car | No burnout, 56 °C | Burnout to 95 °C | Burnout to 130 °C |
|---|---|---|---|
| Shelby GT500 | 11.30 at 130 | 10.61 at 132 | 10.92 |
| Mustang Dark Horse SC | 10.64 | 10.20 | |
| Mustang GTD | 10.47 | 9.95 | 10.18 |
| Dark Horse, manual | 12.37 | 11.84 | |
| Mach 1 | 12.48 | 11.85 | |
| Ford GT | 10.67 | 10.17 | |
| 911 GT3 RS | 10.77 | 10.47 | |
| 911 Turbo S | 9.97 | 9.82 | 9.93 |
| Corvette C8 | 11.09 | 10.98 at 120 (real: 10.90 at 124.5) | |
| Raptor R | 11.74 | 11.53 | |
| BMW 525i | 15.94 | 15.66 | |
| AE86 | 16.00 | 15.61 | |

Without a burnout the prep and the cool tires about cancel out, so the times stay close to the road tests.

## How it plays

The car starts with its back wheels in the water box. Brake and gas together are the line lock: the front wheels are held, the back ones spin ([how the Dodge Demon's works](https://vehicleinfo.mopar.com/assets/publications/en-us/Dodge/2018/Challenger/9148.pdf)), and the car creeps forward by up to 2.4 m. Let go and it rolls to the line by itself; only then do the lights begin. Gas alone skips the burnout. The readout under the speed shows the temperature: green from 74 to 108 °C. On phones the strip has the usual gas slider under one thumb and a plain brake pedal, pressed or not, under the other (Adam, Dec 31), whatever the pedal setting for other game types; players with pedal buttons keep those. There is no handbrake, because the brake holds the car.

## Our own choices

- All 17 cars get the same `prep`, on whatever tires they wear. A drag slick, which wants other temperatures, is not in the game.
- Published road tests count as run on plain asphalt with tires at their best temperature. The testers rarely say how warm they were.
- The run starts at 60 °C, as everywhere in the game. Only here does the temperature change the grip, not in other game types.
- With all-wheel drive only the back tires are warmed. The front ones stay cool, which is why these cars gain less.
- The water box is 8 m behind the line instead of about 12, the water is gone after 0.6 s of spinning, and an automatic stays in first gear.
- The other car has done its burnout already and waits at the line with warm tires. Its driver is not perfect (Adam, Dec 31): each run is 0 to 10% slower than the car can do (`SLOWER`), more often a little than a lot, because the driver eases into the gas (`easeFor()` works out over how many seconds). Of 200 runs of the GT500 the middle one took 10.87 s, a quarter 10.68 s or less, a quarter 11.21 s or more. A player with a perfect run after a burnout and a reaction of 0.35 s beats 7 of 10 of them, without a burnout 2 of 10. How often which happens is our own choice, not measured.
- Its body squats on the same springs as the player's (`squat.js`).
- In the rain there is no prep (real strips close).
- A breeze of 3.2 m/s blows the smoke aside, and the chase cameras swing to the side of the car during the burnout: from behind there is only smoke.
- Missing: rubber that builds up during the day, lanes that differ, tires that wear.
