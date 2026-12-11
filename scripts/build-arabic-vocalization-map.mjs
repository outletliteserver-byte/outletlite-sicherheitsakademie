import { readFileSync, writeFileSync } from 'node:fs';

const files = [
  'content/questions/r01.json', 'content/questions/r02.json', 'content/questions/r03.json',
  'content/questions/r04.json', 'content/questions/r05.json', 'content/questions/r06.json',
];
const HARAKAT = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const map = new Map();

function add(s) {
  if (typeof s !== 'string') return;
  for (const tok of s.split(/[\s،.؟!:؛()\"«»\[\]{}\-\/]+/)) {
    if (!/[\u0600-\u06FF]/.test(tok)) continue;
    const marks = (tok.match(HARAKAT) || []).length;
    const letters = (tok.match(/[\u0600-\u06FF]/g) || []).length;
    if (letters < 2) continue;
    const base = tok.replace(HARAKAT, '');
    if (marks === 0) continue;
    const density = marks / letters;
    if (density > 0.85) continue; // skip broken mechanical
    if (!map.has(base)) map.set(base, new Map());
    const m = map.get(base);
    m.set(tok, (m.get(tok) || 0) + 1);
  }
}
function walk(v) {
  if (typeof v === 'string') add(v);
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk);
}
for (const f of files) walk(JSON.parse(readFileSync(f, 'utf8')));

let unique = 0;
let ambig = 0;
const dict = {};
for (const [base, variants] of map) {
  const arr = [...variants.entries()].sort((a, b) => b[1] - a[1]);
  // accept if dominant form is clearly preferred
  if (arr.length === 1 || arr[0][1] >= arr[1][1] * 2 || arr[0][1] >= 5) {
    dict[base] = arr[0][0];
    unique++;
  } else {
    ambig++;
  }
}
writeFileSync('scripts/arabic-vocalization-map.json', JSON.stringify(dict));
console.log('bases', map.size, 'unique', unique, 'ambig', ambig, 'dict', Object.keys(dict).length);
