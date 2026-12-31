# Low range and the Sandstone Trail

Low range swaps the driving model of the Bronco and the Raptor R: `physics/crawler.js` in place of `step.js`, `jumps.js` and `tyres-sim.js`. It goes in and out below 3 mph, on dirt, not in Drag. On a rock trail (`T.rocks`) the crawling model also drives high range. Adam chose low range as the switch instead of a separate mode, and wants no cars on trails.

## The model

One stiff body in 3D and four wheels with their own springs, shocks, end stops and speeds, 960 steps a second, in SI units. Thirteen spokes of each tyre feel the ground, so a tyre wraps around a ledge and pushes back as well as up. Rubber stretches before it slides, which is what holds a truck on a slope. Torque converter, ten gears, transfer case, lockers. Skid plates, bumpers and roof touch the ground. About 25 ms of work for a second of driving.

| Number | Value | From |
|---|---|---|
| Low range, axle, gears, weight, wheel travel, clearance | in `CRAWLERS` | Ford's specifications: 2022 Bronco 4-door Badlands (35-inch tyres), 2024 Raptor R |
| Ramp travel index, Bronco | 510, and 629 with the front bar let go | Ford: 500, and 620 (projected) |
| Ramp travel index, Raptor R | 459 | none published |
| Grip on dirt | 0.68 | dry earth, hpwizard.com. the same in high range, `friction.js` |
| Grip on rock | 0.95 | estimate, 0.85 until Dec 24 (`docs/surfaces.md`). Rubber on concrete at 3 mm/s: 0.95 to 1.07 (arXiv 2501.12561) |
| Height of the centre of gravity, spring rates, inertia | in `CRAWLERS` | estimates |

Set to match, not measured: `INBOARD` and the front value of `bar` (they give the ramp travel index: 510 and 612 in 6.9, Ford says 500 and 620).

The Bronco lets go of its front anti-roll bar by itself in low range below 20 mph; the real one has a button for it. The Raptor R has a rear locker only, as Ford lists it.

## The driver's feet

`feet()` in `physics/low-range.js`: keys and thumbs press the pedals gently. With the brake pressed past 85% at a standstill, the brakes hold the truck by themselves, as Auto Hold does, until the engine carries it. Pressed less, they do only what the foot does, so that the truck can be let down a slope bit by bit. Held, or after 0.4 s without moving and without pedals, a new press of the brake is reverse.

### The pedals

`physics/truck-pedals.js`. Until Dec 24 every wheel had a brake of 9,000 N m, in a straight line with the thumb: 12% of the pedal held a 50% grade.

| Number | Value | From |
|---|---|---|
| Brake torque of a wheel | friction 0.4 x 2 x area of the pistons x where the pads grip x pressure. Bronco 42 N m per bar in front, 24 at the back; Raptor R 48 and 26 | Discs and pistons: Ford's specifications of the [2022 Bronco](https://fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2022/2022-Ford-Bronco-Technical-Specifications.pdf) and the 2023 Raptor R. 0.4 is a usual value for road pads |
| Way of the pedal to force | a curve that is flat at first and steep from half way on | measured on a car: [World Electric Vehicle Journal 17(2):109](https://www.mdpi.com/2032-6653/17/2/109), equation 1 |
| Force to pressure | 7.8 bar at 29 N, 132 bar at 390 N, straight between | [test car, Politecnico di Torino](https://webthesis.biblio.polito.it/7051/1/tesi.pdf) |
| Throttle plate | lets through a fixed flow of air at each opening, so the torque falls as the engine turns faster and every place of the pedal has its own speed | physics of a throttle plate |
| Most power | 246 and 537 kW, 330 and 720 hp (`power`), behind the engine's own friction. Since Dec 28; before, its torque held up to the redline | Ford |
| ABS | only in high range, from 4 mph: pressure down when the wheels lag 18% behind, up again below 10% | our own choice |
| Pumping loss | 20 N m with the plate shut | 1 bar x 2.7 litres / 4 pi |
| Low range pedal map | soft for most of the way, steep at the end | the shape: Land Rover's patent [RE46828](https://patents.justia.com/patent/RE46828), and Ford's "soft" throttle in Rock Crawl. No maker publishes numbers: `SOFT` is our choice |

The two pedal curves come from passenger cars; Ford publishes none for these trucks. The 2023 Raptor R sheet is on the same Ford site. Our own choices: `SOFT`, `WIDE`, the later gear changes in low range (`choose()` in `crawler.js`), how fast keys and thumbs press.

| Bronco, low range | 0 | 20% | 30% | 40% | 50% | 60% | 70% | 80% |
|---|---|---|---|---|---|---|---|---|
| Gas, flat, mph | 0.9 | 1.0 | 1.3 | 2.6 | 4.5 | 12 | 25 | 41 |
| Gas, up 50% (rolls back below 30%) | | | 0 | 0.6 | 1.6 | 3.6 | 6.3 | 16 |
| Brake, down 50%, mph | 4.5 | 1.7 | 1.5 | 1.2 | 1.1 | 1.0 | 0.5 | stands |

Full steering is full lock (35 or 33 degrees) at every speed: Adam wants to see the wheels turn on off-road vehicles. The front tyres then slide, as real ones do: about 0.58 g of the 0.68 there is. Half steering stays near what they can use (`PAST` in `low-range.js`). With the setting Speed-sensitive steering off, half steering is half of the lock.

## Controls

| | Keys | Gamepad | Phone |
|---|---|---|---|
| Low or high range | L | press the left stick | LOW |
| Lockers: open, rear, both | K | press the right stick | LOCK |
| Tyre pressure: 38, 20, 12 psi (`docs/tyres.md`) | I | RB | PSI |
| PAN-AROUND camera (CAM) | drag the mouse, scroll | right stick | drag, pinch |

With PAN-AROUND the pedals and the thumb steering of a phone react only where they are drawn (`.looking` in `ui/touch.css`); with other cameras they reach further. Two fingers that land together are a pinch, also when one of them lands on a pedal (`TOGETHER` in `render/around.js`). Check: `node tools/drive-next.mjs phone`.

## Sandstone Trail

A trail of the off-road park since Dec 31, 2026 (`sandstone` in `physics/park.js`, start place of the same name; until then the track `rocktrail`, whose address still leads there). It climbs a hill of its own in the flat wood south of Hell's Gate, with the old ranch at its foot. 264 m long, climbs 19 m. `physics/rock-trail.js` has the hill as one formula, added to the park's ground (`hillAt()`, `AT` says where), `world/build/park.js` its look. Obstacles (`PARTS`): alternating moguls of 24 inches, boulders, a 40% slab, ledges of 9, 12 and 15 inches, a 35% side slope, a 50% climb. With open differentials the Bronco sticks on the moguls and needs its lockers; the Raptor R gets through either way. Driven at 2.5 mph it takes a little under four minutes.

The last climb is loose earth over the rock (`earthAt()`, up to 8 cm deep, `EARTH`), so spinning tires dig ruts and throw clods there (`soften()` in `low-range.js`, `soil.js`), and the grip is that of dirt. The rest is bare rock.

After a change: `node tools/venues.mjs park`, `node tools/survey/solid.mjs`, `node tools/loose.mjs park`, `node tools/track-cards.mjs`, `node --test app/test/crawler.test.js app/test/park.test.js`.

## Checks

`app/test/crawler.test.js` holds the figures above. One of its tests throws trucks on their sides and roofs and counts energy: a truck must never gain any. That is where a change to tyres or contact goes wrong first. What keeps it right: once the rim is on the rock (`deep` in `crawler.js`), a wheel is pushed out but not thrown out.
