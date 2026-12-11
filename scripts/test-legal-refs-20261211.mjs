import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const r01 = JSON.parse(await readFile(new URL('../content/questions/r01.json', import.meta.url), 'utf8'));
const byId = new Map(r01.map((q) => [q.id, q]));
const ref = (id) => byId.get(id)?.de.ref ?? '';

// § 34a GewO numbering: Nr. 3 = Sachkunde, Nr. 4 = Haftpflichtversicherung.
assert.equal(ref('SK-R01-0056'), '§ 34a Abs. 1 Nr. 4 GewO');
assert.equal(ref('SK-R01-0058'), '§ 34a Abs. 1 Nr. 4 GewO');
assert.match(ref('SK-R01-0057'), /Nr\. 2 und Nr\. 4/);
assert.match(ref('SK-R01-0060'), /Nr\. 4/);

// Beschäftigungsverbot for unreliable staff is § 34a Abs. 4 GewO, not § 35 GewO.
assert.equal(ref('SK-R01-0064'), '§ 34a Abs. 4 GewO');
assert.match(ref('SK-R01-0066'), /§ 34a Abs\. 4 GewO/);

// Bewacherregister procedure, not a generic § 34a Abs. 5 notification.
assert.match(ref('SK-R01-0146'), /§ 34a Abs\. 1a GewO; § 16 BewachV/);
assert.equal(ref('SK-R01-0148'), '§ 34a Abs. 4 GewO');
assert.equal(ref('SK-R01-0149'), '§ 34a Abs. 1a GewO');

// Nothilfe is § 32 StGB; § 34 StGB is justifying necessity.
assert.equal(ref('SK-R01-0160'), '§ 32 StGB');
assert.match(ref('SK-R01-0162'), /§ 32 StGB/);

// Data processing and threats need their own legal bases.
assert.match(ref('SK-R01-0112'), /DSGVO/);
assert.match(ref('SK-R01-0113'), /§ 240 StGB/);
assert.match(ref('SK-R01-0110'), /§ 201a StGB/);

console.log('PASS: legal reference corrections (GewO numbering, Nothilfe, DSGVO/StGB)');
