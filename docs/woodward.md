# Woodward Avenue: a street to cruise

Woodward from 13 to 14 Mile in Royal Oak, up one side, around the turnaround and back down the other: 5.6 km (3.5 miles) in the game. From light to light it is 1.2 miles each way, the rest is where one turns round. Menu: On-road, Cruise. Track id `woodward`, `T.cruise` marks it. Adam, Dec 29: "Build the basic version of Woodward, no cars atm" and "Make sure traffic lights work, but detail can be moderate right now". So there is no traffic and there are no classic cars yet. Not judged by Adam, not measured on a phone.

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Both carriageways, turnarounds, side streets, driveways, parking lots, sidewalks, building outlines, which crossings have lights | OpenStreetMap | © OpenStreetMap contributors, ODbL |
| Heights of about four in five buildings | Overture Maps Foundation, release 2026-12-16.0 | ODbL |
| Heights of the ground, 1 m | USGS 3D Elevation Program (Oakland County, 2016) | public domain |
| Trees and their heights | Meta and World Resources Institute | CC BY 4.0 |

Four lanes each way and 45 mph are on the map. The tall two-armed lamps in the median, low shops with signs on poles and lots in front follow one street photo on Mapillary (Nov 2017), looked at, not copied.

## Our own choices

- **Shop names** are made up (`SHOPS` in `world/build/town.js`), so are fronts, awnings and signs. "Woodward Dream Cruise" is a name somebody filed as a trademark in 1995; the menu says Woodward Avenue, only its description mentions the cruise.
- Lamps every 56 m, lane dashes 10 ft long and 30 ft apart, stop lines, crosswalks and parking stalls in usual US sizes, not measured there.
- Buildings are plain blocks with a front. No landmark is modelled.
- Streets end after a few hundred metres at a ROAD CLOSED barricade.
- Red lights cost nothing. 100 credits a mile, as in the endless runs. No clock, no laps, no finish, no opponents, no racing line, no online boards, no helicopter (it would fly between the shops).

## Traffic lights

`physics/signals.js` says which lamp burns when, `render/signals.js` draws the lamps in one draw, `tools/circuits/lights.py` finds stop lines and free places for the posts, `drawSignals()` in `town.js` builds masts and heads.

- One cycle takes 96 s: 56 s green for Woodward, 4.3 s yellow, 2 s red for all, 28.5 s green for the side street, 3.2 s yellow, 2 s red for all. Yellow is the rule of the Institute of Transportation Engineers: 1 s to react, then braking with 10 ft/s². The real timing of these lights is not known to us.
- **Why 96 s**: the lights stand about a mile apart, which takes 96 s at 45 mph after the turns, so who drives 45 finds green again and again, in both directions (`offsets()`). At a turnaround there is a wait of up to about half a minute going north and a minute going south, as on the real road.
- The clock belongs to the picture: it stops with the pause. When traffic comes, cars have to read the same clock, so it has to move into the run's state then.

## How it is built

`T.circuit` as for the real circuits, with `physics/circuit.js` for the edges: on this track side streets, lots and sidewalks count as asphalt (`circuitEdge`), so one may drive anywhere that is paved. `world/build/circuit.js` calls `town.js` in place of kerbs, braking boards and the start arch; `town.js` is loaded with the look of the measured tracks.

To make it again (needs the internet, `GDAL_DISABLE_READDIR_ON_OPEN=EMPTY_DIR`): `osm.py woodward`, `woodward.py`, `fine.py`, `cover.py`, `circuits.py woodward` in `tools/circuits/`, then `node tools/circuits/solid.mjs woodward` and `node tools/track-cards.mjs`. After a change: `node --test app/test/woodward.test.js app/test/sides.test.js`, `node tools/drive-next.mjs woodward`.

Cost: up to 453,000 of 520,000 triangles and 44 draws, so there is room for some 60,000 triangles of traffic before anything has to be saved.

## Next

Traffic that keeps lanes and stops at the lights, cruisers parked along the road, landmarks by hand, classic cars, more miles (12 Mile to Maple).
