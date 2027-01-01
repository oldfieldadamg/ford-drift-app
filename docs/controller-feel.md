# Controller feel: vibration and adaptive triggers

Any controller vibrates where the browser allows it. A PS5 DualSense (or DualSense Edge) also gets its adaptive triggers, in Chrome, Edge or Opera on a computer. Nobody has tried it with a real controller yet: everything was checked with a made-up one.

## How a player connects it

1. Chrome or Edge on a computer. USB cable, or Bluetooth: hold Create and PS until the light bar blinks, then pick the controller in the computer's Bluetooth settings.
   The cable is the safer choice: Sony's page names vibration on a PC only with a cable, none on a Mac, and does not say that the triggers need one. We send the older kind of vibration (two motors, as on a PS4), which dualsense-ts also sends by Bluetooth.
2. Close Steam, DS4Windows and the like. They send their own orders to the same controller.
3. SETTINGS, Controls, CONNECT AND TRY, then CONNECT A DUALSENSE with the mouse (browsers only ask after a real click or key) and pick it in the list. From then on the game finds it by itself.

| | Vibration | Adaptive triggers |
|---|---|---|
| Chrome, Edge, Opera on a computer, by cable or Bluetooth | yes | yes, with WebHID |
| Other browsers on a computer | if they have `playEffect` | no |
| iPhone and iPad, any browser | no ([WebKit 263022](https://bugs.webkit.org/show_bug.cgi?id=263022)) | no WebHID there |

## What is felt

| | Motors | Triggers | From |
|---|---|---|---|
| Nothing special | still | brake is a spring that gets harder, gas a lighter one | our choice |
| ABS works (never in Drift or on the Skid Pad: no ABS there) | still; heavy motor if there are no adaptive triggers | brake knocks 13 times a second | `c.aids.abs`. Counted in our own ABS: each wheel's valve lets go 4 to 6 times a second, three circuits end in one pedal. `feel.test.js` compares |
| Wheelspin | | gas gets lighter from 1.5 m/s of spin, free at 6 | `c.w46`, low range `c.crawl.hubs` |
| Curb | both, one knock a rib; above 16 a second only a hum | | `physics/curbs.js`: curbs where the picture has them. 0.5 m from rib to rib |
| Gravel, sand, dirt, grass | both, uneven; grass half as much as gravel | | the ground under each wheel, as the sound of the cabin uses it |
| Rev limiter | light motor, 9 times a second | | `c.v4plim`, or `c.eng` with the clutch in; only after 0.08 s, or every shift would be felt |
| Crash | one knock that dies away | | the event `hit` |

All strengths (`FEEL` in `feel/effects.js`) are our own choices, made without feeling them. The player scales both with `rumbleBy` and `trigBy`; `rumble` turns the motors off. Nothing is felt in menus, pauses, slow shots, the replay, or by a player who drives with keys or touch. The triggers keep their last order even after the page is closed, so they are let go on `pagehide` and when the page is hidden.

## Parts

- `feel/effects.js`: from the run's state to `{ strong, weak, brake, gas }`. Knows no browser and no controller. **An iPhone app would use this file as it is** and hand the numbers to Apple's GameController framework (`GCDualSenseAdaptiveTrigger`, Core Haptics). No app exists.
- `feel/dualsense.js`: those numbers as bytes, and the controller's own messages read. No browser either.
- `feel/hands.js`: the Gamepad API and WebHID. At most a message every 30 ms, and only when something changed.
- `feel/index.js` joins them, `ui/feel-page.js` is the page; all fetched with the first controller. `feeling.js` is the door.

While a DualSense is joined, the game reads its sticks and buttons from its own messages (`among()` in `hands.js`). By Bluetooth the controller changes to a longer message as soon as somebody writes to it, and we could not find out whether every browser's gamepad support follows.

## Bytes

Output: report 0x02 by cable (47 bytes), 0x31 by Bluetooth (77 bytes, the same block one byte later, CRC-32 over 0xA2, the id and the data at the end). In the block: 0 which parts count, 2 light motor, 3 heavy motor, 10 to 20 gas trigger, 21 to 31 brake trigger. Trigger kinds: 0x05 free, 0x21 firm by zone, 0x26 knocking with zones and a frequency. Ten zones, three bits each.

Facts read there, no code taken: [dualsense-ts](https://github.com/nsfm/dualsense-ts) (also says that it works by USB and Bluetooth in the browser), [Nielk1's list of trigger effects](https://gist.github.com/Nielk1/6d54cc2c00d2201ccb8c2720ad7538db), [WebHID in Chrome](https://developer.chrome.com/docs/capabilities/hid?hl=en), [Sony on pairing](https://www.playstation.com/en-us/support/hardware/pair-dualsense-controller-bluetooth.html).

## After a change

`node --test app/test/feel.test.js app/test/input.test.js`, `npm run build`, `node tools/drive-next.mjs feel` (a made-up DualSense in a real browser, about 3 min here).
