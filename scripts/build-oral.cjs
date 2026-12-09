#!/usr/bin/env node
/**
 * Builds the oral-exam JSON files from the compact pipe-delimited sources in
 * content/oral-src/. One line = one scenario:
 *
 * section|level|ref|sitDe|sitAr|qDe|qAr|e1De|e1Ar|e2De|e2Ar|e3De|e3Ar|e4De|e4Ar|c1De|c1Ar|c2De|c2Ar
 *
 * A header line "@file|oral-c.json|73" sets the output file and the first id
 * number. Ids follow the validator pattern MO-ORA-###.
 */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'content', 'oral-src');
const OUT = path.join(__dirname, '..', 'content', 'oral');
const ARABIC = /[\u0600-\u06FF]/;

const problems = [];
let written = 0;

for (const name of fs.readdirSync(SRC).filter((f) => f.endsWith('.txt')).sort()) {
  const lines = fs.readFileSync(path.join(SRC, name), 'utf8').split(/\r?\n/);
  let outFile = null;
  let counter = 0;
  const items = [];

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    if (line.startsWith('@file|')) {
      const [, file, start] = line.split('|');
      outFile = file;
      counter = Number(start);
      if (!outFile || !Number.isInteger(counter)) problems.push(`${name}:${idx + 1} bad @file header`);
      return;
    }
    const f = line.split('|');
    if (f.length !== 19) {
      problems.push(`${name}:${idx + 1} expected 19 fields, got ${f.length}`);
      return;
    }
    const [section, level, ref, sitDe, sitAr, qDe, qAr, e1De, e1Ar, e2De, e2Ar, e3De, e3Ar, e4De, e4Ar, c1De, c1Ar, c2De, c2Ar] = f.map((s) => s.trim());
    const id = `MO-ORA-${String(counter).padStart(3, '0')}`;
    counter++;

    const where = `${name}:${idx + 1} ${id}`;
    if (!/^r(0[1-9]|1[0-2])$/.test(section)) problems.push(`${where}: bad section "${section}"`);
    if (!['1', '2', '3'].includes(level)) problems.push(`${where}: bad level "${level}"`);
    if (sitDe.length < 40) problems.push(`${where}: situation too short (${sitDe.length})`);
    for (const [label, val] of [['sitAr', sitAr], ['qAr', qAr], ['e1Ar', e1Ar], ['e2Ar', e2Ar], ['e3Ar', e3Ar], ['e4Ar', e4Ar], ['c1Ar', c1Ar], ['c2Ar', c2Ar]]) {
      if (!ARABIC.test(val)) problems.push(`${where}: ${label} has no Arabic script`);
    }
    for (const [label, val] of [['sitDe', sitDe], ['qDe', qDe], ['e1De', e1De], ['e2De', e2De], ['e3De', e3De], ['e4De', e4De], ['c1De', c1De], ['c2De', c2De]]) {
      if (!val) problems.push(`${where}: ${label} empty`);
    }

    items.push({
      id,
      section,
      level: Number(level),
      situation: sitDe,
      situationAr: sitAr,
      question: qDe,
      questionAr: qAr,
      expected: [e1De, e2De, e3De, e4De],
      expectedAr: [e1Ar, e2Ar, e3Ar, e4Ar],
      criteria: [c1De, c2De],
      criteriaAr: [c1Ar, c2Ar],
      ref,
    });
  });

  if (!outFile) {
    problems.push(`${name}: no @file header, skipped`);
    continue;
  }
  fs.writeFileSync(path.join(OUT, outFile), `${JSON.stringify(items, null, 2)}\n`, 'utf8');
  written += items.length;
  console.log(`${name} -> ${outFile}: ${items.length} scenarios`);
}

if (problems.length) {
  console.log(`\nPROBLEMS (${problems.length}):`);
  problems.forEach((p) => console.log(`  - ${p}`));
  process.exitCode = 1;
} else {
  console.log(`\nOK: ${written} scenarios written`);
}
