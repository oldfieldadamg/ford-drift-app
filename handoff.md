# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, after rewrite slice 6.

## Now

- Live game: v4.8, unchanged. Bug fixes only until the switch, which now comes last, after slice 11.
- Rewrite slices 1 to 6 are done. `/next/` has all cars and tracks, and can be driven with a keyboard, a gamepad or a phone (tilt, thumb or buttons). It has the HUD with four phone layouts, five cameras, a pause panel with the pickers, and a results screen.
- New in slice 6: Drift, Tandem, Time attack, Race and Drag can all be picked and match v4.8 in the recordings. Rivals, ghosts, start lights, the minimap and the slope readout are on screen.
- Adam (Dec 21, 11:41 PM ET) asked for the rewrite to be completed and launched. Each slice gets its own fresh session.

## Next

Slice 7 in `docs/rewrite-plan.md`: menus, garage, tuning, settings, What's New. Read the "found" sections first. Its Task 3 has one question for Adam: which old settings may go.

## Known gaps in the new game

- No sound, menu, garage or settings yet. On phones only steering and screen layout can be changed, in the pause panel.
- Laps, number of rivals, difficulty and drag options come from the save and cannot be changed on screen yet.
- Rivals in a race have their own colours but no stripes or custom wheels.
- No in-car view. Crowds, trees and flags stand still (slice 11).
- The skid pad and the MotorLand pad always use the layout in the save.
- Paint looks deeper and less washed out than in the live game, because of the new lighting.
- Changing car rebuilds the track, which takes seconds on the mountain roads.
- Frame rate, tilt steering and full screen have only been seen in a simulated phone with a software renderer, never on a real phone or graphics card.

## Known broken or unfinished in the live game

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- A road car without a Rally kit starts an off-road track in Drift mode.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.
- The Bronco's model has flat black tyres without detail (the source file is like that, in both games).
- Phones have no boost button, so nitrous does nothing there (in both games).

## Waiting on Adam

- A drive on his phone at `/next/?fps`: tilt direction and strength (iPhone asks for permission after START), level horizon, two thumbs at once, notch and home bar, full screen or Add to Home Screen, turning the phone mid-run, and the frame rate on `/next/?track=haruna&fps`.
- Does it feel like the live game on his computer?
- Does he like the new DRONE camera, or did he only want the visible drone from v4.2?
- Should phones get a boost button? v4.8 has none (ask in slice 7).
- Remind him: he wants an achievements system later.
