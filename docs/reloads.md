# When the page ends or the picture is gone (Dec 31, 2026)

Adam drove MotorLand SP from the cockpit on 7.1 (`/test/`) and had to reload three times, each time around the first corner, in the Claude app's browser and in Safari. No iPhone runs our checks, so what follows is what was found on a computer, and what now tells us more.

## What was found

- **The mirror stopped the page.** On an upright phone the rear-view mirror is above the picture until the view swings, in the first corner. When it was drawn for the first time, three.js made 20 shaders at once: it makes a second one for each material that is drawn into an ordinary picture instead of the canvas (other colour space, no tone curve). 4 to 4.5 s without a picture on the software renderer. Mirrors now use `likeCanvas()` in `render/finer.js`, a picture that takes the shaders of the canvas: one new shader, no stop.
- **The first look from the seat** made 12 shaders at once. `stage.sit()` now builds the seat and makes its shaders one after the other: behind the loading screen when a run starts with the cockpit camera, and while the old camera goes on after a press on CAMERA. A cabin with a file of its own waits in the same way (`ready()` in `cockpit/cabin-model.js`), with the general cockpit until then. One shader is left at the first look. The rest of that first picture (1.8 s here) is the software renderer getting ready by itself; how long an iPhone takes is not known.
- **A lost picture stayed lost.** When the browser takes the graphics card away (`webglcontextlost`), the picture stood still for good and only a reload helped.
- Not found: a memory that grows (180 to 230 MB on the graphics side, 40 MB of objects, 90 MB of arrays, level over a lap), an error, or a difference between 7.1 and the page before it that explains more. **It is not proven that the stops caused the reloads.**

What others write: an iPhone ends a page at 2,048 MB, without an event before it ([three.js forum](https://discourse.threejs.org/t/memory-limit-crash-on-ios-26/86978), [WebKit 300782](https://bugs.webkit.org/show_bug.cgi?id=300782)). One game in Safari grew by 14 MB a second with everything else level ([EmulatorJS 1220](https://github.com/EmulatorJS/EmulatorJS/issues/1220)); that is about what it sends to the graphics card as pictures, which is our own reading and not theirs. Our dials were the largest such thing, 1536 x 430 points up to 30 times a second. On phones they are now at most 1024 across (`most` in `cockpit/gauges.js`), 2.25 times less, and look the same.

## A lost picture comes back

`src/lost-picture.js`: the run waits behind "One moment". three.js gives the card its copies back, `stage.again()` makes what was only on the card (reflections, shade, ruts), the shaders are made one after the other, and the run is paused where it was. If the browser does not give the card back within 8 s: RELOAD.

Whatever is worked out on the graphics card and kept has to be made again by `stage.again()`; most of it hangs on `setLight()`.

## The note

`report/black-box.js` writes down every two seconds what the page is doing (`frd_next_last` in localStorage; `doing()` in `src/reporting.js` says what): track, car, camera, place, frame rate, the longest stop, number of shaders and textures, megabytes sent for the dials, lost pictures, the last steps. A page that is closed takes its note along, one in the background is marked. So a note that is left means that the page ended by itself, and the next one asks "The game stopped last time" and sends it as a bug report. `node tools/bug-report.mjs <code>` shows it under `ended`.

After a change: `node --test app/test/black-box.test.js app/test/finer.test.js app/test/report.test.js`, `node tools/drive-next.mjs cockpit --only=mirrors`, `report --only=endedPage --jobs=1`.
