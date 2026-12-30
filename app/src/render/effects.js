// Tyre marks, one draw call.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, ShaderMaterial } from 'three';

const MARKS = 6000, HALF_WIDTH = 1.4, ABOVE = 0.1; // the oldest marks go first. HALF_WIDTH: 275 mm across, for a car whose tyres are not known
const TREAD = 0.85; // share of a tyre's section width that is tread and leaves all its rubber; what bulges out beside it only fades

/** add(mark) takes the data of a "mark" event from sim.js. */
export function createMarks() {
  const position = new BufferAttribute(new Float32Array(MARKS * 12), 3).setUsage(DynamicDrawUsage);
  const alpha = new BufferAttribute(new Float32Array(MARKS * 4), 1).setUsage(DynamicDrawUsage);
  const index = new Uint32Array(MARKS * 6);
  for (let i = 0; i < MARKS; i++) index.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), i * 6);
  const geometry = new BufferGeometry().setAttribute('position', position).setAttribute('alpha', alpha).setIndex(new BufferAttribute(index, 1));
  geometry.setDrawRange(0, 0);
  const mesh = new Mesh(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: 2,
    vertexShader: 'attribute float alpha; varying float a, side; void main() { a = alpha; side = gl_VertexID % 4 == 0 || gl_VertexID % 4 == 3 ? -1.0 : 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying float a, side; void main() { gl_FragColor = vec4(0.004, 0.004, 0.005, a * (1.0 - smoothstep(${TREAD - 0.1}, 1.0, abs(side)))); }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  let next = 0, count = 0;
  return {
    mesh,
    add({ x0, y0, x1, y1, alpha: dark, from = dark, half = HALF_WIDTH, z0 = 0, z1 = 0 }, road = () => undefined) { // half: of the tyre's section width. from: how dark it begins. road(x, y, z): height of the road as it is drawn there
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
      if (l < 0.25 || l > 40) return;
      const nx = -dy / l * half, ny = dx / l * half, h0 = (road(x0, y0, z0) ?? z0 + 0.8) + ABOVE, h1 = (road(x1, y1, z1) ?? z1 + 0.8) + ABOVE;
      position.array.set([x0 - nx, h0, y0 - ny, x0 + nx, h0, y0 + ny, x1 + nx, h1, y1 + ny, x1 - nx, h1, y1 - ny], next * 12);
      alpha.array.set([from, from, dark, dark], next * 4);
      position.addUpdateRange(next * 12, 12);
      alpha.addUpdateRange(next * 4, 4);
      position.needsUpdate = alpha.needsUpdate = true;
      next = (next + 1) % MARKS;
      count = Math.min(MARKS, count + 1);
      geometry.setDrawRange(0, count * 6);
    },
    clear() { next = count = 0; geometry.setDrawRange(0, 0); },
  };
}
