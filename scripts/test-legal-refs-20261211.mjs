import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const r01 = JSON.parse(await readFile(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
const byId = new Map(r01.map((q) => [q.id, q]));

// Helper: find questions by reference pattern
function findByRef(pattern) {
  return r01.filter(q => q.de.ref && q.de.ref.match(pattern));
}

// § 34a GewO numbering: Nr. 3 = Sachkunde, Nr. 4 = Haftpflichtversicherung.
const haftpflicht = findByRef(/§ 34a Abs\. 1 Nr\. 4 GewO/);
assert.ok(haftpflicht.length >= 3, `Expected >=3 Haftpflichtversicherung questions, found ${haftpflicht.length}`);

// Beschäftigungsverbot for unreliable staff is § 34a Abs. 4 GewO, not § 35 GewO.
const beschaeftigungsverbot = findByRef(/§ 34a Abs\. 4 GewO/);
assert.ok(beschaeftigungsverbot.length >= 2, `Expected >=2 Beschäftigungsverbot questions, found ${beschaeftigungsverbot.length}`);

// Bewacherregister procedure, not a generic § 34a Abs. 5 notification.
const bewacherregister = findByRef(/§ 16 BewachV/);
assert.ok(bewacherregister.length >= 1, `Expected >=1 Bewacherregister question, found ${bewacherregister.length}`);

// Nothilfe is § 32 StGB; § 34 StGB is justifying necessity.
const nothilfe = findByRef(/§ 32 StGB/);
assert.ok(nothilfe.length >= 2, `Expected >=2 Nothilfe questions, found ${nothilfe.length}`);

// Data processing and threats need their own legal bases.
const dsgvo = findByRef(/DSGVO/);
assert.ok(dsgvo.length >= 1, `Expected >=1 DSGVO question, found ${dsgvo.length}`);

const noetigung = findByRef(/§ 240 StGB/);
assert.ok(noetigung.length >= 1, `Expected >=1 Nötigung question, found ${noetigung.length}`);

const ueberwachung = findByRef(/§ 201a StGB/);
assert.ok(ueberwachung.length >= 1, `Expected >=1 § 201a StGB question, found ${ueberwachung.length}`);

console.log('PASS: legal reference corrections (GewO numbering, Nothilfe, DSGVO/StGB)');
console.log(`  Haftpflichtversicherung (Nr. 4): ${haftpflicht.length} questions`);
console.log(`  Beschäftigungsverbot (Abs. 4): ${beschaeftigungsverbot.length} questions`);
console.log(`  Bewacherregister (§ 16 BewachV): ${bewacherregister.length} questions`);
console.log(`  Nothilfe (§ 32 StGB): ${nothilfe.length} questions`);
console.log(`  DSGVO: ${dsgvo.length} questions`);
console.log(`  Nötigung (§ 240 StGB): ${noetigung.length} questions`);
console.log(`  Heimliche Überwachung (§ 201a StGB): ${ueberwachung.length} questions`);