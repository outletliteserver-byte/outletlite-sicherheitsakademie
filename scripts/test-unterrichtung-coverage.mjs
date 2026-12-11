import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const u = JSON.parse(await readFile(new URL('../content/unterrichtung/questions.json', import.meta.url), 'utf8'));

// Anlage 2 BewachV: seven subject areas, all represented in the Unterrichtung bank.
const requiredSections = {
  u01: /GewO|BewachV|Gewerbe/,
  u02: /Sicherheit|Ordnung|Jedermann/,
  u03: /Straf|Notwehr|Waffe|StPO/,
  u04: /BGB|Hausrecht|Notwehr|Besitz/,
  u05: /Datenschutz|DSGVO|Video/,
  u06: /Konflikt|Deeskalation|Kommunikation|Menschen/,
  u07: /Unfall|Arbeitsschutz|DGUV|Brand/,
  u08: /Erste Hilfe|Notruf|Seitenlage|Hilfeleistung/,
  u09: /Sicherheitstechnik|Einbruch|Zutritt|Brandmelde|Perimeter/,
};

const ids = new Set();
const bySection = new Map();
for (const q of u) {
  assert.ok(q.id && !ids.has(q.id), `duplicate id ${q.id}`);
  ids.add(q.id);
  assert.equal(q.track, 'unterrichtung', `${q.id} track`);
  assert.ok(q.section, `${q.id} section`);
  assert.ok(q.de?.q && Array.isArray(q.de.options) && q.de.options.length >= 2, `${q.id} de`);
  assert.ok(q.ar?.q && Array.isArray(q.ar.options), `${q.id} ar`);
  assert.equal(q.ar.options.length, q.de.options.length, `${q.id} option count`);
  assert.ok(Array.isArray(q.de.correct) && q.de.correct.length > 0, `${q.id} de correct`);
  assert.deepEqual(q.ar.correct, q.de.correct, `${q.id} correct indices`);
  for (const i of q.de.correct) assert.ok(i >= 0 && i < q.de.options.length, `${q.id} correct index`);
  const list = bySection.get(q.section) ?? [];
  list.push(q);
  bySection.set(q.section, list);
}

for (const [section, pattern] of Object.entries(requiredSections)) {
  const list = bySection.get(section);
  assert.ok(list && list.length >= 5, `section ${section} needs at least 5 items`);
  const text = list.map((q) => `${q.topic} ${q.de.q}`).join(' ');
  assert.match(text, pattern, `section ${section} subject coverage`);
}

console.log(`PASS: ${u.length} Unterrichtung items cover ${Object.keys(requiredSections).length} sections / Anlage 2 subjects`);
