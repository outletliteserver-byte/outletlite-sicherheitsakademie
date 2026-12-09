#!/usr/bin/env node
// Language-integrity audit for the OutletLite Sicherheitsakademie content.
// Detects swapped languages, mixed-language corruption (the earlier oral-b defect),
// mojibake and forbidden punctuation. Complements scripts/validate-content.mjs.
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QDIR = path.join(ROOT, 'content', 'questions');
const ODIR = path.join(ROOT, 'content', 'oral');

const ARABIC = /\p{Script=Arabic}/u;
const ARABIC_G = /\p{Script=Arabic}/gu;
const LATIN = /[A-Za-zÄÖÜäöüß]/;
const LATIN_G = /[A-Za-zÄÖÜäöüß]/g;
const MOJIBAKE = /(Ã[\u0080-\u00BF]|Â[\u0080-\u00BF]|â€|Ù[\u0080-\u00BF]|Ø[\u0080-\u00BF])/;
const FORBIDDEN_COMMA = /[\u060C\u3001]/;

const errors = [];
const warnings = [];
let checked = 0;

function letters(s) {
  const ar = (s.match(ARABIC_G) || []).length;
  const la = (s.match(LATIN_G) || []).length;
  return { ar, la, total: ar + la };
}

function auditString(value, where, expect) {
  if (typeof value !== 'string' || !value.trim()) return;
  checked++;
  if (MOJIBAKE.test(value)) errors.push(`${where}: mojibake / broken encoding`);
  const { ar, la, total } = letters(value);
  if (total >= 12) {
    if (expect === 'ar' && ar / total < 0.6) errors.push(`${where}: Arabic field is mostly Latin text (${Math.round((ar / total) * 100)}% Arabic)`);
    if (expect === 'de' && la / total < 0.6) errors.push(`${where}: German field is mostly non-Latin text`);
  }
  if (expect === 'ar' && !ARABIC.test(value)) errors.push(`${where}: Arabic field has no Arabic script`);
  if (expect === 'de' && ARABIC.test(value)) errors.push(`${where}: German field contains Arabic script (swapped?)`);
  if (FORBIDDEN_COMMA.test(value)) {
    if (expect === 'de') errors.push(`${where}: non-ASCII comma in German text`);
    else warnings.push(`${where}: non-ASCII comma in Arabic text`);
  }
}

function auditList(list, where, expect) {
  if (!Array.isArray(list)) return;
  list.forEach((v, i) => auditString(v, `${where}[${i}]`, expect));
}

async function load(dir) {
  if (!existsSync(dir)) return [];
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
  return Promise.all(files.map(async (f) => ({ file: f, items: JSON.parse(await readFile(path.join(dir, f), 'utf8')) })));
}

for (const { file, items } of await load(QDIR)) {
  items.forEach((q, i) => {
    const w = `${file}[${i}] ${q?.id ?? '?'}`;
    auditString(q?.de?.q, `${w}.de.q`, 'de');
    auditList(q?.de?.options, `${w}.de.options`, 'de');
    auditString(q?.de?.explanation, `${w}.de.explanation`, 'de');
    auditString(q?.ar?.q, `${w}.ar.q`, 'ar');
    auditList(q?.ar?.options, `${w}.ar.options`, 'ar');
    auditString(q?.ar?.explanation, `${w}.ar.explanation`, 'ar');
    const dOpts = q?.de?.options ?? [];
    const aOpts = q?.ar?.options ?? [];
    const identical = dOpts.filter((o, k) => o && aOpts[k] && o.trim() === aOpts[k].trim()).length;
    if (identical >= 3) warnings.push(`${w}: ${identical} of 4 options identical in DE and AR`);
  });
}

for (const { file, items } of await load(ODIR)) {
  items.forEach((o, i) => {
    const w = `${file}[${i}] ${o?.id ?? '?'}`;
    auditString(o?.situation, `${w}.situation`, 'de');
    auditString(o?.question, `${w}.question`, 'de');
    auditList(o?.expected, `${w}.expected`, 'de');
    auditList(o?.criteria, `${w}.criteria`, 'de');
    auditString(o?.situationAr, `${w}.situationAr`, 'ar');
    auditString(o?.questionAr, `${w}.questionAr`, 'ar');
    auditList(o?.expectedAr, `${w}.expectedAr`, 'ar');
    auditList(o?.criteriaAr, `${w}.criteriaAr`, 'ar');
  });
}

console.log('=== language integrity audit ===');
console.log(`strings checked: ${checked}`);
if (warnings.length) {
  console.log(`warnings: ${warnings.length}`);
  warnings.slice(0, 20).forEach((w) => console.log(`  ! ${w}`));
}
if (errors.length) {
  console.log(`ERRORS: ${errors.length}`);
  errors.slice(0, 60).forEach((e) => console.log(`  x ${e}`));
  if (errors.length > 60) console.log(`  … ${errors.length - 60} more`);
  process.exit(1);
}
console.log('language integrity: PASS');
