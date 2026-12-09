#!/usr/bin/env node
// Validate one part file: node scripts/check-part.mjs <relative-path>
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = process.argv[2];
if (!rel) {
  console.error('usage: node scripts/check-part.mjs <path>');
  process.exit(2);
}
const file = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
const AR = /[\u0600-\u06FF]/;
const errors = [];

let data;
try {
  data = JSON.parse(await readFile(file, 'utf8'));
} catch (e) {
  console.error('FATAL parse: ' + e.message);
  process.exit(1);
}
if (!Array.isArray(data)) {
  console.error('FATAL: root is not an array');
  process.exit(1);
}

const ids = new Set();
const stems = new Set();
data.forEach((q, i) => {
  const w = `[${i}] ${q?.id ?? '?'}`;
  if (!/^SK-[a-z0-9]{3}-\d{4}$/i.test(q?.id ?? '')) errors.push(`${w}: bad id`);
  if (ids.has(q?.id)) errors.push(`${w}: duplicate id`);
  ids.add(q?.id);
  if (![1, 2, 3].includes(q?.level)) errors.push(`${w}: level`);
  if (!['single', 'multiple'].includes(q?.type)) errors.push(`${w}: type`);
  for (const lang of ['de', 'ar']) {
    const n = q?.[lang];
    if (!n) {
      errors.push(`${w}: missing ${lang}`);
      continue;
    }
    if (!n.q || String(n.q).trim().length < 10) errors.push(`${w}.${lang}.q`);
    if (!Array.isArray(n.options) || n.options.length !== 4) errors.push(`${w}.${lang}.options must be 4`);
    if (!n.explanation || String(n.explanation).trim().length < 20) errors.push(`${w}.${lang}.explanation`);
  }
  if (!AR.test(q?.ar?.q ?? '')) errors.push(`${w}: ar.q not Arabic`);
  if (!AR.test(q?.ar?.explanation ?? '')) errors.push(`${w}: ar.explanation not Arabic`);
  const c = q?.correct;
  if (!Array.isArray(c) || !c.length) errors.push(`${w}: correct missing`);
  else if (q.type === 'single' && c.length !== 1) errors.push(`${w}: single needs 1 correct`);
  else if (q.type === 'multiple' && c.length < 2) errors.push(`${w}: multiple needs >=2 correct`);
  const stem = String(q?.de?.q ?? '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (stems.has(stem)) errors.push(`${w}: duplicate stem`);
  stems.add(stem);
});

const multi = data.filter((q) => q.type === 'multiple').length;
console.log(`items ${data.length} | multiple ${multi} (${((multi / Math.max(1, data.length)) * 100).toFixed(0)}%)`);
if (errors.length) {
  console.log('ERRORS ' + errors.length);
  errors.slice(0, 25).forEach((e) => console.log('  x ' + e));
  process.exit(1);
}
console.log('OK');
