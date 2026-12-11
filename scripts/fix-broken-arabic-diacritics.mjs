import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const HARAKAT = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const BROKEN_SIGNS = [
  /اَلَ/g, /اَلْ/g, /اَلِ/g, /اَلُ/g,
  /تَرَيَدَ/g, /يَجَبَ/g, /يَمَكَنَ/g, /اَلَتَاَلَيَةَ/g,
  /اَلصَحَيَحَ/g, /عَمَيَل/g,
];

function isBrokenMechanically(s) {
  if (!s || !/[\u0600-\u06FF]/.test(s)) return false;
  const marks = (s.match(HARAKAT) || []).length;
  const letters = (s.match(/[\u0600-\u06FF]/g) || []).length;
  if (letters < 10) return false;
  const density = marks / letters;
  if (density > 0.70) return true;
  let hits = 0;
  for (const p of BROKEN_SIGNS) { p.lastIndex = 0; if (p.test(s)) hits++; }
  if (hits >= 2) return true;
  // broken al- pattern is a strong signal even at moderate density
  if (hits >= 1 && density > 0.30) return true;
  // very high uniform vocalization
  if (density > 0.55 && /اَل/.test(s)) return true;
  return false;
}

function stripBroken(s) {
  if (typeof s !== 'string') return s;
  if (!isBrokenMechanically(s)) return s;
  let out = s.replace(HARAKAT, '');
  out = out.replace(/\s+/g, ' ').trim();
  out = out.replace(/\s*،\s*/g, '، ');
  out = out.replace(/\s+\./g, '.');
  out = out.replace(/؟\s*/g, '؟');
  return out;
}

function processFile(file) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  let changed = 0;
  const out = data.map(entry => {
    const next = structuredClone(entry);
    if (next.ar && typeof next.ar === 'object') {
      for (const key of ['q', 'explanation']) {
        const before = next.ar[key];
        if (typeof before === 'string' && isBrokenMechanically(before)) {
          next.ar[key] = stripBroken(before);
          if (next.ar[key] !== before) changed++;
        }
      }
      if (Array.isArray(next.ar.options)) {
        next.ar.options = next.ar.options.map(opt => {
          if (typeof opt === 'string' && isBrokenMechanically(opt)) { const s = stripBroken(opt); if (s !== opt) changed++; return s; }
          return opt;
        });
      }
    }
    for (const key of ['situationAr', 'questionAr']) {
      if (typeof next[key] === 'string' && isBrokenMechanically(next[key])) { const s = stripBroken(next[key]); if (s !== next[key]) { next[key] = s; changed++; } }
    }
    if (Array.isArray(next.expectedAr)) {
      next.expectedAr = next.expectedAr.map(s => { if (typeof s === 'string' && isBrokenMechanically(s)) { const n = stripBroken(s); if (n !== s) changed++; return n; } return s; });
    }
    return next;
  });
  if (changed > 0) writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
  return { file, changed, total: data.length };
}

const targets = process.argv.slice(2);
const files = targets.length ? targets : [
  ...readdirSync(join(root, 'content/questions')).filter(f => f.endsWith('.json')).map(f => join(root, 'content/questions', f)),
  ...readdirSync(join(root, 'content/oral')).filter(f => f.endsWith('.json')).map(f => join(root, 'content/oral', f)),
  join(root, 'content/unterrichtung/questions.json'),
];
let totalChanged = 0;
for (const f of files) { const r = processFile(f); if (r.changed) console.log(r.changed, 'strings fixed in', r.file.replace(root + '\\', '').replace(root + '/', '')); totalChanged += r.changed; }
console.log('TOTAL strings changed:', totalChanged);
