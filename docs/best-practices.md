# Best practices

Lessons this project has already paid for, as lists to tick off. Read the part your work touches before you start and again before you hand over. New lesson: one line here, in the part it belongs to; replace a line that turned out wrong. How things work stays in the other docs.

## Cabins

Before building
- [ ] At least 10 clear photos of the real cabin, of one car and trim level. RM Sotheby's lots, Cars & Bids and makers' press pages have them. Look only, never copy a photo into the repo.
- [ ] Measure round or even things (steering wheel, badge, spokes, dials) in a photo taken straight on. Traced from a slanted one they come out lopsided: the Silvia's first wheel, the Dark Horse SC's spokes.
- [ ] Take the scale from a published size (wheelbase, wheel diameter). Write down what is an estimate.
- [ ] Two versions of a car differ (Track Pack or not): never mix their photos.

Building
- [ ] Shapes first, then surfaces. Textures decide whether it looks real (Adam on the GT40: "More effort in interior textures and matching the photos").
- [ ] Keep black cloth, leather and bare metal neutral gray (`BALANCE` in `render/cloth.js`): our sun turns black brown, our shade turns it blue.
- [ ] Suede needs large, soft brush marks that run on across edges. A small repeating pattern looks like fur or plastic. Carbon weave is finer than one thinks.
- [ ] Seats need curves and contour, not flat boxes. Corners get a small rounded edge.
- [ ] Surfaces inside mirror only what the windows show, not the whole sky.
- [ ] Working gauges like the real car's, three working mirrors, hands that reach the wheel.
- [ ] No labels, numbers or places that belong to a real car or person.

Before handing over
- [ ] Our picture beside the real photo, from the same place; fix what differs; at least three rounds.
- [ ] Look through the windows from outside too: seats there, no body color inside (`cockpit/interiors/outside.js`).
- [ ] Under 105,000 triangles, and only what the driver's head can see.

Checked by itself: `detailed-cabins.test.js` (triangles, wheel, gauges and mirrors in place), `interiors.test.js` (road, gauges and mirrors in view), `outside.test.js`, `driving-hands.test.js`, `drive-next.mjs cockpit`. **Only by eye:** likeness, colors, surfaces.

## Cars as other players see them

Friends, opponents and ghosts are drawn from small copies (`data/models-small/`), not from the car you see in the garage. A car can be perfect there and torn for everybody else.

- [ ] After any change to a car's model or lamps: `node tools/small-cars.mjs <id>`, then `tools/squeeze.py` and `tools/traffic/bodies.mjs`.
- [ ] Look at it as others do: `node tools/rivals/look.mjs <folder> <id>`, near **and** far, and again with `--lit` (lights on and braking).
- [ ] Never simplify paint, glass and trim as one surface, they run into each other. Tires are generated, not simplified.
- [ ] Each lamp by itself. Lamps of both sides put together became a bar of light across 12 of 17 cars.
- [ ] Something new on the player's car (wheels, livery, parts, damage): decide what others see, and write it down if it is nothing.
- [ ] Count the triangles of a full race; Haruna has almost none to spare.

Checked by itself: `small-cars.test.js` (materials apart, round tires, windows there, no bar of light), `rivals.test.js` (every car has a copy of its size), `car-shade.test.js`, `lamps.test.js`, `drive-next.mjs modes` (triangles). **Only by eye:** whether it looks like the car. **Not shown to others today:** race numbers and logos; far wheels are plain discs.

## Wheels

No new wheel, size or offset may go through a brake, an arm, a strut or the inner wheel well. That counts standing, at full steering (35 degrees, 65 with the angle kit) and at both ends of the springs.

- [ ] Build the shape from `kit.js` and pass `room` on, so that spokes and barrel stay outside the caliper with 5 mm of air.
- [ ] Never shrink a brake to make a wheel fit.
- [ ] Offer nothing smaller than the car's stock rim.
- [ ] A high offset or a wide rim moves the tire inwards, towards the strut: `node tools/wheels/room.mjs <car>` says by how much, for every size the garage lists.
- [ ] A new car: caliper and arms have to be in its model where they really are, and `HUBS` needs its line with `brake` and `inner` (`node tools/wheels/room.mjs <car>` measures the second), before any wheel is offered for it.
- [ ] Pictures of every wheel on a car, turned too (`tools/wheels/look.mjs`, `lock`), to Adam before they go on a test page.

Checked by itself:

| | What | Left out |
|---|---|---|
| `brake-room.test.js` | every real wheel in every listed width, at the offset that comes closest, and our plain styles on three sizes of rim, spun, against the calipers of every car; three cars as the game really draws them | our plain styles more than an inch away from stock |
| `wheel-room.test.js` | the wheels the garage picks and every size it lists against arms, struts, axles and wheel well, turned and with the springs at both ends; the figures in `HUBS` against the models | places where the car's own wheel already goes through its model; tires against the fender's edge; camber; the player's own cars |

Nothing is excused in these tests: a wheel that touches gets another offset, size or shape, never an exception.

**How it is kept**
- `HUBS` in `wheel-offset.js` has two figures for each axle: `brake` (how far the caliper stands out) and `inner` (how much further in than its own tire another may stand). `clearing()` and `inside()` turn them into the largest offset for a width; list, slider and drawing all ask those.
- Where a maker has no size that clears (TE37 Gravel, RPF1 and Meister on the front of small cars), the garage lists its sizes with a spacer, up to 35 mm.
- A save with a size that no longer fits keeps wheel and size; it is drawn moved out to the nearest offset that clears, and the save itself is not changed.
- A test that works something out by its own copy of the game's code proves little: until Jan 2, 2027 the game gave the place of the brake in other units than the tests, so on most cars no wheel was shaped around the brake in the game while every test passed. Game and tests now ask the same function (`reachOn()`), and one test looks at the car as it is drawn.

