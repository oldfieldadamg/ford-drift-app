# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, after rewrite slice 1.

## Now

- Live game: v4.8, unchanged. Bug fixes only until the switch, which comes after slice 5.
- Rewrite slice 1 is done: the driving model runs without a browser and matches the live game exactly (`npm test`, 14 tests, about 6 s).
- `/next/` shows only "Work in progress".

## Next

Slice 2 in `docs/rewrite-plan.md`: split `legacy.js`, then the first drive on the skid pad at `/next/`. Read "What slice 1 found" first.

If the live game's driving gets a bug fix before `legacy.js` is split: `npm run lift && npm run golden && npm test`.

## Known gaps in the copy

- Recorded and matched: Drift and Time attack, automatic gears, dry weather. Race, drag, tandem, rain and manual gears are copied too. Race and drag start and drive without errors, but none of these are compared with the live game yet (slice 6).
- Results screens, ghosts and credits after a run are not copied. A run ends with a `finish` event.

## Known broken or unfinished in the live game

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- A road car without a Rally kit starts an off-road track in Drift mode.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.

## Waiting on Adam

- Merge the planning and slice 1 pull requests.
- Remind him: he wants an achievements system later.
