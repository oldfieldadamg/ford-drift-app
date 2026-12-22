# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, after rewrite slice 4.

## Now

- Live game: v4.8, unchanged. Bug fixes only until the switch, which comes after slice 5.
- Rewrite slices 1 to 4 are done. `/next/` has all 11 cars and all 23 tracks, picked in the corner or with `?car=&track=&sky=&tod=&mode=drift|ta`. Paint, stripes, wheel styles and ride height come from the player's garage, and cars they made or imported in v4.8 are in the list. Still keyboard only.
- Adam (Dec 22) asked for the rewrite to be completed and launched. Each slice still gets its own fresh session.

## Next

Slice 5 in `docs/rewrite-plan.md`: HUD, gamepad, phone controls, cameras. Then the switch, with Adam's go-ahead. Read the "found" sections first.

## Known gaps in the new game

- No sound, menu, garage, phone controls or gamepad yet. The score and speed are plain text, and there is no lap display.
- Crowds, trees and flags stand still (slice 11). No exhaust flames on boost (slice 5).
- The skid pad and the MotorLand pad always use the layout in the save.
- Race, drag, tandem, rain and manual gears run, but have not been compared with the live game (slice 6). The Drag Strip's start lights do not count down.
- Results screens, ghosts and credits after a run are not copied. A run ends with a `finish` event.
- Paint looks deeper and less washed out than in the live game, because of the new lighting.
- Changing car rebuilds the track, which takes seconds on the mountain roads.
- Frame rate and loading time have only been seen on a software renderer, never on a real phone or PC.

## Known broken or unfinished in the live game

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- A road car without a Rally kit starts an off-road track in Drift mode.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.
- The Bronco's model has flat black tyres without detail (the source file is like that, in both games).

## Waiting on Adam

- His impression of `/next/` on his own computer: does it feel like the live game, and is it smooth, above all on Mt. Haruna?
- Remind him: he wants an achievements system later.
