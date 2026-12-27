# Mud, and cars that get dirty

Goopy mud in the off-road park (three mud tests in the Surface Lab: Shallow Mud, Medium Bog and Deep Bog; Mud Hollow on the Meadow Loop), stiffer clay in the Mud strip, and mud and dust that stay on the car on every dirt track and beside the asphalt.

| File | What |
|---|---|
| `physics/mud.js` | how strong mud is, how deep a wheel goes, drag, pull, what clings to a tread and when it lets go, how ruts close |
| `physics/bogs.js` | Shallow Mud and the Deep Bog as formulas: surface, depth, and what lies under the mud. The Medium Bog is in `surface-lab.js` |
| `physics/soil.js` | `SOILS.mud`, `SOILS.bog` and `SOILS.mire` (the deep one); `sling()` packs the tread and throws the gobs one sees |
| `physics/grime.js` | how dirty the car is: a map of its outside, 128 x 128 points of mud, dust and wetness (`c.grime`). `fly()` follows a gob from the tyre to the panel it hits. Nothing here changes the driving |
| `render/grime.js` | draws that map into the car's own materials. No extra draws |
| `render/earth.js`, `world/hollow-shader.js`, `world/surface.js` | gobs that stretch in flight and lie flat, wet ground and ruts (`goo`) |

The real drag, pull and belly only work in the crawling model (Bronco and Raptor R in the park). On other dirt tracks cars get dirty, and mud pits slow them as before (`v48LiqStep`).

## Formulas and sources

- **Strength.** Any clay at its liquid limit has about 1.7 kPa and gets up to 36.5 times stronger as it dries to its plastic limit ([Vardanega and Gan 2023](https://research-information.bris.ac.uk/ws/files/368902243/Vardanega_Gan_2023_DECGE_print.pdf)). The bog is runnier than that on top and stronger further down (`wet`: our own choice of how wet each depth is).
- **Heavier further down.** Wet mud is mostly water. All its pores are full, so its water content gives its weight: density = 2700 x (1 + w) / (1 + 2.7 w), and w = 0.25 + 0.35 x liquidity index (a clay with a plastic limit of 25% and a liquid limit of 60%, our own choice). That is 1,500 to 1,550 kg/m3 for the soup on top and about 1,730 at the bottom of a bog (`density`). What lies above a depth lifts like water (`lifts`), so a truck sinks until the mud's strength and lift carry it.
- **The ground under the mud.** What the mud does not carry stands on the base. A tyre cannot pull more there than the clay's own strength on each m2 of its flat spot (about 0.1 m2): 25 kPa, firm clay, gives the full 0.39 of a truck's load, 12 kPa less than half on a heavy wheel (`base`: `FIRM`, `SOFT`). Clay under about 10 kPa could not even hold the wheel up (5.14 x strength x area), so ground that soft is not a base but more mud: the bottomless parts of the Deep Bog. Packed gravel under Shallow Mud: 0.5 for a clean and 0.35 for a full tread, our own choice from 0.55 and less for wet gravel and earth.
- **High centered.** The bottom of the truck rests on mud as far as that carries it, and on solid ground if there is some at that place, such as the ridge between two ruts (`under` in `bedOf`, `low-range.js`). Then the wheels lose their load, and with it their pull. Steel on stiff wet clay: friction 0.25 (`SLICK` in `crawler.js`).
- **What holds a wheel up and back.** Force on something pushed through mud: 7.35 x strength + 1.06 x density x speed² / 2 (Sahdi and others 2014, quoted in [this paper](https://link.springer.com/article/10.1007/s10346-021-01711-8)). So a slow wheel sinks to the bottom, and a fast one rides higher but pushes against more.
- **Stickiness.** Wet clay clings with 1.6 to 3.2 kPa ([measured on kaolin](https://www.mdpi.com/2076-3417/13/20/11191/html)); we use 2.4.
- **Treads that pack and clean.** A layer stays while its stickiness is more than the force that throws it outwards: thickness = stickiness x radius / (density x speed²). A 12 mm lug cleans itself above about 7 m/s of tread speed (16 mph). When the tread comes round again, a slow one is full, one at 25 mph half full, one at 50 mph a quarter (`enters`).
- **What a full tread costs.** US Army tests on flooded clay (WES, [Miscellaneous Paper 4-942](https://apps.dtic.mil/sti/pdfs/AD0747099.pdf), five passes, 20% slip): tyres with an open tread pulled 0.31 to 0.34 of their load, one with a tight tread that filled with soil 0.19, a smooth one 0.05. The report calls a full tread "essentially a smooth tire". So on the firm clay below we use 0.39 for an open and 0.24 for a full tread: those figures and 0.05 for rolling (`UNDER`).
- **Faster is stronger.** Clay is 10 to 16% stronger for each time it is sheared ten times faster ([kaolin, Oxford](https://ora.ox.ac.uk/objects/uuid:d678843d-e373-4fb1-9500-c0cce8507672/files/rrj4306828)). We use 16% (`RATE`), for the pull of the tread and for the drag alike. The tests end at firmer clay and slower rates than ours, so this is stretched. Army tests with a smooth tyre in soft clay saw the same: pull grew with speed ([Technical Report 3-666, 3](https://erdc-library.erdc.dren.mil/jspui/bitstream/11681/31440/1/Technical%20Report%20No%203-666%20Rept%203.pdf), paragraphs 47 and 49).
- **The tread as a paddle.** What the hollows of an open tread carry is thrown back, and pushes the truck forwards: density x section of the hollows x tread speed x slip (Newton's third law). 4% of the load at 20 mph of slip, 30% at 60.
- **No wall in front of the tyre.** Up to Dec 26 the crawling model's tyres also pressed against the edge of their own rut as if it were solid, 1.5 to 4 kN each, on top of the drag above. The same mud counted twice. Now a wheel in mud stands on the ground below it (`h.falls` in `crawler.js` is how that slopes).
- **Where it lands.** A gob leaves the tread along its edge, as fast as the tread runs, in the plane the wheel points in. `fly()` follows it in the car's own frame, with gravity, until it hits the back of the wheel arch, a side, the front, the bonnet or roof, or the ground. So with the wheels turned left, the back of the right front wheel sticks out and throws along the doors, and the left one throws into its own arch. Droplets of 1 to 6 mm also have air drag (that of a ball, drag coefficient 0.5), which is how mud gets onto the nose and tailgate.
- **Beside and under the truck.** The belly and the axles push mud too (`belly`, `front`): 5.14 x strength holds up, the same clinging holds back.

## What it does

Simulated trucks, Medium Bog 4 to 13 inches deep, straight through its 56 m:

| | Bronco | Raptor R |
|---|---|---|
| Low range, a third of the gas | stuck | 52 s |
| Low range, more than half | 24 s | 13 s |
| High range, a third | 22 s | 13 s |
| High range, more than half | 10 s | 8 s |
| Full gas | 8 s | 7 s |
| From a stop in the deep end, a third, high range | digs in, creeps | 9 s |
| The same, full gas | 6 s | 5 s |

The Deep Bog, 60 x 26 m, is like a basin for a water test: 18 m of ramp down at both ends, deepest in the middle, shallower along the sides. Three rutted paths lead through it:

| Path | Mud in its ruts | Under it | Ridge between the ruts | Bronco, full gas | Raptor R, full gas |
|---|---|---|---|---|---|
| Left side | 17 in | firm clay | below the truck | 10 s (also from a stop in the middle) | 7 s |
| Right side | 24 in | soft clay | just touches | 15 s (also from a stop) | 10 s |
| Middle | 37 in | soft clay | stands above the mud, higher than the axles | hangs on the ridge after 26 m | after 29 m |
| None, beside the middle rut | 59 in, no base to reach | | | stuck after 28 m | digs on at 2 mph |

On 60% of the gas the Raptor R still gets through both side paths, the Bronco through neither; on a third neither truck does. RECOVER gets a stuck truck out. Shallow Mud: 15 s (Bronco) and 11 s (Raptor R) on a third of the gas, 6 s on all of it.

Lockers change little, because all four wheels stand in the same mud.

## Our own choices

- The layout and depths of the Deep Bog, and how wet it is at each depth (`mire`: liquidity index 1.7 on top, 0.6 from 1.3 m down).
- How thick the bog flows (1,000 Pa s, no figure found for mud like this): it decides that ruts close to 4 inches in several seconds.
- How wet the bog is at each depth, its depth, and its place.
- `COAT`, `GOB`, `SPLASH`, `MUDDY` in the code: how much a slow wheel lifts out, size of a gob, how much of the pushed mud splashes and flies at once.
- How far to the sides gobs scatter (up to 10 degrees), how much a droplet's cloud beside a panel leaves there, and how much the wake carries back.
- Mud dries in about 100 s and a dusty road covers a car in about a minute, much faster than real, so that one sees it in a run.
- A road car's bodywork is a box with a bonnet. Panels stand a little further in than the tyres.

## Not in it

Opponents, ghosts and the tandem car stay clean, and so does the view from the driver's seat. Mud has no weight on the truck and does not fall off in cakes. No wipers. Steering angle and tread speed decide where mud lands, body lean does not.

A run starts with a clean car, RECOVER keeps the dirt. Driving through water washes the car up to the water's height, rain does it slowly. The setting `dirt` (View) turns the picture off.
