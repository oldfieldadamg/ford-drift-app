# Woodward Avenue: a street to cruise

Woodward from 12 to 14 Mile in Berkley and Royal Oak, up one side, around the turnaround and back down the other: 9.1 km (5.7 miles) in the game. From light to light it is 2.4 miles each way, the rest is where one turns round. Menu: On-road, Cruise. Track id `woodward`, `T.cruise` marks it. Adam, Dec 29: "Build the basic version of Woodward, no cars atm" and "Make sure traffic lights work, but detail can be moderate right now". Traffic came the same day, after Adam had seen the list of cars: "Yeah looks good make sure there's no clipping and cars can hit eachother". Then, the same afternoon: "Time to fill in more detail, give me reference photos and decompose detail and critique your method". Adam on that, in the evening: "Fps is fine, and so far so good. Expand the area a bit, let's see the processed car model previews since some didn't look very good." So the mile from 12 to 13 Mile and the skins of the cars came; on the pictures of the cars: "Great much improved". The new mile is not judged yet.

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Both carriageways, turnarounds, side streets, driveways, parking lots, sidewalks, building outlines, which crossings have lights | OpenStreetMap | © OpenStreetMap contributors, ODbL |
| Heights of about four in five buildings | Overture Maps Foundation, release 2026-12-16.0 | ODbL |
| Heights of the ground, 1 m | USGS 3D Elevation Program (Oakland County, 2016) | public domain |
| Trees and their heights | Meta and World Resources Institute | CC BY 4.0 |

Four lanes each way and 45 mph are on the map.

**Looks** follow 20 street photos on Mapillary (drives of September 2018 going north and November 2017 going south, the newest there; CC BY-SA 4.0), looked at, not copied, and kept out of this repo. Photos, credits and sheets with our own screens from the same spots are in the project's folder `woodward/reference/`. They show: yellow signal heads on wires across the road with a no-left-turn sign between them, lamps with V-shaped truss arms in the median, gray asphalt with cracks sealed in tar along nearly every lane line, no yellow line at the median, green route signs at the turnarounds, wooden utility poles on some stretches, billboards on steel frames, rows of small shops with their own awnings and signs, cars parked nose-in right at the road, old pines and young maples in the median. From 12 to 13 Mile they show the church with its tower on the corner of 12 Mile, the wooded cemetery across from it with a gate of stone pillars, flats of three floors, a motel's sign, old oaks and pines in the median and across the road (close together, `drawPosts()`) and hardly any utility poles before Webster Road. Google Street View was not used: its rules forbid taking data from it.

## Our own choices

- **Shop names** are made up (`SHOPS` in `world/build/town-shops.js`), and so are the ads. Which house has which front, awning and sign is worked out from its number, not taken from the photos. "Woodward Dream Cruise" is a name somebody filed as a trademark in 1995; the menu says Woodward Avenue, only its description mentions the cruise.
- Lamps every 52 m, lane dashes 10 ft long and 30 ft apart, stop lines, crosswalks and parking stalls in usual US sizes, not measured there.
- Where exactly signs, billboards, flags, bus shelters, hydrants and median trees stand, and on which eight stretches the utility poles run (`town-street.js`), is ours; the photos only show that there are such things and about how many.
- **Asphalt in front of the shops**: the map has grass there, the photos nearly always a paved lot. `tools/circuits/forecourts.mjs` adds 344 pieces.
- Three buildings are modelled by hand, simply (`landmarks()` in `town-shops.js`): a diner, a brick house with a cupola and a white house with columns. The diner's look is a likeness, its name is not the real one.
- From 12 to 13 Mile `town-places.js` has the church (32 m tall tower, height and shape read off the photos beside the outline on the map), the flats, the cemetery's gate and the motel's sign (its name is made up). The lamps there have one arm in the photos and two in the game.
- About three of five spaces at the shops have a parked car, from eight of the traffic models. The nearest 34 are drawn.
- Streets end after a few hundred metres at a ROAD CLOSED barricade.
- Red lights cost nothing. 100 credits a mile, as in the endless runs. No clock, no laps, no finish, no racing line, no online boards, no helicopter (it would fly between the shops).

## Traffic lights

`physics/signals.js` says which lamp burns when, `render/signals.js` draws the lamps in one draw, `tools/circuits/lights.py` finds stop lines and free places for the posts, `drawSignals()` in `town-street.js` hangs the heads on wires between poles.

- One cycle takes 96 s: 56 s green for Woodward, 4.3 s yellow, 2 s red for all, 28.5 s green for the side street, 3.2 s yellow, 2 s red for all. Yellow is the rule of the Institute of Transportation Engineers: 1 s to react, then braking with 10 ft/s². The real timing of these lights is not known to us.
- **Why 96 s**: 12, 13 and 14 Mile stand about a mile apart, which takes 96 s at 45 mph, with Webster and Normandy Road halfway and half a cycle later, so who drives 45 finds green again and again, in both directions (`offsets()`). At a turnaround there is a wait of up to about half a minute going north and a minute going south, as on the real road.
- The clock is part of the run (`c.signalT`, counted in `step.js`), so lamps and traffic read the same one, and it stops with the pause.

## Traffic

22 cars around the player, on the four lanes of the loop: the 15 everyday cars below and two of our own (Dark Horse, Mach 1, Raptor R, Bronco, Corvette C8, BMW 525i). `modes/traffic.js` drives them, `modes/traffic-door.js` stands in for it until a street with traffic is opened. They are `c.bots`, drawn by `render/others.js` like race opponents.

- **Following**: the Intelligent Driver Model (Treiber, Hennecke and Helbing, Physical Review E 62, 2000), 1.3 s and 2.2 m behind the next car, up to 0.16 g away from a light, 0.22 g gentle braking, 0.8 g at most.
- **Lights**: who can still stop with 0.42 g on yellow stops, and waits for green.
- **Lanes**: they steer at a point ahead on their lane (pure pursuit). They change lanes when theirs ends, when somebody stands in it or when the next one is quicker, and look first whether the way over is free.
- **Moving**: a front and a rear axle, each with 0.8 g of grip, so a car that is hit slides and spins as far as its tires let it. Then the driver brakes, looks around for a moment and drives on; one that stands across the road backs up a little first.
- **Hits** (`physics/boxes.js`): every car is a box of the size it is drawn, measured on the finished model without mirrors. Where two boxes touch they are pushed apart and get an impulse with friction (0.4) and the mass of both cars; at walking pace 0.4 of the speed comes back, less the faster they meet. The same with walls, poles, lamps, signs and trunks. Everybody hits everybody.
- A car left more than 690 m behind comes back somewhere else out of sight.

Our own choices: how many, colors (three of four white, black, gray or silver), how gently they drive. Not there yet: traffic on the side streets, brake lamps and turn signals, dents, pedestrians.

### The 15 cars

From Sketchfab, all CC BY 4.0, picked by Adam on Dec 29; makers and links are in `README.md` and HELP. `tools/traffic/cars.mjs` has their real sizes and weights and says what each material of the file is, `make.mjs` writes `app/data/traffic/<id>.bin` and `.json`: under 10,000 triangles of body and four wheels, `far` under 4,200, `tiny` under 1,100 for cars in the distance and in a jam. No cabins, dark windows.

**Skins**: so few triangles cannot hold a grille or a lamp, and the first version looked rough. So `bake.mjs` takes pictures of the maker's own file straight from the front, rear, side and above and of a wheel, with the paint left out, into `<id>.webp`; `render/skins.js` lays them over all three shapes and lets the car's color show through. All cars share one texture and one draw. `look.mjs` makes pictures of file and shapes side by side. The Toyota badges are left out, as the Corolla's maker asks. The original files are in the project's folder (`new-assets/woodward-traffic/`), not in the repo.

    node --max-old-space-size=8000 tools/traffic/make.mjs <folder with the .glb files> [id ...]   # 5 to 60 s a car
    node --max-old-space-size=6000 tools/traffic/ours.mjs [id ...]     # our own six cars, after a change to one of their models, 10 s a car
    node tools/traffic/bake.mjs <folder with the .glb files> [id ...]  # their skins, after either of the two, 5 to 14 s a car
    node tools/traffic/look.mjs <folder with the .glb files> <out> [id ...]  # pictures to compare, 3 s a car
    node tools/traffic/bodies.mjs            # their sizes and weights into modes/traffic-bodies.js; --check compares

Our own six have files there too: the simple shapes in `models-small/`, which races use from 50 m on, look torn, and the Bronco has no windows in them.

After a change: `node --test app/test/traffic.test.js` (nobody runs a red light, no two cars overlap, a hit keeps momentum and never adds energy, nobody ends up in a wall).

Cost: the start download grows by the stand-in only; the street brings the cars. The heaviest case is a jam: all 22 cars within 150 m ahead, up to 480,000 of 520,000 triangles, parked cars included (`node tools/drive-next.mjs woodward`). So only the nearest two have detail and turning wheels, the next two and whoever is closer than 22 m the `far` shape, the rest `tiny`, and all shadows come from `tiny` (`render/others.js`). About 0.1 ms more for a step of the driving model on the cloud machine.

## How it is built

`T.circuit` as for the real circuits, with `physics/circuit.js` for the edges: on this track side streets, lots and sidewalks count as asphalt (`circuitEdge`), so one may drive anywhere that is paved. `world/build/circuit.js` calls `town.js` in place of kerbs, braking boards and the start arch; `town.js` is loaded with the look of the measured tracks.

| File in `world/build/` | What |
|---|---|
| `town.js` | the street itself: curbs, driveways, marks, sealed cracks |
| `town-street.js` | signals, road signs, lamps, median trees, barricades, utility poles, billboards, flags, bus shelters, hydrants |
| `town-shops.js` | shop fronts, their signs and roofs, the three landmarks, parked cars |
| `town-places.js` | church, flats, cemetery gate and motel sign between 12 and 13 Mile |
| `town-signs.js` | what road signs and billboards show, as painters for `world/signs.js` |
| `town-kit.js` | posts, boards, wires, and `free()`, which finds room beside the road |

**What keeps it cheap**: small things go into blocks named `near ` or `mid ` (`chunks.js`), which `land.js` leaves out beyond 380 m and 690 m, and the ground of the lots uses fewer squares. Although much was added, the land in view went from about 265,000 triangles to about 135,000 at the start. Shop windows have a material of their own (18 in `surface.js`), darker and with wider panes than those of city blocks. A lamp that stands less than 1.5 m from the road is left out.

To make it again (needs the internet, `GDAL_DISABLE_READDIR_ON_OPEN=EMPTY_DIR`): `osm.py woodward`, `woodward.py`, `fine.py`, `cover.py`, `circuits.py woodward` in `tools/circuits/`, then `node tools/circuits/forecourts.mjs woodward`, `node tools/circuits/solid.mjs woodward` and `node tools/track-cards.mjs`. After any change to posts, lamps, signs or buildings run `solid.mjs` again: the picture and the colliders must have the same things, or the page stops while loading. Then `node --test app/test/woodward.test.js app/test/traffic.test.js app/test/sides.test.js`, `node tools/drive-next.mjs woodward`.

## Next

Traffic on the side streets, brake lamps and turn signals, people, more landmarks by hand (the car dealer, the corner store with arches), classic cars at the shops, more miles (14 Mile to Maple).
