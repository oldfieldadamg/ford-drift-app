# Mud, and cars that get dirty

Goopy mud in the off-road park (the Mud Bog in the Surface Lab, Mud Hollow on the Meadow Loop), stiffer clay in the Mud strip, and mud and dust that stay on the car on every dirt track and beside the asphalt.

| File | What |
|---|---|
| `physics/mud.js` | how strong mud is, how deep a wheel goes, drag, pull, what clings to a tread and when it lets go, how ruts close |
| `physics/soil.js` | `SOILS.mud` and `SOILS.bog`; `sling()` packs the tread and throws the gobs one sees |
| `physics/grime.js` | how dirty the car is: a map of its outside, 128 x 128 points of mud, dust and wetness (`c.grime`). `fly()` follows a gob from the tyre to the panel it hits. Nothing here changes the driving |
| `render/grime.js` | draws that map into the car's own materials. No extra draws |
| `render/earth.js`, `world/hollow-shader.js`, `world/surface.js` | gobs that stretch in flight and lie flat, wet ground and ruts (`goo`) |

The real drag, pull and belly only work in the crawling model (Bronco and Raptor R in the park). On other dirt tracks cars get dirty, and mud pits slow them as before (`v48LiqStep`).

## Formulas and sources

- **Strength.** Any clay at its liquid limit has about 1.7 kPa and gets up to 36.5 times stronger as it dries to its plastic limit ([Vardanega and Gan 2023](https://research-information.bris.ac.uk/ws/files/368902243/Vardanega_Gan_2023_DECGE_print.pdf)). The bog is runnier than that on top and stronger further down (`wet`: our own choice of how wet each depth is).
- **What holds a wheel up and back.** Force on something pushed through mud: 7.35 x strength + 1.06 x density x speed² / 2 (Sahdi and others 2014, quoted in [this paper](https://link.springer.com/article/10.1007/s10346-021-01711-8)). So a slow wheel sinks to the bottom, and a fast one rides higher but pushes against more.
- **Stickiness.** Wet clay clings with 1.6 to 3.2 kPa ([measured on kaolin](https://www.mdpi.com/2076-3417/13/20/11191/html)); we use 2.4.
- **Treads that pack and clean.** A layer stays while its stickiness is more than the force that throws it outwards: thickness = stickiness x radius / (density x speed²). A 12 mm lug cleans itself above about 7 m/s of tread speed (16 mph). A packed tread pulls about half as well.
- **Where it lands.** A gob leaves the tread along its edge, as fast as the tread runs, in the plane the wheel points in. `fly()` follows it in the car's own frame, with gravity, until it hits the back of the wheel arch, a side, the front, the bonnet or roof, or the ground. So with the wheels turned left, the back of the right front wheel sticks out and throws along the doors, and the left one throws into its own arch. Droplets of 1 to 6 mm also have air drag (that of a ball, drag coefficient 0.5), which is how mud gets onto the nose and tailgate.
- **Beside and under the truck.** The belly and the axles push mud too (`belly`, `front`): 5.14 x strength holds up, the same clinging holds back.

## What it does

Simulated trucks, Mud Bog 4 to 13 inches deep, straight through its 56 m:

| | Bronco | Raptor R |
|---|---|---|
| Low range, a third of the gas | stuck | stuck |
| Low range, full gas | through | through |
| High range, full gas from outside | through in 9 s | through in 21 s, nearly stops |

Lockers change little, because all four wheels stand in the same mud.

## Our own choices

- How thick the bog flows (1,000 Pa s, no figure found for mud like this): it decides that ruts close to 4 inches in several seconds.
- How wet the bog is at each depth, its depth, and its place.
- `COAT`, `GOB`, `SPLASH`, `MUDDY` in the code: how much a slow wheel lifts out, size of a gob, how much of the pushed mud splashes and flies at once.
- How far to the sides gobs scatter (up to 10 degrees), how much a droplet's cloud beside a panel leaves there, and how much the wake carries back.
- Mud dries in about 100 s and a dusty road covers a car in about a minute, much faster than real, so that one sees it in a run.
- A road car's bodywork is a box with a bonnet. Panels stand a little further in than the tyres.

## Not in it

Opponents, ghosts and the tandem car stay clean, and so does the view from the driver's seat. Mud has no weight on the truck and does not fall off in cakes. No wipers. Steering angle and tread speed decide where mud lands, body lean does not.

A run starts with a clean car, RECOVER keeps the dirt. Driving through water washes the car up to the water's height, rain does it slowly. The setting `dirt` (View) turns the picture off.
