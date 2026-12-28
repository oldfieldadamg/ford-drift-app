# The adventure trailer

Adam, Dec 28, 2026: "Though an adventure trailer would be fun." A square-drop kitchen trailer for the Bronco and the Raptor R, in the SHOP under Off-road. The truck really tows it: the trailer is a body of its own with a ball joint, two wheels, springs and brakes.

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
| On the ball | about 150 lb empty (rv.com); 10 to 15% of the weight is the usual advice. [Bronco: 350 lb at most, 3,500 lb towed](https://www.vdm.ford.com/content/dam/brand_ford/en_us/brand/towing/pdf/2022-Ford-Bronco-Towing-Guide.pdf) | 305 lb loaded, 12% |
| Brakes | 10-inch electric, with the truck's brakes | 1,400 N m a wheel at full pedal |
| Suspension | independent trailing arms, coils | independent, 1.5 Hz, 0.23 m of travel |
| Price | [$26,995](https://www.turtlebacktrailers.com/trailer-comparison) | the same; 5,400 credits |

## Formulas

- Weight, center of gravity and inertia: the sum over ten boxes (`LOAD`), each with weight, place and size: `I = sum of m (d^2 + (a^2 + b^2) / 12)`.
- Ball: a stiff spring and damper (1.5e6 N/m) between ball and coupler, in the same step as both bodies (960 a second). The gap stays below 10 mm in driving, 50 mm while it is jackknifed on rocks. The same force acts on both bodies the other way round.
- Jackknife: where the nose of the trailer meets the truck's bumper, a second stiff contact holds it. So it folds in reverse, pushes the truck on a descent, and cuts corners: its wheels run inside the truck's by about `R - sqrt(R^2 - L^2)`, 2.44 m being its `L`.
- Snaking follows from the same bodies. [Bath University's tests](https://researchportal.bath.ac.uk/en/publications/an-experimental-investigation-of-car-trailer-high-speed-stability/) found that inertia around the vertical, weight on the nose and the place of the axle decide it, all three are in the model.
- Side slopes: in the [Overland Journal's test](https://expeditionportal.com/home-on-the-range-the-overland-journal-trailer-test/) the real one stood on 30 degrees, with the upper tire about to lift. Ours does too, see `test/trailer.test.js`.
- Ruts, mud and water: its two wheels are numbers 4 and 5 in `soil.js`, run in the truck's tracks and cost pull. In water it has a hull of its own.
- Dirt: `dirt()` runs `grime.js` for the trailer with four wheels: its own and the truck's back ones in front of it.

## Own estimates

How its weight is shared out (`LOAD`), 0.23 m of travel, 1.5 Hz, the brake's torque, `cda` 0.5, stiffness of the ball, the unsprung 140 kg. The Raptor R's own tow rating is not checked. Doors and the kitchen do not open. Wind on the truck does not shield the trailer.

## Picture

- 19,000 triangles, the size of its parts from photos of the real one ([front, side and rear](https://expeditionportal.com/featured-overland-trailer-turtleback-trailers-expedition-series/), [review](https://expeditionportal.com/turtleback-trailers-a-comprehensive-review/)). It wears the truck's color and stripes, wheels, tires and mud. Its lamps brake with the truck's, and the glow on the road at night lies behind the trailer.
- Cameras behind the truck stand 45 units further back (`TOWED` in `camera.js`), the shots before and after a run have two of their own behind it (`PAST` in `bookend-views.js`), and the picture after the run shows it (`tow` in `replay/recording.js`).
- MAKE CAMP (J) opens its tent and awning while it stands, with the shapes of `camp.js`; `roofOf()` says where they are bolted on.
- In the SHOP it stands behind the truck while its part is looked at and the lift is down.
- Costs about 0.25 ms a step here in Node, only while it is towed. Not measured on a phone.

After a change: `node --test app/test/trailer.test.js app/test/accessories.test.js app/test/crawler.test.js app/test/mud.test.js app/test/bookends.test.js app/test/replay-film.test.js`.
