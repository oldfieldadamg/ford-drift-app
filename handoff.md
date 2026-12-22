# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, after rewrite slice 11 (in-car view, moving scenery).

## Now

- Live game: v4.8, unchanged. Bug fixes only until the switch.
- The rewrite is complete: slices 1 to 11 are done, and `/next/` has everything of v4.8 except the four small things under "What slice 11 found" in `docs/rewrite-plan.md`.
- New: COCKPIT is a camera (key C), with dials, mirrors and dice, and six cars have an interior of their own. Crowds, trees and flags move; a drone, a helicopter and birds fly. BEST TIMES HERE on DRIVE has the ten best times per track on this device.
- Online results go to test boards (season `v0.0`) until the switch, which starts `v5.0`. Names and shared tracks have no season: those made in the preview are real, and v4.8 shows them too.
- Adam (Dec 21, 11:41 PM ET) asked for the rewrite to be completed and launched.

## Next

The switch: the list at the end of `docs/rewrite-plan.md`. **It needs Adam's go-ahead, after he has driven `/next/`.** Everything in the list can be prepared on a branch before that.

## Known gaps in the new game

- The online part has been tried on a made-up server and on the real rules in the emulator, but not on the live server, because cloud sessions cannot open the published page.
- The Workshop opens car packs but cannot make one or remove a whole one. It has only been tried with made-up models and the game's own cars.
- The Track Builder's map has only been tried with made-up map pictures, because cloud sessions cannot reach the map servers.
- No tandem on the player's own tracks (as in v4.8).
- Rivals in a race have their own colours but no stripes or custom wheels.
- The cockpit with mirrors draws more than any other view (up to 264 draws on the mountain roads). If it is slow on a phone, make the mirrors draw every other frame or switch them off there by default.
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

- **The go-ahead for the switch.**
- Is it fine that these stay out: the car lift in the 3D view, making or removing whole car packs, "Cars from the website" and PLAY TEST SOUND?
- Should phones get a boost button? v4.8 has none, so for now the new game has none.
- A drive on his phone at `/next/?fps`: tilt direction and strength (iPhone asks for permission after START), level horizon, two thumbs at once, notch and home bar, full screen or Add to Home Screen, turning the phone mid-run, and the frame rate on `/next/?track=haruna&fps`, also in the cockpit (CAM).
- How does it sound, on his computer and his phone? On an iPhone the ring/silent switch may mute it.
- Does the map in the Track Builder load, and does AUTO-TRACE find a track he knows?
- Do the online boards work at `/next/`? Finish a run, pick a name, and look for it under ONLINE BOARDS.
- Does a 3D model of his own open well in the Car Workshop?
- Does it feel like the live game on his computer?
- Does he like the new DRONE camera, or did he only want the visible drone from v4.2?
- Remind him: he wants an achievements system later.
