#!/usr/bin/env node
// Content validator for the OutletLite Sicherheitsakademie.
// Fails closed: any structural error, missing Arabic text or duplicate question is an error.

import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QDIR = path.join(ROOT, 'content', 'questions');
const ODIR = path.join(ROOT, 'content', 'oral');

const EXPECTED = {
  r01: { min: 110, name: 'Recht der öffentlichen Sicherheit und Ordnung, Gewerberecht' },
  r02: { min: 120, name: 'BGB Allgemeiner Teil und Schuldrecht' },
  r03: { min: 80, name: 'Sachenrecht: Besitz, Eigentum, Pfand, Selbsthilfe' },
  r04: { min: 120, name: 'Strafrecht (StGB)' },
  r05: { min: 80, name: 'Strafverfahrensrecht und Umgang mit Waffen' },
  r06: { min: 100, name: 'Bewachungsverordnung und besondere Vorschriften' },
  r07: { min: 70, name: 'Datenschutz (DSGVO/BDSG)' },
  r08: { min: 90, name: 'Sicherheitstechnik' },
  r09: { min: 90, name: 'Deeskalation, Kommunikation, Konfliktpsychologie' },
  r10: { min: 80, name: 'Arbeitsschutz, UVV, Brandschutz' },
  r11: { min: 70, name: 'Erste Hilfe und Notfallmanagement' },
  r12: { min: 60, name: 'Berufsbild, Unterrichtung, Dokumentation, Service' },
};

const MIN_ORAL = 140;
const errors = [];
const warnings = [];
const stats = { questions: 0, oral: 0, bySection: {}, multiple: 0, levels: { 1: 0, 2: 0, 3: 0 } };

const ARABIC = /[\u0600-\u06FF]/;

function norm(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(s) {
  return new Set(norm(s).split(' ').filter(Boolean));
}

function jaccard(a, b) {
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function charLen(s) {
  return [...String(s ?? '')].length;
}

async function loadDir(dir) {
  if (!existsSync(dir)) return [];
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
  const out = [];
  for (const f of files) {
    const raw = await readFile(path.join(dir, f), 'utf8');
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      errors.push(`${path.relative(ROOT, path.join(dir, f))}: invalid JSON — ${e.message}`);
      continue;
    }
    if (!Array.isArray(data)) {
      errors.push(`${f}: root must be an array`);
      continue;
    }
    out.push({ file: f, section: f.replace(/\.json$/, ''), items: data });
  }
  return out;
}

const seenIds = new Map();
const seenQuestions = []; // { id, normQ, toks }

function checkBilingual(obj, where, keys) {
  for (const [lang, node] of Object.entries({ de: obj.de, ar: obj.ar })) {
    if (!node || typeof node !== 'object') {
      errors.push(`${where}: missing "${lang}" block`);
      continue;
    }
    for (const k of keys) {
      if (typeof node[k] !== 'string' && !Array.isArray(node[k])) {
        errors.push(`${where}.${lang}.${k}: missing`);
        continue;
      }
      if (typeof node[k] === 'string' && node[k].trim() === '') {
        errors.push(`${where}.${lang}.${k}: empty`);
      }
    }
  }
  if (!ARABIC.test(obj.ar?.q ?? '')) errors.push(`${where}.ar.q: no Arabic script`);
  if (!ARABIC.test(obj.ar?.explanation ?? '')) errors.push(`${where}.ar.explanation: no Arabic script`);
}

async function validateQuestions(groups) {
  for (const { file, section, items } of groups) {
    if (!EXPECTED[section]) {
      errors.push(`${file}: unknown section "${section}"`);
      continue;
    }
    stats.bySection[section] = items.length;
    const secCount = items.length;
    if (secCount < EXPECTED[section].min) {
      errors.push(`${section}: ${secCount} questions, minimum is ${EXPECTED[section].min}`);
    }

    let multi = 0;
    items.forEach((q, i) => {
      const where = `${file}[${i}] id=${q?.id ?? '?'}`;
      if (typeof q?.id !== 'string' || !/^SK-[a-z0-9]{3}-\d{4}$/i.test(q.id)) {
        errors.push(`${where}: bad id format`);
      } else {
        if (seenIds.has(q.id)) errors.push(`${where}: duplicate id (also in ${seenIds.get(q.id)})`);
        else seenIds.set(q.id, file);
        if (!q.id.startsWith(`SK-${section.toUpperCase()}-`)) {
          errors.push(`${where}: id prefix does not match section ${section}`);
        }
      }
      if (q.section !== section) errors.push(`${where}: section mismatch`);
      if (![1, 2, 3].includes(q.level)) errors.push(`${where}: level must be 1..3`);
      else stats.levels[q.level]++;
      if (q.type !== 'single' && q.type !== 'multiple') errors.push(`${where}: bad type`);
      if (q.type === 'multiple') multi++;

      checkBilingual(q, where, ['q', 'options', 'explanation']);

      const de = q.de ?? {};
      const ar = q.ar ?? {};
      if (!Array.isArray(de.options) || de.options.length !== 4) {
        errors.push(`${where}.de.options: must have exactly 4 entries`);
      }
      if (!Array.isArray(ar.options) || ar.options.length !== 4) {
        errors.push(`${where}.ar.options: must have exactly 4 entries`);
      }
      if (Array.isArray(de.options) && new Set(de.options.map(norm)).size !== de.options.length) {
        errors.push(`${where}.de.options: duplicate option text`);
      }
      if (charLen(de.q) < 15) errors.push(`${where}.de.q: too short`);
      if (charLen(de.q) > 260) warnings.push(`${where}.de.q: long (${charLen(de.q)} chars)`);
      if (charLen(de.explanation) < 40) errors.push(`${where}.de.explanation: too short to teach`);
      if (charLen(ar.explanation) < 20) warnings.push(`${where}.ar.explanation: short`);

      const c = q.correct ?? de.correct;
      if (!Array.isArray(c) || c.length === 0) errors.push(`${where}: correct missing`);
      else {
        if (new Set(c).size !== c.length) errors.push(`${where}: correct has duplicates`);
        if (c.some((n) => !Number.isInteger(n) || n < 0 || n > 3)) errors.push(`${where}: correct index out of range`);
        if (q.type === 'single' && c.length !== 1) errors.push(`${where}: single type must have exactly 1 correct`);
        if (q.type === 'multiple' && c.length < 2) errors.push(`${where}: multiple type needs >=2 correct`);
        if (c.length > 3) errors.push(`${where}: too many correct answers`);
      }
      if (!de.ref && !['r08', 'r09', 'r10', 'r11', 'r12'].includes(section)) {
        warnings.push(`${where}: missing legal reference`);
      }
      if (Array.isArray(de.correct) && Array.isArray(ar.correct)) {
        const a = [...de.correct].sort((x, y) => x - y).join(',');
        const b = [...ar.correct].sort((x, y) => x - y).join(',');
        if (a !== b) errors.push(`${where}: DE/AR correct indices differ (${a} vs ${b})`);
      }

      const nq = norm(de.q);
      if (nq.length) seenQuestions.push({ id: q.id, file, nq, toks: tokens(de.q) });
      stats.questions++;
    });

    const ratio = secCount === 0 ? 0 : multi / secCount;
    if (ratio > 0.45) errors.push(`${section}: ${(ratio * 100).toFixed(0)}% multiple-answer, max is 45%`);
    stats.multiple += multi;
  }
}

async function validateOral(groups) {
  for (const { file, items } of groups) {
    items.forEach((o, i) => {
      const where = `${file}[${i}] id=${o?.id ?? '?'}`;
      if (typeof o?.id !== 'string' || !/^MO-[a-z0-9]{3}-\d{3}$/i.test(o.id)) {
        errors.push(`${where}: bad id format`);
      } else if (seenIds.has(o.id)) {
        errors.push(`${where}: duplicate id`);
      } else seenIds.set(o.id, file);

      for (const k of ['situation', 'question', 'situationAr', 'questionAr']) {
        if (typeof o?.[k] !== 'string' || !o[k].trim()) errors.push(`${where}: missing ${k}`);
      }
      for (const k of ['situationAr', 'questionAr']) {
        if (!ARABIC.test(o?.[k] ?? '')) errors.push(`${where}: ${k} has no Arabic script`);
      }
      for (const k of ['expected', 'expectedAr', 'criteria', 'criteriaAr']) {
        if (!Array.isArray(o?.[k]) || o[k].length === 0) errors.push(`${where}: ${k} must be a non-empty array`);
        else if (o[k].some((s) => typeof s !== 'string' || !s.trim())) errors.push(`${where}: ${k} has empty entry`);
      }
      if (o.expectedAr && !o.expectedAr.some((s) => ARABIC.test(s))) errors.push(`${where}: expectedAr has no Arabic script`);
      if (![1, 2, 3].includes(o.level)) errors.push(`${where}: level must be 1..3`);
      if (charLen(o.situation) < 40) errors.push(`${where}: situation too short`);
      stats.oral++;
    });
  }
}

function checkDuplicates() {
  // exact duplicates
  const byNorm = new Map();
  for (const q of seenQuestions) {
    if (byNorm.has(q.nq)) errors.push(`${q.file} ${q.id}: identical question text to ${byNorm.get(q.nq)}`);
    else byNorm.set(q.nq, q.id);
  }
  // near duplicates (O(n^2) but n ~ 1100, fine)
  const near = [];
  for (let i = 0; i < seenQuestions.length; i++) {
    for (let j = i + 1; j < seenQuestions.length; j++) {
      const s = jaccard(seenQuestions[i].toks, seenQuestions[j].toks);
      if (s >= 0.86) near.push({ a: seenQuestions[i], b: seenQuestions[j], s });
    }
  }
  for (const n of near) {
    errors.push(
      `near-duplicate (${(n.s * 100).toFixed(0)}%): ${n.a.id} "${n.a.nq.slice(0, 70)}" ~ ${n.b.id} "${n.b.nq.slice(0, 70)}"`,
    );
  }
}

const qGroups = await loadDir(QDIR);
const oGroups = await loadDir(ODIR);
if (qGroups.length === 0) errors.push('no question files found');
await validateQuestions(qGroups);
await validateOral(oGroups);
checkDuplicates();

const totalExpected = Math.min(1000, Object.values(EXPECTED).reduce((a, b) => a + b.min, 0));
if (stats.questions < 1000) errors.push(`total questions ${stats.questions} < 1000`);
if (stats.oral < MIN_ORAL) errors.push(`oral questions ${stats.oral} < ${MIN_ORAL}`);

console.log('=== OutletLite Sicherheitsakademie — content report ===');
console.log(`questions: ${stats.questions} (min 1000), oral: ${stats.oral} (min ${MIN_ORAL})`);
console.log(`multiple-choice share: ${((stats.multiple / Math.max(1, stats.questions)) * 100).toFixed(1)}%`);
console.log(`levels: ${JSON.stringify(stats.levels)}`);
for (const [s, n] of Object.entries(stats.bySection)) {
  console.log(`  ${s}: ${n}${n < EXPECTED[s].min ? `  <-- below ${EXPECTED[s].min}` : ''}`);
}
if (warnings.length) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  for (const w of warnings.slice(0, 40)) console.log('  ! ' + w);
  if (warnings.length > 40) console.log(`  ... ${warnings.length - 40} more`);
}
if (errors.length) {
  console.log(`\nERRORS (${errors.length}):`);
  for (const e of errors.slice(0, 120)) console.log('  x ' + e);
  if (errors.length > 120) console.log(`  ... ${errors.length - 120} more`);
  process.exit(1);
}
console.log('\nRESULT: PASS');
