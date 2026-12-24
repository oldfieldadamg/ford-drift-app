# Soft ground and flying earth

On tracks with a dirt surface the ground gives way under the player's car: Badlands, the Dirt Test Track, the Truck Proving Ground, the last climb of the Sandstone Trail, and tracks from the Track Builder with the Dirt surface, level ones too. Tarmac, touge and v4.8's recordings (`as48`) know nothing of it (Adam, Dec 23: not "on a huge touge course or an f1 circuit right now").

| File | What it does |
|---|---|
| `physics/earth-map.js` | the shape of the ground: heights in squares of 5 cm, pressed, dug, heaped up, sliding |
| `physics/soil.js` | the soils, how deep each wheel stands, what it digs and what that costs |
| `render/hollows.js`, `world/hollow-shader.js` | draw that shape: a fine net where something changed |
| `render/earth.js` | flying lumps, and flat painted ruts: beyond 23 m, in the drone replay, and with the setting "Real holes and heaps in dirt" off |

## The shape of the ground

- 51 x 51 m around the car are at hand; what is further away is kept in squares of 1.6 m, so ruts and holes are still there on the next lap. The oldest of 5,000 squares close again.
- A tyre rests on the highest places under its round shape and presses that shape in. Each square remembers how far it has been pressed, so a second wheel only presses what is new, and a heap carries a wheel once it is firm.
- Of the earth under a tyre 45% goes to the sides, the rest is pressed together. 60% of what a spinning wheel digs out comes down up to 1.6 m behind it. Loose earth takes 25% more room than firm earth.
- Walls slide until they are no steeper than the soil stands, heaps no steeper than 31 degrees. Sliding neither makes nor loses earth.
- Wheels feel holes and heaps in high range (as height under each wheel in `jumps.js`) and in low range (`low-range.js` reads the same map).

## How it is drawn

The heights go to the graphics card as a picture, only where they changed. Squares of net, 0.8 m wide, lie over changed ground; the ground itself leaves those places out. Height, direction and colour of the untouched ground come from a picture of it seen from straight above, made again every 5.5 m, so the net fits on hills. In mirrors the ground is flat.

## The soils

Bekker's formula: pressure = (kc / b + kf) x depth ^ n, with b the width of the tyre. A wheel sinks until that carries its load; pressing the rut costs a force against the wheel (Bekker's compaction resistance). A second wheel in the same rut presses nothing new and rolls free.

| Soil | kc | kf | n | phi | Where | Raptor R sinks | costs, share of the load |
|---|---|---|---|---|---|---|---|
| Sandy loam, 15% water | 5.27 | 1515.04 | 0.7 | 29 | roads and fields | 3.7 cm | 15% |
| Dry sand | 0.99 | 1528.43 | 1.1 | 28 | the bend after the logs on the Truck Proving Ground | 9.5 cm | 24% |
| Lean clay, 32% water | 1.52 | 119.61 | 0.15 | 11 | mud pits | 7.7 cm | see below |

kc in kN/m^(n+1), kf in kN/m^(n+2), phi in degrees. The costs are for the first wheel in a rut. The clay row is in table 1 of [1], which quotes Wong, Theory of Ground Vehicles (2001); [2] has sand, loam and a clayey soil with nearly the same numbers.

## A spinning wheel

- The tread carries earth away: tyre width x tread depth x share of the tread that is hollow x half full x slip speed. Held on the spot in a field, a Raptor R digs itself in by about 6 cm a second at first.
- It stops when nothing loose is left or the car sits on its belly (29 cm for trucks, 12 cm for cars).
- To get out, a wheel climbs the wall of its hole. That pushes the car back, at most as steep as loose earth stands (the angle phi).
- What is carried away flies: lumps as large as 1 to 4 cm, with 45 to 90% of the speed of the tread, and dust from dry ground.

## Our own choices, without a measured figure

- How deep the ground is loose: 1.5 cm on roads, 0.3 cm on ramps (so that jumps stay as they are), 25 cm beside the road, 40 cm in the sand. A spinning wheel tears up 3.5 cm more of a road.
- The tread leaves half full, and 60% of what flies is lumps one can see.
- The shares that go to the sides and come down behind a wheel, and how steep the walls of a rut stand: rise over run 2 in loam, which sticks together, 0.6 in sand.
- The ridge beside a painted rut is 45% as high as the rut is deep.
- How wide and how large tyres are goes by the kind of car, not by each car's data.

## Not in it

- Grip does not change with the soil. Dirt still has about 1 g (`Grip on dirt`), so trucks climb out of holes and through sand more easily than real ones.
- Mud keeps the drag it had (`v48LiqStep` in `terrain.js`), so pressing its rut costs nothing extra. Mud closes over ruts, so they are felt but not drawn.
- Opponents, the lead car and ghosts leave no ruts and do not feel the player's.

## What it costs

Three draws at most. On the software renderer at 960 x 540 a picture of a donut takes 5 to 11% longer than with painted ruts. A step of the physics takes 0.1 to 0.2 ms longer than with the first, flat version of the ruts. No real phone has been tried. The setting saves the drawing, not the physics, so that driving and times are the same.

## For another model of the car

`rutAt(c, x, y)` is the depth of the ruts at a point, in game units, less than 0 on a heap; `softAt` is the same without steps, near the car only. `soilStep` takes the place, load, speed and tread speed of each wheel and returns how deep each stands and the forces on the car. It keeps the ground itself.

## Sources

1. NASA TM-20250006958, table 1: https://ntrs.nasa.gov/api/citations/20250006958/downloads/TM-20250006958.pdf
2. Table 2.1 of a thesis at Politecnico di Torino, from Iagnemma et al. (2004): https://webthesis.biblio.polito.it/16627/1/tesi.pdf
