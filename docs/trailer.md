# The adventure trailer

Adam, Dec 28, 2026: "Though an adventure trailer would be fun." A square-drop kitchen trailer for the Bronco and the Raptor R, among the parts under Off-road. The truck really tows it: the trailer is a body of its own with a ball joint, two wheels, springs and brakes.

| | Where |
|---|---|
| Sizes, weights, ball joint, jackknife, trees it touches, its dirt | `physics/trailer.js` |
| The body on two wheels | `physics/crawler.js` with `towed: true`: no engine, no steering, a brake in each wheel |
| When it is towed, its sounds and messages | `physics/low-range.js` (`tows()`, `hook()`, `couple()`, `towed()`) |
| Shape, in mm from the axle | `render/accessories/trailer.js` (also the truck's ball mount) |
| The picture: a "car" for `car.js` with the truck's wheels, tires and paint | `render/trailer.js`, loaded with the first trailer; `render/towing.js` stands in for it |

It follows the real [Turtleback Expedition](https://www.turtlebacktrailers.com/trailer-comparison) without its name on it. Behind another truck, height of the hitch, track, wheels and tires follow from that truck: a new one needs its entry in `MOUNTS` (`truck-mounts.js`, `back.hitch` and, where it has one, `back.spare`).

## Where it is towed

Time attack on dirt, Endless Dunes and Endless Trail. It stays at camp in Drift, races, tandem and on the drag strip. A truck that tows is always driven by the crawling model (`crawls()`), in high range too, because only that one has a real body to pull at. RECOVER sets the trailer behind the truck again, turned aside where a tree stands there. Without the trailer both trucks drive exactly as before.

## Figures

| | Real | Game |
|---|---|---|
| Length | [130 in](https://library.rvusa.com/brochure/2020-Turtleback-Trailers-Expedition.pdf) | 130 in, coupler to rear bumper |
| Empty | 1,850 lb (same brochure); [1,550 lb](https://www.rv.com/archive/tiny-trailers-turtleback-expedition-off-road-trailer/) in an older test | 1,850 lb |
| Loaded | axle rated 3,500 lb | 2,570 lb: tent, 42 gal of water, 11 lb of propane, 200 lb of gear |
| On the ball | [about 150 lb](https://www.rv.com/archive/tiny-trailers-turtleback-expedition-off-road-trailer/), weighed with water, gas, tent and awning on board, 2,470 lb in all. Most allowed: [Bronco 350 lb, 3,500 lb towed](https://www.vdm.ford.com/content/dam/brand_ford/en_us/brand/towing/pdf/2022-Ford-Bronco-Towing-Guide.pdf); Raptor R [8,700 lb towed](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2024/specs/2024-Ford-Raptor-and-Raptor-R-Tech-Specs.pdf) | 143 lb without gear, 200 lb (8%) with 200 lb of gear in front |
| Brakes | 10-inch electric; ["they would not manually lock off-road"](https://expeditionportal.com/home-on-the-range-the-overland-journal-trailer-test/) | 1,400 N m a wheel at full pedal: 87% of what holds on dirt, so they do not lock either |
| Suspension | independent trailing arms, coils | independent, 1.5 Hz, 0.23 m of travel |
| Price | [$26,995](https://www.turtlebacktrailers.com/trailer-comparison) | the same, to read |

## Formulas

- Weight, center of gravity and inertia: the sum over ten boxes (`LOAD`), each with weight, place and size: `I = sum of m (d^2 + (a^2 + b^2) / 12)`.
- Ball: a stiff spring and damper (1.5e6 N/m) between ball and coupler, in the same step as both bodies (960 a second). The gap stays below 10 mm in driving, 50 mm while it is jackknifed on rocks. The same force acts on both bodies the other way round.
- Jackknife: where the nose of the trailer meets the truck's bumper, a second stiff contact holds it. So it folds in reverse, pushes the truck on a descent, and cuts corners: its wheels run inside the truck's by about `R - sqrt(R^2 - L^2)`, 2.44 m being its `L`.
- Snaking follows from the same bodies. [Bath University's tests](https://researchportal.bath.ac.uk/en/publications/an-experimental-investigation-of-car-trailer-high-speed-stability/) found that inertia around the vertical, weight on the nose and the place of the axle decide it, all three are in the model.
- Side slopes: in the [Overland Journal's test](https://expeditionportal.com/home-on-the-range-the-overland-journal-trailer-test/) the real one stood on 30 degrees, where its upper tire could be pushed off the ground. Ours stands there too, with 13% (Bronco) and 21% (Raptor R, wider track) of the load on its upper wheel, and tips from about 33 and 36 degrees.
- Ruts, mud and water: its two wheels are numbers 4 and 5 in `soil.js`, run in the truck's tracks and cost pull. In water it has a hull of its own.
- Dirt: `dirt()` runs `grime.js` for the trailer with four wheels: its own and the truck's back ones in front of it.

## What it does to the truck

Checked on Dec 28 after Adam's "Ensure the physics are correct in terms of weight and etc". Flat dry dirt, grip 0.68, high range. "By hand" is worked out without the model.

| | Bronco alone | with it | Raptor R alone | with it | By hand |
|---|---|---|---|---|---|
| Front axle, lb | 2,681 | 2,590 | 3,352 | 3,266 | lever around the back axle: within 35 lb |
| Back axle, lb | 2,418 | 2,699 | 2,725 | 3,004 | the same |
| Back sinks, front rises | | 0.75 in, 0.2 in | | 0.7 in, 0.2 in | load / two springs of 216 (Bronco) and 253 lb/in; the Bronco's real ones are put at [225](https://www.bronco6g.com/forum/threads/bronco-coilover-spring-specs.68398/post-1943063) to [250 lb/in](https://bronco6g.com/forum/threads/the-ultimate-travel-guide-bronco-suspension-data-compilation.109821/post-2472187) by owners |
| 0 to 50 mph, s | 4.5 | 7.1 | 3.5 | 5.1 | time grows with the weight: 1.50 and 1.42 times |
| 50 mph to 0, ft | 122 | 122 | 122 | 123 | v^2 / (2 x 0.68 g) = 123 |
| Steepest dirt climbed, low range, locked | 69% | 44% | 67% | 45% | 0.68 x weight on the truck's wheels / whole weight: 47 and 49%, less rolling resistance |

- Weight with both: 7,670 lb behind the Bronco, below the 8,480 lb and more that Ford allows for truck and trailer together.
- Braking hardly gets longer because the trailer brakes itself. On asphalt grip (0.9) the Bronco alone stops from 60 mph in 134 ft; Edmunds measured [135 ft](https://www.edmunds.com/car-news/track-tested-the-2021-ford-bronco-v6-is-satisfyingly-quick.html) with a two-door. In the game a stop with the trailer comes out about 3% shorter than without, because high range without it uses another driving model (`tyres-sim.js`), which does not count the earth that the tires press down.
- Changed that day: kitchen and water tank went to the back half of the box, where rv.com describes them (before, 305 lb on the ball); the engine in `crawler.js` gives no more than its published 330 and 720 hp (before, its peak torque up to the redline); ABS in high range (`s.abs`); a trailer that was just hitched rolls free for a second (`rest`), so that the truck sinks under it.

## Own estimates

How its weight is shared out (`LOAD`; the sum on the ball fits the real one), height of its center of gravity (3.0 ft behind the Bronco, 3.2 behind the Raptor R; follows from `LOAD`), 0.23 m of travel, 1.5 Hz, the brake's torque, which works at once and not after the moment real magnets need, `cda` 0.5, stiffness of the ball, the unsprung 140 kg, the Raptor R's springs. Doors and the kitchen do not open. Wind on the truck does not shield the trailer.

## Picture

- 19,000 triangles, the size of its parts from photos of the real one ([front, side and rear](https://expeditionportal.com/featured-overland-trailer-turtleback-trailers-expedition-series/), [review](https://expeditionportal.com/turtleback-trailers-a-comprehensive-review/)). It wears the truck's color and stripes, wheels, tires and mud. Its lamps brake with the truck's, and the glow on the road at night lies behind the trailer.
- Cameras behind the truck stand 45 units further back (`TOWED` in `camera.js`), the shots before and after a run have two of their own behind it (`PAST` in `bookend-views.js`), and the picture after the run shows it (`tow` in `replay/recording.js`).
- MAKE CAMP (J) opens its tent and awning while it stands, with the shapes of `camp.js`; `roofOf()` says where they are bolted on.
- Under GARAGE, Parts it stands behind the truck while its part is looked at and the lift is down.
- Costs about 0.25 ms a step here in Node, only while it is towed. Not measured on a phone.

After a change: `node --test app/test/trailer.test.js app/test/accessories.test.js app/test/crawler.test.js app/test/mud.test.js app/test/bookends.test.js app/test/replay-film.test.js`.
