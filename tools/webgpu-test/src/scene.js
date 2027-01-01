// The same scene for both kinds of renderer: only what both of them can draw, three.js's ordinary materials. THREE: 'three' or 'three/webgpu'.
const PAINT = [1, 12, 16], GLASS = 4, METAL = 10, PUFFS = 90, OBJECTS = 1200;

/** The file of make.mjs as arrays. */
export async function loadScene(base = './') {
  const get = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; };
  const [about, bytes, trees, ground, relief] = await Promise.all([
    get('scene.json').then(r => r.json()),
    get('scene.bin').then(async r => { const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }),
    ...['trees.webp', 'ground.webp', 'relief.webp'].map(f => get(f).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))),
  ]);
  const kinds = { Float32Array, Uint32Array }, list = name => { const l = about.lists[name]; return new kinds[l.type](bytes, l.at, l.length); };
  return { ...about, list, trees, ground, relief };
}

/** Returns { scene, camera, objects, look(i, many): view i; many: the ground in that many objects, each drawn by itself, instead of in one }. */
export function buildScene(THREE, data, aspect) {
  const { list, views, kinds, cars } = data, scene = new THREE.Scene(), haze = new THREE.Color().setRGB(0.75, 0.82, 0.88, THREE.SRGBColorSpace);
  const picture = (image, space, wrap) => Object.assign(new THREE.Texture(image), { colorSpace: space, flipY: false, wrapS: wrap, wrapT: wrap, anisotropy: 2, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, needsUpdate: true });
  const shape = (key, more = []) => { const g = new THREE.BufferGeometry(); for (const [n, size] of [['position', 3], ['normal', 3], ['color', 3], ...more]) g.setAttribute(n, new THREE.BufferAttribute(list(`${key}.${n}`), size)); return g.setIndex(new THREE.BufferAttribute(list(`${key}.index`), 1)); };
  scene.background = haze; scene.fog = new THREE.FogExp2(haze, 0.00006);
  { // the sky that paint and glass mirror. Half floats: not every phone can blend between points of full ones with WebGPU
    const w = 64, h = 32, px = new Uint16Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const up = (y + 0.5) / h * 2 - 1, s = up > 0 ? [0.55 - up * 0.45, 0.68 - up * 0.4, 0.85 - up * 0.2] : [0.14, 0.15, 0.11], sun = Math.exp(-((x - 20) ** 2 + (y - 25) ** 2) / 4) * 12; px.set([s[0] + sun, s[1] + sun, s[2] + sun * 0.9, 1].map(THREE.DataUtils.toHalfFloat), (y * w + x) * 4); }
    const sky = new THREE.DataTexture(px, w, h, THREE.RGBAFormat, THREE.HalfFloatType); Object.assign(sky, { mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.LinearSRGBColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, needsUpdate: true });
    scene.environment = sky; scene.environmentIntensity = 0.6;
  }
  const sun = new THREE.DirectionalLight(0xfff0d8, 3), toSun = new THREE.Vector3(-0.42, 0.62, 0.62).normalize();
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 600 }); sun.shadow.normalBias = 0.6;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xa0b8e0, 0x50503c, 1));

  // ground and what stands on it
  const at = list('land.position'), uv = new Float32Array(at.length / 3 * 2);
  for (let i = 0; i < at.length / 3; i++) { uv[i * 2] = at[i * 3] / 41; uv[i * 2 + 1] = at[i * 3 + 2] / 41; }
  const land = shape('land').setAttribute('uv', new THREE.BufferAttribute(uv, 2)), { NoColorSpace, SRGBColorSpace, RepeatWrapping, ClampToEdgeWrapping } = THREE;
  const earth = new THREE.MeshStandardMaterial({ vertexColors: true, color: new THREE.Color(5, 5, 5), map: picture(data.ground, NoColorSpace, RepeatWrapping), normalMap: picture(data.relief, NoColorSpace, RepeatWrapping), roughness: 0.9, side: THREE.DoubleSide });
  const whole = new THREE.Mesh(land, earth), pieces = new THREE.Group(), blocks = list('land.blocks');
  whole.receiveShadow = true; whole.frustumCulled = false; scene.add(whole, pieces);
  const by = Math.ceil(blocks.length / 2 / OBJECTS) * 2; // blocks that lie behind each other in the list become one object
  for (let b = 0; b < blocks.length; b += by) {
    const last = Math.min(blocks.length, b + by) - 2;
    const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color', 'uv']) g.setAttribute(n, land.getAttribute(n));
    g.setIndex(land.getIndex()).setDrawRange(blocks[b], blocks[last] + blocks[last + 1] - blocks[b]);
    const m = new THREE.Mesh(g, earth); m.receiveShadow = true; m.frustumCulled = false; pieces.add(m);
  }
  pieces.visible = false;

  // trees: with every leaf close by, as pictures further away
  const leaves = picture(data.trees, SRGBColorSpace, ClampToEdgeWrapping), wood = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), leafy = new THREE.MeshStandardMaterial({ map: leaves, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 });
  const m4 = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), tint = new THREE.Color(), [ex, , ez] = views[views.length >> 1].eye;
  const many = (geometry, material, rows, size, put) => { const n = rows.length / size, mesh = new THREE.InstancedMesh(geometry, material, n); for (let i = 0; i < n; i++) put(mesh, i, rows.subarray(i * size, (i + 1) * size)); mesh.frustumCulled = false; scene.add(mesh); return mesh; };
  kinds.forEach((k, q) => {
    const key = `tree${q}`, close = list(`${key}.close`), far = list(`${key}.far`), g = shape(key, [['uv', 2]]);
    if (close.length) {
      const idx = g.getIndex().array, c = g.getAttribute('color').array, isLeaf = i => c[idx[i] * 3] === 1, sorted = new Uint32Array(idx.length); let n = 0;
      for (const want of [false, true]) { const from = n; for (let i = 0; i < idx.length; i += 3) if (isLeaf(i) === want) { sorted.set(idx.subarray(i, i + 3), n); n += 3; } g.addGroup(from, n - from, want ? 1 : 0); }
      g.setIndex(new THREE.BufferAttribute(sorted, 1));
      const mesh = many(g, [wood, leafy], close, 8, (mesh, i, [x, y, z, tall, a, r, gg, b]) => { mesh.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), turn.setFromAxisAngle(up, a), new THREE.Vector3(tall, tall, tall))); mesh.setColorAt(i, tint.setRGB(r, gg, b)); });
      mesh.castShadow = mesh.receiveShadow = true;
    }
    if (far.length) {
      const l = q % 4 / 4 + 0.001, r = q % 4 / 4 + 0.249, t = 0.25 + (q >> 2) * 0.375 + 0.375 * (1 - k.share), b = 0.25 + (q >> 2) * 0.375 + 0.374;
      const card = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)).setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0.8, 0.6, 0, 0.8, 0.6, 0, 0.8, 0.6, 0, 0.8, 0.6]), 3))
        .setAttribute('uv', new THREE.BufferAttribute(new Float32Array([l, b, r, b, r, t, l, t]), 2)).setIndex([0, 1, 2, 0, 2, 3]);
      many(card, leafy, far, 8, (mesh, i, [x, y, z, tall, , r, gg, b]) => { mesh.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), turn.setFromAxisAngle(up, Math.atan2(ex - x, ez - z)), new THREE.Vector3(tall * k.wide * 2, tall * k.high, 1))); mesh.setColorAt(i, tint.setRGB(r, gg, b)); });
    }
  });

  // cars
  const looks = new Map(), look = kind => {
    if (!looks.has(kind)) looks.set(kind, PAINT.includes(kind) ? new THREE.MeshPhysicalMaterial({ color: kind === 1 ? 0xb01414 : 0x181818, roughness: 0.45, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 })
      : kind === GLASS ? new THREE.MeshPhysicalMaterial({ color: 0x0a0c0e, roughness: 0.03, transparent: true, opacity: 0.6, depthWrite: false })
        : kind === METAL ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.9 }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
    return looks.get(kind);
  };
  const body = ({ key, groups }) => { const g = shape(key); groups.forEach(([from, n], i) => g.addGroup(from, n, i)); return [g, groups.map(([, , kind]) => look(kind))]; };
  const car = new THREE.Group(); scene.add(car);
  for (const p of cars.mine) { const mesh = new THREE.Mesh(...body(p)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; car.add(mesh); }
  for (const p of cars.other) many(...body(p), list('parked'), 4, (mesh, i, [x, y, z, a]) => mesh.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), turn.setFromAxisAngle(up, -a), new THREE.Vector3(1, 1, 1))));

  // tire smoke: see-through layers behind the car
  const side = 64, puff = new Uint8Array(side * side * 4);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 32; puff.set([255, 255, 255, Math.max(0, 1 - d) ** 1.5 * 255], (y * side + x) * 4); }
  const soft = new THREE.DataTexture(puff, side, side); Object.assign(soft, { magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, needsUpdate: true });
  const smoke = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: soft, color: 0xd8dade, transparent: true, opacity: 0.12, depthWrite: false }), PUFFS);
  for (let i = 0; i < PUFFS; i++) { const u = i / PUFFS, w = Math.sin(i * 12.99) * 0.5, s = 6 + u * 14; smoke.setMatrixAt(i, m4.compose(new THREE.Vector3(-14 - u * 34, 2 + u * 7 + w * 3, (i % 2 ? 9 : -9) + w * 14), turn.setFromAxisAngle(up, -Math.PI / 2), new THREE.Vector3(s, s, s))); }
  smoke.frustumCulled = false; smoke.renderOrder = 5; car.add(smoke);

  const camera = new THREE.PerspectiveCamera(aspect < 1 ? 62 : 45, aspect, 2, 12000);
  return {
    scene, camera, objects: pieces.children.length,
    look(i, many = false) {
      const v = views[i % views.length];
      whole.visible = !many; pieces.visible = many;
      car.position.fromArray(v.car); car.rotation.y = -v.turn - 0.5; // in a slide
      camera.position.fromArray(v.eye); camera.lookAt(...v.target);
      sun.target.position.copy(car.position); sun.position.copy(car.position).addScaledVector(toSun, 300);
    },
  };
}
