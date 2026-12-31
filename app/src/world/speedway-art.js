// The speedway's pictures, made when the track is opened: signs on walls and boards, the net of the catch fence, the rubber on the road as dark as the laser scan has it with tyre marks along the lap, and after dark the light of the floodlights on the ground.
// All names on the signs are our own (docs/irwindale.md). Their places on the sheet: build/speedway-atlas.js.
import { AddEquation, BufferAttribute, BufferGeometry, CanvasTexture, CustomBlending, DoubleSide, DstColorFactor, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, MeshLambertMaterial, NoColorSpace, OneFactor, RepeatWrapping, ShaderMaterial, Texture } from 'three';
import { mulberry } from '../physics/util.js';
import { ART, SHEET } from './build/speedway-atlas.js';
import { createGlare } from '../render/glare.js';
import { toGeometry } from './objects.js';
import { blank, mountains, texture } from './yard-art.js';

const FONT = '"Arial Black","Segoe UI",Arial,sans-serif', LANE_LONG = 24, LANE_WIDE = 11.2; // metres of road on the picture of the tyre marks

/** ground, letters, second colour, words, a line below */
const BIG = [['#c8261c', '#fff', '#7d120d', 'LONE STAR', 'TIRES'], ['#10151c', '#f4b81e', '#2c3642', 'KITE', 'BATTERIES'], ['#f2efe6', '#b3211d', '#23262b', 'SIDEWAYS CLUB', 'EVERY SATURDAY'], ['#0f4c94', '#fff', '#f0b323', 'BIG SKY OIL', 'RUNS COOL'], ['#f07b1a', '#141414', '#fff', 'FULL COUNTER', 'STEERING PARTS'], ['#f4f4f1', '#0d2f66', '#d3331f', 'HARROW TYRES', 'STREET AND TRACK'], ['#1a1b1e', '#e9e9e6', '#69b51e', 'COYOTE FIVE', 'RACING'], ['#f5c51c', '#17181b', '#c22a1c', 'TIRE SMOKE', 'IS A FLAVOR']];
const WALLS = [['#c8261c', '#fff', 'LONE STAR TIRES'], ['#f2f0ea', '#b3211d', 'BIG SKY OIL'], ['#10151c', '#f4b81e', 'KITE BATTERIES'], ['#0f4c94', '#fff', 'HARROW TYRES'], ['#f2f0ea', '#17181b', 'FULL COUNTER'], ['#f5c51c', '#17181b', 'SIDEWAYS CLUB'], ['#f2f0ea', '#0d2f66', 'COYOTE FIVE RACING'], ['#f07b1a', '#141414', 'TIRE SMOKE'], ['#1a1b1e', '#fff', 'BIG SKY OIL'], ['#f2f0ea', '#c8261c', 'KITE BATTERIES'], ['#69b51e', '#111', 'APEX WORKS'], ['#f2f0ea', '#0f4c94', 'LONE STAR TIRES']];

function paintSheet() {
  const [c, g] = blank(...SHEET), rnd = mulberry(1999);
  const field = (name, draw) => { const [x, y, w, h] = ART[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(w, h); g.restore(); };
  const words = (text, x, y, high, wide, colour, slant = 0) => { g.save(); g.translate(x, y); g.transform(1, 0, slant, 1, 0, 0); g.font = `900 ${high}px ${FONT}`; const l = g.measureText(text).width; g.scale(Math.min(1, wide / l), 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = colour; g.fillText(text, 0, 0); g.restore(); };
  const worn = (w, h, k) => { for (let i = 0; i < k; i++) { g.globalAlpha = 0.05 + rnd() * 0.12; g.fillStyle = rnd() < 0.6 ? '#57534b' : '#fff'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() ** 3 * 90, 1 + rnd() * 2.5); } g.globalAlpha = 1; };
  BIG.forEach(([ground, ink, second, one, two], i) => field(`big${i + 1}`, (w, h) => {
    g.fillStyle = ground; g.fillRect(0, 0, w, h); g.fillStyle = second;
    if (i % 4 === 0) { g.beginPath(); g.moveTo(0, h * 0.74); g.lineTo(w, h * 0.6); g.lineTo(w, h); g.lineTo(0, h); g.fill(); } else if (i % 4 === 1) for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(w * 0.7 + k * 34, 0); g.lineTo(w * 0.7 + 16 + k * 34, 0); g.lineTo(w * 0.7 - 74 + k * 34, h); g.lineTo(w * 0.7 - 90 + k * 34, h); g.fill(); } else if (i % 4 === 2) { g.fillRect(0, h * 0.8, w, h * 0.2); g.fillRect(0, 0, w, h * 0.05); } else { g.beginPath(); g.arc(w * 0.12, h * 0.5, h * 0.62, -1.2, 1.2); g.lineWidth = 16; g.strokeStyle = second; g.stroke(); }
    words(one, w / 2, h * 0.42, 86, w * 0.88, ink, -0.14); words(two, w / 2, h * 0.76, 38, w * 0.7, i % 4 === 2 ? second : ink, -0.14); worn(w, h, 26);
    for (let k = 0; k < 9; k++) { const x = rnd() * w, s = g.createLinearGradient(x - 30, 0, x + 30, 0); s.addColorStop(0, '#0000'); s.addColorStop(0.5, k % 2 ? '#0000001f' : '#ffffff1c'); s.addColorStop(1, '#0000'); g.fillStyle = s; g.fillRect(x - 30, 0, 60, h); } // the cloth hangs in folds
  }));
  WALLS.forEach(([ground, ink, text], i) => field(`wall${i + 1}`, (w, h) => { g.fillStyle = ground; g.fillRect(0, 0, w, h); words(text, w / 2, h * 0.54, h * 0.72, w * 0.86, ink, i % 3 ? -0.12 : 0); worn(w, h, 30); for (let k = 0; k < 16; k++) { g.globalAlpha = 0.1 + rnd() * 0.3; g.fillStyle = '#1c1c1d'; g.fillRect(rnd() * w, h * (0.35 + rnd() * 0.65), 10 + rnd() ** 2 * 200, 1 + rnd() ** 2 * 5); } g.globalAlpha = 1; }));
  field('name', (w, h) => { g.fillStyle = '#e8e1d0'; g.fillRect(0, 0, w, h); words('SPEEDWAY', w / 2, h * 0.54, h * 0.92, w * 0.9, '#8c1812', -0.1); });
  for (let i = 1; i <= 8; i++) field(`sec${i}`, (w, h) => { g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h); words('SECTION', w / 2, h * 0.2, 17, w * 0.86, '#17181b'); words(String(i), w / 2, h * 0.62, 74, w * 0.8, '#17181b'); });
  field('board', (w, h) => { g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, w, h); });
  return texture(c);
}

/** Wire mesh, its holes 7.5 cm instead of 5 so that it is still seen as a mesh, with the steel cables that run along it. 2.4 m wide, 1.2 m high. */
function paintNet() {
  const [c, g] = blank(512, 256); g.strokeStyle = 'rgba(190,194,198,0.6)'; g.lineWidth = 1.3; const s = 16; for (let i = -16; i < 48; i++) for (const e of [1, -1]) { g.beginPath(); g.moveTo(i * s, e > 0 ? 0 : 256); g.lineTo(i * s + 256, e > 0 ? 256 : 0); g.stroke(); }
  g.strokeStyle = 'rgba(206,209,212,0.9)'; g.lineWidth = 3; for (const y of [44, 172]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  const t = texture(c); t.wrapS = t.wrapT = RepeatWrapping; return t;
}

/** Marks of sliding tyres as seen from above, as a picture that repeats along the road (its height) and spans the lane (its width). White: rubber. */
function paintMarks() {
  const W = 512, H = 1024, [c, g] = blank(W, H), rnd = mulberry(77), m = W / LANE_WIDE; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 190; i++) { // each a pair of rear tyres, a little across the way the car goes, that swell and fade
    const x0 = (0.5 + (rnd() + rnd() - 1) * 0.44) * W, y0 = rnd() * H, long = H * (0.16 + rnd() ** 2 * 0.7), drift = (rnd() - 0.5) * 1.7 * m, wide = (0.2 + rnd() * 0.12) * m, dark = 0.12 + rnd() ** 2 * 0.5, bow = (rnd() - 0.5) * 0.9 * m, apart = (0.9 + rnd() * 0.5) * m;
    for (const s of [0, 1]) for (const again of [-H, 0, H]) for (let k = 0, n = 26; k < n; k++) { const f = k / n, e = (k + 1) / n, X = q => x0 + s * apart + drift * (q - 0.5) + bow * Math.sin(Math.PI * q), a = dark * Math.min(1, Math.sin(Math.PI * (f + 0.5 / n)) * 1.8) * (0.8 + 0.2 * Math.sin(k * 2.1 + i)); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = wide; g.beginPath(); g.moveTo(X(f), y0 + again + long * f); g.lineTo(X(e), y0 + again + long * e + 0.6); g.stroke(); g.strokeStyle = `rgba(255,255,255,${a * 0.6})`; g.lineWidth = wide * 0.18; for (const o of [-0.42, 0.42]) { g.beginPath(); g.moveTo(X(f) + o * wide, y0 + again + long * f); g.lineTo(X(e) + o * wide, y0 + again + long * e + 0.6); g.stroke(); } }
  }
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(0,0,0,${0.1 + rnd() * 0.35})`; const s = 0.8 + rnd() * 1.8; g.fillRect(rnd() * W, rnd() * H, s, s * (1 + rnd() * 3)); } // stones that show through
  const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
}

const geometry = (a, wide, name, size) => { const n = a.length / wide, at = new Float32Array(n * 3), more = new Float32Array(n * size); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) at[i * 3 + k] = a[i * wide + k]; for (let k = 0; k < size; k++) more[i * size + k] = a[i * wide + 3 + k]; } const g = new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3)); return size ? g.setAttribute(name, new BufferAttribute(more, size)) : g; };

/** art: from buildWorld, see the end of build/speedway.js. materials: createSurfaces(). */
export function createSpeedwayArt(art, materials) {
  const { area: [x0, z0, w, h], rubber: d, film, lane, light, net, lamps, panes, under } = art.speedway, sheet = paintSheet(), painted = materials.picture(sheet), mesh = paintNet(), marks = paintMarks(), dark = new Texture(), img = new Image(); // black, clear of rubber, until the picture is there
  dark.colorSpace = NoColorSpace; dark.anisotropy = 4; img.onload = () => { dark.image = img; dark.needsUpdate = true; }; img.src = `data:image/webp;base64,${d}`;
  // these lie on the road under whatever is painted for a run (render/zones.js, at 2.3) and after the land, at 2, so they are blended among the solid things
  const over = { transparent: false, blending: CustomBlending, depthWrite: false, polygonOffset: true, side: DoubleSide }, spot = shader => { shader.uniforms.uDark = { value: dark }; shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 way; varying vec3 vWay; varying vec2 vOn;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvWay = way; vOn = vec2((position.x - ${x0.toFixed(1)}) / ${w.toFixed(1)}, 1.0 - (position.z - ${z0.toFixed(1)}) / ${h.toFixed(1)});`); };
  // the film: thick where many cars slide; a little brown, as old rubber is. Its picture has a point every 40 cm, so the marks bring what is seen from close by
  const thin = new MeshBasicMaterial({ color: 0x080808, ...over, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); thin.onBeforeCompile = s => { spot(s); s.vertexShader = s.vertexShader.replace('attribute vec3 way;', '').replace('vWay = way;', 'vWay = vec3(0.0);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDark; varying vec2 vOn;').replace('#include <map_fragment>', 'float much = texture2D(uDark, vOn).r; diffuseColor.a = 0.8 * much * (1.0 - 0.12 * much); if (diffuseColor.a < 0.01) discard;'); }; thin.customProgramCacheKey = () => 'speedway film';
  const lines = new MeshBasicMaterial({ color: 0x060606, ...over, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); lines.onBeforeCompile = s => { spot(s); s.uniforms.uMarks = { value: marks }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDark, uMarks; varying vec2 vOn; varying vec3 vWay;').replace('#include <map_fragment>', `float much = texture2D(uDark, vOn).r; vec2 q = vec2(vWay.y / ${LANE_WIDE.toFixed(1)} + 0.5, vWay.x / ${LANE_LONG.toFixed(1)});\ndiffuseColor.a = vWay.z * (0.22 + 1.1 * much) * (0.75 * texture2D(uMarks, q).r + 0.5 * texture2D(uMarks, q * vec2(1.0, 0.37) + vec2(0.13, 0.4)).r); if (diffuseColor.a < 0.01) discard;`); }; lines.customProgramCacheKey = () => 'speedway marks';
  const wire = new MeshLambertMaterial({ map: mesh, transparent: true, depthWrite: false, side: DoubleSide }), power = { value: 0 };
  const shine = new ShaderMaterial({ // what is there already, times one plus the light: as world/lamp-light.js does it
    ...over, transparent: true, blendEquation: AddEquation, blendSrc: DstColorFactor, blendDst: OneFactor, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { power },
    vertexShader: 'attribute float lit; varying float vLit, far; void main() { vLit = lit; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); far = gl_Position.w; }',
    fragmentShader: 'uniform float power; varying float vLit, far; void main() { gl_FragColor = vec4(vec3(0.96, 0.98, 1.0) * vLit * power / (1.0 + far * 0.0001), 1.0); }',
  });
  const add = (g, m, order) => { const o = new Mesh(g, m); o.renderOrder = order; o.matrixAutoUpdate = false; return o; }, walls = add(toGeometry(art.vertices, true), painted, 0), fence = add(toGeometry(net, true), wire, 2), ground = add(geometry(film, 3, '', 0), thin, 2.2), tyres = add(geometry(lane, 6, 'way', 3), lines, 2.21), pool = add(geometry(light, 4, 'lit', 1), shine, 0.5);
  // hardly any light gets under the cars that wait
  const [soft, g] = blank(64, 32); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 32); g.filter = 'blur(4px)'; g.fillStyle = '#fff'; g.fillRect(8, 7, 48, 18); const blur = new CanvasTexture(soft), below = new MeshBasicMaterial({ color: 0x000000, alphaMap: blur, opacity: 0.72, ...over, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), shades = add(geometry(under.flatMap(q => [0, 1, 2, 0, 2, 3].flatMap(e => [...q[e], +(e === 1 || e === 2), +(e > 1)])), 5, 'uv', 2), below, 2.22);
  // the windows of the suites, lit from inside; the lamps on the roof that dazzle
  const inside = new MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: DoubleSide }), rooms = add(geometry(panes, 6, 'color', 3), inside, 0), dazzle = createGlare([{ x: 0, y: 0, glare: lamps }], () => 0, 1.9); rooms.visible = false;
  walls.receiveShadow = true; pool.visible = false; const hills = art.skyline && mountains(art.skyline); if (hills) hills.mesh.matrixAutoUpdate = false;
  return {
    meshes: [walls, ground, tyres, shades, fence, pool, rooms, dazzle.mesh, ...(hills ? [hills.mesh] : [])],
    /** 0 to 1 */
    night(k) { power.value = k * 0.3; pool.visible = k > 0; rooms.visible = k > 0.5; dazzle.set(k * 1.3); },
    dispose() { hills?.dispose(); dazzle.dispose(); for (const m of [walls, fence, ground, tyres, pool, rooms, shades]) { m.geometry.dispose(); m.material.dispose(); } for (const t of [sheet, mesh, marks, dark, blur]) t.dispose(); },
  };
}
