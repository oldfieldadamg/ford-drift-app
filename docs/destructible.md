# What breaks when a car hits it

Adam, Dec 29, 2026: "Make sure on all tracks aevwrything that can be destructible is". So on every track, own tracks and the endless modes too, whatever would give way to a car in reality does: it falls, slides, flies off or goes to pieces.

## What gives way, and what does not

- **Gives way:** wire fences, tire walls, hedges, signs, marker stakes, braking boards, tents, canopies, stalls, tables, crates, spools, bins, flags, light masts, rail fences, cacti, junipers, shrubs, sheds, stone markers (cairns), mine carts, parked cars, trucks and campers (shoved, not broken), and trees up to 60 cm thick if the hit is hard enough.
- **Stays:** concrete, guard rails, buildings, grandstands, rock, the start arch, US billboards on steel posts, bridges, trees thicker than 60 cm.
- **Nobody gets hurt:** nothing with a person in or on it moves (marshal posts, food trucks, campers with their tailgate party: `MANNED` in `tools/loose.mjs`), nothing falls within 4.4 m of a person, and fences, hedges and tire walls (`guard`) stay solid where people stand within 41 m behind or beside them.

New on the real circuits: long straight walls (more than 118 m) had no collision at all before, because v4.8 left out boxes of that length. They are solid in pieces now.

## How it works

Everything stands in the scenery and costs nothing until it is hit.

1. `tools/loose.mjs` says for each track what can come loose and writes it into the collider files (`loose`, `many`, `fell`; the format is in `physics/standing.js` and `core/join-solid.js`). The builders in `world/build/` tag what they build with `loose()` and `looseWall()` from `capture.js`; the pieces of the venue files go by name (`PIECES`).
2. `physics/standing.js` joins that to what a car can hit. `givesWay()` in `physics/smash.js` compares the energy of the hit with what holds the thing. Below that it is a wall. A hit that was nearly enough leaves it weaker.
3. Then it becomes one of the movable things of `physics/props.js`, with mass, friction and tipping. From its own closing speed (`snap`) on it falls apart (`shatter()`), and the pieces fly, bounce, slide and come to rest (`bitsStep()`). At most 420 pieces in a run.
4. `render/debris.js` takes it out of the scenery, cuts the pieces from its real shape and draws all of them in one draw. It is fetched when the car first moves (`render/breaking.js`). Trees fall in `render/trees.js`, the last twelve.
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

**Own estimates, without a source:** the holds, masses and closing speeds of everything else in `KINDS`, *σ* and *k* for trees, the friction of what lies on the ground (0.55), its bounce (0.28), how pieces scatter, and how fast a tree falls at first.

**Left out:** the car itself stays as it is (body damage is a job of its own, see the crash lab), and broken things leave no splinters smaller than a piece of the shape. A tree breaks at its foot and does not splinter.

## Checks

`node --test app/test/smash.test.js app/test/world.test.js app/test/crash.test.js app/test/endless.test.js`, `node tools/loose.mjs --check` (46 s), and pictures: `node tools/smash-shots.mjs <folder> spa:hedge:45 "park:tree<60:35:f150_raptor_r"`.

Cost: a step of the physics takes 0.14 ms on Spa and 0.6 ms in the park, within 10% of before (16% on the Endless Trail). One draw more once something has broken. Not measured on a phone.
