# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, after rewrite slice 9 (Track Builder and Car Workshop).

## Now

- Live game: v4.8, unchanged. Bug fixes only until the switch, which comes last, after slice 11.
- Rewrite slices 1 to 9 are done. `/next/` opens in a menu around the car: race type, track, weather and options, garage, tuning, settings, help and What's New. Engines, tyres, crowds and the radio can be heard, from the first tap or key. It works with a mouse, thumbs, the keyboard and a gamepad.
- The Track Builder is on the DRIVE page (BUILD A TRACK), with the player's tracks from v4.8.
- New: the Car Workshop, in the GARAGE. It makes cars from 3D models or copies of other cars, and opens and makes the same files and codes as v4.8. Cars from v4.8 are in the list; changing one makes a copy, and v4.8 keeps its own.
- Every v4.8 setting is there, except those that belong to online (10) and the in-car view (11). Their values stay in the save.
- Adam (Dec 21, 11:41 PM ET) asked for the rewrite to be completed and launched. Each slice gets its own fresh session.

## Next

Slice 10 in `docs/rewrite-plan.md`: online boards, driver names, community tracks. Read its constraints first: no check may write to the live database.

## Known gaps in the new game

- No online boards yet.
- The Workshop opens car packs but cannot make one or remove a whole one. It has only been tried with made-up models and the game's own cars.
- The Track Builder's map has only been tried with made-up map pictures, because cloud sessions cannot reach the map servers.
- No tandem on the player's own tracks (as in v4.8).
- Rivals in a race have their own colours but no stripes or custom wheels.
- No in-car view. Crowds, trees and flags stand still (slice 11).
- Paint looks deeper and less washed out than in the live game, because of the new lighting.
- Frame rate, tilt steering and full screen have only been seen in a simulated phone with a software renderer, never on a real phone or graphics card. Sound has been measured, but nobody has listened to it yet.

## Known broken or unfinished in the live game

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- A road car without a Rally kit starts an off-road track in Drift mode.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.
- The Bronco's model has flat black tyres without detail (the source file is like that, in both games).
- Phones have no boost button, so nitrous does nothing there (in both games).

## Waiting on Adam

- May the setting "Cars from the website" go? The cars now ship with the game. Everything else is kept.
- Should phones get a boost button? v4.8 has none, so for now the new game has none.
- A drive on his phone at `/next/?fps`: tilt direction and strength (iPhone asks for permission after START), level horizon, two thumbs at once, notch and home bar, full screen or Add to Home Screen, turning the phone mid-run, and the frame rate on `/next/?track=haruna&fps`.
- How does it sound, on his computer and his phone? On an iPhone the ring/silent switch may mute it.
- Does the map in the Track Builder load, and does AUTO-TRACE find a track he knows?
- Does a 3D model of his own open well in the Car Workshop?
- Does it feel like the live game on his computer?
- Does he like the new DRONE camera, or did he only want the visible drone from v4.2?
- Remind him: he wants an achievements system later.
