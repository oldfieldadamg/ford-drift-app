# What breaks when a car hits it

Adam, Dec 29, 2026: "Make sure on all tracks aevwrything that can be destructible is". So on every track, own tracks and the endless modes too, whatever would give way to a car in reality does: it falls, slides, flies off or goes to pieces.

## What gives way, and what does not

- **Gives way:** wire fences, tire walls, rows of flat tires, hedges, signs, marker stakes, braking boards, tents, canopies, stalls, tables, crates, spools, bins, flags, light masts, rail fences, cacti, junipers, shrubs, sheds, stone markers (cairns), mine carts, parked cars, trucks and campers (shoved, not broken), and trees up to 60 cm thick if the hit is hard enough.
- **Stays:** concrete, guard rails, buildings, grandstands, rock, the start arch, US billboards on steel posts, bridges, trees thicker than 60 cm.
- **Low rows of flat tires** (`tirerow`, MotorLand): three old tires in 2 m, 27 kg, a third in the soil (own estimate: 300 J). They keep no car away from anybody, so they give way beside people too.
- **Nobody gets hurt:** nothing with a person in or on it moves (marshal posts, food trucks, campers with their tailgate party: `MANNED` in `tools/loose.mjs`), nothing falls within 4.4 m of a person, and fences, hedges and tire walls (`guard`) stay solid where people stand within 41 m behind or beside them.

New on the real circuits: long straight walls (more than 118 m) had no collision at all before, because v4.8 left out boxes of that length. They are solid in pieces now.

## How it works

Everything stands in the scenery and costs nothing until it is hit.

1. `tools/loose.mjs` says for each track what can come loose and writes it into the collider files (`loose`, `many`, `fell`; the format is in `physics/standing.js` and `core/join-solid.js`). The builders in `world/build/` tag what they build with `loose()` and `looseWall()` from `capture.js`; the pieces of the venue files go by name (`PIECES`).
2. `physics/standing.js` joins that to what a car can hit. `givesWay()` in `physics/smash.js` compares the energy of the hit with what holds the thing. Below that it is a wall. A hit that was nearly enough leaves it weaker.
3. Then `physics/wreck.js` takes over, see "How things break" below: it bends, falls or goes to pieces. Parked cars, trucks and campers are shoved by `physics/props.js`. At most 420 pieces in a run.
4. `render/debris.js` takes it out of the scenery and draws it where it is now, bent corner by corner or cut into pieces of its real shape, in one draw for each material; `render/splinters.js` has stumps, torn trunks, slivers and tires. Both files and `wreck.js` are fetched when the car first moves (`render/breaking.js`); until then, for about a tenth of a second, everything is solid. Trees lie in `render/trees.js`, the last twelve.
5. The recording of a run keeps it all, for the replay and the slow motion (`replay/recording.js`). A new run puts everything back.

The endless modes make their ground as one drives, so `physics/endless-loose.js` remembers what was broken there. The recordings of v4.8 (`as48`) know nothing of any of it.

**A new thing beside a track:** build it inside `loose(X, kind, yaw, () => ...)`, or with `capBeg()` and `capEnd()` with any kind of `KINDS`, then `node tools/loose.mjs <track>`. A new piece of a venue needs a line in `PIECES`, `SOLID` or `MANNED`. After `golden.mjs`, `survey/solid.mjs`, `circuits/solid.mjs`, `dirt-test-solid.mjs` or `venues.mjs` run it again: they write the files without these lists. A new tree set: first `node tools/trees/trunks.mjs`.

## The hit

A car of mass *m* that closes in with speed *v* has *E = ½ m v²*. A thing whose hold takes *W* joules lets go if *E > W*, and the car goes on with *v' = √(v² − 2W/m)*. After that the thing is hit as a free body: momentum is kept, with a small bounce *e*.

| | Published | In the game |
|---|---|---|
| Guard rail post, 6 x 8 in pine, hit at 20 to 23 mph | 17.9, 19.7 and 28.8 kJ to turn in the soil; one broke at 6.1 kJ ([MwRSF TRP-03-256-12](https://mwrsf.unl.edu/researchhub/files/Report27/TRP-03-256-12.pdf)) | posts with signs or flags 6.1 kJ. Thinner ones less, estimated from their section |
| Sign and lamp supports made to break away | may take at most 16 ft/s off a car, better 10 ([NAP 27869, chapter 6](https://www.nationalacademies.org/read/27869/chapter/6)) | light mast: 9 kJ and 380 kg, together about 11 ft/s off a Mustang at 35 mph |
| Whole tree, trunk *d* in metres | *W = 640 d²* kJ for spruce of 0.2 to 0.6 m, 102 kJ at 0.40 m ([Lundström and others 2009](https://core.ac.uk/download/20643912.pdf)); 160 kJ for silver fir of 0.40 m (Dorren and Berger 2006, quoted there) | the same formula, plus what the car's front takes, see below |

**Trees.** Those tests used a hard trolley. A car crumples first, until its push is as large as the trunk's strength in bending half a metre above the ground: *F = π σ d³ / 32 / 0.5 m*, with *σ* = 45 MPa for green wood, and a front of *k* = 350 kN/m. That takes *F² / 2k* more. So:

| Trunk | Takes | A Mustang (1.7 t) breaks it from |
|---|---|---|
| 10 cm | 6.5 kJ | 6 mph |
| 20 cm | 33 kJ | 14 mph |
| 30 cm | 139 kJ | 29 mph |
| 40 cm | 558 kJ | 57 mph |
| 50 cm | 1.9 MJ | 106 mph |

How thick a trunk is comes from the shape of the tree that is drawn (`tools/trees/trunks.mjs`), so a birch breaks and an old cedar does not. Most trees beside the Japanese mountain roads are 50 cm and more: they stop a car, as they would.

**Own estimates, without a source:** the holds, masses and closing speeds of everything else in `KINDS`, *σ* and *k* for trees, the friction of what lies on the ground, its bounce, and how pieces scatter.

**Left out:** the car itself stays as it is (body damage is a job of its own, see the crash lab). Pieces do not touch each other or the walls. Branches of a falling tree pass through the car, only the trunk is solid.

## How things break

Adam, Dec 29, 2026: "Much better, let's study how they break and work on stuff like flag poles bending and falling over, trees splintering, and nothing clipping".

### What tests and studies show

| Thing | In reality | In the game |
|---|---|---|
| Aluminum pole, low energy absorbing (EN 12767) | "often bends under the vehicle before it breaks or shears" ([Hydro](https://hydro.com/globalassets/08-about-hydro/hydro-worldwide/netherlands/pole-products/brochures/hydro-pole-products-passive-safe-columns.pdf)) | flag poles bend at the ground and again at the bumper, are pressed flat, and the car drives over them; most stay rooted, some tear off (after 13 kJ of bending at the ground, an estimate) |
| Lamp pole on a base that shears, 50 ft, 2,413 lb car at 19 mph | base off after 0.12 s, the pole falls on the roof at 3.8 s and on the ground at 4.8 s ([NCHRP, chapter 4](https://www.nationalacademies.org/read/27869/chapter/4)) | the foot is kicked ahead, the pole turns over the roof and lands behind the car |
| Steel lamp pole that stays connected, 12 m | takes a car from 98 to 29 km/h (Jedlinski and others 2020) | none on our tracks |
| Wire fence, car at 57 mph | the middle post bends over and the car goes over it, the net comes off its posts ([TTI 146-10](https://library.ctr.utexas.edu/hostedPDFs/tti/146-10.pdf)) | the panel folds down at the ground, the car drives over it |
| Green wood | cracks partway across, then along the grain: greenstick fracture ([Ennos and van Casteren 2010](https://doi.org/10.1098/rspb.2009.2093)) | a stump and a torn end with spikes up to about 3 trunk widths long, longest on the side that was hit, and slivers |
| Timber pole | breaks near the ground, the energy goes into the car's front, the break and moving the pole (SAE 2011-01-0288) | the same: hold in "The hit", then a trunk with its mass (900 kg/m³) |

Other games: we only found players' descriptions of BeamNG and Forza, no figures.

### Things that bend

Points with mass, joined by rods, 120 times a second, with the method of small position corrections (XPBD, Macklin and others 2016). At each joint the bend is *e* = |direction after − direction before|. It costs nothing up to what springs back; then the tube yields:

- strength of a thin tube in bending: *Mp = σ D² t*. A flag pole (4 in, 1/8 in wall, 6063-T6 with σ = 170 MPa, as in [this one](https://flagdesk.com/p/eder-atlas-series-flagpole/ECSA20)): 5.4 kN·m, so 8.5 kJ to fold it by 90 degrees.
- whatever goes beyond stays bent. The push of a joint goes along *e*, so it never turns the whole thing by itself.
- the car pays for the metal it bends and for the speed it gives away, *J = (2 ΔE + W) / v*, not more than folding each upright flat twice.

`BENDS` in `wreck.js` has the grid and strength of each kind. Real: the tubes of flags, posts and lamps. Own estimates: cloth, plastic, foam, sheet metal, and the energy at the foot.

### Things that fall apart or fall over

Boxes, trunks and tires with mass and turning, touched at their corners: *j = −(1 + e) v / (1/m + (r × n)·I⁻¹(r × n))*, friction 0.5 on the ground and 0.25 on paint, real gravity, air drag. A trunk keeps its foot at the stump until the fibers let go.

### Nothing goes through

- `physics/car-hulls.js` (`node tools/car-hulls.mjs`, 5 s, after a new car) has the outline of all 17 cars from their models: width in 20 slices, height in 3 bands across. Whatever ends up inside is put outside the shortest way, or below the floor if it came from there.
- What lies on the car for more than a second slides off sideways, so that nobody drives on with a pole on the hood.
- Measured: 36 kinds x 4 cars x 15, 30 and 60 mph on flat ground, from a quarter of a second after the hit. In 429 of 432 nothing was deeper than 2 cm in the car, the others were 3, 13 and 66 cm (a tent's cloth, for 0.2 s). In the ground: nothing. On hills a hedge or a tire wall can be up to 30 cm in the car for a moment.
- The pictures are drawn 3 cm or more above the ground of the physics, as everywhere.

## Checks

`node --test app/test/wreck.test.js app/test/smash.test.js app/test/world.test.js app/test/crash.test.js app/test/endless.test.js`, `node tools/loose.mjs --check` (46 s), and pictures: `node tools/smash-shots.mjs <folder> spa:hedge:45 "park:tree<60:35:f150_raptor_r"`.

Cost: a step of the physics takes 0.14 ms on Spa and 0.6 ms in the park, within 10% of before (16% on the Endless Trail). One draw more once something has broken. Not measured on a phone.
