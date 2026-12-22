// The guide lines painted on the skid pad, per layout. Plain numbers, taken from padPaint in the live game.
const WHITE = [0.92, 0.92, 0.92], YELLOW = [0.95, 0.75, 0.1], GREY = [0.7, 0.72, 0.75];

/** rings: [x, z, radius, half width, colour]; lines: [x0, z0, x1, z1, half width, colour]; boxes: [x, z] chequered starts. */
export function padPaint(layout, pad) {
  const rings = [], lines = [], boxes = [];
  if (layout === 'circle') {
    rings.push([2800, 1900, 700, 2.5, WHITE], [2800, 1900, 500, 1.5, YELLOW], [2800, 1900, 900, 1.5, YELLOW]);
    boxes.push([2800, 2700]);
  } else if (layout === 'slalom') {
    for (const z of [1100, 1900, 2700]) { lines.push([600, z, 5000, z, 1.5, YELLOW]); boxes.push([700, z]); }
    lines.push([4800, 800, 4800, 3000, 2.5, WHITE]);
  } else if (layout === 'gym') {
    boxes.push([800, 3000]);
    lines.push([4300, 700, 4700, 700, 2.5, WHITE], [4300, 700, 4300, 1100, 2.5, WHITE], [4700, 700, 4700, 1100, 2.5, WHITE]);
    for (const [x, z] of [[1900, 2300], [3000, 1300], [3900, 2500]]) rings.push([x, z, 150, 1.5, YELLOW]);
  } else if (layout === 'open') {
    for (const [x, big, small] of [[1500, 400, 200], [2800, 600, 300], [4100, 400, 200]]) rings.push([x, 1900, big, 2.5, WHITE], [x, 1900, small, 1.5, YELLOW]);
    boxes.push([2800, 2600]);
    for (let x = 800; x <= 4800; x += 1000) lines.push([x, 500, x, 3300, 1, GREY]);
  } else { // fig8
    for (const [x, z] of [pad.c1, pad.c2]) rings.push([x, z, pad.r, 2.5, WHITE], [x, z, 224, 1.5, YELLOW]);
    boxes.push([2280, 2460]);
    lines.push([1200, 3150, 4400, 3150, 1.5, YELLOW]);
  }
  return { rings, lines, boxes };
}
