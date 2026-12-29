# Before a run and after it

The idea comes from Gran Turismo 7: the game takes its time around a race, not in it. Thin type on the picture, no boxes, colour only for a record. The readouts while driving are unchanged.

**Before a run** that starts from the menu or with Next track: two or three slow shots, 2.9 s each. A race begins with the grid, everything else with the car and the road ahead; then the side of the car; then up behind its tail. The card has the place, the track's name, laps, time of day, car, place on the grid and the outline of the track. A tap, Start, Enter, W or the gas arrow goes on; so does the end of the last shot. During the countdown the camera glides to the player's own camera in 1.5 s. From the cockpit or top camera, or when the way round the car is longer than 80 degrees, the picture goes dark for a moment instead, and always on a device that is set to reduce motion. Setup opens the live tuning; the countdown starts after it.

No shots: with RETRY and RESTART, test drives of the Track Builder and runs of a page address.

**After a run** the last 6 s come again at 0.4 of their speed, in three shots that go round and round, behind the result and up to three figures. Next track, Again and More; More (or Escape) opens the full table as before, with boards, drone replay, car, bug report and menu. The recording has 30 pictures a second, so at this speed one lasts five pictures of the screen: whatever follows the car has to be worked out between two of them (`steady()` in `bookend-views.js` for the camera), or it moves in steps 12 times a second. A run in which nothing moved is shown with the shots of the start screen.

Off: Settings, View, "Camera shots before and after a run" (`save.opts.shots`).

## Where it is

| File | What |
|---|---|
| `src/bookends.js` | the way in from `main.js`; loads the rest with START, or four seconds into the run of a page address (about 11 KB, not in the start download) |
| `src/bookend-shots.js` | the course of both, and what the card before a run says |
| `render/bookend-views.js` | the shots as formulas, which of them are free of walls and cars, the glide. Shots of `render/gimbal.js` are used again |
| `ui/bookend-card.js`, `bookend.css` | the words; `PLACES` has where the real tracks are: a new real track gets a line there |
| `core/results.js` | `short` of `endRun()`: headline, line below it, figures |
| `replay/recording.js` | keeps the last 10 s in every race type, with all other cars. Drift still keeps five minutes for the drone |

A shot is only used if the camera is above the ground, not in a wall, building or car, and sees the car the whole time (`clear()`, with the drone's `obstacles()`). Where one is not free the next in the list is tried.

After a change: `node --test app/test/bookends.test.js app/test/slow-motion.test.js app/test/replay-film.test.js`, `node tools/drive-next.mjs bookends`. All other browser checks have the shots off (`test-hooks.js`), so they still see the table at once.
