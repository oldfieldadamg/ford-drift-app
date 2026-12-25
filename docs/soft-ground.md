# Soft ground and flying earth

On tracks with a dirt surface the ground gives way under the player's car: Badlands, the Dirt Test Track, the Truck Proving Ground, the last climb of the Sandstone Trail, and tracks from the Track Builder with the Dirt surface, level ones too. Tarmac, touge and v4.8's recordings (`as48`) know nothing of it (Adam, Dec 23: not "on a huge touge course or an f1 circuit right now").

| File | What it does |
|---|---|
| `physics/earth-map.js` | the shape of the ground: heights in squares of 5 cm, pressed, dug, heaped up, sliding |
| `physics/soil.js` | the soils, how deep each wheel stands, what it digs and what that costs |
| `physics/plough.js` | what pushes on the side of a sliding tyre, and the wave of earth in front of it |
| `physics/body-marks.js` | the marks of roof, bonnet, sides, bumpers and wheels of a truck that lies or scrapes on the ground |
| `render/hollows.js`, `world/hollow-shader.js` | draw that shape: a fine net where something changed |
| `physics/scrape.js` | sparks from rollovers on asphalt, a truck's bottom on rock and concrete barriers; chips off rock |
| `render/blowing-dust.js` | dust that the wind lifts off dry, open ground |
| `render/earth.js` | flying lumps, stones and sparks, and flat painted ruts: beyond 23 m, in the drone replay, and with the setting "Real holes and heaps in dirt" off |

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

## A tyre that slides sideways: slide or tip

Adam, Dec 25: a real Bronco sliding sideways that fast "likely would have dug in and flipped", the sand should pile up "like a bow wake" as the sideways force rises, and the roof should leave marks. This is in the crawling model only, which also drives in high range in the off-road park, on the rock trail and at the river.

On hard ground a sliding tyre pulls no harder than its grip, 0.68 on dirt and 0.95 on slickrock. The Bronco goes over at about 1.2 g and the Raptor R at 1.3, so there they slide, as real ones do. In soft ground a tyre stands in a furrow and pushes earth along with its side. The push for each tyre (`wallOf`), with d the depth of its lowest point under the ground beside it, w the width of the ground there and v the speed sideways:

- as soon as it moves: w x (½ x density x g x Kp x (d + height of the wave)² + 2 x cohesion x d x root of Kp), Rankine's passive pressure, Kp = tan²(45° + phi / 2);
- and more with speed: density x v² x d x w x Na, the speed term that McKyes added to Reece's formula for blades [5]. Na = 2 for a smooth, upright wall.

It acts half as high as the tyre stands in the ground. Cohesion comes from the same table 1 in [1]: dry sand 1.04 kPa, sandy loam 1.72, lean clay 13.79, firm sand 1.3. The densities, 1,500 to 1,800 kg/m³, are ordinary textbook values that were not looked up.

Result, thrown sideways across level ground at 15, 25, 35 and 45 mph, on 38 psi (`/mnt/project-files/tip-or-slide/one.mjs` in the project files):

| Ground | Bronco goes over at | Raptor R goes over at |
|---|---|---|
| Dirt road, slickrock | never | never |
| Gravel, loose for 3 cm | 45 | never |
| Red earth between the rocks | 35, 45 | 45 |
| Firm sand | 25, 35, 45 | 35, 45 |
| Sugar sand of the Surface Lab | 35, 45 | 25, 35, 45 |
| Mud | 45 | never |

It is no fixed speed: a truck that just stays up at one speed may go over at a lower one, because it bounces, and a slightly different start can end differently. In the flat sand between the dunes the Bronco leaned 45 degrees at 35 mph and stayed up; aired down to 12 psi it goes over at 25. On dune faces the Bronco goes over in some slides that start at 15 mph; from a standstill it slides down on its wheels. The Raptor R leans up to 55 degrees there. Hard steering and handbrake turns on level sand lean the trucks 5 degrees at most. For comparison: cars that slid sideways into soil in tests slowed at 1.62 g on average before they tripped [6].

**The wave.** What a tyre pushes out of its furrow goes along in front of it, as real heaped earth in the map, and it pushes back through its height. It slips away around the ends of the tyre after 0.3 m, and after up to 1.2 m when the tyre pushes with half of the truck's weight. So it grows with the force that tips the truck: about 6 cm in a gentle slide, 15 to 20 cm just before the truck goes over. When the tyre lifts or stops, the wave stays behind as a ridge.

Ruts are pressed where the tyre touches the ground, not under its hub: on a dune of 60% that is 25 cm further down the slope. Only sideways: fore and aft it would let the Bronco at 38 psi climb a dune from its foot, where it should dig in.

## Marks of the body

The skin of both trucks is a net of points 8 cm apart, on cuts measured from the drawn models (`SHAPES`), with the outsides of the wheels. Where the body presses on the ground, the points that touch give the area, weight over area gives the pressure, and Bekker's formula how deep it goes: a flat roof 0.7 cm in dry sand, an edge about 7. Marks go no deeper than the ground is loose, so there are none on rock. Mud closes over them. A body that slides shoves the loose earth along and leaves it in a heap where it stops. The marks are only felt as height: the edge of a mark does not catch the bumper (`firm` in `crawler.js`), or trucks would go nose over in their own dents.

## Stones, chips and sparks

Only for the eye: nothing here touches the driving. All are drawn with the flying lumps, in the same one draw. The graphics card works out their whole way from how they start.

- Some of what a wheel throws is stones: 12% on dirt roads and fields, 25% between red rocks, 2% in sand, none in mud. Earth stays where it falls; a stone jumps three times, each time lower, and rolls to a stop. It comes back up with 30% of the speed it came down with (measured: 28 to 32% on soft soil) and keeps 82% of its speed along the ground (measured: 80 to 83%) [3].
- In low range and on rock (the crawling model), `crawler.js` keeps the place where skid plates, bumpers or sills rub hardest (`s.rub`). On bare rock that throws chips, more after a hard knock. They bounce with 35% (measured on bedrock: 33 to 37%) [3].
- Sparks come from three things only (Adam, Dec 24): a car on its side or roof that slides on asphalt (`rollover.js`), the bottom of a truck in low range on rock, not its roof or sides (`rub.under` in `crawler.js`), and a car that scrapes a concrete barrier or wall (`collide.js`). Guard rails, tyre walls, buildings, trees, grass and dirt strike none. Only the player's car does. `concrete` in the files of `data/colliders/` has the numbers of the boxes that are concrete; `node tools/concrete.mjs` writes it.
- Sparks fly only when the steel slides faster than 1 m/s. Below that, rubbing steel is said to be unlikely to make dangerous sparks [4]. They bounce like chips and are out after 0.25 to 0.8 s. At most 500 a second. Under a truck they are seen best from behind or from the side, and at night.

## Dust in the wind

Gusts of 8 to 13 flat puffs, 36 at most, in front of the camera and 4 to 24 m from the truck. The direction of the wind stays the same for a run. None in rain, over rock, mud or water, in woods, or where grass holds the ground (there only over the road). The puffs go into the draw of the smoke. The setting "Crowds and ambience" turns them off.

## The car in the way

Adam, Dec 25: water, dust and dirt still showed through the truck. There were three causes. Puffs are drawn nearer to the eye than they are (three times their size), so that the ground does not cut them in half; that put a puff behind the truck in front of it. Lumps flew where the tyre threw them, also up through the floor and out of the bonnet. And the water's surface went on inside the cabin.

Now a small picture of how far away the cars are (`render/cover.js`) hides what is behind them, softly where a puff touches the body; the hull, a shape with a floor, sides and a roof line taken from the model, keeps puffs, lumps and water out of the car; and a lump that would come up under the floor hits it and drops (`physics/under-body.js`). Spray starts at the side of the truck. Sparks are left alone. From the driver's seat only the hull counts. On the software renderer a picture in heavy dust takes 306 ms instead of 295, which is about as much as two runs differ; not measured on a phone.

## Our own choices, without a measured figure

- How deep the ground is loose: 1.5 cm on roads, 0.3 cm on ramps (so that jumps stay as they are), 25 cm beside the road, 40 cm in the sand. A spinning wheel tears up 3.5 cm more of a road.
- The tread leaves half full, and 60% of what flies is lumps one can see.
- The shares that go to the sides and come down behind a wheel, and how steep the walls of a rut stand: rise over run 2 in loam, which sticks together, 0.6 in sand.
- The ridge beside a painted rut is 45% as high as the rut is deep.
- How wide and how large tyres are goes by the kind of car, not by each car's data.

- How many of the lumps are stones, how many chips and sparks come from how much rubbing (a chip for each 500 J, a spark for each 60 J, for a car of 1,700 kg), how fast they leave, how long sparks glow, and what stops a rolling stone (0.6 g).
- How far a wave of earth goes along with a tyre (0.3 to 1.2 m), that it stands at 31 degrees, and how far a sliding body shoves earth (6 to 36 cm in a step).
- The wind blows at 4.9 to 8.1 m/s. No figure for the wind that lifts this kind of dust has been checked.

## Not in it

- Grip does not change with the soil. Dirt still has about 1 g (`Grip on dirt`), so trucks climb out of holes and through sand more easily than real ones.
- Mud keeps the drag it had (`v48LiqStep` in `terrain.js`), so pressing its rut costs nothing extra. Mud closes over ruts, so they are felt but not drawn.
- Tipping in soft ground, the wave and the marks of the body are missing where the crawling model does not drive: high range on Badlands, the Dirt Test Track, the Truck Proving Ground and own tracks.
- Trees and rocks that a truck slides into only slow it down; they do not trip it.
- Opponents, the lead car and ghosts leave no ruts and do not feel the player's.

## What it costs

Three draws at most. On the software renderer at 960 x 540 a picture of a donut takes 5 to 11% longer than with painted ruts. A step of the physics takes 0.1 to 0.2 ms longer than with the first, flat version of the ruts. The push on the sides of tyres and the wave add 0.1 to 0.25 ms to a step of a truck in the park, and the marks of the body about 0.6 ms while it slides on its side or roof. No real phone has been tried. The setting saves the drawing, not the physics, so that driving and times are the same.

## For another model of the car

`rutAt(c, x, y)` is the depth of the ruts at a point, in game units, less than 0 on a heap; `softAt` is the same without steps, near the car only. `soilStep` takes the place, load, speed and tread speed of each wheel and returns how deep each stands and the forces on the car. It keeps the ground itself.

## Sources

1. NASA TM-20250006958, table 1: https://ntrs.nasa.gov/api/citations/20250006958/downloads/TM-20250006958.pdf
2. Table 2.1 of a thesis at Politecnico di Torino, from Iagnemma et al. (2004): https://webthesis.biblio.polito.it/16627/1/tesi.pdf
3. Rocscience, coefficients of restitution for RocFall: https://www.rocscience.com/help/rocfall/documentation/slope/materials/reference-tables/rocscience-coefficient-of-restitution-table-in-rocfall
4. Mechanical sparks and ATEX: https://powderprocess.net/Safety/Mechanical_Sparks_ATEX.html
5. Forces on a blade in soil, with McKyes' speed term: https://www.mdpi.com/2076-3417/15/22/12306
6. SAE 900366, quoted in https://www.jhscientific.com/downloads/Rollovers.pdf
