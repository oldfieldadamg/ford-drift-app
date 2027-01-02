// Everything a player can read is in American English (Adam, Jan 1: "Tyres = Tires").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

const BRITISH = /\b(tyre|colour|favourit|(re)?cent(re|red)\b|kerb|(kilo)?met(re)s?\b|litre|licence|bonnet|aluminium|tarmac|windscreen|grey\b|cancelled|towards|behaviour|petrol|mould|(organ|custom|real|recogn|optim|minim|maxim)is(e|ed|es|ing)\b)/i;
const NAMES = /Tyre Reviews|^tyre, dirty$/g; // a website, and a material
const root = new URL('../', import.meta.url), read = name => readFileSync(new URL(name, root), 'utf8');
const files = readdirSync(new URL('src/', root), { recursive: true }).filter(f => f.endsWith('.js'));
/** Names in the code, addresses and shaders are not for players. */
const shown = text => !/^[a-z][\w-]*$/.test(text) && !/\.\.?\/|gl_|vec[234]|#include|uniform|varying/.test(text);

function texts(source) {
  const found = [], look = n => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(look); return; }
    if (/^Import/.test(n.type)) return;
    const text = n.type === 'TemplateElement' ? n.value.cooked : n.type === 'Literal' && n.value;
    if (typeof text === 'string' && shown(text)) found.push(text.replace(/<[^>]*>/g, ' '));
    for (const key in n) if (key !== 'type') look(n[key]);
  };
  look(parseAst(source));
  return found;
}
const british = list => list.map(t => t.replace(NAMES, '')).filter(t => BRITISH.test(t)).map(t => t.slice(Math.max(0, t.search(BRITISH) - 30), t.search(BRITISH) + 30));

test('buttons, help and messages are in American English', () => {
  assert.deepEqual(files.flatMap(f => british(texts(read(`src/${f}`))).map(t => `${f}: ${t}`)), []);
});
test("so are help, What's New, the tracks and the cars", () => {
  assert.deepEqual(british([read('data/how-to-play.html').replace(/<[^>]*>/g, ' ')]), []);
  assert.deepEqual(british(JSON.stringify(JSON.parse(read('data/whats-new.json'))).split('"')), []);
  assert.deepEqual(british(Object.values(JSON.parse(read('data/track-cards.json'))).flatMap(t => [t.name, t.desc].filter(Boolean))), []);
  for (const f of readdirSync(new URL('data/cars/', root)).filter(f => f.endsWith('.json'))) { const { name = '', desc = '', credit = '' } = JSON.parse(read(`data/cars/${f}`)); assert.deepEqual(british([name, desc, credit]), [], f); }
});
