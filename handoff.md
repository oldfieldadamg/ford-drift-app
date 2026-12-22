# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 21, 2026, after the rewrite audit.

## Now

- Live game: v4.8. No game code has changed since.
- Rewrite: Adam approved `docs/rewrite-plan.md` on Dec 21. Nothing built yet.
- The live game gets bug fixes only until the switch, which comes after slice 5.

## Next

Slice 1 in `docs/rewrite-plan.md`: project setup, then copy the driving model out of `index.html` by script and prove it matches.
A working prototype of the script is in `/mnt/project-files/rewrite-spike/` (start with its README).

## Known broken or unfinished in the live game

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- A road car without a Rally kit starts an off-road track in Drift mode.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.

## Waiting on Adam

- Merge the planning pull request (PR 1).
- Remind him: he wants an achievements system later.
