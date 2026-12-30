// Zones as the pros really set them, for tracks where their layout is published. drift-line.js takes these in place of its own between two points of the track; everything else stays worked out. Sources: "Published layouts" in docs/drift-zones.md.
// from, to: points of the track whose own gates go away. gates: [kind, side (1: plus along T.nrm), first point, last point], kind as in drift-line.js. The points count along T.pts, so a track that is measured again needs a look here (test/judging.test.js).
export const PUBLISHED = {
  // D1 Grand Prix: over the jump and sideways along the concrete wall behind it, then the outside of turn 1, then the inside after it
  ebisuminami: { from: 925, to: 985, gates: [['o', 1, 936, 966]] },
  // D1 Grand Prix 2025: outside at the end of the main straight, inside in turn 1
  tsukuba: { from: 185, to: 400, gates: [['o', -1, 188, 226], ['i', 1, 306, 310], ['t', -1, 392, 396]] },
  // Formula Drift: an inner clip in 10A at nearly 100 mph, then uphill along the rumble strips at the outside of 10B
  roadatlanta: { from: 4170, to: 4380, gates: [['i', -1, 4208, 4212], ['o', -1, 4296, 4350]] },
};
