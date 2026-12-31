# Soft ground and flying earth

On tracks with a dirt surface the ground gives way under the player's car: Badlands, the Dirt Test Track, the Truck Proving Ground, the off-road park, the endless grounds, and tracks from the Track Builder with the Dirt surface, level ones too. Tarmac, touge and v4.8's recordings (`as48`) know nothing of it (Adam, Dec 23: not "on a huge touge course or an f1 circuit right now").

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

Adam, Dec 25: a real Bronco sliding sideways that fast "likely would have dug in and flipped", the sand should pile up "like a bow wake" as the sideways force rises, and the roof should leave marks. The whole of it is in the crawling model, which also drives in high range in the off-road park, on the rock trail and at the river. The push and the wave are in the ordinary high range too, see below.

On hard ground a sliding tyre pulls no harder than its grip, 0.68 on dirt and 0.95 on slickrock. The Bronco goes over at about 1.2 g and the Raptor R at 1.3, so there they slide, as real ones do. In soft ground a tyre stands in a furrow and pushes earth along with its side. The push for each tyre (`wallOf`), with d the depth of its lowest point under the ground beside it, w the width of the ground there and v the speed sideways:

- the earth breaks along a plane that rises at an angle a, and the tyre shoves the wedge above it up that plane;
- as soon as it moves: the weight of the wedge on that plane, with friction phi, and the cohesion along it. On level ground the weakest plane gives Rankine's passive pressure, Kp = tan²(45° + phi / 2);
- and more with speed: density x v² x d x w x (1 + tan a x tan(a + phi)), the speed term that McKyes added to Reece's formula for blades [5]. For Rankine's plane the last factor is 2, for a flat one 1;
- the plane that takes the least force counts, worked out anew for each depth and speed. The faster, the flatter: above about 25 mph the factor is near 1. Where the ground falls away in front of the tyre, down a dune, the wedge weighs against the tyre less.

A tyre is round, so the part of its side that is in the ground is not a box w x d: its area is 2/3 of that, and the mean of depth x depth 8/15 of d². The push acts half as high as the tyre stands in the ground. So it depends on how deep the tyre sinks, on the friction and the cohesion of the soil, and on the speed sideways, as Adam asked on Dec 25 ("surface depth/friction coefficient + lateral speed based"). What each ground has in the park:

| Ground | Friction inside (phi) | Cohesion, kPa | Density, kg/m³ | Grip | Loose for | Bronco's tyre sinks, 38 psi |
|---|---|---|---|---|---|---|
| Sugar sand: strip and all the dunes | 28° | 1.04 | 1,550 | 0.45 | 50 cm | about 10 cm |
| Light (firm) sand | 31° | 1.3 | 1,600 | 0.60 | 25 cm | about 2 cm |
| Red earth between the rocks | 29° | 1.72 | 1,500 | 0.68 | 5 cm | about 4 cm |
| Gravel | 29° | 0 | 1,700 | 0.60 | 3 cm | 3 cm |
| Mud | 11° | 13.79 | 1,800 | 0.40 | 16 cm | about 10 cm |

Friction and cohesion come from the same table 1 in [1]. The densities are ordinary textbook values that were not looked up.

Result, thrown sideways across the ground on 38 psi, four starts for each speed in steps of 5 mph (15 to 45). "From" is the first speed at which at least half of them go over:

| Ground | Bronco from | first version | Raptor R from | first version |
|---|---|---|---|---|
| Dirt road, slickrock | never | never | never | never |
| Gravel | never | 40 | never | never |
| Red earth | 45 | 35 | never | 40 |
| Light sand | 45 | 25 | never | 30 |
| Mud | 35 | 45 | 40 | never |
| Sugar sand | 25 | 20 | 30 | 25 |
| Flat sand between the dunes | 25 | 20 | 30 | now and then |
| Dune faces of 56 to 70%, ten of them, 38 psi | 25 | now and then from 20 | now and then from 30 | not at 25 |
| The same at 12 psi | 30 | 20 | not at 25 | now and then from 20 |

6.9 (tires of the right stiffness, the wave that stays with a hopping tire), measured again in the Surface Lab: gravel never, light sand Bronco 40 and Raptor R never, sugar sand 25 and 30, mud 20 and 25. In mud 6.8 gave the same, so the row above is older than something else that changed since.

**A stiffer tire hops, and hopped onto its own wave.** With the right stiffness (6.9) a tire that slides sideways loses the ground for a hundredth of a second again and again. Two things went wrong then. The wave was left lying as a solid heap in front of the tire, which hit it 1/120 s later with up to five times the truck's weight. Now it slides on with the tire for up to 0.2 s (`HOP` in `plough.js`): it is as fast as the tire, and friction (tan 28° x g) leaves it only 10 cm behind in that time. And the ground followed the load of the tire, which hardly gives now, so both swung against each other. Now the ground is asked for the load at which tire and ground together give as much as they do (`shared()` in `soil.js`), as two springs behind each other. Hardest hit in sugar sand at 25 mph: 5.3 times the truck's weight before, 1.5 after.

The first version tipped trucks too easily (Adam, Dec 25: "slightly too easily"), and firm sand did it almost as early as sugar sand. The reasons:

- The ruts were pressed 120 times a second, and between two of them a tyre at 25 mph moves 9 cm, over the edge of its own furrow. It hit that edge like a kerb, with up to five times the truck's weight, hopped, and dug a hole twice as deep where it came down. Now the furrow goes along with the tyre between two steps (`drift` in `crawler.js`). This also made results jump from speed to speed.
- The side of the tyre counted as a box, and the speed term always had the factor 2.
- The depth beside a leaning truck's tyre was measured 28 cm out along the axle, where a line through the axle is much lower than the tyre's edge. Now it is taken at the edge (`beside` in `low-range.js`).

For comparison: cars that slid sideways into soil in tests slowed at 1.62 g on average before they tripped [6]. The Bronco slows at about 1.5 g at its hardest in sugar sand at 25 mph, and at 2.2 to 3 g from 35 mph on, probably more than a real one: at that speed a tyre should ride up on the sand, which is not in it. From a standstill trucks slide down the dunes on their wheels.

**The wave.** What a tyre pushes out of its furrow goes along in front of it, as real heaped earth in the map, and it pushes back through its height. It slips away around the ends of the tyre after 0.3 m, and after up to 1.2 m when the tyre pushes with half of the truck's weight. So it grows with the force that tips the truck: in sugar sand 11 to 14 cm as the slide starts and about 20 cm just before the truck goes over, in light sand 4 to 7 cm. When the tyre lifts or stops, the wave stays behind as a ridge.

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

## The same earth in high range

Adam, Dec 27: "Roll in the real friction, account for some adder as dirt piles up from plowing or sliding but it's likely nonlinear with time and speed". So on dirt outside Drift a tyre holds with

    F = 0.68 x N (0.65 once it slides) + W,   W = still(d, heap) + fast(d) x v^2

N is the load on the wheel, W the push of the earth from "slide or tip" above (`wallOf`), v the speed sideways, d how deep the tyre stands under the ground beside it. W is not a number that was tuned: it is the formula of the crawling model with the same soil. It works against the slide at each wheel (`shoved` in `dirt.js`). It is not in proportion to speed or time:

- **Speed**: v squared, because the earth has to be got moving.
- **Time**: a truck that slides leans on its outer tyres, they sink deeper, and the wave in front of them grows until as much slips around its ends as comes on. Thrown sideways at 40 mph beside the road, the front outer tyre goes from 4 to 7 cm deep and its wave from 4 to 13 cm within 0.35 s; its push grows by half. The tyre behind it soon runs in its furrow and has nothing to push.
- **Ground**: a road has 1.5 cm of loose earth, the field beside it up to 25 cm.

The Raptor R thrown exactly sideways, no gas. Slowing in g over the first half second; in brackets the most that W has in it, from an eighth of a second on:

| mph | Road, 1.5 cm loose | 5 cm loose | Beside the road, 25 cm |
|---|---|---|---|
| 15 | 0.70 (0.03) | 0.84 (0.10) | 0.86 (0.10) |
| 30 | 0.73 (0.08) | 1.01 (0.35) | 1.06 (0.35) |
| 45 | 0.79 (0.11) | 1.27 (0.51) | 1.46 (0.69) |
| 60 | 0.88 (0.19) | 1.69 (0.89) | 2.21 (1.41) |

That is less than the 1.62 g on average of cars that slid into soil before they tripped [6], up to about 45 mph; at 60 mph beside the road it is more, because a real tyre would ride up on the earth or the truck would tip.

In an ordinary corner on the road a tyre slides sideways at a few mph only, and W stays below 0.1 g. The racing line and the opponents count on 0.68 alone.

What came with it: brakes and gas of opponents, and the red zones of the racing line, stop at the same 0.68. The brakes no longer let go below 5 mph, which made a truck creep down a 60% hill. Below 34 mph (was 30) full steering and full gas are a donut. Stickier rubber helps little on loose ground (`SOFTER` in `grip.js`, our own choice). A simulated driver takes 73 to 78 s for a lap of Badlands instead of 59 to 66.

**Drift on dirt keeps its grip of up to 1.2.** Its tyres have other made-up numbers, and with 0.68 the Raptor R cannot hold a drift with the gas.

## Not in it

- In high range, grip does not change with the soil: 0.68 everywhere on dirt.
- Mud pits of the other dirt tracks keep the drag they had (`v48LiqStep` in `terrain.js`), so pressing a rut there costs nothing extra. In the park mud has a model of its own: `docs/mud.md`.
- Tipping in soft ground and the marks of the body are missing where the crawling model does not drive: high range on Badlands, the Dirt Test Track, the Truck Proving Ground and own tracks. The push of the earth is there, but a truck that slides sideways off the road at 45 mph or more, where a real one may go over, only slows down hard.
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
