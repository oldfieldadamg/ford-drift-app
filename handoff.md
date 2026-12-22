# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, after rewrite slice 3.

## Now

- Live game: v4.8, unchanged. Bug fixes only until the switch, which comes after slice 5.
- Rewrite slices 1 to 3 are done. `/next/` has all 23 tracks, clear, overcast or rain, and four times of day, picked in the corner or with `?track=&sky=&tod=&mode=drift|ta`. Still only the Mustang and the keyboard.
- Adam (Dec 22) asked for the rewrite to be completed and launched. Each slice still gets its own fresh session.

## Next

Slice 4 in `docs/rewrite-plan.md`: all 11 cars. Read the two "found" sections first.

## Known gaps in the new game

- No sound, menu, phone controls or gamepad yet. The score and speed are plain text, and there is no lap display.
- Crowds, trees and flags stand still (slice 11).
- The skid pad and the MotorLand pad always use the layout in the save.
- Race, drag, tandem, rain and manual gears run, but have not been compared with the live game (slice 6). The Drag Strip's start lights do not count down.
- Results screens, ghosts and credits after a run are not copied. A run ends with a `finish` event.
- Car looks from the garage (stripes, wheels) are not drawn, only the paint colour (slice 4).
- Mountain roads are close to the drawing limits: 228 of 230 draws on Irohazaka downhill, 508,000 of 520,000 triangles on Haruna.
- Frame rate and loading time have only been seen on a software renderer, never on a real phone or PC.

## Known broken or unfinished in the live game

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- A road car without a Rally kit starts an off-road track in Drift mode.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.

## Waiting on Adam

- His impression of `/next/` on his own computer: does it feel like the live game, and is it smooth, above all on Mt. Haruna?
- Remind him: he wants an achievements system later.
