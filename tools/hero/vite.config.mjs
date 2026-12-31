// The game with boulders of our own under the Raptor R, only for filming: npx vite build --config tools/hero/vite.config.mjs --outDir <folder> --emptyOutDir
import base from '../../app/vite.config.js';
import { BOULDERS, SPOTS } from './boulders.mjs';

export default env => {
  const c = base({ ...env, mode: 'production' });
  const rocks = { name: 'hero boulders', enforce: 'pre', transform: (code, file) => (file.endsWith('/physics/rock-trail.js') ? { code: code.replace(/^\}\)\(\);\nconst rocksNear/m, `})().filter(b => !${JSON.stringify(SPOTS)}.some(s => Math.abs(b[0] - s) < 9 && Math.abs(b[1]) < 6)).concat(${JSON.stringify(BOULDERS)});\nglobalThis.heroPlace = (s, y) => { const [x, z, a] = placeAt(s, y); return [x + AT[0] * METRE, z + AT[1] * METRE, a]; };\nconst rocksNear`), map: null } : file.endsWith('/physics/park.js') ? { code: code.replace('...PARTS.map(', "...PARTS.filter(p => p.id !== 'ledges').map("), map: null } : undefined) };
  return { ...c, plugins: [...c.plugins.filter(p => p.name !== 'main page'), rocks] };
};
