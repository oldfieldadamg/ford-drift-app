// Which wheels of real makers go through arms, struts or the inner wheel well of which car, at full steering and travel: node tools/wheels/room.mjs [car ...]. Every size the garage lists, 1 to 2 s for a car. What counts: app/test/wheel-room.js.
import { STOCK } from '../../app/src/physics/tyre-size.js';
import { load, touches } from '../../app/test/wheel-room.js';

const names = process.argv.slice(2), say = t => `${t.style} ${t.name} ${t.by} mm (${t.what}, ${t.turn} degrees, ${t.lift} mm)`;
for (const id of Object.keys(STOCK).filter(id => !names.length || names.some(n => id.includes(n)))) for (const axle of ['front', 'back']) {
  const { given, listed, sizes, inner } = touches(load(id), axle);
  console.log(`${id} ${axle}: ${inner} mm of room beside its own tire (inner in HUBS); ${listed.length} of ${sizes} listed sizes touch${listed.length ? `, worst ${say(listed[0])}` : ''}`);
  for (const t of given) console.log(`  picked by the garage: ${say(t)}`);
}
