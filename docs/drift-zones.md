# Drift zones

How the pros place and score zones, and what the game makes of it. Written Dec 30, 2026.

## Where players meet them

Only on Formula Drift's courses since 7.2. Adam, Jan 1, 2027: "Let's just go ahead and remove judging zones for now", "Maybe leave them for formula drift courses", "Those are obviously marked".

- **Irwindale Speedway**, both runs.
- **Road Atlanta**, only the run that Formula Drift drives (10A and 10B). Its other four runs were worked out by the game.
- **Ebisu Nishi** is a course of Formula Drift Japan too ([round 3 of 2025](https://formulad.jp/wp-content/uploads/2025FDJ_RD3_ebisu_RECAP.pdf)), but has none: the zones here were worked out and follow D1's old layout, and Formula Drift Japan has driven a figure eight with concrete walls there since 2024 ([report](https://formulad.jp/news/20250801/)). Its course map was not found.

Everywhere else there is no paint, no judged run, no marks, no word about them, and no cone at a bend in Drift (those on the start straight stay). Chains, score and laps are as before, and the car drives the same. The list is `JUDGED` in `physics/settings.js`; `EVERYWHERE = true` beside it brings all of them back. `judging.js`, `render/zones.js` and the drift line are only fetched with these tracks, and the drift line with tandem, whose car follows it on every track. The tests and `tools/drift-zones.mjs` still cover every map, with `allZones` of `createSim`.

Without judged runs a lap gives fewer points: a simulated driver on Haruna got 4,600 instead of 21,600. So best drift scores start over once, except where nothing changed (Irwindale, the Burn Yard, skid pads); the old ones are in `save.beforeZones` (`core/new-grip.js`).

| File | What |
|---|---|
| `app/src/physics/drift-line.js` | where a judged run goes on any track: line, angle, speed, runs, gates |
| `app/src/physics/smooth-line.js` | the smoothest line between two edges (least change of bend) |
| `app/src/physics/judged-courses.js` | zones as D1 and Formula Drift really set them, for tracks where that is published |
| `app/src/physics/judging.js` | zones from the gates, marks out of 100 |
| `app/src/render/zones.js` | the paint on the road |
| `app/src/physics/props.js`, `judgedProps()` | cones |
| `app/test/judged-driver.js`, `tools/drift-zones.mjs` | a driver with the player's own controls who drives the runs |
| `app/test/pro-courses.js` | three official Drift Masters courses, traced by hand from their drawings, to compare with |

## What the pros do

The line of a judged run is **not a racing line**. A racing line goes outside, inside, outside in every bend. A drift car stays at the outside all the way round a long bend, comes to the inside only in fast wide ones, and crosses the road where it changes sides.

- **Outside zones** lie along the outer edge or the wall, over the whole length of the bend. The rear of the car has to be in them all the way.
- **Touch and go**: a box of a few meters at the other edge where the car changes sides. The rear touches it once.
- **Inner clips**: a cone at the inside of a fast bend. The front bumper passes as close as it can.
- Slowing down is allowed only where the course map says so: right after a change of sides, before a long outside zone.
- The judged part starts at a line shortly before the first zone. The car must be sideways by then ("3, 2, 1" cones). It ends with the last zone.

| Series | Score |
|---|---|
| Formula Drift 2026 | line 40 (average share of each zone that is filled, by telemetry), angle 40 (average from the start line on, against the most that the course allows), style 20 (how quickly the car gets to its angle at the start and in the changes, steady pace, on the gas) |
| Drift Masters 2026 | line 60, angle 20, style 20 (initiation 5, fluidity 10, commitment 5) |
| D1 Grand Prix | a computer in the car scores 3 to 5 sectors by speed, angle and how the angle changes; zones the car has to pass through, about 1 to 2 m wide |

Sources: [Formula Drift judging regulations 2026](https://www.formulad.com/rulebook/2026%20Formula%20Drift%20Judging%20Regulations%20V1.3.pdf), [Drift Masters judging rules 2026](https://dm.gp/media/3qjdda3v/judging_rules_2026.pdf), Drift Masters briefings with course drawings: [Mondello Park](https://dm.gp/media/xonftewg/dm26-rd3-briefing.pdf), [Ferropolis](https://dm.gp/media/udkmmigg/dm26-rd6-germany-qualifying-battle-briefing_web.pdf), [Riga](https://dm.gp/media/rwtdnpyh/briefing_dm25_latvia.pdf), [PowerPark](https://dm.gp/media/p43d0rgm/dm26-rd4-finland-qualifying-battle-briefing_www.pdf). D1: [how it is scored](https://d1gp.co.jp/6904), [zones](https://d1gp.co.jp/10552), [Tsukuba 2025](https://d1gp.co.jp/21872), [Ebisu West 2025](https://d1gp.co.jp/22499).

## The line of a run

1. The road is driven as straight as it can be; what is left are the real bends (`bendsOf`).
2. Each bend gets its gates (`gatesOf`). More than 105 degrees: an outside zone all the way round, with an inner clip in the middle if it is long and wider than a radius of 40 m. Less than 26: a box at its outside. In between: a box, an inner clip, a box, unless the bend beside it already has a clip; then an outside zone.
3. Gates too close to each other go (`withRoom`). The road a car needs to cross from one edge to the other is 2 x sqrt(room x radius). The grip cancels out, so this holds for every car and tire.
4. The line is the one with the least change of bend that passes all gates. Angle: 32 to 46 degrees, more in tight bends, changing by at most 100 degrees a second.
5. A straight of 170 m ends a run, and no run is longer than 900 m.

On three official courses this comes within 1.0 to 2.5 m of the drawn line and finds all but two of the 17 zones (`test/drift-line.test.js`). These numbers (105, 26, 40 m, 170 m ...) are ours, read off those drawings.

The edge keeps 0.9 m from rails, walls and heavy things beside the road, because the tail hangs over the edge that far.

### Published layouts

`judged-courses.js` has them by hand:

- **Ebisu Minami** (D1): the zone along the concrete wall right after the jump, then the outside of turn 1.
- **Tsukuba** (D1, 2025): outside at the end of the main straight, inside in turn 1. D1 has a second zone earlier on the straight; our cars cannot hold an angle on a straight that long, so it is left out.
- **Road Atlanta** (Formula Drift): inner clip in 10A at nearly 100 mph, then the outside of 10B uphill. The paved horseshoe that follows at the real event is not part of the lap.
- **Irwindale** (Formula Drift): the first run is the layout of the finals of 2015, the second the infield of the course of 2011, whose zones are ours. `docs/irwindale.md`.
- **MotorLand SP**: an inner clip where the south hairpin ends, as the circuit's staff draw it. The rest of their line goes where ours does. `docs/tandem.md`.
- **Ebisu Nishi** needs none: what is worked out there (outside all the way round turn 1 and the hairpin after it) is D1's layout of the years to 2024.

## Marks

Out of 100, as in Formula Drift:

- **Line 40**: average share of the zones. Outside zones and boxes count the outer rear tire, inner clips the front corner nearest to the cone. The outer 42% of a zone's depth counts in full, further in less and less; up to 25 cm over the edge is free, at 1.2 m over it counts nothing. A box counts by its best point.
- **Angle 40**: average angle over the whole run, against that of the drift line.
- **Style 20**: 5 for being sideways at the start line, 10 for quick changes of side (0.9 s from one side to the other is perfect, 2.2 s nothing; without a change: how steady the angle is), 5 for being on the gas and off the brakes.

There is no target for speed. On a given line at a given angle the grip decides the speed, so line and angle already ask for it, and it stays right when tires change.

Points for the total: marks squared x 0.6, more with more zones, so that a lap is worth about what it was. A spin or leaving the course ends the run without marks. The Burn Yard has no zones (a lot without a course).

## Without zones

Practice with Drift handling has the choice "Score" ("Zones and score" where there are zones; `save.gm.plain`). Off, just drive: no painted zones, no cones at clips, corners or start lines, no judged runs, score, chain, laps or ghost, and no words about them on the screen. What belongs to the place stays: walls, tires, drums, the cones of a skid pad's layout. The slip angle stays beside the car. The end of a run says how far it went, for how long, and the largest angle; it pays credits by the mile, as a cruise does, because there is no score to pay for. The car drives exactly as in every other Drift run: `test/plain-drive.test.js` compares the two, and goes through every track.

The setting "Judged zones on Formula Drift courses" turns them off there too, with their cones.

## Checks

    node --test app/test/judging.test.js app/test/drift-line.test.js
    node tools/drift-zones.mjs [tracks]     # what a simulated driver scores; V=1 shows each zone

A car exactly on the line scores more than 85 on every map, one that does not slide less than 8. The simulated driver, with the player's controls, a Mustang and no spins, gets 49 to 85.
