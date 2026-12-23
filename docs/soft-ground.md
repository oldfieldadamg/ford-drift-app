# Soft ground and flying earth

On dirt tracks the ground gives way under the player's car. `app/src/physics/soil.js` works it out, `app/src/render/earth.js` draws it. v4.8's recordings (`as48`) and tarmac know nothing of it.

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
- The ridge beside a rut is 45% as high as the rut is deep.
- How wide and how large tyres are goes by the kind of car, not by each car's data.

## Not in it

- Grip does not change with the soil. Dirt still has about 1 g (`Grip on dirt`), so trucks climb out of holes and through sand more easily than real ones.
- Mud keeps the drag it had (`v48LiqStep` in `terrain.js`), so pressing its rut costs nothing extra. Mud closes over ruts, so none are drawn.
- Opponents, the lead car and ghosts leave no ruts and do not feel the player's.
- Flat dirt tracks of the player's own without any jump or hill have no suspension model, so no soft ground either.

## What it costs

Two draws. Measured on the software renderer at 844 x 390: a picture takes 1 to 9% longer, the most in a donut with all 2,400 lumps lying about. A step of the physics takes 0.007 to 0.017 ms longer (0.07 to 0.10 ms in all). No real phone has been tried.

The map of ruts holds the last 1,600 squares of 6 x 6 m; older ruts close again. 5,000 pieces of rut and 2,400 lumps are drawn, the oldest go first.

## For another model of the car

`rutAt(c, x, y)` is the depth of the ruts at a point, in game units. `soilStep` takes the place, load, speed and tread speed of each wheel and returns how deep each stands and the forces on the car. It keeps the ruts itself.

## Sources

1. NASA TM-20250006958, table 1: https://ntrs.nasa.gov/api/citations/20250006958/downloads/TM-20250006958.pdf
2. Table 2.1 of a thesis at Politecnico di Torino, from Iagnemma et al. (2004): https://webthesis.biblio.polito.it/16627/1/tesi.pdf
