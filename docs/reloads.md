# When the page ends or the picture is gone (Dec 31, 2026)

**Solved:** with no `flat` in the shaders Adam "ran several laps no reset" at MotorLand SP on the iPhone where it had ended after 14 s (Dec 31, 10:23 AM ET), at about 45 pictures a second in the heaviest places. The sections below are how it was found.

Adam drove MotorLand SP from the cockpit on 7.1 (`/test/`) and had to reload three times, each time around the first corner, in the Claude app's browser and in Safari. No iPhone runs our checks, so what follows is what was found on a computer, and what now tells us more.

## Second round: `flat` in the shaders (Dec 31)

The fixes below did not end the reloads: "Keeps resetting in 7.1 on motorland even outside the car" (Adam, Dec 31, 9:23 AM ET), now with a report. In it: 59 pictures a second, no stop longer than 24 ms, no error, no lost picture, and the page gone about 14 s into the run, in a straight line at 35 mph. So nothing was slow; the page was ended from outside, which on an iPhone means memory.

**What MotorLand SP does and no other track.** A number that a shader takes `flat` comes from a triangle's last point in WebGL and from its first in Apple's Metal. Safari hides the difference by writing a new list of points, in new memory, for every piece that is drawn with such a shader, and that memory counts for the page:

- Skia's developers saw it with 125 such draws a picture: 950 MB instead of 200, and gone after they took `flat` out ([skia-discuss](https://groups.google.com/g/skia-discuss/c/52QazX8pNC0/m/pLjUpskQAQAJ)).
- A Flash game in the browser was ended by iOS 27 with 3.4 GB of such lists ([swf2es 885](https://github.com/swf2es/swf2es/pull/885)): Safari keeps only four of them for each list of points and makes the rest anew. MapLibre took `flat` out for the same reason ([8364](https://github.com/maplibre/maplibre-gl-js/pull/8364)).

Counted in every picture of the exact page Adam drove, with their car and size of screen (a piece is one part of a multi-draw too, because Safari draws them one by one):

| | pieces with `flat` a picture | with the change |
|---|---|---|
| MotorLand SP | 495 to 625 (0.8 to 0.9 MB) | 0 |
| Woodward Avenue | 33 to 35 | 0 |
| Michigan Central today | 22 to 31 | not counted again, the source has none |

Nearly all of them were the parked cars of the paddock (`render/lot.js`, about 480 pieces), also outside the car; the rest cabins, other cars and the driver. At 59 pictures a second that is 30,000 new lists a second. It also fits that it came with 7.1: with the faster picture there are more of them. It was a conclusion until Adam drove it, because no iPhone runs our checks. What spoke for memory: the iPhone's own note (Settings, Privacy & Security, Analytics & Improvements, Analytics Data, a name with JetsamEvent) from the evening of the first reloads says that the phone had run out of it, with a web page in front as the largest program, 866 MB four seconds after it was opened. All that our page asks for in its first 20 s is about 190 MB, so the rest would be the browser's. What the note doesn't say is which page it was, and for the reload of the next morning there is none.

**The change.** No shader has a `flat` value any more. The number is the same at all three points of a triangle, so it only has to be rounded. Pictures of MotorLand SP, tandem, Woodward and four detailed cabins are the same as before (no point differs by more than 24 of 255). Only the simplest shapes of race cars have triangles between two materials; there paint, glass and metal each have a share of their own (`vMade` in `render/others.js`), so that no number passes the lamps' on its way. `app/test/shader-numbers.test.js` fails when `flat` comes back, `app/test/one-kind.test.js` when a model mixes materials that must not meet.

If a page still ends by itself: count again before guessing. Other work Safari may do for each draw: lists of points that do not start at a multiple of 4 bytes (2 to 4 a picture here), fans and loops of lines (none), whole buffers that are partly rewritten (5 to 8 a picture, 0.2 MB).

## First round: what was found in the cockpit (Dec 30)

- **The mirror stopped the page.** On an upright phone the rear-view mirror is above the picture until the view swings, in the first corner. When it was drawn for the first time, three.js made 20 shaders at once: it makes a second one for each material that is drawn into an ordinary picture instead of the canvas (other colour space, no tone curve). 4 to 4.5 s without a picture on the software renderer. Mirrors now use `likeCanvas()` in `render/finer.js`, a picture that takes the shaders of the canvas: one new shader, no stop.
- **The first look from the seat** made 12 shaders at once. `stage.sit()` now builds the seat and makes its shaders one after the other: behind the loading screen when a run starts with the cockpit camera, and while the old camera goes on after a press on CAMERA. A cabin with a file of its own waits in the same way (`ready()` in `cockpit/cabin-model.js`), with the general cockpit until then. One shader is left at the first look. The rest of that first picture (1.8 s here) is the software renderer getting ready by itself; how long an iPhone takes is not known.
- **A lost picture stayed lost.** When the browser takes the graphics card away (`webglcontextlost`), the picture stood still for good and only a reload helped.
- Not found: a memory that grows (180 to 230 MB on the graphics side, 40 MB of objects, 90 MB of arrays, level over a lap), an error, or a difference between 7.1 and the page before it that explains more. **The stops did not cause the reloads**, see above.

What others write: an iPhone ends a page at 2,048 MB, without an event before it ([three.js forum](https://discourse.threejs.org/t/memory-limit-crash-on-ios-26/86978), [WebKit 300782](https://bugs.webkit.org/show_bug.cgi?id=300782)). One game in Safari grew by 14 MB a second with everything else level ([EmulatorJS 1220](https://github.com/EmulatorJS/EmulatorJS/issues/1220)); that is about what it sends to the graphics card as pictures, which is our own reading and not theirs. Our dials were the largest such thing, 1536 x 430 points up to 30 times a second. On phones they are now at most 1024 across (`most` in `cockpit/gauges.js`), 2.25 times less, and look the same.

## A lost picture comes back

`src/lost-picture.js`: the run waits behind "One moment". three.js gives the card its copies back, `stage.again()` makes what was only on the card (reflections, shade, ruts), the shaders are made one after the other, and the run is paused where it was. If the browser does not give the card back within 8 s: RELOAD.

Whatever is worked out on the graphics card and kept has to be made again by `stage.again()`; most of it hangs on `setLight()`.

## The note

`report/black-box.js` writes down every two seconds what the page is doing (`frd_next_last` in localStorage; `doing()` in `src/reporting.js` says what): track, car, camera, place, frame rate, the longest stop, number of shaders and textures, megabytes sent for the dials, lost pictures, the last steps. A page that is closed takes its note along, one in the background is marked. So a note that is left means that the page ended by itself, and the next one asks "The game stopped last time" and sends it as a bug report. `node tools/bug-report.mjs <code>` shows it under `ended`.

After a change: `node --test app/test/shader-numbers.test.js app/test/one-kind.test.js app/test/black-box.test.js app/test/finer.test.js app/test/report.test.js`, `node tools/drive-next.mjs cockpit --only=mirrors`, `report --only=endedPage --jobs=1`.
