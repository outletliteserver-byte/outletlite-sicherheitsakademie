#!/usr/bin/env node
// Validate exactly one section file, e.g. `node scripts/check-section.mjs r01`
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const section = process.argv[2];
if (!section) {
  console.error('usage: node scripts/check-section.mjs <section>');
  process.exit(2);
}

const isOral = section.startsWith('oral');
const file = isOral
  ? path.join(ROOT, 'content', 'oral', `${section}.json`)
  : path.join(ROOT, 'content', 'questions', `${section}.json`);

const ARABIC = /[\u0600-\u06FF]/;
const errors = [];
const warnings = [];

const norm = (s) =>
  String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

let data;
try {
  data = JSON.parse(await readFile(file, 'utf8'));
} catch (e) {
  console.error(`FATAL: cannot read/parse ${file}\n${e.message}`);
  process.exit(1);
}
if (!Array.isArray(data)) {
  console.error(`FATAL: ${file} root must be an array`);
  process.exit(1);
}

const seen = new Set();
const seenQ = new Set();

data.forEach((item, i) => {
  const where = `[${i}] ${item?.id ?? '?'}`;
  if (isOral) {
    for (const k of ['situation', 'question', 'situationAr', 'questionAr']) {
      if (!item?.[k] || !String(item[k]).trim()) errors.push(`${where}: missing ${k}`);
    }
    for (const k of ['situationAr', 'questionAr']) {
      if (!ARABIC.test(item?.[k] ?? '')) errors.push(`${where}: ${k} needs Arabic script`);
    }
    for (const k of ['expected', 'expectedAr', 'criteria', 'criteriaAr']) {
      if (!Array.isArray(item?.[k]) || !item[k].length) errors.push(`${where}: ${k} must be a non-empty array`);
    }
    return;
  }

  if (!/^SK-[a-z0-9]{3}-\d{4}$/i.test(item?.id ?? '')) errors.push(`${where}: bad id format`);
  if (seen.has(item?.id)) errors.push(`${where}: duplicate id`);
  seen.add(item?.id);
  if (item?.section !== section) errors.push(`${where}: section must be "${section}"`);
  if (![1, 2, 3].includes(item?.level)) errors.push(`${where}: level must be 1, 2 or 3`);
  if (!['single', 'multiple'].includes(item?.type)) errors.push(`${where}: type must be single|multiple`);

  for (const lang of ['de', 'ar']) {
    const node = item?.[lang];
    if (!node) {
      errors.push(`${where}: missing ${lang}`);
      continue;
    }
    if (!node.q || String(node.q).trim().length < 10) errors.push(`${where}.${lang}.q missing/too short`);
    if (!Array.isArray(node.options) || node.options.length !== 4) errors.push(`${where}.${lang}.options must be exactly 4`);
    if (!node.explanation || String(node.explanation).trim().length < 20) errors.push(`${where}.${lang}.explanation too short`);
    if (node.options && new Set(node.options.map(norm)).size !== node.options.length) errors.push(`${where}.${lang}.options duplicate`);
  }
  if (!ARABIC.test(item?.ar?.q ?? '')) errors.push(`${where}: ar.q has no Arabic script`);
  if (!ARABIC.test(item?.ar?.explanation ?? '')) errors.push(`${where}: ar.explanation has no Arabic script`);

  const c = item?.correct ?? item?.de?.correct;
  if (!Array.isArray(c) || !c.length) errors.push(`${where}: correct missing`);
  else {
    if (c.some((n) => !Number.isInteger(n) || n < 0 || n > 3)) errors.push(`${where}: correct out of range`);
    if (item.type === 'single' && c.length !== 1) errors.push(`${where}: single needs exactly one correct`);
    if (item.type === 'multiple' && (c.length < 2 || c.length > 3)) errors.push(`${where}: multiple needs 2-3 correct`);
  }
  if (!item?.de?.ref) warnings.push(`${where}: no legal reference`);

  const n = norm(item?.de?.q ?? '');
  if (n && seenQ.has(n)) errors.push(`${where}: duplicate question text`);
  seenQ.add(n);
});

const multi = data.filter((q) => q.type === 'multiple').length;
console.log(`${section}: ${data.length} items, ${multi} multiple (${((multi / Math.max(1, data.length)) * 100).toFixed(0)}%)`);
if (warnings.length) {
  console.log(`warnings: ${warnings.length}`);
  warnings.slice(0, 10).forEach((w) => console.log('  ! ' + w));
}
if (errors.length) {
  console.log(`ERRORS: ${errors.length}`);
  errors.slice(0, 40).forEach((e) => console.log('  x ' + e));
  process.exit(1);
}
console.log('PASS');
