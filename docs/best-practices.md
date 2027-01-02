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
- [ ] A new car: caliper and arms have to be in its model where they really are, and `HUBS` needs its line, before any wheel is offered for it.
- [ ] Pictures of every wheel on a car, turned too (`tools/wheels/look.mjs`, `lock`), to Adam before they go on a test page.

Checked by itself:

| | What | Left out |
|---|---|---|
| `brake-room.test.js` | every real wheel in the size the garage picks, spun, against the calipers of every car; our plain styles against a limit each | other listed sizes |
| `wheel-room.test.js` | the same wheels against arms, struts, axles and wheel well, turned and with the springs at both ends | other listed sizes (the tool has them); places where the car's own wheel already goes through its model; tires against the fender's edge; camber |

`KNOWN` and `PLAIN` in these tests hold what already touched on Jan 2, 2027. They may only get shorter: a new wheel or car never gets a line there.

**Still open**
- Wheels the garage picks that go into the strut or wheel well: TE37 Gravel (33 mm) and RPF1 (17), BBS RS (11) and Meister S1 (8) on the AE86 BEAMS coupe; TE37 Gravel (22) and RPF1 (9) on the AE86; the same two on the GT40 (14) and the BMW (12). All but one on the front axle.
- Many of the other listed sizes do it on small cars, up to 10 cm, because the list only asks for room at the brake (`fitting()` in `wheel-catalog.js`).
- Narrow TE37s (up to 6 inches, offset 36 and up) go 5 to 25 mm into the calipers of the GT40, BMW and Silvia; wheels with a high offset up to 39 mm into the rear arms of the F1 car.
- Plain styles through calipers: deep dish (up to 53 mm), beadlock (32), turbofan (16), steelie (13).
