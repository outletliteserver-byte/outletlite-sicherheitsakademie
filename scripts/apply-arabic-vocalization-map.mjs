import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dict = JSON.parse(readFileSync(join(root, 'scripts/arabic-vocalization-map.json'), 'utf8'));
const HARAKAT = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

function vocalizeToken(tok) {
  if (!/[\u0600-\u06FF]/.test(tok)) return tok;
  const base = tok.replace(HARAKAT, '');
  const v = dict[base];
  if (!v) return tok;
  // preserve trailing punctuation attached? tokens were split so usually clean
  return v;
}

function vocalizeString(s) {
  if (typeof s !== 'string' || !/[\u0600-\u06FF]/.test(s)) return s;
  // only apply to strings that currently have no/very few harakat (stripped ones) or to all?
  // Apply token-wise: replace unvocalized/partially vocalized tokens with known-correct forms.
  return s.replace(/[\u0600-\u06FF\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]+/g, (tok) => {
    const base = tok.replace(HARAKAT, '');
    return dict[base] || tok;
  });
}

function walk(v) {
  if (typeof v === 'string') return vocalizeString(v);
  if (Array.isArray(v)) return v.map(walk);
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, val] of Object.entries(v)) o[k] = walk(val);
    return o;
  }
  return v;
}

function processFile(file) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const out = walk(data);
  const before = JSON.stringify(data);
  const after = JSON.stringify(out);
  if (before !== after) writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
  return before !== after;
}

const targets = process.argv.slice(2);
const files = targets.length ? targets : [
  ...readdirSync(join(root, 'content/questions')).filter(f => f.endsWith('.json')).map(f => join(root, 'content/questions', f)),
  ...readdirSync(join(root, 'content/oral')).filter(f => f.endsWith('.json')).map(f => join(root, 'content/oral', f)),
  join(root, 'content/unterrichtung/questions.json'),
];
let changed = 0;
for (const f of files) { if (processFile(f)) { console.log('updated', f.replace(root + '\\', '')); changed++; } }
console.log('files updated:', changed);
