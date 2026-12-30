// Zones as the pros really set them, for tracks where their layout is published. drift-line.js takes these in place of its own between two points of the track; everything else stays worked out. Sources: "Published layouts" in docs/drift-zones.md.
// from, to: points of the track whose own gates go away. gates: [kind, side (1: plus along T.nrm), first point, last point], kind as in drift-line.js, then true where a new run starts. The points count along T.pts, so a track that is measured again needs a look here (test/judging.test.js).
export const PUBLISHED = {
  // D1 Grand Prix: over the jump and sideways along the concrete wall behind it, then the outside of turn 1, then the inside after it
  ebisuminami: { from: 925, to: 985, gates: [['o', 1, 936, 966]] },
  // D1 Grand Prix 2025: outside at the end of the main straight, inside in turn 1
  tsukuba: { from: 185, to: 400, gates: [['o', -1, 188, 226], ['i', 1, 306, 310], ['t', -1, 392, 396]] },
  // Formula Drift: an inner clip in 10A at nearly 100 mph, then uphill along the rumble strips at the outside of 10B
  roadatlanta: { from: 4170, to: 4380, gates: [['i', -1, 4208, 4212], ['o', -1, 4296, 4350]] },
  // Formula Drift, finals of 2015: outside all round the big bank, inside in front of the stands, outside along the wall of the inner oval, inside where the course curls into the infield, where it ends. The second run is the infield of the course of 2011, whose drawing has no zones: these are ours (docs/irwindale.md)
  irwindale: { from: 0, to: 1783, gates: [['o', 1, 192, 552], ['i', 1, 690, 696], ['o', 1, 840, 1000], ['i', -1, 1058, 1064], ['i', 1, 1226, 1232, true], ['o', -1, 1336, 1492]] },
};
