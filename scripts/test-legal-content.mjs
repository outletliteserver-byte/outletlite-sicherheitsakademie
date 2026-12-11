import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const items = JSON.parse(await readFile(new URL('../content/unterrichtung/questions.json', import.meta.url), 'utf8'));
const bundled = JSON.parse(await readFile(new URL('../app/src/data/unterrichtung.json', import.meta.url), 'utf8'));
assert.deepEqual(bundled, items, 'bundled Unterrichtung must match source questions');
const byId = new Map(items.map(item => [item.id, item]));
const theft = byId.get('u03-005');
assert.match(theft.de.options[theft.correct?.[0] ?? theft.de.correct[0]], /rechtswidrig zuzueignen/i);
assert.match(theft.de.explanation, /zuzueignen/i);
assert.match(theft.ar.options[theft.ar.correct[0]], /الِاسْتِيلَاءِ/);
const selfHelp = byId.get('u04-005');
assert.match(selfHelp.de.options[selfHelp.de.correct[0]], /Anspruch/i);
assert.match(selfHelp.de.explanation, /nicht rechtzeitig/i);
assert.match(selfHelp.de.ref, /229/);
assert.match(selfHelp.ar.options[selfHelp.ar.correct[0]], /الْمُطَالَبَةِ/);
console.log('PASS: statutory elements in Unterrichtung examples u03-005 and u04-005');
