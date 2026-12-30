// The published figures of every car beside what the game counts with and draws.
//   node tools/vehicle-specs.mjs              what differs, all cars, 2 s
//   node tools/vehicle-specs.mjs gt3rs        everything about the cars with this in their name
//   node tools/vehicle-specs.mjs --write      docs/vehicle-specs.md, after a change to app/data/real-cars.json or to a car
import fs from 'node:fs';
import { compare, real, tests } from '../app/test/real-cars.js';

const args = process.argv.slice(2), write = args.includes('--write'), only = args.find(a => !a.startsWith('--'));
const one = v => (typeof v === 'number' ? String(+v.toFixed(Math.abs(v) < 20 ? 2 : Math.abs(v) < 200 ? 1 : 0)) : v), show = v => (v == null ? '' : Array.isArray(v) ? v.map(x => Math.round(x)).join(', ') : one(v));
const US = { mm: v => `${(v / 25.4).toFixed(1)} in`, kg: v => `${Math.round(v / 0.45359237).toLocaleString('en-US')} lb` };
const both = (v, unit, key) => (v == null ? '' : `${show(v)}${unit && !Array.isArray(v) ? ` ${unit}` : ''}${typeof v === 'number' && US[unit] && !/offset|bolt/i.test(key) ? ` (${US[unit](v)})` : ''}`);
const WORDS = { ok: 'matches', off: '**DIFFERS**', known: 'differs', listed: 'not used by the game', missing: 'no published figure found' }; // a note in real-cars.json says what the game goes by instead
const ids = Object.keys(real.cars).filter(id => !only || id.includes(only) || real.cars[id].name.toLowerCase().includes(only.toLowerCase()));
if (!ids.length) throw new Error(`No car with "${only}". There are: ${Object.keys(real.cars).join(', ')}`);

const link = s => { const at = real.sources[s], url = at.match(/https?:\/\/\S+/)?.[0]; return at === url ? `<${url}>` : at.replace(url, `<${url}>`); };
const state = r => WORDS[r.state] + (r.why ? `: ${r.why}` : '') + (r.note ? `; ${r.note}` : '');
const page = id => {
  const { name, engine, from, note } = real.cars[id], rows = compare(id), t = tests(id);
  return [`## ${name}`, '', `${engine}. In the game: \`${id}\`.${note ? ` ${note}` : ''}`, '', '| | Real car | Game | |', '|---|---|---|---|',
    ...rows.map(r => `| ${r.name} | ${both(r.real, r.unit, r.key)} | ${both(r.game, r.unit, r.key)} | ${state(r)} |`), '',
    '| Test | Published | Game |', '|---|---|---|', ...t.rows.map(r => `| ${r.what} | ${show(r.published)} ${r.unit} | ${show(r.game)} ${r.unit} |`), '',
    `Sources: ${from.map(link).join('; ')}. Tests: ${t.sources.filter(Boolean).join(' ')}`, ''].join('\n');
};

if (write) {
  const differ = ids.flatMap(id => compare(id).filter(r => ['known', 'off'].includes(r.state)).map(r => `| ${real.cars[id].name} | ${r.name} | ${both(r.real, r.unit, r.key)} | ${both(r.game, r.unit, r.key)} | ${r.why || '**not explained**'} |`));
  fs.writeFileSync(new URL('../docs/vehicle-specs.md', import.meta.url), `# Real specs of every car, beside the game's

Written by \`node tools/vehicle-specs.mjs --write\`; do not edit it by hand. The real figures are in \`app/data/real-cars.json\`, with their sources. \`app/test/vehicle-specs.test.js\` fails when a car moves away from them, unless \`known\` in that file says why.

"Matches" means: sizes, track and weight within 2% (height 5%, width up to the mirrors), power within 1%, gears within 5%, offsets within 1 mm, tires, rims and lugs exactly. Not checked: the cartoon car, which is a drawn car. The test results of the game are those of the Drag Strip's model; in races and on the strip a launch is 2% stronger, as Adam asked.

## What differs

| Car | What | Real car | Game | Why |
|---|---|---|---|---|
${differ.join('\n')}

${ids.map(page).join('\n')}`);
  console.log(`docs/vehicle-specs.md: ${ids.length} cars, ${differ.length} figures differ`);
} else if (only) console.log(ids.map(page).join('\n'));
else for (const id of ids) {
  const rows = compare(id), n = s => rows.filter(r => r.state === s).length;
  console.log(`${real.cars[id].name}: ${n('ok')} match, ${n('known')} differ for a known reason, ${n('off')} differ, ${n('missing')} without a published figure`);
  for (const r of rows) if (r.state === 'off' || r.state === 'known') console.log(`   ${r.state === 'off' ? 'DIFFERS' : 'known  '} ${r.name}: real ${both(r.real, r.unit, r.key)}, game ${both(r.game, r.unit, r.key)}${r.why ? ` (${r.why})` : ''}`);
}
