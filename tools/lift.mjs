// Copies the driving model out of the live game (index.html) into app/src/physics/legacy.js, and the
// long track data into app/data/tracks/. Run it again after a bug fix to the live game's driving:
//   npm run lift && npm run golden && npm test
// It keeps every function step() and startSession() need, with all their wrapper layers in order.
import fs from 'node:fs';
import { parse } from 'acorn';
import { full, simple } from 'acorn-walk';
import * as rules from './lift-rules.mjs';

const at = f => new URL('../' + f, import.meta.url);
const fail = msg => { throw new Error('lift: ' + msg); };

// ---- 0. rewrite the few places that touch the browser
let html = fs.readFileSync(at('index.html'), 'utf8');
for (const [what, to, count = 1] of rules.PATCHES) {
  let from = what;
  if (typeof what === 'object') {
    const a = html.indexOf(what.from), b = html.indexOf(what.to, a);
    if (a < 0 || b < 0) fail(`patch not found: ${what.from.slice(0, 80)}`);
    from = html.slice(a, b);
  }
  const n = html.split(from).length - 1;
  if (count === null ? !n : n !== count) fail(`patch expected ${count ?? 'some'} match(es), found ${n}: ${from.slice(0, 80)}`);
  html = html.split(from).join(to);
}

// ---- 1. every top-level statement of the game, with what it defines, changes and uses
const items = [], defs = new Set();
for (const [, src] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
  for (const node of parse(src, { ecmaVersion: 'latest' }).body) {
    const it = { src: src.slice(node.start, node.end), node, def: new Set(), sets: new Set(), fills: new Set(), refs: new Set() };
    if (node.type === 'FunctionDeclaration') it.def.add(node.id.name);
    if (node.type === 'VariableDeclaration') for (const d of node.declarations) full(d.id, x => { if (x.type === 'Identifier') it.def.add(x.name); });
    for (const d of it.def) defs.add(d);
    items.push(it);
  }
}
const rootOf = n => { while (n.type === 'MemberExpression') n = n.object; return n.type === 'Identifier' ? n.name : null; };
for (const it of items) {
  full(it.node, x => { if (x.type === 'Identifier' && defs.has(x.name)) it.refs.add(x.name); });
  if (it.def.size) continue;
  simple(it.node, {
    AssignmentExpression(x) { // f = ... replaces a function, TABLE.key = ... fills a table
      const r = rootOf(x.left);
      if (defs.has(r)) (x.left.type === 'Identifier' ? it.sets : it.fills).add(r);
    },
    CallExpression(x) {
      const c = x.callee, first = x.arguments[0];
      if (c.type !== 'MemberExpression') return;
      if (c.property.name === 'assign' && first && defs.has(rootOf(first))) it.fills.add(rootOf(first));
      if (['push', 'splice', 'unshift'].includes(c.property.name) && defs.has(rootOf(c))) it.fills.add(rootOf(c));
    },
  });
}

// ---- 2. follow the references from the entry points
const cut = new Set([...rules.SILENT, ...Object.keys(rules.EVENTS), ...Object.keys(rules.REPLACE)]);
const used = new Set();
const matched = (list, it) => list.filter(p => it.src.startsWith(p)).map(p => { used.add(p); return p; }).length > 0;
const need = new Set(rules.ROOTS), kept = new Set();
const forced = new Set(items.filter(it => matched(rules.KEEP, it))), dropped = new Set(items.filter(it => matched(rules.DROP, it)));
for (const p of [...rules.KEEP, ...rules.DROP]) if (!used.has(p)) fail(`no statement starts with: ${p}`);
const live = n => need.has(n) && !cut.has(n);
for (let more = true; more;) {
  more = false;
  for (const it of items) {
    if (kept.has(it) || dropped.has(it)) continue;
    if (!(forced.has(it) || [...it.def].some(live) || [...it.sets].some(n => live(n) && n !== 'mode')
      || [...it.fills].some(n => live(n) && rules.TABLES.includes(n)))) continue;
    kept.add(it); more = true;
    for (const r of it.refs) need.add(r);
  }
}

// ---- 3. put the copy together
let body = items.filter(it => kept.has(it)).map(it => it.src).join('\n');

// long data tables become files
const tables = {};
for (const [name, file] of [['TOUGE', 'touge'], ['REAL_TRACKS', 'real']]) {
  const re = new RegExp(`^(const ${name}=|Object\\.assign\\(${name},)(\\{".*\\})\\)?;$`, 'gm');
  let n = 0;
  body = body.replace(re, (_, how, text) => { n++; tables[file] = { ...tables[file], ...JSON.parse(text) }; return how.startsWith('const') ? `const ${name}=env.${file};` : ''; });
  if (!n) fail(`${name} not found`);
}
fs.mkdirSync(at('app/data/tracks/'), { recursive: true });
for (const [f, data] of Object.entries(tables)) fs.writeFileSync(at(`app/data/tracks/${f}.json`), JSON.stringify(data) + '\n');

const unusedCut = [...cut].filter(n => !need.has(n) || !defs.has(n));
if (unusedCut.length) fail(`rules for functions the driving model does not call: ${unusedCut.join(' ')}`);
const usedCut = [...cut].filter(n => new RegExp(`\\b${n}\\b`).test(body)); // some calls went with the patches
const stub = n => rules.REPLACE[n] || (rules.EVENTS[n] ? `function ${n}(${rules.EVENTS[n][1]}){env.emit('${rules.EVENTS[n][0]}',{${rules.EVENTS[n][1]}});}` : `function ${n}(){}`);

const code = `// GENERATED by tools/lift.mjs from index.html (the live game). Do not edit: change the live game or the rules in
// tools/lift-rules.mjs, then run "npm run lift". Slice 2 of docs/rewrite-plan.md splits this file by hand and retires the script.
export function createLegacy(env) {
${rules.HEAD}
${usedCut.map(stub).join('\n')}
${body}
${rules.TAIL}
}
`;

// ---- 4. nothing may reach for the browser, or for a name that was not copied
const known = new Set([...rules.GLOBALS, 'env', 'undefined', 'arguments']), seen = new Map();
const tree = parse(code, { ecmaVersion: 'latest', sourceType: 'module' });
full(tree, x => {
  const add = p => p && full(p, y => { if (y.type === 'Identifier' || y.type === 'VariablePattern') known.add(y.name); });
  if (x.type === 'VariableDeclarator') { if (x.id.type === 'Identifier') known.add(x.id.name); else add(x.id); }
  if (/Function/.test(x.type)) { if (x.id) known.add(x.id.name); x.params.forEach(add); }
  if (x.type === 'CatchClause') add(x.param);
});
full(tree, x => { if (x.type === 'Identifier' && !known.has(x.name)) seen.set(x.name, (seen.get(x.name) || 0) + 1); });
if (seen.size) {
  const where = tree.body[0].declaration.body.body.map(n => [n, code.slice(n.start, n.end)]).filter(([n]) => { let h = false; full(n, x => { if (x.type === 'Identifier' && seen.has(x.name)) h = true; }); return h; });
  console.error(where.map(([, t]) => '  ' + t.slice(0, 110).replace(/\n/g, ' ')).join('\n'));
  fail(`unknown names: ${[...seen].map(([k, v]) => k + ' x' + v).join(', ')}`);
}
fs.writeFileSync(at('app/src/physics/legacy.js'), code);
console.log(`legacy.js: ${kept.size} statements, ${Math.round(code.length / 1000)}k characters, ${usedCut.length} screen and sound calls replaced`);
