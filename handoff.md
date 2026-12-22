# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, after rewrite slice 2.

## Now

- Live game: v4.8, unchanged. Bug fixes only until the switch, which comes after slice 5.
- Rewrite slices 1 and 2 are done. `/next/` is drivable: the Mustang on the skid pad in Drift, keyboard only, chase and close cameras, tyre marks and smoke.
- Adam (Dec 22) asked for the rewrite to be completed and launched. Each slice still gets its own fresh session.

## Next

Slice 3 in `docs/rewrite-plan.md`: all 23 tracks. Read "What slices 1 and 2 found" first.

## Known gaps in the new game

- No sound, menu, phone controls or gamepad yet. The score and speed are plain text.
- The skid pad always uses the layout in the save (figure eight for a new player).
- Race, drag, tandem, rain and manual gears run, but have not been compared with the live game (slice 6).
- Results screens, ghosts and credits after a run are not copied. A run ends with a `finish` event.
- Car looks from the garage (stripes, wheels) are not drawn, only the paint colour (slice 4).
- Frame rate has only been seen on a software renderer, never on a real phone or PC.

## Known broken or unfinished in the live game

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- A road car without a Rally kit starts an off-road track in Drift mode.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.

## Waiting on Adam

- His impression of `/next/` on his own computer: does it feel like the live game, and is it smooth?
- Remind him: he wants an achievements system later.
