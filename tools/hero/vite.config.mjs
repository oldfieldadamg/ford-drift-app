// The game with boulders of our own under the Raptor R, only for filming: npx vite build --config tools/hero/vite.config.mjs --outDir <folder> --emptyOutDir
import base from '../../app/vite.config.js';
import { BOULDERS, SPOTS } from './boulders.mjs';

export default env => {
  const c = base({ ...env, mode: 'production' });
  const rocks = { name: 'hero boulders', enforce: 'pre', transform: (code, file) => (file.endsWith('/physics/rock-trail.js') ? { code: code.replace(/^\}\)\(\);\nconst rocksNear/m, `})().filter(b => !${JSON.stringify(SPOTS)}.some(s => Math.abs(b[0] - s) < 9 && Math.abs(b[1]) < 6)).concat(${JSON.stringify(BOULDERS)});\nglobalThis.heroPlace = (s, y) => placeAt(s, y);\nconst rocksNear`), map: null } : file.endsWith('/build/rock-trail.js') ? { code: code.replace('let s = 14; s < longest()', 'let s = 1e9; s < longest()').replace('of PARTS)', "of PARTS.filter(p => p.id !== 'ledges'))"), map: null } : undefined) };
  return { ...c, plugins: [...c.plugins.filter(p => p.name !== 'main page'), rocks] };
};
